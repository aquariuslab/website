import { LANES_PER_GROUP } from './netlistCompile';

export type ArrayWatchdogReason = 'slow-frames' | 'device-lost';

export interface ComputerDeviceSignals {
  readonly isPhone: boolean;
  readonly deviceMemoryGb: number | undefined;
  readonly hardwareConcurrency: number;
  readonly maxStorageBufferBindingSize: number | undefined;
  readonly maxBufferSize?: number | undefined;
  readonly maxComputeWorkgroupsPerDimension: number | undefined;
  readonly isFallbackAdapter: boolean;
  readonly reducedMotion: boolean;
  readonly batterySaver: boolean;
  readonly saveData: boolean;
}

export interface ComputerDeviceProfile {
  readonly isPhone: boolean;
  readonly lowEnd: boolean;
  readonly reducedMotion: boolean;
  readonly batterySaver: boolean;
  /** Minimum physical allocation unit (1 bit-sliced workgroup = 32 machines). */
  readonly minMachineCount: number;
  /** Target GPU dispatch budget per frame chunk (ms). */
  readonly gpuDispatchBudgetMs: number;
  /** Target main-thread slice budget per frame chunk (ms). */
  readonly cpuSliceBudgetMs: number;
  /** Maximum frame delta budget while growing capacity (ms). */
  readonly growthFrameBudgetMs: number;
  /** Safe fraction of adapter binding/buffer limit to target before real allocation probing. */
  readonly memoryPressureFraction: number;
  /** Device memory in GiB when exposed by the browser. */
  readonly deviceMemoryGb: number | undefined;
  readonly reason: string;
}

export const ARRAY_WATCHDOG_FRAME_MS = 100;
export const ARRAY_WATCHDOG_CONSECUTIVE_FRAMES = 3;
export const DEFAULT_GPU_FRAME_BUDGET_MS = 8;
export const DEFAULT_CPU_SLICE_BUDGET_MS = 12;

const MIB = 1024 * 1024;
const BATTERY_PROBE_TIMEOUT_MS = 250;

export class AqCancelledError extends Error {
  readonly cancelled = true;
  constructor(message = 'cancelled') {
    super(message);
    this.name = 'AqCancelledError';
  }
}

export function isAqCancelledError(err: unknown): boolean {
  return (
    err instanceof AqCancelledError ||
    (typeof err === 'object' && err !== null && (err as { name?: string }).name === 'AbortError')
  );
}

export function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new AqCancelledError();
  }
}

interface BatteryManagerLike {
  readonly charging?: boolean;
  readonly level?: number;
}

export function detectPhoneViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const mobileUa = /iPhone|iPod|Android.*Mobile|Mobile Safari/i.test(ua);
  const narrowScreen = window.innerWidth > 0 && window.innerWidth <= 520;
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return mobileUa || (narrowScreen && coarsePointer) || narrowScreen;
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

async function detectBatterySaver(): Promise<boolean> {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    getBattery?: () => Promise<BatteryManagerLike>;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  if (typeof nav.getBattery !== 'function') return false;
  try {
    const battery = await Promise.race([
      nav.getBattery(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), BATTERY_PROBE_TIMEOUT_MS)),
    ]);
    if (!battery) return false;
    return (
      battery.charging === false &&
      typeof battery.level === 'number' &&
      Number.isFinite(battery.level) &&
      battery.level <= 0.25
    );
  } catch {
    return false;
  }
}

/**
 * Pure classifier computing responsiveness frame budgets and memory-pressure ratios
 * from hardware signals. Never imposes static default machine-count ceilings.
 */
