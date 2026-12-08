/**
 * R07 Unified Browser Runtime Bridge (`aquarius-computer/src/client/runtime/unifiedComputerBridge.ts`)
 *
 * Wave 008 Flagship Upgrade (`PERFORMANCE-POLICY-007.md` + `FULL-CAPACITY-007.md`):
 *   1. Integrates the registered WebGPU WGSL RV32 GPU-private compute driver (`webgpuRv32Driver.ts`)
 *      and awaits all async `BrowserAquariusEngineInstance` methods cleanly.
 *   2. Default path is ALWAYS real cold boot (`resetCold()`) from original `Image` + `aquarius_16mb.dtb`;
 *      optional saved-state restore remains disabled by default behind `OPTIONAL RESTORE (NON-DEFAULT)`.
 *   3. Device-adaptive high-performance default policy (`flagship-peak-useful-throughput`):
 *      - ZERO fixed 25% host RAM cap or 256/512/1024 MiB fallback envelope.
 *      - ZERO artificial 16/32/64 MiB guest RAM cap (1 GiB RV32 ceiling bounded by actual device limits).
 *      - ZERO phone-by-name (`iPhone`) or CPU-core-count `lowEnd` downgrade.
 *      - ZERO mobile 4 / desktop 16 engine caps tied to CPU cores for GPU execution.
 *      - Separates economic efficiency knee (`< 0.65`) from aggregate useful throughput optimum.
 *   4. Warm reusable engine pool with ZERO idle background loops and ZERO fake seed arithmetic loops:
 *      - Auxiliary engines NEVER run fake seed loops (`seedWorkInstructions === 0`, `idleBackgroundLoops === 0`).
 *      - Routes actual useful independent RV32 jobs & eligible composed M1 Gray-stride workloads to the
 *        warm pool while preserving primary engine 0's live state SHA-256.
 *   5. Strict backend honesty: distinguishes hardware WebGPU (`isHardwareGpuCompute=true`) vs
 *      software/fallback WebGPU (e.g. SwiftShader, `isSoftwareWebGpuFallback=true`) vs CPU FP32
 *      (`isGpuCompute=false`).
 *   6. Feeds Carbon's live `capacityEvidence.ts` passive native reference registry and adaptive
 *      `CapacityGlyphState` (no 2x clamp, zero concurrent native benchmark).
 */

import {
  browserRuntime,
  computeDensityAccounting,
  createFetchAssetLoader,
  loadRuntimeFixturesViaLoader,
  probeBrowserComputeBackend,
  probeWebGpuRv32Capabilities,
  RV32_RAM_BASE,
  selectThroughputOptimumFromSamples,
  selectWorkloadOperatingPlan,
  WebGpuUnifiedRuntimeInstance,
  type BrowserAquariusEngineInstance,
  type BrowserAssetLoader,
  type BrowserBackendReport,
  type ComputeBackendKind,
  type PreloadedRuntimeAssets,
  type RenderBackendHint,
  type RuntimeMode,
  type RuntimeObservation,
  type RuntimeScheduleTelemetry,
  type WebGpuAdaptiveOperatingPoint,
  type WebGpuOperatingPointComparison,
  type WebGpuRv32ProbeResult,
  type WebGpuScheduleMode,
  type WorkloadOperatingPlan,
} from './engine/browserRuntimeAdapter.ts';
import {
  buildCapacityEvidenceReport,
  projectCapacityGlyphState,
  resolvePassiveNativeReferences,
  type CapacityEvidenceReport,
  type CapacityGlyphState,
  type CapacityObservationInput,
  type PassiveReferenceContext,
  type PreviousGlyphSnapshot,
} from './engine/capacityEvidence.ts';
import {
  AquariusBiosBootloader,
  type BiosBootPlan,
  type BiosSnapshot,
  type CustomOsBundleInput,
  type CustomOsBundleValidationResult,
} from './engine/biosBootloader.ts';
import {
  ENCODED_CRT_STATE_DEPTH,
  THEOREM_A17_INDEPENDENT_CHANNELS,
  assertSubstrateBudget,
  type SubstrateCapacityEnvelope,
} from './engine/substrateCapacityContract.ts';
import {
  ParticleSubstrateManager,
  particleSubstrateManager,
  type ParticleSubstrateInitOptions,
  type ParticleSubstrateSnapshot,
} from './particleSubstrateManager.ts';

export const OPTIONAL_RESTORE_LABEL = 'OPTIONAL RESTORE (NON-DEFAULT)' as const;
export const DEFAULT_SANDBOX_STAGE_PHYS_ADDR = RV32_RAM_BASE + 0x00c00000;
export const DEFAULT_USER_PROG_PHYS_ADDR = RV32_RAM_BASE + 0x00e00000;

export const FLAGSHIP_DEFAULT_MAX_GUEST_RAM_BYTES = 1024 * 1024 * 1024; // 1 GiB RV32 ceiling
export const FLAGSHIP_GPU_MAX_ENGINES = 4096;
export const FLAGSHIP_CPU_MAX_ENGINES = 256;
export const PASS_H_RESEARCH_ALPHABET_BPP = 57.584962500721156;
export const PASS_H_GPU_PROFILE_BPP = 56.584962500721156;
export const GUEST_WORD_PAYLOAD_BITS = 32 as const;

const MIB = 1024 * 1024;
const AUX_ENGINE_DEFAULT_RAM_BYTES = 4 * MIB;
const PROFILE_STORAGE_KEY = 'aquarius.flagship.device-profile.v1';

export type ArrayWatchdogReason = 'slow-frames' | 'device-lost' | 'thermal-throttle';

export type RuntimeDeltaKind =
  | 'idle'
  | 'allocate'
  | 'execute'
  | 'read'
  | 'write'
  | 'grow'
  | 'scale'
  | 'job'
  | 'cancel';

export type BackendAdapterTier =
  | 'hardware-webgpu'
  | 'software-webgpu-fallback'
  | 'cpu-fp32-particle'
  | 'cpu-ir-reference';

export interface ComputerBackendStatus extends BrowserBackendReport {
  /** True ONLY when executing WGSL compute on actual hardware GPU (never SwiftShader/CPU). */
  readonly isHardwareGpuCompute: boolean;
  /** True when executing WGSL compute on a software/fallback WebGPU adapter (e.g. SwiftShader). */
  readonly isSoftwareWebGpuFallback: boolean;
  /** True when WebGPU adapter reports isFallbackAdapter=true. */
  readonly isFallbackAdapter: boolean;
  /** Explicit four-way substrate classification. */
  readonly adapterTier: BackendAdapterTier;
}

export interface ComputerDeviceSignals {
  readonly isPhone: boolean;
  readonly deviceMemoryGb?: number;
  readonly hardwareConcurrency: number;
  readonly maxBufferSize?: number;
  readonly maxStorageBufferBindingSize?: number;
  readonly maxComputeWorkgroupsPerDimension?: number;
  readonly maxStorageBuffersPerShaderStage?: number;
  readonly maxComputeWorkgroupStorageSize?: number;
  readonly webgpuAvailable?: boolean;
  readonly webgpuDeviceName?: string;
  readonly isFallbackAdapter: boolean;
  readonly reducedMotion: boolean;
  readonly batterySaver: boolean;
  readonly saveData: boolean;
  readonly renderBackendHint?: RenderBackendHint;
  readonly thermalState?: 'nominal' | 'fair' | 'serious' | 'critical';
  readonly userAgent?: string;
}

export interface EngineScalingSample {
  readonly independentEngines: number;
  readonly aggregateUsefulInsnsPerSec: number;
  readonly scalingEfficiency: number;
  readonly totalGpuBufferBytes: number;
  readonly totalHostResidentBytes: number;
  readonly elapsedMs: number;
}

export interface ThroughputOperatingPointDecision {
  readonly economicKneeEngines: number;
  readonly throughputOptimumEngines: number;
  readonly chosenOperatingPointEngines: number;
  readonly peakAggregateUsefulInsnsPerSec: number;
  readonly kneeAggregateUsefulInsnsPerSec: number;
  readonly rationale: string;
}

export type BridgeOperatingPointComparison =
  | WebGpuOperatingPointComparison
  | (Omit<WebGpuOperatingPointComparison, 'measurementClass'> & {
      readonly measurementClass: 'cpu-fp32-particle';
    });

export interface AdaptiveOperatingPointState {
  readonly policy: 'flagship-peak-useful-throughput';
  readonly chosenCodecFamily: 'pass_h' | 'pass_d';
  readonly scheduleMode: WebGpuScheduleMode;
  readonly combBarriersPerCycle: number;
  readonly barrierReductionVs503: number;
  readonly workgroupSize: number;
  readonly researchAlphabetBitsPerParticle: number;
  readonly activeProfileBitsPerParticle: number;
  readonly guestWordPayloadBits: typeof GUEST_WORD_PAYLOAD_BITS;
  readonly adaptiveBatchInsns: number;
  readonly targetInteractiveChunkMs: number;
  readonly observedEmaDispatchMs: number | null;
  readonly observedUsefulInsnsPerSec: number | null;
  readonly economicKneeEngines: number | null;
  readonly throughputOptimumEngines: number;
  readonly chosenOperatingPointEngines: number;
  readonly warmPoolEnginesReady: number;
  readonly activeJobWorkers: number;
  readonly idleBackgroundLoops: 0;
  readonly seedWorkInstructions: 0;
  readonly reusedProvenDeviceProfile: boolean;
  readonly scalingSamples: readonly EngineScalingSample[];
  readonly webgpuOperatingPoint: WebGpuAdaptiveOperatingPoint | null;
  readonly workloadPlan: WorkloadOperatingPlan;
  readonly rationale: string;
}

export interface ComputerDeviceProfile {
  readonly policy: 'flagship-peak-useful-throughput';
  readonly isPhone: boolean;
  readonly isIPhone: boolean;
  /** Only true under active critical thermal throttling — NEVER set by phone name or core count. */
  readonly lowEnd: boolean;
  readonly reducedMotion: boolean;
  readonly batterySaver: boolean;
  readonly thermalState: 'nominal' | 'fair' | 'serious' | 'critical';
  readonly hardwareConcurrency: number;
  readonly deviceMemoryGb: number | undefined;
  readonly minMachineCount: number;
  /** Device-adaptive engine ceiling (GPU is NOT capped by CPU core count). */
  readonly maxRecommendedEngines: number;
  /** Guest RAM ceiling derived from RV32 addressability & actual device limits (no 16/32/64 MiB cap). */
  readonly maxRecommendedGuestRamBytes: number;
  readonly gpuMaxBufferBytes: number | null;
  readonly gpuMaxStorageBindingBytes: number | null;
  readonly targetInteractiveChunkMs: number;
  readonly headroomPct: number;
  readonly reason: string;
}

export interface StagedSandboxFile {
  readonly path: string;
  readonly bytes: Uint8Array;
  readonly guestPhysAddr: number;
  readonly stagedAtMs: number;
}

export interface GuestMemoryStatus {
  readonly requestedGuestBytes: number;
  readonly requestedGuestMiB: number;
  readonly committedGuestBytes: number;
  readonly availableGuestBytes: number;
  readonly addrBits: number;
  readonly allocatedPages: number;
  readonly dirtyPages: number;
  readonly allocatedParticles: number;
  readonly bitsPerParticle: number;
  readonly usableIntegerBitsPerParticle: number;
  readonly guestWordPayloadBits: typeof GUEST_WORD_PAYLOAD_BITS;
  readonly logicalRamJunctions: string;
  readonly measuredResidentHostBytes: number;
  readonly measuredGpuBufferBytes: number;
  readonly sharedTableBytes: number;
  readonly erasureMode: 'discard-labeled' | 'reversible-log';
  readonly guestMeminfoTotalKb: number | null;
  readonly guestMeminfoAvailableKb: number | null;
}

export interface EnginePopulationEntry {
  readonly engineId: number;
  readonly role: 'primary-linux' | 'warm-worker';
  readonly status: 'active' | 'warm-ready';
  readonly requestedGuestBytes: number;
  readonly committedGuestBytes: number;
  readonly allocatedParticles: number;
  readonly measuredResidentHostBytes: number;
  readonly measuredGpuBufferBytes: number;
  readonly instructions: string;
  readonly cycles: string;
  readonly pc: number;
}

export interface EnginePopulationSummary {
  readonly allocatedEngines: number;
  readonly warmReadyEngines: number;
  readonly maxRecommendedEngines: number;
  readonly totalRequestedGuestBytes: number;
  readonly totalCommittedGuestBytes: number;
  readonly totalAllocatedParticles: number;
  readonly totalMeasuredResidentHostBytes: number;
  readonly totalMeasuredGpuBufferBytes: number;
  readonly totalPhysicalResidentBytes: number;
  /** Useful executed instructions across primary Linux + dispatched user jobs (never idle/seed). */
  readonly totalInstructions: string;
  readonly totalCycles: string;
  readonly engines: readonly EnginePopulationEntry[];
}

export interface RuntimeActivityCounters {
  readonly allocationSeq: number;
  readonly memoryReadOps: number;
  readonly memoryWriteOps: number;
  readonly executionSteps: number;
  readonly usefulJobsCompleted: number;
  readonly lastDeltaKind: RuntimeDeltaKind;
  readonly lastDeltaSeq: number;
}

export interface HostResourceBudget {
  /** Actual probed GPU maxBufferSize or approximate host deviceMemory (null when hidden/unknown — never 25% or 256 MiB fallback). */
  readonly budgetBytes: number | null;
  readonly source: 'webgpu-device-limits' | 'navigator.deviceMemory-approx' | 'unknown-unbounded';
  readonly isApproximateHostRamNotVram: boolean;
}

export interface IndependentGuestJob {
  readonly id?: string;
  readonly programBytes: Uint8Array;
  readonly entryPc?: number;
  readonly maxInstructions?: number;
  readonly stdinText?: string;
  readonly guestRamBytes?: number;
}

export interface IndependentGuestJobResult {
  readonly jobId: string;
  readonly workerIndex: number;
  readonly reusedWarmEngine: boolean;
  readonly x10: number;
  readonly uartText: string;
  readonly instructions: number;
  readonly cycles: number;
  readonly elapsedMs: number;
  readonly sysconWritten: boolean;
  readonly cancelled: boolean;
  readonly stateSha256: string;
}

export interface IndependentJobBatchResult {
  readonly jobsCompleted: number;
  readonly enginesUsed: number;
  readonly elapsedMs: number;
  readonly aggregateUsefulInstructions: number;
  readonly aggregateUsefulInsnsPerSec: number;
  readonly primarySha256Before: string;
  readonly primarySha256After: string;
  readonly primaryStatePreserved: boolean;
  readonly results: readonly IndependentGuestJobResult[];
}

