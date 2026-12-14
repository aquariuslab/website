import {
  UEXT,
  UNIFIED_AQ8R_NETLIST,
  UNIFIED_TOTAL_JUNCTIONS,
  createUnifiedInitialState,
  programUnifiedRomThetas,
  type UnifiedAq8rNetlist,
} from '../vendor/computer/unifiedNetlist';
import {
  GPU_BUF,
  GPU_MAP_READ,
  GPU_STAGE_COMPUTE,
  awaitWebGpuWithDeviceLoss,
  type WebGpuContext,
  type WgBuffer,
  type WgDevice,
} from './webgpuBitSlicedArray';
import { throwIfAborted } from './deviceLimits';
import type { Aq8rArrayBackend } from './cpuBitSlicedArray';

export const AQTRACE_MAGIC = 'AQTRACE1';
export const AQTRACE_VERSION = 1;
export const AQTRACE_JUNCTION_COUNT = UNIFIED_TOTAL_JUNCTIONS; // 180,737
export const AQTRACE_JUNCTION_WORDS_PER_CYCLE = Math.ceil(AQTRACE_JUNCTION_COUNT / 8); // 22,593
export const AQTRACE_CYCLE_META_WORDS = 16;
export const AQTRACE_SAMPLE_WORDS = 3;

const TRACE_CHUNK_CYCLES = 16;

// Unified GPU IO buffer layout (matches aquarius-viewer/src/computer/aq8rGpuKernel.ts + 3 trace fields)
const IO_RX_HEAD = 0;
const IO_RX_TAIL = 1;
const IO_TX_TAIL = 2;
const IO_PROG_ADDR = 3;
const IO_PROG_HI = 4;
const IO_CYCLES = 5;
const IO_LAST_PC = 6;
const IO_LAST_WORD = 7;
const IO_LAST_RAM_ADDR = 8;
const IO_LAST_RAM_WRITE = 9;
const IO_HALT = 10;
const IO_IS_LDROM = 11;
const IO_LDROM_ADDR = 12;
const IO_REGS_PACKED = 13;
const IO_FLAGS_PC = 14;
const IO_STACK_01 = 15;
const IO_STACK_23 = 16;
const IO_TRACE_INDEX = 17;
const IO_TX_BYTE_THIS_CYCLE = 18;
const IO_A10_MISMATCHES = 19;
const IO_CHUNK_CYCLES = 20;
const IO_RX_RING_BASE = 32;
const IO_RX_RING_MASK = 511;
const IO_TX_RING_BASE = 544;
const IO_TX_RING_MASK = 4095;
const IO_PROG_RAM_BASE = 4640;
const IO_TOTAL_WORDS = 4896;

export interface AqTraceHeader {
  readonly format: typeof AQTRACE_MAGIC;
  readonly version: typeof AQTRACE_VERSION;
  readonly command: string;
  readonly fibN: number;
  readonly recordedAtUtc: string;
  readonly backend: 'webgpu' | 'cpu';
  readonly adapterName: string;
  readonly userAgent: string;
  readonly machineCount: number;
  readonly machineIndex: number;
  readonly sampleCount: number;
  readonly cycles: number;
  readonly junctionCount: number;
  readonly junctionWordsPerCycle: number;
  readonly cycleMetaWordsPerCycle: number;
  readonly sampleWordsPerMachine: number;
  readonly txOutput: string;
  readonly exactness: {
    readonly allMachinesMatched: boolean;
    readonly matchedCount: number;
    readonly machineCount: number;
    readonly tracedMachineCycleDisagreements: number;
    readonly theoremA10Mismatches: number;
  };
  readonly netlist: {
    readonly uextCount: number;
    readonly totalSignals: number;
    readonly totalJunctions: number;
    readonly cpuStartSig: number;
    readonly cpuJunctionCount: number;
    readonly romStartSig: number;
    readonly romJunctionCount: number;
    readonly romSlices: number;
    readonly romSliceStride: number;
    readonly ramDecStartSig: number;
    readonly ramDecJunctionCount: number;
    readonly ramLatchStartSig: number;
    readonly ramLatchJunctionCount: number;
    readonly ramMuxStartSig: number;
    readonly ramMuxJunctionCount: number;
    readonly ramMuxSlices: number;
    readonly ramMuxSliceStride: number;
  };
  readonly sections: {
    readonly junctionStatesOffset: number;
    readonly junctionStatesBytes: number;
    readonly cycleMetaOffset: number;
    readonly cycleMetaBytes: number;
    readonly sampleIndicesOffset: number;
    readonly sampleIndicesBytes: number;
    readonly sampleStatesOffset: number;
    readonly sampleStatesBytes: number;
  };
}

export interface AqTraceRecordResult {
  readonly filename: string;
  readonly header: AqTraceHeader;
  readonly uncompressedBytes: number;
  readonly compressedBytes: number;
  readonly uncompressedSha256: string;
  readonly sha256: string;
  readonly elapsedMs: number;
  readonly downloaded: boolean;
  readonly compressedData: Uint8Array;
}

export interface AqTraceOptions {
  readonly fibN?: number;
  readonly machineIndex?: number;
  readonly sampleCount?: number;
  readonly download?: boolean;
}

function nextFrameYield(): Promise<void> {
  if (typeof requestAnimationFrame === 'function') {
    return new Promise((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }
  return Promise.resolve();
}

function encodeAscii(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0xff;
  }
  return out;
}

function align4(n: number): number {
  return (n + 3) & ~3;
}

/**
 * Select `sampleCount` unique machine indices across `[0 .. machineCount - 1]`,
 * always placing `machineIndex` at slot 0 and `machineCount - 1` at the final slot
 * (when sampleCount >= 2 and machineIndex !== machineCount - 1).
 */
export function selectSampleIndices(
  machineCount: number,
  machineIndex: number,
  requestedSample: number
): Uint32Array {
  const M = Math.max(1, Math.floor(machineCount));
  const m0 = Math.max(0, Math.min(M - 1, Math.floor(machineIndex)));
  const S = Math.max(1, Math.min(M, Math.floor(requestedSample)));
  const picked: number[] = [m0];
  const used = new Set<number>([m0]);

  if (S === 1) {
    return new Uint32Array(picked);
  }

  const lastM = M - 1;
  const needLast = !used.has(lastM);
  const interiorTarget = needLast ? S - 2 : S - 1;

  if (interiorTarget > 0) {
    for (let k = 1; k <= interiorTarget; k++) {
      let cand = Math.round((k * (M - 1)) / (interiorTarget + 1));
      if (cand >= M) cand = M - 1;
      if (cand < 0) cand = 0;
      // Resolve collision deterministically by scanning forward then backward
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

  // Fill any remaining slots deterministically if rounding left gaps
  for (let m = 0; picked.length < S && m < M; m++) {
    if (!used.has(m)) {
      picked.push(m);
      used.add(m);
    }
  }

  return new Uint32Array(picked);
}

export function encodeAqTraceBinary(
  headerWithoutSections: Omit<AqTraceHeader, 'sections'>,
  junctionWords: Uint32Array,
  cycleMeta: Uint32Array,
  sampleIndices: Uint32Array,
  sampleStates: Uint32Array
): { raw: Uint8Array; header: AqTraceHeader } {
  const junctionStatesBytes = junctionWords.byteLength;
  const cycleMetaBytes = cycleMeta.byteLength;
  const sampleIndicesBytes = sampleIndices.byteLength;
  const sampleStatesBytes = sampleStates.byteLength;

  // Two-pass header encoding so JSON byte offsets are exact to the byte
  const placeholderSections = {
    junctionStatesOffset: 0,
    junctionStatesBytes,
    cycleMetaOffset: 0,
    cycleMetaBytes,
    sampleIndicesOffset: 0,
    sampleIndicesBytes,
    sampleStatesOffset: 0,
    sampleStatesBytes,
  };
  const encoder = new TextEncoder();
  let hdrObj: AqTraceHeader = { ...headerWithoutSections, sections: placeholderSections };
  let hdrBytes = encoder.encode(JSON.stringify(hdrObj));

  for (let pass = 0; pass < 4; pass++) {
    const jOff = align4(12 + hdrBytes.byteLength);
    const mOff = jOff + junctionStatesBytes;
    const iOff = mOff + cycleMetaBytes;
    const sOff = iOff + sampleIndicesBytes;
    const nextHdr: AqTraceHeader = {
      ...headerWithoutSections,
      sections: {
        junctionStatesOffset: jOff,
        junctionStatesBytes,
        cycleMetaOffset: mOff,
        cycleMetaBytes,
        sampleIndicesOffset: iOff,
        sampleIndicesBytes,
        sampleStatesOffset: sOff,
        sampleStatesBytes,
      },
    };
    const nextBytes = encoder.encode(JSON.stringify(nextHdr));
    const nextJOff = align4(12 + nextBytes.byteLength);
    hdrObj = nextHdr;
    hdrBytes = nextBytes;
    if (nextJOff === jOff) break;
  }

  const sec = hdrObj.sections;
  const totalBytes = sec.sampleStatesOffset + sec.sampleStatesBytes;
  const raw = new Uint8Array(totalBytes);
  const view = new DataView(raw.buffer);

  for (let i = 0; i < 8; i++) {
    raw[i] = AQTRACE_MAGIC.charCodeAt(i);
  }
  view.setUint32(8, hdrBytes.byteLength, true);
  raw.set(hdrBytes, 12);

  raw.set(
    new Uint8Array(junctionWords.buffer, junctionWords.byteOffset, junctionWords.byteLength),
    sec.junctionStatesOffset
  );
  raw.set(
    new Uint8Array(cycleMeta.buffer, cycleMeta.byteOffset, cycleMeta.byteLength),
    sec.cycleMetaOffset
  );
  raw.set(
    new Uint8Array(sampleIndices.buffer, sampleIndices.byteOffset, sampleIndices.byteLength),
    sec.sampleIndicesOffset
  );
  raw.set(
    new Uint8Array(sampleStates.buffer, sampleStates.byteOffset, sampleStates.byteLength),
    sec.sampleStatesOffset
  );

  return { raw, header: hdrObj };
}

export function decodeAqTraceBinary(raw: Uint8Array): {
  header: AqTraceHeader;
  junctionWords: Uint32Array;
  cycleMeta: Uint32Array;
  sampleIndices: Uint32Array;
  sampleStates: Uint32Array;
} {
  if (raw.byteLength < 12) {
    throw new Error(`AQTRACE1 buffer too short (${raw.byteLength} bytes)`);
  }
  const magic = String.fromCharCode(...raw.subarray(0, 8));
  if (magic !== AQTRACE_MAGIC) {
    throw new Error(`Invalid AQTRACE1 magic: ${magic}`);
  }
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const hdrLen = view.getUint32(8, true);
  const header = JSON.parse(
    new TextDecoder().decode(raw.subarray(12, 12 + hdrLen))
  ) as AqTraceHeader;
  const sec = header.sections;

  const copyU32 = (off: number, bytes: number): Uint32Array => {
    const slice = raw.slice(off, off + bytes);
    return new Uint32Array(slice.buffer, slice.byteOffset, bytes / 4);
  };

  return {
    header,
    junctionWords: copyU32(sec.junctionStatesOffset, sec.junctionStatesBytes),
    cycleMeta: copyU32(sec.cycleMetaOffset, sec.cycleMetaBytes),
    sampleIndices: copyU32(sec.sampleIndicesOffset, sec.sampleIndicesBytes),
    sampleStates: copyU32(sec.sampleStatesOffset, sec.sampleStatesBytes),
  };
}

export async function gzipCompress(data: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === 'function') {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    const copy = new Uint8Array(data.byteLength);
    copy.set(data);
    void writer.write(copy).then(() => writer.close());
    const reader = cs.readable.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        total += value.byteLength;
      }
    }
    const out = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) {
      out.set(c, off);
      off += c.byteLength;
    }
    return out;
  }
  throw new Error('CompressionStream("gzip") is unavailable in this environment');
}

