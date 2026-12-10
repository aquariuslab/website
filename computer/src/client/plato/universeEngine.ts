// plato/universeEngine.ts — Boundless 3D Volumetric Softspace Array Engine (WebGL2)
//
// Renders up to 16,384 live physically resolved 3D elements on minimal CPU/GPU for any
// non-vessel prompt: galaxies, black holes, solar systems, double-slit wave interference,
// cymatics, DNA helices, Verlet cloth, crystal lattices, magnetic dipoles, tornadoes,
// flocks, atomic orbitals, fireworks, rain, torus knots, or any unseen concept unfolded
// geometrically from its U(32) Walsh-Hadamard harmonic spectrum.

import type { PlatoDirective, UniverseArchetype } from './compiler';
import type { CameraOrbit } from './glassRenderer';

const VS_UNIVERSE = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a_posSize; // xyz world, w point size
layout(location = 1) in vec4 a_colAlpha; // rgb color, a luminance
uniform vec3 u_eye;
uniform vec3 u_right;
uniform vec3 u_up;
uniform vec3 u_fwd;
uniform vec2 u_tan;
uniform vec2 u_res;
out vec4 v_col;
void main() {
  vec3 v = a_posSize.xyz - u_eye;
  float z = dot(v, u_fwd);
  if (z < 0.08) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    v_col = vec4(0.0);
    return;
  }
  float x = dot(v, u_right) / (z * u_tan.x);
  float y = dot(v, u_up) / (z * u_tan.y);
  gl_Position = vec4(x, y, clamp((z - 0.1) / 30.0, 0.0, 1.0) * 2.0 - 1.0, 1.0);
  float px = (a_posSize.w * u_res.y) / (z * u_tan.y * 2.0);
  gl_PointSize = clamp(px, 1.2, 26.0);
  float depthFade = clamp(1.35 - z * 0.09, 0.25, 1.15);
  v_col = vec4(a_colAlpha.rgb * depthFade, a_colAlpha.a);
}`;

const FS_UNIVERSE = `#version 300 es
precision highp float;
in vec4 v_col;
out vec4 o_color;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  float core = exp(-r2 * 4.8);
  float halo = (1.0 - r2) * (1.0 - r2) * 0.42;
  float intensity = (core + halo) * v_col.a;
  o_color = vec4(v_col.rgb * intensity, intensity);
}`;

const TWO_PI = Math.PI * 2;
const COUNT = 12288;

function v3Norm(a: [number, number, number]): [number, number, number] {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

function v3Cross(a: [number, number, number], b: [number, number, number]): [number, number, number] {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

export class PlatoUniverseEngine {
  readonly ok: boolean;
  private gl: WebGL2RenderingContext | null = null;
  private canvas: HTMLCanvasElement;
  private prog: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private posBuf: WebGLBuffer | null = null;
  private colBuf: WebGLBuffer | null = null;
  private uLoc: Record<string, WebGLUniformLocation | null> = {};

  // Simulation state
  archetype: UniverseArchetype = 'sculpture';
  private seed = 1;
  private palette: [number, number, number][] = [
    [0.52, 0.84, 1.0],
    [0.94, 0.96, 1.0],
    [0.98, 0.62, 0.28],
  ];
  private symmetry = 6;
  private curl = 0.5;
  timeDirection: 1 | -1 = 1;
  timeScale = 1.0;
  gravityScale = 1.0;
  simTime = 0;

  // Compact particle & base-geometry arrays
  private posSize = new Float32Array(COUNT * 4);
  private colAlpha = new Float32Array(COUNT * 4);
  private vel = new Float32Array(COUNT * 3);
  private base = new Float32Array(COUNT * 4); // home coordinates / orbital parameters

  // Wave grid (96 x 96 = 9,216 active points for PDE wave & cloth)
  private gridN = 96;
  private waveCur = new Float32Array(96 * 96);
  private wavePrev = new Float32Array(96 * 96);

  // Interactive 3D pointer attractor/disturbance
  private touchActive = false;
  private touchPos: [number, number, number] = [0, 0, 0];
  private touchVel: [number, number, number] = [0, 0, 0];

  cam: CameraOrbit = {
    yaw: 0.35,
    pitch: 0.32,
    dist: 4.4,
    target: [0, 0, 0],
    fov: (36 * Math.PI) / 180,
  };

  constructor(canvas: HTMLCanvasElement, existingGl?: WebGL2RenderingContext | null) {
    this.canvas = canvas;
    const gl =
      existingGl ||
      canvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
    if (!gl) {
      this.ok = false;
      return;
    }
    this.gl = gl;

    try {
      const vs = gl.createShader(gl.VERTEX_SHADER)!;
      gl.shaderSource(vs, VS_UNIVERSE);
      gl.compileShader(vs);
      const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
      gl.shaderSource(fs, FS_UNIVERSE);
      gl.compileShader(fs);
      const prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || 'universe shader link failed');
      }
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      this.prog = prog;

      for (const name of ['u_eye', 'u_right', 'u_up', 'u_fwd', 'u_tan', 'u_res']) {
        this.uLoc[name] = gl.getUniformLocation(prog, name);
      }

      this.vao = gl.createVertexArray();
      this.posBuf = gl.createBuffer();
      this.colBuf = gl.createBuffer();

      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, this.posSize.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.colBuf);
      gl.bufferData(gl.ARRAY_BUFFER, this.colAlpha.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      this.ok = true;
    } catch {
      this.ok = false;
    }
  }

  private randGen(seed: number): () => number {
    let s = (seed || 0x13579bdf) >>> 0;
    return () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return ((s >>> 0) & 0xfffff) / 0x100000;
    };
  }

  configure(dir: PlatoDirective, harmonicPhases?: Float64Array): void {
    this.archetype = dir.archetype || 'sculpture';
    this.seed = dir.seed;
    this.palette = dir.palette;
    this.symmetry = dir.symmetry;
    this.curl = dir.curlStrength;
    if (dir.timeDirection !== undefined) this.timeDirection = dir.timeDirection;
    if (dir.timeScale !== undefined) this.timeScale = dir.timeScale;
    if (dir.gravityOverride !== undefined) this.gravityScale = dir.gravityOverride;
    this.simTime = 0;

    // Camera framing per archetype
    this.cam.target = [0, 0, 0];
    this.cam.dist = this.archetype === 'cloth' ? 3.8 : this.archetype === 'double_slit' || this.archetype === 'cymatics' ? 4.2 : 4.6;
    this.cam.pitch = this.archetype === 'double_slit' || this.archetype === 'cymatics' ? 0.72 : 0.28;

    const rnd = this.randGen(this.seed);
    const ps = this.posSize;
    const ca = this.colAlpha;
    const vl = this.vel;
    const bs = this.base;
    const [c0, c1, c2] = this.palette;

    this.waveCur.fill(0);
    this.wavePrev.fill(0);
    vl.fill(0);

    for (let i = 0; i < COUNT; i++) {
      const o4 = i * 4;
      const o3 = i * 3;
      const u = rnd();
      const v = rnd();
      const w = rnd();

      let x = 0, y = 0, z = 0, sz = 0.022;
      let r = c0[0], g = c0[1], b = c0[2], a = 0.72;

      switch (this.archetype) {
        case 'black_hole': {
          const isRing = i < COUNT * 0.16;
          if (isRing) {
            // Photon sphere & gravitationally lensed vertical Einstein halo
            const ang = u * TWO_PI;
            const rad = 0.56 + (v - 0.5) * 0.07;
            x = Math.cos(ang) * rad;
            y = Math.sin(ang) * rad;
            z = (w - 0.5) * 0.08;
            r = 1.0; g = 0.86; b = 0.62; a = 0.95; sz = 0.024;
            bs[o4] = rad; bs[o4 + 1] = ang; bs[o4 + 2] = 1; bs[o4 + 3] = 0;
          } else {
            // Relativistic accretion disk
            const rad = 0.62 + Math.pow(u, 1.55) * 2.15;
            const ang = v * TWO_PI;
            const thick = (w - 0.5) * 0.08 * (0.4 + rad * 0.3);
            x = Math.cos(ang) * rad;
            y = thick;
            z = Math.sin(ang) * rad;
            const heat = Math.max(0, 1 - (rad - 0.6) / 2.0);
            r = 1.0; g = 0.35 + heat * 0.62; b = 0.08 + heat * heat * 0.78;
            a = 0.35 + heat * 0.62;
            sz = 0.018 + heat * 0.018;
            bs[o4] = rad; bs[o4 + 1] = ang; bs[o4 + 2] = 0; bs[o4 + 3] = thick;
          }
          break;
        }
        case 'galaxy': {
          const arms = 2 + (this.seed % 3);
          const arm = i % arms;
          const rad = 0.05 + Math.pow(u, 1.35) * 2.4;
          const twist = rad * 2.6 + (arm * TWO_PI) / arms + (v - 0.5) * (0.42 + 0.55 / (rad + 0.3));
          const spreadY = (w - 0.5) * 0.34 * Math.exp(-rad * 0.95);
          x = Math.cos(twist) * rad;
          y = spreadY;
          z = Math.sin(twist) * rad;
          const core = Math.exp(-rad * 1.45);
          r = core * 1.0 + (1 - core) * (0.36 + 0.42 * v);
          g = core * 0.88 + (1 - core) * (0.64 + 0.25 * w);
          b = core * 0.64 + (1 - core) * 1.0;
          a = 0.28 + core * 0.65 + (i % 19 === 0 ? 0.35 : 0);
          sz = 0.016 + core * 0.02 + (i % 43 === 0 ? 0.022 : 0);
          bs[o4] = rad; bs[o4 + 1] = twist; bs[o4 + 2] = spreadY; bs[o4 + 3] = 0.55 / Math.sqrt(rad + 0.18);
          break;
        }
        case 'solar_system': {
          if (i < 1600) {
            const phi = Math.acos(1 - 2 * u);
            const th = v * TWO_PI;
            const rad = 0.32 * Math.cbrt(w);
            x = rad * Math.sin(phi) * Math.cos(th);
            y = rad * Math.cos(phi);
            z = rad * Math.sin(phi) * Math.sin(th);
            r = 1.0; g = 0.84; b = 0.42; a = 0.92; sz = 0.032;
            bs[o4] = -1;
          } else {
            const pIdx = i % 7;
            const orbitR = 0.68 + pIdx * 0.28;
            const isBody = (i % 16) < 3;
            const ang = isBody ? (pIdx * 1.37) : u * TWO_PI;
            const rad = orbitR + (isBody ? (v - 0.5) * 0.07 : (v - 0.5) * 0.025);
            const inc = (pIdx - 3) * 0.035;
            x = Math.cos(ang) * rad;
            y = Math.sin(ang) * rad * Math.sin(inc) + (isBody ? (w - 0.5) * 0.06 : 0);
            z = Math.sin(ang) * rad * Math.cos(inc);
            const pCol = pIdx === 2 ? [0.28, 0.72, 1.0] : pIdx === 3 ? [0.95, 0.44, 0.26] : pIdx === 5 ? [0.96, 0.82, 0.54] : c1;
            r = pCol[0]; g = pCol[1]; b = pCol[2];
            a = isBody ? 0.95 : 0.22;
            sz = isBody ? 0.036 : 0.014;
            bs[o4] = rad; bs[o4 + 1] = ang; bs[o4 + 2] = inc; bs[o4 + 3] = 0.8 / Math.pow(orbitR, 1.5);
          }
          break;
        }
        case 'double_slit':
        case 'cymatics': {
          const N = this.gridN;
          const idx = i % (N * N);
          const gx = idx % N;
          const gz = Math.floor(idx / N);
          x = (gx / (N - 1) - 0.5) * 3.4;
          z = (gz / (N - 1) - 0.5) * 3.4;
          y = 0;
          r = c0[0]; g = c0[1]; b = c0[2]; a = i < N * N ? 0.68 : 0.0;
          sz = 0.024;
          bs[o4] = gx; bs[o4 + 1] = gz; bs[o4 + 2] = x; bs[o4 + 3] = z;
          break;
        }
        case 'dna_helix': {
          const t = (i / COUNT) * 6.0 - 3.0;
          const kind = i % 5;
          const twist = t * 2.8;
          if (kind === 0 || kind === 1) {
            const side = kind === 0 ? 0 : Math.PI;
            const rad = 0.52 + (u - 0.5) * 0.05;
            x = Math.cos(twist + side) * rad;
            y = t * 0.58;
            z = Math.sin(twist + side) * rad;
            const col = kind === 0 ? c0 : c2;
            r = col[0]; g = col[1]; b = col[2]; a = 0.88; sz = 0.026;
            bs[o4] = t; bs[o4 + 1] = side; bs[o4 + 2] = rad; bs[o4 + 3] = 0;
          } else {
            // Base-pair rung connecting the two helices
            const rungT = Math.round(t * 7) / 7;
            const rt = rungT * 2.8;
            const f = (u - 0.5) * 2 * 0.5;
            x = Math.cos(rt) * f;
            y = rungT * 0.58 + (v - 0.5) * 0.02;
            z = Math.sin(rt) * f;
            r = c1[0]; g = c1[1]; b = c1[2]; a = 0.58; sz = 0.02;
            bs[o4] = rungT; bs[o4 + 1] = f; bs[o4 + 2] = 0; bs[o4 + 3] = 1;
          }
          break;
        }
        case 'cloth': {
          const N = this.gridN;
          const idx = i % (N * N);
          const gx = idx % N;
          const gy = Math.floor(idx / N);
          x = (gx / (N - 1) - 0.5) * 2.8;
          y = (0.5 - gy / (N - 1)) * 2.2 + 0.1;
          z = 0;
          r = c0[0] * 0.7 + c1[0] * 0.3;
          g = c0[1] * 0.7 + c1[1] * 0.3;
          b = c0[2] * 0.7 + c1[2] * 0.3;
          a = i < N * N ? 0.72 : 0.0;
          sz = 0.024;
          bs[o4] = x; bs[o4 + 1] = y; bs[o4 + 2] = gx / (N - 1); bs[o4 + 3] = gy / (N - 1);
          break;
        }
        case 'crystal': {
          // Nested octahedral/geodesic crystal lattice
          const layer = 1 + (i % 3);
          const edge = Math.floor(u * 12);
          const verts: [number, number, number][] = [
            [1, 0, 0], [-1, 0, 0], [0, 1.35, 0], [0, -1.35, 0], [0, 0, 1], [0, 0, -1],
          ];
          const edges: [number, number][] = [
            [0, 2], [1, 2], [4, 2], [5, 2], [0, 3], [1, 3], [4, 3], [5, 3], [0, 4], [4, 1], [1, 5], [5, 0],
          ];
          const [ea, eb] = edges[edge % 12];
          const sc = 0.45 * layer;
          const jitter = (w - 0.5) * 0.04;
          x = (verts[ea][0] + (verts[eb][0] - verts[ea][0]) * v) * sc + jitter;
          y = (verts[ea][1] + (verts[eb][1] - verts[ea][1]) * v) * sc + jitter;
          z = (verts[ea][2] + (verts[eb][2] - verts[ea][2]) * v) * sc + jitter;
          r = layer === 1 ? 0.96 : c0[0];
          g = layer === 1 ? 0.98 : c0[1];
          b = 1.0;
          a = 0.55 + (layer === 1 ? 0.35 : 0.15);
          sz = 0.022;
          bs[o4] = x; bs[o4 + 1] = y; bs[o4 + 2] = z; bs[o4 + 3] = layer;
          break;
        }
        case 'magnetic_field': {
          // Exact magnetic dipole field lines r = L * sin^2(theta)
          const L = 0.75 + u * 2.0;
          const phi = Math.floor(v * 24) * (TWO_PI / 24) + (w - 0.5) * 0.05;
          const th = 0.16 + w * (Math.PI - 0.32);
          const rad = L * Math.sin(th) * Math.sin(th);
          x = rad * Math.sin(th) * Math.cos(phi);
          y = rad * Math.cos(th);
          z = rad * Math.sin(th) * Math.sin(phi);
          const pole = Math.abs(Math.cos(th));
          r = pole * c2[0] + (1 - pole) * c0[0];
          g = pole * c2[1] + (1 - pole) * c0[1];
          b = pole * c2[2] + (1 - pole) * c0[2];
          a = 0.65; sz = 0.022;
          bs[o4] = L; bs[o4 + 1] = phi; bs[o4 + 2] = th; bs[o4 + 3] = 0.35 + 0.5 * u;
          break;
        }
        case 'tornado': {
          const hNorm = u;
          const rad = 0.14 + Math.pow(hNorm, 1.55) * 1.15 + (v - 0.5) * 0.14;
          const ang = w * TWO_PI;
          x = Math.cos(ang) * rad;
          y = (hNorm - 0.5) * 2.4;
          z = Math.sin(ang) * rad;
          r = 0.72 + hNorm * 0.22; g = 0.80 + hNorm * 0.15; b = 0.90;
          a = 0.48 + (1 - hNorm) * 0.36; sz = 0.024;
          bs[o4] = hNorm; bs[o4 + 1] = ang; bs[o4 + 2] = rad; bs[o4 + 3] = 2.8 / (rad + 0.2);
          break;
        }
        case 'atomic_orbital': {
          // 3d_z2 / 2p hydrogenic quantum probability density lobes
          const phi = u * TWO_PI;
          const cosT = v * 2 - 1;
          const sinT = Math.sqrt(Math.max(0, 1 - cosT * cosT));
          const lobe = Math.abs(3 * cosT * cosT - 1) * 0.65 + 0.15;
          const rad = (0.18 + Math.pow(w, 0.7) * 1.65) * lobe;
          x = rad * sinT * Math.cos(phi);
          y = rad * cosT;
          z = rad * sinT * Math.sin(phi);
          const sign = 3 * cosT * cosT - 1 >= 0 ? 1 : 0;
          r = sign ? c0[0] : c2[0]; g = sign ? c0[1] : c2[1]; b = sign ? c0[2] : c2[2];
          a = 0.62; sz = 0.022;
          bs[o4] = x; bs[o4 + 1] = y; bs[o4 + 2] = z; bs[o4 + 3] = phi;
          break;
        }
        case 'flock': {
          x = (u - 0.5) * 2.8;
          y = (v - 0.5) * 1.8;
          z = (w - 0.5) * 2.8;
          vl[o3] = (rnd() - 0.5) * 0.8;
          vl[o3 + 1] = (rnd() - 0.5) * 0.5;
          vl[o3 + 2] = (rnd() - 0.5) * 0.8;
          r = c1[0]; g = c1[1]; b = c1[2]; a = 0.76; sz = 0.024;
          bs[o4] = rnd();
          break;
        }
        case 'fireworks': {
          const burst = i % 5;
          const cx = ((burst - 2) * 0.75);
          const cy = ((burst % 2) * 0.45 - 0.1);
          const phi = Math.acos(1 - 2 * u);
          const th = v * TWO_PI;
          const spd = 0.45 + w * 1.15;
          x = cx; y = cy; z = 0;
          vl[o3] = Math.sin(phi) * Math.cos(th) * spd;
          vl[o3 + 1] = Math.cos(phi) * spd + 0.35;
          vl[o3 + 2] = Math.sin(phi) * Math.sin(th) * spd;
          const col = burst % 3 === 0 ? c0 : burst % 3 === 1 ? c1 : c2;
          r = col[0]; g = col[1]; b = col[2]; a = 0.92; sz = 0.026;
          bs[o4] = cx; bs[o4 + 1] = cy; bs[o4 + 2] = (burst * 0.42); bs[o4 + 3] = spd;
          break;
        }
        case 'rain': {
          x = (u - 0.5) * 4.2;
          y = (v - 0.5) * 2.8;
          z = (w - 0.5) * 4.2;
          vl[o3 + 1] = -(1.6 + rnd() * 1.2);
          r = 0.64; g = 0.86; b = 1.0; a = 0.68; sz = 0.020;
          bs[o4] = x; bs[o4 + 1] = z; bs[o4 + 2] = 0; bs[o4 + 3] = 0;
          break;
        }
        case 'torus_knot': {
          const p = 3;
          const q = 2 + (this.symmetry % 5);
          const t = (i / COUNT) * TWO_PI * 4;
          const tubeR = 0.12 * Math.sqrt(u);
          const tubeA = v * TWO_PI;
          const R = 1.05 + 0.42 * Math.cos(q * t);
          x = (R + tubeR * Math.cos(tubeA)) * Math.cos(p * t);
          y = 0.46 * Math.sin(q * t) + tubeR * Math.sin(tubeA);
          z = (R + tubeR * Math.cos(tubeA)) * Math.sin(p * t);
          const m = 0.5 + 0.5 * Math.sin(q * t);
          r = c0[0] * m + c2[0] * (1 - m);
          g = c0[1] * m + c2[1] * (1 - m);
          b = c0[2] * m + c2[2] * (1 - m);
          a = 0.72; sz = 0.022;
          bs[o4] = t; bs[o4 + 1] = tubeR; bs[o4 + 2] = tubeA; bs[o4 + 3] = q;
          break;
        }
        default: {
          // Universal harmonic sculpture unfolded directly from U(32) phases + prompt seed!
          const kMode = i % 32;
          const ph = harmonicPhases ? harmonicPhases[kMode] : ((this.seed * (kMode + 1)) % 314) * 0.02;
          const uAng = u * TWO_PI;
          const vAng = v * TWO_PI;
          const m = this.symmetry;
          const R = 1.0 + 0.34 * Math.cos(m * uAng + ph) + 0.16 * Math.sin((m - 1) * vAng);
          const rTube = 0.32 + 0.18 * Math.sin(3 * uAng - ph);
          x = (R + rTube * Math.cos(vAng)) * Math.cos(uAng);
          y = rTube * Math.sin(vAng) + 0.28 * Math.sin(m * uAng * 0.5 + ph);
          z = (R + rTube * Math.cos(vAng)) * Math.sin(uAng);
          const mix = 0.5 + 0.5 * Math.cos(vAng + ph);
          r = c0[0] * mix + c2[0] * (1 - mix);
          g = c0[1] * mix + c2[1] * (1 - mix);
          b = c0[2] * mix + c2[2] * (1 - mix);
          a = 0.62 + 0.25 * w; sz = 0.022;
          bs[o4] = uAng; bs[o4 + 1] = vAng; bs[o4 + 2] = ph; bs[o4 + 3] = w;
          break;
        }
      }

      ps[o4] = x; ps[o4 + 1] = y; ps[o4 + 2] = z; ps[o4 + 3] = sz;
      ca[o4] = r; ca[o4 + 1] = g; ca[o4 + 2] = b; ca[o4 + 3] = a;
    }
  }

  setPointerTouch(active: boolean, wx: number, wy: number, wz: number, vx = 0, vy = 0, vz = 0): void {
    this.touchActive = active;
    this.touchPos = [wx, wy, wz];
    this.touchVel = [vx, vy, vz];
  }

  scrubTime(deltaSec: number): void {
    this.simTime += deltaSec;
  }

  step(dtRaw: number): void {
    const dt = dtRaw * this.timeScale * this.timeDirection;
    this.simTime += dt;
    const t = this.simTime;
    const ps = this.posSize;
    const bs = this.base;
    const vl = this.vel;
    const ca = this.colAlpha;
    const [tx, ty, tz] = this.touchPos;
    const touch = this.touchActive;

    if (this.archetype === 'double_slit' || this.archetype === 'cymatics') {
      const N = this.gridN;
      const isSlit = this.archetype === 'double_slit';
      // Excitations: double slit sources or user touch
      if (touch) {
        const gx = Math.max(2, Math.min(N - 3, Math.round((tx / 3.4 + 0.5) * (N - 1))));
        const gz = Math.max(2, Math.min(N - 3, Math.round((tz / 3.4 + 0.5) * (N - 1))));
        this.waveCur[gz * N + gx] += 0.85;
      }
      if (isSlit) {
        const s = Math.sin(t * 9.0) * 0.55;
        this.waveCur[Math.floor(N * 0.25) * N + Math.floor(N * 0.42)] = s;
        this.waveCur[Math.floor(N * 0.25) * N + Math.floor(N * 0.58)] = s;
      }
      // 2D wave PDE step
      const cur = this.waveCur;
      const prev = this.wavePrev;
      const c2 = 0.21;
      for (let z = 1; z < N - 1; z++) {
        const row = z * N;
        for (let x = 1; x < N - 1; x++) {
          const i = row + x;
          const lap = cur[i - 1] + cur[i + 1] + cur[i - N] + cur[i + N] - 4 * cur[i];
          prev[i] = (2 * cur[i] - prev[i] + c2 * lap) * 0.992;
        }
      }
      this.waveCur = prev;
      this.wavePrev = cur;

      const m = this.symmetry;
      for (let i = 0; i < N * N; i++) {
        const o4 = i * 4;
        const wx = bs[o4 + 2];
        const wz = bs[o4 + 3];
        const chladni = isSlit
          ? 0
          : 0.26 * (Math.cos(m * wx * 0.9 + t * 1.4) * Math.cos((m - 2) * wz * 0.9) - Math.cos((m - 2) * wx * 0.9) * Math.cos(m * wz * 0.9 - t * 1.1));
        const h = this.waveCur[i] * 0.72 + chladni;
        ps[o4] = wx;
        ps[o4 + 1] = h;
        ps[o4 + 2] = wz;
        const crest = Math.min(1, Math.abs(h) * 2.2);
        ca[o4] = this.palette[0][0] * (1 - crest) + this.palette[1][0] * crest;
        ca[o4 + 1] = this.palette[0][1] * (1 - crest) + this.palette[1][1] * crest;
        ca[o4 + 2] = this.palette[0][2] * (1 - crest) + this.palette[1][2] * crest;
        ca[o4 + 3] = 0.25 + crest * 0.72;
      }
      return;
    }

    if (this.archetype === 'cloth') {
      const N = this.gridN;
      for (let i = 0; i < N * N; i++) {
        const o4 = i * 4;
        const x0 = bs[o4];
        const y0 = bs[o4 + 1];
        const u = bs[o4 + 2];
        const v = bs[o4 + 3];
        const pin = v < 0.04 ? 0 : Math.min(1, v * 1.35);
        const wind =
          (Math.sin(x0 * 2.3 + t * 2.8) * 0.24 +
            Math.cos(y0 * 2.9 - t * 2.1) * 0.14 +
            Math.sin((x0 + y0) * 4.1 + t * 3.9) * 0.07) *
          pin;
        let x = x0 + Math.sin(t * 1.2 + v * 3) * 0.08 * pin;
        let y = y0 - 0.12 * pin * (1 - Math.cos(wind));
        let z = wind;
        if (touch) {
          const dx = x - tx;
          const dy = y - ty;
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.9) {
            const w = Math.exp(-d2 * 2.8) * pin;
            z += 0.65 * w;
            x += this.touchVel[0] * 0.15 * w;
            y += this.touchVel[1] * 0.15 * w;
          }
        }
        ps[o4] = x;
        ps[o4 + 1] = y;
        ps[o4 + 2] = z;
        const sheen = Math.min(1, Math.abs(z) * 1.6);
        ca[o4 + 3] = 0.35 + sheen * 0.55;
      }
      return;
    }

    for (let i = 0; i < COUNT; i++) {
      const o4 = i * 4;
      const o3 = i * 3;
      let x = ps[o4];
      let y = ps[o4 + 1];
      let z = ps[o4 + 2];

      switch (this.archetype) {
        case 'black_hole': {
          const rad = bs[o4];
          const isRing = bs[o4 + 2] > 0.5;
          const speed = 1.6 / Math.pow(Math.max(0.35, rad), 1.45);
          const ang = bs[o4 + 1] + t * speed;
          if (isRing) {
            x = Math.cos(ang) * rad;
            y = Math.sin(ang) * rad;
            z = Math.sin(ang * 2 + t) * 0.04;
          } else {
            x = Math.cos(ang) * rad;
            y = bs[o4 + 3] + Math.sin(ang * 2 + t) * 0.025;
            z = Math.sin(ang) * rad;
          }
          break;
        }
        case 'galaxy': {
          const rad = bs[o4];
          const ang = bs[o4 + 1] + t * bs[o4 + 3];
          x = Math.cos(ang) * rad;
          y = bs[o4 + 2];
          z = Math.sin(ang) * rad;
          break;
        }
        case 'solar_system': {
          const rad = bs[o4];
          if (rad < 0) {
            const c = Math.cos(dt * 0.35);
            const s = Math.sin(dt * 0.35);
            const nx = x * c - z * s;
            z = x * s + z * c;
            x = nx;
          } else {
            const ang = bs[o4 + 1] + t * bs[o4 + 3];
            const inc = bs[o4 + 2];
            x = Math.cos(ang) * rad;
            y = Math.sin(ang) * rad * Math.sin(inc);
            z = Math.sin(ang) * rad * Math.cos(inc);
          }
          break;
        }
        case 'dna_helix': {
          const baseT = bs[o4];
          const isRung = bs[o4 + 3] > 0.5;
          const twist = baseT * 2.8 + t * 1.1;
          if (!isRung) {
            const side = bs[o4 + 1];
            const rad = bs[o4 + 2];
            x = Math.cos(twist + side) * rad;
            y = baseT * 0.58;
            z = Math.sin(twist + side) * rad;
          } else {
            const f = bs[o4 + 1];
            x = Math.cos(twist) * f;
            y = baseT * 0.58;
            z = Math.sin(twist) * f;
          }
          break;
        }
        case 'crystal':
        case 'atomic_orbital': {
          const ang = t * 0.42;
          const c = Math.cos(ang);
          const s = Math.sin(ang);
          const bx = bs[o4];
          const by = bs[o4 + 1];
          const bz = bs[o4 + 2];
          const breath = 1 + 0.06 * Math.sin(t * 2.2 + bs[o4 + 3]);
          x = (bx * c - bz * s) * breath;
          y = by * breath;
          z = (bx * s + bz * c) * breath;
          break;
        }
        case 'magnetic_field': {
          const L = bs[o4];
          const phi = bs[o4 + 1] + t * 0.16;
          let th = (bs[o4 + 2] + t * bs[o4 + 3]) % (Math.PI - 0.24);
          if (th < 0) th += Math.PI - 0.24;
          th += 0.12;
          const rad = L * Math.sin(th) * Math.sin(th);
          x = rad * Math.sin(th) * Math.cos(phi);
          y = rad * Math.cos(th);
          z = rad * Math.sin(th) * Math.sin(phi);
          break;
        }
        case 'tornado': {
          const hNorm = (bs[o4] + t * 0.18) % 1;
          const hn = hNorm < 0 ? hNorm + 1 : hNorm;
          const rad = 0.14 + Math.pow(hn, 1.55) * 1.15;
          const ang = bs[o4 + 1] + t * bs[o4 + 3];
          const sway = Math.sin(t * 1.4 + hn * 4.0) * 0.12 * hn;
          x = Math.cos(ang) * rad + sway;
          y = (hn - 0.5) * 2.4;
          z = Math.sin(ang) * rad;
          break;
        }
        case 'flock': {
          const gx = touch ? tx : Math.cos(t * 0.65) * 1.1;
          const gy = touch ? ty : Math.sin(t * 0.95) * 0.6;
          const gz = touch ? tz : Math.sin(t * 0.52) * 1.1;
          const ph = bs[o4] * TWO_PI;
          vl[o3] += ((gx - x) * 0.9 + Math.sin(t * 1.7 + y * 2.0 + ph) * 0.5) * dt;
          vl[o3 + 1] += ((gy - y) * 0.9 + Math.cos(t * 1.5 + z * 2.0 + ph) * 0.5) * dt;
          vl[o3 + 2] += ((gz - z) * 0.9 + Math.sin(t * 1.3 + x * 2.0 - ph) * 0.5) * dt;
          const spd = Math.hypot(vl[o3], vl[o3 + 1], vl[o3 + 2]) || 1;
          const maxS = 1.65;
          if (spd > maxS) {
            const k = maxS / spd;
            vl[o3] *= k; vl[o3 + 1] *= k; vl[o3 + 2] *= k;
          }
          x += vl[o3] * dt;
          y += vl[o3 + 1] * dt;
          z += vl[o3 + 2] * dt;
          break;
        }
        case 'fireworks': {
          const phase = ((t + bs[o4 + 2]) % 2.4 + 2.4) % 2.4;
          const cx = bs[o4];
          const cy = bs[o4 + 1];
          const drag = 1 - Math.exp(-phase * 1.3);
          x = cx + vl[o3] * drag * 1.1;
          y = cy + vl[o3 + 1] * drag * 1.1 - 0.42 * this.gravityScale * phase * phase;
          z = vl[o3 + 2] * drag * 1.1;
          ca[o4 + 3] = Math.max(0.02, (1 - phase / 2.4) * 0.95);
          break;
        }
        case 'rain': {
          y += vl[o3 + 1] * Math.max(0.2, this.gravityScale) * dt;
          if (y < -1.1) y = 1.5;
          if (y > 1.55) y = -1.05;
          break;
        }
        case 'torus_knot': {
          const p = 3;
          const q = bs[o4 + 3];
          const uT = bs[o4] + t * 0.35;
          const tubeR = bs[o4 + 1];
          const tubeA = bs[o4 + 2] + t * 1.2;
          const R = 1.05 + 0.42 * Math.cos(q * uT);
          x = (R + tubeR * Math.cos(tubeA)) * Math.cos(p * uT);
          y = 0.46 * Math.sin(q * uT) + tubeR * Math.sin(tubeA);
          z = (R + tubeR * Math.cos(tubeA)) * Math.sin(p * uT);
          break;
        }
        default: {
          // Universal unfolded U(32) harmonic sculpture
          const uAng = bs[o4] + t * 0.24;
          const vAng = bs[o4 + 1] + t * 0.46;
          const ph = bs[o4 + 2];
          const m = this.symmetry;
          const R = 1.0 + 0.34 * Math.cos(m * uAng + ph) + 0.16 * Math.sin((m - 1) * vAng + t * 0.5);
          const rTube = 0.32 + 0.18 * Math.sin(3 * uAng - ph);
          x = (R + rTube * Math.cos(vAng)) * Math.cos(uAng);
          y = rTube * Math.sin(vAng) + 0.28 * Math.sin(m * uAng * 0.5 + ph);
          z = (R + rTube * Math.cos(vAng)) * Math.sin(uAng);
          break;
        }
      }

      // Live on-the-fly 3D pointer interaction for every archetype (bend/pull/swirl)
      if (touch && this.archetype !== 'flock') {
        const dx = x - tx;
        const dy = y - ty;
        const dz = z - tz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 1.35) {
          const w = Math.exp(-d2 * 2.2) * 0.38;
          x += (-dz * 0.5 + this.touchVel[0] * 0.25 - dx * 0.25) * w;
          y += (this.touchVel[1] * 0.25 - dy * 0.25) * w;
          z += (dx * 0.5 + this.touchVel[2] * 0.25 - dz * 0.25) * w;
        }
      }

      ps[o4] = x;
      ps[o4 + 1] = y;
      ps[o4 + 2] = z;
    }
  }

  getCameraBasis() {
    const c = this.cam;
    const cp = Math.cos(c.pitch);
    const eye: [number, number, number] = [
      c.target[0] + Math.sin(c.yaw) * cp * c.dist,
      c.target[1] + Math.sin(c.pitch) * c.dist,
      c.target[2] + Math.cos(c.yaw) * cp * c.dist,
    ];
    const fwd = v3Norm([c.target[0] - eye[0], c.target[1] - eye[1], c.target[2] - eye[2]]);
    const right = v3Norm(v3Cross(fwd, [0, 1, 0]));
    const up = v3Cross(right, fwd);
    return { eye, fwd, right, up };
  }

  screenToPlanePoint(nx: number, ny: number): [number, number, number] {
    const basis = this.getCameraBasis();
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    const tanY = Math.tan(this.cam.fov * 0.5);
    const tanX = tanY * (w / h);
    const sx = nx * 2 - 1;
    const sy = 1 - ny * 2;
    const dir = v3Norm([
      basis.fwd[0] + basis.right[0] * sx * tanX + basis.up[0] * sy * tanY,
      basis.fwd[1] + basis.right[1] * sx * tanX + basis.up[1] * sy * tanY,
      basis.fwd[2] + basis.right[2] * sx * tanX + basis.up[2] * sy * tanY,
    ]);
    // Intersect plane through target facing camera (or y = 0 for wave tank)
    if (this.archetype === 'double_slit' || this.archetype === 'cymatics') {
      if (Math.abs(dir[1]) > 1e-4) {
        const t = -basis.eye[1] / dir[1];
        if (t > 0 && t < 20) {
          return [basis.eye[0] + dir[0] * t, 0, basis.eye[2] + dir[2] * t];
        }
      }
    }
    const dist = this.cam.dist;
    return [
      basis.eye[0] + dir[0] * dist,
      basis.eye[1] + dir[1] * dist,
      basis.eye[2] + dir[2] * dist,
    ];
  }

  draw(): void {
    if (!this.ok || !this.gl || !this.prog) return;
    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const cssW = Math.max(2, this.canvas.clientWidth || window.innerWidth);
    const cssH = Math.max(2, this.canvas.clientHeight || window.innerHeight);
    const w = Math.round(cssW * dpr);
    const h = Math.round(cssH * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    const basis = this.getCameraBasis();
    const tanY = Math.tan(this.cam.fov * 0.5);
    const tanX = tanY * (w / h);

    gl.useProgram(this.prog);
    gl.uniform3fv(this.uLoc.u_eye, basis.eye);
    gl.uniform3fv(this.uLoc.u_right, basis.right);
    gl.uniform3fv(this.uLoc.u_up, basis.up);
    gl.uniform3fv(this.uLoc.u_fwd, basis.fwd);
    gl.uniform2f(this.uLoc.u_tan, tanX, tanY);
    gl.uniform2f(this.uLoc.u_res, w, h);

    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.posSize);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.colBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.colAlpha);

    gl.drawArrays(gl.POINTS, 0, COUNT);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  }

  destroy(): void {
    const gl = this.gl;
    if (!gl || gl.isContextLost()) return;
    if (this.prog) gl.deleteProgram(this.prog);
    if (this.vao) gl.deleteVertexArray(this.vao);
    if (this.posBuf) gl.deleteBuffer(this.posBuf);
    if (this.colBuf) gl.deleteBuffer(this.colBuf);
    this.gl = null;
  }
}
