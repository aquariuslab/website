// plato/softspaceWorldPyro.ts — Mode 4 Pure-C11 / WASM-SIMD128 Continuum Pyro &
// Planck Radiative Transfer World Controller.
//
// Runs `softspace_world.wasm` (`32x48x32` staggered MAC fluid + Arrhenius combustion +
// vorticity confinement + Red-Black SOR projection + 256 Lagrangian embers + Mode 4
// Planck blackbody radiative transfer + volumetric irradiance grid + N5 XOR rewind)
// inside a dedicated background Web Worker with zero main-thread stalls and zero impact
// on Modes 0, 1, 2, or 3 (`softspace_optics.wasm` / `WebGpuOpticsCavity`).

export type PyroSpeciesId = 0 | 1 | 2 | 3 | 4;

export interface PyroPromptSpec {
  readonly species: PyroSpeciesId;
  readonly seed: number;
  readonly buoyancy: number;
  readonly vorticity: number;
  readonly sootScale: number;
  readonly emitGain: number;
  readonly windX: number;
  readonly windZ: number;
  readonly shimmer: number;
  readonly exposure: number;
  readonly title: string;
  readonly lawLine: string;
}

export type PyroWorldSpec = PyroPromptSpec;

export interface PyroFrameInput {
  readonly width: number;
  readonly height: number;
  readonly dt: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly zoom: number;
  readonly touchOn: boolean;
  readonly touchX: number;
  readonly touchY: number;
  readonly touchZ: number;
  readonly touchVx: number;
  readonly touchVy: number;
  readonly touchVz: number;
  readonly acoustic: number;
  readonly paused?: boolean;
}

const CS_PYRO_EXCLUSION_RE =
  /\b(?:firewall|firefox|firebase|flame\s*graph|flamegraph|smoke\s*test|burn[-\s]?in\s*test|spark\s*(?:sql|cluster|apache)|ignite\s*(?:db|apache)|c11|rust|python|typescript|javascript|function|algorithm|compiler)\b/i;

const PYRO_QUERY_RE =
  /\b(?:fire|fires|flame|flames|pyro|pyrotechnics?|campfire|bonfire|wildfire|blaze|inferno|torch|hearth|combustion|burn|burning|ignite|ignition|ember|embers|spark|sparks|smoke|plume|soot|explosion|explode|detonation|detonate|blast|fireball|mushroom\s*cloud|copper\s*flame|green\s*flame|blue\s*flame|plasma\s*(?:torch|jet|flame)|flare|crimson\s*flame|lithium\s*flame|blowtorch|furnace)\b/i;

/**
 * Returns true when an open utterance calls for live Mode 4 continuum pyro / combustion /
 * smoke / detonation synthesis (pure C11 MAC + Planck RTE), excluding software terms.
 */
export function isPyroQuery(prompt: string): boolean {
  if (CS_PYRO_EXCLUSION_RE.test(prompt)) return false;
  return PYRO_QUERY_RE.test(prompt);
}

/**
 * Compiles an open pyro utterance deterministically into physical continuum parameters
 * for `softspace_world.wasm`.
 */