export interface ComputerBridgeSnapshot {
  readonly state: 'idle' | 'booting' | 'ready' | 'paused' | 'error';
  readonly coldBootDefault: true;
  readonly restoreEnabledByDefault: false;
  readonly optionalRestoreLabel: typeof OPTIONAL_RESTORE_LABEL;
  readonly loginRequiredForLocalExecution: false;
  readonly promptReached: boolean;
  readonly offlineReady: boolean;
  readonly networkOffline: boolean;
  readonly paused: boolean;
  readonly pauseReason: 'tab-hidden' | 'off-viewport' | ArrayWatchdogReason | null;
  readonly cancelledLastCommand: boolean;
  readonly backend: ComputerBackendStatus;
  readonly profile: ComputerDeviceProfile;
  readonly operatingPoint: AdaptiveOperatingPointState;
  readonly hostBudget: HostResourceBudget;
  readonly instructions: string;
  readonly cycles: string;
  readonly pc: number;
  readonly stateSha256: string;
  /** True iff `stateSha256` was freshly hashed at the exact current primary instruction/state cursor. */
  readonly stateSha256Fresh: boolean;
  /** Primary instruction count at which `stateSha256` was last computed (null before first hash). */
  readonly stateSha256Instructions: string | null;
  /** Primary state mutation epoch at which `stateSha256` was last computed (null before first hash). */
  readonly stateSha256Epoch: number | null;
  /** True while an exclusive primary transaction is active or queued (background RAF paused/skipped). */
  readonly primaryTransactionActive: boolean;
  readonly coreLogicalJunctions: number;
  readonly memory: GuestMemoryStatus;
  readonly population: EnginePopulationSummary;
  readonly activity: RuntimeActivityCounters;
  readonly timings: {
    readonly fetchMs: number;
    readonly compileMs: number;
    readonly allocateMs: number;
    readonly loadMs: number;
    readonly resetMs: number;
    readonly resetToPrefixMs: number;
    readonly resetToPromptMs: number | null;
    readonly clickToPrefixMs: number;
    readonly clickToPromptMs: number | null;
    readonly totalExecMs: number;
  };
  readonly stagedFilesCount: number;
  readonly errorMessage: string | null;
  /** Active Wave 008 contracted A0 schedule & zero-atomic SRAM telemetry. */
  readonly schedule: RuntimeScheduleTelemetry | null;
  /** Live passive 4-dimension evidence report from Carbon's `capacityEvidence.ts`. */
  readonly capacityEvidence: CapacityEvidenceReport;
  /** Live label-free adaptive glyph projection (`linear` vs `log10-orders-of-magnitude` vs `empty-unverified`). */
  readonly capacityGlyph: CapacityGlyphState;
  /** Layer-0 headless WebGPU particle substrate pool snapshot (initialized BEFORE OS boot). */
  readonly substrate: ParticleSubstrateSnapshot;
  /** Probed & calibrated Layer-0 substrate capacity envelope (`E_max`, `N_max`, `J_max`, `derivedFlopsCeiling`, `R_max`, `10^15` CRT). */
  readonly substrateEnvelope: SubstrateCapacityEnvelope | null;
  /** Aquarius BIOS bootloader state machine snapshot (`SPLASH -> BIOS_MENU -> LOAD_IMAGE -> BOOT_ON_PARTICLES -> RUNNING`). */
  readonly bios: BiosSnapshot;
  /** Live `AQV2` (`0x41515632`) `10^15` CRT mailbox dispatch telemetry. */
  readonly aqv2Telemetry: {
    readonly totalDispatches: number;
    readonly lastMagic: number | null;
    readonly lastCrtSteps: string;
    readonly lastDigest64: string | null;
    readonly lastGpuExecuted: boolean | null;
    readonly lastElapsedMs: number | null;
  };
}

export interface UnifiedComputerBridgeOptions {
  readonly baseUrl?: string;
  readonly assetLoader?: BrowserAssetLoader;
  readonly preloadedAssets?: PreloadedRuntimeAssets;
  readonly codecFamily?: 'pass_h' | 'pass_d';
  readonly scheduleMode?: 'auto' | WebGpuScheduleMode;
  readonly webgpuWorkgroupSize?: 32 | 64 | 128 | 256;
  readonly mode?: 'coordinate' | 'packed-coordinate-roundtrip';
  readonly erasureMode?: 'discard-labeled' | 'reversible-log';
  readonly defaultGuestRamBytes?: number;
  readonly maxGuestRamBytes?: number;
  readonly allowSoftwareWebGpu?: boolean;
  readonly gpuDevice?: unknown;
  readonly webgpuDeviceName?: string;
  readonly isFallbackAdapter?: boolean;
  readonly deviceSignals?: Partial<ComputerDeviceSignals>;
}

interface StoredDeviceProfileHint {
  readonly deviceKey: string;
  readonly adaptiveBatchInsns: number;
  readonly chosenCodecFamily: 'pass_h' | 'pass_d';
  readonly throughputOptimumEngines: number;
  readonly updatedAtMs: number;
}

function loadProvenDeviceProfile(deviceKey: string): StoredDeviceProfileHint | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, StoredDeviceProfileHint>;
    const hit = parsed[deviceKey];
    if (
      hit &&
      hit.deviceKey === deviceKey &&
      typeof hit.adaptiveBatchInsns === 'number' &&
      hit.adaptiveBatchInsns >= 4
    ) {
      return hit;
    }
  } catch {
    // Ignore storage unavailable / quota errors
  }
  return null;
}

function saveProvenDeviceProfile(hint: StoredDeviceProfileHint): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, StoredDeviceProfileHint>) : {};
    parsed[hint.deviceKey] = hint;
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage unavailable / private mode
  }
}

/**
 * Translate Wave 008 `RuntimeScheduleTelemetry` into `CapacityObservationInput['schedule']`
 * so `capacityEvidence.ts` receives exact live A0 contraction metrics (barriers 503 -> 35/50,
 * ops 28,699 -> 7,243/10,085, setup compile latency, and schedule table bytes).
 */
export function adaptScheduleTelemetryForEvidence(
  obs: RuntimeObservation
): CapacityObservationInput['schedule'] {
  const s = obs.schedule;
  if (!s) return undefined;
  const rawBarriers = s.baselineRawBarriers || 503;
  const contractedBarriers = Math.max(1, s.combBarriersPerCycle);
  const ratio =
    s.barrierReductionVs503 > 0
      ? s.barrierReductionVs503
      : Number((rawBarriers / contractedBarriers).toFixed(3));
  const scheduleTableBytes =
    s.scheduleMode === 'a0-lut5'
      ? 122332
      : s.scheduleMode === 'a0-lut3'
        ? 88116
        : 229592;
  return {
    mode: s.scheduleMode,
    rawBarriersPerCycle: rawBarriers,
    contractedBarriersPerCycle: contractedBarriers,
    barrierReductionRatio: ratio,
    setupCompileMs: obs.timings.compileMs,
    scheduleTableBytes,
    rawCombGates: 28699,
    contractedLut3Count: s.combOpsPerCycle,
  };
}

/**
 * Select the flagship throughput operating point from measured engine scaling samples
 * (`PERFORMANCE-POLICY-007.md`), delegating directly to the promoted common-runtime
 * `runtimePerformanceCore.ts` (`selectThroughputOptimumFromSamples`).
 * Explicitly separates the economic 0.65-efficiency knee from the aggregate useful
 * throughput optimum (never stopping early while aggregate useful throughput rises).
 */
export function selectBridgeThroughputOperatingPoint(
  samples: readonly EngineScalingSample[],
  economicEfficiencyThreshold = 0.65
): ThroughputOperatingPointDecision {
  if (samples.length === 0) {
    return {
      economicKneeEngines: 1,
      throughputOptimumEngines: 1,
      chosenOperatingPointEngines: 1,
      peakAggregateUsefulInsnsPerSec: 0,
      kneeAggregateUsefulInsnsPerSec: 0,
      rationale: 'No scaling samples recorded yet; default starting point is 1 primary engine.',
    };
  }

  const sorted = [...samples].sort((a, b) => a.independentEngines - b.independentEngines);
  const coreDecision = selectThroughputOptimumFromSamples(
    sorted.map((s) => ({
      engineCount: s.independentEngines,
      aggregateUsefulWorkPerSec: s.aggregateUsefulInsnsPerSec,
      dispatchLatencyMs: s.elapsedMs,
      residentMemoryBytes: s.totalGpuBufferBytes + s.totalHostResidentBytes,
      verified: true,
    }))
  );

  // Respect explicit caller threshold when non-default; otherwise use coreDecision directly
  let economicKneeEngines = coreDecision.economicKneeEngines;
  let kneeWork = coreDecision.economicKneeWorkPerSec;
  if (Math.abs(economicEfficiencyThreshold - 0.65) > 1e-6) {
    let knee = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].scalingEfficiency < economicEfficiencyThreshold) {
        knee = sorted[i - 1];
        break;
      }
      knee = sorted[i];
    }
    economicKneeEngines = knee.independentEngines;
    kneeWork = knee.aggregateUsefulInsnsPerSec;
  }

  return {
    economicKneeEngines,
    throughputOptimumEngines: coreDecision.throughputOptimumEngines,
    chosenOperatingPointEngines: coreDecision.throughputOptimumEngines,
    peakAggregateUsefulInsnsPerSec: Number(coreDecision.throughputOptimumWorkPerSec.toFixed(1)),
    kneeAggregateUsefulInsnsPerSec: Number(kneeWork.toFixed(1)),
    rationale: coreDecision.reason,
  };
}

/**
 * Derive host/GPU resource envelope strictly from actual probed GPU buffer limits or
 * approximate reported host `navigator.deviceMemory` (NEVER a fixed 25% cap and NEVER
 * a fabricated 256/512/1024 MiB fallback when hidden).
 */
export function detectHostResourceBudget(
  profile: ComputerDeviceProfile,
  gpuProbe?: Pick<WebGpuRv32ProbeResult, 'available' | 'maxBufferSize'> | null
): HostResourceBudget {
  const gpuMaxBuf = gpuProbe?.available && gpuProbe.maxBufferSize > 0
    ? gpuProbe.maxBufferSize
    : profile.gpuMaxBufferBytes;
  if (typeof gpuMaxBuf === 'number' && gpuMaxBuf > 0) {
    return {
      budgetBytes: gpuMaxBuf,
      source: 'webgpu-device-limits',
      isApproximateHostRamNotVram: false,
    };
  }

  if (typeof profile.deviceMemoryGb === 'number' && profile.deviceMemoryGb > 0) {
    return {
      budgetBytes: Math.round(profile.deviceMemoryGb * 1024 * MIB),
      source: 'navigator.deviceMemory-approx',
      isApproximateHostRamNotVram: true,
    };
  }

  const navMem =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      : undefined;
  if (typeof navMem === 'number' && navMem > 0) {
    return {
      budgetBytes: Math.round(navMem * 1024 * MIB),
      source: 'navigator.deviceMemory-approx',
      isApproximateHostRamNotVram: true,
    };
  }

  // Unknown host budget: report null (unbounded/unknown) rather than fabricating a 256/512/1024 MiB cap
  return {
    budgetBytes: null,
    source: 'unknown-unbounded',
    isApproximateHostRamNotVram: false,
  };
}

/**
 * Flagship device-adaptive profile (`PERFORMANCE-POLICY-007.md`).
 * - Never classifies iPhone / mobile / low core count as `lowEnd` by name.
 * - Never caps GPU engine count by CPU cores or mobile 4 / desktop 16 limits.
 * - Never imposes artificial 16/32/64 MiB guest RAM caps; preserves RV32 addressability
 *   up to 1 GiB (bounded by actual WebGPU `maxBufferSize` and allocation success).
 */
export function classifyBridgeDeviceProfile(
  signals: Partial<ComputerDeviceSignals> = {},
  gpuProbe?: WebGpuRv32ProbeResult | null
): ComputerDeviceProfile {
  const ua =
    signals.userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent || '' : '');
  const isIPhone = /iPhone|iPod/i.test(ua);
  const isPhone = Boolean(signals.isPhone || isIPhone);
  const memGb =
    signals.deviceMemoryGb ??
    (typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      : undefined);
  const cores =
    signals.hardwareConcurrency ??
    (typeof navigator !== 'undefined' && navigator.hardwareConcurrency > 0
      ? navigator.hardwareConcurrency
      : 4);
  const thermalState = signals.thermalState ?? 'nominal';

  // Only active critical thermal state triggers protective throttling; never phone-by-name or core count.
  const lowEnd = thermalState === 'critical';

  const gpuAvailable = Boolean(gpuProbe?.available ?? signals.webgpuAvailable);
  const gpuMaxBuf =
    (gpuProbe?.available && gpuProbe.maxBufferSize > 0 ? gpuProbe.maxBufferSize : null) ??
    (typeof signals.maxBufferSize === 'number' && signals.maxBufferSize > 0
      ? signals.maxBufferSize
      : null);
  const gpuMaxBind =
    (gpuProbe?.available && gpuProbe.maxStorageBufferBindingSize > 0
      ? gpuProbe.maxStorageBufferBindingSize
      : null) ??
    (typeof signals.maxStorageBufferBindingSize === 'number' &&
    signals.maxStorageBufferBindingSize > 0
      ? signals.maxStorageBufferBindingSize
      : null);

  // Guest RAM ceiling: 1 GiB RV32 default, bounded only by actual device limits & critical thermal safety.
  let maxRecommendedGuestRamBytes = FLAGSHIP_DEFAULT_MAX_GUEST_RAM_BYTES;
  if (gpuMaxBuf !== null && gpuMaxBuf > 0) {
    // Allow full RV32 addressability up to min(1 GiB, device maxBufferSize aligned down to power of 2 >= 16 MiB)
    maxRecommendedGuestRamBytes = Math.max(
      16 * MIB,
      Math.min(FLAGSHIP_DEFAULT_MAX_GUEST_RAM_BYTES, gpuMaxBuf)
    );
  }
  if (thermalState === 'critical') {
    maxRecommendedGuestRamBytes = Math.min(maxRecommendedGuestRamBytes, 64 * MIB);
  }

  // Engine population ceiling: GPU is NOT capped by CPU core count; CPU fallback uses demand ceiling (not 4/16).
  const maxRecommendedEngines =
    thermalState === 'critical'
      ? 1
      : gpuAvailable
        ? FLAGSHIP_GPU_MAX_ENGINES
        : FLAGSHIP_CPU_MAX_ENGINES;

  const targetInteractiveChunkMs = thermalState === 'serious' ? 24 : 16;
  const headroomPct = thermalState === 'critical' ? 25 : thermalState === 'serious' ? 65 : 90;
  const reason =
    thermalState === 'critical'
      ? 'critical thermal backpressure (preserving interactive stability)'
      : gpuAvailable
        ? gpuProbe?.isFallbackAdapter || signals.isFallbackAdapter
          ? 'flagship adaptive profile on software/fallback WebGPU adapter (distinguished from hardware GPU)'
          : 'flagship GPU-first peak useful throughput profile (unbounded by CPU core count)'
        : 'flagship adaptive CPU FP32 particle profile (demand-driven scaling, no artificial 4/16 cap)';

  return {
    policy: 'flagship-peak-useful-throughput',
    isPhone,
    isIPhone,
    lowEnd,
    reducedMotion: Boolean(signals.reducedMotion),
    batterySaver: Boolean(signals.batterySaver),
    thermalState,
    hardwareConcurrency: cores,
    deviceMemoryGb: memGb,
    minMachineCount: 1,
    maxRecommendedEngines,
    maxRecommendedGuestRamBytes,
    gpuMaxBufferBytes: gpuMaxBuf,
    gpuMaxStorageBindingBytes: gpuMaxBind,
    targetInteractiveChunkMs,
    headroomPct,
    reason,
  };
}

function buildBackendStatus(
  report: BrowserBackendReport,
  isFallbackAdapter: boolean
): ComputerBackendStatus {
  const isHardwareGpuCompute = report.isGpuCompute && !isFallbackAdapter;
  const isSoftwareWebGpuFallback = report.isGpuCompute && isFallbackAdapter;
  const adapterTier: BackendAdapterTier = isHardwareGpuCompute
    ? 'hardware-webgpu'
    : isSoftwareWebGpuFallback
      ? 'software-webgpu-fallback'
      : report.computeBackend === 'cpu-ir-reference'
        ? 'cpu-ir-reference'
        : 'cpu-fp32-particle';

  return {
    ...report,
    isHardwareGpuCompute,
    isSoftwareWebGpuFallback,
    isFallbackAdapter,
    adapterTier,
  };
}

/**
 * Format the top array/runtime status text using Scribe-finalized templates from `copy/computer.md`.
 * Strictly distinguishes hardware WebGPU vs software WebGPU fallback vs CPU FP32 fallback.
 */
