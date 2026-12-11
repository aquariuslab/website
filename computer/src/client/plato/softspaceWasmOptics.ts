// plato/softspaceWasmOptics.ts — Pure Native Softspace Parallel WASM-SIMD128 Optical Bridge
//
// Zero GPU offload. Zero WebGL2/WebGPU dependencies.
// Compiles `/space/softspace_optics.wasm` once, fans horizontal scanline strips across parallel
// Web Workers running the exact same freestanding C11 Softspace boundary raytracer as
// `libaquarius.dylib`, and progressively refines from snappy interactive resolution up to crisp
// 1:1 native Retina / 4K photographic glass & matter whenever the camera settles.

import type { CrystalHabit } from './crystalMorphology';
import type { BoundaryShellKind, DynamicsLaw, OpticalMediumSpec } from './compiler';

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

export interface WasmOpticsFrameInput {
  mode: 0 | 1; // 0 = sovereign stillness crystal lens, 1 = 3D physical world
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
  qualityTier: 'kb-lite' | 'balanced' | 'photoreal' | '4k';
  isSettled: boolean;
}

export class SoftspaceWasmOpticsPool {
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

  // In-flight parallel frame assembly state
  private frameSeq = 0;
  private activeFrameId = 0;
  private activeW = 0;
  private activeH = 0;
  private pendingStrips = 0;
  private assembleImg: ImageData | null = null;
  private lastDispatchMs = 0;
  private avgFrameMs = 16.0;
  private lastRefinedKey = '';
  private settledRenderDone = false;

  // Reusable flat typed arrays (zero per-frame heap churn)
  private readonly uniforms = new Float32Array(64);
  private readonly entities = new Float32Array(2048 * 6);
  private readonly lattice = new Int32Array(2048);
  private readonly harmonics = new Float32Array(96);

  constructor() {
    if (typeof window !== 'undefined' && typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined') {
      void this.boot();
    } else {
      this.failed = true;
    }
  }

  get isReady(): boolean {
    return this.initialized && this.readyCount > 0 && !this.failed;
  }

  get hasFrame(): boolean {
    return this.hasCompletedFrame && this.presentCanvas !== null;
  }

  get lastFrameMs(): number {
    return this.avgFrameMs;
  }

