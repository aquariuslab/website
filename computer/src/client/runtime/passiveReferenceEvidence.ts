/**
 * Passive Native Reference & Four-Dimension Capacity Evidence (`passiveReferenceEvidence.ts`)
 *
 * Wave 008 Live Carbon Integration (`capacityEvidence.ts` + `CAPACITY-GLYPH.md` + `FULL-CAPACITY-007.md`):
 *   - Consumes Carbon's live `capacityEvidence.ts` (`CapacityEvidenceReport`, `CapacityGlyphState`,
 *     `resolvePassiveNativeReferences`) directly from `ComputerBridgeSnapshot`.
 *   - Runs ZERO concurrent native workload, stress test, benchmark loop, or shadow emulator.
 *   - Replaces any 2x visual saturation clamp with adaptive geometry:
 *       * `empty-unverified`: ratio is `null` (neutral outline, never fabricated)
 *       * `linear`: `0.1 <= ratio <= 2.0`
 *       * `log10-orders-of-magnitude`: `ratio < 0.1` or `ratio > 2.0` across arbitrary orders of magnitude
 *   - Keeps raw numeric ratio exact and separates four independent non-multiplied dimensions:
 *       1. State-space alphabet (`57.585 b/p` Pass H research alphabet vs active profile vs `32`-bit guest word payload)
 *       2. Usable memory (physical GPU + host bytes compared strictly with guest bytes; logical A13 junctions separate)
 *       3. Equivalent-work throughput, adaptive operating point (optimum vs economic knee), and passive reference registry
 *       4. Energy evidence (browser timers / external silicon NVML / simulated 300 K sapphire fluid)
 */

import type {
  CapacityEvidenceReport,
  CapacityGlyphState,
  EvidenceProvenanceStatus,
  PassiveNativeReferenceEntry,
} from './engine/capacityEvidence.ts';
import type { ComputerBridgeSnapshot } from './unifiedComputerBridge.ts';

export type {
  CapacityEvidenceReport,
  CapacityGlyphState,
  EvidenceProvenanceStatus,
  PassiveNativeReferenceEntry,
};

export type ReferenceProvenance =
  | 'measured'
  | 'measured-live'
  | 'measured-receipt'
  | 'modeled'
  | 'theoretical-peak'
  | 'device-spec'
  | 'simulated';

export interface PassiveMatchedWorkRecord {
  readonly id: string;
  readonly label: string;
  readonly device: string;
  readonly operation: string;
  readonly precision: string;
  readonly metric: string;
  readonly ratio: number;
  readonly ratioDisplay: string;
  readonly denominator: string;
  readonly provenance: ReferenceProvenance;
  readonly sameDevice: boolean;
  readonly sourceReceipt: string;
  readonly scopeNote: string;
}

export interface StateSpaceDimension {
  readonly codecFamily: 'pass_h' | 'pass_d';
  readonly researchAlphabetBitsPerParticle: number;
  readonly activeProfileBitsPerParticle: number;
  readonly bitsPerParticle: number;
  readonly usableIntegerBitsPerParticle: number;
  readonly guestWordPayloadBits: 32;
  readonly statesPerParticle: string;
  readonly activeParticles: number;
  readonly coreLogicalJunctions: number;
  readonly logicalRamJunctions: string;
  readonly unusedStateBitsNeverAdvertisedAsGuestRam: true;
  readonly distinctionNote: string;
}

export interface UsableMemoryDimension {
  readonly requestedGuestBytes: number;
  readonly committedGuestBytes: number;
  readonly availableGuestBytes: number;
  readonly measuredResidentHostBytes: number;
  readonly measuredGpuBufferBytes: number;
  readonly sharedTableBytes: number;
  readonly totalPhysicalResidentBytes: number;
  readonly hostBudgetBytes: number | null;
  readonly hostBudgetSource:
    | 'webgpu-device-limits'
    | 'navigator.deviceMemory-approx'
    | 'unknown-unbounded';
  readonly hostBudgetProvenance: ReferenceProvenance;
  readonly hostEnvelopeFraction: number | null;
  readonly guestCommitFraction: number;
  readonly residentToCommittedBytesRatio: number | null;
  readonly guestMeminfoTotalKb: number | null;
  readonly guestMeminfoAvailableKb: number | null;
}