export function formatComputerRuntimeStatus(
  snap: ComputerBridgeSnapshot,
  fields: Record<string, string>
): string {
  if (snap.state === 'idle' || snap.state === 'booting') {
    return fields['Array sizing label'] || 'probing device limits for particle runtime...';
  }
  const codec = snap.memory.bitsPerParticle > 32 ? 'Pass H (57.585 b/p)' : 'Pass D (16 b/p)';
  const guestRamMiB = String(Math.round(snap.memory.requestedGuestMiB));
  const particles = snap.population.totalAllocatedParticles.toLocaleString('en-US');
  const headroom = String(snap.profile.headroomPct);

  if (snap.backend.isGpuCompute) {
    const tpl =
      fields['Array ready template'] ||
      '{backend} · {codec} · {guestRamMiB} MiB guest RAM · {particles} particles · headroom {headroom}%';
    const backendLabel = snap.backend.isSoftwareWebGpuFallback
      ? `${snap.backend.label} [software WebGPU fallback]`
      : snap.backend.label;
    return tpl
      .replace('{backend}', backendLabel)
      .replace('{codec}', codec)
      .replace('{guestRamMiB}', guestRamMiB)
      .replace('{particles}', particles)
      .replace('{headroom}', headroom);
  }

  const tpl =
    fields['Array fallback template'] ||
    '{backend} (CPU FP32 fallback) · {codec} · {guestRamMiB} MiB guest RAM · {particles} particles';
  const backendDisplay =
    snap.backend.renderBackendHint === 'webgl2'
      ? 'WebGL2'
      : snap.backend.renderBackendHint === 'webgpu'
        ? 'WebGPU render'
        : 'CPU FP32';
  return tpl
    .replace('{backend}', backendDisplay)
    .replace('{codec}', codec)
    .replace('{guestRamMiB}', guestRamMiB)
    .replace('{particles}', particles);
}

interface WorkerPoolSlot {
  readonly engineId: number;
  readonly instance: BrowserAquariusEngineInstance;
  busy: boolean;
  lastObservation: RuntimeObservation;
  lastPc: number;
}

export class UnifiedComputerBridge {
  private codecFamily: 'pass_h' | 'pass_d';
  private scheduleModePref: 'auto' | WebGpuScheduleMode;
  private webgpuWorkgroupSize?: 32 | 64 | 128 | 256;
  private readonly mode: 'coordinate' | 'packed-coordinate-roundtrip';
  private readonly erasureMode: 'discard-labeled' | 'reversible-log';
  private readonly defaultGuestRamBytes: number;
  private readonly maxGuestRamBytes: number;
  private readonly baseUrl: string;
  private readonly assetLoader?: BrowserAssetLoader;
  private allowSoftwareWebGpu: boolean;
  private readonly gpuDevice?: unknown;
  private readonly webgpuDeviceName?: string;
  private readonly injectedFallbackAdapter?: boolean;

  private assetCache: PreloadedRuntimeAssets | null;
  private instance: BrowserAquariusEngineInstance | null = null;
  private primaryObservation: RuntimeObservation | null = null;
  private primaryPc = 0;
  private primarySha256 = '';
  private primarySha256Fresh = false;
  private primarySha256Instructions: string | null = null;
  private primarySha256Epoch: number | null = null;
  private primaryStateEpoch = 0;
  private lastSnapshotRefreshMs = 0;
  private workerPool: WorkerPoolSlot[] = [];
  private nextWorkerEngineId = 1;

  // Coherent primary-operation transaction gate (serializes primary engine 0, pauses/skips RAF during exclusive tx)
  private primaryOpQueue: Promise<void> = Promise.resolve();
  private primaryOpActive = false;
  private primaryOpDepth = 0;
  private exclusivePendingCount = 0;
  private activePrimaryTransactionLabel: string | null = null;

  private lastGpuProbe: WebGpuRv32ProbeResult | null = null;
  private backendReport: ComputerBackendStatus;
  private deviceProfile: ComputerDeviceProfile;
  private hostBudget: HostResourceBudget;
  private activeBackendPref: 'auto' | 'webgpu' | 'cpu-particle' | 'cpu-reference' = 'auto';

  private state: ComputerBridgeSnapshot['state'] = 'idle';
  private networkOffline = false;
  private tabVisible = true;
  private inViewport = true;
  private paused = false;
  private pauseReason: ComputerBridgeSnapshot['pauseReason'] = null;
  private cancelledLastCommand = false;
  private errorMessage: string | null = null;
  private activeAbort: AbortController | null = null;
  private uartTranscript = '';
  private sandboxFiles = new Map<string, StagedSandboxFile>();
  private stateListeners = new Set<(snap: ComputerBridgeSnapshot) => void>();
  private uartListeners = new Set<(chunk: string, full: string) => void>();

  // Adaptive operating point state (flagship high-performance default, zero idle/seed loops)
  private adaptiveBatchInsns = 64;
  private emaDispatchMs: number | null = null;
  private lastUsefulInsnsPerSec: number | null = null;
  private singleEngineBaselineInsnsPerSec: number | null = null;
  private elasticAggregateInsnsPerSec: number | null = null;
  private scalingSamples: EngineScalingSample[] = [];
  private economicKneeEngines: number | null = null;
  private throughputOptimumEngines = 1;
  private reusedProvenDeviceProfile = false;

  // Optional live composed measurements (populated ONLY when user explicitly executes composed work)
  private composedMeasurements: PassiveReferenceContext['composedMeasurements'] | undefined =
    undefined;
  // Optional opt-in AquariusMark same-device comparator (never fabricated, never concurrent)
  private optInMatchedNative: { insnsPerSec: number; source: string } | null = null;

  // Real mutation/delta counters for passive capacity glyph (zero synthetic/wall-clock ticks)
  private allocationSeq = 0;
  private memoryReadOps = 0;
  private memoryWriteOps = 0;
  private executionSteps = 0;
  private usefulJobsCompleted = 0;
  private lastDeltaKind: RuntimeDeltaKind = 'idle';
  private lastDeltaSeq = 0;
  private prevGlyphSnapshot: PreviousGlyphSnapshot | undefined = undefined;

  // Layer-0 headless particle substrate manager + Aquarius BIOS state machine + AQV2 telemetry
  private readonly substrateManager: ParticleSubstrateManager;
  private readonly biosBootloader: AquariusBiosBootloader;
  private aqv2Dispatches = 0;
  private aqv2LastMagic: number | null = null;
  private aqv2LastCrtSteps: string = ENCODED_CRT_STATE_DEPTH.toString();
  private aqv2LastDigest64: string | null = null;
  private aqv2LastGpuExecuted: boolean | null = null;
  private aqv2LastElapsedMs: number | null = null;

  private cachedSnapshot: ComputerBridgeSnapshot;

  constructor(opts: UnifiedComputerBridgeOptions = {}) {
    this.codecFamily = opts.codecFamily ?? 'pass_h';
    this.scheduleModePref = opts.scheduleMode ?? 'auto';
    this.webgpuWorkgroupSize = opts.webgpuWorkgroupSize;
    this.mode = opts.mode ?? 'coordinate';
    this.erasureMode = opts.erasureMode ?? 'discard-labeled';
    this.defaultGuestRamBytes = opts.defaultGuestRamBytes ?? 16 * MIB;
    this.maxGuestRamBytes = opts.maxGuestRamBytes ?? FLAGSHIP_DEFAULT_MAX_GUEST_RAM_BYTES;
    this.baseUrl = opts.baseUrl ?? '/runtime/fixtures';
    this.assetLoader = opts.assetLoader;
    this.assetCache = opts.preloadedAssets ?? null;
    this.allowSoftwareWebGpu = Boolean(opts.allowSoftwareWebGpu);
    this.gpuDevice = opts.gpuDevice;
    this.webgpuDeviceName = opts.webgpuDeviceName;
    this.injectedFallbackAdapter = opts.isFallbackAdapter;

    this.deviceProfile = classifyBridgeDeviceProfile(opts.deviceSignals);
    this.hostBudget = detectHostResourceBudget(this.deviceProfile);
    this.substrateManager =
      opts.gpuDevice || opts.deviceSignals
        ? new ParticleSubstrateManager()
        : particleSubstrateManager;
    this.biosBootloader = new AquariusBiosBootloader({
      maxGuestRamBytes: Math.min(
        this.maxGuestRamBytes,
        this.deviceProfile.maxRecommendedGuestRamBytes
      ),
      initialRamBytes: this.defaultGuestRamBytes,
    });
    this.biosBootloader.subscribe(() => {
      this.emitState();
    });
    this.substrateManager.subscribe(() => {
      this.emitState();
    });
    this.backendReport = buildBackendStatus(
      {
        computeBackend: 'cpu-fp32-particle',
        isGpuCompute: false,
        renderBackendHint: opts.deviceSignals?.renderBackendHint ?? 'none',
        label: 'CPU FP32 particle',
        deviceName: 'Uninitialized',
        actualMode: this.mode,
        bufferOwnership: 'host-typed-array',
        fallbackReason: null,
      },
      false
    );
    this.cachedSnapshot = this.buildSnapshotInternal();
  }

  private recordDelta(kind: RuntimeDeltaKind, count = 1): void {
    this.lastDeltaKind = kind;
    this.lastDeltaSeq += 1;
    if (kind === 'allocate' || kind === 'grow' || kind === 'scale') {
      this.allocationSeq += count;
    } else if (kind === 'read') {
      this.memoryReadOps += count;
    } else if (kind === 'write') {
      this.memoryWriteOps += count;
    } else if (kind === 'execute') {
      this.executionSteps += count;
    } else if (kind === 'job') {
      this.usefulJobsCompleted += count;
      this.executionSteps += count;
    }
  }

  private adaptBatchFromObservation(insns: number, elapsedMs: number): void {
    if (insns <= 0 || elapsedMs <= 0.01) return;
    const rate = (insns * 1000) / elapsedMs;
    this.lastUsefulInsnsPerSec = Number(rate.toFixed(1));
    if (this.singleEngineBaselineInsnsPerSec === null) {
      this.singleEngineBaselineInsnsPerSec = this.lastUsefulInsnsPerSec;
    }
    this.emaDispatchMs =
      this.emaDispatchMs === null
        ? Number(elapsedMs.toFixed(2))
        : Number((this.emaDispatchMs * 0.7 + elapsedMs * 0.3).toFixed(2));

    const isColdBootingGpu =
      this.backendReport.isHardwareGpuCompute && !this.primaryObservation?.promptReached;
    const target = isColdBootingGpu
      ? Math.max(350, this.deviceProfile.targetInteractiveChunkMs)
      : this.deviceProfile.targetInteractiveChunkMs;
    const batchMax = isColdBootingGpu
      ? 2_000_000
      : this.backendReport.isHardwareGpuCompute
        ? 262_144
        : 4096;
    if (elapsedMs < target * 0.45) {
      this.adaptiveBatchInsns = Math.min(batchMax, Math.max(16, Math.round(this.adaptiveBatchInsns * 1.8)));
    } else if (elapsedMs > target * 1.6) {
      this.adaptiveBatchInsns = Math.max(8, Math.round(this.adaptiveBatchInsns * 0.65));
    } else if (!isColdBootingGpu && this.adaptiveBatchInsns > batchMax) {
      this.adaptiveBatchInsns = batchMax;
    }

    const deviceKey = `${this.backendReport.computeBackend}:${this.backendReport.deviceName}`;
    saveProvenDeviceProfile({
      deviceKey,
      adaptiveBatchInsns: this.adaptiveBatchInsns,
      chosenCodecFamily: this.codecFamily,
      throughputOptimumEngines: this.throughputOptimumEngines,
      updatedAtMs: Date.now(),
    });
  }

  private buildPassiveReferenceContext(obs: RuntimeObservation): PassiveReferenceContext {
    // Passively look up known same-device receipts from Carbon's registry (zero concurrent benchmark)
    const passive = resolvePassiveNativeReferences(obs.deviceName);
    let sameDeviceMatchedNativeInsnsPerSec: number | null =
      this.optInMatchedNative?.insnsPerSec ?? null;
    let sameDeviceMatchedNativeSource: string | null = this.optInMatchedNative?.source ?? null;

    if (sameDeviceMatchedNativeInsnsPerSec === null && passive.matchedSpec) {
      // Only bind a passive same-device comparator when the device itself matches a verified
      // same-device RV32 sequential receipt in Carbon's passive registry.
      const matchedRv32 = passive.entries.find(
        (e) =>
          e.sameDevice &&
          e.dimension === 'rv32-sequential' &&
          e.status === 'measured-receipt' &&
          e.unit === 'insns/s' &&
          e.value > 0
      );
      if (matchedRv32) {
        sameDeviceMatchedNativeInsnsPerSec = matchedRv32.value;
        sameDeviceMatchedNativeSource = `${matchedRv32.deviceLabel} · ${matchedRv32.source}`;
      }
    }

    return {
      hostSafeBudgetBytes: this.hostBudget.budgetBytes,
      maxDeviceEngines: this.deviceProfile.maxRecommendedEngines,
      elasticAggregateInsnsPerSec: this.elasticAggregateInsnsPerSec,
      singleEngineBaselineInsnsPerSec: this.singleEngineBaselineInsnsPerSec,
      sameDeviceMatchedNativeInsnsPerSec,
      sameDeviceMatchedNativeSource,
      composedMeasurements: this.composedMeasurements,
      hostBoardWatts: null,
      idleSubtractedJoulesPerInstruction: null,
    };
  }

  private createFallbackUninitializedObservation(): RuntimeObservation {
    const bpp = this.codecFamily === 'pass_h' ? PASS_H_RESEARCH_ALPHABET_BPP : 16;
    return {
      contractVersion: 'aquarius.runtime.v1',
      adapter: 'uninitialized',
      backend: this.backendReport.computeBackend,
      isGpuCompute: this.backendReport.isGpuCompute,
      renderBackendHint: this.backendReport.renderBackendHint,
      deviceName: this.backendReport.deviceName,
      actualMode: this.backendReport.actualMode,
      bufferOwnership: this.backendReport.bufferOwnership,
      bootPhase: 'fetch',
      coldBootDefault: true,
      promptReached: false,
      fallbackReason: this.backendReport.fallbackReason,
      allocation: {
        isa: 'rv32ima',
        independentEngines: 0,
        intraMachineWorkgroups: 1,
      },
      counts: {
        coreLogicalJunctions: 41667,
        ramLogicalJunctions: 671088512n,
        totalLogicalJunctions: 671130179n,
        dagCriticalPathLevels: 503,
        instructions: 0n,
        cycles: 0n,
        coreStructuralEvals: 0n,
        coreRelaxEvals: 0n,
        ramJunctionEvals: 0n,
        coreAllocatedParticles: 0,
        totalAllocatedParticles: 0,
        particleEncodeOps: 0n,
        particleDecodeOps: 0n,
        particleRoundtripOps: 0n,
        totalParticleOps: 0n,
        coreDiscardedBits: 0n,
      },
      memory: {
        requestedGuestBytes: this.defaultGuestRamBytes,
        committedGuestBytes: 0,
        availableGuestBytes: this.defaultGuestRamBytes,
        guestMeminfoTotalKb: null,
        guestMeminfoAvailableKb: null,
        addrBits: 22,
        allocatedPages: 0,
        dirtyPages: 0,
        allocatedParticles: 0,
        bitsPerParticle: bpp,
        usableIntegerBitsPerParticle: this.codecFamily === 'pass_h' ? 54 : 16,
        logicalEncodedBits: 0,
        logicalRamJunctions: 671088512n,
        evalsPerWordRead: 32n,
        measuredResidentHostBytes: 0,
        measuredGpuBufferBytes: 0,
        sharedTableBytes: 0,
        erasureMode: this.erasureMode,
        retainedAncillaBits: 0n,
        discardedBits: 0n,
        bandwidthBytesPerSec: null,
      },
      timings: {
        fetchMs: 0,
        compileMs: 0,
        allocateMs: 0,
        loadMs: 0,
        resetMs: 0,
        resetToPrefixMs: 0,
        resetToPromptMs: null,
        syncOverheadMs: 0,
        clickToPrefixMs: 0,
        clickToPromptMs: null,
        totalExecMs: 0,
      },
      errorMargin: {
        minSafetyMargin: this.codecFamily === 'pass_h' ? 11.84 : 16,
        marginPsi: this.codecFamily === 'pass_h' ? 13.02 : 16,
        marginLam: this.codecFamily === 'pass_h' ? 11.84 : 16,
        marginShell: this.codecFamily === 'pass_h' ? 11.95 : 16,
        observedErrors: 0,
      },
      sampleCoords: null,
    };
  }

  private getWebGpuOperatingPoint(): WebGpuAdaptiveOperatingPoint | null {
    if (this.instance instanceof WebGpuUnifiedRuntimeInstance) {
      try {
        return this.instance.getAdaptiveOperatingPoint();
      } catch {
        return null;
      }
    }
    return null;
  }

