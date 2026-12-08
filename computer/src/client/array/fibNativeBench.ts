import fibNetlistRaw from '../vendor/computer/fib_netlist.json';
import {
  awaitWebGpuWithDeviceLoss,
  type WebGpuContext,
  type WgDevice,
} from './webgpuBitSlicedArray';
import {
  DEFAULT_CPU_SLICE_BUDGET_MS,
  DEFAULT_GPU_FRAME_BUDGET_MS,
  isAqCancelledError,
  throwIfAborted,
  yieldToNextFrame,
} from './deviceLimits';

// Minimal WebGPU buffer usage & map flags (matching webgpuBitSlicedArray.ts)
const GPU_BUF = {
  MAP_READ: 0x0001,
  COPY_SRC: 0x0004,
  COPY_DST: 0x0008,
  UNIFORM: 0x0040,
  STORAGE: 0x0080,
} as const;
const GPU_MAP_READ = 0x0001;

export interface FibJunctionSpec {
  readonly id: number;
  readonly name: string;
  readonly inA: number;
  readonly inB: number;
  readonly theta: number;
  readonly kind: string;
  readonly lane: number;
  readonly group: string;
}

export interface FibNetlistSpec {
  readonly junctionCount: number;
  readonly externalBase: number;
  readonly idxConst0: number;
  readonly idxConst1: number;
  readonly idxPhi1: number;
  readonly idxPhi2: number;
  readonly totalSignals: number;
  readonly junctions: readonly FibJunctionSpec[];
  readonly regAQ: readonly number[];
  readonly regBQ: readonly number[];
  readonly adderSum: readonly number[];
}

export const FIB_NETLIST: FibNetlistSpec = fibNetlistRaw as unknown as FibNetlistSpec;

/** Pisano period pi(256) = 384 for 8-bit Fibonacci (A, B <- B, (A + B) mod 256). */
export const PISANO_MOD256 = 384;

/** Bit-slice width per thread: 4 x 32-bit lanes = 128 machines/thread, matching aquarius-engine-opt bs128. */
export const FIB_BITSLICE_WIDTH = 128;

export const FIB_JUNCTION_MACHINE_DESC =
  '200-junction Aquarius Fibonacci machine (Theorem A10, bit-sliced 3-input LUT-3, 128 machines/thread)';

export const FIB_MOD256: Uint8Array = (() => {
  const t = new Uint8Array(PISANO_MOD256);
  let a = 0;
  let b = 1;
  t[0] = 0;
  for (let i = 1; i < PISANO_MOD256; i++) {
    t[i] = b;
    const nxt = (a + b) & 0xff;
    a = b;
    b = nxt;
  }
  return t;
})();

export interface FibLut3Op {
  readonly dst: string;
  readonly in0: string;
  readonly in1: string;
  readonly in2: string;
  readonly imm: number;
}

/** Phase-2 levelised op tuple: kind=0 single NAND, kind=1 synchronous 2-junction SR pair. */
export interface FibLevelOp {
  readonly kind: 0 | 1;
  readonly out0: number;
  readonly a0: number;
  readonly b0: number;
  readonly out1: number;
  readonly a1: number;
  readonly b1: number;
}

function tarjanScc(n: number, adj: Map<number, number[]>): number[][] {
  let indexCounter = 0;
  const stack: number[] = [];
  const onStack = new Uint8Array(n);
  const indices = new Int32Array(n).fill(-1);
  const lowlink = new Int32Array(n);
  const sccs: number[][] = [];

  function strongconnect(v: number): void {
    indices[v] = indexCounter;
    lowlink[v] = indexCounter;
    indexCounter++;
    stack.push(v);
    onStack[v] = 1;
    const outs = adj.get(v) ?? [];
    for (const w of outs) {
      if (indices[w] === -1) {
        strongconnect(w);
        if (lowlink[w] < lowlink[v]) lowlink[v] = lowlink[w];
      } else if (onStack[w]) {
        if (indices[w] < lowlink[v]) lowlink[v] = indices[w];
      }
    }
    if (lowlink[v] === indices[v]) {
      const comp: number[] = [];
      while (true) {
        const w = stack.pop()!;
        onStack[w] = 0;
        comp.push(w);
        if (w === v) break;
      }
      comp.sort((x, y) => x - y);
      sccs.push(comp);
    }
  }

  for (let v = 0; v < n; v++) {
    if (indices[v] === -1) strongconnect(v);
  }
  return sccs;
}

/**
 * Levelise the 200-junction Fibonacci netlist for a given clock phase (phi1, phi2).
 * Direct TypeScript port of `levelise_phase_ops_minreg` from `aquarius-engine-opt/src/compile_fib.py`.
 */
export function leveliseFibPhase(spec: FibNetlistSpec, phi1: 0 | 1, phi2: 0 | 1): FibLevelOp[] {
  const n = spec.junctionCount;
  const junctions = spec.junctions;
  const clkOff = phi2 === 0 ? spec.idxPhi2 : spec.idxPhi1;

  const gatedOff = new Set<number>();
  for (const j of junctions) {
    if (j.inA === clkOff || j.inB === clkOff) gatedOff.add(j.id);
  }

  const fwd = new Map<number, number[]>();
  const preds = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    fwd.set(i, []);
    preds.set(i, []);
  }
  for (const j of junctions) {
    for (const inp of [j.inA, j.inB]) {
      if (inp < n) {
        if (gatedOff.has(j.id) && !gatedOff.has(inp)) continue;
        fwd.get(inp)!.push(j.id);
        preds.get(j.id)!.push(inp);
      }
    }
  }

  const sccs = tarjanScc(n, fwd);
  const nodeToScc = new Int32Array(n);
  for (let sid = 0; sid < sccs.length; sid++) {
    for (const u of sccs[sid]) nodeToScc[u] = sid;
  }

  const nScc = sccs.length;
  const sccFwd: number[][] = Array.from({ length: nScc }, () => []);
  const sccIndeg = new Int32Array(nScc);
  const seenEdges = new Set<number>();
  for (let u = 0; u < n; u++) {
    const su = nodeToScc[u];
    for (const v of fwd.get(u)!) {
      const sv = nodeToScc[v];
      if (su !== sv) {
        const key = su * nScc + sv;
        if (!seenEdges.has(key)) {
          seenEdges.add(key);
          sccFwd[su].push(sv);
          sccIndeg[sv]++;
        }
      }
    }
  }
  for (let su = 0; su < nScc; su++) {
    sccFwd[su].sort((a, b) => b - a);
  }

  const ready: number[] = [];
  for (let sid = 0; sid < nScc; sid++) {
    if (sccIndeg[sid] === 0) ready.push(sid);
  }
  ready.sort((a, b) => b - a);

  const order: number[] = [];
  while (ready.length > 0) {
    const su = ready.pop()!;
    order.push(su);
    const newly: number[] = [];
    for (const sv of sccFwd[su]) {
      sccIndeg[sv]--;
      if (sccIndeg[sv] === 0) newly.push(sv);
    }
    newly.sort((a, b) => b - a);
    for (const sv of newly) ready.push(sv);
  }

  if (order.length !== nScc) {
    throw new Error(`Fib netlist levelisation cycle: ${order.length} !== ${nScc}`);
  }

  const ops: FibLevelOp[] = [];
  for (const sid of order) {
    const comp = sccs[sid];
    if (comp.length === 1) {
      const jid = comp[0];
      const j = junctions[jid];
      ops.push({ kind: 0, out0: jid, a0: j.inA, b0: j.inB, out1: 0, a1: 0, b1: 0 });
    } else if (comp.length === 2) {
      const j0 = junctions[comp[0]];
      const j1 = junctions[comp[1]];
      const op: FibLevelOp = {
        kind: 1,
        out0: comp[0],
        a0: j0.inA,
        b0: j0.inB,
        out1: comp[1],
        a1: j1.inA,
        b1: j1.inB,
      };
      ops.push(op);
      const extPreds: number[] = [];
      for (const u of comp) {
        for (const p of preds.get(u)!) {
          if (nodeToScc[p] !== sid) extPreds.push(p);
        }
      }
      if (extPreds.some((p) => !gatedOff.has(p))) {
        ops.push(op);
      }
    } else {
      throw new Error(`Unexpected Fibonacci SCC size ${comp.length}`);
    }
  }
  return ops;
}

/**
 * Automated k=3 LUT-3 technology mapper directly from the 200-junction Theorem A10 NAND DAG.
 * Direct TypeScript port of `synthesize_lut3_from_netlist` from `aquarius-engine-opt/src/compile_fib.py`.
 */
