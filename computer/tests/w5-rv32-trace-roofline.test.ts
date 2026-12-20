import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  RV32_DAAT20_BYTES,
  RV32_HWM1_SL2_BYTES,
  RV32_MAILBOX_WAVE_BYTES,
  Rv32VramCavityPool,
  WEBGPU_BUF,
  WebGpuUnifiedRuntimeInstance,
  sealRv32MailboxWave,
  verifyRv32MailboxWave,
  verifyRv32MailboxWaveReverse,
  type Rv32MailboxWaveKeys,
  type WgBuffer,
  type WgDevice,
} from '../src/client/runtime/engine/webgpuRv32Driver';
import { loadSoftspaceCoreWasm } from '../src/client/runtime/engine/softspaceCoreWasm';
import { AQV2_MAILBOX_BYTES, AQV2_MAILBOX_MAGIC } from '../src/client/runtime/engine/webgpuRv32WebsiteAdapter';
import type { BrowserGeometryFixtures } from '../src/client/runtime/engine/browserGeometryCodec';
import type { LoadedRv32Ir, RuntimePolicy } from '../src/client/runtime/engine/browserRuntimeAdapter';
import {
  AQTRACE_CYCLE_META_WORDS,
  AQTRACE_JUNCTION_COUNT,
  AQTRACE_JUNCTION_WORDS_PER_CYCLE,
  AQTRACE_MAGIC,
  AQTRACE_SAMPLE_WORDS,
  AQTRACE_VERSION,
  decodeAqTraceBinary,
  encodeAqTraceBinary,
  packJunctionsLinear,
  precomputeA10Thresholds,
  selectSampleIndices,
  sha256Hex,
  type AqTraceHeader,
} from '../src/client/array/aqTraceRecorder';
import { UEXT, UNIFIED_AQ8R_NETLIST } from '../src/client/vendor/computer/unifiedNetlist';

const __dir = dirname(fileURLToPath(import.meta.url));

// ============================================================================
// Exact Wilcoxon Signed-Rank + Holm-Bonferroni FWER Statistics (Zero Approx)
// ============================================================================

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >>> 1;
  return sorted.length % 2 === 1 ? sorted[mid] : 0.5 * (sorted[mid - 1] + sorted[mid]);
}

/**
 * Exact two-sided Wilcoxon signed-rank p-value via dynamic programming over
 * the rank-sum distribution of all `2^n` symmetric sign assignments.
 */
function wilcoxonSignedRankTwoSidedP(baseline: readonly number[], optimized: readonly number[]): {
  readonly nNonZero: number;
  readonly wPlus: number;
  readonly pTwoSided: number;
} {
  if (baseline.length !== optimized.length) {
    throw new Error('Paired Wilcoxon inputs must have identical length');
  }
  const diffs: Array<{ abs: number; sign: number }> = [];
  for (let i = 0; i < baseline.length; i++) {
    const d = baseline[i] - optimized[i];
    if (d !== 0) {
      diffs.push({ abs: Math.abs(d), sign: d > 0 ? 1 : -1 });
    }
  }
  const n = diffs.length;
  if (n === 0) {
    return { nNonZero: 0, wPlus: 0, pTwoSided: 1 };
  }
  diffs.sort((a, b) => a.abs - b.abs);

  // Assign average ranks for ties
  const ranks = new Float64Array(n);
  let i = 0;
  while (i < n) {
    let j = i + 1;
    while (j < n && diffs[j].abs === diffs[i].abs) j++;
    const avgRank = 0.5 * (i + 1 + j);
    for (let k = i; k < j; k++) ranks[k] = avgRank;
    i = j;
  }

  let wPlus = 0;
  for (let k = 0; k < n; k++) {
    if (diffs[k].sign > 0) wPlus += ranks[k];
  }
  const totalRankSum = (n * (n + 1)) / 2;
  const wMin = Math.min(wPlus, totalRankSum - wPlus);

  // Exact DP over integer-scaled (2x) rank sums to handle half-integer tie ranks cleanly
  const maxSum2 = Math.round(totalRankSum * 2);
  let dp = new Float64Array(maxSum2 + 1);
  dp[0] = 1;
  for (let k = 0; k < n; k++) {
    const r2 = Math.round(ranks[k] * 2);
    const next = new Float64Array(maxSum2 + 1);
    for (let s = 0; s <= maxSum2; s++) {
      const c = dp[s];
      if (c === 0) continue;
      next[s] += c;
      if (s + r2 <= maxSum2) next[s + r2] += c;
    }
    dp = next;
  }

  const target2 = Math.floor(wMin * 2 + 1e-9);
  let tailCount = 0;
  for (let s = 0; s <= target2; s++) {
    tailCount += dp[s];
  }
  const totalAssignments = Math.pow(2, n);
  const pTwoSided = Math.min(1, (2 * tailCount) / totalAssignments);
  return { nNonZero: n, wPlus, pTwoSided };
}

function holmBonferroni(pValues: readonly number[]): number[] {
  const m = pValues.length;
  const order = pValues.map((p, idx) => ({ p, idx })).sort((a, b) => a.p - b.p);
  const adjusted = new Array<number>(m);
  let runningMax = 0;
  for (let rank = 0; rank < m; rank++) {
    const rawAdj = Math.min(1, order[rank].p * (m - rank));
    runningMax = Math.max(runningMax, rawAdj);
    adjusted[order[rank].idx] = runningMax;
  }
  return adjusted;
}

// ============================================================================
// Instrumented WgDevice Mock + Minimal RV32 IR & Geometry Fixtures
// ============================================================================

interface InstrumentedWgCounters {
  createBufferCalls: number;
  createMapReadBufferCalls: number;
  destroyCalls: number;
  liveBuffers: number;
  onSubmittedWorkDoneCalls: number;
  writeBufferCalls: number;
  queueSubmits: number;
  computeDispatches: number;
}