  private buildSnapshotInternal(): ComputerBridgeSnapshot {
    const activity: RuntimeActivityCounters = {
      allocationSeq: this.allocationSeq,
      memoryReadOps: this.memoryReadOps,
      memoryWriteOps: this.memoryWriteOps,
      executionSteps: this.executionSteps,
      usefulJobsCompleted: this.usefulJobsCompleted,
      lastDeltaKind: this.lastDeltaKind,
      lastDeltaSeq: this.lastDeltaSeq,
    };

    const obs = this.primaryObservation ?? this.createFallbackUninitializedObservation();
    const isBooted = this.instance !== null && this.primaryObservation !== null;

    const engines: EnginePopulationEntry[] = [];
    let totalRequestedGuestBytes = isBooted ? obs.memory.requestedGuestBytes : this.defaultGuestRamBytes;
    let totalCommittedGuestBytes = isBooted ? obs.memory.committedGuestBytes : 0;
    let totalAllocatedParticles = isBooted ? obs.counts.totalAllocatedParticles : 0;
    let totalMeasuredResidentHostBytes = isBooted ? obs.memory.measuredResidentHostBytes : 0;
    let totalMeasuredGpuBufferBytes = isBooted ? obs.memory.measuredGpuBufferBytes : 0;
    let totalSharedTableBytes = isBooted ? obs.memory.sharedTableBytes : 0;
    let totalInstructions = isBooted ? BigInt(obs.counts.instructions) : 0n;
    let totalCycles = isBooted ? BigInt(obs.counts.cycles) : 0n;

    if (isBooted) {
      engines.push({
        engineId: 0,
        role: 'primary-linux',
        status: 'active',
        requestedGuestBytes: obs.memory.requestedGuestBytes,
        committedGuestBytes: obs.memory.committedGuestBytes,
        allocatedParticles: obs.counts.totalAllocatedParticles,
        measuredResidentHostBytes: obs.memory.measuredResidentHostBytes,
        measuredGpuBufferBytes: obs.memory.measuredGpuBufferBytes,
        instructions: obs.counts.instructions.toString(),
        cycles: obs.counts.cycles.toString(),
        pc: this.primaryPc >>> 0,
      });
    }

    let warmReadyEngines = 0;
    let activeJobWorkers = 0;
    for (const slot of this.workerPool) {
      const wObs = slot.lastObservation;
      if (slot.busy) activeJobWorkers++;
      else warmReadyEngines++;
      totalRequestedGuestBytes += wObs.memory.requestedGuestBytes;
      totalCommittedGuestBytes += wObs.memory.committedGuestBytes;
      totalAllocatedParticles += wObs.counts.totalAllocatedParticles;
      totalMeasuredResidentHostBytes += wObs.memory.measuredResidentHostBytes;
      totalMeasuredGpuBufferBytes += wObs.memory.measuredGpuBufferBytes;
      totalInstructions += BigInt(wObs.counts.instructions);
      totalCycles += BigInt(wObs.counts.cycles);
      engines.push({
        engineId: slot.engineId,
        role: 'warm-worker',
        status: slot.busy ? 'active' : 'warm-ready',
        requestedGuestBytes: wObs.memory.requestedGuestBytes,
        committedGuestBytes: wObs.memory.committedGuestBytes,
        allocatedParticles: wObs.counts.totalAllocatedParticles,
        measuredResidentHostBytes: wObs.memory.measuredResidentHostBytes,
        measuredGpuBufferBytes: wObs.memory.measuredGpuBufferBytes,
        instructions: wObs.counts.instructions.toString(),
        cycles: wObs.counts.cycles.toString(),
        pc: slot.lastPc >>> 0,
      });
    }

    const totalPhysicalResidentBytes =
      totalMeasuredResidentHostBytes + totalMeasuredGpuBufferBytes + totalSharedTableBytes;

    // Build aggregate observation for Carbon's `capacityEvidence.ts`
    const aggregateObsForEvidence: RuntimeObservation = {
      ...obs,
      allocation: {
        ...obs.allocation,
        independentEngines: Math.max(isBooted ? 1 : 0, engines.length),
      },
      counts: {
        ...obs.counts,
        instructions: totalInstructions,
        cycles: totalCycles,
        totalAllocatedParticles,
      },
      memory: {
        ...obs.memory,
        requestedGuestBytes: totalRequestedGuestBytes,
        committedGuestBytes: totalCommittedGuestBytes,
        measuredResidentHostBytes: totalMeasuredResidentHostBytes,
        measuredGpuBufferBytes: totalMeasuredGpuBufferBytes,
        sharedTableBytes: totalSharedTableBytes,
      },
    };

    const refCtx = this.buildPassiveReferenceContext(aggregateObsForEvidence);
    const evidenceInput: CapacityObservationInput = {
      ...aggregateObsForEvidence,
      schedule: adaptScheduleTelemetryForEvidence(aggregateObsForEvidence),
    };
    const capacityEvidence = buildCapacityEvidenceReport(evidenceInput, refCtx);
    const capacityGlyph = projectCapacityGlyphState(
      capacityEvidence,
      this.prevGlyphSnapshot,
      'https://bench.aquariuslab.org'
    );
    this.prevGlyphSnapshot = {
      liveEngines: capacityEvidence.dimensions.equivalentWork.elasticPopulation.activeEngines,
      committedGuestBytes: capacityEvidence.dimensions.usableMemory.committedGuestBytes,
      instructionsRetired:
        capacityEvidence.dimensions.equivalentWork.rv32Sequential.instructionsRetired,
      m1InputsChecked:
        capacityEvidence.dimensions.equivalentWork.composedSubgraphs.m1GrayStride
          .measuredInputsChecked,
    };

    const webgpuOp = this.getWebGpuOperatingPoint();
    const activeSchedule = obs.schedule ?? null;
    const activeScheduleMode: WebGpuScheduleMode =
      webgpuOp?.scheduleMode ?? activeSchedule?.scheduleMode ?? 'levelized-nand';
    const activeBarriersPerCycle =
      webgpuOp?.combBarriersPerCycle ?? activeSchedule?.combBarriersPerCycle ?? 503;
    const activeBarrierReduction =
      webgpuOp?.barrierReductionVs503 ?? activeSchedule?.barrierReductionVs503 ?? 1;
    const activeWorkgroupSize =
      webgpuOp?.workgroupSize ?? activeSchedule?.workgroupSize ?? 1;
    const coreScheduleChoice =
      activeScheduleMode === 'a0-lut5'
        ? 'a0-lut5-35bar'
        : activeScheduleMode === 'a0-lut3'
          ? 'a0-contracted-lut3'
          : 'levelized-nand';
    const measuredUsefulRate =
      webgpuOp?.observedUsefulInsnsPerSec ?? this.lastUsefulInsnsPerSec;
    const activeProfileId = `${this.backendReport.computeBackend}:${this.codecFamily}:${coreScheduleChoice}`;
    const contractedCandidateProfileId = `${this.backendReport.computeBackend}:${this.codecFamily}:a0-contracted-lut3`;
    const measuredThroughputByProfileId =
      typeof measuredUsefulRate === 'number' &&
      Number.isFinite(measuredUsefulRate) &&
      measuredUsefulRate > 0
        ? activeScheduleMode === 'a0-lut5' || activeScheduleMode === 'a0-lut3'
          ? {
              [activeProfileId]: measuredUsefulRate,
              [contractedCandidateProfileId]: measuredUsefulRate,
            }
          : { [activeProfileId]: measuredUsefulRate }
        : undefined;
    const densityAccounting = computeDensityAccounting(
      this.codecFamily,
      this.backendReport.computeBackend,
      totalRequestedGuestBytes,
      totalRequestedGuestBytes > 0 ? totalCommittedGuestBytes / totalRequestedGuestBytes : 0.25
    );
    const workloadPlan = selectWorkloadOperatingPlan({
      workloadKind: 'session-default',
      availableBackends: this.backendReport.isGpuCompute
        ? ['webgpu-wgsl', 'cpu-fp32-particle']
        : [this.backendReport.computeBackend],
      explicitCodecFamily: this.codecFamily,
      explicitScheduleMode: activeSchedule ? coreScheduleChoice : undefined,
      requestedGuestRamBytes: totalRequestedGuestBytes,
      safeResidentBudgetBytes: this.hostBudget.budgetBytes ?? 512 * MIB,
      queuedIndependentJobs: Math.max(1, engines.length),
      logicalCpuCores: this.deviceProfile.hardwareConcurrency,
      measuredThroughputByProfileId,
      measuredScalingSamples: this.scalingSamples.map((s) => ({
        engineCount: s.independentEngines,
        aggregateUsefulWorkPerSec: s.aggregateUsefulInsnsPerSec,
        dispatchLatencyMs: s.elapsedMs,
        residentMemoryBytes: s.totalGpuBufferBytes + s.totalHostResidentBytes,
        verified: true,
      })),
    });
    const operatingPoint: AdaptiveOperatingPointState = {
      policy: 'flagship-peak-useful-throughput',
      chosenCodecFamily: this.codecFamily,
      scheduleMode: activeScheduleMode,
      combBarriersPerCycle: activeBarriersPerCycle,
      barrierReductionVs503: activeBarrierReduction,
      workgroupSize: activeWorkgroupSize,
      researchAlphabetBitsPerParticle: densityAccounting.researchAlphabetBitsPerParticle,
      activeProfileBitsPerParticle: obs.memory.bitsPerParticle,
      guestWordPayloadBits: GUEST_WORD_PAYLOAD_BITS,
      adaptiveBatchInsns: webgpuOp?.adaptiveBatchInsns ?? this.adaptiveBatchInsns,
      targetInteractiveChunkMs:
        webgpuOp?.targetInteractiveChunkMs ?? this.deviceProfile.targetInteractiveChunkMs,
      observedEmaDispatchMs: webgpuOp?.observedEmaDispatchMs ?? this.emaDispatchMs,
      observedUsefulInsnsPerSec: webgpuOp?.observedUsefulInsnsPerSec ?? this.lastUsefulInsnsPerSec,
      economicKneeEngines: this.economicKneeEngines,
      throughputOptimumEngines: this.throughputOptimumEngines,
      chosenOperatingPointEngines: this.throughputOptimumEngines,
      warmPoolEnginesReady: warmReadyEngines + (webgpuOp?.warmPoolEnginesReady ?? 0),
      activeJobWorkers,
      idleBackgroundLoops: 0,
      seedWorkInstructions: 0,
      reusedProvenDeviceProfile: this.reusedProvenDeviceProfile,
      scalingSamples: [...this.scalingSamples],
      webgpuOperatingPoint: webgpuOp,
      workloadPlan,
      rationale:
        webgpuOp?.rationale ??
        (this.codecFamily === 'pass_h'
          ? 'Flagship adaptive operating point on Pass H (57.585 b/p research alphabet / 32-bit guest word payload), warm reusable engine pool, zero idle/seed loops.'
          : 'Flagship adaptive operating point on Pass D (16 b/p alphabet / 32-bit guest word payload), warm reusable engine pool, zero idle/seed loops.'),
    };

    return {
      state: this.state,
      coldBootDefault: true,
      restoreEnabledByDefault: false,
      optionalRestoreLabel: OPTIONAL_RESTORE_LABEL,
      loginRequiredForLocalExecution: false,
      promptReached: isBooted ? obs.promptReached : false,
      offlineReady: this.assetCache !== null,
      networkOffline: this.networkOffline,
      paused: this.paused,
      pauseReason: this.pauseReason,
      cancelledLastCommand: this.cancelledLastCommand,
      backend: this.backendReport,
      profile: this.deviceProfile,
      operatingPoint,
      hostBudget: this.hostBudget,
      instructions: obs.counts.instructions.toString(),
      cycles: obs.counts.cycles.toString(),
      pc: this.primaryPc >>> 0,
      stateSha256: this.primarySha256,
      stateSha256Fresh: this.primarySha256Fresh,
      stateSha256Instructions: this.primarySha256Instructions,
      stateSha256Epoch: this.primarySha256Epoch,
      primaryTransactionActive: this.exclusivePendingCount > 0,
      coreLogicalJunctions: obs.counts.coreLogicalJunctions,
      memory: {
        requestedGuestBytes: obs.memory.requestedGuestBytes,
        requestedGuestMiB: Number((obs.memory.requestedGuestBytes / MIB).toFixed(2)),
        committedGuestBytes: obs.memory.committedGuestBytes,
        availableGuestBytes: obs.memory.availableGuestBytes,
        addrBits: obs.memory.addrBits,
        allocatedPages: obs.memory.allocatedPages,
        dirtyPages: obs.memory.dirtyPages,
        allocatedParticles: obs.counts.totalAllocatedParticles,
        bitsPerParticle: obs.memory.bitsPerParticle,
        usableIntegerBitsPerParticle: obs.memory.usableIntegerBitsPerParticle,
        guestWordPayloadBits: GUEST_WORD_PAYLOAD_BITS,
        logicalRamJunctions: obs.memory.logicalRamJunctions.toString(),
        measuredResidentHostBytes: obs.memory.measuredResidentHostBytes,
        measuredGpuBufferBytes: obs.memory.measuredGpuBufferBytes,
        sharedTableBytes: obs.memory.sharedTableBytes,
        erasureMode: obs.memory.erasureMode,
        guestMeminfoTotalKb: obs.memory.guestMeminfoTotalKb,
        guestMeminfoAvailableKb: obs.memory.guestMeminfoAvailableKb,
      },
      population: {
        allocatedEngines: engines.length,
        warmReadyEngines,
        maxRecommendedEngines: this.deviceProfile.maxRecommendedEngines,
        totalRequestedGuestBytes,
        totalCommittedGuestBytes,
        totalAllocatedParticles,
        totalMeasuredResidentHostBytes,
        totalMeasuredGpuBufferBytes,
        totalPhysicalResidentBytes,
        totalInstructions: totalInstructions.toString(),
        totalCycles: totalCycles.toString(),
        engines,
      },
      activity,
      timings: {
        fetchMs: obs.timings.fetchMs,
        compileMs: obs.timings.compileMs,
        allocateMs: obs.timings.allocateMs,
        loadMs: obs.timings.loadMs,
        resetMs: obs.timings.resetMs,
        resetToPrefixMs: obs.timings.resetToPrefixMs,
        resetToPromptMs: obs.timings.resetToPromptMs,
        clickToPrefixMs: obs.timings.clickToPrefixMs,
        clickToPromptMs: obs.timings.clickToPromptMs,
        totalExecMs: obs.timings.totalExecMs,
      },
      stagedFilesCount: this.sandboxFiles.size,
      errorMessage: this.errorMessage,
      schedule: activeSchedule,
      capacityEvidence,
      capacityGlyph,
      substrate: this.substrateManager.getSnapshot(),
      substrateEnvelope: this.substrateManager.getEnvelope(),
      bios: this.biosBootloader.getSnapshot(),
      aqv2Telemetry: {
        totalDispatches: this.aqv2Dispatches,
        lastMagic: this.aqv2LastMagic,
        lastCrtSteps: this.aqv2LastCrtSteps,
        lastDigest64: this.aqv2LastDigest64,
        lastGpuExecuted: this.aqv2LastGpuExecuted,
        lastElapsedMs: this.aqv2LastElapsedMs,
      },
    };
  }

  /**
   * True while an exclusive primary transaction (`bootCold`, `scaleEngines`, `growGuestMemory`,
   * `dispatchIndependentJobs`, `readMemory`, `writeMemory`, etc.) is queued or active.
   * Background RAF loops check this to yield immediately without racing primary GPU buffers.
   */
  isPrimaryTransactionPending(): boolean {
    return this.exclusivePendingCount > 0;
  }

  /** True while any primary engine operation (exclusive transaction or RAF slice) is active. */
  isPrimaryOperationActive(): boolean {
    return this.primaryOpActive || this.exclusivePendingCount > 0;
  }

