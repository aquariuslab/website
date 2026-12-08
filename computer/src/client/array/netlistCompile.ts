import { AQ8R_NETLIST, EXT, type Aq8rNetlist } from '../vendor/computer/netlist';
import {
  RAM_DECODER_JUNCTIONS,
  RAM_LATCH_JUNCTIONS,
  RAM_READ_MUX_JUNCTIONS,
  RAM_TOTAL_JUNCTIONS,
  ROM_TOTAL_JUNCTIONS,
} from '../vendor/computer/junctionMemory';
import { ROM_WORDS } from '../vendor/computer/isa';

export const CPU_TOTAL_JUNCTIONS = AQ8R_NETLIST.junctionCount; // 2,391
export const TOTAL_JUNCTIONS_PER_MACHINE =
  CPU_TOTAL_JUNCTIONS + ROM_TOTAL_JUNCTIONS + RAM_TOTAL_JUNCTIONS; // 180,737

export const LANES_PER_GROUP = 32;
export const RAM_BYTES = 240;
export const RAM_BITS = RAM_BYTES * 8; // 1,920

export interface CompiledLevel {
  readonly offset: number;
  readonly count: number;
}

export interface CompiledAq8rTables {
  readonly totalCpuSignals: number;
  readonly phaseAGates: Uint32Array; // [out, a, b, ...]
  readonly phaseALevels: readonly CompiledLevel[];
  readonly phaseBGates: Uint32Array; // [out, a, b, ...]
  readonly phaseBLevels: readonly CompiledLevel[];
  /** 95 latches x 9 fields: dIn, sm, rm, qm, qmb, ss, rs, q, qb */
  readonly latches: Uint32Array;
  readonly latchCount: number;
  readonly regQ: Uint32Array; // 32
  readonly pcQ: Uint32Array; // 12
  readonly stackQ: Uint32Array; // 48
  readonly memAddrWires: Uint32Array; // 8
  readonly memDataWires: Uint32Array; // 8
  readonly flagZ: number;
  readonly flagC: number;
  readonly flagHalt: number;
  readonly memReadEnWire: number;
  readonly memWriteEnWire: number;
}

function leveliseCombSubset(
  nodes: readonly number[],
  inA: Uint16Array,
  inB: Uint16Array
): { gates: Uint32Array; levels: CompiledLevel[] } {
  const nodeSet = new Set<number>(nodes);
  const depth = new Map<number, number>();
  let maxD = 0;

  for (let i = 0; i < nodes.length; i++) {
    const idx = nodes[i];
    const a = inA[idx];
    const b = inB[idx];
    const da = nodeSet.has(a) ? (depth.get(a) ?? 0) : 0;
    const db = nodeSet.has(b) ? (depth.get(b) ?? 0) : 0;
    const d = Math.max(da, db) + 1;
    depth.set(idx, d);
    if (d > maxD) maxD = d;
  }

  const buckets: number[][] = Array.from({ length: maxD }, () => []);
  for (let i = 0; i < nodes.length; i++) {
    const idx = nodes[i];
    buckets[(depth.get(idx) ?? 1) - 1].push(idx);
  }

  const gates = new Uint32Array(nodes.length * 3);
  const levels: CompiledLevel[] = [];
  let off = 0;
  for (let l = 0; l < buckets.length; l++) {
    const bucket = buckets[l];
    if (bucket.length === 0) continue;
    levels.push({ offset: off, count: bucket.length });
    for (let k = 0; k < bucket.length; k++) {
      const idx = bucket[k];
      gates[off * 3 + 0] = idx;
      gates[off * 3 + 1] = inA[idx];
      gates[off * 3 + 2] = inB[idx];
      off++;
    }
  }
  return { gates, levels };
}

/**
 * Split the vendored AQ-8R combinational netlist into:
 * - Phase A (independent of MEM_IN[20..27], runs before RAM/MMIO read), and
 * - Phase B (depends on MEM_IN[20..27], runs after RAM/MMIO read),
 * and levelise each into exact DAG depth layers for parallel bit-sliced evaluation.
 */
export function compileAq8rBitSlicedTables(net: Aq8rNetlist = AQ8R_NETLIST): CompiledAq8rTables {
  const { inA, inB, combOrder } = net;

  const memDep = new Set<number>();
  for (let i = EXT.MEM_IN_BASE; i < EXT.MEM_IN_BASE + 8; i++) {
    memDep.add(i);
  }
  for (let i = 0; i < combOrder.length; i++) {
    const idx = combOrder[i];
    if (memDep.has(inA[idx]) || memDep.has(inB[idx])) {
      memDep.add(idx);
    }
  }

  const phaseANodes: number[] = [];
  const phaseBNodes: number[] = [];
  for (let i = 0; i < combOrder.length; i++) {
    const idx = combOrder[i];
    if (memDep.has(idx)) {
      phaseBNodes.push(idx);
    } else {
      phaseANodes.push(idx);
    }
  }

  const bSet = new Set(phaseBNodes);
  for (let i = 0; i < phaseANodes.length; i++) {
    const idx = phaseANodes[i];
    if (bSet.has(inA[idx]) || bSet.has(inB[idx])) {
      throw new Error(`Phase A gate ${idx} unexpectedly depends on Phase B`);
    }
  }

  const phaseA = leveliseCombSubset(phaseANodes, inA, inB);
  const phaseB = leveliseCombSubset(phaseBNodes, inA, inB);

  const latches = new Uint32Array(net.latches.length * 9);
  for (let i = 0; i < net.latches.length; i++) {
    const l = net.latches[i];
    const base = i * 9;
    latches[base + 0] = l.dIn;
    latches[base + 1] = l.sm;
    latches[base + 2] = l.rm;
    latches[base + 3] = l.qm;
    latches[base + 4] = l.qmb;
    latches[base + 5] = l.ss;
    latches[base + 6] = l.rs;
    latches[base + 7] = l.q;
    latches[base + 8] = l.qb;
  }

  const regQ = new Uint32Array(32);
  for (let r = 0; r < 4; r++) {
    for (let b = 0; b < 8; b++) {
      regQ[r * 8 + b] = net.regQ[r][b];
    }
  }

  const pcQ = new Uint32Array(net.pcQ);

  const stackQ = new Uint32Array(48);
  for (let s = 0; s < 4; s++) {
    for (let b = 0; b < 12; b++) {
      stackQ[s * 12 + b] = net.stackQ[s][b];
    }
  }

  return {
    totalCpuSignals: net.totalSignals,
    phaseAGates: phaseA.gates,
    phaseALevels: phaseA.levels,
    phaseBGates: phaseB.gates,
    phaseBLevels: phaseB.levels,
    latches,
    latchCount: net.latches.length,
    regQ,
    pcQ,
    stackQ,
    memAddrWires: new Uint32Array(net.memAddrWires),
    memDataWires: new Uint32Array(net.memDataWires),
    flagZ: net.flagZ,
    flagC: net.flagC,
    flagHalt: net.flagHalt,
    memReadEnWire: net.memReadEnWire,
    memWriteEnWire: net.memWriteEnWire,
  };
}

