// plato/opticalBoundary.ts — Pure Native Softspace Cinema Optical Boundary Engine
//
// Zero legacy WebGL2 offload. Zero external libraries. Zero narrow preset walls.
// One unified linear-HDR Softspace observation pipeline combining:
//   1. Exact quadratic DDA heightfield ray-surface intersection (adapted from Tide optics.c)
//      with real photon-mapped refracted caustics, split-key cool sky + warm bronze/amber
//      studio softboxes, exact Fresnel + Snell refraction, Beer-Lambert volumetric RGB depth
//      absorption, micro-capillary ripple closure, crest foam, sub-cell parcel glints, and
//      optional translucent glass walls.
//   2. Exact 28-bit reversible integer drift-kick-drift Softspace volumetric bodies
//      (x += v >> 9; v += K(x); x += v >> 9, 0 B rewind history, bit-exact reversal) with
//      continuous unconstrained force tensors (multi-core Plummer gravity, curl vortex,
//      dipole flux, U(32) crystalline harmonics, and elastic tension) splatted into the same
//      linear-HDR radiance buffer via anti-aliased Gaussian kernels.
//   3. Unified 2-pass separable HDR Gaussian bloom + Narkowicz ACES filmic tone mapping +
//      direct Uint32Array blit, with adaptive dynamic resolution scaling so interaction
//      stays silky at 60 fps and sharpens crisply on pause or 4K mode.

import type { CrystalHabit } from './crystalMorphology';

const TWO_PI = Math.PI * 2;

// ── Reversible Pairwise-Odd Integer Continuum Grid (96 x 48 = 4,608 cells) ───
export const CONT_NX = 96;
export const CONT_NZ = 48;
export const CONT_CELLS = CONT_NX * CONT_NZ;
const HEIGHT_BITS = 22;
const HEIGHT_SCALE = 1 << HEIGHT_BITS;
const INV_HEIGHT_SCALE = 1 / HEIGHT_SCALE;
const CELL_X = 2.0 / CONT_NX;
const CELL_Z = 1.0 / CONT_NZ;
const CAUSTIC_X = CONT_NX * 2;
const CAUSTIC_Z = CONT_NZ * 2;

// ── Reversible 28-Bit Integer Drift-Kick-Drift Volumetric Bodies ─────────────
const BODY_COUNT = 12288;
const CORE_COUNT = 24; // live gravitating / vortex / harmonic attractor cores
const POS_UNIT = 65536; // 1 length unit = 2^16 counts
const INV_POS_UNIT = 1 / POS_UNIT;
const DSH = 9; // x += v >> 9 exact integer shear
const KF = 16384; // kick scale

export interface ContinuousFieldRecipe {
  /** 0..1 weight of the refractive optical heightfield continuum (water/honey/mercury/lava/waves) */
  continuumWeight: number;
  /** 0..1 weight of the 12,288-body reversible HDR volumetric manifold */
  manifoldWeight: number;
  /** Whether translucent open-top glass walls frame the continuum */
  glassEnclosure: boolean;
  /** Medium optical properties */
  ior: number;
  absorption: [number, number, number]; // Beer-Lambert RGB extinction per metre
  scatterRgb: [number, number, number]; // deep volumetric in-scatter
  metallic: number; // 0..1 liquid metal reflection tint (mercury/gold)
  emissive: number; // 0..1 self-luminous body glow (plasma/lava/bioluminescence)
  foamStrength: number; // 0..1 breaking crest foam & parcel glints
  studioWarmth: number; // 0..1 bronze/amber studio key balance
  /** Continuous unconstrained force tensor for the reversible integer bodies */
  gravityWells: number; // 0..2 number of colliding Plummer galaxy / orbital cores
  swirlCurl: number; // -2..2 helical vortex / spiral rotation
  dipoleFlux: number; // 0..1.5 closed magnetic dipole stream
  harmonicFold: number; // 2..16 crystalline / U(32) harmonic symmetry
  ribbonCohesion: number; // 0..1 helical / membrane / architectural coherence
  expansion: number; // radial scale
  /** Chromatic palette [primary, highlight, secondary] in linear 0..1 */
  palette: [[number, number, number], [number, number, number], [number, number, number]];
  /** Seed for non-repeating organic structure */
  seed: number;
}

export function defaultStillnessRecipe(habit?: CrystalHabit | null): ContinuousFieldRecipe {
  const p0 = habit ? habit.primaryRgb : ([0.58, 0.84, 0.98] as [number, number, number]);
  const p1 = habit ? habit.secondaryRgb : ([0.96, 0.86, 0.72] as [number, number, number]);
  const p2 = habit ? habit.accentRgb : ([0.34, 0.62, 0.92] as [number, number, number]);
  return {
    continuumWeight: 0.0,
    manifoldWeight: 0.0,
    glassEnclosure: false,
    ior: habit ? habit.dispersionIor : 1.333,
    absorption: [6.2, 2.4, 1.5],
    scatterRgb: [0.01, 0.055, 0.09],
    metallic: 0.0,
    emissive: 0.35,
    foamStrength: 0.6,
    studioWarmth: 0.72,
    gravityWells: 0,
    swirlCurl: 0.35,
    dipoleFlux: 0.25,
    harmonicFold: habit ? habit.symmetryOrder : 12,
    ribbonCohesion: 0.7,
    expansion: 1.0,
    palette: [p0, p1, p2],
    seed: habit ? habit.phaseCoord : 0x51a70123,
  };
}

// Fast smooth approximations matching Tide optics.c
function sat(x: number): number {
  return x <= 0 ? 0 : x >= 1 ? 1 : x;
}

function ramp(a: number, b: number, x: number): number {
  const v = sat((x - a) / (b - a));
  return v * v * (3 - 2 * v);
}

function peak(x: number, w: number): number {
  const d = x / w;
  return 1 / (1 + d * d);
}

function fastSine(turns: number): number {
  const x = turns - Math.floor(turns + 0.5);
  const y = 16 * x * (0.5 - Math.abs(x));
  return y * (0.775 + 0.225 * Math.abs(y));
}

function expMinus(x: number): number {
  if (x <= 0) return 1;
  return 1 / (1 + x * (1 + x * (0.5 + x * 0.1666667)));
}

function fresnelExact(cosTheta: number, eta: number): number {
  const c = sat(cosTheta);
  const sin2 = (1 - c * c) / (eta * eta);
  if (sin2 >= 1) return 1;
  const t = Math.sqrt(1 - sin2);
  const rs = (c - eta * t) / (c + eta * t);
  const rp = (eta * c - t) / (eta * c + t);
  return 0.5 * (rs * rs + rp * rp);
}