  private runPrimaryTransaction<T>(label: string, fn: () => Promise<T>): Promise<T> {
    // Synchronously increment before awaiting so background RAF immediately pauses/skips.
    this.exclusivePendingCount++;
    const prev = this.primaryOpQueue;
    let release!: () => void;
    this.primaryOpQueue = new Promise<void>((resolve) => {
      release = resolve;
    });
    return (async () => {
      await prev;
      this.primaryOpActive = true;
      this.primaryOpDepth++;
      this.activePrimaryTransactionLabel = label;
      try {
        return await fn();
      } finally {
        this.primaryOpDepth--;
        this.activePrimaryTransactionLabel = null;
        this.primaryOpActive = false;
        this.exclusivePendingCount = Math.max(0, this.exclusivePendingCount - 1);
        release();
      }
    })();
  }

  private runPrimaryBackgroundSlice<T>(
    fn: () => Promise<T>,
    skippedValue: T
  ): Promise<T> {
    if (this.exclusivePendingCount > 0 || this.primaryOpActive) {
      return Promise.resolve(skippedValue);
    }
    const prev = this.primaryOpQueue;
    let release!: () => void;
    this.primaryOpQueue = new Promise<void>((resolve) => {
      release = resolve;
    });
    this.primaryOpActive = true;
    return (async () => {
      try {
        await prev;
        if (this.exclusivePendingCount > 0 || this.paused) {
          return skippedValue;
        }
        this.primaryOpDepth++;
        this.activePrimaryTransactionLabel = 'raf-step';
        try {
          return await fn();
        } finally {
          this.primaryOpDepth--;
          this.activePrimaryTransactionLabel = null;
        }
      } finally {
        this.primaryOpActive = false;
        release();
      }
    })();
  }

  private markPrimaryStateMutated(): void {
    this.primaryStateEpoch++;
    this.primarySha256Fresh = false;
  }

  private async computePrimarySha256Unlocked(): Promise<string> {
    const inst = this.requireInstance();
    const obs = inst.observe();
    this.primaryObservation = obs;
    const sha = await inst.computeStateSha256();
    this.primarySha256 = sha;
    this.primarySha256Fresh = true;
    this.primarySha256Instructions = obs.counts.instructions.toString();
    this.primarySha256Epoch = this.primaryStateEpoch;
    return sha;
  }

  private async refreshPrimaryStateCacheUnlocked(opts?: { includeSha?: boolean }): Promise<void> {
    if (!this.instance) {
      this.primaryObservation = null;
      this.primaryPc = 0;
      this.primarySha256 = '';
      this.primarySha256Fresh = false;
      this.primarySha256Instructions = null;
      this.primarySha256Epoch = null;
      return;
    }
    this.primaryObservation = this.instance.observe();
    const snap = await this.instance.snapshot();
    this.primaryPc = snap.pc >>> 0;
    this.lastSnapshotRefreshMs = performance.now();
    const curInsns = this.primaryObservation.counts.instructions.toString();
    if (opts?.includeSha === true) {
      this.primarySha256 = await this.instance.computeStateSha256();
      this.primarySha256Fresh = true;
      this.primarySha256Instructions = curInsns;
      this.primarySha256Epoch = this.primaryStateEpoch;
    } else {
      this.primarySha256Fresh =
        this.primarySha256.length > 0 &&
        this.primarySha256Epoch === this.primaryStateEpoch &&
        this.primarySha256Instructions === curInsns;
    }
  }

  private emitState(): void {
    this.cachedSnapshot = this.buildSnapshotInternal();
    for (const fn of this.stateListeners) fn(this.cachedSnapshot);
  }

  private emitUart(chunk: string): void {
    if (!chunk) return;
    this.uartTranscript += chunk;
    if (this.uartTranscript.length > 65536) {
      this.uartTranscript = this.uartTranscript.slice(-49152);
    }
    for (const fn of this.uartListeners) fn(chunk, this.uartTranscript);
  }

  subscribe(fn: (snap: ComputerBridgeSnapshot) => void): () => void {
    this.stateListeners.add(fn);
    fn(this.cachedSnapshot);
    return () => {
      this.stateListeners.delete(fn);
    };
  }

  subscribeUart(fn: (chunk: string, full: string) => void): () => void {
    this.uartListeners.add(fn);
    if (this.uartTranscript.length > 0) fn(this.uartTranscript, this.uartTranscript);
    return () => {
      this.uartListeners.delete(fn);
    };
  }

  getUartTranscript(): string {
    return this.uartTranscript;
  }

  getEngineInstance(): BrowserAquariusEngineInstance | null {
    return this.instance;
  }

  getSnapshot(): ComputerBridgeSnapshot {
    return this.cachedSnapshot;
  }

  getCapacityEvidence(): CapacityEvidenceReport {
    return this.cachedSnapshot.capacityEvidence;
  }

  getCapacityGlyphState(): CapacityGlyphState {
    return this.cachedSnapshot.capacityGlyph;
  }

  /**
   * Supply an externally verified opt-in AquariusMark same-device matched native comparator
   * (or clear it with `null`). Never launches any concurrent native benchmark.
   */
  setOptInMatchedNativeReference(
    ref: { insnsPerSec: number; source: string } | null
  ): ComputerBridgeSnapshot {
    if (ref && Number.isFinite(ref.insnsPerSec) && ref.insnsPerSec > 0) {
      this.optInMatchedNative = { insnsPerSec: ref.insnsPerSec, source: ref.source };
    } else {
      this.optInMatchedNative = null;
    }
    this.emitState();
    return this.cachedSnapshot;
  }

  setNetworkOffline(offline: boolean): void {
    this.networkOffline = Boolean(offline);
    this.emitState();
  }

  setBackgroundPolicyState(patch: {
    tabVisible?: boolean;
    inViewport?: boolean;
    thermalState?: 'nominal' | 'fair' | 'serious' | 'critical';
  }): void {
    if (patch.tabVisible !== undefined) this.tabVisible = patch.tabVisible;
    if (patch.inViewport !== undefined) this.inViewport = patch.inViewport;
    if (patch.thermalState !== undefined) {
      this.deviceProfile = classifyBridgeDeviceProfile(
        {
          isPhone: this.deviceProfile.isPhone,
          deviceMemoryGb: this.deviceProfile.deviceMemoryGb,
          hardwareConcurrency: this.deviceProfile.hardwareConcurrency,
          reducedMotion: this.deviceProfile.reducedMotion,
          batterySaver: this.deviceProfile.batterySaver,
          thermalState: patch.thermalState,
          webgpuAvailable: this.lastGpuProbe?.available ?? this.backendReport.isGpuCompute,
          isFallbackAdapter: this.backendReport.isFallbackAdapter,
        },
        this.lastGpuProbe
      );
      this.hostBudget = detectHostResourceBudget(this.deviceProfile, this.lastGpuProbe);
    }
    const shouldPause =
      !this.tabVisible || !this.inViewport || this.deviceProfile.thermalState === 'critical';
    if (shouldPause) {
      const reason =
        this.deviceProfile.thermalState === 'critical'
          ? 'thermal-throttle'
          : !this.tabVisible
            ? 'tab-hidden'
            : 'off-viewport';
      this.pauseExecution(reason);
    } else if (
      this.paused &&
      (this.pauseReason === 'tab-hidden' ||
        this.pauseReason === 'off-viewport' ||
        this.pauseReason === 'thermal-throttle')
    ) {
      this.resumeExecution();
    }
  }

  pauseExecution(reason: ComputerBridgeSnapshot['pauseReason'] = 'tab-hidden'): void {
    this.paused = true;
    this.pauseReason = reason;
    if (this.state === 'ready') this.state = 'paused';
    this.emitState();
  }

  resumeExecution(): void {
    this.paused = false;
    this.pauseReason = null;
    if (this.instance) this.state = 'ready';
    this.emitState();
  }

  async ensureAssetsLoaded(): Promise<PreloadedRuntimeAssets> {
    if (this.assetCache) {
      return this.assetCache;
    }
    // Offline-first: runtime/boot fixtures are precached by /sw.js, so loading proceeds even with
    // the network severed. A fetch that is neither cached nor reachable surfaces through the loader.
    const loader = this.assetLoader ?? createFetchAssetLoader(this.baseUrl);
    this.assetCache = await loadRuntimeFixturesViaLoader(loader, {
      verifyIrHashes: true,
      includeBootAssets: true,
    });
    return this.assetCache;
  }

  private async disposeWorkerPool(): Promise<void> {
    const old = this.workerPool;
    this.workerPool = [];
    for (const slot of old) {
      try {
        await slot.instance.dispose();
      } catch {
        // ignore
      }
    }
  }

  private async createConfiguredInstance(
    assets: PreloadedRuntimeAssets,
    guestRamBytes: number,
    opts?: {
      backend?: 'auto' | 'webgpu' | 'cpu-particle' | 'cpu-reference';
      codecFamily?: 'pass_h' | 'pass_d';
      scheduleMode?: 'auto' | WebGpuScheduleMode;
      webgpuWorkgroupSize?: 32 | 64 | 128 | 256;
      allowFallback?: boolean;
      webgpuPoolPages?: number;
    }
  ): Promise<BrowserAquariusEngineInstance> {
    const backend = opts?.backend ?? this.activeBackendPref;
    const codecFamily = opts?.codecFamily ?? this.codecFamily;
    return await browserRuntime.create(
      {
        backend,
        codecFamily,
        scheduleMode: opts?.scheduleMode ?? this.scheduleModePref,
        webgpuWorkgroupSize: opts?.webgpuWorkgroupSize ?? this.webgpuWorkgroupSize,
        mode: this.mode,
        preloadedAssets: assets,
        renderBackendHint: this.backendReport.renderBackendHint,
        allowSoftwareWebGpu: this.allowSoftwareWebGpu,
        gpuDevice: this.gpuDevice,
        webgpuDeviceName: this.webgpuDeviceName,
        isFallbackAdapter: this.injectedFallbackAdapter,
        webgpuPoolPages: opts?.webgpuPoolPages,
      },
      {
        erasureMode: this.erasureMode,
        defaultGuestRamBytes: guestRamBytes,
        maxGuestRamBytes: Math.min(
          this.maxGuestRamBytes,
          this.deviceProfile.maxRecommendedGuestRamBytes
        ),
        maxIndependentEngines: this.deviceProfile.maxRecommendedEngines,
        allowFallback: opts?.allowFallback ?? true,
        allowLabeledRestore: false,
      }
    );
  }

  /** Returns the authoritative Aquarius BIOS state machine controller. */
  getBios(): AquariusBiosBootloader {
    return this.biosBootloader;
  }

  /** Returns the current immutable Aquarius BIOS snapshot. */
  getBiosSnapshot(): BiosSnapshot {
    return this.biosBootloader.getSnapshot();
  }

  /** Returns the Layer-0 headless particle substrate manager. */
  getSubstrateManager(): ParticleSubstrateManager {
    return this.substrateManager;
  }

  /** Attaches & validates a custom RV32IMA/Linux OS bundle through `biosBootloader.ts`. */
  attachCustomOsBundle(bundle: CustomOsBundleInput): CustomOsBundleValidationResult {
    return this.biosBootloader.attachCustomOsBundle(bundle);
  }

  /**
   * Layer-0 Substrate-First Initialization (`initSubstrate -> calibrate`):
   * Probes real WebGPU limits and runs the live 50 ms Pass H calibration pulse BEFORE
   * any OS code runs, populating `SubstrateCapacityEnvelope` and configuring BIOS RAM bounds.
   */
  async initSubstrate(opts?: ParticleSubstrateInitOptions): Promise<SubstrateCapacityEnvelope> {
    const env = await this.substrateManager.initialize({
      allowSoftwareWebGpu: opts?.allowSoftwareWebGpu ?? this.allowSoftwareWebGpu,
      gpuDevice: (opts?.gpuDevice ?? this.gpuDevice ?? null) as ParticleSubstrateInitOptions['gpuDevice'],
      deviceName: opts?.deviceName ?? this.webgpuDeviceName,
      isFallbackAdapter: opts?.isFallbackAdapter ?? this.injectedFallbackAdapter,
      ...opts,
    });
    this.biosBootloader.setSubstrateEnvelope(env);
    this.backendReport = buildBackendStatus(
      {
        computeBackend:
          env.backendTier === 'hardware-webgpu' || env.backendTier === 'software-webgpu-fallback'
            ? 'webgpu-wgsl'
            : 'cpu-fp32-particle',
        isGpuCompute:
          env.backendTier === 'hardware-webgpu' || env.backendTier === 'software-webgpu-fallback',
        renderBackendHint: this.backendReport.renderBackendHint,
        label: env.isHardwareWebGpu
          ? 'WebGPU WGSL particle'
          : env.isSoftwareWebGpuFallback
            ? 'WebGPU software fallback'
            : 'CPU FP32 particle',
        deviceName: env.deviceName,
        actualMode: this.mode,
        bufferOwnership:
          env.backendTier === 'hardware-webgpu' || env.backendTier === 'software-webgpu-fallback'
            ? 'gpu-device-buffer'
            : 'host-typed-array',
        fallbackReason: env.isHardwareWebGpu
          ? null
          : env.isSoftwareWebGpuFallback
            ? 'Software WebGPU adapter fallback'
            : 'WebGPU unavailable; running CPU FP32 particle fallback',
      },
      env.isSoftwareWebGpuFallback
    );
    this.emitState();
    return env;
  }

  /**
   * Executes the full Substrate-First boot pipeline from a validated `BiosBootPlan`:
   * `initSubstrate -> calibrate -> allocateBootPool -> bootOsOnParticles -> RUNNING`.
   */
  async bootFromBiosPlan(
    plan?: BiosBootPlan | null,
    opts?: {
      warmupInstructions?: number;
      allowSoftwareWebGpu?: boolean;
      backend?: 'auto' | 'webgpu' | 'cpu-particle' | 'cpu-reference';
    }
  ): Promise<ComputerBridgeSnapshot> {
    const env = this.substrateManager.getEnvelope() ?? (await this.initSubstrate({
      allowSoftwareWebGpu: opts?.allowSoftwareWebGpu,
      forceBackend: opts?.backend === 'cpu-particle' ? 'cpu-particle' : undefined,
    }));

    const biosSnap = this.biosBootloader.getSnapshot();
    const activePlan = plan ?? biosSnap.activeBootPlan;
    if (!activePlan) {
      throw new Error('No active BIOS boot plan; call bios.beginLoad() or skipSplashAndBoot() first.');
    }

    // Fail-closed physical budget guard before allocating GPU particle pool
    assertSubstrateBudget(env, {
      requestedEngines: 1,
      requestedGuestRamBytes: activePlan.configuredRamBytes,
    });

    this.substrateManager.acquireParticleEngines({
      targetEngines: 1,
      guestRamBytes: activePlan.configuredRamBytes,
      role: 'primary',
    });

    if (activePlan.target.id === 'aq8r-monitor') {
      this.biosBootloader.markBootingOnParticles(
        'AQ-8R 180,737-junction monitor initialized on particle substrate.'
      );
      this.biosBootloader.markRunning(
        'AQ-8R 180,737-junction monitor active.'
      );
      this.emitState();
      return this.cachedSnapshot;
    }

    try {
      await this.bootCold({
        guestRamBytes: activePlan.configuredRamBytes,
        warmupInstructions: opts?.warmupInstructions ?? 32,
        allowSoftwareWebGpu: opts?.allowSoftwareWebGpu,
        backend: opts?.backend,
        customBundle: activePlan.customBundle ?? undefined,
        initrdLoadAddressPhys: activePlan.initrdLoadAddressPhys ?? undefined,
      });
      if (this.biosBootloader.getSnapshot().state === 'LOAD_IMAGE') {
        this.biosBootloader.markBootingOnParticles();
      }
      if (this.biosBootloader.getSnapshot().state === 'BOOT_ON_PARTICLES') {
        this.biosBootloader.markRunning();
      }
      return this.cachedSnapshot;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.biosBootloader.failLoad(msg);
      throw err;
    }
  }

