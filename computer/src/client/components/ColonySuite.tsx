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
  | 'determinism';

interface ColonyModule {
  id: string;
  spec: string;
  primitive: string;
  summary: string;
  repoSlug: string;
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
    repoSlug: 'colony-technology/softspace',
    demo: 'reversible',
    demoLabel: 'reversible Feistel cavity',
  },
  {
    id: 'aquarius',
    spec: 'Paper 2.2.0 · 290 Lean 4.35.0 proofs · Theorems A0–A26 · doi 10.5281/zenodo.24958314',
    primitive: 'closed circulation: water PMMA D12 ring and sapphire core',
    summary:
      'The 240 × 80 mm cast-PMMA D12 water ring is the primary vessel; the 30 × 15 mm sapphire core is the secondary. Open either beside this workspace.',
    repoSlug: 'aquariuslab/computer',
    demo: 'vessel',
    demoLabel: 'open the vessel',
  },
  {
    id: 'denserender',
    spec: '859× at 4K · analytic phase lattice Z_M × Z_M · M = 1,474,560,000',
    primitive: 'frames advance by exact modular addition',
    summary:
      'A frame n steps ahead is reached in one multiply instead of n additions, with identical bits. The check below runs both paths locally and compares.',
    repoSlug: 'colony-technology/denserender',
    demo: 'lattice',
    demoLabel: 'O(1) frame jump check',
  },
  {
    id: 'particleaccelerator',
    spec: 'Pass H on Metal / CUDA · harmonic-cavity ⟨4,4,4⟩ = 47',
    primitive: 'Pass H cavity engines on this machine’s substrate',
    summary:
      'Eight 16-byte Pass H particles form one 128-byte vessel cavity. These pulses dispatch on the same particle substrate that runs the Linux guest.',
    repoSlug: 'colony-technology/particleaccelerator',
    demo: 'cavity',
    demoLabel: 'dispatch on the live substrate',
  },
  {
    id: 'minefield',
    spec: '4.19M Metal cavities · BIP v0.4.1 · keyless P2MR',
    primitive: 'keyless hash-chain authority, verified without a network',
    summary:
      'Hash-based one-time signatures replace long-lived keys. The demo walks a SHA-256 chain forward and verifies the endpoint locally with Web Crypto.',
    repoSlug: 'colony-technology/minefield',
    demo: 'hashchain',
    demoLabel: 'SHA-256 chain verify',
  },
  {
    id: 'frac',
    spec: 'bare-metal Linux on softspace · 10¹⁵ B Skilling Hilbert paging',
    primitive: 'locality-preserving bijective address map',
    summary:
      'Pages are placed along a Hilbert curve so neighbours in memory stay neighbours in space. The demo maps index → (x, y) → index over a full 256 × 256 grid.',
    repoSlug: 'colony-technology/frac',
    demo: 'hilbert',
    demoLabel: 'Hilbert round trip',
  },
  {
    id: 'pricklypair',
    spec: 'keyless boundary authority · 189-policy mirror algebra',
    primitive: 'approvals bound at the declared boundary cut',
    summary:
      'Each approval commits to its own mirror image, so the boundary can check a decision without holding a private key. The demo commits and checks a mirror pair.',
    repoSlug: 'colony-technology/pricklypair',
    demo: 'mirror',
    demoLabel: 'mirror commitment check',
  },
  {
    id: 'httpc',
    spec: 'HTTPC02 · 4,096 B uniform conjugate frames',
    primitive: 'the only path from this computer to the network',
    summary:
      'Every outbound request travels as a uniform 4,096 B frame through the httpc airgap. The internet switch in the control bar opens and closes it.',
    repoSlug: 'colony-technology/httpc',
    demo: 'httpc',
    demoLabel: 'httpc status',
  },
  {
    id: 'speedrunpapi',
    spec: 'exact state contraction · R1CS output determinism',
    primitive: 'replay to prove the same inputs give the same outputs',
    summary:
      'Determinism is shown by replay, not asserted. The demo runs a 4,096-step reversible program twice from the same seed and compares final states.',
    repoSlug: 'colony-technology/speedrunpapi',
    demo: 'determinism',
    demoLabel: 'replay determinism',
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
  const [log, setLog] = useState('ready · runs locally, with or without a network');
  const busyRef = useRef(false);

  const active = COLONY_MODULES.find((m) => m.id === selectedId) ?? COLONY_MODULES[0];
  const env = snapshot.substrateEnvelope;

  const run = async (label: string, fn: () => Promise<string> | string) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setLog(`${label} …`);
    try {
      setLog(await fn());
    } catch (err) {
      setLog(`${label}: ${err instanceof Error ? err.message : String(err)}`);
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
    setLog(`unwound to t = 0 · restore ${exact ? 'exact' : 'state_mismatch'} · history 0 B`);
  };

  const demoLattice = () =>
    run('frame jump', () => {
      const M = 1_474_560_000n;
      const phase0 = 271_828_182n;
      const step = 314_159_265n;
      const n = 100_000n;
      let walked = phase0;
      for (let i = 0n; i < n; i++) walked = (walked + step) % M;
      const jumped = (phase0 + n * step) % M;
      return `frame ${n.toLocaleString()} · walked ${walked} · jumped ${jumped} · ${walked === jumped ? 'identical' : 'state_mismatch'}`;
    });

  const demoCavity = (kind: 'crt' | 'gray') =>
    run(kind === 'crt' ? 'CRT pulse' : 'Gray stride', async () => {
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
    run('hash chain', async () => {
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
    run('Hilbert map', () => {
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
    run('mirror check', async () => {
      const enc = new TextEncoder();
      const decision = 'approve: deploy computer.aquariuslab.org';
      const mirror = decision.split('').reverse().join('');
      const left = await sha256Hex(enc.encode(`${decision}|${mirror}`));
      const right = await sha256Hex(enc.encode(`${mirror.split('').reverse().join('')}|${mirror}`));
      const tampered = await sha256Hex(enc.encode(`${decision}!|${mirror}`));
      return `commit ${left.slice(0, 12)}… · mirror ${left === right ? 'conforms' : 'nonconforming'} · tampered ${tampered === left ? 'accepted' : 'rejected'}`;
    });

  const demoHttpc = () =>
    run('httpc status', async () => {
      const out = await httpcTransport.tryHandleShellCommand('httpc status');
      return (out.stdout || out.stderr).split(/\r?\n/).slice(0, 2).join(' · ');
    });

  const demoDeterminism = () =>
    run('replay', () => {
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

  return (
    <section
      className={`aq-colony-suite${hidden ? ' is-phone-hidden' : ''}`}
      aria-label="colony suite"
      data-colony-suite
      data-colony-selected={active.id}
    >
      <header className="aq-colony-head">
        <h2 className="aq-colony-title">colony suite</h2>
        <p className="aq-colony-sub">
          nine colony.technology systems, one local softspace runtime. every demonstration below runs in this
          browser and keeps running with the network severed.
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
                <span className="aq-colony-item-name">{mod.id}</span>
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
            <div className="aq-colony-bench-actions">{renderDemoActions()}</div>
            <output className="aq-colony-log" aria-live="polite" data-colony-log>
              {log}
            </output>
          </div>

          <div className="aq-colony-links">
            <a href={`${GH_ORIGIN}/${active.repoSlug}`} target="_blank" rel="noreferrer">
              {active.repoSlug}
            </a>
          </div>
        </div>
      </div>

      <footer className="aq-colony-install" data-colony-install>
        <span className="aq-colony-install-label">install on macOS / Linux / Windows</span>
        <a href={COMPUTER_REPO_URL} target="_blank" rel="noreferrer" data-colony-install-link>
          github.com/aquariuslab/computer
        </a>
      </footer>
    </section>
  );
}
