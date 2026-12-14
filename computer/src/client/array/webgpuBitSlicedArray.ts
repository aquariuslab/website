import { ROM_WORDS } from '../vendor/computer/isa';
import {
  COMPILED_AQ8R_TABLES,
  LANES_PER_GROUP,
  RAM_BITS,
  RAM_BYTES,
  createInitialGroupSignals,
  packDistinctRoms,
  packSharedRom,
  type CompiledAq8rTables,
} from './netlistCompile';
import {
  IO_CYCLES,
  IO_PROG_ADDR,
  IO_PROG_HI,
  IO_PROG_RAM_BASE,
  IO_RX_HEAD,
  IO_RX_RING_BASE,
  IO_RX_RING_MASK,
  IO_RX_TAIL,
  IO_STRIDE,
  IO_TX_RING_BASE,
  IO_TX_RING_BYTES,
  IO_TX_RING_MASK,
  IO_TX_TAIL,
  TRACE_STRIDE,
  readPackedByte,
  writePackedByte,
  type Aq8rArrayBackend,
  type MachineStateSnapshot,
} from './cpuBitSlicedArray';

// Minimal WebGPU spec constants & interfaces so strict tsc passes without @webgpu/types
export const GPU_BUF = {
  MAP_READ: 0x0001,
  COPY_SRC: 0x0004,
  COPY_DST: 0x0008,
  UNIFORM: 0x0040,
  STORAGE: 0x0080,
} as const;
export const GPU_MAP_READ = 0x0001;
export const GPU_STAGE_COMPUTE = 0x0004;

export interface WgAdapterLimits {
  maxBufferSize?: number;
  maxStorageBufferBindingSize?: number;
  maxComputeWorkgroupsPerDimension?: number;
  maxComputeWorkgroupStorageSize?: number;
  maxComputeInvocationsPerWorkgroup?: number;
  maxStorageBuffersPerShaderStage?: number;
}

export interface WgAdapterInfo {
  vendor?: string;
  architecture?: string;
  device?: string;
  description?: string;
}

export interface WgAdapter {
  limits: WgAdapterLimits;
  info?: WgAdapterInfo;
  isFallbackAdapter?: boolean;
  requestAdapterInfo?: () => Promise<WgAdapterInfo>;
  requestDevice(desc?: { requiredLimits?: Record<string, number> }): Promise<WgDevice>;
}

export interface WgBuffer {
  size: number;
  mapAsync(mode: number, offset?: number, size?: number): Promise<void>;
  getMappedRange(offset?: number, size?: number): ArrayBuffer;
  unmap(): void;
  destroy(): void;
}

interface WgComputePass {
  setBindGroup(index: number, bindGroup: unknown): void;
  setPipeline(pipeline: unknown): void;
  dispatchWorkgroups(x: number, y?: number, z?: number): void;
  end(): void;
}

interface WgCommandEncoder {
  beginComputePass(): WgComputePass;
  copyBufferToBuffer(src: WgBuffer, srcOff: number, dst: WgBuffer, dstOff: number, size: number): void;
  finish(): unknown;
}

export interface WgDeviceLostInfo {
  readonly reason?: string;
  readonly message?: string;
}

export interface WgDevice {
  limits: WgAdapterLimits;
  readonly lost?: Promise<WgDeviceLostInfo>;
  queue: {
    writeBuffer(
      buffer: WgBuffer,
      bufferOffset: number,
      data: ArrayBuffer | ArrayBufferView,
      dataOffset?: number,
      size?: number
    ): void;
    submit(commandBuffers: unknown[]): void;
    onSubmittedWorkDone(): Promise<void>;
  };
  createBuffer(desc: { size: number; usage: number }): WgBuffer;
  createShaderModule(desc: { code: string }): unknown;
  createBindGroupLayout(desc: unknown): unknown;
  createPipelineLayout(desc: unknown): unknown;
  createComputePipeline(desc: unknown): unknown;
  createBindGroup(desc: unknown): unknown;
  createCommandEncoder(): WgCommandEncoder;
  pushErrorScope?: (filter: 'validation' | 'out-of-memory' | 'internal') => void;
  popErrorScope?: () => Promise<{ message?: string } | null>;
  destroy?: () => void;
}

export interface WebGpuProbeInfo {
  available: boolean;
  isFallbackAdapter: boolean;
  adapterName: string;
  vendor: string;
  architecture: string;
  maxStorageBufferBindingSize: number;
  maxBufferSize: number;
  maxComputeWorkgroupsPerDimension: number;
  maxComputeWorkgroupStorageSize: number;
  maxStorageBuffersPerShaderStage: number;
}

export interface WebGpuContext {
  adapter: WgAdapter;
  device: WgDevice;
  probe: WebGpuProbeInfo;
  isLost: () => boolean;
  lostPromise: Promise<WgDeviceLostInfo>;
  onLost: (cb: (info: WgDeviceLostInfo) => void) => () => void;
}

function formatAdapterName(info: WgAdapterInfo | undefined): string {
  if (!info) return 'WebGPU adapter';
  const desc = (info.description || '').trim();
  if (desc) return desc;
  const parts = [info.vendor, info.architecture, info.device]
    .map((s) => (s || '').trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : 'WebGPU adapter';
}

export async function probeWebGpuContext(): Promise<WebGpuContext | null> {
  if (typeof navigator === 'undefined') return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gpu = (navigator as any).gpu as
    | { requestAdapter(opts?: { powerPreference?: string }): Promise<WgAdapter | null> }
    | undefined;
  if (!gpu || typeof gpu.requestAdapter !== 'function') return null;

  let adapter: WgAdapter | null = null;
  try {
    adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) {
      adapter = await gpu.requestAdapter();
    }
  } catch {
    return null;
  }
  if (!adapter) return null;

  let info: WgAdapterInfo | undefined = adapter.info;
  if ((!info || (!info.description && !info.vendor && !info.architecture)) && adapter.requestAdapterInfo) {
    try {
      info = await adapter.requestAdapterInfo();
    } catch {
      // ignore
    }
  }

  const lim = adapter.limits || {};
  const maxWorkgroupStorage = lim.maxComputeWorkgroupStorageSize ?? 16384;
  const maxStorageBuffers = lim.maxStorageBuffersPerShaderStage ?? 8;
  if (maxWorkgroupStorage < 12288 || maxStorageBuffers < 7) {
    return null;
  }

  // Request higher storage buffer limits if the adapter supports them, capped conservatively
  const reqLimits: Record<string, number> = {};
  if (typeof lim.maxStorageBufferBindingSize === 'number' && lim.maxStorageBufferBindingSize > 134217728) {
    reqLimits.maxStorageBufferBindingSize = Math.min(lim.maxStorageBufferBindingSize, 536870912);
  }
  if (typeof lim.maxBufferSize === 'number' && lim.maxBufferSize > 268435456) {
    reqLimits.maxBufferSize = Math.min(lim.maxBufferSize, 536870912);
  }

  let device: WgDevice;
  try {
    device =
      Object.keys(reqLimits).length > 0
        ? await adapter.requestDevice({ requiredLimits: reqLimits })
        : await adapter.requestDevice();
  } catch {
    try {
      device = await adapter.requestDevice();
    } catch {
      return null;
    }
  }

  const dLim = device.limits || lim;
  const probe: WebGpuProbeInfo = {
    available: true,
    isFallbackAdapter: Boolean(adapter.isFallbackAdapter),
    adapterName: formatAdapterName(info),
    vendor: (info?.vendor || '').trim(),
    architecture: (info?.architecture || '').trim(),
    maxStorageBufferBindingSize: dLim.maxStorageBufferBindingSize ?? 134217728,
    maxBufferSize: dLim.maxBufferSize ?? 268435456,
    maxComputeWorkgroupsPerDimension: dLim.maxComputeWorkgroupsPerDimension ?? 65535,
    maxComputeWorkgroupStorageSize: dLim.maxComputeWorkgroupStorageSize ?? 16384,
    maxStorageBuffersPerShaderStage: dLim.maxStorageBuffersPerShaderStage ?? 8,
  };

  return wrapWebGpuContext(adapter, device, probe);
}

/** Wrap a WebGPU adapter + device with clean non-hanging `device.lost` tracking. */
export function wrapWebGpuContext(
  adapter: WgAdapter,
  device: WgDevice,
  probe: WebGpuProbeInfo
): WebGpuContext {
  let lost = false;
  let lostInfo: WgDeviceLostInfo | null = null;
  const listeners = new Set<(info: WgDeviceLostInfo) => void>();

  const lostPromise: Promise<WgDeviceLostInfo> =
    device.lost && typeof device.lost.then === 'function'
      ? device.lost.then((info) => {
          lost = true;
          lostInfo = info ?? { reason: 'unknown', message: 'WebGPU device lost' };
          for (const cb of listeners) {
            try {
              cb(lostInfo);
            } catch {
              // ignore listener errors
            }
          }
          return lostInfo;
        })
      : new Promise<WgDeviceLostInfo>(() => {
          // Device implementation does not expose .lost
        });

  return {
    adapter,
    device,
    probe,
    isLost: () => lost,
    lostPromise,
    onLost: (cb) => {
      if (lost && lostInfo) {
        cb(lostInfo);
        return () => {};
      }
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}

/**
 * Await a WebGPU promise while racing against `ctx.onLost` cleanly, unsubscribing in `finally`
 * so repeated GPU dispatches never accumulate listeners on `device.lost`.
 */
export function awaitWebGpuWithDeviceLoss<T>(ctx: WebGpuContext, promise: Promise<T>): Promise<T> {
  if (ctx.isLost()) {
    return Promise.reject(new Error('WebGPU device lost'));
  }
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const unsub = ctx.onLost((info) => {
      if (settled) return;
      settled = true;
      reject(new Error(`WebGPU device lost (${info?.reason || 'unknown'})`));
    });
    promise.then(
      (val) => {
        if (settled) return;
        settled = true;
        unsub();
        resolve(val);
      },
      (err) => {
        if (settled) return;
        settled = true;
        unsub();
        reject(err);
      }
    );
  });
}