export async function gzipDecompress(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'function') {
    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    const copy = new Uint8Array(data.byteLength);
    copy.set(data);
    void writer.write(copy).then(() => writer.close());
    const reader = ds.readable.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        total += value.byteLength;
      }
    }
    const out = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) {
      out.set(c, off);
      off += c.byteLength;
    }
    return out;
  }
  throw new Error('DecompressionStream("gzip") is unavailable in this environment');
}

export async function sha256Hex(data: Uint8Array): Promise<string> {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function triggerBrowserDownload(bytes: Uint8Array, filename: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return false;
  }
  try {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const blob = new Blob([copy.buffer], { type: 'application/gzip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        document.body.removeChild(a);
      } catch {
        // ignore
      }
      URL.revokeObjectURL(url);
    }, 1000);
    return true;
  } catch {
    return false;
  }
}

// ============================================================================
// Unified 180,737-Junction WebGPU Trace Runner (Real GPU Theorem A10 Readback)
// ============================================================================

interface UnifiedTraceRunner {
  readonly backend: 'webgpu' | 'cpu';
  reset(romWords: Uint16Array, rxBytes: Uint8Array): void;
  stepChunk(cycles: number): Promise<{
    junctionWords: Uint32Array;
    cycleMeta: Uint32Array;
  }>;
  readA10MismatchCount(): Promise<number>;
  dispose(): void;
}

