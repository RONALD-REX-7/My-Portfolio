/**
 * Zero-dependency WebGL telemetry sculpture engine for RONALD REX C H.
 * Renders the 3 interconnected engineering layers:
 *   Layer 0 · Silicon Core (register octa-prism lattice + copper bond pads)
 *   Layer 1 · Cloud & IoT Orbital Backhaul (inclined geodesic rings + uplink arcs)
 *   Layer 2 · Edge AI / TinyML Swarm (Fibonacci node shell + travelling GPU signal packets)
 */

export type TelemetryLayerIndex = 0 | 1 | 2 | null;

export interface TelemetryEngineHandle {
  setActiveLayer: (layer: TelemetryLayerIndex) => void;
  triggerPulse: () => void;
  destroy: () => void;
}

const LINE_VS = `#version 300 es
precision highp float;
in vec3 aPosition;
in vec3 aColor;
in float aLayer;
uniform mat4 uMvp;
uniform float uActiveLayer;
out vec3 vColor;
out float vAlpha;
void main() {
  vec4 pos = uMvp * vec4(aPosition, 1.0);
  gl_Position = pos;
  float depthFade = clamp(1.36 - (pos.w - 4.4) * 0.28, 0.45, 1.0);
  float boost = (uActiveLayer < -0.5) ? 1.0 : (abs(aLayer - uActiveLayer) < 0.2 ? 1.0 : 0.22);
  vColor = aColor;
  vAlpha = depthFade * boost;
}`;

