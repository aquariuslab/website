import { ROM_WORDS } from '../vendor/computer/isa';
import {
  DEFAULT_CPU_SLICE_BUDGET_MS,
  throwIfAborted,
  yieldToNextFrame,
} from './deviceLimits';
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

/**
 * Per-machine IO layout (identical to WebGPU `machineIoBuf` layout):
 *   [0] rxHead, [1] rxTail, [2] txTail, [3] progAddr, [4] progHi, [5] cycles, [6] lastPc, [7] lastWord
 *   [8..39]   rxRing: 32 u32s = 128 bytes packed 4/u32 (mask 127)
 *   [40..167] txRing: 128 u32s = 512 bytes packed 4/u32 (mask 511)
 *   [168..295] progRam: 128 u32s = 256 16-bit words packed 2/u32
 */
export const IO_RX_HEAD = 0;
export const IO_RX_TAIL = 1;
export const IO_TX_TAIL = 2;
export const IO_PROG_ADDR = 3;
export const IO_PROG_HI = 4;
export const IO_CYCLES = 5;
export const IO_LAST_PC = 6;
export const IO_LAST_WORD = 7;
export const IO_RX_RING_BASE = 8;
export const IO_RX_RING_BYTES = 128;
export const IO_RX_RING_MASK = 127;
export const IO_TX_RING_BASE = 40;
export const IO_TX_RING_BYTES = 512;
export const IO_TX_RING_MASK = 511;
export const IO_PROG_RAM_BASE = 168;
export const IO_STRIDE = 296;

/** Per-machine per-cycle trace record layout (matches aq8rGpuKernel.ts TRACE_STRIDE = 66). */
export const TRACE_STRIDE = 66;

export interface MachineStateSnapshot {
  regs: [number, number, number, number];
  pc: number;
  stack: [number, number, number, number];
  z: number;
  c: number;
  halt: number;
  cycles: number;
  txTail: number;
  ram: Uint8Array;
}

export interface Aq8rArrayBackend {
  readonly kind: 'webgpu' | 'cpu';
  readonly adapterName: string;
  readonly machineCount: number;
  readonly groupCount: number;
  resetSharedRom(romWords: Uint16Array): void;
  resetDistinctRoms(roms: readonly Uint16Array[]): void;
  enqueueRxAll(bytes: Uint8Array): void;
  enqueueRxPerMachine(inputs: readonly Uint8Array[]): void;
  stepCycles(cycles: number, signal?: AbortSignal): Promise<void>;
  stepCyclesWithTrace(cycles: number, signal?: AbortSignal): Promise<Uint32Array>;
  stepCyclesWithSampleTrace(
    cycles: number,
    sampleIndices: Uint32Array,
    signal?: AbortSignal
  ): Promise<Uint32Array>;
  readAllTxStrings(): Promise<string[]>;
  readMachineSnapshots(machineIndices: readonly number[]): Promise<MachineStateSnapshot[]>;
  dispose(): void;
}

function nand32(a: number, b: number): number {
  return (~(a & b)) >>> 0;
}

function mux4(s: number, x0: number, x1: number): number {
  const ns = (~s) >>> 0; // nand32(s, s)
  const g0 = (~(x0 & ns)) >>> 0;
  const g1 = (~(x1 & s)) >>> 0;
  return (~(g0 & g1)) >>> 0;
}

function mux3(s: number, ns: number, x0: number, x1: number): number {
  const g0 = (~(x0 & ns)) >>> 0;
  const g1 = (~(x1 & s)) >>> 0;
  return (~(g0 & g1)) >>> 0;
}

function and2(x: number, y: number): number {
  const n = (~(x & y)) >>> 0;
  return (~n) >>> 0;
}

function bitExpand(wbits: number, pos: number): number {
  return ((wbits >>> pos) & 1) !== 0 ? 0xffffffff : 0;
}

function reduce32Shared(
  wbits: number,
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  a4: number
): number {
  const r4 = (sh: number): number => {
    const m0 = mux4(a0, bitExpand(wbits, sh + 0), bitExpand(wbits, sh + 1));
    const m1 = mux4(a0, bitExpand(wbits, sh + 2), bitExpand(wbits, sh + 3));
    return mux4(a1, m0, m1);
  };
  const r8 = (sh: number): number => mux4(a2, r4(sh), r4(sh + 4));
  const r16 = (sh: number): number => mux4(a3, r8(sh), r8(sh + 8));
  return mux4(a4, r16(0), r16(16));
}

function reduce32Distinct(
  rom: Uint32Array,
  baseOff: number,
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  a4: number
): number {
  const r4 = (off: number): number => {
    const m0 = mux4(a0, rom[off + 0], rom[off + 1]);
    const m1 = mux4(a0, rom[off + 2], rom[off + 3]);
    return mux4(a1, m0, m1);
  };
  const r8 = (off: number): number => mux4(a2, r4(off), r4(off + 4));
  const r16 = (off: number): number => mux4(a3, r8(off), r8(off + 8));
  return mux4(a4, r16(baseOff), r16(baseOff + 16));
}