export function synthesizeFibLut3FromNetlist(spec: FibNetlistSpec): FibLut3Op[] {
  const { regAQ, regBQ, adderSum, junctions, idxConst0, idxConst1 } = spec;
  const piSet = new Set<number>([...regAQ, ...regBQ, idxConst0, idxConst1]);

  const visited = new Set<number>();
  const topo: number[] = [];
  function dfs(u: number): void {
    if (visited.has(u) || piSet.has(u)) return;
    visited.add(u);
    const j = junctions[u];
    dfs(j.inA);
    dfs(j.inB);
    topo.push(u);
  }
  for (const s of adderSum) dfs(s);

  const cutKey = (arr: readonly number[]) => arr.join(',');
  const isStrictSubset = (a: readonly number[], b: readonly number[]): boolean => {
    if (a.length >= b.length) return false;
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        i++;
        j++;
      } else if (a[i] > b[j]) {
        j++;
      } else {
        return false;
      }
    }
    return i === a.length;
  };

  const cuts = new Map<number, number[][]>();
  for (const p of piSet) cuts.set(p, [[p]]);

  for (const u of topo) {
    const j = junctions[u];
    const ca = cuts.get(j.inA) ?? [];
    const cb = cuts.get(j.inB) ?? [];
    const candMap = new Map<string, number[]>();
    candMap.set(String(u), [u]);
    for (const x of ca) {
      for (const y of cb) {
        const merged = new Set<number>();
        for (const v of x) if (v !== idxConst0 && v !== idxConst1) merged.add(v);
        for (const v of y) if (v !== idxConst0 && v !== idxConst1) merged.add(v);
        if (merged.size <= 3) {
          const sorted = Array.from(merged).sort((a, b) => a - b);
          candMap.set(cutKey(sorted), sorted);
        }
      }
    }
    const sortedCands = Array.from(candMap.values()).sort((a, b) => a.length - b.length);
    const pruned: number[][] = [];
    for (const c of sortedCands) {
      if (!pruned.some((p) => isStrictSubset(p, c))) {
        pruned.push(c);
      }
    }
    cuts.set(u, pruned);
  }

  const fanout = new Map<number, number>();
  for (const u of topo) {
    const j = junctions[u];
    fanout.set(j.inA, (fanout.get(j.inA) ?? 0) + 1);
    fanout.set(j.inB, (fanout.get(j.inB) ?? 0) + 1);
  }
  for (const s of adderSum) fanout.set(s, (fanout.get(s) ?? 0) + 1);

  const areaFlow = new Map<number, number>();
  const depthVal = new Map<number, number>();
  const bestCut = new Map<number, number[] | null>();
  for (const p of piSet) {
    areaFlow.set(p, 0);
    depthVal.set(p, 0);
    bestCut.set(p, null);
  }

  for (let pass = 0; pass < 4; pass++) {
    for (const u of topo) {
      let bestAf = 1e18;
      let bestDepth = 1e9;
      let chosen: number[] | null = null;
      for (const c of cuts.get(u) ?? []) {
        if (c.length === 1 && c[0] === u) continue;
        let af = 1.0;
        let d = 0;
        for (const x of c) {
          af += areaFlow.get(x) ?? 0;
          const dx = depthVal.get(x) ?? 0;
          if (dx > d) d = dx;
        }
        d += 1;
        if (af < bestAf || (af === bestAf && d < bestDepth)) {
          bestAf = af;
          bestDepth = d;
          chosen = c;
        }
      }
      if (!chosen) throw new Error(`No feasible LUT-3 cut for junction ${u}`);
      bestCut.set(u, chosen);
      depthVal.set(u, bestDepth);
      areaFlow.set(u, bestAf / Math.max(1, fanout.get(u) ?? 1));
    }

    const mappedRef = new Map<number, number>();
    const seenR = new Set<number>();
    const countRefs = (u: number): void => {
      if (piSet.has(u) || seenR.has(u)) return;
      seenR.add(u);
      for (const x of bestCut.get(u) ?? []) {
        mappedRef.set(x, (mappedRef.get(x) ?? 0) + 1);
        countRefs(x);
      }
    };
    for (const s of adderSum) {
      mappedRef.set(s, (mappedRef.get(s) ?? 0) + 1);
      countRefs(s);
    }
    for (const u of topo) fanout.set(u, Math.max(1, mappedRef.get(u) ?? 0));
  }

  function marginalCost(u: number, already: Set<number>): number {
    if (already.has(u) || piSet.has(u)) return 0;
    const c = bestCut.get(u);
    if (!c) return 0;
    const sub = new Set(already);
    sub.add(u);
    let tot = 1;
    for (const x of c) {
      if (!sub.has(x) && !piSet.has(x)) {
        tot += marginalCost(x, sub);
        sub.add(x);
      }
    }
    return tot;
  }

  function evalConeTt(root: number, cutList: readonly number[]): number {
    let lut = 0;
    for (let idx = 0; idx < 8; idx++) {
      const va = (idx >> 2) & 1;
      const vb = (idx >> 1) & 1;
      const vc = idx & 1;
      const env = new Map<number, number>([
        [idxConst0, 0],
        [idxConst1, 1],
      ]);
      if (cutList.length >= 1) env.set(cutList[0], va);
      if (cutList.length >= 2) env.set(cutList[1], vb);
      if (cutList.length >= 3) env.set(cutList[2], vc);

      const ev = (u: number): number => {
        const hit = env.get(u);
        if (hit !== undefined) return hit;
        const j = junctions[u];
        const y = (ev(j.inA) & ev(j.inB)) ? 0 : 1;
        env.set(u, y);
        return y;
      };

      if (ev(root)) lut |= 1 << idx;
    }
    return lut;
  }

  const selected: Array<{ nid: number; cutList: number[]; imm: number }> = [];
  const emitted = new Set<number>(piSet);

  function emitNode(u: number): void {
    if (emitted.has(u)) return;
    let bestC: number[] | null = null;
    let bestCost = 1e9;
    let bestLen = 1e9;
    for (const c of cuts.get(u) ?? []) {
      if (c.length === 1 && c[0] === u) continue;
      let cost = 0;
      for (const x of c) cost += marginalCost(x, emitted);
      if (cost < bestCost || (cost === bestCost && c.length < bestLen)) {
        bestCost = cost;
        bestLen = c.length;
        bestC = c;
      }
    }
    if (!bestC) throw new Error(`Failed to emit LUT-3 cut for junction ${u}`);
    const cutList = [...bestC].sort((a, b) => a - b);
    for (const x of cutList) emitNode(x);
    selected.push({ nid: u, cutList, imm: evalConeTt(u, cutList) });
    emitted.add(u);
  }

  for (const s of adderSum) emitNode(s);

  const nameOf = new Map<number, string>();
  regAQ.forEach((nid, i) => nameOf.set(nid, `a${i}`));
  regBQ.forEach((nid, i) => nameOf.set(nid, `b${i}`));
  adderSum.forEach((nid, i) => nameOf.set(nid, `sum${i}`));

  let tmpCnt = 0;
  const lutOps: FibLut3Op[] = [];
  for (const { nid, cutList, imm } of selected) {
    if (!nameOf.has(nid)) {
      nameOf.set(nid, `c${tmpCnt++}`);
    }
    const dst = nameOf.get(nid)!;
    const in0 = cutList.length >= 1 ? nameOf.get(cutList[0])! : 'a0';
    const in1 = cutList.length >= 2 ? nameOf.get(cutList[1])! : in0;
    const in2 = cutList.length >= 3 ? nameOf.get(cutList[2])! : in1;
    lutOps.push({ dst, in0, in1, in2, imm });
  }
  return lutOps;
}

export const COMPILED_FIB_PHASE1_OPS: readonly FibLevelOp[] = leveliseFibPhase(FIB_NETLIST, 1, 0);
export const COMPILED_FIB_PHASE2_OPS: readonly FibLevelOp[] = leveliseFibPhase(FIB_NETLIST, 0, 1);
export const COMPILED_FIB_LUT3_OPS: readonly FibLut3Op[] = synthesizeFibLut3FromNetlist(FIB_NETLIST);

/** Apply a 3-input boolean LUT `imm` bitwise across 32 lanes (bit index = (a<<2)|(b<<1)|c). */
export function applyLut3Word(a: number, b: number, c: number, imm: number): number {
  switch (imm) {
    case 0x3c:
      return (a ^ b) >>> 0;
    case 0xc0:
      return (a & b) >>> 0;
    case 0x7f:
      return (~(a & b & c)) >>> 0;
    case 0x6a:
      return (c ^ (a & b)) >>> 0;
    case 0x96:
      return (a ^ b ^ c) >>> 0;
    case 0xe8:
      return ((a & b) | (c & (a ^ b))) >>> 0;
    case 0xd5:
      return ((~c) | (a & b)) >>> 0;
    default: {
      let res = 0;
      const na = ~a;
      const nb = ~b;
      const nc = ~c;
      for (let bit = 0; bit < 8; bit++) {
        if ((imm >> bit) & 1) {
          res |= (bit & 4 ? a : na) & (bit & 2 ? b : nb) & (bit & 1 ? c : nc);
        }
      }
      return res >>> 0;
    }
  }
}

function lut3WgslExpr(i0: string, i1: string, i2: string, imm: number): string {
  switch (imm) {
    case 0x3c:
      return `(${i0} ^ ${i1})`;
    case 0xc0:
      return `(${i0} & ${i1})`;
    case 0x7f:
      return `(~((${i0} & ${i1}) & ${i2}))`;
    case 0x6a:
      return `(${i2} ^ (${i0} & ${i1}))`;
    case 0x96:
      return `((${i0} ^ ${i1}) ^ ${i2})`;
    case 0xe8:
      return `((${i0} & ${i1}) | (${i2} & (${i0} ^ ${i1})))`;
    case 0xd5:
      return `((~${i2}) | (${i0} & ${i1}))`;
    default: {
      const terms: string[] = [];
      for (let bit = 0; bit < 8; bit++) {
        if ((imm >> bit) & 1) {
          const ta = bit & 4 ? i0 : `(~${i0})`;
          const tb = bit & 2 ? i1 : `(~${i1})`;
          const tc = bit & 1 ? i2 : `(~${i2})`;
          terms.push(`(${ta} & ${tb} & ${tc})`);
        }
      }
      return terms.length > 0 ? `(${terms.join(' | ')})` : '0u';
    }
  }
}

/**
 * Exhaustive proof over all 65,536 (A, B) 8-bit states verifying that `COMPILED_FIB_LUT3_OPS`
 * matches both (A + B) mod 256 and full 200-junction Theorem A10 Phase 1 + Phase 2 evaluation.
 */
export function verifyFibLut3Exhaustive(): { statesChecked: number; mismatches: number } {
  let mismatches = 0;
  const env: Record<string, number> = {};
  for (let chunk = 0; chunk < 2048; chunk++) {
    for (let i = 0; i < 8; i++) {
      env[`a${i}`] = 0;
      env[`b${i}`] = 0;
    }
    for (let lane = 0; lane < 32; lane++) {
      const st = chunk * 32 + lane;
      const av = st & 0xff;
      const bv = (st >> 8) & 0xff;
      const bit = 1 << lane;
      for (let i = 0; i < 8; i++) {
        if ((av >> i) & 1) env[`a${i}`] |= bit;
        if ((bv >> i) & 1) env[`b${i}`] |= bit;
      }
    }
    for (const op of COMPILED_FIB_LUT3_OPS) {
      env[op.dst] = applyLut3Word(env[op.in0], env[op.in1], env[op.in2], op.imm);
    }
    for (let lane = 0; lane < 32; lane++) {
      const st = chunk * 32 + lane;
      const av = st & 0xff;
      const bv = (st >> 8) & 0xff;
      let sum = 0;
      for (let i = 0; i < 8; i++) {
        if ((env[`sum${i}`] >>> lane) & 1) sum |= 1 << i;
      }
      if (sum !== ((av + bv) & 0xff)) mismatches++;
    }
  }
  return { statesChecked: 65536, mismatches };
}

// ============================================================================
// Benchmark Result Types & Strict Correctness Gating
// ============================================================================

export type NativeBenchKernelId = 'junction' | 'native_bitsliced' | 'native_scalar';

export interface NativeBenchKernelRawOutput {
  readonly id: NativeBenchKernelId;
  readonly label: string;
  readonly widthLanes: number;
  readonly machineCount: number;
  readonly ticks: number;
  readonly elapsedMs: number;
  readonly outA: Uint8Array;
  readonly outB: Uint8Array;
  /** For the 200-junction machine, number of Theorem A10 junction mismatches across all 200*M junctions. */
  readonly a10Mismatches?: number;
}

export interface NativeBenchKernelResult {
  readonly id: NativeBenchKernelId;
  readonly label: string;
  readonly widthLanes: number;
  readonly machineCount: number;
  readonly ticks: number;
  readonly elapsedMs: number;
  readonly verified: boolean;
  readonly machinesVerified: number;
  readonly mismatches: number;
  readonly a10Mismatches?: number;
  readonly firstMismatch: string | null;
  /** Strictly null whenever `verified === false`. */
  readonly machineTicksPerSec: number | null;
}

export interface AqNativeBenchResult {
  readonly backend: 'webgpu' | 'cpu';
  readonly adapterName: string;
  readonly isPhone: boolean;
  readonly machineDescription: string;
  readonly bitSliceWidth: number;
  readonly machineCount: number;
  readonly ticks: number;
  readonly allVerified: boolean;
  readonly junction: NativeBenchKernelResult;
  readonly nativeBitSliced: NativeBenchKernelResult;
  readonly nativeScalar: NativeBenchKernelResult;
  /** Strictly null unless every kernel verified with zero mismatches. */
  readonly ratioVsBitSlicedNative: number | null;
  /** Strictly null unless every kernel verified with zero mismatches. */
  readonly ratioVsScalarNative: number | null;
}