function buildUnifiedTraceWgsl(t: {
  cpuCombNodesOff: number;
  cpuCombLevelsOff: number;
  cpuCombLevelCount: number;
  romStart: number;
  romSliceStride: number;
  romRelNodesOff: number;
  romLevelsOff: number;
  romLevelCount: number;
  ramDecNodesOff: number;
  ramDecLevelsOff: number;
  ramDecLevelCount: number;
  ramMuxStart: number;
  ramMuxSliceStride: number;
  ramMuxRelNodesOff: number;
  ramMuxLevelsOff: number;
  ramMuxLevelCount: number;
  cpuLatchesOff: number;
  cpuLatchCount: number;
  ramLatchesOff: number;
  ramLatchCount: number;
  wireTableOff: number;
}): string {
  const W = t.wireTableOff;

  return /* wgsl */ `
@group(0) @binding(0) var<storage, read_write> state: array<vec2<f32>>;
@group(0) @binding(1) var<storage, read> topo: array<u32>;
@group(0) @binding(2) var<storage, read> theta: array<f32>;
@group(0) @binding(3) var<storage, read> tables: array<u32>;
@group(0) @binding(4) var<storage, read_write> io: array<u32>;
@group(0) @binding(5) var<storage, read_write> curJunc: array<u32>;
@group(0) @binding(6) var<storage, read_write> chunkOut: array<u32>;

const W_REG_Q: u32 = ${W}u;
const W_PC_Q: u32 = ${W + 32}u;
const W_STACK_Q: u32 = ${W + 44}u;
const W_FLAG_Z: u32 = ${W + 92}u;
const W_FLAG_C: u32 = ${W + 93}u;
const W_FLAG_HALT: u32 = ${W + 94}u;
const W_MEM_ADDR: u32 = ${W + 95}u;
const W_MEM_DATA: u32 = ${W + 103}u;
const W_MEM_READ_EN: u32 = ${W + 111}u;
const W_MEM_WRITE_EN: u32 = ${W + 112}u;
const W_ROM_ROOT: u32 = ${W + 113}u;
const W_RAM_READ_OUT: u32 = ${W + 129}u;
const W_RAM_Q: u32 = ${W + 137}u;

const UEXT_COUNT: u32 = ${UEXT.COUNT}u;
const UEXT_CONST0: u32 = ${UEXT.CONST0}u;
const UEXT_CONST1: u32 = ${UEXT.CONST1}u;
const UEXT_PHI1: u32 = ${UEXT.PHI1}u;
const UEXT_PHI2: u32 = ${UEXT.PHI2}u;
const UEXT_INSTR_BASE: u32 = ${UEXT.INSTR_BASE}u;
const UEXT_MEM_IN_BASE: u32 = ${UEXT.MEM_IN_BASE}u;
const UEXT_ROM_IN_BASE: u32 = ${UEXT.ROM_IN_BASE}u;
const UEXT_ROM_ADDR_BASE: u32 = ${UEXT.ROM_ADDR_BASE}u;

const JUNCTION_COUNT: u32 = ${AQTRACE_JUNCTION_COUNT}u;
const JUNCTION_WORDS_PER_CYCLE: u32 = ${AQTRACE_JUNCTION_WORDS_PER_CYCLE}u;
const CYCLE_META_WORDS: u32 = ${AQTRACE_CYCLE_META_WORDS}u;

const IO_RX_HEAD: u32 = ${IO_RX_HEAD}u;
const IO_RX_TAIL: u32 = ${IO_RX_TAIL}u;
const IO_TX_TAIL: u32 = ${IO_TX_TAIL}u;
const IO_PROG_ADDR: u32 = ${IO_PROG_ADDR}u;
const IO_PROG_HI: u32 = ${IO_PROG_HI}u;
const IO_CYCLES: u32 = ${IO_CYCLES}u;
const IO_LAST_PC: u32 = ${IO_LAST_PC}u;
const IO_LAST_WORD: u32 = ${IO_LAST_WORD}u;
const IO_LAST_RAM_ADDR: u32 = ${IO_LAST_RAM_ADDR}u;
const IO_LAST_RAM_WRITE: u32 = ${IO_LAST_RAM_WRITE}u;
const IO_HALT: u32 = ${IO_HALT}u;
const IO_IS_LDROM: u32 = ${IO_IS_LDROM}u;
const IO_LDROM_ADDR: u32 = ${IO_LDROM_ADDR}u;
const IO_REGS_PACKED: u32 = ${IO_REGS_PACKED}u;
const IO_FLAGS_PC: u32 = ${IO_FLAGS_PC}u;
const IO_STACK_01: u32 = ${IO_STACK_01}u;
const IO_STACK_23: u32 = ${IO_STACK_23}u;
const IO_TRACE_INDEX: u32 = ${IO_TRACE_INDEX}u;
const IO_TX_BYTE_THIS_CYCLE: u32 = ${IO_TX_BYTE_THIS_CYCLE}u;
const IO_A10_MISMATCHES: u32 = ${IO_A10_MISMATCHES}u;
const IO_CHUNK_CYCLES: u32 = ${IO_CHUNK_CYCLES}u;
const IO_RX_RING_BASE: u32 = ${IO_RX_RING_BASE}u;
const IO_RX_RING_MASK: u32 = ${IO_RX_RING_MASK}u;
const IO_TX_RING_BASE: u32 = ${IO_TX_RING_BASE}u;
const IO_TX_RING_MASK: u32 = ${IO_TX_RING_MASK}u;
const IO_PROG_RAM_BASE: u32 = ${IO_PROG_RAM_BASE}u;

fn evalA10(id: u32) {
  let aBit = select(0u, 1u, state[topo[id * 2u]].x > 0.5);
  let bBit = select(0u, 1u, state[topo[id * 2u + 1u]].x > 0.5);
  let pj = f32(aBit + bBit) / 3.0;
  let yBit = select(0u, 1u, pj < theta[id]);
  state[id] = vec2<f32>(f32(yBit), pj);
  curJunc[id - UEXT_COUNT] = aBit | (bBit << 1u) | (yBit << 2u);
}

fn readBitsFromTable(tableOff: u32, count: u32) -> u32 {
  var v: u32 = 0u;
  for (var i: u32 = 0u; i < count; i = i + 1u) {
    let sig = tables[tableOff + i];
    if (state[sig].x > 0.5) {
      v = v | (1u << i);
    }
  }
  return v;
}

fn writeExtBits(baseSig: u32, count: u32, val: u32) {
  for (var i: u32 = 0u; i < count; i = i + 1u) {
    let bit = f32((val >> i) & 1u);
    state[baseSig + i] = vec2<f32>(bit, 0.0);
  }
}

@compute @workgroup_size(1)
fn busLoadPc() {
  state[UEXT_CONST0] = vec2<f32>(0.0, 0.0);
  state[UEXT_CONST1] = vec2<f32>(1.0, 0.0);
  let haltSig = tables[W_FLAG_HALT];
  let halted = select(0u, 1u, state[haltSig].x > 0.5);
  io[IO_HALT] = halted;
  io[IO_IS_LDROM] = 0u;
  io[IO_LDROM_ADDR] = 0u;
  io[IO_TX_BYTE_THIS_CYCLE] = 0xFFFFFFFFu;
  if (halted == 1u) {
    return;
  }
  let pc = readBitsFromTable(W_PC_Q, 12u);
  io[IO_LAST_PC] = pc;
  writeExtBits(UEXT_ROM_ADDR_BASE, 11u, pc & 0x7FFu);
}

@compute @workgroup_size(256)
fn evalRomAll16(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  let bit = wid.x;
  let sliceBase = ${t.romStart}u + bit * ${t.romSliceStride}u;
  for (var lvl: u32 = 0u; lvl < ${t.romLevelCount}u; lvl = lvl + 1u) {
    if (isRunning) {
      let off = tables[${t.romLevelsOff}u + lvl * 2u];
      let cnt = tables[${t.romLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let rel = tables[${t.romRelNodesOff}u + off + k];
        evalA10(sliceBase + rel);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

@compute @workgroup_size(1)
fn busLatchInstr() {
  if (io[IO_HALT] == 1u) {
    io[IO_IS_LDROM] = 0u;
    return;
  }
  let pc = io[IO_LAST_PC];
  var instr: u32 = 0xF005u;
  if (pc < 2048u) {
    instr = readBitsFromTable(W_ROM_ROOT, 16u);
  } else if (pc >= 2048u && pc < 2304u) {
    instr = io[IO_PROG_RAM_BASE + (pc - 2048u)] & 0xFFFFu;
  }
  io[IO_LAST_WORD] = instr;
  writeExtBits(UEXT_INSTR_BASE, 16u, instr);

  let isLdrom = ((instr >> 12u) & 0xFu) == 0xFu && (instr & 0xFu) == 6u;
  io[IO_IS_LDROM] = select(0u, 1u, isLdrom);
  if (isLdrom) {
    let r2 = readBitsFromTable(W_REG_Q + 16u, 8u);
    let r3 = readBitsFromTable(W_REG_Q + 24u, 8u);
    let addr12 = ((r2 & 0xFu) << 8u) | r3;
    io[IO_LDROM_ADDR] = addr12;
    if (addr12 < 2048u) {
      writeExtBits(UEXT_ROM_ADDR_BASE, 11u, addr12 & 0x7FFu);
    }
  }
}

@compute @workgroup_size(256)
fn evalRomLdrom(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let needRom = io[IO_HALT] == 0u && io[IO_IS_LDROM] == 1u && io[IO_LDROM_ADDR] < 2048u;
  let bit = wid.x;
  let sliceBase = ${t.romStart}u + bit * ${t.romSliceStride}u;
  for (var lvl: u32 = 0u; lvl < ${t.romLevelCount}u; lvl = lvl + 1u) {
    if (needRom) {
      let off = tables[${t.romLevelsOff}u + lvl * 2u];
      let cnt = tables[${t.romLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let rel = tables[${t.romRelNodesOff}u + off + k];
        evalA10(sliceBase + rel);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

@compute @workgroup_size(1)
fn busLatchRomIn() {
  if (io[IO_HALT] == 1u || io[IO_IS_LDROM] == 0u) {
    return;
  }
  let addr12 = io[IO_LDROM_ADDR];
  var romByte: u32 = 0x05u;
  if (addr12 < 2048u) {
    romByte = readBitsFromTable(W_ROM_ROOT, 8u);
  } else if (addr12 >= 2048u && addr12 < 2304u) {
    romByte = io[IO_PROG_RAM_BASE + (addr12 - 2048u)] & 0xFFu;
  }
  writeExtBits(UEXT_ROM_IN_BASE, 8u, romByte);
}

@compute @workgroup_size(256)
fn evalCpuComb(@builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  for (var lvl: u32 = 0u; lvl < ${t.cpuCombLevelCount}u; lvl = lvl + 1u) {
    if (isRunning) {
      let off = tables[${t.cpuCombLevelsOff}u + lvl * 2u];
      let cnt = tables[${t.cpuCombLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let id = tables[${t.cpuCombNodesOff}u + off + k];
        evalA10(id);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

@compute @workgroup_size(256)
fn evalRamDec(@builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  for (var lvl: u32 = 0u; lvl < ${t.ramDecLevelCount}u; lvl = lvl + 1u) {
    if (isRunning) {
      let off = tables[${t.ramDecLevelsOff}u + lvl * 2u];
      let cnt = tables[${t.ramDecLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let id = tables[${t.ramDecNodesOff}u + off + k];
        evalA10(id);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

@compute @workgroup_size(256)
fn evalRamReadMux(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  let bit = wid.x;
  let sliceBase = ${t.ramMuxStart}u + bit * ${t.ramMuxSliceStride}u;
  for (var lvl: u32 = 0u; lvl < ${t.ramMuxLevelCount}u; lvl = lvl + 1u) {
    if (isRunning) {
      let off = tables[${t.ramMuxLevelsOff}u + lvl * 2u];
      let cnt = tables[${t.ramMuxLevelsOff}u + lvl * 2u + 1u];
      var k = lid.x;
      loop {
        if (k >= cnt) { break; }
        let rel = tables[${t.ramMuxRelNodesOff}u + off + k];
        evalA10(sliceBase + rel);
        k = k + 256u;
      }
    }
    storageBarrier();
  }
}

@compute @workgroup_size(1)
fn busMemRead() {
  if (io[IO_HALT] == 1u) { return; }
  let memAddr = readBitsFromTable(W_MEM_ADDR, 8u);
  let doRead = state[tables[W_MEM_READ_EN]].x > 0.5;
  var memByte: u32 = 0u;
  if (doRead) {
    if (memAddr < 240u) {
      memByte = readBitsFromTable(W_RAM_READ_OUT, 8u);
      io[IO_LAST_RAM_ADDR] = memAddr;
      io[IO_LAST_RAM_WRITE] = 0u;
    } else if (memAddr == 0xF1u) {
      let head = io[IO_RX_HEAD];
      let tail = io[IO_RX_TAIL];
      if (head != tail) {
        memByte = io[IO_RX_RING_BASE + (head & IO_RX_RING_MASK)] & 0xFFu;
        io[IO_RX_HEAD] = head + 1u;
      }
    } else if (memAddr == 0xF2u) {
      let hasRx = select(0u, 1u, io[IO_RX_HEAD] != io[IO_RX_TAIL]);
      memByte = hasRx | 2u;
    }
  }
  writeExtBits(UEXT_MEM_IN_BASE, 8u, memByte);
}

@compute @workgroup_size(1)
fn busCommitMmio() {
  if (io[IO_HALT] == 1u) { return; }
  let doWrite = state[tables[W_MEM_WRITE_EN]].x > 0.5;
  if (!doWrite) { return; }
  let memAddr = readBitsFromTable(W_MEM_ADDR, 8u);
  let val = readBitsFromTable(W_MEM_DATA, 8u);
  if (memAddr < 240u) {
    io[IO_LAST_RAM_ADDR] = memAddr;
    io[IO_LAST_RAM_WRITE] = 1u;
  } else if (memAddr == 0xF0u) {
    let tIdx = io[IO_TX_TAIL];
    io[IO_TX_RING_BASE + (tIdx & IO_TX_RING_MASK)] = val;
    io[IO_TX_TAIL] = tIdx + 1u;
    io[IO_TX_BYTE_THIS_CYCLE] = val & 0xFFu;
  } else if (memAddr == 0xF3u) {
    io[IO_PROG_ADDR] = val & 0xFFu;
  } else if (memAddr == 0xF4u) {
    io[IO_PROG_HI] = val & 0xFFu;
  } else if (memAddr == 0xF5u) {
    let pa = io[IO_PROG_ADDR] & 0xFFu;
    io[IO_PROG_RAM_BASE + pa] = ((io[IO_PROG_HI] & 0xFFu) << 8u) | (val & 0xFFu);
    io[IO_PROG_ADDR] = (pa + 1u) & 0xFFu;
  }
}

@compute @workgroup_size(256)
fn latchRamAll(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (io[IO_HALT] == 1u) { return; }
  let idx = gid.x;
  if (idx >= ${t.ramLatchCount}u) { return; }
  let base = ${t.ramLatchesOff}u + idx * 6u;
  let sm = tables[base + 0u];
  let rm = tables[base + 1u];
  let q = tables[base + 2u];
  let qb = tables[base + 3u];
  let rowWe = tables[base + 4u];
  let dWire = tables[base + 5u];

  let d = state[dWire].x;
  let we = state[rowWe].x;
  var yQ = state[q].x;
  var yQb = state[qb].x;

  for (var p: u32 = 0u; p < 3u; p = p + 1u) {
    let pSm = (d + we) / 3.0;
    let ySm = select(0.0, 1.0, pSm < 0.5);
    let pRm = (ySm + we) / 3.0;
    let yRm = select(0.0, 1.0, pRm < 0.5);
    let pQ = (ySm + yQb) / 3.0;
    yQ = select(0.0, 1.0, pQ < 0.5);
    let pQb = (yRm + yQ) / 3.0;
    yQb = select(0.0, 1.0, pQb < 0.5);
  }

  let dBit = select(0u, 1u, d > 0.5);
  let pSmH = f32(dBit) / 3.0;
  let ySmH = select(0u, 1u, pSmH < 0.5);
  let pRmH = f32(ySmH) / 3.0;
  let yRmH = select(0u, 1u, pRmH < 0.5);
  let yQbPre = select(0u, 1u, yQb > 0.5);
  let pQH = f32(ySmH + yQbPre) / 3.0;
  let yQBit = select(0u, 1u, pQH < 0.5);
  let pQbH = f32(yRmH + yQBit) / 3.0;
  let yQbBit = select(0u, 1u, pQbH < 0.5);

  state[sm] = vec2<f32>(f32(ySmH), pSmH);
  state[rm] = vec2<f32>(f32(yRmH), pRmH);
  state[q] = vec2<f32>(f32(yQBit), pQH);
  state[qb] = vec2<f32>(f32(yQbBit), pQbH);

  curJunc[sm - UEXT_COUNT] = dBit | (0u << 1u) | (ySmH << 2u);
  curJunc[rm - UEXT_COUNT] = ySmH | (0u << 1u) | (yRmH << 2u);
  curJunc[q - UEXT_COUNT] = ySmH | (yQbPre << 1u) | (yQBit << 2u);
  curJunc[qb - UEXT_COUNT] = yRmH | (yQBit << 1u) | (yQbBit << 2u);
}

@compute @workgroup_size(128)
fn latchCpuAll(@builtin(local_invocation_id) lid: vec3<u32>) {
  let isRunning = io[IO_HALT] == 0u;
  let i = lid.x;

  for (var ph: u32 = 0u; ph < 4u; ph = ph + 1u) {
    if (isRunning && i == 0u) {
      let p1 = select(0.0, 1.0, ph == 0u);
      let p2 = select(0.0, 1.0, ph == 2u);
      state[UEXT_PHI1] = vec2<f32>(p1, 0.0);
      state[UEXT_PHI2] = vec2<f32>(p2, 0.0);
    }
    storageBarrier();

    if (isRunning && i < ${t.cpuLatchCount}u) {
      let base = ${t.cpuLatchesOff}u + i * 8u;
      let sm = tables[base + 0u];
      let rm = tables[base + 1u];
      let qm = tables[base + 2u];
      let qmb = tables[base + 3u];
      let ss = tables[base + 4u];
      let rs = tables[base + 5u];
      let q = tables[base + 6u];
      let qb = tables[base + 7u];

      for (var rp: u32 = 0u; rp < 3u; rp = rp + 1u) {
        evalA10(sm);
        evalA10(rm);
        evalA10(qm);
        evalA10(qmb);
        evalA10(ss);
        evalA10(rs);
        evalA10(q);
        evalA10(qb);
      }
    }
    storageBarrier();
  }

  if (isRunning && i == 0u) {
    io[IO_CYCLES] = io[IO_CYCLES] + 1u;
    let r0 = readBitsFromTable(W_REG_Q + 0u, 8u);
    let r1 = readBitsFromTable(W_REG_Q + 8u, 8u);
    let r2 = readBitsFromTable(W_REG_Q + 16u, 8u);
    let r3 = readBitsFromTable(W_REG_Q + 24u, 8u);
    let pc = readBitsFromTable(W_PC_Q, 12u);
    let z = select(0u, 1u, state[tables[W_FLAG_Z]].x > 0.5);
    let c = select(0u, 1u, state[tables[W_FLAG_C]].x > 0.5);
    let h = select(0u, 1u, state[tables[W_FLAG_HALT]].x > 0.5);
    let s0 = readBitsFromTable(W_STACK_Q + 0u, 12u);
    let s1 = readBitsFromTable(W_STACK_Q + 12u, 12u);
    let s2 = readBitsFromTable(W_STACK_Q + 24u, 12u);
    let s3 = readBitsFromTable(W_STACK_Q + 36u, 12u);

    io[IO_REGS_PACKED] = r0 | (r1 << 8u) | (r2 << 16u) | (r3 << 24u);
    io[IO_FLAGS_PC] = pc | (z << 12u) | (c << 13u) | (h << 14u);
    io[IO_STACK_01] = s0 | (s1 << 16u);
    io[IO_STACK_23] = s2 | (s3 << 16u);
    io[IO_HALT] = h;
  }
}

// Pack all 180,737 junctions (8 nibbles/u32) + audit Theorem A10 across every junction on GPU
@compute @workgroup_size(256)
fn packCycleTrace(@builtin(global_invocation_id) gid: vec3<u32>) {
  let w = gid.x;
  if (w >= JUNCTION_WORDS_PER_CYCLE) { return; }
  let cycSlot = io[IO_TRACE_INDEX];
  var packed: u32 = 0u;
  var bad: u32 = 0u;
  for (var k: u32 = 0u; k < 8u; k = k + 1u) {
    let j = w * 8u + k;
    if (j < JUNCTION_COUNT) {
      let code = curJunc[j] & 7u;
      let a = code & 1u;
      let b = (code >> 1u) & 1u;
      let y = (code >> 2u) & 1u;
      let expY = select(0u, 1u, (f32(a + b) / 3.0) < theta[UEXT_COUNT + j]);
      if (y != expY) {
        bad = 1u;
      }
      packed = packed | (code << (k * 4u));
    }
  }
  chunkOut[cycSlot * JUNCTION_WORDS_PER_CYCLE + w] = packed;
  if (bad != 0u) {
    io[IO_A10_MISMATCHES] = 1u;
  }
}

// Write 16-word cycleMeta header into chunkOut tail and advance IO_TRACE_INDEX race-free
@compute @workgroup_size(1)
fn commitCycleMeta() {
  let cycSlot = io[IO_TRACE_INDEX];
  let chunkCycles = io[IO_CHUNK_CYCLES];
  let metaBase = chunkCycles * JUNCTION_WORDS_PER_CYCLE + cycSlot * CYCLE_META_WORDS;

  let fibA = readBitsFromTable(W_RAM_Q + 0x48u * 8u, 8u);
  let fibB = readBitsFromTable(W_RAM_Q + 0x49u * 8u, 8u);
  let fibN = readBitsFromTable(W_RAM_Q + 0x4Au * 8u, 8u);

  let cycIndex = select(0u, io[IO_CYCLES] - 1u, io[IO_CYCLES] > 0u);
  chunkOut[metaBase + 0u] = cycIndex;
  chunkOut[metaBase + 1u] = io[IO_LAST_PC];
  chunkOut[metaBase + 2u] = io[IO_LAST_WORD];
  chunkOut[metaBase + 3u] = io[IO_REGS_PACKED];
  chunkOut[metaBase + 4u] = io[IO_FLAGS_PC];
  chunkOut[metaBase + 5u] = io[IO_STACK_01];
  chunkOut[metaBase + 6u] = io[IO_STACK_23];
  chunkOut[metaBase + 7u] = io[IO_LAST_RAM_ADDR];
  chunkOut[metaBase + 8u] = io[IO_LAST_RAM_WRITE];
  chunkOut[metaBase + 9u] = io[IO_TX_TAIL];
  chunkOut[metaBase + 10u] = fibA | (fibB << 8u) | (fibN << 16u);
  chunkOut[metaBase + 11u] = io[IO_IS_LDROM];
  chunkOut[metaBase + 12u] = io[IO_LDROM_ADDR];
  chunkOut[metaBase + 13u] = io[IO_TX_BYTE_THIS_CYCLE];
  chunkOut[metaBase + 14u] = 0u;
  chunkOut[metaBase + 15u] = 0u;

  io[IO_TRACE_INDEX] = cycSlot + 1u;
}
`;
}