interface TableOffsets {
  phaseAGatesOff: number;
  phaseALevelsOff: number;
  phaseALevelCount: number;
  phaseBGatesOff: number;
  phaseBLevelsOff: number;
  phaseBLevelCount: number;
  latchesOff: number;
  regQOff: number;
  pcQOff: number;
  stackQOff: number;
  memAddrOff: number;
  memDataOff: number;
}

function packTablesBuffer(t: CompiledAq8rTables): { data: Uint32Array; off: TableOffsets } {
  const list: number[] = [];
  const pushArr = (arr: ArrayLike<number>): number => {
    const start = list.length;
    for (let i = 0; i < arr.length; i++) list.push(arr[i]);
    return start;
  };
  const pushLevels = (lvls: readonly { offset: number; count: number }[]): number => {
    const start = list.length;
    for (let i = 0; i < lvls.length; i++) list.push(lvls[i].offset, lvls[i].count);
    return start;
  };

  const phaseAGatesOff = pushArr(t.phaseAGates);
  const phaseALevelsOff = pushLevels(t.phaseALevels);
  const phaseBGatesOff = pushArr(t.phaseBGates);
  const phaseBLevelsOff = pushLevels(t.phaseBLevels);
  const latchesOff = pushArr(t.latches);
  const regQOff = pushArr(t.regQ);
  const pcQOff = pushArr(t.pcQ);
  const stackQOff = pushArr(t.stackQ);
  const memAddrOff = pushArr(t.memAddrWires);
  const memDataOff = pushArr(t.memDataWires);

  return {
    data: new Uint32Array(list),
    off: {
      phaseAGatesOff,
      phaseALevelsOff,
      phaseALevelCount: t.phaseALevels.length,
      phaseBGatesOff,
      phaseBLevelsOff,
      phaseBLevelCount: t.phaseBLevels.length,
      latchesOff,
      regQOff,
      pcQOff,
      stackQOff,
      memAddrOff,
      memDataOff,
    },
  };
}

/**
 * Build the WebGPU WGSL compute shader for the full 180,737-junction bit-sliced AQ-8R array.
 * 1 workgroup (64 threads) = 32 independent AQ-8R machines packed into u32 bit-lanes.
 * Total workgroup memory = 12,068 bytes (< 16,384 B WebGPU minimum spec).
 * Every workgroupBarrier() sits strictly in uniform control flow via workgroupUniformLoad().
 */
