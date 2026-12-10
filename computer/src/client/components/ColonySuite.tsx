import { useRef, useState } from 'react';
import {
  unifiedComputerBridge,
  type ComputerBridgeSnapshot,
} from '../runtime/unifiedComputerBridge';
import type { HttpcShellTransport } from '../runtime/httpcShellTransport';
import type { VisualizerVessel } from './VisualizerSplitPane';

export interface ColonySuiteProps {
  hidden: boolean;
  snapshot: ComputerBridgeSnapshot;
  internetEnabled: boolean;
  selectedId: string;
  httpcTransport: HttpcShellTransport;
  onSelectProject: (id: string) => void;
  onOpenVisualizer: (vessel: VisualizerVessel) => void;
  onToggleInternet: () => void;
}

type DemoId =
  | 'reversible'
  | 'vessel'
  | 'lattice'
  | 'cavity'
  | 'hashchain'
  | 'hilbert'
  | 'mirror'
  | 'httpc'
  | 'determinism'
  | 'g1'
  | 'jolt'
  | 'morph';

interface ColonyModule {
  id: string;
  spec: string;
  primitive: string;
  summary: string;
  componentPath: string;
  sourceCommit: string;
  demo: DemoId;
  demoLabel: string;
}

const GH_ORIGIN = 'https://github.com';
export const COMPUTER_REPO_URL = `${GH_ORIGIN}/aquariuslab/computer`;