function evalU11SliceShared(
  packed: Uint32Array,
  sliceOff64: number,
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  a4: number,
  a5: number,
  a6: number,
  a7: number,
  a8: number,
  a9: number,
  a10: number
): number {
  const q = (quarter: number): number => {
    const qBase = sliceOff64 + quarter * 16;
    const h = (half: number): number => {
      const hBase = qBase + half * 8;
      const g0 = mux4(
        a6,
        mux4(
          a5,
          reduce32Shared(packed[hBase + 0], a0, a1, a2, a3, a4),
          reduce32Shared(packed[hBase + 1], a0, a1, a2, a3, a4)
        ),
        mux4(
          a5,
          reduce32Shared(packed[hBase + 2], a0, a1, a2, a3, a4),
          reduce32Shared(packed[hBase + 3], a0, a1, a2, a3, a4)
        )
      );
      const g1 = mux4(
        a6,
        mux4(
          a5,
          reduce32Shared(packed[hBase + 4], a0, a1, a2, a3, a4),
          reduce32Shared(packed[hBase + 5], a0, a1, a2, a3, a4)
        ),
        mux4(
          a5,
          reduce32Shared(packed[hBase + 6], a0, a1, a2, a3, a4),
          reduce32Shared(packed[hBase + 7], a0, a1, a2, a3, a4)
        )
      );
      return mux4(a7, g0, g1);
    };
    return mux4(a8, h(0), h(1));
  };
  return mux4(a10, mux4(a9, q(0), q(1)), mux4(a9, q(2), q(3)));
}

function evalU11SliceDistinct(
  rom: Uint32Array,
  sliceOff2048: number,
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  a4: number,
  a5: number,
  a6: number,
  a7: number,
  a8: number,
  a9: number,
  a10: number
): number {
  const q = (quarter: number): number => {
    const qBase = sliceOff2048 + quarter * 512;
    const h = (half: number): number => {
      const hBase = qBase + half * 256;
      const g0 = mux4(
        a6,
        mux4(
          a5,
          reduce32Distinct(rom, hBase + 0, a0, a1, a2, a3, a4),
          reduce32Distinct(rom, hBase + 32, a0, a1, a2, a3, a4)
        ),
        mux4(
          a5,
          reduce32Distinct(rom, hBase + 64, a0, a1, a2, a3, a4),
          reduce32Distinct(rom, hBase + 96, a0, a1, a2, a3, a4)
        )
      );
      const g1 = mux4(
        a6,
        mux4(
          a5,
          reduce32Distinct(rom, hBase + 128, a0, a1, a2, a3, a4),
          reduce32Distinct(rom, hBase + 160, a0, a1, a2, a3, a4)
        ),
        mux4(
          a5,
          reduce32Distinct(rom, hBase + 192, a0, a1, a2, a3, a4),
          reduce32Distinct(rom, hBase + 224, a0, a1, a2, a3, a4)
        )
      );
      return mux4(a7, g0, g1);
    };
    return mux4(a8, h(0), h(1));
  };
  return mux4(a10, mux4(a9, q(0), q(1)), mux4(a9, q(2), q(3)));
}

export function readPackedByte(buf: Uint32Array, baseWord: number, byteIdx: number): number {
  const word = buf[baseWord + (byteIdx >>> 2)];
  return (word >>> ((byteIdx & 3) * 8)) & 0xff;
}

export function writePackedByte(buf: Uint32Array, baseWord: number, byteIdx: number, val: number): void {
  const wIdx = baseWord + (byteIdx >>> 2);
  const shift = (byteIdx & 3) * 8;
  buf[wIdx] = ((buf[wIdx] & ~(0xff << shift)) | ((val & 0xff) << shift)) >>> 0;
}

export function readPackedWord16(buf: Uint32Array, baseWord: number, wordIdx: number): number {
  const word = buf[baseWord + (wordIdx >>> 1)];
  return (word >>> ((wordIdx & 1) * 16)) & 0xffff;
}

export function writePackedWord16(
  buf: Uint32Array,
  baseWord: number,
  wordIdx: number,
  val: number
): void {
  const wIdx = baseWord + (wordIdx >>> 1);
  const shift = (wordIdx & 1) * 16;
  buf[wIdx] = ((buf[wIdx] & ~(0xffff << shift)) | ((val & 0xffff) << shift)) >>> 0;
}

/**
 * Exact 180,737-junction bit-sliced AQ-8R array engine on CPU (32 machines per Uint32 word).
 * Serves as both the non-WebGPU browser fallback and the bit-exact twin of the WebGPU WGSL kernel.
 */
export class CpuBitSlicedArray implements Aq8rArrayBackend {
  readonly kind = 'cpu' as const;
  readonly adapterName: string;
  readonly machineCount: number;
  readonly groupCount: number;

  private readonly tables: CompiledAq8rTables;
  private sigBuf: Uint32Array;
  private ramQBuf: Uint32Array;
  private ioBuf: Uint32Array;
  private sharedRom: Uint32Array = new Uint32Array(16 * 64);
  private distinctRom: Uint32Array = new Uint32Array(0);
  private isSharedRom = true;
  /** Pure compute duration (ms, excluding rAF yields) of the most recent `stepCycles` call. */
  lastStepComputeMs = 0;
  /** Worst contiguous main-thread slice (ms) of the most recent `stepCycles` call. */
  lastStepMaxSliceMs = 0;