function splitmix32(s: number): () => number {
  let state = s >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Pure Native Softspace Cinema Optical Engine.
 * Holds both the exact reversible integer wave continuum AND the 12,288-body exact 28-bit
 * integer drift-kick-drift volumetric manifold, rendering them into one shared linear-HDR
 * radiance buffer -> 2-pass separable Gaussian bloom -> ACES filmic tone map.
 */
export class SoftspaceOpticalEngine {
  // Target & smoothly interpolated active field recipe (no jarring hard arcade cuts)
  targetRecipe: ContinuousFieldRecipe = defaultStillnessRecipe();
  activeRecipe: ContinuousFieldRecipe = defaultStillnessRecipe();
  private morphAlpha = 1.0;

  // ── 1. Exact Reversible Pairwise-Odd Integer Wave Continuum (96 x 48) ────
  heightI32 = new Int32Array(CONT_CELLS);
  momI32 = new Int32Array(CONT_CELLS);
  contEpoch = 0;

  // Read-only single-frame optical observation caches (discardable quotient)
  private surfH = new Float32Array(CONT_CELLS);
  private surfDx = new Float32Array(CONT_CELLS);
  private surfDz = new Float32Array(CONT_CELLS);
  private surfSpeed = new Float32Array(CONT_CELLS);
  private surfCrest = new Float32Array(CONT_CELLS);
  private surfGrain = new Float32Array(CONT_CELLS);
  private causticMap = new Float32Array(CAUSTIC_X * CAUSTIC_Z);
  private anchorU = new Float32Array(CONT_CELLS * 2);
  private anchorV = new Float32Array(CONT_CELLS * 2);
  private maxHeight = 0.36;

  // ── 2. Exact 28-Bit Integer Drift-Kick-Drift Reversible Volumetric Manifold ─
  // 6 signed integers per body (bx, by, bz, bvx, bvy, bvz): exact bijection under step(+1/-1)
  bx = new Int32Array(BODY_COUNT);
  by = new Int32Array(BODY_COUNT);
  bz = new Int32Array(BODY_COUNT);
  bvx = new Int32Array(BODY_COUNT);
  bvy = new Int32Array(BODY_COUNT);
  bvz = new Int32Array(BODY_COUNT);
  bColorIdx = new Float32Array(BODY_COUNT); // 0..1 thermal/spectral palette index
  bBright = new Float32Array(BODY_COUNT); // 0.3..1.8 intrinsic luminosity
  bodyEpoch = 0;

  // Live moving Plummer / vortex cores (also exact integer drift-kick-drift!)
  cx = new Int32Array(CORE_COUNT);
  cy = new Int32Array(CORE_COUNT);
  cz = new Int32Array(CORE_COUNT);
  cvx = new Int32Array(CORE_COUNT);
  cvy = new Int32Array(CORE_COUNT);
  cvz = new Int32Array(CORE_COUNT);
  cmass = new Float32Array(CORE_COUNT);
  activeCores = 2;

  // ── 3. Shared Linear-HDR Radiance + Bloom + Blit Buffers (Zero GC) ────────
  private bufW = 0;
  private bufH = 0;
  private hdr = new Float32Array(0); // W * H * 3 linear RGB
  private bloomW = 0;
  private bloomH = 0;
  private bloomA = new Float32Array(0);
  private bloomB = new Float32Array(0);
  private offCanvas: HTMLCanvasElement | null = null;
  private offCtx: CanvasRenderingContext2D | null = null;
  private offImg: ImageData | null = null;
  private offU32: Uint32Array | null = null;

  // Smooth inertial camera
  camYaw = 0.56;
  camPitch = 0.44;
  camZoom = 1.0;
  targetYaw = 0.56;
  targetPitch = 0.44;
  targetZoom = 1.0;

  // Interactive pointer coupling
  pointerActive = false;
  pointerX = 0.5;
  pointerY = 0.5;
  private stillFrames = 0;
  private seed = 0x51a70123;

  constructor() {
    this.initContinuum(this.seed);
    this.initManifoldBodies(this.activeRecipe, this.seed);
  }

  private ensureBuffers(w: number, h: number): void {
    if (w === this.bufW && h === this.bufH && this.offImg) return;
    this.bufW = w;
    this.bufH = h;
    this.hdr = new Float32Array(w * h * 3);
    this.bloomW = Math.max(24, w >> 2);
    this.bloomH = Math.max(16, h >> 2);
    this.bloomA = new Float32Array(this.bloomW * this.bloomH * 3);
    this.bloomB = new Float32Array(this.bloomW * this.bloomH * 3);
    if (typeof document !== 'undefined') {
      if (!this.offCanvas) {
        this.offCanvas = document.createElement('canvas');
        this.offCtx = this.offCanvas.getContext('2d', { alpha: false });
      }
      if (this.offCanvas && this.offCtx) {
        this.offCanvas.width = w;
        this.offCanvas.height = h;
        this.offImg = this.offCtx.createImageData(w, h);
        this.offU32 = new Uint32Array(this.offImg.data.buffer);
      }
    }
  }

  /**
   * Initialize the exact reversible pairwise-odd integer wave continuum (Tide fluid.c law).
   * Total momentum sum is identically 0; forward + backward steps restore Genesis bit-for-bit.
   */
  initContinuum(seed: number, rippleScale = 1.0): void {
    this.seed = seed >>> 0;
    this.contEpoch = 0;
    this.heightI32.fill(0);
    this.momI32.fill(0);

    const rnd = splitmix32(this.seed);
    const phase = rnd() * TWO_PI;
    const cx0 = 0.64 + 0.14 * Math.cos(phase);
    const cz0 = 0.50 + 0.12 * Math.sin(phase);
    const baseH = 0.275;

    for (let z = 0; z < CONT_NZ; z++) {
      for (let x = 0; x < CONT_NX; x++) {
        const X = (x + 0.5) * CELL_X;
        const Z = (z + 0.5) * CELL_Z;
        const bend = X + 0.095 * Math.sin(4.8 * Z + 0.35 + phase * 0.3) - 0.56;
        const r = Math.hypot(X - cx0, Z - cz0);
        const fan =
          0.072 * Math.exp(-((bend / 0.082) ** 2)) -
          0.032 * Math.exp(-(((bend + 0.11) / 0.095) ** 2));
        const ring =
          0.040 * Math.exp(-(((r - 0.22) / 0.052) ** 2)) -
          0.024 * Math.exp(-(((r - 0.13) / 0.055) ** 2));
        const swell =
          0.020 * Math.cos(6.8 * X - 4.6 * Z + 0.3 * phase) +
          0.011 * Math.cos(11.4 * X + 10.2 * Z - 0.18 * phase);
        const ripples =
          0.0065 * Math.cos(24.0 * X + 18.0 * Z + phase) +
          0.0040 * Math.cos(38.0 * X - 21.0 * Z);
        const h = baseH + (fan + ring + swell + ripples) * rippleScale;
        const idx = z * CONT_NX + x;
        this.heightI32[idx] = Math.round(h * HEIGHT_SCALE) | 0;
        // Stable deterministic sub-cell parcel anchors for surface sparkle
        this.anchorU[idx * 2] = rnd();
        this.anchorV[idx * 2] = rnd();
        this.anchorU[idx * 2 + 1] = rnd();
        this.anchorV[idx * 2 + 1] = rnd();
      }
    }

    // Equal-and-opposite neighbor impulses -> exact total momentum == 0
    const baseQ = Math.round(baseH * HEIGHT_SCALE) | 0;
    for (let z = 0; z < CONT_NZ; z++) {
      for (let x = 0; x < CONT_NX; x++) {
        const i = z * CONT_NX + x;
        const imp = Math.trunc((this.heightI32[i] - baseQ) / 3) | 0;
        if (x + 1 < CONT_NX) {
          this.momI32[i] = (this.momI32[i] - imp) | 0;
          this.momI32[i + 1] = (this.momI32[i + 1] + imp) | 0;
        }
        if (z + 1 < CONT_NZ) {
          const impZ = Math.trunc(imp / 5) | 0;
          this.momI32[i] = (this.momI32[i] - impZ) | 0;
          this.momI32[i + CONT_NX] = (this.momI32[i + CONT_NX] + impZ) | 0;
        }
      }
    }
  }

  /**
   * Exact pairwise-odd reversible integer kick-and-drift step (+1 forward, -1 bit-exact rewind).
   */
  stepContinuum(direction: 1 | -1): void {
    const h = this.heightI32;
    const p = this.momI32;
    const fwd = direction > 0;
    const kick = () => {
      for (let z = 0; z < CONT_NZ; z++) {
        const row = z * CONT_NX;
        const north = z > 0 ? row - CONT_NX : row;
        const south = z + 1 < CONT_NZ ? row + CONT_NX : row;
        for (let x = 0; x < CONT_NX; x++) {
          const i = row + x;
          const c = h[i];
          const delta =
            (Math.trunc((h[row + (x > 0 ? x - 1 : x)] - c) / 4) +
              Math.trunc((h[row + (x + 1 < CONT_NX ? x + 1 : x)] - c) / 4) +
              Math.trunc((h[north + x] - c) / 4) +
              Math.trunc((h[south + x] - c) / 4)) |
            0;
          p[i] = fwd ? (p[i] + delta) | 0 : (p[i] - delta) | 0;
        }
      }
    };
    const drift = () => {
      for (let i = 0; i < CONT_CELLS; i++) {
        h[i] = fwd ? (h[i] + p[i]) | 0 : (h[i] - p[i]) | 0;
      }
    };
    for (let sub = 0; sub < 2; sub++) {
      if (fwd) {
        kick();
        drift();
      } else {
        drift();
        kick();
      }
    }
    this.contEpoch += direction;
  }

  /** Inject a zero-sum reversible ripple wave into the integer continuum at normalized (nx, nz) */
  injectContinuumImpulse(nx: number, nz: number, strength = 1.0): void {
    const cx = Math.max(2, Math.min(CONT_NX - 3, Math.round(nx * (CONT_NX - 1))));
    const cz = Math.max(2, Math.min(CONT_NZ - 3, Math.round(nz * (CONT_NZ - 1))));
    const amp = Math.round(0.032 * strength * HEIGHT_SCALE) | 0;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        const r2 = dx * dx + dz * dz;
        if (r2 > 5) continue;
        const w = Math.round((amp * Math.exp(-r2 * 0.45)) / 4) | 0;
        const idx = (cz + dz) * CONT_NX + (cx + dx);
        const nb = idx + 1;
        this.momI32[idx] = (this.momI32[idx] + w) | 0;
        this.momI32[nb] = (this.momI32[nb] - w) | 0;
      }
    }
    this.stillFrames = 0;
  }

  /**
   * Initialize 12,288 exact 28-bit reversible integer bodies from the unconstrained ContinuousFieldRecipe.
   * Supports colliding disk galaxies, helical/crystalline filaments, dipole loops, vortex funnels,
   * architectural catenaries, or continuous organic mixtures — ZERO rigid arcade presets!
   */
  initManifoldBodies(recipe: ContinuousFieldRecipe, seed: number): void {
    this.bodyEpoch = 0;
    const rnd = splitmix32((seed ^ 0x9e3779b9) >>> 0);
    const wells = Math.round(recipe.gravityWells);

    // Initialize live cores
    this.cx.fill(0); this.cy.fill(0); this.cz.fill(0);
    this.cvx.fill(0); this.cvy.fill(0); this.cvz.fill(0);
    this.cmass.fill(0);

    if (wells >= 2) {
      // Two colliding disk galaxies (inspired directly by galaxy-rewind-demo)
      this.activeCores = 2;
      const sep = 2.6;
      const vOrb = 0.24;
      this.cx[0] = Math.round(-sep * 0.5 * POS_UNIT) | 0;
      this.cy[0] = Math.round(-0.18 * POS_UNIT) | 0;
      this.cz[0] = Math.round(-0.35 * POS_UNIT) | 0;
      this.cvx[0] = Math.round(vOrb * 0.65 * KF) | 0;
      this.cvy[0] = Math.round(vOrb * 0.08 * KF) | 0;
      this.cvz[0] = Math.round(vOrb * 0.42 * KF) | 0;
      this.cmass[0] = 1.15;

      this.cx[1] = Math.round(sep * 0.5 * POS_UNIT) | 0;
      this.cy[1] = Math.round(0.18 * POS_UNIT) | 0;
      this.cz[1] = Math.round(0.35 * POS_UNIT) | 0;
      this.cvx[1] = Math.round(-vOrb * 0.65 * KF) | 0;
      this.cvy[1] = Math.round(-vOrb * 0.08 * KF) | 0;
      this.cvz[1] = Math.round(-vOrb * 0.42 * KF) | 0;
      this.cmass[1] = 0.95;

      const arms = 2 + (seed % 2);
      for (let i = 0; i < BODY_COUNT; i++) {
        const g = i & 1;
        const u = rnd();
        const r = 0.14 + Math.pow(u, 1.45) * (g === 0 ? 1.85 : 1.55);
        const arm = i % arms;
        const theta = (arm * TWO_PI) / arms + r * 1.9 + (rnd() - 0.5) * (0.45 + 0.55 * u);
        const tilt = g === 0 ? 0.32 : -0.44;
        const lx = Math.cos(theta) * r;
        const lz = Math.sin(theta) * r;
        const ly = (rnd() - 0.5) * 0.14 * Math.exp(-r * 0.7);
        const ct = Math.cos(tilt), st = Math.sin(tilt);
        const rx = lx;
        const ry = ly * ct - lz * st;
        const rz = ly * st + lz * ct;

        const vCirc = Math.sqrt(this.cmass[g] / Math.sqrt(r * r + 0.35)) * 0.52;
        const lvx = -Math.sin(theta) * vCirc;
        const lvz = Math.cos(theta) * vCirc;
        const rvx = lvx;
        const rvy = -lvz * st;
        const rvz = lvz * ct;

        this.bx[i] = (this.cx[g] + Math.round(rx * POS_UNIT)) | 0;
        this.by[i] = (this.cy[g] + Math.round(ry * POS_UNIT)) | 0;
        this.bz[i] = (this.cz[g] + Math.round(rz * POS_UNIT)) | 0;
        this.bvx[i] = (this.cvx[g] + Math.round(rvx * KF)) | 0;
        this.bvy[i] = (this.cvy[g] + Math.round(rvy * KF)) | 0;
        this.bvz[i] = (this.cvz[g] + Math.round(rvz * KF)) | 0;
        // Core is hot warm gold-white, spiral arms cool luminous blue-cyan
        this.bColorIdx[i] = g === 0 ? sat(r / 1.9) : sat(1 - r / 1.7);
        this.bBright[i] = 0.45 + 1.35 * Math.exp(-r * 1.1) + rnd() * 0.35;
      }
      return;
    }

    if (wells === 1) {
      // Single gravitational singularity / relativistic accretion disk + lensed photon halo
      this.activeCores = 1;
      this.cmass[0] = 1.65;
      for (let i = 0; i < BODY_COUNT; i++) {
        const isHalo = i < BODY_COUNT * 0.18;
        const u = rnd();
        const r = isHalo ? 0.58 + (rnd() - 0.5) * 0.08 : 0.62 + Math.pow(u, 1.3) * 2.1;
        const th = rnd() * TWO_PI;
        const x = Math.cos(th) * r;
        const y = isHalo ? Math.sin(th) * r : (rnd() - 0.5) * 0.09 * Math.exp(-(r - 0.6) * 0.5);
        const z = isHalo ? (rnd() - 0.5) * 0.08 : Math.sin(th) * r;
        const spd = Math.sqrt(this.cmass[0] / Math.max(0.35, r)) * 0.58;
        const vx = isHalo ? -Math.sin(th) * spd : -Math.sin(th) * spd;
        const vy = isHalo ? Math.cos(th) * spd : 0;
        const vz = isHalo ? 0 : Math.cos(th) * spd;
        this.bx[i] = Math.round(x * POS_UNIT) | 0;
        this.by[i] = Math.round(y * POS_UNIT) | 0;
        this.bz[i] = Math.round(z * POS_UNIT) | 0;
        this.bvx[i] = Math.round(vx * KF) | 0;
        this.bvy[i] = Math.round(vy * KF) | 0;
        this.bvz[i] = Math.round(vz * KF) | 0;
        this.bColorIdx[i] = isHalo ? 0.15 : sat((r - 0.6) / 2.0);
        this.bBright[i] = (isHalo ? 1.55 : 0.4 + 1.45 * Math.exp(-(r - 0.6) * 0.9)) + rnd() * 0.25;
      }
      return;
    }

    // Continuous harmonic / dipole / helical / crystalline manifold (zero narrow preset wall!)
    this.activeCores = 1;
    this.cmass[0] = 0.65;
    const sym = Math.max(2, Math.min(16, Math.round(recipe.harmonicFold)));
    const dip = recipe.dipoleFlux;
    const curl = recipe.swirlCurl;
    const rib = recipe.ribbonCohesion;
    const sc = recipe.expansion || 1.0;

    for (let i = 0; i < BODY_COUNT; i++) {
      const f = i / BODY_COUNT;
      const u = rnd();
      const v = rnd();
      const w = rnd();
      let x = 0, y = 0, z = 0;
      let vx = 0, vy = 0, vz = 0;

      if (dip > 0.55) {
        // Dipole magnetic flux + toroidal circulation
        const L = (0.75 + u * 1.9) * sc;
        const phi = (Math.floor(v * sym * 2) * TWO_PI) / (sym * 2) + (rnd() - 0.5) * 0.04;
        const th = 0.14 + w * (Math.PI - 0.28);
        const rad = L * Math.sin(th) * Math.sin(th);
        x = rad * Math.sin(th) * Math.cos(phi);
        y = rad * Math.cos(th);
        z = rad * Math.sin(th) * Math.sin(phi);
        vx = -Math.sin(phi) * 0.18 * curl;
        vy = -Math.sin(th) * 0.28;
        vz = Math.cos(phi) * 0.18 * curl;
      } else if (rib > 0.72 && Math.abs(curl) > 0.45) {
        // Multi-strand helical / biopolymer / ribbon weave
        const t = (f * 5.6 - 2.8) * sc;
        const strand = i % sym;
        const phase = (strand * TWO_PI) / sym;
        const rad = (0.58 + 0.14 * Math.sin(t * 2.1 + phase)) * sc;
        const isRung = i % 7 === 0;
        const tw = t * 2.4;
        if (isRung) {
          const rf = (u - 0.5) * 2 * rad;
          x = Math.cos(tw) * rf;
          y = t * 0.62;
          z = Math.sin(tw) * rf;
        } else {
          x = Math.cos(tw + phase) * rad + (u - 0.5) * 0.04;
          y = t * 0.62 + (v - 0.5) * 0.04;
          z = Math.sin(tw + phase) * rad + (w - 0.5) * 0.04;
        }
        vx = -Math.sin(tw + phase) * 0.16 * curl;
        vy = 0.02 * Math.cos(tw);
        vz = Math.cos(tw + phase) * 0.16 * curl;
      } else {
        // Unconstrained crystalline torus / harmonic wave sculpture with smooth geodesic ribs
        const ua = f * TWO_PI * sym + (u - 0.5) * 0.08;
        const va = v * TWO_PI;
        const R = (1.15 + 0.34 * Math.cos(sym * ua * 0.5) + 0.18 * Math.sin((sym - 1) * va)) * sc;
        const rT = (0.34 + 0.18 * Math.sin(3 * ua)) * sc;
        x = (R + rT * Math.cos(va)) * Math.cos(ua);
        y = rT * Math.sin(va) + 0.32 * Math.sin(sym * ua * 0.5) * sc;
        z = (R + rT * Math.cos(va)) * Math.sin(ua);
        const inv = 1 / Math.max(0.25, Math.hypot(x, z));
        vx = -z * inv * 0.24 * curl;
        vy = 0.05 * Math.cos(ua * 2);
        vz = x * inv * 0.24 * curl;
      }

      this.bx[i] = Math.round(x * POS_UNIT) | 0;
      this.by[i] = Math.round(y * POS_UNIT) | 0;
      this.bz[i] = Math.round(z * POS_UNIT) | 0;
      this.bvx[i] = Math.round(vx * KF) | 0;
      this.bvy[i] = Math.round(vy * KF) | 0;
      this.bvz[i] = Math.round(vz * KF) | 0;
      this.bColorIdx[i] = sat(0.15 + 0.75 * ((i % 64) / 63));
      this.bBright[i] = 0.42 + 1.15 * Math.pow(rnd(), 2.2);
    }
  }

  /**
   * Exact 28-bit integer drift-kick-drift reversible step (+1 forward, -1 bit-exact rewind!).
   * Every stage is an integer shear:
   *   forward : x += v >> 9 ; v += K(x) ; x += v >> 9
   *   backward: x -= v >> 9 ; v -= K(x) ; x -= v >> 9
   * Because K(x) depends strictly on positions, reversing restores every single integer bit-exact (0 B history).
   */
  stepManifoldBodies(direction: 1 | -1): void {
    const dir = direction > 0 ? 1 : -1;
    const nCores = this.activeCores;
    const swirl = this.activeRecipe.swirlCurl;
    const dip = this.activeRecipe.dipoleFlux;
    const wells = this.activeRecipe.gravityWells;

    // 1. Half-drift cores & bodies
    for (let c = 0; c < nCores; c++) {
      this.cx[c] = (this.cx[c] + dir * (this.cvx[c] >> DSH)) | 0;
      this.cy[c] = (this.cy[c] + dir * (this.cvy[c] >> DSH)) | 0;
      this.cz[c] = (this.cz[c] + dir * (this.cvz[c] >> DSH)) | 0;
    }
    for (let i = 0; i < BODY_COUNT; i++) {
      this.bx[i] = (this.bx[i] + dir * (this.bvx[i] >> DSH)) | 0;
      this.by[i] = (this.by[i] + dir * (this.bvy[i] >> DSH)) | 0;
      this.bz[i] = (this.bz[i] + dir * (this.bvz[i] >> DSH)) | 0;
    }

    // 2. Deterministic position-only kick K(x) for cores (mutual Plummer gravity)
    const soft2 = 0.42;
    for (let a = 0; a < nCores; a++) {
      let ax = 0, ay = 0, az = 0;
      const xa = this.cx[a] * INV_POS_UNIT;
      const ya = this.cy[a] * INV_POS_UNIT;
      const za = this.cz[a] * INV_POS_UNIT;
      for (let b = 0; b < nCores; b++) {
        if (a === b) continue;
        const dx = this.cx[b] * INV_POS_UNIT - xa;
        const dy = this.cy[b] * INV_POS_UNIT - ya;
        const dz = this.cz[b] * INV_POS_UNIT - za;
        const inv = 1 / Math.pow(dx * dx + dy * dy + dz * dz + soft2, 1.5);
        const f = this.cmass[b] * inv * 0.14;
        ax += dx * f; ay += dy * f; az += dz * f;
      }
      this.cvx[a] = (this.cvx[a] + dir * Math.round(ax * KF)) | 0;
      this.cvy[a] = (this.cvy[a] + dir * Math.round(ay * KF)) | 0;
      this.cvz[a] = (this.cvz[a] + dir * Math.round(az * KF)) | 0;
    }

    // 3. Position-only kick K(x) for all 12,288 bodies
    const c0x = this.cx[0] * INV_POS_UNIT, c0y = this.cy[0] * INV_POS_UNIT, c0z = this.cz[0] * INV_POS_UNIT;
    const c1x = nCores > 1 ? this.cx[1] * INV_POS_UNIT : 0;
    const c1y = nCores > 1 ? this.cy[1] * INV_POS_UNIT : 0;
    const c1z = nCores > 1 ? this.cz[1] * INV_POS_UNIT : 0;
    const m0 = this.cmass[0] * (wells > 0 ? 0.18 : 0.045);
    const m1 = nCores > 1 ? this.cmass[1] * 0.18 : 0;
    const bodySoft2 = wells >= 1 ? 0.36 : 0.55;

    for (let i = 0; i < BODY_COUNT; i++) {
      const x = this.bx[i] * INV_POS_UNIT;
      const y = this.by[i] * INV_POS_UNIT;
      const z = this.bz[i] * INV_POS_UNIT;

      const d0x = c0x - x, d0y = c0y - y, d0z = c0z - z;
      const r02 = d0x * d0x + d0y * d0y + d0z * d0z + bodySoft2;
      const inv0 = m0 / (r02 * Math.sqrt(r02));
      let ax = d0x * inv0;
      let ay = d0y * inv0;
      let az = d0z * inv0;

      if (nCores > 1) {
        const d1x = c1x - x, d1y = c1y - y, d1z = c1z - z;
        const r12 = d1x * d1x + d1y * d1y + d1z * d1z + bodySoft2;
        const inv1 = m1 / (r12 * Math.sqrt(r12));
        ax += d1x * inv1;
        ay += d1y * inv1;
        az += d1z * inv1;
      }

      if (wells === 0) {
        // Smooth harmonic restoring potential + optional dipole/swirl force
        const r2 = x * x + y * y + z * z + 0.18;
        ax += -x * 0.018 - (z * swirl * 0.004) / Math.sqrt(r2);
        ay += -y * 0.022 + dip * 0.012 * Math.sin(x * 1.8);
        az += -z * 0.018 + (x * swirl * 0.004) / Math.sqrt(r2);
      }

      this.bvx[i] = (this.bvx[i] + dir * Math.round(ax * KF)) | 0;
      this.bvy[i] = (this.bvy[i] + dir * Math.round(ay * KF)) | 0;
      this.bvz[i] = (this.bvz[i] + dir * Math.round(az * KF)) | 0;
    }

    // 4. Second half-drift
    for (let c = 0; c < nCores; c++) {
      this.cx[c] = (this.cx[c] + dir * (this.cvx[c] >> DSH)) | 0;
      this.cy[c] = (this.cy[c] + dir * (this.cvy[c] >> DSH)) | 0;
      this.cz[c] = (this.cz[c] + dir * (this.cvz[c] >> DSH)) | 0;
    }
    for (let i = 0; i < BODY_COUNT; i++) {
      this.bx[i] = (this.bx[i] + dir * (this.bvx[i] >> DSH)) | 0;
      this.by[i] = (this.by[i] + dir * (this.bvy[i] >> DSH)) | 0;
      this.bz[i] = (this.bz[i] + dir * (this.bvz[i] >> DSH)) | 0;
    }
    this.bodyEpoch += dir;
  }

  applyRecipe(next: ContinuousFieldRecipe, reseedBodies: boolean, reseedContinuum: boolean): void {
    this.targetRecipe = {
      ...next,
      absorption: [...next.absorption],
      scatterRgb: [...next.scatterRgb],
      palette: [[...next.palette[0]], [...next.palette[1]], [...next.palette[2]]],
    };
    this.morphAlpha = 0.0;
    this.stillFrames = 0;
    if (reseedContinuum) {
      this.initContinuum(next.seed, 1.0);
    }
    if (reseedBodies) {
      this.initManifoldBodies(next, next.seed);
    }
  }

  /**
   * Prepare the read-only Tide optical observation: surface slopes, crest compression,
   * and REAL photon-mapped refracted floor caustics (equal-flux studio key rays refracted
   * by Snell's law and splatted onto the floor + 2-pass separable aperture filter).
   */
  private prepareContinuumObservation(ior: number): void {
    const hI32 = this.heightI32;
    const mI32 = this.momI32;
    const gradX = 0.5 / (CELL_X * HEIGHT_SCALE);
    const gradZ = 0.5 / (CELL_Z * HEIGHT_SCALE);
    const lapScale = 1.0 / (CELL_Z * CELL_Z * HEIGHT_SCALE);
    let hi = 0.25;

    for (let z = 0; z < CONT_NZ; z++) {
      const zN = z > 0 ? z - 1 : 0;
      const zS = z + 1 < CONT_NZ ? z + 1 : CONT_NZ - 1;
      const row = z * CONT_NX;
      for (let x = 0; x < CONT_NX; x++) {
        const i = row + x;
        const xW = x > 0 ? x - 1 : 0;
        const xE = x + 1 < CONT_NX ? x + 1 : CONT_NX - 1;
        const hc = hI32[i];
        const hw = hI32[row + xW];
        const he = hI32[row + xE];
        const hn = hI32[zN * CONT_NX + x];
        const hs = hI32[zS * CONT_NX + x];
        const hf = hc * INV_HEIGHT_SCALE;
        if (hf > hi) hi = hf;
        this.surfH[i] = hf;
        const dx = (he - hw) * gradX;
        const dz = (hs - hn) * gradZ;
        this.surfDx[i] = dx;
        this.surfDz[i] = dz;
        const spd = Math.abs(mI32[i]) * (60 * INV_HEIGHT_SCALE);
        this.surfSpeed[i] = spd;
        const convex = Math.max(0, (4 * hc - hw - he - hn - hs) * lapScale);
        const slope = Math.abs(dx) + Math.abs(dz);
        this.surfCrest[i] = Math.min(1, convex * (0.028 + 0.016 * slope) + 0.12 * spd);
        this.surfGrain[i] = 0.5 * (this.anchorU[i * 2] + this.anchorV[i * 2]);
      }
    }
    this.maxHeight = hi + 0.0005;

    // Equal-flux studio key rays refracted onto the basin floor -> real caustic ribbons!
    const cmap = this.causticMap;
    cmap.fill(0);
    const eta = 1 / Math.max(1.05, ior);
    const lx = 0.148, ly = -0.984, lz = 0.098;
    for (let z = 0; z < CONT_NZ; z++) {
      const row = z * CONT_NX;
      for (let x = 0; x < CONT_NX; x++) {
        const i = row + x;
        const dx = this.surfDx[i];
        const dz = this.surfDz[i];
        const h = this.surfH[i];
        const invN = 1 / Math.sqrt(dx * dx + 1 + dz * dz);
        const nx = -dx * invN, ny = invN, nz = -dz * invN;
        const c = Math.max(0, -(lx * nx + ly * ny + lz * nz));
        const s2 = 1 - eta * eta * (1 - c * c);
        const s = Math.sqrt(Math.max(0.04, s2));
        const rx = lx * eta + nx * (eta * c - s);
        const ry = ly * eta + ny * (eta * c - s);
        const rz = lz * eta + nz * (eta * c - s);
        const t = h / Math.max(0.22, -ry);
        const wx = (x + 0.5) * CELL_X + t * rx;
        const wz = (z + 0.5) * CELL_Z + t * rz;
        const gx = wx * ((CAUSTIC_X - 1) * 0.5);
        const gz = wz * (CAUSTIC_Z - 1);
        if (gx >= 0 && gz >= 0 && gx < CAUSTIC_X - 1 && gz < CAUSTIC_Z - 1) {
          const ix = gx | 0;
          const iz = gz | 0;
          const u = gx - ix;
          const v = gz - iz;
          const o = iz * CAUSTIC_X + ix;
          // 4x flux weight because we sample at 1x grid and splat into 2x caustic buffer
          cmap[o] += 4 * (1 - u) * (1 - v);
          cmap[o + 1] += 4 * u * (1 - v);
          cmap[o + CAUSTIC_X] += 4 * (1 - u) * v;
          cmap[o + CAUSTIC_X + 1] += 4 * u * v;
        }
      }
    }

    // Separable aperture filter (exact Tide optics.c kernel: 0.22, 0.56, 0.22)
    for (let z = 0; z < CAUSTIC_Z; z++) {
      const row = z * CAUSTIC_X;
      let prev = cmap[row];
      for (let x = 0; x < CAUSTIC_X - 1; x++) {
        const cur = cmap[row + x];
        cmap[row + x] = 0.22 * (prev + cmap[row + x + 1]) + 0.56 * cur;
        prev = cur;
      }
    }
    for (let x = 0; x < CAUSTIC_X; x++) {
      let prev = cmap[x];
      for (let z = 0; z < CAUSTIC_Z - 1; z++) {
        const idx = z * CAUSTIC_X + x;
        const cur = cmap[idx];
        cmap[idx] = 0.22 * (prev + cmap[idx + CAUSTIC_X]) + 0.56 * cur;
        prev = cur;
      }
    }
  }

  private sampleCaustic(wx: number, wz: number): number {
    const gx = Math.min(CAUSTIC_X - 1.001, Math.max(0, wx * ((CAUSTIC_X - 1) * 0.5)));
    const gz = Math.min(CAUSTIC_Z - 1.001, Math.max(0, wz * (CAUSTIC_Z - 1)));
    const ix = gx | 0;
    const iz = gz | 0;
    const u = gx - ix;
    const v = gz - iz;
    const o = iz * CAUSTIC_X + ix;
    const c = this.causticMap;
    return lerp(lerp(c[o], c[o + 1], u), lerp(c[o + CAUSTIC_X], c[o + CAUSTIC_X + 1], u), v);
  }

  private sampleHeight(wx: number, wz: number): number {
    const gx = Math.min(CONT_NX - 1.001, Math.max(0, wx / CELL_X - 0.5));
    const gz = Math.min(CONT_NZ - 1.001, Math.max(0, wz / CELL_Z - 0.5));
    const ix = gx | 0;
    const iz = gz | 0;
    const u = gx - ix;
    const v = gz - iz;
    const o = iz * CONT_NX + ix;
    const h = this.surfH;
    return lerp(lerp(h[o], h[o + 1], u), lerp(h[o + CONT_NX], h[o + CONT_NX + 1], u), v);
  }

  /**
   * Studio panoramic softbox environment (split cyan-silver key + warm bronze side cards,
   * ported directly from Tide optics.c).
   */
  private evalStudioEnv(
    dx: number,
    dy: number,
    dz: number,
    rough: number,
    warmth: number,
    tint: [number, number, number]
  ): [number, number, number] {
    const sky = ramp(-0.04, 0.82, dy);
    let r = lerp(0.005, 0.085, sky);
    let g = lerp(0.015, 0.135, sky);
    let b = lerp(0.028, 0.195, sky);

    const envx = dx + 0.36 * dz;
    const rf = 0.016 + 0.07 * rough;
    const band = peak(dy - 0.42 - 0.075 * envx, 0.07 + rf) * ramp(-0.2, 0.55, -dz);
    const key = peak(envx + 0.59, 0.24 + rf) * peak(dy - 0.51, 0.19 + rf);
    const slit = peak(dy - 0.58 - 0.17 * dx, rf + 0.023) * ramp(-0.13, 0.38, -dz);
    const warm = peak(dx + 0.70, 0.15 + rf) * peak(dy - 0.24 - 0.26 * dz, 0.06 + rf);
    const amber = peak(dx - 0.28, 0.14 + rf) * peak(dy - 0.43, 0.065 + rf);

    r += 0.23 * band * tint[0] + 0.72 * key + 2.65 * slit + (2.35 * warm + 1.40 * amber) * warmth;
    g += 0.49 * band * tint[1] + 0.95 * key + 3.25 * slit + (1.20 * warm + 0.72 * amber) * warmth;
    b += 0.67 * band * tint[2] + 1.04 * key + 3.35 * slit + (0.45 * warm + 0.28 * amber) * warmth;
    return [r, g, b];
  }

  /**
   * Render the exact Tide-grade optical wave continuum + photon-mapped caustics + glass walls
   * directly into the linear HDR buffer!
   */
  private renderContinuumHDR(
    w: number,
    h: number,
    weight: number,
    timeSec: number
  ): void {
    const rec = this.activeRecipe;
    const ior = Math.max(1.05, rec.ior);
    this.prepareContinuumObservation(ior);

    const aspect = w / h;
    // Camera orbiting basin center (1.0, 0.13, 0.5)
    const tx = 1.0, ty = 0.13, tz = 0.5;
    const dist = 2.65 / Math.max(0.45, this.camZoom);
    const cp = Math.cos(this.camPitch), sp = Math.sin(this.camPitch);
    const cy = Math.cos(this.camYaw), sy = Math.sin(this.camYaw);
    const eyeX = tx + dist * cp * sy;
    const eyeY = ty + dist * Math.max(0.14, sp);
    const eyeZ = tz + dist * cp * cy;

    let fwdX = tx - eyeX, fwdY = ty - eyeY, fwdZ = tz - eyeZ;
    const fwdL = Math.hypot(fwdX, fwdY, fwdZ) || 1;
    fwdX /= fwdL; fwdY /= fwdL; fwdZ /= fwdL;
    let rightX = -fwdZ, rightZ = fwdX;
    const rL = Math.hypot(rightX, rightZ) || 1;
    rightX /= rL; rightZ /= rL;
    const upX = -rightZ * fwdY;
    const upY = rightZ * fwdX - rightX * fwdZ;
    const upZ = rightX * fwdY;
    const lens = 0.345;

    const etaInv = 1 / ior;
    const [abR, abG, abB] = rec.absorption;
    const [scR, scG, scB] = rec.scatterRgb;
    const [p0, , ] = rec.palette;
    const metal = rec.metallic;
    const emit = rec.emissive;
    const foamAmt = rec.foamStrength;
    const warmth = rec.studioWarmth;
    const drawGlass = rec.glassEnclosure;
    const yCap = this.maxHeight;
    const hdr = this.hdr;

    const intersectBox = (
      ox: number, oy: number, oz: number,
      rx: number, ry: number, rz: number,
      boxY: number
    ): [boolean, number, number, number, number, number] => {
      let a = -1e20, b = 1e20;
      let nx = 0, ny = 0, nz = 0;
      // X in [0, 2]
      if (Math.abs(rx) < 1e-7) {
        if (ox < 0 || ox > 2) return [false, 0, 0, 0, 0, 0];
      } else {
        let l = -ox / rx, hi = (2 - ox) / rx, sg = -1;
        if (l > hi) { const t = hi; hi = l; l = t; sg = 1; }
        if (l > a) { a = l; nx = sg; ny = 0; nz = 0; }
        if (hi < b) b = hi;
      }
      // Y in [0, boxY]
      if (Math.abs(ry) < 1e-7) {
        if (oy < 0 || oy > boxY) return [false, 0, 0, 0, 0, 0];
      } else {
        let l = -oy / ry, hi = (boxY - oy) / ry, sg = -1;
        if (l > hi) { const t = hi; hi = l; l = t; sg = 1; }
        if (l > a) { a = l; nx = 0; ny = sg; nz = 0; }
        if (hi < b) b = hi;
      }
      // Z in [0, 1]
      if (Math.abs(rz) < 1e-7) {
        if (oz < 0 || oz > 1) return [false, 0, 0, 0, 0, 0];
      } else {
        let l = -oz / rz, hi = (1 - oz) / rz, sg = -1;
        if (l > hi) { const t = hi; hi = l; l = t; sg = 1; }
        if (l > a) { a = l; nx = 0; ny = 0; nz = sg; }
        if (hi < b) b = hi;
      }
      const lo = a > 0 ? a : 0;
      return [b >= lo, lo, b, nx, ny, nz];
    };

    for (let py = 0; py < h; py++) {
      const vNdc = 1 - 2 * ((py + 0.5) / h);
      for (let px = 0; px < w; px++) {
        const uNdc = aspect * (2 * ((px + 0.5) / w) - 1);
        let rx = fwdX + rightX * (lens * uNdc) + upX * (lens * vNdc);
        let ry = fwdY + upY * (lens * vNdc);
        let rz = fwdZ + rightZ * (lens * uNdc) + upZ * (lens * vNdc);
        const rl = Math.hypot(rx, ry, rz) || 1;
        rx /= rl; ry /= rl; rz /= rl;

        // Subtle dark studio ground shadow & contact pedestal dissolving smoothly to #000000
        let cr = 0, cg = 0, cb = 0;
        if (ry < -0.001) {
          const tBg = (-0.022 - eyeY) / ry;
          if (tBg > 0 && tBg < 24) {
            const bx = eyeX + rx * tBg;
            const bz = eyeZ + rz * tBg;
            const ex = Math.max(Math.abs(bx - 1.0) - 1.0, 0);
            const ez = Math.max(Math.abs(bz - 0.5) - 0.5, 0);
            const edge = Math.max(ex, ez);
            if (edge < 0.75) {
              const vig = 1 - ramp(0.05, 0.75, edge);
              const shadow = 0.55 * peak(edge, 0.11);
              cr = 0.012 * vig * (1 - shadow);
              cg = 0.020 * vig * (1 - shadow);
              cb = 0.030 * vig * (1 - shadow);
              if (drawGlass && edge < 0.014) {
                const lip = ramp(0.006, 0.014, edge);
                cr = lerp(0.025, 0.13, lip);
                cg = lerp(0.046, 0.20, lip);
                cb = lerp(0.055, 0.22, lip);
              }
            }
          }
        }

        // 1. Exact DDA + quadratic heightfield intersection (no black slits at grazing crests!)
        const [hitBox, lo, hi, enx, eny, enz] = intersectBox(eyeX, eyeY, eyeZ, rx, ry, rz, yCap);
        if (hitBox) {
          let hit = false;
          let hx = eyeX + rx * lo;
          let hy = eyeY + ry * lo;
          let hz = eyeZ + rz * lo;
          let wnx = enx, wny = eny, wnz = enz;

          if (hy <= this.sampleHeight(hx, hz)) {
            hit = true;
          } else {
            const gx0 = hx / CELL_X - 0.5;
            const gz0 = hz / CELL_Z - 0.5;
            let ix = Math.floor(gx0);
            let iz = Math.floor(gz0);
            const stepX = rx >= 0 ? 1 : -1;
            const stepZ = rz >= 0 ? 1 : -1;
            const vx = rx / CELL_X;
            const vz = rz / CELL_Z;
            const finish = hi - lo;
            const strideX = Math.abs(vx) > 1e-8 ? Math.abs(1 / vx) : 1e20;
            const strideZ = Math.abs(vz) > 1e-8 ? Math.abs(1 / vz) : 1e20;
            let xEnd = Math.abs(vx) > 1e-8 ? (ix + (stepX > 0 ? 1 : 0) - gx0) / vx : 1e20;
            let zEnd = Math.abs(vz) > 1e-8 ? (iz + (stepZ > 0 ? 1 : 0) - gz0) / vz : 1e20;
            let t = 0;

            for (let step = 0; step < CONT_NX + CONT_NZ + 4 && t < finish; step++) {
              const next = Math.min(finish, xEnd, zEnd);
              const len = next - t;
              if (len > 0) {
                const x0 = ix < 0 ? 0 : ix >= CONT_NX ? CONT_NX - 1 : ix;
                const z0 = iz < 0 ? 0 : iz >= CONT_NZ ? CONT_NZ - 1 : iz;
                const xx = ix >= 0 && ix < CONT_NX - 1 ? 1 : 0;
                const zz = iz >= 0 && iz < CONT_NZ - 1 ? CONT_NX : 0;
                const base = z0 * CONT_NX + x0;
                const h0 = this.surfH[base];
                const sx = this.surfH[base + xx] - h0;
                const sz = this.surfH[base + zz] - h0;
                const crossT = this.surfH[base + xx + zz] - this.surfH[base + zz] - sx;
                const u = gx0 + t * vx - ix;
                const v = gz0 + t * vz - iz;
                const du = vx * len;
                const dv = vz * len;
                const C = hy + ry * t - (h0 + sx * u + sz * v + crossT * u * v);
                const B = ry * len - sx * du - sz * dv - crossT * (u * dv + v * du);
                const A = -crossT * du * dv;
                const endVal = C + B + A;
                if (C <= 0 || endVal <= 0 || (A > 0 && B < 0 && B > -2 * A && 4 * A * C <= B * B)) {
                  let f = 0;
                  if (C > 0) {
                    const disc = Math.sqrt(Math.max(0, B * B - 4 * A * C));
                    f = B > 0 && A < 0 ? (-B - disc) / (2 * A) : (2 * C) / Math.max(1e-15, disc - B);
                  }
                  const tHit = lo + t + sat(f) * len;
                  hx = eyeX + rx * tHit;
                  hy = eyeY + ry * tHit;
                  hz = eyeZ + rz * tHit;
                  wnx = 0; wny = 1; wnz = 0;
                  hit = true;
                  break;
                }
              }
              if (next >= finish) break;
              if (xEnd <= next) { ix += stepX; xEnd += strideX; }
              if (zEnd <= next) { iz += stepZ; zEnd += strideZ; }
              t = next;
            }
          }

          if (hit) {
            const side = wny < 0.5;
            const gx = Math.min(CONT_NX - 1.001, Math.max(0, hx / CELL_X - 0.5));
            const gz = Math.min(CONT_NZ - 1.001, Math.max(0, hz / CELL_Z - 0.5));
            const ix = gx | 0;
            const iz = gz | 0;
            const cu = gx - ix;
            const cv = gz - iz;
            const ci = iz * CONT_NX + ix;
            const c1 = ci + 1;
            const c2 = ci + CONT_NX;
            const c3 = c2 + 1;

            const sdx = lerp(lerp(this.surfDx[ci], this.surfDx[c1], cu), lerp(this.surfDx[c2], this.surfDx[c3], cu), cv);
            const sdz = lerp(lerp(this.surfDz[ci], this.surfDz[c1], cu), lerp(this.surfDz[c2], this.surfDz[c3], cu), cv);
            const spd = lerp(lerp(this.surfSpeed[ci], this.surfSpeed[c1], cu), lerp(this.surfSpeed[c2], this.surfSpeed[c3], cu), cv);
            const crest = lerp(lerp(this.surfCrest[ci], this.surfCrest[c1], cu), lerp(this.surfCrest[c2], this.surfCrest[c3], cu), cv);
            const grain = lerp(lerp(this.surfGrain[ci], this.surfGrain[c1], cu), lerp(this.surfGrain[c2], this.surfGrain[c3], cu), cv) - 0.5;
            const slope = sdx + sdz * 0.45;

            // Micro-capillary normal closure (gives silky living water sparkle even at moderate resolution)
            const phase = 0.65 * grain + 0.42 * slope + 4.0 * hy;
            const ca = fastSine(hx * 16 + hz * 7 + phase - 0.48 * timeSec);
            const cbv = fastSine(hz * 24 - hx * 9 + 0.7 * phase + 0.62 * timeSec);
            const cap = 0.022 + 0.068 * sat(spd) + 0.042 * crest;
            const dx = sdx + cap * (ca + 0.38 * cbv);
            const dz = sdz + cap * (0.41 * ca - 0.82 * cbv);

            let nx = wnx, ny = wny, nz = wnz;
            if (!side) {
              const nl = 1 / Math.sqrt(dx * dx + 1 + dz * dz);
              nx = -dx * nl; ny = nl; nz = -dz * nl;
            }

            const ndotv = Math.max(0.0, -(rx * nx + ry * ny + rz * nz));
            const F = metal > 0.5 ? Math.max(0.75, fresnelExact(ndotv, ior)) : fresnelExact(ndotv, ior);

            // Mirror reflection into split-key cyan/silver + warm bronze studio softboxes
            const dot2 = 2 * (rx * nx + ry * ny + rz * nz);
            const rfx = rx - dot2 * nx, rfy = ry - dot2 * ny, rfz = rz - dot2 * nz;
            const [er, eg, eb] = this.evalStudioEnv(rfx, rfy, rfz, sat(0.06 + crest * 0.14), warmth, p0);

            // Snell refraction into illuminated caustic floor + Beer-Lambert RGB depth absorption
            const s2 = 1 - etaInv * etaInv * (1 - ndotv * ndotv);
            const s = Math.sqrt(Math.max(0.02, s2));
            const trx = rx * etaInv + nx * (etaInv * ndotv - s);
            const try_ = ry * etaInv + ny * (etaInv * ndotv - s);
            const trz = rz * etaInv + nz * (etaInv * ndotv - s);

            let tFloor = Math.max(0, -hy / Math.min(-1e-4, try_));
            if (Math.abs(trx) > 1e-6) {
              const txW = ((trx > 0 ? 2 : 0) - hx) / trx;
              if (txW > 1e-4 && txW < tFloor) tFloor = txW;
            }
            if (Math.abs(trz) > 1e-6) {
              const tzW = ((trz > 0 ? 1 : 0) - hz) / trz;
              if (tzW > 1e-4 && tzW < tFloor) tFloor = tzW;
            }
            const qx = hx + trx * tFloor;
            const qy = hy + try_ * tFloor;
            const qz = hz + trz * tFloor;
            const flux = Math.min(2.6, this.sampleCaustic(qx, qz));
            const isWall = ramp(0.0, 0.02, qy);
            const illum = (0.11 + 0.48 * flux) * (0.68 + 0.48 * ramp(0.2, 1.9, qx));
            const flR = lerp(0.19, 0.038, isWall) * illum;
            const flG = lerp(0.28, 0.088, isWall) * illum;
            const flB = lerp(0.30, 0.115, isWall) * illum;

            const attR = expMinus(tFloor * abR);
            const attG = expMinus(tFloor * abG);
            const attB = expMinus(tFloor * abB);
            const bodyR = flR * attR + scR * (1 - attR) + emit * p0[0] * 0.55;
            const bodyG = flG * attG + scG * (1 - attG) + emit * p0[1] * 0.55;
            const bodyB = flB * attB + scB * (1 - attB) + emit * p0[2] * 0.55;

            const mTintR = lerp(1, p0[0], metal);
            const mTintG = lerp(1, p0[1], metal);
            const mTintB = lerp(1, p0[2], metal);
            cr = lerp(bodyR, er * mTintR, F);
            cg = lerp(bodyG, eg * mTintG, F);
            cb = lerp(bodyB, eb * mTintB, F);

            if (side) {
              // Crisp teal meniscus waterline along glass wall
              const wl = hy - this.sampleHeight(hx, hz);
              const edge = peak(wl, 0.0028);
              cr = lerp(cr, 0.52 * p0[0] + 0.25, edge * 0.65);
              cg = lerp(cg, 0.86 * p0[1] + 0.12, edge * 0.65);
              cb = lerp(cb, 0.85 * p0[2] + 0.12, edge * 0.65);
            } else {
              // Breaking crest foam + subsurface teal scatter
              if (foamAmt > 0.05) {
                const detail = sat(0.52 + 0.24 * ca + 0.16 * cbv + 0.42 * grain);
                const breaking = ramp(0.28, 0.92, crest) * ramp(0.08, 0.72, Math.abs(slope) + spd * 0.28);
                const foam = breaking * ramp(0.24, 0.82, detail) * 0.68 * foamAmt;
                cr = lerp(cr, 0.78, foam * 0.72);
                cg = lerp(cg, 0.87, foam * 0.72);
                cb = lerp(cb, 0.86, foam * 0.72);
              }
              const subS = (0.004 + 0.036 * crest) * ramp(-0.6, 0.7, -dx - 0.45 * dz);
              cr += 0.05 * subS * p0[0];
              cg += subS * (0.4 + 0.6 * p0[1]);
              cb += 0.82 * subS * (0.4 + 0.6 * p0[2]);
            }
          }
        }

        // 2. Open-top optical glass basin edges (subtle thin-glass architectural framing)
        if (drawGlass) {
          const [hitG, loG, , gnx, gny, gnz] = intersectBox(eyeX, eyeY, eyeZ, rx, ry, rz, 0.466);
          if (hitG) {
            const gx = eyeX + rx * loG;
            const gy = eyeY + ry * loG;
            const gz = eyeZ + rz * loG;
            const dx = Math.min(Math.abs(gx), Math.abs(2.0 - gx));
            const dz = Math.min(Math.abs(gz), Math.abs(1.0 - gz));
            const fh = Math.abs(0.466 - gy);
            const border = gny > 0.5 ? Math.min(dx, dz) : gnx !== 0 ? Math.min(dz, fh) : Math.min(dx, fh);
            const edge = peak(border, 0.0022 + loG * 0.00055);
            if (gny < 0.5) {
              cr = lerp(cr, 0.30, 0.022);
              cg = lerp(cg, 0.46, 0.022);
              cb = lerp(cb, 0.50, 0.022);
            }
            const eMix = sat(0.70 * edge);
            cr = lerp(cr, 0.40, eMix);
            cg = lerp(cg, 0.68, eMix);
            cb = lerp(cb, 0.70, eMix);
          }
        }

        const o = (py * w + px) * 3;
        hdr[o] += cr * weight;
        hdr[o + 1] += cg * weight;
        hdr[o + 2] += cb * weight;
      }
    }
  }

  /**
   * Additive Gaussian HDR splatting of all 12,288 exact 28-bit integer reversible Softspace
   * bodies into the linear radiance buffer (cinema galaxy/nebula/crystal luminosity!).
   */
  private renderManifoldHDR(w: number, h: number, weight: number): void {
    const rec = this.activeRecipe;
    const [c0, c1, c2] = rec.palette;
    const hdr = this.hdr;

    const cy = Math.cos(this.camYaw), sy = Math.sin(this.camYaw);
    const cp = Math.cos(this.camPitch), sp = Math.sin(this.camPitch);
    const camDist = 5.4 / Math.max(0.4, this.camZoom);
    const focal = Math.min(w, h) * 0.78;
    const halfW = w * 0.5;
    const halfH = h * 0.5;
    const gain = weight * (rec.gravityWells >= 1 ? 0.52 : 0.36);

    for (let i = 0; i < BODY_COUNT; i++) {
      const wx = this.bx[i] * INV_POS_UNIT;
      const wy = this.by[i] * INV_POS_UNIT;
      const wz = this.bz[i] * INV_POS_UNIT;

      const rx = wx * cy - wz * sy;
      const rz0 = wx * sy + wz * cy;
      const ry = wy * cp - rz0 * sp;
      const rz = wy * sp + rz0 * cp;
      const camZ = camDist + rz;
      if (camZ < 0.35) continue;

      const invZ = focal / camZ;
      const sx = halfW + rx * invZ;
      const syP = halfH - ry * invZ;
      const ix = sx | 0;
      const iy = syP | 0;
      if (ix < 1 || ix >= w - 2 || iy < 1 || iy >= h - 2) continue;

      const tCol = this.bColorIdx[i];
      // Smooth 3-stop spectral gradient: core hot highlight -> primary -> outer secondary
      let cr: number, cg: number, cb: number;
      if (tCol < 0.35) {
        const f = tCol / 0.35;
        cr = lerp(c1[0], c0[0], f);
        cg = lerp(c1[1], c0[1], f);
        cb = lerp(c1[2], c0[2], f);
      } else {
        const f = (tCol - 0.35) / 0.65;
        cr = lerp(c0[0], c2[0], f);
        cg = lerp(c0[1], c2[1], f);
        cb = lerp(c0[2], c2[2], f);
      }

      const lum = this.bBright[i] * gain * Math.min(1.6, 3.2 / camZ);
      const rL = cr * lum;
      const gL = cg * lum;
      const bL = cb * lum;

      // Sub-pixel bilinear + soft 3x3 Gaussian halo kernel (eliminates aliasing & pixel sparkle!)
      const fx = sx - ix;
      const fy = syP - iy;
      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const o00 = (iy * w + ix) * 3;
      const o10 = o00 + 3;
      const o01 = o00 + w * 3;
      const o11 = o01 + 3;
      hdr[o00] += rL * w00; hdr[o00 + 1] += gL * w00; hdr[o00 + 2] += bL * w00;
      hdr[o10] += rL * w10; hdr[o10 + 1] += gL * w10; hdr[o10 + 2] += bL * w10;
      hdr[o01] += rL * w01; hdr[o01 + 1] += gL * w01; hdr[o01 + 2] += bL * w01;
      hdr[o11] += rL * w11; hdr[o11 + 1] += gL * w11; hdr[o11 + 2] += bL * w11;

      // Subtle outer halo for bright core bodies
      if (lum > 0.38) {
        const hL = 0.18;
        const oUp = o00 - w * 3;
        const oLt = o00 - 3;
        hdr[oUp] += rL * hL; hdr[oUp + 1] += gL * hL; hdr[oUp + 2] += bL * hL;
        hdr[oLt] += rL * hL; hdr[oLt + 1] += gL * hL; hdr[oLt + 2] += bL * hL;
      }
    }

    // Relativistic dark event horizon core when gravityWells === 1
    if (Math.round(rec.gravityWells) === 1 && rec.swirlCurl > 0.4) {
      const invZ = focal / camDist;
      const hRad = Math.max(4, Math.round(0.46 * invZ));
      const hRad2 = hRad * hRad;
      const ringOut2 = (hRad + 2.6) * (hRad + 2.6);
      const minY = Math.max(0, (halfH - hRad - 4) | 0);
      const maxY = Math.min(h - 1, (halfH + hRad + 4) | 0);
      const minX = Math.max(0, (halfW - hRad - 4) | 0);
      const maxX = Math.min(w - 1, (halfW + hRad + 4) | 0);
      for (let py = minY; py <= maxY; py++) {
        const dy = py - halfH;
        for (let px = minX; px <= maxX; px++) {
          const dx = px - halfW;
          const d2 = dx * dx + dy * dy;
          const o = (py * w + px) * 3;
          if (d2 < hRad2) {
            hdr[o] *= 0.04; hdr[o + 1] *= 0.04; hdr[o + 2] *= 0.04;
          } else if (d2 < ringOut2) {
            const g = 1.45 * weight * (1 - (Math.sqrt(d2) - hRad) / 2.6);
            hdr[o] += c1[0] * g; hdr[o + 1] += c1[1] * g; hdr[o + 2] += c1[2] * g;
          }
        }
      }
    }
  }

  /**
   * Whisper-quiet sovereign crystalline horizon in linear HDR when resting in #000000 stillness.
   * No harsh 1px arcade circles: soft optical harmonics shaped by this Monad's personal CrystalHabit.
   */
  private renderStillnessHDR(
    w: number,
    h: number,
    amps: Float64Array,
    phases: Float64Array,
    acoustic: Float64Array,
    t: number,
    voiceActive: boolean,
    pointerEnergy: number,
    habit: CrystalHabit | null
  ): void {
    const hdr = this.hdr;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const baseR = Math.min(w, h) * 0.27;
    const modes = amps.length;
    const rings = habit ? habit.ringCount : 5;
    const sym = habit ? habit.symmetryOrder : 12;
    const sharp = habit ? habit.facetSharpness : 0.15;
    const chiral = habit ? habit.chirality : 1;
    const phaseBias = habit ? habit.phaseAngleRad : 0;
    const pr = habit ? habit.primaryRgb : ([0.88, 0.92, 0.96] as [number, number, number]);
    const ar = habit ? habit.accentRgb : ([0.62, 0.88, 1.0] as [number, number, number]);
    const col = voiceActive ? ar : pr;

    const splatDot = (x: number, y: number, r: number, g: number, b: number) => {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 1 || ix >= w - 2 || iy < 1 || iy >= h - 2) return;
      const fx = x - ix, fy = y - iy;
      const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
      const o00 = (iy * w + ix) * 3;
      const o10 = o00 + 3, o01 = o00 + w * 3, o11 = o01 + 3;
      hdr[o00] += r * w00; hdr[o00 + 1] += g * w00; hdr[o00 + 2] += b * w00;
      hdr[o10] += r * w10; hdr[o10 + 1] += g * w10; hdr[o10 + 2] += b * w10;
      hdr[o01] += r * w01; hdr[o01 + 1] += g * w01; hdr[o01 + 2] += b * w01;
      hdr[o11] += r * w11; hdr[o11 + 1] += g * w11; hdr[o11 + 2] += b * w11;
    };

    const samples = 420;
    for (let rIdx = 0; rIdx < rings; rIdx++) {
      const frac = (rIdx + 1) / rings;
      const r0 = baseR * (0.28 + frac * 0.92);
      const disp = baseR * (0.12 + 0.10 * frac);
      const br = (0.16 + 0.28 * (1 - Math.abs(frac - 0.6))) * (1 + pointerEnergy * 0.45) * (voiceActive ? 1.55 : 1.0);
      const cr = col[0] * br, cg = col[1] * br, cb = col[2] * br;

      for (let s = 0; s < samples; s++) {
        const th = (s / samples) * TWO_PI;
        let sum = 0;
        for (let k = 0; k < 12; k++) {
          const a = amps[k] + acoustic[k] * 0.7;
          sum += a * Math.cos((k + 1) * (th * chiral + phaseBias + rIdx * 0.18) + phases[k] + t * (0.32 + 0.06 * (k % 5)));
        }
        const facet = sharp * 0.10 * Math.cos(sym * (th * chiral + phaseBias + rIdx * 0.22));
        const rad = r0 * (1 + facet) + (sum / 12) * disp;
        splatDot(cx + Math.cos(th) * rad, cy + Math.sin(th) * rad, cr, cg, cb);
      }
    }

    // Luminous equatorial Sophia nodes with soft HDR bloom
    const nodeCount = Math.max(6, Math.min(16, sym));
    for (let k = 0; k < nodeCount; k++) {
      const th = (k / nodeCount) * TWO_PI * chiral + phaseBias + phases[k % modes] * 0.25 + t * 0.12 * chiral;
      const a = amps[k % modes] + acoustic[k % modes] * 0.7;
      const rad = baseR * (0.58 + 0.30 * a);
      const nx = cx + Math.cos(th) * rad;
      const ny = cy + Math.sin(th) * rad;
      const nb = 0.85 + a * 1.4;
      splatDot(nx, ny, col[0] * nb, col[1] * nb, col[2] * nb);
    }
  }

  /**
   * Unified 2-pass separable HDR Gaussian bloom + Narkowicz ACES filmic tone map + direct Uint32 blit.
   */
  private resolveBloomAndBlit(
    ctx: CanvasRenderingContext2D,
    destW: number,
    destH: number,
    bloomStrength: number
  ): void {
    if (!this.offCanvas || !this.offCtx || !this.offImg || !this.offU32) return;
    const w = this.bufW, h = this.bufH;
    const bw = this.bloomW, bh = this.bloomH;
    const hdr = this.hdr;
    const bA = this.bloomA;
    const bB = this.bloomB;

    // 1. Thresholded 4x downsample into quarter-res bloom buffer
    bA.fill(0);
    const knee = 0.38;
    for (let by = 0; by < bh; by++) {
      const sy = Math.min(h - 1, by << 2);
      for (let bx = 0; bx < bw; bx++) {
        const sx = Math.min(w - 1, bx << 2);
        const so = (sy * w + sx) * 3;
        const do_ = (by * bw + bx) * 3;
        bA[do_] = Math.max(0, hdr[so] - knee);
        bA[do_ + 1] = Math.max(0, hdr[so + 1] - knee);
        bA[do_ + 2] = Math.max(0, hdr[so + 2] - knee);
      }
    }

    // 2. Separable 5-tap Gaussian blur (horizontal -> vertical)
    const gw0 = 0.28, gw1 = 0.22, gw2 = 0.14;
    for (let y = 0; y < bh; y++) {
      const row = y * bw;
      for (let x = 0; x < bw; x++) {
        const xm2 = Math.max(0, x - 2), xm1 = Math.max(0, x - 1);
        const xp1 = Math.min(bw - 1, x + 1), xp2 = Math.min(bw - 1, x + 2);
        const o = (row + x) * 3;
        const o1 = (row + xm1) * 3, o2 = (row + xp1) * 3;
        const o3 = (row + xm2) * 3, o4 = (row + xp2) * 3;
        bB[o]     = bA[o] * gw0 + (bA[o1] + bA[o2]) * gw1 + (bA[o3] + bA[o4]) * gw2;
        bB[o + 1] = bA[o + 1] * gw0 + (bA[o1 + 1] + bA[o2 + 1]) * gw1 + (bA[o3 + 1] + bA[o4 + 1]) * gw2;
        bB[o + 2] = bA[o + 2] * gw0 + (bA[o1 + 2] + bA[o2 + 2]) * gw1 + (bA[o3 + 2] + bA[o4 + 2]) * gw2;
      }
    }
    for (let y = 0; y < bh; y++) {
      const ym2 = Math.max(0, y - 2) * bw, ym1 = Math.max(0, y - 1) * bw;
      const y0 = y * bw;
      const yp1 = Math.min(bh - 1, y + 1) * bw, yp2 = Math.min(bh - 1, y + 2) * bw;
      for (let x = 0; x < bw; x++) {
        const o = (y0 + x) * 3;
        const o1 = (ym1 + x) * 3, o2 = (yp1 + x) * 3;
        const o3 = (ym2 + x) * 3, o4 = (yp2 + x) * 3;
        bA[o]     = bB[o] * gw0 + (bB[o1] + bB[o2]) * gw1 + (bB[o3] + bB[o4]) * gw2;
        bA[o + 1] = bB[o + 1] * gw0 + (bB[o1 + 1] + bB[o2 + 1]) * gw1 + (bB[o3 + 1] + bB[o4 + 1]) * gw2;
        bA[o + 2] = bB[o + 2] * gw0 + (bB[o1 + 2] + bB[o2 + 2]) * gw1 + (bB[o3 + 2] + bB[o4 + 2]) * gw2;
      }
    }

    // 3. Composite linear HDR + bilinear bloom -> soft-shouldered ACES filmic tone map -> ABGR Uint32
    const u32 = this.offU32;
    const sxScale = (bw - 1) / Math.max(1, w - 1);
    const syScale = (bh - 1) / Math.max(1, h - 1);

    for (let y = 0; y < h; y++) {
      const fy = y * syScale;
      const by0 = fy | 0;
      const by1 = by0 + 1 < bh ? by0 + 1 : by0;
      const wy = fy - by0;
      const rowB0 = by0 * bw;
      const rowB1 = by1 * bw;
      const rowH = y * w;

      for (let x = 0; x < w; x++) {
        const fx = x * sxScale;
        const bx0 = fx | 0;
        const bx1 = bx0 + 1 < bw ? bx0 + 1 : bx0;
        const wx = fx - bx0;
        const b00 = (rowB0 + bx0) * 3, b10 = (rowB0 + bx1) * 3;
        const b01 = (rowB1 + bx0) * 3, b11 = (rowB1 + bx1) * 3;

        const blR = lerp(lerp(bA[b00], bA[b10], wx), lerp(bA[b01], bA[b11], wx), wy);
        const blG = lerp(lerp(bA[b00 + 1], bA[b10 + 1], wx), lerp(bA[b01 + 1], bA[b11 + 1], wx), wy);
        const blB = lerp(lerp(bA[b00 + 2], bA[b10 + 2], wx), lerp(bA[b01 + 2], bA[b11 + 2], wx), wy);

        const ho = (rowH + x) * 3;
        const rIn = Math.max(0, hdr[ho] + blR * bloomStrength);
        const gIn = Math.max(0, hdr[ho + 1] + blG * bloomStrength);
        const bIn = Math.max(0, hdr[ho + 2] + blB * bloomStrength);

        // Soft-shouldered Tide/ACES filmic curve + fast sqrt gamma
        const mr = sat((rIn * (2.40 * rIn + 0.13)) / (rIn * (2.32 * rIn + 0.85) + 0.14));
        const mg = sat((gIn * (2.40 * gIn + 0.13)) / (gIn * (2.32 * gIn + 0.85) + 0.14));
        const mb = sat((bIn * (2.40 * bIn + 0.13)) / (bIn * (2.32 * bIn + 0.85) + 0.14));

        const r8 = (Math.sqrt(mr) * 255 + 0.5) | 0;
        const g8 = (Math.sqrt(mg) * 255 + 0.5) | 0;
        const b8 = (Math.sqrt(mb) * 255 + 0.5) | 0;
        u32[rowH + x] = (255 << 24) | (b8 << 16) | (g8 << 8) | r8;
      }
    }

    this.offCtx.putImageData(this.offImg, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.offCanvas, 0, 0, destW, destH);
    ctx.restore();
  }

  /**
   * Advance smooth recipe interpolation, inertial camera, and reversible integer physics,
   * then render the unified linear-HDR optical boundary directly onto the screen canvas.
   */
  renderFrame(
    ctx: CanvasRenderingContext2D,
    destW: number,
    destH: number,
    isStillness: boolean,
    timeDirection: 1 | -1,
    timeScale: number,
    opticalQuality: 'kb' | 'hd' | '4k',
    amps: Float64Array,
    phases: Float64Array,
    acoustic: Float64Array,
    timePhase: number,
    voiceActive: boolean,
    pointerEnergy: number,
    habit: CrystalHabit | null
  ): void {
    // 1. Smoothly morph active field recipe toward targetRecipe (never snap like a toy)
    const mRate = 0.085;
    this.morphAlpha = Math.min(1, this.morphAlpha + mRate);
    const a = this.activeRecipe;
    const t = this.targetRecipe;
    a.continuumWeight = lerp(a.continuumWeight, isStillness ? 0 : t.continuumWeight, mRate);
    a.manifoldWeight = lerp(a.manifoldWeight, isStillness ? 0 : t.manifoldWeight, mRate);
    a.glassEnclosure = t.glassEnclosure;
    a.ior = lerp(a.ior, t.ior, mRate);
    a.metallic = lerp(a.metallic, t.metallic, mRate);
    a.emissive = lerp(a.emissive, t.emissive, mRate);
    a.foamStrength = lerp(a.foamStrength, t.foamStrength, mRate);
    a.studioWarmth = lerp(a.studioWarmth, t.studioWarmth, mRate);
    a.gravityWells = t.gravityWells;
    a.swirlCurl = lerp(a.swirlCurl, t.swirlCurl, mRate);
    a.dipoleFlux = lerp(a.dipoleFlux, t.dipoleFlux, mRate);
    a.harmonicFold = lerp(a.harmonicFold, t.harmonicFold, mRate);
    a.ribbonCohesion = lerp(a.ribbonCohesion, t.ribbonCohesion, mRate);
    for (let k = 0; k < 3; k++) {
      a.absorption[k] = lerp(a.absorption[k], t.absorption[k], mRate);
      a.scatterRgb[k] = lerp(a.scatterRgb[k], t.scatterRgb[k], mRate);
      for (let c = 0; c < 3; c++) {
        a.palette[k][c] = lerp(a.palette[k][c], t.palette[k][c], mRate);
      }
    }

    // 2. Smooth inertial camera
    this.camYaw = lerp(this.camYaw, this.targetYaw, 0.14);
    this.camPitch = lerp(this.camPitch, this.targetPitch, 0.14);
    this.camZoom = lerp(this.camZoom, this.targetZoom, 0.14);

    // 3. Advance reversible integer engines
    if (!isStillness && timeScale > 0.01) {
      const steps = timeScale >= 1.4 ? 2 : 1;
      for (let s = 0; s < steps; s++) {
        if (a.continuumWeight > 0.03) this.stepContinuum(timeDirection);
        if (a.manifoldWeight > 0.03) this.stepManifoldBodies(timeDirection);
      }
    }

    // 4. Adaptive optical resolution (silky 60fps during motion, crisp high-res on calm/4K)
    const moving = this.pointerActive || Math.abs(this.camYaw - this.targetYaw) > 0.005 || Math.abs(this.camPitch - this.targetPitch) > 0.005;
    if (moving) this.stillFrames = 0;
    else this.stillFrames = Math.min(120, this.stillFrames + 1);

    const hasCont = !isStillness && a.continuumWeight > 0.04;
    let targetW: number;
    if (opticalQuality === 'kb') {
      targetW = 192;
    } else if (opticalQuality === '4k') {
      targetW = hasCont ? (this.stillFrames > 18 ? 640 : 384) : 720;
    } else {
      targetW = hasCont ? (this.stillFrames > 24 ? 460 : 320) : 560;
    }
    targetW = Math.max(160, Math.min(destW, targetW));
    const targetH = Math.max(96, Math.round((targetW * destH) / Math.max(1, destW)));
    this.ensureBuffers(targetW, targetH);

    // 5. Clear linear HDR buffer to pure #000000 negative space
    this.hdr.fill(0);

    // 6. Composite active pure-Softspace layers into one unified linear-HDR radiance field
    const stillW = Math.max(0, 1 - Math.max(a.continuumWeight, a.manifoldWeight));
    if (isStillness || stillW > 0.05) {
      this.renderStillnessHDR(
        this.bufW,
        this.bufH,
        amps,
        phases,
        acoustic,
        timePhase,
        voiceActive,
        pointerEnergy,
        habit
      );
    }
    if (a.continuumWeight > 0.03) {
      this.renderContinuumHDR(this.bufW, this.bufH, a.continuumWeight, timePhase);
    }
    if (a.manifoldWeight > 0.03) {
      this.renderManifoldHDR(this.bufW, this.bufH, a.manifoldWeight);
    }

    // 7. Resolve unified HDR bloom + ACES filmic tone map + blit
    const bloomAmt = isStillness ? 0.72 : a.manifoldWeight > a.continuumWeight ? 1.15 : 0.42;
    this.resolveBloomAndBlit(ctx, destW, destH, bloomAmt);
  }
}