function buildAq8rArrayWgsl(t: CompiledAq8rTables, o: TableOffsets): string {
  return /* wgsl */ `
struct Params {
  numGroups: u32,
  nCycles: u32,
  sharedRom: u32,
  recordTrace: u32,
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> tables: array<u32>;
@group(0) @binding(2) var<storage, read> sharedRomBuf: array<u32>;
@group(0) @binding(3) var<storage, read> distinctRomBuf: array<u32>;
@group(0) @binding(4) var<storage, read_write> groupSigBuf: array<u32>;
@group(0) @binding(5) var<storage, read_write> groupRamQBuf: array<u32>;
@group(0) @binding(6) var<storage, read_write> machineIoBuf: array<u32>;
@group(0) @binding(7) var<storage, read_write> traceBuf: array<u32>;

const TOTAL_CPU_SIGS: u32 = ${t.totalCpuSignals}u;
const PHASE_A_GATES_OFF: u32 = ${o.phaseAGatesOff}u;
const PHASE_A_LEVELS_OFF: u32 = ${o.phaseALevelsOff}u;
const PHASE_A_LEVEL_COUNT: u32 = ${o.phaseALevelCount}u;
const PHASE_B_GATES_OFF: u32 = ${o.phaseBGatesOff}u;
const PHASE_B_LEVELS_OFF: u32 = ${o.phaseBLevelsOff}u;
const PHASE_B_LEVEL_COUNT: u32 = ${o.phaseBLevelCount}u;
const LATCHES_OFF: u32 = ${o.latchesOff}u;
const LATCH_COUNT: u32 = ${t.latchCount}u;
const REG_Q_OFF: u32 = ${o.regQOff}u;
const PC_Q_OFF: u32 = ${o.pcQOff}u;
const STACK_Q_OFF: u32 = ${o.stackQOff}u;
const MEM_ADDR_OFF: u32 = ${o.memAddrOff}u;
const MEM_DATA_OFF: u32 = ${o.memDataOff}u;

const AQ_FLAG_Z: u32 = ${t.flagZ}u;
const AQ_FLAG_C: u32 = ${t.flagC}u;
const AQ_FLAG_HALT: u32 = ${t.flagHalt}u;
const AQ_MEM_READ_EN: u32 = ${t.memReadEnWire}u;
const AQ_MEM_WRITE_EN: u32 = ${t.memWriteEnWire}u;

const IO_RX_HEAD: u32 = ${IO_RX_HEAD}u;
const IO_RX_TAIL: u32 = ${IO_RX_TAIL}u;
const IO_TX_TAIL: u32 = ${IO_TX_TAIL}u;
const IO_PROG_ADDR: u32 = ${IO_PROG_ADDR}u;
const IO_PROG_HI: u32 = ${IO_PROG_HI}u;
const IO_CYCLES: u32 = ${IO_CYCLES}u;
const IO_RX_RING_BASE: u32 = ${IO_RX_RING_BASE}u;
const IO_RX_RING_MASK: u32 = ${IO_RX_RING_MASK}u;
const IO_TX_RING_BASE: u32 = ${IO_TX_RING_BASE}u;
const IO_TX_RING_MASK: u32 = ${IO_TX_RING_MASK}u;
const IO_PROG_RAM_BASE: u32 = ${IO_PROG_RAM_BASE}u;
const IO_STRIDE: u32 = ${IO_STRIDE}u;
const TRACE_STRIDE: u32 = ${TRACE_STRIDE}u;

var<workgroup> s_sig: array<u32, ${t.totalCpuSignals}>;
var<workgroup> s_row_we: array<u32, 240>;
var<workgroup> s_lo: array<u32, 16>;
var<workgroup> s_hi: array<u32, 15>;
var<workgroup> s_a: array<u32, 8>;
var<workgroup> s_na: array<u32, 8>;
var<workgroup> s_ram_out: array<u32, 8>;
var<workgroup> s_d_w: array<u32, 8>;
var<workgroup> s_reduce: array<u32, 64>;
var<workgroup> s_lane_val: array<u32, 32>;
var<workgroup> s_latch_qm: array<u32, 95>;
var<workgroup> s_latch_qmb: array<u32, 95>;
var<workgroup> s_flag: u32;

fn nand32(a: u32, b: u32) -> u32 {
  return ~(a & b);
}

fn mux4(s: u32, x0: u32, x1: u32) -> u32 {
  let ns = nand32(s, s);
  let g0 = nand32(x0, ns);
  let g1 = nand32(x1, s);
  return nand32(g0, g1);
}

fn mux3(s: u32, ns: u32, x0: u32, x1: u32) -> u32 {
  let g0 = nand32(x0, ns);
  let g1 = nand32(x1, s);
  return nand32(g0, g1);
}

fn and2(x: u32, y: u32) -> u32 {
  let n = nand32(x, y);
  return nand32(n, n);
}

fn bitExpand(wbits: u32, pos: u32) -> u32 {
  return select(0u, 0xFFFFFFFFu, ((wbits >> pos) & 1u) != 0u);
}

fn r4Shared(wbits: u32, sh: u32, a0: u32, a1: u32) -> u32 {
  let m0 = mux4(a0, bitExpand(wbits, sh + 0u), bitExpand(wbits, sh + 1u));
  let m1 = mux4(a0, bitExpand(wbits, sh + 2u), bitExpand(wbits, sh + 3u));
  return mux4(a1, m0, m1);
}

fn reduce32Shared(wbits: u32, a0: u32, a1: u32, a2: u32, a3: u32, a4: u32) -> u32 {
  let r8_0 = mux4(a2, r4Shared(wbits, 0u, a0, a1), r4Shared(wbits, 4u, a0, a1));
  let r8_1 = mux4(a2, r4Shared(wbits, 8u, a0, a1), r4Shared(wbits, 12u, a0, a1));
  let r16_0 = mux4(a3, r8_0, r8_1);
  let r8_2 = mux4(a2, r4Shared(wbits, 16u, a0, a1), r4Shared(wbits, 20u, a0, a1));
  let r8_3 = mux4(a2, r4Shared(wbits, 24u, a0, a1), r4Shared(wbits, 28u, a0, a1));
  let r16_1 = mux4(a3, r8_2, r8_3);
  return mux4(a4, r16_0, r16_1);
}

fn r4Distinct(off: u32, a0: u32, a1: u32) -> u32 {
  let m0 = mux4(a0, distinctRomBuf[off + 0u], distinctRomBuf[off + 1u]);
  let m1 = mux4(a0, distinctRomBuf[off + 2u], distinctRomBuf[off + 3u]);
  return mux4(a1, m0, m1);
}

fn reduce32Distinct(off: u32, a0: u32, a1: u32, a2: u32, a3: u32, a4: u32) -> u32 {
  let r8_0 = mux4(a2, r4Distinct(off + 0u, a0, a1), r4Distinct(off + 4u, a0, a1));
  let r8_1 = mux4(a2, r4Distinct(off + 8u, a0, a1), r4Distinct(off + 12u, a0, a1));
  let r16_0 = mux4(a3, r8_0, r8_1);
  let r8_2 = mux4(a2, r4Distinct(off + 16u, a0, a1), r4Distinct(off + 20u, a0, a1));
  let r8_3 = mux4(a2, r4Distinct(off + 24u, a0, a1), r4Distinct(off + 28u, a0, a1));
  let r16_1 = mux4(a3, r8_2, r8_3);
  return mux4(a4, r16_0, r16_1);
}

fn readPackedByteIo(baseWord: u32, byteIdx: u32) -> u32 {
  let word = machineIoBuf[baseWord + (byteIdx >> 2u)];
  return (word >> ((byteIdx & 3u) * 8u)) & 0xFFu;
}

fn writePackedByteIo(baseWord: u32, byteIdx: u32, val: u32) {
  let wIdx = baseWord + (byteIdx >> 2u);
  let shift = (byteIdx & 3u) * 8u;
  let cur = machineIoBuf[wIdx];
  machineIoBuf[wIdx] = (cur & ~(0xFFu << shift)) | ((val & 0xFFu) << shift);
}

fn readPackedWord16Io(baseWord: u32, wordIdx: u32) -> u32 {
  let word = machineIoBuf[baseWord + (wordIdx >> 1u)];
  return (word >> ((wordIdx & 1u) * 16u)) & 0xFFFFu;
}

fn writePackedWord16Io(baseWord: u32, wordIdx: u32, val: u32) {
  let wIdx = baseWord + (wordIdx >> 1u);
  let shift = (wordIdx & 1u) * 16u;
  let cur = machineIoBuf[wIdx];
  machineIoBuf[wIdx] = (cur & ~(0xFFFFu << shift)) | ((val & 0xFFFFu) << shift);
}

fn reduceRamPage16(ramBase: u32, page: u32, bit: u32, a0: u32, na0: u32, a1: u32, na1: u32, a2: u32, na2: u32, a3: u32, na3: u32) -> u32 {
  let base = ramBase + page * 128u + bit;
  let c0 = mux3(a0, na0, groupRamQBuf[base + 0u], groupRamQBuf[base + 8u]);
  let c1 = mux3(a0, na0, groupRamQBuf[base + 16u], groupRamQBuf[base + 24u]);
  let d0 = mux3(a1, na1, c0, c1);
  let c2 = mux3(a0, na0, groupRamQBuf[base + 32u], groupRamQBuf[base + 40u]);
  let c3 = mux3(a0, na0, groupRamQBuf[base + 48u], groupRamQBuf[base + 56u]);
  let d1 = mux3(a1, na1, c2, c3);
  let e0 = mux3(a2, na2, d0, d1);
  let c4 = mux3(a0, na0, groupRamQBuf[base + 64u], groupRamQBuf[base + 72u]);
  let c5 = mux3(a0, na0, groupRamQBuf[base + 80u], groupRamQBuf[base + 88u]);
  let d2 = mux3(a1, na1, c4, c5);
  let c6 = mux3(a0, na0, groupRamQBuf[base + 96u], groupRamQBuf[base + 104u]);
  let c7 = mux3(a0, na0, groupRamQBuf[base + 112u], groupRamQBuf[base + 120u]);
  let d3 = mux3(a1, na1, c6, c7);
  let e1 = mux3(a2, na2, d2, d3);
  return mux3(a3, na3, e0, e1);
}

@compute @workgroup_size(64)
fn aq8rStepArray(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let g = wid.x;
  if (g >= params.numGroups) { return; }
  let tid = lid.x;

  let sigBase = g * TOTAL_CPU_SIGS;
  let ramBase = g * 1920u;
  let romGroupBase = g * 32768u; // 16 * 2048

  // Load CPU signals into workgroup memory
  for (var i: u32 = tid; i < TOTAL_CPU_SIGS; i = i + 64u) {
    s_sig[i] = groupSigBuf[sigBase + i];
  }
  workgroupBarrier();

  for (var cyc: u32 = 0u; cyc < params.nCycles; cyc = cyc + 1u) {
    if (tid == 0u) {
      s_sig[0u] = 0u;
      s_sig[1u] = 0xFFFFFFFFu;
      s_flag = ~s_sig[AQ_FLAG_HALT];
    }
    let activeMask = workgroupUniformLoad(&s_flag);

    if (activeMask != 0u) {
      // 1. 16 x U_11 Field ROM Fetch (163,776 junctions)
      {
        let a0 = s_sig[tables[PC_Q_OFF + 0u]];
        let a1 = s_sig[tables[PC_Q_OFF + 1u]];
        let a2 = s_sig[tables[PC_Q_OFF + 2u]];
        let a3 = s_sig[tables[PC_Q_OFF + 3u]];
        let a4 = s_sig[tables[PC_Q_OFF + 4u]];
        let a5 = s_sig[tables[PC_Q_OFF + 5u]];
        let a6 = s_sig[tables[PC_Q_OFF + 6u]];
        let a7 = s_sig[tables[PC_Q_OFF + 7u]];
        let a8 = s_sig[tables[PC_Q_OFF + 8u]];
        let a9 = s_sig[tables[PC_Q_OFF + 9u]];
        let a10 = s_sig[tables[PC_Q_OFF + 10u]];

        let slice = tid >> 2u;
        let quarter = tid & 3u;
        var q0: u32 = 0u;
        var q1: u32 = 0u;
        var q2: u32 = 0u;
        var q3: u32 = 0u;

        if (params.sharedRom != 0u) {
          let baseW = slice * 64u + quarter * 16u;
          for (var grp: u32 = 0u; grp < 4u; grp = grp + 1u) {
            let w0 = reduce32Shared(sharedRomBuf[baseW + grp * 4u + 0u], a0, a1, a2, a3, a4);
            let w1 = reduce32Shared(sharedRomBuf[baseW + grp * 4u + 1u], a0, a1, a2, a3, a4);
            let w2 = reduce32Shared(sharedRomBuf[baseW + grp * 4u + 2u], a0, a1, a2, a3, a4);
            let w3 = reduce32Shared(sharedRomBuf[baseW + grp * 4u + 3u], a0, a1, a2, a3, a4);
            let mv = mux4(a6, mux4(a5, w0, w1), mux4(a5, w2, w3));
            if (grp == 0u) { q0 = mv; }
            else if (grp == 1u) { q1 = mv; }
            else if (grp == 2u) { q2 = mv; }
            else { q3 = mv; }
          }
        } else {
          let baseR = romGroupBase + slice * 2048u + quarter * 512u;
          for (var grp: u32 = 0u; grp < 4u; grp = grp + 1u) {
            let gOff = baseR + grp * 128u;
            let w0 = reduce32Distinct(gOff + 0u, a0, a1, a2, a3, a4);
            let w1 = reduce32Distinct(gOff + 32u, a0, a1, a2, a3, a4);
            let w2 = reduce32Distinct(gOff + 64u, a0, a1, a2, a3, a4);
            let w3 = reduce32Distinct(gOff + 96u, a0, a1, a2, a3, a4);
            let mv = mux4(a6, mux4(a5, w0, w1), mux4(a5, w2, w3));
            if (grp == 0u) { q0 = mv; }
            else if (grp == 1u) { q1 = mv; }
            else if (grp == 2u) { q2 = mv; }
            else { q3 = mv; }
          }
        }

        s_reduce[tid] = mux4(a8, mux4(a7, q0, q1), mux4(a7, q2, q3));
        workgroupBarrier();

        if (quarter == 0u) {
          let rBase = slice * 4u;
          let v9_0 = mux4(a9, s_reduce[rBase + 0u], s_reduce[rBase + 1u]);
          let v9_1 = mux4(a9, s_reduce[rBase + 2u], s_reduce[rBase + 3u]);
          s_sig[4u + slice] = mux4(a10, v9_0, v9_1);
        }
        workgroupBarrier();
      }

      // Handle high PC (>= 2048 -> progRam or HALT 0xF005)
      if (tid == 0u) {
        s_flag = activeMask & s_sig[tables[PC_Q_OFF + 11u]];
      }
      let highPc = workgroupUniformLoad(&s_flag);
      if (highPc != 0u) {
        if (tid < 32u && ((highPc >> tid) & 1u) != 0u) {
          var pc: u32 = 0u;
          for (var b: u32 = 0u; b < 12u; b = b + 1u) {
            pc = pc | (((s_sig[tables[PC_Q_OFF + b]] >> tid) & 1u) << b);
          }
          let ioBase = (g * 32u + tid) * IO_STRIDE;
          var word: u32 = 0xF005u;
          if (pc >= 2048u && pc < 2304u) {
            word = readPackedWord16Io(ioBase + IO_PROG_RAM_BASE, pc - 2048u);
          }
          s_lane_val[tid] = word;
        }
        workgroupBarrier();
        if (tid < 16u) {
          var w = s_sig[4u + tid] & (~highPc);
          for (var l: u32 = 0u; l < 32u; l = l + 1u) {
            if (((highPc >> l) & 1u) != 0u) {
              w = w | (((s_lane_val[l] >> tid) & 1u) << l);
            }
          }
          s_sig[4u + tid] = w;
        }
        workgroupBarrier();
      }

      // 2. Optional MISC.LDROM (8 x U_11)
      if (tid == 0u) {
        s_flag = activeMask & s_sig[4u + 15u] & s_sig[4u + 14u] & s_sig[4u + 13u] & s_sig[4u + 12u]
               & (~s_sig[4u + 3u]) & s_sig[4u + 2u] & s_sig[4u + 1u] & (~s_sig[4u + 0u]);
      }
      let isLdrom = workgroupUniformLoad(&s_flag);
      if (isLdrom != 0u) {
        {
          let a0 = s_sig[tables[REG_Q_OFF + 24u]];
          let a1 = s_sig[tables[REG_Q_OFF + 25u]];
          let a2 = s_sig[tables[REG_Q_OFF + 26u]];
          let a3 = s_sig[tables[REG_Q_OFF + 27u]];
          let a4 = s_sig[tables[REG_Q_OFF + 28u]];
          let a5 = s_sig[tables[REG_Q_OFF + 29u]];
          let a6 = s_sig[tables[REG_Q_OFF + 30u]];
          let a7 = s_sig[tables[REG_Q_OFF + 31u]];
          let a8 = s_sig[tables[REG_Q_OFF + 16u]];
          let a9 = s_sig[tables[REG_Q_OFF + 17u]];
          let a10 = s_sig[tables[REG_Q_OFF + 18u]];

          let slice = tid >> 3u;
          let oct = tid & 7u;
          var h0: u32 = 0u;
          var h1: u32 = 0u;
          if (params.sharedRom != 0u) {
            let baseW = slice * 64u + oct * 8u;
            let w0 = reduce32Shared(sharedRomBuf[baseW + 0u], a0, a1, a2, a3, a4);
            let w1 = reduce32Shared(sharedRomBuf[baseW + 1u], a0, a1, a2, a3, a4);
            let w2 = reduce32Shared(sharedRomBuf[baseW + 2u], a0, a1, a2, a3, a4);
            let w3 = reduce32Shared(sharedRomBuf[baseW + 3u], a0, a1, a2, a3, a4);
            h0 = mux4(a6, mux4(a5, w0, w1), mux4(a5, w2, w3));
            let w4 = reduce32Shared(sharedRomBuf[baseW + 4u], a0, a1, a2, a3, a4);
            let w5 = reduce32Shared(sharedRomBuf[baseW + 5u], a0, a1, a2, a3, a4);
            let w6 = reduce32Shared(sharedRomBuf[baseW + 6u], a0, a1, a2, a3, a4);
            let w7 = reduce32Shared(sharedRomBuf[baseW + 7u], a0, a1, a2, a3, a4);
            h1 = mux4(a6, mux4(a5, w4, w5), mux4(a5, w6, w7));
          } else {
            let baseR = romGroupBase + slice * 2048u + oct * 256u;
            let w0 = reduce32Distinct(baseR + 0u, a0, a1, a2, a3, a4);
            let w1 = reduce32Distinct(baseR + 32u, a0, a1, a2, a3, a4);
            let w2 = reduce32Distinct(baseR + 64u, a0, a1, a2, a3, a4);
            let w3 = reduce32Distinct(baseR + 96u, a0, a1, a2, a3, a4);
            h0 = mux4(a6, mux4(a5, w0, w1), mux4(a5, w2, w3));
            let w4 = reduce32Distinct(baseR + 128u, a0, a1, a2, a3, a4);
            let w5 = reduce32Distinct(baseR + 160u, a0, a1, a2, a3, a4);
            let w6 = reduce32Distinct(baseR + 192u, a0, a1, a2, a3, a4);
            let w7 = reduce32Distinct(baseR + 224u, a0, a1, a2, a3, a4);
            h1 = mux4(a6, mux4(a5, w4, w5), mux4(a5, w6, w7));
          }
          s_reduce[tid] = mux4(a7, h0, h1);
          workgroupBarrier();

          if (oct == 0u) {
            let rB = slice * 8u;
            let v8_0 = mux4(a8, s_reduce[rB + 0u], s_reduce[rB + 1u]);
            let v8_1 = mux4(a8, s_reduce[rB + 2u], s_reduce[rB + 3u]);
            let v8_2 = mux4(a8, s_reduce[rB + 4u], s_reduce[rB + 5u]);
            let v8_3 = mux4(a8, s_reduce[rB + 6u], s_reduce[rB + 7u]);
            let v9_0 = mux4(a9, v8_0, v8_1);
            let v9_1 = mux4(a9, v8_2, v8_3);
            s_sig[28u + slice] = mux4(a10, v9_0, v9_1);
          }
          workgroupBarrier();
        }

        if (tid == 0u) {
          s_flag = isLdrom & s_sig[tables[REG_Q_OFF + 19u]];
        }
        let ldHi = workgroupUniformLoad(&s_flag);
        if (ldHi != 0u) {
          if (tid < 32u && ((ldHi >> tid) & 1u) != 0u) {
            var r2: u32 = 0u;
            var r3: u32 = 0u;
            for (var b: u32 = 0u; b < 4u; b = b + 1u) {
              r2 = r2 | (((s_sig[tables[REG_Q_OFF + 16u + b]] >> tid) & 1u) << b);
            }
            for (var b: u32 = 0u; b < 8u; b = b + 1u) {
              r3 = r3 | (((s_sig[tables[REG_Q_OFF + 24u + b]] >> tid) & 1u) << b);
            }
            let a12 = (r2 << 8u) | r3;
            let ioBase = (g * 32u + tid) * IO_STRIDE;
            var bv: u32 = 0x05u;
            if (a12 >= 2048u && a12 < 2304u) {
              bv = readPackedWord16Io(ioBase + IO_PROG_RAM_BASE, a12 - 2048u) & 0xFFu;
            }
            s_lane_val[tid] = bv;
          }
          workgroupBarrier();
          if (tid < 8u) {
            var w = s_sig[28u + tid] & (~ldHi);
            for (var l: u32 = 0u; l < 32u; l = l + 1u) {
              if (((ldHi >> l) & 1u) != 0u) {
                w = w | (((s_lane_val[l] >> tid) & 1u) << l);
              }
            }
            s_sig[28u + tid] = w;
          }
          workgroupBarrier();
        }
      }

      // 3. CPU Combinational Phase A (1,495 junctions)
      for (var lvl: u32 = 0u; lvl < PHASE_A_LEVEL_COUNT; lvl = lvl + 1u) {
        let off = tables[PHASE_A_LEVELS_OFF + lvl * 2u];
        let cnt = tables[PHASE_A_LEVELS_OFF + lvl * 2u + 1u];
        for (var k: u32 = tid; k < cnt; k = k + 64u) {
          let gIdx = PHASE_A_GATES_OFF + (off + k) * 3u;
          let outS = tables[gIdx + 0u];
          let aS = tables[gIdx + 1u];
          let bS = tables[gIdx + 2u];
          s_sig[outS] = nand32(s_sig[aS], s_sig[bS]);
        }
        workgroupBarrier();
      }

      // 4. RAM 8-to-240 Address & WE Decoder (1,154 junctions)
      if (tid < 8u) {
        let av = s_sig[tables[MEM_ADDR_OFF + tid]];
        s_a[tid] = av;
        s_na[tid] = nand32(av, av);
      }
      workgroupBarrier();

      if (tid < 16u) {
        let b3 = select(s_na[3u], s_a[3u], (tid & 8u) != 0u);
        let b2 = select(s_na[2u], s_a[2u], (tid & 4u) != 0u);
        let b1 = select(s_na[1u], s_a[1u], (tid & 2u) != 0u);
        let b0 = select(s_na[0u], s_a[0u], (tid & 1u) != 0u);
        s_lo[tid] = and2(and2(b3, b2), and2(b1, b0));
      } else if (tid < 31u) {
        let k = tid - 16u;
        let b3 = select(s_na[7u], s_a[7u], (k & 8u) != 0u);
        let b2 = select(s_na[6u], s_a[6u], (k & 4u) != 0u);
        let b1 = select(s_na[5u], s_a[5u], (k & 2u) != 0u);
        let b0 = select(s_na[4u], s_a[4u], (k & 1u) != 0u);
        s_hi[k] = and2(and2(b3, b2), and2(b1, b0));
      }
      workgroupBarrier();

      let wrEn = activeMask & s_sig[AQ_MEM_WRITE_EN];
      for (var r: u32 = tid; r < 240u; r = r + 64u) {
        let rsel = and2(s_hi[r >> 4u], s_lo[r & 15u]);
        s_row_we[r] = and2(rsel, wrEn);
      }

      // 5. RAM 8 x 240:1 Binary Read MUX Trees (5,736 junctions)
      {
        let bit = tid >> 3u;
        let l8 = tid & 7u;
        let a0 = s_a[0u]; let na0 = s_na[0u];
        let a1 = s_a[1u]; let na1 = s_na[1u];
        let a2 = s_a[2u]; let na2 = s_na[2u];
        let a3 = s_a[3u]; let na3 = s_na[3u];
        let pLo = reduceRamPage16(ramBase, l8 * 2u, bit, a0, na0, a1, na1, a2, na2, a3, na3);
        var v4 = pLo;
        if (l8 < 7u) {
          let pHi = reduceRamPage16(ramBase, l8 * 2u + 1u, bit, a0, na0, a1, na1, a2, na2, a3, na3);
          v4 = mux3(s_a[4u], s_na[4u], pLo, pHi);
        }
        s_reduce[tid] = v4;
        workgroupBarrier();

        if (l8 == 0u) {
          let rB = bit * 8u;
          let v5_0 = mux3(s_a[5u], s_na[5u], s_reduce[rB + 0u], s_reduce[rB + 1u]);
          let v5_1 = mux3(s_a[5u], s_na[5u], s_reduce[rB + 2u], s_reduce[rB + 3u]);
          let v5_2 = mux3(s_a[5u], s_na[5u], s_reduce[rB + 4u], s_reduce[rB + 5u]);
          let v5_3 = mux3(s_a[5u], s_na[5u], s_reduce[rB + 6u], s_reduce[rB + 7u]);
          let v6_0 = mux3(s_a[6u], s_na[6u], v5_0, v5_1);
          let v6_1 = mux3(s_a[6u], s_na[6u], v5_2, v5_3);
          s_ram_out[bit] = mux3(s_a[7u], s_na[7u], v6_0, v6_1);
        }
        workgroupBarrier();
      }

      // Route RAM read (<240) or MMIO (>=240) into MEM_IN[20..27]
      let isMmio = s_a[7u] & s_a[6u] & s_a[5u] & s_a[4u];
      let rdEn = activeMask & s_sig[AQ_MEM_READ_EN];
      if (tid < 8u) {
        s_sig[20u + tid] = s_ram_out[tid] & rdEn & (~isMmio);
      }
      workgroupBarrier();

      if (tid == 0u) {
        s_flag = rdEn & isMmio;
      }
      let mmioRd = workgroupUniformLoad(&s_flag);
      if (mmioRd != 0u) {
        if (tid < 32u && ((mmioRd >> tid) & 1u) != 0u) {
          var addr: u32 = 0u;
          for (var b: u32 = 0u; b < 8u; b = b + 1u) {
            addr = addr | (((s_a[b] >> tid) & 1u) << b);
          }
          let ioBase = (g * 32u + tid) * IO_STRIDE;
          var val: u32 = 0u;
          if (addr == 0xF1u) {
            let head = machineIoBuf[ioBase + IO_RX_HEAD];
            let tail = machineIoBuf[ioBase + IO_RX_TAIL];
            if (head != tail) {
              val = readPackedByteIo(ioBase + IO_RX_RING_BASE, head & IO_RX_RING_MASK);
              machineIoBuf[ioBase + IO_RX_HEAD] = head + 1u;
            }
          } else if (addr == 0xF2u) {
            let hasRx = select(0u, 1u, machineIoBuf[ioBase + IO_RX_HEAD] != machineIoBuf[ioBase + IO_RX_TAIL]);
            val = hasRx | 2u;
          }
          s_lane_val[tid] = val;
        }
        workgroupBarrier();
        if (tid < 8u) {
          var w = s_sig[20u + tid] & (~mmioRd);
          for (var l: u32 = 0u; l < 32u; l = l + 1u) {
            if (((mmioRd >> l) & 1u) != 0u) {
              w = w | (((s_lane_val[l] >> tid) & 1u) << l);
            }
          }
          s_sig[20u + tid] = w;
        }
        workgroupBarrier();
      }

      // 6. CPU Combinational Phase B (136 junctions)
      for (var lvl: u32 = 0u; lvl < PHASE_B_LEVEL_COUNT; lvl = lvl + 1u) {
        let off = tables[PHASE_B_LEVELS_OFF + lvl * 2u];
        let cnt = tables[PHASE_B_LEVELS_OFF + lvl * 2u + 1u];
        for (var k: u32 = tid; k < cnt; k = k + 64u) {
          let gIdx = PHASE_B_GATES_OFF + (off + k) * 3u;
          let outS = tables[gIdx + 0u];
          let aS = tables[gIdx + 1u];
          let bS = tables[gIdx + 2u];
          s_sig[outS] = nand32(s_sig[aS], s_sig[bS]);
        }
        workgroupBarrier();
      }

      if (tid < 8u) {
        s_d_w[tid] = s_sig[tables[MEM_DATA_OFF + tid]];
      }
      workgroupBarrier();

      // 7. MMIO Writes (0xF0 TX, 0xF3..0xF5 progRam)
      if (tid == 0u) {
        s_flag = wrEn & isMmio;
      }
      let mmioWr = workgroupUniformLoad(&s_flag);
      if (mmioWr != 0u) {
        if (tid < 32u && ((mmioWr >> tid) & 1u) != 0u) {
          var addr: u32 = 0u;
          var val: u32 = 0u;
          for (var b: u32 = 0u; b < 8u; b = b + 1u) {
            addr = addr | (((s_a[b] >> tid) & 1u) << b);
            val = val | (((s_d_w[b] >> tid) & 1u) << b);
          }
          let ioBase = (g * 32u + tid) * IO_STRIDE;
          if (addr == 0xF0u) {
            let tIdx = machineIoBuf[ioBase + IO_TX_TAIL];
            writePackedByteIo(ioBase + IO_TX_RING_BASE, tIdx & IO_TX_RING_MASK, val);
            machineIoBuf[ioBase + IO_TX_TAIL] = tIdx + 1u;
          } else if (addr == 0xF3u) {
            machineIoBuf[ioBase + IO_PROG_ADDR] = val & 0xFFu;
          } else if (addr == 0xF4u) {
            machineIoBuf[ioBase + IO_PROG_HI] = val & 0xFFu;
          } else if (addr == 0xF5u) {
            let pa = machineIoBuf[ioBase + IO_PROG_ADDR] & 0xFFu;
            let word = ((machineIoBuf[ioBase + IO_PROG_HI] & 0xFFu) << 8u) | (val & 0xFFu);
            writePackedWord16Io(ioBase + IO_PROG_RAM_BASE, pa, word);
            machineIoBuf[ioBase + IO_PROG_ADDR] = (pa + 1u) & 0xFFu;
          }
        }
        workgroupBarrier();
      }

      // 8. RAM 1,920 Gated Cross-Coupled NAND SR Latches (7,680 junctions)
      for (var idx: u32 = tid; idx < 1920u; idx = idx + 64u) {
        let row = idx >> 3u;
        let bit = idx & 7u;
        let we = s_row_we[row];
        let d = s_d_w[bit];
        var yq = groupRamQBuf[ramBase + idx];
        var yqb = nand32(yq, yq);
        for (var p: u32 = 0u; p < 2u; p = p + 1u) {
          let sm = nand32(d, we);
          let rm = nand32(sm, we);
          yq = nand32(sm, yqb);
          yqb = nand32(rm, yq);
        }
        let smH = nand32(d, 0u);
        let rmH = nand32(smH, 0u);
        yq = nand32(smH, yqb);
        yqb = nand32(rmH, yq);
        groupRamQBuf[ramBase + idx] = yq;
      }

      // 9. CPU 95 Two-Phase Master-Slave DFFs (760 junctions)
      // Phase 1: Master latches
      for (var i: u32 = tid; i < LATCH_COUNT; i = i + 64u) {
        let lb = LATCHES_OFF + i * 9u;
        let d = s_sig[tables[lb + 0u]];
        let sm = nand32(d, activeMask);
        let rm = nand32(sm, activeMask);
        var qm = s_sig[tables[lb + 3u]];
        var qmb = s_sig[tables[lb + 4u]];
        for (var p: u32 = 0u; p < 2u; p = p + 1u) {
          qm = nand32(sm, qmb);
          qmb = nand32(rm, qm);
        }
        s_latch_qm[i] = qm;
        s_latch_qmb[i] = qmb;
      }
      workgroupBarrier();

      // Phase 2: Slave latches
      for (var i: u32 = tid; i < LATCH_COUNT; i = i + 64u) {
        let lb = LATCHES_OFF + i * 9u;
        let qm = s_latch_qm[i];
        let qmb = s_latch_qmb[i];
        let ss = nand32(qm, activeMask);
        let rs = nand32(ss, activeMask);
        var q = s_sig[tables[lb + 7u]];
        var qb = s_sig[tables[lb + 8u]];
        for (var p: u32 = 0u; p < 2u; p = p + 1u) {
          q = nand32(ss, qb);
          qb = nand32(rs, q);
        }
        s_sig[tables[lb + 1u]] = 0xFFFFFFFFu;
        s_sig[tables[lb + 2u]] = 0xFFFFFFFFu;
        s_sig[tables[lb + 3u]] = qm;
        s_sig[tables[lb + 4u]] = qmb;
        s_sig[tables[lb + 5u]] = 0xFFFFFFFFu;
        s_sig[tables[lb + 6u]] = 0xFFFFFFFFu;
        s_sig[tables[lb + 7u]] = q;
        s_sig[tables[lb + 8u]] = qb;
      }

      if (tid < 32u && ((activeMask >> tid) & 1u) != 0u) {
        let ioBase = (g * 32u + tid) * IO_STRIDE;
        machineIoBuf[ioBase + IO_CYCLES] = machineIoBuf[ioBase + IO_CYCLES] + 1u;
      }
      workgroupBarrier();
    }

    // Optional per-cycle full-state trace for differential verification
    if (params.recordTrace != 0u) {
      if (tid < 32u) {
        let lane = tid;
        let m = g * 32u + lane;
        let tBase = (m * params.nCycles + cyc) * TRACE_STRIDE;
        var regsP: u32 = 0u;
        for (var r: u32 = 0u; r < 4u; r = r + 1u) {
          var rv: u32 = 0u;
          for (var b: u32 = 0u; b < 8u; b = b + 1u) {
            rv = rv | (((s_sig[tables[REG_Q_OFF + r * 8u + b]] >> lane) & 1u) << b);
          }
          regsP = regsP | (rv << (r * 8u));
        }
        var pc: u32 = 0u;
        for (var b: u32 = 0u; b < 12u; b = b + 1u) {
          pc = pc | (((s_sig[tables[PC_Q_OFF + b]] >> lane) & 1u) << b);
        }
        let z = (s_sig[AQ_FLAG_Z] >> lane) & 1u;
        let c = (s_sig[AQ_FLAG_C] >> lane) & 1u;
        let h = (s_sig[AQ_FLAG_HALT] >> lane) & 1u;

        var s0: u32 = 0u; var s1: u32 = 0u; var s2: u32 = 0u; var s3: u32 = 0u;
        for (var b: u32 = 0u; b < 12u; b = b + 1u) {
          s0 = s0 | (((s_sig[tables[STACK_Q_OFF + 0u + b]] >> lane) & 1u) << b);
          s1 = s1 | (((s_sig[tables[STACK_Q_OFF + 12u + b]] >> lane) & 1u) << b);
          s2 = s2 | (((s_sig[tables[STACK_Q_OFF + 24u + b]] >> lane) & 1u) << b);
          s3 = s3 | (((s_sig[tables[STACK_Q_OFF + 36u + b]] >> lane) & 1u) << b);
        }
        let ioBase = m * IO_STRIDE;
        traceBuf[tBase + 0u] = regsP;
        traceBuf[tBase + 1u] = pc | (z << 12u) | (c << 13u) | (h << 14u);
        traceBuf[tBase + 2u] = s0 | (s1 << 16u);
        traceBuf[tBase + 3u] = s2 | (s3 << 16u);
        traceBuf[tBase + 4u] = machineIoBuf[ioBase + IO_CYCLES];
        traceBuf[tBase + 5u] = machineIoBuf[ioBase + IO_TX_TAIL];
        for (var w: u32 = 0u; w < 60u; w = w + 1u) {
          var packed: u32 = 0u;
          for (var k: u32 = 0u; k < 4u; k = k + 1u) {
            let row = w * 4u + k;
            var bv: u32 = 0u;
            for (var b: u32 = 0u; b < 8u; b = b + 1u) {
              bv = bv | (((groupRamQBuf[ramBase + row * 8u + b] >> lane) & 1u) << b);
            }
            packed = packed | (bv << (k * 8u));
          }
          traceBuf[tBase + 6u + w] = packed;
        }
      }
      workgroupBarrier();
    }
  }

  // Persist CPU signals back to storage
  for (var i: u32 = tid; i < TOTAL_CPU_SIGS; i = i + 64u) {
    groupSigBuf[sigBase + i] = s_sig[i];
  }
}
`;
}