export function compilePyroSpec(prompt: string): PyroPromptSpec {
  const clean = prompt.trim();
  let h = 0x811c9dc5 >>> 0;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const seed = h || 0x5059524f;

  const isDetonation = /\b(?:explosion|explode|detonation|detonate|blast|fireball|mushroom\s*cloud)\b/i.test(clean);
  const isCopper = /\b(?:copper|emerald|green\s*(?:fire|flame))\b/i.test(clean);
  const isPlasma = /\b(?:plasma|blue\s*(?:fire|flame)|blowtorch|methane|gas\s*torch)\b/i.test(clean);
  const isLithium = /\b(?:lithium|crimson\s*(?:fire|flame)|red\s*flare|flare)\b/i.test(clean);
  const isSmoky = /\b(?:smoke|plume|soot|wildfire|oil\s*fire)\b/i.test(clean);
  const isWindy = /\b(?:wind|windy|gust|storm|breeze)\b/i.test(clean);

  const species: PyroSpeciesId = isDetonation ? 1 : isCopper ? 2 : isPlasma ? 3 : isLithium ? 4 : 0;

  const lawLine =
    species === 1
      ? 'Thermal expansion drives detonation flow.'
      : species === 2
        ? 'Copper transitions emit 515 nm emerald light.'
        : species === 3
          ? 'Ionized jets radiate blue Swan bands.'
          : species === 4
            ? 'Lithium vapor emits 670 nm crimson lines.'
            : isSmoky
              ? 'Soot extinction scatters internal firelight.'
              : 'Arrhenius combustion radiates Planck light.';

  return {
    species,
    seed,
    buoyancy: isDetonation ? 1.15 : isPlasma ? 1.35 : 1.0,
    vorticity: isDetonation ? 1.25 : isSmoky ? 1.18 : 1.0,
    sootScale: isSmoky ? 1.55 : isPlasma ? 0.35 : isDetonation ? 1.2 : 1.0,
    emitGain: isDetonation ? 1.15 : isPlasma ? 1.2 : 1.05,
    windX: isWindy ? 1.35 : 0.0,
    windZ: isWindy ? 0.35 : 0.0,
    shimmer: 1.0,
    exposure: isDetonation ? 1.05 : 1.15,
    title: clean.length > 0 ? clean.slice(0, 48) : 'Continuum Pyro',
    lawLine,
  };
}

export const synthesizePyroSpec = compilePyroSpec;

export class SoftspaceWorldPyroPool {
  private worker: Worker | null = null;
  private ready = false;
  private failed = false;
  private inFlight = false;
  private activeSpec: PyroPromptSpec | null = null;
  private pendingReset: PyroPromptSpec | null = null;
  private plateCanvas: HTMLCanvasElement | null = null;
  private plateCtx: CanvasRenderingContext2D | null = null;
  private plateImageData: ImageData | null = null;
  private plateW = 0;
  private plateH = 0;
  private hasPlate = false;
  private recycleBuf: ArrayBuffer | null = null;
  private lastDispatchMs = 0;

  private ensureWorker(): void {
    if (this.worker || this.failed || typeof Worker === 'undefined') return;
    try {
      const w = new Worker('/space/softspace-world-worker.js');
      w.onmessage = (ev: MessageEvent) => {
        const msg = ev.data;
        if (!msg) return;
        if (msg.type === 'ready') {
          this.ready = true;
          if (this.pendingReset) {
            const spec = this.pendingReset;
            this.pendingReset = null;
            this.postReset(spec);
          }
          return;
        }
        if (msg.type === 'error') {
          this.inFlight = false;
          return;
        }
        if (msg.type === 'plate' && msg.buffer instanceof ArrayBuffer) {
          this.inFlight = false;
          const pw = msg.width | 0;
          const ph = msg.height | 0;
          if (pw > 0 && ph > 0 && typeof document !== 'undefined') {
            if (!this.plateCanvas) {
              this.plateCanvas = document.createElement('canvas');
              this.plateCtx = this.plateCanvas.getContext('2d');
            }
            if (this.plateCanvas && this.plateCtx) {
              if (this.plateW !== pw || this.plateH !== ph || !this.plateImageData) {
                this.plateCanvas.width = pw;
                this.plateCanvas.height = ph;
                this.plateW = pw;
                this.plateH = ph;
                this.plateImageData = this.plateCtx.createImageData(pw, ph);
              }
              this.plateImageData.data.set(new Uint8ClampedArray(msg.buffer, 0, pw * ph * 4));
              this.plateCtx.putImageData(this.plateImageData, 0, 0);
              this.hasPlate = true;
            }
          }
          // Recycle consumed ArrayBuffer back on next dispatch (0 GC churn)
          this.recycleBuf = msg.buffer;
        }
      };
      w.onerror = () => {
        this.failed = true;
        this.inFlight = false;
      };
      w.postMessage({ type: 'init', wasmUrl: '/space/softspace_world.wasm' });
      this.worker = w;
    } catch {
      this.failed = true;
    }
  }

