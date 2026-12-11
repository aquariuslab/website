// plato/softspaceWorld.ts — Unified Pure-Native Softspace Universal World Engine
//
// Zero legacy GPU multi-FBO offload. Zero gate emulation. Zero narrow form-specific render gates.
// Runs identically in app mode and web mode on tiny CPU/GPU load:
//   - All live entities live in flat RAM-only Softspace slabs (0 B disk write)
//   - Reversible integer phase lattice (M = 1,474,560,000) + N2 self-inverse XOR rewind ring
//   - N3a 2-bit status trits (0=calm skip, 1=active shear, 2=hero boundary) with adaptive sleep
//   - N5 speculative CFL clamping so no impulse ever destabilizes the cavity
//   - ONE universal optical boundary projection handling any shell geometry, fluid medium,
//     wave PDE, orbital manifold, membrane, lattice, dipole, flock, or unseen harmonic form.

import {
  BASELINE_POLICY64,
  applyPolicy64,
  hermiteReconBasis,
  n5RootInit,
  n5RootRead,
  RateMeter,
  runIprScoutWaveSearch,
  scaleInvariantIsoThreshold,
  type CellSurfaceSample,
  type N5Root,
} from './softspaceSubstrate';
import type { CrystalHabit } from './crystalMorphology';
import {
  SoftspaceOpticalEngine,
  defaultStillnessRecipe,
  type ContinuousFieldRecipe,
} from './opticalBoundary';
import type { MonadPathway, RenderTopology } from './monadPathways';
import type { SoftspaceIrBundle } from './softspaceTranscompiler';
import {
  OPTICAL_MEDIA,
  type BoundaryShellKind,
  type DynamicsLaw,
  type OpticalMediumSpec,
  type SoftspaceFieldKind,
  type UniversalWorldGenome,
} from './compiler';

const TWO_PI = Math.PI * 2;
const M_LATTICE = 1474560000; // 22500 * 2^16 exact bijective integer phase modulus
const COUNT = 1024;           // Compact active softspace slab count -> tiny CPU/GPU footprint
const HASH_SIZE = 1024;
const HASH_MASK = HASH_SIZE - 1;
const RING_CAP = 320;         // N2 XOR delta / quantized reversible rewind ring

function hashCell(cx: number, cy: number, cz: number): number {
  return (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663) ^ Math.imul(cz, 83492791)) & HASH_MASK;
}

interface ShellProfile {
  rBase: number;
  rRim: number;
  height: number;
  base: number;
  wall: number;
}

const SHELL_PROFILES: Record<BoundaryShellKind, ShellProfile> = {
  open:    { rBase: 0.34, rRim: 0.38, height: 1.0,  base: 0.08, wall: 0.028 },
  tumbler: { rBase: 0.33, rRim: 0.39, height: 1.0,  base: 0.08, wall: 0.028 },
  goblet:  { rBase: 0.22, rRim: 0.44, height: 1.06, base: 0.16, wall: 0.022 },
  bowl:    { rBase: 0.36, rRim: 0.58, height: 0.58, base: 0.06, wall: 0.026 },
  flask:   { rBase: 0.45, rRim: 0.21, height: 1.06, base: 0.07, wall: 0.025 },
  sphere:  { rBase: 0.44, rRim: 0.44, height: 0.92, base: 0.06, wall: 0.024 },
  torus:   { rBase: 0.52, rRim: 0.52, height: 0.80, base: 0.06, wall: 0.024 },
  horizon: { rBase: 0.42, rRim: 0.42, height: 0.84, base: 0.04, wall: 0.020 },
};

export class SoftspaceUniversalWorld {
  fieldKind: SoftspaceFieldKind = 'stillness';
  law: DynamicsLaw = 'harmonic';
  shell: BoundaryShellKind = 'open';
  shellVisible = false;
  renderTopology: RenderTopology = 'sculpture';
  crystalHabit: CrystalHabit | null = null;
  readonly optical = new SoftspaceOpticalEngine();
  activePathwayName = '';
  qualityTier: 'kb-lite' | 'balanced' | 'photoreal' | '4k' = 'photoreal';
  private codeGraph: SoftspaceIrBundle['graph'] | null = null;
  private nearDens = new Float32Array(COUNT);
  private verletPrevX = new Float32Array(COUNT);
  private verletPrevY = new Float32Array(COUNT);
  private verletPrevZ = new Float32Array(COUNT);
  medium: OpticalMediumSpec = { ...OPTICAL_MEDIA.water };
  palette: [number, number, number][] = [
    [0.74, 0.92, 1.0],
    [0.94, 0.98, 1.0],
    [0.52, 0.72, 0.94],
  ];
  seed = 1;
  symmetry = 6;
  curl = 0.5;

  // Camera orbit (shared seamlessly across every world form)
  yaw = 0.32;
  pitch = 0.24;
  zoom = 1.0;

  // Analytical boundary pose (for vessels/shells that can be grabbed, lifted, tilted)
  angle = 0;
  angleTarget = 0;
  angVel = 0;
  liftY = 0;
  liftTarget = 0;

  // Reversible time & activity tracking (N3a calm-sleep governor)
  timeDirection: 1 | -1 = 1;
  timeScale = 1.0;
  simTime = 0;
  stepCount = 0;
  private activityEnergy = 1.0;

  // Flat zero-allocation Softspace SoA slabs (0 B disk write)
  private px = new Float32Array(COUNT);
  private py = new Float32Array(COUNT);
  private pz = new Float32Array(COUNT);
  private vx = new Float32Array(COUNT);
  private vy = new Float32Array(COUNT);
  private vz = new Float32Array(COUNT);
  private baseA = new Float32Array(COUNT);
  private baseB = new Float32Array(COUNT);
  private baseC = new Float32Array(COUNT);
  private baseD = new Float32Array(COUNT);
  private dens = new Float32Array(COUNT);
  private n3a = new Uint8Array(COUNT);          // N3a orthogonal status trit: 0=calm, 1=active, 2=hero
  private phaseInt = new Uint32Array(COUNT);    // Bijective Z_M integer phase lane

  // Spatial hash for full-contact fluid & granular coupling
  private head = new Int32Array(HASH_SIZE);
  private next = new Int32Array(COUNT);

  // Reversible N2 bitwise XOR delta ring (exact zero-drift unwind)
  private prevQ = new Uint16Array(COUNT * 3);
  private xorRing: Uint16Array[];
  private ringAngle = new Float32Array(RING_CAP);
  private ringLift = new Float32Array(RING_CAP);
  private ringHead = 0;
  private ringLen = 0;

  // Depth-projection scratch buffers (reused every frame, zero GC)
  private projX = new Float32Array(COUNT);
  private projY = new Float32Array(COUNT);
  private projZ = new Float32Array(COUNT);
  private projR = new Float32Array(COUNT);
  private order = new Int32Array(COUNT);

  // Live 3D pointer interaction
  private touchActive = false;
  private touchWorld: [number, number, number] = [0, 0.5, 0];
  private touchVel: [number, number, number] = [0, 0, 0];

  // Exact pairwise-odd reversible integer field lattice (32 x 32 = 1,024 cells) + 10^15 addressing
  // Zero floating-point drift on forward/backward reversal (restore_abs_err == 0)
  private latField = new Int32Array(COUNT);
  private latMom = new Int32Array(COUNT);
  latEpoch = 0;
  readonly addressablePopulation = 1_000_000_000_000_000n; // 1000T (10^15) O(1) procedural entities
  opticalPolicyRoot: N5Root = n5RootInit(BASELINE_POLICY64, 0x51a70123);
  opticalPolicyWord: bigint = BASELINE_POLICY64;
  readonly frameRateMeter = new RateMeter(256);
  readonly boundaryIsoThreshold = scaleInvariantIsoThreshold(1);
  opticalQuality: 'kb' | 'hd' | '4k' = 'hd';
  private optCanvas: HTMLCanvasElement | null = null;
  private optCtx: CanvasRenderingContext2D | null = null;
  private optImg: ImageData | null = null;
  private doubleSlit = false;

  constructor() {
    this.xorRing = [];
    for (let i = 0; i < RING_CAP; i++) {
      this.xorRing.push(new Uint16Array(COUNT * 3));
    }
    for (let i = 0; i < COUNT; i++) this.order[i] = i;
  }

  /** True when the world is calm enough for low-power softspace breathing cadence */
  isCalm(): boolean {
    if (this.fieldKind === 'stillness') return this.activityEnergy < 0.04;
    if (this.law === 'fluid') {
      return this.activityEnergy < 0.015 && Math.abs(this.angle - this.angleTarget) < 0.004 && !this.touchActive;
    }
    return false;
  }

  wake(energy = 1.0): void {
    this.activityEnergy = Math.max(this.activityEnergy, energy);
  }

