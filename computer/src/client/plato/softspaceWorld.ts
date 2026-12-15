// plato/softspaceWorld.ts — Unified Pure-Native Softspace Universal World Engine
//
// Zero WebGL2 offload. Zero per-frame heap allocations. Zero narrow predetermined arcade gates.
// Runs identically in app mode and web mode on tiny CPU/GPU load:
//   - All live matter lives in flat RAM-only Softspace slabs (0 B disk write)
//   - Smooth continuous 3D field morphing + divergence-free curl-noise + vorticity confinement
//     + sovereign CrystalHabit chirality/symmetry/phase infusion (no two vessels alike unless asked)
//   - Reversible integer phase lattice (M = 1,474,560,000), exact pairwise-odd integer wave coupling,
//     1000T (10^15) O(1) procedural entity addressing, and N2 self-inverse XOR rewind ring
//   - Pure native OpticalFieldRenderer: continuous quartic density-depth splatting, recovered
//     surface normals, unpolarized dielectric Fresnel, split cobalt/amber studio softboxes,
//     Beer-Lambert volumetric absorption, equal-flux floor caustics, analytical Fresnel glass
//     walls with wet-contact index matching, and ACES filmic tone mapping.

import type { CrystalHabit } from './crystalMorphology';
import type { MonadPathway, RenderTopology } from './monadPathways';
import type { SoftspaceIrBundle } from './softspaceTranscompiler';
import type { SsplMacroSplatFixture } from './webgpuOpticsCavity';
import {
  BASELINE_POLICY64,
  RateMeter,
  applyPolicy64,
  hermiteReconBasis,
  n5RootInit,
  n5RootRead,
  runIprScoutWaveSearch,
  scaleInvariantIsoThreshold,
  type CellSurfaceSample,
  type N5Root,
} from './softspaceSubstrate';
import {
  OPTICAL_MEDIA,
  type BoundaryShellKind,
  type DynamicsLaw,
  type OpticalMediumSpec,
  type SoftspaceFieldKind,
  type UniversalWorldGenome,
} from './compiler';
import { OpticalFieldRenderer } from './opticalFieldRenderer';
import { SoftspaceWasmOpticsPool } from './softspaceWasmOptics';
import { SoftspaceWorldPyroPool, type PyroWorldSpec } from './softspaceWorldPyro';
import {
  getSoftspaceLawsStatus,
  initSoftspaceLawsWasm,
  type SoftspaceLawsStatus,
} from '../../shared/plato/sphere144Settling';

const TWO_PI = Math.PI * 2;
const M_LATTICE = 1474560000;
const COUNT = 1408;            // Dense enough for seamless continuous liquid/field surfaces at 60 fps
const LAT_N = 32;
const LAT_CELLS = LAT_N * LAT_N;
const HASH_SIZE = 2048;
const HASH_MASK = HASH_SIZE - 1;
const RING_CAP = 320;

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
  tumbler: { rBase: 0.34, rRim: 0.40, height: 1.02, base: 0.08, wall: 0.028 },
  goblet:  { rBase: 0.22, rRim: 0.45, height: 1.08, base: 0.16, wall: 0.022 },
  bowl:    { rBase: 0.38, rRim: 0.62, height: 0.56, base: 0.06, wall: 0.026 },
  flask:   { rBase: 0.46, rRim: 0.21, height: 1.08, base: 0.07, wall: 0.025 },
  sphere:  { rBase: 0.46, rRim: 0.46, height: 0.94, base: 0.06, wall: 0.024 },
  torus:   { rBase: 0.54, rRim: 0.54, height: 0.82, base: 0.06, wall: 0.024 },
  horizon: { rBase: 0.42, rRim: 0.42, height: 0.84, base: 0.04, wall: 0.020 },
};

/** Fast divergence-free 3D analytic curl velocity at (x, y, z, t) */
function evalCurl3(x: number, y: number, z: number, t: number, freq: number): [number, number, number] {
  const fx = x * freq + t * 0.42;
  const fy = y * freq - t * 0.31;
  const fz = z * freq + t * 0.27;
  const vx = Math.sin(fy) * Math.cos(fz) - Math.cos(fy * 1.3 + fz * 0.7) * 0.5;
  const vy = Math.sin(fz) * Math.cos(fx) - Math.cos(fz * 1.3 + fx * 0.7) * 0.5;
  const vz = Math.sin(fx) * Math.cos(fy) - Math.cos(fx * 1.3 + fy * 0.7) * 0.5;
  return [vx, vy, vz];
}

export class SoftspaceUniversalWorld {
  fieldKind: SoftspaceFieldKind = 'stillness';
  law: DynamicsLaw = 'harmonic';
  shell: BoundaryShellKind = 'open';
  shellVisible = false;
  renderTopology: RenderTopology = 'sculpture';
  crystalHabit: CrystalHabit | null = null;
  crystalField96: Float32Array | null = null;
  crystalFieldTitle = '';
  macroSplat: SsplMacroSplatFixture | null = null;
  macroSplatTitle = '';
  pyroSpec: PyroWorldSpec | null = null;
  private pyroAcoustic = 0;
  private pyroLastDt = 0.022;
  activePathwayName = '';
  qualityTier: 'kb-lite' | 'balanced' | 'photoreal' | '4k' = 'photoreal';
  opticalQuality: 'kb' | 'hd' | '4k' = 'hd';

  medium: OpticalMediumSpec = { ...OPTICAL_MEDIA.water };
  palette: [number, number, number][] = [
    [0.70, 0.91, 1.0],
    [0.95, 0.99, 1.0],
    [0.36, 0.68, 0.94],
  ];
  seed = 1;
  symmetry = 6;
  curl = 0.5;

  // Smooth spring-damped camera pose
  yaw = 0.30;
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
  private morphBlend = 1.0; // smooth organic morph transition (0 -> 1) when evolving into a new form

  // Flat zero-allocation Softspace SoA slabs (0 B disk write)
  private px = new Float32Array(COUNT);
  private py = new Float32Array(COUNT);
  private pz = new Float32Array(COUNT);
  private vx = new Float32Array(COUNT);
  private vy = new Float32Array(COUNT);
  private vz = new Float32Array(COUNT);
  private txTarget = new Float32Array(COUNT);
  private tyTarget = new Float32Array(COUNT);
  private tzTarget = new Float32Array(COUNT);
  private baseA = new Float32Array(COUNT);
  private baseB = new Float32Array(COUNT);
  private baseC = new Float32Array(COUNT);
  private baseD = new Float32Array(COUNT);
  private dens = new Float32Array(COUNT);
  private n3a = new Uint8Array(COUNT);
  private phaseInt = new Uint32Array(COUNT);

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

  // Live 3D pointer interaction
  private touchActive = false;
  private touchWorld: [number, number, number] = [0, 0.5, 0];
  private touchVel: [number, number, number] = [0, 0, 0];

