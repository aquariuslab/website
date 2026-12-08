import {
  Aq8rRefMachine,
  BR_COND,
  MISC_SUB,
  OP,
  RAM_BYTES,
  encodeBr,
  encodeJ,
  encodeMisc,
  encodeR,
} from '../vendor/computer/isa';
import { Aq8rJunctionMachine } from '../vendor/computer/netlist';
import { TRACE_STRIDE, type Aq8rArrayBackend } from './cpuBitSlicedArray';
import { DEFAULT_CPU_SLICE_BUDGET_MS, throwIfAborted, yieldToNextFrame } from './deviceLimits';

export interface DifferentialProgramCase {
  readonly index: number;
  readonly rom: Uint16Array;
  readonly rxBytes: Uint8Array;
}

export interface ArrayDifferentialResult {
  readonly backend: 'webgpu' | 'cpu';
  readonly adapterName: string;
  readonly machineCount: number;
  readonly programsTested: number;
  readonly machineInstancesTested: number;
  readonly totalCyclesCompared: number;
  readonly disagreements: number;
  readonly firstMismatch: string | null;
  readonly elapsedMs: number;
  readonly passed: boolean;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generate the exact deterministic randomized program suite matching
 * `aquarius-engine/aquarius/engine/tests/aq8r-computer.test.ts` (seed 20261128).
 */
export function generateDifferentialPrograms(
  programCount = 1000,
  seed = 20261128,
  progLen = 28
): DifferentialProgramCase[] {
  const rng = mulberry32(seed);
  const cases: DifferentialProgramCase[] = new Array(programCount);

  for (let trial = 0; trial < programCount; trial++) {
    const rom = new Uint16Array(progLen + 2);
    for (let i = 0; i < progLen; i++) {
      const pick = Math.floor(rng() * 19);
      const rd = Math.floor(rng() * 4);
      const rs = Math.floor(rng() * 4);
      const imm = Math.floor(rng() * 256);
      const ramAddr = Math.floor(rng() * 32);
      let w = 0;
      switch (pick) {
        case 0: w = encodeR(OP.LDI, rd, 0, imm); break;
        case 1: w = encodeR(OP.ADD, rd, rs); break;
        case 2: w = encodeR(OP.SUB, rd, rs); break;
        case 3: w = encodeR(OP.AND, rd, rs); break;
        case 4: w = encodeR(OP.XOR, rd, rs); break;
        case 5: w = encodeR(OP.OR, rd, rs); break;
        case 6: w = encodeR(OP.ADDI, rd, 0, imm); break;
        case 7: w = encodeR(OP.CMPI, rd, 0, imm); break;
        case 8: w = encodeR(OP.LD, rd, 0, ramAddr); break;
        case 9: w = encodeR(OP.ST, rd, 0, ramAddr); break;
        case 10: w = encodeR(OP.LDR, rd, rs); break;
        case 11: w = encodeR(OP.STR, rd, rs); break;
        case 12: w = encodeJ(OP.JMP, Math.floor(rng() * progLen)); break;
        case 13: w = encodeJ(OP.JAL, Math.floor(rng() * progLen)); break;
        case 14: {
          const cond = Math.floor(rng() * 4);
          const target = Math.floor(rng() * progLen);
          w = encodeBr(cond as (typeof BR_COND)[keyof typeof BR_COND], target - (i + 1));
          break;
        }
        case 15: w = encodeMisc(MISC_SUB.RET); break;
        case 16: w = encodeMisc(MISC_SUB.MOV, rd, rs); break;
        case 17: w = encodeMisc(MISC_SUB.SHR, rd); break;
        default: {
          const mSub = [MISC_SUB.SHL, MISC_SUB.CMP, MISC_SUB.LDROM][Math.floor(rng() * 3)];
          w = encodeMisc(mSub, rd, rs);
          break;
        }
      }
      rom[i] = w;
    }
    rom[progLen] = encodeMisc(MISC_SUB.HALT);

    const rxBytes = new Uint8Array(8);
    for (let k = 0; k < 8; k++) {
      rxBytes[k] = Math.floor(rng() * 256);
    }

    cases[trial] = { index: trial, rom, rxBytes };
  }

  return cases;
}

/**
 * Quick differential spot-check used during adapter sizing ramp:
 * runs `cycles` cycles across all machines in `backend` with distinct randomized ROMs
 * and checks lane 0, middle lane, and final lane against `Aq8rRefMachine`.
 */
export async function runSizingSpotDifferential(
  backend: Aq8rArrayBackend,
  cycles = 12
): Promise<{ passed: boolean; mismatch: string | null }> {
  const M = backend.machineCount;
  const baseCases = generateDifferentialPrograms(Math.min(32, M), 20261129, 24);
  const roms: Uint16Array[] = new Array(M);
  const rxInputs: Uint8Array[] = new Array(M);
  for (let m = 0; m < M; m++) {
    const c = baseCases[m % baseCases.length];
    roms[m] = c.rom;
    rxInputs[m] = c.rxBytes;
  }

  backend.resetDistinctRoms(roms);
  backend.enqueueRxPerMachine(rxInputs);
  await backend.stepCycles(cycles);

  const checkIndices = Array.from(new Set([0, Math.floor(M / 2), M - 1]));
  const snaps = await backend.readMachineSnapshots(checkIndices);

  for (let i = 0; i < checkIndices.length; i++) {
    const m = checkIndices[i];
    const c = baseCases[m % baseCases.length];
    const ref = new Aq8rRefMachine(c.rom);
    for (let k = 0; k < c.rxBytes.length; k++) ref.bus.rxQueue.push(c.rxBytes[k]);
    for (let cyc = 0; cyc < cycles; cyc++) ref.step();
    const rSnap = ref.snapshot();
    const gSnap = snaps[i];

    if (
      gSnap.pc !== rSnap.pc ||
      gSnap.z !== rSnap.z ||
      gSnap.c !== rSnap.c ||
      gSnap.halt !== rSnap.halt ||
      gSnap.regs[0] !== rSnap.regs[0] ||
      gSnap.regs[1] !== rSnap.regs[1] ||
      gSnap.regs[2] !== rSnap.regs[2] ||
      gSnap.regs[3] !== rSnap.regs[3] ||
      gSnap.stack[0] !== rSnap.stack[0] ||
      gSnap.stack[1] !== rSnap.stack[1] ||
      gSnap.stack[2] !== rSnap.stack[2] ||
      gSnap.stack[3] !== rSnap.stack[3]
    ) {
      return {
        passed: false,
        mismatch: `lane ${m}: array(pc=${gSnap.pc},r=[${gSnap.regs}]) != ref(pc=${rSnap.pc},r=[${rSnap.regs}])`,
      };
    }
    for (let row = 0; row < RAM_BYTES; row++) {
      if (gSnap.ram[row] !== rSnap.ram[row]) {
        return {
          passed: false,
          mismatch: `lane ${m}: RAM[0x${row.toString(16)}] array=${gSnap.ram[row]} != ref=${rSnap.ram[row]}`,
        };
      }
    }
  }
  return { passed: true, mismatch: null };
}

/**
 * Full 1,000-program differential gate on the array at its sized machine count.
 * Compares EVERY register, PC, Z/C/HALT flag, all 4 call-stack slots, and ALL 240 RAM bytes
 * EVERY SINGLE CYCLE against `Aq8rRefMachine` (and cross-checks `Aq8rJunctionMachine` on samples).
 */
export async function runArrayDifferentialGate(
  backend: Aq8rArrayBackend,
  programCount = 1000,
  cyclesPerProgram = 24,
  onProgress?: (msg: string) => void,
  signal?: AbortSignal
): Promise<ArrayDifferentialResult> {
  const t0 = performance.now();
  const M = backend.machineCount;
  const cases = generateDifferentialPrograms(programCount, 20261128, 28);

  // Precompute exact single-machine reference traces for all `programCount` programs (chunked across frames!)
  const refTraces: ReturnType<Aq8rRefMachine['snapshot']>[][] = new Array(programCount);
  let disagreements = 0;
  let firstMismatch: string | null = null;
  let sliceStart = performance.now();

  for (let p = 0; p < programCount; p++) {
    throwIfAborted(signal);
    const c = cases[p];
    const ref = new Aq8rRefMachine(c.rom);
    for (let k = 0; k < c.rxBytes.length; k++) ref.bus.rxQueue.push(c.rxBytes[k]);
    const checkJunction = p % 100 === 0;
    const jn = checkJunction ? new Aq8rJunctionMachine(c.rom) : null;
    if (jn) {
      for (let k = 0; k < c.rxBytes.length; k++) jn.bus.rxQueue.push(c.rxBytes[k]);
    }
    const snaps: ReturnType<Aq8rRefMachine['snapshot']>[] = new Array(cyclesPerProgram);
    for (let cyc = 0; cyc < cyclesPerProgram; cyc++) {
      ref.step();
      const rSnap = ref.snapshot();
      if (jn) {
        jn.stepCycle();
        const jSnap = jn.snapshot();
        if (jSnap.pc !== rSnap.pc || jSnap.z !== rSnap.z || jSnap.c !== rSnap.c || jSnap.halt !== rSnap.halt) {
          disagreements++;
          if (!firstMismatch) firstMismatch = `prog ${p} cyc ${cyc}: single-machine junction != ref`;
        }
      }
      snaps[cyc] = rSnap;
    }
    refTraces[p] = snaps;

    if (performance.now() - sliceStart >= DEFAULT_CPU_SLICE_BUDGET_MS) {
      await yieldToNextFrame(signal);
      sliceStart = performance.now();
    }
  }

  const batchCount = Math.max(1, Math.ceil(programCount / M));
  let totalCyclesCompared = 0;
  let machineInstancesTested = 0;

  for (let b = 0; b < batchCount; b++) {
    throwIfAborted(signal);
    const startProg = b * M;
    const roms: Uint16Array[] = new Array(M);
    const rxInputs: Uint8Array[] = new Array(M);
    const progIds: number[] = new Array(M);

    for (let m = 0; m < M; m++) {
      const pId = (startProg + m) % programCount;
      progIds[m] = pId;
      roms[m] = cases[pId].rom;
      rxInputs[m] = cases[pId].rxBytes;
    }

    backend.resetDistinctRoms(roms);
    backend.enqueueRxPerMachine(rxInputs);
    const trace = await backend.stepCyclesWithTrace(cyclesPerProgram, signal);
    sliceStart = performance.now();

    for (let m = 0; m < M; m++) {
      machineInstancesTested++;
      const pId = progIds[m];
      const refSnaps = refTraces[pId];
      for (let cyc = 0; cyc < cyclesPerProgram; cyc++) {
        totalCyclesCompared++;
        const base = (m * cyclesPerProgram + cyc) * TRACE_STRIDE;
        const regsP = trace[base + 0];
        const fp = trace[base + 1];
        const s01 = trace[base + 2];
        const s23 = trace[base + 3];
        const snap = refSnaps[cyc];

        const gR0 = regsP & 0xff;
        const gR1 = (regsP >>> 8) & 0xff;
        const gR2 = (regsP >>> 16) & 0xff;
        const gR3 = (regsP >>> 24) & 0xff;
        const gPc = fp & 0xfff;
        const gZ = (fp >>> 12) & 1;
        const gC = (fp >>> 13) & 1;
        const gH = (fp >>> 14) & 1;
        const gS0 = s01 & 0xfff;
        const gS1 = (s01 >>> 16) & 0xfff;
        const gS2 = s23 & 0xfff;
        const gS3 = (s23 >>> 16) & 0xfff;

        if (
          gR0 !== snap.regs[0] ||
          gR1 !== snap.regs[1] ||
          gR2 !== snap.regs[2] ||
          gR3 !== snap.regs[3] ||
          gPc !== snap.pc ||
          gZ !== snap.z ||
          gC !== snap.c ||
          gH !== snap.halt ||
          gS0 !== snap.stack[0] ||
          gS1 !== snap.stack[1] ||
          gS2 !== snap.stack[2] ||
          gS3 !== snap.stack[3]
        ) {
          disagreements++;
          if (!firstMismatch) {
            firstMismatch = `batch=${b} lane=${m} prog=${pId} cyc=${cyc}: array(pc=${gPc},r=[${gR0},${gR1},${gR2},${gR3}],z=${gZ},c=${gC},h=${gH},s=[${gS0},${gS1},${gS2},${gS3}]) != ref(pc=${snap.pc},r=[${snap.regs}],z=${snap.z},c=${snap.c},h=${snap.halt},s=[${snap.stack}])`;
          }
          continue;
        }

        for (let row = 0; row < RAM_BYTES; row++) {
          const word = trace[base + 6 + (row >>> 2)];
          const gByte = (word >>> ((row & 3) * 8)) & 0xff;
          if (gByte !== snap.ram[row]) {
            disagreements++;
            if (!firstMismatch) {
              firstMismatch = `batch=${b} lane=${m} prog=${pId} cyc=${cyc}: RAM[0x${row.toString(16)}] array=${gByte} != ref=${snap.ram[row]}`;
            }
            break;
          }
        }
      }
      if ((m & 31) === 31 && performance.now() - sliceStart >= DEFAULT_CPU_SLICE_BUDGET_MS) {
        await yieldToNextFrame(signal);
        sliceStart = performance.now();
      }
    }

    if (onProgress && batchCount > 1) {
      const done = Math.min(programCount, (b + 1) * M);
      onProgress(`verified ${done}/${programCount} programs (${disagreements} disagreements)`);
    }
    if (b + 1 < batchCount) {
      await yieldToNextFrame(signal);
    }
  }

  const elapsedMs = Number(Math.max(0.01, performance.now() - t0).toFixed(1));
  return {
    backend: backend.kind,
    adapterName: backend.adapterName,
    machineCount: M,
    programsTested: programCount,
    machineInstancesTested,
    totalCyclesCompared,
    disagreements,
    firstMismatch,
    elapsedMs,
    passed: disagreements === 0,
  };
}
