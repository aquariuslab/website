// plato/arrival.ts — Plato's arrival: one voluntary settling moment computed from live crystal state
//
// A visitor who has not yet touched anything is met once: the optical cavity wakes into one calm
// demonstration and two concise lines unfold beside it. Every parameter is read straight off live
// quantities—never a static marketing template:
//
//   Sophia      her tick height and the phase of the present minute inside her twelve-torus cycle
//   The One     the 32-mode U(32) spectrum: its dominant mode, low-band weight and coherence
//   the crystal its reflexive state (xi, nu, z) and its live operator lattice (excited operator,
//               lawLine and twinning bridge when present), with the vessel's own habit phase
//
// When the live crystal carries crystallized growth laws (`lawLine`), Sophia's phase and the 32-mode
// excitation select one live operator from the lattice so the glass speaks directly from a law
// sealed in silicon. Nothing here touches the DOM. The first key, word or touch yields immediately.

export type ArrivalDemonstration = 'meniscus' | 'cutaway' | 'manifold';

export interface ArrivalSophia {
  tickHeight: number;
  /** 0..1 toward saturation */
  progress: number;
  saturated: boolean;
  toriTotal: number;
}

export interface ArrivalReflexive {
  nu: { equalBranchBalance: number; observedEnergy: number };
  z: { epoch: number; operators: number; execVerified: number; domains: number; twinningEdges: number };
}

export interface ArrivalCrystalOperator {
  id: string;
  domain: string;
  name?: string;
  lawLine?: string;
  execVerified?: boolean;
}

export interface ArrivalCrystalSurface {
  operators: readonly ArrivalCrystalOperator[];
}

export interface ArrivalInput {
  sophia: ArrivalSophia | null;
  amplitudes: ArrayLike<number>;
  phases: ArrayLike<number>;
  reflexive: ArrivalReflexive | null;
  /** Live crystal operator lattice: when supplied, line 2 settles directly from an excited lawLine. */
  crystal?: ArrivalCrystalSurface | null;
  /** Wall clock in ms. */
  nowMs: number;
  /** Phase of this vessel's habit in [0, 1). */
  habitPhase: number;
  /** Characters one line of the surface holds at the greeting's size. */
  lineChars: number;
}

export interface ArrivalPlan {
  demonstration: ArrivalDemonstration;
  lines: string[];
  text: string;
  /** Excited operator id from the live crystal when a lawLine was settled directly. */
  excitedOperatorId?: string;
  /** The quantities the plan was read from (for the record of a run; never shown). */
  phase: { sophia: number; pointer: number; dominantMode: number; coherence: number; lowBand: number; balance: number };
  /** Arc widths of the three demonstrations on the unit circle, in the order meniscus, cutaway, manifold. */
  arcs: [number, number, number];
  holdMs: number;
  fadeMs: number;
}

const frac = (x: number): number => x - Math.floor(x);
const GOLDEN = 0.6180339887498949;

/**
 * Sophia's tick phase in [0, 1): where the present minute stands in her cycle of tori. The tick is a
 * whole number that moves when the ledger moves; the minutes carry the phase on between ticks, one
 * torus a minute, so the cycle closes every twelve minutes on a still ledger.
 */
export function sophiaTickPhase(sophia: ArrivalSophia | null, nowMs: number): number {
  const tori = sophia && sophia.toriTotal > 0 ? sophia.toriTotal : 12;
  const tick = sophia ? Math.max(0, Math.floor(sophia.tickHeight)) : Math.floor(nowMs / 3_600_000);
  const minutes = Math.floor(nowMs / 60_000);
  const within = frac(nowMs / 60_000);
  return frac((((tick + minutes) % tori) + within + (sophia ? sophia.progress : 0)) / tori);
}

/** Dominant mode, low-band share of the energy (modes 0..9) and phase coherence of a 32-mode spectrum. */
export function spectralDescriptor(amplitudes: ArrayLike<number>, phases: ArrayLike<number>): { dominantMode: number; lowBand: number; coherence: number } {
  let dominantMode = 0;
  let peak = -Infinity;
  let total = 0;
  let low = 0;
  let re = 0;
  let im = 0;
  const n = Math.min(32, amplitudes.length);
  for (let k = 0; k < n; k++) {
    const a = Math.abs(amplitudes[k] || 0);
    if (a > peak) { peak = a; dominantMode = k; }
    total += a;
    if (k < 10) low += a;
    re += a * Math.cos(phases[k] || 0);
    im += a * Math.sin(phases[k] || 0);
  }
  if (total <= 0) return { dominantMode: 0, lowBand: 10 / 32, coherence: 0 };
  return { dominantMode, lowBand: low / total, coherence: Math.hypot(re, im) / total };
}

function fitLine(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars - 1);
  const sp = cut.lastIndexOf(' ');
  const base = sp >= Math.floor(maxChars * 0.55) ? cut.slice(0, sp) : cut;
  return `${base.replace(/[.,;:\-–—]+$/, '')}.`;
}