  // Scratch arrays per step
  private readonly sA = new Uint32Array(8);
  private readonly sNa = new Uint32Array(8);
  private readonly sLo = new Uint32Array(16);
  private readonly sHi = new Uint32Array(15);
  private readonly sRowWe = new Uint32Array(RAM_BYTES);
  private readonly sRamOut = new Uint32Array(8);
  private readonly sDw = new Uint32Array(8);
  private readonly sPageOuts = new Uint32Array(15);
  private readonly sLatchQm = new Uint32Array(95);
  private readonly sLatchQmb = new Uint32Array(95);

  constructor(
    machineCount: number,
    adapterName = 'CPU bit-sliced fallback (32-lane Theorem A10)',
    tables: CompiledAq8rTables = COMPILED_AQ8R_TABLES
  ) {
    if (machineCount <= 0 || machineCount % LANES_PER_GROUP !== 0) {
      throw new Error(`machineCount must be a positive multiple of ${LANES_PER_GROUP}`);
    }
    this.machineCount = machineCount;
    this.groupCount = machineCount / LANES_PER_GROUP;
    this.adapterName = adapterName;
    this.tables = tables;
    this.sigBuf = createInitialGroupSignals(this.groupCount, tables);
    this.ramQBuf = new Uint32Array(this.groupCount * RAM_BITS);
    this.ioBuf = new Uint32Array(this.machineCount * IO_STRIDE);
  }

  resetSharedRom(romWords: Uint16Array): void {
    this.isSharedRom = true;
    this.sharedRom = packSharedRom(romWords);
    this.sigBuf = createInitialGroupSignals(this.groupCount, this.tables);
    this.ramQBuf.fill(0);
    this.ioBuf.fill(0);
  }

  resetDistinctRoms(roms: readonly Uint16Array[]): void {
    this.isSharedRom = false;
    this.distinctRom = packDistinctRoms(roms, this.groupCount);
    this.sigBuf = createInitialGroupSignals(this.groupCount, this.tables);
    this.ramQBuf.fill(0);
    this.ioBuf.fill(0);
  }

  enqueueRxAll(bytes: Uint8Array): void {
    for (let m = 0; m < this.machineCount; m++) {
      const base = m * IO_STRIDE;
      let tail = this.ioBuf[base + IO_RX_TAIL];
      for (let i = 0; i < bytes.length; i++) {
        writePackedByte(this.ioBuf, base + IO_RX_RING_BASE, tail & IO_RX_RING_MASK, bytes[i]);
        tail = (tail + 1) >>> 0;
      }
      this.ioBuf[base + IO_RX_TAIL] = tail;
    }
  }

  enqueueRxPerMachine(inputs: readonly Uint8Array[]): void {
    for (let m = 0; m < this.machineCount; m++) {
      const bytes = inputs[m];
      if (!bytes || bytes.length === 0) continue;
      const base = m * IO_STRIDE;
      let tail = this.ioBuf[base + IO_RX_TAIL];
      for (let i = 0; i < bytes.length; i++) {
        writePackedByte(this.ioBuf, base + IO_RX_RING_BASE, tail & IO_RX_RING_MASK, bytes[i]);
        tail = (tail + 1) >>> 0;
      }
      this.ioBuf[base + IO_RX_TAIL] = tail;
    }
  }