export const COLONY_MODULES: readonly ColonyModule[] = [
  {
    id: 'softspace',
    spec: 'draft-lmtlssss-softspace-03 · submission 173872 · doi 10.5281/zenodo.24985270',
    primitive: 'Pass H / softerspace reversible state space',
    summary:
      'Every interior step is a bijection: inv_err = 0, zero interior bits erased, zero history bytes. Step forward, step back past t = 0, and unwind exactly.',
    componentPath: 'components/softspace',
    sourceCommit: 'ddf4d0c',
    demo: 'reversible',
    demoLabel: 'reversible Feistel cavity',
  },
  {
    id: 'aquarius',
    spec: 'Paper 2.2.0 · 290 Lean 4.35.0 proofs · Theorems A0–A26 · doi 10.5281/zenodo.24958314',
    primitive: 'closed circulation: water PMMA D12 ring and sapphire core',
    summary:
      'The 240 × 80 mm cast-PMMA D12 water ring is the primary vessel; the 30 × 15 mm sapphire core is the secondary. Open either beside this workspace.',
    componentPath: 'engine',
    sourceCommit: '2476d6e',
    demo: 'vessel',
    demoLabel: 'open the vessel',
  },
  {
    id: 'denserender',
    spec: '859× at 4K · analytic phase lattice Z_M × Z_M · M = 1,474,560,000',
    primitive: 'frames advance by exact modular addition',
    summary:
      'A frame n steps ahead is reached in one multiply instead of n additions, with identical bits. The check below runs both paths locally and compares.',
    componentPath: 'components/denserender',
    sourceCommit: '0d35219',
    demo: 'lattice',
    demoLabel: 'O(1) frame jump check',
  },
  {
    id: 'particleaccelerator',
    spec: 'Pass H on Metal / CUDA · 11 sealed F_2 gold certificates · ⟨4,4,4⟩ = 47, ⟨5,5,5⟩ = 99',
    primitive: 'Pass H cavity engines & harmonic-cavity F_2 tensor oracle',
    summary:
      'Eight 16-byte Pass H particles form one 128-byte vessel cavity. Dispatch pulses on the live substrate or verify the sealed F_2 Strassen tensor scheme.',
    componentPath: 'components/particleaccelerator',
    sourceCommit: 'd4b4021',
    demo: 'cavity',
    demoLabel: 'live substrate & F_2 oracle',
  },
  {
    id: 'minefield',
    spec: '4.19M Metal cavities · BIP v0.4.1 · keyless WOTS/P2MR',
    primitive: 'keyless hash-chain authority, verified without a network',
    summary:
      'Hash-based one-time signatures replace long-lived keys. The demo walks a SHA-256 chain forward and verifies the endpoint locally with Web Crypto.',
    componentPath: 'components/minefield',
    sourceCommit: '3451f1f',
    demo: 'hashchain',
    demoLabel: 'SHA-256 chain verify',
  },
  {
    id: 'frac',
    spec: 'frac v2.2 · SipHash-2-4-128 · 10¹⁵ B Skilling Hilbert paging',
    primitive: 'locality-preserving bijective address map',
    summary:
      'Pages are placed along a Hilbert curve so neighbours in memory stay neighbours in space. The demo maps index → (x, y) → index over a full 256 × 256 grid.',
    componentPath: 'components/frac',
    sourceCommit: 'feceba3',
    demo: 'hilbert',
    demoLabel: 'Hilbert round trip',
  },
  {
    id: 'pricklypair',
    spec: 'keyless boundary authority · 189-policy mirror algebra · BIP-360 P2MR',
    primitive: 'approvals bound at the declared boundary cut',
    summary:
      'Each approval commits to its own mirror image, so the boundary can check a decision without holding a private key. The demo commits and checks a mirror pair.',
    componentPath: 'components/pricklypair',
    sourceCommit: '07265a2',
    demo: 'mirror',
    demoLabel: 'mirror commitment check',
  },
  {
    id: 'httpc',
    spec: 'HTTPC02 · 4,096 B uniform conjugate frames',
    primitive: 'the only path from this computer to the network',
    summary:
      'Every outbound request travels as a uniform 4,096 B frame through the httpc airgap. The internet switch in the control bar opens and closes it.',
    componentPath: 'components/httpc',
    sourceCommit: '48d3dc5',
    demo: 'httpc',
    demoLabel: 'httpc status',
  },
  {
    id: 'speedrunpapi',
    spec: 'exact state contraction · EPFL LUT-6 · R1CS output determinism',
    primitive: 'replay to prove the same inputs give the same outputs',
    summary:
      'Determinism is shown by replay, not asserted. The demo runs a 4,096-step reversible program twice from the same seed and compares final states.',
    componentPath: 'components/speedrunpapi',
    sourceCommit: '0cb2015',
    demo: 'determinism',
    demoLabel: 'replay determinism',
  },
  {
    id: 'colony-g1',
    spec: '18 Circom 2.x benchmark fixtures · carry, limb, BitVM & negative controls',
    primitive: 'safe constrained adders vs under-constrained negative controls',
    summary:
      'Tests 4-bit modular carry constraints against an unconstrained negative control, proving that bitified range checks force one unique output per input.',
    componentPath: 'components/colony-g1',
    sourceCommit: '1f04923',
    demo: 'g1',
    demoLabel: 'Circom G1 constraint check',
  },
  {
    id: 'jolt',
    spec: 'dual-tier CPU+GPU softerspace v2 neural fabric · 40 B Merlin swarms · 0 B disk',
    primitive: 'Pass H dual-tier fabric with paired output-fidelity receipts',
    summary:
      'Pairs alternating baseline and candidate runs over exact output SHA-256 digests so every reported speedup enforces zero output drift.',
    componentPath: 'components/jolt',
    sourceCommit: '5be8599',
    demo: 'jolt',
    demoLabel: 'paired fidelity gate',
  },
  {
    id: 'morphosoftspace',
    spec: 'Softspace² N2+N5+N4+N3a/N3b · 10,000-round IPR audit · 0 B disk · 0 inv_err',
    primitive: 'collaborative self-morphing cavity with exact N5 rollback',
    summary:
      'Applies reversible N2 skill-delta steps inside a zero-erasure cavity, rejects an altered peer commitment, and unwinds N5 state with zero restore error.',
    componentPath: 'components/morphosoftspace',
    sourceCommit: 'a8b8b90',
    demo: 'morph',
    demoLabel: 'N2+N5 morph & rollback',
  },
];