export interface EquivalentWorkDimension {
  /**
   * Same-device matched ratio from live Carbon `capacityEvidence` (RV32 same-device passive receipt
   * or live verified composed subgraph speedup, or opt-in AquariusMark). Remains `null` whenever
   * unavailable (never fabricated).
   */
  readonly liveSessionMatchedRatio: number | null;
  readonly rv32MatchedRatio: number | null;
  readonly composedMatchedRatio: number | null;
  readonly liveSessionComparatorStatus:
    | 'unavailable-no-same-device-linux-baseline'
    | 'measured-passive-registry'
    | 'measured-composed-live';
  readonly sameDeviceComparatorSource: string | null;
  readonly liveInstructionsExecuted: string;
  readonly liveCyclesExecuted: string;
  readonly liveMeasuredInsnsPerSec: number | null;
  readonly liveAllocatedEngines: number;
  readonly liveWarmReadyEngines: number;
  readonly livePromptReached: boolean;
  readonly liveResetToPrefixMs: number;
  readonly liveResetToPromptMs: number | null;
  readonly liveClickToPrefixMs: number;
  readonly liveClickToPromptMs: number | null;
  readonly passiveRegistryEntries: readonly PassiveNativeReferenceEntry[];
  readonly recordedComparators: readonly PassiveMatchedWorkRecord[];
}

export interface EnergyEvidenceDimension {
  readonly currentBrowserSession: {
    readonly wattsMeasured: false;
    readonly boardWatts: null;
    readonly timerSource: 'performance.now()';
    readonly provenance: 'measured';
    readonly note: string;
  };
  readonly externalMeasuredSilicon: {
    readonly device: string;
    readonly grossBoardWattsRange: readonly [number, number];
    readonly passGNetBitsPerJ: number;
    readonly passHNetBitsPerJ: number;
    readonly compiledLut3TicksPerJ: number;
    readonly packedNandGrossOpsPerJ: number;
    readonly provenance: 'measured-receipt';
    readonly sourceReceipt: string;
  };
  readonly simulatedPhysicalFluid: {
    readonly medium: string;
    readonly temperatureK: number;
    readonly sapphire3umPentaneCswapPerJ: number;
    readonly ratioVsT4Nand: number;
    readonly cooptCswapZJ: number;
    readonly cooptOverKtLn2: number;
    readonly provenance: 'simulated';
    readonly sourceReceipt: string;
  };
  readonly fabricationCursor: {
    readonly leanDeclarations: number;
    readonly leanSorryCount: number;
    readonly wetBenchFabricated: false;
    readonly nextMilestone: string;
  };
}

export interface CapacityEvidenceModel {
  readonly schema: 'aquarius.capacity-evidence.v1';
  readonly passiveReferenceOnly: true;
  readonly concurrentNativeWorkloadRunning: false;
  readonly unrelatedRatiosMultiplied: false;
  readonly matchedDeviceSpecId: string | null;
  readonly matchedDeviceSpecLabel: string | null;
  readonly activeBackend: {
    readonly computeBackend: string;
    readonly adapterTier: string;
    readonly isGpuCompute: boolean;
    readonly isHardwareGpuCompute: boolean;
    readonly isSoftwareWebGpuFallback: boolean;
    readonly deviceName: string;
    readonly actualMode: string;
    readonly bufferOwnership: string;
    readonly renderBackendHint: string;
    readonly fallbackReason: string | null;
  };
  readonly stateSpace: StateSpaceDimension;
  readonly usableMemory: UsableMemoryDimension;
  readonly equivalentWork: EquivalentWorkDimension;
  readonly energy: EnergyEvidenceDimension;
  readonly rawCarbonReport: CapacityEvidenceReport;
  readonly aquariusMarkUrl: string;
  readonly accessibleSummary: string;
}