  private runGroup(g: number, cycles: number, traceBuf: Uint32Array | null): void {
    const t = this.tables;
    const sigStride = t.totalCpuSignals;
    const sigBase = g * sigStride;
    const ramBase = g * RAM_BITS;
    const romGroupBase = g * 16 * ROM_WORDS;
    const {
      phaseAGates,
      phaseBGates,
      latches,
      latchCount,
      regQ,
      pcQ,
      stackQ,
      memAddrWires,
      memDataWires,
      flagZ,
      flagC,
      flagHalt,
      memReadEnWire,
      memWriteEnWire,
    } = t;
    const sig = this.sigBuf;
    const ramQ = this.ramQBuf;
    const io = this.ioBuf;
    const sA = this.sA;
    const sNa = this.sNa;
    const sLo = this.sLo;
    const sHi = this.sHi;
    const sRowWe = this.sRowWe;
    const sRamOut = this.sRamOut;
    const sDw = this.sDw;
    const sPageOuts = this.sPageOuts;
    const sLatchQm = this.sLatchQm;
    const sLatchQmb = this.sLatchQmb;

    for (let cyc = 0; cyc < cycles; cyc++) {
      sig[sigBase + 0] = 0;
      sig[sigBase + 1] = 0xffffffff;

      const active = (~sig[sigBase + flagHalt]) >>> 0;
      if (active !== 0) {
        // 1. 16 x U_11 Field ROM Fetch (163,776 junctions)
        const a0 = sig[sigBase + pcQ[0]],
          a1 = sig[sigBase + pcQ[1]],
          a2 = sig[sigBase + pcQ[2]],
          a3 = sig[sigBase + pcQ[3]],
          a4 = sig[sigBase + pcQ[4]],
          a5 = sig[sigBase + pcQ[5]],
          a6 = sig[sigBase + pcQ[6]],
          a7 = sig[sigBase + pcQ[7]],
          a8 = sig[sigBase + pcQ[8]],
          a9 = sig[sigBase + pcQ[9]],
          a10 = sig[sigBase + pcQ[10]];

        if (this.isSharedRom) {
          for (let slice = 0; slice < 16; slice++) {
            sig[sigBase + 4 + slice] = evalU11SliceShared(
              this.sharedRom,
              slice * 64,
              a0, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10
            );
          }
        } else {
          for (let slice = 0; slice < 16; slice++) {
            sig[sigBase + 4 + slice] = evalU11SliceDistinct(
              this.distinctRom,
              romGroupBase + slice * ROM_WORDS,
              a0, a1, a2, a3, a4, a5, a6, a7, a8, a9, a10
            );
          }
        }

        // High PC (>= 2048 -> progRam or HALT)
        const highPc = (active & sig[sigBase + pcQ[11]]) >>> 0;
        if (highPc !== 0) {
          for (let lane = 0; lane < 32; lane++) {
            if (((highPc >>> lane) & 1) === 0) continue;
            let pc = 0;
            for (let b = 0; b < 12; b++) {
              pc |= ((sig[sigBase + pcQ[b]] >>> lane) & 1) << b;
            }
            const ioBase = (g * 32 + lane) * IO_STRIDE;
            const word =
              pc >= 2048 && pc < 2304
                ? readPackedWord16(io, ioBase + IO_PROG_RAM_BASE, pc - 2048)
                : 0xf005;
            const m = (1 << lane) >>> 0;
            for (let b = 0; b < 16; b++) {
              if ((word >>> b) & 1) {
                sig[sigBase + 4 + b] = (sig[sigBase + 4 + b] | m) >>> 0;
              } else {
                sig[sigBase + 4 + b] = (sig[sigBase + 4 + b] & ~m) >>> 0;
              }
            }
          }
        }

        // 2. Optional MISC.LDROM fetch
        const isLdrom =
          (active &
            sig[sigBase + 4 + 15] &
            sig[sigBase + 4 + 14] &
            sig[sigBase + 4 + 13] &
            sig[sigBase + 4 + 12] &
            ~sig[sigBase + 4 + 3] &
            sig[sigBase + 4 + 2] &
            sig[sigBase + 4 + 1] &
            ~sig[sigBase + 4 + 0]) >>>
          0;
        if (isLdrom !== 0) {
          const la0 = sig[sigBase + regQ[24]],
            la1 = sig[sigBase + regQ[25]],
            la2 = sig[sigBase + regQ[26]],
            la3 = sig[sigBase + regQ[27]],
            la4 = sig[sigBase + regQ[28]],
            la5 = sig[sigBase + regQ[29]],
            la6 = sig[sigBase + regQ[30]],
            la7 = sig[sigBase + regQ[31]],
            la8 = sig[sigBase + regQ[16]],
            la9 = sig[sigBase + regQ[17]],
            la10 = sig[sigBase + regQ[18]];
          if (this.isSharedRom) {
            for (let slice = 0; slice < 8; slice++) {
              sig[sigBase + 28 + slice] = evalU11SliceShared(
                this.sharedRom,
                slice * 64,
                la0, la1, la2, la3, la4, la5, la6, la7, la8, la9, la10
              );
            }
          } else {
            for (let slice = 0; slice < 8; slice++) {
              sig[sigBase + 28 + slice] = evalU11SliceDistinct(
                this.distinctRom,
                romGroupBase + slice * ROM_WORDS,
                la0, la1, la2, la3, la4, la5, la6, la7, la8, la9, la10
              );
            }
          }
          const ldHi = (isLdrom & sig[sigBase + regQ[19]]) >>> 0;
          if (ldHi !== 0) {
            for (let lane = 0; lane < 32; lane++) {
              if (((ldHi >>> lane) & 1) === 0) continue;
              let r2 = 0;
              let r3 = 0;
              for (let b = 0; b < 4; b++) r2 |= ((sig[sigBase + regQ[16 + b]] >>> lane) & 1) << b;
              for (let b = 0; b < 8; b++) r3 |= ((sig[sigBase + regQ[24 + b]] >>> lane) & 1) << b;
              const a12 = (r2 << 8) | r3;
              const ioBase = (g * 32 + lane) * IO_STRIDE;
              const bv =
                a12 >= 2048 && a12 < 2304
                  ? readPackedWord16(io, ioBase + IO_PROG_RAM_BASE, a12 - 2048) & 0xff
                  : 0x05;
              const m = (1 << lane) >>> 0;
              for (let b = 0; b < 8; b++) {
                if ((bv >>> b) & 1) {
                  sig[sigBase + 28 + b] = (sig[sigBase + 28 + b] | m) >>> 0;
                } else {
                  sig[sigBase + 28 + b] = (sig[sigBase + 28 + b] & ~m) >>> 0;
                }
              }
            }
          }
        }

        // 3. CPU Combinational Phase A (1,495 junctions)
        for (let i = 0; i < phaseAGates.length; i += 3) {
          sig[sigBase + phaseAGates[i]] = nand32(
            sig[sigBase + phaseAGates[i + 1]],
            sig[sigBase + phaseAGates[i + 2]]
          );
        }

        // 4. RAM 8-to-240 Address & WE Decoder (1,154 junctions)
        for (let i = 0; i < 8; i++) {
          const av = sig[sigBase + memAddrWires[i]];
          sA[i] = av;
          sNa[i] = nand32(av, av);
        }
        for (let k = 0; k < 16; k++) {
          const b3 = k & 8 ? sA[3] : sNa[3];
          const b2 = k & 4 ? sA[2] : sNa[2];
          const b1 = k & 2 ? sA[1] : sNa[1];
          const b0 = k & 1 ? sA[0] : sNa[0];
          sLo[k] = and2(and2(b3, b2), and2(b1, b0));
        }
        for (let k = 0; k < 15; k++) {
          const b3 = k & 8 ? sA[7] : sNa[7];
          const b2 = k & 4 ? sA[6] : sNa[6];
          const b1 = k & 2 ? sA[5] : sNa[5];
          const b0 = k & 1 ? sA[4] : sNa[4];
          sHi[k] = and2(and2(b3, b2), and2(b1, b0));
        }
        const wrEn = (active & sig[sigBase + memWriteEnWire]) >>> 0;
        for (let r = 0; r < RAM_BYTES; r++) {
          const rsel = and2(sHi[r >>> 4], sLo[r & 15]);
          sRowWe[r] = and2(rsel, wrEn);
        }

        // 5. RAM 8 x 240:1 Binary Read MUX Trees (5,736 junctions)
        const ma0 = sA[0], mna0 = sNa[0];
        const ma1 = sA[1], mna1 = sNa[1];
        const ma2 = sA[2], mna2 = sNa[2];
        const ma3 = sA[3], mna3 = sNa[3];
        const ma4 = sA[4], mna4 = sNa[4];
        const ma5 = sA[5], mna5 = sNa[5];
        const ma6 = sA[6], mna6 = sNa[6];
        const ma7 = sA[7], mna7 = sNa[7];

        for (let bit = 0; bit < 8; bit++) {
          for (let page = 0; page < 15; page++) {
            const base = ramBase + page * 128 + bit;
            const c0 = mux3(ma0, mna0, ramQ[base + 0], ramQ[base + 8]);
            const c1 = mux3(ma0, mna0, ramQ[base + 16], ramQ[base + 24]);
            const d0 = mux3(ma1, mna1, c0, c1);
            const c2 = mux3(ma0, mna0, ramQ[base + 32], ramQ[base + 40]);
            const c3 = mux3(ma0, mna0, ramQ[base + 48], ramQ[base + 56]);
            const d1 = mux3(ma1, mna1, c2, c3);
            const e0 = mux3(ma2, mna2, d0, d1);
            const c4 = mux3(ma0, mna0, ramQ[base + 64], ramQ[base + 72]);
            const c5 = mux3(ma0, mna0, ramQ[base + 80], ramQ[base + 88]);
            const d2 = mux3(ma1, mna1, c4, c5);
            const c6 = mux3(ma0, mna0, ramQ[base + 96], ramQ[base + 104]);
            const c7 = mux3(ma0, mna0, ramQ[base + 112], ramQ[base + 120]);
            const d3 = mux3(ma1, mna1, c6, c7);
            const e1 = mux3(ma2, mna2, d2, d3);
            sPageOuts[page] = mux3(ma3, mna3, e0, e1);
          }
          const l4_0 = mux3(ma4, mna4, sPageOuts[0], sPageOuts[1]);
          const l4_1 = mux3(ma4, mna4, sPageOuts[2], sPageOuts[3]);
          const l4_2 = mux3(ma4, mna4, sPageOuts[4], sPageOuts[5]);
          const l4_3 = mux3(ma4, mna4, sPageOuts[6], sPageOuts[7]);
          const l4_4 = mux3(ma4, mna4, sPageOuts[8], sPageOuts[9]);
          const l4_5 = mux3(ma4, mna4, sPageOuts[10], sPageOuts[11]);
          const l4_6 = mux3(ma4, mna4, sPageOuts[12], sPageOuts[13]);
          const l4_7 = sPageOuts[14];
          const l5_0 = mux3(ma5, mna5, l4_0, l4_1);
          const l5_1 = mux3(ma5, mna5, l4_2, l4_3);
          const l5_2 = mux3(ma5, mna5, l4_4, l4_5);
          const l5_3 = mux3(ma5, mna5, l4_6, l4_7);
          const l6_0 = mux3(ma6, mna6, l5_0, l5_1);
          const l6_1 = mux3(ma6, mna6, l5_2, l5_3);
          sRamOut[bit] = mux3(ma7, mna7, l6_0, l6_1);
        }

        // Route RAM (< 240) or MMIO (>= 240) into MEM_IN[20..27]
        const isMmio = (sA[7] & sA[6] & sA[5] & sA[4]) >>> 0;
        const rdEn = (active & sig[sigBase + memReadEnWire]) >>> 0;
        const ramRdMask = (rdEn & ~isMmio) >>> 0;
        for (let b = 0; b < 8; b++) {
          sig[sigBase + 20 + b] = (sRamOut[b] & ramRdMask) >>> 0;
        }

        const mmioRd = (rdEn & isMmio) >>> 0;
        if (mmioRd !== 0) {
          for (let lane = 0; lane < 32; lane++) {
            if (((mmioRd >>> lane) & 1) === 0) continue;
            let addr = 0;
            for (let b = 0; b < 8; b++) addr |= ((sA[b] >>> lane) & 1) << b;
            const ioBase = (g * 32 + lane) * IO_STRIDE;
            let val = 0;
            if (addr === 0xf1) {
              const head = io[ioBase + IO_RX_HEAD];
              const tail = io[ioBase + IO_RX_TAIL];
              if (head !== tail) {
                val = readPackedByte(io, ioBase + IO_RX_RING_BASE, head & IO_RX_RING_MASK);
                io[ioBase + IO_RX_HEAD] = (head + 1) >>> 0;
              }
            } else if (addr === 0xf2) {
              const hasRx = io[ioBase + IO_RX_HEAD] !== io[ioBase + IO_RX_TAIL] ? 1 : 0;
              val = hasRx | 2;
            }
            const m = (1 << lane) >>> 0;
            for (let b = 0; b < 8; b++) {
              if ((val >>> b) & 1) {
                sig[sigBase + 20 + b] = (sig[sigBase + 20 + b] | m) >>> 0;
              } else {
                sig[sigBase + 20 + b] = (sig[sigBase + 20 + b] & ~m) >>> 0;
              }
            }
          }
        }

        // 6. CPU Combinational Phase B (136 junctions)
        for (let i = 0; i < phaseBGates.length; i += 3) {
          sig[sigBase + phaseBGates[i]] = nand32(
            sig[sigBase + phaseBGates[i + 1]],
            sig[sigBase + phaseBGates[i + 2]]
          );
        }

        // 7. MMIO Writes (0xF0 TX, 0xF3..0xF5 progRam)
        for (let b = 0; b < 8; b++) {
          sDw[b] = sig[sigBase + memDataWires[b]];
        }
        const mmioWr = (wrEn & isMmio) >>> 0;
        if (mmioWr !== 0) {
          for (let lane = 0; lane < 32; lane++) {
            if (((mmioWr >>> lane) & 1) === 0) continue;
            let addr = 0;
            let val = 0;
            for (let b = 0; b < 8; b++) {
              addr |= ((sA[b] >>> lane) & 1) << b;
              val |= ((sDw[b] >>> lane) & 1) << b;
            }
            const ioBase = (g * 32 + lane) * IO_STRIDE;
            if (addr === 0xf0) {
              const tIdx = io[ioBase + IO_TX_TAIL];
              writePackedByte(io, ioBase + IO_TX_RING_BASE, tIdx & IO_TX_RING_MASK, val);
              io[ioBase + IO_TX_TAIL] = (tIdx + 1) >>> 0;
            } else if (addr === 0xf3) {
              io[ioBase + IO_PROG_ADDR] = val & 0xff;
            } else if (addr === 0xf4) {
              io[ioBase + IO_PROG_HI] = val & 0xff;
            } else if (addr === 0xf5) {
              const pa = io[ioBase + IO_PROG_ADDR] & 0xff;
              const word = ((io[ioBase + IO_PROG_HI] & 0xff) << 8) | (val & 0xff);
              writePackedWord16(io, ioBase + IO_PROG_RAM_BASE, pa, word);
              io[ioBase + IO_PROG_ADDR] = (pa + 1) & 0xff;
            }
          }
        }

        // 8. RAM 1,920 Gated Cross-Coupled NAND SR Latches (7,680 junctions)
        for (let idx = 0; idx < RAM_BITS; idx++) {
          const we = sRowWe[idx >>> 3];
          const d = sDw[idx & 7];
          let yq = ramQ[ramBase + idx];
          let yqb = nand32(yq, yq);
          for (let p = 0; p < 2; p++) {
            const sm = nand32(d, we);
            const rm = nand32(sm, we);
            yq = nand32(sm, yqb);
            yqb = nand32(rm, yq);
          }
          const smH = nand32(d, 0);
          const rmH = nand32(smH, 0);
          yq = nand32(smH, yqb);
          yqb = nand32(rmH, yq);
          ramQ[ramBase + idx] = yq;
        }

        // 9. CPU 95 Two-Phase Master-Slave DFFs (760 junctions)
        // Phase 1: Master latches
        for (let i = 0; i < latchCount; i++) {
          const lb = i * 9;
          const d = sig[sigBase + latches[lb + 0]];
          const sm = nand32(d, active);
          const rm = nand32(sm, active);
          let qm = sig[sigBase + latches[lb + 3]];
          let qmb = sig[sigBase + latches[lb + 4]];
          for (let p = 0; p < 2; p++) {
            qm = nand32(sm, qmb);
            qmb = nand32(rm, qm);
          }
          sLatchQm[i] = qm;
          sLatchQmb[i] = qmb;
        }
        // Phase 2: Slave latches
        for (let i = 0; i < latchCount; i++) {
          const lb = i * 9;
          const qm = sLatchQm[i];
          const qmb = sLatchQmb[i];
          const ss = nand32(qm, active);
          const rs = nand32(ss, active);
          let q = sig[sigBase + latches[lb + 7]];
          let qb = sig[sigBase + latches[lb + 8]];
          for (let p = 0; p < 2; p++) {
            q = nand32(ss, qb);
            qb = nand32(rs, q);
          }
          sig[sigBase + latches[lb + 1]] = 0xffffffff;
          sig[sigBase + latches[lb + 2]] = 0xffffffff;
          sig[sigBase + latches[lb + 3]] = qm;
          sig[sigBase + latches[lb + 4]] = qmb;
          sig[sigBase + latches[lb + 5]] = 0xffffffff;
          sig[sigBase + latches[lb + 6]] = 0xffffffff;
          sig[sigBase + latches[lb + 7]] = q;
          sig[sigBase + latches[lb + 8]] = qb;
        }

        for (let lane = 0; lane < 32; lane++) {
          if ((active >>> lane) & 1) {
            const ioBase = (g * 32 + lane) * IO_STRIDE;
            io[ioBase + IO_CYCLES] = (io[ioBase + IO_CYCLES] + 1) >>> 0;
          }
        }
      }

      if (traceBuf) {
        for (let lane = 0; lane < 32; lane++) {
          const m = g * 32 + lane;
          const tBase = (m * cycles + cyc) * TRACE_STRIDE;
          let regsP = 0;
          for (let r = 0; r < 4; r++) {
            let rv = 0;
            for (let b = 0; b < 8; b++) rv |= ((sig[sigBase + regQ[r * 8 + b]] >>> lane) & 1) << b;
            regsP |= rv << (r * 8);
          }
          let pc = 0;
          for (let b = 0; b < 12; b++) pc |= ((sig[sigBase + pcQ[b]] >>> lane) & 1) << b;
          const z = (sig[sigBase + flagZ] >>> lane) & 1;
          const c = (sig[sigBase + flagC] >>> lane) & 1;
          const h = (sig[sigBase + flagHalt] >>> lane) & 1;

          let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
          for (let b = 0; b < 12; b++) {
            s0 |= ((sig[sigBase + stackQ[0 + b]] >>> lane) & 1) << b;
            s1 |= ((sig[sigBase + stackQ[12 + b]] >>> lane) & 1) << b;
            s2 |= ((sig[sigBase + stackQ[24 + b]] >>> lane) & 1) << b;
            s3 |= ((sig[sigBase + stackQ[36 + b]] >>> lane) & 1) << b;
          }
          const ioBase = m * IO_STRIDE;
          traceBuf[tBase + 0] = regsP >>> 0;
          traceBuf[tBase + 1] = (pc | (z << 12) | (c << 13) | (h << 14)) >>> 0;
          traceBuf[tBase + 2] = (s0 | (s1 << 16)) >>> 0;
          traceBuf[tBase + 3] = (s2 | (s3 << 16)) >>> 0;
          traceBuf[tBase + 4] = io[ioBase + IO_CYCLES];
          traceBuf[tBase + 5] = io[ioBase + IO_TX_TAIL];
          for (let w = 0; w < 60; w++) {
            let packed = 0;
            for (let k = 0; k < 4; k++) {
              const row = w * 4 + k;
              let bv = 0;
              for (let b = 0; b < 8; b++) {
                bv |= ((ramQ[ramBase + row * 8 + b] >>> lane) & 1) << b;
              }
              packed |= bv << (k * 8);
            }
            traceBuf[tBase + 6 + w] = packed >>> 0;
          }
        }
      }
    }
  }

