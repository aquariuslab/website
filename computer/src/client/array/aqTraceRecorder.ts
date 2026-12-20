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
import { loadSoftspaceCoreWasm, type SoftspaceCore } from '../runtime/engine/softspaceCoreWasm';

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

const SHARED_TEXT_ENCODER = new TextEncoder();
const SHARED_TEXT_DECODER = new TextDecoder();
const HEX_BYTE_LUT: readonly string[] = Array.from({ length: 256 }, (_, i) =>
  i.toString(16).padStart(2, '0')
);
const AQTRACE_MAGIC_BYTES = new Uint8Array([0x41, 0x51, 0x54, 0x52, 0x41, 0x43, 0x45, 0x31]); // "AQTRACE1"
const LINEAR_HEADER_HEADROOM_BYTES = 4096;

function toArrayBufferView(data: Uint8Array): Uint8Array<ArrayBuffer> {
  if (data.buffer instanceof ArrayBuffer) {
    return data as Uint8Array<ArrayBuffer>;
  }
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy;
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
 * Precomputes integer Theorem A10 sum thresholds (`0..3`) for every signal in `theta`
 * such that `(a + b) / 3.0 < theta[i]` is mathematically equivalent to `(a + b) < thresh[i]`
 * for all binary inputs `a, b in {0, 1}` and all IEEE-754 float32 thresholds.
 */
export function precomputeA10Thresholds(theta: Float32Array, out?: Uint8Array): Uint8Array {
  const n = theta.length;
  const dst = out && out.length >= n ? out : new Uint8Array(n);
  const oneThird = 1.0 / 3.0;
  const twoThirds = 2.0 / 3.0;
  for (let i = 0; i < n; i++) {
    const th = theta[i];
    dst[i] = (0.0 < th ? 1 : 0) + (oneThird < th ? 1 : 0) + (twoThirds < th ? 1 : 0);
  }
  return dst;
}

/**
 * Pure linear-memory 8-wide unrolled junction packer + Theorem A10 auditor over
 * flat `Uint8Array` / `Uint32Array` buffers (zero float division, zero per-junction objects).
 * Returns `0` when all audited junctions satisfy Theorem A10, or `1` on any mismatch.
 */
export function packJunctionsLinearRange(
  curJunc: Uint8Array,
  thresh: Uint8Array,
  outWords: Uint32Array,
  outWordOffset: number,
  startWord: number,
  endWord: number
): number {
  const uextOff = UEXT.COUNT;
  const fullEnd = Math.min(endWord, AQTRACE_JUNCTION_COUNT >>> 3);
  let bad = 0;

  for (let w = startWord; w < fullEnd; w++) {
    const j = w << 3;
    const t = j + uextOff;

    const c0 = curJunc[j] & 7;
    const c1 = curJunc[j + 1] & 7;
    const c2 = curJunc[j + 2] & 7;
    const c3 = curJunc[j + 3] & 7;
    const c4 = curJunc[j + 4] & 7;
    const c5 = curJunc[j + 5] & 7;
    const c6 = curJunc[j + 6] & 7;
    const c7 = curJunc[j + 7] & 7;

    bad |=
      ((c0 >>> 2) ^ ((c0 & 1) + ((c0 >>> 1) & 1) < thresh[t] ? 1 : 0)) |
      ((c1 >>> 2) ^ ((c1 & 1) + ((c1 >>> 1) & 1) < thresh[t + 1] ? 1 : 0)) |
      ((c2 >>> 2) ^ ((c2 & 1) + ((c2 >>> 1) & 1) < thresh[t + 2] ? 1 : 0)) |
      ((c3 >>> 2) ^ ((c3 & 1) + ((c3 >>> 1) & 1) < thresh[t + 3] ? 1 : 0)) |
      ((c4 >>> 2) ^ ((c4 & 1) + ((c4 >>> 1) & 1) < thresh[t + 4] ? 1 : 0)) |
      ((c5 >>> 2) ^ ((c5 & 1) + ((c5 >>> 1) & 1) < thresh[t + 5] ? 1 : 0)) |
      ((c6 >>> 2) ^ ((c6 & 1) + ((c6 >>> 1) & 1) < thresh[t + 6] ? 1 : 0)) |
      ((c7 >>> 2) ^ ((c7 & 1) + ((c7 >>> 1) & 1) < thresh[t + 7] ? 1 : 0));

    outWords[outWordOffset + w] =
      (c0 |
        (c1 << 4) |
        (c2 << 8) |
        (c3 << 12) |
        (c4 << 16) |
        (c5 << 20) |
        (c6 << 24) |
        (c7 << 28)) >>>
      0;
  }

  for (let w = Math.max(startWord, fullEnd); w < endWord; w++) {
    let packed = 0;
    const jBase = w << 3;
    for (let k = 0; k < 8; k++) {
      const j = jBase + k;
      if (j < AQTRACE_JUNCTION_COUNT) {
        const c = curJunc[j] & 7;
        bad |= (c >>> 2) ^ ((c & 1) + ((c >>> 1) & 1) < thresh[uextOff + j] ? 1 : 0);
        packed |= c << (k << 2);
      }
    }
    outWords[outWordOffset + w] = packed >>> 0;
  }

  return bad & 1;
}

/**
 * Packs all 180,737 junctions into 22,593 `u32` nibble words and audits every junction
 * against Theorem A10 in one linear pass over flat typed arrays.
 */
export function packJunctionsLinear(
  curJunc: Uint8Array,
  thresh: Uint8Array,
  outWords: Uint32Array,
  outWordOffset = 0
): number {
  return packJunctionsLinearRange(
    curJunc,
    thresh,
    outWords,
    outWordOffset,
    0,
    AQTRACE_JUNCTION_WORDS_PER_CYCLE
  );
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
  const out = new Uint32Array(S);
  out[0] = m0;
  if (S === 1) {
    return out;
  }

  const useFlatBitmap = M <= 65536;
  const usedFlat = useFlatBitmap ? new Uint8Array(M) : null;
  const usedSet = useFlatBitmap ? null : new Set<number>();
  const markUsed = (idx: number): void => {
    if (usedFlat) usedFlat[idx] = 1;
    else usedSet!.add(idx);
  };
  const isUsed = (idx: number): boolean => (usedFlat ? usedFlat[idx] !== 0 : usedSet!.has(idx));

  markUsed(m0);
  let count = 1;

  const lastM = M - 1;
  const needLast = !isUsed(lastM);
  const interiorTarget = needLast ? S - 2 : S - 1;

  if (interiorTarget > 0) {
    for (let k = 1; k <= interiorTarget; k++) {
      let cand = Math.round((k * (M - 1)) / (interiorTarget + 1));
      if (cand >= M) cand = M - 1;
      if (cand < 0) cand = 0;
      // Resolve collision deterministically by scanning forward then backward
      if (isUsed(cand) || (needLast && cand === lastM)) {
        let found = -1;
        for (let d = 1; d < M; d++) {
          if (cand + d < M && !isUsed(cand + d) && !(needLast && cand + d === lastM)) {
            found = cand + d;
            break;
          }
          if (cand - d >= 0 && !isUsed(cand - d) && !(needLast && cand - d === lastM)) {
            found = cand - d;
            break;
          }
        }
        if (found >= 0) cand = found;
      }
      if (!isUsed(cand) && !(needLast && cand === lastM)) {
        out[count++] = cand;
        markUsed(cand);
      }
    }
  }

  if (needLast) {
    out[count++] = lastM;
    markUsed(lastM);
  }

  // Fill any remaining slots deterministically if rounding left gaps
  for (let m = 0; count < S && m < M; m++) {
    if (!isUsed(m)) {
      out[count++] = m;
      markUsed(m);
    }
  }

  return out;
}

function buildConvergedTraceHeader(
  headerWithoutSections: Omit<AqTraceHeader, 'sections'>,
  junctionStatesBytes: number,
  cycleMetaBytes: number,
  sampleIndicesBytes: number,
  sampleStatesBytes: number
): { header: AqTraceHeader; hdrBytes: Uint8Array } {
  // Estimate initial byte length from static prefix + section bytes (converges in 1 pass in almost all cases)
  let jOff = 1024;
  let hdrObj!: AqTraceHeader;
  let hdrBytes!: Uint8Array;

  for (let pass = 0; pass < 4; pass++) {
    const mOff = jOff + junctionStatesBytes;
    const iOff = mOff + cycleMetaBytes;
    const sOff = iOff + sampleIndicesBytes;
    hdrObj = {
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
    hdrBytes = SHARED_TEXT_ENCODER.encode(JSON.stringify(hdrObj));
    const nextJOff = align4(12 + hdrBytes.byteLength);
    if (nextJOff === jOff) break;
    jOff = nextJOff;
  }

  return { header: hdrObj, hdrBytes };
}

function writeTraceHeaderPrefix(dst: Uint8Array, hdrBytes: Uint8Array, jOff: number): void {
  dst.set(AQTRACE_MAGIC_BYTES, 0);
  const view = new DataView(dst.buffer, dst.byteOffset, 12);
  view.setUint32(8, hdrBytes.byteLength, true);
  dst.set(hdrBytes, 12);
  if (jOff > 12 + hdrBytes.byteLength) {
    dst.fill(0, 12 + hdrBytes.byteLength, jOff);
  }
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

  const { header: hdrObj, hdrBytes } = buildConvergedTraceHeader(
    headerWithoutSections,
    junctionStatesBytes,
    cycleMetaBytes,
    sampleIndicesBytes,
    sampleStatesBytes
  );

  const sec = hdrObj.sections;
  const totalBytes = sec.sampleStatesOffset + sec.sampleStatesBytes;
  const raw = new Uint8Array(totalBytes);
  writeTraceHeaderPrefix(raw, hdrBytes, sec.junctionStatesOffset);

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
  let magicOk = true;
  for (let i = 0; i < 8; i++) {
    if (raw[i] !== AQTRACE_MAGIC_BYTES[i]) {
      magicOk = false;
      break;
    }
  }
  if (!magicOk) {
    const magic = SHARED_TEXT_DECODER.decode(raw.subarray(0, 8));
    throw new Error(`Invalid AQTRACE1 magic: ${magic}`);
  }
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const hdrLen = view.getUint32(8, true);
  const header = JSON.parse(
    SHARED_TEXT_DECODER.decode(raw.subarray(12, 12 + hdrLen))
  ) as AqTraceHeader;
  const sec = header.sections;

  const copyU32 = (off: number, bytes: number): Uint32Array => {
    const out = new Uint32Array(bytes >>> 2);
    new Uint8Array(out.buffer).set(raw.subarray(off, off + bytes));
    return out;
  };

  return {
    header,
    junctionWords: copyU32(sec.junctionStatesOffset, sec.junctionStatesBytes),
    cycleMeta: copyU32(sec.cycleMetaOffset, sec.cycleMetaBytes),
    sampleIndices: copyU32(sec.sampleIndicesOffset, sec.sampleIndicesBytes),
    sampleStates: copyU32(sec.sampleStatesOffset, sec.sampleStatesBytes),
  };
}

const AQSPN2_MAGIC = new Uint8Array([0x41, 0x51, 0x53, 0x50, 0x4e, 0x32, 0x30, 0x31]); // "AQSPN201"
const AQSPN2_HEADER_BYTES = 28;
const AQSPN2_SIP_KEY = new Uint8Array([
  0x61, 0x71, 0x74, 0x72, 0x61, 0x63, 0x65, 0x31,
  0x73, 0x70, 0x61, 0x72, 0x73, 0x65, 0x6e, 0x32,
]);
const AQSPN2_ARX_K0 = 0x5350415253454e32n;
const AQSPN2_ARX_K1 = 0x4151545241434531n;
const AQSPN2_DEFAULT_STRIDE = 65536;

let cachedTraceWasmCore: Promise<SoftspaceCore> | null = null;

async function getTraceWasmCore(): Promise<SoftspaceCore> {
  if (!cachedTraceWasmCore) {
    cachedTraceWasmCore = loadSoftspaceCoreWasm().catch((err) => {
      cachedTraceWasmCore = null;
      throw err;
    });
  }
  return cachedTraceWasmCore;
}

function detectSparseFramePlan(data: Uint8Array): {
  prefixLen: number;
  frameRawLen: number;
  frameCount: number;
  suffixLen: number;
} {
  const origLen = data.byteLength;
  if (origLen >= 16) {
    let isAqTrace = true;
    for (let i = 0; i < 8; i++) {
      if (data[i] !== AQTRACE_MAGIC_BYTES[i]) {
        isAqTrace = false;
        break;
      }
    }
    if (isAqTrace) {
      try {
        const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
        const hdrLen = view.getUint32(8, true);
        if (12 + hdrLen <= origLen) {
          const hdr = JSON.parse(
            SHARED_TEXT_DECODER.decode(data.subarray(12, 12 + hdrLen))
          ) as AqTraceHeader;
          const jOff = hdr.sections?.junctionStatesOffset ?? 0;
          const jBytes = hdr.sections?.junctionStatesBytes ?? 0;
          const cycles = hdr.cycles ?? 0;
          const stride = (hdr.junctionWordsPerCycle ?? 0) * 4;
          if (
            cycles > 0 &&
            stride > 0 &&
            stride <= 524288 &&
            jBytes === cycles * stride &&
            jOff + jBytes <= origLen
          ) {
            return {
              prefixLen: jOff,
              frameRawLen: stride,
              frameCount: cycles,
              suffixLen: origLen - (jOff + jBytes),
            };
          }
        }
      } catch {
        // fall through to uniform 64 KiB sparse slabs
      }
    }
  }
  const stride = Math.min(Math.max(origLen, 16), AQSPN2_DEFAULT_STRIDE);
  const frameCount = origLen === 0 ? 0 : Math.ceil(origLen / stride);
  return { prefixLen: 0, frameRawLen: stride, frameCount, suffixLen: 0 };
}

const AQSPN2_MAX_DICT = 512;
const AQSPN2_MAX_CARRIERS = 65535;

function carrier16Key(slab: Uint8Array, off: number): string {
  return String.fromCharCode(
    slab[off] | (slab[off + 1] << 8),
    slab[off + 2] | (slab[off + 3] << 8),
    slab[off + 4] | (slab[off + 5] << 8),
    slab[off + 6] | (slab[off + 7] << 8),
    slab[off + 8] | (slab[off + 9] << 8),
    slab[off + 10] | (slab[off + 11] << 8),
    slab[off + 12] | (slab[off + 13] << 8),
    slab[off + 14] | (slab[off + 15] << 8),
  );
}

function frameProbeKey(core: SoftspaceCore, slab: Uint8Array, chunkLen: number): string {
  const probeLen = Math.min(4096, chunkLen);
  const probeOff = chunkLen > probeLen ? (chunkLen >>> 1) - (probeLen >>> 1) : 0;
  const tag = core.siphash24_128(slab.subarray(probeOff, probeOff + probeLen), AQSPN2_SIP_KEY);
  let k = '';
  for (let i = 0; i < 16; i++) k += HEX_BYTE_LUT[tag[i]];
  return k;
}

function encodeSparseSection(
  core: SoftspaceCore,
  src: Uint8Array,
  srcOff: number,
  totalBytes: number,
  frameRawLen: number,
  frameCount: number,
  waveEnvInit: Uint8Array,
  outChunks: Uint8Array[],
): Uint8Array {
  let waveEnv = waveEnvInit;
  const slabBytes = (frameRawLen + 15) & ~15;
  const carrierCountPerSlab = slabBytes >>> 4;
  const vacuumSlab = new Uint8Array(slabBytes);
  const curSlab = new Uint8Array(slabBytes);
  const dictSlabs: Uint8Array[] = [];
  const keyToSlot = new Map<string, number>();
  const carrierMap = new Map<string, number>();
  const carrierBytesList: Uint8Array[] = [];
  const sectionFrames: Uint8Array[] = [];
  let lastSlot = -1;

  for (let i = 0; i < frameCount; i++) {
    const start = srcOff + i * frameRawLen;
    const end = Math.min(srcOff + totalBytes, start + frameRawLen);
    const chunkLen = end - start;
    curSlab.fill(0);
    curSlab.set(src.subarray(start, end), 0);

    const key = frameProbeKey(core, curSlab, chunkLen);
    const matchedSlot = keyToSlot.get(key);
    const refSlot = matchedSlot !== undefined ? matchedSlot : lastSlot;
    const baseSlab = refSlot >= 0 ? dictSlabs[refSlot] : vacuumSlab;
    const shouldStore = matchedSlot === undefined && dictSlabs.length < AQSPN2_MAX_DICT;
    const storeFlag = shouldStore ? 0x80 : 0;

    const packed = core.tunnelN2Pack(
      baseSlab,
      curSlab,
      BigInt(i),
      i & 0xffff,
      waveEnv,
      AQSPN2_SIP_KEY,
      AQSPN2_ARX_K0,
      AQSPN2_ARX_K1,
    );
    const paletteBudgetBytes = carrierCountPerSlab * 2;
    if (packed !== null && packed.packet.byteLength < Math.min(chunkLen, paletteBudgetBytes)) {
      waveEnv = packed.nextWaveEnv;
      const rec = new Uint8Array(7 + packed.packet.byteLength);
      rec[0] = storeFlag | 1;
      const rdv = new DataView(rec.buffer);
      rdv.setInt16(1, refSlot, true);
      rdv.setUint32(3, packed.packet.byteLength, true);
      rec.set(packed.packet, 7);
      sectionFrames.push(rec);
    } else if (
      paletteBudgetBytes < chunkLen &&
      carrierBytesList.length + carrierCountPerSlab <= AQSPN2_MAX_CARRIERS
    ) {
      const rec = new Uint8Array(7 + paletteBudgetBytes);
      rec[0] = storeFlag | 2;
      const rdv = new DataView(rec.buffer);
      rdv.setInt16(1, -1, true);
      rdv.setUint32(3, paletteBudgetBytes, true);
      for (let c = 0; c < carrierCountPerSlab; c++) {
        const off = c << 4;
        const ck = carrier16Key(curSlab, off);
        let cid = carrierMap.get(ck);
        if (cid === undefined) {
          cid = carrierBytesList.length;
          carrierMap.set(ck, cid);
          carrierBytesList.push(curSlab.slice(off, off + 16));
        }
        rdv.setUint16(7 + c * 2, cid, true);
      }
      sectionFrames.push(rec);
    } else if (packed !== null && packed.packet.byteLength < chunkLen) {
      waveEnv = packed.nextWaveEnv;
      const rec = new Uint8Array(7 + packed.packet.byteLength);
      rec[0] = storeFlag | 1;
      const rdv = new DataView(rec.buffer);
      rdv.setInt16(1, refSlot, true);
      rdv.setUint32(3, packed.packet.byteLength, true);
      rec.set(packed.packet, 7);
      sectionFrames.push(rec);
    } else {
      const rec = new Uint8Array(7 + chunkLen);
      rec[0] = storeFlag | 0;
      const rdv = new DataView(rec.buffer);
      rdv.setInt16(1, -1, true);
      rdv.setUint32(3, chunkLen, true);
      rec.set(src.subarray(start, end), 7);
      sectionFrames.push(rec);
    }

    if (shouldStore) {
      const slot = dictSlabs.length;
      dictSlabs.push(curSlab.slice());
      keyToSlot.set(key, slot);
      lastSlot = slot;
    } else if (matchedSlot !== undefined) {
      lastSlot = matchedSlot;
    }
  }

  // Emit sealed 16-byte carrier palette table for this section
  const paletteBytes = new Uint8Array(carrierBytesList.length * 16);
  for (let i = 0; i < carrierBytesList.length; i++) {
    paletteBytes.set(carrierBytesList[i], i * 16);
  }
  const paletteTag = core.siphash24_128(paletteBytes, AQSPN2_SIP_KEY);
  const paletteHdr = new Uint8Array(20);
  new DataView(paletteHdr.buffer).setUint32(0, carrierBytesList.length >>> 0, true);
  paletteHdr.set(paletteTag, 4);
  outChunks.push(paletteHdr);
  if (paletteBytes.byteLength > 0) {
    outChunks.push(paletteBytes);
  }
  for (let i = 0; i < sectionFrames.length; i++) {
    outChunks.push(sectionFrames[i]);
  }
  return waveEnv;
}

function decodeSparseSection(
  core: SoftspaceCore,
  data: Uint8Array,
  cursor: number,
  out: Uint8Array,
  dstOff: number,
  totalBytes: number,
  frameRawLen: number,
  frameCount: number,
): number {
  const slabBytes = (frameRawLen + 15) & ~15;
  const carrierCountPerSlab = slabBytes >>> 4;
  const workSlab = new Uint8Array(slabBytes);
  const dictSlabs: Uint8Array[] = [];
  const dv = new DataView(data.buffer, data.byteOffset, data.byteLength);

  if (cursor + 20 > data.byteLength) {
    throw new Error('AQSPN201 truncated carrier palette header');
  }
  const paletteCount = dv.getUint32(cursor, true);
  const expectedTag = data.subarray(cursor + 4, cursor + 20);
  cursor += 20;
  const paletteByteLen = paletteCount * 16;
  if (cursor + paletteByteLen > data.byteLength) {
    throw new Error('AQSPN201 truncated carrier palette body');
  }
  const paletteBytes = data.subarray(cursor, cursor + paletteByteLen);
  cursor += paletteByteLen;
  const actualTag = core.siphash24_128(paletteBytes, AQSPN2_SIP_KEY);
  for (let b = 0; b < 16; b++) {
    if (actualTag[b] !== expectedTag[b]) {
      throw new Error('AQSPN201 carrier palette SipHash-2-4 verification failed');
    }
  }

  for (let i = 0; i < frameCount; i++) {
    if (cursor + 7 > data.byteLength) {
      throw new Error('AQSPN201 truncated sparse frame header');
    }
    const tagByte = data[cursor];
    const shouldStore = (tagByte & 0x80) !== 0;
    const kind = tagByte & 0x7f;
    const refSlot = dv.getInt16(cursor + 1, true);
    const len = dv.getUint32(cursor + 3, true);
    cursor += 7;
    if (cursor + len > data.byteLength) {
      throw new Error('AQSPN201 truncated sparse frame payload');
    }
    const start = dstOff + i * frameRawLen;
    const chunkLen = Math.min(dstOff + totalBytes, start + frameRawLen) - start;
    if (kind === 1) {
      if (refSlot >= 0) {
        if (refSlot >= dictSlabs.length) {
          throw new Error(`AQSPN201 invalid refSlot ${refSlot} at frame ${i}`);
        }
        workSlab.set(dictSlabs[refSlot], 0);
      } else {
        workSlab.fill(0);
      }
      const pkt = data.subarray(cursor, cursor + len);
      const res = core.tunnelN2Apply(
        pkt,
        workSlab,
        AQSPN2_SIP_KEY,
        AQSPN2_ARX_K0,
        AQSPN2_ARX_K1,
      );
      if (!res.ok) {
        throw new Error(`AQSPN201 native wasm N2 delta verification failed at frame ${i}`);
      }
      out.set(workSlab.subarray(0, chunkLen), start);
    } else if (kind === 2) {
      if (len !== carrierCountPerSlab * 2) {
        throw new Error(`AQSPN201 palette frame length mismatch at frame ${i}`);
      }
      for (let c = 0; c < carrierCountPerSlab; c++) {
        const cid = dv.getUint16(cursor + c * 2, true);
        if (cid >= paletteCount) {
          throw new Error(`AQSPN201 out-of-range carrier id ${cid} at frame ${i}`);
        }
        const pOff = cid * 16;
        workSlab.set(paletteBytes.subarray(pOff, pOff + 16), c << 4);
      }
      out.set(workSlab.subarray(0, chunkLen), start);
    } else if (kind === 0) {
      if (len !== chunkLen) {
        throw new Error(`AQSPN201 raw frame length mismatch at frame ${i}`);
      }
      const rawSlice = data.subarray(cursor, cursor + len);
      workSlab.fill(0);
      workSlab.set(rawSlice, 0);
      out.set(rawSlice, start);
    } else {
      throw new Error(`AQSPN201 invalid frame tag ${kind}`);
    }
    if (shouldStore) {
      dictSlabs.push(workSlab.slice());
    }
    cursor += len;
  }
  return cursor;
}

/**
 * Packs a trace snapshot into sealed native `softspace_core.wasm` N2 sparse XOR deltas
 * (zero host CompressionStream / DecompressionStream).
 */
export async function gzipCompress(data: Uint8Array): Promise<Uint8Array> {
  const core = await getTraceWasmCore();
  const waveEnv = core.hwm1Sl2Init(
    {
      signedEpoch: 0,
      sl2Q: 1,
      sl2P: 0,
      sl2A: 1,
      sl2B: 0,
      sl2C: 0,
      sl2D: 1,
      policyU64: 1n,
      waveId: 0x415153504e323031n,
    },
    AQSPN2_SIP_KEY,
    AQSPN2_ARX_K0,
    AQSPN2_ARX_K1,
  );
  if (!waveEnv) {
    throw new Error('softspace_core.wasm failed to initialize HWM1-SL2 wave envelope');
  }
  const plan = detectSparseFramePlan(data);
  const header = new Uint8Array(AQSPN2_HEADER_BYTES);
  header.set(AQSPN2_MAGIC, 0);
  const hdv = new DataView(header.buffer);
  hdv.setUint32(8, data.byteLength >>> 0, true);
  hdv.setUint32(12, plan.prefixLen >>> 0, true);
  hdv.setUint32(16, plan.frameRawLen >>> 0, true);
  hdv.setUint32(20, plan.frameCount >>> 0, true);
  hdv.setUint32(24, plan.suffixLen >>> 0, true);

  const chunks: Uint8Array[] = [header];
  if (plan.prefixLen > 0) {
    chunks.push(data.subarray(0, plan.prefixLen));
  }
  const frameBytes = data.byteLength - plan.prefixLen - plan.suffixLen;
  const nextEnv = encodeSparseSection(
    core,
    data,
    plan.prefixLen,
    frameBytes,
    plan.frameRawLen,
    plan.frameCount,
    waveEnv,
    chunks,
  );
  if (plan.suffixLen > 0) {
    const suffixOff = plan.prefixLen + frameBytes;
    const suffixStride = Math.min(plan.suffixLen, AQSPN2_DEFAULT_STRIDE);
    const suffixCount = Math.ceil(plan.suffixLen / suffixStride);
    encodeSparseSection(
      core,
      data,
      suffixOff,
      plan.suffixLen,
      suffixStride,
      suffixCount,
      nextEnv,
      chunks,
    );
  }
  let total = 0;
  for (let i = 0; i < chunks.length; i++) total += chunks[i].byteLength;
  const out = new Uint8Array(total);
  let off = 0;
  for (let i = 0; i < chunks.length; i++) {
    out.set(chunks[i], off);
    off += chunks[i].byteLength;
  }
  return out;
}

/**
 * Unpacks and cryptographically verifies a native `softspace_core.wasm` N2 sparse delta archive.
 */
export async function gzipDecompress(data: Uint8Array): Promise<Uint8Array> {
  if (data.byteLength < AQSPN2_HEADER_BYTES) {
    throw new Error('AQSPN201 archive too short');
  }
  for (let i = 0; i < 8; i++) {
    if (data[i] !== AQSPN2_MAGIC[i]) {
      throw new Error('Invalid AQSPN201 sparse native archive magic');
    }
  }
  const core = await getTraceWasmCore();
  const hdv = new DataView(data.buffer, data.byteOffset, AQSPN2_HEADER_BYTES);
  const origLen = hdv.getUint32(8, true);
  const prefixLen = hdv.getUint32(12, true);
  const frameRawLen = hdv.getUint32(16, true);
  const frameCount = hdv.getUint32(20, true);
  const suffixLen = hdv.getUint32(24, true);

  if (prefixLen + suffixLen > origLen) {
    throw new Error('AQSPN201 invalid header extents');
  }
  const out = new Uint8Array(origLen);
  let cursor = AQSPN2_HEADER_BYTES;
  if (prefixLen > 0) {
    if (cursor + prefixLen > data.byteLength) {
      throw new Error('AQSPN201 truncated prefix');
    }
    out.set(data.subarray(cursor, cursor + prefixLen), 0);
    cursor += prefixLen;
  }
  const frameBytes = origLen - prefixLen - suffixLen;
  cursor = decodeSparseSection(
    core,
    data,
    cursor,
    out,
    prefixLen,
    frameBytes,
    frameRawLen,
    frameCount,
  );
  if (suffixLen > 0) {
    const suffixOff = prefixLen + frameBytes;
    const suffixStride = Math.min(suffixLen, AQSPN2_DEFAULT_STRIDE);
    const suffixCount = Math.ceil(suffixLen / suffixStride);
    cursor = decodeSparseSection(
      core,
      data,
      cursor,
      out,
      suffixOff,
      suffixLen,
      suffixStride,
      suffixCount,
    );
  }
  if (cursor !== data.byteLength) {
    throw new Error(`AQSPN201 trailing bytes (${data.byteLength - cursor})`);
  }
  return out;
}

export async function sha256Hex(data: Uint8Array): Promise<string> {
  const input = toArrayBufferView(data);
  const digest = await crypto.subtle.digest('SHA-256', input);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += HEX_BYTE_LUT[bytes[i]];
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
  stepChunkInto(
    cycles: number,
    junctionWordsDst: Uint32Array,
    juncWordOffset: number,
    cycleMetaDst: Uint32Array,
    metaWordOffset: number
  ): Promise<void>;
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

  async stepChunkInto(
    cycles: number,
    junctionWordsDst: Uint32Array,
    juncWordOffset: number,
    cycleMetaDst: Uint32Array,
    metaWordOffset: number
  ): Promise<void> {
    if (this.ctx.isLost()) {
      throw new Error('WebGPU device lost');
    }
    if (cycles <= 0 || cycles > this.maxChunkCycles) {
      throw new Error(`Invalid trace chunk cycle count: ${cycles} (max ${this.maxChunkCycles})`);
    }
    const packWorkgroups = Math.ceil(AQTRACE_JUNCTION_WORDS_PER_CYCLE / 256);
    const ramLatchWorkgroups = Math.ceil(this.net.ramLatches.length / 256);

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
      junctionWordsDst.set(mapped.subarray(0, juncWordsCount), juncWordOffset);
      cycleMetaDst.set(mapped.subarray(juncWordsCount, totalWords), metaWordOffset);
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
// Bit-Exact Linear-Memory CPU Twin (Pure Flat TypedArrays, Zero Object Churn)
// ============================================================================

interface FlattenedUnifiedTables {
  readonly cpuLatchesFlat: Uint32Array;
  readonly cpuLatchCount: number;
  readonly ramLatchesFlat: Uint32Array;
  readonly ramLatchCount: number;
  readonly regQFlat: Uint32Array;
  readonly pcQFlat: Uint32Array;
  readonly stackQFlat: Uint32Array;
  readonly memAddrFlat: Uint32Array;
  readonly memDataFlat: Uint32Array;
  readonly romJuncStart: number;
  readonly romJuncEnd: number;
  readonly romInteriorStartWord: number;
  readonly romInteriorEndWord: number;
  readonly romInteriorWordCount: number;
  readonly romLeadingCount: number;
  readonly romTrailingStart: number;
  readonly romTrailingCount: number;
}

let cachedFlattenedTables: FlattenedUnifiedTables | null = null;

function getFlattenedUnifiedTables(net: UnifiedAq8rNetlist): FlattenedUnifiedTables {
  if (cachedFlattenedTables) return cachedFlattenedTables;
  const cpuLatchCount = net.cpuLatches.length;
  const cpuLatchesFlat = new Uint32Array(cpuLatchCount * 8);
  for (let i = 0; i < cpuLatchCount; i++) {
    const l = net.cpuLatches[i];
    const b = i * 8;
    cpuLatchesFlat[b + 0] = l.sm;
    cpuLatchesFlat[b + 1] = l.rm;
    cpuLatchesFlat[b + 2] = l.qm;
    cpuLatchesFlat[b + 3] = l.qmb;
    cpuLatchesFlat[b + 4] = l.ss;
    cpuLatchesFlat[b + 5] = l.rs;
    cpuLatchesFlat[b + 6] = l.q;
    cpuLatchesFlat[b + 7] = l.qb;
  }

  const ramLatchCount = net.ramLatches.length;
  const ramLatchesFlat = new Uint32Array(ramLatchCount * 6);
  for (let i = 0; i < ramLatchCount; i++) {
    const l = net.ramLatches[i];
    const b = i * 6;
    ramLatchesFlat[b + 0] = l.sm;
    ramLatchesFlat[b + 1] = l.rm;
    ramLatchesFlat[b + 2] = l.q;
    ramLatchesFlat[b + 3] = l.qb;
    ramLatchesFlat[b + 4] = l.rowWe;
    ramLatchesFlat[b + 5] = l.dataWire;
  }

  const regQFlat = new Uint32Array(32);
  for (let r = 0; r < 4; r++) {
    for (let b = 0; b < 8; b++) regQFlat[r * 8 + b] = net.regQ[r][b];
  }
  const pcQFlat = Uint32Array.from(net.pcQ);
  const stackQFlat = new Uint32Array(48);
  for (let s = 0; s < 4; s++) {
    for (let b = 0; b < 12; b++) stackQFlat[s * 12 + b] = net.stackQ[s][b];
  }
  const memAddrFlat = Uint32Array.from(net.memAddrWires);
  const memDataFlat = Uint32Array.from(net.memDataWires);

  const romJuncStart = net.romStart - UEXT.COUNT;
  const romJuncEnd = net.ramDecStart - UEXT.COUNT;
  const romInteriorStartWord = (romJuncStart + 7) >>> 3;
  const romInteriorEndWord = romJuncEnd >>> 3;
  const romInteriorWordCount = romInteriorEndWord - romInteriorStartWord;
  const romLeadingCount = (romInteriorStartWord << 3) - romJuncStart;
  const romTrailingStart = romInteriorEndWord << 3;
  const romTrailingCount = romJuncEnd - romTrailingStart;

  cachedFlattenedTables = {
    cpuLatchesFlat,
    cpuLatchCount,
    ramLatchesFlat,
    ramLatchCount,
    regQFlat,
    pcQFlat,
    stackQFlat,
    memAddrFlat,
    memDataFlat,
    romJuncStart,
    romJuncEnd,
    romInteriorStartWord,
    romInteriorEndWord,
    romInteriorWordCount,
    romLeadingCount,
    romTrailingStart,
    romTrailingCount,
  };
  return cachedFlattenedTables;
}

interface RomAddrLinearCacheEntry {
  readonly romWord: number;
  readonly leadingNibs: Uint8Array;
  readonly trailingNibs: Uint8Array;
  readonly packedInterior: Uint32Array;
  readonly a10Mismatch: number;
}

class CpuUnifiedTraceRunner implements UnifiedTraceRunner {
  readonly backend = 'cpu' as const;
  private readonly net: UnifiedAq8rNetlist;
  private readonly flat: FlattenedUnifiedTables;
  private readonly stateBits: Uint8Array;
  private readonly thresh: Uint8Array;
  private readonly curJunc: Uint8Array;
  private readonly io: Uint32Array;
  private readonly romCache = new Map<number, RomAddrLinearCacheEntry>();
  private activeRomEntry: RomAddrLinearCacheEntry | null = null;

  constructor() {
    this.net = UNIFIED_AQ8R_NETLIST;
    this.flat = getFlattenedUnifiedTables(this.net);
    this.stateBits = new Uint8Array(this.net.totalSignals);
    this.thresh = new Uint8Array(this.net.totalSignals);
    this.curJunc = new Uint8Array(AQTRACE_JUNCTION_COUNT);
    this.io = new Uint32Array(IO_TOTAL_WORDS);
  }

  reset(romWords: Uint16Array, rxBytes: Uint8Array): void {
    programUnifiedRomThetas(this.net, romWords);
    precomputeA10Thresholds(this.net.theta, this.thresh);
    this.romCache.clear();
    this.activeRomEntry = null;

    const st = this.stateBits;
    st.fill(0);
    st[UEXT.CONST0] = 0;
    st[UEXT.CONST1] = 1;

    // Exact match to createUnifiedInitialState(net): CPU DFFs Q=0, QBar=1, Sm=Rm=Ss=Rs=1
    const cpuL = this.flat.cpuLatchesFlat;
    for (let i = 0; i < cpuL.length; i += 8) {
      st[cpuL[i + 0]] = 1; // sm
      st[cpuL[i + 1]] = 1; // rm
      st[cpuL[i + 2]] = 0; // qm
      st[cpuL[i + 3]] = 1; // qmb
      st[cpuL[i + 4]] = 1; // ss
      st[cpuL[i + 5]] = 1; // rs
      st[cpuL[i + 6]] = 0; // q
      st[cpuL[i + 7]] = 1; // qb
    }
    // Exact match to createUnifiedInitialState(net): RAM SR latches Q=0, QBar=1, Sm=Rm=1
    const ramL = this.flat.ramLatchesFlat;
    for (let i = 0; i < ramL.length; i += 6) {
      st[ramL[i + 0]] = 1; // sm
      st[ramL[i + 1]] = 1; // rm
      st[ramL[i + 2]] = 0; // q
      st[ramL[i + 3]] = 1; // qb
    }

    this.curJunc.fill(0);
    this.io.fill(0);
    this.io[IO_LAST_RAM_ADDR] = 0xffffffff;
    this.io[IO_TX_BYTE_THIS_CYCLE] = 0xffffffff;
    for (let i = 0; i < rxBytes.length; i++) {
      this.io[IO_RX_RING_BASE + (i & IO_RX_RING_MASK)] = rxBytes[i] & 0xff;
    }
    this.io[IO_RX_TAIL] = rxBytes.length;
  }

  private readBitsSlice(wires: Uint32Array, off: number, count: number): number {
    const st = this.stateBits;
    let v = 0;
    for (let i = 0; i < count; i++) {
      v |= st[wires[off + i]] << i;
    }
    return v >>> 0;
  }

  private writeExtBits(baseSig: number, count: number, val: number): void {
    const st = this.stateBits;
    for (let i = 0; i < count; i++) {
      st[baseSig + i] = (val >>> i) & 1;
    }
  }

  private evalRomAll16(romAddr: number): void {
    const net = this.net;
    const flat = this.flat;
    const st = this.stateBits;
    const cj = this.curJunc;
    const romRootOut = net.romRootOut;

    const cached = this.romCache.get(romAddr);
    if (cached !== undefined) {
      const rw = cached.romWord;
      for (let b = 0; b < 16; b++) {
        st[romRootOut[b]] = (rw >>> b) & 1;
      }
      for (let i = 0; i < flat.romLeadingCount; i++) {
        cj[flat.romJuncStart + i] = cached.leadingNibs[i];
      }
      for (let i = 0; i < flat.romTrailingCount; i++) {
        cj[flat.romTrailingStart + i] = cached.trailingNibs[i];
      }
      if (cached.a10Mismatch !== 0) {
        this.io[IO_A10_MISMATCHES] = 1;
      }
      this.activeRomEntry = cached;
      return;
    }

    // First evaluation of this 11-bit ROM address after reset: evaluate all 163,776 ROM
    // junctions honestly in flat integer linear memory and cache the exact packed interior.
    const inA = net.inA;
    const inB = net.inB;
    const th = this.thresh;
    const relNodes = net.romSliceLevelRelNodes;
    const relLen = relNodes.length;
    const romStart = net.romStart;
    const romStride = net.romSliceStride;
    const uext = UEXT.COUNT;

    for (let bit = 0; bit < 16; bit++) {
      const sliceBase = romStart + bit * romStride;
      for (let i = 0; i < relLen; i++) {
        const id = sliceBase + relNodes[i];
        const aBit = st[inA[id]];
        const bBit = st[inB[id]];
        const yBit = aBit + bBit < th[id] ? 1 : 0;
        st[id] = yBit;
        cj[id - uext] = aBit | (bBit << 1) | (yBit << 2);
      }
    }

    const romWord = this.readBitsSlice(romRootOut, 0, 16);
    const leadingNibs = new Uint8Array(flat.romLeadingCount);
    for (let i = 0; i < flat.romLeadingCount; i++) {
      leadingNibs[i] = cj[flat.romJuncStart + i];
    }
    const trailingNibs = new Uint8Array(flat.romTrailingCount);
    for (let i = 0; i < flat.romTrailingCount; i++) {
      trailingNibs[i] = cj[flat.romTrailingStart + i];
    }
    const packedInterior = new Uint32Array(flat.romInteriorWordCount);
    const a10Mismatch = packJunctionsLinearRange(
      cj,
      th,
      packedInterior,
      -flat.romInteriorStartWord,
      flat.romInteriorStartWord,
      flat.romInteriorEndWord
    );
    if (a10Mismatch !== 0) {
      this.io[IO_A10_MISMATCHES] = 1;
    }

    const entry: RomAddrLinearCacheEntry = {
      romWord,
      leadingNibs,
      trailingNibs,
      packedInterior,
      a10Mismatch,
    };
    this.romCache.set(romAddr, entry);
    this.activeRomEntry = entry;
  }

  private evalNodeList(nodes: Uint32Array): void {
    const net = this.net;
    const inA = net.inA;
    const inB = net.inB;
    const st = this.stateBits;
    const th = this.thresh;
    const cj = this.curJunc;
    const uext = UEXT.COUNT;
    for (let i = 0, n = nodes.length; i < n; i++) {
      const id = nodes[i];
      const aBit = st[inA[id]];
      const bBit = st[inB[id]];
      const yBit = aBit + bBit < th[id] ? 1 : 0;
      st[id] = yBit;
      cj[id - uext] = aBit | (bBit << 1) | (yBit << 2);
    }
  }

  private stepOneCycle(
    junctionWordsOut: Uint32Array,
    juncWordBase: number,
    cycleMetaOut: Uint32Array,
    metaWordBase: number
  ): void {
    const net = this.net;
    const flat = this.flat;
    const io = this.io;
    const st = this.stateBits;
    const cj = this.curJunc;
    const inA = net.inA;
    const inB = net.inB;
    const th = this.thresh;
    const uext = UEXT.COUNT;

    st[UEXT.CONST0] = 0;
    st[UEXT.CONST1] = 1;
    const halted = st[net.flagHalt];
    io[IO_HALT] = halted;
    io[IO_IS_LDROM] = 0;
    io[IO_LDROM_ADDR] = 0;
    io[IO_TX_BYTE_THIS_CYCLE] = 0xffffffff;

    if (halted === 0) {
      const pc = this.readBitsSlice(flat.pcQFlat, 0, 12);
      io[IO_LAST_PC] = pc;
      const romAddrPc = pc & 0x7ff;
      this.writeExtBits(UEXT.ROM_ADDR_BASE, 11, romAddrPc);

      this.evalRomAll16(romAddrPc);

      let instr = 0xf005;
      if (pc < 2048) {
        instr = this.readBitsSlice(net.romRootOut, 0, 16);
      } else if (pc >= 2048 && pc < 2304) {
        instr = io[IO_PROG_RAM_BASE + (pc - 2048)] & 0xffff;
      }
      io[IO_LAST_WORD] = instr;
      this.writeExtBits(UEXT.INSTR_BASE, 16, instr);

      const isLdrom = ((instr >>> 12) & 0xf) === 0xf && (instr & 0xf) === 6;
      io[IO_IS_LDROM] = isLdrom ? 1 : 0;
      if (isLdrom) {
        const r2 = this.readBitsSlice(flat.regQFlat, 16, 8);
        const r3 = this.readBitsSlice(flat.regQFlat, 24, 8);
        const addr12 = ((r2 & 0xf) << 8) | r3;
        io[IO_LDROM_ADDR] = addr12;
        if (addr12 < 2048) {
          const romAddrLd = addr12 & 0x7ff;
          this.writeExtBits(UEXT.ROM_ADDR_BASE, 11, romAddrLd);
          this.evalRomAll16(romAddrLd);
        }
        let romByte = 0x05;
        if (addr12 < 2048) {
          romByte = this.readBitsSlice(net.romRootOut, 0, 8);
        } else if (addr12 >= 2048 && addr12 < 2304) {
          romByte = io[IO_PROG_RAM_BASE + (addr12 - 2048)] & 0xff;
        }
        this.writeExtBits(UEXT.ROM_IN_BASE, 8, romByte);
      }

      this.evalNodeList(net.cpuCombLevelNodes);
      this.evalNodeList(net.ramDecLevelNodes);

      const muxRel = net.ramMuxSliceLevelRelNodes;
      const muxLen = muxRel.length;
      const muxStart = net.ramMuxStart;
      const muxStride = net.ramMuxSliceStride;
      for (let bit = 0; bit < 8; bit++) {
        const sliceBase = muxStart + bit * muxStride;
        for (let i = 0; i < muxLen; i++) {
          const id = sliceBase + muxRel[i];
          const aBit = st[inA[id]];
          const bBit = st[inB[id]];
          const yBit = aBit + bBit < th[id] ? 1 : 0;
          st[id] = yBit;
          cj[id - uext] = aBit | (bBit << 1) | (yBit << 2);
        }
      }

      const memAddr = this.readBitsSlice(flat.memAddrFlat, 0, 8);
      const doRead = st[net.memReadEnWire] !== 0;
      let memByte = 0;
      if (doRead) {
        if (memAddr < 240) {
          memByte = this.readBitsSlice(net.ramReadOut, 0, 8);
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

      this.evalNodeList(net.cpuCombLevelNodes);

      const doWrite = st[net.memWriteEnWire] !== 0;
      if (doWrite) {
        const wAddr = this.readBitsSlice(flat.memAddrFlat, 0, 8);
        const wVal = this.readBitsSlice(flat.memDataFlat, 0, 8);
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

      // RAM SR latches (1,920 gated 4-NAND latches in flat Uint32Array linear memory)
      const ramL = flat.ramLatchesFlat;
      for (let i = 0, n = ramL.length; i < n; i += 6) {
        const sm = ramL[i + 0];
        const rm = ramL[i + 1];
        const q = ramL[i + 2];
        const qb = ramL[i + 3];
        const we = st[ramL[i + 4]];
        const dBit = st[ramL[i + 5]];
        let yQ = st[q];
        let yQb = st[qb];

        if (we !== 0) {
          for (let p = 0; p < 3; p++) {
            const ySm = (dBit & 1) ^ 1;
            const yRm = (ySm & 1) ^ 1;
            yQ = (ySm & yQb) ^ 1;
            yQb = (yRm & yQ) ^ 1;
          }
        }
        // Hold phase (we = 0): (dBit)/3 < 0.5 => ySmH = 1, (ySmH)/3 < 0.5 => yRmH = 1
        const yQbPre = yQb;
        const yQBit = yQbPre ^ 1;
        const yQbBit = yQBit ^ 1;

        st[sm] = 1;
        st[rm] = 1;
        st[q] = yQBit;
        st[qb] = yQbBit;

        cj[sm - uext] = dBit | 4;
        cj[rm - uext] = 5; // ySmH=1 | (0<<1) | (yRmH=1<<2)
        cj[q - uext] = 1 | (yQbPre << 1) | (yQBit << 2);
        cj[qb - uext] = 1 | (yQBit << 1) | (yQbBit << 2);
      }

      // CPU 95 two-phase master-slave DFFs in flat Uint32Array linear memory
      const cpuL = flat.cpuLatchesFlat;
      const cpuLen = cpuL.length;
      for (let ph = 0; ph < 4; ph++) {
        st[UEXT.PHI1] = ph === 0 ? 1 : 0;
        st[UEXT.PHI2] = ph === 2 ? 1 : 0;
        for (let i = 0; i < cpuLen; i += 8) {
          const s0 = cpuL[i + 0];
          const s1 = cpuL[i + 1];
          const s2 = cpuL[i + 2];
          const s3 = cpuL[i + 3];
          const s4 = cpuL[i + 4];
          const s5 = cpuL[i + 5];
          const s6 = cpuL[i + 6];
          const s7 = cpuL[i + 7];
          for (let rp = 0; rp < 3; rp++) {
            let a = st[inA[s0]], b = st[inB[s0]], y = a + b < th[s0] ? 1 : 0;
            st[s0] = y; cj[s0 - uext] = a | (b << 1) | (y << 2);
            a = st[inA[s1]]; b = st[inB[s1]]; y = a + b < th[s1] ? 1 : 0;
            st[s1] = y; cj[s1 - uext] = a | (b << 1) | (y << 2);
            a = st[inA[s2]]; b = st[inB[s2]]; y = a + b < th[s2] ? 1 : 0;
            st[s2] = y; cj[s2 - uext] = a | (b << 1) | (y << 2);
            a = st[inA[s3]]; b = st[inB[s3]]; y = a + b < th[s3] ? 1 : 0;
            st[s3] = y; cj[s3 - uext] = a | (b << 1) | (y << 2);
            a = st[inA[s4]]; b = st[inB[s4]]; y = a + b < th[s4] ? 1 : 0;
            st[s4] = y; cj[s4 - uext] = a | (b << 1) | (y << 2);
            a = st[inA[s5]]; b = st[inB[s5]]; y = a + b < th[s5] ? 1 : 0;
            st[s5] = y; cj[s5 - uext] = a | (b << 1) | (y << 2);
            a = st[inA[s6]]; b = st[inB[s6]]; y = a + b < th[s6] ? 1 : 0;
            st[s6] = y; cj[s6 - uext] = a | (b << 1) | (y << 2);
            a = st[inA[s7]]; b = st[inB[s7]]; y = a + b < th[s7] ? 1 : 0;
            st[s7] = y; cj[s7 - uext] = a | (b << 1) | (y << 2);
          }
        }
      }

      io[IO_CYCLES] = (io[IO_CYCLES] + 1) >>> 0;
      const r0 = this.readBitsSlice(flat.regQFlat, 0, 8);
      const r1 = this.readBitsSlice(flat.regQFlat, 8, 8);
      const r2 = this.readBitsSlice(flat.regQFlat, 16, 8);
      const r3 = this.readBitsSlice(flat.regQFlat, 24, 8);
      const pcAfter = this.readBitsSlice(flat.pcQFlat, 0, 12);
      const z = st[net.flagZ];
      const c = st[net.flagC];
      const h = st[net.flagHalt];
      const s0 = this.readBitsSlice(flat.stackQFlat, 0, 12);
      const s1 = this.readBitsSlice(flat.stackQFlat, 12, 12);
      const s2 = this.readBitsSlice(flat.stackQFlat, 24, 12);
      const s3 = this.readBitsSlice(flat.stackQFlat, 36, 12);

      io[IO_REGS_PACKED] = (r0 | (r1 << 8) | (r2 << 16) | (r3 << 24)) >>> 0;
      io[IO_FLAGS_PC] = (pcAfter | (z << 12) | (c << 13) | (h << 14)) >>> 0;
      io[IO_STACK_01] = (s0 | (s1 << 16)) >>> 0;
      io[IO_STACK_23] = (s2 | (s3 << 16)) >>> 0;
      io[IO_HALT] = h;
    }

    // Pack all 180,737 junctions into 22,593 u32 words + Theorem A10 audit in linear memory
    const romEntry = this.activeRomEntry;
    if (romEntry !== null) {
      let bad = packJunctionsLinearRange(
        cj,
        th,
        junctionWordsOut,
        juncWordBase,
        0,
        flat.romInteriorStartWord
      );
      junctionWordsOut.set(romEntry.packedInterior, juncWordBase + flat.romInteriorStartWord);
      bad |= packJunctionsLinearRange(
        cj,
        th,
        junctionWordsOut,
        juncWordBase,
        flat.romInteriorEndWord,
        AQTRACE_JUNCTION_WORDS_PER_CYCLE
      );
      if ((bad | romEntry.a10Mismatch) !== 0) {
        io[IO_A10_MISMATCHES] = 1;
      }
    } else if (packJunctionsLinear(cj, th, junctionWordsOut, juncWordBase) !== 0) {
      io[IO_A10_MISMATCHES] = 1;
    }

    const ramQ = net.ramQ;
    let fibA = 0;
    let fibB = 0;
    let fibN = 0;
    const baseA = 0x48 * 8;
    const baseB = 0x49 * 8;
    const baseN = 0x4a * 8;
    for (let b = 0; b < 8; b++) {
      fibA |= st[ramQ[baseA + b]] << b;
      fibB |= st[ramQ[baseB + b]] << b;
      fibN |= st[ramQ[baseN + b]] << b;
    }

    cycleMetaOut[metaWordBase + 0] = io[IO_CYCLES] > 0 ? io[IO_CYCLES] - 1 : 0;
    cycleMetaOut[metaWordBase + 1] = io[IO_LAST_PC];
    cycleMetaOut[metaWordBase + 2] = io[IO_LAST_WORD];
    cycleMetaOut[metaWordBase + 3] = io[IO_REGS_PACKED];
    cycleMetaOut[metaWordBase + 4] = io[IO_FLAGS_PC];
    cycleMetaOut[metaWordBase + 5] = io[IO_STACK_01];
    cycleMetaOut[metaWordBase + 6] = io[IO_STACK_23];
    cycleMetaOut[metaWordBase + 7] = io[IO_LAST_RAM_ADDR];
    cycleMetaOut[metaWordBase + 8] = io[IO_LAST_RAM_WRITE];
    cycleMetaOut[metaWordBase + 9] = io[IO_TX_TAIL];
    cycleMetaOut[metaWordBase + 10] = (fibA | (fibB << 8) | (fibN << 16)) >>> 0;
    cycleMetaOut[metaWordBase + 11] = io[IO_IS_LDROM];
    cycleMetaOut[metaWordBase + 12] = io[IO_LDROM_ADDR];
    cycleMetaOut[metaWordBase + 13] = io[IO_TX_BYTE_THIS_CYCLE];
    cycleMetaOut[metaWordBase + 14] = 0;
    cycleMetaOut[metaWordBase + 15] = 0;
  }

  async stepChunk(cycles: number): Promise<{ junctionWords: Uint32Array; cycleMeta: Uint32Array }> {
    const junctionWords = new Uint32Array(cycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
    const cycleMeta = new Uint32Array(cycles * AQTRACE_CYCLE_META_WORDS);
    await this.stepChunkInto(cycles, junctionWords, 0, cycleMeta, 0);
    return { junctionWords, cycleMeta };
  }

  async stepChunkInto(
    cycles: number,
    junctionWordsDst: Uint32Array,
    juncWordOffset: number,
    cycleMetaDst: Uint32Array,
    metaWordOffset: number
  ): Promise<void> {
    for (let c = 0; c < cycles; c++) {
      this.stepOneCycle(
        junctionWordsDst,
        juncWordOffset + c * AQTRACE_JUNCTION_WORDS_PER_CYCLE,
        cycleMetaDst,
        metaWordOffset + c * AQTRACE_CYCLE_META_WORDS
      );
    }
  }

  async readA10MismatchCount(): Promise<number> {
    return this.io[IO_A10_MISMATCHES];
  }

  dispose(): void {
    this.romCache.clear();
    this.activeRomEntry = null;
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

  // Single contiguous linear ArrayBuffer for zero-copy binary AQTRACE1 assembly
  const junctionStatesBytes = totalCycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE * 4;
  const cycleMetaBytes = totalCycles * AQTRACE_CYCLE_META_WORDS * 4;
  const sampleIndicesBytes = S * 4;
  const sampleStatesBytes = totalCycles * S * AQTRACE_SAMPLE_WORDS * 4;
  const totalPayloadBytes =
    junctionStatesBytes + cycleMetaBytes + sampleIndicesBytes + sampleStatesBytes;
  const linearBuf = new ArrayBuffer(LINEAR_HEADER_HEADROOM_BYTES + totalPayloadBytes);

  const junctionWords = new Uint32Array(
    linearBuf,
    LINEAR_HEADER_HEADROOM_BYTES,
    totalCycles * AQTRACE_JUNCTION_WORDS_PER_CYCLE
  );
  const cycleMeta = new Uint32Array(
    linearBuf,
    LINEAR_HEADER_HEADROOM_BYTES + junctionStatesBytes,
    totalCycles * AQTRACE_CYCLE_META_WORDS
  );
  const sampleIndicesView = new Uint32Array(
    linearBuf,
    LINEAR_HEADER_HEADROOM_BYTES + junctionStatesBytes + cycleMetaBytes,
    S
  );
  sampleIndicesView.set(sampleIndices);
  const sampleStates = new Uint32Array(
    linearBuf,
    LINEAR_HEADER_HEADROOM_BYTES + junctionStatesBytes + cycleMetaBytes + sampleIndicesBytes,
    totalCycles * S * AQTRACE_SAMPLE_WORDS
  );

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
      const juncOff = done * AQTRACE_JUNCTION_WORDS_PER_CYCLE;
      const metaOff = done * AQTRACE_CYCLE_META_WORDS;
      await unifiedRunner.stepChunkInto(chunk, junctionWords, juncOff, cycleMeta, metaOff);
      sampleStates.set(arrayChunk, done * S * AQTRACE_SAMPLE_WORDS);

      // Verify exact cycle-by-cycle parity between unified 180,737-junction runner
      // and machineIndex (slot 0) from the full M-machine bit-sliced array
      for (let c = 0; c < chunk; c++) {
        const mOff = metaOff + c * AQTRACE_CYCLE_META_WORDS;
        const sOff = c * S * AQTRACE_SAMPLE_WORDS; // slot 0 === machineIndex

        const uRegs = cycleMeta[mOff + 3];
        const uFlagsPc = cycleMeta[mOff + 4];
        const uTxTail = cycleMeta[mOff + 9] & 0xffff;
        const uFib = cycleMeta[mOff + 10] & 0xffffff;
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
  const headerWithoutSections: Omit<AqTraceHeader, 'sections'> = {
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
  };

  const converged = buildConvergedTraceHeader(
    headerWithoutSections,
    junctionStatesBytes,
    cycleMetaBytes,
    sampleIndicesBytes,
    sampleStatesBytes
  );
  let raw: Uint8Array;
  let header: AqTraceHeader;
  if (converged.header.sections.junctionStatesOffset <= LINEAR_HEADER_HEADROOM_BYTES) {
    header = converged.header;
    const jOff = header.sections.junctionStatesOffset;
    const startByte = LINEAR_HEADER_HEADROOM_BYTES - jOff;
    raw = new Uint8Array(linearBuf, startByte, jOff + totalPayloadBytes);
    writeTraceHeaderPrefix(raw, converged.hdrBytes, jOff);
  } else {
    const encoded = encodeAqTraceBinary(
      headerWithoutSections,
      junctionWords,
      cycleMeta,
      sampleIndicesView,
      sampleStates
    );
    raw = encoded.raw;
    header = encoded.header;
  }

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