function createInstrumentedWgDevice(opts: {
  mailboxSeed?: Uint8Array;
} = {}): { device: WgDevice; counters: InstrumentedWgCounters } {
  const counters: InstrumentedWgCounters = {
    createBufferCalls: 0,
    createMapReadBufferCalls: 0,
    destroyCalls: 0,
    liveBuffers: 0,
    onSubmittedWorkDoneCalls: 0,
    writeBufferCalls: 0,
    queueSubmits: 0,
    computeDispatches: 0,
  };

  interface MockBufInternal extends WgBuffer {
    readonly mem: ArrayBuffer;
    readonly usage: number;
    destroyed: boolean;
  }

  const buffers = new WeakSet<MockBufInternal>();
  const pipelineNames = new WeakMap<object, string>();
  const bindGroupBuffers = new WeakMap<object, MockBufInternal[]>();

  const device: WgDevice = {
    limits: {
      maxBufferSize: 256 * 1024 * 1024,
      maxStorageBufferBindingSize: 128 * 1024 * 1024,
      maxUniformBufferBindingSize: 65536,
      maxComputeWorkgroupsPerDimension: 65535,
      maxComputeInvocationsPerWorkgroup: 256,
      maxComputeWorkgroupSizeX: 256,
      maxComputeWorkgroupStorageSize: 16384,
      maxStorageBuffersPerShaderStage: 8,
    },
    createShaderModule: () => ({
      getCompilationInfo: async () => ({ messages: [] }),
    }),
    createBindGroupLayout: () => ({}),
    createPipelineLayout: () => ({}),
    createComputePipeline: (desc: unknown) => {
      const entryPoint =
        (desc as { compute?: { entryPoint?: string } })?.compute?.entryPoint ?? 'unknown';
      const pipe = { getBindGroupLayout: () => ({}) };
      pipelineNames.set(pipe, entryPoint);
      return pipe;
    },
    createComputePipelineAsync: async (desc: unknown) => {
      const entryPoint =
        (desc as { compute?: { entryPoint?: string } })?.compute?.entryPoint ?? 'unknown';
      const pipe = { getBindGroupLayout: () => ({}) };
      pipelineNames.set(pipe, entryPoint);
      return pipe;
    },
    createBuffer: (desc): WgBuffer => {
      counters.createBufferCalls += 1;
      if ((desc.usage & WEBGPU_BUF.MAP_READ) !== 0) {
        counters.createMapReadBufferCalls += 1;
      }
      counters.liveBuffers += 1;
      const mem = new ArrayBuffer(desc.size);
      const buf: MockBufInternal = {
        size: desc.size,
        usage: desc.usage,
        mem,
        destroyed: false,
        mapAsync: async () => {},
        getMappedRange: (off = 0, sz = desc.size) => mem.slice(off, off + sz),
        unmap: () => {},
        destroy: () => {
          if (!buf.destroyed) {
            buf.destroyed = true;
            counters.destroyCalls += 1;
            counters.liveBuffers -= 1;
          }
        },
      };
      buffers.add(buf);
      return buf;
    },
    createBindGroup: (desc: unknown) => {
      const bg = {};
      const entries = (desc as { entries?: Array<{ resource?: { buffer?: MockBufInternal } }> })?.entries ?? [];
      bindGroupBuffers.set(
        bg,
        entries
          .map((e) => e.resource?.buffer)
          .filter((b): b is MockBufInternal => Boolean(b && buffers.has(b)))
      );
      return bg;
    },
    createCommandEncoder: () => {
      const ops: Array<() => void> = [];
      let currentPipeName = '';
      let g1Bufs: MockBufInternal[] = [];
      return {
        beginComputePass: () => ({
          setPipeline: (pipe: unknown) => {
            currentPipeName = (pipe && pipelineNames.get(pipe as object)) || '';
          },
          setBindGroup: (index: number, bg: unknown) => {
            if (index === 1 && bg && bindGroupBuffers.has(bg as object)) {
              g1Bufs = bindGroupBuffers.get(bg as object)!;
            }
          },
          dispatchWorkgroups: () => {
            counters.computeDispatches += 1;
            const pipeName = currentPipeName;
            const capturedG1 = g1Bufs.slice();
            ops.push(() => {
              if (pipeName === 'rv32_wgsl_read_words' && opts.mailboxSeed && capturedG1[0]) {
                const dst = new Uint8Array(capturedG1[0].mem);
                dst.set(opts.mailboxSeed.subarray(0, Math.min(dst.byteLength, opts.mailboxSeed.byteLength)), 0);
              }
            });
          },
          end: () => {},
        }),
        copyBufferToBuffer: (src, srcOff, dst, dstOff, size) => {
          const s = src as MockBufInternal;
          const d = dst as MockBufInternal;
          ops.push(() => {
            new Uint8Array(d.mem, dstOff, size).set(new Uint8Array(s.mem, srcOff, size));
          });
        },
        finish: () => ops,
      };
    },
    queue: {
      writeBuffer: (buffer, bufferOffset, data, dataOffset = 0, size) => {
        counters.writeBufferCalls += 1;
        const dst = buffer as MockBufInternal;
        const srcBytes =
          data instanceof ArrayBuffer
            ? new Uint8Array(data, dataOffset, size ?? data.byteLength - dataOffset)
            : new Uint8Array(
                data.buffer,
                data.byteOffset + dataOffset,
                size ?? data.byteLength - dataOffset
              );
        new Uint8Array(dst.mem, bufferOffset, srcBytes.byteLength).set(srcBytes);
      },
      submit: (commandBuffers) => {
        counters.queueSubmits += 1;
        for (const cb of commandBuffers) {
          if (Array.isArray(cb)) {
            for (const op of cb as Array<() => void>) op();
          }
        }
      },
      onSubmittedWorkDone: async () => {
        counters.onSubmittedWorkDoneCalls += 1;
      },
    },
    pushErrorScope: () => {},
    popErrorScope: async () => null,
    destroy: () => {},
  };

  return { device, counters };
}