  async stepCycles(cycles: number, signal?: AbortSignal): Promise<void> {
    if (cycles <= 0) {
      this.lastStepComputeMs = 0;
      this.lastStepMaxSliceMs = 0;
      return;
    }
    let sliceStart = performance.now();
    let totalComputeMs = 0;
    let maxSliceMs = 0;
    for (let g = 0; g < this.groupCount; g++) {
      throwIfAborted(signal);
      const gt0 = performance.now();
      this.runGroup(g, cycles, null);
      const now = performance.now();
      totalComputeMs += Math.max(0.01, now - gt0);
      const sliceElapsed = now - sliceStart;
      if (sliceElapsed > maxSliceMs) maxSliceMs = sliceElapsed;
      if (g + 1 < this.groupCount && sliceElapsed >= DEFAULT_CPU_SLICE_BUDGET_MS) {
        await yieldToNextFrame(signal);
        sliceStart = performance.now();
      }
    }
    this.lastStepComputeMs = Math.max(0.05, totalComputeMs);
    this.lastStepMaxSliceMs = Math.max(0.05, maxSliceMs);
  }

  async stepCyclesWithTrace(cycles: number, signal?: AbortSignal): Promise<Uint32Array> {
    const trace = new Uint32Array(this.machineCount * cycles * TRACE_STRIDE);
    let sliceStart = performance.now();
    for (let g = 0; g < this.groupCount; g++) {
      throwIfAborted(signal);
      this.runGroup(g, cycles, trace);
      if (g + 1 < this.groupCount && performance.now() - sliceStart >= DEFAULT_CPU_SLICE_BUDGET_MS) {
        await yieldToNextFrame(signal);
        sliceStart = performance.now();
      }
    }
    return trace;
  }