function buildSampleSnapshotWgsl(t: CompiledAq8rTables, o: TableOffsets): string {
  return /* wgsl */ `
@group(0) @binding(0) var<storage, read> tables: array<u32>;
@group(0) @binding(1) var<storage, read> groupSigBuf: array<u32>;
@group(0) @binding(2) var<storage, read> groupRamQBuf: array<u32>;
@group(0) @binding(3) var<storage, read> machineIoBuf: array<u32>;
@group(0) @binding(4) var<storage, read> sampleIndicesBuf: array<u32>;
@group(0) @binding(5) var<storage, read_write> sampleOutBuf: array<u32>;

const TOTAL_CPU_SIGS: u32 = ${t.totalCpuSignals}u;
const REG_Q_OFF: u32 = ${o.regQOff}u;
const PC_Q_OFF: u32 = ${o.pcQOff}u;
const AQ_FLAG_Z: u32 = ${t.flagZ}u;
const AQ_FLAG_C: u32 = ${t.flagC}u;
const AQ_FLAG_HALT: u32 = ${t.flagHalt}u;
const IO_STRIDE: u32 = ${IO_STRIDE}u;
const IO_TX_TAIL: u32 = ${IO_TX_TAIL}u;

@compute @workgroup_size(256)
fn extractSampleSnapshot(@builtin(local_invocation_id) lid: vec3<u32>) {
  let sampleCount = sampleIndicesBuf[0u];
  let cyc = sampleOutBuf[0u];
  let tid = lid.x;

  for (var s: u32 = tid; s < sampleCount; s = s + 256u) {
    let m = sampleIndicesBuf[1u + s];
    let g = m >> 5u;
    let lane = m & 31u;
    let sigBase = g * TOTAL_CPU_SIGS;
    let ramBase = g * 1920u;
    let ioBase = m * IO_STRIDE;

    var regsP: u32 = 0u;
    for (var r: u32 = 0u; r < 4u; r = r + 1u) {
      var rv: u32 = 0u;
      for (var b: u32 = 0u; b < 8u; b = b + 1u) {
        rv = rv | (((groupSigBuf[sigBase + tables[REG_Q_OFF + r * 8u + b]] >> lane) & 1u) << b);
      }
      regsP = regsP | (rv << (r * 8u));
    }

    var fibA: u32 = 0u;
    var fibB: u32 = 0u;
    var fibN: u32 = 0u;
    for (var b: u32 = 0u; b < 8u; b = b + 1u) {
      fibA = fibA | (((groupRamQBuf[ramBase + 0x48u * 8u + b] >> lane) & 1u) << b);
      fibB = fibB | (((groupRamQBuf[ramBase + 0x49u * 8u + b] >> lane) & 1u) << b);
      fibN = fibN | (((groupRamQBuf[ramBase + 0x4Au * 8u + b] >> lane) & 1u) << b);
    }

    let z = (groupSigBuf[sigBase + AQ_FLAG_Z] >> lane) & 1u;
    let c = (groupSigBuf[sigBase + AQ_FLAG_C] >> lane) & 1u;
    let h = (groupSigBuf[sigBase + AQ_FLAG_HALT] >> lane) & 1u;
    let flags = z | (c << 1u) | (h << 2u);

    var pc: u32 = 0u;
    for (var b: u32 = 0u; b < 12u; b = b + 1u) {
      pc = pc | (((groupSigBuf[sigBase + tables[PC_Q_OFF + b]] >> lane) & 1u) << b);
    }
    let txTail = machineIoBuf[ioBase + IO_TX_TAIL] & 0xFFFFu;

    let outBase = 1u + (cyc * sampleCount + s) * 3u;
    sampleOutBuf[outBase + 0u] = regsP;
    sampleOutBuf[outBase + 1u] = fibA | (fibB << 8u) | (fibN << 16u) | (flags << 24u);
    sampleOutBuf[outBase + 2u] = pc | (txTail << 16u);
  }
  workgroupBarrier();
  if (tid == 0u) {
    sampleOutBuf[0u] = cyc + 1u;
  }
}
`;
}