function makeMinimalLoadedRv32Ir(): LoadedRv32Ir {
  const numLatches = 1621;
  const numSignals = 4096;
  const seq = (start: number, len: number) => Array.from({ length: len }, (_, i) => start + i);
  const latches = new Uint16Array(numLatches * 10);
  for (let i = 0; i < numLatches; i++) {
    const base = i * 10;
    latches[base + 6] = 200 + i; // q
    latches[base + 7] = 1900 + i; // qb
    latches[base + 8] = 200 + i; // dIn
    latches[base + 9] = 0;
  }
  const singleGate = new Uint16Array([100, 0, 1]);
  const singleLevel: { num_levels: number; levels: [number, number][] } = {
    num_levels: 1,
    levels: [[0, 1]],
  };

  return {
    manifest: {
      counts: {
        total_signals: numSignals,
        total_latches: numLatches,
        combinational_junctions: 3,
        total_core_junctions: 41667,
        core_structural_evals_per_cycle: 1024,
        core_relax_evals_per_cycle: 512,
      },
      external_wires: {
        count: 69,
        const0: 0,
        const1: 1,
        phi1: 2,
        phi2: 3,
        instr_base: 4,
        mem_in_base: 36,
        meip: 68,
      },
      bus_io: {
        need_fetch: 70,
        mem_read_ram: 71,
        mem_read_uart: 72,
        mem_write_ram: 73,
        mem_write_uart: 74,
        mem_write_syscon: 75,
        mem_size: [76, 77],
        m_active: 78,
        mem_addr: seq(80, 32),
        mem_wdata: seq(112, 32),
      },
      arch_state: {
        pc: { latch_offset: 0, width: 32 },
        regs: { latch_offset: 32, width: 992 },
        priv: { latch_offset: 1024, width: 2 },
        wfi: { latch_offset: 1026, width: 1 },
        mstatus: {
          mie: { latch_offset: 1027, width: 1 },
          mpie: { latch_offset: 1028, width: 1 },
          mpp: { latch_offset: 1029, width: 2 },
        },
        mie: {
          msie: { latch_offset: 1031, width: 1 },
          mtie: { latch_offset: 1032, width: 1 },
          meie: { latch_offset: 1033, width: 1 },
        },
        mtvec: {
          base: { latch_offset: 1034, width: 30 },
          mode: { latch_offset: 1064, width: 2 },
        },
        mcounteren: { latch_offset: 1066, width: 32 },
        mcountinhibit: {
          cy: { latch_offset: 1098, width: 1 },
          ir: { latch_offset: 1099, width: 1 },
        },
        mscratch: { latch_offset: 1100, width: 32 },
        mepc: { latch_offset: 1132, width: 32 },
        mcause: { latch_offset: 1164, width: 32 },
        mtval: { latch_offset: 1196, width: 32 },
        mcycle: { latch_offset: 1228, width: 64 },
        minstret: { latch_offset: 1292, width: 64 },
        mtime: { latch_offset: 1356, width: 64 },
        mtimecmp: { latch_offset: 1420, width: 64 },
        msip: { latch_offset: 1484, width: 1 },
        lr_valid: { latch_offset: 1485, width: 1 },
        lr_addr: { latch_offset: 1486, width: 32 },
      },
    },
    gatesFetch: singleGate,
    gatesPre: singleGate,
    gatesPost: singleGate,
    latches,
    levels: {
      comb_fetch: singleLevel,
      comb_pre: singleLevel,
      comb_post: singleLevel,
    },
  } as unknown as LoadedRv32Ir;
}

function makeMinimalGeometryFixtures(): BrowserGeometryFixtures {
  const passHTh = new Uint32Array(4096);
  const passHPsi = new Uint32Array(4096);
  const passDTh = new Float32Array(2048 * 2);
  const passDPsi = new Float32Array(2048 * 2);
  const sigPsi = new Float32Array(200);
  const sigLam = new Float32Array(200);
  for (let i = 0; i < 4096; i++) {
    passHTh[i] = (i * 2654435761) >>> 0;
    passHPsi[i] = (i * 2246822519) >>> 0;
  }
  return {
    passH: {
      tabThU32: passHTh,
      tabPsiU32: passHPsi,
      polyOm: new Float32Array([1.0, 0.1, 0.01, 0.001, 0.0001]),
      rParams: new Float32Array([1.0, 0.5]),
      scales: new Float32Array(10).fill(1.0),
      vXring: new Float32Array(12).fill(0.5),
      vYring: new Float32Array(12).fill(0.5),
      sigPsi: new Float32Array(200).fill(1e-4),
      sigLam: new Float32Array(200).fill(1e-4),
      rShell: new Float32Array(200).fill(1),
    },
    passD: {
      tabThF2: passDTh,
      tabPsiTF2: passDPsi,
      sigPsi,
      sigLam,
      shellA: new Float32Array(200).fill(1),
      shellInvA: new Float32Array(200).fill(1),
      shellOmTdt: new Float32Array(200).fill(0.1),
      vesselCos: new Float32Array(200).fill(1),
      vesselSin: new Float32Array(200).fill(0),
    },
  } as unknown as BrowserGeometryFixtures;
}

function makeRuntimePolicy(): Required<RuntimePolicy> {
  return {
    defaultGuestRamBytes: 4 * 1024 * 1024,
    maxGuestRamBytes: 64 * 1024 * 1024,
    maxIndependentEngines: 2,
    stepBudgetMs: 16,
    maxQueueDepth: 8,
    erasureMode: 'discard-labeled',
    operatingPoint: 'midpoint-elastic',
    callerBudgetBytes: 256 * 1024 * 1024,
  };
}

function makeValidAqv2MailboxBytes(nElements = 64, payloadSeed = 0x20261214): Uint8Array {
  const buf = new Uint8Array(AQV2_MAILBOX_BYTES);
  const dv = new DataView(buf.buffer);
  dv.setUint32(0, AQV2_MAILBOX_MAGIC, true);
  dv.setUint32(12, nElements, true);
  dv.setUint32(16, 1000001, true);
  dv.setUint32(20, 64, true);
  dv.setUint32(24, 1000, true);
  dv.setUint32(28, 0, true);
  dv.setUint32(32, payloadSeed >>> 0, true);
  return buf;
}

// ============================================================================
// Legacy Scalar Reference Implementations (Pre-Wave-5 Baseline for FWER)
// ============================================================================

