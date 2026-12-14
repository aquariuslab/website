// plato/softspaceWasmOptics.ts — pure softspace optical bridge (GPU-first WebGPU cavity + WASM-SIMD128 fallback)
//
// Prefers the VRAM-resident WebGPU WGSL optical compute cavity (`WebGpuOpticsCavity`, zero per-frame
// buffer allocation, zero RGBA D2H readback, INV-003 160 B HWM1-ORACLE boundary commits) whenever
// WebGPU is available, and falls back seamlessly to `/space/softspace_optics.wasm` parallel
// WASM-SIMD128 workers through the frame / band protocol of `softspace-optics-worker.js`:
//   1. every lane receives the frame inputs and prepares the scene once
//   2. the main thread hands out horizontal row bands as lanes finish (pipeline depth 2), centre
//      bands first, so performance-core lanes take more bands than efficiency-core lanes
//   3. a pixel is a pure function of the prepared frame and its (x, y), so any band partition and
//      any lane count assemble to identical bytes
// While the camera moves the pool renders at an interactive resolution; once the pose settles it
// refines progressively: first the 1:1 CSS-pixel plate, then the native device-pixel plate
// (Retina / 4K), each inside a measured per-frame time budget.

import type { CrystalHabit } from './crystalMorphology';
import type { BoundaryShellKind, DynamicsLaw, OpticalMediumSpec } from './compiler';
import {
  WebGpuOpticsCavity,
  isWebGpuOpticsAvailable,
  probeWebGpuOpticsDevice,
  type WgOpticsCanvasContext,
  type WgOpticsDevice,
} from './webgpuOpticsCavity';

const LAW_CODES: Record<DynamicsLaw, number> = {
  harmonic: 0,
  fluid: 1,
  wave: 2,
  membrane: 3,
  orbital: 4,
  helix: 5,
  lattice: 6,
  dipole: 7,
  vortex: 8,
  flock: 9,
  ballistic: 10,
  sculpture: 11,
};

const SHELL_CODES: Record<BoundaryShellKind, number> = {
  open: 0,
  tumbler: 1,
  goblet: 2,
  bowl: 3,
  flask: 4,
  sphere: 5,
  torus: 6,
  horizon: 7,
};

/** Uniform slot indices of `include/softspace_optics_wasm.h` (flat 64-float block). */
export const OPTICS_UNIFORM = {
  MODE: 0,
  WIDTH: 1,
  HEIGHT: 2,
  TIME: 3,
  YAW: 4,
  PITCH: 5,
  ZOOM: 6,
  COUNT: 7,
  LAW: 8,
  IOR: 9,
  METALLIC: 10,
  EMISSIVE: 11,
  ABS_R: 12,
  ABS_G: 13,
  ABS_B: 14,
  COHERENCE: 15,
  SPLAT_RAD: 16,
  HORIZON_RAD: 17,
  SHELL_VISIBLE: 18,
  SHELL_KIND: 19,
  SHELL_RBASE: 20,
  SHELL_RRIM: 21,
  SHELL_HEIGHT: 22,
  SHELL_BASE: 23,
  SHELL_WALL: 24,
  SHELL_ANGLE: 25,
  SHELL_LIFTY: 26,
  PAL0_R: 27,
  PAL1_R: 30,
  PAL2_R: 33,
  HABIT_SYM: 36,
  HABIT_RINGS: 37,
  HABIT_CHIRAL: 38,
  HABIT_SHARP: 39,
  HABIT_PHASE: 40,
  HABIT_IOR: 41,
  VOICE_ACTIVE: 42,
  POINTER_ENERGY: 43,
  DISPERSION: 44,
  ROUGHNESS: 45,
  IRIDESCENCE: 46,
  CAUSTIC_GAIN: 47,
  COUNT_SLOTS: 64,
} as const;


/** Bands in flight per lane: one rendering, one queued behind it. */
export const OPTICS_PIPELINE_DEPTH = 2;
export const OPTICS_MAX_PARCELS = 2048;

/** Dirty-input bitmask for zero-redundant-clone frame dispatch. */
export const OPTICS_DIRTY = {
  NONE: 0,
  UNIFORMS: 1,
  ENTITIES: 2,
  LATTICE: 4,
  HARMONICS: 8,
  ALL: 15,
} as const;

/** Reusable per-lane transferable ArrayBuffer ring (zero steady-state GC churn). */
export class OpticsTransferRing {
  private readonly pools: ArrayBuffer[][];
  private readonly maxPerLane: number;
  private recycledCount = 0;

  constructor(laneCount: number, maxPerLane = OPTICS_PIPELINE_DEPTH + 2) {
    this.maxPerLane = Math.max(1, maxPerLane);
    this.pools = Array.from({ length: Math.max(0, laneCount) }, () => []);
  }

  ensureLanes(laneCount: number): void {
    while (this.pools.length < laneCount) this.pools.push([]);
  }

  returnBuffer(lane: number, buf: ArrayBuffer | undefined): void {
    if (!buf || buf.byteLength <= 0 || lane < 0 || lane >= this.pools.length) return;
    const q = this.pools[lane];
    if (q.length >= this.maxPerLane) {
      let minIdx = 0;
      for (let i = 1; i < q.length; i++) {
        if (q[i].byteLength < q[minIdx].byteLength) minIdx = i;
      }
      if (q[minIdx].byteLength >= buf.byteLength) return;
      q[minIdx] = buf;
      return;
    }
    q.push(buf);
  }

  takeForLane(lane: number): ArrayBuffer | undefined {
    if (lane < 0 || lane >= this.pools.length) return undefined;
    const q = this.pools[lane];
    if (q.length === 0) return undefined;
    this.recycledCount++;
    return q.pop();
  }

  get totalRecycled(): number {
    return this.recycledCount;
  }