/**
 * Passive receipt-backed matched-work comparators from constructive-003 receipts.
 * Never executed concurrently during a normal Computer session.
 */
export const PASSIVE_RECEIPT_COMPARATORS: readonly PassiveMatchedWorkRecord[] = Object.freeze([
  {
    id: 'pass-g-52bp-vs-u8-dram',
    label: 'Pass G 52.00 b/p particle channel vs native u8 GPU DRAM',
    device: '2x NVIDIA Tesla T4',
    operation: '52.00 b/p geometric channel read/write sweep (8.437e13 checks, 0 errors)',
    precision: 'FP32 EFT',
    metric: 'net bits per joule vs native u8 GPU DRAM baseline',
    ratio: 2.29,
    ratioDisplay: '2.29×',
    denominator: 'native u8 GPU DRAM on same 2x Tesla T4 NVML setup',
    provenance: 'measured-receipt',
    sameDevice: false,
    sourceReceipt: 'lanes/distribute-bench/benchmark.json (jobs/bench_pass_g)',
    scopeNote: 'Channel storage/tracking density efficiency; not an RV32 Linux instruction multiplier.',
  },
  {
    id: 'compiled-lut3-epfl-2xt4',
    label: 'Compiled LUT-3 LOP3 netlist vs native bitwise (2x Tesla T4)',
    device: '2x NVIDIA Tesla T4',
    operation: '16 LOP3 ops/tick across EPFL/Fib200 netlist (1.084e13 ticks/s)',
    precision: '32-bit packed bitwise',
    metric: 'machine-ticks/s vs native bitwise',
    ratio: 1.14,
    ratioDisplay: '1.11×-1.14×',
    denominator: 'native bitwise evaluation on same 2x Tesla T4',
    provenance: 'measured-receipt',
    sameDevice: false,
    sourceReceipt: 'lanes/distribute-bench/benchmark.json (SCHEDULE-A-JOULES.md)',
    scopeNote: 'Applies to compiled combinational LUT-3 workloads; 0 register spills.',
  },
  {
    id: 'metal-m1-pass-h-linux200-vs-ts',
    label: 'Apple M1 Metal Pass H RV32 (200-insn prefix) vs host TS particle',
    device: 'Apple M1 (Metal GPU vs arm64 JS host)',
    operation: 'RV32IMA Linux 200-instruction cold-boot prefix (SHA256 03bdf588...)',
    precision: 'FP32 Pass H (57.585 b/p)',
    metric: 'instructions/s (5,232.6 insns/s Metal vs host TS particle)',
    ratio: 16.6,
    ratioDisplay: '16.6×',
    denominator: 'single-thread host TS Pass H particle executor on same Apple M1',
    provenance: 'measured-receipt',
    sameDevice: false,
    sourceReceipt: 'receipts/R04.json (metal_rv32_verify_report.json)',
    scopeNote: '200-instruction prefix only; full 47.8M-instruction boot receipt pending hardware run.',
  },
  {
    id: 'local-cpu-lut3-vs-native-fib',
    label: 'Local CPU LUT-3 vs native bitwise Fib200 (131,072 machines)',
    device: 'Apple M1 (arm64 Node v26)',
    operation: '131,072 machines x 256 ticks (0 mismatches)',
    precision: '32-bit packed bitwise',
    metric: 'ticks/s (7.937e9 LUT-3 vs 8.365e9 native)',
    ratio: 0.949,
    ratioDisplay: '0.949×',
    denominator: 'native bitwise loop on same Apple M1 CPU',
    provenance: 'measured-receipt',
    sameDevice: false,
    sourceReceipt: 'lanes/distribute-bench/benchmark.json (nativeComparison.lut3VsNativeBitwiseFib)',
    scopeNote: 'Same-device host CPU parity measurement.',
  },
  {
    id: 'm1-gray-stride-depth',
    label: 'M1 20-bit reversible Gray-stride endpoint composition',
    device: 'Apple M1 Metal / Host FP32',
    operation: '1,048,576 states x strides 1 / 1,001 / 1,000,001 (3,145,728 cases, 0 errors)',
    precision: '20-bit exact Gray bijection',
    metric: 'logical Gray steps per single physical sweep',
    ratio: 1000001,
    ratioDisplay: '1,000,001×',
    denominator: '1 physical sweep for eligible Gray-stride map',
    provenance: 'measured-receipt',
    sameDevice: false,
    sourceReceipt: 'receipts/R02.json & receipts/R06.json (swirl-result.json)',
    scopeNote: 'Applies strictly to eligible composed Gray-stride subgraphs; does not generalize to arbitrary sequential RV32 code.',
  },
]);