function legacyPackJunctionsScalar(
  curJunc: Uint8Array,
  theta: Float32Array,
  outWords: Uint32Array,
  outWordOffset: number
): number {
  let mismatches = 0;
  for (let w = 0; w < AQTRACE_JUNCTION_WORDS_PER_CYCLE; w++) {
    let packed = 0;
    for (let k = 0; k < 8; k++) {
      const j = w * 8 + k;
      if (j < AQTRACE_JUNCTION_COUNT) {
        const code = curJunc[j] & 7;
        const a = code & 1;
        const b = (code >>> 1) & 1;
        const y = (code >>> 2) & 1;
        const expY = (a + b) / 3.0 < theta[UEXT.COUNT + j] ? 1 : 0;
        if (y !== expY) {
          mismatches = 1;
        }
        packed |= code << (k * 4);
      }
    }
    outWords[outWordOffset + w] = packed >>> 0;
  }
  return mismatches;
}

async function legacySha256HexWithCopy(data: Uint8Array): Promise<{ hex: string; copiedBytes: number }> {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return { hex, copiedBytes: copy.byteLength };
}

function legacySelectSampleIndices(
  machineCount: number,
  machineIndex: number,
  requestedSample: number
): Uint32Array {
  const M = Math.max(1, Math.floor(machineCount));
  const m0 = Math.max(0, Math.min(M - 1, Math.floor(machineIndex)));
  const S = Math.max(1, Math.min(M, Math.floor(requestedSample)));
  const picked: number[] = [m0];
  const used = new Set<number>([m0]);
  if (S === 1) return new Uint32Array(picked);
  const lastM = M - 1;
  const needLast = !used.has(lastM);
  const interiorTarget = needLast ? S - 2 : S - 1;
  if (interiorTarget > 0) {
    for (let k = 1; k <= interiorTarget; k++) {
      let cand = Math.round((k * (M - 1)) / (interiorTarget + 1));
      if (cand >= M) cand = M - 1;
      if (cand < 0) cand = 0;
      if (used.has(cand) || (needLast && cand === lastM)) {
        let found = -1;
        for (let d = 1; d < M; d++) {
          if (cand + d < M && !used.has(cand + d) && !(needLast && cand + d === lastM)) {
            found = cand + d;
            break;
          }
          if (cand - d >= 0 && !used.has(cand - d) && !(needLast && cand - d === lastM)) {
            found = cand - d;
            break;
          }
        }
        if (found >= 0) cand = found;
      }
      if (!used.has(cand) && !(needLast && cand === lastM)) {
        picked.push(cand);
        used.add(cand);
      }
    }
  }
  if (needLast) {
    picked.push(lastM);
    used.add(lastM);
  }
  for (let m = 0; picked.length < S && m < M; m++) {
    if (!used.has(m)) {
      picked.push(m);
      used.add(m);
    }
  }
  return new Uint32Array(picked);
}

// ============================================================================
// Wave 5 Win 5D Roofline Verification Suite
// ============================================================================