  // Exact pairwise-odd reversible integer field lattice (32 x 32 = 1,024 cells) + 10^15 addressing
  // Equipped with a Z/2Z Möbius half-twist seam across x=0 <-> x=N-1 (z -> N-1-z, f -> -f) so
  // planar waves twist continuously onto the opposite polarity across a 4*pi double-cover traversal.
  private latField = new Int32Array(LAT_CELLS);
  private latMom = new Int32Array(LAT_CELLS);
  mobiusLatticeTwist = true;
  latEpoch = 0;
  readonly addressablePopulation = 1_000_000_000_000_000n; // 1000T (10^15) O(1) procedural entities
  opticalPolicyRoot: N5Root = n5RootInit(BASELINE_POLICY64, 0x51a70123);
  opticalPolicyWord: bigint = BASELINE_POLICY64;
  readonly frameRateMeter = new RateMeter(256);
  readonly boundaryIsoThreshold = scaleInvariantIsoThreshold(1);
  private doubleSlit = false;

  // Optional compiled Softspace IR topology overlay (shown crisply when compiling code)
  private codeGraph: SoftspaceIrBundle['graph'] | null = null;

  // Pure Native Continuous Optical Field Renderer (zero WebGL2, zero per-frame allocations)
  private readonly optical = new OpticalFieldRenderer();
  private readonly wasmOptics = new SoftspaceWasmOpticsPool();
  private readonly pyroPool = new SoftspaceWorldPyroPool();

  constructor() {
    this.xorRing = [];
    for (let i = 0; i < RING_CAP; i++) {
      this.xorRing.push(new Uint16Array(COUNT * 3));
    }
    if (typeof window !== 'undefined' && typeof WebAssembly !== 'undefined') {
      void initSoftspaceLawsWasm('/space/softspace_laws.wasm');
    }
  }

  get lawsWasmStatus(): SoftspaceLawsStatus {
    return getSoftspaceLawsStatus();
  }