  /**
   * Dispatches an `AQV2` (`0x41515632`) `10^15` CRT mailbox transaction directly on the live
   * particle engine (GPU WebGPU stacked executor when available; honest CPU reference otherwise).
   */
  async dispatchAqv2CrtPulse(opts?: {
    nElements?: number;
    oddStride?: number;
    fibTicks?: number;
    crtSteps?: bigint;
    payloadSeed?: number;
    mailboxPhysAddr?: number;
  }): Promise<{
    readonly magic: number;
    readonly status: number;
    readonly crtSteps: bigint;
    readonly independentChannels: typeof THEOREM_A17_INDEPENDENT_CHANNELS;
    readonly nElements: number;
    readonly outputDigest64: string;
    readonly gpuExecuted: boolean;
    readonly elapsedMs: number;
  }> {
    return await this.runPrimaryTransaction('dispatchAqv2CrtPulse', async () => {
      const inst = this.requireInstance();
      const AQV2_MAGIC = 0x41515632;
      const nElements = Math.max(32, (opts?.nElements ?? 256) & ~31);
      const oddStride = (opts?.oddStride ?? 1000001) | 1;
      const fibTicks = opts?.fibTicks ?? 256;
      const crtSteps = opts?.crtSteps ?? ENCODED_CRT_STATE_DEPTH;
      const payloadSeed = opts?.payloadSeed ?? 0x20261201;
      const mailboxPa = (opts?.mailboxPhysAddr ?? (RV32_RAM_BASE + 0x00ef0000)) >>> 0;

      // Stage canonical AQV2 128-byte mailbox header in guest particle RAM
      const hdr = new Uint8Array(128);
      const hv = new DataView(hdr.buffer);
      hv.setUint32(0, AQV2_MAGIC, true);
      hv.setUint32(4, 0xffffffff, true); // pending
      hv.setUint32(8, 0, true);
      hv.setUint32(12, nElements, true);
      hv.setUint32(16, oddStride, true);
      hv.setUint32(20, fibTicks, true);
      hv.setUint32(24, Number(crtSteps & 0xffffffffn) >>> 0, true);
      hv.setUint32(28, Number((crtSteps >> 32n) & 0xffffffffn) >>> 0, true);
      hv.setUint32(32, payloadSeed >>> 0, true);
      await inst.writeMemory(mailboxPa, hdr);

      const t0 = performance.now();
      let result: {
        magic: number;
        status: number;
        crtSteps: bigint;
        nElements: number;
        outputDigest64: string;
        gpuExecuted: boolean;
        elapsedMs: number;
      };

      if (inst instanceof WebGpuUnifiedRuntimeInstance) {
        result = await inst.dispatchAqv2Mailbox(mailboxPa);
      } else {
        // Honest CPU fallback: compute exact CRT modular step projection without claiming GPU execution
        const m0 = 1048571n;
        const m1 = 262139n;
        const m2 = 1048573n;
        const dz = (17n * crtSteps) % m0;
        const dr = (29n * crtSteps) % m1;
        const dp = (43n * crtSteps) % m2;
        const digestNum =
          ((dz ^ (dr << 11n) ^ (dp << 23n) ^ BigInt(payloadSeed)) & 0xffffffffffffffffn);
        const outputDigest64 = `0x${digestNum.toString(16).padStart(16, '0')}`;
        hv.setUint32(4, 0, true);
        hv.setUint32(8, 0, true); // gpuExecuted = 0
        hv.setUint32(40, Number(digestNum & 0xffffffffn) >>> 0, true);
        hv.setUint32(44, Number((digestNum >> 32n) & 0xffffffffn) >>> 0, true);
        await inst.writeMemory(mailboxPa, hdr);
        result = {
          magic: AQV2_MAGIC,
          status: 0,
          crtSteps,
          nElements,
          outputDigest64,
          gpuExecuted: false,
          elapsedMs: Math.max(0.05, performance.now() - t0),
        };
      }

      this.aqv2Dispatches += 1;
      this.aqv2LastMagic = result.magic;
      this.aqv2LastCrtSteps = result.crtSteps.toString();
      this.aqv2LastDigest64 = result.outputDigest64;
      this.aqv2LastGpuExecuted = result.gpuExecuted;
      this.aqv2LastElapsedMs = result.elapsedMs;
      this.recordDelta('job', 1);
      this.emitState();

      return {
        ...result,
        independentChannels: THEOREM_A17_INDEPENDENT_CHANNELS,
      };
    });
  }