export function classifyComputerProfile(signals: ComputerDeviceSignals): ComputerDeviceProfile {
  const memGb =
    typeof signals.deviceMemoryGb === 'number' &&
    Number.isFinite(signals.deviceMemoryGb) &&
    signals.deviceMemoryGb > 0
      ? signals.deviceMemoryGb
      : undefined;
  const cores =
    Number.isFinite(signals.hardwareConcurrency) && signals.hardwareConcurrency > 0
      ? signals.hardwareConcurrency
      : 4;
  const maxStorage =
    typeof signals.maxStorageBufferBindingSize === 'number' &&
    Number.isFinite(signals.maxStorageBufferBindingSize) &&
    signals.maxStorageBufferBindingSize > 0
      ? signals.maxStorageBufferBindingSize
      : undefined;

  const veryLowMemory = memGb !== undefined && memGb <= 2;
  const lowMemory = memGb !== undefined && memGb <= 4;
  const fewCores = cores <= 4;
  const weakAdapter =
    signals.isFallbackAdapter ||
    (maxStorage !== undefined && maxStorage < 128 * MIB) ||
    (signals.maxComputeWorkgroupsPerDimension !== undefined &&
      signals.maxComputeWorkgroupsPerDimension < 1024);
  const constrainedPower = signals.reducedMotion || signals.batterySaver || signals.saveData;

  const lowEnd =
    signals.isPhone ||
    lowMemory ||
    fewCores ||
    weakAdapter ||
    constrainedPower;

  // Fraction of adapter buffer limit considered safe under memory pressure (never a static machine cap)
  const memoryPressureFraction = veryLowMemory
    ? 0.25
    : lowMemory || signals.isPhone
      ? 0.4
      : 0.65;

  return {
    isPhone: signals.isPhone,
    lowEnd,
    reducedMotion: signals.reducedMotion,
    batterySaver: signals.batterySaver || signals.saveData,
    minMachineCount: LANES_PER_GROUP,
    gpuDispatchBudgetMs: DEFAULT_GPU_FRAME_BUDGET_MS,
    cpuSliceBudgetMs: lowEnd ? 8 : DEFAULT_CPU_SLICE_BUDGET_MS,
    growthFrameBudgetMs: signals.isPhone || lowEnd ? 28 : 36,
    memoryPressureFraction,
    deviceMemoryGb: memGb,
    reason:
      `phone=${signals.isPhone} mem=${memGb ?? 'n/a'}GB cores=${cores} ` +
      `storage=${maxStorage ? `${Math.round(maxStorage / MIB)}MiB` : 'n/a'} ` +
      `fallback=${signals.isFallbackAdapter} reducedMotion=${signals.reducedMotion} ` +
      `batterySaver=${signals.batterySaver || signals.saveData}`,
  };
}

/**
 * Compute the physical WebGPU machine limit purely from adapter limits and memory pressure
 * (no hardcoded desktop/phone machine ceilings). Real allocation success and frame budgets
 * bound actual growth below this physical limit.
 */
export function computeAdapterMachineLimit(params: {
  maxStorageBufferBindingSize: number;
  maxBufferSize: number;
  maxComputeWorkgroupsPerDimension: number;
  bytesPerMachine: number;
  distinctRomBytesPerGroup: number;
  traceBytesPerMachine: number;
  memoryPressureFraction: number;
  deviceMemoryGb?: number;
}): number {
  const effectiveBufLimit = Math.min(
    params.maxStorageBufferBindingSize,
    params.maxBufferSize
  );
  const hostMemBytes =
    params.deviceMemoryGb !== undefined && params.deviceMemoryGb > 0
      ? params.deviceMemoryGb * 1024 * MIB * 0.12
      : effectiveBufLimit;
  const memBudget = Math.min(
    effectiveBufLimit * Math.max(0.15, Math.min(0.85, params.memoryPressureFraction)),
    hostMemBytes
  );
  const largestBufferPerMachine = Math.max(
    params.bytesPerMachine,
    params.distinctRomBytesPerGroup / LANES_PER_GROUP,
    params.traceBytesPerMachine
  );
  const maxByMem = Math.floor(memBudget / Math.max(1, largestBufferPerMachine));
  const maxByWg = params.maxComputeWorkgroupsPerDimension * LANES_PER_GROUP;
  const aligned =
    Math.floor(Math.min(maxByMem, maxByWg) / LANES_PER_GROUP) * LANES_PER_GROUP;
  return Math.max(LANES_PER_GROUP, aligned);
}

/** Round `n` up to the nearest multiple of `LANES_PER_GROUP` (32), at least 32. */
export function alignUpToGroup(n: number): number {
  if (!Number.isFinite(n) || n <= LANES_PER_GROUP) return LANES_PER_GROUP;
  return Math.ceil(n / LANES_PER_GROUP) * LANES_PER_GROUP;
}

/** Round `n` down to the nearest multiple of `LANES_PER_GROUP` (32), at least 32. */
export function alignDownToGroup(n: number): number {
  if (!Number.isFinite(n) || n <= LANES_PER_GROUP) return LANES_PER_GROUP;
  return Math.max(LANES_PER_GROUP, Math.floor(n / LANES_PER_GROUP) * LANES_PER_GROUP);
}