class WebGpuUnifiedTraceRunner implements UnifiedTraceRunner {
  readonly backend = 'webgpu' as const;
  private readonly ctx: WebGpuContext;
  private readonly device: WgDevice;
  private readonly net: UnifiedAq8rNetlist;
  private readonly maxChunkCycles: number;

  private readonly stateBuf: WgBuffer;
  private readonly topoBuf: WgBuffer;
  private readonly thetaBuf: WgBuffer;
  private readonly tablesBuf: WgBuffer;
  private readonly ioBuf: WgBuffer;
  private readonly curJuncBuf: WgBuffer;
  private readonly chunkOutBuf: WgBuffer;
  // Persistent double-buffered staging ring + persistent 4 B mismatch readback buffer
  private readonly chunkReadRing: [WgBuffer, WgBuffer];
  private chunkReadSlot = 0;
  private readonly mismatchReadBuf: WgBuffer;
  private readonly zeroU32 = new Uint32Array([0]);
  private readonly cyclesU32 = new Uint32Array([0]);
  private validatedOnce = false;

  private readonly bindGroup: unknown;
  private readonly pBusLoadPc: unknown;
  private readonly pEvalRomAll16: unknown;
  private readonly pBusLatchInstr: unknown;
  private readonly pEvalRomLdrom: unknown;
  private readonly pBusLatchRomIn: unknown;
  private readonly pEvalCpuComb: unknown;
  private readonly pEvalRamDec: unknown;
  private readonly pEvalRamReadMux: unknown;
  private readonly pBusMemRead: unknown;
  private readonly pBusCommitMmio: unknown;
  private readonly pLatchRamAll: unknown;
  private readonly pLatchCpuAll: unknown;
  private readonly pPackCycleTrace: unknown;
  private readonly pCommitCycleMeta: unknown;

