import * as THREE from 'three';

export type SculptureTheme = 'light' | 'dark';
export type SculptureViewportTier = 'desktop' | 'tablet' | 'mobile';

export interface SignatureSculptureOptions {
  canvas: HTMLCanvasElement;
  theme?: SculptureTheme;
  onReady?: () => void;
  onError?: (error: unknown) => void;
}

interface RingNode {
  mesh: THREE.Mesh;
  baseRot: THREE.Euler;
  baseScale: THREE.Vector3;
  explodeDir: THREE.Vector3;
  explodeSpin: THREE.Vector3;
  orbitSpeed: number;
  phase: number;
}

interface LightningArc {
  line: THREE.Line;
  material: THREE.LineBasicMaterial;
  nextFlashAt: number;
  flashDuration: number;
  seed: number;
}

const FRESNEL_VERTEX_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRESNEL_FRAGMENT_SHADER = `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uTime;
  uniform float uIntensity;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  void main() {
    float fresnel = pow(1.0 - max(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0), 2.4);
    float wave = 0.5 + 0.5 * sin(uTime * 1.8 + vNormalWorld.y * 3.5 + vNormalWorld.x * 2.2);
    vec3 col = mix(uColorA, uColorB, wave);
    gl_FragColor = vec4(col, fresnel * uIntensity);
  }
`;

function resolveViewportTier(width: number): SculptureViewportTier {
  if (width < 520) return 'mobile';
  if (width < 920) return 'tablet';
  return 'desktop';
}

