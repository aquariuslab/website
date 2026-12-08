import { assembleAq8r } from '../vendor/computer/assembler';
import { Aq8rRefMachine, USER_CODE_BASE } from '../vendor/computer/isa';
import { MONITOR_ROM_WORDS } from '../vendor/computer/monitorRom';
import {
  JUNCTION_BREAKDOWN,
  LANES_PER_GROUP,
  TOTAL_JUNCTIONS_PER_MACHINE,
} from './netlistCompile';
import { CpuBitSlicedArray, type Aq8rArrayBackend } from './cpuBitSlicedArray';
import {
  WebGpuBitSlicedArray,
  estimateBytesPerMachine,
  estimateDistinctRomBytesPerGroup,
  probeWebGpuContext,
  type WebGpuContext,
} from './webgpuBitSlicedArray';
import {
  runArrayDifferentialGate,
  runSizingSpotDifferential,
  type ArrayDifferentialResult,
} from './differentialGate';
import {
  formatRatioNumber,
  runFibNativeBenchmark,
  type AqNativeBenchResult,
  type NativeBenchOptions,
} from './fibNativeBench';
import {
  recordAqFibTrace,
  type AqTraceOptions,
  type AqTraceRecordResult,
} from './aqTraceRecorder';
import {
  ArrayWatchdog,
  AqCancelledError,
  DEFAULT_CPU_SLICE_BUDGET_MS,
  DEFAULT_GPU_FRAME_BUDGET_MS,
  alignDownToGroup,
  alignUpToGroup,
  computeAdapterMachineLimit,
  computeHeadroomPct,
  detectComputerDeviceProfile,
  isAqCancelledError,
  throwIfAborted,
  yieldToNextFrame,
  type ArrayWatchdogReason,
  type ComputerDeviceProfile,
} from './deviceLimits';
import {
  WebGpuParticleCapacitor,
  type CapacitorDensityMode,
  type CapacitorPulseResult,
  type CapacitorTelemetrySnapshot,
} from './webgpuParticleCapacitor';

export type { AqNativeBenchResult, NativeBenchOptions } from './fibNativeBench';
export type { AqTraceOptions, AqTraceRecordResult } from './aqTraceRecorder';
export type {
  CapacitorDensityMode,
  CapacitorPulseResult,
  CapacitorTelemetrySnapshot,
} from './webgpuParticleCapacitor';
export { formatCapacitorSummaryAscii } from './webgpuParticleCapacitor';
export { AqCancelledError, isAqCancelledError } from './deviceLimits';

export type ArraySizingMode = 'auto' | 'max';
export type ArrayDemandKind = 'idle' | 'light' | 'batch' | 'bench' | 'verify' | 'manual-max';

export interface SizingProbeStep {
  readonly machineCount: number;
  readonly dispatchMs: number;
  readonly frameMs: number;
  readonly junctionEvalsPerSec: number;
  readonly differentialOk: boolean;
  readonly accepted: boolean;
  readonly reason: string;
}

export interface ArrayInfoSnapshot {
  readonly state: 'idle' | 'sizing' | 'ready' | 'paused' | 'error';
  readonly backend: 'webgpu' | 'cpu';
  readonly adapterName: string;
  readonly isPhone: boolean;
  readonly lowEnd: boolean;
  readonly sizingMode: ArraySizingMode;
  readonly demandKind: ArrayDemandKind;
  readonly machineCount: number;
  /** True when manually pinned via `aq size --max` / `aq info --max`. */
  readonly isMaxSized: boolean;
  /** Physical machine ceiling from adapter limits and memory pressure (never a static default cap). */
  readonly adapterLimitMachines: number;
  /** Highest verified elastic machine count reached in this session. */
  readonly peakReachedCount: number;
  /** Remaining frame-budget headroom percentage at the current machine count (0..100). */
  readonly headroomPct: number;
  /** Last measured probe/dispatch duration in ms. */
  readonly lastDispatchMs: number;
  /** Active per-frame dispatch budget in ms. */
  readonly dispatchBudgetMs: number;
  readonly junctionsPerMachine: number;
  readonly totalJunctions: number;
  readonly measuredJunctionEvalsPerSec: number;
  readonly measuredCyclesPerSec: number;
  /** Growth curve steps recorded during the most recent elastic expansion or probe. */
  readonly probeSteps: readonly SizingProbeStep[];
  readonly maxStorageBufferBindingSize: number;
  readonly maxBufferSize: number;
  readonly nativeBench: AqNativeBenchResult | null;
  readonly paused: boolean;
  readonly pauseReason: ArrayWatchdogReason | null;
  readonly capacitor?: CapacitorTelemetrySnapshot;
  readonly errorMessage?: string;
}

export interface AqFibResult {
  readonly n: number;
  readonly output: string;
  readonly machineCount: number;
  readonly matchedCount: number;
  readonly exactMatch: boolean;
  readonly cycles: number;
  readonly totalJunctionEvals: number;
  readonly elapsedMs: number;
  readonly junctionEvalsPerSec: number;
  readonly perMachineOutputs: string[];
}

export interface AqRunResult {
  readonly mode: 'broadcast' | 'batch';
  readonly label: string;
  readonly machineCount: number;
  readonly matchedCount: number;
  readonly exactMatch: boolean;
  readonly cycles: number;
  readonly totalJunctionEvals: number;
  readonly elapsedMs: number;
  readonly junctionEvalsPerSec: number;
  readonly growthSteps?: readonly SizingProbeStep[];
  readonly uniqueOutput?: string;
  readonly batchItems?: Array<{
    machineIndex: number;
    input: string;
    output: string;
    expected: string;
    matched: boolean;
  }>;
}

export interface AqBenchResult {
  readonly backend: 'webgpu' | 'cpu';
  readonly adapterName: string;
  readonly machineCount: number;
  readonly cycles: number;
  readonly totalJunctionEvals: number;
  readonly elapsedMs: number;
  readonly cyclesPerSec: number;
  readonly junctionEvalsPerSec: number;
  readonly parityOk: boolean;
  readonly headroomPct: number;
  readonly growthSteps: readonly SizingProbeStep[];
}

const IDLE_SHRINK_DELAY_MS = 15_000;
const TRACE_BYTES_PER_MACHINE = 24 * 66 * 4;
const PROBE_CYCLES_WEBGPU = 8;
const PROBE_CYCLES_CPU = 4;

function nextAnimationFrameMs(signal?: AbortSignal): Promise<number> {
  return yieldToNextFrame(signal);
}

function encodeAscii(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0xff;
  }
  return out;
}

function formatMonitorOutput(rawTx: string, cmdLine: string): string {
  const clean = rawTx.replace(/\r/g, '');
  const cmdIdx = clean.indexOf(cmdLine);
  let body = cmdIdx >= 0 ? clean.slice(cmdIdx + cmdLine.length) : clean;
  if (body.startsWith('\n')) body = body.slice(1);
  if (body.endsWith('\n> ')) body = body.slice(0, -3);
  else if (body.endsWith('> ')) body = body.slice(0, -2);
  return body.trim();
}

function runMonitorRef(
  cmdLine: string,
  maxCycles = 20000
): { cycles: number; rawTx: string; output: string } {
  const ref = new Aq8rRefMachine(MONITOR_ROM_WORDS);
  let rawTx = '';
  ref.bus.onTxByte = (b) => {
    rawTx += String.fromCharCode(b);
  };
  const cmdWithNl = cmdLine.endsWith('\n') ? cmdLine : `${cmdLine}\n`;
  for (let i = 0; i < cmdWithNl.length; i++) {
    ref.bus.rxQueue.push(cmdWithNl.charCodeAt(i) & 0xff);
  }
  let totalCycles = 0;
  for (let i = 0; i < maxCycles; i++) {
    ref.step();
    totalCycles++;
    if (ref.bus.rxQueue.length === 0 && rawTx.includes(cmdLine)) {
      const after = rawTx.slice(rawTx.indexOf(cmdLine) + cmdLine.length);
      if (after.endsWith('\n> ') || after.endsWith('> ')) {
        break;
      }
    }
    if (ref.halt) break;
  }
  return {
    cycles: totalCycles,
    rawTx,
    output: formatMonitorOutput(rawTx, cmdLine),
  };
}

function runRomRef(
  romWords: Uint16Array,
  rxInput = '',
  maxCycles = 12000
): { cycles: number; output: string; halted: boolean; regs: [number, number, number, number] } {
  const ref = new Aq8rRefMachine(romWords);
  let rawTx = '';
  ref.bus.onTxByte = (b) => {
    rawTx += String.fromCharCode(b);
  };
  for (let i = 0; i < rxInput.length; i++) {
    ref.bus.rxQueue.push(rxInput.charCodeAt(i) & 0xff);
  }
  let cycles = 0;
  for (let i = 0; i < maxCycles; i++) {
    ref.step();
    cycles++;
    if (ref.halt) break;
  }
  const snap = ref.snapshot();
  return {
    cycles,
    output: rawTx.replace(/\r/g, '').trimEnd(),
    halted: ref.halt === 1,
    regs: snap.regs,
  };
}

export function formatJunctionRate(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return '0 junctions/s';
  if (rate >= 1e12) {
    return `${(rate / 1e12).toFixed(2)}×10¹² junctions/s`;
  }
  if (rate >= 1e9) {
    return `${(rate / 1e9).toFixed(2)}×10⁹ junctions/s`;
  }
  if (rate >= 1e6) {
    return `${(rate / 1e6).toFixed(2)}×10⁶ junctions/s`;
  }
  return `${Math.round(rate).toLocaleString('en-US')} junctions/s`;
}

export function formatJunctionRateAscii(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return '0 junctions/s';
  if (rate >= 1e12) {
    return `${(rate / 1e12).toFixed(2)}e12 junctions/s (${Math.round(rate).toLocaleString('en-US')}/s)`;
  }
  if (rate >= 1e9) {
    return `${(rate / 1e9).toFixed(2)}e9 junctions/s (${Math.round(rate).toLocaleString('en-US')}/s)`;
  }
  if (rate >= 1e6) {
    return `${(rate / 1e6).toFixed(2)}e6 junctions/s (${Math.round(rate).toLocaleString('en-US')}/s)`;
  }
  return `${Math.round(rate).toLocaleString('en-US')} junctions/s`;
}