const LINE_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
out vec4 outColor;
void main() {
  outColor = vec4(vColor * vAlpha, vAlpha);
}`;

const POINT_VS = `#version 300 es
precision highp float;
in vec3 aPosition;
in vec3 aColor;
in float aSize;
in float aLayer;
uniform mat4 uMvp;
uniform float uPixelRatio;
uniform float uActiveLayer;
uniform float uPulseWave;
out vec3 vColor;
out float vAlpha;
void main() {
  vec4 pos = uMvp * vec4(aPosition, 1.0);
  gl_Position = pos;
  float r = length(aPosition);
  float waveHit = exp(-pow((r - uPulseWave * 2.2) * 3.0, 2.0)) * step(0.01, uPulseWave);
  float depthFade = clamp(1.36 - (pos.w - 4.4) * 0.26, 0.50, 1.0);
  float layerBoost = (uActiveLayer < -0.5) ? 1.0 : (abs(aLayer - uActiveLayer) < 0.2 ? 1.05 : 0.22);
  gl_PointSize = aSize * uPixelRatio * (5.8 / max(pos.w, 1.0)) * (1.0 + waveHit * 0.65);
  vColor = mix(aColor, vec3(0.70, 0.36, 0.24), waveHit * 0.6);
  vAlpha = clamp(depthFade * layerBoost + waveHit * 0.35, 0.22, 1.0);
}`;

const POINT_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vAlpha;
out vec4 outColor;
void main() {
  vec2 d = gl_PointCoord - vec2(0.5);
  float dist = length(d);
  if (dist > 0.5) discard;
  float halo = smoothstep(0.5, 0.14, dist);
  float a = vAlpha * halo;
  outColor = vec4(vColor * a, a);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function perspective(fovY: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovY * 0.5);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function multiplyMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function modelViewMatrix(rotX: number, rotY: number, dist: number): Float32Array {
  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  // R_x * R_y with camera translation z = -dist
  return new Float32Array([
    cy, sx * sy, -cx * sy, 0,
    0, cx, sx, 0,
    sy, -sx * cy, cx * cy, 0,
    0, 0, -dist, 1,
  ]);
}

interface PacketSpec {
  p0: [number, number, number];
  p1: [number, number, number];
  p2: [number, number, number];
  phase: number;
  speed: number;
  layer: number;
  color: [number, number, number];
}

function quadBezier(
  out: Float32Array,
  offset: number,
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  t: number,
): void {
  const it = 1 - t;
  const w0 = it * it;
  const w1 = 2 * it * t;
  const w2 = t * t;
  out[offset] = w0 * p0[0] + w1 * p1[0] + w2 * p2[0];
  out[offset + 1] = w0 * p0[1] + w1 * p1[1] + w2 * p2[1];
  out[offset + 2] = w0 * p0[2] + w1 * p1[2] + w2 * p2[2];
}

export function mountTelemetryCore(
  container: HTMLElement,
  onReady?: () => void,
): TelemetryEngineHandle | null {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.setAttribute('aria-hidden', 'true');

  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const lineProg = linkProgram(gl, LINE_VS, LINE_FS);
  const pointProg = linkProgram(gl, POINT_VS, POINT_FS);
  if (!lineProg || !pointProg) return null;

  // Color tokens aligned with Alabaster/Slate-Navy/Cobalt/Copper palette
  const NAVY: [number, number, number] = [15 / 255, 27 / 255, 51 / 255];
  const COBALT: [number, number, number] = [30 / 255, 78 / 255, 140 / 255];
  const COPPER: [number, number, number] = [178 / 255, 93 / 255, 61 / 255];

  const lineVerts: number[] = [];
  const staticPoints: number[] = [];

  const pushSeg = (
    a: [number, number, number],
    b: [number, number, number],
    color: [number, number, number],
    layer: number,
  ) => {
    lineVerts.push(a[0], a[1], a[2], color[0], color[1], color[2], layer);
    lineVerts.push(b[0], b[1], b[2], color[0], color[1], color[2], layer);
  };

  const pushStaticPt = (
    p: [number, number, number],
    color: [number, number, number],
    size: number,
    layer: number,
  ) => {
    staticPoints.push(p[0], p[1], p[2], color[0], color[1], color[2], size, layer);
  };

  // --- LAYER 0: Silicon Core (Octahedral register core + internal cube lattice) ---
  const octPts: [number, number, number][] = [
    [0, 0.72, 0], [0.72, 0, 0], [0, 0, 0.72],
    [-0.72, 0, 0], [0, 0, -0.72], [0, -0.72, 0],
  ];
  const octEdges = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1],
  ];
  for (const [i, j] of octEdges) {
    pushSeg(octPts[i]!, octPts[j]!, NAVY, 0);
  }
  for (const p of octPts) {
    pushStaticPt(p, COPPER, 7.5, 0);
  }
  // Inner silicon die cube
  const s = 0.28;
  const cubePts: [number, number, number][] = [
    [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s],
    [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s],
  ];
  const cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  for (const [i, j] of cubeEdges) {
    pushSeg(cubePts[i]!, cubePts[j]!, COBALT, 0);
  }

  // --- LAYER 1: Cloud & IoT Orbital Rings + Telemetry Splines ---
  const ringNodes: [number, number, number][] = [];
  const addTiltedRing = (
    radius: number,
    segments: number,
    tiltX: number,
    tiltZ: number,
    color: [number, number, number],
    dashed: boolean,
  ) => {
    const cx = Math.cos(tiltX);
    const sx = Math.sin(tiltX);
    const cz = Math.cos(tiltZ);
    const sz = Math.sin(tiltZ);
    for (let i = 0; i < segments; i += 1) {
      if (dashed && i % 2 === 1) continue;
      const t0 = (i / segments) * Math.PI * 2;
      const t1 = ((i + 1) / segments) * Math.PI * 2;
      const rot = (theta: number): [number, number, number] => {
        const x0 = Math.cos(theta) * radius;
        const z0 = Math.sin(theta) * radius;
        const y1 = -z0 * sx;
        const z1 = z0 * cx;
        return [x0 * cz - y1 * sz, x0 * sz + y1 * cz, z1];
      };
      const a = rot(t0);
      const b = rot(t1);
      pushSeg(a, b, color, 1);
      if (i % 8 === 0) {
        ringNodes.push(a);
        pushStaticPt(a, COBALT, 5.8, 1);
      }
    }
  };

  addTiltedRing(1.36, 72, Math.PI * 0.34, 0.24, COBALT, false);
  addTiltedRing(1.48, 64, -Math.PI * 0.28, -0.45, COPPER, true);

  // --- LAYER 2: Edge AI / TinyML Spherical Swarm & Cross-Layer Data Packet Curves ---
  const edgeNodes: [number, number, number][] = [];
  const nodeCount = 34;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < nodeCount; i += 1) {
    const y = 1 - (i / (nodeCount - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const pt: [number, number, number] = [Math.cos(theta) * r * 1.92, y * 1.92, Math.sin(theta) * r * 1.92];
    edgeNodes.push(pt);
    pushStaticPt(pt, i % 3 === 0 ? COPPER : NAVY, i % 3 === 0 ? 5.6 : 4.2, 2);
  }

  // Sparse geodesic wireframe between neighboring Edge nodes
  for (let i = 0; i < edgeNodes.length; i += 1) {
    for (let j = i + 1; j < edgeNodes.length; j += 1) {
      const a = edgeNodes[i]!;
      const b = edgeNodes[j]!;
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const dz = a[2] - b[2];
      if (dx * dx + dy * dy + dz * dz < 1.32) {
        pushSeg(a, b, NAVY, 2);
      }
    }
  }

  // Dynamic packets flying Silicon -> Cloud Ring -> Edge Shell
  const packets: PacketSpec[] = [];
  for (let i = 0; i < 20; i += 1) {
    const p0 = octPts[i % octPts.length]!;
    const p1 = ringNodes[i % ringNodes.length] ?? [0, 1.3, 0];
    const p2 = edgeNodes[(i * 3) % edgeNodes.length]!;
    packets.push({
      p0,
      p1: [p1[0] * 1.08, p1[1] * 1.08, p1[2] * 1.08],
      p2,
      phase: (i / 20) % 1,
      speed: 0.28 + (i % 5) * 0.04,
      layer: i % 3,
      color: i % 2 === 0 ? COPPER : COBALT,
    });
  }

  const lineBufferData = new Float32Array(lineVerts);
  const lineVertexCount = lineBufferData.length / 7;
  const lineVao = gl.createVertexArray();
  const lineVbo = gl.createBuffer();
  gl.bindVertexArray(lineVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, lineVbo);
  gl.bufferData(gl.ARRAY_BUFFER, lineBufferData, gl.STATIC_DRAW);

  const lPos = gl.getAttribLocation(lineProg, 'aPosition');
  const lCol = gl.getAttribLocation(lineProg, 'aColor');
  const lLay = gl.getAttribLocation(lineProg, 'aLayer');
  const lStride = 7 * 4;
  gl.enableVertexAttribArray(lPos);
  gl.vertexAttribPointer(lPos, 3, gl.FLOAT, false, lStride, 0);
  gl.enableVertexAttribArray(lCol);
  gl.vertexAttribPointer(lCol, 3, gl.FLOAT, false, lStride, 3 * 4);
  gl.enableVertexAttribArray(lLay);
  gl.vertexAttribPointer(lLay, 1, gl.FLOAT, false, lStride, 6 * 4);

  const totalPtsCount = staticPoints.length / 8 + packets.length;
  const ptArray = new Float32Array(totalPtsCount * 8);
  ptArray.set(staticPoints, 0);
  const packetStartFloat = staticPoints.length;

  const ptVao = gl.createVertexArray();
  const ptVbo = gl.createBuffer();
  gl.bindVertexArray(ptVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, ptVbo);
  gl.bufferData(gl.ARRAY_BUFFER, ptArray.byteLength, gl.DYNAMIC_DRAW);

  const pPos = gl.getAttribLocation(pointProg, 'aPosition');
  const pCol = gl.getAttribLocation(pointProg, 'aColor');
  const pSiz = gl.getAttribLocation(pointProg, 'aSize');
  const pLay = gl.getAttribLocation(pointProg, 'aLayer');
  const pStride = 8 * 4;
  gl.enableVertexAttribArray(pPos);
  gl.vertexAttribPointer(pPos, 3, gl.FLOAT, false, pStride, 0);
  gl.enableVertexAttribArray(pCol);
  gl.vertexAttribPointer(pCol, 3, gl.FLOAT, false, pStride, 3 * 4);
  gl.enableVertexAttribArray(pSiz);
  gl.vertexAttribPointer(pSiz, 1, gl.FLOAT, false, pStride, 6 * 4);
  gl.enableVertexAttribArray(pLay);
  gl.vertexAttribPointer(pLay, 1, gl.FLOAT, false, pStride, 7 * 4);

  const uLineMvp = gl.getUniformLocation(lineProg, 'uMvp');
  const uLineLayer = gl.getUniformLocation(lineProg, 'uActiveLayer');
  const uPtMvp = gl.getUniformLocation(pointProg, 'uMvp');
  const uPtDpr = gl.getUniformLocation(pointProg, 'uPixelRatio');
  const uPtLayer = gl.getUniformLocation(pointProg, 'uActiveLayer');
  const uPtPulse = gl.getUniformLocation(pointProg, 'uPulseWave');

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let width = 1;
  let height = 1;
  let dpr = 1;

  const resize = () => {
    const rect = container.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width * dpr));
    height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  };

  container.appendChild(canvas);
  resize();

  let activeLayer: TelemetryLayerIndex = null;
  let targetTiltX = 0.24;
  let targetTiltY = 0.45;
  let curTiltX = 0.24;
  let curTiltY = 0.45;
  let baseSpin = 0;
  let impulseVel = 0;
  let pulseWave = 0;
  let inView = true;
  let tabVisible = document.visibilityState === 'visible';
  let rafId = 0;
  let lastTs = performance.now();

  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const io = new IntersectionObserver(
    ([entry]) => {
      inView = Boolean(entry?.isIntersecting);
      if (inView && tabVisible && rafId === 0) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    },
    { threshold: 0.05 },
  );
  io.observe(container);

  const onVisibility = () => {
    tabVisible = document.visibilityState === 'visible';
    if (inView && tabVisible && rafId === 0) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetTiltY = 0.45 + nx * 0.55;
    targetTiltX = 0.24 + ny * 0.35;
  };

  const onPointerLeave = () => {
    targetTiltX = 0.24;
    targetTiltY = 0.45;
  };

  const onClick = () => {
    impulseVel = Math.min(2.6, impulseVel + 1.35);
    pulseWave = 0.02;
  };

  container.addEventListener('pointermove', onPointerMove, { passive: true });
  container.addEventListener('pointerleave', onPointerLeave, { passive: true });
  container.addEventListener('click', onClick);

  const scratchPos = new Float32Array(3);

  function frame(now: number) {
    if (!inView || !tabVisible || !gl) {
      rafId = 0;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    // Update damped momentum and pulse wave
    baseSpin += dt * (0.24 + impulseVel);
    impulseVel *= Math.exp(-3.4 * dt);
    if (pulseWave > 0) {
      pulseWave += dt * 1.45;
      if (pulseWave > 1.25) pulseWave = 0;
    }

    curTiltX += (targetTiltX - curTiltX) * Math.min(1, dt * 6);
    curTiltY += (targetTiltY - curTiltY) * Math.min(1, dt * 6);

    const proj = perspective((40 * Math.PI) / 180, width / height, 0.1, 40);
    const camDist = width < height * 0.9 ? 6.5 : 5.95;
    const mv = modelViewMatrix(curTiltX, curTiltY + baseSpin, camDist);
    const mvp = multiplyMat4(proj, mv);

    // Update streaming GPU signal packet positions
    const timeSec = now * 0.001;
    for (let i = 0; i < packets.length; i += 1) {
      const pk = packets[i]!;
      const t = (pk.phase + timeSec * pk.speed) % 1;
      quadBezier(scratchPos, 0, pk.p0, pk.p1, pk.p2, t);
      const base = packetStartFloat + i * 8;
      ptArray[base] = scratchPos[0]!;
      ptArray[base + 1] = scratchPos[1]!;
      ptArray[base + 2] = scratchPos[2]!;
      ptArray[base + 3] = pk.color[0];
      ptArray[base + 4] = pk.color[1];
      ptArray[base + 5] = pk.color[2];
      ptArray[base + 6] = 8.4;
      ptArray[base + 7] = pk.layer;
    }

    gl.clear(gl.COLOR_BUFFER_BIT);
    const layerVal = activeLayer === null ? -1.0 : activeLayer;

    gl.useProgram(lineProg);
    gl.bindVertexArray(lineVao);
    gl.uniformMatrix4fv(uLineMvp, false, mvp);
    gl.uniform1f(uLineLayer, layerVal);
    gl.drawArrays(gl.LINES, 0, lineVertexCount);

    gl.useProgram(pointProg);
    gl.bindVertexArray(ptVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, ptVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, ptArray);
    gl.uniformMatrix4fv(uPtMvp, false, mvp);
    gl.uniform1f(uPtDpr, dpr);
    gl.uniform1f(uPtLayer, layerVal);
    gl.uniform1f(uPtPulse, pulseWave);
    gl.drawArrays(gl.POINTS, 0, totalPtsCount);

    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);
  onReady?.();

  return {
    setActiveLayer(layer: TelemetryLayerIndex) {
      activeLayer = layer;
    },
    triggerPulse() {
      impulseVel = Math.min(2.6, impulseVel + 1.15);
      pulseWave = 0.02;
    },
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('click', onClick);
      gl.deleteBuffer(lineVbo);
      gl.deleteBuffer(ptVbo);
      gl.deleteVertexArray(lineVao);
      gl.deleteVertexArray(ptVao);
      gl.deleteProgram(lineProg);
      gl.deleteProgram(pointProg);
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    },
  };
}