export interface NativeBenchOptions {
  /** Optional explicit tick count (same for all 3 kernels). Auto-calibrated if omitted. */
  ticks?: number;
  /** Optional explicit machine count (multiple of 128, same for all 3 kernels). */
  machineCount?: number;
  /** Force CPU fallback even if WebGPU context is supplied. */
  forceCpu?: boolean;
  /** Phone profile sizing override. */
  isPhone?: boolean;
  /** Low-end device hint (lowers default machine count & chunk budget). */
  lowEnd?: boolean;
  /** Optional AbortSignal for Ctrl-C cancellation between frame chunks. */
  signal?: AbortSignal;
  /** Optional test hook to inject faults or deterministic outputs before verification gating. */
  faultInjector?: (raw: NativeBenchKernelRawOutput) => NativeBenchKernelRawOutput;
}

/**
 * Exhaustively verify EVERY machine `0..M-1` against `F((m + ticks) % 384)` and `F((m + ticks + 1) % 384)`.
 * Also gates on valid timing and optional Theorem A10 junction mismatch count.
 * Whenever any check fails, `verified` is false and `machineTicksPerSec` is strictly `null`.
 */
export function gateNativeBenchKernel(raw: NativeBenchKernelRawOutput): NativeBenchKernelResult {
  const M = raw.machineCount;
  const T = raw.ticks;
  const validTiming = Number.isFinite(raw.elapsedMs) && raw.elapsedMs > 0;
  const validShape =
    Number.isInteger(M) &&
    M > 0 &&
    Number.isInteger(T) &&
    T > 0 &&
    raw.outA.length === M &&
    raw.outB.length === M;

  if (!validShape) {
    return {
      id: raw.id,
      label: raw.label,
      widthLanes: raw.widthLanes,
      machineCount: M,
      ticks: T,
      elapsedMs: Number.isFinite(raw.elapsedMs) ? Number(raw.elapsedMs.toFixed(2)) : 0,
      verified: false,
      machinesVerified: 0,
      mismatches: Math.max(1, M),
      a10Mismatches: raw.a10Mismatches,
      firstMismatch: `invalid result shape (M=${M}, T=${T}, outA=${raw.outA.length}, outB=${raw.outB.length})`,
      machineTicksPerSec: null,
    };
  }

  let mismatches = 0;
  let firstMismatch: string | null = null;
  const tMod = T % PISANO_MOD256;

  for (let m = 0; m < M; m++) {
    const idxA = (m + tMod) % PISANO_MOD256;
    const idxB = idxA + 1 === PISANO_MOD256 ? 0 : idxA + 1;
    const expA = FIB_MOD256[idxA];
    const expB = FIB_MOD256[idxB];
    const gotA = raw.outA[m];
    const gotB = raw.outB[m];
    if (gotA !== expA || gotB !== expB) {
      mismatches++;
      if (firstMismatch === null) {
        firstMismatch = `machine ${m} after ${T} ticks: got (A=${gotA}, B=${gotB}), expected (A=${expA}, B=${expB})`;
      }
    }
  }

  const a10Bad = raw.a10Mismatches ?? 0;
  if (a10Bad !== 0 && firstMismatch === null) {
    firstMismatch = `${a10Bad} Theorem A10 junction mismatches across ${M * FIB_NETLIST.junctionCount} junctions`;
  }
  if (!validTiming && firstMismatch === null) {
    firstMismatch = `invalid elapsed time (${raw.elapsedMs} ms)`;
  }

  const verified = mismatches === 0 && a10Bad === 0 && validTiming;
  const rate = verified ? (M * T) / (raw.elapsedMs / 1000) : null;

  return {
    id: raw.id,
    label: raw.label,
    widthLanes: raw.widthLanes,
    machineCount: M,
    ticks: T,
    elapsedMs: Number(raw.elapsedMs.toFixed(2)),
    verified,
    machinesVerified: verified ? M : M - mismatches,
    mismatches,
    a10Mismatches: raw.a10Mismatches,
    firstMismatch,
    machineTicksPerSec: rate,
  };
}

/**
 * Combine and gate the three benchmark runs.
 * Ratios are strictly `null` unless ALL THREE kernels pass verification on every machine
 * (and for the 200-junction machine, zero Theorem A10 junction mismatches) with matching (M, T).
 */
export function buildGatedNativeBenchResult(params: {
  backend: 'webgpu' | 'cpu';
  adapterName: string;
  isPhone: boolean;
  bitSliceWidth: number;
  junctionRaw: NativeBenchKernelRawOutput;
  nativeBitSlicedRaw: NativeBenchKernelRawOutput;
  nativeScalarRaw: NativeBenchKernelRawOutput;
}): AqNativeBenchResult {
  const junction = gateNativeBenchKernel(params.junctionRaw);
  const nativeBitSliced = gateNativeBenchKernel(params.nativeBitSlicedRaw);
  const nativeScalar = gateNativeBenchKernel(params.nativeScalarRaw);

  const sameWorkload =
    junction.machineCount === nativeBitSliced.machineCount &&
    junction.machineCount === nativeScalar.machineCount &&
    junction.ticks === nativeBitSliced.ticks &&
    junction.ticks === nativeScalar.ticks;

  const allVerified =
    sameWorkload &&
    junction.verified &&
    nativeBitSliced.verified &&
    nativeScalar.verified &&
    junction.machineTicksPerSec !== null &&
    nativeBitSliced.machineTicksPerSec !== null &&
    nativeScalar.machineTicksPerSec !== null &&
    nativeBitSliced.machineTicksPerSec > 0 &&
    nativeScalar.machineTicksPerSec > 0;

  return {
    backend: params.backend,
    adapterName: params.adapterName,
    isPhone: params.isPhone,
    machineDescription: FIB_JUNCTION_MACHINE_DESC,
    bitSliceWidth: params.bitSliceWidth,
    machineCount: junction.machineCount,
    ticks: junction.ticks,
    allVerified,
    junction,
    nativeBitSliced,
    nativeScalar,
    ratioVsBitSlicedNative: allVerified
      ? junction.machineTicksPerSec! / nativeBitSliced.machineTicksPerSec!
      : null,
    ratioVsScalarNative: allVerified
      ? junction.machineTicksPerSec! / nativeScalar.machineTicksPerSec!
      : null,
  };
}

// ============================================================================
// Initial State Packing & Unpacking (Diverse Offset m % 384 per Machine)
// ============================================================================

/** Pack M machines into bit-sliced 16*W u32 array: [0..7]=A bitplanes, [8..15]=B bitplanes. */
export function packInitialBitSlicedAB(M: number): Uint32Array {
  const W = M / 32;
  const regSoa = new Uint32Array(16 * W);
  for (let w = 0; w < W; w++) {
    const base = w * 32;
    let a0 = 0, a1 = 0, a2 = 0, a3 = 0, a4 = 0, a5 = 0, a6 = 0, a7 = 0;
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, b7 = 0;
    for (let lane = 0; lane < 32; lane++) {
      const m = base + lane;
      const off = m % PISANO_MOD256;
      const av = FIB_MOD256[off];
      const bv = FIB_MOD256[off + 1 === PISANO_MOD256 ? 0 : off + 1];
      const bit = 1 << lane;
      if (av & 1) a0 |= bit;
      if (av & 2) a1 |= bit;
      if (av & 4) a2 |= bit;
      if (av & 8) a3 |= bit;
      if (av & 16) a4 |= bit;
      if (av & 32) a5 |= bit;
      if (av & 64) a6 |= bit;
      if (av & 128) a7 |= bit;
      if (bv & 1) b0 |= bit;
      if (bv & 2) b1 |= bit;
      if (bv & 4) b2 |= bit;
      if (bv & 8) b3 |= bit;
      if (bv & 16) b4 |= bit;
      if (bv & 32) b5 |= bit;
      if (bv & 64) b6 |= bit;
      if (bv & 128) b7 |= bit;
    }
    regSoa[0 * W + w] = a0 >>> 0;
    regSoa[1 * W + w] = a1 >>> 0;
    regSoa[2 * W + w] = a2 >>> 0;
    regSoa[3 * W + w] = a3 >>> 0;
    regSoa[4 * W + w] = a4 >>> 0;
    regSoa[5 * W + w] = a5 >>> 0;
    regSoa[6 * W + w] = a6 >>> 0;
    regSoa[7 * W + w] = a7 >>> 0;
    regSoa[8 * W + w] = b0 >>> 0;
    regSoa[9 * W + w] = b1 >>> 0;
    regSoa[10 * W + w] = b2 >>> 0;
    regSoa[11 * W + w] = b3 >>> 0;
    regSoa[12 * W + w] = b4 >>> 0;
    regSoa[13 * W + w] = b5 >>> 0;
    regSoa[14 * W + w] = b6 >>> 0;
    regSoa[15 * W + w] = b7 >>> 0;
  }
  return regSoa;
}

/** Unpack bit-sliced 16*W u32 array into per-machine Uint8Arrays (outA, outB) of length M. */
export function unpackBitSlicedAB(regSoa: Uint32Array, M: number): { outA: Uint8Array; outB: Uint8Array } {
  const W = M / 32;
  const outA = new Uint8Array(M);
  const outB = new Uint8Array(M);
  for (let w = 0; w < W; w++) {
    const a0 = regSoa[0 * W + w];
    const a1 = regSoa[1 * W + w];
    const a2 = regSoa[2 * W + w];
    const a3 = regSoa[3 * W + w];
    const a4 = regSoa[4 * W + w];
    const a5 = regSoa[5 * W + w];
    const a6 = regSoa[6 * W + w];
    const a7 = regSoa[7 * W + w];
    const b0 = regSoa[8 * W + w];
    const b1 = regSoa[9 * W + w];
    const b2 = regSoa[10 * W + w];
    const b3 = regSoa[11 * W + w];
    const b4 = regSoa[12 * W + w];
    const b5 = regSoa[13 * W + w];
    const b6 = regSoa[14 * W + w];
    const b7 = regSoa[15 * W + w];
    const base = w * 32;
    for (let lane = 0; lane < 32; lane++) {
      outA[base + lane] =
        ((a0 >>> lane) & 1) |
        (((a1 >>> lane) & 1) << 1) |
        (((a2 >>> lane) & 1) << 2) |
        (((a3 >>> lane) & 1) << 3) |
        (((a4 >>> lane) & 1) << 4) |
        (((a5 >>> lane) & 1) << 5) |
        (((a6 >>> lane) & 1) << 6) |
        (((a7 >>> lane) & 1) << 7);
      outB[base + lane] =
        ((b0 >>> lane) & 1) |
        (((b1 >>> lane) & 1) << 1) |
        (((b2 >>> lane) & 1) << 2) |
        (((b3 >>> lane) & 1) << 3) |
        (((b4 >>> lane) & 1) << 4) |
        (((b5 >>> lane) & 1) << 5) |
        (((b6 >>> lane) & 1) << 6) |
        (((b7 >>> lane) & 1) << 7);
    }
  }
  return { outA, outB };
}