export function formatCompactBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GiB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KiB`;
  return `${Math.round(bytes)} B`;
}

export function formatCompactCount(raw: string | number): string {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}G`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return String(Math.round(n));
}

/**
 * Format exact raw numeric ratio cleanly across arbitrary orders of magnitude (never clamped).
 */
export function formatExactRatioSymbol(ratio: number | null): string {
  if (ratio === null || !Number.isFinite(ratio) || ratio <= 0) return '';
  if (ratio >= 10_000) {
    return `${Math.round(ratio).toLocaleString('en-US')}×`;
  }
  if (ratio >= 100) {
    return `${Number(ratio.toFixed(1)).toLocaleString('en-US')}×`;
  }
  if (ratio >= 1) {
    return `${Number(ratio.toFixed(2))}×`;
  }
  if (ratio >= 0.01) {
    return `${Number(ratio.toFixed(3))}×`;
  }
  return `${ratio.toExponential(2)}×`;
}

export interface AdaptiveWorkGeometry {
  readonly scaleMode: 'empty-unverified' | 'linear' | 'log10-orders-of-magnitude';
  readonly ordersOfMagnitudeSpan: number;
  readonly passiveNativeOutlineNormalized: number | null;
  readonly activeWorkExtentNormalized: number;
  readonly orderTickPositionsNormalized: readonly number[];
  readonly exceedsPassiveNativeOutline: boolean;
}

/**
 * Compute adaptive geometric placement for the equivalent-work field matching Carbon's
 * `capacityEvidence.ts` (`projectCapacityGlyphState`) with ZERO 2x clamp:
 *   - `null` -> `empty-unverified` (neutral dashed outline, never fabricated)
 *   - `0.1 <= r <= 2.0` -> `linear` (1x outline at 0.50, active extent = r * 0.50)
 *   - `r < 0.1` or `r > 2.0` -> `log10-orders-of-magnitude` across `[minDecade, maxDecade]`
 */
export function computeAdaptiveRatioGeometry(ratio: number | null): AdaptiveWorkGeometry {
  if (ratio === null || !Number.isFinite(ratio) || ratio <= 0) {
    return {
      scaleMode: 'empty-unverified',
      ordersOfMagnitudeSpan: 1,
      passiveNativeOutlineNormalized: null,
      activeWorkExtentNormalized: 0,
      orderTickPositionsNormalized: [],
      exceedsPassiveNativeOutline: false,
    };
  }

  const exceedsPassiveNativeOutline = ratio > 1.0;
  if (ratio >= 0.1 && ratio <= 2.0) {
    return {
      scaleMode: 'linear',
      ordersOfMagnitudeSpan: 1,
      passiveNativeOutlineNormalized: 0.5,
      activeWorkExtentNormalized: Number(Math.min(1, Math.max(0.02, ratio * 0.5)).toFixed(4)),
      orderTickPositionsNormalized: [0.5, 1.0],
      exceedsPassiveNativeOutline,
    };
  }

  const logR = Math.log10(Math.max(1e-6, ratio));
  const minDecade = Math.min(-1, Math.floor(logR));
  const maxDecade = Math.max(1, Math.ceil(logR));
  const span = Math.max(2, maxDecade - minDecade);
  const passiveNativeOutlineNormalized = Number(((0 - minDecade) / span).toFixed(4));
  const activeWorkExtentNormalized = Number(
    Math.min(1, Math.max(0.02, (logR - minDecade) / span)).toFixed(4)
  );
  const ticks: number[] = [];
  for (let d = minDecade; d <= maxDecade; d++) {
    ticks.push(Number(((d - minDecade) / span).toFixed(4)));
  }

  return {
    scaleMode: 'log10-orders-of-magnitude',
    ordersOfMagnitudeSpan: span,
    passiveNativeOutlineNormalized,
    activeWorkExtentNormalized,
    orderTickPositionsNormalized: ticks,
    exceedsPassiveNativeOutline,
  };
}