  private async boot(): Promise<void> {
    try {
      const resp = await fetch('/space/softspace_optics.wasm', { cache: 'default' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const bytes = await resp.arrayBuffer();
      const mod = await WebAssembly.compile(bytes);

      const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 4;
      const numWorkers = Math.max(2, Math.min(6, cores >= 8 ? 6 : cores >= 4 ? 4 : 2));

      for (let i = 0; i < numWorkers; i++) {
        const w = new Worker('/space/softspace-optics-worker.js');
        w.onmessage = (ev) => this.handleWorkerMessage(ev.data);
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

  private handleWorkerMessage(msg: {
    type: string;
    frameId?: number;
    width?: number;
    height?: number;
    yStart?: number;
    yEnd?: number;
    buffer?: ArrayBuffer;
  }): void {
    if (!msg) return;
    if (msg.type === 'ready') {
      this.readyCount++;
      return;
    }
    if (msg.type === 'error') {
      this.failed = true;
      return;
    }
    if (msg.type === 'strip' && msg.frameId === this.activeFrameId && this.assembleImg) {
      const yStart = msg.yStart ?? 0;
      const width = msg.width ?? this.activeW;
      if (msg.buffer && msg.buffer.byteLength > 0) {
        const src = new Uint8ClampedArray(msg.buffer);
        this.assembleImg.data.set(src, yStart * width * 4);
      }
      this.pendingStrips--;
      if (this.pendingStrips <= 0) {
        const dt = performance.now() - this.lastDispatchMs;
        this.avgFrameMs = this.avgFrameMs * 0.8 + dt * 0.2;
        if (this.ensurePresentCanvas(this.activeW, this.activeH) && this.presentCtx) {
          this.presentCtx.putImageData(this.assembleImg, 0, 0);
          this.hasCompletedFrame = true;
        }
      }
    }
  }

  /**
   * Computes optimal Softspace target pixel dimensions:
   * - Smooth 60 fps interactive resolution during active gesture/motion
   * - Crisp 1:1 native Retina / 4K photographic plate as soon as camera settles or `4k` mode is chosen
   */
  private chooseResolution(
    viewW: number,
    viewH: number,
    tier: 'kb-lite' | 'balanced' | 'photoreal' | '4k',
    isSettled: boolean
  ): { rw: number; rh: number; isHiRes: boolean } {
    const aspect = Math.max(0.4, Math.min(3.0, viewW / Math.max(1, viewH)));
    if (tier === 'kb-lite') {
      const rw = 320;
      return { rw, rh: Math.max(180, Math.round(rw / aspect)), isHiRes: false };
    }
    if (isSettled) {
      const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
      const maxW = tier === '4k' ? Math.min(1920, Math.round(viewW * dpr)) : Math.min(1440, Math.round(viewW * dpr));
      const rw = Math.max(640, maxW);
      return { rw, rh: Math.max(360, Math.round(rw / aspect)), isHiRes: true };
    }
    // Interactive motion: target < 22 ms across worker pool
    const speedScale = this.avgFrameMs > 28 ? 0.78 : this.avgFrameMs < 14 ? 1.12 : 1.0;
    const baseW = tier === '4k' ? 760 : tier === 'photoreal' ? 640 : 480;
    const rw = Math.max(360, Math.min(960, Math.round(baseW * speedScale)));
    return { rw, rh: Math.max(200, Math.round(rw / aspect)), isHiRes: false };
  }

  /**
   * Dispatches a fresh parallel WASM-SIMD frame when workers are free, and blits
   * the latest completed native photographic plate cleanly onto `ctx`.
   * Returns `true` when WASM rendered the frame, or `false` if still booting.
   */
  renderOrBlit(ctx: CanvasRenderingContext2D, input: WasmOpticsFrameInput): boolean {
    if (!this.isReady) return false;

    const poseKey = `${input.mode}|${input.law}|${input.yaw.toFixed(3)}|${input.pitch.toFixed(3)}|${input.zoom.toFixed(3)}|${input.shellAngle.toFixed(3)}|${Math.floor(input.time * 12)}`;
    const poseChanged = poseKey !== this.lastRefinedKey;
    if (poseChanged) {
      this.settledRenderDone = false;
      this.lastRefinedKey = poseKey;
    }

    // Dispatch new parallel scanline render if no frame is currently in flight
    if (this.pendingStrips <= 0 && (!input.isSettled || !this.settledRenderDone)) {
      const { rw, rh, isHiRes } = this.chooseResolution(
        input.width,
        input.height,
        input.qualityTier,
        input.isSettled && !poseChanged
      );
      if (isHiRes) this.settledRenderDone = true;

      this.dispatchFrame(rw, rh, input);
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

  private dispatchFrame(rw: number, rh: number, input: WasmOpticsFrameInput): void {
    const nWorkers = this.workers.length;
    if (nWorkers === 0) return;

    const u = this.uniforms;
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
    u[7] = Math.min(2048, input.count);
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

    const count = Math.min(2048, input.count);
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
    } else {
      for (let k = 0; k < 32; k++) {
        this.harmonics[k] = input.amps[k] || 0;
        this.harmonics[32 + k] = input.phases[k] || 0;
        this.harmonics[64 + k] = input.acoustic[k] || 0;
      }
    }

    if (!this.assembleImg || this.assembleImg.width !== rw || this.assembleImg.height !== rh) {
      this.assembleImg = new ImageData(rw, rh);
    }

    this.activeFrameId = ++this.frameSeq;
    this.activeW = rw;
    this.activeH = rh;
    this.pendingStrips = nWorkers;
    this.lastDispatchMs = performance.now();

    const rowsPerWorker = Math.ceil(rh / nWorkers);
    for (let i = 0; i < nWorkers; i++) {
      const yStart = i * rowsPerWorker;
      const yEnd = Math.min(rh, yStart + rowsPerWorker);
      this.workers[i].postMessage({
        type: 'render',
        frameId: this.activeFrameId,
        workerId: i,
        width: rw,
        height: rh,
        yStart,
        yEnd,
        uniforms: u,
        entities: input.mode === 1 ? eSlice : null,
        lattice: input.mode === 1 && input.law === 'wave' ? this.lattice : null,
        harmonics: input.mode === 0 ? this.harmonics : null,
      });
    }
  }

  dispose(): void {
    for (const w of this.workers) {
      w.terminate();
    }
    this.workers = [];
    this.readyCount = 0;
  }
}