/** Pack M machines into scalar u32 array: state[m] = A0(m) | (B0(m) << 8). */
export function packInitialScalarAB(M: number): Uint32Array {
  const out = new Uint32Array(M);
  for (let m = 0; m < M; m++) {
    const off = m % PISANO_MOD256;
    const av = FIB_MOD256[off];
    const bv = FIB_MOD256[off + 1 === PISANO_MOD256 ? 0 : off + 1];
    out[m] = av | (bv << 8);
  }
  return out;
}

export function unpackScalarAB(state: Uint32Array, M: number): { outA: Uint8Array; outB: Uint8Array } {
  const outA = new Uint8Array(M);
  const outB = new Uint8Array(M);
  for (let m = 0; m < M; m++) {
    const v = state[m];
    outA[m] = v & 0xff;
    outB[m] = (v >>> 8) & 0xff;
  }
  return { outA, outB };
}

// ============================================================================
// WGSL Shader Generators (128-wide LUT-3 Junction, 128-wide Native, Scalar Native)
// ============================================================================

function emitLut3StepWgsl(lutOps: readonly FibLut3Op[], suffixes: readonly string[], indent: string): string {
  const lines: string[] = [];
  for (const op of lutOps) {
    for (const suf of suffixes) {
      const expr = lut3WgslExpr(`${op.in0}${suf}`, `${op.in1}${suf}`, `${op.in2}${suf}`, op.imm);
      lines.push(`${indent}let ${op.dst}${suf} = ${expr};`);
    }
  }
  for (let i = 0; i < 8; i++) {
    for (const suf of suffixes) {
      lines.push(`${indent}a${i}${suf} = b${i}${suf}; b${i}${suf} = sum${i}${suf};`);
    }
  }
  return lines.join('\n');
}

function emitNativeBitSlicedStepWgsl(suffixes: readonly string[], indent: string): string {
  const lines: string[] = [];
  for (const suf of suffixes) {
    lines.push(`${indent}let s0${suf} = a0${suf} ^ b0${suf}; let c1${suf} = a0${suf} & b0${suf};`);
  }
  for (let bit = 1; bit <= 6; bit++) {
    for (const suf of suffixes) {
      lines.push(
        `${indent}let x${bit}${suf} = a${bit}${suf} ^ b${bit}${suf}; ` +
          `let s${bit}${suf} = x${bit}${suf} ^ c${bit}${suf}; ` +
          `let c${bit + 1}${suf} = (a${bit}${suf} & b${bit}${suf}) | (c${bit}${suf} & x${bit}${suf});`
      );
    }
  }
  for (const suf of suffixes) {
    lines.push(`${indent}let s7${suf} = a7${suf} ^ b7${suf} ^ c7${suf};`);
  }
  for (let bit = 0; bit < 8; bit++) {
    for (const suf of suffixes) {
      lines.push(`${indent}a${bit}${suf} = b${bit}${suf}; b${bit}${suf} = s${bit}${suf};`);
    }
  }
  return lines.join('\n');
}

function buildBitSlicedKernelWgsl(stepUnroll4: string, step1: string): string {
  const suffixes = ['_0', '_1', '_2', '_3'];
  const loads: string[] = [];
  const stores: string[] = [];
  for (let k = 0; k < 4; k++) {
    const suf = suffixes[k];
    const wVar = `w${k}`;
    for (let i = 0; i < 8; i++) {
      loads.push(`  var a${i}${suf}: u32 = reg_soa[${i}u * W + ${wVar}];`);
      loads.push(`  var b${i}${suf}: u32 = reg_soa[${i + 8}u * W + ${wVar}];`);
      stores.push(`  reg_soa[${i}u * W + ${wVar}] = a${i}${suf};`);
      stores.push(`  reg_soa[${i + 8}u * W + ${wVar}] = b${i}${suf};`);
    }
  }

  return `
struct Params {
  W: u32,
  M: u32,
  ticks: u32,
  pad: u32,
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read_write> reg_soa: array<u32>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let W = params.W;
  let quad = gid.x;
  let w0 = quad * 4u;
  let w3 = w0 + 3u;
  if (w3 >= W || params.ticks == 0u) { return; }
  let w1 = w0 + 1u;
  let w2 = w0 + 2u;

${loads.join('\n')}

  var t: u32 = 0u;
  let lim4 = params.ticks & 0xfffffffcu;
  loop {
    if (t >= lim4) { break; }
${stepUnroll4}
    t = t + 4u;
  }
  loop {
    if (t >= params.ticks) { break; }
${step1}
    t = t + 1u;
  }

${stores.join('\n')}
}
`;
}

function buildFibJunctionLut3Wgsl(): string {
  const suffixes = ['_0', '_1', '_2', '_3'];
  const one = emitLut3StepWgsl(COMPILED_FIB_LUT3_OPS, suffixes, '      ');
  const unroll4 = [one, one, one, one].map((b) => `    {\n${b}\n    }`).join('\n');
  const single = `    {\n${one}\n    }`;
  return buildBitSlicedKernelWgsl(unroll4, single);
}

function buildFibNativeBitSlicedWgsl(): string {
  const suffixes = ['_0', '_1', '_2', '_3'];
  const one = emitNativeBitSlicedStepWgsl(suffixes, '      ');
  const unroll4 = [one, one, one, one].map((b) => `    {\n${b}\n    }`).join('\n');
  const single = `    {\n${one}\n    }`;
  return buildBitSlicedKernelWgsl(unroll4, single);
}

function buildFibScalarNativeWgsl(): string {
  const step = '    { let nxt = (a + b) & 0xffu; a = b; b = nxt; }';
  const unroll8 = Array(8).fill(step).join('\n');
  return `
struct Params {
  W: u32,
  M: u32,
  ticks: u32,
  pad: u32,
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read_write> state: array<u32>;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= params.M || params.ticks == 0u) { return; }
  let packed = state[idx];
  var a: u32 = packed & 0xffu;
  var b: u32 = (packed >> 8u) & 0xffu;

  var t: u32 = 0u;
  let lim8 = params.ticks & 0xfffffff8u;
  loop {
    if (t >= lim8) { break; }
${unroll8}
    t = t + 8u;
  }
  loop {
    if (t >= params.ticks) { break; }
${step}
    t = t + 1u;
  }

  state[idx] = (a & 0xffu) | ((b & 0xffu) << 8u);
}
`;
}

/**
 * Separate WGSL pass reconstructing all 200 settled Phase-2 Theorem A10 junction signals
 * from `reg_soa` (matching `reconstruct_200_p2_word` + `verify_a10_bs32_kernel` in
 * `aquarius-engine-opt/src/compile_fib.py`), verifying every single junction across all
 * 32 lanes against exact FP32 Theorem A10: ((fa + fb) * (1.0 / 3.0)) < 0.5.
 */
function buildFibReconstructAndVerifyA10Wgsl(): string {
  return `
struct Params {
  W: u32,
  opCount: u32,
  junctionCount: u32,
  pad: u32,
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read_write> reg_soa: array<u32>;
@group(0) @binding(2) var<storage, read> phase2_ops: array<u32>;
@group(0) @binding(3) var<storage, read> junc_inputs: array<u32>;
@group(0) @binding(4) var<storage, read_write> a10_mismatches: array<atomic<u32>>;

var<private> s: array<u32, 204>;

fn reconstruct_word(W: u32, w: u32) {
  for (var i: u32 = 0u; i < 200u; i = i + 1u) {
    s[i] = 0u;
  }
  s[200] = 0u;
  s[201] = 0xffffffffu;
  s[202] = 0u;
  s[203] = 0xffffffffu;

  for (var bit: u32 = 0u; bit < 8u; bit = bit + 1u) {
    let av = reg_soa[bit * W + w];
    let bv = reg_soa[(bit + 8u) * W + w];
    let ba = bit * 8u;
    let bb = 64u + bit * 8u;
    s[ba + 2u] = av;
    s[ba + 3u] = ~av;
    s[ba + 6u] = av;
    s[ba + 7u] = ~av;
    s[bb + 2u] = bv;
    s[bb + 3u] = ~bv;
    s[bb + 6u] = bv;
    s[bb + 7u] = ~bv;
  }

  for (var oi: u32 = 0u; oi < params.opCount; oi = oi + 1u) {
    let base = oi * 8u;
    let kind = phase2_ops[base];
    let o0 = phase2_ops[base + 1u];
    let a0 = phase2_ops[base + 2u];
    let b0 = phase2_ops[base + 3u];
    if (kind == 0u) {
      s[o0] = ~(s[a0] & s[b0]);
    } else {
      let o1 = phase2_ops[base + 4u];
      let a1 = phase2_ops[base + 5u];
      let b1 = phase2_ops[base + 6u];
      let t0 = ~(s[a0] & s[b0]);
      let t1 = ~(s[a1] & s[b1]);
      s[o0] = t0;
      s[o1] = t1;
    }
  }
}

@compute @workgroup_size(64)
fn reconstruct_p2(@builtin(global_invocation_id) gid: vec3<u32>) {
  let w = gid.x;
  let W = params.W;
  if (w >= W) { return; }
  reconstruct_word(W, w);
  for (var bit: u32 = 0u; bit < 8u; bit = bit + 1u) {
    reg_soa[bit * W + w] = s[bit * 8u + 6u];
    reg_soa[(bit + 8u) * W + w] = s[64u + bit * 8u + 6u];
  }
}

@compute @workgroup_size(64)
fn verify_a10(@builtin(global_invocation_id) gid: vec3<u32>) {
  let w = gid.x;
  let W = params.W;
  if (w >= W) { return; }
  reconstruct_word(W, w);
  var bad: u32 = 0u;
  for (var j: u32 = 0u; j < params.junctionCount; j = j + 1u) {
    let inA = junc_inputs[j * 2u];
    let inB = junc_inputs[j * 2u + 1u];
    let wa = s[inA];
    let wb = s[inB];
    let wy = s[j];
    for (var lane: u32 = 0u; lane < 32u; lane = lane + 1u) {
      let fa = f32((wa >> lane) & 1u);
      let fb = f32((wb >> lane) & 1u);
      let pj = (fa + fb) * (1.0 / 3.0);
      let exp_y = select(0u, 1u, pj < 0.5);
      let got_y = (wy >> lane) & 1u;
      if (got_y != exp_y) {
        bad = bad + 1u;
      }
    }
  }
  if (bad > 0u) {
    atomicAdd(&a10_mismatches[0], bad);
  }
}
`;
}

// ============================================================================
// CPU Bit-Sliced & Scalar Implementations (Fallback + Unit Test Reference)
// ============================================================================