/** Format the single-line elastic state report for `aq info` (strictly ASCII). */
export function formatElasticSummaryLineAscii(info: ArrayInfoSnapshot): string {
  const modeTag = info.sizingMode === 'max' ? 'manual max' : 'auto';
  const headroomStr = `${info.headroomPct}% (${info.lastDispatchMs.toFixed(1)}ms/${info.dispatchBudgetMs}ms budget)`;
  const prefix = info.sizingMode === 'max' ? 'sized to manual max' : 'sized to demand';
  return `${prefix}: ${info.machineCount.toLocaleString('en-US')} machines, headroom ${headroomStr} [${modeTag}, ${info.backend}]`;
}

export interface InitializeArrayOptions {
  forceCpu?: boolean;
  isPhoneOverride?: boolean;
  /** When true (`aq info --max` / `aq size --max`), expands smoothly to measured device headroom and holds it until `--auto`. */
  allowMax?: boolean;
  /** Force re-probing/re-sizing even if already initialized. */
  forceResize?: boolean;
  /** Optional explicit machine ceiling override (primarily for tests). */
  maxCapOverride?: number;
  /** Optional injected WebGPU context (primarily for device-lost / mock-GPU tests). */
  gpuCtxOverride?: WebGpuContext | null;
  /** Optional AbortSignal for Ctrl-C cancellation. */
  signal?: AbortSignal;
}

export class AqArrayManager {
  private gpuCtx: WebGpuContext | null = null;
  private gpuLostUnsub: (() => void) | null = null;
  private backend: Aq8rArrayBackend | null = null;
  private profile: ComputerDeviceProfile | null = null;
  private initPromise: Promise<ArrayInfoSnapshot> | null = null;
  private lastInitOpts: Pick<
    InitializeArrayOptions,
    'forceCpu' | 'isPhoneOverride' | 'maxCapOverride' | 'gpuCtxOverride'
  > = {};
  private busyQueue: Promise<unknown> = Promise.resolve();
  private listeners = new Set<(info: ArrayInfoSnapshot) => void>();
  private readonly watchdog = new ArrayWatchdog();
  private readonly capacitorEngine = new WebGpuParticleCapacitor();
  private tabVisible = true;
  private inViewport = true;
  private isSizing = false;
  private pendingStepDownCount: number | null = null;
  private activeAbortController: AbortController | null = null;
  private idleShrinkTimer: ReturnType<typeof setTimeout> | null = null;
  private hardwareLimitMachines = LANES_PER_GROUP;
  private lastPerCycleMs = 0.05;

  private info: ArrayInfoSnapshot = {
    state: 'idle',
    backend: 'cpu',
    adapterName: 'waiting for Linux shell...',
    isPhone: false,
    lowEnd: false,
    sizingMode: 'auto',
    demandKind: 'idle',
    machineCount: 0,
    isMaxSized: false,
    adapterLimitMachines: 0,
    peakReachedCount: 0,
    headroomPct: 100,
    lastDispatchMs: 0,
    dispatchBudgetMs: DEFAULT_GPU_FRAME_BUDGET_MS,
    junctionsPerMachine: TOTAL_JUNCTIONS_PER_MACHINE,
    totalJunctions: 0,
    measuredJunctionEvalsPerSec: 0,
    measuredCyclesPerSec: 0,
    probeSteps: [],
    maxStorageBufferBindingSize: 0,
    maxBufferSize: 0,
    nativeBench: null,
    paused: false,
    pauseReason: null,
  };

  private withCapacitor(snapshot: ArrayInfoSnapshot): ArrayInfoSnapshot {
    return {
      ...snapshot,
      capacitor: this.capacitorEngine.buildSnapshot({
        machineCount: snapshot.machineCount,
        headroomPct: snapshot.headroomPct,
        demandKind: snapshot.demandKind,
        backend: snapshot.backend,
      }),
    };
  }

  subscribe(fn: (info: ArrayInfoSnapshot) => void): () => void {
    this.listeners.add(fn);
    fn(this.getInfo());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    const snap = this.getInfo();
    for (const fn of this.listeners) fn(snap);
  }

  getInfo(): ArrayInfoSnapshot {
    return this.withCapacitor(this.info);
  }

  runCapacitorPulse(opts?: {
    engines?: number;
    densityMode?: CapacitorDensityMode;
  }): CapacitorPulseResult {
    const engines = opts?.engines ?? Math.max(1, this.info.machineCount || LANES_PER_GROUP);
    const res = this.capacitorEngine.runHeadlessPulse({
      engines,
      densityMode: opts?.densityMode,
    });
    this.emit();
    return res;
  }

  getBackend(): Aq8rArrayBackend | null {
    return this.backend;
  }

  setTabVisible(visible: boolean): void {
    this.tabVisible = visible;
  }

  setInViewport(visible: boolean): void {
    this.inViewport = visible;
  }

  setWorkspaceVisible(visible: boolean): void {
    this.inViewport = visible;
  }

  private isVisiblyActive(): boolean {
    const docHidden = typeof document !== 'undefined' && document.hidden;
    return this.tabVisible && this.inViewport && !docHidden;
  }

  private clearIdleShrinkTimer(): void {
    if (this.idleShrinkTimer !== null) {
      clearTimeout(this.idleShrinkTimer);
      this.idleShrinkTimer = null;
    }
  }

  private scheduleIdleShrink(): void {
    this.clearIdleShrinkTimer();
    if (this.info.sizingMode !== 'auto') return;
    if (!this.backend || this.backend.machineCount <= LANES_PER_GROUP) return;
    this.idleShrinkTimer = setTimeout(() => {
      this.idleShrinkTimer = null;
      if (this.info.sizingMode !== 'auto' || this.info.paused) return;
      if (!this.backend || this.backend.machineCount <= LANES_PER_GROUP) return;
      void this.enqueue(async () => {
        if (this.info.sizingMode !== 'auto' || this.info.paused) return;
        if (!this.backend || this.backend.machineCount <= LANES_PER_GROUP) return;
        await this.shrinkToLight();
      });
    }, IDLE_SHRINK_DELAY_MS);
  }

  /** Cancel any in-flight long array operation (Ctrl-C or watchdog pause). */
  cancelActive(): void {
    if (this.activeAbortController && !this.activeAbortController.signal.aborted) {
      this.activeAbortController.abort();
    }
  }

  /** Pause array execution (watchdog >100 ms x3 at floor or WebGPU device.lost). */
  pauseByWatchdog(reason: ArrayWatchdogReason): void {
    this.clearIdleShrinkTimer();
    this.cancelActive();
    if (reason === 'device-lost' && this.backend?.kind === 'webgpu') {
      try {
        this.backend.dispose();
      } catch {
        // ignore
      }
      this.backend = new CpuBitSlicedArray(LANES_PER_GROUP);
    }
    const safeCount = this.backend?.machineCount ?? LANES_PER_GROUP;
    this.info = {
      ...this.info,
      state: 'paused',
      backend: reason === 'device-lost' ? 'cpu' : this.info.backend,
      adapterName:
        reason === 'device-lost' ? 'CPU bit-sliced fallback' : this.info.adapterName,
      machineCount: safeCount,
      totalJunctions: safeCount * TOTAL_JUNCTIONS_PER_MACHINE,
      sizingMode: 'auto',
      isMaxSized: false,
      paused: true,
      pauseReason: reason,
    };
    this.emit();
  }

  /** Resume cleanly after a watchdog pause or WebGPU device loss (at a safe light floor). */
  resumeFromWatchdog(): Promise<ArrayInfoSnapshot> {
    this.clearIdleShrinkTimer();
    this.cancelActive();
    return this.enqueue(async () => {
      this.watchdog.reset();
      this.pendingStepDownCount = null;
      if (!this.backend) {
        this.backend = new CpuBitSlicedArray(LANES_PER_GROUP);
      }
      this.info = {
        ...this.info,
        state: 'ready',
        paused: false,
        pauseReason: null,
        sizingMode: 'auto',
        isMaxSized: false,
        demandKind: 'light',
        machineCount: this.backend.machineCount,
        totalJunctions: this.backend.machineCount * TOTAL_JUNCTIONS_PER_MACHINE,
      };
      this.emit();
      return this.info;
    });
  }