  private readonly initStateF32: Float32Array;
  private readonly zeroCurJunc: Uint32Array;
  private disposed = false;

  constructor(ctx: WebGpuContext, maxChunkCycles = TRACE_CHUNK_CYCLES) {
    this.ctx = ctx;
    this.device = ctx.device;
    this.net = UNIFIED_AQ8R_NETLIST;
    this.maxChunkCycles = maxChunkCycles;
    this.initStateF32 = createUnifiedInitialState(this.net);
    this.zeroCurJunc = new Uint32Array(AQTRACE_JUNCTION_COUNT);

    this.stateBuf = this.device.createBuffer({
      size: this.initStateF32.byteLength,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
    });

    const topoInterleaved = new Uint32Array(this.net.totalSignals * 2);
    for (let i = 0; i < this.net.totalSignals; i++) {
      topoInterleaved[i * 2 + 0] = this.net.inA[i];
      topoInterleaved[i * 2 + 1] = this.net.inB[i];
    }
    this.topoBuf = this.device.createBuffer({
      size: topoInterleaved.byteLength,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
    });
    this.device.queue.writeBuffer(this.topoBuf, 0, topoInterleaved);

    this.thetaBuf = this.device.createBuffer({
      size: this.net.theta.byteLength,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
    });

    const tablesList: number[] = [];
    const pushArr = (arr: ArrayLike<number>): number => {
      const off = tablesList.length;
      for (let i = 0; i < arr.length; i++) tablesList.push(arr[i]);
      return off;
    };
    const pushLevels = (lvls: readonly { offset: number; count: number }[]): number => {
      const off = tablesList.length;
      for (let i = 0; i < lvls.length; i++) tablesList.push(lvls[i].offset, lvls[i].count);
      return off;
    };

    const cpuCombNodesOff = pushArr(this.net.cpuCombLevelNodes);
    const cpuCombLevelsOff = pushLevels(this.net.cpuCombLevels);
    const romRelNodesOff = pushArr(this.net.romSliceLevelRelNodes);
    const romLevelsOff = pushLevels(this.net.romSliceLevels);
    const ramDecNodesOff = pushArr(this.net.ramDecLevelNodes);
    const ramDecLevelsOff = pushLevels(this.net.ramDecLevels);
    const ramMuxRelNodesOff = pushArr(this.net.ramMuxSliceLevelRelNodes);
    const ramMuxLevelsOff = pushLevels(this.net.ramMuxSliceLevels);

    const cpuLatchesOff = tablesList.length;
    for (const l of this.net.cpuLatches) {
      tablesList.push(l.sm, l.rm, l.qm, l.qmb, l.ss, l.rs, l.q, l.qb);
    }
    const ramLatchesOff = tablesList.length;
    for (const l of this.net.ramLatches) {
      tablesList.push(l.sm, l.rm, l.q, l.qb, l.rowWe, l.dataWire);
    }

    const wireTableOff = tablesList.length;
    for (let r = 0; r < 4; r++) pushArr(this.net.regQ[r]);
    pushArr(this.net.pcQ);
    for (let s = 0; s < 4; s++) pushArr(this.net.stackQ[s]);
    tablesList.push(this.net.flagZ, this.net.flagC, this.net.flagHalt);
    pushArr(this.net.memAddrWires);
    pushArr(this.net.memDataWires);
    tablesList.push(this.net.memReadEnWire, this.net.memWriteEnWire);
    pushArr(this.net.romRootOut);
    pushArr(this.net.ramReadOut);
    pushArr(this.net.ramQ);

    const tablesU32 = new Uint32Array(tablesList);
    this.tablesBuf = this.device.createBuffer({
      size: tablesU32.byteLength,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
    });
    this.device.queue.writeBuffer(this.tablesBuf, 0, tablesU32);

    this.ioBuf = this.device.createBuffer({
      size: IO_TOTAL_WORDS * 4,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
    });

    this.curJuncBuf = this.device.createBuffer({
      size: AQTRACE_JUNCTION_COUNT * 4,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
    });

    const chunkOutWords =
      maxChunkCycles * (AQTRACE_JUNCTION_WORDS_PER_CYCLE + AQTRACE_CYCLE_META_WORDS);
    const chunkOutBytes = chunkOutWords * 4;
    this.chunkOutBuf = this.device.createBuffer({
      size: chunkOutBytes,
      usage: GPU_BUF.STORAGE | GPU_BUF.COPY_SRC,
    });
    this.chunkReadRing = [
      this.device.createBuffer({
        size: chunkOutBytes,
        usage: GPU_BUF.MAP_READ | GPU_BUF.COPY_DST,
      }),
      this.device.createBuffer({
        size: chunkOutBytes,
        usage: GPU_BUF.MAP_READ | GPU_BUF.COPY_DST,
      }),
    ];
    this.mismatchReadBuf = this.device.createBuffer({
      size: 4,
      usage: GPU_BUF.MAP_READ | GPU_BUF.COPY_DST,
    });

    const wgsl = buildUnifiedTraceWgsl({
      cpuCombNodesOff,
      cpuCombLevelsOff,
      cpuCombLevelCount: this.net.cpuCombLevels.length,
      romStart: this.net.romStart,
      romSliceStride: this.net.romSliceStride,
      romRelNodesOff,
      romLevelsOff,
      romLevelCount: this.net.romSliceLevels.length,
      ramDecNodesOff,
      ramDecLevelsOff,
      ramDecLevelCount: this.net.ramDecLevels.length,
      ramMuxStart: this.net.ramMuxStart,
      ramMuxSliceStride: this.net.ramMuxSliceStride,
      ramMuxRelNodesOff,
      ramMuxLevelsOff,
      ramMuxLevelCount: this.net.ramMuxSliceLevels.length,
      cpuLatchesOff,
      cpuLatchCount: this.net.cpuLatches.length,
      ramLatchesOff,
      ramLatchCount: this.net.ramLatches.length,
      wireTableOff,
    });

    const module = this.device.createShaderModule({ code: wgsl });
    const bgl = this.device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
        { binding: 1, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 2, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 3, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 4, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
        { binding: 5, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
        { binding: 6, visibility: GPU_STAGE_COMPUTE, buffer: { type: 'storage' } },
      ],
    });
    const layout = this.device.createPipelineLayout({ bindGroupLayouts: [bgl] });
    const makePipe = (entryPoint: string) =>
      this.device.createComputePipeline({ layout, compute: { module, entryPoint } });

    this.pBusLoadPc = makePipe('busLoadPc');
    this.pEvalRomAll16 = makePipe('evalRomAll16');
    this.pBusLatchInstr = makePipe('busLatchInstr');
    this.pEvalRomLdrom = makePipe('evalRomLdrom');
    this.pBusLatchRomIn = makePipe('busLatchRomIn');
    this.pEvalCpuComb = makePipe('evalCpuComb');
    this.pEvalRamDec = makePipe('evalRamDec');
    this.pEvalRamReadMux = makePipe('evalRamReadMux');
    this.pBusMemRead = makePipe('busMemRead');
    this.pBusCommitMmio = makePipe('busCommitMmio');
    this.pLatchRamAll = makePipe('latchRamAll');
    this.pLatchCpuAll = makePipe('latchCpuAll');
    this.pPackCycleTrace = makePipe('packCycleTrace');
    this.pCommitCycleMeta = makePipe('commitCycleMeta');

