// plato/arrival.ts — Plato's arrival: one voluntary moment, computed from the live state at load
//
// A visitor who has not yet touched anything is met once: the optical cavity wakes into one calm
// demonstration and a greeting of one or two lines unfolds beside it. Which demonstration, and
// which words, are read off three live quantities and nothing else:
//
//   Sophia      her tick height and the phase of the present minute inside her twelve-torus cycle
//   The One     the 32-mode U(32) spectrum: its dominant mode, low-band weight and coherence
//   the crystal its reflexive state (xi, nu, z): the equal-branch balance of nu and the verified
//               operators of z, with the phase of this vessel's own habit
//
// The demonstration is what Sophia's phase points at on a circle divided in three arcs, whose
// widths the spectrum and the crystal set. The words name what is on the glass and say what can be
// asked for; they are short clauses, chosen by the same quantities, and one of them states a figure
// of the crystal as it stands. Nothing here touches the DOM. The first key, word or touch ends the
// moment (IndefiniteSpace: yieldArrival).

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

export interface ArrivalInput {
  sophia: ArrivalSophia | null;
  amplitudes: ArrayLike<number>;
  phases: ArrayLike<number>;
  reflexive: ArrivalReflexive | null;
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

// What is on the glass, said by the one who put it there. Wide lines hold 42 characters, compact 28.
const OPENING: Record<ArrivalDemonstration, { wide: string[]; compact: string[] }> = {
  meniscus: {
    wide: ["I'm Plato. That water is being computed.", "I'm Plato. The water in the glass is live.", 'Plato here. Touch the glass; it will move.'],
    compact: ["I'm Plato. This is water.", 'Plato. Touch the glass.'],
  },
  cutaway: {
    wide: ["I'm Plato. A titanium stage, cut open.", "I'm Plato. This part is sectioned to show.", 'Plato here. Titanium, cut to its flexures.'],
    compact: ["I'm Plato. Titanium, cut.", 'Plato. A part, cut open.'],
  },
  manifold: {
    wide: ["I'm Plato. This form is breathing.", "I'm Plato. One shape, turning slowly.", 'Plato here. A form held in 32 modes.'],
    compact: ["I'm Plato. It breathes.", 'Plato. One form, turning.'],
  },
};

// What can be asked for: optics, physics, compiled C11 and CAD, or plain talk.
const OFFER = {
  wide: [
    'Ask for light, a solver, a part, or talk.',
    'Name a lens, a liquid, a bracket, or ask.',
    'Say glass, gravity, C11, a part, or hello.',
    'Type or speak: optics, physics, code, CAD.',
    'I draw light, run C, cut parts, and talk.',
  ],
  compact: ['Ask for light, a part, talk.', 'Say a lens, a part, or hi.', 'Optics, physics, C, or talk.'],
};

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
  const openings = compact ? OPENING[demonstration].compact : OPENING[demonstration].wide;
  const opening = openings[spec.dominantMode % openings.length];

  const offers = compact ? OFFER.compact : OFFER.wide;
  const tick = input.sophia ? Math.max(0, Math.floor(input.sophia.tickHeight)) : 0;
  const turn = Math.floor(frac(balance * 97 + sophia * 7 + input.habitPhase * 3) * (offers.length + (compact || !z ? 0 : 1)));
  // One turn in six (wide surfaces) states the crystal as it stands instead of a list.
  const offer = turn >= offers.length && z ? `I hold ${z.execVerified} tested programs. Ask for one.` : offers[(turn + tick) % offers.length];

  const lines = [opening, offer];
  return {
    demonstration,
    lines,
    text: lines.join('\n'),
    phase: { sophia, pointer, dominantMode: spec.dominantMode, coherence: spec.coherence, lowBand: spec.lowBand, balance },
    arcs,
    holdMs: 9500,
    fadeMs: 1800,
  };
}