  clear(): void {
    for (const q of this.pools) q.length = 0;
  }
}

export interface OpticsSceneFingerprint {
  uniformsHash: number;
  entitiesHash: number;
  entitiesLen: number;
  latticeHash: number;
  latticeActive: boolean;
  harmonicsHash: number;
  harmonicsActive: boolean;
}

function hashU32Slice(u32: Uint32Array, len: number): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < len; i++) {
    h ^= u32[i];
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Computes a zero-allocation deterministic fingerprint of the current frame inputs and the
 * exact `dirtyMask` against `prev`, allowing settled refinement stages `1 -> 2` to skip
 * redundant `N*` structured-clones of `entities`/`lattice`/`harmonics` and redundant prepares.
 */
export function computeOpticsSceneDelta(
  prev: OpticsSceneFingerprint | null,
  uniforms: Float32Array,
  entities: Float32Array | null,
  lattice: Int32Array | null,
  harmonics: Float32Array | null
): { fingerprint: OpticsSceneFingerprint; dirtyMask: number; sceneContentChanged: boolean } {
  const u32Uniforms = new Uint32Array(uniforms.buffer, uniforms.byteOffset, uniforms.length);
  const uniformsHash = hashU32Slice(u32Uniforms, uniforms.length);
  const entitiesLen = entities ? entities.length : 0;
  const entitiesHash =
    entities && entitiesLen > 0
      ? hashU32Slice(new Uint32Array(entities.buffer, entities.byteOffset, entitiesLen), entitiesLen)
      : 0;
  const latticeActive = lattice !== null && lattice.length > 0;
  const latticeHash = latticeActive
    ? hashU32Slice(new Uint32Array(lattice.buffer, lattice.byteOffset, lattice.length), lattice.length)
    : 0;
  const harmonicsActive = harmonics !== null && harmonics.length > 0;
  const harmonicsHash = harmonicsActive
    ? hashU32Slice(new Uint32Array(harmonics.buffer, harmonics.byteOffset, harmonics.length), harmonics.length)
    : 0;

  const fingerprint: OpticsSceneFingerprint = {
    uniformsHash,
    entitiesHash,
    entitiesLen,
    latticeHash,
    latticeActive,
    harmonicsHash,
    harmonicsActive,
  };

  if (!prev) {
    return { fingerprint, dirtyMask: OPTICS_DIRTY.ALL, sceneContentChanged: true };
  }

  let dirtyMask = OPTICS_DIRTY.NONE;
  if (prev.uniformsHash !== uniformsHash) dirtyMask |= OPTICS_DIRTY.UNIFORMS;
  if (prev.entitiesHash !== entitiesHash || prev.entitiesLen !== entitiesLen) dirtyMask |= OPTICS_DIRTY.ENTITIES;
  if (prev.latticeHash !== latticeHash || prev.latticeActive !== latticeActive) dirtyMask |= OPTICS_DIRTY.LATTICE;
  if (prev.harmonicsHash !== harmonicsHash || prev.harmonicsActive !== harmonicsActive) {
    dirtyMask |= OPTICS_DIRTY.HARMONICS;
  }

  return {
    fingerprint,
    dirtyMask,
    sceneContentChanged: dirtyMask !== OPTICS_DIRTY.NONE,
  };
}

/** True when zero-copy SharedArrayBuffer optical slab transport is available. */
export function supportsSharedOpticsSlab(): boolean {
  return (
    typeof SharedArrayBuffer !== 'undefined' &&
    Boolean((globalThis as { crossOriginIsolated?: boolean }).crossOriginIsolated === true)
  );
}

/** Thin-film strength of organic / crystalline media (0 = plain dielectric). */
const MEDIUM_IRIDESCENCE: Record<string, number> = {
  oil: 0.85,
  ice: 0.34,
  plasma: 0.22,
  sand: 0.18,
  honey: 0.12,
  wine: 0.08,
};

export interface WasmOpticsFrameInput {
  mode: 0 | 1 | 2 | 3; // 0 = stillness lens, 1 = 3D vessel/matter, 2 = universal crystal field, 3 = Mode 3 EWA macro surfels (SSPL)
  width: number;
  height: number;
  time: number;
  yaw: number;
  pitch: number;
  zoom: number;
  count: number;
  law: DynamicsLaw;
  medium: OpticalMediumSpec;
  palette: [number, number, number][];
  shellKind: BoundaryShellKind;
  shellVisible: boolean;
  shellRBase: number;
  shellRRim: number;
  shellHeight: number;
  shellBase: number;
  shellWall: number;
  shellAngle: number;
  shellLiftY: number;
  coherence: number;
  splatRadius: number;
  emissiveBoost: number;
  horizonRadius: number;
  habit: CrystalHabit | null;
  voiceActive: boolean;
  pointerEnergy: number;
  px: Float32Array;
  py: Float32Array;
  pz: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  vz: Float32Array;
  latField: Int32Array;
  latMom: Int32Array;
  amps: Float64Array;
  phases: Float64Array;
  acoustic: Float64Array;
  crystalField96?: Float32Array | null;
  splatEntities?: Float32Array | null;
  splatBytes?: Uint8Array | null;
  splatCount?: number;
  qualityTier: 'kb-lite' | 'balanced' | 'photoreal' | '4k';
  isSettled: boolean;
}

/** The subset of a frame input that fills the uniform block. */
export type WasmOpticsUniformInput = Pick<
  WasmOpticsFrameInput,
  | 'mode' | 'time' | 'yaw' | 'pitch' | 'zoom' | 'count' | 'law' | 'medium' | 'palette'
  | 'shellKind' | 'shellVisible' | 'shellRBase' | 'shellRRim' | 'shellHeight' | 'shellBase'
  | 'shellWall' | 'shellAngle' | 'shellLiftY' | 'coherence' | 'splatRadius' | 'emissiveBoost'
  | 'horizonRadius' | 'habit' | 'voiceActive' | 'pointerEnergy'
>;

/**
 * Row bands of one frame, ordered centre-out (the subject sits near the centre, so the costly
 * bands start first and the pure #000000 bands near the frame edges fill the tail).
 */
export function planOpticsBands(height: number): { rows: number; bands: Array<[number, number]> } {
  const h = Math.max(1, Math.floor(height));
  const rows = Math.max(8, Math.min(32, Math.ceil(h / 60)));
  const bands: Array<[number, number]> = [];
  for (let y = 0; y < h; y += rows) bands.push([y, Math.min(h, y + rows)]);
  const mid = h * 0.52;
  bands.sort((a, b) => Math.abs((a[0] + a[1]) * 0.5 - mid) - Math.abs((b[0] + b[1]) * 0.5 - mid));
  return { rows, bands };
}

/** Thin-film iridescence strength (slot 46) from the medium, the law and the crystal habit. */
export function opticsIridescence(input: Pick<WasmOpticsUniformInput, 'mode' | 'law' | 'medium' | 'habit'>): number {
  if (input.mode === 0) {
    const sharp = input.habit ? input.habit.facetSharpness : 0.45;
    return Math.max(0, Math.min(1, 0.18 + 0.4 * sharp));
  }
  let v = MEDIUM_IRIDESCENCE[input.medium.id] ?? 0;
  if (input.law === 'lattice' || input.law === 'sculpture') v += 0.3;
  return Math.max(0, Math.min(1, v));
}

/** Fills the flat 64-float uniform block (layout of `include/softspace_optics_wasm.h`). */
export function packOpticsUniforms(u: Float32Array, rw: number, rh: number, input: WasmOpticsUniformInput): void {
  u.fill(0);
  const habit = input.habit;
  const [p0, p1, p2] = input.palette;
  const optEvo = habit?.opticalEvolution;

  u[0] = input.mode;
  u[1] = rw;
  u[2] = rh;
  u[3] = input.time;
  u[4] = input.yaw;
  u[5] = input.pitch;
  u[6] = input.zoom;
  u[7] = Math.min(OPTICS_MAX_PARCELS, input.count);
  u[8] = LAW_CODES[input.law] ?? 0;
  u[9] = input.medium.ior;
  u[10] = input.medium.metallic;
  u[11] = Math.min(1, input.medium.emissive + input.emissiveBoost);
  u[12] = input.medium.absorption[0];
  u[13] = input.medium.absorption[1];
  u[14] = input.medium.absorption[2];
  u[15] = Math.min(1, input.coherence * (optEvo ? optEvo.coherenceGain : 1.0));
  u[16] = input.splatRadius;
  u[17] = input.horizonRadius;
  u[18] = input.shellVisible ? 1 : 0;
  u[19] = SHELL_CODES[input.shellKind] ?? 0;
  u[20] = input.shellRBase;
  u[21] = input.shellRRim;
  u[22] = input.shellHeight;
  u[23] = input.shellBase;
  u[24] = input.shellWall;
  u[25] = input.shellAngle;
  u[26] = input.shellLiftY;
  u[27] = p0[0]; u[28] = p0[1]; u[29] = p0[2];
  u[30] = p1[0]; u[31] = p1[1]; u[32] = p1[2];
  u[33] = p2[0]; u[34] = p2[1]; u[35] = p2[2];
  u[36] = habit ? habit.symmetryOrder : 12;
  u[37] = habit ? habit.ringCount : 6;
  u[38] = habit ? habit.chirality : 1;
  u[39] = habit ? habit.facetSharpness : 0.45;
  u[40] = habit ? habit.phaseAngleRad : 0;
  u[41] = habit ? habit.dispersionIor : 1.62;
  u[42] = input.voiceActive ? 1 : 0;
  u[43] = input.pointerEnergy;
  u[44] = optEvo ? optEvo.dispersionStrength : 0.018;
  u[45] = optEvo ? optEvo.surfaceRoughness : 0.035;
  u[46] = opticsIridescence(input);
  u[47] = optEvo ? Math.max(0.8, Math.min(1.35, optEvo.causticSharpness)) : 1.0;


}

export type OpticsQualityTier = 'kb-lite' | 'balanced' | 'photoreal' | '4k';

export interface OpticsResolutionChoice {
  rw: number;
  rh: number;
  /** 0 = interactive, 1 = settled 1:1 CSS-pixel plate, 2 = settled native device-pixel plate */
  stage: 0 | 1 | 2;
}

/** Per-frame time budget of a settled refinement plate (the scene keeps animating at ~12 Hz). */
export const OPTICS_SETTLED_BUDGET_MS = 55;

/**
 * Target plate size.
 *   moving           → interactive resolution steered by the measured frame time
 *   settled, stage 1 → 1:1 CSS pixels
 *   settled, stage 2 → native device pixels (Retina / 4K), bounded by the tier ceiling and by the
 *                      measured throughput (`msPerMegapixel`) so one plate stays inside the budget
 */
export function chooseOpticsResolution(
  viewW: number,
  viewH: number,
  tier: OpticsQualityTier,
  settledStage: 0 | 1 | 2,
  avgFrameMs: number,
  devicePixelRatio: number,
  msPerMegapixel: number
): OpticsResolutionChoice {
  const aspect = Math.max(0.4, Math.min(3.0, viewW / Math.max(1, viewH)));
  const sized = (rw: number, stage: 0 | 1 | 2): OpticsResolutionChoice => {
    const w = Math.max(160, Math.round(rw));
    return { rw: w, rh: Math.max(90, Math.round(w / aspect)), stage };
  };
  if (tier === 'kb-lite') return sized(320, 0);

  if (settledStage === 0) {
    // Interactive motion: hold the pool near one display refresh
    const speedScale = avgFrameMs > 28 ? 0.78 : avgFrameMs < 14 ? 1.12 : 1.0;
    const baseW = tier === '4k' ? 760 : tier === 'photoreal' ? 640 : 480;
    return sized(Math.max(360, Math.min(960, baseW * speedScale)), 0);
  }

  const cssCeil = tier === 'balanced' ? 1280 : 1920;
  const cssW = Math.max(640, Math.min(cssCeil, viewW));
  if (settledStage === 1) return sized(cssW, 1);

  const dpr = Math.max(1, Math.min(3, devicePixelRatio || 1));
  const nativeCeil = tier === '4k' ? 3840 : tier === 'photoreal' ? 2880 : 1920;
  let nativeW = Math.max(cssW, Math.min(nativeCeil, viewW * dpr));
  if (msPerMegapixel > 0) {
    // Largest plate whose predicted time fits the settled budget (never below the CSS plate)
    const budgetMp = OPTICS_SETTLED_BUDGET_MS / msPerMegapixel;
    const fitW = Math.sqrt(budgetMp * 1e6 * aspect);
    nativeW = Math.max(cssW, Math.min(nativeW, fitW));
  }
  return sized(nativeW, 2);
}

interface LaneMessage {
  type: string;
  frameId?: number;
  workerId?: number;
  y0?: number;
  y1?: number;
  width?: number;
  void?: boolean;
  stale?: boolean;
  shared?: boolean;
  prepareMs?: number;
  prepareSkipped?: boolean;
  byteLength?: number;
  buffer?: ArrayBuffer;
}

export type SoftspaceOpticsBackend = 'webgpu-cavity' | 'wasm-simd' | 'uninitialized';

export interface SoftspaceOpticsPoolOptions {
  /** Prefer GPU-resident WebGPU WGSL optical compute cavity when available (default: true). */
  preferWebGpu?: boolean;
  /** Optional pre-acquired WebGPU device (shared runtime or test harness). */
  webgpuDevice?: WgOpticsDevice | null;
  /** Optional WebGPU canvas presentation context for zero-copy VRAM scanout. */
  webgpuCanvasContext?: WgOpticsCanvasContext | null;
  /** Optional canvas element backing `webgpuCanvasContext`. */
  webgpuCanvas?: HTMLCanvasElement | null;
  /** Initial GPU plate width capacity (default: 1920). */
  maxGpuWidth?: number;
  /** Initial GPU plate height capacity (default: 1080). */
  maxGpuHeight?: number;
  /** Skip spawning WASM workers (useful in headless unit tests). */
  disableWasmWorkers?: boolean;
}

export class SoftspaceWasmOpticsPool {
  private readonly preferWebGpu: boolean;
  private readonly disableWasmWorkers: boolean;
  private gpuCavity: WebGpuOpticsCavity | null = null;
  private gpuCanvas: HTMLCanvasElement | null = null;
  private gpuFailed = false;
  private wasmBootStarted = false;
  private disposed = false;

  private workers: Worker[] = [];
  private readyCount = 0;
  private initialized = false;
  private failed = false;

  // Double-buffered offscreen presentation canvas (zero flicker)
  private presentCanvas: HTMLCanvasElement | null = null;
  private presentCtx: CanvasRenderingContext2D | null = null;
  private presentW = 0;
  private presentH = 0;
  private hasCompletedFrame = false;

  // In-flight frame assembly state (frame / band protocol)
  private frameSeq = 0;
  private activeFrameId = 0;
  private activeW = 0;
  private activeH = 0;
  private activeStage: 0 | 1 | 2 = 0;
  private activeUsesShared = false;
  private frameInFlight = false;
  private bandQueue: Array<[number, number]> = [];
  private bandCursor = 0;
  private bandsDone = 0;
  private assembleImg: ImageData | null = null;
  private assemble32: Uint32Array | null = null;
  private sharedRgba: SharedArrayBuffer | null = null;
  private sharedRgbaView: Uint8ClampedArray | null = null;
  private sharedRgba32: Uint32Array | null = null;
  private readonly transferRing = new OpticsTransferRing(0);
  private lastDispatchMs = 0;
  private avgFrameMs = 16.0;
  private msPerMegapixel = 0;
  private slowestPrepareMs = 0;
  private framePrepareMs = 0;

  // Settle refinement & scene-input generation state (eliminates redundant clones & prepares)
  private lastPoseKey = '';
  private lastTickKey = '';
  private settledStage: 0 | 1 | 2 = 0;
  private tickRendered = false;
  private lastFingerprint: OpticsSceneFingerprint | null = null;
  private sceneGen = 0;
  private lastDispatchedW = 0;
  private lastDispatchedH = 0;
  private lastSplatBytes: Uint8Array | null = null;

  // Reusable flat typed arrays (zero per-frame heap churn)
  private readonly uniforms = new Float32Array(OPTICS_UNIFORM.COUNT_SLOTS);
  private readonly entities = new Float32Array(OPTICS_MAX_PARCELS * 6);
  private readonly lattice = new Int32Array(2048);
  private readonly harmonics = new Float32Array(96);

  constructor(options?: SoftspaceOpticsPoolOptions) {
    this.preferWebGpu = options?.preferWebGpu !== false;
    this.disableWasmWorkers = Boolean(options?.disableWasmWorkers);

    if (this.preferWebGpu && options?.webgpuDevice) {
      try {
        this.gpuCavity = new WebGpuOpticsCavity({
          device: options.webgpuDevice,
          canvasContext: options.webgpuCanvasContext ?? null,
          maxWidth: options.maxGpuWidth,
          maxHeight: options.maxGpuHeight,
          onDeviceLost: () => this.handleGpuFallback(),
        });
        this.gpuCanvas = options.webgpuCanvas ?? null;
      } catch {
        this.handleGpuFallback();
      }
      return;
    }

    if (this.preferWebGpu && typeof window !== 'undefined' && isWebGpuOpticsAvailable()) {
      void this.bootWebGpu(options?.maxGpuWidth, options?.maxGpuHeight);
      // Boot parallel WASM-SIMD128 lanes alongside WebGPU so Mode 1 (5-piece glass vessel,
      // liquid free surface, capillary meniscus, Cauchy photon caustics) always runs on the
      // full photorealistic softspace_optics.wasm raytracer while Modes 0/2/3 run GPU-first.
      if (!this.disableWasmWorkers) {
        this.startWasmFallback();
      }
      return;
    }

    this.gpuFailed = true;
    this.startWasmFallback();
  }

  private startWasmFallback(): void {
    if (this.wasmBootStarted || this.disposed) return;
    this.wasmBootStarted = true;
    if (
      !this.disableWasmWorkers &&
      typeof window !== 'undefined' &&
      typeof Worker !== 'undefined' &&
      typeof WebAssembly !== 'undefined'
    ) {
      void this.boot();
    } else {
      this.failed = true;
    }
  }

  private handleGpuFallback(): void {
    this.gpuFailed = true;
    if (this.gpuCavity) {
      this.gpuCavity.dispose();
      this.gpuCavity = null;
    }
    this.gpuCanvas = null;
    this.startWasmFallback();
  }

  private async bootWebGpu(maxW?: number, maxH?: number): Promise<void> {
    try {
      const probe = await probeWebGpuOpticsDevice();
      if (this.disposed) {
        probe.device?.destroy?.();
        return;
      }
      if (!probe.available || !probe.device) {
        this.handleGpuFallback();
        return;
      }
      let canvas: HTMLCanvasElement | null = null;
      let canvasContext: WgOpticsCanvasContext | null = null;
      if (typeof document !== 'undefined') {
        canvas = document.createElement('canvas');
        const rawCtx = canvas.getContext('webgpu') as unknown as WgOpticsCanvasContext | null;
        if (!rawCtx) {
          probe.device.destroy?.();
          this.handleGpuFallback();
          return;
        }
        canvasContext = rawCtx;
      }
      try {
        this.gpuCavity = new WebGpuOpticsCavity({
          device: probe.device,
          canvasContext,
          canvasFormat: probe.preferredCanvasFormat,
          adapterName: probe.adapterName,
          isFallbackAdapter: probe.isFallbackAdapter,
          maxWidth: maxW,
          maxHeight: maxH,
          onDeviceLost: () => this.handleGpuFallback(),
        });
      } catch (err) {
        probe.device.destroy?.();
        throw err;
      }
      this.gpuCanvas = canvas;
    } catch {
      this.handleGpuFallback();
    }
  }

  get activeBackend(): SoftspaceOpticsBackend {
    if (this.gpuCavity && this.gpuCavity.isReady && !this.gpuFailed) return 'webgpu-cavity';
    if (this.initialized && this.readyCount > 0 && this.readyCount === this.workers.length && !this.failed) {
      return 'wasm-simd';
    }
    return 'uninitialized';
  }

  get webgpuCavity(): WebGpuOpticsCavity | null {
    return this.gpuCavity;
  }

  get isWasmReady(): boolean {
    return this.initialized && this.readyCount > 0 && this.readyCount === this.workers.length && !this.failed;
  }

  get isReady(): boolean {
    if (this.gpuCavity && this.gpuCavity.isReady && !this.gpuFailed) return true;
    return this.isWasmReady;
  }

  get hasFrame(): boolean {
    if (this.gpuCavity && this.gpuCavity.isReady && !this.gpuFailed && this.gpuCavity.dispatchedFrames > 0) {
      return true;
    }
    return this.hasCompletedFrame && this.presentCanvas !== null;
  }

  get lastFrameMs(): number {
    return this.avgFrameMs;
  }

  /** Slowest lane's scene preparation time of the last completed frame (ms). */
  get lastPrepareMs(): number {
    return this.slowestPrepareMs;
  }

  /** Refinement stage of the plate on screen: 0 interactive, 1 CSS-pixel, 2 native device-pixel. */
  get presentedStage(): 0 | 1 | 2 {
    return this.activeStage;
  }

  /** Frames handed to the lanes so far. */
  get dispatchedFrames(): number {
    return this.frameSeq;
  }

  private async boot(): Promise<void> {
    try {
      const resp = await fetch('/space/softspace_optics.wasm', { cache: 'default' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const bytes = await resp.arrayBuffer();
      const mod = await WebAssembly.compile(bytes);
      if (this.disposed) return;

      const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 4;
      const numWorkers = Math.max(2, Math.min(6, cores >= 8 ? 6 : cores >= 4 ? 4 : 2));
      this.transferRing.ensureLanes(numWorkers);

      for (let i = 0; i < numWorkers; i++) {
        const w = new Worker('/space/softspace-optics-worker.js');
        w.onmessage = (ev) => this.handleWorkerMessage(ev.data as LaneMessage);
        w.onerror = () => {
          this.failed = true;
        };
        w.postMessage({ type: 'init', workerId: i, module: mod });
        this.workers.push(w);
      }
      this.initialized = true;
    } catch {
      this.failed = true;
    }
  }

  private ensureSharedSlab(byteLength: number): SharedArrayBuffer | null {
    if (!supportsSharedOpticsSlab() || byteLength <= 0) return null;
    if (!this.sharedRgba || this.sharedRgba.byteLength < byteLength) {
      this.sharedRgba = new SharedArrayBuffer(byteLength);
      this.sharedRgbaView = new Uint8ClampedArray(this.sharedRgba);
      this.sharedRgba32 = new Uint32Array(this.sharedRgba);
    }
    return this.sharedRgba;
  }

  private ensurePresentCanvas(w: number, h: number): boolean {
    if (typeof document === 'undefined') return false;
    if (!this.presentCanvas) {
      this.presentCanvas = document.createElement('canvas');
      this.presentCtx = this.presentCanvas.getContext('2d', { alpha: false });
    }
    if (!this.presentCanvas || !this.presentCtx) return false;
    if (this.presentW !== w || this.presentH !== h) {
      this.presentCanvas.width = w;
      this.presentCanvas.height = h;
      this.presentW = w;
      this.presentH = h;
    }
    return true;
  }

  private handOutBand(lane: number): void {
    if (this.bandCursor >= this.bandQueue.length) return;
    const [y0, y1] = this.bandQueue[this.bandCursor++];
    const recycleBuffer = this.activeUsesShared ? undefined : this.transferRing.takeForLane(lane);
    if (recycleBuffer) {
      this.workers[lane].postMessage(
        { type: 'band', frameId: this.activeFrameId, y0, y1, recycleBuffer },
        [recycleBuffer]
      );
    } else {
      this.workers[lane].postMessage({ type: 'band', frameId: this.activeFrameId, y0, y1 });
    }
  }

  private handleWorkerMessage(msg: LaneMessage): void {
    if (!msg) return;
    if (msg.type === 'ready') {
      this.readyCount++;
      return;
    }
    if (msg.type === 'error') {
      this.failed = true;
      return;
    }
    const lane = typeof msg.workerId === 'number' ? msg.workerId : -1;
    if (msg.frameId !== this.activeFrameId || !this.frameInFlight) {
      if (msg.buffer && lane >= 0) this.transferRing.returnBuffer(lane, msg.buffer);
      return;
    }
    if (msg.type === 'prepared') {
      if ((msg.prepareMs ?? 0) > this.framePrepareMs) this.framePrepareMs = msg.prepareMs ?? 0;
      return;
    }
    if (msg.type !== 'strip' || msg.stale || !this.assembleImg || !this.assemble32) {
      if (msg.buffer && lane >= 0) this.transferRing.returnBuffer(lane, msg.buffer);
      return;
    }

    const y0 = msg.y0 ?? 0;
    const y1 = msg.y1 ?? y0;
    const w = this.activeW;
    const expectedBytes = (y1 - y0) * w * 4;
    if (!msg.shared) {
      const stripBytes = msg.byteLength ?? (msg.buffer ? msg.buffer.byteLength : 0);
      if (msg.buffer && stripBytes === expectedBytes && msg.buffer.byteLength >= expectedBytes) {
        this.assembleImg.data.set(new Uint8ClampedArray(msg.buffer, 0, expectedBytes), y0 * w * 4);
        if (lane >= 0) this.transferRing.returnBuffer(lane, msg.buffer);
      } else {
        if (msg.buffer && lane >= 0) this.transferRing.returnBuffer(lane, msg.buffer);
        // Pure #000000 band (clear shared slab too when active so end-of-frame copy has zero stale pixels)
        if (this.activeUsesShared && this.sharedRgba32 && y1 * w <= this.sharedRgba32.length) {
          this.sharedRgba32.fill(0xff000000, y0 * w, y1 * w);
        } else {
          this.assemble32.fill(0xff000000, y0 * w, y1 * w);
        }
      }
    }
    this.bandsDone++;

    if (this.bandsDone >= this.bandQueue.length) {
      this.frameInFlight = false;
      if (this.activeUsesShared && this.sharedRgbaView) {
        this.assembleImg.data.set(this.sharedRgbaView.subarray(0, this.activeW * this.activeH * 4));
      }
      const dt = performance.now() - this.lastDispatchMs;
      this.avgFrameMs = this.avgFrameMs * 0.8 + dt * 0.2;
      const mp = (this.activeW * this.activeH) / 1e6;
      if (mp > 0.05) {
        const perMp = dt / mp;
        this.msPerMegapixel = this.msPerMegapixel > 0 ? this.msPerMegapixel * 0.7 + perMp * 0.3 : perMp;
      }
      this.slowestPrepareMs = this.framePrepareMs;
      if (this.ensurePresentCanvas(this.activeW, this.activeH) && this.presentCtx) {
        this.presentCtx.putImageData(this.assembleImg, 0, 0);
        this.hasCompletedFrame = true;
      }
      return;
    }
    if (lane >= 0 && lane < this.workers.length) {
      this.handOutBand(lane);
    }
  }

  /**
   * Dispatches a fresh frame and blits the latest completed plate onto `ctx`.
   * Modes 0, 2, and 3 run GPU-first on `WebGpuOpticsCavity` (>44 dB parity with WASM);
   * Mode 1 (5-piece glass vessel, liquid free surface, capillary meniscus, Cauchy photon caustics)
   * routes directly to the full photorealistic `softspace_optics.wasm` raytracer unless WASM
   * workers are explicitly disabled for unit-test GPU harness verification.
   */
  renderOrBlit(ctx: CanvasRenderingContext2D, input: WasmOpticsFrameInput): boolean {
    const canUseWebGpu = Boolean(this.gpuCavity && this.gpuCavity.isReady && !this.gpuFailed);
    if (canUseWebGpu && (input.mode !== 1 || this.disableWasmWorkers)) {
      return this.renderOrBlitWebGpu(ctx, input);
    }
    if (!this.wasmBootStarted && !this.disableWasmWorkers) {
      this.startWasmFallback();
    }
    if (!this.isWasmReady) return false;

    // Camera / scene pose (settle detection) and the 12 Hz animation tick while settled
    const poseKey = `${input.mode}|${input.law}|${input.yaw.toFixed(3)}|${input.pitch.toFixed(3)}|${input.zoom.toFixed(3)}|${input.shellAngle.toFixed(3)}|${input.width}x${input.height}`;
    const tickKey = `${poseKey}|${Math.floor(input.time * 12)}`;
    const poseChanged = poseKey !== this.lastPoseKey;
    if (poseChanged) {
      this.lastPoseKey = poseKey;
      this.settledStage = 0;
    }
    if (tickKey !== this.lastTickKey) {
      this.lastTickKey = tickKey;
      this.tickRendered = false;
    }

    // A settled refinement plate in flight yields to fresh motion
    if (this.frameInFlight && poseChanged && this.activeStage > 0) {
      this.frameInFlight = false;
    }

    if (!this.frameInFlight) {
      const settled = input.isSettled && !poseChanged;
      if (!settled) {
        this.settledStage = 0;
        this.dispatchFrame(input, 0);
      } else if (!this.tickRendered || this.settledStage < 2) {
        // First settled plate at 1:1 CSS pixels, every later one at native device pixels
        const stage: 1 | 2 = this.settledStage === 0 ? 1 : 2;
        this.settledStage = stage;
        this.tickRendered = true;
        this.dispatchFrame(input, stage);
      }
    }

    if (this.hasCompletedFrame && this.presentCanvas) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.presentCanvas, 0, 0, input.width, input.height);
      ctx.restore();
      return true;
    }
    return false;
  }

  private packFrameInputs(
    rw: number,
    rh: number,
    input: WasmOpticsFrameInput
  ): {
    uniforms: Float32Array;
    activeEntities: Float32Array | null;
    activeLattice: Int32Array | null;
    activeHarmonics: Float32Array | null;
  } {
    const u = this.uniforms;
    packOpticsUniforms(u, rw, rh, input);

    const count = Math.min(OPTICS_MAX_PARCELS, input.count);
    const eSlice = this.entities.subarray(0, count * 6);
    if (input.mode === 1) {
      for (let i = 0; i < count; i++) {
        const o = i * 6;
        eSlice[o] = input.px[i];
        eSlice[o + 1] = input.py[i];
        eSlice[o + 2] = input.pz[i];
        eSlice[o + 3] = input.vx[i];
        eSlice[o + 4] = input.vy[i];
        eSlice[o + 5] = input.vz[i];
      }
      if (input.law === 'wave') {
        this.lattice.set(input.latField, 0);
        this.lattice.set(input.latMom, 1024);
      }
    } else if (input.mode === 3) {
      u[7] = input.splatCount ?? (input.splatEntities ? Math.floor(input.splatEntities.length / 16) : 0);
    } else if (input.mode === 2 && input.crystalField96) {
      this.harmonics.set(input.crystalField96.subarray(0, 96));
    } else {
      for (let k = 0; k < 32; k++) {
        this.harmonics[k] = input.amps[k] || 0;
        this.harmonics[32 + k] = input.phases[k] || 0;
        this.harmonics[64 + k] = input.acoustic[k] || 0;
      }
    }

    return {
      uniforms: u,
      activeEntities: input.mode === 1 ? eSlice : input.mode === 3 ? (input.splatEntities ?? null) : null,
      activeLattice: input.mode === 1 && input.law === 'wave' ? this.lattice : null,
      activeHarmonics: input.mode === 0 || input.mode === 2 ? this.harmonics : null,
    };
  }

  private renderOrBlitWebGpu(ctx: CanvasRenderingContext2D, input: WasmOpticsFrameInput): boolean {
    const cavity = this.gpuCavity;
    if (!cavity || !cavity.isReady) return false;

    const poseKey = `${input.mode}|${input.law}|${input.yaw.toFixed(3)}|${input.pitch.toFixed(3)}|${input.zoom.toFixed(3)}|${input.shellAngle.toFixed(3)}|${input.width}x${input.height}`;
    const tickKey = `${poseKey}|${Math.floor(input.time * 12)}`;
    const poseChanged = poseKey !== this.lastPoseKey;
    if (poseChanged) {
      this.lastPoseKey = poseKey;
      this.settledStage = 0;
    }
    if (tickKey !== this.lastTickKey) {
      this.lastTickKey = tickKey;
      this.tickRendered = false;
    }

    const settled = input.isSettled && !poseChanged;
    let shouldDispatch = false;
    let stage: 0 | 1 | 2 = this.settledStage;
    if (!settled) {
      this.settledStage = 0;
      stage = 0;
      shouldDispatch = true;
    } else if (!this.tickRendered || this.settledStage < 2) {
      stage = this.settledStage === 0 ? 1 : 2;
      this.settledStage = stage;
      this.tickRendered = true;
      shouldDispatch = true;
    }

    if (shouldDispatch) {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      const { rw, rh } = chooseOpticsResolution(
        input.width,
        input.height,
        input.qualityTier,
        stage,
        this.avgFrameMs,
        dpr,
        this.msPerMegapixel
      );
      const { uniforms, activeEntities, activeLattice, activeHarmonics } = this.packFrameInputs(rw, rh, input);
      const delta = computeOpticsSceneDelta(
        this.lastFingerprint,
        uniforms,
        activeEntities,
        activeLattice,
        activeHarmonics
      );

      if (
        !(
          stage === 2 &&
          !delta.sceneContentChanged &&
          rw === this.lastDispatchedW &&
          rh === this.lastDispatchedH &&
          cavity.dispatchedFrames > 0
        )
      ) {
        if (delta.sceneContentChanged) {
          this.sceneGen++;
          this.lastFingerprint = delta.fingerprint;
        }
        this.lastDispatchedW = rw;
        this.lastDispatchedH = rh;
        if (this.gpuCanvas && (this.gpuCanvas.width !== rw || this.gpuCanvas.height !== rh)) {
          this.gpuCanvas.width = rw;
          this.gpuCanvas.height = rh;
        }
        try {
          const receipt = cavity.dispatchFrame({
            width: rw,
            height: rh,
            mode: input.mode,
            stage,
            sceneGen: this.sceneGen,
            dirtyMask: delta.dirtyMask,
            uniforms,
            entities: activeEntities,
            lattice: activeLattice,
            harmonics: activeHarmonics,
            presentToCanvas: true,
          });
          this.frameSeq = receipt.frameTick;
          this.activeW = rw;
          this.activeH = rh;
          this.activeStage = stage;
          this.slowestPrepareMs = 0;
          this.avgFrameMs = this.avgFrameMs * 0.8 + receipt.dispatchMs * 0.2;
        } catch {
          this.handleGpuFallback();
          return false;
        }
      } else {
        this.activeStage = 2;
        this.slowestPrepareMs = 0;
      }
    }

    if (this.gpuCanvas && cavity.dispatchedFrames > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.gpuCanvas, 0, 0, input.width, input.height);
      ctx.restore();
      return true;
    }
    return cavity.dispatchedFrames > 0;
  }

  private dispatchFrame(input: WasmOpticsFrameInput, stage: 0 | 1 | 2): void {
    const nWorkers = this.workers.length;
    if (nWorkers === 0) return;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const { rw, rh } = chooseOpticsResolution(
      input.width,
      input.height,
      input.qualityTier,
      stage,
      this.avgFrameMs,
      dpr,
      this.msPerMegapixel
    );

    const { uniforms: u, activeEntities, activeLattice, activeHarmonics } = this.packFrameInputs(rw, rh, input);
    const delta = computeOpticsSceneDelta(
      this.lastFingerprint,
      u,
      activeEntities,
      activeLattice,
      activeHarmonics
    );

    const splatChanged = input.mode === 3 && Boolean(input.splatBytes) && input.splatBytes !== this.lastSplatBytes;
    const sendSplatBytes = splatChanged ? input.splatBytes! : null;
    if (splatChanged) {
      this.lastSplatBytes = input.splatBytes ?? null;
    }

    // If stage 1 -> 2 resolves to identical dimensions and identical scene inputs, the
    // already-presented plate is bit-exact: skip N* structured-clones and N* prepares.
    if (
      stage === 2 &&
      !delta.sceneContentChanged &&
      !splatChanged &&
      rw === this.lastDispatchedW &&
      rh === this.lastDispatchedH &&
      this.hasCompletedFrame
    ) {
      this.activeStage = 2;
      this.slowestPrepareMs = 0;
      return;
    }

    if (delta.sceneContentChanged || splatChanged) {
      this.sceneGen++;
      this.lastFingerprint = delta.fingerprint;
    }
    const skipPrepare =
      !delta.sceneContentChanged && !splatChanged && rw === this.lastDispatchedW && rh === this.lastDispatchedH;
    this.lastDispatchedW = rw;
    this.lastDispatchedH = rh;

    if (!this.assembleImg || this.assembleImg.width !== rw || this.assembleImg.height !== rh) {
      this.assembleImg = new ImageData(rw, rh);
      this.assemble32 = new Uint32Array(this.assembleImg.data.buffer);
    }

    const sharedRgba = this.ensureSharedSlab(rw * rh * 4);
    const plan = planOpticsBands(rh);
    this.activeFrameId = ++this.frameSeq;
    this.activeW = rw;
    this.activeH = rh;
    this.activeStage = stage;
    this.activeUsesShared = sharedRgba !== null;
    this.bandQueue = plan.bands;
    this.bandCursor = 0;
    this.bandsDone = 0;
    this.framePrepareMs = 0;
    this.frameInFlight = true;
    this.lastDispatchMs = performance.now();

    const dirtyMask = delta.dirtyMask;
    const sendEntities = input.mode === 1 && (dirtyMask & OPTICS_DIRTY.ENTITIES) !== 0 ? activeEntities : null;
    const sendLattice = (dirtyMask & OPTICS_DIRTY.LATTICE) !== 0 ? activeLattice : null;
    const sendHarmonics = (dirtyMask & OPTICS_DIRTY.HARMONICS) !== 0 ? activeHarmonics : null;

    for (let i = 0; i < nWorkers; i++) {
      const recycleBuffer = this.activeUsesShared ? undefined : this.transferRing.takeForLane(i);
      const payload = {
        type: 'frame',
        frameId: this.activeFrameId,
        width: rw,
        height: rh,
        maxBandRows: plan.rows,
        sceneGen: this.sceneGen,
        dirtyMask,
        skipPrepare,
        sharedRgba,
        uniforms: (dirtyMask & OPTICS_DIRTY.UNIFORMS) !== 0 || splatChanged ? u : null,
        entities: sendEntities,
        lattice: sendLattice,
        harmonics: sendHarmonics,
        ...(sendSplatBytes ? { splatBytes: sendSplatBytes } : {}),
        ...(recycleBuffer ? { recycleBuffer } : {}),
      };
      if (recycleBuffer) {
        this.workers[i].postMessage(payload, [recycleBuffer]);
      } else {
        this.workers[i].postMessage(payload);
      }
    }
    for (let depth = 0; depth < OPTICS_PIPELINE_DEPTH; depth++) {
      for (let i = 0; i < nWorkers; i++) this.handOutBand(i);
    }
  }

  dispose(): void {
    this.disposed = true;
    if (this.gpuCavity) {
      this.gpuCavity.dispose();
      this.gpuCavity = null;
    }
    this.gpuCanvas = null;
    for (const w of this.workers) {
      w.terminate();
    }
    this.workers = [];
    this.readyCount = 0;
    this.frameInFlight = false;
    this.transferRing.clear();
    this.sharedRgba = null;
    this.sharedRgbaView = null;
    this.sharedRgba32 = null;
    this.lastFingerprint = null;
  }
}