  async stepCyclesWithSampleTrace(
    cycles: number,
    sampleIndices: Uint32Array,
    signal?: AbortSignal
  ): Promise<Uint32Array> {
    const S = sampleIndices.length;
    const out = new Uint32Array(cycles * S * 3);
    if (cycles <= 0 || S === 0) return out;
    const t = this.tables;
    const sigStride = t.totalCpuSignals;
    let sliceStart = performance.now();
    for (let cyc = 0; cyc < cycles; cyc++) {
      throwIfAborted(signal);
      for (let g = 0; g < this.groupCount; g++) {
        throwIfAborted(signal);
        this.runGroup(g, 1, null);
        if (
          (g + 1 < this.groupCount || cyc + 1 < cycles) &&
          performance.now() - sliceStart >= DEFAULT_CPU_SLICE_BUDGET_MS
        ) {
          await yieldToNextFrame(signal);
          sliceStart = performance.now();
        }
      }
      for (let s = 0; s < S; s++) {
        const m = sampleIndices[s];
        const g = Math.floor(m / LANES_PER_GROUP);
        const lane = m % LANES_PER_GROUP;
        const sigBase = g * sigStride;
        const ramBase = g * RAM_BITS;
        const ioBase = m * IO_STRIDE;

        let regsP = 0;
        for (let r = 0; r < 4; r++) {
          let rv = 0;
          for (let b = 0; b < 8; b++) {
            rv |= ((this.sigBuf[sigBase + t.regQ[r * 8 + b]] >>> lane) & 1) << b;
          }
          regsP |= rv << (r * 8);
        }

        let fibA = 0;
        let fibB = 0;
        let fibN = 0;
        for (let b = 0; b < 8; b++) {
          fibA |= ((this.ramQBuf[ramBase + 0x48 * 8 + b] >>> lane) & 1) << b;
          fibB |= ((this.ramQBuf[ramBase + 0x49 * 8 + b] >>> lane) & 1) << b;
          fibN |= ((this.ramQBuf[ramBase + 0x4a * 8 + b] >>> lane) & 1) << b;
        }
        const z = (this.sigBuf[sigBase + t.flagZ] >>> lane) & 1;
        const c = (this.sigBuf[sigBase + t.flagC] >>> lane) & 1;
        const h = (this.sigBuf[sigBase + t.flagHalt] >>> lane) & 1;
        const flags = z | (c << 1) | (h << 2);

        let pc = 0;
        for (let b = 0; b < 12; b++) {
          pc |= ((this.sigBuf[sigBase + t.pcQ[b]] >>> lane) & 1) << b;
        }
        const txTail = this.ioBuf[ioBase + IO_TX_TAIL] & 0xffff;

        const base = (cyc * S + s) * 3;
        out[base + 0] = regsP >>> 0;
        out[base + 1] = (fibA | (fibB << 8) | (fibN << 16) | (flags << 24)) >>> 0;
        out[base + 2] = (pc | (txTail << 16)) >>> 0;
      }
    }
    return out;
  }