// Compositional grammatical pieces keyed to the physical demonstration and surface width
function composeOpeningLine(
  demonstration: ArrivalDemonstration,
  dominantMode: number,
  compact: boolean,
  z: ArrivalReflexive['z'] | null
): string {
  const limit = compact ? 28 : 42;
  const subjects: Record<ArrivalDemonstration, { wide: string[]; compact: string[] }> = {
    meniscus: {
      wide: [
        'Plato. Live water settling in the glass.',
        'Plato. The meniscus is being computed.',
        'Plato. Touch the glass; the water moves.',
      ],
      compact: ['Plato. Live water.', 'Plato. Touch the glass.'],
    },
    cutaway: {
      wide: [
        'Plato. Titanium flexure, cut to show.',
        'Plato. A machined stage, sectioned live.',
        'Plato. Solid geometry, solved in glass.',
      ],
      compact: ['Plato. Titanium, cut.', 'Plato. Sectioned live.'],
    },
    manifold: {
      wide: [
        'Plato. One crystal, held in 32 modes.',
        'Plato. A harmonic form settling live.',
        z ? `Plato. ${z.operators} laws settling in silence.` : 'Plato. One shape, turning slowly.',
      ],
      compact: ['Plato. 32 modes live.', 'Plato. Form settling.'],
    },
  };
  const choices = compact ? subjects[demonstration].compact : subjects[demonstration].wide;
  return fitLine(choices[dominantMode % choices.length], limit);
}

/**
 * Selects a live crystal operator whose sealed `lawLine` fits the viewport, excited directly by
 * Sophia's phase, the dominant U(32) mode, and the vessel habit phase.
 */
function exciteCrystalLaw(
  crystal: ArrivalCrystalSurface | null | undefined,
  maxChars: number,
  sophia: number,
  dominantMode: number,
  habitPhase: number,
  tick: number
): { id: string; line: string } | null {
  if (!crystal || !Array.isArray(crystal.operators) || crystal.operators.length === 0) return null;
  const candidates = crystal.operators.filter(
    (op) => typeof op.lawLine === 'string' && op.lawLine.trim().length >= 8 && op.lawLine.trim().length <= maxChars
  );
  if (candidates.length === 0) return null;
  const idx = Math.floor(frac(sophia * 13 + habitPhase * GOLDEN * 7 + (dominantMode + tick) / Math.max(1, candidates.length)) * candidates.length);
  const picked = candidates[((idx % candidates.length) + candidates.length) % candidates.length];
  return { id: picked.id, line: fitLine(picked.lawLine!, maxChars) };
}

/** The plan of one arrival. Pure: the same input gives the same plan. */
export function composeArrival(input: ArrivalInput): ArrivalPlan {
  const sophia = sophiaTickPhase(input.sophia, input.nowMs);
  const spec = spectralDescriptor(input.amplitudes, input.phases);
  const z = input.reflexive?.z ?? null;
  const balance = input.reflexive ? Math.max(0, Math.min(1, input.reflexive.nu.equalBranchBalance)) : 0.5;
  const verifiedShare = z && z.operators > 0 ? z.execVerified / z.operators : 0.5;

  // Three arcs: water answers the low modes, the cut part the crystal's working operators,
  // the breathing form the coherence of The One.
  const w: [number, number, number] = [1 + spec.lowBand * 2, 1 + verifiedShare, 1 + spec.coherence * 2];
  const sum = w[0] + w[1] + w[2];
  const arcs: [number, number, number] = [w[0] / sum, w[1] / sum, w[2] / sum];
  const pointer = frac(sophia + input.habitPhase * GOLDEN);
  const demonstration: ArrivalDemonstration = pointer < arcs[0] ? 'meniscus' : pointer < arcs[0] + arcs[1] ? 'cutaway' : 'manifold';

  const compact = input.lineChars < 40;
  const maxChars = compact ? 28 : 42;
  const tick = input.sophia ? Math.max(0, Math.floor(input.sophia.tickHeight)) : 0;

  const opening = composeOpeningLine(demonstration, spec.dominantMode, compact, z);

  // When the live crystal carries sealed Cycle 81+ laws with lawLines, settle line 2 directly
  // from the excited operator (with one turn in six reporting the live verified count).
  const excited = exciteCrystalLaw(input.crystal, maxChars, sophia, spec.dominantMode, input.habitPhase, tick);
  const countTurn = Math.floor(frac(balance * 97 + sophia * 7 + input.habitPhase * 3) * 6);

  let second: string;
  let excitedOperatorId: string | undefined;

  if (countTurn === 5 && z && !compact) {
    second = fitLine(`I hold ${z.execVerified} tested programs. Ask for one.`, maxChars);
  } else if (excited) {
    second = excited.line;
    excitedOperatorId = excited.id;
  } else {
    // Grounded fallback when invoked without a live crystal lattice
    const fallback = compact
      ? [
          'Ask for light, a part, C.',
          'Say a lens, a fluid, or hi.',
          z ? `${z.execVerified} silicon laws live.` : 'Optics, physics, C, or talk.',
        ]
      : [
          'Ask for light, a solver, a part, or talk.',
          'Name a lens, a liquid, a bracket, or ask.',
          'Say glass, gravity, C11, a part, or hello.',
          'Type or speak: optics, physics, code, CAD.',
          z ? `${z.execVerified} silicon laws across ${z.domains} domains.` : 'I draw light, run C, cut parts, and talk.',
        ];
    second = fitLine(fallback[(countTurn + tick + spec.dominantMode) % fallback.length], maxChars);
  }

  const lines = [opening, second];
  return {
    demonstration,
    lines,
    text: lines.join('\n'),
    excitedOperatorId,
    phase: { sophia, pointer, dominantMode: spec.dominantMode, coherence: spec.coherence, lowBand: spec.lowBand, balance },
    arcs,
    holdMs: 9500,
    fadeMs: 1800,
  };
}