  private linkSignal(external?: AbortSignal): { controller: AbortController; cleanup: () => void } {
    const controller = new AbortController();
    const prev = this.activeAbortController;
    this.activeAbortController = controller;
    const onExtAbort = () => controller.abort();
    if (external) {
      if (external.aborted) {
        controller.abort();
      } else {
        external.addEventListener('abort', onExtAbort, { once: true });
      }
    }
    return {
      controller,
      cleanup: () => {
        external?.removeEventListener('abort', onExtAbort);
        if (this.activeAbortController === controller) {
          this.activeAbortController = prev;
        }
      },
    };
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = this.busyQueue.then(task, task);
    this.busyQueue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  private attachDeviceLostHandler(ctx: WebGpuContext): void {
    this.gpuLostUnsub?.();
    this.gpuLostUnsub = ctx.onLost((info) => {
      if (info?.reason === 'destroyed') return;
      this.gpuCtx = null;
      if (!this.isSizing) {
        this.pauseByWatchdog('device-lost');
      }
    });
  }

  private async waitWhileHidden(signal?: AbortSignal): Promise<void> {
    while (!this.isVisiblyActive() && !signal?.aborted) {
      await new Promise<void>((resolve, reject) => {
        const onAbort = () => {
          clearTimeout(id);
          reject(new AqCancelledError());
        };
        const id = setTimeout(() => {
          signal?.removeEventListener('abort', onAbort);
          resolve();
        }, 120);
        signal?.addEventListener('abort', onAbort, { once: true });
      });
    }
    throwIfAborted(signal);
  }

  private getDispatchBudgetMs(kind: 'webgpu' | 'cpu', manualMax = false): number {
    if (kind === 'webgpu') {
      return manualMax ? 16 : (this.profile?.gpuDispatchBudgetMs ?? DEFAULT_GPU_FRAME_BUDGET_MS);
    }
    return manualMax ? 24 : (this.profile?.cpuSliceBudgetMs ?? DEFAULT_CPU_SLICE_BUDGET_MS);
  }

  private getGrowthFrameBudgetMs(manualMax = false): number {
    if (manualMax) return 50;
    return this.profile?.growthFrameBudgetMs ?? 36;
  }

  private async allocateBackend(machineCount: number): Promise<Aq8rArrayBackend> {
    const aligned = alignUpToGroup(machineCount);
    if (this.gpuCtx && !this.gpuCtx.isLost() && !this.lastInitOpts.forceCpu) {
      return await WebGpuBitSlicedArray.create(this.gpuCtx, aligned);
    }
    return new CpuBitSlicedArray(aligned);
  }

  private async probeCandidate(
    candidateM: number,
    dispatchBudgetMs: number,
    frameBudgetMs: number,
    signal?: AbortSignal
  ): Promise<{ backend: Aq8rArrayBackend | null; step: SizingProbeStep; perCycleMs: number }> {
    throwIfAborted(signal);
    const usingGpu = Boolean(this.gpuCtx && !this.gpuCtx.isLost() && !this.lastInitOpts.forceCpu);
    const probeCycles = usingGpu ? PROBE_CYCLES_WEBGPU : PROBE_CYCLES_CPU;
    let testBackend: Aq8rArrayBackend | null = null;

    try {
      if (usingGpu && this.gpuCtx) {
        if (this.gpuCtx.isLost()) throw new Error('WebGPU device lost');
        testBackend = await WebGpuBitSlicedArray.create(this.gpuCtx, candidateM);
        testBackend.resetSharedRom(MONITOR_ROM_WORDS);
        await testBackend.stepCycles(2, signal);
        await nextAnimationFrameMs(signal);

        const t0a = performance.now();
        await testBackend.stepCycles(probeCycles, signal);
        const dA = Math.max(0.05, performance.now() - t0a);

        const framePromise = nextAnimationFrameMs(signal);
        const t0b = performance.now();
        await testBackend.stepCycles(probeCycles, signal);
        const dB = Math.max(0.05, performance.now() - t0b);
        const dispatchMs = Math.min(dA, dB);
        const frameMs = await framePromise;

        const diff = await runSizingSpotDifferential(testBackend, 4);
        const jps = Math.round(
          (candidateM * probeCycles * TOTAL_JUNCTIONS_PER_MACHINE) / (dispatchMs / 1000)
        );
        const withinBudget = dispatchMs <= dispatchBudgetMs && frameMs <= frameBudgetMs;
        const accepted = diff.passed && withinBudget;

        const step: SizingProbeStep = {
          machineCount: candidateM,
          dispatchMs: Number(dispatchMs.toFixed(2)),
          frameMs: Number(frameMs.toFixed(2)),
          junctionEvalsPerSec: jps,
          differentialOk: diff.passed,
          accepted,
          reason: !diff.passed
            ? `differential mismatch: ${diff.mismatch}`
            : !withinBudget
              ? `exceeded budget (dispatch ${dispatchMs.toFixed(1)}ms / frame ${frameMs.toFixed(1)}ms)`
              : 'ok',
        };
        if (!accepted) {
          testBackend.dispose();
          return { backend: null, step, perCycleMs: dispatchMs / probeCycles };
        }
        return { backend: testBackend, step, perCycleMs: dispatchMs / probeCycles };
      }

      // CPU bit-sliced probe
      testBackend = new CpuBitSlicedArray(candidateM);
      testBackend.resetSharedRom(MONITOR_ROM_WORDS);
      const t0 = performance.now();
      await testBackend.stepCycles(probeCycles, signal);
      const dispatchMs = Math.max(
        0.05,
        testBackend instanceof CpuBitSlicedArray ? testBackend.lastStepComputeMs : performance.now() - t0
      );
      const diff = await runSizingSpotDifferential(testBackend, 4);
      const jps = Math.round(
        (candidateM * probeCycles * TOTAL_JUNCTIONS_PER_MACHINE) / (dispatchMs / 1000)
      );
      const withinBudget = dispatchMs <= dispatchBudgetMs;
      const accepted = diff.passed && withinBudget;
      const step: SizingProbeStep = {
        machineCount: candidateM,
        dispatchMs: Number(dispatchMs.toFixed(2)),
        frameMs: Number(dispatchMs.toFixed(2)),
        junctionEvalsPerSec: jps,
        differentialOk: diff.passed,
        accepted,
        reason: !diff.passed
          ? `differential mismatch: ${diff.mismatch}`
          : !withinBudget
            ? `exceeded cpu budget (${dispatchMs.toFixed(1)}ms)`
            : 'ok',
      };
      if (!accepted) {
        testBackend.dispose();
        return { backend: null, step, perCycleMs: dispatchMs / probeCycles };
      }
      return { backend: testBackend, step, perCycleMs: dispatchMs / probeCycles };
    } catch (err) {
      testBackend?.dispose();
      if (isAqCancelledError(err)) throw err;
      return {
        backend: null,
        step: {
          machineCount: candidateM,
          dispatchMs: 0,
          frameMs: 0,
          junctionEvalsPerSec: 0,
          differentialOk: false,
          accepted: false,
          reason: err instanceof Error ? err.message : String(err),
        },
        perCycleMs: dispatchBudgetMs,
      };
    }
  }

  private async applyPendingStepDown(): Promise<void> {
    const target = this.pendingStepDownCount;
    this.pendingStepDownCount = null;
    if (target === null || !this.backend || target >= this.backend.machineCount) return;

    const prev = this.backend;
    let nextBackend: Aq8rArrayBackend;
    if (prev.kind === 'webgpu' && this.gpuCtx && !this.gpuCtx.isLost()) {
      try {
        nextBackend = await WebGpuBitSlicedArray.create(this.gpuCtx, target);
      } catch {
        nextBackend = new CpuBitSlicedArray(target);
      }
    } else {
      nextBackend = new CpuBitSlicedArray(target);
    }
    prev.dispose();
    this.backend = nextBackend;
    this.info = {
      ...this.info,
      backend: nextBackend.kind,
      adapterName: nextBackend.adapterName,
      machineCount: nextBackend.machineCount,
      totalJunctions: nextBackend.machineCount * TOTAL_JUNCTIONS_PER_MACHINE,
      sizingMode: 'auto',
      isMaxSized: false,
    };
    this.emit();
  }

  /** Shrink cleanly back to light demand (32 machines = 1 workgroup) when demand drops. */
  private async shrinkToLight(signal?: AbortSignal): Promise<Aq8rArrayBackend> {
    throwIfAborted(signal);
    if (this.backend && this.backend.machineCount === LANES_PER_GROUP) {
      return this.backend;
    }
    const prev = this.backend;
    const budgetMs = this.getDispatchBudgetMs(
      this.gpuCtx && !this.gpuCtx.isLost() && !this.lastInitOpts.forceCpu ? 'webgpu' : 'cpu',
      false
    );
    const frameBudgetMs = this.getGrowthFrameBudgetMs(false);
    let nextBackend: Aq8rArrayBackend;
    let lastDispatchMs = 0.2;
    let jps = this.info.measuredJunctionEvalsPerSec;

    try {
      const probe = await this.probeCandidate(LANES_PER_GROUP, budgetMs, frameBudgetMs, signal);
      if (probe.backend) {
        nextBackend = probe.backend;
        lastDispatchMs = probe.step.dispatchMs;
        jps = probe.step.junctionEvalsPerSec;
        this.lastPerCycleMs = probe.perCycleMs;
      } else {
        nextBackend = await this.allocateBackend(LANES_PER_GROUP);
      }
    } catch (err) {
      if (isAqCancelledError(err)) throw err;
      nextBackend = new CpuBitSlicedArray(LANES_PER_GROUP);
    }

    prev?.dispose();
    this.backend = nextBackend;
    this.watchdog.reset();
    const headroomPct = computeHeadroomPct(lastDispatchMs, budgetMs);
    this.info = {
      ...this.info,
      state: 'ready',
      backend: nextBackend.kind,
      adapterName: nextBackend.adapterName,
      demandKind: 'light',
      machineCount: nextBackend.machineCount,
      totalJunctions: nextBackend.machineCount * TOTAL_JUNCTIONS_PER_MACHINE,
      headroomPct,
      lastDispatchMs,
      dispatchBudgetMs: budgetMs,
      measuredJunctionEvalsPerSec: jps || this.info.measuredJunctionEvalsPerSec,
      paused: false,
      pauseReason: null,
    };
    this.emit();
    return nextBackend;
  }

  /**
   * Demand-driven elastic sizing:
   * - Light demand: runs the fewest machines needed (32 = 1 workgroup), shrinking back if currently larger.
   * - Heavy demand (`targetMachines > 32` or `Infinity` for `aq bench` / `--max`):
   *   grows smoothly in doubling + additive steps while each dispatch stays within frame budget,
   *   stopping at the first budget overrun, allocation failure, differential failure, or `device.lost`.
   */
  private async sizeForDemand(
    targetMachines: number,
    demandKind: ArrayDemandKind,
    opts?: { manualMax?: boolean; signal?: AbortSignal }
  ): Promise<{ backend: Aq8rArrayBackend; growthSteps: SizingProbeStep[] }> {
    const signal = opts?.signal;
    const manualMax = Boolean(opts?.manualMax);
    throwIfAborted(signal);
    this.clearIdleShrinkTimer();

    if (!this.backend || (this.backend.kind === 'webgpu' && this.gpuCtx?.isLost())) {
      await this.doInitializeLight({ ...this.lastInitOpts, signal });
    }
    if (this.pendingStepDownCount !== null) {
      await this.applyPendingStepDown();
    }
    if (!this.backend) {
      throw new Error('AQ-8R array backend unavailable');
    }

    // If manually pinned to --max and this isn't an explicit re-size, honor the manual override
    if (this.info.sizingMode === 'max' && !manualMax && demandKind !== 'idle') {
      return { backend: this.backend, growthSteps: [...this.info.probeSteps] };
    }

    const desired = Number.isFinite(targetMachines)
      ? Math.min(alignUpToGroup(targetMachines), this.hardwareLimitMachines)
      : this.hardwareLimitMachines;

    // Light demand: shrink immediately back to fewest machines needed for peak single-machine speed
    if (!manualMax && desired <= LANES_PER_GROUP) {
      const lightBackend = await this.shrinkToLight(signal);
      return { backend: lightBackend, growthSteps: [...this.info.probeSteps] };
    }

    // If current backend already satisfies exact requested finite demand and is close enough, reuse or shrink to fit
    const kind = this.backend.kind;
    const dispatchBudgetMs = this.getDispatchBudgetMs(kind, manualMax);
    const frameBudgetMs = this.getGrowthFrameBudgetMs(manualMax);

    if (
      !manualMax &&
      Number.isFinite(targetMachines) &&
      this.backend.machineCount >= desired &&
      this.backend.machineCount <= desired * 2 &&
      this.info.lastDispatchMs <= dispatchBudgetMs
    ) {
      this.info = {
        ...this.info,
        demandKind,
      };
      this.emit();
      return { backend: this.backend, growthSteps: [...this.info.probeSteps] };
    }

    // Smooth elastic growth (doubling + additive refinement) from 32 (or current) toward `desired`
    const growthSteps: SizingProbeStep[] = [];
    this.isSizing = true;
    let bestBackend: Aq8rArrayBackend = this.backend;
    let bestM = bestBackend.machineCount;
    let bestDispatchMs = this.info.lastDispatchMs || 0.5;
    let bestJps = this.info.measuredJunctionEvalsPerSec;
    let bestPerCycleMs = this.lastPerCycleMs;

    try {
      // If shrinking down to a smaller finite batch than current allocation, probe desired directly
      if (bestM > desired) {
        const shrinkProbe = await this.probeCandidate(desired, dispatchBudgetMs, frameBudgetMs, signal);
        growthSteps.push(shrinkProbe.step);
        if (shrinkProbe.backend) {
          bestBackend.dispose();
          bestBackend = shrinkProbe.backend;
          bestM = desired;
          bestDispatchMs = shrinkProbe.step.dispatchMs;
          bestJps = shrinkProbe.step.junctionEvalsPerSec;
          bestPerCycleMs = shrinkProbe.perCycleMs;
        }
      }

      // Phase 1: Doubling steps while within budget and below `desired`
      let lastFailedM: number | null = null;
      while (bestM < desired) {
        throwIfAborted(signal);
        if (kind === 'webgpu' && (!this.gpuCtx || this.gpuCtx.isLost())) {
          break;
        }
        const candidateM = Math.min(desired, bestM * 2);
        if (candidateM <= bestM) break;

        const res = await this.probeCandidate(candidateM, dispatchBudgetMs, frameBudgetMs, signal);
        growthSteps.push(res.step);
        if (!res.step.accepted || !res.backend) {
          lastFailedM = candidateM;
          break;
        }

        // Accept new larger backend and dispose the previous one immediately to keep VRAM clean
        bestBackend.dispose();
        bestBackend = res.backend;
        bestM = candidateM;
        bestDispatchMs = res.step.dispatchMs;
        bestJps = res.step.junctionEvalsPerSec;
        bestPerCycleMs = res.perCycleMs;

        // Publish live intermediate growth state so UI/telemetry see smooth expansion
        this.backend = bestBackend;
        this.info = {
          ...this.info,
          state: 'ready',
          sizingMode: manualMax ? 'max' : 'auto',
          isMaxSized: manualMax,
          demandKind,
          machineCount: bestM,
          peakReachedCount: Math.max(this.info.peakReachedCount, bestM),
          headroomPct: computeHeadroomPct(bestDispatchMs, dispatchBudgetMs),
          lastDispatchMs: bestDispatchMs,
          dispatchBudgetMs,
          totalJunctions: bestM * TOTAL_JUNCTIONS_PER_MACHINE,
          measuredJunctionEvalsPerSec: bestJps,
          probeSteps: [...growthSteps],
        };
        this.emit();

        if (bestDispatchMs > dispatchBudgetMs * 0.85) {
          break;
        }
        await nextAnimationFrameMs(signal);
      }

      // Phase 2: Additive refinement between bestM and lastFailedM if headroom still remains
      if (
        lastFailedM !== null &&
        lastFailedM - bestM >= LANES_PER_GROUP * 2 &&
        bestDispatchMs <= dispatchBudgetMs * 0.72 &&
        !(kind === 'webgpu' && (!this.gpuCtx || this.gpuCtx.isLost()))
      ) {
        let stepDelta = alignDownToGroup((lastFailedM - bestM) / 2);
        while (stepDelta >= LANES_PER_GROUP && bestM + stepDelta < lastFailedM) {
          throwIfAborted(signal);
          const candidateM = Math.min(desired, bestM + stepDelta);
          if (candidateM <= bestM || candidateM >= lastFailedM) break;

          const res = await this.probeCandidate(candidateM, dispatchBudgetMs, frameBudgetMs, signal);
          growthSteps.push(res.step);
          if (res.step.accepted && res.backend) {
            bestBackend.dispose();
            bestBackend = res.backend;
            bestM = candidateM;
            bestDispatchMs = res.step.dispatchMs;
            bestJps = res.step.junctionEvalsPerSec;
            bestPerCycleMs = res.perCycleMs;
            if (bestDispatchMs > dispatchBudgetMs * 0.85) break;
          } else {
            lastFailedM = candidateM;
          }
          stepDelta = alignDownToGroup(stepDelta / 2);
          await nextAnimationFrameMs(signal);
        }
      }

      // If WebGPU device was lost mid-growth, fall back cleanly to light CPU without hanging
      if (kind === 'webgpu' && (!this.gpuCtx || this.gpuCtx.isLost())) {
        try {
          bestBackend.dispose();
        } catch {
          // ignore
        }
        bestBackend = new CpuBitSlicedArray(LANES_PER_GROUP);
        bestM = LANES_PER_GROUP;
        this.hardwareLimitMachines = this.computeCpuHardwareLimit();
        const cpuBudget = this.getDispatchBudgetMs('cpu', false);
        const cpuProbe = await this.probeCandidate(LANES_PER_GROUP, cpuBudget, frameBudgetMs, signal);
        if (cpuProbe.backend) {
          bestBackend.dispose();
          bestBackend = cpuProbe.backend;
          bestDispatchMs = cpuProbe.step.dispatchMs;
          bestJps = cpuProbe.step.junctionEvalsPerSec;
          bestPerCycleMs = cpuProbe.perCycleMs;
        }
      }

      this.backend = bestBackend;
      this.lastPerCycleMs = bestPerCycleMs;
      this.watchdog.reset();

      const activeBudget = this.getDispatchBudgetMs(bestBackend.kind, manualMax);
      const headroomPct = computeHeadroomPct(bestDispatchMs, activeBudget);
      this.info = {
        ...this.info,
        state: 'ready',
        backend: bestBackend.kind,
        adapterName: bestBackend.adapterName,
        sizingMode: manualMax ? 'max' : 'auto',
        isMaxSized: manualMax,
        demandKind,
        machineCount: bestM,
        adapterLimitMachines: this.hardwareLimitMachines,
        peakReachedCount: Math.max(this.info.peakReachedCount, bestM),
        headroomPct,
        lastDispatchMs: bestDispatchMs,
        dispatchBudgetMs: activeBudget,
        totalJunctions: bestM * TOTAL_JUNCTIONS_PER_MACHINE,
        measuredJunctionEvalsPerSec: bestJps || this.info.measuredJunctionEvalsPerSec,
        probeSteps: growthSteps.length > 0 ? growthSteps : this.info.probeSteps,
        paused: false,
        pauseReason: null,
      };
      this.emit();
      return { backend: bestBackend, growthSteps };
    } finally {
      this.isSizing = false;
    }
  }

  private computeCpuHardwareLimit(): number {
    // Purely memory-pressure bounded CPU upper bound (growth still stops at frame budget first!)
    const memGb = this.profile?.deviceMemoryGb ?? 4;
    const cpuBytesPerMachine = estimateBytesPerMachine() + 4096;
    const safeCpuMem = Math.min(64 * 1024 * 1024, memGb * 1024 * 1024 * 1024 * 0.02);
    const byMem = alignDownToGroup(Math.floor(safeCpuMem / cpuBytesPerMachine));
    return Math.max(LANES_PER_GROUP, Math.min(this.lastInitOpts.maxCapOverride ?? byMem, byMem));
  }

  /**
   * Probe the visitor's WebGPU adapter (or CPU fallback) and start LIGHT (32 machines = 1 workgroup).
   * Capacity grows on demand when heavy work arrives; when `allowMax: true`, expands smoothly now.
   */
  initializeAndSize(opts?: InitializeArrayOptions): Promise<ArrayInfoSnapshot> {
    if (!opts?.forceResize && !opts?.allowMax) {
      if (this.initPromise) return this.initPromise;
      if (this.backend && this.info.state === 'ready' && !this.gpuCtx?.isLost()) {
        return Promise.resolve(this.getInfo());
      }
    }
    if (opts) {
      if (opts.forceCpu !== undefined) this.lastInitOpts.forceCpu = opts.forceCpu;
      if (opts.isPhoneOverride !== undefined) this.lastInitOpts.isPhoneOverride = opts.isPhoneOverride;
      if (opts.maxCapOverride !== undefined) this.lastInitOpts.maxCapOverride = opts.maxCapOverride;
      if (opts.gpuCtxOverride !== undefined) this.lastInitOpts.gpuCtxOverride = opts.gpuCtxOverride;
    }
    const p = this.enqueue(async () => {
      await this.doInitializeLight(opts);
      if (opts?.allowMax) {
        await this.sizeForDemand(Infinity, 'manual-max', {
          manualMax: true,
          signal: opts.signal,
        });
      }
      return this.info;
    });
    this.initPromise = p;
    void p.finally(() => {
      if (this.initPromise === p) {
        this.initPromise = null;
      }
    });
    return p;
  }

  /** Explicit `aq info --max` / `aq size --max`: manual override growing smoothly to measured headroom. */
  sizeToMax(signal?: AbortSignal): Promise<ArrayInfoSnapshot> {
    return this.initializeAndSize({
      ...this.lastInitOpts,
      allowMax: true,
      forceResize: true,
      signal,
    });
  }

  /** Explicit `aq size --auto` (and alias `--default`): return to demand-driven elastic sizing. */
  sizeToAuto(signal?: AbortSignal): Promise<ArrayInfoSnapshot> {
    return this.enqueue(async () => {
      const { controller, cleanup } = this.linkSignal(signal);
      try {
        this.clearIdleShrinkTimer();
        if (!this.backend || (this.backend.kind === 'webgpu' && this.gpuCtx?.isLost())) {
          await this.doInitializeLight({ ...this.lastInitOpts, signal: controller.signal });
        }
        this.info = {
          ...this.info,
          sizingMode: 'auto',
          isMaxSized: false,
        };
        await this.shrinkToLight(controller.signal);
        return this.info;
      } finally {
        cleanup();
      }
    });
  }

  /** Alias for `sizeToAuto` (redefined from Job 51's fixed default cap to auto elasticity). */
  sizeToDefault(signal?: AbortSignal): Promise<ArrayInfoSnapshot> {
    return this.sizeToAuto(signal);
  }

  private async doInitializeLight(opts?: InitializeArrayOptions): Promise<ArrayInfoSnapshot> {
    const { controller, cleanup } = this.linkSignal(opts?.signal);
    const signal = controller.signal;
    this.isSizing = true;
    this.clearIdleShrinkTimer();

    try {
      throwIfAborted(signal);
      const baseProfile = await detectComputerDeviceProfile({
        isPhoneOverride: opts?.isPhoneOverride ?? this.lastInitOpts.isPhoneOverride,
      });
      this.profile = baseProfile;

      this.info = {
        ...this.info,
        state: 'sizing',
        isPhone: baseProfile.isPhone,
        lowEnd: baseProfile.lowEnd,
        sizingMode: 'auto',
        isMaxSized: false,
        paused: false,
        pauseReason: null,
        adapterName: 'probing adapter…',
      };
      this.emit();

      let ctx: WebGpuContext | null = null;
      const forceCpu = opts?.forceCpu ?? this.lastInitOpts.forceCpu;
      const gpuOverride =
        opts?.gpuCtxOverride !== undefined ? opts.gpuCtxOverride : this.lastInitOpts.gpuCtxOverride;

      if (forceCpu) {
        ctx = null;
      } else if (gpuOverride !== undefined) {
        ctx = gpuOverride;
      } else if (this.gpuCtx && !this.gpuCtx.isLost()) {
        ctx = this.gpuCtx;
      } else {
        ctx = await probeWebGpuContext();
      }
      this.gpuCtx = ctx;

      if (ctx && !ctx.isLost()) {
        this.attachDeviceLostHandler(ctx);
        const profile = await detectComputerDeviceProfile({
          isPhoneOverride: opts?.isPhoneOverride ?? this.lastInitOpts.isPhoneOverride,
          maxStorageBufferBindingSize: ctx.probe.maxStorageBufferBindingSize,
          maxBufferSize: ctx.probe.maxBufferSize,
          maxComputeWorkgroupsPerDimension: ctx.probe.maxComputeWorkgroupsPerDimension,
          isFallbackAdapter: ctx.probe.isFallbackAdapter,
        });
        this.profile = profile;

        const adapterLimit = computeAdapterMachineLimit({
          maxStorageBufferBindingSize: ctx.probe.maxStorageBufferBindingSize,
          maxBufferSize: ctx.probe.maxBufferSize,
          maxComputeWorkgroupsPerDimension: ctx.probe.maxComputeWorkgroupsPerDimension,
          bytesPerMachine: estimateBytesPerMachine(),
          distinctRomBytesPerGroup: estimateDistinctRomBytesPerGroup(),
          traceBytesPerMachine: TRACE_BYTES_PER_MACHINE,
          memoryPressureFraction: profile.memoryPressureFraction,
          deviceMemoryGb: profile.deviceMemoryGb,
        });
        const maxOverride = opts?.maxCapOverride ?? this.lastInitOpts.maxCapOverride;
        this.hardwareLimitMachines = maxOverride
          ? Math.max(LANES_PER_GROUP, Math.min(adapterLimit, alignDownToGroup(maxOverride)))
          : adapterLimit;

        try {
          const budgetMs = profile.gpuDispatchBudgetMs;
          const frameBudgetMs = profile.growthFrameBudgetMs;
          const lightProbe = await this.probeCandidate(
            LANES_PER_GROUP,
            budgetMs,
            frameBudgetMs,
            signal
          );
          if (!ctx.isLost() && lightProbe.step.differentialOk) {
            const finalBackend =
              lightProbe.backend ?? (await WebGpuBitSlicedArray.create(ctx, LANES_PER_GROUP));
            this.backend?.dispose();
            this.backend = finalBackend;
            this.watchdog.reset();
            this.lastPerCycleMs = lightProbe.perCycleMs;

            const bench = await this.measureBackendThroughput(
              finalBackend,
              profile.isPhone || profile.lowEnd ? 16 : 32,
              signal
            );
            const headroomPct = computeHeadroomPct(lightProbe.step.dispatchMs, budgetMs);
            this.info = {
              state: 'ready',
              backend: 'webgpu',
              adapterName: ctx.probe.adapterName,
              isPhone: profile.isPhone,
              lowEnd: profile.lowEnd,
              sizingMode: 'auto',
              demandKind: 'light',
              machineCount: finalBackend.machineCount,
              isMaxSized: false,
              adapterLimitMachines: this.hardwareLimitMachines,
              peakReachedCount: Math.max(this.info.peakReachedCount, finalBackend.machineCount),
              headroomPct,
              lastDispatchMs: lightProbe.step.dispatchMs,
              dispatchBudgetMs: budgetMs,
              junctionsPerMachine: TOTAL_JUNCTIONS_PER_MACHINE,
              totalJunctions: finalBackend.machineCount * TOTAL_JUNCTIONS_PER_MACHINE,
              measuredJunctionEvalsPerSec: bench.junctionEvalsPerSec,
              measuredCyclesPerSec: bench.cyclesPerSec,
              probeSteps: [lightProbe.step],
              maxStorageBufferBindingSize: ctx.probe.maxStorageBufferBindingSize,
              maxBufferSize: ctx.probe.maxBufferSize,
              nativeBench: this.info.nativeBench,
              paused: false,
              pauseReason: null,
            };
            this.emit();
            return this.info;
          }
          lightProbe.backend?.dispose();
        } catch (err) {
          if (isAqCancelledError(err)) throw err;
          // Fall through cleanly to CPU bit-sliced fallback
        }
      }

      // CPU bit-sliced fallback: start light at 32 machines, no static cap beyond memory/frame budget
      this.gpuCtx = null;
      this.hardwareLimitMachines = this.computeCpuHardwareLimit();
      const cpuBudgetMs = baseProfile.cpuSliceBudgetMs;
      const cpuProbe = await this.probeCandidate(
        LANES_PER_GROUP,
        cpuBudgetMs,
        baseProfile.growthFrameBudgetMs,
        signal
      );
      const finalCpu = cpuProbe.backend ?? new CpuBitSlicedArray(LANES_PER_GROUP);
      this.backend?.dispose();
      this.backend = finalCpu;
      this.watchdog.reset();
      this.lastPerCycleMs = cpuProbe.perCycleMs;
      const bench = await this.measureBackendThroughput(finalCpu, 8, signal);

      this.info = {
        state: 'ready',
        backend: 'cpu',
        adapterName: finalCpu.adapterName,
        isPhone: baseProfile.isPhone,
        lowEnd: baseProfile.lowEnd,
        sizingMode: 'auto',
        demandKind: 'light',
        machineCount: finalCpu.machineCount,
        isMaxSized: false,
        adapterLimitMachines: this.hardwareLimitMachines,
        peakReachedCount: Math.max(this.info.peakReachedCount, finalCpu.machineCount),
        headroomPct: computeHeadroomPct(cpuProbe.step.dispatchMs, cpuBudgetMs),
        lastDispatchMs: cpuProbe.step.dispatchMs,
        dispatchBudgetMs: cpuBudgetMs,
        junctionsPerMachine: TOTAL_JUNCTIONS_PER_MACHINE,
        totalJunctions: finalCpu.machineCount * TOTAL_JUNCTIONS_PER_MACHINE,
        measuredJunctionEvalsPerSec: bench.junctionEvalsPerSec,
        measuredCyclesPerSec: bench.cyclesPerSec,
        probeSteps: [cpuProbe.step],
        maxStorageBufferBindingSize: 0,
        maxBufferSize: 0,
        nativeBench: this.info.nativeBench,
        paused: false,
        pauseReason: null,
      };
      this.emit();
      return this.info;
    } catch (err) {
      if (this.info.state === 'sizing') {
        this.info = {
          ...this.info,
          state: this.backend ? 'ready' : 'idle',
          adapterName: this.backend ? this.backend.adapterName : 'waiting for Linux shell...',
        };
        this.emit();
      }
      throw err;
    } finally {
      this.isSizing = false;
      cleanup();
    }
  }

  private async measureBackendThroughput(
    backend: Aq8rArrayBackend,
    totalCycles: number,
    signal?: AbortSignal
  ): Promise<{ cyclesPerSec: number; junctionEvalsPerSec: number; elapsedMs: number; parityOk: boolean }> {
    throwIfAborted(signal);
    backend.resetSharedRom(MONITOR_ROM_WORDS);
    const rx = encodeAscii('fib 10\n');
    backend.enqueueRxAll(rx);
    await backend.stepCycles(4, signal);

    const computeMs = await this.runChunkedCycles(backend, totalCycles, signal);

    const elapsedMs = Math.max(0.1, computeMs);
    const cyclesPerSec = Math.round((totalCycles / elapsedMs) * 1000);
    const junctionEvalsPerSec = Math.round(
      (backend.machineCount * totalCycles * TOTAL_JUNCTIONS_PER_MACHINE) / (elapsedMs / 1000)
    );

    const ref = new Aq8rRefMachine(MONITOR_ROM_WORDS);
    for (let i = 0; i < rx.length; i++) ref.bus.rxQueue.push(rx[i]);
    for (let i = 0; i < 4 + totalCycles; i++) ref.step();
    const rSnap = ref.snapshot();
    const snaps = await backend.readMachineSnapshots([0, backend.machineCount - 1]);
    const parityOk = snaps.every(
      (s) =>
        s.pc === rSnap.pc &&
        s.z === rSnap.z &&
        s.c === rSnap.c &&
        s.halt === rSnap.halt &&
        s.regs[0] === rSnap.regs[0] &&
        s.regs[1] === rSnap.regs[1] &&
        s.regs[2] === rSnap.regs[2] &&
        s.regs[3] === rSnap.regs[3]
    );

    return {
      cyclesPerSec,
      junctionEvalsPerSec,
      elapsedMs: Number(elapsedMs.toFixed(2)),
      parityOk,
    };
  }

  private async ensureReadyForDemand(
    targetMachines: number,
    demandKind: ArrayDemandKind,
    signal?: AbortSignal
  ): Promise<{ backend: Aq8rArrayBackend; growthSteps: SizingProbeStep[] }> {
    if (this.info.paused) {
      throw new Error('paused to keep this device responsive');
    }
    return this.sizeForDemand(targetMachines, demandKind, { signal });
  }

  /**
   * Frame-budgeted adaptive cycle runner:
   * - Keeps each GPU dispatch within ~8 ms and each CPU slice within ~8-12 ms.
   * - For light demand (32 machines), ramps cycles per frame high (up to 512 GPU / 32 CPU)
   *   so single commands run at peak speed while holding the frame budget.
   * - Yields to the next animation frame between chunks, pauses when hidden/off-screen.
   * - Checks AbortSignal before every chunk for immediate Ctrl-C cancellation.
   * - Feeds frame times into ArrayWatchdog (>100 ms x3 -> step down, then pause).
   */
  private async runChunkedCycles(
    backend: Aq8rArrayBackend,
    totalCycles: number,
    signal?: AbortSignal
  ): Promise<number> {
    const budgetMs =
      backend.kind === 'webgpu'
        ? (this.profile?.gpuDispatchBudgetMs ?? DEFAULT_GPU_FRAME_BUDGET_MS)
        : this.info.lowEnd || this.info.isPhone
          ? 8
          : (this.profile?.cpuSliceBudgetMs ?? DEFAULT_CPU_SLICE_BUDGET_MS);
    const isLight = backend.machineCount <= LANES_PER_GROUP;
    const maxChunk =
      backend.kind === 'webgpu' ? (isLight ? 512 : 128) : isLight ? 32 : 8;
    // Start chunk aggressively for light demand based on measured per-cycle cost, conservatively for heavy
    const estInitial =
      this.lastPerCycleMs > 0
        ? Math.floor((budgetMs * 0.65) / Math.max(0.01, this.lastPerCycleMs))
        : 8;
    let chunk = Math.max(
      backend.kind === 'webgpu' ? 8 : 2,
      Math.min(maxChunk, isLight ? Math.max(16, estInitial) : Math.min(32, Math.max(8, estInitial)))
    );
    let remaining = totalCycles;
    let computeMs = 0;
    let effectiveMachineCount = backend.machineCount;

    while (remaining > 0) {
      throwIfAborted(signal);
      if (this.info.paused) {
        throw new AqCancelledError('paused to keep this device responsive');
      }
      if (!this.isSizing) {
        await this.waitWhileHidden(signal);
      }

      const step = Math.min(chunk, remaining);
      const t0 = performance.now();
      await backend.stepCycles(step, signal);
      const wallDt = Math.max(0.05, performance.now() - t0);
      const stepComputeMs =
        backend instanceof CpuBitSlicedArray ? backend.lastStepComputeMs : wallDt;
      const stepSliceMs =
        backend instanceof CpuBitSlicedArray ? backend.lastStepMaxSliceMs : wallDt;
      computeMs += stepComputeMs;
      remaining -= step;

      if (step > 0 && Number.isFinite(stepSliceMs)) {
        this.lastPerCycleMs = stepSliceMs / step;
      }

      // Adapt chunk size dynamically to hold the frame budget while maximizing speed when light
      if (stepSliceMs > budgetMs * 1.15 && chunk > 1) {
        chunk = Math.max(1, Math.floor((step * budgetMs * 0.85) / stepSliceMs));
      } else if (stepSliceMs < budgetMs * 0.55 && remaining > chunk) {
        const scale = stepSliceMs < budgetMs * 0.25 ? 2.0 : 1.5;
        chunk = Math.min(maxChunk, Math.max(chunk + 1, Math.floor(chunk * scale)));
      }

      let yieldMs = 0;
      if (remaining > 0) {
        yieldMs = await nextAnimationFrameMs(signal);
      }

      const observedFrameMs = this.isVisiblyActive() ? Math.max(stepSliceMs, yieldMs) : stepSliceMs;
      const action = this.watchdog.recordFrameMs(observedFrameMs, effectiveMachineCount);
      if (action.kind === 'step-down') {
        chunk = 1;
        effectiveMachineCount = action.nextMachineCount;
        this.pendingStepDownCount = action.nextMachineCount;
      } else if (action.kind === 'pause') {
        this.pauseByWatchdog(action.reason);
        throw new AqCancelledError('paused to keep this device responsive');
      }
    }

    return Math.max(0.1, computeMs);
  }

  /**
   * Light demand by default (`32` machines at peak cycles/frame unless `--machines N` or `--max` is set).
   * Verifies every active machine matches the single-machine AQ-8R reference.
   */
  runFib(n = 10, signal?: AbortSignal, requestedMachines?: number): Promise<AqFibResult> {
    return this.enqueue(async () => {
      const { controller, cleanup } = this.linkSignal(signal);
      try {
        const clampedN = Math.max(1, Math.min(32, Math.floor(n)));
        const demand =
          requestedMachines && requestedMachines > LANES_PER_GROUP
            ? alignUpToGroup(requestedMachines)
            : LANES_PER_GROUP;
        const kind: ArrayDemandKind = demand > LANES_PER_GROUP ? 'batch' : 'light';
        const { backend } = await this.ensureReadyForDemand(demand, kind, controller.signal);
        const cmdLine = `fib ${clampedN}`;
        const refRes = runMonitorRef(cmdLine, 24000);

        backend.resetSharedRom(MONITOR_ROM_WORDS);
        backend.enqueueRxAll(encodeAscii(`${cmdLine}\n`));
        const elapsedMs = Number(
          (await this.runChunkedCycles(backend, refRes.cycles, controller.signal)).toFixed(2)
        );
        const allRaw = await backend.readAllTxStrings();
        const perMachineOutputs = allRaw.map((raw) => formatMonitorOutput(raw, cmdLine));
        let matchedCount = 0;
        for (let m = 0; m < perMachineOutputs.length; m++) {
          if (perMachineOutputs[m] === refRes.output) matchedCount++;
        }

        const totalJunctionEvals = backend.machineCount * refRes.cycles * TOTAL_JUNCTIONS_PER_MACHINE;
        const junctionEvalsPerSec = Math.round(totalJunctionEvals / (elapsedMs / 1000));

        await this.applyPendingStepDown();
        if (backend.machineCount > LANES_PER_GROUP) {
          this.scheduleIdleShrink();
        }

        return {
          n: clampedN,
          output: refRes.output,
          machineCount: backend.machineCount,
          matchedCount,
          exactMatch: matchedCount === backend.machineCount,
          cycles: refRes.cycles,
          totalJunctionEvals,
          elapsedMs,
          junctionEvalsPerSec,
          perMachineOutputs,
        };
      } finally {
        cleanup();
      }
    });
  }

  /**
   * Record a compressed AQTRACE1 GPU trace of `aq fib N`.
   */
  recordFibTrace(opts: AqTraceOptions = {}, signal?: AbortSignal): Promise<AqTraceRecordResult> {
    return this.enqueue(async () => {
      const { controller, cleanup } = this.linkSignal(signal);
      try {
        const clampedN = Math.max(1, Math.min(32, Math.floor(opts.fibN ?? 10)));
        const minNeeded = Math.max(
          LANES_PER_GROUP,
          opts.sampleCount ?? LANES_PER_GROUP,
          (opts.machineIndex ?? 0) + 1
        );
        const { backend } = await this.ensureReadyForDemand(
          minNeeded,
          minNeeded > LANES_PER_GROUP ? 'batch' : 'light',
          controller.signal
        );
        const cmdLine = `fib ${clampedN}`;
        const refRes = runMonitorRef(cmdLine, 24000);
        const res = await recordAqFibTrace({
          gpuCtx: this.gpuCtx,
          backend,
          romWords: MONITOR_ROM_WORDS,
          fibN: clampedN,
          cycles: refRes.cycles,
          expectedOutput: refRes.output,
          formatMonitorOutput,
          machineIndex: opts.machineIndex,
          sampleCount: opts.sampleCount,
          download: opts.download,
          signal: controller.signal,
          waitWhileHidden: (sig) => this.waitWhileHidden(sig),
        });
        if (backend.machineCount > LANES_PER_GROUP) {
          this.scheduleIdleShrink();
        }
        return res;
      } finally {
        cleanup();
      }
    });
  }

  /**
   * Run a program on the elastic array:
   * - Single program: light demand (32 machines at peak cycles/frame).
   * - Batch (`--batch`, multiple inputs) or explicit `--machines N` / `--broadcast`:
   *   grows smoothly to queued demand (or measured headroom), executing in waves if queued
   *   items exceed measured headroom, verifying every single machine against the reference.
   */
  runProgram(spec: {
    program: string;
    args?: string[];
    programSource?: string;
    batchMode?: boolean;
    broadcastMax?: boolean;
    requestedMachines?: number;
    signal?: AbortSignal;
  }): Promise<AqRunResult> {
    return this.enqueue(async () => {
      const { controller, cleanup } = this.linkSignal(spec.signal);
      const signal = controller.signal;
      try {
        const args = spec.args ?? [];
        const isAsmSource = Boolean(spec.programSource) || looksLikeAssembly(spec.program);

        // Mode 1: Batch of Monitor commands
        if (!isAsmSource && (spec.batchMode || (spec.program === 'fib' && args.length > 1))) {
          const commands =
            spec.program === 'fib' && args.length > 1
              ? args.map((a) => `fib ${a}`)
              : [spec.program, ...args].filter((s) => s.trim().length > 0);
          if (commands.length === 0) {
            throw new Error('No batch commands supplied.');
          }

          const demand = spec.broadcastMax
            ? Infinity
            : Math.max(
                alignUpToGroup(commands.length),
                spec.requestedMachines ? alignUpToGroup(spec.requestedMachines) : LANES_PER_GROUP
              );
          const { backend, growthSteps } = await this.ensureReadyForDemand(demand, 'batch', signal);
          const M = backend.machineCount;

          // Compute exact reference once per unique command string (fast for large batches!)
          const refCache = new Map<string, { cmd: string; cycles: number; rawTx: string; output: string }>();
          let refSliceStart = performance.now();
          for (const c of commands) {
            if (refCache.has(c)) continue;
            throwIfAborted(signal);
            refCache.set(c, { cmd: c, ...runMonitorRef(c, 24000) });
            if (performance.now() - refSliceStart >= DEFAULT_CPU_SLICE_BUDGET_MS) {
              await nextAnimationFrameMs(signal);
              refSliceStart = performance.now();
            }
          }
          const refs = commands.map((c) => refCache.get(c)!);

          // Execute in waves of M machines if queued batch size exceeds reached headroom
          const totalItems = Math.max(M, refs.length);
          const waves = Math.ceil(totalItems / M);
          let totalElapsedMs = 0;
          let totalCyclesRun = 0;
          let matchedCount = 0;
          const batchItems: NonNullable<AqRunResult['batchItems']> = [];

          for (let wave = 0; wave < waves; wave++) {
            throwIfAborted(signal);
            const waveBase = wave * M;
            let waveMaxCycles = 0;
            const perMachineRx: Uint8Array[] = new Array(M);
            const waveRefs: Array<{ cmd: string; cycles: number; output: string }> = new Array(M);
            for (let m = 0; m < M; m++) {
              const globalIdx = waveBase + m;
              const item = refs[globalIdx % refs.length];
              waveRefs[m] = item;
              if (item.cycles > waveMaxCycles) waveMaxCycles = item.cycles;
              perMachineRx[m] = encodeAscii(`${item.cmd}\n`);
            }

            backend.resetSharedRom(MONITOR_ROM_WORDS);
            backend.enqueueRxPerMachine(perMachineRx);
            totalElapsedMs += await this.runChunkedCycles(backend, waveMaxCycles, signal);
            totalCyclesRun += waveMaxCycles;
            const allRaw = await backend.readAllTxStrings();

            for (let m = 0; m < M; m++) {
              const globalIdx = waveBase + m;
              if (globalIdx >= totalItems) break;
              const item = waveRefs[m];
              const got = formatMonitorOutput(allRaw[m], item.cmd);
              const ok = got === item.output;
              if (ok) matchedCount++;
              if (globalIdx < refs.length && batchItems.length < 64) {
                batchItems.push({
                  machineIndex: globalIdx,
                  input: item.cmd,
                  output: got,
                  expected: item.output,
                  matched: ok,
                });
              }
            }
          }

          await this.applyPendingStepDown();
          if (M > LANES_PER_GROUP) this.scheduleIdleShrink();
          const elapsedMs = Number(Math.max(0.1, totalElapsedMs).toFixed(2));
          const totalJunctionEvals = M * totalCyclesRun * TOTAL_JUNCTIONS_PER_MACHINE;
          return {
            mode: 'batch',
            label: `${commands.length} inputs across ${M} machines${waves > 1 ? ` (${waves} waves)` : ''}`,
            machineCount: M,
            matchedCount,
            exactMatch: matchedCount === totalItems,
            cycles: totalCyclesRun,
            totalJunctionEvals,
            elapsedMs,
            junctionEvalsPerSec: Math.round(totalJunctionEvals / (elapsedMs / 1000)),
            growthSteps,
            batchItems,
          };
        }

        // Mode 2: Monitor command broadcast (light by default; expands on --broadcast or --machines N)
        if (!isAsmSource) {
          const demand = spec.broadcastMax
            ? Infinity
            : spec.requestedMachines && spec.requestedMachines > LANES_PER_GROUP
              ? alignUpToGroup(spec.requestedMachines)
              : LANES_PER_GROUP;
          const kind: ArrayDemandKind = demand > LANES_PER_GROUP ? 'batch' : 'light';
          const { backend, growthSteps } = await this.ensureReadyForDemand(demand, kind, signal);
          const M = backend.machineCount;

          const cmdLine = [spec.program, ...args].join(' ').trim();
          const refRes = runMonitorRef(cmdLine, 24000);
          backend.resetSharedRom(MONITOR_ROM_WORDS);
          backend.enqueueRxAll(encodeAscii(`${cmdLine}\n`));
          const elapsedMs = Number((await this.runChunkedCycles(backend, refRes.cycles, signal)).toFixed(2));
          const allRaw = await backend.readAllTxStrings();
          let matchedCount = 0;
          for (let m = 0; m < M; m++) {
            if (formatMonitorOutput(allRaw[m], cmdLine) === refRes.output) matchedCount++;
          }
          await this.applyPendingStepDown();
          if (M > LANES_PER_GROUP) this.scheduleIdleShrink();
          const totalJunctionEvals = M * refRes.cycles * TOTAL_JUNCTIONS_PER_MACHINE;
          return {
            mode: 'broadcast',
            label: cmdLine,
            machineCount: M,
            matchedCount,
            exactMatch: matchedCount === M,
            cycles: refRes.cycles,
            totalJunctionEvals,
            elapsedMs,
            junctionEvalsPerSec: Math.round(totalJunctionEvals / (elapsedMs / 1000)),
            growthSteps,
            uniqueOutput: refRes.output,
          };
        }

        // Mode 3: Assembled AQ-8R program (file or inline)
        const rawSrc = spec.programSource ?? spec.program;
        const isFileOrMultiline = Boolean(spec.programSource) || rawSrc.includes('\n');
        const normalized = isFileOrMultiline
          ? rawSrc
          : rawSrc
              .split(';')
              .map((l) => l.trim())
              .filter((l) => l.length > 0)
              .join('\n');
        const { words } = assembleAq8r(normalized, 0);

        if (args.length > 0) {
          const demand = spec.broadcastMax
            ? Infinity
            : Math.max(
                alignUpToGroup(args.length),
                spec.requestedMachines ? alignUpToGroup(spec.requestedMachines) : LANES_PER_GROUP
              );
          const { backend, growthSteps } = await this.ensureReadyForDemand(demand, 'batch', signal);
          const M = backend.machineCount;

          const refs: Array<{
            input: string;
            rx: string;
            cycles: number;
            output: string;
            halted: boolean;
            regs: [number, number, number, number];
          }> = [];
          let refSliceStart = performance.now();
          for (const arg of args) {
            throwIfAborted(signal);
            const rx = arg.endsWith('\n') ? arg : `${arg}\n`;
            refs.push({ input: arg, rx, ...runRomRef(words, rx, 12000) });
            if (performance.now() - refSliceStart >= DEFAULT_CPU_SLICE_BUDGET_MS) {
              await nextAnimationFrameMs(signal);
              refSliceStart = performance.now();
            }
          }
          const totalItems = Math.max(M, refs.length);
          const waves = Math.ceil(totalItems / M);
          let totalElapsedMs = 0;
          let totalCyclesRun = 0;
          let matchedCount = 0;
          const batchItems: NonNullable<AqRunResult['batchItems']> = [];

          for (let wave = 0; wave < waves; wave++) {
            throwIfAborted(signal);
            const waveBase = wave * M;
            let waveMaxCycles = 0;
            const perMachineRx: Uint8Array[] = new Array(M);
            for (let m = 0; m < M; m++) {
              const item = refs[(waveBase + m) % refs.length];
              if (item.cycles > waveMaxCycles) waveMaxCycles = item.cycles;
              perMachineRx[m] = encodeAscii(item.rx);
            }
            backend.resetSharedRom(words);
            backend.enqueueRxPerMachine(perMachineRx);
            totalElapsedMs += await this.runChunkedCycles(backend, waveMaxCycles, signal);
            totalCyclesRun += waveMaxCycles;
            const allRaw = await backend.readAllTxStrings();

            for (let m = 0; m < M; m++) {
              const globalIdx = waveBase + m;
              if (globalIdx >= totalItems) break;
              const item = refs[globalIdx % refs.length];
              const got = allRaw[m].replace(/\r/g, '').trimEnd();
              const ok = got === item.output;
              if (ok) matchedCount++;
              if (globalIdx < refs.length && batchItems.length < 64) {
                batchItems.push({
                  machineIndex: globalIdx,
                  input: item.input,
                  output: got,
                  expected: item.output,
                  matched: ok,
                });
              }
            }
          }
          await this.applyPendingStepDown();
          if (M > LANES_PER_GROUP) this.scheduleIdleShrink();
          const elapsedMs = Number(Math.max(0.1, totalElapsedMs).toFixed(2));
          const totalJunctionEvals = M * totalCyclesRun * TOTAL_JUNCTIONS_PER_MACHINE;
          return {
            mode: 'batch',
            label: `${spec.program} (${args.length} inputs across ${M} machines)`,
            machineCount: M,
            matchedCount,
            exactMatch: matchedCount === totalItems,
            cycles: totalCyclesRun,
            totalJunctionEvals,
            elapsedMs,
            junctionEvalsPerSec: Math.round(totalJunctionEvals / (elapsedMs / 1000)),
            growthSteps,
            batchItems,
          };
        }

        // Single assembled program: light demand unless --broadcast or --machines N
        const demand = spec.broadcastMax
          ? Infinity
          : spec.requestedMachines && spec.requestedMachines > LANES_PER_GROUP
            ? alignUpToGroup(spec.requestedMachines)
            : LANES_PER_GROUP;
        const kind: ArrayDemandKind = demand > LANES_PER_GROUP ? 'batch' : 'light';
        const { backend, growthSteps } = await this.ensureReadyForDemand(demand, kind, signal);
        const M = backend.machineCount;

        const refRes = runRomRef(words, '', 12000);
        backend.resetSharedRom(words);
        const elapsedMs = Number((await this.runChunkedCycles(backend, refRes.cycles, signal)).toFixed(2));
        const allRaw = await backend.readAllTxStrings();
        let matchedCount = 0;
        for (let m = 0; m < M; m++) {
          const got = allRaw[m].replace(/\r/g, '').trimEnd();
          if (got === refRes.output) matchedCount++;
        }

        let uniqueOutput = refRes.output;
        if (uniqueOutput.length === 0) {
          const snaps = await backend.readMachineSnapshots([0, M - 1]);
          const regsMatch = snaps.every(
            (s) =>
              s.regs[0] === refRes.regs[0] &&
              s.regs[1] === refRes.regs[1] &&
              s.regs[2] === refRes.regs[2] &&
              s.regs[3] === refRes.regs[3]
          );
          if (!regsMatch) matchedCount = 0;
          uniqueOutput = `R0=${refRes.regs[0]} R1=${refRes.regs[1]} R2=${refRes.regs[2]} R3=${refRes.regs[3]}`;
        }

        await this.applyPendingStepDown();
        if (M > LANES_PER_GROUP) this.scheduleIdleShrink();
        const totalJunctionEvals = M * refRes.cycles * TOTAL_JUNCTIONS_PER_MACHINE;
        return {
          mode: 'broadcast',
          label: spec.program,
          machineCount: M,
          matchedCount,
          exactMatch: matchedCount === M,
          cycles: refRes.cycles,
          totalJunctionEvals,
          elapsedMs,
          junctionEvalsPerSec: Math.round(totalJunctionEvals / (elapsedMs / 1000)),
          growthSteps,
          uniqueOutput,
        };
      } finally {
        cleanup();
      }
    });
  }

  /**
   * Heavy throughput demand (`aq bench`):
   * Grows capacity smoothly to the device's real measured headroom, runs the sustained
   * throughput benchmark, verifies exact parity, and schedules idle shrink back to light.
   */
  runBenchmark(cycles?: number, signal?: AbortSignal): Promise<AqBenchResult> {
    return this.enqueue(async () => {
      const { controller, cleanup } = this.linkSignal(signal);
      try {
        const { backend, growthSteps } = await this.ensureReadyForDemand(
          Infinity,
          'bench',
          controller.signal
        );
        const targetCycles =
          cycles ??
          (backend.kind === 'webgpu'
            ? this.info.isPhone || this.info.lowEnd
              ? 48
              : 96
            : 16);
        const res = await this.measureBackendThroughput(backend, targetCycles, controller.signal);
        const totalJunctionEvals = backend.machineCount * targetCycles * TOTAL_JUNCTIONS_PER_MACHINE;

        this.info = {
          ...this.info,
          measuredJunctionEvalsPerSec: res.junctionEvalsPerSec,
          measuredCyclesPerSec: res.cyclesPerSec,
        };
        this.emit();
        await this.applyPendingStepDown();
        this.scheduleIdleShrink();

        return {
          backend: backend.kind,
          adapterName: backend.adapterName,
          machineCount: backend.machineCount,
          cycles: targetCycles,
          totalJunctionEvals,
          elapsedMs: res.elapsedMs,
          cyclesPerSec: res.cyclesPerSec,
          junctionEvalsPerSec: res.junctionEvalsPerSec,
          parityOk: res.parityOk,
          headroomPct: this.info.headroomPct,
          growthSteps,
        };
      } finally {
        cleanup();
      }
    });
  }

  /**
   * Run `aq bench --native`: side-by-side 200-junction Fibonacci vs matched-width native
   * and scalar native, with verification before any rate or ratio shows.
   */
  runNativeBenchmark(opts: NativeBenchOptions = {}): Promise<AqNativeBenchResult> {
    return this.enqueue(async () => {
      const { controller, cleanup } = this.linkSignal(opts.signal);
      try {
        await this.ensureReadyForDemand(LANES_PER_GROUP, 'light', controller.signal);
        const res = await runFibNativeBenchmark(this.gpuCtx, {
          isPhone: this.info.isPhone,
          lowEnd: this.info.lowEnd,
          ...opts,
          signal: controller.signal,
        });
        const verifiedRatios =
          res.allVerified &&
          res.ratioVsBitSlicedNative !== null &&
          res.ratioVsScalarNative !== null;

        this.info = {
          ...this.info,
          nativeBench: verifiedRatios ? res : null,
        };
        this.emit();
        return res;
      } catch (err) {
        if (!isAqCancelledError(err)) {
          this.info = {
            ...this.info,
            nativeBench: null,
          };
          this.emit();
        }
        throw err;
      } finally {
        cleanup();
      }
    });
  }

  /**
   * Run the engine's 1,000-program differential gate at the elastically grown size
   * (expanding up to `programCount` or the device's measured headroom).
   */
  runDifferentialGate(
    programCount = 1000,
    cyclesPerProgram = 24,
    onProgress?: (msg: string) => void,
    signal?: AbortSignal
  ): Promise<ArrayDifferentialResult> {
    return this.enqueue(async () => {
      const { controller, cleanup } = this.linkSignal(signal);
      try {
        const demand = alignUpToGroup(programCount);
        const { backend } = await this.ensureReadyForDemand(demand, 'verify', controller.signal);
        const res = await runArrayDifferentialGate(
          backend,
          programCount,
          cyclesPerProgram,
          onProgress,
          controller.signal
        );
        if (backend.machineCount > LANES_PER_GROUP) {
          this.scheduleIdleShrink();
        }
        return res;
      } finally {
        cleanup();
      }
    });
  }

  dispose(): void {
    this.clearIdleShrinkTimer();
    this.cancelActive();
    this.gpuLostUnsub?.();
    this.gpuLostUnsub = null;
    this.backend?.dispose();
    this.backend = null;
    try {
      this.gpuCtx?.device.destroy?.();
    } catch {
      // ignore
    }
    this.gpuCtx = null;
  }
}

function looksLikeAssembly(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.includes('\n') || trimmed.includes(';')) return true;
  return /^(LDI|ADD|SUB|AND|XOR|OR|ADDI|CMPI|LD|ST|LDR|STR|JMP|JAL|BEQ|BNE|BCS|BCC|RET|MOV|SHR|SHL|CMP|LDROM|HALT|NOP)\b/i.test(
    trimmed
  );
}