    this.bindGroup = this.device.createBindGroup({
      layout: bgl,
      entries: [
        { binding: 0, resource: { buffer: this.stateBuf } },
        { binding: 1, resource: { buffer: this.topoBuf } },
        { binding: 2, resource: { buffer: this.thetaBuf } },
        { binding: 3, resource: { buffer: this.tablesBuf } },
        { binding: 4, resource: { buffer: this.ioBuf } },
        { binding: 5, resource: { buffer: this.curJuncBuf } },
        { binding: 6, resource: { buffer: this.chunkOutBuf } },
      ],
    });
  }

  reset(romWords: Uint16Array, rxBytes: Uint8Array): void {
    programUnifiedRomThetas(this.net, romWords);
    this.device.queue.writeBuffer(this.thetaBuf, 0, this.net.theta);
    this.device.queue.writeBuffer(this.stateBuf, 0, this.initStateF32);
    this.device.queue.writeBuffer(this.curJuncBuf, 0, this.zeroCurJunc);

    const ioInit = new Uint32Array(IO_TOTAL_WORDS);
    ioInit[IO_LAST_RAM_ADDR] = 0xffffffff;
    ioInit[IO_TX_BYTE_THIS_CYCLE] = 0xffffffff;
    for (let i = 0; i < rxBytes.length; i++) {
      ioInit[IO_RX_RING_BASE + (i & IO_RX_RING_MASK)] = rxBytes[i] & 0xff;
    }
    ioInit[IO_RX_TAIL] = rxBytes.length;
    this.device.queue.writeBuffer(this.ioBuf, 0, ioInit);
  }

  async stepChunk(cycles: number): Promise<{ junctionWords: Uint32Array; cycleMeta: Uint32Array }> {
    if (this.ctx.isLost()) {
      throw new Error('WebGPU device lost');
    }
    if (cycles <= 0 || cycles > this.maxChunkCycles) {
      throw new Error(`Invalid trace chunk cycle count: ${cycles} (max ${this.maxChunkCycles})`);
    }
    const packWorkgroups = Math.ceil(AQTRACE_JUNCTION_WORDS_PER_CYCLE / 256);
    const ramLatchWorkgroups = Math.ceil(this.net.ramLatches.length / 256);

    // Reset chunk slot counter to 0 and record chunkCycles in ioBuf
    this.cyclesU32[0] = cycles;
    this.device.queue.writeBuffer(this.ioBuf, IO_TRACE_INDEX * 4, this.zeroU32);
    this.device.queue.writeBuffer(this.ioBuf, IO_CHUNK_CYCLES * 4, this.cyclesU32);

    const juncWordsCount = cycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE;
    const metaWordsCount = cycles * AQTRACE_CYCLE_META_WORDS;
    const totalWords = juncWordsCount + metaWordsCount;
    const copyBytes = totalWords * 4;

    const readBuf = this.chunkReadRing[this.chunkReadSlot & 1];
    this.chunkReadSlot = (this.chunkReadSlot + 1) & 1;

    const checkValidation = !this.validatedOnce;
    if (checkValidation) {
      this.device.pushErrorScope?.('validation');
    }
    const enc = this.device.createCommandEncoder();
    const runPass = (pipe: unknown, wgX: number) => {
      const p = enc.beginComputePass();
      p.setPipeline(pipe);
      p.setBindGroup(0, this.bindGroup);
      p.dispatchWorkgroups(wgX);
      p.end();
    };

    for (let c = 0; c < cycles; c++) {
      runPass(this.pBusLoadPc, 1);
      runPass(this.pEvalRomAll16, 16);
      runPass(this.pBusLatchInstr, 1);
      runPass(this.pEvalRomLdrom, 16);
      runPass(this.pBusLatchRomIn, 1);
      runPass(this.pEvalCpuComb, 1);
      runPass(this.pEvalRamDec, 1);
      runPass(this.pEvalRamReadMux, 8);
      runPass(this.pBusMemRead, 1);
      runPass(this.pEvalCpuComb, 1);
      runPass(this.pBusCommitMmio, 1);
      runPass(this.pLatchRamAll, ramLatchWorkgroups);
      runPass(this.pLatchCpuAll, 1);
      runPass(this.pPackCycleTrace, packWorkgroups);
      runPass(this.pCommitCycleMeta, 1);
    }

    enc.copyBufferToBuffer(this.chunkOutBuf, 0, readBuf, 0, copyBytes);
    this.device.queue.submit([enc.finish()]);
    if (checkValidation) {
      this.validatedOnce = true;
      const err = this.device.popErrorScope
        ? await awaitWebGpuWithDeviceLoss(this.ctx, this.device.popErrorScope())
        : null;
      if (err) {
        throw new Error(err.message || 'WebGPU unified trace validation error');
      }
    }

    await awaitWebGpuWithDeviceLoss(
      this.ctx,
      readBuf.mapAsync(GPU_MAP_READ, 0, copyBytes)
    );
    try {
      const mapped = new Uint32Array(readBuf.getMappedRange(0, copyBytes));
      const junctionWords = mapped.slice(0, juncWordsCount);
      const cycleMeta = mapped.slice(juncWordsCount, totalWords);
      return { junctionWords, cycleMeta };
    } finally {
      readBuf.unmap();
    }
  }

  async readA10MismatchCount(): Promise<number> {
    if (this.ctx.isLost()) {
      throw new Error('WebGPU device lost');
    }
    const enc = this.device.createCommandEncoder();
    enc.copyBufferToBuffer(this.ioBuf, IO_A10_MISMATCHES * 4, this.mismatchReadBuf, 0, 4);
    this.device.queue.submit([enc.finish()]);
    await awaitWebGpuWithDeviceLoss(this.ctx, this.mismatchReadBuf.mapAsync(GPU_MAP_READ, 0, 4));
    try {
      return new Uint32Array(this.mismatchReadBuf.getMappedRange(0, 4))[0];
    } finally {
      this.mismatchReadBuf.unmap();
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stateBuf.destroy();
    this.topoBuf.destroy();
    this.thetaBuf.destroy();
    this.tablesBuf.destroy();
    this.ioBuf.destroy();
    this.curJuncBuf.destroy();
    this.chunkOutBuf.destroy();
    this.chunkReadRing[0].destroy();
    this.chunkReadRing[1].destroy();
    this.mismatchReadBuf.destroy();
  }
}

// ============================================================================
// Bit-Exact CPU Twin (for non-WebGPU fallback & Vitest exactness verification)
// ============================================================================

class CpuUnifiedTraceRunner implements UnifiedTraceRunner {
  readonly backend = 'cpu' as const;
  private readonly net: UnifiedAq8rNetlist;
  private state: Float32Array;
  private readonly curJunc: Uint8Array;
  private readonly io: Uint32Array;

  constructor() {
    this.net = UNIFIED_AQ8R_NETLIST;
    this.state = createUnifiedInitialState(this.net);
    this.curJunc = new Uint8Array(AQTRACE_JUNCTION_COUNT);
    this.io = new Uint32Array(IO_TOTAL_WORDS);
  }

  reset(romWords: Uint16Array, rxBytes: Uint8Array): void {
    programUnifiedRomThetas(this.net, romWords);
    this.state = createUnifiedInitialState(this.net);
    this.curJunc.fill(0);
    this.io.fill(0);
    this.io[IO_LAST_RAM_ADDR] = 0xffffffff;
    this.io[IO_TX_BYTE_THIS_CYCLE] = 0xffffffff;
    for (let i = 0; i < rxBytes.length; i++) {
      this.io[IO_RX_RING_BASE + (i & IO_RX_RING_MASK)] = rxBytes[i] & 0xff;
    }
    this.io[IO_RX_TAIL] = rxBytes.length;
  }

  private evalA10(id: number): void {
    const aBit = this.state[this.net.inA[id] * 2] > 0.5 ? 1 : 0;
    const bBit = this.state[this.net.inB[id] * 2] > 0.5 ? 1 : 0;
    const pj = (aBit + bBit) / 3.0;
    const yBit = pj < this.net.theta[id] ? 1 : 0;
    this.state[id * 2] = yBit;
    this.state[id * 2 + 1] = pj;
    this.curJunc[id - UEXT.COUNT] = aBit | (bBit << 1) | (yBit << 2);
  }

  private readBits(wires: ArrayLike<number>): number {
    let v = 0;
    for (let i = 0; i < wires.length; i++) {
      if (this.state[wires[i] * 2] > 0.5) v |= 1 << i;
    }
    return v >>> 0;
  }

  private writeExtBits(baseSig: number, count: number, val: number): void {
    for (let i = 0; i < count; i++) {
      this.state[(baseSig + i) * 2] = (val >>> i) & 1;
      this.state[(baseSig + i) * 2 + 1] = 0;
    }
  }

  private evalRomAll16(): void {
    const net = this.net;
    const relNodes = net.romSliceLevelRelNodes;
    for (let bit = 0; bit < 16; bit++) {
      const sliceBase = net.romStart + bit * net.romSliceStride;
      for (let i = 0; i < relNodes.length; i++) {
        this.evalA10(sliceBase + relNodes[i]);
      }
    }
  }

  private evalCpuComb(): void {
    const nodes = this.net.cpuCombLevelNodes;
    for (let i = 0; i < nodes.length; i++) {
      this.evalA10(nodes[i]);
    }
  }

