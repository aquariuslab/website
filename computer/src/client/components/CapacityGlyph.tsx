import { useEffect, useMemo, useState } from 'react';
import {
  computeCapacityGlyphLayout,
  formatCompactBytes,
  formatExactRatioSymbol,
  HOST_CELLS_TOTAL,
  HOST_GRID_COLS,
  type CapacityEvidenceModel,
} from '../runtime/passiveReferenceEvidence.ts';
import type { ComputerBridgeSnapshot } from '../runtime/unifiedComputerBridge.ts';

export { computeCapacityGlyphLayout };

export interface CapacityGlyphProps {
  readonly snapshot: ComputerBridgeSnapshot;
  /** Optional externally verified same-device matched ratio override (never fabricated). */
  readonly verifiedMatchedWorkRatio?: number | null;
  readonly onScaleEngines?: (nextCount: number) => void;
  /** Slim mode preserves the glyph DOM; expanded mode opens the full evidence surface. */
  readonly expanded?: boolean;
  readonly onRequestExpand?: () => void;
}

/**
 * R07 Persistent Label-Free Capacity Glyph (`CAPACITY-GLYPH.md` + Wave 008 Carbon Integration)
 *
 * - Left: fixed host/GPU resource envelope outline + filled cells for actual resident GPU/host
 *   tracking bytes (never fabricated watts) + raw byte figure.
 * - Centre: one geometric glyph per live engine (aggregated for populations > 8) with fixed
 *   outer envelope, inner fill proportional to committed guest bytes, and distinct nested
 *   dashed contour for encoded state alphabet (`57.585 b/p` or `16 b/p`).
 * - Right: equivalent work diamond field + adaptive scale track driven by Carbon's live
 *   `capacityEvidence.ts` passive reference registry:
 *     * `empty-unverified`: neutral dashed outline (ratio unavailable, never fabricated)
 *     * `linear` (`0.1×..2.0×`): shared linear extent with `1×` passive native reference outline
 *     * `log10-orders-of-magnitude` (`<0.1×` or `>2.0×`): logarithmic decade ticks across arbitrary
 *       orders of magnitude (ZERO 2x clamp!) with exact raw numeric ratio beside the shape.
 * - Zero visible prose labels inside the glyph; raw numeric quantities + conventional units only.
 * - Zero render-loop GPU work; animates ONLY on genuine allocation/read/write/execution/job deltas.
 * - Tap/click opens passive reference & four-dimension evidence drawer + AquariusMark link.
 */
