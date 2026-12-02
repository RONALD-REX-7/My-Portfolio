/**
 * Lightweight WebGL2 Architectural 3D Crystal RR Monogram Engine
 * Zero external 3D library dependencies (~7 KB minified).
 * Renders an interlocked double-R extruded beveled prism with sapphire crystal,
 * deep navy core, and restrained oxidized copper specular accents.
 */

export type MonogramFocusLayer = 'overview' | 'silicon' | 'cloud' | 'edge';

export interface MonogramEngineHandle {
  setLayer: (layer: MonogramFocusLayer) => void;
  dispose: () => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function mulMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4Translate(x: number, y: number, z: number): Float32Array {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    x, y, z, 1,
  ]);
}

function mat4RotateX(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return new Float32Array([
    1, 0, 0, 0,
    0, c, s, 0,
    0, -s, c, 0,
    0, 0, 0, 1,
  ]);
}

function mat4RotateY(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return new Float32Array([
    c, 0, -s, 0,
    0, 1, 0, 0,
    s, 0, c, 0,
    0, 0, 0, 1,
  ]);
}

/**
 * Push a closed quad prism extruded along Z [zBack, zFront], tagged with
 * layerRole (0 = navy rear R, 1 = crystal front R, 2 = copper bevel accent)
 */
function appendBeveledQuadPrism(
  data: number[],
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  zBack: number,
  zFront: number,
  offsetX: number,
  offsetY: number,
  layerRole: number,
): void {
  const pts2d = [p0, p1, p2, p3];
  // Slight front bevel taper gives authentic cut-crystal facet reflections
  const cx = (p0[0] + p1[0] + p2[0] + p3[0]) * 0.25;
  const cy = (p0[1] + p1[1] + p2[1] + p3[1]) * 0.25;

  const frontVerts: Vec3[] = pts2d.map(([x, y]) => ({
    x: cx + (x - cx) * 0.93 + offsetX,
    y: cy + (y - cy) * 0.93 + offsetY,
    z: zFront,
  }));
  const backVerts: Vec3[] = pts2d.map(([x, y]) => ({
    x: x + offsetX,
    y: y + offsetY,
    z: zBack,
  }));

  const pushTri = (a: Vec3, b: Vec3, c: Vec3, faceRole: number) => {
    const n = normalize(cross(sub(b, a), sub(c, a)));
    for (const v of [a, b, c]) {
      data.push(v.x, v.y, v.z, n.x, n.y, n.z, faceRole);
    }
  };

  // Front crystal face
  pushTri(frontVerts[0], frontVerts[1], frontVerts[2], layerRole);
  pushTri(frontVerts[0], frontVerts[2], frontVerts[3], layerRole);

  // Back face
  pushTri(backVerts[2], backVerts[1], backVerts[0], layerRole === 1 ? 0 : layerRole);
  pushTri(backVerts[3], backVerts[2], backVerts[0], layerRole === 1 ? 0 : layerRole);

  // Beveled perimeter side walls
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const edgeRole = layerRole === 2 ? 2 : layerRole;
    pushTri(backVerts[i], backVerts[j], frontVerts[j], edgeRole);
    pushTri(backVerts[i], frontVerts[j], frontVerts[i], edgeRole);
  }
}

/**
 * Append a single crisp geometric letter 'R' built from convex prism segments.
 */