  private stepOneCycle(
    junctionWordsOut: Uint32Array,
    cycleMetaOut: Uint32Array,
    cycSlot: number
  ): void {
    const net = this.net;
    const io = this.io;

    this.state[UEXT.CONST0 * 2] = 0;
    this.state[UEXT.CONST1 * 2] = 1;
    const halted = this.state[net.flagHalt * 2] > 0.5 ? 1 : 0;
    io[IO_HALT] = halted;
    io[IO_IS_LDROM] = 0;
    io[IO_LDROM_ADDR] = 0;
    io[IO_TX_BYTE_THIS_CYCLE] = 0xffffffff;

    if (halted === 0) {
      const pc = this.readBits(net.pcQ);
      io[IO_LAST_PC] = pc;
      this.writeExtBits(UEXT.ROM_ADDR_BASE, 11, pc & 0x7ff);

      this.evalRomAll16();

      let instr = 0xf005;
      if (pc < 2048) {
        instr = this.readBits(net.romRootOut);
      } else if (pc >= 2048 && pc < 2304) {
        instr = io[IO_PROG_RAM_BASE + (pc - 2048)] & 0xffff;
      }
      io[IO_LAST_WORD] = instr;
      this.writeExtBits(UEXT.INSTR_BASE, 16, instr);

      const isLdrom = ((instr >>> 12) & 0xf) === 0xf && (instr & 0xf) === 6;
      io[IO_IS_LDROM] = isLdrom ? 1 : 0;
      if (isLdrom) {
        const r2 = this.readBits(net.regQ[2]);
        const r3 = this.readBits(net.regQ[3]);
        const addr12 = ((r2 & 0xf) << 8) | r3;
        io[IO_LDROM_ADDR] = addr12;
        if (addr12 < 2048) {
          this.writeExtBits(UEXT.ROM_ADDR_BASE, 11, addr12 & 0x7ff);
          this.evalRomAll16();
        }
        let romByte = 0x05;
        if (addr12 < 2048) {
          romByte = this.readBits(net.romRootOut.subarray(0, 8));
        } else if (addr12 >= 2048 && addr12 < 2304) {
          romByte = io[IO_PROG_RAM_BASE + (addr12 - 2048)] & 0xff;
        }
        this.writeExtBits(UEXT.ROM_IN_BASE, 8, romByte);
      }

      this.evalCpuComb();

      for (let i = 0; i < net.ramDecLevelNodes.length; i++) {
        this.evalA10(net.ramDecLevelNodes[i]);
      }

      const muxRel = net.ramMuxSliceLevelRelNodes;
      for (let bit = 0; bit < 8; bit++) {
        const sliceBase = net.ramMuxStart + bit * net.ramMuxSliceStride;
        for (let i = 0; i < muxRel.length; i++) {
          this.evalA10(sliceBase + muxRel[i]);
        }
      }

      const memAddr = this.readBits(net.memAddrWires);
      const doRead = this.state[net.memReadEnWire * 2] > 0.5;
      let memByte = 0;
      if (doRead) {
        if (memAddr < 240) {
          memByte = this.readBits(net.ramReadOut);
          io[IO_LAST_RAM_ADDR] = memAddr;
          io[IO_LAST_RAM_WRITE] = 0;
        } else if (memAddr === 0xf1) {
          const head = io[IO_RX_HEAD];
          const tail = io[IO_RX_TAIL];
          if (head !== tail) {
            memByte = io[IO_RX_RING_BASE + (head & IO_RX_RING_MASK)] & 0xff;
            io[IO_RX_HEAD] = (head + 1) >>> 0;
          }
        } else if (memAddr === 0xf2) {
          const hasRx = io[IO_RX_HEAD] !== io[IO_RX_TAIL] ? 1 : 0;
          memByte = hasRx | 2;
        }
      }
      this.writeExtBits(UEXT.MEM_IN_BASE, 8, memByte);

      this.evalCpuComb();

      const doWrite = this.state[net.memWriteEnWire * 2] > 0.5;
      if (doWrite) {
        const wAddr = this.readBits(net.memAddrWires);
        const wVal = this.readBits(net.memDataWires);
        if (wAddr < 240) {
          io[IO_LAST_RAM_ADDR] = wAddr;
          io[IO_LAST_RAM_WRITE] = 1;
        } else if (wAddr === 0xf0) {
          const tIdx = io[IO_TX_TAIL];
          io[IO_TX_RING_BASE + (tIdx & IO_TX_RING_MASK)] = wVal;
          io[IO_TX_TAIL] = (tIdx + 1) >>> 0;
          io[IO_TX_BYTE_THIS_CYCLE] = wVal & 0xff;
        } else if (wAddr === 0xf3) {
          io[IO_PROG_ADDR] = wVal & 0xff;
        } else if (wAddr === 0xf4) {
          io[IO_PROG_HI] = wVal & 0xff;
        } else if (wAddr === 0xf5) {
          const pa = io[IO_PROG_ADDR] & 0xff;
          io[IO_PROG_RAM_BASE + pa] = ((io[IO_PROG_HI] & 0xff) << 8) | (wVal & 0xff);
          io[IO_PROG_ADDR] = (pa + 1) & 0xff;
        }
      }

      // RAM SR latches
      for (let i = 0; i < net.ramLatches.length; i++) {
        const l = net.ramLatches[i];
        const d = this.state[l.dataWire * 2];
        const we = this.state[l.rowWe * 2];
        let yQ = this.state[l.q * 2];
        let yQb = this.state[l.qb * 2];
        for (let p = 0; p < 3; p++) {
          const ySm = (d + we) / 3.0 < 0.5 ? 1 : 0;
          const yRm = (ySm + we) / 3.0 < 0.5 ? 1 : 0;
          yQ = (ySm + yQb) / 3.0 < 0.5 ? 1 : 0;
          yQb = (yRm + yQ) / 3.0 < 0.5 ? 1 : 0;
        }
        const dBit = d > 0.5 ? 1 : 0;
        const pSmH = dBit / 3.0;
        const ySmH = pSmH < 0.5 ? 1 : 0;
        const pRmH = ySmH / 3.0;
        const yRmH = pRmH < 0.5 ? 1 : 0;
        const yQbPre = yQb > 0.5 ? 1 : 0;
        const pQH = (ySmH + yQbPre) / 3.0;
        const yQBit = pQH < 0.5 ? 1 : 0;
        const pQbH = (yRmH + yQBit) / 3.0;
        const yQbBit = pQbH < 0.5 ? 1 : 0;

        this.state[l.sm * 2] = ySmH;
        this.state[l.sm * 2 + 1] = pSmH;
        this.state[l.rm * 2] = yRmH;
        this.state[l.rm * 2 + 1] = pRmH;
        this.state[l.q * 2] = yQBit;
        this.state[l.q * 2 + 1] = pQH;
        this.state[l.qb * 2] = yQbBit;
        this.state[l.qb * 2 + 1] = pQbH;

        this.curJunc[l.sm - UEXT.COUNT] = dBit | (ySmH << 2);
        this.curJunc[l.rm - UEXT.COUNT] = ySmH | (yRmH << 2);
        this.curJunc[l.q - UEXT.COUNT] = ySmH | (yQbPre << 1) | (yQBit << 2);
        this.curJunc[l.qb - UEXT.COUNT] = yRmH | (yQBit << 1) | (yQbBit << 2);
      }

      // CPU 95 two-phase master-slave DFFs
      for (let ph = 0; ph < 4; ph++) {
        this.state[UEXT.PHI1 * 2] = ph === 0 ? 1 : 0;
        this.state[UEXT.PHI2 * 2] = ph === 2 ? 1 : 0;
        for (let i = 0; i < net.cpuLatches.length; i++) {
          const l = net.cpuLatches[i];
          for (let rp = 0; rp < 3; rp++) {
            this.evalA10(l.sm);
            this.evalA10(l.rm);
            this.evalA10(l.qm);
            this.evalA10(l.qmb);
            this.evalA10(l.ss);
            this.evalA10(l.rs);
            this.evalA10(l.q);
            this.evalA10(l.qb);
          }
        }
      }

      io[IO_CYCLES] = (io[IO_CYCLES] + 1) >>> 0;
      const r0 = this.readBits(net.regQ[0]);
      const r1 = this.readBits(net.regQ[1]);
      const r2 = this.readBits(net.regQ[2]);
      const r3 = this.readBits(net.regQ[3]);
      const pcAfter = this.readBits(net.pcQ);
      const z = this.state[net.flagZ * 2] > 0.5 ? 1 : 0;
      const c = this.state[net.flagC * 2] > 0.5 ? 1 : 0;
      const h = this.state[net.flagHalt * 2] > 0.5 ? 1 : 0;
      const s0 = this.readBits(net.stackQ[0]);
      const s1 = this.readBits(net.stackQ[1]);
      const s2 = this.readBits(net.stackQ[2]);
      const s3 = this.readBits(net.stackQ[3]);

      io[IO_REGS_PACKED] = (r0 | (r1 << 8) | (r2 << 16) | (r3 << 24)) >>> 0;
      io[IO_FLAGS_PC] = (pcAfter | (z << 12) | (c << 13) | (h << 14)) >>> 0;
      io[IO_STACK_01] = (s0 | (s1 << 16)) >>> 0;
      io[IO_STACK_23] = (s2 | (s3 << 16)) >>> 0;
      io[IO_HALT] = h;
    }

    // Pack all 180,737 junctions into 22,593 u32 words + Theorem A10 audit
    const jBase = cycSlot * AQTRACE_JUNCTION_WORDS_PER_CYCLE;
    for (let w = 0; w < AQTRACE_JUNCTION_WORDS_PER_CYCLE; w++) {
      let packed = 0;
      for (let k = 0; k < 8; k++) {
        const j = w * 8 + k;
        if (j < AQTRACE_JUNCTION_COUNT) {
          const code = this.curJunc[j] & 7;
          const a = code & 1;
          const b = (code >>> 1) & 1;
          const y = (code >>> 2) & 1;
          const expY = (a + b) / 3.0 < net.theta[UEXT.COUNT + j] ? 1 : 0;
          if (y !== expY) {
            io[IO_A10_MISMATCHES] = 1;
          }
          packed |= code << (k * 4);
        }
      }
      junctionWordsOut[jBase + w] = packed >>> 0;
    }

    const readRamByte = (addr: number): number => {
      let v = 0;
      for (let b = 0; b < 8; b++) {
        if (this.state[net.ramQ[addr * 8 + b] * 2] > 0.5) v |= 1 << b;
      }
      return v;
    };
    const fibA = readRamByte(0x48);
    const fibB = readRamByte(0x49);
    const fibN = readRamByte(0x4a);

    const mBase = cycSlot * AQTRACE_CYCLE_META_WORDS;
    cycleMetaOut[mBase + 0] = io[IO_CYCLES] > 0 ? io[IO_CYCLES] - 1 : 0;
    cycleMetaOut[mBase + 1] = io[IO_LAST_PC];
    cycleMetaOut[mBase + 2] = io[IO_LAST_WORD];
    cycleMetaOut[mBase + 3] = io[IO_REGS_PACKED];
    cycleMetaOut[mBase + 4] = io[IO_FLAGS_PC];
    cycleMetaOut[mBase + 5] = io[IO_STACK_01];
    cycleMetaOut[mBase + 6] = io[IO_STACK_23];
    cycleMetaOut[mBase + 7] = io[IO_LAST_RAM_ADDR];
    cycleMetaOut[mBase + 8] = io[IO_LAST_RAM_WRITE];
    cycleMetaOut[mBase + 9] = io[IO_TX_TAIL];
    cycleMetaOut[mBase + 10] = (fibA | (fibB << 8) | (fibN << 16)) >>> 0;
    cycleMetaOut[mBase + 11] = io[IO_IS_LDROM];
    cycleMetaOut[mBase + 12] = io[IO_LDROM_ADDR];
    cycleMetaOut[mBase + 13] = io[IO_TX_BYTE_THIS_CYCLE];
    cycleMetaOut[mBase + 14] = 0;
    cycleMetaOut[mBase + 15] = 0;
  }

