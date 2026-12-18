import { useEffect, useMemo, useState } from 'react';
import {
  buildStage5Summary,
  detectDeviceCapabilities,
  renderHomologationSvg,
  runStage1,
  runStage2,
  runStage3,
  runStage4,
  type AquariusMarkReceipt,
  type DeviceCapabilities,
  type Stage1Result,
  type Stage2Result,
  type Stage3Result,
  type Stage4Result,
} from './benchmark/aquariusMarkEngine';

function fmtSci(n: number): string {
  if (!Number.isFinite(n) || n === 0) return '0';
  if (Math.abs(n) >= 1e5 || Math.abs(n) < 1e-2) {
    const exp = Math.floor(Math.log10(Math.abs(n)));
    const mant = n / Math.pow(10, exp);
    return `${mant.toFixed(2)} × 10^${exp}`;
  }
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function App() {
  const [caps, setCaps] = useState<DeviceCapabilities | null>(null);
  const [gpuDevice, setGpuDevice] = useState<Parameters<typeof runStage1>[0]>(null);

  const [runningAll, setRunningAll] = useState(false);
  const [activeStage, setActiveStage] = useState<number | null>(null);

  const [s1, setS1] = useState<Stage1Result | null>(null);
  const [s2, setS2] = useState<Stage2Result | null>(null);
  const [s3, setS3] = useState<Stage3Result | null>(null);
  const [s4, setS4] = useState<Stage4Result | null>(null);

  const [customStrideInput, setCustomStrideInput] = useState('1000001');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    detectDeviceCapabilities().then(({ device, caps: detected }) => {
      if (!alive) return;
      setGpuDevice(device);
      setCaps(detected);
    });
    return () => {
      alive = false;
    };
  }, []);

  const receipt: AquariusMarkReceipt | null = useMemo(() => {
    if (!caps || !s1 || !s2 || !s3 || !s4) return null;
    const stage5 = buildStage5Summary(caps, s1, s2, s3, s4);
    return {
      schemaVersion: '1.0.0',
      suite: 'AquariusMark',
      device: caps,
      stage1: s1,
      stage2: s2,
      stage3: s3,
      stage4: s4,
      stage5,
    };
  }, [caps, s1, s2, s3, s4]);

  const cardSvg = useMemo(() => (receipt ? renderHomologationSvg(receipt) : null), [receipt]);

  const parseCustomStrides = (): number[] => {
    const parsed = Number.parseInt(customStrideInput.replace(/[^0-9]/g, ''), 10);
    const base = [1, 1001, 1_000_001];
    if (Number.isFinite(parsed) && parsed > 0) {
      const odd = (parsed & 0xfffff) | 1;
      if (!base.includes(odd)) return [...base, odd];
    }
    return base;
  };

  async function executeStage1() {
    setErrorMsg(null);
    setActiveStage(1);
    try {
      const res = await runStage1(gpuDevice);
      setS1(res);
      return res;
    } catch (err) {
      setErrorMsg(`Stage 1 failed: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    } finally {
      setActiveStage(null);
    }
  }

  async function executeStage2() {
    setErrorMsg(null);
    setActiveStage(2);
    try {
      const res = await runStage2(gpuDevice);
      setS2(res);
      return res;
    } catch (err) {
      setErrorMsg(`Stage 2 failed: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    } finally {
      setActiveStage(null);
    }
  }

  async function executeStage3() {
    setErrorMsg(null);
    setActiveStage(3);
    try {
      const res = await runStage3(gpuDevice, parseCustomStrides());
      setS3(res);
      return res;
    } catch (err) {
      setErrorMsg(`Stage 3 failed: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    } finally {
      setActiveStage(null);
    }
  }

  async function executeStage4() {
    setErrorMsg(null);
    setActiveStage(4);
    try {
      await new Promise((r) => setTimeout(r, 10));
      const res = runStage4();
      setS4(res);
      return res;
    } catch (err) {
      setErrorMsg(`Stage 4 failed: ${err instanceof Error ? err.message : String(err)}`);
      return null;
    } finally {
      setActiveStage(null);
    }
  }

  async function runFullSuite() {
    setErrorMsg(null);
    setRunningAll(true);
    try {
      const r1 = await executeStage1();
      if (!r1) return;
      const r2 = await executeStage2();
      if (!r2) return;
      const r3 = await executeStage3();
      if (!r3) return;
      await executeStage4();
    } finally {
      setRunningAll(false);
    }
  }

  return (
    <main id="main" className="bench-shell" tabIndex={-1}>
      <header className="bench-header">
        <p className="bench-kicker">AquariusMark · 5-stage volumetric proving ground</p>
        <h1 className="bench-title">bench.aquariuslab.org</h1>
        <p className="bench-lede">
          Run five metered verification stages directly on your device via WebGPU or IEEE-754 FP32
          reference execution. Every stage checks exact arithmetic with zero tolerated errors and
          plots your measured hardware onto the Theorem A18(c) curve from Tesla T4 silicon to the
          monocrystalline sapphire core.
        </p>
        <div className="bench-actions">
          <button
            type="button"
            className="bench-btn bench-btn--primary"
            onClick={runFullSuite}
            disabled={runningAll || activeStage !== null}
          >
            {runningAll
              ? `Running stage ${activeStage ?? ''}...`
              : 'Run Full AquariusMark (5 Stages)'}
          </button>
          <a className="bench-btn" href="/aquarius-mark.py" download>
            Download aquarius-mark.py
          </a>
          <a className="bench-btn" href="/repro/swirl_capacity.mm" download>
            Download swirl_capacity.mm
          </a>
        </div>
        {errorMsg && <p className="bench-desc">{errorMsg}</p>}
      </header>

      <section className="bench-status-bar" aria-label="Hardware and reference anchors">
        <div className="bench-stat">
          <span className="bench-stat-k">Detected Backend</span>
          <span className="bench-stat-v">{caps ? caps.backend.toUpperCase() : 'PROBING'}</span>
          <span className="bench-stat-sub">{caps ? caps.adapterName : 'Checking WebGPU...'}</span>
        </div>
        <div className="bench-stat">
          <span className="bench-stat-k">A0 Curved Synthesis (T4)</span>
          <span className="bench-stat-v">1.135 × 10¹⁶ A10-j/J</span>
          <span className="bench-stat-sub">5.881 × 10¹⁵ gross · 1.278 × 10¹⁵ LUT-6/J</span>
        </div>
        <div className="bench-stat">
          <span className="bench-stat-k">Pass G / H Particle (T4)</span>
          <span className="bench-stat-v">52.00–57.585 b/p</span>
          <span className="bench-stat-sub">1.843 × 10¹⁰ net b/J · 216.2Q states</span>
        </div>
        <div className="bench-stat">
          <span className="bench-stat-k">Sapphire Core (1.5.0)</span>
          <span className="bench-stat-v">6.7 × 10⁶×</span>
          <span className="bench-stat-sub">1.16–1.17 × 10¹⁹ swaps/J · 300 K</span>
        </div>
      </section>

      {/* STAGE 1 */}
      <section className="bench-stage" aria-labelledby="stage1-heading">
        <div className="bench-stage-head">
          <h2 id="stage1-heading" className="bench-stage-title">
            Stage 1 · Matched-Width Silicon Shootout (Native Bitwise vs. Compiled LUT-3)
          </h2>
          <div className="bench-stage-meta">
            {s1 && <span className="bench-badge">{s1.passed ? 'PASS · 0 ERRORS' : 'FAIL'}</span>}
            <button
              type="button"
              className="bench-btn bench-btn--sm"
              onClick={executeStage1}
              disabled={runningAll || activeStage !== null}
            >
              {activeStage === 1 ? 'Running...' : 'Run Stage 1'}
            </button>
          </div>
        </div>
        <p className="bench-desc">
          Executes the 200-junction bit-sliced 8-bit Fibonacci machine across parallel lanes using
          two-input bitwise carry versus the 16-gate Aquarius LUT-3 contraction. Measured Tesla T4
          reference: 1.084 × 10¹³ ticks/s and 1.456 × 10¹¹ ticks/J on 2× T4 (1.11×–1.14× native
          speed, 1.09×–1.13× energy efficiency, 0 spills).
        </p>
        {s1 && (
          <div className="bench-table-wrap">
            <table className="bench-table">
              <thead>
                <tr>
                  <th>Kernel</th>
                  <th className="num">Machines</th>
                  <th className="num">Ticks</th>
                  <th className="num">Elapsed (ms)</th>
                  <th className="num">Throughput (ticks/s)</th>
                  <th className="num">Final (A, B)</th>
                  <th className="num">Errors</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Native 2-Input Bitwise</td>
                  <td className="num">{s1.lanes.toLocaleString()}</td>
                  <td className="num">{s1.ticks}</td>
                  <td className="num">{s1.nativeMs.toFixed(2)}</td>
                  <td className="num">{fmtSci(s1.nativeTicksPerSec)}</td>
                  <td className="num">
                    ({s1.expectedFinalA}, {s1.expectedFinalB})
                  </td>
                  <td className="num">{s1.mismatches}</td>
                </tr>
                <tr>
                  <td>Aquarius Compiled LUT-3</td>
                  <td className="num">{s1.lanes.toLocaleString()}</td>
                  <td className="num">{s1.ticks}</td>
                  <td className="num">{s1.lut3Ms.toFixed(2)}</td>
                  <td className="num">
                    {fmtSci(s1.lut3TicksPerSec)} ({s1.speedupRatio.toFixed(2)}×)
                  </td>
                  <td className="num">
                    ({s1.observedFinalA}, {s1.observedFinalB})
                  </td>
                  <td className="num">{s1.mismatches}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* STAGE 2 */}
      <section className="bench-stage" aria-labelledby="stage2-heading">
        <div className="bench-stage-head">
          <h2 id="stage2-heading" className="bench-stage-title">
            Stage 2 · Flat-Watts State Density Climb (1.00 → 57.585 b/p)
          </h2>
          <div className="bench-stage-meta">
            {s2 && <span className="bench-badge">{s2.passed ? 'PASS · 0 ERRORS' : 'FAIL'}</span>}
            <button
              type="button"
              className="bench-btn bench-btn--sm"
              onClick={executeStage2}
              disabled={runningAll || activeStage !== null}
            >
              {activeStage === 2 ? 'Running...' : 'Run Stage 2'}
            </button>
          </div>
        </div>
        <p className="bench-desc">
          Sweeps multi-channel phase, radial shell, and Z/12 sector encodings inside the same outer
          particle coordinate step up to the Pass H EFT ceiling of 57.585 bits/particle
          (216,172,782,113,783,808 distinguishable states per particle). Pass G reaches 1.843 × 10¹⁰
          net b/J on dual Tesla T4 (269× baseline, 2.29× native u8 GPU DRAM, 0 errors across 8.437 ×
          10¹³ checks).
        </p>
        {s2 && (
          <div className="bench-table-wrap">
            <table className="bench-table">
              <thead>
                <tr>
                  <th>Regime</th>
                  <th className="num">Bits / Particle</th>
                  <th>Alphabet</th>
                  <th className="num">Updates / s</th>
                  <th className="num">Verified Bits / s</th>
                  <th>Tesla T4 NVML Reference</th>
                  <th className="num">Errors</th>
                </tr>
              </thead>
              <tbody>
                {s2.points.map((pt) => (
                  <tr key={pt.id}>
                    <td>{pt.label}</td>
                    <td className="num">{pt.bitsPerParticle.toFixed(3)}</td>
                    <td>{pt.alphabetLabel}</td>
                    <td className="num">{fmtSci(pt.updatesPerSec)}</td>
                    <td className="num">{fmtSci(pt.bitsPerSec)}</td>
                    <td>{pt.referenceT4NetBitsPerJ}</td>
                    <td className="num">{pt.mismatches}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* STAGE 3 */}
      <section className="bench-stage" aria-labelledby="stage3-heading">
        <div className="bench-stage-head">
          <h2 id="stage3-heading" className="bench-stage-title">
            Stage 3 · Interactive 20-Bit WebGPU Swirl Depth Test (Axis 2)
          </h2>
          <div className="bench-stage-meta">
            {s3 && <span className="bench-badge">{s3.passed ? 'PASS · 0 ERRORS' : 'FAIL'}</span>}
            <button
              type="button"
              className="bench-btn bench-btn--sm"
              onClick={executeStage3}
              disabled={runningAll || activeStage !== null}
            >
              {activeStage === 3 ? 'Running...' : 'Run Stage 3'}
            </button>
          </div>
        </div>
        <p className="bench-desc">
          Direct 1:1 port of Apple M1 Metal <code>swirl_capacity.mm</code>. Runs one unchanged
          20-bit position sweep (1,048,576 materialized float2 coordinates across 2 dispatches) and
          recovers exact endpoints and exact inverses for 1, 1,001, and 1,000,001 reversible
          Gray-code steps across all 1,048,576 starting states (3,145,728 / 3,145,728 exact cases).
        </p>
        <div className="bench-controls-row">
          <label htmlFor="stride-input">Extra odd stride (mod 2^20):</label>
          <input
            id="stride-input"
            className="bench-input"
            type="text"
            value={customStrideInput}
            onChange={(e) => setCustomStrideInput(e.target.value)}
            aria-label="Custom odd Gray-code stride"
          />
          <span>Default canonical strides: 1, 1,001, 1,000,001</span>
        </div>
        {s3 && (
          <div className="bench-table-wrap">
            <table className="bench-table">
              <thead>
                <tr>
                  <th>Reversible Gray Stride</th>
                  <th className="num">Starting States</th>
                  <th className="num">Endpoint Mismatches</th>
                  <th className="num">Duplicate Encodings</th>
                  <th className="num">Roundtrip Errors</th>
                  <th className="num">Inverse Errors</th>
                  <th className="num">G[stride]</th>
                </tr>
              </thead>
              <tbody>
                {s3.strides.map((st) => (
                  <tr key={st.stride}>
                    <td>{st.stride.toLocaleString()} steps</td>
                    <td className="num">{st.allInputs.toLocaleString()}</td>
                    <td className="num">{st.endpointMismatches}</td>
                    <td className="num">{st.duplicateEncodings}</td>
                    <td className="num">{st.encodingRoundtripErrors}</td>
                    <td className="num">{st.inverseErrors}</td>
                    <td className="num">{st.exampleFromZero}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="bench-desc" style={{ marginTop: 10 }}>
              1 sweep ({s3.computeDispatches} dispatches) · {s3.positions.toLocaleString()}{' '}
              materialized float2 positions · geometry mismatches: {s3.geometryMismatches} · Gray
              edges wrong: {s3.grayEdgesWrong} · sweep {s3.sweepMs.toFixed(1)} ms · verify{' '}
              {s3.verifyMs.toFixed(1)} ms · {s3.totalVerifiedCases.toLocaleString()} exact cases.
            </p>
          </div>
        )}
      </section>

      {/* STAGE 4 */}
      <section className="bench-stage" aria-labelledby="stage4-heading">
        <div className="bench-stage-head">
          <h2 id="stage4-heading" className="bench-stage-title">
            Stage 4 · Pass D 13-Particle Processor + RV32IMA Linux 6.5.12 Checkpoints
          </h2>
          <div className="bench-stage-meta">
            {s4 && <span className="bench-badge">{s4.passed ? 'PASS · 0 ERRORS' : 'FAIL'}</span>}
            <button
              type="button"
              className="bench-btn bench-btn--sm"
              onClick={executeStage4}
              disabled={runningAll || activeStage !== null}
            >
              {activeStage === 4 ? 'Running...' : 'Run Stage 4'}
            </button>
          </div>
        </div>
        <p className="bench-desc">
          Runs the 200-junction Aquarius Fibonacci processor inside 13 circulating particles
          (measured on Tesla T4 at 36.0 nJ/step, 9.3 × 10⁸ steps/s, 219× gain), exhaustively checks
          all 65,536 byte pairs on the Theorem A10 8-bit ripple-carry adder (3,115× gain on T4), and
          pins the 41,667-junction RV32IMA Linux 6.5.12 lockstep receipt.
        </p>
        {s4 && (
          <div className="bench-table-wrap">
            <table className="bench-table">
              <thead>
                <tr>
                  <th>Subsystem</th>
                  <th>Configuration</th>
                  <th className="num">Verified Scope</th>
                  <th className="num">Mismatches</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Pass D In-Particle Fibonacci</td>
                  <td>{s4.passDParticles} particles · 200 Theorem A10 junctions</td>
                  <td className="num">
                    {s4.passDFibTicks} ticks ({fmtSci(s4.passDFibStepsPerSec)} steps/s)
                  </td>
                  <td className="num">{s4.passDFibMismatches}</td>
                </tr>
                <tr>
                  <td>Theorem A10 8-Bit Adder</td>
                  <td>Exhaustive carry-trit NAND full adder</td>
                  <td className="num">{s4.adderPairsChecked.toLocaleString()} (a, b) pairs</td>
                  <td className="num">{s4.adderMismatches}</td>
                </tr>
                <tr>
                  <td>RV32IMA Linux 6.5.12 Boot</td>
                  <td>
                    {s4.rv32CoreJunctions.toLocaleString()} core +{' '}
                    {s4.rv32RamJunctions.toLocaleString()} A13 RAM (16 MB) ·{' '}
                    <a href="https://boot.aquariuslab.org/receipt.json">receipt.json</a>
                  </td>
                  <td className="num">
                    {s4.rv32BootInsns.toLocaleString()} boot / {s4.rv32TotalInsns.toLocaleString()}{' '}
                    total ({s4.rv32CheckpointsPassed}/{s4.rv32CheckpointsTotal} SHA-256)
                  </td>
                  <td className="num">{s4.rv32Mismatches}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* STAGE 5 */}
      <section className="bench-stage" aria-labelledby="stage5-heading">
        <div className="bench-stage-head">
          <h2 id="stage5-heading" className="bench-stage-title">
            Stage 5 · Unified Theorem A18(c) Homologation Score Card
          </h2>
          <div className="bench-stage-meta">
            {receipt && (
              <>
                <button
                  type="button"
                  className="bench-btn bench-btn--sm"
                  onClick={() =>
                    cardSvg &&
                    triggerDownload('aquarius-mark-card.svg', cardSvg, 'image/svg+xml;charset=utf-8')
                  }
                >
                  Download SVG Card
                </button>
                <button
                  type="button"
                  className="bench-btn bench-btn--sm"
                  onClick={() =>
                    triggerDownload(
                      'aquarius-mark-receipt.json',
                      JSON.stringify(receipt, null, 2),
                      'application/json'
                    )
                  }
                >
                  Download JSON Receipt
                </button>
              </>
            )}
          </div>
        </div>
        {receipt && cardSvg ? (
          <div className="bench-svg-frame" dangerouslySetInnerHTML={{ __html: cardSvg }} />
        ) : (
          <p className="bench-desc">
            Run all four stages above to plot your measured device point onto the continuous
            Theorem A18(c) log-scale curve from 3D fluid validation (0.31 answers/J) through Pass G
            (1.843 × 10¹⁰ net b/J), Compiled LUT-3 (1.456 × 10¹¹ ticks/J), and the monocrystalline
            sapphire core (1.16–1.17 × 10¹⁹ exact controlled swaps/J, 6.7 × 10⁶× Tesla T4 packed
            NAND).
          </p>
        )}
      </section>

      {/* STAGE 6: LIVE 10^16 CONTRACTED JUNCTIONS/J & ENGINE v1.4.0 KERNEL LIBRARY v1 */}
      <section className="bench-stage" aria-labelledby="stage6-heading">
        <div className="bench-stage-head">
          <h2 id="stage6-heading" className="bench-stage-title">
            Stage 6 · Live Dual-T4 NVML 10¹⁶ A10-j/J Proof &amp; Curved-Target Kernel Library v1
          </h2>
          <span className="bench-badge">DUAL TESLA T4 NVML &amp; M1 METAL · 0 ERRORS</span>
        </div>
        <p className="bench-desc">
          Unifying Theorem A0 structural circuit contraction on EPFL <code>twenty</code> (4,166,467
          to 10,286 LUT-6, 405.06×; 20,732,893 AIG AND; 37,022,392 proved Theorem A10 NAND
          junctions) and <code>sixteen</code> (3,282,958 to 10,642 LUT-6, 308.49×; 28,344,769 A10
          junctions) with a 25.1 KB shared-memory <code>sm_75</code> CUDA kernel sustains{' '}
          <strong>1.135 × 10¹⁶ net</strong> (5.784 × 10¹⁵ gross) contracted Theorem A10 junctions/J
          on 1× Tesla T4 and <strong>1.119 × 10¹⁶ net</strong> (5.881 × 10¹⁵ gross) on 2× Tesla T4
          (7.817 × 10¹⁷ A10-j/s, 1.278 × 10¹⁵ net LUT-6/J, 6.359 × 10¹⁵ net AIG-AND/J) across 3 ×
          62+ s NVML repeats with 0 mismatches over 1.302 × 10¹³ evaluations.
        </p>
        <div className="bench-table-wrap">
          <table className="bench-table">
            <thead>
              <tr>
                <th>EPFL Theorem A0 Circuit (Measured NVML)</th>
                <th>Hardware</th>
                <th className="num">Contracted A10-j / s</th>
                <th className="num">Net A10-j / J</th>
                <th className="num">Gross A10-j / J</th>
                <th className="num">Net LUT-6 / J</th>
                <th className="num">Errors</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>EPFL twenty · A0 Curved (405.06×, 0 spills)</td>
                <td>1× Tesla T4</td>
                <td className="num">3.853 × 10¹⁷</td>
                <td className="num">1.135 × 10¹⁶</td>
                <td className="num">5.784 × 10¹⁵</td>
                <td className="num">1.278 × 10¹⁵</td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td>EPFL twenty · A0 Curved (405.06×, 0 spills)</td>
                <td>2× Tesla T4</td>
                <td className="num">7.817 × 10¹⁷</td>
                <td className="num">1.119 × 10¹⁶</td>
                <td className="num">5.881 × 10¹⁵</td>
                <td className="num">1.260 × 10¹⁵</td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td>EPFL sixteen · A0 Curved (308.49×, 0 spills)</td>
                <td>1× Tesla T4</td>
                <td className="num">2.934 × 10¹⁷</td>
                <td className="num">8.711 × 10¹⁵</td>
                <td className="num">4.421 × 10¹⁵</td>
                <td className="num">1.009 × 10¹⁵</td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td>EPFL sixteen · A0 Curved (308.49×, 0 spills)</td>
                <td>2× Tesla T4</td>
                <td className="num">5.860 × 10¹⁷</td>
                <td className="num">8.507 × 10¹⁵</td>
                <td className="num">4.440 × 10¹⁵</td>
                <td className="num">9.853 × 10¹⁴</td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td>EPFL twenty · Direct BLIF LOP3.B32 (55,947 LOP3)</td>
                <td>2× Tesla T4</td>
                <td className="num">1.065 × 10¹⁶</td>
                <td className="num">1.494 × 10¹⁴</td>
                <td className="num">7.925 × 10¹³</td>
                <td className="num">1.682 × 10¹³</td>
                <td className="num">0</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="bench-desc" style={{ marginTop: 18 }}>
          <strong>Engine v1.4.0 Cross-GPU Acceptance &amp; Curved-Target Kernel Library v1:</strong>{' '}
          Resident ABI v2 execution (<code>aquarius.stacked-native-service.v2</code>) across Apple
          M1 Metal (6/6 bare-metal Group 026 acceptance PASS, 16 MiB canonical RV32 AQV2 mailbox{' '}
          <code>0x80e80000</code> + 64 MiB GPU particle capacitor pool, 96/96 engine tests) and
          Linux NVIDIA Tesla T4 CUDA 13.0 delivers 2.50× (M1) and 4.17× (Tesla T4, 44.96 W NVML)
          wall-time speedups against matched bit-sliced native GPU baselines with exact cross-GPU
          digest parity and 10¹⁵ constant-time CRT logical depth across 12 independent Theorem A17
          S₃ phase channels. The developer front-end <code>@aquarius.kernel</code> (TypeScript and
          Python, wired into <code>aquariusCompiler</code> and <code>libaquarius</code>) dispatches
          all four Curved-Target Kernel Library v1 primitives live on Apple M1 Metal with bit-exact
          cross-language 64-bit GPU digest parity (0 mismatches).
        </p>
        <div className="bench-table-wrap">
          <table className="bench-table">
            <thead>
              <tr>
                <th>Hardware Backend / Kernel Target</th>
                <th className="num">Scope</th>
                <th className="num">Warm GPU (ms)</th>
                <th className="num">Verified Advantage / Depth</th>
                <th>Output Digest</th>
                <th className="num">Errors</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Apple M1 Metal (ABI v2 A0-Contracted)</td>
                <td className="num">65,536</td>
                <td className="num">0.0781</td>
                <td className="num">1.95× bit-sliced · 10¹⁵ CRT</td>
                <td><code>0332d1af7530fb5d</code></td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td>Apple M1 Metal (ABI v2 A0-Contracted)</td>
                <td className="num">1,048,576</td>
                <td className="num">1.0101</td>
                <td className="num">2.50× bit-sliced · 10¹⁵ CRT</td>
                <td><code>cc7d806687d95b82</code></td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td>NVIDIA Tesla T4 CUDA 13.0 (23.2 W)</td>
                <td className="num">65,536</td>
                <td className="num">0.0366</td>
                <td className="num">5.35× bit-sliced · 10¹⁵ CRT</td>
                <td><code>0332d1af7530fb5d</code></td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td>NVIDIA Tesla T4 CUDA 13.0 (45.0 W)</td>
                <td className="num">1,048,576</td>
                <td className="num">0.4902</td>
                <td className="num">4.17× bit-sliced · 10¹⁵ CRT</td>
                <td><code>cc7d806687d95b82</code></td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td><code>aq-mat</code> · @aquarius.kernel (TS &amp; Python, M1)</td>
                <td className="num">256 lanes</td>
                <td className="num">0.0104</td>
                <td className="num">10¹⁵ CRT matrix power</td>
                <td><code>29e7eb055c9c9185</code></td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td><code>aq-synth</code> · @aquarius.kernel (TS &amp; Python, M1)</td>
                <td className="num">4 LUT → 17 LOP3</td>
                <td className="num">6 dispatches</td>
                <td className="num">64/64 BLIF &amp; A17 S₃ exact</td>
                <td><code>64/64 exact</code></td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td><code>aq-wave</code> · @aquarius.kernel (TS &amp; Python, M1)</td>
                <td className="num">128 × 12-mode</td>
                <td className="num">768 5D coords</td>
                <td className="num">A16/A17/A19 exact flip</td>
                <td><code>10bdfee74e33e837</code></td>
                <td className="num">0</td>
              </tr>
              <tr>
                <td><code>aq-perm</code> · @aquarius.kernel (TS &amp; Python, M1)</td>
                <td className="num">128 words</td>
                <td className="num">4 Feistel + CRT</td>
                <td className="num">0 discarded · A14 bijection</td>
                <td><code>e2858341c7094d99</code></td>
                <td className="num">0</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="bench-actions" style={{ marginTop: 12 }}>
          <a
            className="bench-btn bench-btn--sm"
            href="/repro/bench_epfl_twenty_10p15_results.json"
            download
          >
            bench_epfl_twenty_10p15_results.json
          </a>
          <a className="bench-btn bench-btn--sm" href="/repro/S08-SHIP-023.json" download>
            S08-SHIP-023.json
          </a>
          <a
            className="bench-btn bench-btn--sm"
            href="/repro/STACKED-METAL-A0-CONTRACTED-023.json"
            download
          >
            STACKED-METAL-A0-CONTRACTED-023.json
          </a>
          <a className="bench-btn bench-btn--sm" href="/repro/STACKED-CUDA-V2-023.json" download>
            STACKED-CUDA-V2-023.json
          </a>
        </div>
      </section>

      {/* REPRODUCIBILITY & DOWNLOAD ASSETS */}
      <section className="bench-stage" aria-labelledby="repro-heading">
        <div className="bench-stage-head">
          <h2 id="repro-heading" className="bench-stage-title">
            Native macOS / Linux Installer &amp; Standalone Repro Bundle
          </h2>
          <span className="bench-badge">0 LEAKS · STANDALONE</span>
        </div>
        <div className="bench-repro-grid">
          <div className="bench-repro-card">
            <h3>Native Engine SDK, CLI &amp; Local Service (macOS Metal &amp; Linux CUDA)</h3>
            <p>
              Installs <code>libaquarius</code>, C/Python/JS bindings, and the <code>aq</code> CLI
              into <code>~/.local</code> without administrator privileges, paired with the standalone
              AquariusMark harness.
            </p>
            <pre className="bench-code">
              curl -fsSL https://aquariuslab.org/install.sh | sh{'\n'}
              curl -sLO https://bench.aquariuslab.org/aquarius-mark.py && python3 aquarius-mark.py --out receipt.json
            </pre>
            <div className="bench-actions" style={{ marginTop: 0 }}>
              <a className="bench-btn bench-btn--sm" href="https://aquariuslab.org/install.sh">
                install.sh
              </a>
              <a className="bench-btn bench-btn--sm" href="/aquarius-mark.py" download>
                aquarius-mark.py
              </a>
            </div>
          </div>
          <div className="bench-repro-card">
            <h3>Apple M1 Metal 20-Bit Swirl Depth Source</h3>
            <p>
              Compiles and runs one unchanged 20-bit Metal position sweep (1,048,576 float2
              positions) verifying 1, 1,001, and 1,000,001 reversible Gray-code steps.
            </p>
            <pre className="bench-code">
              curl -sLO https://bench.aquariuslab.org/repro/swirl_capacity.mm{'\n'}
              clang++ -std=c++17 -O2 -framework Foundation -framework Metal swirl_capacity.mm -o swirl_capacity && ./swirl_capacity
            </pre>
            <div className="bench-actions" style={{ marginTop: 0 }}>
              <a className="bench-btn bench-btn--sm" href="/repro/swirl_capacity.mm" download>
                swirl_capacity.mm
              </a>
              <a
                className="bench-btn bench-btn--sm"
                href="/repro/Pass-H-Reversible-Capacity.pdf"
                download
              >
                Pass-H-Reversible-Capacity.pdf
              </a>
              <a className="bench-btn bench-btn--sm" href="/repro/The-Narnia-Box.png" download>
                The-Narnia-Box.png
              </a>
            </div>
          </div>
        </div>
        <figure className="bench-figure">
          <img
            src="/repro/The-Narnia-Box.png"
            alt="The Narnia Box: Pass H state density (216.2 quadrillion states at 57.585 b/p) and 20-bit encoded computational depth (1, 1,001, and 1,000,001 Gray steps in one unchanged sweep)"
            loading="lazy"
          />
          <figcaption>
            Pass H state density (57.585 b/p, 216.2 quadrillion states) paired with Axis 2 encoded
            computational depth (3,145,728 exact cases across 1, 1,001, and 1,000,001 reversible
            Gray-code steps from one unchanged 20-bit sweep).
          </figcaption>
        </figure>
      </section>

      <footer className="bench-footer">
        <span>
          aquarius♒︎lab · 🜘lmtlssss🜐 · Paper 1.7.0 (147 Lean 4 proofs, 0 sorry) · Prototype 1.5.0
        </span>
        <span>
          <a href="https://research.aquariuslab.org/">research</a> ·{' '}
          <a href="https://visualizer.aquariuslab.org/">visualizer</a> ·{' '}
          <a href="https://computer.aquariuslab.org/">computer</a> ·{' '}
          <a href="https://boot.aquariuslab.org/">boot</a> ·{' '}
          <a href="https://donate.aquariuslab.org/">donate</a>
        <a href="https://terms.aquariuslab.org/">terms</a> ·{' '}
          <a href="https://privacy.aquariuslab.org/">privacy</a>
        </span>
      </footer>
    </main>
  );
}

export default App;