function appendLetterR(
  data: number[],
  offsetX: number,
  offsetY: number,
  zBack: number,
  zFront: number,
  primaryRole: number,
  accentRole: number,
): void {
  // 1. Vertical Spine
  appendBeveledQuadPrism(
    data,
    [-0.38, -0.58],
    [-0.17, -0.58],
    [-0.17, 0.58],
    [-0.38, 0.58],
    zBack,
    zFront,
    offsetX,
    offsetY,
    primaryRole,
  );

  // 2. Top Shoulder Bar
  appendBeveledQuadPrism(
    data,
    [-0.18, 0.36],
    [0.20, 0.36],
    [0.25, 0.58],
    [-0.18, 0.58],
    zBack,
    zFront,
    offsetX,
    offsetY,
    primaryRole,
  );

  // 3. Outer Right Faceted Bowl Curve (overlapping seams for monolithic crystal silhouette)
  appendBeveledQuadPrism(
    data,
    [0.14, 0.36],
    [0.36, 0.24],
    [0.40, 0.42],
    [0.20, 0.58],
    zBack,
    zFront,
    offsetX,
    offsetY,
    primaryRole,
  );
  appendBeveledQuadPrism(
    data,
    [0.19, 0.12],
    [0.41, 0.12],
    [0.41, 0.33],
    [0.19, 0.37],
    zBack,
    zFront,
    offsetX,
    offsetY,
    primaryRole,
  );
  appendBeveledQuadPrism(
    data,
    [0.14, -0.04],
    [0.34, 0.01],
    [0.40, 0.17],
    [0.19, 0.14],
    zBack,
    zFront,
    offsetX,
    offsetY,
    primaryRole,
  );

  // 4. Mid Cross Bridge
  appendBeveledQuadPrism(
    data,
    [-0.17, -0.04],
    [0.24, -0.04],
    [0.20, 0.14],
    [-0.17, 0.14],
    zBack,
    zFront,
    offsetX,
    offsetY,
    primaryRole,
  );

  // 5. Structural Diagonal Leg with copper inlaid edge prism
  appendBeveledQuadPrism(
    data,
    [-0.04, -0.02],
    [0.18, -0.02],
    [0.41, -0.58],
    [0.18, -0.58],
    zBack,
    zFront,
    offsetX,
    offsetY,
    accentRole,
  );
}

function buildMonogramGeometry(): Float32Array {
  const verts: number[] = [];
  // Rear R: deep architectural navy structural foundation
  appendLetterR(verts, -0.25, -0.05, -0.22, -0.02, 0, 0);
  // Front R: faceted crystal-cobalt foreground mark with copper structural leg accent
  appendLetterR(verts, 0.24, 0.06, 0.01, 0.24, 1, 2);
  // Crystal pedestal hairline prism
  appendBeveledQuadPrism(
    verts,
    [-0.78, -0.80],
    [0.78, -0.80],
    [0.72, -0.71],
    [-0.72, -0.71],
    -0.28,
    0.28,
    0,
    0,
    0,
  );
  return new Float32Array(verts);
}

const VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in float aRole;

uniform mat4 uProjection;
uniform mat4 uModelView;

out vec3 vNormal;
out vec3 vViewPos;
out float vRole;