/** Compute remaining frame-budget headroom percentage (0..100). */
export function computeHeadroomPct(dispatchMs: number, budgetMs: number): number {
  if (!Number.isFinite(dispatchMs) || !Number.isFinite(budgetMs) || budgetMs <= 0) {
    return 0;
  }
  const ratio = 1 - dispatchMs / budgetMs;
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

export async function detectComputerDeviceProfile(opts?: {
  isPhoneOverride?: boolean;
  maxStorageBufferBindingSize?: number;
  maxBufferSize?: number;
  maxComputeWorkgroupsPerDimension?: number;
  isFallbackAdapter?: boolean;
}): Promise<ComputerDeviceProfile> {
  const isPhone = opts?.isPhoneOverride ?? detectPhoneViewport();
  const reducedMotion = detectReducedMotion();
  const batterySaver = await detectBatterySaver();
  const nav =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & {
          deviceMemory?: number;
          connection?: { saveData?: boolean };
        })
      : undefined;

  return classifyComputerProfile({
    isPhone,
    deviceMemoryGb: nav?.deviceMemory,
    hardwareConcurrency: nav?.hardwareConcurrency ?? 4,
    maxStorageBufferBindingSize: opts?.maxStorageBufferBindingSize,
    maxBufferSize: opts?.maxBufferSize,
    maxComputeWorkgroupsPerDimension: opts?.maxComputeWorkgroupsPerDimension,
    isFallbackAdapter: Boolean(opts?.isFallbackAdapter),
    reducedMotion,
    batterySaver,
    saveData: Boolean(nav?.connection?.saveData),
  });
}

export type WatchdogAction =
  | { kind: 'ok' }
  | { kind: 'step-down'; nextMachineCount: number }
  | { kind: 'pause'; reason: ArrayWatchdogReason };

/**
 * Watchdog for array runs:
 * If frame/chunk duration exceeds 100 ms for 3 consecutive frames, steps machine count down
 * immediately (halving toward 32). If already at 32 and it stays >100 ms for 3 frames,
 * pauses array execution with a quiet notice and resume control.
 */
export class ArrayWatchdog {
  private consecutiveSlowFrames = 0;

  get slowFrameStreak(): number {
    return this.consecutiveSlowFrames;
  }

  reset(): void {
    this.consecutiveSlowFrames = 0;
  }

  recordFrameMs(frameMs: number, currentMachineCount: number): WatchdogAction {
    if (!Number.isFinite(frameMs) || frameMs <= ARRAY_WATCHDOG_FRAME_MS) {
      this.consecutiveSlowFrames = 0;
      return { kind: 'ok' };
    }
    this.consecutiveSlowFrames++;
    if (this.consecutiveSlowFrames < ARRAY_WATCHDOG_CONSECUTIVE_FRAMES) {
      return { kind: 'ok' };
    }
    this.consecutiveSlowFrames = 0;
    if (currentMachineCount > LANES_PER_GROUP) {
      const halved = Math.max(
        LANES_PER_GROUP,
        Math.floor(currentMachineCount / 2 / LANES_PER_GROUP) * LANES_PER_GROUP
      );
      return { kind: 'step-down', nextMachineCount: halved };
    }
    return { kind: 'pause', reason: 'slow-frames' };
  }
}

/** Yield control back to the browser event loop / next animation frame cleanly (respecting hidden tabs & AbortSignal). */
export function yieldToNextFrame(signal?: AbortSignal): Promise<number> {
  if (signal?.aborted) {
    return Promise.reject(new AqCancelledError());
  }
  const t0 = performance.now();
  const isHidden = typeof document !== 'undefined' && document.hidden;
  if (isHidden || typeof requestAnimationFrame !== 'function') {
    return new Promise<number>((resolve, reject) => {
      const onAbort = () => {
        clearTimeout(id);
        reject(new AqCancelledError());
      };
      const id = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve(performance.now() - t0);
      }, 0);
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }
  return new Promise<number>((resolve, reject) => {
    let settled = false;
    let rafId = 0;
    let timerId = 0;
    const finish = () => {
      if (settled) return;
      settled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      signal?.removeEventListener('abort', onAbort);
      resolve(performance.now() - t0);
    };
    const onAbort = () => {
      if (settled) return;
      settled = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      reject(new AqCancelledError());
    };
    // Safety fallback timer in case the tab becomes hidden while rAF is pending
    timerId = window.setTimeout(finish, 120);
    rafId = requestAnimationFrame(finish);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