  private postReset(spec: PyroPromptSpec): void {
    if (!this.worker) return;
    this.hasPlate = false;
    this.inFlight = false;
    this.worker.postMessage({
      type: 'reset',
      species: spec.species,
      seed: spec.seed,
      buoyancy: spec.buoyancy,
      vorticity: spec.vorticity,
      sootScale: spec.sootScale,
      emitGain: spec.emitGain,
      windX: spec.windX,
      windZ: spec.windZ,
      shimmer: spec.shimmer,
      exposure: spec.exposure,
    });
  }

  activate(spec: PyroPromptSpec): void {
    this.activeSpec = spec;
    this.ensureWorker();
    if (this.ready && this.worker) {
      this.postReset(spec);
    } else {
      this.pendingReset = spec;
    }
  }

  init(spec: PyroWorldSpec): void {
    this.activate(spec);
  }

  deactivate(): void {
    this.activeSpec = null;
    this.pendingReset = null;
    this.hasPlate = false;
    this.inFlight = false;
  }

  injectBurst(
    wx: number,
    wy: number,
    wz: number,
    radius = 0.30,
    fuel = 1.6,
    tempK = 2700,
    radialVel = 2.0,
    soot = 0.22
  ): void {
    if (!this.worker || !this.ready || !this.activeSpec) return;
    this.worker.postMessage({ type: 'burst', wx, wy, wz, radius, fuel, tempK, radialVel, soot });
  }

  rewind(steps = 1): void {
    if (!this.worker || !this.ready || !this.activeSpec) return;
    this.worker.postMessage({ type: 'rewind', steps });
  }

  renderOrBlit(ctx: CanvasRenderingContext2D, input: PyroFrameInput): boolean {
    const spec = this.activeSpec;
    if (!spec) return false;
    this.ensureWorker();

    // Adaptive volumetric render resolution (~64k px budget -> lush interactive fps on phones & desktops)
    const aspect = Math.max(0.35, Math.min(2.8, input.width / Math.max(1, input.height)));
    const targetPixels = 66000;
    const rh = Math.max(128, Math.min(440, Math.round(Math.sqrt(targetPixels / aspect))));
    const rw = Math.max(128, Math.min(440, Math.round(rh * aspect)));

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.ready && this.worker && !this.inFlight && now - this.lastDispatchMs >= 22) {
      this.inFlight = true;
      this.lastDispatchMs = now;
      const recycleBuffer = this.recycleBuf;
      this.recycleBuf = null;
      const msg = {
        type: 'frame',
        width: rw,
        height: rh,
        dt: Math.max(0.012, Math.min(0.032, input.dt || 0.022)),
        yaw: input.yaw,
        pitch: input.pitch,
        zoom: input.zoom,
        species: spec.species,
        buoyancy: spec.buoyancy,
        vorticity: spec.vorticity,
        sootScale: spec.sootScale,
        emitGain: spec.emitGain,
        windX: spec.windX,
        windZ: spec.windZ,
        touchOn: input.touchOn,
        touchX: input.touchX,
        touchY: input.touchY,
        touchZ: input.touchZ,
        touchVx: input.touchVx,
        touchVy: input.touchVy,
        touchVz: input.touchVz,
        acoustic: input.acoustic,
        shimmer: spec.shimmer,
        exposure: spec.exposure,
        pressIters: 12,
        paused: Boolean(input.paused),
        recycleBuffer,
      };
      if (recycleBuffer) {
        this.worker.postMessage(msg, [recycleBuffer]);
      } else {
        this.worker.postMessage(msg);
      }
    }

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, input.width, input.height);
    if (this.hasPlate && this.plateCanvas) {
      const prevSmooth = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.plateCanvas, 0, 0, input.width, input.height);
      ctx.imageSmoothingEnabled = prevSmooth;
    }
    return true;
  }

  dispose(): void {
    this.deactivate();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.ready = false;
  }
}