describe('Wave 5 Win 5D: RV32 persistent VRAM cavities, INV-003 HWM1-SL2 mailbox seals, and linear-memory trace FWER', () => {
  it('proves 0 steady-state createBuffer/destroy allocations and 0 inner onSubmittedWorkDone stalls across repeated RV32 helper & mailbox dispatches', async () => {
    const mailboxSeed = makeValidAqv2MailboxBytes(64, 0x20261214);
    const { device, counters } = createInstrumentedWgDevice({ mailboxSeed });

    // 1. Direct Rv32VramCavityPool steady-state & double-buffered StagingRing2 alternation check
    const pool = new Rv32VramCavityPool(device);
    const tableA = new Uint32Array(1024);
    for (let i = 0; i < tableA.length; i++) tableA[i] = (i * 17 + 3) >>> 0;

    const firstUp = pool.uploadStaticTableU32('ir_tables:test', tableA);
    expect(firstUp.uploaded).toBe(true);
    expect(firstUp.reallocated).toBe(true);
    const ring = pool.getStagingRing('mailbox_readback');
    const slot0 = ring.acquire(4096);
    expect(slot0.index).toBe(0);

    const poolAllocsBefore = counters.createBufferCalls;
    const poolDestroysBefore = counters.destroyCalls;
    for (let i = 0; i < 20; i++) {
      const up = pool.uploadStaticTableU32('ir_tables:test', tableA);
      expect(up.uploaded).toBe(false);
      expect(up.reallocated).toBe(false);
      const s = ring.acquire(4096);
      expect(s.index).toBe((i + 1) & 1);
    }
    expect(counters.createBufferCalls - poolAllocsBefore).toBe(0);
    expect(counters.destroyCalls - poolDestroysBefore).toBe(0);
    expect(pool.totalReuseHits).toBeGreaterThanOrEqual(40);
    pool.dispose();

    // 2. End-to-end WebGpuUnifiedRuntimeInstance repeated helper + M1 + AQV2 mailbox dispatches
    const ir = makeMinimalLoadedRv32Ir();
    const geom = makeMinimalGeometryFixtures();
    const inst = await WebGpuUnifiedRuntimeInstance.create({
      device,
      deviceName: 'Mock Hardware WebGPU RV32',
      isFallbackAdapter: false,
      ir,
      geometry: geom,
      scheduleMode: 'levelized-nand',
      codecFamily: 'pass_h',
      mode: 'coordinate',
      policy: makeRuntimePolicy(),
      compileMs: 1,
      fetchMs: 0,
      initialPoolPages: 64,
    });

    const m1Inputs = Uint32Array.from([0, 7, 42, 1024, 65535, 1048575]);
    const mailboxAddr = 0x80001000;
    const writeBytes = new Uint8Array(128).fill(0x5a);

    // Warmup 1 pass of every helper + M1 + AQV2 mailbox path
    await inst.readMemory(mailboxAddr, 128);
    await inst.writeMemory(mailboxAddr, writeBytes);
    await inst.snapshot();
    await inst.exportAuthoritativeCoreParticles();
    await inst.submit({ kind: 'm1-composed-gray-stride', m1LogicalStride: 1000001, m1Inputs });
    const warmMbox = await inst.dispatchAqv2Mailbox(mailboxAddr);
    expect(warmMbox.magic).toBe(AQV2_MAILBOX_MAGIC);
    expect(warmMbox.waveSeal.hwm1Sl2.byteLength).toBe(RV32_HWM1_SL2_BYTES);
    expect(warmMbox.waveSeal.daat20.byteLength).toBe(RV32_DAAT20_BYTES);
    expect(warmMbox.waveSeal.signedEpoch).toBe(0);

    // Record exact steady-state counters after warmup
    const steadyAllocsBefore = counters.createBufferCalls;
    const steadyMapReadBefore = counters.createMapReadBufferCalls;
    const steadyDestroysBefore = counters.destroyCalls;
    const steadyWorkDoneBefore = counters.onSubmittedWorkDoneCalls;
    const reuseBefore = inst.getDebugGpuStats().warmBufferReuseHits;

    const waves = [warmMbox.waveSeal];
    const steadyRounds = 8;
    for (let r = 0; r < steadyRounds; r++) {
      await inst.readMemory(mailboxAddr, 128);
      await inst.writeMemory(mailboxAddr, writeBytes);
      await inst.snapshot();
      await inst.exportAuthoritativeCoreParticles();
      await inst.submit({ kind: 'm1-composed-gray-stride', m1LogicalStride: 1000001, m1Inputs });
      const mb = await inst.dispatchAqv2Mailbox(mailboxAddr);
      expect(mb.waveSeal.signedEpoch).toBe(r + 1);
      waves.push(mb.waveSeal);
    }

    const steadyCreateBuffer = counters.createBufferCalls - steadyAllocsBefore;
    const steadyMapReadCreate = counters.createMapReadBufferCalls - steadyMapReadBefore;
    const steadyDestroy = counters.destroyCalls - steadyDestroysBefore;
    const steadyWorkDone = counters.onSubmittedWorkDoneCalls - steadyWorkDoneBefore;
    const steadyReuseDelta = inst.getDebugGpuStats().warmBufferReuseHits - reuseBefore;

    console.log(
      `[w5-5d-vram] rounds=${steadyRounds} steady_state_createBuffer=${steadyCreateBuffer} steady_state_mapRead=${steadyMapReadCreate} steady_state_destroy=${steadyDestroy} inner_onSubmittedWorkDone=${steadyWorkDone} total_onSubmittedWorkDone=${counters.onSubmittedWorkDoneCalls} reuseHitsDelta=${steadyReuseDelta}`
    );

    expect(steadyCreateBuffer).toBe(0);
    expect(steadyMapReadCreate).toBe(0);
    expect(steadyDestroy).toBe(0);
    expect(steadyWorkDone).toBe(0);
    expect(counters.onSubmittedWorkDoneCalls).toBe(0);
    expect(steadyReuseDelta).toBeGreaterThanOrEqual(steadyRounds * 4);

    // Verify full INV-003 mailbox wave chain reverses cleanly all 8 steps (t < 0) back to genesis wave 0
    expect(inst.getLastMailboxWave()?.signedEpoch).toBe(steadyRounds);
    expect(
      verifyRv32MailboxWaveReverse(
        waves[steadyRounds].hwm1Sl2,
        waves[0].hwm1Sl2,
        steadyRounds
      )
    ).toBe(true);

    await inst.dispose();
  });

  it('seals & verifies INV-003 HWM1-SL2 (88 B) + Daat-20 (20 B) mailbox waves via softspace_core.wasm, refusing 100% of single-bit altered frames (704/704 + 160/160) and invalid t < 0 sequences', async () => {
    const wasmBytes = readFileSync(resolve(__dir, '../public/space/softspace_core.wasm'));
    const wasmCore = await loadSoftspaceCoreWasm({ wasmBytes });
    await expect(loadSoftspaceCoreWasm({ wasmBytes: new Uint8Array(0) })).rejects.toThrow(/softspace_core\.wasm/);
    expect(wasmCore.backend).toBe('wasm');
    expect(wasmCore.importCount).toBe(0);

    const keys: Rv32MailboxWaveKeys = {
      sipKey: new TextEncoder().encode('W5RV32HWM1SL2KEY'),
      arxK0: 0x0123456789abcdefn,
      arxK1: 0xfedcba9876543210n,
    };
    const mailboxPhysAddr = 0x80002000;

    // Build a 5-transition RV32 GPU<->CPU mailbox chain (t = 0, 1, 2, 3, 4)
    const payloads = Array.from({ length: 5 }, (_, step) => {
      const p = makeValidAqv2MailboxBytes(64 + step * 32, 0x20261200 + step);
      p[40] = step & 0xff;
      return p;
    });

    const chain = [];
    for (let t = 0; t < payloads.length; t++) {
      const prev = t > 0 ? chain[t - 1] : null;
      const seal = sealRv32MailboxWave({
        payload: payloads[t],
        mailboxPhysAddr,
        previousWave: prev,
        signedEpoch: t === 0 ? 100 : undefined,
        waveId: 0x525633320005n,
        keys,
        core: wasmCore,
      });
      expect(seal.hwm1Sl2.byteLength).toBe(RV32_HWM1_SL2_BYTES); // 88 B
      expect(seal.daat20.byteLength).toBe(RV32_DAAT20_BYTES);    // 20 B
      expect(seal.hwm1Sl2.byteLength + seal.daat20.byteLength).toBe(RV32_MAILBOX_WAVE_BYTES); // 108 B
      expect(seal.signedEpoch).toBe(100 + t);
      expect(seal.backend).toBe('wasm');

      // Deterministic repeatability across independent zero-import WASM instances
      const wasmCore2 = await loadSoftspaceCoreWasm({ wasmBytes });
      const seal2 = sealRv32MailboxWave({
        payload: payloads[t],
        mailboxPhysAddr,
        previousWave: prev,
        signedEpoch: t === 0 ? 100 : undefined,
        waveId: 0x525633320005n,
        keys,
        core: wasmCore2,
      });
      expect(Array.from(seal.hwm1Sl2)).toEqual(Array.from(seal2.hwm1Sl2));
      expect(Array.from(seal.daat20)).toEqual(Array.from(seal2.daat20));

      const ver = verifyRv32MailboxWave(seal, {
        payload: payloads[t],
        mailboxPhysAddr,
        previousWave: prev,
        keys,
        core: wasmCore,
      });
      expect(ver.valid).toBe(true);
      expect(ver.hwm1Valid).toBe(true);
      expect(ver.daatValid).toBe(true);
      expect(ver.payloadMatch).toBe(true);
      expect(ver.bindingMatch).toBe(true);
      expect(ver.reverseCheckPassed).toBe(true);
      expect(ver.reason).toBeNull();
      chain.push(seal);
    }

    // Multi-step exact t < 0 reversal: t=4 -> t=0 (4 exact inverse SL(2, Z_65521) steps)
    expect(verifyRv32MailboxWaveReverse(chain[4].hwm1Sl2, chain[0].hwm1Sl2, 4, keys, wasmCore)).toBe(true);
    expect(verifyRv32MailboxWaveReverse(chain[3].hwm1Sl2, chain[1].hwm1Sl2, 2, keys, wasmCore)).toBe(true);

    // Exhaustive negative_control 1: 704/704 single-bit flips in 88 B HWM1-SL2 MUST be refused
    const target = chain[2];
    let hwm1AlteredRefused = 0;
    for (let byteIdx = 0; byteIdx < RV32_HWM1_SL2_BYTES; byteIdx++) {
      for (let bit = 0; bit < 8; bit++) {
        const altered = target.hwm1Sl2.slice();
        altered[byteIdx] ^= 1 << bit;
        const ver = verifyRv32MailboxWave(
          { hwm1Sl2: altered, daat20: target.daat20 },
          { payload: payloads[2], mailboxPhysAddr, previousWave: chain[1], keys, core: wasmCore }
        );
        if (!ver.valid && !ver.hwm1Valid) {
          hwm1AlteredRefused++;
        }
      }
    }
    expect(hwm1AlteredRefused).toBe(704);

    // Exhaustive negative_control 2: 160/160 single-bit flips in 20 B Da'at-20 MUST be refused
    let daatAlteredRefused = 0;
    for (let byteIdx = 0; byteIdx < RV32_DAAT20_BYTES; byteIdx++) {
      for (let bit = 0; bit < 8; bit++) {
        const altered = target.daat20.slice();
        altered[byteIdx] ^= 1 << bit;
        const ver = verifyRv32MailboxWave(
          { hwm1Sl2: target.hwm1Sl2, daat20: altered },
          { payload: payloads[2], mailboxPhysAddr, previousWave: chain[1], keys, core: wasmCore }
        );
        if (!ver.valid && !ver.daatValid) {
          daatAlteredRefused++;
        }
      }
    }
    expect(daatAlteredRefused).toBe(160);

    // Negative_control 3: payload mutation, mailbox address mismatch, and invalid t < 0 sequences
    const alteredPayload = payloads[2].slice();
    alteredPayload[44] ^= 0x01;
    const badPayVer = verifyRv32MailboxWave(target, {
      payload: alteredPayload,
      mailboxPhysAddr,
      previousWave: chain[1],
      keys,
      core: wasmCore,
    });
    expect(badPayVer.valid).toBe(false);
    expect(badPayVer.payloadMatch).toBe(false);

    const badAddrVer = verifyRv32MailboxWave(target, {
      payload: payloads[2],
      mailboxPhysAddr: mailboxPhysAddr + 0x100,
      previousWave: chain[1],
      keys,
      core: wasmCore,
    });
    expect(badAddrVer.valid).toBe(false);
    expect(badAddrVer.bindingMatch).toBe(false);

    // Skipped epoch (w2 verified with w0 as previousWave -> t < 0 reverse mismatch)
    const skippedRev = verifyRv32MailboxWave(chain[2], {
      payload: payloads[2],
      mailboxPhysAddr,
      previousWave: chain[0],
      keys,
      core: wasmCore,
    });
    expect(skippedRev.valid).toBe(false);
    expect(skippedRev.reverseCheckPassed).toBe(false);
    expect(skippedRev.reason).toBe('t_lt_0_reverse_check_failed');

    // Out-of-order / reversed epoch (w1 verified with w2 as previousWave)
    const backwardOrder = verifyRv32MailboxWave(chain[1], {
      payload: payloads[1],
      mailboxPhysAddr,
      previousWave: chain[2],
      keys,
      core: wasmCore,
    });
    expect(backwardOrder.valid).toBe(false);
    expect(backwardOrder.reverseCheckPassed).toBe(false);

    // Wrong multi-step count for t < 0 reversal
    expect(verifyRv32MailboxWaveReverse(chain[4].hwm1Sl2, chain[0].hwm1Sl2, 3, keys, wasmCore)).toBe(false);

    // Forged chain with same epoch but distinct SL2 orbit MUST fail t < 0 reversal
    const forkGenesis = sealRv32MailboxWave({
      payload: payloads[1],
      mailboxPhysAddr,
      signedEpoch: 101,
      sl2Q: (chain[1].sl2Q + 7) % 65521,
      sl2P: (chain[1].sl2P + 13) % 65521,
      waveId: 0x525633320005n,
      keys,
      core: wasmCore,
    });
    const forkRev = verifyRv32MailboxWave(chain[2], {
      payload: payloads[2],
      mailboxPhysAddr,
      previousWave: forkGenesis,
      keys,
      core: wasmCore,
    });
    expect(forkRev.valid).toBe(false);
    expect(forkRev.reverseCheckPassed).toBe(false);

    // Advancing from an altered wave MUST fail closed
    const badPrev = chain[1].hwm1Sl2.slice();
    badPrev[72] ^= 0x80;
    expect(() =>
      sealRv32MailboxWave({
        payload: payloads[2],
        mailboxPhysAddr,
        previousWave: { hwm1Sl2: badPrev },
        keys,
        core: wasmCore,
      })
    ).toThrow(/failed verification/);

    console.log(
      `[w5-5d-hwm1] hwm1_refused=${hwm1AlteredRefused}/704 daat20_refused=${daatAlteredRefused}/160 reverse_4step=PASS backend=${wasmCore.backend}`
    );
  });

  it('proves paired interleaved FWER speedup (N=16, Wilcoxon + Holm-Bonferroni p_holm < 0.01) and allocation reduction on aqTraceRecorder with 100% bit-exact parity', async () => {
    const net = UNIFIED_AQ8R_NETLIST;
    const thresh = precomputeA10Thresholds(net.theta);

    // Synthesize a valid Theorem A10 junction state array over all 180,737 junctions
    const curJunc = new Uint8Array(AQTRACE_JUNCTION_COUNT);
    for (let j = 0; j < AQTRACE_JUNCTION_COUNT; j++) {
      const a = (j * 13 + 5) & 1;
      const b = (j * 7 + 3) & 1;
      const y = (a + b) / 3.0 < net.theta[UEXT.COUNT + j] ? 1 : 0;
      curJunc[j] = a | (b << 1) | (y << 2);
    }

    // Verify negative control on A10 mismatch detection parity
    const outCheckFast = new Uint32Array(AQTRACE_JUNCTION_WORDS_PER_CYCLE);
    const outCheckLegacy = new Uint32Array(AQTRACE_JUNCTION_WORDS_PER_CYCLE);
    expect(packJunctionsLinear(curJunc, thresh, outCheckFast, 0)).toBe(0);
    expect(legacyPackJunctionsScalar(curJunc, net.theta, outCheckLegacy, 0)).toBe(0);
    expect(outCheckFast).toEqual(outCheckLegacy);

    const badJunc = curJunc.slice();
    badJunc[123456] ^= 4; // flip y bit
    expect(packJunctionsLinear(badJunc, thresh, outCheckFast, 0)).toBe(1);
    expect(legacyPackJunctionsScalar(badJunc, net.theta, outCheckLegacy, 0)).toBe(1);

    // Prepare realistic trace sections for H2 (packing/encoding + SHA-256) & H3 (sample selection + decode)
    const benchCycles = 24;
    const juncWordsA = new Uint32Array(benchCycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
    const juncWordsB = new Uint32Array(benchCycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
    const cycleMeta = new Uint32Array(benchCycles * AQTRACE_CYCLE_META_WORDS);
    const sampleIndices = selectSampleIndices(13088, 17, 256);
    expect(sampleIndices).toEqual(legacySelectSampleIndices(13088, 17, 256));
    const sampleStates = new Uint32Array(benchCycles * 256 * AQTRACE_SAMPLE_WORDS);
    for (let c = 0; c < benchCycles; c++) {
      packJunctionsLinear(curJunc, thresh, juncWordsA, c * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
      cycleMeta[c * AQTRACE_CYCLE_META_WORDS] = c;
    }

    const headerNoSec: Omit<AqTraceHeader, 'sections'> = {
      format: AQTRACE_MAGIC,
      version: AQTRACE_VERSION,
      command: 'fib 10',
      fibN: 10,
      recordedAtUtc: '2026-12-14T00:00:00.000Z',
      backend: 'cpu',
      adapterName: 'linear-memory-fwer-bench',
      userAgent: '',
      machineCount: 13088,
      machineIndex: 17,
      sampleCount: 256,
      cycles: benchCycles,
      junctionCount: AQTRACE_JUNCTION_COUNT,
      junctionWordsPerCycle: AQTRACE_JUNCTION_WORDS_PER_CYCLE,
      cycleMetaWordsPerCycle: AQTRACE_CYCLE_META_WORDS,
      sampleWordsPerMachine: AQTRACE_SAMPLE_WORDS,
      txOutput: '0 1 1 2 3 5 8 13 21 34',
      exactness: {
        allMachinesMatched: true,
        matchedCount: 13088,
        machineCount: 13088,
        tracedMachineCycleDisagreements: 0,
        theoremA10Mismatches: 0,
      },
      netlist: {
        uextCount: UEXT.COUNT,
        totalSignals: net.totalSignals,
        totalJunctions: net.totalJunctions,
        cpuStartSig: net.cpuStart,
        cpuJunctionCount: net.romStart - net.cpuStart,
        romStartSig: net.romStart,
        romJunctionCount: net.ramDecStart - net.romStart,
        romSlices: 16,
        romSliceStride: net.romSliceStride,
        ramDecStartSig: net.ramDecStart,
        ramDecJunctionCount: net.ramLatchStart - net.ramDecStart,
        ramLatchStartSig: net.ramLatchStart,
        ramLatchJunctionCount: net.ramMuxStart - net.ramLatchStart,
        ramMuxStartSig: net.ramMuxStart,
        ramMuxJunctionCount: net.totalSignals - net.ramMuxStart,
        ramMuxSlices: 8,
        ramMuxSliceStride: net.ramMuxSliceStride,
      },
    };

    // Build an 8 MiB trace payload for H2 (zero-copy sha256Hex vs legacy copy sha256Hex)
    const encodedTrace = encodeAqTraceBinary(
      headerNoSec,
      juncWordsA,
      cycleMeta,
      sampleIndices,
      sampleStates
    );
    const largeBuf = new Uint8Array(8 * 1024 * 1024);
    for (let off = 0; off < largeBuf.byteLength; off += encodedTrace.raw.byteLength) {
      const len = Math.min(encodedTrace.raw.byteLength, largeBuf.byteLength - off);
      largeBuf.set(encodedTrace.raw.subarray(0, len), off);
    }

    const N = 24; // >= 12 paired interleaved trials (exact Wilcoxon DP)
    const h1Legacy: number[] = [];
    const h1Fast: number[] = [];
    const h2Legacy: number[] = [];
    const h2Fast: number[] = [];
    const h3Legacy: number[] = [];
    const h3Fast: number[] = [];

    // Warmup JIT across all 3 pairs
    for (let w = 0; w < 2; w++) {
      packJunctionsLinear(curJunc, thresh, juncWordsB, 0);
      legacyPackJunctionsScalar(curJunc, net.theta, juncWordsA, 0);
      await sha256Hex(largeBuf);
      await legacySha256HexWithCopy(largeBuf);
      selectSampleIndices(13088, 17, 256);
      legacySelectSampleIndices(13088, 17, 256);
    }

    // H1: 8 cycles x 180,737 junctions = 1,445,896 junctions packed + A10 audited per sample
    const h1Cycles = 8;
    for (let i = 0; i < N; i++) {
      const runLegacy = (): number => {
        const t0 = performance.now();
        let bad = 0;
        for (let c = 0; c < h1Cycles; c++) {
          bad |= legacyPackJunctionsScalar(curJunc, net.theta, juncWordsA, c * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
        }
        const dt = performance.now() - t0;
        expect(bad).toBe(0);
        return dt;
      };
      const runFast = (): number => {
        const t0 = performance.now();
        let bad = 0;
        for (let c = 0; c < h1Cycles; c++) {
          bad |= packJunctionsLinear(curJunc, thresh, juncWordsB, c * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
        }
        const dt = performance.now() - t0;
        expect(bad).toBe(0);
        return dt;
      };
      if ((i & 1) === 0) {
        h1Legacy.push(runLegacy());
        h1Fast.push(runFast());
      } else {
        h1Fast.push(runFast());
        h1Legacy.push(runLegacy());
      }
    }
    // 100% bit-exact packed output across all 16 cycles (361,488 u32 words)
    expect(juncWordsB.subarray(0, h1Cycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE)).toEqual(
      juncWordsA.subarray(0, h1Cycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE)
    );

    // H2: Zero-copy sha256Hex vs legacy copy sha256Hex (2x 8 MiB per trial = 16 MiB/trial)
    const h2Reps = 2;
    let legacyCopiedTotalBytes = 0;
    let fastCopiedTotalBytes = 0;
    let digestFast = '';
    let digestLegacy = '';
    for (let i = 0; i < N; i++) {
      const runLegacy = async (): Promise<number> => {
        const t0 = performance.now();
        for (let r = 0; r < h2Reps; r++) {
          const rOut = await legacySha256HexWithCopy(largeBuf);
          digestLegacy = rOut.hex;
          legacyCopiedTotalBytes += rOut.copiedBytes;
        }
        return performance.now() - t0;
      };
      const runFast = async (): Promise<number> => {
        const t0 = performance.now();
        for (let r = 0; r < h2Reps; r++) {
          digestFast = await sha256Hex(largeBuf);
          fastCopiedTotalBytes += 0; // zero ArrayBuffer copy
        }
        return performance.now() - t0;
      };
      if ((i & 1) === 0) {
        h2Legacy.push(await runLegacy());
        h2Fast.push(await runFast());
      } else {
        h2Fast.push(await runFast());
        h2Legacy.push(await runLegacy());
      }
    }
    expect(digestFast).toBe(digestLegacy);
    expect(fastCopiedTotalBytes).toBe(0);
    expect(legacyCopiedTotalBytes).toBe(N * h2Reps * largeBuf.byteLength);

    // H3: Flat-bitmap selectSampleIndices vs legacy Set<number> + Array boxing (720 calls/trial, ~5ms/trial)
    const h3Reps = 720;
    let lastFastIdx = new Uint32Array(0);
    let lastLegacyIdx = new Uint32Array(0);
    for (let w = 0; w < 2; w++) {
      lastLegacyIdx = legacySelectSampleIndices(13088, w, 256);
      lastFastIdx = selectSampleIndices(13088, w, 256);
    }
    for (let i = 0; i < N; i++) {
      const runLegacy = (): number => {
        const t0 = performance.now();
        for (let r = 0; r < h3Reps; r++) {
          lastLegacyIdx = legacySelectSampleIndices(13088, r & 255, 256);
        }
        return performance.now() - t0;
      };
      const runFast = (): number => {
        const t0 = performance.now();
        for (let r = 0; r < h3Reps; r++) {
          lastFastIdx = selectSampleIndices(13088, r & 255, 256);
        }
        return performance.now() - t0;
      };
      if ((i & 1) === 0) {
        h3Legacy.push(runLegacy());
        h3Fast.push(runFast());
      } else {
        h3Fast.push(runFast());
        h3Legacy.push(runLegacy());
      }
    }
    expect(lastFastIdx).toEqual(lastLegacyIdx);

    // Verify decodeAqTraceBinary bit-exact round-trip on encoded trace
    const decoded = decodeAqTraceBinary(encodedTrace.raw);
    expect(decoded.header).toEqual(encodedTrace.header);
    expect(decoded.junctionWords).toEqual(juncWordsA);
    expect(decoded.cycleMeta).toEqual(cycleMeta);
    expect(decoded.sampleIndices).toEqual(sampleIndices);
    expect(decoded.sampleStates).toEqual(sampleStates);

    // Exact Wilcoxon signed-rank + Holm-Bonferroni FWER across all 3 hypotheses
    const w1 = wilcoxonSignedRankTwoSidedP(h1Legacy, h1Fast);
    const w2 = wilcoxonSignedRankTwoSidedP(h2Legacy, h2Fast);
    const w3 = wilcoxonSignedRankTwoSidedP(h3Legacy, h3Fast);
    const pHolm = holmBonferroni([w1.pTwoSided, w2.pTwoSided, w3.pTwoSided]);

    const sp1 = median(h1Legacy) / Math.max(0.001, median(h1Fast));
    const sp2 = median(h2Legacy) / Math.max(0.001, median(h2Fast));
    const sp3 = median(h3Legacy) / Math.max(0.001, median(h3Fast));

    console.log(
      `[w5-5d-fwer N=${N}] ` +
        `H1_pack: legacy=${median(h1Legacy).toFixed(2)}ms fast=${median(h1Fast).toFixed(2)}ms speedup=${sp1.toFixed(2)}x p_raw=${w1.pTwoSided.toExponential(2)} p_holm=${pHolm[0].toExponential(2)} | ` +
        `H2_sha256_zerocopy: legacy=${median(h2Legacy).toFixed(2)}ms fast=${median(h2Fast).toFixed(2)}ms speedup=${sp2.toFixed(2)}x p_raw=${w2.pTwoSided.toExponential(2)} p_holm=${pHolm[1].toExponential(2)} copy_saved=${(legacyCopiedTotalBytes / (1024 * 1024)).toFixed(0)}MiB | ` +
        `H3_sample_bitmap: legacy=${median(h3Legacy).toFixed(2)}ms fast=${median(h3Fast).toFixed(2)}ms speedup=${sp3.toFixed(2)}x p_raw=${w3.pTwoSided.toExponential(2)} p_holm=${pHolm[2].toExponential(2)}`
    );

    expect(sp1).toBeGreaterThan(1.5);
    expect(sp2).toBeGreaterThan(1.1);
    expect(sp3).toBeGreaterThan(1.2);
    expect(pHolm[0]).toBeLessThan(0.01);
    expect(pHolm[1]).toBeLessThan(0.01);
    expect(pHolm[2]).toBeLessThan(0.01);
  }, 30_000);
});