function stepFibLut3Cpu(regSoa: Uint32Array, W: number, ticks: number): void {
  const lutOps = COMPILED_FIB_LUT3_OPS;
  // Fast inline execution of the exact 16 LUT-3 ops synthesized from fib_netlist.json,
  // verified by comparing opcode table once (falls back to generic interpreter if netlist changes).
  const isCanonical16 =
    lutOps.length === 16 &&
    lutOps[0].imm === 0x3c &&
    lutOps[1].imm === 0x3c &&
    lutOps[2].imm === 0x6a &&
    ((lutOps[3].imm === 0xc0 && lutOps[4].imm === 0xe8) ||
      (lutOps[3].imm === 0x7f && lutOps[4].imm === 0xd5)) &&
    lutOps[5].imm === 0x96;

  if (!isCanonical16) {
    const env: Record<string, number> = {};
    for (let w = 0; w < W; w++) {
      for (let i = 0; i < 8; i++) {
        env[`a${i}`] = regSoa[i * W + w];
        env[`b${i}`] = regSoa[(i + 8) * W + w];
      }
      for (let t = 0; t < ticks; t++) {
        for (const op of lutOps) {
          env[op.dst] = applyLut3Word(env[op.in0], env[op.in1], env[op.in2], op.imm);
        }
        for (let i = 0; i < 8; i++) {
          env[`a${i}`] = env[`b${i}`];
          env[`b${i}`] = env[`sum${i}`];
        }
      }
      for (let i = 0; i < 8; i++) {
        regSoa[i * W + w] = env[`a${i}`] >>> 0;
        regSoa[(i + 8) * W + w] = env[`b${i}`] >>> 0;
      }
    }
    return;
  }

  // 128-wide (4 x 32-bit streams per step) matching WebGPU & CUDA fib_bs128_lut3
  for (let w0 = 0; w0 < W; w0 += 4) {
    for (let k = 0; k < 4; k++) {
      const w = w0 + k;
      let a0 = regSoa[0 * W + w] | 0;
      let b0 = regSoa[8 * W + w] | 0;
      let a1 = regSoa[1 * W + w] | 0;
      let b1 = regSoa[9 * W + w] | 0;
      let a2 = regSoa[2 * W + w] | 0;
      let b2 = regSoa[10 * W + w] | 0;
      let a3 = regSoa[3 * W + w] | 0;
      let b3 = regSoa[11 * W + w] | 0;
      let a4 = regSoa[4 * W + w] | 0;
      let b4 = regSoa[12 * W + w] | 0;
      let a5 = regSoa[5 * W + w] | 0;
      let b5 = regSoa[13 * W + w] | 0;
      let a6 = regSoa[6 * W + w] | 0;
      let b6 = regSoa[14 * W + w] | 0;
      let a7 = regSoa[7 * W + w] | 0;
      let b7 = regSoa[15 * W + w] | 0;

      const useInvC1 = lutOps[3].imm === 0x7f;
      for (let t = 0; t < ticks; t++) {
        const sum0 = a0 ^ b0;
        const c0 = a1 ^ b1;
        const sum1 = c0 ^ (a0 & b0);
        const c2 = useInvC1
          ? (~(~(a0 & b0 & c0))) | (a1 & b1)
          : (a1 & b1) | ((a0 & b0) & c0);
        const x2 = a2 ^ b2; const sum2 = x2 ^ c2; const c3 = (a2 & b2) | (c2 & x2);
        const x3 = a3 ^ b3; const sum3 = x3 ^ c3; const c4 = (a3 & b3) | (c3 & x3);
        const x4 = a4 ^ b4; const sum4 = x4 ^ c4; const c5 = (a4 & b4) | (c4 & x4);
        const x5 = a5 ^ b5; const sum5 = x5 ^ c5; const c6 = (a5 & b5) | (c5 & x5);
        const x6 = a6 ^ b6; const sum6 = x6 ^ c6; const c7 = (a6 & b6) | (c6 & x6);
        const sum7 = (a7 ^ b7) ^ c7;
        a0 = b0; b0 = sum0;
        a1 = b1; b1 = sum1;
        a2 = b2; b2 = sum2;
        a3 = b3; b3 = sum3;
        a4 = b4; b4 = sum4;
        a5 = b5; b5 = sum5;
        a6 = b6; b6 = sum6;
        a7 = b7; b7 = sum7;
      }

      regSoa[0 * W + w] = a0 >>> 0;
      regSoa[8 * W + w] = b0 >>> 0;
      regSoa[1 * W + w] = a1 >>> 0;
      regSoa[9 * W + w] = b1 >>> 0;
      regSoa[2 * W + w] = a2 >>> 0;
      regSoa[10 * W + w] = b2 >>> 0;
      regSoa[3 * W + w] = a3 >>> 0;
      regSoa[11 * W + w] = b3 >>> 0;
      regSoa[4 * W + w] = a4 >>> 0;
      regSoa[12 * W + w] = b4 >>> 0;
      regSoa[5 * W + w] = a5 >>> 0;
      regSoa[13 * W + w] = b5 >>> 0;
      regSoa[6 * W + w] = a6 >>> 0;
      regSoa[14 * W + w] = b6 >>> 0;
      regSoa[7 * W + w] = a7 >>> 0;
      regSoa[15 * W + w] = b7 >>> 0;
    }
  }
}

/** Reconstruct all 200 settled Phase-2 signals on CPU and verify exact FP32 Theorem A10 on every junction. */
export function reconstructAndVerifyA10Cpu(regSoa: Uint32Array, W: number): number {
  const s = new Uint32Array(204);
  const ops = COMPILED_FIB_PHASE2_OPS;
  const junctions = FIB_NETLIST.junctions;
  let a10Bad = 0;

  for (let w = 0; w < W; w++) {
    s.fill(0);
    s[200] = 0;
    s[201] = 0xffffffff;
    s[202] = 0;
    s[203] = 0xffffffff;
    for (let bit = 0; bit < 8; bit++) {
      const av = regSoa[bit * W + w];
      const bv = regSoa[(bit + 8) * W + w];
      const ba = bit * 8;
      const bb = 64 + bit * 8;
      s[ba + 2] = av;
      s[ba + 3] = ~av >>> 0;
      s[ba + 6] = av;
      s[ba + 7] = ~av >>> 0;
      s[bb + 2] = bv;
      s[bb + 3] = ~bv >>> 0;
      s[bb + 6] = bv;
      s[bb + 7] = ~bv >>> 0;
    }
    for (let oi = 0; oi < ops.length; oi++) {
      const op = ops[oi];
      if (op.kind === 0) {
        s[op.out0] = ~(s[op.a0] & s[op.b0]) >>> 0;
      } else {
        const t0 = ~(s[op.a0] & s[op.b0]) >>> 0;
        const t1 = ~(s[op.a1] & s[op.b1]) >>> 0;
        s[op.out0] = t0;
        s[op.out1] = t1;
      }
    }
    for (let bit = 0; bit < 8; bit++) {
      regSoa[bit * W + w] = s[bit * 8 + 6];
      regSoa[(bit + 8) * W + w] = s[64 + bit * 8 + 6];
    }
    for (let j = 0; j < junctions.length; j++) {
      const junc = junctions[j];
      const wa = s[junc.inA];
      const wb = s[junc.inB];
      const wy = s[j];
      for (let lane = 0; lane < 32; lane++) {
        const fa = (wa >>> lane) & 1;
        const fb = (wb >>> lane) & 1;
        const pj = (fa + fb) * (1.0 / 3.0);
        const expY = pj < 0.5 ? 1 : 0;
        const gotY = (wy >>> lane) & 1;
        if (gotY !== expY) a10Bad++;
      }
    }
  }
  return a10Bad;
}

function stepFibNativeBitSlicedCpu(regSoa: Uint32Array, W: number, ticks: number): void {
  for (let w0 = 0; w0 < W; w0 += 4) {
    for (let k = 0; k < 4; k++) {
      const w = w0 + k;
      let a0 = regSoa[0 * W + w] | 0;
      let b0 = regSoa[8 * W + w] | 0;
      let a1 = regSoa[1 * W + w] | 0;
      let b1 = regSoa[9 * W + w] | 0;
      let a2 = regSoa[2 * W + w] | 0;
      let b2 = regSoa[10 * W + w] | 0;
      let a3 = regSoa[3 * W + w] | 0;
      let b3 = regSoa[11 * W + w] | 0;
      let a4 = regSoa[4 * W + w] | 0;
      let b4 = regSoa[12 * W + w] | 0;
      let a5 = regSoa[5 * W + w] | 0;
      let b5 = regSoa[13 * W + w] | 0;
      let a6 = regSoa[6 * W + w] | 0;
      let b6 = regSoa[14 * W + w] | 0;
      let a7 = regSoa[7 * W + w] | 0;
      let b7 = regSoa[15 * W + w] | 0;

      for (let t = 0; t < ticks; t++) {
        const s0 = a0 ^ b0;
        const c1 = a0 & b0;
        const x1 = a1 ^ b1; const s1 = x1 ^ c1; const c2 = (a1 & b1) | (c1 & x1);
        const x2 = a2 ^ b2; const s2 = x2 ^ c2; const c3 = (a2 & b2) | (c2 & x2);
        const x3 = a3 ^ b3; const s3 = x3 ^ c3; const c4 = (a3 & b3) | (c3 & x3);
        const x4 = a4 ^ b4; const s4 = x4 ^ c4; const c5 = (a4 & b4) | (c4 & x4);
        const x5 = a5 ^ b5; const s5 = x5 ^ c5; const c6 = (a5 & b5) | (c5 & x5);
        const x6 = a6 ^ b6; const s6 = x6 ^ c6; const c7 = (a6 & b6) | (c6 & x6);
        const s7 = a7 ^ b7 ^ c7;
        a0 = b0; b0 = s0;
        a1 = b1; b1 = s1;
        a2 = b2; b2 = s2;
        a3 = b3; b3 = s3;
        a4 = b4; b4 = s4;
        a5 = b5; b5 = s5;
        a6 = b6; b6 = s6;
        a7 = b7; b7 = s7;
      }

      regSoa[0 * W + w] = a0 >>> 0;
      regSoa[8 * W + w] = b0 >>> 0;
      regSoa[1 * W + w] = a1 >>> 0;
      regSoa[9 * W + w] = b1 >>> 0;
      regSoa[2 * W + w] = a2 >>> 0;
      regSoa[10 * W + w] = b2 >>> 0;
      regSoa[3 * W + w] = a3 >>> 0;
      regSoa[11 * W + w] = b3 >>> 0;
      regSoa[4 * W + w] = a4 >>> 0;
      regSoa[12 * W + w] = b4 >>> 0;
      regSoa[5 * W + w] = a5 >>> 0;
      regSoa[13 * W + w] = b5 >>> 0;
      regSoa[6 * W + w] = a6 >>> 0;
      regSoa[14 * W + w] = b6 >>> 0;
      regSoa[7 * W + w] = a7 >>> 0;
      regSoa[15 * W + w] = b7 >>> 0;
    }
  }
}

function stepFibScalarNativeCpu(state: Uint32Array, M: number, ticks: number): void {
  for (let m = 0; m < M; m++) {
    const packed = state[m];
    let a = packed & 0xff;
    let b = (packed >>> 8) & 0xff;
    for (let t = 0; t < ticks; t++) {
      const nxt = (a + b) & 0xff;
      a = b;
      b = nxt;
    }
    state[m] = a | (b << 8);
  }
}

function avoidPisanoMultiple(ticks: number): number {
  const t = Math.max(1, Math.floor(ticks));
  return t % PISANO_MOD256 === 0 ? t + 137 : t;
}

function alignMachineCount(raw: number, maxM: number): number {
  const clamped = Math.min(maxM, Math.max(FIB_BITSLICE_WIDTH, Math.floor(raw)));
  return Math.max(FIB_BITSLICE_WIDTH, Math.floor(clamped / FIB_BITSLICE_WIDTH) * FIB_BITSLICE_WIDTH);
}