export const COMPILED_AQ8R_TABLES: CompiledAq8rTables = compileAq8rBitSlicedTables();

/**
 * Pack a single 2048-word ROM image into 16 bit-slices x 64 uint32 words (4,096 bytes).
 * Bit (addr & 31) of out[slice * 64 + (addr >> 5)] equals bit `slice` of romWords[addr].
 */
export function packSharedRom(romWords: Uint16Array): Uint32Array {
  const packed = new Uint32Array(16 * 64);
  const len = Math.min(ROM_WORDS, romWords.length);
  for (let addr = 0; addr < len; addr++) {
    const w = romWords[addr];
    if (w === 0) continue;
    const wi = addr >> 5;
    const bitMask = (1 << (addr & 31)) >>> 0;
    for (let slice = 0; slice < 16; slice++) {
      if ((w >>> slice) & 1) {
        packed[slice * 64 + wi] = (packed[slice * 64 + wi] | bitMask) >>> 0;
      }
    }
  }
  return packed;
}

/**
 * Pack up to `numGroups * 32` distinct ROM images into bit-sliced layout:
 * out[group * 16 * 2048 + slice * 2048 + addr] has bit `lane` set iff
 * roms[group * 32 + lane][addr] has bit `slice` set.
 */
export function packDistinctRoms(roms: readonly Uint16Array[], numGroups: number): Uint32Array {
  const stride = 16 * ROM_WORDS;
  const packed = new Uint32Array(numGroups * stride);
  for (let g = 0; g < numGroups; g++) {
    const gBase = g * stride;
    for (let lane = 0; lane < LANES_PER_GROUP; lane++) {
      const rom = roms[g * LANES_PER_GROUP + lane];
      if (!rom) continue;
      const laneBit = (1 << lane) >>> 0;
      const len = Math.min(ROM_WORDS, rom.length);
      for (let addr = 0; addr < len; addr++) {
        const w = rom[addr];
        if (w === 0) continue;
        for (let slice = 0; slice < 16; slice++) {
          if ((w >>> slice) & 1) {
            const idx = gBase + slice * ROM_WORDS + addr;
            packed[idx] = (packed[idx] | laneBit) >>> 0;
          }
        }
      }
    }
  }
  return packed;
}

/**
 * Create the exact initial CPU signal array for `numGroups` bit-sliced groups
 * (all 95 master-slave DFFs reset to Q=0, QBar=1, Sm=Rm=Ss=Rs=1).
 */
export function createInitialGroupSignals(
  numGroups: number,
  tables: CompiledAq8rTables = COMPILED_AQ8R_TABLES
): Uint32Array {
  const stride = tables.totalCpuSignals;
  const sig = new Uint32Array(numGroups * stride);
  for (let g = 0; g < numGroups; g++) {
    const base = g * stride;
    sig[base + EXT.CONST0] = 0;
    sig[base + EXT.CONST1] = 0xffffffff;
    for (let i = 0; i < tables.latchCount; i++) {
      const lBase = i * 9;
      const sm = tables.latches[lBase + 1];
      const rm = tables.latches[lBase + 2];
      const qm = tables.latches[lBase + 3];
      const qmb = tables.latches[lBase + 4];
      const ss = tables.latches[lBase + 5];
      const rs = tables.latches[lBase + 6];
      const q = tables.latches[lBase + 7];
      const qb = tables.latches[lBase + 8];
      sig[base + sm] = 0xffffffff;
      sig[base + rm] = 0xffffffff;
      sig[base + qm] = 0;
      sig[base + qmb] = 0xffffffff;
      sig[base + ss] = 0xffffffff;
      sig[base + rs] = 0xffffffff;
      sig[base + q] = 0;
      sig[base + qb] = 0xffffffff;
    }
  }
  return sig;
}

export const JUNCTION_BREAKDOWN = {
  cpu: CPU_TOTAL_JUNCTIONS,
  rom: ROM_TOTAL_JUNCTIONS,
  ramDecoder: RAM_DECODER_JUNCTIONS,
  ramLatches: RAM_LATCH_JUNCTIONS,
  ramReadMux: RAM_READ_MUX_JUNCTIONS,
  ram: RAM_TOTAL_JUNCTIONS,
  total: TOTAL_JUNCTIONS_PER_MACHINE,
} as const;