  async readAllTxStrings(): Promise<string[]> {
    const out: string[] = new Array(this.machineCount);
    for (let m = 0; m < this.machineCount; m++) {
      const base = m * IO_STRIDE;
      const total = this.ioBuf[base + IO_TX_TAIL];
      const count = Math.min(total, IO_TX_RING_BYTES);
      const start = total > IO_TX_RING_BYTES ? total - IO_TX_RING_BYTES : 0;
      let s = '';
      for (let i = start; i < total; i++) {
        s += String.fromCharCode(readPackedByte(this.ioBuf, base + IO_TX_RING_BASE, i & IO_TX_RING_MASK));
      }
      void count;
      out[m] = s;
    }
    return out;
  }

  async readMachineSnapshots(machineIndices: readonly number[]): Promise<MachineStateSnapshot[]> {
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
        for (let b = 0; b < 8; b++) rv |= ((this.sigBuf[sigBase + t.regQ[r * 8 + b]] >>> lane) & 1) << b;
        regs[r] = rv;
      }
      let pc = 0;
      for (let b = 0; b < 12; b++) pc |= ((this.sigBuf[sigBase + t.pcQ[b]] >>> lane) & 1) << b;
      const stack: [number, number, number, number] = [0, 0, 0, 0];
      for (let s = 0; s < 4; s++) {
        let sv = 0;
        for (let b = 0; b < 12; b++) sv |= ((this.sigBuf[sigBase + t.stackQ[s * 12 + b]] >>> lane) & 1) << b;
        stack[s] = sv;
      }
      const ram = new Uint8Array(RAM_BYTES);
      for (let row = 0; row < RAM_BYTES; row++) {
        let bv = 0;
        for (let b = 0; b < 8; b++) bv |= ((this.ramQBuf[ramBase + row * 8 + b] >>> lane) & 1) << b;
        ram[row] = bv;
      }
      snaps.push({
        regs,
        pc,
        stack,
        z: (this.sigBuf[sigBase + t.flagZ] >>> lane) & 1,
        c: (this.sigBuf[sigBase + t.flagC] >>> lane) & 1,
        halt: (this.sigBuf[sigBase + t.flagHalt] >>> lane) & 1,
        cycles: this.ioBuf[ioBase + IO_CYCLES],
        txTail: this.ioBuf[ioBase + IO_TX_TAIL],
        ram,
      });
    }
    return snaps;
  }

  dispose(): void {
    // Nothing to free on CPU
  }
}