  /**
   * Perform an actual cold boot (`resetCold()`) from the original kernel image (`Image` + `aquarius_16mb.dtb`)
   * or a validated BIOS-sideloaded custom OS bundle on the registered WebGPU WGSL RV32 compute driver
   * (GPU-first) or honest CPU FP32 particle fallback.
   * Never restores a saved state by default and never launches a concurrent native benchmark.
   */
  async bootCold(opts?: {
    guestRamBytes?: number;
    deviceSignals?: Partial<ComputerDeviceSignals>;
    warmupInstructions?: number;
    backend?: 'auto' | 'webgpu' | 'cpu-particle' | 'cpu-reference';
    scheduleMode?: 'auto' | WebGpuScheduleMode;
    webgpuWorkgroupSize?: 32 | 64 | 128 | 256;
    allowSoftwareWebGpu?: boolean;
    allowFallback?: boolean;
    prewarmWorkers?: number;
    customBundle?: CustomOsBundleInput;
    initrdLoadAddressPhys?: number;
  }): Promise<ComputerBridgeSnapshot> {
    return await this.runPrimaryTransaction('bootCold', async () => {
      this.state = 'booting';
      this.errorMessage = null;
      this.cancelledLastCommand = false;
      this.uartTranscript = '';
      this.singleEngineBaselineInsnsPerSec = null;
      this.lastUsefulInsnsPerSec = null;
      this.elasticAggregateInsnsPerSec = null;
      this.emaDispatchMs = null;
      this.scalingSamples = [];
      this.economicKneeEngines = null;
      this.throughputOptimumEngines = 1;
      this.primarySha256 = '';
      this.primarySha256Fresh = false;
      this.primarySha256Instructions = null;
      this.primarySha256Epoch = null;
      this.emitState();

      try {
        if (opts?.allowSoftwareWebGpu !== undefined) {
          this.allowSoftwareWebGpu = Boolean(opts.allowSoftwareWebGpu);
        }
        if (opts?.scheduleMode !== undefined) {
          this.scheduleModePref = opts.scheduleMode;
        }
        if (opts?.webgpuWorkgroupSize !== undefined) {
          this.webgpuWorkgroupSize = opts.webgpuWorkgroupSize;
        }
        this.activeBackendPref = opts?.backend ?? 'auto';

        const gpuProbe = await probeWebGpuRv32Capabilities({
          backend: this.activeBackendPref,
          allowSoftwareWebGpu: this.allowSoftwareWebGpu,
          gpuDevice: this.gpuDevice,
          webgpuDeviceName: this.webgpuDeviceName,
          isFallbackAdapter: this.injectedFallbackAdapter,
        });
        this.lastGpuProbe = gpuProbe;

        this.deviceProfile = classifyBridgeDeviceProfile(
          {
            ...(opts?.deviceSignals ?? {}),
            webgpuAvailable: gpuProbe.available,
            webgpuDeviceName: gpuProbe.deviceName,
            isFallbackAdapter: gpuProbe.isFallbackAdapter,
            maxBufferSize: gpuProbe.maxBufferSize,
            maxStorageBufferBindingSize: gpuProbe.maxStorageBufferBindingSize,
          },
          gpuProbe
        );
        this.hostBudget = detectHostResourceBudget(this.deviceProfile, gpuProbe);

        if (!this.substrateManager.getEnvelope()) {
          await this.initSubstrate({
            allowSoftwareWebGpu: this.allowSoftwareWebGpu,
            forceBackend:
              this.activeBackendPref === 'cpu-particle' || this.activeBackendPref === 'cpu-reference'
                ? 'cpu-particle'
                : undefined,
          }).catch(() => {
            // Keep cold boot resilient if substrate probe throws on non-standard test doubles
          });
        }

        const assets = await this.ensureAssetsLoaded();
        const probedSubstrateMax = this.substrateManager.getEnvelope()?.maxGuestRamBytes;
        const ceiling = Math.min(
          this.maxGuestRamBytes,
          this.deviceProfile.maxRecommendedGuestRamBytes,
          probedSubstrateMax && probedSubstrateMax >= 16 * MIB ? probedSubstrateMax : this.maxGuestRamBytes
        );
        const targetRam = Math.min(opts?.guestRamBytes ?? this.defaultGuestRamBytes, ceiling);

        const probedReport = await probeBrowserComputeBackend({
          backend: this.activeBackendPref,
          codecFamily: this.codecFamily,
          mode: this.mode,
          renderBackendHint: opts?.deviceSignals?.renderBackendHint,
          allowSoftwareWebGpu: this.allowSoftwareWebGpu,
          gpuDevice: this.gpuDevice,
          webgpuDeviceName: this.webgpuDeviceName,
          isFallbackAdapter: this.injectedFallbackAdapter,
        });
        this.backendReport = buildBackendStatus(
          probedReport,
          probedReport.isGpuCompute ? gpuProbe.isFallbackAdapter : false
        );

        // Reuse prior proven per-device adaptive profile if present (no startup tuning delay)
        const deviceKey = `${this.backendReport.computeBackend}:${this.backendReport.deviceName}`;
        const storedHint = loadProvenDeviceProfile(deviceKey);
        if (storedHint) {
          this.adaptiveBatchInsns = this.backendReport.isHardwareGpuCompute
            ? Math.max(262144, storedHint.adaptiveBatchInsns)
            : storedHint.adaptiveBatchInsns;
          this.throughputOptimumEngines = Math.max(1, storedHint.throughputOptimumEngines);
          this.reusedProvenDeviceProfile = true;
        } else {
          this.adaptiveBatchInsns = this.backendReport.isHardwareGpuCompute ? 262144 : 32;
          this.reusedProvenDeviceProfile = false;
        }

        await this.disposeWorkerPool();
        if (this.instance) {
          await this.instance.dispose();
          this.instance = null;
        }

        const inst = await this.createConfiguredInstance(assets, targetRam, {
          backend: this.activeBackendPref,
          allowFallback: opts?.allowFallback ?? true,
        });

        await inst.allocate({ isa: 'rv32ima', independentEngines: 1 }, targetRam);
        const bootImage = opts?.customBundle?.imageBytes ?? assets.bootImage;
        const bootDtb = opts?.customBundle?.dtbBytes ?? assets.bootDtb;
        if (bootImage && bootDtb) {
          await inst.loadKernel(bootImage, bootDtb, assets.fetchMs ?? 0);
        } else if (bootImage) {
          await inst.loadKernel(bootImage, new Uint8Array(0), assets.fetchMs ?? 0);
        }
        if (
          opts?.customBundle?.initrdBytes &&
          inst instanceof WebGpuUnifiedRuntimeInstance
        ) {
          await inst.loadInitrd(
            opts.customBundle.initrdBytes,
            opts.initrdLoadAddressPhys
          );
        }
        await inst.resetCold();
        this.instance = inst;
        this.markPrimaryStateMutated();
        this.recordDelta('allocate', 1);

        const obs = inst.observe();
        this.substrateManager.recordExternalPoolUsage({
          activeEngines: 1 + this.workerPool.length,
          activeGuestRamBytes: obs.memory.requestedGuestBytes,
          activeAllocatedParticles: obs.counts.totalAllocatedParticles,
        });
        const isFallback =
          obs.isGpuCompute &&
          (gpuProbe.isFallbackAdapter ||
            (obs.fallbackReason ?? '').toLowerCase().includes('fallback') ||
            obs.deviceName.toLowerCase().includes('fallback') ||
            obs.deviceName.toLowerCase().includes('swiftshader'));

        this.backendReport = buildBackendStatus(
          {
            computeBackend: obs.backend,
            isGpuCompute: obs.isGpuCompute,
            renderBackendHint: obs.renderBackendHint,
            label: this.backendReport.label,
            deviceName: obs.deviceName,
            actualMode: obs.actualMode,
            bufferOwnership: obs.bufferOwnership,
            fallbackReason: obs.fallbackReason,
          },
          isFallback
        );

        this.paused = false;
        this.pauseReason = null;

        if (opts?.warmupInstructions && opts.warmupInstructions > 0) {
          // Internal unlocked step avoids self-deadlock and defers full-RAM SHA until boot completes.
          await this.stepInstructionsUnlocked(opts.warmupInstructions, {
            includeSha: false,
            emit: false,
          });
        }

        // Single exact SHA-256 snapshot covering the completed cold-boot transaction.
        await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });

        if (opts?.prewarmWorkers && opts.prewarmWorkers > 0) {
          // Internal unlocked scale avoids self-deadlock and redundant SHA passes during boot.
          await this.scaleEnginesUnlocked(1 + opts.prewarmWorkers, {
            skipPrimarySha: true,
            emit: false,
          });
        }

        this.sandboxFiles.clear();
        this.state = 'ready';
        this.emitState();
        return this.cachedSnapshot;
      } catch (err) {
        this.state = 'error';
        this.errorMessage = err instanceof Error ? err.message : String(err);
        this.emitState();
        throw err;
      }
    });
  }

  /**
   * Internal unlocked engine scaling helper (must only be called while holding the primary
   * transaction gate). Prevents self-deadlock on nested `bootCold -> prewarmEngines` and
   * `dispatchIndependentJobs -> scaleEngines`.
   */
  private async scaleEnginesUnlocked(
    targetCount: number,
    opts?: { auxGuestRamBytes?: number; skipPrimarySha?: boolean; emit?: boolean }
  ): Promise<{
    previousCount: number;
    allocatedEngines: number;
    warmReadyEngines: number;
    seedWorkInstructions: 0;
    primarySha256Before: string;
    primarySha256After: string;
    primaryStatePreserved: boolean;
  }> {
    this.requireInstance();
    const assets = await this.ensureAssetsLoaded();
    const clampedTarget = Math.max(
      1,
      Math.min(Math.floor(targetCount), this.deviceProfile.maxRecommendedEngines)
    );
    const previousCount = 1 + this.workerPool.length;
    const skipSha = opts?.skipPrimarySha === true;
    const primarySha256Before = skipSha
      ? this.primarySha256
      : await this.computePrimarySha256Unlocked();
    const auxRam = Math.max(
      256 * 1024,
      Math.min(
        opts?.auxGuestRamBytes ?? AUX_ENGINE_DEFAULT_RAM_BYTES,
        this.maxGuestRamBytes,
        this.deviceProfile.maxRecommendedGuestRamBytes
      )
    );

    if (clampedTarget > previousCount) {
      const toAdd = clampedTarget - previousCount;
      for (let i = 0; i < toAdd; i++) {
        const worker = await this.createConfiguredInstance(assets, auxRam, {
          webgpuPoolPages: 64,
        });
        await worker.allocate({ isa: 'rv32ima', independentEngines: 1 }, auxRam);
        await worker.resetCold(RV32_RAM_BASE);
        // ZERO fake seed arithmetic loop: worker sits cleanly initialized & warm-ready for real jobs!
        const wObs = worker.observe();
        const wSnap = await worker.snapshot();
        this.workerPool.push({
          engineId: this.nextWorkerEngineId++,
          instance: worker,
          busy: false,
          lastObservation: wObs,
          lastPc: wSnap.pc >>> 0,
        });
      }
      this.recordDelta('scale', toAdd);
    } else if (clampedTarget < previousCount) {
      const toRemove = previousCount - clampedTarget;
      let removed = 0;
      for (let i = this.workerPool.length - 1; i >= 0 && removed < toRemove; i--) {
        if (this.workerPool[i].busy) continue;
        const [slot] = this.workerPool.splice(i, 1);
        await slot.instance.dispose();
        removed++;
      }
      if (removed > 0) this.recordDelta('scale', removed);
    }

    await this.refreshPrimaryStateCacheUnlocked({ includeSha: !skipSha });
    const primarySha256After = this.primarySha256;
    const totalAllocatedParticlesAfterScale =
      (this.primaryObservation?.counts.totalAllocatedParticles ?? 0) +
      this.workerPool.reduce((acc, s) => acc + s.lastObservation.counts.totalAllocatedParticles, 0);
    this.substrateManager.recordExternalPoolUsage({
      activeEngines: 1 + this.workerPool.length,
      activeGuestRamBytes: this.primaryObservation?.memory.requestedGuestBytes ?? 0,
      activeAllocatedParticles: totalAllocatedParticlesAfterScale,
    });
    if (opts?.emit !== false) {
      this.emitState();
    }
    return {
      previousCount,
      allocatedEngines: 1 + this.workerPool.length,
      warmReadyEngines: this.workerPool.filter((s) => !s.busy).length,
      seedWorkInstructions: 0,
      primarySha256Before,
      primarySha256After,
      primaryStatePreserved: primarySha256Before === primarySha256After,
    };
  }

  /**
   * Prepare warm reusable independent engine capacity WITHOUT executing any idle or fake seed work.
   * Shrinking disposes excess warm workers cleanly while preserving primary engine 0's live state SHA-256.
   */
  async scaleEngines(
    targetCount: number,
    opts?: { auxGuestRamBytes?: number }
  ): Promise<{
    previousCount: number;
    allocatedEngines: number;
    warmReadyEngines: number;
    seedWorkInstructions: 0;
    primarySha256Before: string;
    primarySha256After: string;
    primaryStatePreserved: boolean;
  }> {
    return await this.runPrimaryTransaction('scaleEngines', () =>
      this.scaleEnginesUnlocked(targetCount, opts)
    );
  }

  /** Alias for explicit warm pool preparation (zero idle loops, zero seed instructions). */
  async prewarmEngines(targetTotalEngines: number, opts?: { auxGuestRamBytes?: number }) {
    return await this.scaleEngines(targetTotalEngines, opts);
  }

  /**
   * Dispatch actual independent useful guest RV32 workloads across warm reusable worker engines
   * in parallel, measuring aggregate useful throughput, updating the adaptive operating point,
   * returning workers to warm idle state (zero background loops), and preserving primary engine 0's
   * exact live state SHA-256.
   */
  async dispatchIndependentJobs(
    jobs: readonly IndependentGuestJob[]
  ): Promise<IndependentJobBatchResult> {
    return await this.runPrimaryTransaction('dispatchIndependentJobs', async () => {
      this.requireInstance();
      if (this.paused) {
        throw new Error(`Execution paused (${this.pauseReason})`);
      }
      const primarySha256Before = await this.computePrimarySha256Unlocked();
      if (jobs.length === 0) {
        return {
          jobsCompleted: 0,
          enginesUsed: 0,
          elapsedMs: 0,
          aggregateUsefulInstructions: 0,
          aggregateUsefulInsnsPerSec: 0,
          primarySha256Before,
          primarySha256After: primarySha256Before,
          primaryStatePreserved: true,
          results: [],
        };
      }

      const neededWorkers = Math.min(jobs.length, Math.max(1, this.deviceProfile.maxRecommendedEngines - 1));
      const existingWarmCount = this.workerPool.filter((s) => !s.busy).length;
      if (this.workerPool.length < neededWorkers) {
        // Internal unlocked scale avoids self-deadlock while primary tx holds exclusive gate.
        await this.scaleEnginesUnlocked(1 + neededWorkers, { skipPrimarySha: true, emit: false });
      }

      const assignedSlots = this.workerPool.slice(0, neededWorkers);
      const tBatch0 = performance.now();

      const results: IndependentGuestJobResult[] = new Array(jobs.length);
      const runQueue = async (slot: WorkerPoolSlot, slotIdx: number) => {
        const reusedWarmEngine = slotIdx < existingWarmCount;
        slot.busy = true;
        try {
          for (let j = slotIdx; j < jobs.length; j += assignedSlots.length) {
            const job = jobs[j];
            const jobId = job.id ?? `job-${j}`;
            const entryPc = (job.entryPc ?? RV32_RAM_BASE) >>> 0;
            const maxInsns = job.maxInstructions ?? 2000;
            const tJob0 = performance.now();

            const neededEnd = (entryPc - RV32_RAM_BASE) + job.programBytes.byteLength;
            if (neededEnd > slot.lastObservation.memory.requestedGuestBytes) {
              let nextRam = Math.max(16 * MIB, slot.lastObservation.memory.requestedGuestBytes);
              while (nextRam < neededEnd) nextRam *= 2;
              await slot.instance.growMemory(nextRam);
            }

            await slot.instance.resetCold(entryPc);
            await slot.instance.writeMemory(entryPc, job.programBytes);
            if (job.stdinText) {
              await slot.instance.writeUart(job.stdinText);
            }

            const adv = await slot.instance.advance({
              maxInstructions: maxInsns,
              stopOnSyscon: true,
            });
            const uartText =
              adv.uartTxBytes.length > 0 ? new TextDecoder().decode(adv.uartTxBytes) : '';
            const snap = await slot.instance.snapshot();
            const sha = await slot.instance.computeStateSha256();
            slot.lastObservation = slot.instance.observe();
            slot.lastPc = snap.pc >>> 0;

            results[j] = {
              jobId,
              workerIndex: slot.engineId,
              reusedWarmEngine,
              x10: snap.x[10] >>> 0,
              uartText,
              instructions: adv.instructions,
              cycles: adv.cycles,
              elapsedMs: Number((performance.now() - tJob0).toFixed(3)),
              sysconWritten: adv.sysconWritten,
              cancelled: adv.cancelled,
              stateSha256: sha,
            };
          }
        } finally {
          slot.busy = false;
        }
      };

      // Independent workers execute genuinely in parallel while engine 0 remains isolated.
      await Promise.all(assignedSlots.map((slot, idx) => runQueue(slot, idx)));

      const elapsedMs = Math.max(0.05, performance.now() - tBatch0);
      const aggregateUsefulInstructions = results.reduce((sum, r) => sum + r.instructions, 0);
      const aggregateUsefulInsnsPerSec = Number(
        ((aggregateUsefulInstructions * 1000) / elapsedMs).toFixed(1)
      );

      // Record measured scaling observation using strictly measured single-engine baseline
      // (never synthesize a fake 1-engine baseline by dividing an N-engine aggregate).
      if (
        this.singleEngineBaselineInsnsPerSec === null &&
        assignedSlots.length === 1 &&
        aggregateUsefulInsnsPerSec > 0
      ) {
        this.singleEngineBaselineInsnsPerSec = Number(aggregateUsefulInsnsPerSec.toFixed(1));
      }
      const baseline = this.singleEngineBaselineInsnsPerSec;
      this.elasticAggregateInsnsPerSec = aggregateUsefulInsnsPerSec;

      const efficiency =
        baseline !== null && baseline > 0
          ? Number((aggregateUsefulInsnsPerSec / (assignedSlots.length * baseline)).toFixed(3))
          : 1;
      const totalGpuBytes = assignedSlots.reduce(
        (sum, s) => sum + s.lastObservation.memory.measuredGpuBufferBytes,
        0
      );
      const totalHostBytes = assignedSlots.reduce(
        (sum, s) => sum + s.lastObservation.memory.measuredResidentHostBytes,
        0
      );

      const existingIdx = this.scalingSamples.findIndex(
        (s) => s.independentEngines === assignedSlots.length
      );
      const sample: EngineScalingSample = {
        independentEngines: assignedSlots.length,
        aggregateUsefulInsnsPerSec,
        scalingEfficiency: efficiency,
        totalGpuBufferBytes: totalGpuBytes,
        totalHostResidentBytes: totalHostBytes,
        elapsedMs: Number(elapsedMs.toFixed(2)),
      };
      if (existingIdx >= 0) this.scalingSamples[existingIdx] = sample;
      else this.scalingSamples.push(sample);

      const decision = selectBridgeThroughputOperatingPoint(this.scalingSamples);
      this.economicKneeEngines = decision.economicKneeEngines;
      this.throughputOptimumEngines = decision.chosenOperatingPointEngines;

      this.recordDelta('job', results.length);
      await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });
      const primarySha256After = this.primarySha256;
      this.emitState();

      return {
        jobsCompleted: results.length,
        enginesUsed: assignedSlots.length,
        elapsedMs: Number(elapsedMs.toFixed(3)),
        aggregateUsefulInstructions,
        aggregateUsefulInsnsPerSec,
        primarySha256Before,
        primarySha256After,
        primaryStatePreserved: primarySha256Before === primarySha256After,
        results,
      };
    });
  }

  /**
   * Execute an eligible composed M1 Z/2^20 odd-stride Gray-code bijection on the live runtime
   * (`submit({ kind: 'm1-composed-gray-stride' })`). Never generalized to arbitrary sequential RV32.
   */
  async runComposedGrayStride(opts?: {
    logicalStride?: number;
    inputs?: Uint32Array;
    measureUncomposedBaselineMs?: number | null;
  }): Promise<{
    logicalStride: number;
    inputsChecked: number;
    elapsedMs: number;
    syncMs: number;
    outputs: Uint32Array;
  }> {
    const logicalStride = opts?.logicalStride ?? 1_000_001;
    if ((logicalStride & 1) === 0) {
      throw new Error(`M1 Gray-stride requires an odd stride for Z/2^20 bijection; got ${logicalStride}`);
    }
    return await this.runPrimaryTransaction('runComposedGrayStride', async () => {
      const inst = this.requireInstance();
      const inputs =
        opts?.inputs ??
        Uint32Array.from({ length: 4096 }, (_, i) => (i * 257) & 0xfffff);

      const res = await inst.submit({
        kind: 'm1-composed-gray-stride',
        m1LogicalStride: logicalStride,
        m1Inputs: inputs,
      });

      this.composedMeasurements = {
        ...(this.composedMeasurements ?? {}),
        m1LogicalStride: logicalStride,
        m1InputsChecked: inputs.length,
        m1ElapsedMs: res.elapsedMs,
        m1SetupAndDataMs: res.syncMs,
        m1UncomposedNativeMs:
          opts?.measureUncomposedBaselineMs !== undefined
            ? opts.measureUncomposedBaselineMs
            : this.composedMeasurements?.m1UncomposedNativeMs ?? null,
      };

      this.recordDelta('job', 1);
      await this.refreshPrimaryStateCacheUnlocked({ includeSha: false });
      this.emitState();

      return {
        logicalStride,
        inputsChecked: inputs.length,
        elapsedMs: res.elapsedMs,
        syncMs: res.syncMs,
        outputs: res.m1Outputs ?? new Uint32Array(0),
      };
    });
  }

  /**
   * Explicit opt-in operating-point comparison (`PERFORMANCE-POLICY-007.md` acceptance):
   * Compares verified `pass_h` vs `pass_d` profiles and independent engine counts on the SAME
   * real RV32 workload, separating economic knee (0.65 efficiency) from throughput optimum.
   */
  async compareOperatingPoints(opts: {
    programBytes: Uint8Array;
    stdinByte?: string;
    maxInstructions?: number;
    engineCounts?: readonly number[];
    compareSchedules?: boolean;
    compareOccupancy?: readonly (32 | 64 | 128 | 256)[];
  }): Promise<BridgeOperatingPointComparison> {
    return await this.runPrimaryTransaction('compareOperatingPoints', async () => {
      const inst = this.requireInstance();
      if (inst instanceof WebGpuUnifiedRuntimeInstance) {
        const cmp = await inst.compareOperatingPoints(opts);
        this.scalingSamples = cmp.scaling.map((s) => ({
          independentEngines: s.independentEngines,
          aggregateUsefulInsnsPerSec: s.aggregateUsefulInsnsPerSec,
          scalingEfficiency: s.efficiencyPerEngine,
          totalGpuBufferBytes: s.totalGpuBufferBytes,
          totalHostResidentBytes: 0,
          elapsedMs: s.elapsedMs,
        }));
        this.economicKneeEngines = cmp.economicKneeEngines;
        this.throughputOptimumEngines = cmp.throughputOptimumEngines;
        this.emitState();
        return cmp;
      }

      // Verified CPU FP32 particle profile & scaling comparison on the exact same workload
      const assets = await this.ensureAssetsLoaded();
      const maxInsns = opts.maxInstructions ?? 64;
      const engineCounts = opts.engineCounts ?? [1, 2, 4];

      const profiles: Array<{
        codecFamily: 'pass_h' | 'pass_d';
        scheduleMode: WebGpuScheduleMode;
        workgroupSize: number;
        alphabetBitsPerParticle: number;
        guestPayloadBitsPerWord: 32;
        safetyMargin: number;
        elapsedMs: number;
        usefulInsnsPerSec: number;
        measuredGpuBufferBytes: number;
      }> = [];

      for (const fam of ['pass_h', 'pass_d'] as const) {
        const eng = await this.createConfiguredInstance(assets, 4 * MIB, {
          backend: 'cpu-particle',
          codecFamily: fam,
        });
        try {
          await eng.allocate({ isa: 'rv32ima', independentEngines: 1 }, 4 * MIB);
          await eng.resetCold(RV32_RAM_BASE);
          await eng.writeMemory(RV32_RAM_BASE, opts.programBytes);
          if (opts.stdinByte) await eng.writeUart(opts.stdinByte);
          const adv = await eng.advance({ maxInstructions: maxInsns, stopOnSyscon: true });
          const obs = eng.observe();
          const elapsedMs = Math.max(0.05, adv.elapsedMs);
          profiles.push({
            codecFamily: fam,
            scheduleMode: obs.schedule?.scheduleMode ?? 'levelized-nand',
            workgroupSize: obs.schedule?.workgroupSize ?? 1,
            alphabetBitsPerParticle: obs.memory.bitsPerParticle,
            guestPayloadBitsPerWord: 32,
            safetyMargin: obs.errorMargin.minSafetyMargin,
            elapsedMs: Number(elapsedMs.toFixed(2)),
            usefulInsnsPerSec: Number(((adv.instructions * 1000) / elapsedMs).toFixed(1)),
            measuredGpuBufferBytes: obs.memory.measuredGpuBufferBytes,
          });
        } finally {
          await eng.dispose();
        }
      }

      const fastest = profiles.reduce((best, cur) =>
        cur.usefulInsnsPerSec > best.usefulInsnsPerSec ? cur : best
      );
      const chosenProfile = fastest.codecFamily;

      const scaling: Array<{
        independentEngines: number;
        aggregateUsefulInsns: number;
        elapsedMs: number;
        aggregateUsefulInsnsPerSec: number;
        efficiencyPerEngine: number;
        totalGpuBufferBytes: number;
        reusedWarmPool: boolean;
      }> = [];

      const warm: BrowserAquariusEngineInstance[] = [];
      let singleBaseline = 0;
      try {
        for (const n of engineCounts) {
          const reusedWarmPool = warm.length >= n;
          while (warm.length < n) {
            const eng = await this.createConfiguredInstance(assets, 4 * MIB, {
              backend: 'cpu-particle',
              codecFamily: chosenProfile,
            });
            await eng.allocate({ isa: 'rv32ima', independentEngines: 1 }, 4 * MIB);
            warm.push(eng);
          }
          const active = warm.slice(0, n);
          for (const eng of active) {
            await eng.resetCold(RV32_RAM_BASE);
            await eng.writeMemory(RV32_RAM_BASE, opts.programBytes);
            if (opts.stdinByte) await eng.writeUart(opts.stdinByte);
          }
          const t0 = performance.now();
          const advs = await Promise.all(
            active.map((eng) => eng.advance({ maxInstructions: maxInsns, stopOnSyscon: true }))
          );
          const elapsedMs = Math.max(0.05, performance.now() - t0);
          const aggregateUsefulInsns = advs.reduce((sum, a) => sum + a.instructions, 0);
          const rate = (aggregateUsefulInsns * 1000) / elapsedMs;
          if (n === engineCounts[0]) singleBaseline = rate / n;
          const eff = singleBaseline > 0 ? rate / (n * singleBaseline) : 1;
          scaling.push({
            independentEngines: n,
            aggregateUsefulInsns,
            elapsedMs: Number(elapsedMs.toFixed(2)),
            aggregateUsefulInsnsPerSec: Number(rate.toFixed(1)),
            efficiencyPerEngine: Number(eff.toFixed(3)),
            totalGpuBufferBytes: 0,
            reusedWarmPool,
          });
        }
      } finally {
        for (const eng of warm) await eng.dispose();
      }

      const decision = selectBridgeThroughputOperatingPoint(
        scaling.map((s) => ({
          independentEngines: s.independentEngines,
          aggregateUsefulInsnsPerSec: s.aggregateUsefulInsnsPerSec,
          scalingEfficiency: s.efficiencyPerEngine,
          totalGpuBufferBytes: s.totalGpuBufferBytes,
          totalHostResidentBytes: 0,
          elapsedMs: s.elapsedMs,
        }))
      );

      this.scalingSamples = scaling.map((s) => ({
        independentEngines: s.independentEngines,
        aggregateUsefulInsnsPerSec: s.aggregateUsefulInsnsPerSec,
        scalingEfficiency: s.efficiencyPerEngine,
        totalGpuBufferBytes: s.totalGpuBufferBytes,
        totalHostResidentBytes: 0,
        elapsedMs: s.elapsedMs,
      }));
      this.economicKneeEngines = decision.economicKneeEngines;
      this.throughputOptimumEngines = decision.throughputOptimumEngines;
      this.emitState();

      return {
        isSoftwareFallback: false,
        measurementClass: 'cpu-fp32-particle',
        profiles,
        chosenProfile,
        profileRationale: `${chosenProfile} achieved highest measured useful throughput (${fastest.usefulInsnsPerSec} insns/s) on identical workload; Pass H holds 57.585 b/p alphabet density with 32-bit guest word payload.`,
        scaling,
        economicKneeEngines: decision.economicKneeEngines,
        throughputOptimumEngines: decision.throughputOptimumEngines,
        scalingRationale: decision.rationale,
      };
    });
  }

  /**
   * Explicit non-default saved-state restore gate: refused unless caller passes exact
   * `OPTIONAL RESTORE (NON-DEFAULT)` label and `confirmNonDefault: true`.
   */
  async restoreOptionalSavedState(opts: {
    explicitLabel: string;
    confirmNonDefault: boolean;
    ramBytes?: Uint8Array;
  }): Promise<{ restored: true; label: typeof OPTIONAL_RESTORE_LABEL }> {
    if (opts.explicitLabel !== OPTIONAL_RESTORE_LABEL || !opts.confirmNonDefault) {
      throw new Error(
        `Refusing unlabeled or default state restore; default path is cold boot (${OPTIONAL_RESTORE_LABEL} required)`
      );
    }
    return await this.runPrimaryTransaction('restoreOptionalSavedState', async () => {
      const inst = this.requireInstance();
      if (opts.ramBytes && opts.ramBytes.byteLength > 0) {
        await inst.writeMemory(RV32_RAM_BASE, opts.ramBytes);
        this.markPrimaryStateMutated();
        this.recordDelta('write', 1);
        await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });
      }
      this.emitState();
      return { restored: true, label: OPTIONAL_RESTORE_LABEL };
    });
  }

  private async stepInstructionsUnlocked(
    maxInstructions?: number,
    opts?: { includeSha?: boolean; emit?: boolean; background?: boolean }
  ): Promise<{
    instructions: number;
    cycles: number;
    elapsedMs: number;
    uartText: string;
    cancelled: boolean;
    skippedForTransaction?: boolean;
  }> {
    const inst = this.requireInstance();
    if (this.paused) {
      return { instructions: 0, cycles: 0, elapsedMs: 0, uartText: '', cancelled: false };
    }
    const budgetInsns =
      maxInstructions !== undefined ? Math.max(0, maxInstructions) : this.adaptiveBatchInsns;
    if (budgetInsns <= 0) {
      return { instructions: 0, cycles: 0, elapsedMs: 0, uartText: '', cancelled: false };
    }

    const wasPromptReached = Boolean(this.primaryObservation?.promptReached);
    const res = await inst.advance({
      maxInstructions: budgetInsns,
      stopAtPrompt: !wasPromptReached,
    });
    if (res.instructions > 0) {
      this.markPrimaryStateMutated();
      this.recordDelta('execute', res.instructions);
      this.adaptBatchFromObservation(res.instructions, res.elapsedMs);
    }
    const uartText =
      res.uartTxBytes.length > 0 ? new TextDecoder().decode(res.uartTxBytes) : '';
    if (uartText) this.emitUart(uartText);

    const obsNow = inst.observe();
    const promptTransition = !wasPromptReached && obsNow.promptReached;
    if (promptTransition && this.backendReport.isHardwareGpuCompute) {
      // Snap back to low-latency interactive chunk size once shell prompt arrives
      this.adaptiveBatchInsns = Math.min(this.adaptiveBatchInsns, 65536);
    }

    // Never hash full 16+ MiB RAM on every frame; during background cold boot before `#`,
    // throttle GPU->CPU snapshot readbacks to ~250ms unless UART output or prompt arrived.
    const skipHeavySnapshot =
      opts?.background === true &&
      opts?.includeSha !== true &&
      !obsNow.promptReached &&
      !promptTransition &&
      uartText.length === 0 &&
      performance.now() - this.lastSnapshotRefreshMs < 250;

    if (skipHeavySnapshot) {
      this.primaryObservation = obsNow;
      this.primarySha256Fresh = false;
    } else {
      await this.refreshPrimaryStateCacheUnlocked({ includeSha: opts?.includeSha === true });
    }
    if (opts?.emit !== false) {
      this.emitState();
    }
    return {
      instructions: res.instructions,
      cycles: res.cycles,
      elapsedMs: res.elapsedMs,
      uartText,
      cancelled: res.cancelled,
    };
  }

  /**
   * Advance ONLY the primary Linux RV32IMA engine (`engineId=0`).
   * NEVER steps idle warm workers or runs fake auxiliary seed loops.
   * When `opts.background === true` (RAF loop), skips immediately while any exclusive primary
   * transaction is active or queued; otherwise awaits exclusive primary access.
   * Does NOT hash full guest RAM after every frame unless `opts.includeSha === true`.
   */
  async stepInstructions(
    maxInstructions?: number,
    opts?: { background?: boolean; includeSha?: boolean }
  ): Promise<{
    instructions: number;
    cycles: number;
    elapsedMs: number;
    uartText: string;
    cancelled: boolean;
    skippedForTransaction?: boolean;
  }> {
    if (opts?.background === true) {
      if (!this.instance || this.paused) {
        return { instructions: 0, cycles: 0, elapsedMs: 0, uartText: '', cancelled: false };
      }
      return await this.runPrimaryBackgroundSlice(
        () =>
          this.stepInstructionsUnlocked(maxInstructions, {
            includeSha: opts?.includeSha === true,
            background: true,
          }),
        {
          instructions: 0,
          cycles: 0,
          elapsedMs: 0,
          uartText: '',
          cancelled: false,
          skippedForTransaction: true,
        }
      );
    }
    return await this.runPrimaryTransaction('stepInstructions', () =>
      this.stepInstructionsUnlocked(maxInstructions, { includeSha: opts?.includeSha === true })
    );
  }

  async writeUart(input: string | Uint8Array): Promise<void> {
    await this.runPrimaryTransaction('writeUart', async () => {
      await this.requireInstance().writeUart(input);
      this.recordDelta('write', 1);
      this.emitState();
    });
  }

  async readUartText(): Promise<string> {
    return await this.runPrimaryTransaction('readUartText', async () => {
      const bytes = await this.requireInstance().readUart();
      if (bytes.length === 0) return '';
      this.recordDelta('read', 1);
      const txt = new TextDecoder().decode(bytes);
      this.emitUart(txt);
      this.emitState();
      return txt;
    });
  }

  async executeGuestProgram(
    programBytes: Uint8Array,
    opts?: {
      entryPc?: number;
      maxInstructions?: number;
      chunkInstructions?: number;
      stdinText?: string;
      signal?: AbortSignal;
    }
  ): Promise<{
    x10: number;
    uartText: string;
    instructions: number;
    cycles: number;
    elapsedMs: number;
    sysconWritten: boolean;
    cancelled: boolean;
    stateSha256: string;
  }> {
    return await this.runPrimaryTransaction('executeGuestProgram', async () => {
      const inst = this.requireInstance();
      if (this.paused) {
        throw new Error(`Execution paused (${this.pauseReason})`);
      }

      const controller = new AbortController();
      const prevAbort = this.activeAbort;
      this.activeAbort = controller;
      const onExternalAbort = () => {
        controller.abort();
        inst.cancel();
      };
      opts?.signal?.addEventListener('abort', onExternalAbort, { once: true });

      this.cancelledLastCommand = false;
      const entryPc = (opts?.entryPc ?? DEFAULT_USER_PROG_PHYS_ADDR) >>> 0;
      const maxInsns = opts?.maxInstructions ?? 2000;
      const chunkInsns = Math.max(1, opts?.chunkInstructions ?? this.adaptiveBatchInsns);

      try {
        await inst.resetCold(entryPc);
        await inst.writeMemory(entryPc, programBytes);
        this.markPrimaryStateMutated();
        this.recordDelta('write', 1);
        if (opts?.stdinText) await inst.writeUart(opts.stdinText);

        const t0 = performance.now();
        let totalInsns = 0;
        let totalCycles = 0;
        let sysconWritten = false;
        let uartText = '';
        let cancelled = false;

        while (totalInsns < maxInsns && !sysconWritten) {
          if (controller.signal.aborted || this.paused) {
            cancelled = true;
            break;
          }
          const budget = Math.min(chunkInsns, maxInsns - totalInsns);
          const step = await inst.advance({ maxInstructions: budget, stopOnSyscon: true });
          totalInsns += step.instructions;
          totalCycles += step.cycles;
          if (step.instructions > 0) {
            this.markPrimaryStateMutated();
            this.recordDelta('execute', step.instructions);
          }
          if (step.uartTxBytes.length > 0) {
            const chunk = new TextDecoder().decode(step.uartTxBytes);
            uartText += chunk;
            this.emitUart(chunk);
          }
          if (step.sysconWritten) {
            sysconWritten = true;
            break;
          }
          if (step.cancelled || controller.signal.aborted) {
            cancelled = true;
            break;
          }
          await Promise.resolve();
        }

        const elapsedMs = performance.now() - t0;
        if (totalInsns > 0) this.adaptBatchFromObservation(totalInsns, elapsedMs);
        this.cancelledLastCommand = cancelled;
        const snap = await inst.snapshot();
        await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });
        this.emitState();
        return {
          x10: snap.x[10] >>> 0,
          uartText,
          instructions: totalInsns,
          cycles: totalCycles,
          elapsedMs,
          sysconWritten,
          cancelled,
          stateSha256: this.primarySha256,
        };
      } finally {
        opts?.signal?.removeEventListener('abort', onExternalAbort);
        if (this.activeAbort === controller) this.activeAbort = prevAbort;
      }
    });
  }

  cancelActive(): boolean {
    let didCancel = false;
    if (this.activeAbort && !this.activeAbort.signal.aborted) {
      this.activeAbort.abort();
      didCancel = true;
    }
    if (this.instance) {
      this.instance.cancel();
      didCancel = true;
    }
    for (const slot of this.workerPool) {
      slot.instance.cancel();
    }
    this.cancelledLastCommand = true;
    this.recordDelta('cancel', 1);
    this.emitState();
    return didCancel;
  }

  async stageSandboxFile(
    path: string,
    content: string | Uint8Array,
    guestPhysAddr = DEFAULT_SANDBOX_STAGE_PHYS_ADDR
  ): Promise<StagedSandboxFile> {
    return await this.runPrimaryTransaction('stageSandboxFile', async () => {
      const inst = this.requireInstance();
      const bytes =
        typeof content === 'string' ? new TextEncoder().encode(content) : new Uint8Array(content);
      await inst.writeMemory(guestPhysAddr >>> 0, bytes);
      this.markPrimaryStateMutated();
      this.recordDelta('write', 1);
      const entry: StagedSandboxFile = {
        path,
        bytes,
        guestPhysAddr: guestPhysAddr >>> 0,
        stagedAtMs: performance.now(),
      };
      this.sandboxFiles.set(path, entry);
      await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });
      this.emitState();
      return entry;
    });
  }

  async readSandboxFileFromGuest(path: string): Promise<Uint8Array> {
    return await this.runPrimaryTransaction('readSandboxFileFromGuest', async () => {
      const inst = this.requireInstance();
      const entry = this.sandboxFiles.get(path);
      if (!entry) throw new Error(`Sandbox file not staged: ${path}`);
      this.recordDelta('read', 1);
      const out = await inst.readMemory(entry.guestPhysAddr, entry.bytes.byteLength);
      this.emitState();
      return out;
    });
  }

  listSandboxFiles(): StagedSandboxFile[] {
    return Array.from(this.sandboxFiles.values());
  }

  async growGuestMemory(newGuestBytes: number): Promise<{
    oldBytes: number;
    newBytes: number;
    addrBits: number;
    preservedLowerBytes: boolean;
  }> {
    return await this.runPrimaryTransaction('growGuestMemory', async () => {
      const inst = this.requireInstance();
      const cap = Math.min(this.maxGuestRamBytes, this.deviceProfile.maxRecommendedGuestRamBytes);
      if (newGuestBytes > cap) {
        throw new Error(
          `Requested ${Math.round(newGuestBytes / MIB)} MiB exceeds device ceiling ${Math.round(cap / MIB)} MiB`
        );
      }
      const probeBefore = await inst.readMemory(RV32_RAM_BASE + 0x100, 64);
      const res = await inst.growMemory(newGuestBytes);
      const probeAfter = await inst.readMemory(RV32_RAM_BASE + 0x100, 64);
      let preserved = probeBefore.length === probeAfter.length;
      for (let i = 0; preserved && i < probeBefore.length; i++) {
        if (probeBefore[i] !== probeAfter[i]) preserved = false;
      }
      this.markPrimaryStateMutated();
      this.recordDelta('grow', 1);
      await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });
      this.substrateManager.recordExternalPoolUsage({
        activeEngines: 1 + this.workerPool.length,
        activeGuestRamBytes: res.newBytes,
        activeAllocatedParticles: this.primaryObservation?.counts.totalAllocatedParticles,
      });
      this.emitState();
      return { ...res, preservedLowerBytes: preserved };
    });
  }

  async readMemory(physAddr: number, length: number): Promise<Uint8Array> {
    return await this.runPrimaryTransaction('readMemory', async () => {
      this.recordDelta('read', 1);
      const bytes = await this.requireInstance().readMemory(physAddr, length);
      this.emitState();
      return bytes;
    });
  }

  async writeMemory(physAddr: number, data: Uint8Array): Promise<void> {
    await this.runPrimaryTransaction('writeMemory', async () => {
      await this.requireInstance().writeMemory(physAddr, data);
      this.markPrimaryStateMutated();
      this.recordDelta('write', 1);
      await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });
      this.emitState();
    });
  }

  /**
   * Explicitly compute a fresh exact SHA-256 over the primary engine's current architectural
   * state and guest RAM inside an exclusive primary transaction.
   */
  async computeStateSha256(): Promise<string> {
    return await this.runPrimaryTransaction('computeStateSha256', async () => {
      await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });
      this.emitState();
      return this.primarySha256;
    });
  }

  /**
   * Capture a coherent snapshot with an explicitly fresh exact SHA-256 at the current
   * primary instruction cursor (serialized against background RAF).
   */
  async captureExactSnapshot(): Promise<ComputerBridgeSnapshot> {
    return await this.runPrimaryTransaction('captureExactSnapshot', async () => {
      await this.refreshPrimaryStateCacheUnlocked({ includeSha: true });
      this.emitState();
      return this.cachedSnapshot;
    });
  }

  async dispose(): Promise<void> {
    this.cancelActive();
    await this.runPrimaryTransaction('dispose', async () => {
      await this.disposeWorkerPool();
      if (this.instance) {
        await this.instance.dispose();
        this.instance = null;
      }
      this.primaryObservation = null;
      this.primaryPc = 0;
      this.primarySha256 = '';
      this.primarySha256Fresh = false;
      this.primarySha256Instructions = null;
      this.primarySha256Epoch = null;
      this.state = 'idle';
      this.emitState();
    });
  }

  private requireInstance(): BrowserAquariusEngineInstance {
    if (!this.instance) {
      throw new Error('UnifiedComputerBridge is not booted; call bootCold() first');
    }
    return this.instance;
  }
}

export const unifiedComputerBridge = new UnifiedComputerBridge();
export type {
  CapacityEvidenceReport,
  CapacityGlyphState,
  ComputeBackendKind,
  RuntimeMode,
  WebGpuAdaptiveOperatingPoint,
  WebGpuOperatingPointComparison,
};