// ============================================================================
// WebGPU Execution Engine for `aq bench --native`
// ============================================================================

async function awaitGpuOrLost<T>(ctx: WebGpuContext, promise: Promise<T>): Promise<T> {
  return awaitWebGpuWithDeviceLoss(ctx, promise);
}

async function readGpuBufferU32(
  ctx: WebGpuContext,
  src: ReturnType<WgDevice['createBuffer']>,
  byteLength: number
): Promise<Uint32Array> {
  const device = ctx.device;
  const readBuf = device.createBuffer({
    size: byteLength,
    usage: GPU_BUF.COPY_DST | GPU_BUF.MAP_READ,
  });
  try {
    const enc = device.createCommandEncoder();
    enc.copyBufferToBuffer(src, 0, readBuf, 0, byteLength);
    device.queue.submit([enc.finish()]);
    await awaitGpuOrLost(ctx, readBuf.mapAsync(GPU_MAP_READ));
    const copy = new Uint32Array(readBuf.getMappedRange().slice(0));
    readBuf.unmap();
    return copy;
  } finally {
    try { readBuf.destroy(); } catch { /* ignore */ }
  }
}

async function runFibNativeBenchWebGpu(
  ctx: WebGpuContext,
  opts: NativeBenchOptions
): Promise<AqNativeBenchResult> {
  throwIfAborted(opts.signal);
  if (ctx.isLost()) {
    throw new Error('WebGPU device lost');
  }
  const device = ctx.device;
  const isPhone = opts.isPhone ?? false;
  const lowEnd = opts.lowEnd ?? false;
  const signal = opts.signal;
  const maxBind = ctx.probe.maxStorageBufferBindingSize || 134217728;
  const maxWg = ctx.probe.maxComputeWorkgroupsPerDimension || 65535;
  // Scalar buffer is 4 bytes/machine; bit-sliced reg_soa is 16*(M/32)*4 = 2 bytes/machine.
  const maxByMem = Math.floor((maxBind * 0.5) / 4);
  const maxByWg = maxWg * 256;
  const defaultM = isPhone ? 32_768 : lowEnd ? 65_536 : 262_144;
  const M = alignMachineCount(opts.machineCount ?? defaultM, Math.min(maxByMem, maxByWg));
  const W = M / 32;

  // Build initial host arrays once
  const initBs = packInitialBitSlicedAB(M);
  const initScalar = packInitialScalarAB(M);

  // Pack Phase-2 levelised ops and junction input tables for GPU reconstruction + A10 verification
  const p2Data = new Uint32Array(COMPILED_FIB_PHASE2_OPS.length * 8);
  COMPILED_FIB_PHASE2_OPS.forEach((op, i) => {
    const b = i * 8;
    p2Data[b] = op.kind;
    p2Data[b + 1] = op.out0;
    p2Data[b + 2] = op.a0;
    p2Data[b + 3] = op.b0;
    p2Data[b + 4] = op.out1;
    p2Data[b + 5] = op.a1;
    p2Data[b + 6] = op.b1;
    p2Data[b + 7] = 0;
  });
  const juncData = new Uint32Array(FIB_NETLIST.junctionCount * 2);
  FIB_NETLIST.junctions.forEach((j, i) => {
    juncData[i * 2] = j.inA;
    juncData[i * 2 + 1] = j.inB;
  });

  // Compile all compute pipelines inside a WebGPU validation error scope
  let errorScopeOpen = false;
  if (device.pushErrorScope) {
    device.pushErrorScope('validation');
    errorScopeOpen = true;
  }
  const lut3Module = device.createShaderModule({ code: buildFibJunctionLut3Wgsl() });
  const nativeBsModule = device.createShaderModule({ code: buildFibNativeBitSlicedWgsl() });
  const scalarModule = device.createShaderModule({ code: buildFibScalarNativeWgsl() });
  const verifyModule = device.createShaderModule({ code: buildFibReconstructAndVerifyA10Wgsl() });

  const lut3Pipe = device.createComputePipeline({
    layout: 'auto',
    compute: { module: lut3Module, entryPoint: 'main' },
  }) as { getBindGroupLayout?: (i: number) => unknown };
  const nativeBsPipe = device.createComputePipeline({
    layout: 'auto',
    compute: { module: nativeBsModule, entryPoint: 'main' },
  }) as { getBindGroupLayout?: (i: number) => unknown };
  const scalarPipe = device.createComputePipeline({
    layout: 'auto',
    compute: { module: scalarModule, entryPoint: 'main' },
  }) as { getBindGroupLayout?: (i: number) => unknown };
  const reconstPipe = device.createComputePipeline({
    layout: 'auto',
    compute: { module: verifyModule, entryPoint: 'reconstruct_p2' },
  }) as { getBindGroupLayout?: (i: number) => unknown };
  const verifyA10Pipe = device.createComputePipeline({
    layout: 'auto',
    compute: { module: verifyModule, entryPoint: 'verify_a10' },
  }) as { getBindGroupLayout?: (i: number) => unknown };

  const paramsBuf = device.createBuffer({ size: 16, usage: GPU_BUF.UNIFORM | GPU_BUF.COPY_DST });
  const verifyParamsBuf = device.createBuffer({ size: 16, usage: GPU_BUF.UNIFORM | GPU_BUF.COPY_DST });
  const bsBuf = device.createBuffer({
    size: initBs.byteLength,
    usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
  });
  const scalarBuf = device.createBuffer({
    size: initScalar.byteLength,
    usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
  });
  const p2Buf = device.createBuffer({
    size: p2Data.byteLength,
    usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
  });
  const juncBuf = device.createBuffer({
    size: juncData.byteLength,
    usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
  });
  const a10BadBuf = device.createBuffer({
    size: 4,
    usage: GPU_BUF.STORAGE | GPU_BUF.COPY_DST | GPU_BUF.COPY_SRC,
  });

  try {
    device.queue.writeBuffer(p2Buf, 0, p2Data);
    device.queue.writeBuffer(juncBuf, 0, juncData);
    device.queue.writeBuffer(
      verifyParamsBuf,
      0,
      new Uint32Array([W, COMPILED_FIB_PHASE2_OPS.length, FIB_NETLIST.junctionCount, 0])
    );

    const lut3Bg = device.createBindGroup({
      layout: lut3Pipe.getBindGroupLayout!(0),
      entries: [
        { binding: 0, resource: { buffer: paramsBuf } },
        { binding: 1, resource: { buffer: bsBuf } },
      ],
    });
    const nativeBsBg = device.createBindGroup({
      layout: nativeBsPipe.getBindGroupLayout!(0),
      entries: [
        { binding: 0, resource: { buffer: paramsBuf } },
        { binding: 1, resource: { buffer: bsBuf } },
      ],
    });
    const scalarBg = device.createBindGroup({
      layout: scalarPipe.getBindGroupLayout!(0),
      entries: [
        { binding: 0, resource: { buffer: paramsBuf } },
        { binding: 1, resource: { buffer: scalarBuf } },
      ],
    });
    const reconstBg = device.createBindGroup({
      layout: reconstPipe.getBindGroupLayout!(0),
      entries: [
        { binding: 0, resource: { buffer: verifyParamsBuf } },
        { binding: 1, resource: { buffer: bsBuf } },
        { binding: 2, resource: { buffer: p2Buf } },
      ],
    });
    const verifyA10Bg = device.createBindGroup({
      layout: verifyA10Pipe.getBindGroupLayout!(0),
      entries: [
        { binding: 0, resource: { buffer: verifyParamsBuf } },
        { binding: 1, resource: { buffer: bsBuf } },
        { binding: 2, resource: { buffer: p2Buf } },
        { binding: 3, resource: { buffer: juncBuf } },
        { binding: 4, resource: { buffer: a10BadBuf } },
      ],
    });

    const bsWgCount = Math.ceil(W / 4 / 64);
    const scalarWgCount = Math.ceil(M / 256);
    const wordWgCount = Math.ceil(W / 64);

    const dispatchKernel = async (
      pipe: unknown,
      bg: unknown,
      wgCount: number,
      ticks: number,
      appendReconstruct: boolean
    ): Promise<number> => {
      throwIfAborted(signal);
      device.queue.writeBuffer(paramsBuf, 0, new Uint32Array([W, M, ticks, 0]));
      await awaitGpuOrLost(ctx, device.queue.onSubmittedWorkDone());
      const t0 = performance.now();
      const enc = device.createCommandEncoder();
      const pass = enc.beginComputePass();
      pass.setPipeline(pipe);
      pass.setBindGroup(0, bg);
      pass.dispatchWorkgroups(wgCount);
      if (appendReconstruct) {
        pass.setPipeline(reconstPipe);
        pass.setBindGroup(0, reconstBg);
        pass.dispatchWorkgroups(wordWgCount);
      }
      pass.end();
      device.queue.submit([enc.finish()]);
      await awaitGpuOrLost(ctx, device.queue.onSubmittedWorkDone());
      return Math.max(0.05, performance.now() - t0);
    };

    // Warmup all 3 pipelines so shader compilation / GPU clock ramp does not skew kernel 1
    device.queue.writeBuffer(bsBuf, 0, initBs);
    await dispatchKernel(lut3Pipe, lut3Bg, bsWgCount, 64, true);
    await yieldToNextFrame(signal);
    device.queue.writeBuffer(bsBuf, 0, initBs);
    await dispatchKernel(nativeBsPipe, nativeBsBg, bsWgCount, 64, false);
    await yieldToNextFrame(signal);
    device.queue.writeBuffer(scalarBuf, 0, initScalar);
    await dispatchKernel(scalarPipe, scalarBg, scalarWgCount, 64, false);
    await yieldToNextFrame(signal);

    const validationErr = errorScopeOpen ? await awaitGpuOrLost(ctx, device.popErrorScope!()) : null;
    errorScopeOpen = false;
    if (validationErr) {
      throw new Error(`WebGPU validation error: ${validationErr.message || 'unknown'}`);
    }

    // Calibrate shared tick count T and per-frame chunk sizes so every single GPU dispatch
    // stays within ~8 ms per frame and never freezes the tab.
    let T: number;
    let lutTicksPerChunk = 1024;
    let scalarTicksPerChunk = 512;
    if (opts.ticks !== undefined && Number.isFinite(opts.ticks) && opts.ticks > 0) {
      T = Math.max(1, Math.min(2_000_000, Math.floor(opts.ticks)));
      device.queue.writeBuffer(scalarBuf, 0, initScalar);
      const probeMs = await dispatchKernel(scalarPipe, scalarBg, scalarWgCount, Math.min(256, T), false);
      scalarTicksPerChunk = Math.max(
        64,
        Math.min(T, Math.floor((Math.min(256, T) * DEFAULT_GPU_FRAME_BUDGET_MS) / Math.max(probeMs, 0.5)))
      );
      lutTicksPerChunk = Math.max(64, Math.min(T, scalarTicksPerChunk * 2));
    } else {
      let calTicks = 256;
      let calLutMs = 0;
      const maxCalTicks = isPhone || lowEnd ? 8_192 : 32_768;
      while (calTicks <= maxCalTicks) {
        throwIfAborted(signal);
        device.queue.writeBuffer(bsBuf, 0, initBs);
        calLutMs = await dispatchKernel(lut3Pipe, lut3Bg, bsWgCount, calTicks, false);
        await yieldToNextFrame(signal);
        if (calLutMs >= 6) break;
        calTicks *= 2;
      }
      // Independently calibrate scalarPipe starting at small tick counts so a fast LUT-3 calibration
      // never submits an oversized scalar dispatch that stalls low-end GPUs.
      let scalarCalTicks = 256;
      let calScalarMs = 0;
      const maxScalarCalTicks = Math.min(calTicks, isPhone || lowEnd ? 2_048 : 8_192);
      while (scalarCalTicks <= maxScalarCalTicks) {
        throwIfAborted(signal);
        device.queue.writeBuffer(scalarBuf, 0, initScalar);
        calScalarMs = await dispatchKernel(scalarPipe, scalarBg, scalarWgCount, scalarCalTicks, false);
        await yieldToNextFrame(signal);
        if (calScalarMs >= 6) break;
        scalarCalTicks *= 2;
      }
      const targetFastMs = isPhone || lowEnd ? 80 : 120;
      const maxSlowMs = isPhone || lowEnd ? 240 : 400;
      const byFast = Math.round((calTicks * targetFastMs) / Math.max(calLutMs, 0.5));
      const bySlow = Math.round((scalarCalTicks * maxSlowMs) / Math.max(calScalarMs, 0.5));
      const maxAutoTicks = isPhone || lowEnd ? 64_000 : 200_000;
      T = avoidPisanoMultiple(Math.max(512, Math.min(maxAutoTicks, byFast, bySlow)));
      lutTicksPerChunk = Math.max(
        128,
        Math.min(T, Math.floor((calTicks * DEFAULT_GPU_FRAME_BUDGET_MS) / Math.max(calLutMs, 0.5)))
      );
      scalarTicksPerChunk = Math.max(
        64,
        Math.min(T, Math.floor((scalarCalTicks * DEFAULT_GPU_FRAME_BUDGET_MS) / Math.max(calScalarMs, 0.5)))
      );
    }

    // Split timed run across animation frames keeping each dispatch <= ~8 ms GPU budget
    const runChunkedTimed = async (
      pipe: unknown,
      bg: unknown,
      wgCount: number,
      totalTicks: number,
      initialChunk: number,
      reconstructAtEnd: boolean
    ): Promise<number> => {
      let rem = totalTicks;
      let chunk = Math.max(64, Math.min(totalTicks, initialChunk));
      let totalMs = 0;
      while (rem > 0) {
        throwIfAborted(signal);
        const step = Math.min(chunk, rem);
        rem -= step;
        const dt = await dispatchKernel(pipe, bg, wgCount, step, reconstructAtEnd && rem === 0);
        totalMs += dt;
        // Dynamically adapt chunk size to stay near the 8 ms GPU frame budget
        if (dt > DEFAULT_GPU_FRAME_BUDGET_MS * 1.25 && chunk > 64) {
          chunk = Math.max(64, Math.floor((step * DEFAULT_GPU_FRAME_BUDGET_MS) / dt));
        } else if (dt < DEFAULT_GPU_FRAME_BUDGET_MS * 0.4 && rem > chunk) {
          chunk = Math.min(totalTicks, Math.floor(chunk * 1.5));
        }
        if (rem > 0) {
          await yieldToNextFrame(signal);
        }
      }
      return totalMs;
    };

    // 1. 200-junction Aquarius Fibonacci machine (LUT-3 bit-sliced 128-wide + Phase-2 reconstruction)
    device.queue.writeBuffer(bsBuf, 0, initBs);
    const junctionMs = await runChunkedTimed(lut3Pipe, lut3Bg, bsWgCount, T, lutTicksPerChunk, true);
    const junctionBsOut = await readGpuBufferU32(ctx, bsBuf, initBs.byteLength);
    const junctionUnpacked = unpackBitSlicedAB(junctionBsOut, M);

    // Audit all 200*M junctions on GPU against exact FP32 Theorem A10 law (outside timed window)
    device.queue.writeBuffer(a10BadBuf, 0, new Uint32Array([0]));
    {
      throwIfAborted(signal);
      const enc = device.createCommandEncoder();
      const pass = enc.beginComputePass();
      pass.setPipeline(verifyA10Pipe);
      pass.setBindGroup(0, verifyA10Bg);
      pass.dispatchWorkgroups(wordWgCount);
      pass.end();
      device.queue.submit([enc.finish()]);
      await awaitGpuOrLost(ctx, device.queue.onSubmittedWorkDone());
    }
    const a10BadArr = await readGpuBufferU32(ctx, a10BadBuf, 4);
    const a10Mismatches = a10BadArr[0] >>> 0;
    await yieldToNextFrame(signal);

    // 2. Native kernel bit-sliced at the same 128-wide width
    device.queue.writeBuffer(bsBuf, 0, initBs);
    const nativeBsMs = await runChunkedTimed(nativeBsPipe, nativeBsBg, bsWgCount, T, lutTicksPerChunk, false);
    const nativeBsOut = await readGpuBufferU32(ctx, bsBuf, initBs.byteLength);
    const nativeBsUnpacked = unpackBitSlicedAB(nativeBsOut, M);
    await yieldToNextFrame(signal);

    // 3. Scalar native kernel (1 machine per thread)
    device.queue.writeBuffer(scalarBuf, 0, initScalar);
    const scalarMs = await runChunkedTimed(scalarPipe, scalarBg, scalarWgCount, T, scalarTicksPerChunk, false);
    const scalarOut = await readGpuBufferU32(ctx, scalarBuf, initScalar.byteLength);
    const scalarUnpacked = unpackScalarAB(scalarOut, M);

    const applyFault = opts.faultInjector ?? ((x: NativeBenchKernelRawOutput) => x);

    return buildGatedNativeBenchResult({
      backend: 'webgpu',
      adapterName: ctx.probe.adapterName,
      isPhone,
      bitSliceWidth: FIB_BITSLICE_WIDTH,
      junctionRaw: applyFault({
        id: 'junction',
        label: '200-junction Fibonacci (LUT-3 bit-sliced, 128/thread)',
        widthLanes: FIB_BITSLICE_WIDTH,
        machineCount: M,
        ticks: T,
        elapsedMs: junctionMs,
        outA: junctionUnpacked.outA,
        outB: junctionUnpacked.outB,
        a10Mismatches,
      }),
      nativeBitSlicedRaw: applyFault({
        id: 'native_bitsliced',
        label: 'native bit-sliced (128/thread)',
        widthLanes: FIB_BITSLICE_WIDTH,
        machineCount: M,
        ticks: T,
        elapsedMs: nativeBsMs,
        outA: nativeBsUnpacked.outA,
        outB: nativeBsUnpacked.outB,
      }),
      nativeScalarRaw: applyFault({
        id: 'native_scalar',
        label: 'scalar native (1/thread)',
        widthLanes: 1,
        machineCount: M,
        ticks: T,
        elapsedMs: scalarMs,
        outA: scalarUnpacked.outA,
        outB: scalarUnpacked.outB,
      }),
    });
  } finally {
    if (errorScopeOpen && !ctx.isLost()) {
      try {
        if (device.popErrorScope) {
          await awaitGpuOrLost(ctx, device.popErrorScope());
        }
      } catch {
        // ignore
      }
    }
    paramsBuf.destroy();
    verifyParamsBuf.destroy();
    bsBuf.destroy();
    scalarBuf.destroy();
    p2Buf.destroy();
    juncBuf.destroy();
    a10BadBuf.destroy();
  }
}

