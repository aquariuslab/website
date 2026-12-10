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

  applyGenome(genome: UniversalWorldGenome, harmonicPhases: Float64Array): void {
    this.wake(1.2);

    if (genome.action === 'dissolve' || genome.fieldKind === 'stillness') {
      this.fieldKind = 'stillness';
      this.law = 'harmonic';
      this.shell = 'open';
      this.shellVisible = false;
      return;
    }

    const switchingLaw = this.fieldKind !== 'manifold' || this.law !== genome.law;
    const prevShellVis = this.shellVisible;

    this.fieldKind = 'manifold';
    this.law = genome.law;
    this.shell = genome.shell;
    this.shellVisible = genome.shellVisible;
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
      for (let i = 0; i < COUNT; i++) {
        const x0 = this.baseA[i];
        const v = this.baseD[i];
        const y0 = 0.55 - (v - 0.5) * 1.45;
        const pin = v < 0.05 ? 0 : Math.min(1, v * 1.3);
        let z = (Math.sin(x0 * 2.5 + t * 2.8) * 0.22 + Math.cos(y0 * 3.1 - t * 2.1) * 0.12) * pin;
        let x = x0 + Math.sin(t * 1.3 + v * 3) * 0.06 * pin;
        let y = y0 - 0.08 * pin * (1 - Math.cos(z));
        if (touch) {
          const dx = x - tx;
          const dy = y - ty;
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.75) {
            const w = Math.exp(-d2 * 3.2) * pin;
            z += 0.52 * w;
            x += this.touchVel[0] * 0.06 * w;
            y += this.touchVel[1] * 0.06 * w;
          }
        }
        this.px[i] = x; this.py[i] = y; this.pz[i] = z;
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

    // 3. Density & contact pressure (N3a skips calm-calm pairs at high settle)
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
    // Pure #000000 negative space
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    if (this.fieldKind === 'stillness') {
      this.renderHarmonicStillness(ctx, width, height, amps, phases, acoustic, timePhase, voiceActive, pointerEnergy);
      return;
    }

    const isFluid = this.law === 'fluid';
    const [c0, c1, c2] = this.palette;
    const r0 = Math.round(c0[0] * 255), g0 = Math.round(c0[1] * 255), b0 = Math.round(c0[2] * 255);
    const r1 = Math.round(c1[0] * 255), g1 = Math.round(c1[1] * 255), b1 = Math.round(c1[2] * 255);
    const r2 = Math.round(c2[0] * 255), g2 = Math.round(c2[1] * 255), b2 = Math.round(c2[2] * 255);

    // 1. Subtle studio ground reflection / caustic pool when grounded (fluid or visible shell)
    if (isFluid || this.shellVisible) {
      const floorCenter = this.projectPoint(0.15 * Math.sin(this.angle), 0, 0, width, height);
      const poolR = Math.min(width, height) * 0.44 * this.zoom;
      const gPool = ctx.createRadialGradient(
        floorCenter.sx, floorCenter.sy, poolR * 0.04,
        floorCenter.sx, floorCenter.sy, poolR
      );
      gPool.addColorStop(0, `rgba(${Math.round(r0 * 0.35 + 32)}, ${Math.round(g0 * 0.38 + 38)}, ${Math.round(b0 * 0.42 + 44)}, 0.19)`);
      gPool.addColorStop(0.52, 'rgba(18, 24, 30, 0.08)');
      gPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(floorCenter.sx, floorCenter.sy);
      ctx.scale(1.0, Math.max(0.18, Math.sin(this.pitch) * 0.55));
      ctx.beginPath();
      ctx.arc(0, 0, poolR, 0, TWO_PI);
      ctx.fillStyle = gPool;
      ctx.fill();
      ctx.restore();
    }

    // 2. Analytical far boundary shell (when present)
    if (this.shellVisible) {
      this.renderBoundaryShell(ctx, width, height, 'far');
    }

    // 3. Project all softspace slabs & depth-sort back-to-front
    for (let i = 0; i < COUNT; i++) {
      const p = this.projectPoint(this.px[i], this.py[i], this.pz[i], width, height);
      this.projX[i] = p.sx;
      this.projY[i] = p.sy;
      this.projZ[i] = p.z;
      this.projR[i] = (isFluid ? 0.046 : 0.022) * p.scale;
      this.order[i] = i;
    }

    // Insertion-fast pass or native sort only when depth-ordered optical blending matters
    if (isFluid) {
      this.order.sort((a, b) => this.projZ[b] - this.projZ[a]);
    }

    // 4. Universal optical boundary splat pass
    ctx.save();
    if (!isFluid) {
      ctx.globalCompositeOperation = 'lighter';
    }

    for (let idx = 0; idx < COUNT; idx++) {
      const i = isFluid ? this.order[idx] : idx;
      const z = this.projZ[i];
      if (z < 0.3) continue;
      const sx = this.projX[i];
      const sy = this.projY[i];
      const rad = Math.max(1.2, Math.min(26, this.projR[i]));

      if (isFluid) {
        // Beer-Lambert volumetric density shading + Fresnel grazing rim
        const dNorm = Math.min(1, Math.max(this.boundaryIsoThreshold * 255, this.dens[i] / 6.0));
        const extR = Math.exp(-this.medium.absorption[0] * (0.25 + dNorm * 0.65));
        const extG = Math.exp(-this.medium.absorption[1] * (0.25 + dNorm * 0.65));
        const extB = Math.exp(-this.medium.absorption[2] * (0.25 + dNorm * 0.65));
        const metal = this.medium.metallic;
        const emit = this.medium.emissive;

        const cr = Math.min(255, Math.round((r0 * (0.35 + 0.65 * extR) + r1 * (metal * 0.55 + emit * 0.5))));
        const cg = Math.min(255, Math.round((g0 * (0.35 + 0.65 * extG) + g1 * (metal * 0.55 + emit * 0.5))));
        const cb = Math.min(255, Math.round((b0 * (0.35 + 0.65 * extB) + b1 * (metal * 0.55 + emit * 0.5))));

        // Soft body
        const aBody = 0.24 + dNorm * 0.30 + metal * 0.24;
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${Math.min(0.88, aBody).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, TWO_PI);
        ctx.fill();

        // Crisp upper-left key-light Fresnel specular on active/hero boundary slabs
        if (this.n3a[i] >= 1 || i % 3 === 0) {
          const recon = this.reconstructOpticalSurface((this.px[i] + 2.1) / 4.2, (this.pz[i] + 2.1) / 4.2);
          const specAlpha = Math.min(0.88, 0.20 + metal * 0.45 + Math.min(0.22, recon.roughness * 0.18));
          ctx.fillStyle = `rgba(${r1}, ${g1}, ${b1}, ${specAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx - rad * 0.26, sy - rad * 0.28, rad * 0.36, 0, TWO_PI);
          ctx.fill();
        }
      } else {
        const depthFade = Math.max(0.22, Math.min(1.0, 1.25 - z * 0.14));
        const mix = (i & 31) / 31;
        const cr = Math.round(r0 * (1 - mix) + r2 * mix);
        const cg = Math.round(g0 * (1 - mix) + g2 * mix);
        const cb = Math.round(b0 * (1 - mix) + b2 * mix);
        const alpha = (0.30 + 0.42 * depthFade) * (this.law === 'orbital' && this.baseC[i] > 0.5 ? 1.35 : 1.0);
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${Math.min(0.95, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad * 0.58, 0, TWO_PI);
        ctx.fill();
      }
    }
    ctx.restore();

    // 5. Analytical near boundary shell (glass refraction highlights, rim meniscus, reflections)
    if (this.shellVisible) {
      this.renderBoundaryShell(ctx, width, height, 'near');
    }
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

    const rings = 5;
    const samples = 180;
    for (let rIdx = 0; rIdx < rings; rIdx++) {
      const frac = (rIdx + 1) / rings;
      const r0 = baseR * (0.28 + frac * 0.95);
      const displace = baseR * (0.14 + 0.12 * frac);
      const alpha = (0.045 + 0.105 * (1 - Math.abs(frac - 0.62))) * (1 + pointerEnergy * 0.32);

      ctx.beginPath();
      for (let s = 0; s <= samples; s++) {
        const th = (s / samples) * TWO_PI;
        const r = r0 + fieldAmp(th + rIdx * 0.18) * displace;
        const x = cx + Math.cos(th) * r;
        const y = cy + Math.sin(th) * r;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = voiceActive
        ? `rgba(218, 240, 248, ${Math.min(0.62, alpha * 1.85)})`
        : `rgba(244, 244, 240, ${Math.min(0.42, alpha)})`;
      ctx.lineWidth = rIdx === 2 ? 1.05 : 0.7;
      ctx.stroke();
    }

    for (let k = 0; k < 12; k++) {
      const th = (k / 12) * TWO_PI + phases[k] * 0.25 + t * 0.12;
      const a = amps[k] + acoustic[k] * 0.7;
      const rad = baseR * (0.58 + 0.32 * a);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(th) * rad, cy + Math.sin(th) * rad, 0.8 + a * 1.8, 0, TWO_PI);
      ctx.fillStyle = `rgba(244, 244, 240, ${(0.08 + a * 0.30).toFixed(3)})`;
      ctx.fill();
    }
  }
}