void main() {
  vec4 mvPos = uModelView * vec4(aPosition, 1.0);
  vViewPos = mvPos.xyz;
  vNormal = mat3(uModelView) * aNormal;
  vRole = aRole;
  gl_Position = uProjection * mvPos;
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vNormal;
in vec3 vViewPos;
in float vRole;

uniform float uFocusIndex;

out vec4 fragColor;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vViewPos);
  vec3 L1 = normalize(vec3(0.62, 0.78, 0.72));
  vec3 L2 = normalize(vec3(-0.75, -0.35, 0.55));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  vec3 H = normalize(L1 + V);
  float spec = pow(max(dot(N, H), 0.0), 42.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

  vec3 navyBase = vec3(0.059, 0.106, 0.200);       // #0F1B33
  vec3 crystalBlue = vec3(0.118, 0.306, 0.549);    // #1E4E8C
  vec3 iceHighlight = vec3(0.620, 0.737, 0.878);   // #9EBCE0
  vec3 iceRim = vec3(0.894, 0.933, 0.973);         // #E4EEF8
  vec3 copperCore = vec3(0.698, 0.365, 0.239);     // #B25D3D
  vec3 copperSpec = vec3(0.910, 0.659, 0.549);     // #E8A88C

  vec3 color;
  if (vRole < 0.5) {
    // Deep navy rear R & plinth
    color = navyBase * (0.65 + 0.55 * diff1)
          + crystalBlue * (0.28 * diff2 + 0.55 * fresnel)
          + iceRim * (0.25 * spec);
  } else if (vRole < 1.5) {
    // Crystal-cobalt faceted front R
    float crystalShift = uFocusIndex == 2.0 ? 1.15 : 1.0;
    color = mix(crystalBlue, iceHighlight, 0.32 * diff1 + 0.45 * fresnel) * crystalShift
          + vec3(0.18) * diff2
          + mix(iceRim, vec3(1.0), 0.6) * (0.72 * spec + 0.34 * fresnel);
  } else {
    // Copper-accented architectural leg bevel (intensifies smoothly on Edge AI focus)
    float edgeBoost = uFocusIndex == 3.0 ? 1.22 : (uFocusIndex == 1.0 ? 1.08 : 1.0);
    color = mix(crystalBlue, copperCore, 0.68 * edgeBoost) * (0.62 + 0.50 * diff1)
          + copperSpec * (0.58 * spec + 0.32 * fresnel)
          + crystalBlue * (0.20 * diff2);
  }

  fragColor = vec4(clamp(color, 0.0, 1.0), 0.98);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function initWebglMonogramEngine(canvas: HTMLCanvasElement): MonogramEngineHandle | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'default',
  });
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const geometry = buildMonogramGeometry();
  const vertexCount = geometry.length / 7;

  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  if (!vao || !vbo) return null;

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, geometry, gl.STATIC_DRAW);

  const stride = 7 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 6 * 4);

  const uProj = gl.getUniformLocation(program, 'uProjection');
  const uMv = gl.getUniformLocation(program, 'uModelView');
  const uFocus = gl.getUniformLocation(program, 'uFocusIndex');

  let activeLayer: MonogramFocusLayer = 'overview';
  let targetRotX = 0.14;
  let targetRotY = -0.34;
  let rotX = 0.14;
  let rotY = -0.34;
  let pointerOffsetX = 0;
  let pointerOffsetY = 0;
  let isVisible = true;
  let rafId = 0;
  const startTime = performance.now();

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerOffsetY = Math.max(-0.42, Math.min(0.42, nx * 0.42));
    pointerOffsetX = Math.max(-0.24, Math.min(0.24, ny * 0.24));
  };

  const onPointerLeave = () => {
    pointerOffsetX = 0;
    pointerOffsetY = 0;
  };

  const onVisibility = () => {
    isVisible = !document.hidden;
  };

  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  };

  const render = (now: number) => {
    rafId = requestAnimationFrame(render);
    if (!isVisible) return;

    resize();

    const t = (now - startTime) * 0.001;
    let baseYaw = -0.30 + Math.sin(t * 0.65) * 0.18;
    let basePitch = 0.14 + Math.cos(t * 0.45) * 0.05;
    let focusCode = 0.0;

    if (activeLayer === 'silicon') {
      baseYaw = -0.48 + Math.sin(t * 0.5) * 0.1;
      basePitch = 0.18;
      focusCode = 1.0;
    } else if (activeLayer === 'cloud') {
      baseYaw = 0.28 + Math.sin(t * 0.5) * 0.1;
      basePitch = 0.12;
      focusCode = 2.0;
    } else if (activeLayer === 'edge') {
      baseYaw = 0.04 + Math.sin(t * 0.5) * 0.12;
      basePitch = -0.06;
      focusCode = 3.0;
    }

    targetRotY = baseYaw + pointerOffsetY;
    targetRotX = basePitch + pointerOffsetX;
    rotY += (targetRotY - rotY) * 0.08;
    rotX += (targetRotX - rotX) * 0.08;

    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindVertexArray(vao);

    const aspect = canvas.width / Math.max(1, canvas.height);
    const proj = mat4Perspective((38 * Math.PI) / 180, aspect, 0.1, 20);
    const mv = mulMat4(mat4Translate(0, -0.04, -3.15), mulMat4(mat4RotateX(rotX), mat4RotateY(rotY)));

    gl.uniformMatrix4fv(uProj, false, proj);
    gl.uniformMatrix4fv(uMv, false, mv);
    gl.uniform1f(uFocus, focusCode);

    gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
  };

  rafId = requestAnimationFrame(render);

  return {
    setLayer(layer: MonogramFocusLayer) {
      activeLayer = layer;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