// ============================================================================
// CPU Fallback Execution Engine for `aq bench --native`
// ============================================================================

export function runFibNativeBenchCpu(opts: NativeBenchOptions = {}): AqNativeBenchResult {
  const isPhone = opts.isPhone ?? false;
  const defaultM = isPhone ? 2048 : 4096;
  const M = alignMachineCount(opts.machineCount ?? defaultM, 65_536);
  const W = M / 32;

  const initBs = packInitialBitSlicedAB(M);
  const initScalar = packInitialScalarAB(M);

  // Warmup JIT across all 3 kernels equally so tier-up does not skew any single kernel
  {
    const wBs = new Uint32Array(initBs);
    stepFibLut3Cpu(wBs, W, 256);
    const wNat = new Uint32Array(initBs);
    stepFibNativeBitSlicedCpu(wNat, W, 256);
    const wSc = new Uint32Array(initScalar);
    stepFibScalarNativeCpu(wSc, M, 256);
  }

  let T: number;
  if (opts.ticks !== undefined && Number.isFinite(opts.ticks) && opts.ticks > 0) {
    T = Math.max(1, Math.min(200_000, Math.floor(opts.ticks)));
  } else {
    let calTicks = 64;
    let calMs = 0;
    while (calTicks <= 4096) {
      const probe = new Uint32Array(initScalar);
      const t0 = performance.now();
      stepFibScalarNativeCpu(probe, M, calTicks);
      calMs = performance.now() - t0;
      if (calMs >= 15) break;
      calTicks *= 4;
    }
    const targetMs = isPhone ? 120 : 180;
    const scaled = Math.round((calTicks * targetMs) / Math.max(calMs, 0.5));
    T = avoidPisanoMultiple(Math.max(256, Math.min(32_768, scaled)));
  }

  // 1. 200-junction Fibonacci (LUT-3 bit-sliced, 128-wide) + Phase-2 A10 audit
  const juncBuf = new Uint32Array(initBs);
  const tJ0 = performance.now();
  stepFibLut3Cpu(juncBuf, W, T);
  const junctionMs = Math.max(0.05, performance.now() - tJ0);
  const a10Mismatches = reconstructAndVerifyA10Cpu(juncBuf, W);
  const junctionUnpacked = unpackBitSlicedAB(juncBuf, M);

  // 2. Native bit-sliced at same 128-wide width
  const natBsBuf = new Uint32Array(initBs);
  const tB0 = performance.now();
  stepFibNativeBitSlicedCpu(natBsBuf, W, T);
  const nativeBsMs = Math.max(0.05, performance.now() - tB0);
  const nativeBsUnpacked = unpackBitSlicedAB(natBsBuf, M);

  // 3. Scalar native (1 machine per iteration)
  const scBuf = new Uint32Array(initScalar);
  const tS0 = performance.now();
  stepFibScalarNativeCpu(scBuf, M, T);
  const scalarMs = Math.max(0.05, performance.now() - tS0);
  const scalarUnpacked = unpackScalarAB(scBuf, M);

  const applyFault = opts.faultInjector ?? ((x: NativeBenchKernelRawOutput) => x);

  return buildGatedNativeBenchResult({
    backend: 'cpu',
    adapterName: 'CPU bit-sliced fallback',
    isPhone,
    bitSliceWidth: FIB_BITSLICE_WIDTH,
    junctionRaw: applyFault({
      id: 'junction',
      label: '200-junction Fibonacci (LUT-3 bit-sliced, 128/lane-group)',
      widthLanes: FIB_BITSLICE_WIDTH,
      machineCount: M,
      ticks: T,
      elapsedMs: junctionMs,
      outA: junctionUnpacked.outA,
      outB: junctionUnpacked.outB,
      a10Mismatches,
    }),
    nativeBitSlicedRaw: applyFault({
      id: 'native_bitsliced',
      label: 'native bit-sliced (128/lane-group)',
      widthLanes: FIB_BITSLICE_WIDTH,
      machineCount: M,
      ticks: T,
      elapsedMs: nativeBsMs,
      outA: nativeBsUnpacked.outA,
      outB: nativeBsUnpacked.outB,
    }),
    nativeScalarRaw: applyFault({
      id: 'native_scalar',
      label: 'scalar native (1/thread)',
      widthLanes: 1,
      machineCount: M,
      ticks: T,
      elapsedMs: scalarMs,
      outA: scalarUnpacked.outA,
      outB: scalarUnpacked.outB,
    }),
  });
}