interface StagingRing2 {
  slots: [WgBuffer | null, WgBuffer | null];
  capBytes: [number, number];
  cursor: number;
}

function createStagingRing2(): StagingRing2 {
  return { slots: [null, null], capBytes: [0, 0], cursor: 0 };
}

function acquireStagingRing2(device: WgDevice, ring: StagingRing2, neededBytes: number): WgBuffer {
  const idx = ring.cursor & 1;
  ring.cursor = (ring.cursor + 1) & 1;
  const bytes = Math.max(4, neededBytes);
  if (!ring.slots[idx] || ring.capBytes[idx] < bytes) {
    try { ring.slots[idx]?.destroy(); } catch { /* ignore */ }
    ring.slots[idx] = device.createBuffer({
      size: bytes,
      usage: GPU_BUF.MAP_READ | GPU_BUF.COPY_DST,
    });
    ring.capBytes[idx] = bytes;
  }
  return ring.slots[idx]!;
}

function destroyStagingRing2(ring: StagingRing2): void {
  for (let i = 0; i < 2; i++) {
    try { ring.slots[i]?.destroy(); } catch { /* ignore */ }
    ring.slots[i] = null;
    ring.capBytes[i] = 0;
  }
}

export class WebGpuBitSlicedArray implements Aq8rArrayBackend {
  readonly kind = 'webgpu' as const;
  readonly adapterName: string;
  readonly machineCount: number;
  readonly groupCount: number;