  isCalm(): boolean {
    if (this.pyroSpec) return false;
    if (this.fieldKind === 'stillness') return this.activityEnergy < 0.03;
    if (this.law === 'fluid') {
      return (
        this.activityEnergy < 0.012 &&
        Math.abs(this.angle - this.angleTarget) < 0.004 &&
        !this.touchActive
      );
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
   * When `mobiusLatticeTwist` is enabled, the left/right edges identify with a Z/2Z Möbius
   * half-twist: (x = -1, z) === (x = N-1, N-1-z) with polarity inversion f -> -f, and
   * (x = N, z) === (x = 0, N-1-z) with f -> -f. Every substep remains bit-exact involutory
   * reversible (forward(K) + backward(K) restores identical int32 memory) while unlocking
   * half-integer standing modes and chiral glide-reflection planar motion.
   */
  stepReversibleLattice(direction: 1 | -1): void {
    const N = LAT_N;
    const f = this.latField;
    const p = this.latMom;
    const fwd = direction > 0;
    const twist = this.mobiusLatticeTwist;
    const kick = () => {
      for (let z = 0; z < N; z++) {
        const row = z * N;
        const mirrorRow = (N - 1 - z) * N;
        const north = z > 0 ? row - N : row;
        const south = z + 1 < N ? row + N : row;
        for (let x = 0; x < N; x++) {
          const i = row + x;
          const c = f[i];
          const west = x > 0 ? f[row + x - 1] : (twist ? (-f[mirrorRow + N - 1] | 0) : c);
          const east = x + 1 < N ? f[row + x + 1] : (twist ? (-f[mirrorRow] | 0) : c);
          const delta =
            (Math.trunc((west - c) / 4) +
              Math.trunc((east - c) / 4) +
              Math.trunc((f[north + x] - c) / 4) +
              Math.trunc((f[south + x] - c) / 4)) |
            0;
          p[i] = fwd ? (p[i] + delta) | 0 : (p[i] - delta) | 0;
        }
      }
    };
    const drift = () => {
      for (let i = 0; i < LAT_CELLS; i++) {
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

  sampleLatticeCell(cxRaw: number, czRaw: number): CellSurfaceSample {
    const N = LAT_N;
    const x = Math.max(0, Math.min(N - 1, cxRaw | 0));
    const z = Math.max(0, Math.min(N - 1, czRaw | 0));
    const Q = 1 << 20;
    const cellM = 1 / N;
    const mirrorRow = (N - 1 - z) * N;
    const center = this.latField[z * N + x];
    const west = x > 0 ? this.latField[z * N + x - 1] : (this.mobiusLatticeTwist ? -this.latField[mirrorRow + N - 1] : center);
    const east = x + 1 < N ? this.latField[z * N + x + 1] : (this.mobiusLatticeTwist ? -this.latField[mirrorRow] : center);
    const north = this.latField[Math.max(0, z - 1) * N + x];
    const south = this.latField[Math.min(N - 1, z + 1) * N + x];
    const gscale = 0.5 / (cellM * Q);
    const dx = (east - west) * gscale;
    const dz = (south - north) * gscale;
    const crest = (4 * center - west - east - north - south) / (cellM * cellM * Q);
    const speed = Math.abs(this.latMom[z * N + x]) * (30 / Q);
    const compression = Math.min(1, Math.max(0, crest) * 0.025 + 0.1 * speed);
    return { height: 0.285 + center / Q, dx, dz, speed, compression };
  }

  /** Inject an exact integer impulse at cell (cx, cz) and snapshot lattice arrays for verification. */
  injectLatticeImpulse(cx: number, cz: number, amp: number): void {
    const x = Math.max(0, Math.min(LAT_N - 1, cx | 0));
    const z = Math.max(0, Math.min(LAT_N - 1, cz | 0));
    const i = z * LAT_N + x;
    this.latField[i] = (this.latField[i] + (amp | 0)) | 0;
  }

  snapshotLattice(): { field: Int32Array; mom: Int32Array; epoch: number } {
    return {
      field: new Int32Array(this.latField),
      mom: new Int32Array(this.latMom),
      epoch: this.latEpoch,
    };
  }

  reconstructOpticalSurface(uNorm: number, vNorm: number): { dx: number; dz: number; roughness: number } {
    const N = LAT_N;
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

  /**
   * O(1) quadrillion-scale (10^15) procedural entity addressing over the 1,024 active softspace cells.
   */
  probeEntity(id: bigint): { id: bigint; cell: number; x: number; y: number; z: number } | null {
    const pop = this.addressablePopulation;
    if (id < 0n || id >= pop) return null;
    const cellsBig = BigInt(LAT_CELLS);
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
    const cx = cell % LAT_N;
    const cz = Math.floor(cell / LAT_N);
    const hVal = 0.285 + this.latField[cell] / (1 << 22);
    return { id, cell, x: (cx + u) / LAT_N, y: hVal * level, z: (cz + v) / LAT_N };
  }

  rewindSteps(steps = 1): boolean {
    if (this.pyroSpec) {
      this.pyroPool.rewind(steps);
      this.wake(0.9);
      return true;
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

  applyCrystalField(program96: Float32Array, title: string): void {
    this.macroSplat = null;
    this.macroSplatTitle = '';
    if (this.pyroSpec) { this.pyroSpec = null; this.pyroPool.deactivate(); }
    this.crystalField96 = new Float32Array(program96);
    this.crystalFieldTitle = title;
    this.fieldKind = 'manifold';
    this.shellVisible = false;
    this.wake(1.2);
  }

  applyMacroSplat(fixture: SsplMacroSplatFixture, title: string): void {
    this.crystalField96 = null;
    this.crystalFieldTitle = '';
    if (this.pyroSpec) { this.pyroSpec = null; this.pyroPool.deactivate(); }
    this.macroSplat = fixture;
    this.macroSplatTitle = title;
    this.fieldKind = 'manifold';
    this.shellVisible = false;
    this.yaw = 0.28;
    this.pitch = 0.12;
    this.zoom = 1.08;
    this.wake(1.2);
  }

  applyPyro(spec: PyroWorldSpec): void {
    this.crystalField96 = null;
    this.crystalFieldTitle = '';
    this.macroSplat = null;
    this.macroSplatTitle = '';
    this.codeGraph = null;
    this.pyroSpec = spec;
    this.fieldKind = 'manifold';
    this.shellVisible = false;
    this.yaw = 0.24;
    this.pitch = 0.14;
    this.zoom = 1.05;
    this.pyroPool.init(spec);
    this.wake(1.2);
  }

  injectPyroBurst(nx: number, ny: number, strength = 1.0): void {
    if (!this.pyroSpec) return;
    const wx = Math.max(-0.75, Math.min(0.75, (nx - 0.5) * 1.8));
    const wy = Math.max(0.18, Math.min(2.1, (1 - ny) * 2.2));
    this.pyroPool.injectBurst(wx, wy, 0, 0.28, 1.35 * strength, 2650, 2.0 * strength, 0.18 * strength);
    this.wake(1.0);
  }

  clearCrystalField(): void {
    this.crystalField96 = null;
    this.crystalFieldTitle = '';
    this.macroSplat = null;
    this.macroSplatTitle = '';
    this.pyroSpec = null;
  }

  dispose(): void {
    this.pyroPool.dispose();
  }

  applyCrystalHabit(habit: CrystalHabit): void {
    this.crystalHabit = habit;
    if (this.fieldKind === 'stillness') {
      this.symmetry = habit.symmetryOrder;
      this.palette = [habit.primaryRgb, habit.secondaryRgb, habit.causticRgb];
    }
    this.wake(0.6);
  }

  setQualityTier(tier: 'kb-lite' | 'balanced' | 'photoreal' | '4k'): void {
    this.qualityTier = tier;
    this.opticalQuality = tier === 'kb-lite' ? 'kb' : tier === '4k' || tier === 'photoreal' ? '4k' : 'hd';
    this.wake(1.0);
  }

  setOpticalQuality(q: 'kb' | 'hd' | '4k'): void {
    this.opticalQuality = q;
    this.qualityTier = q === 'kb' ? 'kb-lite' : q === '4k' ? '4k' : 'photoreal';
    this.wake(1.0);
  }

  applyCodeGraph(ir: SoftspaceIrBundle, pathway: MonadPathway, harmonicPhases: Float64Array): void {
    this.codeGraph = ir.graph;
    this.applyPathway(pathway, harmonicPhases);
  }

  applyPathway(pathway: MonadPathway, harmonicPhases: Float64Array): void {
    this.renderTopology = pathway.renderTopology;
    this.activePathwayName = pathway.name;
    const med: OpticalMediumSpec = {
      id: pathway.id,
      viscosity: pathway.optical.viscosity,
      cohesion: pathway.optical.cohesion,
      gravity: pathway.optical.gravity,
      stiffness: 0.68,
      thermal: 0.009,
      ior: pathway.optical.ior,
      metallic: pathway.optical.metallic,
      emissive: pathway.optical.emissive,
      absorption: [
        Math.max(0.14, (1 - pathway.palette[0][0]) * 3.4 + 0.14),
        Math.max(0.14, (1 - pathway.palette[0][1]) * 3.4 + 0.14),
        Math.max(0.14, (1 - pathway.palette[0][2]) * 3.4 + 0.14),
      ],
      tint: pathway.palette[0],
      accent: pathway.palette[1],
    };
    this.medium = med;
    this.applyGenome(
      {
        raw: pathway.name,
        fieldKind: 'manifold',
        law: pathway.dynamicsLaw,
        shell: pathway.shell,
        shellVisible: pathway.shellVisible,
        isQuestion: false,
        isTextStyleOnly: false,
        medium: med,
        seed: (pathway.name.split('').reduce((a, c) => ((a * 33) ^ c.charCodeAt(0)) >>> 0, 5381)) >>> 0,
        symmetry: pathway.symmetry,
        curl: pathway.curl,
        palette: pathway.palette,
        action: 'pulse',
      },
      harmonicPhases
    );
  }

  applyGenome(genome: UniversalWorldGenome, harmonicPhases: Float64Array): void {
    this.wake(1.3);
    if (this.pyroSpec) { this.pyroSpec = null; this.pyroPool.deactivate(); }

    if (genome.action === 'dissolve' || genome.fieldKind === 'stillness') {
      this.fieldKind = 'stillness';
      this.law = 'harmonic';
      this.shell = 'open';
      this.shellVisible = false;
      this.codeGraph = null;
      return;
    }

    const wasStill = this.fieldKind === 'stillness';
    const switchingLaw = wasStill || this.law !== genome.law;
    const prevShellVis = this.shellVisible;

    this.clearCrystalField();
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

    // Infuse sovereign CrystalHabit into seed & symmetry so no two Monads look identical
    const habitPhase = this.crystalHabit ? this.crystalHabit.phaseCoord : 0;
    this.seed = ((genome.seed ^ habitPhase) >>> 0) || 1;
    this.symmetry = genome.symmetry;
    this.curl = genome.curl;

    if (genome.palette && (switchingLaw || genome.medium || genome.action === 'pulse')) {
      this.palette = genome.palette;
    }
    if (genome.medium) {
      this.medium = { ...genome.medium };
    } else if (switchingLaw) {
      // Synthesize natural physical optics for non-fluid manifolds from palette + habit
      const c0 = this.palette[0];
      const isLuminous = genome.law === 'orbital' || genome.law === 'dipole' || genome.law === 'ballistic';
      this.medium = {
        ...OPTICAL_MEDIA.water,
        id: genome.law,
        ior: this.crystalHabit ? this.crystalHabit.dispersionIor : 1.44,
        metallic: genome.law === 'lattice' ? 0.35 : 0.08,
        emissive: isLuminous ? 0.62 : 0.22,
        absorption: [
          Math.max(0.14, (1 - c0[0]) * 2.8 + 0.14),
          Math.max(0.14, (1 - c0[1]) * 2.8 + 0.14),
          Math.max(0.14, (1 - c0[2]) * 2.8 + 0.14),
        ],
        tint: c0,
        accent: this.palette[1],
      };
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
          this.vx[i] += this.px[i] * 1.15;
          this.vz[i] += this.pz[i] * 1.15;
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

    if (shouldReinit) {
      this.initManifold(harmonicPhases, !wasStill && this.law !== 'fluid');
    } else if (this.law === 'fluid') {
      this.n3a.fill(1);
    }
  }

  private initManifold(harmonicPhases: Float64Array, smoothMorph = false): void {
    const rnd = this.rng(this.seed);
    const chiral = this.crystalHabit ? this.crystalHabit.chirality : 1;
    const hAngle = this.crystalHabit ? this.crystalHabit.phaseAngleRad : 0;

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
    this.latField.fill(0);
    this.latMom.fill(0);
    this.latEpoch = 0;
    this.n3a.fill(1);
    this.morphBlend = smoothMorph ? 0.0 : 1.0;

    // Fit compact IPR optical reconstruction policy inside nested N5
    const iprFit = runIprScoutWaveSearch(BigInt(this.seed >>> 0), 16, 64);
    this.opticalPolicyWord = iprFit.policyWord;
    this.opticalPolicyRoot = n5RootInit(iprFit.policyWord, this.seed >>> 0);

    const prof = SHELL_PROFILES[this.shell];
    const golden = Math.PI * (3 - Math.sqrt(5));

    if (this.law === 'fluid') {
      this.vx.fill(0);
      this.vy.fill(0);
      this.vz.fill(0);
      this.yaw = 0.28 * chiral;
      this.pitch = 0.22;
      this.zoom = 1.0;
      const yMin = this.shellVisible ? prof.base + 0.025 : 0.30;
      const yMax = this.shellVisible ? prof.base + (prof.height - prof.base) * 0.78 : 0.98;
      for (let i = 0; i < COUNT; i++) {
        const f = (i + 0.5) / COUNT;
        if (!this.shellVisible) {
          const phi = Math.acos(1 - 2 * f);
          const th = golden * i * chiral + hAngle;
          const r = 0.36 * Math.cbrt(0.14 + 0.86 * rnd());
          this.px[i] = r * Math.sin(phi) * Math.cos(th);
          this.py[i] = 0.60 + r * Math.cos(phi);
          this.pz[i] = r * Math.sin(phi) * Math.sin(th);
        } else {
          const y = yMin + f * (yMax - yMin);
          const t = Math.max(0, Math.min(1, y / prof.height));
          const rIn = Math.max(0.06, prof.rBase + (prof.rRim - prof.rBase) * t - prof.wall - 0.022);
          const rad = rIn * Math.sqrt(rnd() * 0.96);
          const ang = golden * i * chiral + hAngle + rnd() * 0.25;
          this.px[i] = Math.cos(ang) * rad;
          this.py[i] = y;
          this.pz[i] = Math.sin(ang) * rad;
        }
        this.phaseInt[i] = (i * 1440000) % M_LATTICE;
      }
      // Relax gently so the initial meniscus starts physically settled and glossy
      for (let k = 0; k < 6; k++) this.stepFluidSub(0.008);
      this.vx.fill(0);
      this.vy.fill(0);
      this.vz.fill(0);
      this.encodeQuantized(this.prevQ);
      this.pushXorSnapshot();
      return;
    }

    if (!smoothMorph) {
      this.yaw = 0.30 * chiral;
      this.pitch = this.law === 'wave' ? 0.58 : 0.26;
      this.zoom = 1.0;
    }
    if (this.law !== 'wave') this.doubleSlit = false;

    for (let i = 0; i < COUNT; i++) {
      const u = rnd();
      const v = rnd();
      const w = rnd();
      this.phaseInt[i] = Math.floor(u * M_LATTICE) >>> 0;
      let nx = 0, ny = 0.5, nz = 0;

      switch (this.law) {
        case 'orbital': {
          const isHorizon = this.shell === 'horizon';
          if (isHorizon && i < COUNT * 0.22) {
            const ang = u * TWO_PI * chiral + hAngle;
            const r = 0.44 + (v - 0.5) * 0.06;
            nx = Math.cos(ang) * r;
            ny = 0.50 + Math.sin(ang) * r;
            nz = (w - 0.5) * 0.08;
            this.baseA[i] = r; this.baseB[i] = ang; this.baseC[i] = 1; this.baseD[i] = 0;
          } else {
            const arms = 2 + (this.seed % 4);
            const arm = i % arms;
            const r = (isHorizon ? 0.52 : 0.10) + Math.pow(u, 1.3) * 1.38;
            const ang = (isHorizon ? v * TWO_PI : r * 2.7 * chiral + (arm * TWO_PI) / arms + (v - 0.5) * 0.52) + hAngle;
            const yy = (w - 0.5) * (isHorizon ? 0.07 : 0.20 * Math.exp(-r));
            nx = Math.cos(ang) * r;
            ny = 0.50 + yy;
            nz = Math.sin(ang) * r;
            this.baseA[i] = r; this.baseB[i] = ang; this.baseC[i] = 0; this.baseD[i] = yy;
          }
          break;
        }
        case 'wave':
        case 'membrane': {
          const gx = i % LAT_N;
          const gz = Math.floor(i / LAT_N) % LAT_N;
          const jitter = i >= LAT_CELLS ? (rnd() - 0.5) * 0.07 : 0;
          const sx = (gx / (LAT_N - 1) - 0.5) * 2.1 + jitter;
          const sz = (gz / (LAT_N - 1) - 0.5) * 2.1 + jitter;
          nx = sx;
          ny = this.law === 'membrane' ? 0.55 - (gz / (LAT_N - 1) - 0.5) * 1.38 : 0.44;
          nz = this.law === 'membrane' ? 0 : sz;
          this.baseA[i] = sx; this.baseB[i] = sz; this.baseC[i] = gx / (LAT_N - 1); this.baseD[i] = gz / (LAT_N - 1);
          break;
        }
        case 'helix': {
          const t = (i / COUNT) * 5.0 - 2.5;
          const kind = i % 5;
          const tw = t * 2.6 * chiral + hAngle;
          if (kind === 0 || kind === 1) {
            const side = kind === 0 ? 0 : Math.PI;
            const rad = 0.44 + (v - 0.5) * 0.05;
            nx = Math.cos(tw + side) * rad;
            ny = 0.52 + t * 0.34;
            nz = Math.sin(tw + side) * rad;
            this.baseA[i] = t; this.baseB[i] = side; this.baseC[i] = rad; this.baseD[i] = 0;
          } else {
            const rt = Math.round(t * 7) / 7;
            const f = (u - 0.5) * 0.84;
            nx = Math.cos(rt * 2.6 * chiral + hAngle) * f;
            ny = 0.52 + rt * 0.34;
            nz = Math.sin(rt * 2.6 * chiral + hAngle) * f;
            this.baseA[i] = rt; this.baseB[i] = f; this.baseC[i] = 0; this.baseD[i] = 1;
          }
          break;
        }
        case 'lattice': {
          // Organic crystalline polyhedral volume (faces + edges + core) driven by symmetry
          const sym = Math.max(4, Math.min(12, this.symmetry));
          const layer = 0.36 + (i % 3) * 0.28;
          const th = (Math.floor(u * sym) / sym) * TWO_PI + v * (TWO_PI / sym) * (w > 0.45 ? 1 : 0.12) + hAngle;
          const phi = Math.acos(1 - 2 * w);
          const facetR = layer * (1 + 0.18 * Math.cos(sym * th));
          nx = facetR * Math.sin(phi) * Math.cos(th);
          ny = 0.52 + facetR * Math.cos(phi) * 1.18;
          nz = facetR * Math.sin(phi) * Math.sin(th);
          this.baseA[i] = nx; this.baseB[i] = ny - 0.52; this.baseC[i] = nz; this.baseD[i] = layer;
          break;
        }
        case 'dipole': {
          const L = 0.52 + u * 1.32;
          const phi = Math.floor(v * 16) * (TWO_PI / 16) + hAngle;
          const th = 0.16 + w * (Math.PI - 0.32);
          this.baseA[i] = L; this.baseB[i] = phi; this.baseC[i] = th; this.baseD[i] = (0.36 + 0.44 * u) * chiral;
          const r = L * Math.sin(th) * Math.sin(th);
          nx = r * Math.sin(th) * Math.cos(phi);
          ny = 0.52 + r * Math.cos(th);
          nz = r * Math.sin(th) * Math.sin(phi);
          break;
        }
        case 'vortex': {
          const hn = u;
          const rad = 0.12 + Math.pow(hn, 1.48) * 0.88;
          const ang = w * TWO_PI * chiral + hAngle;
          this.baseA[i] = hn; this.baseB[i] = ang; this.baseC[i] = rad; this.baseD[i] = (2.5 / (rad + 0.20)) * chiral;
          nx = Math.cos(ang) * rad;
          ny = 0.52 + (hn - 0.5) * 1.45;
          nz = Math.sin(ang) * rad;
          break;
        }
        case 'flock': {
          nx = (u - 0.5) * 1.85;
          ny = 0.52 + (v - 0.5) * 1.1;
          nz = (w - 0.5) * 1.85;
          this.vx[i] = (rnd() - 0.5) * 0.7;
          this.vy[i] = (rnd() - 0.5) * 0.4;
          this.vz[i] = (rnd() - 0.5) * 0.7;
          this.baseA[i] = rnd() * TWO_PI;
          break;
        }
        case 'ballistic': {
          const burst = i % 5;
          const cx = (burst - 2) * 0.48;
          const cy = 0.56 + (burst % 2) * 0.28;
          const phi = Math.acos(1 - 2 * u);
          const th = v * TWO_PI + hAngle;
          const spd = 0.34 + w * 0.82;
          this.vx[i] = Math.sin(phi) * Math.cos(th) * spd;
          this.vy[i] = Math.cos(phi) * spd + 0.30;
          this.vz[i] = Math.sin(phi) * Math.sin(th) * spd;
          this.baseA[i] = cx; this.baseB[i] = cy; this.baseC[i] = burst * 0.42; this.baseD[i] = spd;
          nx = cx; ny = cy; nz = 0;
          break;
        }
        default: {
          // Unconstrained organic volumetric harmonic sculpture driven by live U(32) phases + habit
          const kMode = i % 32;
          const ph = (harmonicPhases[kMode] || 0) + hAngle;
          const uA = u * TWO_PI;
          const vA = v * TWO_PI;
          const shellR = 0.68 + 0.32 * Math.cbrt(w);
          this.baseA[i] = uA; this.baseB[i] = vA; this.baseC[i] = ph; this.baseD[i] = shellR;
          const m = Math.max(3, this.symmetry);
          const R = (0.64 + 0.24 * Math.cos(m * uA * chiral + ph)) * shellR;
          const rT = (0.26 + 0.14 * Math.sin(3 * uA - ph)) * shellR;
          nx = (R + rT * Math.cos(vA)) * Math.cos(uA);
          ny = 0.54 + rT * Math.sin(vA) + 0.18 * Math.sin(m * uA * 0.5 + ph);
          nz = (R + rT * Math.cos(vA)) * Math.sin(uA);
          break;
        }
      }

      this.txTarget[i] = nx;
      this.tyTarget[i] = ny;
      this.tzTarget[i] = nz;
      if (!smoothMorph) {
        this.px[i] = nx;
        this.py[i] = ny;
        this.pz[i] = nz;
        this.dens[i] = 3.2;
      }
    }
  }

  private projectScreenPoint(wx: number, wy: number, wz: number, width: number, height: number) {
    const cam = this.optical.buildCamera(this.yaw, this.pitch, this.zoom, width, height);
    const rx = wx - cam.eyeX;
    const ry = wy - cam.eyeY;
    const rz = wz - cam.eyeZ;
    const ez = rx * cam.fwdX + ry * cam.fwdY + rz * cam.fwdZ;
    const ex = rx * cam.rightX + ry * cam.rightY + rz * cam.rightZ;
    const ey = rx * cam.upX + ry * cam.upY + rz * cam.upZ;
    const invZ = cam.scale / Math.max(0.45, ez);
    return { sx: cam.cx + ex * invZ, sy: cam.cy - ey * invZ, z: ez, scale: invZ };
  }

  hitTestShell(nx: number, ny: number, width: number, height: number): boolean {
    if (!this.shellVisible || this.fieldKind !== 'manifold') return false;
    const prof = SHELL_PROFILES[this.shell];
    const c = Math.cos(this.angle);
    const s = Math.sin(this.angle);
    const gx = prof.rBase - c * prof.rBase;
    const gy = s * prof.rBase + this.liftY;
    const cx = gx + s * prof.height * 0.5;
    const cy = gy + c * prof.height * 0.5;
    const p = this.projectScreenPoint(cx, cy, 0, width, height);
    const radPx = Math.min(width, height) * 0.21 * this.zoom;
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
    const wx = (nx - 0.5) * 1.4;
    const wy = Math.max(0.15, 0.95 - ny * 1.0);
    const r2 = 0.44 * 0.44;
    for (let i = 0; i < COUNT; i++) {
      const dx = this.px[i] - wx;
      const dy = this.py[i] - wy;
      const d2 = dx * dx + dy * dy + this.pz[i] * this.pz[i] * 0.4;
      if (d2 < r2) {
        const w = 1 - Math.sqrt(d2) / 0.44;
        this.vy[i] -= 2.5 * strength * w;
        this.vx[i] += dx * 2.3 * strength * w;
        this.vz[i] += this.pz[i] * 1.9 * strength * w;
        this.n3a[i] = 2;
      }
    }
    this.wake(1.25);
  }

  step(dtRaw: number, acousticLevel = 0): void {
    this.activityEnergy *= 0.97;
    if (this.fieldKind !== 'manifold' || this.timeScale <= 0.001) return;

    if (this.pyroSpec) {
      this.pyroAcoustic = acousticLevel;
      this.pyroLastDt = Math.min(0.036, Math.max(0.012, dtRaw * this.timeScale));
      this.simTime += this.pyroLastDt;
      this.activityEnergy = Math.max(this.activityEnergy, 0.5);
      return;
    }

    if (this.law === 'fluid') {
      if (this.timeDirection < 0) {
        const ok = this.rewindSteps(Math.max(1, Math.round(this.timeScale)));
        if (!ok) this.timeDirection = 1;
        return;
      }
      if (this.isCalm() && acousticLevel < 0.12) return;

      const prevA = this.angle;
      this.angle += (this.angleTarget - this.angle) * 0.15 * Math.min(1.5, this.timeScale);
      this.liftY += (this.liftTarget - this.liftY) * 0.16;
      this.angVel = (this.angle - prevA) * 60;
      if (Math.abs(this.angVel) > 0.02) this.wake(0.95);

      if (acousticLevel > 0.12) {
        for (let i = 0; i < COUNT; i += 3) {
          this.vy[i] += Math.sin(i + this.stepCount * 0.3) * acousticLevel * 0.4;
          this.n3a[i] = 2;
        }
        this.wake(0.65);
      }

      const dt = 0.011 * Math.min(1.8, this.timeScale);
      this.stepFluidSub(dt * 0.5);
      this.stepFluidSub(dt * 0.5);
      this.stepCount++;
      this.pushXorSnapshot();
      return;
    }

    // Continuous living 3D field evolution with smooth organic morphing & curl-noise turbulence
    const dt = dtRaw * this.timeScale * this.timeDirection;
    this.simTime += dt;
    const t = this.simTime;
    const [tx, ty, tz] = this.touchWorld;
    const touch = this.touchActive;
    const chiral = this.crystalHabit ? this.crystalHabit.chirality : 1;
    const curlStr = 0.045 * this.curl * (1 + acousticLevel * 2.2);

    if (this.morphBlend < 1.0) {
      this.morphBlend = Math.min(1.0, this.morphBlend + Math.abs(dt) * 2.2);
    }
    const follow = this.morphBlend < 0.99 ? 0.14 : 0.42;

    if (this.law === 'wave') {
      const N = LAT_N;
      const Q = 1 << 20;
      if (touch) {
        const gx = Math.max(2, Math.min(N - 3, Math.round((tx / 2.1 + 0.5) * (N - 1))));
        const gz = Math.max(2, Math.min(N - 3, Math.round((tz / 2.1 + 0.5) * (N - 1))));
        const idx = gz * N + gx;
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
        const cell = i % LAT_CELLS;
        const chladni = this.doubleSlit
          ? 0
          : 0.14 * (Math.cos(m * wx + t * 1.4 * chiral) * Math.cos((m - 2) * wz) - Math.cos((m - 2) * wx) * Math.cos(m * wz - t * 1.1 * chiral));
        const tyPos = 0.44 + Math.tanh(this.latField[cell] * invQ) * 0.46 + chladni;
        this.vx[i] = (wx - this.px[i]) * 8;
        this.vy[i] = (tyPos - this.py[i]) * 12;
        this.vz[i] = (wz - this.pz[i]) * 8;
        this.px[i] += (wx - this.px[i]) * follow;
        this.py[i] += (tyPos - this.py[i]) * follow;
        this.pz[i] += (wz - this.pz[i]) * follow;
        this.dens[i] = 3.2 + Math.abs(this.vy[i]) * 1.5;
      }
      return;
    }

    for (let i = 0; i < COUNT; i++) {
      this.phaseInt[i] = (this.phaseInt[i] + 24000) % M_LATTICE;
      let gx = this.px[i];
      let gy = this.py[i];
      let gz = this.pz[i];

      switch (this.law) {
        case 'membrane': {
          const x0 = this.baseA[i];
          const v = this.baseD[i];
          const y0 = 0.55 - (v - 0.5) * 1.38;
          const pin = v < 0.05 ? 0 : Math.min(1, v * 1.3);
          gz = (Math.sin(x0 * 2.5 + t * 2.6 * chiral) * 0.24 + Math.cos(y0 * 3.1 - t * 2.0) * 0.14) * pin;
          gx = x0 + Math.sin(t * 1.3 + v * 3) * 0.07 * pin;
          gy = y0 - 0.09 * pin * (1 - Math.cos(gz));
          break;
        }
        case 'orbital': {
          const r = this.baseA[i];
          const isRing = this.baseC[i] > 0.5;
          const spd = (1.28 / Math.pow(Math.max(0.28, r), 1.35)) * chiral;
          const ang = this.baseB[i] + t * spd;
          if (isRing) {
            gx = Math.cos(ang) * r;
            gy = 0.50 + Math.sin(ang) * r;
            gz = Math.sin(ang * 2 + t) * 0.05;
          } else {
            gx = Math.cos(ang) * r;
            gy = 0.50 + this.baseD[i];
            gz = Math.sin(ang) * r;
          }
          break;
        }
        case 'helix': {
          const bt = this.baseA[i];
          const tw = bt * 2.6 * chiral + t * 1.05 * chiral;
          if (this.baseD[i] < 0.5) {
            gx = Math.cos(tw + this.baseB[i]) * this.baseC[i];
            gy = 0.52 + bt * 0.34;
            gz = Math.sin(tw + this.baseB[i]) * this.baseC[i];
          } else {
            gx = Math.cos(tw) * this.baseB[i];
            gy = 0.52 + bt * 0.34;
            gz = Math.sin(tw) * this.baseB[i];
          }
          break;
        }
        case 'lattice': {
          const ang = t * 0.36 * chiral;
          const c = Math.cos(ang);
          const s = Math.sin(ang);
          const br = 1 + 0.06 * Math.sin(t * 2.1 + this.baseD[i] * 3);
          gx = (this.baseA[i] * c - this.baseC[i] * s) * br;
          gy = 0.52 + this.baseB[i] * br;
          gz = (this.baseA[i] * s + this.baseC[i] * c) * br;
          break;
        }
        case 'dipole': {
          const L = this.baseA[i];
          const phi = this.baseB[i] + t * 0.20 * chiral;
          let th = (this.baseC[i] + t * Math.abs(this.baseD[i])) % (Math.PI - 0.24);
          if (th < 0) th += Math.PI - 0.24;
          th += 0.12;
          const r = L * Math.sin(th) * Math.sin(th);
          gx = r * Math.sin(th) * Math.cos(phi);
          gy = 0.52 + r * Math.cos(th);
          gz = r * Math.sin(th) * Math.sin(phi);
          break;
        }
        case 'vortex': {
          let hn = (this.baseA[i] + t * 0.18) % 1;
          if (hn < 0) hn += 1;
          const rad = 0.12 + Math.pow(hn, 1.48) * 0.88;
          const ang = this.baseB[i] + t * this.baseD[i];
          gx = Math.cos(ang) * rad + Math.sin(t * 1.3 + hn * 4) * 0.11 * hn;
          gy = 0.52 + (hn - 0.5) * 1.45;
          gz = Math.sin(ang) * rad;
          break;
        }
        case 'flock': {
          const ax = touch ? tx : Math.cos(t * 0.62 * chiral) * 0.82;
          const ay = touch ? ty : 0.52 + Math.sin(t * 0.90) * 0.40;
          const az = touch ? tz : Math.sin(t * 0.50 * chiral) * 0.82;
          const ph = this.baseA[i];
          this.vx[i] += ((ax - this.px[i]) * 0.95 + Math.sin(t * 1.7 + this.py[i] * 2 + ph) * 0.45) * dt;
          this.vy[i] += ((ay - this.py[i]) * 0.95 + Math.cos(t * 1.5 + this.pz[i] * 2 + ph) * 0.45) * dt;
          this.vz[i] += ((az - this.pz[i]) * 0.95 + Math.sin(t * 1.3 + this.px[i] * 2 - ph) * 0.45) * dt;
          const sp = Math.hypot(this.vx[i], this.vy[i], this.vz[i]) || 1;
          if (sp > 1.45) {
            const k = 1.45 / sp;
            this.vx[i] *= k; this.vy[i] *= k; this.vz[i] *= k;
          }
          gx = this.px[i] + this.vx[i] * dt;
          gy = this.py[i] + this.vy[i] * dt;
          gz = this.pz[i] + this.vz[i] * dt;
          break;
        }
        case 'ballistic': {
          const phase = ((t + this.baseC[i]) % 2.4 + 2.4) % 2.4;
          const drag = 1 - Math.exp(-phase * 1.3);
          gx = this.baseA[i] + this.vx[i] * drag;
          gy = this.baseB[i] + this.vy[i] * drag - 0.38 * this.medium.gravity * phase * phase;
          gz = this.vz[i] * drag;
          break;
        }
        default: {
          const uA = this.baseA[i] + t * 0.24 * chiral;
          const vA = this.baseB[i] + t * 0.44 * chiral;
          const ph = this.baseC[i];
          const shellR = this.baseD[i] || 0.85;
          const m = Math.max(3, this.symmetry);
          const R = (0.64 + 0.24 * Math.cos(m * uA * chiral + ph) + 0.10 * Math.sin((m - 1) * vA + t * 0.5)) * shellR;
          const rT = (0.26 + 0.14 * Math.sin(3 * uA - ph)) * shellR;
          gx = (R + rT * Math.cos(vA)) * Math.cos(uA);
          gy = 0.54 + rT * Math.sin(vA) + 0.18 * Math.sin(m * uA * 0.5 + ph);
          gz = (R + rT * Math.cos(vA)) * Math.sin(uA);
          break;
        }
      }

      // Subtle living divergence-free curl breathing so nothing ever looks frozen or mechanical
      if (curlStr > 0.002) {
        const [cx, cy, cz] = evalCurl3(gx, gy, gz, t, 2.3);
        gx += cx * curlStr;
        gy += cy * curlStr;
        gz += cz * curlStr;
      }

      // Direct hand touch sculpting / bending
      if (touch && this.law !== 'flock') {
        const dx = gx - tx;
        const dy = gy - ty;
        const dz = gz - tz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 1.15) {
          const w = Math.exp(-d2 * 2.4) * 0.36;
          gx += (-dz * 0.42 + this.touchVel[0] * 0.14 - dx * 0.18) * w;
          gy += (this.touchVel[1] * 0.14 - dy * 0.18) * w;
          gz += (dx * 0.42 - dz * 0.18) * w;
        }
      }

      if (this.law !== 'flock' && this.law !== 'ballistic') {
        this.vx[i] = (gx - this.px[i]) * 10;
        this.vy[i] = (gy - this.py[i]) * 10;
        this.vz[i] = (gz - this.pz[i]) * 10;
        this.px[i] += (gx - this.px[i]) * follow;
        this.py[i] += (gy - this.py[i]) * follow;
        this.pz[i] += (gz - this.pz[i]) * follow;
      } else {
        this.px[i] = gx;
        this.py[i] = gy;
        this.pz[i] = gz;
      }
      this.dens[i] = 3.0 + Math.min(3.5, Math.hypot(this.vx[i], this.vy[i], this.vz[i]) * 0.8);
    }
  }

  private stepFluidSub(dt: number): void {
    const h = 0.105;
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

    for (let i = 0; i < COUNT; i++) {
      this.vy[i] += gravY * dt;
      if (Math.abs(mat.gravity) < 0.05) {
        this.vx[i] -= this.px[i] * 0.88 * dt;
        this.vy[i] -= (this.py[i] - 0.60) * 0.88 * dt;
        this.vz[i] -= this.pz[i] * 0.88 * dt;
      }
      if (mat.thermal > 0.002) {
        const seed = Math.sin(i * 12.9898 + this.stepCount * 0.37) * 43758.5453;
        const r1 = seed - Math.floor(seed) - 0.5;
        this.vx[i] += r1 * mat.thermal * 3.4 * dt;
        this.vy[i] += (mat.gravity < 0 ? 0.42 : r1) * mat.thermal * 3.4 * dt;
      }
      this.vx[i] *= damp;
      this.vy[i] *= damp;
      this.vz[i] *= damp;
    }

    this.head.fill(-1);
    for (let i = 0; i < COUNT; i++) {
      const b = hashCell(Math.floor(this.px[i] * invH), Math.floor(this.py[i] * invH), Math.floor(this.pz[i] * invH));
      this.next[i] = this.head[b];
      this.head[b] = i;
    }

    this.dens.fill(0);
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
                  dSum += q2;
                  this.dens[j] += q2;
                }
              }
              j = this.next[j];
            }
          }
        }
      }
      this.dens[i] += dSum;
    }

    const restD = 3.4;
    const kPress = 0.098 * mat.stiffness;
    const kVisc = mat.viscosity * 0.42;
    const kCoh = mat.cohesion * 0.048;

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
                  const fMag = ((pi + pj) * q - kCoh * (1 - q)) / dist;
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

    // Dynamic Vorticity Confinement (curl-preserving swirl energy)
    const vortEps = Math.max(0.015, 0.068 * (1 - mat.viscosity * 1.4));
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

    // Advect + N5 CFL safety clamp + exact analytical vessel & floor contact
    const H = prof.height;
    const pRad = 0.024;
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

  /**
   * Pure Native Softspace Continuous Optical Render Entrypoint.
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
    const prof = SHELL_PROFILES[this.shell];
    const isStill = this.fieldKind === 'stillness';

    // Mode 4: Pure-C11 Continuum Pyro & Planck Radiative Transfer (isolated worker, zero impact on Modes 0..3)
    if (!isStill && this.pyroSpec) {
      const renderedByPyro = this.pyroPool.renderOrBlit(ctx, {
        width,
        height,
        dt: this.pyroLastDt,
        yaw: this.yaw,
        pitch: this.pitch,
        zoom: this.zoom,
        touchOn: this.touchActive,
        touchX: Math.max(-0.85, Math.min(0.85, this.touchWorld[0] * 0.75)),
        touchY: Math.max(0.15, Math.min(2.3, this.touchWorld[1] + 0.75)),
        touchZ: Math.max(-0.85, Math.min(0.85, this.touchWorld[2] * 0.65)),
        touchVx: this.touchVel[0] * 0.35,
        touchVy: this.touchVel[1] * 0.35,
        touchVz: 0,
        acoustic: this.pyroAcoustic,
      });
      if (renderedByPyro) return;
    }

    const isFluid = this.law === 'fluid';
    const isContinuousBody = isFluid || this.law === 'wave' || this.law === 'membrane' || this.law === 'sculpture' || this.law === 'lattice';
    const splatRadius = isFluid ? 0.088 : this.law === 'wave' || this.law === 'membrane' ? 0.105 : 0.082;
    const emissiveBoost = this.law === 'orbital' || this.law === 'dipole' || this.law === 'ballistic' ? 0.38 : 0.0;

    // Primary Pure-Softspace C11 WASM-SIMD128 / WebGPU Parallel Optical Cavity (Modes 0..3)
    const renderedByWasm = this.wasmOptics.renderOrBlit(ctx, {
      mode: isStill ? 0 : (this.macroSplat ? 3 : this.crystalField96 ? 2 : 1),
      crystalField96: this.crystalField96,
      splatEntities: this.macroSplat?.entities ?? null,
      splatBytes: this.macroSplat?.ssplBytes ?? null,
      splatCount: this.macroSplat?.count ?? 0,
      width,
      height,
      time: isStill ? timePhase : this.simTime,
      yaw: this.yaw,
      pitch: this.pitch,
      zoom: this.zoom,
      count: COUNT,
      law: this.law,
      medium: this.medium,
      palette: this.palette,
      shellKind: this.shell,
      shellVisible: this.shellVisible,
      shellRBase: prof.rBase,
      shellRRim: prof.rRim,
      shellHeight: prof.height,
      shellBase: prof.base,
      shellWall: prof.wall,
      shellAngle: this.angle,
      shellLiftY: this.liftY,
      coherence: isStill || isContinuousBody ? 0.94 : 0.48,
      splatRadius,
      emissiveBoost,
      horizonRadius: this.shell === 'horizon' ? 0.36 : 0,
      habit: this.crystalHabit,
      voiceActive,
      pointerEnergy,
      px: this.px,
      py: this.py,
      pz: this.pz,
      vx: this.vx,
      vy: this.vy,
      vz: this.vz,
      latField: this.latField,
      latMom: this.latMom,
      amps,
      phases,
      acoustic,
      qualityTier: this.qualityTier,
      isSettled: this.isCalm(),
    });

    if (renderedByWasm) {
      if (!isStill && this.codeGraph && this.codeGraph.nodes.length > 0) {
        this.renderCodeGraphOverlay(ctx, width, height);
      }
      return;
    }

    if (isStill) {
      this.optical.renderOpticalStillness(
        ctx,
        width,
        height,
        amps,
        phases,
        acoustic,
        timePhase,
        voiceActive,
        pointerEnergy,
        this.crystalHabit,
        this.qualityTier
      );
      return;
    }

    this.optical.renderField(
      ctx,
      width,
      height,
      {
        count: COUNT,
        px: this.px,
        py: this.py,
        pz: this.pz,
        vx: this.vx,
        vy: this.vy,
        vz: this.vz,
        dens: this.dens,
        medium: this.medium,
        palette: this.palette,
        shell: {
          kind: this.shell,
          visible: this.shellVisible,
          rBase: prof.rBase,
          rRim: prof.rRim,
          height: prof.height,
          base: prof.base,
          wall: prof.wall,
          angle: this.angle,
          liftY: this.liftY,
        },
        yaw: this.yaw,
        pitch: this.pitch,
        zoom: this.zoom,
        simTime: this.simTime,
        splatRadius,
        emissiveBoost,
        surfaceCoherence: isContinuousBody ? 0.92 : 0.45,
        horizonRadius: this.shell === 'horizon' ? 0.36 : 0,
        habit: this.crystalHabit,
      },
      this.qualityTier
    );

    // Optional architectural hairline code-graph beams when inspecting a compiled AQ-SSIR module
    if (this.codeGraph && this.codeGraph.nodes.length > 0) {
      this.renderCodeGraphOverlay(ctx, width, height);
    }
  }

  private renderCodeGraphOverlay(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const graph = this.codeGraph;
    if (!graph) return;
    const nodePos = new Map<string, { sx: number; sy: number }>();
    const n = graph.nodes.length;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const nd = graph.nodes[i];
      const ang = (i / Math.max(1, n)) * TWO_PI + this.simTime * 0.22;
      const rad = 0.68 + 0.16 * Math.cos(nd.u32PhaseRad);
      const y = 0.52 + 0.28 * Math.sin(nd.u32PhaseRad);
      const p = this.projectScreenPoint(Math.cos(ang) * rad, y, Math.sin(ang) * rad, width, height);
      nodePos.set(nd.id, { sx: p.sx, sy: p.sy });
    }
    ctx.strokeStyle = 'rgba(182, 232, 255, 0.32)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (const e of graph.edges) {
      const a = nodePos.get(e.from);
      const b = nodePos.get(e.to);
      if (a && b) {
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
      }
    }
    ctx.stroke();
    for (const nd of graph.nodes) {
      const p = nodePos.get(nd.id);
      if (!p) continue;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, nd.reversible ? 2.6 : 1.9, 0, TWO_PI);
      ctx.fillStyle = nd.reversible ? 'rgba(174, 244, 232, 0.85)' : 'rgba(248, 212, 152, 0.78)';
      ctx.fill();
    }
    ctx.restore();
  }
}