export function CapacityGlyph({
  snapshot,
  verifiedMatchedWorkRatio = null,
  onScaleEngines,
  expanded = false,
  onRequestExpand,
}: CapacityGlyphProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(expanded);
  }, [expanded]);

  const handleGlyphTrigger = () => {
    if (!expanded && onRequestExpand) {
      onRequestExpand();
      return;
    }
    setDrawerOpen((v) => !v);
  };

  const layout = useMemo(
    () => computeCapacityGlyphLayout(snapshot, verifiedMatchedWorkRatio),
    [snapshot, verifiedMatchedWorkRatio]
  );

  const { evidence, numerics } = layout;
  const canGrowEngines =
    snapshot.state === 'ready' &&
    snapshot.population.allocatedEngines < snapshot.population.maxRecommendedEngines;
  const canShrinkEngines =
    snapshot.state === 'ready' && snapshot.population.allocatedEngines > 1;

  // Right-side adaptive scale geometry (x=442, width=58, never clamped at 2x)
  const trackX = 442;
  const trackW = 58;
  const hasVerifiedRatio = layout.scaleMode !== 'empty-unverified' && layout.matchedRatio !== null;
  const nativeX =
    layout.passiveNativeOutlineNormalized !== null
      ? trackX + layout.passiveNativeOutlineNormalized * trackW
      : null;
  const activeBarW = hasVerifiedRatio
    ? Math.max(2, layout.activeWorkExtentNormalized * trackW)
    : 0;

  return (
    <div
      className={`aq-capacity-strip${expanded ? ' is-expanded' : ' is-slim'}`}
      data-capacity-glyph-root
      data-delta-seq={snapshot.activity.lastDeltaSeq}
      data-delta-kind={snapshot.activity.lastDeltaKind}
      data-allocated-engines={layout.engineCount}
      data-schedule-mode={snapshot.schedule?.scheduleMode ?? 'levelized-nand'}
      data-comb-barriers={snapshot.schedule?.combBarriersPerCycle ?? 503}
      data-scale-mode={layout.scaleMode}
      data-orders-span={layout.ordersOfMagnitudeSpan}
      data-matched-ratio={layout.matchedRatio === null ? 'unavailable' : String(layout.matchedRatio)}
      data-passive-reference="true"
      data-concurrent-native="false"
    >
      <button
        type="button"
        className="aq-capacity-glyph-btn"
        onClick={handleGlyphTrigger}
        aria-expanded={drawerOpen}
        aria-controls="aq-capacity-evidence-drawer"
        aria-label={evidence.accessibleSummary}
        data-capacity-glyph-trigger
      >
        <svg
          className="aq-capacity-svg"
          preserveAspectRatio={expanded ? 'xMidYMid meet' : 'none'}
          viewBox="0 0 580 44"
          width="580"
          height="44"
          role="img"
          aria-label={evidence.accessibleSummary}
        >
          <desc>{evidence.accessibleSummary}</desc>

          {/* LEFT: Fixed host/GPU resource envelope outline + filled cells for resident tracking bytes */}
          <g className="aq-glyph-host" data-glyph-zone="host">
            <rect
              x="4"
              y="6"
              width="78"
              height="32"
              rx="3"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.42"
              strokeWidth="1.2"
            />
            {Array.from({ length: HOST_CELLS_TOTAL }, (_, idx) => {
              const col = idx % HOST_GRID_COLS;
              const row = Math.floor(idx / HOST_GRID_COLS);
              const filled = idx < layout.filledHostCells;
              return (
                <rect
                  key={idx}
                  x={10 + col * 11}
                  y={11 + row * 8}
                  width="8"
                  height="5.5"
                  rx="1"
                  fill={filled ? 'var(--aq-accent, #f0a85a)' : 'none'}
                  fillOpacity={filled ? 0.92 : 0}
                  stroke="currentColor"
                  strokeOpacity={filled ? 0.0 : 0.2}
                  strokeWidth="0.8"
                />
              );
            })}
            <text
              x="89"
              y="26"
              className="aq-glyph-num"
              data-glyph-num="host-resident"
            >
              {numerics.leftNumeric}
            </text>
          </g>

          {/* Hairline structural flow ticks (no prose) */}
          <line x1="146" y1="22" x2="162" y2="22" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />

          {/* CENTRE: One geometric glyph per live engine (envelope + committed RAM square + alphabet nested contour) */}
          <g className="aq-glyph-engines" data-glyph-zone="engines">
            {layout.glyphEngines.length === 0 ? (
              <rect
                x="170"
                y="8"
                width="26"
                height="28"
                rx="2"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.3"
                strokeDasharray="2 2"
                strokeWidth="1"
              />
            ) : (
              layout.glyphEngines.map((eng, idx) => {
                const slotWidth = Math.min(28, Math.floor(148 / Math.max(1, layout.glyphEngines.length)));
                const size = Math.max(16, Math.min(26, slotWidth - 4));
                const gx = 168 + idx * (size + 4);
                const gy = 22 - size / 2;
                const commitFrac =
                  eng.requestedGuestBytes > 0
                    ? Math.min(1, Math.max(0.08, eng.committedGuestBytes / eng.requestedGuestBytes))
                    : 0;
                const commitH = Math.max(2, (size - 4) * commitFrac);
                const cx = gx + size / 2;
                const cy = gy + size / 2;
                const r = size * 0.36 * layout.alphabetContourScale;
                const diamond = `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
                return (
                  <g key={eng.engineId} data-engine-glyph={eng.engineId}>
                    <rect
                      x={gx}
                      y={gy}
                      width={size}
                      height={size}
                      rx="2"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity={eng.role === 'primary-linux' ? 0.72 : 0.45}
                      strokeWidth="1.15"
                    />
                    <rect
                      x={gx + 2}
                      y={gy + size - 2 - commitH}
                      width={size - 4}
                      height={commitH}
                      rx="1"
                      fill="currentColor"
                      fillOpacity={eng.status === 'active' ? 0.28 : 0.14}
                    />
                    <polygon
                      points={diamond}
                      fill="none"
                      stroke="var(--aq-accent, #f0a85a)"
                      strokeOpacity="0.88"
                      strokeWidth="1"
                      strokeDasharray="1.6 1.2"
                    />
                  </g>
                );
              })
            )}
            <text
              x={Math.min(324, 178 + Math.max(1, layout.glyphEngines.length) * 30)}
              y="18"
              className="aq-glyph-num"
              data-glyph-num="engine-count"
            >
              {numerics.centerNumericEngines} · {numerics.centerNumericMemory}
            </text>
            <text
              x={Math.min(324, 178 + Math.max(1, layout.glyphEngines.length) * 30)}
              y="33"
              className="aq-glyph-num aq-glyph-num--muted"
              data-glyph-num="alphabet-bpp"
            >
              {numerics.centerNumericAlphabet}
            </text>
          </g>

          <line x1="422" y1="22" x2="436" y2="22" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />

          {/* RIGHT: Equivalent work diamond field + adaptive linear/log10 passive native scale */}
          <g className="aq-glyph-work" data-glyph-zone="work">
            {/* Persistent outer field frame */}
            <rect
              x={trackX}
              y="7"
              width={trackW}
              height="30"
              rx="2"
              fill="none"
              stroke="currentColor"
              strokeOpacity={hasVerifiedRatio ? 0.42 : 0.2}
              strokeDasharray={hasVerifiedRatio ? undefined : '2.2 2.2'}
              strokeWidth="1"
              data-native-reference-outline
            />

            {/* Active completed work units rendered as diamonds (distinct primitive from memory squares) */}
            {Array.from({ length: 18 }, (_, idx) => {
              const col = idx % 6;
              const row = Math.floor(idx / 6);
              const active = idx < layout.activeWorkUnits;
              const dx = 450 + col * 8.5;
              const dy = 13 + row * 7.5;
              const d = 2.4;
              const pts = `${dx},${dy - d} ${dx + d},${dy} ${dx},${dy + d} ${dx - d},${dy}`;
              return (
                <polygon
                  key={idx}
                  points={pts}
                  fill={active ? 'var(--aq-accent, #f0a85a)' : 'none'}
                  fillOpacity={active ? (hasVerifiedRatio ? 0.45 : 0.92) : 0}
                  stroke="currentColor"
                  strokeOpacity={active ? 0 : 0.14}
                  strokeWidth="0.7"
                />
              );
            })}

            {/* Adaptive linear / log10-orders-of-magnitude bar & 1x native reference line (ZERO 2x clamp) */}
            {hasVerifiedRatio && (
              <g data-adaptive-ratio-scale={layout.scaleMode}>
                {layout.orderTickPositionsNormalized.map((pos, idx) => {
                  const tx = trackX + pos * trackW;
                  return (
                    <line
                      key={idx}
                      x1={tx}
                      y1="32"
                      x2={tx}
                      y2="37"
                      stroke="currentColor"
                      strokeOpacity="0.32"
                      strokeWidth="0.8"
                      data-log-decade-tick
                    />
                  );
                })}
                <rect
                  x={trackX + 1}
                  y="27"
                  width={Math.max(2, activeBarW - 2)}
                  height="6"
                  rx="1"
                  fill="var(--aq-accent, #f0a85a)"
                  fillOpacity={layout.exceedsPassiveNativeOutline ? 0.95 : 0.65}
                  data-matched-ratio-bar
                />
                {nativeX !== null && (
                  <line
                    x1={nativeX}
                    y1="7"
                    x2={nativeX}
                    y2="37"
                    stroke="currentColor"
                    strokeOpacity="0.82"
                    strokeDasharray="1.8 1.4"
                    strokeWidth="1.1"
                    data-native-1x-marker
                  />
                )}
              </g>
            )}

            <text x="508" y="19" className="aq-glyph-num" data-glyph-num="work-insns">
              {numerics.rightNumericWork}
            </text>
            {numerics.rightNumericRatio && (
              <text
                x="508"
                y="33"
                className="aq-glyph-num aq-glyph-num--accent"
                data-glyph-num="matched-ratio"
              >
                {numerics.rightNumericRatio}
              </text>
            )}
          </g>
        </svg>
      </button>

      {drawerOpen && (
        <CapacityEvidenceDrawer
          evidence={evidence}
          snapshot={snapshot}
          scaleMode={layout.scaleMode}
          canGrowEngines={canGrowEngines}
          canShrinkEngines={canShrinkEngines}
          onScaleEngines={onScaleEngines}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </div>
  );
}

function CapacityEvidenceDrawer({
  evidence,
  snapshot,
  scaleMode,
  canGrowEngines,
  canShrinkEngines,
  onScaleEngines,
  onClose,
}: {
  evidence: CapacityEvidenceModel;
  snapshot: ComputerBridgeSnapshot;
  scaleMode: string;
  canGrowEngines: boolean;
  canShrinkEngines: boolean;
  onScaleEngines?: (nextCount: number) => void;
  onClose: () => void;
}) {
  const op = snapshot.operatingPoint;

  return (
    <section
      id="aq-capacity-evidence-drawer"
      className="aq-evidence-drawer"
      aria-label="Capacity and passive native reference evidence"
      data-capacity-evidence-drawer
    >
      <div className="aq-evidence-head">
        <span className="aq-evidence-title">
          Runtime Observations &amp; Passive Native Reference (no concurrent native workload)
        </span>
        <div className="aq-evidence-head-actions">
          {onScaleEngines && (
            <>
              <button
                type="button"
                className="aq-btn aq-btn--compact"
                disabled={!canShrinkEngines}
                onClick={() => onScaleEngines(snapshot.population.allocatedEngines - 1)}
                data-scale-engines-dec
              >
                -1 engine
              </button>
              <button
                type="button"
                className="aq-btn aq-btn--compact"
                disabled={!canGrowEngines}
                onClick={() => onScaleEngines(snapshot.population.allocatedEngines + 1)}
                data-scale-engines-inc
              >
                +1 engine
              </button>
            </>
          )}
          <a
            className="aq-btn aq-btn--compact"
            href={evidence.aquariusMarkUrl}
            target="_blank"
            rel="noreferrer"
          >
            AquariusMark
          </a>
          <button
            type="button"
            className="aq-btn aq-btn--compact"
            onClick={onClose}
            aria-label="Close evidence view"
          >
            close
          </button>
        </div>
      </div>

      <div className="aq-evidence-grid">
        <div className="aq-evidence-card" data-evidence-dim="state-space">
          <h3>1. State-space alphabet</h3>
          <dl>
            <dt>Research / active</dt>
            <dd>
              {evidence.stateSpace.codecFamily === 'pass_h'
                ? `Pass H · ${evidence.stateSpace.researchAlphabetBitsPerParticle.toFixed(3)} b/p (${evidence.stateSpace.usableIntegerBitsPerParticle} int bits)`
                : 'Pass D · 16.000 b/p'}
            </dd>
            <dt>Guest word payload</dt>
            <dd>{evidence.stateSpace.guestWordPayloadBits} bits/word (separate)</dd>
            <dt>Alphabet / particle</dt>
            <dd>{evidence.stateSpace.statesPerParticle}</dd>
            <dt>Active particles</dt>
            <dd>{evidence.stateSpace.activeParticles.toLocaleString('en-US')}</dd>
            <dt>Logical network</dt>
            <dd>
              {evidence.stateSpace.coreLogicalJunctions.toLocaleString('en-US')} core ·{' '}
              {BigInt(evidence.stateSpace.logicalRamJunctions).toLocaleString('en-US')} A13 RAM
            </dd>
          </dl>
          <p className="aq-evidence-note">{evidence.stateSpace.distinctionNote}</p>
        </div>

        <div className="aq-evidence-card" data-evidence-dim="usable-memory">
          <h3>2. Usable memory (bytes vs bytes)</h3>
          <dl>
            <dt>Guest requested</dt>
            <dd>
              {formatCompactBytes(evidence.usableMemory.requestedGuestBytes)} (max{' '}
              {formatCompactBytes(snapshot.profile.maxRecommendedGuestRamBytes)})
            </dd>
            <dt>Guest committed</dt>
            <dd>{formatCompactBytes(evidence.usableMemory.committedGuestBytes)}</dd>
            <dt>GPU device buffers</dt>
            <dd>{formatCompactBytes(evidence.usableMemory.measuredGpuBufferBytes)}</dd>
            <dt>Host typed arrays</dt>
            <dd>{formatCompactBytes(evidence.usableMemory.measuredResidentHostBytes)}</dd>
            <dt>Device envelope</dt>
            <dd>
              {evidence.usableMemory.hostBudgetBytes !== null
                ? `${formatCompactBytes(evidence.usableMemory.hostBudgetBytes)} (${evidence.usableMemory.hostBudgetSource})`
                : 'unbounded / hidden'}
            </dd>
            <dt>Backend tier</dt>
            <dd>
              {evidence.activeBackend.adapterTier} · {evidence.activeBackend.bufferOwnership}
            </dd>
          </dl>
        </div>

        <div className="aq-evidence-card" data-evidence-dim="equivalent-work">
          <h3>3. Equivalent work &amp; operating point</h3>
          <dl>
            <dt>Engines / warm pool</dt>
            <dd>
              {evidence.equivalentWork.liveAllocatedEngines} live ({evidence.equivalentWork.liveWarmReadyEngines}{' '}
              warm · 0 idle loops)
            </dd>
            <dt>Optimum / knee</dt>
            <dd>
              {op.throughputOptimumEngines}× peak / {op.economicKneeEngines ?? 'n/a'}× knee
            </dd>
            <dt>Contracted schedule</dt>
            <dd data-evidence-schedule>
              {snapshot.schedule
                ? `${snapshot.schedule.scheduleMode} · ${snapshot.schedule.combBarriersPerCycle}/${snapshot.schedule.baselineRawBarriers} barriers (${snapshot.schedule.barrierReductionVs503}×) · wg=${snapshot.schedule.workgroupSize}${snapshot.schedule.workgroupSramBytes > 0 ? ` · ${snapshot.schedule.workgroupSramBytes} B${snapshot.schedule.zeroAtomicSram ? ' zero-atomic' : ''}` : ''} · ${snapshot.schedule.measurementClass}`
                : `${op.scheduleMode} · ${op.combBarriersPerCycle}/503 barriers (${op.barrierReductionVs503}×)`}
            </dd>
            <dt>Instructions</dt>
            <dd>
              {evidence.equivalentWork.liveInstructionsExecuted}
              {evidence.equivalentWork.liveMeasuredInsnsPerSec !== null
                ? ` (${evidence.equivalentWork.liveMeasuredInsnsPerSec.toLocaleString('en-US')} /s)`
                : ''}
            </dd>
            <dt>Prompt reached</dt>
            <dd>{evidence.equivalentWork.livePromptReached ? 'yes' : 'no (prefix active)'}</dd>
            <dt>Prefix / prompt</dt>
            <dd>
              {evidence.equivalentWork.liveResetToPrefixMs.toFixed(1)} ms /{' '}
              {evidence.equivalentWork.liveResetToPromptMs === null
                ? 'null'
                : `${evidence.equivalentWork.liveResetToPromptMs.toFixed(1)} ms`}
            </dd>
            <dt>Matched ratio ({scaleMode})</dt>
            <dd>
              {evidence.equivalentWork.liveSessionMatchedRatio === null
                ? 'unavailable (no matched same-device comparator)'
                : formatExactRatioSymbol(evidence.equivalentWork.liveSessionMatchedRatio)}
            </dd>
          </dl>
        </div>

        <div className="aq-evidence-card" data-evidence-dim="energy">
          <h3>4. Energy evidence (disjoint regimes)</h3>
          <dl>
            <dt>Browser session</dt>
            <dd>timers only (watts unavailable)</dd>
            <dt>External T4 NVML</dt>
            <dd>
              {evidence.energy.externalMeasuredSilicon.grossBoardWattsRange[0]}–
              {evidence.energy.externalMeasuredSilicon.grossBoardWattsRange[1]} W · Pass G{' '}
              {(evidence.energy.externalMeasuredSilicon.passGNetBitsPerJ / 1e9).toFixed(2)}e9 b/J (
              {evidence.energy.externalMeasuredSilicon.provenance})
            </dd>
            <dt>Sapphire 300 K</dt>
            <dd>
              1.17e19 swaps/J · 2.575 zJ/CSWAP ({evidence.energy.simulatedPhysicalFluid.provenance})
            </dd>
            <dt>Formal / fab</dt>
            <dd>
              Lean 4 {evidence.energy.fabricationCursor.leanDeclarations} decls (0 sorry) ·
              wet-bench pending
            </dd>
          </dl>
        </div>

        {snapshot.substrateEnvelope && (
          <div className="aq-evidence-card aq-evidence-card--wide" data-evidence-dim="substrate-formulas">
            <h3>5. Layer-0 Particle Substrate Envelope (50 ms Pass H Calibration · Transparent Formulas)</h3>
            <dl>
              <dt>E_active / E_max</dt>
              <dd>
                {snapshot.substrateEnvelope.E_active} / {snapshot.substrateEnvelope.E_max} —{' '}
                <code>{snapshot.substrateEnvelope.formulas.eMax}</code>
              </dd>
              <dt>N_active / N_max</dt>
              <dd>
                {snapshot.substrateEnvelope.N_active.toLocaleString('en-US')} /{' '}
                {snapshot.substrateEnvelope.N_max.toLocaleString('en-US')} —{' '}
                <code>{snapshot.substrateEnvelope.formulas.nMax}</code>
              </dd>
              <dt>J_active / J_max</dt>
              <dd>
                {snapshot.substrateEnvelope.J_active.toLocaleString('en-US')} /{' '}
                {snapshot.substrateEnvelope.J_max.toLocaleString('en-US')} —{' '}
                <code>{snapshot.substrateEnvelope.formulas.jMax}</code>
              </dd>
              <dt>R_active / R_max</dt>
              <dd>
                {formatCompactBytes(snapshot.substrateEnvelope.activeGuestRamBytes)} /{' '}
                {formatCompactBytes(snapshot.substrateEnvelope.maxGuestRamBytes)} (no below-Shannon compression) —{' '}
                <code>{snapshot.substrateEnvelope.formulas.maxGuestRamBytes}</code>
              </dd>
              <dt>Measured / Peak</dt>
              <dd>
                <code>{snapshot.substrateEnvelope.formulas.measuredJePerSec}</code> ·{' '}
                <code>{snapshot.substrateEnvelope.formulas.derivedFlopsCeiling}</code>
              </dd>
              <dt>10^15 CRT × 12 A17</dt>
              <dd>
                <code>{snapshot.substrateEnvelope.formulas.potentialEncodedStateCapacity}</code>
              </dd>
            </dl>
          </div>
        )}
      </div>

      <div className="aq-evidence-table-wrap">
        <table className="aq-evidence-table">
          <thead>
            <tr>
              <th>Passive reference</th>
              <th>Device</th>
              <th>Value / ratio</th>
              <th>Status</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {evidence.equivalentWork.passiveRegistryEntries.map((entry) => (
              <tr key={`reg-${entry.id}`} data-passive-registry-row={entry.id}>
                <td>{entry.operation}</td>
                <td>
                  {entry.deviceLabel}
                  {entry.sameDevice ? ' (same device)' : ''}
                </td>
                <td>
                  {entry.value.toLocaleString('en-US')} {entry.unit}
                </td>
                <td>{entry.status}</td>
                <td>{entry.source}</td>
              </tr>
            ))}
            {evidence.equivalentWork.recordedComparators.map((rec) => (
              <tr key={rec.id}>
                <td>{rec.label}</td>
                <td>{rec.device}</td>
                <td>{rec.ratioDisplay}</td>
                <td>{rec.provenance}</td>
                <td>{rec.sourceReceipt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