  private readonly ctx: WebGpuContext;
  private readonly device: WgDevice;
  private readonly tables: CompiledAq8rTables;
  private readonly tableOff: TableOffsets;
  private readonly bgl: unknown;
  private readonly pipeline: unknown;
  private sampleBgl: unknown = null;
  private samplePipeline: unknown = null;
  private sampleIndicesBuf: WgBuffer | null = null;
  private sampleIndicesBytes = 0;
  private sampleOutBuf: WgBuffer | null = null;
  private sampleOutBytes = 0;

  private readonly paramsBuf: WgBuffer;
  private readonly tablesBuf: WgBuffer;
  private readonly sharedRomBuf: WgBuffer;
  private readonly dummyReadBuf: WgBuffer;
  private readonly dummyWriteBuf: WgBuffer;
  private distinctRomBuf: WgBuffer | null = null;
  private readonly groupSigBuf: WgBuffer;
  private readonly groupRamQBuf: WgBuffer;
  private readonly machineIoBuf: WgBuffer;
  private traceBuf: WgBuffer | null = null;
  private traceBufBytes = 0;

  // Persistent double-buffered MAP_READ staging rings (zero per-call createBuffer/destroy churn)
  private readonly traceReadRing: StagingRing2 = createStagingRing2();
  private readonly sampleReadRing: StagingRing2 = createStagingRing2();
  private readonly txReadRing: StagingRing2 = createStagingRing2();
  private readonly sigReadRing: StagingRing2 = createStagingRing2();
  private readonly ramReadRing: StagingRing2 = createStagingRing2();
  private readonly ioReadRing: StagingRing2 = createStagingRing2();

  // Cached bind groups & reusable uniform scratch (zero hot-loop churn)
  private cachedSharedStepBg: unknown = null;
  private cachedDistinctStepBg: unknown = null;
  private cachedSharedTraceBg: unknown = null;
  private cachedDistinctTraceBg: unknown = null;
  private readonly stepParams = new Uint32Array(4);
  private readonly zeroU32 = new Uint32Array([0]);

  private readonly initSig: Uint32Array;
  private readonly zeroRamQ: Uint32Array;
  private readonly ioShadow: Uint32Array;
  private ioClean = true;
  private isSharedRom = true;
  private disposed = false;

  static async create(
    ctx: WebGpuContext,
    machineCount: number,
    tables: CompiledAq8rTables = COMPILED_AQ8R_TABLES
  ): Promise<WebGpuBitSlicedArray> {
    if (machineCount <= 0 || machineCount % LANES_PER_GROUP !== 0) {
      throw new Error(`machineCount must be a positive multiple of ${LANES_PER_GROUP}`);
    }
    if (ctx.isLost()) {
      throw new Error('WebGPU device lost');
    }
    const { device } = ctx;
    device.pushErrorScope?.('out-of-memory');
    device.pushErrorScope?.('validation');
    let instance: WebGpuBitSlicedArray | null = null;
    try {
      instance = new WebGpuBitSlicedArray(ctx, machineCount, tables);
      await awaitWebGpuWithDeviceLoss(ctx, device.queue.onSubmittedWorkDone());
    } finally {
      if (!ctx.isLost()) {
        let valErr: { message?: string } | null | undefined = null;
        let oomErr: { message?: string } | null | undefined = null;
        try {
          valErr = device.popErrorScope
            ? await awaitWebGpuWithDeviceLoss(ctx, device.popErrorScope())
            : null;
          oomErr = device.popErrorScope
            ? await awaitWebGpuWithDeviceLoss(ctx, device.popErrorScope())
            : null;
        } catch {
          // Device was lost while popping error scopes; surface clean failure if instance exists
          if (ctx.isLost()) {
            instance?.dispose();
          }
        }
        if (valErr || oomErr) {
          instance?.dispose();
          throw new Error(valErr?.message || oomErr?.message || 'WebGPU initialization failed');
        }
      }
    }
    return instance;
  }