/**
 * Derive passive capacity evidence purely from Carbon's live `CapacityEvidenceReport` on the
 * bridge snapshot and frozen passive receipt records. Performs ZERO concurrent native workload.
 */
export function buildPassiveCapacityEvidence(
  snap: ComputerBridgeSnapshot,
  optInMatchedRatio: number | null = null
): CapacityEvidenceModel {
  const report = snap.capacityEvidence;
  const st = report.dimensions.stateSpace;
  const mem = report.dimensions.usableMemory;
  const ew = report.dimensions.equivalentWork;

  const isPassH = snap.memory.bitsPerParticle > 32;
  const codecFamily: 'pass_h' | 'pass_d' = isPassH ? 'pass_h' : 'pass_d';
  const usableIntBits = st.usableIntegerBitsPerParticle;
  const statesPerParticle = isPassH ? '216,172,782,113,783,808 (2^57.585)' : '65,536 (2^16)';

  const totalHostResident = snap.population.totalMeasuredResidentHostBytes;
  const totalGpuResident = snap.population.totalMeasuredGpuBufferBytes;
  const totalPhysicalResident = snap.population.totalPhysicalResidentBytes;
  const totalCommitted = snap.population.totalCommittedGuestBytes;
  const totalRequested = snap.population.totalRequestedGuestBytes;
  const hostBudgetBytes = snap.hostBudget.budgetBytes;
  const hostEnvelopeFraction =
    hostBudgetBytes !== null && hostBudgetBytes > 0
      ? Math.min(1, Math.max(0, totalPhysicalResident / hostBudgetBytes))
      : null;
  const guestCommitFraction =
    totalRequested > 0 ? Math.min(1, Math.max(0, totalCommitted / totalRequested)) : 0;
  const residentToCommittedBytesRatio =
    totalCommitted > 0 ? Number((totalPhysicalResident / totalCommitted).toFixed(2)) : null;

  const rv32Ratio = ew.rv32Sequential.matchedWorkRatio;
  const composedRatio =
    ew.composedSubgraphs.m1GrayStride.measuredWallSpeedupVsUncomposedNative ??
    ew.composedSubgraphs.fib200A10Lut3.sameDeviceLut3VsBitwiseSpeedup ??
    null;
  const liveDerivedRatio = rv32Ratio ?? composedRatio;
  const matchedRatio =
    optInMatchedRatio !== null && Number.isFinite(optInMatchedRatio) && optInMatchedRatio > 0
      ? optInMatchedRatio
      : liveDerivedRatio;

  const comparatorStatus: EquivalentWorkDimension['liveSessionComparatorStatus'] =
    matchedRatio === null
      ? 'unavailable-no-same-device-linux-baseline'
      : rv32Ratio !== null || optInMatchedRatio !== null
        ? 'measured-passive-registry'
        : 'measured-composed-live';

  const backendDesc = snap.backend.isHardwareGpuCompute
    ? `${snap.backend.computeBackend} (hardware WebGPU: ${snap.backend.deviceName})`
    : snap.backend.isSoftwareWebGpuFallback
      ? `${snap.backend.computeBackend} (software WebGPU fallback: ${snap.backend.deviceName})`
      : `${snap.backend.computeBackend} (CPU FP32 host-typed-array)`;

  const budgetDesc =
    hostBudgetBytes !== null
      ? `${formatCompactBytes(hostBudgetBytes)} (${snap.hostBudget.source})`
      : 'unbounded/unknown device limit';

  const accessibleSummary = [
    `Physical resident ${formatCompactBytes(totalPhysicalResident)} (GPU ${formatCompactBytes(totalGpuResident)}, host ${formatCompactBytes(totalHostResident)}) within ${budgetDesc}`,
    `${snap.population.allocatedEngines} live RV32IMA particle engine${snap.population.allocatedEngines === 1 ? '' : 's'} (${snap.population.warmReadyEngines} warm-ready, 0 idle loops)`,
    `${isPassH ? 'Pass H 57.585 b/p research alphabet / 32-bit guest word payload' : 'Pass D 16 b/p / 32-bit guest word payload'} (${snap.population.totalAllocatedParticles.toLocaleString('en-US')} particles)`,
    `${formatCompactBytes(totalCommitted)} committed of ${formatCompactBytes(totalRequested)} guest RAM`,
    `${snap.population.totalInstructions} instructions executed on ${backendDesc}`,
    matchedRatio === null
      ? 'same-device matched-work ratio unavailable (passive reference registry only, no concurrent native workload)'
      : `verified matched-work ratio ${formatExactRatioSymbol(matchedRatio)} (passive reference registry only, no concurrent native workload)`,
  ].join('; ');

  const hostBudgetProvenance: ReferenceProvenance =
    snap.hostBudget.source === 'webgpu-device-limits'
      ? 'device-spec'
      : snap.hostBudget.source === 'navigator.deviceMemory-approx'
        ? 'device-spec'
        : 'modeled';

  return {
    schema: 'aquarius.capacity-evidence.v1',
    passiveReferenceOnly: true,
    concurrentNativeWorkloadRunning: false,
    unrelatedRatiosMultiplied: false,
    matchedDeviceSpecId: report.passiveReferenceContract.deviceMatchedSpecId,
    matchedDeviceSpecLabel: report.passiveReferenceContract.deviceMatchedLabel,
    activeBackend: {
      computeBackend: snap.backend.computeBackend,
      adapterTier: snap.backend.adapterTier,
      isGpuCompute: snap.backend.isGpuCompute,
      isHardwareGpuCompute: snap.backend.isHardwareGpuCompute,
      isSoftwareWebGpuFallback: snap.backend.isSoftwareWebGpuFallback,
      deviceName: snap.backend.deviceName,
      actualMode: snap.backend.actualMode,
      bufferOwnership: snap.backend.bufferOwnership,
      renderBackendHint: snap.backend.renderBackendHint,
      fallbackReason: snap.backend.fallbackReason,
    },
    stateSpace: {
      codecFamily,
      researchAlphabetBitsPerParticle: st.researchAlphabetBitsPerParticle,
      activeProfileBitsPerParticle: st.activeProfileBitsPerParticle,
      bitsPerParticle: st.bitsPerParticle,
      usableIntegerBitsPerParticle: usableIntBits,
      guestWordPayloadBits: 32,
      statesPerParticle,
      activeParticles: snap.population.totalAllocatedParticles,
      coreLogicalJunctions: snap.coreLogicalJunctions,
      logicalRamJunctions: snap.memory.logicalRamJunctions,
      unusedStateBitsNeverAdvertisedAsGuestRam: true,
      distinctionNote:
        'Pass H 57.585 b/p research alphabet and active RV32 GPU profile are distinct from the 32-bit guest word payload, addressable RAM bytes, and realized instruction throughput.',
    },
    usableMemory: {
      requestedGuestBytes: totalRequested,
      committedGuestBytes: totalCommitted,
      availableGuestBytes: snap.memory.availableGuestBytes,
      measuredResidentHostBytes: totalHostResident,
      measuredGpuBufferBytes: totalGpuResident,
      sharedTableBytes: mem.sharedTableBytes,
      totalPhysicalResidentBytes: totalPhysicalResident,
      hostBudgetBytes,
      hostBudgetSource: snap.hostBudget.source,
      hostBudgetProvenance,
      hostEnvelopeFraction,
      guestCommitFraction,
      residentToCommittedBytesRatio,
      guestMeminfoTotalKb: snap.memory.guestMeminfoTotalKb,
      guestMeminfoAvailableKb: snap.memory.guestMeminfoAvailableKb,
    },
    equivalentWork: {
      liveSessionMatchedRatio: matchedRatio,
      rv32MatchedRatio: rv32Ratio,
      composedMatchedRatio: composedRatio,
      liveSessionComparatorStatus: comparatorStatus,
      sameDeviceComparatorSource: ew.rv32Sequential.sameDeviceNativeComparatorSource,
      liveInstructionsExecuted: snap.population.totalInstructions,
      liveCyclesExecuted: snap.population.totalCycles,
      liveMeasuredInsnsPerSec: ew.rv32Sequential.measuredInsnsPerSec,
      liveAllocatedEngines: snap.population.allocatedEngines,
      liveWarmReadyEngines: snap.population.warmReadyEngines,
      livePromptReached: snap.promptReached,
      liveResetToPrefixMs: snap.timings.resetToPrefixMs,
      liveResetToPromptMs: snap.timings.resetToPromptMs,
      liveClickToPrefixMs: snap.timings.clickToPrefixMs,
      liveClickToPromptMs: snap.timings.clickToPromptMs,
      passiveRegistryEntries: report.passiveReferenceContract.references,
      recordedComparators: PASSIVE_RECEIPT_COMPARATORS,
    },
    energy: {
      currentBrowserSession: {
        wattsMeasured: false,
        boardWatts: null,
        timerSource: 'performance.now()',
        provenance: 'measured',
        note: 'Browser session records wall timers only; host board watts are unavailable in browser execution and are never fabricated.',
      },
      externalMeasuredSilicon: {
        device: 'NVIDIA Tesla T4 (NVML)',
        grossBoardWattsRange: [65.92, 68.64],
        passGNetBitsPerJ: 18_430_000_000,
        passHNetBitsPerJ: 14_830_000_000,
        compiledLut3TicksPerJ: 145_600_000_000,
        packedNandGrossOpsPerJ: 1_731_000_000_000,
        provenance: 'measured-receipt',
        sourceReceipt: 'receipts/R11.json & lanes/distribute-bench/benchmark.json (SCHEDULE-A-JOULES.md)',
      },
      simulatedPhysicalFluid: {
        medium: 'Monocrystalline sapphire 3 um pentane core (300 K in silico)',
        temperatureK: 300,
        sapphire3umPentaneCswapPerJ: 1.17e19,
        ratioVsT4Nand: 6.7e6,
        cooptCswapZJ: 2.5750698892860426,
        cooptOverKtLn2: 0.8969309745430024,
        provenance: 'simulated',
        sourceReceipt: 'receipts/R11.json (coopt_controlled_swap_3d_results.json)',
      },
      fabricationCursor: {
        leanDeclarations: 147,
        leanSorryCount: 0,
        wetBenchFabricated: false,
        nextMilestone:
          'CNC cast-PMMA 240x80 mm D12 benchtop stack + Stage 1 30.0 x 15.0 mm fs-written c-plane sapphire prism (Gates G1-G4)',
      },
    },
    rawCarbonReport: report,
    aquariusMarkUrl: 'https://bench.aquariuslab.org',
    accessibleSummary,
  };
}