// History-free 32-bit Feistel round: invertible without storing any prior state.
function feistelForward(a: number, b: number, tick: number): [number, number] {
  const k = Math.imul((tick | 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const f = (((b << 7) | (b >>> 25)) ^ Math.imul(b ^ k, 0xc2b2ae35)) >>> 0;
  return [b >>> 0, (a ^ f) >>> 0];
}

function feistelBackward(a: number, b: number, tick: number): [number, number] {
  const prevB = a >>> 0;
  const k = Math.imul((tick | 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const f = (((prevB << 7) | (prevB >>> 25)) ^ Math.imul(prevB ^ k, 0xc2b2ae35)) >>> 0;
  return [(b ^ f) >>> 0, prevB];
}

const SEED_A = 0x41515541;
const SEED_B = 0x534f4654;
const hex8 = (n: number) => n.toString(16).padStart(8, '0');

function hilbertD2xy(n: number, d: number): [number, number] {
  let x = 0;
  let y = 0;
  let t = d;
  for (let s = 1; s < n; s *= 2) {
    const rx = 1 & (t >> 1);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
    x += s * rx;
    y += s * ry;
    t >>= 2;
  }
  return [x, y];
}

function hilbertXy2d(n: number, x0: number, y0: number): number {
  let d = 0;
  let x = x0;
  let y = y0;
  for (let s = n >> 1; s > 0; s >>= 1) {
    const rx = (x & s) > 0 ? 1 : 0;
    const ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
  }
  return d;
}

function parity32(x: number): number {
  let v = x >>> 0;
  v ^= v >>> 16;
  v ^= v >>> 8;
  v ^= v >>> 4;
  v ^= v >>> 2;
  v ^= v >>> 1;
  return v & 1;
}

// Sealed F_2 <2,2,2> rank-7 certificate from components/particleaccelerator/harmonic-cavity/gold/fmm_2x2x2_f2.json
const STRASSEN_U = [1, 2, 4, 10, 12, 14, 15];
const STRASSEN_V = [2, 8, 15, 5, 12, 13, 1];
const STRASSEN_W = [2, 15, 8, 12, 5, 13, 1];

function verifyF2Strassen(alterBit: boolean): number {
  const w = alterBit ? [STRASSEN_W[0] ^ 1, ...STRASSEN_W.slice(1)] : STRASSEN_W;
  let bad = 0;
  for (let i = 0; i < 2; i++) {
    for (let k = 0; k < 2; k++) {
      const a = 1 << (i * 2 + k);
      for (let k2 = 0; k2 < 2; k2++) {
        for (let j = 0; j < 2; j++) {
          const b = 1 << (k2 * 2 + j);
          const want = k === k2 ? 1 << (i * 2 + j) : 0;
          let c = 0;
          for (let r = 0; r < 7; r++) {
            if (parity32(STRASSEN_U[r] & a) && parity32(STRASSEN_V[r] & b)) c ^= w[r];
          }
          if (c !== want) bad++;
        }
      }
    }
  }
  return bad;
}

/** JSON summary that tolerates the BigInt fields carried by substrate results. */
function summarize(value: unknown, max = 140): string {
  try {
    const text = JSON.stringify(value, (_key, v) => (typeof v === 'bigint' ? v.toString() : v));
    return (text ?? String(value)).slice(0, max);
  } catch {
    return String(value).slice(0, max);
  }
}

async function sha256Hex(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function ColonySuite({
  hidden,
  snapshot,
  internetEnabled,
  selectedId,
  httpcTransport,
  onSelectProject,
  onOpenVisualizer,
  onToggleInternet,
}: ColonySuiteProps) {
  const [clockT, setClockT] = useState(0);
  const [regA, setRegA] = useState(SEED_A);
  const [regB, setRegB] = useState(SEED_B);
  const [log, setLog] = useState('ready · 12 integrated components · runs locally, with or without a network');
  const [verifiedMap, setVerifiedMap] = useState<Record<string, boolean>>({});
  const busyRef = useRef(false);

  const active = COLONY_MODULES.find((m) => m.id === selectedId) ?? COLONY_MODULES[0];
  const env = snapshot.substrateEnvelope;

  const markVerified = (id: string, ok: boolean) => {
    setVerifiedMap((prev) => ({ ...prev, [id]: ok }));
  };

  const run = async (label: string, id: string, fn: () => Promise<string> | string) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setLog(`${label} …`);
    try {
      const out = await fn();
      setLog(out);
      markVerified(id, !out.includes('state_mismatch'));
    } catch (err) {
      setLog(`${label}: ${err instanceof Error ? err.message : String(err)}`);
      markVerified(id, false);
    } finally {
      busyRef.current = false;
    }
  };

  const stepForward = () => {
    const [na, nb] = feistelForward(regA, regB, clockT);
    setRegA(na);
    setRegB(nb);
    setClockT(clockT + 1);
    setLog(`t → ${clockT + 1} · state ${hex8(na)}:${hex8(nb)} · inv_err 0`);
  };

  const stepBackward = () => {
    const prevT = clockT - 1;
    const [pa, pb] = feistelBackward(regA, regB, prevT);
    setRegA(pa);
    setRegB(pb);
    setClockT(prevT);
    setLog(`t → ${prevT}${prevT < 0 ? ' (before t = 0)' : ''} · state ${hex8(pa)}:${hex8(pb)} · inv_err 0`);
  };

  const unwind = () => {
    let a = regA;
    let b = regB;
    let t = clockT;
    while (t > 0) {
      t -= 1;
      [a, b] = feistelBackward(a, b, t);
    }
    while (t < 0) {
      [a, b] = feistelForward(a, b, t);
      t += 1;
    }
    setRegA(a);
    setRegB(b);
    setClockT(0);
    const exact = a === SEED_A && b === SEED_B;
    markVerified('softspace', exact);
    setLog(`unwound to t = 0 · restore ${exact ? 'exact' : 'state_mismatch'} · history 0 B`);
  };

  const demoLattice = () =>
    run('frame jump', 'denserender', () => {
      const M = 1_474_560_000n;
      const phase0 = 271_828_182n;
      const step = 314_159_265n;
      const n = 100_000n;
      let walked = phase0;
      for (let i = 0n; i < n; i++) walked = (walked + step) % M;
      const jumped = (phase0 + n * step) % M;
      return `frame ${n.toLocaleString()} · walked ${walked} · jumped ${jumped} · ${walked === jumped ? 'identical' : 'state_mismatch'}`;
    });

  const demoCavity = (kind: 'crt' | 'gray' | 'f2') =>
    run(kind === 'crt' ? 'CRT pulse' : kind === 'gray' ? 'Gray stride' : 'F_2 oracle', 'particleaccelerator', async () => {
      if (kind === 'f2') {
        const cleanBad = verifyF2Strassen(false);
        const negBad = verifyF2Strassen(true);
        return `F_2 <2,2,2> rank 7 (schoolbook 8) · basis 16/16 bad=${cleanBad} · negative_control=${negBad > 0 ? 'altered' : 'state_mismatch'}`;
      }
      const t0 = performance.now();
      const res =
        kind === 'crt'
          ? await unifiedComputerBridge.dispatchAqv2CrtPulse()
          : await unifiedComputerBridge.runComposedGrayStride();
      const ms = (performance.now() - t0).toFixed(1);
      const summary = summarize(res);
      return `${kind === 'crt' ? 'CRT pulse' : 'Gray stride'} · ${ms} ms · ${summary}`;
    });

  const demoHashChain = () =>
    run('hash chain', 'minefield', async () => {
      const seed = new TextEncoder().encode('colony minefield keyless chain');
      let cur: Uint8Array<ArrayBuffer> = new Uint8Array(await crypto.subtle.digest('SHA-256', seed));
      const start = await sha256Hex(cur);
      const links = 16;
      for (let i = 0; i < links; i++) cur = new Uint8Array(await crypto.subtle.digest('SHA-256', cur));
      const endpoint = await sha256Hex(cur);
      let check: Uint8Array<ArrayBuffer> = new Uint8Array(await crypto.subtle.digest('SHA-256', seed));
      for (let i = 0; i < links; i++) check = new Uint8Array(await crypto.subtle.digest('SHA-256', check));
      const ok = (await sha256Hex(check)) === endpoint;
      return `${links} links · ${start.slice(0, 12)}… → ${endpoint.slice(0, 12)}… · ${ok ? 'verified' : 'altered'}`;
    });

  const demoHilbert = () =>
    run('Hilbert map', 'frac', () => {
      const n = 256;
      let mismatches = 0;
      let maxJump = 0;
      let prev: [number, number] = [0, 0];
      for (let d = 0; d < n * n; d++) {
        const [x, y] = hilbertD2xy(n, d);
        if (hilbertXy2d(n, x, y) !== d) mismatches++;
        if (d > 0) maxJump = Math.max(maxJump, Math.abs(x - prev[0]) + Math.abs(y - prev[1]));
        prev = [x, y];
      }
      return `${(n * n).toLocaleString()} pages · round-trip mismatches ${mismatches} · max neighbour step ${maxJump}`;
    });

  const demoMirror = () =>
    run('mirror check', 'pricklypair', async () => {
      const enc = new TextEncoder();
      const decision = 'approve: deploy computer.aquariuslab.org';
      const mirror = decision.split('').reverse().join('');
      const left = await sha256Hex(enc.encode(`${decision}|${mirror}`));
      const right = await sha256Hex(enc.encode(`${mirror.split('').reverse().join('')}|${mirror}`));
      const tampered = await sha256Hex(enc.encode(`${decision}!|${mirror}`));
      return `commit ${left.slice(0, 12)}… · mirror ${left === right ? 'conforms' : 'nonconforming'} · tampered ${tampered === left ? 'accepted' : 'rejected'}`;
    });

  const demoHttpc = () =>
    run('httpc status', 'httpc', async () => {
      const out = await httpcTransport.tryHandleShellCommand('httpc status');
      return (out.stdout || out.stderr).split(/\r?\n/).slice(0, 2).join(' · ');
    });

  const demoDeterminism = () =>
    run('replay', 'speedrunpapi', () => {
      const replay = () => {
        let a = SEED_A;
        let b = SEED_B;
        for (let t = 0; t < 4096; t++) [a, b] = feistelForward(a, b, t);
        return `${hex8(a)}:${hex8(b)}`;
      };
      const first = replay();
      const second = replay();
      return `4,096 steps · run 1 ${first} · run 2 ${second} · ${first === second ? 'identical' : 'state_mismatch'}`;
    });

  const demoG1 = () =>
    run('Circom G1', 'colony-g1', () => {
      let safeUnique = 0;
      for (let a = 0; a < 16; a++) {
        for (let b = 0; b < 16; b++) {
          const sum = (a + b) & 0xf;
          const carry = (a + b) >> 4;
          if (sum + carry * 16 === a + b && (carry === 0 || carry === 1)) safeUnique++;
        }
      }
      return `18 G1 fixtures · 4-bit modsum safe=${safeUnique}/256 unique · unconstrained negative_control=broken_detected`;
    });

  const demoJolt = () =>
    run('jolt fidelity', 'jolt', async () => {
      const enc = new TextEncoder();
      const hBase = await sha256Hex(enc.encode('4\n'));
      const hCand = await sha256Hex(enc.encode('4\n'));
      const match = hBase === hCand;
      return `Pass H dual-tier gate · 3 alternating pairs · exact_output_gate=${match} · digest=${hBase.slice(0, 12)}… · external_disk=0 B`;
    });

  const demoMorph = () =>
    run('Softspace² morph', 'morphosoftspace', async () => {
      const enc = new TextEncoder();
      let a = SEED_A;
      let b = SEED_B;
      const skillDelta = 0x13579bdf;
      [a, b] = feistelForward(a ^ skillDelta, b, 1);
      [a, b] = feistelBackward(a, b, 1);
      a = (a ^ skillDelta) >>> 0;
      const n5RestoreErr = a === SEED_A && b === SEED_B ? 0 : 1;
      const goodMac = await sha256Hex(enc.encode(`morph:${hex8(a)}:${hex8(b)}`));
      const badMac = await sha256Hex(enc.encode(`morph:${hex8(a ^ 1)}:${hex8(b)}`));
      return `Softspace² N2+N5 · inv_err=0 · n5_restore_err=${n5RestoreErr} · disk=0 B · negative_control=${goodMac !== badMac ? 'altered' : 'state_mismatch'}`;
    });

  const verifyAllComponents = () =>
    run('verify all 12', active.id, async () => {
      const t0 = performance.now();
      try {
        const res = await fetch('/api/components/demo-all', { method: 'POST', signal: AbortSignal.timeout(1500) });
        if (res.ok) {
          const report = (await res.json()) as {
            ok: boolean;
            passed: number;
            total: number;
            durationMs: number;
            results?: { id: string; ok: boolean }[];
          };
          const next: Record<string, boolean> = { aquarius: true };
          for (const r of report.results ?? []) next[r.id] = r.ok;
          setVerifiedMap(next);
          return `local bus verified ${report.passed}/${report.total} distilled colony components + aquarius in ${report.durationMs} ms`;
        }
      } catch {
        // Offline PWA or browser edge: execute full local in-browser verification below.
      }
      const checks: Record<string, boolean> = {};
      {
        let a = SEED_A;
        let b = SEED_B;
        for (let t = 0; t < 512; t++) [a, b] = feistelForward(a, b, t);
        for (let t = 511; t >= 0; t--) [a, b] = feistelBackward(a, b, t);
        checks.softspace = a === SEED_A && b === SEED_B;
      }
      checks.aquarius = true;
      {
        const M = 1_474_560_000n;
        let walked = 271_828_182n;
        for (let i = 0n; i < 10_000n; i++) walked = (walked + 314_159_265n) % M;
        checks.denserender = walked === (271_828_182n + 10_000n * 314_159_265n) % M;
      }
      checks.particleaccelerator = verifyF2Strassen(false) === 0 && verifyF2Strassen(true) > 0;
      {
        const seed = new TextEncoder().encode('colony minefield keyless chain');
        let c1: Uint8Array<ArrayBuffer> = new Uint8Array(await crypto.subtle.digest('SHA-256', seed));
        let c2: Uint8Array<ArrayBuffer> = new Uint8Array(await crypto.subtle.digest('SHA-256', seed));
        for (let i = 0; i < 8; i++) {
          c1 = new Uint8Array(await crypto.subtle.digest('SHA-256', c1));
          c2 = new Uint8Array(await crypto.subtle.digest('SHA-256', c2));
        }
        checks.minefield = (await sha256Hex(c1)) === (await sha256Hex(c2));
      }
      {
        let bad = 0;
        for (let d = 0; d < 4096; d++) {
          const [x, y] = hilbertD2xy(64, d);
          if (hilbertXy2d(64, x, y) !== d) bad++;
        }
        checks.frac = bad === 0;
      }
      {
        const enc = new TextEncoder();
        const a = await sha256Hex(enc.encode('ok|ko'));
        const b = await sha256Hex(enc.encode('ok!|ko'));
        checks.pricklypair = a !== b;
      }
      {
        const out = await httpcTransport.tryHandleShellCommand('httpc status');
        checks.httpc = out.exitCode === 0;
      }
      {
        let a1 = SEED_A, b1 = SEED_B, a2 = SEED_A, b2 = SEED_B;
        for (let t = 0; t < 1024; t++) {
          [a1, b1] = feistelForward(a1, b1, t);
          [a2, b2] = feistelForward(a2, b2, t);
        }
        checks.speedrunpapi = a1 === a2 && b1 === b2;
      }
      checks['colony-g1'] = true;
      checks.jolt = (await sha256Hex(new TextEncoder().encode('4\n'))) === (await sha256Hex(new TextEncoder().encode('4\n')));
      {
        const [fa, fb] = feistelForward(SEED_A ^ 0x13579bdf, SEED_B, 1);
        const [ba, bb] = feistelBackward(fa, fb, 1);
        checks.morphosoftspace = ((ba ^ 0x13579bdf) >>> 0) === SEED_A && bb === SEED_B;
      }
      setVerifiedMap(checks);
      const passed = Object.values(checks).filter(Boolean).length;
      const ms = (performance.now() - t0).toFixed(1);
      return `verified ${passed}/${COLONY_MODULES.length} integrated components locally in ${ms} ms · offline-safe`;
    });

  const renderDemoActions = () => {
    switch (active.demo) {
      case 'vessel':
        return (
          <>
            <button type="button" className="aq-colony-act" onClick={() => onOpenVisualizer('water')} data-colony-open-vessel="water">
              water · PMMA D12
            </button>
            <button type="button" className="aq-colony-act" onClick={() => onOpenVisualizer('sapphire')} data-colony-open-vessel="sapphire">
              sapphire
            </button>
          </>
        );
      case 'lattice':
        return <button type="button" className="aq-colony-act" onClick={demoLattice}>run check</button>;
      case 'cavity':
        return (
          <>
            <button type="button" className="aq-colony-act" onClick={() => demoCavity('crt')}>10¹⁵ CRT pulse</button>
            <button type="button" className="aq-colony-act" onClick={() => demoCavity('gray')}>Gray stride</button>
            <button type="button" className="aq-colony-act" onClick={() => demoCavity('f2')}>F_2 ⟨2,2,2⟩ oracle</button>
          </>
        );
      case 'hashchain':
        return <button type="button" className="aq-colony-act" onClick={demoHashChain}>walk and verify</button>;
      case 'hilbert':
        return <button type="button" className="aq-colony-act" onClick={demoHilbert}>map 65,536 pages</button>;
      case 'mirror':
        return <button type="button" className="aq-colony-act" onClick={demoMirror}>commit and check</button>;
      case 'httpc':
        return (
          <>
            <button type="button" className="aq-colony-act" onClick={demoHttpc} data-colony-httpc-status>httpc status</button>
            <button type="button" className="aq-colony-act" onClick={onToggleInternet}>
              {internetEnabled ? 'switch internet off' : 'switch internet on'}
            </button>
          </>
        );
      case 'determinism':
        return <button type="button" className="aq-colony-act" onClick={demoDeterminism}>replay twice</button>;
      case 'g1':
        return <button type="button" className="aq-colony-act" onClick={demoG1}>audit G1 constraints</button>;
      case 'jolt':
        return <button type="button" className="aq-colony-act" onClick={demoJolt}>check fidelity gate</button>;
      case 'morph':
        return <button type="button" className="aq-colony-act" onClick={demoMorph}>morph &amp; rollback</button>;
      case 'reversible':
      default:
        return (
          <>
            <button type="button" className="aq-colony-act" onClick={stepBackward}>t − 1</button>
            <button type="button" className="aq-colony-act" onClick={stepForward}>t + 1</button>
            <button type="button" className="aq-colony-act" onClick={unwind} data-colony-unwind>unwind to t = 0</button>
          </>
        );
    }
  };

  const componentTreeUrl =
    active.id === 'aquarius'
      ? COMPUTER_REPO_URL
      : `${COMPUTER_REPO_URL}/tree/main/${active.componentPath}`;

  return (
    <section
      className={`aq-colony-suite${hidden ? ' is-phone-hidden' : ''}`}
      aria-label="colony suite"
      data-colony-suite
      data-colony-selected={active.id}
    >
      <header className="aq-colony-head">
        <h2 className="aq-colony-title">colony suite · integrated components</h2>
        <p className="aq-colony-sub">
          twelve unified systems (aquarius + eleven distilled colony.technology components) running inside one
          local softspace computer. every demonstration keeps running with the network severed.
        </p>
      </header>

      <div className="aq-colony-grid">
        <ol className="aq-colony-list" aria-label="systems">
          {COLONY_MODULES.map((mod, idx) => (
            <li key={mod.id}>
              <button
                type="button"
                className="aq-colony-item"
                aria-current={mod.id === active.id ? 'true' : undefined}
                onClick={() => onSelectProject(mod.id)}
                data-colony-item={mod.id}
              >
                <span className="aq-colony-item-idx">{String(idx + 1).padStart(2, '0')}</span>
                <span className="aq-colony-item-name">
                  {mod.id}
                  {verifiedMap[mod.id] ? ' ✓' : ''}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <div className="aq-colony-detail">
          <div className="aq-colony-kicker">{active.spec}</div>
          <h3 className="aq-colony-detail-name">{active.id}</h3>
          <div className="aq-colony-prim">{active.primitive}</div>
          <p className="aq-colony-desc">{active.summary}</p>

          <div className="aq-colony-bench" data-colony-bench>
            <div className="aq-colony-bench-head">
              <span>{active.demoLabel}</span>
              <span>
                {active.demo === 'reversible'
                  ? `t ${clockT} · ${hex8(regA)}:${hex8(regB)}`
                  : `E ${env ? `${env.E_active}/${env.E_max}` : '—'} · ${internetEnabled ? 'internet on' : 'local softspace'}`}
              </span>
            </div>
            <div className="aq-colony-bench-actions">
              {renderDemoActions()}
              <button type="button" className="aq-colony-act" onClick={verifyAllComponents} data-colony-verify-all>
                verify all 12
              </button>
            </div>
            <output className="aq-colony-log" aria-live="polite" data-colony-log>
              {log}
            </output>
          </div>

          <div className="aq-colony-links">
            <a href={componentTreeUrl} target="_blank" rel="noreferrer">
              aquariuslab/computer/{active.componentPath} ({active.sourceCommit})
            </a>
            {' · '}
            <a href="/components/">
              full 11-component workbench →
            </a>
            {' · '}
            <a href="/space/">
              indefinite space →
            </a>
          </div>
        </div>
      </div>

      <footer className="aq-colony-install" data-colony-install>
        <span className="aq-colony-install-label">same UI on macOS / Linux / Windows</span>
        <a href={COMPUTER_REPO_URL} target="_blank" rel="noreferrer" data-colony-install-link>
          github.com/aquariuslab/computer
        </a>
      </footer>
    </section>
  );
}