  private constructor(ctx: WebGpuContext, machineCount: number, tables: CompiledAq8rTables) {
    this.ctx = ctx;
    this.device = ctx.device;
    this.adapterName = ctx.probe.adapterName;
    this.machineCount = machineCount;
    this.groupCount = machineCount / LANES_PER_GROUP;
    this.tables = tables;

    const { data: tablesU32, off } = packTablesBuffer(tables);
    this.tableOff = off;
    const wgsl = buildAq8rArrayWgsl(tables, off);

    const module = this.device.createShaderModule({ code: wgsl });
    this.bgl = this.device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'uniform' } },
        { binding: 1, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 2, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 3, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 4, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
        { binding: 5, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
        { binding: 6, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
        { binding: 7, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
      ],
    });
    const layout = this.device.createPipelineLayout({ bindGroupLayouts: [this.bgl] });
    this.pipeline = this.device.createComputePipeline({
      layout,
      compute: { module, entryPoint: 'aq8rStepArray' },
    });

    this.paramsBuf = this.device.createBuffer({
      size: 16,
      usage: GPU_BUF.UNIFORM | GPU_BUF.COPY_DST,
    });
    this.tablesBuf = this.device.createBuffer({
      size: tablesU32.byteLength,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
    });
    this.device.queue.writeBuffer(this.tablesBuf, 0, tablesU32);

    this.sharedRomBuf = this.device.createBuffer({
      size: 16 * 64 * 4,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
    });

    this.dummyReadBuf = this.device.createBuffer({
      size: 16,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
    });
    this.dummyWriteBuf = this.device.createBuffer({
      size: 16,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
    });

    this.initSig = createInitialGroupSignals(this.groupCount, tables);
    this.zeroRamQ = new Uint32Array(this.groupCount * RAM_BITS);
    this.ioShadow = new Uint32Array(this.machineCount * IO_STRIDE);

    this.groupSigBuf = this.device.createBuffer({
      size: this.initSig.byteLength,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
    });
    this.groupRamQBuf = this.device.createBuffer({
      size: this.zeroRamQ.byteLength,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
    });
    this.machineIoBuf = this.device.createBuffer({
      size: this.ioShadow.byteLength,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
    });

    this.device.queue.writeBuffer(this.groupSigBuf, 0, this.initSig);
    this.device.queue.writeBuffer(this.groupRamQBuf, 0, this.zeroRamQ);
    this.device.queue.writeBuffer(this.machineIoBuf, 0, this.ioShadow);
  }

  private makeBindGroup(useDistinctRom: boolean, useTrace: boolean): unknown {
    return this.device.createBindGroup({
      layout: this.bgl,
      entries: [
        { binding: 0, resource: { buffer: this.paramsBuf } },
        { binding: 1, resource: { buffer: this.tablesBuf } },
        { binding: 2, resource: { buffer: this.sharedRomBuf } },
        {
          binding: 3,
          resource: { buffer: useDistinctRom && this.distinctRomBuf ? this.distinctRomBuf : this.dummyReadBuf },
        },
        { binding: 4, resource: { buffer: this.groupSigBuf } },
        { binding: 5, resource: { buffer: this.groupRamQBuf } },
        { binding: 6, resource: { buffer: this.machineIoBuf } },
        {
          binding: 7,
          resource: { buffer: useTrace && this.traceBuf ? this.traceBuf : this.dummyWriteBuf },
        },
      ],
    });
  }

  private getBindGroup(useDistinctRom: boolean, useTrace: boolean): unknown {
    if (!useDistinctRom && !useTrace) {
      if (!this.cachedSharedStepBg) this.cachedSharedStepBg = this.makeBindGroup(false, false);
      return this.cachedSharedStepBg;
    }
    if (useDistinctRom && !useTrace) {
      if (!this.cachedDistinctStepBg) this.cachedDistinctStepBg = this.makeBindGroup(true, false);
      return this.cachedDistinctStepBg;
    }
    if (!useDistinctRom && useTrace) {
      if (!this.cachedSharedTraceBg) this.cachedSharedTraceBg = this.makeBindGroup(false, true);
      return this.cachedSharedTraceBg;
    }
    if (!this.cachedDistinctTraceBg) this.cachedDistinctTraceBg = this.makeBindGroup(true, true);
    return this.cachedDistinctTraceBg;
  }

  resetSharedRom(romWords: Uint16Array): void {
    this.isSharedRom = true;
    const packed = packSharedRom(romWords);
    this.device.queue.writeBuffer(this.sharedRomBuf, 0, packed);
    this.ioShadow.fill(0);
    this.ioClean = true;
    this.device.queue.writeBuffer(this.groupSigBuf, 0, this.initSig);
    this.device.queue.writeBuffer(this.groupRamQBuf, 0, this.zeroRamQ);
    this.device.queue.writeBuffer(this.machineIoBuf, 0, this.ioShadow);
  }

  resetDistinctRoms(roms: readonly Uint16Array[]): void {
    this.isSharedRom = false;
    const packed = packDistinctRoms(roms, this.groupCount);
    const neededBytes = packed.byteLength;
    if (!this.distinctRomBuf || this.distinctRomBuf.size !== neededBytes) {
      this.distinctRomBuf?.destroy();
      this.distinctRomBuf = this.device.createBuffer({
        size: neededBytes,
        usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
      });
      this.cachedDistinctStepBg = null;
      this.cachedDistinctTraceBg = null;
    }
    this.device.queue.writeBuffer(this.distinctRomBuf, 0, packed);
    this.ioShadow.fill(0);
    this.ioClean = true;
    this.device.queue.writeBuffer(this.groupSigBuf, 0, this.initSig);
    this.device.queue.writeBuffer(this.groupRamQBuf, 0, this.zeroRamQ);
    this.device.queue.writeBuffer(this.machineIoBuf, 0, this.ioShadow);
  }

  enqueueRxAll(bytes: Uint8Array): void {
    const tailTmp = new Uint32Array(1);
    for (let m = 0; m < this.machineCount; m++) {
      const base = m * IO_STRIDE;
      let tail = this.ioShadow[base + IO_RX_TAIL];
      for (let i = 0; i < bytes.length; i++) {
        writePackedByte(this.ioShadow, base + IO_RX_RING_BASE, tail & IO_RX_RING_MASK, bytes[i]);
        tail = (tail + 1) >>> 0;
      }
      this.ioShadow[base + IO_RX_TAIL] = tail;
      if (!this.ioClean) {
        tailTmp[0] = tail;
        this.device.queue.writeBuffer(this.machineIoBuf, (base + IO_RX_TAIL) * 4, tailTmp);
        this.device.queue.writeBuffer(
          this.machineIoBuf,
          (base + IO_RX_RING_BASE) * 4,
          this.ioShadow.subarray(base + IO_RX_RING_BASE, base + IO_RX_RING_BASE + 32)
        );
      }
    }
    if (this.ioClean) {
      this.device.queue.writeBuffer(this.machineIoBuf, 0, this.ioShadow);
    }
  }

  enqueueRxPerMachine(inputs: readonly Uint8Array[]): void {
    const tailTmp = new Uint32Array(1);
    for (let m = 0; m < this.machineCount; m++) {
      const bytes = inputs[m];
      if (!bytes || bytes.length === 0) continue;
      const base = m * IO_STRIDE;
      let tail = this.ioShadow[base + IO_RX_TAIL];
      for (let i = 0; i < bytes.length; i++) {
        writePackedByte(this.ioShadow, base + IO_RX_RING_BASE, tail & IO_RX_RING_MASK, bytes[i]);
        tail = (tail + 1) >>> 0;
      }
      this.ioShadow[base + IO_RX_TAIL] = tail;
      if (!this.ioClean) {
        tailTmp[0] = tail;
        this.device.queue.writeBuffer(this.machineIoBuf, (base + IO_RX_TAIL) * 4, tailTmp);
        this.device.queue.writeBuffer(
          this.machineIoBuf,
          (base + IO_RX_RING_BASE) * 4,
          this.ioShadow.subarray(base + IO_RX_RING_BASE, base + IO_RX_RING_BASE + 32)
        );
      }
    }
    if (this.ioClean) {
      this.device.queue.writeBuffer(this.machineIoBuf, 0, this.ioShadow);
    }
  }

  private assertAlive(): void {
    if (this.disposed) throw new Error('WebGPU array disposed');
    if (this.ctx.isLost()) throw new Error('WebGPU device lost');
  }

  private awaitWithDeviceLoss<T>(promise: Promise<T>): Promise<T> {
    return awaitWebGpuWithDeviceLoss(this.ctx, promise);
  }

  async stepCycles(cycles: number): Promise<void> {
    if (this.disposed || cycles <= 0) return;
    this.assertAlive();
    this.ioClean = false;
    // Validation scope already enforced during WebGpuBitSlicedArray.create(); kept out of hot step path.
    this.stepParams[0] = this.groupCount;
    this.stepParams[1] = cycles;
    this.stepParams[2] = this.isSharedRom ? 1 : 0;
    this.stepParams[3] = 0;
    this.device.queue.writeBuffer(this.paramsBuf, 0, this.stepParams);
    const bg = this.getBindGroup(!this.isSharedRom, false);
    const enc = this.device.createCommandEncoder();
    const pass = enc.beginComputePass();
    pass.setPipeline(this.pipeline);
    pass.setBindGroup(0, bg);
    pass.dispatchWorkgroups(this.groupCount);
    pass.end();
    this.device.queue.submit([enc.finish()]);
    await this.awaitWithDeviceLoss(this.device.queue.onSubmittedWorkDone());
  }

  async stepCyclesWithTrace(cycles: number): Promise<Uint32Array> {
    this.assertAlive();
    const neededBytes = this.machineCount * cycles * TRACE_STRIDE * 4;
    if (!this.traceBuf || this.traceBufBytes < neededBytes) {
      this.traceBuf?.destroy();
      this.traceBuf = this.device.createBuffer({
        size: neededBytes,
        usage: GPU_BUF.STORAGE | GPU_BUF.COPY_SRC,
      });
      this.traceBufBytes = neededBytes;
      this.cachedSharedTraceBg = null;
      this.cachedDistinctTraceBg = null;
    }
    const readBuf = acquireStagingRing2(this.device, this.traceReadRing, neededBytes);
    this.stepParams[0] = this.groupCount;
    this.stepParams[1] = cycles;
    this.stepParams[2] = this.isSharedRom ? 1 : 0;
    this.stepParams[3] = 1;
    this.device.queue.writeBuffer(this.paramsBuf, 0, this.stepParams);
    const bg = this.getBindGroup(!this.isSharedRom, true);
    const enc = this.device.createCommandEncoder();
    const pass = enc.beginComputePass();
    pass.setPipeline(this.pipeline);
    pass.setBindGroup(0, bg);
    pass.dispatchWorkgroups(this.groupCount);
    pass.end();
    enc.copyBufferToBuffer(this.traceBuf, 0, readBuf, 0, neededBytes);
    this.device.queue.submit([enc.finish()]);
    await this.awaitWithDeviceLoss(readBuf.mapAsync(GPU_MAP_READ, 0, neededBytes));
    try {
      return new Uint32Array(readBuf.getMappedRange(0, neededBytes)).slice();
    } finally {
      readBuf.unmap();
    }
  }

  private ensureSamplePipeline(): void {
    if (this.samplePipeline) return;
    const mod = this.device.createShaderModule({
      code: buildSampleSnapshotWgsl(this.tables, this.tableOff),
    });
    this.sampleBgl = this.device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 1, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 2, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 3, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 4, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 5, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
      ],
    });
    const layout = this.device.createPipelineLayout({ bindGroupLayouts: [this.sampleBgl] });
    this.samplePipeline = this.device.createComputePipeline({
      layout,
      compute: { module: mod, entryPoint: 'extractSampleSnapshot' },
    });
  }

  async stepCyclesWithSampleTrace(cycles: number, sampleIndices: Uint32Array): Promise<Uint32Array> {
    const S = sampleIndices.length;
    if (this.disposed || cycles <= 0 || S === 0) return new Uint32Array(0);
    this.assertAlive();
    this.ioClean = false;
    this.ensureSamplePipeline();

    const idxPacked = new Uint32Array(1 + S);
    idxPacked[0] = S;
    idxPacked.set(sampleIndices, 1);

    if (!this.sampleIndicesBuf || this.sampleIndicesBytes < idxPacked.byteLength) {
      this.sampleIndicesBuf?.destroy();
      this.sampleIndicesBuf = this.device.createBuffer({
        size: idxPacked.byteLength,
        usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
      });
      this.sampleIndicesBytes = idxPacked.byteLength;
    }
    this.device.queue.writeBuffer(this.sampleIndicesBuf, 0, idxPacked);

    const payloadBytes = cycles * S * 3 * 4;
    const outBytes = 4 + payloadBytes;
    if (!this.sampleOutBuf || this.sampleOutBytes < outBytes) {
      this.sampleOutBuf?.destroy();
      this.sampleOutBuf = this.device.createBuffer({
        size: outBytes,
        usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
      });
      this.sampleOutBytes = outBytes;
    }
    this.device.queue.writeBuffer(this.sampleOutBuf, 0, this.zeroU32);

    this.stepParams[0] = this.groupCount;
    this.stepParams[1] = 1;
    this.stepParams[2] = this.isSharedRom ? 1 : 0;
    this.stepParams[3] = 0;
    this.device.queue.writeBuffer(this.paramsBuf, 0, this.stepParams);

    const stepBg = this.getBindGroup(!this.isSharedRom, false);
    const sampleBg = this.device.createBindGroup({
      layout: this.sampleBgl,
      entries: [
        { binding: 0, resource: { buffer: this.tablesBuf } },
        { binding: 1, resource: { buffer: this.groupSigBuf } },
        { binding: 2, resource: { buffer: this.groupRamQBuf } },
        { binding: 3, resource: { buffer: this.machineIoBuf } },
        { binding: 4, resource: { buffer: this.sampleIndicesBuf } },
        { binding: 5, resource: { buffer: this.sampleOutBuf } },
      ],
    });

    const readBuf = acquireStagingRing2(this.device, this.sampleReadRing, payloadBytes);
    const enc = this.device.createCommandEncoder();
    for (let c = 0; c < cycles; c++) {
      const p1 = enc.beginComputePass();
      p1.setPipeline(this.pipeline);
      p1.setBindGroup(0, stepBg);
      p1.dispatchWorkgroups(this.groupCount);
      p1.end();

      const p2 = enc.beginComputePass();
      p2.setPipeline(this.samplePipeline);
      p2.setBindGroup(0, sampleBg);
      p2.dispatchWorkgroups(1);
      p2.end();
    }
    enc.copyBufferToBuffer(this.sampleOutBuf, 4, readBuf, 0, payloadBytes);
    this.device.queue.submit([enc.finish()]);
    await this.awaitWithDeviceLoss(readBuf.mapAsync(GPU_MAP_READ, 0, payloadBytes));
    try {
      return new Uint32Array(readBuf.getMappedRange(0, payloadBytes)).slice();
    } finally {
      readBuf.unmap();
    }
  }

  async readAllTxStrings(): Promise<string[]> {
    this.assertAlive();
    const byteLen = this.machineCount * IO_STRIDE * 4;
    const readBuf = acquireStagingRing2(this.device, this.txReadRing, byteLen);
    const enc = this.device.createCommandEncoder();
    enc.copyBufferToBuffer(this.machineIoBuf, 0, readBuf, 0, byteLen);
    this.device.queue.submit([enc.finish()]);
    await this.awaitWithDeviceLoss(readBuf.mapAsync(GPU_MAP_READ, 0, byteLen));
    try {
      const io = new Uint32Array(readBuf.getMappedRange(0, byteLen));
      const out: string[] = new Array(this.machineCount);
      for (let m = 0; m < this.machineCount; m++) {
        const base = m * IO_STRIDE;
        const total = io[base + IO_TX_TAIL];
        const start = total > IO_TX_RING_BYTES ? total - IO_TX_RING_BYTES : 0;
        let s = '';
        for (let i = start; i < total; i++) {
          s += String.fromCharCode(readPackedByte(io, base + IO_TX_RING_BASE, i & IO_TX_RING_MASK));
        }
        out[m] = s;
      }
      return out;
    } finally {
      readBuf.unmap();
    }
  }

  async readMachineSnapshots(machineIndices: readonly number[]): Promise<MachineStateSnapshot[]> {
    this.assertAlive();
    const sigBytes = this.initSig.byteLength;
    const ramBytes = this.zeroRamQ.byteLength;
    const ioBytes = this.ioShadow.byteLength;

    const sigRead = acquireStagingRing2(this.device, this.sigReadRing, sigBytes);
    const ramRead = acquireStagingRing2(this.device, this.ramReadRing, ramBytes);
    const ioRead = acquireStagingRing2(this.device, this.ioReadRing, ioBytes);

    const enc = this.device.createCommandEncoder();
    enc.copyBufferToBuffer(this.groupSigBuf, 0, sigRead, 0, sigBytes);
    enc.copyBufferToBuffer(this.groupRamQBuf, 0, ramRead, 0, ramBytes);
    enc.copyBufferToBuffer(this.machineIoBuf, 0, ioRead, 0, ioBytes);
    this.device.queue.submit([enc.finish()]);
    await this.awaitWithDeviceLoss(
      Promise.all([
        sigRead.mapAsync(GPU_MAP_READ, 0, sigBytes),
        ramRead.mapAsync(GPU_MAP_READ, 0, ramBytes),
        ioRead.mapAsync(GPU_MAP_READ, 0, ioBytes),
      ])
    );

    try {
      const sig = new Uint32Array(sigRead.getMappedRange(0, sigBytes));
      const ramQ = new Uint32Array(ramRead.getMappedRange(0, ramBytes));
      const io = new Uint32Array(ioRead.getMappedRange(0, ioBytes));
      const t = this.tables;
      const sigStride = t.totalCpuSignals;
      const snaps: MachineStateSnapshot[] = [];

      for (const m of machineIndices) {
        const g = Math.floor(m / LANES_PER_GROUP);
        const lane = m % LANES_PER_GROUP;
        const sigBase = g * sigStride;
        const ramBase = g * RAM_BITS;
        const ioBase = m * IO_STRIDE;

        const regs: [number, number, number, number] = [0, 0, 0, 0];
        for (let r = 0; r < 4; r++) {
          let rv = 0;
          for (let b = 0; b < 8; b++) rv |= ((sig[sigBase + t.regQ[r * 8 + b]] >>> lane) & 1) << b;
          regs[r] = rv;
        }
        let pc = 0;
        for (let b = 0; b < 12; b++) pc |= ((sig[sigBase + t.pcQ[b]] >>> lane) & 1) << b;
        const stack: [number, number, number, number] = [0, 0, 0, 0];
        for (let s = 0; s < 4; s++) {
          let sv = 0;
          for (let b = 0; b < 12; b++) sv |= ((sig[sigBase + t.stackQ[s * 12 + b]] >>> lane) & 1) << b;
          stack[s] = sv;
        }
        const ram = new Uint8Array(RAM_BYTES);
        for (let row = 0; row < RAM_BYTES; row++) {
          let bv = 0;
          for (let b = 0; b < 8; b++) bv |= ((ramQ[ramBase + row * 8 + b] >>> lane) & 1) << b;
          ram[row] = bv;
        }
        snaps.push({
          regs,
          pc,
          stack,
          z: (sig[sigBase + t.flagZ] >>> lane) & 1,
          c: (sig[sigBase + t.flagC] >>> lane) & 1,
          halt: (sig[sigBase + t.flagHalt] >>> lane) & 1,
          cycles: io[ioBase + IO_CYCLES],
          txTail: io[ioBase + IO_TX_TAIL],
          ram,
        });
      }
      return snaps;
    } finally {
      sigRead.unmap();
      ramRead.unmap();
      ioRead.unmap();
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.paramsBuf.destroy();
    this.tablesBuf.destroy();
    this.sharedRomBuf.destroy();
    this.dummyReadBuf.destroy();
    this.dummyWriteBuf.destroy();
    this.distinctRomBuf?.destroy();
    this.groupSigBuf.destroy();
    this.groupRamQBuf.destroy();
    this.machineIoBuf.destroy();
    this.traceBuf?.destroy();
    this.sampleIndicesBuf?.destroy();
    this.sampleOutBuf?.destroy();
    destroyStagingRing2(this.traceReadRing);
    destroyStagingRing2(this.sampleReadRing);
    destroyStagingRing2(this.txReadRing);
    destroyStagingRing2(this.sigReadRing);
    destroyStagingRing2(this.ramReadRing);
    destroyStagingRing2(this.ioReadRing);
  }
}

export function estimateBytesPerMachine(): number {
  // groupSig (2427*4 / 32) + groupRamQ (1920*4 / 32) + machineIo (296*4)
  return Math.ceil((COMPILED_AQ8R_TABLES.totalCpuSignals * 4) / 32) + (RAM_BITS * 4) / 32 + IO_STRIDE * 4;
}

export function estimateDistinctRomBytesPerGroup(): number {
  return 16 * ROM_WORDS * 4; // 131,072 bytes per 32-machine group
}