export const HOST_GRID_COLS = 6;
export const HOST_GRID_ROWS = 3;
export const HOST_CELLS_TOTAL = HOST_GRID_COLS * HOST_GRID_ROWS;

/**
 * Compute deterministic geometric layout primitives for the passive label-free Capacity Glyph
 * from Carbon's live `CapacityGlyphState` + `CapacityEvidenceReport` (ZERO 2x clamp!).
 */
export function computeCapacityGlyphLayout(
  snapshot: ComputerBridgeSnapshot,
  verifiedMatchedWorkRatioOverride: number | null = null
) {
  const evidence = buildPassiveCapacityEvidence(snapshot, verifiedMatchedWorkRatioOverride);
  const glyphState = snapshot.capacityGlyph;

  const hostFrac = evidence.usableMemory.hostEnvelopeFraction;
  const filledHostCells =
    evidence.usableMemory.totalPhysicalResidentBytes > 0
      ? hostFrac !== null
        ? Math.max(1, Math.min(HOST_CELLS_TOTAL, Math.round(hostFrac * HOST_CELLS_TOTAL)))
        : 1
      : 0;

  const engineCount = evidence.equivalentWork.liveAllocatedEngines;
  const maxShown = 8;
  const aggregated = engineCount > maxShown;
  const glyphEngines = aggregated
    ? snapshot.population.engines.slice(0, maxShown)
    : snapshot.population.engines;

  const alphabetContourScale = Math.min(1, Math.max(0.25, snapshot.memory.bitsPerParticle / 64));

  const insnsNum = Number(evidence.equivalentWork.liveInstructionsExecuted) || 0;
  const activeWorkUnits =
    insnsNum <= 0 ? 0 : Math.min(18, Math.max(1, Math.floor(Math.log2(insnsNum + 1)) + 1));

  const matchedRatio = evidence.equivalentWork.liveSessionMatchedRatio;
  const adaptiveGeom =
    verifiedMatchedWorkRatioOverride !== null
      ? computeAdaptiveRatioGeometry(matchedRatio)
      : {
          scaleMode: glyphState.equivalentWorkField.scaleMode,
          ordersOfMagnitudeSpan: glyphState.equivalentWorkField.ordersOfMagnitudeSpan,
          passiveNativeOutlineNormalized:
            glyphState.equivalentWorkField.passiveNativeOutlineNormalized,
          activeWorkExtentNormalized: glyphState.equivalentWorkField.activeWorkExtentNormalized,
          orderTickPositionsNormalized:
            glyphState.equivalentWorkField.orderTickPositionsNormalized,
          exceedsPassiveNativeOutline:
            glyphState.equivalentWorkField.exceedsPassiveNativeOutline,
        };

  const leftNumeric = formatCompactBytes(evidence.usableMemory.totalPhysicalResidentBytes);
  const centerNumericEngines = `${engineCount}×`;
  const centerNumericMemory = formatCompactBytes(evidence.usableMemory.committedGuestBytes);
  const centerNumericAlphabet = `${snapshot.memory.bitsPerParticle.toFixed(1)} b/p`;
  const rightNumericWork = formatCompactCount(insnsNum);
  const rightNumericRatio = formatExactRatioSymbol(matchedRatio);

  return {
    evidence,
    glyphState,
    filledHostCells,
    totalHostCells: HOST_CELLS_TOTAL,
    engineCount,
    aggregated,
    glyphEngines,
    alphabetContourScale,
    activeWorkUnits,
    matchedRatio,
    scaleMode: adaptiveGeom.scaleMode,
    ordersOfMagnitudeSpan: adaptiveGeom.ordersOfMagnitudeSpan,
    passiveNativeOutlineNormalized: adaptiveGeom.passiveNativeOutlineNormalized,
    activeWorkExtentNormalized: adaptiveGeom.activeWorkExtentNormalized,
    orderTickPositionsNormalized: adaptiveGeom.orderTickPositionsNormalized,
    exceedsPassiveNativeOutline: adaptiveGeom.exceedsPassiveNativeOutline,
    numerics: {
      leftNumeric,
      centerNumericEngines,
      centerNumericMemory,
      centerNumericAlphabet,
      rightNumericWork,
      rightNumericRatio,
    },
  };
}