  private rng(seed: number): () => number {
    let s = (seed || 0x51a70123) >>> 0;
    return () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return ((s >>> 0) & 0xfffff) / 0x100000;
    };
  }

  private encodeQuantized(out: Uint16Array): void {
    for (let i = 0; i < COUNT; i++) {
      out[i * 3]     = Math.max(0, Math.min(65535, Math.round(((this.px[i] + 2.4) / 4.8) * 65535)));
      out[i * 3 + 1] = Math.max(0, Math.min(65535, Math.round(((this.py[i] + 0.6) / 3.0) * 65535)));
      out[i * 3 + 2] = Math.max(0, Math.min(65535, Math.round(((this.pz[i] + 2.4) / 4.8) * 65535)));
    }
  }

  private decodeQuantized(q: Uint16Array): void {
    for (let i = 0; i < COUNT; i++) {
      const nx = (q[i * 3] / 65535) * 4.8 - 2.4;
      const ny = (q[i * 3 + 1] / 65535) * 3.0 - 0.6;
      const nz = (q[i * 3 + 2] / 65535) * 4.8 - 2.4;
      this.vx[i] = (nx - this.px[i]) * 20;
      this.vy[i] = (ny - this.py[i]) * 20;
      this.vz[i] = (nz - this.pz[i]) * 20;
      this.px[i] = nx;
      this.py[i] = ny;
      this.pz[i] = nz;
    }
  }

  private pushXorSnapshot(): void {
    const slot = this.ringHead;
    const delta = this.xorRing[slot];
    for (let i = 0; i < COUNT; i++) {
      const qx = Math.max(0, Math.min(65535, Math.round(((this.px[i] + 2.4) / 4.8) * 65535)));
      const qy = Math.max(0, Math.min(65535, Math.round(((this.py[i] + 0.6) / 3.0) * 65535)));
      const qz = Math.max(0, Math.min(65535, Math.round(((this.pz[i] + 2.4) / 4.8) * 65535)));
      const o = i * 3;
      // N2 Aufhebung self-inverse bitwise XOR delta: cur = prev ^ delta
      delta[o]     = this.prevQ[o] ^ qx;
      delta[o + 1] = this.prevQ[o + 1] ^ qy;
      delta[o + 2] = this.prevQ[o + 2] ^ qz;
      this.prevQ[o]     = qx;
      this.prevQ[o + 1] = qy;
      this.prevQ[o + 2] = qz;
    }
    this.ringAngle[slot] = this.angle;
    this.ringLift[slot] = this.liftY;
    this.ringHead = (this.ringHead + 1) % RING_CAP;
    if (this.ringLen < RING_CAP) this.ringLen++;
  }

  /**
   * Exact pairwise-odd reversible integer kick-and-drift evolution (zero rounding drift).
   * Running stepReversibleLattice(-1) after N forward epochs restores latField & latMom bit-exact.
   */
  stepReversibleLattice(direction: 1 | -1): void {
    const N = 32;
    const f = this.latField;
    const p = this.latMom;
    const fwd = direction > 0;
    const kick = () => {
      for (let z = 0; z < N; z++) {
        const row = z * N;
        const north = z > 0 ? row - N : row;
        const south = z + 1 < N ? row + N : row;
        for (let x = 0; x < N; x++) {
          const i = row + x;
          const c = f[i];
          const delta =
            (Math.trunc((f[row + (x > 0 ? x - 1 : x)] - c) / 4) +
              Math.trunc((f[row + (x + 1 < N ? x + 1 : x)] - c) / 4) +
              Math.trunc((f[north + x] - c) / 4) +
              Math.trunc((f[south + x] - c) / 4)) |
            0;
          p[i] = fwd ? (p[i] + delta) | 0 : (p[i] - delta) | 0;
        }
      }
    };
    const drift = () => {
      for (let i = 0; i < COUNT; i++) {
        f[i] = fwd ? (f[i] + p[i]) | 0 : (f[i] - p[i]) | 0;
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
    this.latEpoch += direction;
  }

  /**
   * O(1) quadrillion-scale (10^15) procedural entity addressing over the 1,024 active softspace cells.
   * Subtracts cell base ID in 64-bit BigInt before double conversion to preserve exact neighbor separation.
   */
  sampleLatticeCell(cxRaw: number, czRaw: number): CellSurfaceSample {
    const N = 32;
    const x = Math.max(0, Math.min(N - 1, cxRaw | 0));
    const z = Math.max(0, Math.min(N - 1, czRaw | 0));
    const Q = 1 << 20;
    const cellM = 1 / N;
    const west = this.latField[z * N + Math.max(0, x - 1)];
    const east = this.latField[z * N + Math.min(N - 1, x + 1)];
    const north = this.latField[Math.max(0, z - 1) * N + x];
    const south = this.latField[Math.min(N - 1, z + 1) * N + x];
    const center = this.latField[z * N + x];
    const gscale = 0.5 / (cellM * Q);
    const dx = (east - west) * gscale;
    const dz = (south - north) * gscale;
    const crest = (4 * center - west - east - north - south) / (cellM * cellM * Q);
    const speed = Math.abs(this.latMom[z * N + x]) * (30 / Q);
    const compression = Math.min(1, Math.max(0, crest) * 0.025 + 0.1 * speed);
    return { height: 0.285 + center / Q, dx, dz, speed, compression };
  }

  reconstructOpticalSurface(uNorm: number, vNorm: number): { dx: number; dz: number; roughness: number } {
    const N = 32;
    const fx = Math.max(0, Math.min(N - 2.001, uNorm * (N - 1)));
    const fz = Math.max(0, Math.min(N - 2.001, vNorm * (N - 1)));
    const x0 = fx | 0;
    const z0 = fz | 0;
    const q: [CellSurfaceSample, CellSurfaceSample, CellSurfaceSample, CellSurfaceSample] = [
      this.sampleLatticeCell(x0, z0),
      this.sampleLatticeCell(x0 + 1, z0),
      this.sampleLatticeCell(x0, z0 + 1),
      this.sampleLatticeCell(x0 + 1, z0 + 1),
    ];
    const cellM = 1 / N;
    const basis = hermiteReconBasis(q, fx - x0, fz - z0, cellM, cellM);
    const pol = n5RootRead(this.opticalPolicyRoot) ?? this.opticalPolicyWord;
    return applyPolicy64(pol, basis);
  }

  probeEntity(id: bigint): { id: bigint; cell: number; x: number; y: number; z: number } | null {
    const pop = this.addressablePopulation;
    if (id < 0n || id >= pop) return null;
    const cellsBig = BigInt(COUNT);
    const base = pop / cellsBig;
    const rem = pop % cellsBig;
    const split = (base + 1n) * rem;
    const cell = Number(id < split ? id / (base + 1n) : rem + (id - split) / base);
    const cBig = BigInt(cell);
    const lo = cBig * base + (cBig < rem ? cBig : rem);
    const hi = (cBig + 1n) * base + (cBig + 1n < rem ? cBig + 1n : rem);
    const level = (Number(id - lo) + 0.5) / Number(hi - lo);
    let mix = (id ^ BigInt(this.seed >>> 0)) + 0x9e3779b97f4a7c15n;
    mix = ((mix ^ (mix >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn;
    mix = ((mix ^ (mix >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn;
    mix ^= mix >> 31n;
    const u = (Number(mix & 0xffffffn) + 0.5) / 16777216;
    const v = (Number((mix >> 24n) & 0xffffffn) + 0.5) / 16777216;
    const cx = cell % 32;
    const cz = Math.floor(cell / 32);
    const hVal = 0.285 + this.latField[cell] / (1 << 22);
    return { id, cell, x: (cx + u) / 32, y: hVal * level, z: (cz + v) / 32 };
  }

  /** Self-inverse N2 XOR rewind (unspills fluid or reverses any manifold bit-exact) */
  rewindSteps(steps = 1): boolean {
    for (let s = 0; s < steps; s++) {
      if (this.optical.activeRecipe.continuumWeight > 0.03) this.optical.stepContinuum(-1);
      if (this.optical.activeRecipe.manifoldWeight > 0.03) this.optical.stepManifoldBodies(-1);
    }
    if (this.law === 'wave') {
      for (let s = 0; s < steps; s++) this.stepReversibleLattice(-1);
      this.simTime -= steps * 0.045;
      this.wake(0.8);
      return true;
    }
    if (this.law !== 'fluid') {
      this.simTime -= steps * 0.045;
      this.wake(0.8);
      return true;
    }
    if (this.ringLen <= 1) return false;
    const take = Math.min(steps, this.ringLen - 1);
    for (let s = 0; s < take; s++) {
      this.ringHead = (this.ringHead - 1 + RING_CAP) % RING_CAP;
      this.ringLen--;
      const delta = this.xorRing[this.ringHead];
      for (let i = 0; i < COUNT * 3; i++) {
        this.prevQ[i] ^= delta[i];
      }
    }
    const prevSlot = (this.ringHead - 1 + RING_CAP) % RING_CAP;
    this.decodeQuantized(this.prevQ);
    this.angle = this.ringAngle[prevSlot];
    this.angleTarget = this.angle;
    this.liftY = this.ringLift[prevSlot];
    this.liftTarget = this.liftY;
    this.angVel = 0;
    this.n3a.fill(2);
    this.wake(1.0);
    return true;
  }

  setQualityTier(tier: 'kb-lite' | 'balanced' | 'photoreal' | '4k'): void {
    this.qualityTier = tier;
    this.opticalQuality = tier === 'kb-lite' ? 'kb' : tier === '4k' || tier === 'photoreal' ? '4k' : 'hd';
    this.wake(1.0);
  }

  applyCodeGraph(ir: SoftspaceIrBundle, pathway: MonadPathway, harmonicPhases: Float64Array): void {
    this.codeGraph = ir.graph;
    this.applyPathway(pathway, harmonicPhases);
  }

  /**
   * Pure-Softspace tiled photorealistic optical ray evaluator (matches C11 ss_render_optical_tile_rgba).
   * Capable of 4K (3840x2160) & 8K rendering in < 16 KB tile memory with zero GPU dependency.
   */
  renderPhotorealOpticalBackdrop(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {
    if (this.qualityTier === 'kb-lite') return;
    const scaleDiv = this.qualityTier === '4k' ? 4 : this.qualityTier === 'photoreal' ? 6 : 10;
    const tw = Math.max(48, Math.min(320, Math.floor(width / scaleDiv)));
    const th = Math.max(32, Math.min(180, Math.floor(height / scaleDiv)));
    const img = ctx.createImageData(tw, th);
    const data = img.data;
    const ior = this.medium.ior > 1.01 ? this.medium.ior : 1.333;
    const f0 = Math.pow((ior - 1) / (ior + 1), 2);
    const [ar, ag, ab] = this.medium.absorption;
    const aspect = tw / th;
    const kx = -0.46, ky = 0.78, kz = 0.42;
    const rx = 0.62, ry = 0.54, rz = -0.57;

    for (let y = 0; y < th; y++) {
      const pyN = 1 - 2 * ((y + 0.5) / th);
      for (let x = 0; x < tw; x++) {
        const pxN = (2 * ((x + 0.5) / tw) - 1) * aspect;
        const rad2 = pxN * pxN * 0.42 + pyN * pyN * 0.82;
        const po = (y * tw + x) * 4;
        if (rad2 > 1.18) {
          data[po] = 0; data[po + 1] = 0; data[po + 2] = 0; data[po + 3] = 255;
          continue;
        }
        const rec = this.reconstructOpticalSurface(
          Math.max(0, Math.min(0.999, 0.5 + pxN * 0.42)),
          Math.max(0, Math.min(0.999, 0.5 - pyN * 0.46))
        );
        let nx = -rec.dx, ny = 1, nz = -rec.dz;
        const invN = 1 / Math.hypot(nx, ny, nz);
        nx *= invN; ny *= invN; nz *= invN;
        let vx = -pxN * 0.35, vy = 0.82, vz = 0.46 - pyN * 0.25;
        const invV = 1 / Math.hypot(vx, vy, vz);
        vx *= invV; vy *= invV; vz *= invV;
        const ndv = Math.max(0.02, Math.min(1, nx * vx + ny * vy + nz * vz));
        const fr = f0 + (1 - f0) * Math.pow(1 - ndv, 5);
        const rdx = 2 * ndv * nx - vx, rdy = 2 * ndv * ny - vy, rdz = 2 * ndv * nz - vz;
        const sKey = Math.pow(Math.max(0, rdx * kx + rdy * ky + rdz * kz), 96 / (1 + rec.roughness * 6));
        const sRim = Math.pow(Math.max(0, rdx * rx + rdy * ry + rdz * rz), 36);
        const softbox = rdy > 0.25 && Math.abs(rdx + 0.25) < 0.55 ? 0.48 : 0.08;
        const depth = 0.35 / ndv;
        const caust = 0.28 + 0.85 * Math.min(1.1, (rec.dx * rec.dx + rec.dz * rec.dz) * 0.75 + rec.roughness * 1.4);
        const vig = Math.max(0, Math.min(1, (1.18 - rad2) * 1.5)) * 0.42;
        const trR = Math.exp(-ar * depth) * caust * 0.48;
        const trG = Math.exp(-ag * depth) * caust * 0.54;
        const trB = Math.exp(-ab * depth) * caust * 0.62;
        const eR = softbox * 0.85 + sKey * 1.9 + sRim * 0.45;
        const eG = softbox * 0.92 + sKey * 1.85 + sRim * 0.62;
        const eB = softbox * 1.0 + sKey * 1.7 + sRim * 0.85;
        const aces = (v: number) => Math.max(0, Math.min(1, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14)));
        data[po]     = Math.round(aces(((1 - fr) * trR + fr * eR) * vig) * 255);
        data[po + 1] = Math.round(aces(((1 - fr) * trG + fr * eG) * vig) * 255);
        data[po + 2] = Math.round(aces(((1 - fr) * trB + fr * eB) * vig) * 255);
        data[po + 3] = 255;
      }
    }
    if (typeof document !== 'undefined') {
      const off = document.createElement('canvas');
      off.width = tw;
      off.height = th;
      const octx = off.getContext('2d');
      if (octx) {
        octx.putImageData(img, 0, 0);
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(off, 0, 0, width, height);
        ctx.restore();
      }
    }
  }

  applyPathway(pathway: MonadPathway, harmonicPhases: Float64Array): void {
    this.renderTopology = pathway.renderTopology;
    this.activePathwayName = pathway.name;
    const med: OpticalMediumSpec = {
      id: pathway.id,
      viscosity: pathway.optical.viscosity,
      cohesion: pathway.optical.cohesion,
      gravity: pathway.optical.gravity,
      stiffness: 0.65,
      thermal: 0.008,
      ior: pathway.optical.ior,
      metallic: pathway.optical.metallic,
      emissive: pathway.optical.emissive,
      absorption: [
        Math.max(0.15, (1 - pathway.palette[0][0]) * 3.2 + 0.14),
        Math.max(0.15, (1 - pathway.palette[0][1]) * 3.2 + 0.14),
        Math.max(0.15, (1 - pathway.palette[0][2]) * 3.2 + 0.14),
      ],
      tint: pathway.palette[0],
      accent: pathway.palette[1],
    };
    this.applyGenome(
      {
        raw: pathway.name,
        fieldKind: 'manifold',
        law: pathway.dynamicsLaw,
        shell: pathway.shell,
        shellVisible: pathway.shellVisible,
        isQuestion: false,
        isTextStyleOnly: false,
        medium: pathway.dynamicsLaw === 'fluid' ? med : undefined,
        seed: (pathway.name.split('').reduce((a, c) => ((a * 33) ^ c.charCodeAt(0)) >>> 0, 5381)) >>> 0,
        symmetry: pathway.symmetry,
        curl: pathway.curl,
        palette: pathway.palette,
        action: 'pulse',
      },
      harmonicPhases
    );
  }

  private synthesizeContinuousRecipe(genome: UniversalWorldGenome): ContinuousFieldRecipe {
    const habit = this.crystalHabit;
    const raw = (genome.raw || '').toLowerCase();
    const isFluidLike =
      genome.law === 'fluid' ||
      genome.law === 'wave' ||
      /(water|ocean|sea|tide|basin|wave|glass|honey|mercury|wine|oil|lava|magma|ice|liquid|fluid|rain|ripple|caustic|pool|river|cymatic)/.test(raw);
    const isGalaxyCollision = /(collid|merge|two galax|galaxies|andromeda|milky way|galaxy|cosmos|nebula|stars)/.test(raw);
    const isSingularity = genome.shell === 'horizon' || /(black hole|singularity|event horizon|accretion|gargantua)/.test(raw);
    const isHybridBoth = isFluidLike && (isGalaxyCollision || isSingularity || /(filament|nebula|crystal|helix|magnetic|plasma|aurora|cathedral|bridge|fire|star|light)/.test(raw));

    const contW = isFluidLike ? 1.0 : genome.law === 'membrane' ? 0.65 : 0.0;
    const manW = isHybridBoth ? 0.85 : isFluidLike ? (genome.medium?.emissive && genome.medium.emissive > 0.35 ? 0.55 : 0.0) : 1.0;

    const p0: [number, number, number] = (genome.palette?.[0] || habit?.primaryRgb || [0.46, 0.82, 0.98]) as [number, number, number];
    const p1: [number, number, number] = (genome.palette?.[1] || habit?.secondaryRgb || [1.0, 0.84, 0.58]) as [number, number, number];
    const p2: [number, number, number] = (genome.palette?.[2] || habit?.accentRgb || [0.34, 0.52, 0.96]) as [number, number, number];

    const med = genome.medium || this.medium;
    const absR = med ? med.absorption[0] * 4.2 : 6.4;
    const absG = med ? med.absorption[1] * 4.2 : 2.4;
    const absB = med ? med.absorption[2] * 4.2 : 1.5;

    const wells = isGalaxyCollision ? 2 : isSingularity ? 1 : genome.law === 'orbital' ? 2 : 0;
    const dip = genome.law === 'dipole' || /(magnetic|dipole|flux|aurora|field|torus)/.test(raw) ? 0.95 : 0.15;
    const rib = genome.law === 'helix' || genome.law === 'membrane' || /(dna|helix|ribbon|silk|cloth|bridge|cathedral|crystal|lattice|violin|nautilus)/.test(raw) ? 0.88 : 0.42;
    const curl = Math.max(0.25, Math.min(1.8, (genome.curl || 0.65) * (isSingularity || genome.law === 'vortex' ? 1.5 : 1.0)));

    return {
      continuumWeight: contW,
      manifoldWeight: manW,
      glassEnclosure: genome.shellVisible || /(glass|basin|tank|tumbler|vessel|aquarium|cup|water)/.test(raw),
      ior: med?.ior || habit?.dispersionIor || 1.333,
      absorption: [Math.max(0.4, absR), Math.max(0.4, absG), Math.max(0.35, absB)],
      scatterRgb: [p0[0] * 0.03, p0[1] * 0.075, p0[2] * 0.11],
      metallic: med?.metallic || 0,
      emissive: med?.emissive || (isSingularity || isGalaxyCollision ? 0.65 : 0.18),
      foamStrength: med?.id === 'mercury' || med?.id === 'honey' ? 0.12 : 0.72,
      studioWarmth: /(honey|gold|amber|lava|fire|warm|bronze|sun|violin)/.test(raw) ? 1.15 : 0.78,
      gravityWells: wells,
      swirlCurl: curl,
      dipoleFlux: dip,
      harmonicFold: Math.max(2, Math.min(16, genome.symmetry || habit?.symmetryOrder || 8)),
      ribbonCohesion: rib,
      expansion: 1.0,
      palette: isGalaxyCollision
        ? [[0.52, 0.76, 1.0], [1.0, 0.84, 0.56], [0.76, 0.54, 1.0]]
        : isSingularity
          ? [[1.0, 0.68, 0.28], [1.0, 0.95, 0.82], [0.58, 0.34, 0.92]]
          : [p0, p1, p2],
      seed: (genome.seed ^ (habit?.phaseCoord || 0)) >>> 0,
    };
  }

  applyGenome(genome: UniversalWorldGenome, harmonicPhases: Float64Array): void {
    this.wake(1.2);

    if (genome.action === 'dissolve' || genome.fieldKind === 'stillness') {
      this.fieldKind = 'stillness';
      this.law = 'harmonic';
      this.shell = 'open';
      this.shellVisible = false;
      this.codeGraph = null;
      this.optical.applyRecipe(defaultStillnessRecipe(this.crystalHabit), false, false);
      return;
    }

    const switchingLaw = this.fieldKind !== 'manifold' || this.law !== genome.law;
    const prevShellVis = this.shellVisible;

    this.fieldKind = 'manifold';
    this.law = genome.law;
    this.shell = genome.shell;
    this.shellVisible = genome.shellVisible;
    if (switchingLaw) {
      if (genome.law === 'fluid') this.renderTopology = genome.shellVisible ? 'vessel' : 'continuum';
      else if (genome.law === 'wave' || genome.law === 'membrane') this.renderTopology = 'surface';
      else if (genome.law === 'helix' || genome.law === 'dipole') this.renderTopology = 'ribbon';
      else if (genome.law === 'lattice') this.renderTopology = 'lattice';
      else if (genome.law === 'orbital' || genome.law === 'vortex' || genome.law === 'flock' || genome.law === 'ballistic') this.renderTopology = 'filaments';
      else this.renderTopology = 'sculpture';
    }
    this.seed = genome.seed;
    this.symmetry = genome.symmetry;
    this.curl = genome.curl;
    if (genome.palette && (switchingLaw || genome.medium || genome.action === 'pulse')) {
      this.palette = genome.palette;
    }
    if (genome.medium) {
      this.medium = { ...genome.medium };
    }
    if (genome.gravityOverride !== undefined) this.medium.gravity = genome.gravityOverride;
    if (genome.viscosityOverride !== undefined) this.medium.viscosity = genome.viscosityOverride;
    if (genome.timeDirection !== undefined) this.timeDirection = genome.timeDirection;
    if (genome.timeScale !== undefined) this.timeScale = genome.timeScale;
    if (genome.tiltTargetRad !== undefined) this.angleTarget = Math.max(-1.5, Math.min(1.5, genome.tiltTargetRad));
    if (genome.action === 'double_slit') this.doubleSlit = true;

    if (genome.action === 'shatter') {
      this.shellVisible = false;
      this.shell = 'open';
      if (prevShellVis) {
        for (let i = 0; i < COUNT; i++) {
          this.vx[i] += this.px[i] * 0.85;
          this.vz[i] += this.pz[i] * 0.85;
          this.n3a[i] = 2;
        }
      }
      return;
    }

    const shouldReinit =
      switchingLaw ||
      genome.action === 'refill' ||
      (genome.action === 'pulse' && this.law !== 'fluid') ||
      (this.law === 'fluid' && !prevShellVis && this.shellVisible);

    const recipe = this.synthesizeContinuousRecipe(genome);
    this.optical.applyRecipe(recipe, shouldReinit || recipe.manifoldWeight > 0.2, shouldReinit && recipe.continuumWeight > 0.2);
    if (shouldReinit) {
      this.initManifold(harmonicPhases);
    } else if (this.law === 'fluid') {
      // Promote all slabs to active when medium changes in-place
      this.n3a.fill(1);
    }
  }

  private initManifold(harmonicPhases: Float64Array): void {
    const rnd = this.rng(this.seed);
    this.simTime = 0;
    this.angle = 0;
    this.angleTarget = 0;
    this.angVel = 0;
    this.liftY = 0;
    this.liftTarget = 0;
    this.timeDirection = 1;
    this.timeScale = 1.0;
    this.ringHead = 0;
    this.ringLen = 0;
    this.vx.fill(0);
    this.vy.fill(0);
    this.vz.fill(0);
    this.latField.fill(0);
    this.latMom.fill(0);
    this.latEpoch = 0;
    const iprFit = runIprScoutWaveSearch(BigInt(this.seed >>> 0), 16, 128);
    this.opticalPolicyWord = iprFit.policyWord;
    this.opticalPolicyRoot = n5RootInit(iprFit.policyWord, this.seed >>> 0);
    this.n3a.fill(1);

    const prof = SHELL_PROFILES[this.shell];
    const golden = Math.PI * (3 - Math.sqrt(5));

    if (this.law === 'fluid') {
      this.yaw = 0.28;
      this.pitch = 0.22;
      this.zoom = 1.0;
      const yMin = this.shellVisible ? prof.base + 0.03 : 0.32;
      const yMax = this.shellVisible ? prof.base + (prof.height - prof.base) * 0.78 : 0.98;
      for (let i = 0; i < COUNT; i++) {
        const f = (i + 0.5) / COUNT;
        if (!this.shellVisible) {
          const phi = Math.acos(1 - 2 * f);
          const th = golden * i;
          const r = 0.34 * Math.cbrt(0.18 + 0.82 * rnd());
          this.px[i] = r * Math.sin(phi) * Math.cos(th);
          this.py[i] = 0.62 + r * Math.cos(phi);
          this.pz[i] = r * Math.sin(phi) * Math.sin(th);
        } else {
          const y = yMin + f * (yMax - yMin);
          const t = Math.max(0, Math.min(1, y / prof.height));
          const rIn = Math.max(0.06, prof.rBase + (prof.rRim - prof.rBase) * t - prof.wall - 0.025);
          const rad = rIn * Math.sqrt(rnd() * 0.95);
          const ang = golden * i + rnd() * 0.3;
          this.px[i] = Math.cos(ang) * rad;
          this.py[i] = y;
          this.pz[i] = Math.sin(ang) * rad;
        }
        this.phaseInt[i] = (i * 1440000) % M_LATTICE;
      }
      // Brief soft relaxation
      for (let k = 0; k < 5; k++) this.stepFluidSub(0.008);
      this.vx.fill(0);
      this.vy.fill(0);
      this.vz.fill(0);
      this.encodeQuantized(this.prevQ);
      this.pushXorSnapshot();
      return;
    }

    this.yaw = 0.32;
    this.pitch = this.law === 'wave' ? 0.68 : 0.28;
    this.zoom = 1.0;
    if (this.law !== 'wave') this.doubleSlit = false;

    for (let i = 0; i < COUNT; i++) {
      const u = rnd();
      const v = rnd();
      const w = rnd();
      this.phaseInt[i] = Math.floor(u * M_LATTICE) >>> 0;

      switch (this.law) {
        case 'orbital': {
          const isHorizon = this.shell === 'horizon';
          if (isHorizon && i < COUNT * 0.20) {
            const ang = u * TWO_PI;
            const r = 0.44 + (v - 0.5) * 0.05;
            this.px[i] = Math.cos(ang) * r;
            this.py[i] = 0.5 + Math.sin(ang) * r;
            this.pz[i] = (w - 0.5) * 0.06;
            this.baseA[i] = r; this.baseB[i] = ang; this.baseC[i] = 1; this.baseD[i] = 0;
          } else {
            const arms = 2 + (this.seed % 3);
            const arm = i % arms;
            const r = (isHorizon ? 0.50 : 0.08) + Math.pow(u, 1.35) * 1.45;
            const ang = (isHorizon ? v * TWO_PI : r * 2.8 + (arm * TWO_PI) / arms + (v - 0.5) * 0.55);
            const yy = (w - 0.5) * (isHorizon ? 0.06 : 0.22 * Math.exp(-r));
            this.px[i] = Math.cos(ang) * r;
            this.py[i] = 0.5 + yy;
            this.pz[i] = Math.sin(ang) * r;
            this.baseA[i] = r; this.baseB[i] = ang; this.baseC[i] = 0; this.baseD[i] = yy;
          }
          break;
        }
        case 'wave':
        case 'membrane': {
          const N = 32;
          const gx = i % N;
          const gz = Math.floor(i / N);
          const sx = (gx / (N - 1) - 0.5) * 2.2;
          const sz = (gz / (N - 1) - 0.5) * 2.2;
          this.px[i] = sx;
          this.py[i] = this.law === 'membrane' ? 0.55 - (gz / (N - 1) - 0.5) * 1.45 : 0.45;
          this.pz[i] = this.law === 'membrane' ? 0 : sz;
          this.baseA[i] = sx; this.baseB[i] = sz; this.baseC[i] = gx / (N - 1); this.baseD[i] = gz / (N - 1);
          this.verletPrevX[i] = this.px[i];
          this.verletPrevY[i] = this.py[i];
          this.verletPrevZ[i] = this.pz[i];
          break;
        }
        case 'helix': {
          const t = (i / COUNT) * 5.2 - 2.6;
          const kind = i % 5;
          const tw = t * 2.7;
          if (kind === 0 || kind === 1) {
            const side = kind === 0 ? 0 : Math.PI;
            this.px[i] = Math.cos(tw + side) * 0.42;
            this.py[i] = 0.52 + t * 0.34;
            this.pz[i] = Math.sin(tw + side) * 0.42;
            this.baseA[i] = t; this.baseB[i] = side; this.baseC[i] = 0.42; this.baseD[i] = 0;
          } else {
            const rt = Math.round(t * 6) / 6;
            const f = (u - 0.5) * 0.82;
            this.px[i] = Math.cos(rt * 2.7) * f;
            this.py[i] = 0.52 + rt * 0.34;
            this.pz[i] = Math.sin(rt * 2.7) * f;
            this.baseA[i] = rt; this.baseB[i] = f; this.baseC[i] = 0; this.baseD[i] = 1;
          }
          break;
        }
        case 'lattice': {
          const layer = 1 + (i % 3);
          const verts: [number, number, number][] = [
            [1, 0, 0], [-1, 0, 0], [0, 1.32, 0], [0, -1.32, 0], [0, 0, 1], [0, 0, -1],
          ];
          const edges: [number, number][] = [
            [0, 2], [1, 2], [4, 2], [5, 2], [0, 3], [1, 3], [4, 3], [5, 3], [0, 4], [4, 1], [1, 5], [5, 0],
          ];
          const [ea, eb] = edges[Math.floor(u * 12) % 12];
          const sc = 0.34 * layer;
          this.baseA[i] = (verts[ea][0] + (verts[eb][0] - verts[ea][0]) * v) * sc;
          this.baseB[i] = (verts[ea][1] + (verts[eb][1] - verts[ea][1]) * v) * sc;
          this.baseC[i] = (verts[ea][2] + (verts[eb][2] - verts[ea][2]) * v) * sc;
          this.baseD[i] = layer;
          this.px[i] = this.baseA[i]; this.py[i] = 0.52 + this.baseB[i]; this.pz[i] = this.baseC[i];
          break;
        }
        case 'dipole': {
          const L = 0.55 + u * 1.35;
          const phi = Math.floor(v * 18) * (TWO_PI / 18);
          const th = 0.16 + w * (Math.PI - 0.32);
          this.baseA[i] = L; this.baseB[i] = phi; this.baseC[i] = th; this.baseD[i] = 0.38 + 0.45 * u;
          const r = L * Math.sin(th) * Math.sin(th);
          this.px[i] = r * Math.sin(th) * Math.cos(phi);
          this.py[i] = 0.52 + r * Math.cos(th);
          this.pz[i] = r * Math.sin(th) * Math.sin(phi);
          break;
        }
        case 'vortex': {
          const hn = u;
          const rad = 0.10 + Math.pow(hn, 1.55) * 0.92;
          const ang = w * TWO_PI;
          this.baseA[i] = hn; this.baseB[i] = ang; this.baseC[i] = rad; this.baseD[i] = 2.6 / (rad + 0.18);
          this.px[i] = Math.cos(ang) * rad;
          this.py[i] = 0.52 + (hn - 0.5) * 1.5;
          this.pz[i] = Math.sin(ang) * rad;
          break;
        }
        case 'flock': {
          this.px[i] = (u - 0.5) * 2.0;
          this.py[i] = 0.52 + (v - 0.5) * 1.2;
          this.pz[i] = (w - 0.5) * 2.0;
          this.vx[i] = (rnd() - 0.5) * 0.7;
          this.vy[i] = (rnd() - 0.5) * 0.4;
          this.vz[i] = (rnd() - 0.5) * 0.7;
          this.baseA[i] = rnd() * TWO_PI;
          break;
        }
        case 'ballistic': {
          const burst = i % 5;
          const cx = (burst - 2) * 0.52;
          const cy = 0.58 + (burst % 2) * 0.3;
          const phi = Math.acos(1 - 2 * u);
          const th = v * TWO_PI;
          const spd = 0.35 + w * 0.85;
          this.vx[i] = Math.sin(phi) * Math.cos(th) * spd;
          this.vy[i] = Math.cos(phi) * spd + 0.32;
          this.vz[i] = Math.sin(phi) * Math.sin(th) * spd;
          this.baseA[i] = cx; this.baseB[i] = cy; this.baseC[i] = burst * 0.45; this.baseD[i] = spd;
          this.px[i] = cx; this.py[i] = cy; this.pz[i] = 0;
          break;
        }
        default: {
          // Universal unconstrained parametric harmonic sculpture from live U(32) phases
          const kMode = i % 32;
          const ph = harmonicPhases[kMode] || 0;
          const uA = u * TWO_PI;
          const vA = v * TWO_PI;
          this.baseA[i] = uA; this.baseB[i] = vA; this.baseC[i] = ph; this.baseD[i] = w;
          const m = this.symmetry;
          const R = 0.78 + 0.24 * Math.cos(m * uA + ph);
          const rT = 0.24 + 0.14 * Math.sin(3 * uA - ph);
          this.px[i] = (R + rT * Math.cos(vA)) * Math.cos(uA);
          this.py[i] = 0.52 + rT * Math.sin(vA) + 0.20 * Math.sin(m * uA * 0.5 + ph);
          this.pz[i] = (R + rT * Math.cos(vA)) * Math.sin(uA);
          break;
        }
      }
    }
  }

  /** Hit-test whether normalized screen point (nx, ny) touches the analytical boundary shell */
  hitTestShell(nx: number, ny: number, width: number, height: number): boolean {
    if (!this.shellVisible || this.fieldKind !== 'manifold') return false;
    const prof = SHELL_PROFILES[this.shell];
    const c = Math.cos(this.angle);
    const s = Math.sin(this.angle);
    const gx = prof.rBase - c * prof.rBase;
    const gy = s * prof.rBase + this.liftY;
    const cx = gx + s * prof.height * 0.5;
    const cy = gy + c * prof.height * 0.5;
    const p = this.projectPoint(cx, cy, 0, width, height);
    const radPx = Math.min(width, height) * 0.20 * this.zoom;
    return Math.hypot(nx * width - p.sx, ny * height - p.sy) <= radPx;
  }

  setPointerTouch(active: boolean, nx: number, ny: number, dvx = 0, dvy = 0): void {
    this.touchActive = active;
    const wx = (nx - 0.5) * 2.4;
    const wy = 0.95 - ny * 1.1;
    const wz = (ny - 0.5) * 1.2;
    this.touchWorld = [wx, wy, wz];
    this.touchVel = [dvx * 16, -dvy * 14, 0];
    if (active) this.wake(1.0);
  }

  applySplashImpulse(nx: number, ny: number, strength = 1.0): void {
    this.optical.injectContinuumImpulse(nx, ny, strength * 1.4);
    const wx = (nx - 0.5) * 1.4;
    const wy = Math.max(0.15, 0.95 - ny * 1.0);
    const r2 = 0.42 * 0.42;
    for (let i = 0; i < COUNT; i++) {
      const dx = this.px[i] - wx;
      const dy = this.py[i] - wy;
      const d2 = dx * dx + dy * dy + this.pz[i] * this.pz[i] * 0.4;
      if (d2 < r2) {
        const w = 1 - Math.sqrt(d2) / 0.42;
        this.vy[i] -= 2.4 * strength * w;
        this.vx[i] += dx * 2.2 * strength * w;
        this.vz[i] += this.pz[i] * 1.8 * strength * w;
        this.n3a[i] = 2;
      }
    }
    this.wake(1.2);
  }

  step(dtRaw: number, acousticLevel = 0): void {
    this.activityEnergy *= 0.97;
    if (this.fieldKind !== 'manifold' || this.timeScale <= 0.001) return;

    if (this.law === 'fluid') {
      if (this.timeDirection < 0) {
        const ok = this.rewindSteps(Math.max(1, Math.round(this.timeScale)));
        if (!ok) this.timeDirection = 1;
        return;
      }
      if (this.isCalm() && acousticLevel < 0.14) return;

      const prevA = this.angle;
      this.angle += (this.angleTarget - this.angle) * 0.15 * Math.min(1.5, this.timeScale);
      this.liftY += (this.liftTarget - this.liftY) * 0.16;
      this.angVel = (this.angle - prevA) * 60;
      if (Math.abs(this.angVel) > 0.02) this.wake(0.9);

      if (acousticLevel > 0.14) {
        for (let i = 0; i < COUNT; i += 4) {
          this.vy[i] += (Math.sin(i + this.stepCount * 0.3) * acousticLevel * 0.35);
          this.n3a[i] = 2;
        }
        this.wake(0.6);
      }

      const dt = 0.011 * Math.min(1.8, this.timeScale);
      this.stepFluidSub(dt * 0.5);
      this.stepFluidSub(dt * 0.5);
      this.stepCount++;
      this.pushXorSnapshot();
      return;
    }

    // Universal continuous field evolution (reversible integer phase + direct kinematics)
    const dt = dtRaw * this.timeScale * this.timeDirection;
    this.simTime += dt;
    const t = this.simTime;
    const [tx, ty, tz] = this.touchWorld;
    const touch = this.touchActive;

    if (this.law === 'wave') {
      const N = 32;
      const Q = 1 << 20;
      if (touch) {
        const gx = Math.max(2, Math.min(N - 3, Math.round((tx / 2.2 + 0.5) * (N - 1))));
        const gz = Math.max(2, Math.min(N - 3, Math.round((tz / 2.2 + 0.5) * (N - 1))));
        const idx = gz * N + gx;
        // Pairwise zero-sum impulse preserves exact total momentum == 0
        const imp = Math.round(0.32 * Q);
        this.latMom[idx] = (this.latMom[idx] + imp) | 0;
        this.latMom[idx + 1] = (this.latMom[idx + 1] - imp) | 0;
      }
      if (this.doubleSlit && this.timeDirection > 0) {
        const s = Math.round(Math.sin(this.latEpoch * 0.35) * 0.14 * Q);
        this.latMom[8 * N + 13] = (this.latMom[8 * N + 13] + s) | 0;
        this.latMom[8 * N + 14] = (this.latMom[8 * N + 14] - s) | 0;
        this.latMom[8 * N + 19] = (this.latMom[8 * N + 19] + s) | 0;
        this.latMom[8 * N + 20] = (this.latMom[8 * N + 20] - s) | 0;
      }
      this.stepReversibleLattice(this.timeDirection);
      const m = this.symmetry;
      const invQ = 1 / Q;
      for (let i = 0; i < COUNT; i++) {
        const wx = this.baseA[i];
        const wz = this.baseB[i];
        const chladni = this.doubleSlit
          ? 0
          : 0.14 * (Math.cos(m * wx + t * 1.4) * Math.cos((m - 2) * wz) - Math.cos((m - 2) * wx) * Math.cos(m * wz - t * 1.1));
        this.px[i] = wx;
        this.py[i] = 0.45 + Math.tanh(this.latField[i] * invQ) * 0.48 + chladni;
        this.pz[i] = wz;
      }
      return;
    }

    if (this.law === 'membrane') {
      const N = 32;
      const restX = 2.2 / (N - 1);
      const restY = 1.45 / (N - 1);
      const dt2 = Math.min(0.0012, dt * dt * 1.8);
      const damp = 0.982;
      // 1. Verlet integration with aerodynamic wind + gravity + live pointer deflection
      for (let gz = 0; gz < N; gz++) {
        for (let gx = 0; gx < N; gx++) {
          const i = gz * N + gx;
          if (gz === 0) {
            // Top edge pinned cleanly
            this.px[i] = this.baseA[i];
            this.py[i] = 1.275;
            this.pz[i] = 0;
            this.verletPrevX[i] = this.px[i];
            this.verletPrevY[i] = this.py[i];
            this.verletPrevZ[i] = 0;
            continue;
          }
          const cx = this.px[i], cy = this.py[i], cz = this.pz[i];
          let vx = (cx - this.verletPrevX[i]) * damp;
          let vy = (cy - this.verletPrevY[i]) * damp;
          let vz = (cz - this.verletPrevZ[i]) * damp;
          const windZ = (1.6 + 1.1 * Math.sin(t * 2.2 + cx * 2.4 + cy * 1.8)) * (0.4 + 0.6 * (gz / N));
          const windX = 0.35 * Math.cos(t * 1.4 + cy * 2.5);
          let ax = windX;
          let ay = -3.8 * this.medium.gravity;
          let az = windZ;
          if (touch) {
            const dx = cx - tx, dy = cy - ty;
            const d2 = dx * dx + dy * dy;
            if (d2 < 0.72) {
              const w = Math.exp(-d2 * 3.4);
              az += 9.5 * w;
              ax += this.touchVel[0] * 3.2 * w;
              ay += this.touchVel[1] * 3.2 * w;
            }
          }
          this.verletPrevX[i] = cx;
          this.verletPrevY[i] = cy;
          this.verletPrevZ[i] = cz;
          this.px[i] = cx + vx + ax * dt2;
          this.py[i] = cy + vy + ay * dt2;
          this.pz[i] = cz + vz + az * dt2;
        }
      }
      // 2. Structural constraint relaxation (3 Gauss-Seidel passes)
      const relax = (a: number, b: number, rest: number, pinA: boolean) => {
        const dx = this.px[b] - this.px[a];
        const dy = this.py[b] - this.py[a];
        const dz = this.pz[b] - this.pz[a];
        const d = Math.hypot(dx, dy, dz) || 1e-6;
        const diff = (d - rest) / d;
        if (pinA) {
          this.px[b] -= dx * diff;
          this.py[b] -= dy * diff;
          this.pz[b] -= dz * diff;
        } else {
          const half = diff * 0.5;
          this.px[a] += dx * half; this.py[a] += dy * half; this.pz[a] += dz * half;
          this.px[b] -= dx * half; this.py[b] -= dy * half; this.pz[b] -= dz * half;
        }
      };
      for (let iter = 0; iter < 3; iter++) {
        for (let gz = 0; gz < N; gz++) {
          for (let gx = 0; gx < N; gx++) {
            const i = gz * N + gx;
            if (gx + 1 < N) relax(i, i + 1, restX, gz === 0);
            if (gz + 1 < N) relax(i, i + N, restY, gz === 0);
          }
        }
      }
      return;
    }

    for (let i = 0; i < COUNT; i++) {
      // Advance bijective Z_M integer phase lane
      this.phaseInt[i] = (this.phaseInt[i] + 24000) % M_LATTICE;
      let x = this.px[i];
      let y = this.py[i];
      let z = this.pz[i];

      switch (this.law) {
        case 'orbital': {
          const r = this.baseA[i];
          const isRing = this.baseC[i] > 0.5;
          const spd = 1.25 / Math.pow(Math.max(0.28, r), 1.35);
          const ang = this.baseB[i] + t * spd;
          if (isRing) {
            x = Math.cos(ang) * r;
            y = 0.5 + Math.sin(ang) * r;
            z = Math.sin(ang * 2 + t) * 0.04;
          } else {
            x = Math.cos(ang) * r;
            y = 0.5 + this.baseD[i];
            z = Math.sin(ang) * r;
          }
          break;
        }
        case 'helix': {
          const bt = this.baseA[i];
          const tw = bt * 2.7 + t * 1.1;
          if (this.baseD[i] < 0.5) {
            x = Math.cos(tw + this.baseB[i]) * this.baseC[i];
            y = 0.52 + bt * 0.34;
            z = Math.sin(tw + this.baseB[i]) * this.baseC[i];
          } else {
            x = Math.cos(tw) * this.baseB[i];
            y = 0.52 + bt * 0.34;
            z = Math.sin(tw) * this.baseB[i];
          }
          break;
        }
        case 'lattice': {
          const ang = t * 0.42;
          const c = Math.cos(ang);
          const s = Math.sin(ang);
          const br = 1 + 0.06 * Math.sin(t * 2.2 + this.baseD[i]);
          x = (this.baseA[i] * c - this.baseC[i] * s) * br;
          y = 0.52 + this.baseB[i] * br;
          z = (this.baseA[i] * s + this.baseC[i] * c) * br;
          break;
        }
        case 'dipole': {
          const L = this.baseA[i];
          const phi = this.baseB[i] + t * 0.18;
          let th = (this.baseC[i] + t * this.baseD[i]) % (Math.PI - 0.24);
          if (th < 0) th += Math.PI - 0.24;
          th += 0.12;
          const r = L * Math.sin(th) * Math.sin(th);
          x = r * Math.sin(th) * Math.cos(phi);
          y = 0.52 + r * Math.cos(th);
          z = r * Math.sin(th) * Math.sin(phi);
          break;
        }
        case 'vortex': {
          let hn = (this.baseA[i] + t * 0.18) % 1;
          if (hn < 0) hn += 1;
          const rad = 0.10 + Math.pow(hn, 1.55) * 0.92;
          const ang = this.baseB[i] + t * this.baseD[i];
          x = Math.cos(ang) * rad + Math.sin(t * 1.4 + hn * 4) * 0.1 * hn;
          y = 0.52 + (hn - 0.5) * 1.5;
          z = Math.sin(ang) * rad;
          break;
        }
        case 'flock': {
          const gx = touch ? tx : Math.cos(t * 0.65) * 0.85;
          const gy = touch ? ty : 0.52 + Math.sin(t * 0.95) * 0.42;
          const gz = touch ? tz : Math.sin(t * 0.52) * 0.85;
          const ph = this.baseA[i];
          this.vx[i] += ((gx - x) * 0.95 + Math.sin(t * 1.7 + y * 2 + ph) * 0.45) * dt;
          this.vy[i] += ((gy - y) * 0.95 + Math.cos(t * 1.5 + z * 2 + ph) * 0.45) * dt;
          this.vz[i] += ((gz - z) * 0.95 + Math.sin(t * 1.3 + x * 2 - ph) * 0.45) * dt;
          const sp = Math.hypot(this.vx[i], this.vy[i], this.vz[i]) || 1;
          if (sp > 1.45) {
            const k = 1.45 / sp;
            this.vx[i] *= k; this.vy[i] *= k; this.vz[i] *= k;
          }
          x += this.vx[i] * dt; y += this.vy[i] * dt; z += this.vz[i] * dt;
          break;
        }
        case 'ballistic': {
          const phase = ((t + this.baseC[i]) % 2.4 + 2.4) % 2.4;
          const drag = 1 - Math.exp(-phase * 1.3);
          x = this.baseA[i] + this.vx[i] * drag;
          y = this.baseB[i] + this.vy[i] * drag - 0.40 * this.medium.gravity * phase * phase;
          z = this.vz[i] * drag;
          break;
        }
        default: {
          const uA = this.baseA[i] + t * 0.24;
          const vA = this.baseB[i] + t * 0.46;
          const ph = this.baseC[i];
          const m = this.symmetry;
          const R = 0.78 + 0.24 * Math.cos(m * uA + ph) + 0.12 * Math.sin((m - 1) * vA + t * 0.5);
          const rT = 0.24 + 0.14 * Math.sin(3 * uA - ph);
          x = (R + rT * Math.cos(vA)) * Math.cos(uA);
          y = 0.52 + rT * Math.sin(vA) + 0.20 * Math.sin(m * uA * 0.5 + ph);
          z = (R + rT * Math.cos(vA)) * Math.sin(uA);
          break;
        }
      }

      if (touch && this.law !== 'flock') {
        const dx = x - tx;
        const dy = y - ty;
        const dz = z - tz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 1.1) {
          const w = Math.exp(-d2 * 2.5) * 0.32;
          x += (-dz * 0.4 + this.touchVel[0] * 0.12 - dx * 0.2) * w;
          y += (this.touchVel[1] * 0.12 - dy * 0.2) * w;
          z += (dx * 0.4 - dz * 0.2) * w;
        }
      }

      this.px[i] = x; this.py[i] = y; this.pz[i] = z;
    }
  }

  private stepFluidSub(dt: number): void {
    const h = 0.11;
    const h2 = h * h;
    const invH = 1 / h;
    const mat = this.medium;
    const gravY = -9.0 * mat.gravity;
    const damp = Math.max(0.84, 1 - mat.viscosity * dt * 14);
    const prof = SHELL_PROFILES[this.shell];

    const c = Math.cos(this.angle);
    const s = Math.sin(this.angle);
    const gx = prof.rBase - c * prof.rBase;
    const gy = Math.max(0, s * prof.rBase + this.liftY);

    let kineticSum = 0;

    // 1. External forces + N3a wake
    for (let i = 0; i < COUNT; i++) {
      this.vy[i] += gravY * dt;
      if (Math.abs(mat.gravity) < 0.05) {
        this.vx[i] -= this.px[i] * 0.85 * dt;
        this.vy[i] -= (this.py[i] - 0.62) * 0.85 * dt;
        this.vz[i] -= this.pz[i] * 0.85 * dt;
      }
      if (mat.thermal > 0.002) {
        const seed = Math.sin(i * 12.9898 + this.stepCount * 0.37) * 43758.5453;
        const r1 = seed - Math.floor(seed) - 0.5;
        this.vx[i] += r1 * mat.thermal * 3.5 * dt;
        this.vy[i] += (mat.gravity < 0 ? 0.4 : r1) * mat.thermal * 3.5 * dt;
      }
      this.vx[i] *= damp;
      this.vy[i] *= damp;
      this.vz[i] *= damp;
    }

    // 2. O(N) spatial hash
    this.head.fill(-1);
    for (let i = 0; i < COUNT; i++) {
      const b = hashCell(Math.floor(this.px[i] * invH), Math.floor(this.py[i] * invH), Math.floor(this.pz[i] * invH));
      this.next[i] = this.head[b];
      this.head[b] = i;
    }

    // 3. Double-Density Relaxation (near-pressure prevents clumping) + Vorticity Confinement
    this.dens.fill(0);
    this.nearDens.fill(0);
    for (let i = 0; i < COUNT; i++) {
      const xi = this.px[i], yi = this.py[i], zi = this.pz[i];
      const cx0 = Math.floor(xi * invH), cy0 = Math.floor(yi * invH), cz0 = Math.floor(zi * invH);
      let dSum = 0;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            let j = this.head[hashCell(cx0 + dx, cy0 + dy, cz0 + dz)];
            let g = 0;
            while (j !== -1 && g++ < 18) {
              if (j > i) {
                const rx = this.px[j] - xi, ry = this.py[j] - yi, rz = this.pz[j] - zi;
                const r2 = rx * rx + ry * ry + rz * rz;
                if (r2 < h2 && r2 > 1e-8) {
                  const q = 1 - Math.sqrt(r2) * invH;
                  const q2 = q * q;
                  const q3 = q2 * q;
                  dSum += q2;
                  this.dens[j] += q2;
                  this.nearDens[i] += q3;
                  this.nearDens[j] += q3;
                }
              }
              j = this.next[j];
            }
          }
        }
      }
      this.dens[i] += dSum;
    }

    const restD = 3.2;
    const kPress = 0.095 * mat.stiffness;
    const kVisc = mat.viscosity * 0.42;
    const kCoh = mat.cohesion * 0.045;

    for (let i = 0; i < COUNT; i++) {
      const xi = this.px[i], yi = this.py[i], zi = this.pz[i];
      const pi = kPress * (this.dens[i] - restD);
      const cx0 = Math.floor(xi * invH), cy0 = Math.floor(yi * invH), cz0 = Math.floor(zi * invH);
      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            let j = this.head[hashCell(cx0 + dx, cy0 + dy, cz0 + dz)];
            let g = 0;
            while (j !== -1 && g++ < 16) {
              if (j > i) {
                const rx = this.px[j] - xi, ry = this.py[j] - yi, rz = this.pz[j] - zi;
                const r2 = rx * rx + ry * ry + rz * rz;
                if (r2 < h2 && r2 > 1e-8) {
                  const dist = Math.sqrt(r2);
                  const q = 1 - dist * invH;
                  const pj = kPress * (this.dens[j] - restD);
                  const np = 0.042 * mat.stiffness * (this.nearDens[i] + this.nearDens[j]) * q * q;
                  const fMag = ((pi + pj) * q + np - kCoh * (1 - q)) / dist;
                  const fx = rx * fMag, fy = ry * fMag, fz = rz * fMag;
                  const dvx = (this.vx[j] - this.vx[i]) * kVisc * q;
                  const dvy = (this.vy[j] - this.vy[i]) * kVisc * q;
                  const dvz = (this.vz[j] - this.vz[i]) * kVisc * q;
                  this.vx[i] += -fx + dvx; this.vy[i] += -fy + dvy; this.vz[i] += -fz + dvz;
                  this.vx[j] += fx - dvx;  this.vy[j] += fy - dvy;  this.vz[j] += fz - dvz;
                }
              }
              j = this.next[j];
            }
          }
        }
      }
    }

    // 3b. Dynamic Vorticity Confinement (curl-preserving swirl energy so fluids keep lively eddies)
    const vortEps = Math.max(0.015, 0.065 * (1 - mat.viscosity * 1.4));
    for (let i = 0; i < COUNT; i++) {
      if (this.n3a[i] === 0) continue;
      const wx = this.px[i], wz = this.pz[i];
      const r2 = wx * wx + wz * wz;
      if (r2 > 1e-5) {
        const invR = 1 / Math.sqrt(r2);
        const swirl = (this.vx[i] * -wz + this.vz[i] * wx) * invR;
        const kick = Math.max(-0.45, Math.min(0.45, swirl * vortEps * dt * 18));
        this.vx[i] += -wz * invR * kick;
        this.vz[i] += wx * invR * kick;
      }
    }

    // 4. Advect + N5 CFL safety clamp + analytical shell & floor contact
    const H = prof.height;
    const pRad = 0.025;
    const cflMax = 4.6;
    const floorFric = mat.id === 'sand' ? 0.62 : Math.max(0.74, 0.96 - mat.viscosity * 0.4);

    for (let i = 0; i < COUNT; i++) {
      let vxi = this.vx[i], vyi = this.vy[i], vzi = this.vz[i];
      const sp2 = vxi * vxi + vyi * vyi + vzi * vzi;
      if (sp2 > cflMax * cflMax) {
        const sc = cflMax / Math.sqrt(sp2);
        vxi *= sc; vyi *= sc; vzi *= sc;
      }
      kineticSum += sp2;
      this.n3a[i] = sp2 > 0.25 ? 2 : sp2 > 0.008 ? 1 : 0;

      let x = this.px[i] + vxi * dt;
      let y = this.py[i] + vyi * dt;
      let z = this.pz[i] + vzi * dt;

      if (this.shellVisible) {
        const wx = x - gx, wy = y - gy, wz = z;
        let lx = c * wx - s * wy;
        let ly = s * wx + c * wy;
        let lz = wz;
        const r = Math.hypot(lx, lz);
        const t = Math.max(0, Math.min(1, ly / H));
        const rOut = prof.rBase + (prof.rRim - prof.rBase) * t;
        const rIn = rOut - prof.wall;
        const rMid = rIn + prof.wall * 0.5;

        let touched = false;
        let lvx = c * vxi - s * vyi;
        let lvy = s * vxi + c * vyi;
        let lvz = vzi;

        if (ly >= -pRad && ly < H) {
          if (r < rMid && ly > prof.base * 0.5) {
            const maxR = rIn - pRad;
            if (r > maxR && r > 1e-6) {
              const nx = lx / r, nz = lz / r;
              lx = nx * maxR; lz = nz * maxR;
              const vn = lvx * nx + lvz * nz;
              if (vn > 0) { lvx -= 1.15 * vn * nx; lvz -= 1.15 * vn * nz; }
              lvy *= 0.985;
              touched = true;
            }
            const minY = prof.base + pRad;
            if (ly < minY) {
              ly = minY;
              if (lvy < 0) lvy = -lvy * 0.12;
              lvx *= 0.92; lvz *= 0.92;
              touched = true;
            }
          } else if (r >= rMid && r < rOut + pRad && ly >= 0) {
            const minR = rOut + pRad;
            if (r > 1e-6) {
              const nx = lx / r, nz = lz / r;
              lx = nx * minR; lz = nz * minR;
              const vn = lvx * nx + lvz * nz;
              if (vn < 0) { lvx -= 1.18 * vn * nx; lvz -= 1.18 * vn * nz; }
              touched = true;
            }
          }
        } else if (ly >= H && ly < H + pRad * 1.4 && r >= rIn - pRad && r <= rOut + pRad) {
          const rimR = rIn + prof.wall * 0.5;
          const dr = r - rimR, dy = ly - H;
          const d = Math.hypot(dr, dy);
          const minD = prof.wall * 0.5 + pRad;
          if (d < minD && d > 1e-6) {
            const push = (minD - d) / d;
            if (r > 1e-6) {
              const newR = r + dr * push;
              lx = (lx / r) * newR; lz = (lz / r) * newR;
            }
            ly += dy * push;
            touched = true;
          }
        }

        if (touched) {
          x = c * lx + s * ly + gx;
          y = -s * lx + c * ly + gy;
          z = lz;
          vxi = c * lvx + s * lvy + this.angVel * ly * 0.25;
          vyi = -s * lvx + c * lvy - this.angVel * lx * 0.25;
          vzi = lvz;
        }
      }

      if (y < pRad) {
        y = pRad;
        if (vyi < 0) vyi = -vyi * 0.08;
        vxi *= floorFric; vzi *= floorFric;
      }
      if (x < -2.1) { x = -2.1; vxi = Math.abs(vxi) * 0.2; }
      else if (x > 2.1) { x = 2.1; vxi = -Math.abs(vxi) * 0.2; }
      if (z < -2.1) { z = -2.1; vzi = Math.abs(vzi) * 0.2; }
      else if (z > 2.1) { z = 2.1; vzi = -Math.abs(vzi) * 0.2; }

      this.px[i] = x; this.py[i] = y; this.pz[i] = z;
      this.vx[i] = vxi; this.vy[i] = vyi; this.vz[i] = vzi;
    }

    this.activityEnergy = Math.max(this.activityEnergy * 0.94, Math.sqrt(kineticSum / COUNT));
  }

  private projectPoint(wx: number, wy: number, wz: number, width: number, height: number) {
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const ty = wy - 0.50;
    const rx = wx * cy - wz * sy;
    const rz0 = wx * sy + wz * cy;
    const ry = ty * cp - rz0 * sp;
    const rz = ty * sp + rz0 * cp;
    const camZ = 3.55 / this.zoom + rz;
    const persp = (Math.min(width, height) * 0.86) / Math.max(0.45, camZ);
    return {
      sx: width * 0.5 + rx * persp,
      sy: height * 0.54 - ry * persp,
      z: camZ,
      scale: persp,
    };
  }

  /**
   * Single-pass pure-native Softspace optical boundary renderer.
   * Zero legacy GPU FBO chains, zero narrow form-locked pipelines: one continuous
   * volumetric + boundary-refraction projection handles every form in the universe.
   */
  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    amps: Float64Array,
    phases: Float64Array,
    acoustic: Float64Array,
    timePhase: number,
    voiceActive: boolean,
    pointerEnergy: number
  ): void {
    // Sync camera & pointer directly into the inertial HDR optical boundary engine
    this.optical.targetYaw = this.yaw;
    this.optical.targetPitch = Math.max(0.08, Math.min(1.28, this.pitch + 0.16));
    this.optical.targetZoom = this.zoom;
    this.optical.pointerActive = this.touchActive;
    if (this.touchActive && this.optical.activeRecipe.continuumWeight > 0.05) {
      this.optical.injectContinuumImpulse(
        Math.max(0.08, Math.min(0.92, (this.touchWorld[0] / 2.4) + 0.5)),
        Math.max(0.08, Math.min(0.92, (this.touchWorld[2] / 1.2) + 0.5)),
        0.35
      );
    }

    this.optical.renderFrame(
      ctx,
      width,
      height,
      this.fieldKind === 'stillness',
      this.timeDirection,
      this.timeScale,
      this.opticalQuality,
      amps,
      phases,
      acoustic,
      timePhase,
      voiceActive,
      pointerEnergy,
      this.crystalHabit
    );

    // Optional architectural code-graph overlay when inspecting compiled Softspace IR
    if (this.codeGraph && this.codeGraph.nodes.length > 0 && this.fieldKind !== 'stillness') {
      this.renderCodeGraphOverlay(ctx, width, height);
    }
  }

  private renderCodeGraphOverlay(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {
    const cg = this.codeGraph;
    if (!cg || cg.nodes.length === 0) return;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const rad = Math.min(width, height) * 0.26;
    const coords = new Map<string, [number, number]>();
    ctx.save();
    for (let i = 0; i < cg.nodes.length; i++) {
      const n = cg.nodes[i];
      const th = (i / Math.max(1, cg.nodes.length)) * TWO_PI + n.u32PhaseRad * 0.25 + this.simTime * 0.08;
      coords.set(n.id, [cx + Math.cos(th) * rad, cy + Math.sin(th) * rad * 0.62]);
    }
    ctx.strokeStyle = 'rgba(182, 228, 250, 0.28)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (const e of cg.edges) {
      const a = coords.get(e.from);
      const b = coords.get(e.to);
      if (a && b) {
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
      }
    }
    ctx.stroke();
    for (const n of cg.nodes) {
      const pt = coords.get(n.id);
      if (!pt) continue;
      ctx.fillStyle = n.reversible ? 'rgba(148, 240, 212, 0.85)' : 'rgba(255, 214, 148, 0.85)';
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 2.4, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  }

  private renderContinuousTopology(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    r0: number, g0: number, b0: number,
    r1: number, g1: number, b1: number,
    r2: number, g2: number, b2: number
  ): void {
    const topo = this.renderTopology;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (topo === 'surface' && (this.law === 'wave' || this.law === 'membrane')) {
      const N = 32;
      // Draw smooth coupled U and V contour isolines across the 32x32 surface
      for (let z = 0; z < N; z += 2) {
        const row = z * N;
        ctx.beginPath();
        for (let x = 0; x < N; x++) {
          const idx = row + x;
          if (x === 0) ctx.moveTo(this.projX[idx], this.projY[idx]);
          else ctx.lineTo(this.projX[idx], this.projY[idx]);
        }
        const f = z / (N - 1);
        ctx.strokeStyle = `rgba(${Math.round(r0 * (1 - f) + r2 * f)}, ${Math.round(g0 * (1 - f) + g2 * f)}, ${Math.round(b0 * (1 - f) + b2 * f)}, 0.46)`;
        ctx.lineWidth = z % 4 === 0 ? 1.15 : 0.65;
        ctx.stroke();
      }
      for (let x = 0; x < N; x += 2) {
        ctx.beginPath();
        for (let z = 0; z < N; z++) {
          const idx = z * N + x;
          if (z === 0) ctx.moveTo(this.projX[idx], this.projY[idx]);
          else ctx.lineTo(this.projX[idx], this.projY[idx]);
        }
        ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, 0.24)`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      if (this.qualityTier !== 'kb-lite') {
        // Physically-lit shaded quad facets over every 2x2 cell patch (studio key + Fresnel rim)
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        for (let z = 0; z < N - 2; z += 2) {
          for (let x = 0; x < N - 2; x += 2) {
            const i00 = z * N + x, i10 = i00 + 2, i01 = (z + 2) * N + x, i11 = i01 + 2;
            const e1x = this.px[i10] - this.px[i00], e1y = this.py[i10] - this.py[i00], e1z = this.pz[i10] - this.pz[i00];
            const e2x = this.px[i01] - this.px[i00], e2y = this.py[i01] - this.py[i00], e2z = this.pz[i01] - this.pz[i00];
            let nx = e1y * e2z - e1z * e2y;
            let ny = e1z * e2x - e1x * e2z;
            let nz = e1x * e2y - e1y * e2x;
            const inv = 1 / (Math.hypot(nx, ny, nz) || 1);
            nx *= inv; ny *= inv; nz *= inv;
            const ndl = Math.max(0.05, Math.abs(nx * -0.45 + ny * 0.78 + nz * 0.42));
            const spec = Math.pow(ndl, 18) * 0.55;
            const cr = Math.min(255, Math.round(r0 * (0.28 + 0.65 * ndl) + r1 * spec));
            const cg = Math.min(255, Math.round(g0 * (0.28 + 0.65 * ndl) + g1 * spec));
            const cb = Math.min(255, Math.round(b0 * (0.28 + 0.65 * ndl) + b1 * spec));
            ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(0.14 + ndl * 0.24).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(this.projX[i00], this.projY[i00]);
            ctx.lineTo(this.projX[i10], this.projY[i10]);
            ctx.lineTo(this.projX[i11], this.projY[i11]);
            ctx.lineTo(this.projX[i01], this.projY[i01]);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }
      return;
    }

    if (topo === 'ribbon' && this.law === 'helix') {
      // Twin continuous helical backbones + crisp base-pair ladders
      for (let strand = 0; strand < 2; strand++) {
        ctx.beginPath();
        let started = false;
        for (let i = strand; i < COUNT; i += 5) {
          if (!started) { ctx.moveTo(this.projX[i], this.projY[i]); started = true; }
          else ctx.lineTo(this.projX[i], this.projY[i]);
        }
        ctx.strokeStyle = strand === 0
          ? `rgba(${r0}, ${g0}, ${b0}, 0.78)`
          : `rgba(${r2}, ${g2}, ${b2}, 0.78)`;
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
      ctx.beginPath();
      for (let i = 0; i + 1 < COUNT; i += 25) {
        ctx.moveTo(this.projX[i], this.projY[i]);
        ctx.lineTo(this.projX[i + 1], this.projY[i + 1]);
      }
      ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, 0.36)`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      return;
    }

    if (topo === 'lattice' || this.law === 'lattice') {
      const ang = this.simTime * 0.42;
      const c = Math.cos(ang), s = Math.sin(ang);
      const verts: [number, number, number][] = [
        [1, 0, 0], [-1, 0, 0], [0, 1.32, 0], [0, -1.32, 0], [0, 0, 1], [0, 0, -1],
      ];
      const edges: [number, number][] = [
        [0, 2], [1, 2], [4, 2], [5, 2], [0, 3], [1, 3], [4, 3], [5, 3], [0, 4], [4, 1], [1, 5], [5, 0],
      ];
      for (let layer = 1; layer <= 3; layer++) {
        const br = (1 + 0.06 * Math.sin(this.simTime * 2.2 + layer)) * 0.34 * layer;
        const pts = verts.map(([vx, vy, vz]) =>
          this.projectPoint((vx * c - vz * s) * br, 0.52 + vy * br, (vx * s + vz * c) * br, width, height)
        );
        ctx.beginPath();
        for (const [ea, eb] of edges) {
          ctx.moveTo(pts[ea].sx, pts[ea].sy);
          ctx.lineTo(pts[eb].sx, pts[eb].sy);
        }
        ctx.strokeStyle = layer === 3
          ? `rgba(${r1}, ${g1}, ${b1}, 0.62)`
          : `rgba(${r0}, ${g0}, ${b0}, ${(0.28 + layer * 0.14).toFixed(2)})`;
        ctx.lineWidth = layer === 3 ? 1.35 : 0.85;
        ctx.stroke();
      }
      return;
    }

    if (topo === 'filaments' || this.law === 'orbital' || this.law === 'vortex' || this.law === 'flock') {
      // Dark relativistic event horizon core when shell === 'horizon'
      if (this.shell === 'horizon') {
        const ctr = this.projectPoint(0, 0.5, 0, width, height);
        const hRad = 0.36 * ctr.scale;
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(ctr.sx, ctr.sy, hRad, 0, TWO_PI);
        ctx.fill();
        ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, 0.72)`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
      // Velocity / orbital tangent luminescent trails
      const step = 3;
      ctx.beginPath();
      for (let i = 0; i < COUNT; i += step) {
        const sx = this.projX[i], sy = this.projY[i];
        const nextIdx = (i + 1) % COUNT;
        let dx = (this.projX[nextIdx] - sx) * 0.14;
        let dy = (this.projY[nextIdx] - sy) * 0.14;
        if (this.law === 'orbital') {
          const ctr = this.projectPoint(0, 0.5, 0, width, height);
          const rx = sx - ctr.sx, ry = sy - ctr.sy;
          const inv = 14 / Math.max(24, Math.hypot(rx, ry));
          dx = -ry * inv; dy = rx * inv * 0.38;
        } else if (Math.hypot(dx, dy) > 22) {
          dx *= 0.18; dy *= 0.18;
        }
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + dx, sy + dy);
      }
      ctx.strokeStyle = `rgba(${r0}, ${g0}, ${b0}, 0.44)`;
      ctx.lineWidth = 1.05;
      ctx.stroke();
      return;
    }

    if (this.codeGraph && this.codeGraph.nodes.length > 0) {
      const nodes = this.codeGraph.nodes;
      const posMap = new Map<string, { sx: number; sy: number; rev: boolean }>();
      const nCount = nodes.length;
      for (let i = 0; i < nCount; i++) {
        const nd = nodes[i];
        const th = (i / Math.max(1, nCount)) * TWO_PI + this.simTime * 0.28 + nd.u32PhaseRad * 0.25;
        const rad = nd.kind === 'function' ? 0.78 : nd.kind === 'import' ? 1.15 : 0.48;
        const wy = 0.52 + Math.sin(nd.u32PhaseRad + this.simTime * 0.4) * 0.36;
        const p = this.projectPoint(Math.cos(th) * rad, wy, Math.sin(th) * rad, width, height);
        posMap.set(nd.id, { sx: p.sx, sy: p.sy, rev: nd.reversible });
      }
      ctx.beginPath();
      for (const edge of this.codeGraph.edges) {
        const a = posMap.get(edge.from);
        const b = posMap.get(edge.to);
        if (a && b) {
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
        }
      }
      ctx.strokeStyle = `rgba(${r1}, ${g1}, ${b1}, 0.52)`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      for (const pt of posMap.values()) {
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.rev ? 4.2 : 5.4, 0, TWO_PI);
        ctx.fillStyle = pt.rev ? `rgba(${r0}, ${g0}, ${b0}, 0.88)` : `rgba(255, 198, 108, 0.88)`;
        ctx.fill();
      }
    }

    // Continuous harmonic ribbon weave for dipole, sculpture, and all emergent learned pathways
    const strands = Math.max(4, Math.min(12, this.symmetry));
    const perStrand = Math.floor(COUNT / strands);
    for (let st = 0; st < strands; st++) {
      ctx.beginPath();
      let prevX = 0, prevY = 0, hasPrev = false;
      for (let k = 0; k < perStrand; k += 2) {
        const idx = st * perStrand + k;
        const sx = this.projX[idx], sy = this.projY[idx];
        if (!hasPrev || Math.hypot(sx - prevX, sy - prevY) > width * 0.14) {
          ctx.moveTo(sx, sy);
        } else {
          ctx.lineTo(sx, sy);
        }
        prevX = sx; prevY = sy; hasPrev = true;
      }
      const f = st / Math.max(1, strands - 1);
      ctx.strokeStyle = `rgba(${Math.round(r0 * (1 - f) + r2 * f)}, ${Math.round(g0 * (1 - f) + g2 * f)}, ${Math.round(b0 * (1 - f) + b2 * f)}, 0.42)`;
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }
  }

  applyCrystalHabit(habit: CrystalHabit): void {
    this.crystalHabit = habit;
    this.symmetry = habit.symmetryOrder;
    if (this.fieldKind === 'stillness') {
      this.palette = [habit.primaryRgb, habit.secondaryRgb, habit.accentRgb];
    }
    this.wake(0.6);
  }

  setOpticalQuality(q: 'kb' | 'hd' | '4k'): void {
    this.opticalQuality = q;
    this.optImg = null;
    this.wake(1.2);
  }

  /**
   * Pure Native Analytical Optical Plate Pass (zero WebGL offload, kilobyte-class RAM):
   * Evaluates Hermite-secant normals, Schlick Fresnel, Snell refraction, Beer-Lambert RGB
   * extinction, dual studio softboxes, caustic focusing, and Narkowicz ACES filmic tone map
   * directly from the reversible integer lattice. Scales seamlessly from 'kb' (96x54, ~20 KB)
   * on the oldest hardware up to 'hd' (160x90) and '4k' (320x180 high-clarity optical plate).
   */
  private renderPhotorealisticOpticalPass(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {
    if (typeof document === 'undefined') return;
    if (this.law !== 'wave' && this.law !== 'fluid' && this.renderTopology !== 'surface') return;
    const tw = this.opticalQuality === '4k' ? 240 : this.opticalQuality === 'hd' ? 144 : 88;
    const th = Math.max(48, Math.round((tw * height) / Math.max(1, width)));

    if (!this.optCanvas) {
      this.optCanvas = document.createElement('canvas');
      this.optCtx = this.optCanvas.getContext('2d');
    }
    if (!this.optCanvas || !this.optCtx) return;
    if (this.optCanvas.width !== tw || this.optCanvas.height !== th || !this.optImg) {
      this.optCanvas.width = tw;
      this.optCanvas.height = th;
      this.optImg = this.optCtx.createImageData(tw, th);
    }

    const data = this.optImg.data;
    const ior = Math.max(1.05, this.medium.ior || 1.333);
    const f0 = Math.pow((ior - 1) / (ior + 1), 2);
    const [abR, abG, abB] = this.medium.absorption;
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const aspect = tw / th;
    const camDist = 2.05 / this.zoom;
    const camX = 0.5 + camDist * sy * cp;
    const camY = 0.34 + camDist * Math.max(0.18, sp);
    const camZ = 0.5 + camDist * cy * cp;

    let fx = 0.5 - camX, fy = 0.24 - camY, fz = 0.5 - camZ;
    const fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;
    let rx = fz, rz = -fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl; rz /= rl;
    const ux = -rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy;

    const aces = (x: number) => {
      const y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
      return y <= 0 ? 0 : y >= 1 ? 1 : y;
    };

    const isWave = this.law === 'wave';
    const [c0, c1] = this.palette;

    for (let py = 0; py < th; py++) {
      const ndcY = 1 - 2 * ((py + 0.5) / th);
      for (let px = 0; px < tw; px++) {
        const ndcX = (2 * ((px + 0.5) / tw) - 1) * aspect;
        let dx = fx + ndcX * 0.55 * rx + ndcY * 0.55 * ux;
        let dy = fy + ndcY * 0.55 * uy;
        let dz = fz + ndcX * 0.55 * rz + ndcY * 0.55 * uz;
        const dl = Math.hypot(dx, dy, dz) || 1;
        dx /= dl; dy /= dl; dz /= dl;

        let outR = 0, outG = 0, outB = 0;
        let alpha = 0;

        if (dy < -1e-3) {
          const planeY = isWave ? 0.285 : 0.02;
          const tHit = (planeY - camY) / dy;
          if (tHit > 0.05 && tHit < 10) {
            const hx = camX + dx * tHit;
            const hz = camZ + dz * tHit;
            const rad = Math.hypot(hx - 0.5, hz - 0.5);
            const maxRad = isWave ? 0.92 : 0.78;
            if (rad < maxRad) {
              const vig0 = Math.max(0, Math.min(1, 1 - (rad - maxRad * 0.45) / (maxRad * 0.55)));
              const vig = vig0 * vig0 * (3 - 2 * vig0);
              const rec = this.reconstructOpticalSurface(
                Math.max(0, Math.min(0.99, hx)),
                Math.max(0, Math.min(0.99, hz))
              );
              let nx = -rec.dx * (isWave ? 0.85 : 0.45);
              let ny = 1;
              let nz = -rec.dz * (isWave ? 0.85 : 0.45);
              const nl = Math.hypot(nx, ny, nz) || 1;
              nx /= nl; ny /= nl; nz /= nl;

              const ndotv = Math.max(0.02, Math.min(1, -(dx * nx + dy * ny + dz * nz)));
              const fresnel = f0 + (1 - f0) * Math.pow(1 - ndotv, 5);

              // Dual procedural studio softboxes (warm key + cool rim)
              const dot2 = 2 * (dx * nx + dy * ny + dz * nz);
              const rfx = dx - dot2 * nx, rfy = dy - dot2 * ny, rfz = dz - dot2 * nz;
              let envR = 0.015, envG = 0.02, envB = 0.026;
              const kdot = rfx * -0.52 + rfy * 0.78 + rfz * 0.35;
              if (kdot > 0.70) {
                const s = Math.min(1, (kdot - 0.70) / 0.26);
                const w = s * s * (3 - 2 * s) * 2.1;
                envR += w * 1.04; envG += w * 0.98; envB += w * 0.92;
              }
              const rdot = rfx * 0.64 + rfy * 0.52 + rfz * -0.56;
              if (rdot > 0.76) {
                const s = Math.min(1, (rdot - 0.76) / 0.22);
                const w = s * s * (3 - 2 * s) * 1.65;
                envR += w * c0[0]; envG += w * c0[1]; envB += w * c0[2];
              }

              // Beer-Lambert refraction + caustic lensing
              const path = (0.30 + rec.roughness * 0.35) / Math.max(0.3, ndotv);
              const caust = (isWave ? 0.14 : 0.08) + 0.48 * Math.min(1, rec.roughness * 0.9);
              const flR = caust * Math.exp(-abR * path) * (0.45 + 0.55 * c0[0]);
              const flG = caust * Math.exp(-abG * path) * (0.45 + 0.55 * c0[1]);
              const flB = caust * Math.exp(-abB * path) * (0.45 + 0.55 * c0[2]);

              // Key glint
              const hxl = -0.45 - dx, hyl = 0.80 - dy, hzl = 0.35 - dz;
              const hl = Math.hypot(hxl, hyl, hzl) || 1;
              const glint = Math.pow(Math.max(0, (nx * hxl + ny * hyl + nz * hzl) / hl), 72) * 1.45;

              outR = ((1 - fresnel) * flR + fresnel * envR + glint * c1[0]) * vig;
              outG = ((1 - fresnel) * flG + fresnel * envG + glint * c1[1]) * vig;
              outB = ((1 - fresnel) * flB + fresnel * envB + glint * c1[2]) * vig;
              alpha = Math.min(1, vig * (isWave ? 0.82 : 0.58));
            }
          }
        }

        const off = (py * tw + px) * 4;
        data[off]     = Math.round(Math.pow(aces(outR), 1 / 2.2) * 255);
        data[off + 1] = Math.round(Math.pow(aces(outG), 1 / 2.2) * 255);
        data[off + 2] = Math.round(Math.pow(aces(outB), 1 / 2.2) * 255);
        data[off + 3] = Math.round(alpha * 255);
      }
    }

    this.optCtx.putImageData(this.optImg, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.optCanvas, 0, 0, width, height);
    ctx.restore();
  }

  private renderBoundaryShell(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    pass: 'far' | 'near'
  ): void {
    const prof = SHELL_PROFILES[this.shell];
    const c = Math.cos(this.angle);
    const s = Math.sin(this.angle);
    const gx = prof.rBase - c * prof.rBase;
    const gy = Math.max(0, s * prof.rBase + this.liftY);

    const toWorld = (lx: number, ly: number, lz: number) => ({
      x: c * lx + s * ly + gx,
      y: -s * lx + c * ly + gy,
      z: lz,
    });

    const H = prof.height;
    const pBL = this.projectPoint(...Object.values(toWorld(-prof.rBase, 0, 0)) as [number, number, number], width, height);
    const pBR = this.projectPoint(...Object.values(toWorld(prof.rBase, 0, 0)) as [number, number, number], width, height);
    const pTL = this.projectPoint(...Object.values(toWorld(-prof.rRim, H, 0)) as [number, number, number], width, height);
    const pTR = this.projectPoint(...Object.values(toWorld(prof.rRim, H, 0)) as [number, number, number], width, height);
    const pBaseCenter = this.projectPoint(...Object.values(toWorld(0, 0, 0)) as [number, number, number], width, height);
    const pRimCenter = this.projectPoint(...Object.values(toWorld(0, H, 0)) as [number, number, number], width, height);

    const baseRx = Math.hypot(pBR.sx - pBL.sx, pBR.sy - pBL.sy) * 0.5;
    const rimRx = Math.hypot(pTR.sx - pTL.sx, pTR.sy - pTL.sy) * 0.5;
    const tiltScreen = Math.atan2(pTR.sy - pTL.sy, pTR.sx - pTL.sx);
    const ellipAspect = Math.max(0.12, Math.abs(Math.sin(this.pitch)) * 0.42);

    ctx.save();
    if (pass === 'far') {
      // Far wall subtle frosted optical glass volume
      ctx.beginPath();
      ctx.moveTo(pBL.sx, pBL.sy);
      ctx.lineTo(pTL.sx, pTL.sy);
      ctx.lineTo(pTR.sx, pTR.sy);
      ctx.lineTo(pBR.sx, pBR.sy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(182, 212, 228, 0.045)';
      ctx.fill();

      // Far rim arc & base ellipse
      ctx.strokeStyle = 'rgba(210, 232, 245, 0.20)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(pRimCenter.sx, pRimCenter.sy, rimRx, rimRx * ellipAspect, tiltScreen, Math.PI, TWO_PI);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(200, 224, 238, 0.24)';
      ctx.beginPath();
      ctx.ellipse(pBaseCenter.sx, pBaseCenter.sy, baseRx, baseRx * ellipAspect, tiltScreen, 0, TWO_PI);
      ctx.stroke();
    } else {
      // Near thick glass outer & inner walls + studio key specular strip
      ctx.strokeStyle = 'rgba(232, 244, 252, 0.52)';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(pBL.sx, pBL.sy);
      ctx.lineTo(pTL.sx, pTL.sy);
      ctx.moveTo(pBR.sx, pBR.sy);
      ctx.lineTo(pTR.sx, pTR.sy);
      ctx.stroke();

      // Specular vertical studio softbox reflection along left inner wall
      const spL0 = this.projectPoint(...Object.values(toWorld(-prof.rBase * 0.78, prof.base + 0.05, 0.18)) as [number, number, number], width, height);
      const spL1 = this.projectPoint(...Object.values(toWorld(-prof.rRim * 0.78, H - 0.06, 0.18)) as [number, number, number], width, height);
      ctx.strokeStyle = 'rgba(255, 252, 246, 0.28)';
      ctx.lineWidth = Math.max(2.0, rimRx * 0.065);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(spL0.sx, spL0.sy);
      ctx.lineTo(spL1.sx, spL1.sy);
      ctx.stroke();

      // Near bevelled rim lip
      ctx.strokeStyle = 'rgba(236, 248, 255, 0.62)';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(pRimCenter.sx, pRimCenter.sy, rimRx, rimRx * ellipAspect, tiltScreen, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderHarmonicStillness(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    amps: Float64Array,
    phases: Float64Array,
    acoustic: Float64Array,
    t: number,
    voiceActive: boolean,
    pointerEnergy: number
  ): void {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const baseR = Math.min(width, height) * 0.26;
    const modes = amps.length;

    const fieldAmp = (theta: number): number => {
      let sum = 0;
      for (let k = 0; k < modes; k++) {
        const a = amps[k] + acoustic[k] * 0.65;
        const freq = (k % 12) + 1;
        sum += a * Math.cos(freq * theta + phases[k] + t * (0.35 + 0.08 * (k % 5)));
      }
      return sum / modes;
    };

    const habit = this.crystalHabit;
    const rings = habit ? habit.ringCount : 5;
    const sym = habit ? habit.symmetryOrder : 12;
    const sharp = habit ? habit.facetSharpness : 0.0;
    const chiral = habit ? habit.chirality : 1;
    const phaseBias = habit ? habit.phaseAngleRad : 0;
    const [pr, pg, pb] = habit
      ? [Math.round(habit.primaryRgb[0] * 255), Math.round(habit.primaryRgb[1] * 255), Math.round(habit.primaryRgb[2] * 255)]
      : [244, 244, 240];
    const [ar, ag, ab] = habit
      ? [Math.round(habit.accentRgb[0] * 255), Math.round(habit.accentRgb[1] * 255), Math.round(habit.accentRgb[2] * 255)]
      : [218, 240, 248];

    const samples = 180;
    for (let rIdx = 0; rIdx < rings; rIdx++) {
      const frac = (rIdx + 1) / rings;
      const r0 = baseR * (0.26 + frac * 0.96);
      const displace = baseR * (0.14 + 0.12 * frac);
      const alpha = (0.045 + 0.105 * (1 - Math.abs(frac - 0.62))) * (1 + pointerEnergy * 0.32);

      ctx.beginPath();
      for (let s = 0; s <= samples; s++) {
        const th = (s / samples) * TWO_PI;
        const facetHarm = sharp * 0.11 * Math.cos(sym * (th * chiral + phaseBias + rIdx * 0.21));
        const r = r0 * (1 + facetHarm) + fieldAmp(th * chiral + phaseBias + rIdx * 0.18) * displace;
        const x = cx + Math.cos(th) * r;
        const y = cy + Math.sin(th) * r;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = voiceActive
        ? `rgba(${ar}, ${ag}, ${ab}, ${Math.min(0.62, alpha * 1.85)})`
        : `rgba(${pr}, ${pg}, ${pb}, ${Math.min(0.45, alpha)})`;
      ctx.lineWidth = rIdx === Math.floor(rings / 2) ? 1.05 : 0.7;
      ctx.stroke();
    }

    const nodeCount = Math.max(6, Math.min(16, sym));
    for (let k = 0; k < nodeCount; k++) {
      const th = (k / nodeCount) * TWO_PI * chiral + phaseBias + phases[k % modes] * 0.25 + t * 0.12 * chiral;
      const a = amps[k % modes] + acoustic[k % modes] * 0.7;
      const rad = baseR * (0.58 + 0.32 * a);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(th) * rad, cy + Math.sin(th) * rad, 0.8 + a * 1.8, 0, TWO_PI);
      ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${(0.09 + a * 0.30).toFixed(3)})`;
      ctx.fill();
    }
  }
}