  async stepChunk(cycles: number): Promise<{ junctionWords: Uint32Array; cycleMeta: Uint32Array }> {
    const junctionWords = new Uint32Array(cycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
    const cycleMeta = new Uint32Array(cycles * AQTRACE_CYCLE_META_WORDS);
    for (let c = 0; c < cycles; c++) {
      this.stepOneCycle(junctionWords, cycleMeta, c);
    }
    return { junctionWords, cycleMeta };
  }

  async readA10MismatchCount(): Promise<number> {
    return this.io[IO_A10_MISMATCHES];
  }

  dispose(): void {
    // Nothing to release on CPU
  }
}

// ============================================================================
// End-to-End AQ-8R Fibonacci GPU Trace Recorder
// ============================================================================

export async function recordAqFibTrace(params: {
  gpuCtx: WebGpuContext | null;
  backend: Aq8rArrayBackend;
  romWords: Uint16Array;
  fibN: number;
  cycles: number;
  expectedOutput: string;
  formatMonitorOutput: (rawTx: string, cmdLine: string) => string;
  machineIndex?: number;
  sampleCount?: number;
  download?: boolean;
  signal?: AbortSignal;
  waitWhileHidden?: (signal?: AbortSignal) => Promise<void>;
}): Promise<AqTraceRecordResult> {
  const t0 = performance.now();
  const M = params.backend.machineCount;
  const machineIndex = Math.max(0, Math.min(M - 1, Math.floor(params.machineIndex ?? 0)));
  const requestedSample = Math.max(1, Math.min(M, Math.floor(params.sampleCount ?? 256)));
  const sampleIndices = selectSampleIndices(M, machineIndex, requestedSample);
  const S = sampleIndices.length;
  const totalCycles = params.cycles;
  const cmdLine = `fib ${params.fibN}`;
  const rxBytes = encodeAscii(`${cmdLine}\n`);

  const useWebGpu = params.gpuCtx !== null && params.backend.kind === 'webgpu';
  const unifiedRunner: UnifiedTraceRunner = useWebGpu
    ? new WebGpuUnifiedTraceRunner(params.gpuCtx!, TRACE_CHUNK_CYCLES)
    : new CpuUnifiedTraceRunner();

  const junctionWords = new Uint32Array(totalCycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
  const cycleMeta = new Uint32Array(totalCycles * AQTRACE_CYCLE_META_WORDS);
  const sampleStates = new Uint32Array(totalCycles * S * AQTRACE_SAMPLE_WORDS);

  let tracedMachineCycleDisagreements = 0;
  let theoremA10Mismatches = 0;

  try {
    params.backend.resetSharedRom(params.romWords);
    params.backend.enqueueRxAll(rxBytes);
    unifiedRunner.reset(params.romWords, rxBytes);

    let done = 0;
    while (done < totalCycles) {
      throwIfAborted(params.signal);
      if (params.waitWhileHidden) {
        await params.waitWhileHidden(params.signal);
      }
      const chunk = Math.min(TRACE_CHUNK_CYCLES, totalCycles - done);
      const arrayChunk = await params.backend.stepCyclesWithSampleTrace(
        chunk,
        sampleIndices,
        params.signal
      );
      throwIfAborted(params.signal);
      const unifiedChunk = await unifiedRunner.stepChunk(chunk);

      junctionWords.set(
        unifiedChunk.junctionWords,
        done * AQTRACE_JUNCTION_WORDS_PER_CYCLE
      );
      cycleMeta.set(unifiedChunk.cycleMeta, done * AQTRACE_CYCLE_META_WORDS);
      sampleStates.set(arrayChunk, done * S * AQTRACE_SAMPLE_WORDS);

      // Verify exact cycle-by-cycle parity between unified 180,737-junction runner
      // and machineIndex (slot 0) from the full M-machine bit-sliced array
      for (let c = 0; c < chunk; c++) {
        const mOff = c * AQTRACE_CYCLE_META_WORDS;
        const sOff = c * S * AQTRACE_SAMPLE_WORDS; // slot 0 === machineIndex

        const uRegs = unifiedChunk.cycleMeta[mOff + 3];
        const uFlagsPc = unifiedChunk.cycleMeta[mOff + 4];
        const uTxTail = unifiedChunk.cycleMeta[mOff + 9] & 0xffff;
        const uFib = unifiedChunk.cycleMeta[mOff + 10] & 0xffffff;
        const uPc = uFlagsPc & 0xfff;
        const uFlags = (uFlagsPc >>> 12) & 0x7;

        const aRegs = arrayChunk[sOff + 0];
        const aFibFlags = arrayChunk[sOff + 1];
        const aPcTx = arrayChunk[sOff + 2];
        const aFib = aFibFlags & 0xffffff;
        const aFlags = (aFibFlags >>> 24) & 0x7;
        const aPc = aPcTx & 0xffff;
        const aTxTail = (aPcTx >>> 16) & 0xffff;

        if (
          uRegs !== aRegs ||
          uFib !== aFib ||
          uFlags !== aFlags ||
          uPc !== aPc ||
          uTxTail !== aTxTail
        ) {
          tracedMachineCycleDisagreements++;
        }
      }

      done += chunk;
      if (done < totalCycles) {
        await nextFrameYield();
      }
    }

    theoremA10Mismatches = await unifiedRunner.readA10MismatchCount();
  } finally {
    unifiedRunner.dispose();
  }

  const allRaw = await params.backend.readAllTxStrings();
  let matchedCount = 0;
  for (let m = 0; m < allRaw.length; m++) {
    if (params.formatMonitorOutput(allRaw[m], cmdLine) === params.expectedOutput) {
      matchedCount++;
    }
  }

  const now = new Date();
  const recordedAtUtc = now.toISOString();
  const utcCompact = recordedAtUtc.replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const filename = `aq-trace-fib${params.fibN}-m${machineIndex}-s${S}-${utcCompact}.aqtrace.gz`;

  const net = UNIFIED_AQ8R_NETLIST;
  const { raw, header } = encodeAqTraceBinary(
    {
      format: AQTRACE_MAGIC,
      version: AQTRACE_VERSION,
      command: cmdLine,
      fibN: params.fibN,
      recordedAtUtc,
      backend: useWebGpu ? 'webgpu' : 'cpu',
      adapterName: params.backend.adapterName,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent || '' : '',
      machineCount: M,
      machineIndex,
      sampleCount: S,
      cycles: totalCycles,
      junctionCount: AQTRACE_JUNCTION_COUNT,
      junctionWordsPerCycle: AQTRACE_JUNCTION_WORDS_PER_CYCLE,
      cycleMetaWordsPerCycle: AQTRACE_CYCLE_META_WORDS,
      sampleWordsPerMachine: AQTRACE_SAMPLE_WORDS,
      txOutput: params.expectedOutput,
      exactness: {
        allMachinesMatched: matchedCount === M,
        matchedCount,
        machineCount: M,
        tracedMachineCycleDisagreements,
        theoremA10Mismatches,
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
    },
    junctionWords,
    cycleMeta,
    sampleIndices,
    sampleStates
  );

  const [uncompressedSha256, compressedData] = await Promise.all([
    sha256Hex(raw),
    gzipCompress(raw),
  ]);
  const sha256 = await sha256Hex(compressedData);
  const elapsedMs = Number((performance.now() - t0).toFixed(2));
  const downloaded =
    params.download !== false ? triggerBrowserDownload(compressedData, filename) : false;

  return {
    filename,
    header,
    uncompressedBytes: raw.byteLength,
    compressedBytes: compressedData.byteLength,
    uncompressedSha256,
    sha256,
    elapsedMs,
    downloaded,
    compressedData,
  };
}