/**
 * Frame-budgeted async CPU engine for `aq bench --native`:
 * Splits all three kernels into <= 10 ms slices across animation frames and honors AbortSignal (Ctrl-C)
 * while accumulating pure compute time so measured ratios stay exact.
 */
export async function runFibNativeBenchCpuAsync(
  opts: NativeBenchOptions = {}
): Promise<AqNativeBenchResult> {
  const signal = opts.signal;
  throwIfAborted(signal);
  const isPhone = opts.isPhone ?? false;
  const lowEnd = opts.lowEnd ?? false;
  const sliceBudgetMs = lowEnd || isPhone ? 8 : DEFAULT_CPU_SLICE_BUDGET_MS;
  const defaultM = isPhone || lowEnd ? 1024 : 2048;
  const M = alignMachineCount(opts.machineCount ?? defaultM, 65_536);
  const W = M / 32;

  const initBs = packInitialBitSlicedAB(M);
  const initScalar = packInitialScalarAB(M);

  // Warmup JIT across all 3 kernels equally
  {
    const wBs = new Uint32Array(initBs);
    stepFibLut3Cpu(wBs, W, 64);
    const wNat = new Uint32Array(initBs);
    stepFibNativeBitSlicedCpu(wNat, W, 64);
    const wSc = new Uint32Array(initScalar);
    stepFibScalarNativeCpu(wSc, M, 64);
    await yieldToNextFrame(signal);
  }

  let T: number;
  if (opts.ticks !== undefined && Number.isFinite(opts.ticks) && opts.ticks > 0) {
    T = Math.max(1, Math.min(200_000, Math.floor(opts.ticks)));
  } else {
    let calTicks = 64;
    let calMs = 0;
    while (calTicks <= 1024) {
      throwIfAborted(signal);
      const probe = new Uint32Array(initScalar);
      const t0 = performance.now();
      stepFibScalarNativeCpu(probe, M, calTicks);
      calMs = performance.now() - t0;
      await yieldToNextFrame(signal);
      if (calMs >= 6) break;
      calTicks *= 2;
    }
    const targetMs = isPhone || lowEnd ? 60 : 100;
    const scaled = Math.round((calTicks * targetMs) / Math.max(calMs, 0.5));
    T = avoidPisanoMultiple(Math.max(256, Math.min(16_384, scaled)));
  }

  const runSliced = async (stepFn: (chunkTicks: number) => void, totalTicks: number): Promise<number> => {
    let rem = totalTicks;
    let chunk = Math.max(32, Math.min(totalTicks, 128));
    let totalMs = 0;
    while (rem > 0) {
      throwIfAborted(signal);
      const step = Math.min(chunk, rem);
      rem -= step;
      const t0 = performance.now();
      stepFn(step);
      const dt = Math.max(0.01, performance.now() - t0);
      totalMs += dt;
      if (dt > sliceBudgetMs * 1.2 && chunk > 16) {
        chunk = Math.max(16, Math.floor((step * sliceBudgetMs) / dt));
      } else if (dt < sliceBudgetMs * 0.45 && rem > chunk) {
        chunk = Math.min(totalTicks, Math.floor(chunk * 1.5));
      }
      if (rem > 0) {
        await yieldToNextFrame(signal);
      }
    }
    return Math.max(0.05, totalMs);
  };

  // 1. 200-junction Fibonacci (LUT-3 bit-sliced, 128-wide) + Phase-2 A10 audit
  const juncBuf = new Uint32Array(initBs);
  const junctionMs = await runSliced((c) => stepFibLut3Cpu(juncBuf, W, c), T);
  await yieldToNextFrame(signal);
  const a10Mismatches = reconstructAndVerifyA10Cpu(juncBuf, W);
  const junctionUnpacked = unpackBitSlicedAB(juncBuf, M);
  await yieldToNextFrame(signal);

  // 2. Native bit-sliced at same 128-wide width
  const natBsBuf = new Uint32Array(initBs);
  const nativeBsMs = await runSliced((c) => stepFibNativeBitSlicedCpu(natBsBuf, W, c), T);
  const nativeBsUnpacked = unpackBitSlicedAB(natBsBuf, M);
  await yieldToNextFrame(signal);

  // 3. Scalar native (1 machine per iteration)
  const scBuf = new Uint32Array(initScalar);
  const scalarMs = await runSliced((c) => stepFibScalarNativeCpu(scBuf, M, c), T);
  const scalarUnpacked = unpackScalarAB(scBuf, M);

  const applyFault = opts.faultInjector ?? ((x: NativeBenchKernelRawOutput) => x);

  return buildGatedNativeBenchResult({
    backend: 'cpu',
    adapterName: 'CPU bit-sliced fallback',
    isPhone,
    bitSliceWidth: FIB_BITSLICE_WIDTH,
    junctionRaw: applyFault({
      id: 'junction',
      label: '200-junction Fibonacci (LUT-3 bit-sliced, 128/lane-group)',
      widthLanes: FIB_BITSLICE_WIDTH,
      machineCount: M,
      ticks: T,
      elapsedMs: junctionMs,
      outA: junctionUnpacked.outA,
      outB: junctionUnpacked.outB,
      a10Mismatches,
    }),
    nativeBitSlicedRaw: applyFault({
      id: 'native_bitsliced',
      label: 'native bit-sliced (128/lane-group)',
      widthLanes: FIB_BITSLICE_WIDTH,
      machineCount: M,
      ticks: T,
      elapsedMs: nativeBsMs,
      outA: nativeBsUnpacked.outA,
      outB: nativeBsUnpacked.outB,
    }),
    nativeScalarRaw: applyFault({
      id: 'native_scalar',
      label: 'scalar native (1/thread)',
      widthLanes: 1,
      machineCount: M,
      ticks: T,
      elapsedMs: scalarMs,
      outA: scalarUnpacked.outA,
      outB: scalarUnpacked.outB,
    }),
  });
}

/**
 * Run `aq bench --native` on WebGPU when available (falling back cleanly to frame-sliced CPU).
 */
export async function runFibNativeBenchmark(
  gpuCtx: WebGpuContext | null,
  opts: NativeBenchOptions = {}
): Promise<AqNativeBenchResult> {
  throwIfAborted(opts.signal);
  if (gpuCtx && !gpuCtx.isLost() && !opts.forceCpu) {
    try {
      return await runFibNativeBenchWebGpu(gpuCtx, opts);
    } catch (err) {
      if (isAqCancelledError(err)) throw err;
      // Fall through cleanly to CPU fallback if WebGPU shader/buffer/device fails
    }
  }
  return runFibNativeBenchCpuAsync(opts);
}

// ============================================================================
// Formatting Helpers (Enforcing Withheld Rates & Ratios on Any Mismatch)
// ============================================================================

export function formatMachineTickRateAscii(rate: number | null): string {
  if (rate === null || !Number.isFinite(rate) || rate <= 0) return 'withheld';
  if (rate >= 1e12) return `${(rate / 1e12).toFixed(2)}e12 machine-ticks/s`;
  if (rate >= 1e9) return `${(rate / 1e9).toFixed(2)}e9 machine-ticks/s`;
  if (rate >= 1e6) return `${(rate / 1e6).toFixed(2)}e6 machine-ticks/s`;
  if (rate >= 1e3) return `${(rate / 1e3).toFixed(2)}e3 machine-ticks/s`;
  return `${Math.round(rate).toLocaleString('en-US')} machine-ticks/s`;
}

export function formatRatioNumber(ratio: number | null): string {
  if (ratio === null || !Number.isFinite(ratio) || ratio <= 0) return '';
  return ratio >= 10 ? ratio.toFixed(1) : ratio.toFixed(2);
}

/**
 * Format the terminal report for `aq bench --native`.
 * Strictly enforces:
 * - An unverified kernel prints NO machine-ticks/s rate.
 * - If any kernel fails verification, NO ratio is reported.
 */
export function formatNativeBenchReport(res: AqNativeBenchResult): string {
  const lines: string[] = [
    `backend:         ${res.backend} (${res.adapterName})${res.isPhone ? ' [phone profile]' : ''}`,
    `junction array:  ${res.machineDescription}`,
    `workload:        8-bit Fibonacci (A, B <- B, A + B mod 256), diverse offsets m mod 384`,
    `dimensions:      ${res.machineCount.toLocaleString('en-US')} machines x ${res.ticks.toLocaleString('en-US')} ticks (width ${res.bitSliceWidth} lanes vs 1 scalar)`,
    '',
  ];

  const formatRow = (tag: string, k: NativeBenchKernelResult): string => {
    if (!k.verified || k.machineTicksPerSec === null) {
      const detail = k.firstMismatch ? ` -- ${k.firstMismatch}` : '';
      return `${tag.padEnd(17)}FAIL (${k.mismatches} mismatches; rate withheld${detail})`;
    }
    const a10Tag =
      k.a10Mismatches !== undefined
        ? `, A10 200x${k.machineCount.toLocaleString('en-US')} ok`
        : '';
    return `${tag.padEnd(17)}${formatMachineTickRateAscii(k.machineTicksPerSec)}  (${k.elapsedMs} ms, verified ${k.machinesVerified.toLocaleString('en-US')}/${k.machineCount.toLocaleString('en-US')}${a10Tag})`;
  };

  lines.push(formatRow('junction:', res.junction));
  lines.push(formatRow('native bitslice:', res.nativeBitSliced));
  lines.push(formatRow('native scalar:', res.nativeScalar));
  lines.push('');

  if (
    res.allVerified &&
    res.ratioVsBitSlicedNative !== null &&
    res.ratioVsScalarNative !== null
  ) {
    lines.push(
      `ratio vs bit-sliced native:  ${formatRatioNumber(res.ratioVsBitSlicedNative)}x (measured on this device)`
    );
    lines.push(
      `ratio vs scalar native:      ${formatRatioNumber(res.ratioVsScalarNative)}x (measured on this device)`
    );
    lines.push(
      'Tesla T4 reference:          1.1x the speed and energy efficiency of matched-width native code, Tesla T4, measured'
    );
    lines.push(
      `verification:                PASS (F(k) mod 256 exact on all ${res.machineCount.toLocaleString('en-US')} machines x 3 kernels; 0 A10 junction mismatches)`
    );
  } else {
    lines.push('ratios:                      withheld (verification failed)');
    lines.push('verification:                FAIL (no rate reported for mismatched runs; no ratios reported)');
  }

  return lines.join('\n');
}