export class SignatureSculptureEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly onReady?: () => void;
  private readonly onError?: (error: unknown) => void;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private rootGroup: THREE.Group | null = null;
  private coreMesh: THREE.Mesh | null = null;
  private fresnelShell: THREE.Mesh | null = null;
  private fresnelUniforms: {
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
    uTime: { value: number };
    uIntensity: { value: number };
  } | null = null;
  private ringNodes: RingNode[] = [];
  private lightningArcs: LightningArc[] = [];
  private particlePoints: THREE.Points | null = null;
  private particleHomePositions: Float32Array | null = null;
  private particleExplodeDirs: Float32Array | null = null;
  private particleMaterial: THREE.PointsMaterial | null = null;
  private prismMat: THREE.MeshPhysicalMaterial | null = null;
  private roseMat: THREE.MeshPhysicalMaterial | null = null;
  private coreMat: THREE.MeshPhysicalMaterial | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private orbitLight: THREE.PointLight | null = null;
  private disposables: { dispose: () => void }[] = [];

  private theme: SculptureTheme = 'light';
  private tier: SculptureViewportTier = 'desktop';
  private paused = false;
  private disposed = false;
  private rafId = 0;
  private startTime = performance.now();
  private lastFrameTime = performance.now();

  private targetPointerX = 0;
  private targetPointerY = 0;
  private currentPointerX = 0;
  private currentPointerY = 0;
  private spinVelocity = 0;
  private accumulatedSpin = 0;
  private isHovered = false;
  private hoverGlow = 0;
  private targetHoverSpin = 0;
  private currentHoverSpin = 0;
  private contextLostHandler: ((event: Event) => void) | null = null;
  private contextRestoredHandler: (() => void) | null = null;

  // Explosion / reassembly state machine: 0 = intact, 1 = peak dispersion
  private explosionPhase: 'idle' | 'exploding' | 'holding' | 'reassembling' = 'idle';
  private explosionAmount = 0;
  private explosionStartedAt = 0;

  constructor(options: SignatureSculptureOptions) {
    this.canvas = options.canvas;
    this.theme = options.theme ?? 'light';
    this.onReady = options.onReady;
    this.onError = options.onError;

    try {
      this.init();
    } catch (error) {
      options.onError?.(error);
    }
  }

  private init(): void {
    const width = Math.max(240, this.canvas.clientWidth || 420);
    const height = Math.max(200, this.canvas.clientHeight || 340);
    this.tier = resolveViewportTier(width);

    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.12, this.tier === 'mobile' ? 5.6 : 5.05);
    this.camera = camera;

    // Chromatic studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.4);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);
    this.keyLight = keyLight;

    const fillLight = new THREE.DirectionalLight(0xf4a8b8, 2.1);
    fillLight.position.set(-4, -3, 3);
    scene.add(fillLight);
    this.fillLight = fillLight;

    const orbitLight = new THREE.PointLight(0xfde68a, 3.0, 14);
    orbitLight.position.set(0, 1.4, 2.4);
    scene.add(orbitLight);
    this.orbitLight = orbitLight;

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);
    this.rootGroup = rootGroup;

    // Single-pass translucent iridescent glass materials (avoids expensive multi-pass transmission FBO)
    const prismMat = new THREE.MeshPhysicalMaterial({
      color: 0xc4b5fd,
      emissive: 0x2563eb,
      emissiveIntensity: 0.28,
      roughness: 0.08,
      metalness: 0.0,
      ior: 1.54,
      iridescence: 1.0,
      iridescenceIOR: 1.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
    });
    const roseMat = new THREE.MeshPhysicalMaterial({
      color: 0xf9a8d4,
      emissive: 0xd6b44a,
      emissiveIntensity: 0.25,
      roughness: 0.1,
      metalness: 0.0,
      ior: 1.48,
      iridescence: 1.0,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    });
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissive: 0x1746b5,
      emissiveIntensity: 0.38,
      roughness: 0.05,
      metalness: 0.0,
      ior: 1.62,
      iridescence: 1.0,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });
    this.prismMat = prismMat;
    this.roseMat = roseMat;
    this.coreMat = coreMat;
    this.disposables.push(prismMat, roseMat, coreMat);

    // 6 interlocking asymmetrical hyperbolic glass rings
    const ringCount = 6;
    for (let i = 0; i < ringCount; i++) {
      const radius = 1.18 - i * 0.095;
      const tube = 0.048 + (i % 2) * 0.012;
      const geo = new THREE.TorusGeometry(radius, tube, 20, 64);
      const mesh = new THREE.Mesh(geo, i % 2 === 0 ? prismMat : roseMat);
      const baseRot = new THREE.Euler(i * 0.56, i * 0.84, i * 0.36);
      const baseScale = new THREE.Vector3(1.0, 1.32, 0.72);
      mesh.rotation.copy(baseRot);
      mesh.scale.copy(baseScale);

      const theta = (i / ringCount) * Math.PI * 2;
      const explodeDir = new THREE.Vector3(
        Math.cos(theta) * 1.4,
        ((i % 3) - 1) * 0.9,
        Math.sin(theta) * 1.4,
      ).normalize();

      rootGroup.add(mesh);
      this.disposables.push(geo);
      this.ringNodes.push({
        mesh,
        baseRot,
        baseScale,
        explodeDir,
        explodeSpin: new THREE.Vector3(1.2 + i * 0.25, 1.8 - i * 0.2, 0.9 + i * 0.15),
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.16 + i * 0.03),
        phase: i * 1.05,
      });
    }

    // Elongated faceted crystalline core (non-spherical)
    const coreGeo = new THREE.IcosahedronGeometry(0.54, 0);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.scale.set(0.84, 1.36, 0.84);
    rootGroup.add(coreMesh);
    this.coreMesh = coreMesh;
    this.disposables.push(coreGeo);

    // Custom GLSL Fresnel chromatic aura shell around the core
    const fresnelUniforms = {
      uColorA: { value: new THREE.Color(0x38bdf8) },
      uColorB: { value: new THREE.Color(0xf4a8b8) },
      uTime: { value: 0 },
      uIntensity: { value: 0.72 },
    };
    const fresnelGeo = new THREE.IcosahedronGeometry(0.64, 1);
    const fresnelMat = new THREE.ShaderMaterial({
      vertexShader: FRESNEL_VERTEX_SHADER,
      fragmentShader: FRESNEL_FRAGMENT_SHADER,
      uniforms: fresnelUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const fresnelShell = new THREE.Mesh(fresnelGeo, fresnelMat);
    fresnelShell.scale.set(0.86, 1.38, 0.86);
    rootGroup.add(fresnelShell);
    this.fresnelShell = fresnelShell;
    this.fresnelUniforms = fresnelUniforms;
    this.disposables.push(fresnelGeo, fresnelMat);

    // Subtle artistic lightning-like energy filaments (3 delicate arcs)
    for (let i = 0; i < 3; i++) {
      const arcGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(12 * 3);
      arcGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const arcMat = new THREE.LineBasicMaterial({
        color: i === 1 ? 0xfde68a : 0x38bdf8,
        transparent: true,
        opacity: 0,
      });
      const line = new THREE.Line(arcGeo, arcMat);
      rootGroup.add(line);
      this.disposables.push(arcGeo, arcMat);
      this.lightningArcs.push({
        line,
        material: arcMat,
        nextFlashAt: 1.2 + i * 1.4,
        flashDuration: 0.22,
        seed: i * 17.3 + 1.1,
      });
    }

    // Controlled floating particles (responsive count)
    const pCount = this.tier === 'mobile' ? 64 : this.tier === 'tablet' ? 96 : 136;
    const pPos = new Float32Array(pCount * 3);
    const pHome = new Float32Array(pCount * 3);
    const pDirs = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r = 1.25 + ((i * 73) % 100) / 100 * 1.35;
      const th = (i * 2.39996) % (Math.PI * 2);
      const ph = Math.acos(1 - (2 * (i + 0.5)) / pCount);
      const x = r * Math.sin(ph) * Math.cos(th);
      const y = r * Math.cos(ph);
      const z = r * Math.sin(ph) * Math.sin(th);
      pPos[i * 3] = x;
      pPos[i * 3 + 1] = y;
      pPos[i * 3 + 2] = z;
      pHome[i * 3] = x;
      pHome[i * 3 + 1] = y;
      pHome[i * 3 + 2] = z;
      const len = Math.hypot(x, y, z) || 1;
      pDirs[i * 3] = x / len;
      pDirs[i * 3 + 1] = y / len;
      pDirs[i * 3 + 2] = z / len;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: this.tier === 'mobile' ? 0.055 : 0.044,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    rootGroup.add(points);
    this.particlePoints = points;
    this.particleHomePositions = pHome;
    this.particleExplodeDirs = pDirs;
    this.particleMaterial = pMat;
    this.disposables.push(pGeo, pMat);

    this.applyThemePalette(this.theme);

    this.contextLostHandler = (event: Event) => {
      event.preventDefault();
      this.setPaused(true);
      this.onError?.(new Error('WebGL context lost'));
    };
    this.contextRestoredHandler = () => {
      this.setPaused(false);
    };
    this.canvas.addEventListener('webglcontextlost', this.contextLostHandler);
    this.canvas.addEventListener('webglcontextrestored', this.contextRestoredHandler);

    this.startLoop();
    this.onReady?.();
  }

  public setTheme(theme: SculptureTheme): void {
    this.theme = theme;
    this.applyThemePalette(theme);
  }

  private applyThemePalette(theme: SculptureTheme): void {
    const isDark = theme === 'dark';
    if (this.prismMat) {
      this.prismMat.color.setHex(isDark ? 0xa5b4fc : 0xc4b5fd);
      this.prismMat.emissive.setHex(isDark ? 0x38bdf8 : 0x1746b5);
      this.prismMat.emissiveIntensity = isDark ? 0.36 : 0.24;
      this.prismMat.opacity = isDark ? 0.78 : 0.74;
    }
    if (this.roseMat) {
      this.roseMat.color.setHex(isDark ? 0xf9a8d4 : 0xf4a8b8);
      this.roseMat.emissive.setHex(isDark ? 0xf59e0b : 0xd6b44a);
      this.roseMat.emissiveIntensity = isDark ? 0.32 : 0.22;
      this.roseMat.opacity = isDark ? 0.8 : 0.76;
    }
    if (this.coreMat) {
      this.coreMat.color.setHex(isDark ? 0x38bdf8 : 0x7dd3fc);
      this.coreMat.emissive.setHex(isDark ? 0x6366f1 : 0x1746b5);
      this.coreMat.emissiveIntensity = isDark ? 0.48 : 0.34;
      this.coreMat.opacity = isDark ? 0.9 : 0.88;
    }
    if (this.fresnelUniforms) {
      this.fresnelUniforms.uColorA.value.setHex(isDark ? 0x38bdf8 : 0x1746b5);
      this.fresnelUniforms.uColorB.value.setHex(isDark ? 0xfde68a : 0xd97706);
      this.fresnelUniforms.uIntensity.value = isDark ? 0.88 : 0.68;
    }
    if (this.particleMaterial) {
      this.particleMaterial.color.setHex(isDark ? 0x7dd3fc : 0x1746b5);
      this.particleMaterial.opacity = isDark ? 0.86 : 0.72;
    }
    if (this.keyLight) this.keyLight.intensity = isDark ? 2.8 : 2.4;
    if (this.fillLight) this.fillLight.intensity = isDark ? 2.4 : 2.1;
  }

  public setPointer(nx: number, ny: number): void {
    this.targetPointerX = Math.max(-0.5, Math.min(0.5, nx));
    this.targetPointerY = Math.max(-0.5, Math.min(0.5, ny));
  }

  public setHovered(hovered: boolean): void {
    this.isHovered = hovered;
    if (!hovered) {
      this.targetHoverSpin = 0;
    }
  }

  public setHoverSpin(nx: number, ny = 0): void {
    const clampedX = Math.max(-0.5, Math.min(0.5, nx));
    const clampedY = Math.max(-0.5, Math.min(0.5, ny));
    // Gentle, refined spin boost near center (reduced speed so motion feels composed and shiny)
    const centerDist = Math.hypot(clampedX, clampedY);
    const centerBoost = Math.max(0, 1 - centerDist / 0.42);
    const directional = clampedX >= 0 ? 1 : -1;
    this.targetHoverSpin = directional * (0.45 + centerBoost * 1.45) + clampedX * 0.9;
  }

  public triggerSpin(): void {
    this.spinVelocity = Math.min(18, this.spinVelocity + 9.5);
  }

  public startHoldExplosion(): void {
    if (this.explosionPhase === 'exploding' || this.explosionPhase === 'holding') return;
    this.explosionPhase = 'exploding';
    this.explosionStartedAt = performance.now();
  }

  public releaseHoldExplosion(): void {
    if (this.explosionPhase === 'exploding' || this.explosionPhase === 'holding') {
      this.explosionPhase = 'reassembling';
    }
  }

  public resize(width: number, height: number): void {
    if (!this.renderer || !this.camera || width <= 0 || height <= 0) return;
    this.tier = resolveViewportTier(width);
    this.camera.aspect = width / height;
    this.camera.position.z = this.tier === 'mobile' ? 5.6 : 5.05;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  public setPaused(paused: boolean): void {
    if (this.paused === paused) return;
    this.paused = paused;
    if (!paused && !this.disposed) {
      this.lastFrameTime = performance.now();
      this.startLoop();
    } else if (paused && this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private startLoop(): void {
    if (this.rafId || this.paused || this.disposed) return;
    const tick = (now: number) => {
      if (this.paused || this.disposed) {
        this.rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;
      const elapsed = (now - this.startTime) / 1000;

      this.update(elapsed, dt, now);
      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private updateLightning(elapsed: number, energyBoost: number): void {
    for (const arc of this.lightningArcs) {
      if (energyBoost > 0.25) {
        arc.material.opacity = Math.min(0.85, 0.35 + energyBoost * 0.5);
      } else if (elapsed >= arc.nextFlashAt && elapsed <= arc.nextFlashAt + arc.flashDuration) {
        const progress = (elapsed - arc.nextFlashAt) / arc.flashDuration;
        arc.material.opacity = Math.sin(progress * Math.PI) * 0.58;
      } else {
        arc.material.opacity = 0;
        if (elapsed > arc.nextFlashAt + arc.flashDuration) {
          arc.nextFlashAt = elapsed + 2.2 + ((Math.sin(elapsed * 3.1 + arc.seed) + 1) * 1.4);
        }
      }

      if (arc.material.opacity > 0.02) {
        const posAttr = arc.line.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const baseAngle = arc.seed + elapsed * 1.4;
        const spread = 1 + energyBoost * 1.25;
        for (let i = 0; i < 12; i++) {
          const t = i / 11;
          const r = (0.45 + t * 0.85) * spread;
          const jitter = Math.sin(elapsed * 32 + i * 4.7 + arc.seed) * 0.09 * (1 - Math.abs(t - 0.5) * 1.4);
          arr[i * 3] = Math.cos(baseAngle + t * 1.1) * r + jitter;
          arr[i * 3 + 1] = (t - 0.5) * 1.4 * spread + jitter;
          arr[i * 3 + 2] = Math.sin(baseAngle + t * 1.1) * r - jitter;
        }
        posAttr.needsUpdate = true;
      }
    }
  }

  private update(elapsed: number, dt: number, now: number): void {
    if (!this.rootGroup) return;

    // 1. Explosion / Reassembly envelope
    if (this.explosionPhase === 'exploding') {
      this.explosionAmount = Math.min(1, this.explosionAmount + dt * 2.8);
      if (this.explosionAmount >= 1 && now - this.explosionStartedAt > 700) {
        this.explosionPhase = 'holding';
      }
    } else if (this.explosionPhase === 'reassembling') {
      this.explosionAmount = Math.max(0, this.explosionAmount - dt * 1.75);
      if (this.explosionAmount <= 0.001) {
        this.explosionAmount = 0;
        this.explosionPhase = 'idle';
      }
    }
    const expEase =
      this.explosionAmount < 0.5
        ? 2 * this.explosionAmount * this.explosionAmount
        : 1 - Math.pow(-2 * this.explosionAmount + 2, 2) / 2;

    // 2. Smooth pointer parallax, hover ring luminosity, and pointer-driven spin control
    const lerpRate = Math.min(1, dt * 8.5);
    this.currentPointerX += (this.targetPointerX - this.currentPointerX) * lerpRate;
    this.currentPointerY += (this.targetPointerY - this.currentPointerY) * lerpRate;
    this.hoverGlow += ((this.isHovered ? 1 : 0) - this.hoverGlow) * Math.min(1, dt * 6.5);
    this.currentHoverSpin += (this.targetHoverSpin - this.currentHoverSpin) * Math.min(1, dt * 5.5);

    if (Math.abs(this.currentHoverSpin) > 0.01) {
      this.accumulatedSpin += this.currentHoverSpin * dt;
    }

    // Apply subtle luminous glow when cursor is placed on the 3D element (preserving original light colors)
    const isDark = this.theme === 'dark';
    const centerDist = Math.hypot(this.currentPointerX, this.currentPointerY);
    const centerProximity = this.isHovered ? Math.max(0, 1 - centerDist / 0.4) : 0;
    const shineBoost = this.hoverGlow * 0.42 + centerProximity * 0.45;
    if (this.prismMat) {
      this.prismMat.emissiveIntensity = (isDark ? 0.36 : 0.24) + shineBoost;
      this.prismMat.opacity = Math.min(0.95, (isDark ? 0.78 : 0.74) + this.hoverGlow * 0.14);
    }
    if (this.roseMat) {
      this.roseMat.emissiveIntensity = (isDark ? 0.32 : 0.22) + shineBoost * 0.9;
      this.roseMat.opacity = Math.min(0.95, (isDark ? 0.8 : 0.76) + this.hoverGlow * 0.12);
    }
    if (this.coreMat) {
      this.coreMat.emissiveIntensity = (isDark ? 0.48 : 0.34) + shineBoost;
    }

    // 3. Click-to-spin velocity decay
    if (this.spinVelocity > 0.01) {
      this.accumulatedSpin += this.spinVelocity * dt;
      this.spinVelocity *= Math.pow(0.08, dt);
    } else {
      this.spinVelocity = 0;
    }

    // 4. Continuous organic floating & 360-degree multi-axis rotation
    const floatY = Math.sin(elapsed * 0.95) * 0.11 + Math.sin(elapsed * 1.6) * 0.035;
    const floatX = Math.cos(elapsed * 0.65) * 0.04;
    this.rootGroup.position.set(
      floatX + this.currentPointerX * 0.24,
      floatY - this.currentPointerY * 0.2,
      0,
    );
    this.rootGroup.rotation.set(
      0.32 + Math.sin(elapsed * 0.42) * 0.14 + this.currentPointerY * 0.52,
      elapsed * 0.26 + this.accumulatedSpin + this.currentPointerX * 0.68,
      0.1 + Math.cos(elapsed * 0.38) * 0.08,
    );

    // 5. Secondary independent motion & explosion dispersion on rings (never contract on center hover)
    for (const node of this.ringNodes) {
      const breathe = 1 + Math.sin(elapsed * 1.3 + node.phase) * 0.025 + centerProximity * 0.04;
      node.mesh.scale.set(
        node.baseScale.x * breathe,
        node.baseScale.y * (1 + Math.cos(elapsed * 1.1 + node.phase) * 0.025 + centerProximity * 0.04),
        node.baseScale.z * breathe,
      );
      node.mesh.position.copy(node.explodeDir).multiplyScalar(expEase * 1.15);
      node.mesh.rotation.set(
        node.baseRot.x + elapsed * node.orbitSpeed * 0.45 + expEase * node.explodeSpin.x,
        node.baseRot.y + elapsed * node.orbitSpeed + expEase * node.explodeSpin.y,
        node.baseRot.z + expEase * node.explodeSpin.z,
      );
    }

    // 6. Core counter-rotation & Fresnel shader pulse
    if (this.coreMesh && this.fresnelShell) {
      const coreScale = 1 + Math.sin(elapsed * 1.9) * 0.04 + expEase * 0.28;
      this.coreMesh.rotation.set(elapsed * 0.45, -elapsed * 0.62, elapsed * 0.25);
      this.coreMesh.scale.set(0.84 * coreScale, 1.36 * coreScale, 0.84 * coreScale);
      this.fresnelShell.rotation.copy(this.coreMesh.rotation);
      this.fresnelShell.scale.set(0.96 * coreScale, 1.48 * coreScale, 0.96 * coreScale);
    }
    if (this.fresnelUniforms) {
      this.fresnelUniforms.uTime.value = elapsed;
      this.fresnelUniforms.uIntensity.value = (isDark ? 0.88 : 0.68) + this.hoverGlow * 0.55;
    }

    // 7. Dynamic orbital point light
    if (this.orbitLight) {
      this.orbitLight.position.set(
        Math.cos(elapsed * 0.9) * 2.2,
        1.1 + Math.sin(elapsed * 1.2) * 0.8,
        Math.sin(elapsed * 0.9) * 2.2,
      );
      this.orbitLight.intensity = 2.8 + this.hoverGlow * 2.4 + expEase * 3.5;
    }

    // Smooth camera pullback during peak explosion so outer rings never clip canvas edges
    if (this.camera) {
      const baseZ = this.tier === 'mobile' ? 5.6 : 5.05;
      this.camera.position.z = baseZ + expEase * 0.85;
    }

    // 8. Floating particles + explosion dispersion trails
    if (this.particlePoints && this.particleHomePositions && this.particleExplodeDirs) {
      const posAttr = this.particlePoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const count = arr.length / 3;
      for (let i = 0; i < count; i++) {
        const hx = this.particleHomePositions[i * 3];
        const hy = this.particleHomePositions[i * 3 + 1];
        const hz = this.particleHomePositions[i * 3 + 2];
        const dx = this.particleExplodeDirs[i * 3];
        const dy = this.particleExplodeDirs[i * 3 + 1];
        const dz = this.particleExplodeDirs[i * 3 + 2];
        const drift = Math.sin(elapsed * 1.2 + i * 0.4) * 0.08;
        const burst = expEase * 1.45;
        arr[i * 3] = hx + dx * burst + drift;
        arr[i * 3 + 1] = hy + dy * burst + Math.cos(elapsed * 1.1 + i * 0.3) * 0.08;
        arr[i * 3 + 2] = hz + dz * burst - drift;
      }
      posAttr.needsUpdate = true;
      this.particlePoints.rotation.y = elapsed * 0.14;
      if (this.particleMaterial) {
        this.particleMaterial.size = (this.tier === 'mobile' ? 0.055 : 0.044) * (1 + expEase * 0.75);
      }
    }

    // 9. Subtle artistic lightning discharges (flare brightly when hovering near center)
    this.updateLightning(elapsed, Math.max(expEase, centerProximity * 0.65));
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.contextLostHandler) {
      this.canvas.removeEventListener('webglcontextlost', this.contextLostHandler);
      this.contextLostHandler = null;
    }
    if (this.contextRestoredHandler) {
      this.canvas.removeEventListener('webglcontextrestored', this.contextRestoredHandler);
      this.contextRestoredHandler = null;
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    for (const item of this.disposables) {
      item.dispose();
    }
    this.disposables = [];
    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
  }
}