void USER_CODE_BASE;
void JUNCTION_BREAKDOWN;

export function renderArrayStatusText(
  info: ArrayInfoSnapshot,
  copyFields: Record<string, string> = {}
): string {
  if (info.paused || info.state === 'paused') {
    return 'paused to keep this device responsive';
  }
  if (info.state === 'idle' || info.state === 'sizing') {
    return (
      copyFields['Array sizing label'] ||
      'probing the AQ-8R junction array on this device...'
    );
  }
  const tpl =
    info.backend === 'webgpu'
      ? copyFields['Array ready template'] ||
        'sized to demand: {machines} AQ-8R machines · headroom {headroom}% · {rate} on {adapter} · run aq in Linux'
      : copyFields['Array fallback template'] ||
        'sized to demand: {machines} AQ-8R machines · headroom {headroom}% · {rate} (CPU fallback) · run aq in Linux';

  const base = tpl
    .replace('{machines}', info.machineCount.toLocaleString('en-US'))
    .replace('{headroom}', String(info.headroomPct))
    .replace('{totalJunctions}', info.totalJunctions.toLocaleString('en-US'))
    .replace('{rate}', formatJunctionRate(info.measuredJunctionEvalsPerSec))
    .replace('{adapter}', info.adapterName);

  const nb = info.nativeBench;
  if (
    nb &&
    nb.allVerified &&
    nb.ratioVsBitSlicedNative !== null &&
    nb.ratioVsScalarNative !== null
  ) {
    const ratioTpl =
      copyFields['Array native bench template'] ||
      '200-junction Fibonacci: {ratioBitSliced}× bit-sliced native, {ratioScalar}× scalar native (measured on this device) · 1.1× the speed and energy efficiency of matched-width native code, Tesla T4, measured';
    const ratioText = ratioTpl
      .replace('{ratioBitSliced}', formatRatioNumber(nb.ratioVsBitSlicedNative))
      .replace('{ratioScalar}', formatRatioNumber(nb.ratioVsScalarNative));
    return `${base} · ${ratioText}`;
  }

  return base;
}

export const aqArrayManager = new AqArrayManager();
