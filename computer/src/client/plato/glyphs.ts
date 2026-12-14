// plato/glyphs.ts — Pure Native Softspace BudMax v0.5.8-a-dot Geometric Unfolding Typography
//
// Zero cursor, zero static DOM chrome. Every typed, spoken, or corresponded glyph compiles
// directly from BudMax v0.5.8-a-dot pure polygonal contours (M/L/Z, zero curves) governed by
// the exact 45-degree octagonal parallel-offset chamfer constant Delta_c = w * (2 - sqrt(2)).
// Each character unfolds smoothly as it is typed: its polygonal contours trace along exact
// 0 / 45 / 90 degree facets by arc-length while expanding from the conjugate inner bevel
// ratio (sqrt(2) - 1) -> 1.0 and crystallizing cleanly into solid even-odd filled form.
//
// BudMax is the opening form, never a cage. A geometric synthesis layer (GlyphMorph) rebuilds
// every contour on request or by Plato's own choice: the chamfer constant warps continuously,
// straight octagonal segments become quadratic or circular-arc cubic strokes, a broad nib or a
// pointed pen redistributes stroke weight by Minkowski offset, and whole letterforms are
// re-synthesized on an n-fold direction lattice taken from a seed or the live crystal habit.
// With the identity morph the BudMax contours are drawn exactly as extracted.
//
// Texture, weight, slant, scale, and chromatic tint mutate dynamically on user request
// (e.g. "hand drawn", "chalk", "blueprint", "gold ink", "italic", "glow", "large").
// Returns exact geometric line bounds so actual text (and ONLY actual text) can be
// dynamically selectable on demand.

import {
  BUDMAX_CAP_BOTTOM,
  BUDMAX_CAP_STROKE,
  BUDMAX_CAP_TOP,
  BUDMAX_CELL_H,
  BUDMAX_CELL_W,
  BUDMAX_CHAMFER_CONSTANT,
  BUDMAX_GLYPHS,
  BUDMAX_KERN,
  BUDMAX_LINE_H,
  BUDMAX_UNFOLD_BASE_SCALE,
  type BudMaxGlyph,
} from './budmaxData';
import type { CrystalHabit } from './crystalMorphology';

export { BUDMAX_CHAMFER_CONSTANT, BUDMAX_UNFOLD_BASE_SCALE, BUDMAX_VERSION } from './budmaxData';

export type TextTextureKind = 'pure' | 'hand' | 'chalk' | 'blueprint' | 'glow';

/**
 * The geometric form the letters are synthesized in.
 *   budmax         the extracted octagonal contours (with chamferMorph / curvature if set)
 *   calligraphic   broad-nib contrast, circular-arc strokes
 *   copperplate    pointed-pen swell on stems, hairlines elsewhere
 *   architectural  mitred single-weight drafting capitals proportions, rising bars, corner overshoot
 *   organic        fully curved contours with a coherent seeded displacement
 *   invented       letterforms rebuilt on an n-fold direction lattice from scriptSeed / the crystal habit
 */
export type GenerativeForm = 'budmax' | 'calligraphic' | 'copperplate' | 'architectural' | 'organic' | 'invented';

export interface TextStyleConfig {
  texture: TextTextureKind;
  weight: number;          // stroke / edge weight multiplier (0.7 .. 2.2)
  slant: number;           // italic horizontal shear (0 .. 0.24)
  scaleMult: number;       // 0.75 .. 1.65
  tracking: number;        // proportional tracking scale (0.68 .. 1.05; 0.74 = neutral optical)
  promptRgb: [number, number, number];
  replyRgb: [number, number, number];
  glow: number;            // 0 .. 1
  // Expressive coupling of the crystal G(C_t).
  /** Structural precision 0..1: rules polygonal joins (miter) vs organic breathing nib. */
  precision?: number;
  /** Cadence clarity 0..1: controls per-glyph unfolding tempo. */
  cadence?: number;
  /** Expressive depth 0..1: leading and outline contrast of replies. */
  depth?: number;
  /** Crystal chirality: handedness of vertex perturbation & trace direction. */
  chirality?: 1 | -1;
  /** Phase of the vessel in [0, 1): two vessels with one texture still write distinctly. */
  phase?: number;
  // Generative typography (absent fields are the BudMax opening form).
  /** Geometric form of the letters. */
  generativeForm?: GenerativeForm;
  /** Continuous warp of the chamfer constant: -1 collapses every chamfer to a mitre, 0 is BudMax, +1 doubles it. */
  chamferMorph?: number;
  /** 0..1: how far the straight segments bow into quadratic (<= 0.5) or circular-arc cubic (> 0.5) strokes. */
  curvature?: number;
  /** Seed of an invented or organic script (uint32). 0 takes the script from the crystal habit. */
  scriptSeed?: number;
  /** Symmetry order of the crystal habit (3..16): the direction lattice of an invented script without a seed. */
  symmetryOrder?: number;
  /** A fully resolved morph, used as given (transitions between two forms are blended by the caller). */
  morphOverride?: GlyphMorph;
}

/**
 * Projects the living crystal habit onto the typeface: texture, weight, slant and tint from the
 * typographic habit, joins / cadence / leading from the expressive evolution state, handedness
 * and phase from the crystal itself. Scale, tracking overrides and glow the person asked for
 * (`base`) are kept, as is the generative form in use.
 */
export function textStyleFromCrystalHabit(habit: CrystalHabit, base: TextStyleConfig): TextStyleConfig {
  const expr = habit.expressiveEvolution;
  const clamp = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x);
  return {
    ...base,
    texture: habit.typography.texture,
    weight: habit.typography.weight,
    slant: habit.typography.slant,
    promptRgb: habit.typography.promptRgb,
    replyRgb: habit.typography.replyRgb,
    precision: clamp(expr.structuralPrecision),
    cadence: clamp(expr.cadenceClarity),
    depth: clamp(expr.expressiveDepth),
    chirality: habit.chirality,
    phase: clamp((habit.phaseAngleRad + Math.PI) / (2 * Math.PI)),
    symmetryOrder: habit.symmetryOrder,
  };
}

export const DEFAULT_TEXT_STYLE: TextStyleConfig = {
  texture: 'pure',
  weight: 1.0,
  slant: 0.0,
  scaleMult: 1.0,
  tracking: 0.74,
  promptRgb: [244, 246, 248],
  replyRgb: [192, 228, 242],
  glow: 0.0,
  generativeForm: 'budmax',
  chamferMorph: 0,
  curvature: 0,
  scriptSeed: 0,
};

// ── Generative glyph synthesis & morph layer ─────────────────────────────────────────────────
//
// One parameter vector describes every form. Each stage is a geometric operation on the closed
// BudMax contours, in this order:
//   chamfer   the 45-degree chamfer edges scale about their mitre point (Delta_c' = Delta_c (1 + chamfer))
//   lattice   every edge turns to the nearest direction of an n-fold lattice; vertices are re-intersected
//   scale     proportions about the cap centre
//   tilt      bars rise to the right (y' = y - tilt (x - cx))
//   nib       edge-wise offset by the support function of a pen: a broad nib (segment) and/or a pointed
//             pen swelling on stems; counters move the opposite way, so stroke weight is redistributed
//   organic   coherent seeded displacement along the contour normal
//   curvature corners become quadratic blends (<= 0.5) or circular-arc cubics (> 0.5), flattened

export interface GlyphMorph {
  /** -1 .. 1 */
  chamfer: number;
  /** 0 .. 1 */
  curvature: number;
  /** 0 .. 1 broad-nib contrast */
  nib: number;
  nibAngleRad: number;
  /** 0 .. 1 pointed-pen swell on stems */
  pressure: number;
  /** direction lattice order (0: none; 3 .. 12) */
  lattice: number;
  /** 0 .. 1 */
  latticeAmount: number;
  latticePhaseRad: number;
  /** 0 .. 1 */
  organic: number;
  /** bar rise per unit of x */
  tilt: number;
  /** 0 .. 1 drafting overshoot at square corners (stroke pass only) */
  overshoot: number;
  scaleX: number;
  scaleY: number;
  seed: number;
}

export const IDENTITY_MORPH: GlyphMorph = Object.freeze({
  chamfer: 0, curvature: 0, nib: 0, nibAngleRad: 0, pressure: 0, lattice: 0, latticeAmount: 0,
  latticePhaseRad: 0, organic: 0, tilt: 0, overshoot: 0, scaleX: 1, scaleY: 1, seed: 0,
});

const clamp01 = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const clampSigned = (x: number): number => (x <= -1 ? -1 : x >= 1 ? 1 : x);

function mix32(a: number, b: number): number {
  let h = (a ^ Math.imul(b | 0, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
const unit = (seed: number, salt: number): number => mix32(seed, salt) / 4294967296;

/** Direction lattices an invented script is drawn from. 4 and 8 are BudMax's own (0 / 45 / 90). */
const INVENTED_LATTICES = [3, 5, 6, 7, 9, 10] as const;

/** Whether the morph leaves the BudMax contours exactly as extracted. */
export function isIdentityMorph(m: GlyphMorph): boolean {
  return m.chamfer === 0 && m.curvature === 0 && m.nib === 0 && m.pressure === 0 && (m.lattice === 0 || m.latticeAmount === 0)
    && m.organic === 0 && m.tilt === 0 && m.overshoot === 0 && m.scaleX === 1 && m.scaleY === 1;
}

/**
 * The morph a style asks for. `chamferMorph` and `curvature` are continuous and add to the form's
 * own values; `scriptSeed` selects the script of the seeded forms, and with no seed the invented
 * form takes its lattice from the crystal habit (symmetry order, phase, chirality).
 */
export function resolveGlyphMorph(style: TextStyleConfig): GlyphMorph {
  if (style.morphOverride) return style.morphOverride;
  const form = style.generativeForm ?? 'budmax';
  const dm = clampSigned(style.chamferMorph ?? 0);
  const dk = clampSigned(style.curvature ?? 0);
  const seed = (style.scriptSeed ?? 0) >>> 0;
  const base: GlyphMorph = { ...IDENTITY_MORPH, seed };
  switch (form) {
    case 'calligraphic':
      return { ...base, chamfer: clampSigned(0.35 + dm), curvature: clamp01(0.9 + dk), nib: 1, nibAngleRad: (32 + (unit(seed, 11) - 0.5) * 12) * (Math.PI / 180) };
    case 'copperplate':
      return { ...base, chamfer: clampSigned(0.5 + dm), curvature: clamp01(1 + dk), pressure: 1 };
    case 'architectural':
      return { ...base, chamfer: clampSigned(-1 + dm), curvature: clamp01(dk), tilt: 0.055, overshoot: 1 };
    case 'organic':
      return { ...base, chamfer: clampSigned(0.6 + dm), curvature: clamp01(1 + dk), organic: 1, nib: 0.25, nibAngleRad: unit(seed, 13) * Math.PI };
    case 'invented': {
      // A seed (from the person's words) fixes the script; without one the live crystal habit does.
      const habitOrder = Math.max(3, Math.min(12, Math.round(style.symmetryOrder ?? 6)));
      const order = seed !== 0 ? INVENTED_LATTICES[mix32(seed, 1) % INVENTED_LATTICES.length] : habitOrder === 4 || habitOrder === 8 ? 6 : habitOrder;
      const s = seed !== 0 ? seed : mix32(habitOrder, Math.round((style.phase ?? 0) * 4096));
      const step = Math.PI / order;
      const phase = (seed !== 0 ? unit(s, 2) : style.phase ?? 0) * step * (style.chirality === -1 ? -1 : 1);
      return {
        ...base,
        seed: s,
        lattice: order,
        latticeAmount: 1,
        latticePhaseRad: phase,
        chamfer: clampSigned(-0.6 + unit(s, 3) + dm),
        curvature: clamp01(unit(s, 4) * 0.5 + dk),
        nib: unit(s, 5) * 0.6,
        nibAngleRad: unit(s, 6) * Math.PI,
        scaleX: 0.9 + unit(s, 7) * 0.2,
        scaleY: 0.92 + unit(s, 8) * 0.14,
      };
    }
    default:
      return { ...base, chamfer: dm, curvature: clamp01(dk) };
  }
}

/** A morph between two morphs (t in 0..1). The lattice order switches at the midpoint with its amount at zero. */
export function blendGlyphMorph(a: GlyphMorph, b: GlyphMorph, t: number): GlyphMorph {
  const u = clamp01(t);
  if (u <= 0) return a;
  if (u >= 1) return b;
  const lerp = (x: number, y: number): number => x + (y - x) * u;
  const sameLattice = a.lattice === b.lattice;
  const lattice = sameLattice ? a.lattice : u < 0.5 ? a.lattice : b.lattice;
  const latticeAmount = sameLattice
    ? lerp(a.latticeAmount, b.latticeAmount)
    : u < 0.5 ? a.latticeAmount * (1 - 2 * u) : b.latticeAmount * (2 * u - 1);
  return {
    chamfer: lerp(a.chamfer, b.chamfer),
    curvature: lerp(a.curvature, b.curvature),
    nib: lerp(a.nib, b.nib),
    nibAngleRad: a.nib === 0 ? b.nibAngleRad : b.nib === 0 ? a.nibAngleRad : lerp(a.nibAngleRad, b.nibAngleRad),
    pressure: lerp(a.pressure, b.pressure),
    lattice,
    latticeAmount,
    latticePhaseRad: sameLattice ? lerp(a.latticePhaseRad, b.latticePhaseRad) : u < 0.5 ? a.latticePhaseRad : b.latticePhaseRad,
    organic: lerp(a.organic, b.organic),
    tilt: lerp(a.tilt, b.tilt),
    overshoot: lerp(a.overshoot, b.overshoot),
    scaleX: lerp(a.scaleX, b.scaleX),
    scaleY: lerp(a.scaleY, b.scaleY),
    seed: u < 0.5 ? a.seed : b.seed,
  };
}

const Q = (x: number, steps: number): number => Math.round(x * steps);

/** Cache key of a morph: continuous parameters are held on a 1/24 grid, so a blend visits few keys. */
export function glyphMorphKey(m: GlyphMorph): string {
  return [
    Q(m.chamfer, 24), Q(m.curvature, 24), Q(m.nib, 24), Q(m.nibAngleRad, 48), Q(m.pressure, 24), m.lattice, Q(m.latticeAmount, 24),
    Q(m.latticePhaseRad, 96), Q(m.organic, 24), Q(m.tilt, 400), Q(m.overshoot, 12), Q(m.scaleX, 48), Q(m.scaleY, 48), m.seed >>> 0,
  ].join('.');
}

const W_STROKE = BUDMAX_CAP_STROKE;
const CY_UNITS = (BUDMAX_CAP_TOP + BUDMAX_CAP_BOTTOM) * 0.5;

function signedArea(p: readonly number[]): number {
  const n = p.length >> 1;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    s += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1];
  }
  return s * 0.5;
}

/** Drops vertices nearer than eps to the one before them (BudMax has a few 0.02-unit edges). */
function cleanContour(p: readonly number[], eps = 0.3): number[] {
  const n = p.length >> 1;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = p[2 * i], y = p[2 * i + 1];
    const k = out.length;
    if (k >= 2 && Math.hypot(x - out[k - 2], y - out[k - 1]) < eps) continue;
    out.push(x, y);
  }
  while (out.length >= 8 && Math.hypot(out[0] - out[out.length - 2], out[1] - out[out.length - 1]) < eps) out.length -= 2;
  return out;
}

function pointInContour(x: number, y: number, p: readonly number[]): boolean {
  const n = p.length >> 1;
  let inside = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = p[2 * i], yi = p[2 * i + 1], xj = p[2 * j], yj = p[2 * j + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** A contour is a counter when a point just inside it lies in an odd number of the glyph's other contours. */
function contourIsCounter(index: number, contours: readonly (readonly number[])[]): boolean {
  const p = contours[index];
  const n = p.length >> 1;
  if (n < 3) return false;
  // a point just inside the first edge
  const dx = p[2] - p[0], dy = p[3] - p[1];
  const len = Math.hypot(dx, dy) || 1;
  const s = signedArea(p) >= 0 ? 1 : -1;
  const px = (p[0] + p[2]) * 0.5 - (dy / len) * 0.4 * s;
  const py = (p[1] + p[3]) * 0.5 + (dx / len) * 0.4 * s;
  let depth = 0;
  for (let k = 0; k < contours.length; k++) if (k !== index && pointInContour(px, py, contours[k])) depth++;
  return depth % 2 === 1;
}

function lineIntersect(
  ax: number, ay: number, adx: number, ady: number,
  bx: number, by: number, bdx: number, bdy: number,
): [number, number] | null {
  const den = adx * bdy - ady * bdx;
  if (Math.abs(den) < 1e-6) return null;
  const t = ((bx - ax) * bdy - (by - ay) * bdx) / den;
  return [ax + adx * t, ay + ady * t];
}

const AXIS_TOL = Math.sin((7 * Math.PI) / 180);

/** Stage 1: every 45-degree chamfer between two perpendicular axis edges scales about its mitre point. */
export function warpChamfers(p: readonly number[], amount: number): number[] {
  const n = p.length >> 1;
  if (amount === 0 || n < 4) return p.slice();
  const out = p.slice();
  const f = 1 + clampSigned(amount);
  for (let i = 0; i < n; i++) {
    const a = i, b = (i + 1) % n, pr = (i - 1 + n) % n, nx = (i + 2) % n;
    const ax = p[2 * a], ay = p[2 * a + 1], bx = p[2 * b], by = p[2 * b + 1];
    const ex = bx - ax, ey = by - ay;
    const len = Math.hypot(ex, ey);
    if (len < 0.5 || len > 17 || Math.abs(Math.abs(ex) - Math.abs(ey)) > 0.14 * len) continue;
    const p0x = p[2 * pr], p0y = p[2 * pr + 1], n1x = p[2 * nx], n1y = p[2 * nx + 1];
    const d0x = ax - p0x, d0y = ay - p0y, d1x = n1x - bx, d1y = n1y - by;
    const l0 = Math.hypot(d0x, d0y), l1 = Math.hypot(d1x, d1y);
    if (l0 < 0.5 || l1 < 0.5) continue;
    const prevHorizontal = Math.abs(d0y) <= AXIS_TOL * l0, prevVertical = Math.abs(d0x) <= AXIS_TOL * l0;
    const nextHorizontal = Math.abs(d1y) <= AXIS_TOL * l1, nextVertical = Math.abs(d1x) <= AXIS_TOL * l1;
    if (!((prevHorizontal && nextVertical) || (prevVertical && nextHorizontal))) continue;
    const mitre = lineIntersect(ax, ay, d0x, d0y, bx, by, d1x, d1y);
    if (!mitre) continue;
    const [mx, my] = mitre;
    // a larger chamfer may take at most 45 % of each neighbouring edge
    const growA = Math.hypot(ax - mx, ay - my), growB = Math.hypot(bx - mx, by - my);
    const fa = Math.min(f, growA > 1e-6 ? (growA + 0.45 * l0) / growA : f);
    const fb = Math.min(f, growB > 1e-6 ? (growB + 0.45 * l1) / growB : f);
    const ff = Math.min(fa, fb);
    out[2 * a] = mx + (ax - mx) * ff; out[2 * a + 1] = my + (ay - my) * ff;
    out[2 * b] = mx + (bx - mx) * ff; out[2 * b + 1] = my + (by - my) * ff;
  }
  return out;
}

/**
 * Stage 2: the contour is rebuilt on an n-fold direction lattice. Every edge takes the nearest lattice
 * direction; consecutive edges that take the same direction form one run, and a run lies on one line
 * through its length-weighted centre. A vertex between two runs moves to the meeting point of their
 * lines; a vertex inside a run moves onto the run's line. At amount 1 every edge lies on the lattice;
 * below it each vertex is that fraction of the way there, so the form opens continuously.
 */
export function snapToLattice(p: readonly number[], order: number, phaseRad: number, amount: number): number[] {
  const n = p.length >> 1;
  const t = clamp01(amount);
  if (order < 2 || t <= 0 || n < 3) return p.slice();
  const step = Math.PI / order;
  const beta = new Float64Array(n), len = new Float64Array(n), mx = new Float64Array(n), my = new Float64Array(n);
  const cls = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ex = p[2 * j] - p[2 * i], ey = p[2 * j + 1] - p[2 * i + 1];
    len[i] = Math.hypot(ex, ey);
    const k = Math.round((Math.atan2(ey, ex) - phaseRad) / step);
    cls[i] = ((k % (2 * order)) + 2 * order) % (2 * order); // directed: an edge and its reverse are two classes
    beta[i] = phaseRad + k * step;
    mx[i] = (p[2 * i] + p[2 * j]) * 0.5; my[i] = (p[2 * i + 1] + p[2 * j + 1]) * 0.5;
  }
  // runs of consecutive edges with one direction, around the closed contour
  let start = -1;
  for (let i = 0; i < n; i++) if (cls[i] !== cls[(i - 1 + n) % n]) { start = i; break; }
  if (start < 0) return p.slice(); // every edge took one direction: there is no polygon to rebuild
  const run = new Int32Array(n);
  const cx: number[] = [], cy: number[] = [], dx: number[] = [], dy: number[] = [];
  let r = -1, wsum = 0;
  for (let s = 0; s < n; s++) {
    const i = (start + s) % n;
    if (s === 0 || cls[i] !== cls[(i - 1 + n) % n]) {
      if (r >= 0 && wsum > 0) { cx[r] /= wsum; cy[r] /= wsum; }
      r++; wsum = 0;
      cx[r] = 0; cy[r] = 0; dx[r] = Math.cos(beta[i]); dy[r] = Math.sin(beta[i]);
    }
    const w = Math.max(len[i], 1e-6);
    cx[r] += mx[i] * w; cy[r] += my[i] * w; wsum += w;
    run[i] = r;
  }
  if (wsum > 0) { cx[r] /= wsum; cy[r] /= wsum; }
  const out = new Array<number>(2 * n);
  for (let i = 0; i < n; i++) {
    const h = (i - 1 + n) % n; // vertex i joins edge h and edge i
    const ox = p[2 * i], oy = p[2 * i + 1];
    const a = run[h], b = run[i];
    const onto = (q: number): [number, number] => {
      const u = (ox - cx[q]) * dx[q] + (oy - cy[q]) * dy[q];
      return [cx[q] + dx[q] * u, cy[q] + dy[q] * u];
    };
    let x: number, y: number;
    if (a === b) {
      [x, y] = onto(a);
    } else {
      const sine = Math.abs(dx[a] * dy[b] - dy[a] * dx[b]);
      const hit = sine > 1e-3 ? lineIntersect(cx[a], cy[a], dx[a], dy[a], cx[b], cy[b], dx[b], dy[b]) : null;
      if (hit) {
        [x, y] = hit;
      } else {
        const pa = onto(a), pb = onto(b);
        x = (pa[0] + pb[0]) * 0.5; y = (pa[1] + pb[1]) * 0.5;
      }
      // The meeting point is the vertex. Two edges of an acute apex (A, V, w) can take directions
      // within 30 degrees of each other and meet far outside the glyph; such a vertex is held near.
      const reach = sine < 0.5 ? 0.4 * (len[h] + len[i]) + 6 : 0.9 * (len[h] + len[i]) + 0.5 * BUDMAX_CELL_W;
      const d = Math.hypot(x - ox, y - oy);
      if (d > reach) { x = ox + ((x - ox) * reach) / d; y = oy + ((y - oy) * reach) / d; }
    }
    out[2 * i] = ox + (x - ox) * t; out[2 * i + 1] = oy + (y - oy) * t;
  }
  return out;
}

/**
 * Stage 5: edge-wise offset along the ink-outward normal by a distance that depends on the normal's
 * direction (the support function of the pen), vertices re-intersected. `inkSign` is +1 for an outer
 * contour and -1 for a counter, so a thickened stroke narrows its counter.
 */
export function offsetByPen(p: readonly number[], inkSign: 1 | -1, distance: (normalAngleRad: number) => number): number[] {
  const n = p.length >> 1;
  if (n < 3) return p.slice();
  const orient = signedArea(p) >= 0 ? 1 : -1;
  const qx = new Float64Array(n), qy = new Float64Array(n), dx = new Float64Array(n), dy = new Float64Array(n), nx = new Float64Array(n), ny = new Float64Array(n), dist = new Float64Array(n);
  let maxDist = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ex = p[2 * j] - p[2 * i], ey = p[2 * j + 1] - p[2 * i + 1];
    const l = Math.hypot(ex, ey) || 1;
    dx[i] = ex / l; dy[i] = ey / l;
    nx[i] = dy[i] * orient * inkSign; ny[i] = -dx[i] * orient * inkSign;
    dist[i] = distance(Math.atan2(ny[i], nx[i]));
    if (Math.abs(dist[i]) > maxDist) maxDist = Math.abs(dist[i]);
    qx[i] = (p[2 * i] + p[2 * j]) * 0.5 + nx[i] * dist[i];
    qy[i] = (p[2 * i + 1] + p[2 * j + 1]) * 0.5 + ny[i] * dist[i];
  }
  const out = new Array<number>(2 * n);
  for (let i = 0; i < n; i++) {
    const h = (i - 1 + n) % n;
    const ox = p[2 * i], oy = p[2 * i + 1];
    const hit = Math.abs(dx[h] * dy[i] - dy[h] * dx[i]) > 0.05 ? lineIntersect(qx[h], qy[h], dx[h], dy[h], qx[i], qy[i], dx[i], dy[i]) : null;
    let x: number, y: number;
    if (hit) {
      [x, y] = hit;
    } else {
      const m = (dist[h] + dist[i]) * 0.5;
      x = ox + (nx[h] + nx[i]) * 0.5 * m; y = oy + (ny[h] + ny[i]) * 0.5 * m;
    }
    const reach = 2.4 * maxDist + 0.5;
    const d = Math.hypot(x - ox, y - oy);
    if (d > reach) { x = ox + ((x - ox) * reach) / d; y = oy + ((y - oy) * reach) / d; }
    out[2 * i] = x; out[2 * i + 1] = y;
  }
  // an edge the offset turned around has closed: its two ends meet at their midpoint
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if ((out[2 * j] - out[2 * i]) * dx[i] + (out[2 * j + 1] - out[2 * i + 1]) * dy[i] < 0) {
      const cx = (out[2 * i] + out[2 * j]) * 0.5, cy = (out[2 * i + 1] + out[2 * j + 1]) * 0.5;
      out[2 * i] = cx; out[2 * i + 1] = cy; out[2 * j] = cx; out[2 * j + 1] = cy;
    }
  }
  return out;
}

/** Stage 6: coherent seeded displacement along the vertex normal (value noise along the contour). */
function displaceOrganic(p: readonly number[], inkSign: 1 | -1, seed: number, amount: number): number[] {
  const n = p.length >> 1;
  if (amount <= 0 || n < 3) return p.slice();
  const orient = signedArea(p) >= 0 ? 1 : -1;
  const out = new Array<number>(2 * n);
  let s = 0;
  for (let i = 0; i < n; i++) {
    const h = (i - 1 + n) % n, j = (i + 1) % n;
    const ex = p[2 * j] - p[2 * h], ey = p[2 * j + 1] - p[2 * h + 1];
    const l = Math.hypot(ex, ey) || 1;
    const t = s / 26;
    const k = Math.floor(t), fr = t - k;
    const sm = fr * fr * (3 - 2 * fr);
    const noise = (unit(seed, k) * (1 - sm) + unit(seed, k + 1) * sm) * 2 - 1;
    const d = noise * amount * W_STROKE * 0.34;
    out[2 * i] = p[2 * i] + (ey / l) * orient * inkSign * d;
    out[2 * i + 1] = p[2 * i + 1] - (ex / l) * orient * inkSign * d;
    s += Math.hypot(p[2 * j] - p[2 * i], p[2 * j + 1] - p[2 * i + 1]);
  }
  return out;
}

/**
 * Stage 7: each corner becomes a curve between two points cut from its edges, flattened to a polyline.
 * Up to curvature 0.5 the curve is the quadratic with the corner as its control point; above it, a cubic
 * whose handles give a circular arc for the corner's turning angle. A cut takes at most half of an edge.
 */
export function curveContour(p: readonly number[], curvature: number): number[] {
  const n = p.length >> 1;
  const k = clamp01(curvature);
  if (k <= 0 || n < 3) return p.slice();
  const out: number[] = [];
  const reach = k * 24;
  for (let i = 0; i < n; i++) {
    const h = (i - 1 + n) % n, j = (i + 1) % n;
    const vx = p[2 * i], vy = p[2 * i + 1];
    const ax0 = p[2 * h] - vx, ay0 = p[2 * h + 1] - vy, bx0 = p[2 * j] - vx, by0 = p[2 * j + 1] - vy;
    const la = Math.hypot(ax0, ay0), lb = Math.hypot(bx0, by0);
    if (la < 1e-6 || lb < 1e-6) { out.push(vx, vy); continue; }
    const ca = Math.min(k * 0.5 * la, reach), cb = Math.min(k * 0.5 * lb, reach);
    const ax = vx + (ax0 / la) * ca, ay = vy + (ay0 / la) * ca;
    const bx = vx + (bx0 / lb) * cb, by = vy + (by0 / lb) * cb;
    const steps = Math.max(ca, cb) < 5 ? 3 : 6;
    out.push(ax, ay);
    if (k <= 0.5) {
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, u = 1 - t;
        out.push(u * u * ax + 2 * u * t * vx + t * t * bx, u * u * ay + 2 * u * t * vy + t * t * by);
      }
    } else {
      // turning angle between the incoming and the outgoing direction
      const cos = Math.max(-1, Math.min(1, -(ax0 * bx0 + ay0 * by0) / (la * lb)));
      const theta = Math.acos(cos);
      const hf = theta < 1e-3 ? 2 / 3 : Math.min(1, ((4 / 3) * Math.tan(theta / 4)) / Math.tan(theta / 2));
      const c1x = ax + (vx - ax) * hf, c1y = ay + (vy - ay) * hf, c2x = bx + (vx - bx) * hf, c2y = by + (vy - by) * hf;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, u = 1 - t;
        const w0 = u * u * u, w1 = 3 * u * u * t, w2 = 3 * u * t * t, w3 = t * t * t;
        out.push(w0 * ax + w1 * c1x + w2 * c2x + w3 * bx, w0 * ay + w1 * c1y + w2 * c2y + w3 * by);
      }
    }
  }
  return cleanContour(out, 0.05);
}

/** Corner overshoot of a drafting hand: at each square corner both edges run on past the vertex. */
function overshootTicks(p: readonly number[], amount: number): number[] {
  const n = p.length >> 1;
  const ticks: number[] = [];
  if (amount <= 0) return ticks;
  const run = amount * W_STROKE * 0.85;
  for (let i = 0; i < n; i++) {
    const h = (i - 1 + n) % n, j = (i + 1) % n;
    const vx = p[2 * i], vy = p[2 * i + 1];
    const ax = vx - p[2 * h], ay = vy - p[2 * h + 1], bx = vx - p[2 * j], by = vy - p[2 * j + 1];
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    if (la < 10 || lb < 10) continue;
    if (Math.abs((ax * bx + ay * by) / (la * lb)) > 0.21) continue; // within about 12 degrees of square
    ticks.push(vx, vy, vx + (ax / la) * run, vy + (ay / la) * run, vx, vy, vx + (bx / lb) * run, vy + (by / lb) * run);
  }
  return ticks;
}

/**
 * The contours of one glyph in a morph: closed polylines in BudMax grid units (cell 96 x 120), the
 * counters after their outers as extracted. With the identity morph the BudMax contours are returned
 * as they are.
 */
export function synthesizeGlyphContours(glyph: BudMaxGlyph, morph: GlyphMorph): { contours: number[][]; ticks: number[] } {
  if (isIdentityMorph(morph)) return { contours: glyph.p.map((c) => c.slice()), ticks: [] };
  const cx = glyph.a * 0.5;
  const cleaned = glyph.p.map((c) => cleanContour(c));
  const counter = cleaned.map((_, i) => contourIsCounter(i, cleaned));
  const nibHalf = morph.nib * W_STROKE * 0.46, nibErode = morph.nib * W_STROKE * 0.3;
  const swell = morph.pressure * W_STROKE * 0.55, thin = morph.pressure * W_STROKE * 0.34;
  const pen = (angle: number): number => {
    let d = 0;
    if (morph.nib > 0) d += nibHalf * Math.abs(Math.cos(angle - morph.nibAngleRad)) - nibErode;
    if (morph.pressure > 0) { const c = Math.abs(Math.cos(angle)); d += swell * c * c * c - thin; }
    return d;
  };
  const ticks: number[] = [];
  const contours = cleaned.map((src, i) => {
    let c = src;
    if (morph.chamfer !== 0) c = cleanContour(warpChamfers(c, morph.chamfer), 0.3);
    if (morph.lattice >= 2 && morph.latticeAmount > 0) c = cleanContour(snapToLattice(c, morph.lattice, morph.latticePhaseRad, morph.latticeAmount), 0.3);
    if (morph.scaleX !== 1 || morph.scaleY !== 1 || morph.tilt !== 0) {
      const t = c.slice();
      for (let v = 0; v < t.length; v += 2) {
        const x = cx + (t[v] - cx) * morph.scaleX;
        t[v + 1] = CY_UNITS + (t[v + 1] - CY_UNITS) * morph.scaleY - morph.tilt * (x - cx);
        t[v] = x;
      }
      c = t;
    }
    if (morph.nib > 0 || morph.pressure > 0) c = cleanContour(offsetByPen(c, counter[i] ? -1 : 1, pen), 0.3);
    if (morph.organic > 0) c = displaceOrganic(c, counter[i] ? -1 : 1, mix32(morph.seed, i + 1), morph.organic);
    if (morph.overshoot > 0) ticks.push(...overshootTicks(c, morph.overshoot));
    if (morph.curvature > 0) c = curveContour(c, morph.curvature);
    return c;
  }).filter((c) => c.length >= 6);
  return { contours, ticks };
}

// Precomputed cumulative arc lengths for each BudMax closed polygon so per-frame unfolding is O(V) zero-alloc
interface PreparedPoly {
  readonly pts: readonly number[];
  readonly segLens: Float32Array;
  readonly totalLen: number;
}

interface PreparedGlyph {
  readonly polys: readonly PreparedPoly[];
  /** drafting overshoot segments [x0, y0, x1, y1, ...] in grid units */
  readonly ticks: readonly number[];
}

const preparedGlyphCache = new Map<string, PreparedGlyph>();
const MAX_PREPARED_GLYPHS = 6000;

function getPreparedGlyph(ch: string, glyph: BudMaxGlyph, morph: GlyphMorph, morphKey: string): PreparedGlyph {
  const key = morphKey === '' ? ch : `${ch}\u0000${morphKey}`;
  const cached = preparedGlyphCache.get(key);
  if (cached) return cached;
  const synthesized = morphKey === '' ? { contours: glyph.p as readonly (readonly number[])[], ticks: [] as number[] } : synthesizeGlyphContours(glyph, morph);
  const list: PreparedPoly[] = [];
  for (let pi = 0; pi < synthesized.contours.length; pi++) {
    const pts = synthesized.contours[pi];
    const n = pts.length >> 1;
    const segLens = new Float32Array(n);
    let total = 0;
    for (let i = 0; i < n; i++) {
      const ni = (i + 1) % n;
      const dx = pts[ni * 2] - pts[i * 2];
      const dy = pts[ni * 2 + 1] - pts[i * 2 + 1];
      const len = Math.hypot(dx, dy);
      segLens[i] = len;
      total += len;
    }
    list.push({ pts, segLens, totalLen: Math.max(1e-4, total) });
  }
  const prepared: PreparedGlyph = { polys: list, ticks: synthesized.ticks };
  if (preparedGlyphCache.size >= MAX_PREPARED_GLYPHS) preparedGlyphCache.clear();
  preparedGlyphCache.set(key, prepared);
  return prepared;
}

// Unicode contour geometry fallback for non-ASCII scripts (Japanese, Arabic, Greek, Cyrillic, etc.)
interface UnicodeGlyph {
  points: Float32Array;
}
const unicodeCache = new Map<string, UnicodeGlyph>();
let samplerCanvas: HTMLCanvasElement | null = null;
let samplerCtx: CanvasRenderingContext2D | null = null;

function sampleUnicodeGeometry(ch: string): UnicodeGlyph {
  const hit = unicodeCache.get(ch);
  if (hit) return hit;

  if (!samplerCanvas) {
    samplerCanvas = document.createElement('canvas');
    samplerCanvas.width = 40;
    samplerCanvas.height = 40;
    samplerCtx = samplerCanvas.getContext('2d', { willReadFrequently: true });
  }
  const pts: number[] = [];
  if (samplerCtx) {
    samplerCtx.clearRect(0, 0, 40, 40);
    samplerCtx.fillStyle = '#ffffff';
    samplerCtx.font = '300 28px sans-serif';
    samplerCtx.textAlign = 'center';
    samplerCtx.textBaseline = 'middle';
    samplerCtx.fillText(ch, 20, 22);
    const data = samplerCtx.getImageData(0, 0, 40, 40).data;
    for (let y = 1; y < 39; y += 2) {
      for (let x = 1; x < 39; x += 2) {
        if (data[(y * 40 + x) * 4 + 3] > 96) {
          pts.push(x / 40, y / 40);
        }
      }
    }
  }
  const glyph = { points: Float32Array.from(pts) };
  if (unicodeCache.size > 512) unicodeCache.clear();
  unicodeCache.set(ch, glyph);
  return glyph;
}

export interface GeometricPhrase {
  id: number;
  text: string;
  bornMs: number;
  holdMs: number;
  fadeMs: number;
  yFrac: number;
  kind: 'prompt' | 'reply';
  /**
   * Birth timestamp (performance.now ms) of each character of `text`, indexed by code point
   * (Array.from(text)), so every typed or spoken character unfolds on its own as it lands.
   */
  charBornMs?: readonly number[];
  /** The characters are already unfolded (a phrase that was just typed): only hold and fade apply. */
  unfolded?: boolean;
  /** Style of this phrase alone, over the style of the surface (Plato may write one phrase in another form). */
  style?: Partial<TextStyleConfig>;
}

/**
 * Birth timestamps for the characters of `next`, indexed by code point. Characters of the common
 * prefix and of the common suffix with the previous buffer keep their timestamps (typing at the end,
 * backspace, an edit in the middle); the characters between are born at `nowMs`, each a short step
 * after the one before, so a spoken word or a paste lands as one wave and a typed character at once.
 * An empty `next` (submit, clear) resets both lists.
 */
export function reconcileCharBirths(
  prevChars: readonly string[],
  prevBirths: readonly number[],
  next: string,
  nowMs: number,
  staggerMs = 16,
): { chars: string[]; births: number[] } {
  const chars = Array.from(next);
  if (chars.length === 0) return { chars, births: [] };
  const known = Math.min(prevChars.length, prevBirths.length);
  const limit = Math.min(known, chars.length);
  let head = 0;
  while (head < limit && prevChars[head] === chars[head]) head++;
  let tail = 0;
  while (tail < limit - head && prevChars[known - 1 - tail] === chars[chars.length - 1 - tail]) tail++;
  const fresh = chars.length - head - tail;
  const step = fresh > 1 ? Math.min(staggerMs, 220 / (fresh - 1)) : 0;
  const births: number[] = new Array(chars.length);
  for (let i = 0; i < head; i++) births[i] = prevBirths[i];
  for (let i = 0; i < fresh; i++) births[head + i] = nowMs + i * step;
  for (let i = 0; i < tail; i++) births[chars.length - 1 - i] = prevBirths[known - 1 - i];
  return { chars, births };
}

export interface GeometricTextRect {
  id: number;
  text: string;
  lines: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  lineHeight: number;
  charWidth: number;
  alpha: number;
  /** CSS pixels per BudMax grid unit (cell 96 x 120) at which the phrase was drawn. */
  unitPx: number;
  /** Width the lines were wrapped to, in CSS pixels. */
  wrapWidth: number;
  /** Extra tracking between characters, in CSS pixels. */
  trackingPx: number;
}

/**
 * BudMax grid units per CSS em of the BudMax web font, from measured advances at a known font size
 * (the median over several glyphs). A selectable mirror set at `unitPx * unitsPerEm` then advances
 * exactly as the drawn contours do. `measure(text)` returns the advance of `text` in pixels at
 * `fontPx`. Returns null while the font is not the one that answers (advances out of proportion).
 */
export function calibrateBudMaxUnitsPerEm(measure: (text: string) => number, fontPx: number): number | null {
  const probes = ['n', 'H', 'o', 'M', 'e', 'a'];
  const ratios: number[] = [];
  for (const ch of probes) {
    const g = BUDMAX_GLYPHS[ch];
    const adv = measure(ch);
    if (!g || !(adv > 0)) return null;
    ratios.push(g.a / (adv / fontPx));
  }
  ratios.sort((a, b) => a - b);
  const median = (ratios[2] + ratios[3]) * 0.5;
  // every probe agrees with the median within 2 %: these are BudMax's own advances
  return ratios.every((r) => Math.abs(r - median) <= 0.02 * median) ? median : null;
}

interface WrappedLine {
  chars: string[];
  srcIndices: number[];
  widthUnits: number;
}

function budmaxAdvanceUnits(ch: string, nextCh: string | undefined, extraTrackingUnits: number): number {
  const g = BUDMAX_GLYPHS[ch];
  const base = g ? g.a : BUDMAX_CELL_W * 0.78;
  const kern = nextCh ? BUDMAX_KERN[ch + nextCh] ?? 0 : 0;
  return base + kern + (nextCh ? extraTrackingUnits : 0);
}

function measureBudMaxUnits(chars: readonly string[], extraTrackingUnits: number): number {
  let w = 0;
  for (let i = 0; i < chars.length; i++) {
    w += budmaxAdvanceUnits(chars[i], chars[i + 1], extraTrackingUnits);
  }
  return w;
}

function wrapBudMaxLines(text: string, maxUnits: number, extraTrackingUnits: number): WrappedLine[] {
  const allChars = Array.from(text);
  const out: WrappedLine[] = [];
  let lineStart = 0;

  const pushWrappedSpan = (startIdx: number, endIdx: number) => {
    // Split span into whitespace-delimited words while keeping exact character indices
    const words: Array<{ chars: string[]; idxs: number[] }> = [];
    let i = startIdx;
    while (i < endIdx) {
      while (i < endIdx && /\s/.test(allChars[i])) i++;
      if (i >= endIdx) break;
      const wChars: string[] = [];
      const wIdxs: number[] = [];
      while (i < endIdx && !/\s/.test(allChars[i])) {
        wChars.push(allChars[i]);
        wIdxs.push(i);
        i++;
      }
      words.push({ chars: wChars, idxs: wIdxs });
    }
    if (words.length === 0) {
      out.push({ chars: [], srcIndices: [], widthUnits: 0 });
      return;
    }

    let curChars: string[] = [];
    let curIdxs: number[] = [];
    const flush = () => {
      out.push({
        chars: curChars,
        srcIndices: curIdxs,
        widthUnits: measureBudMaxUnits(curChars, extraTrackingUnits),
      });
      curChars = [];
      curIdxs = [];
    };

    for (const word of words) {
      const trialChars = curChars.length > 0 ? [...curChars, ' ', ...word.chars] : word.chars;
      const trialW = measureBudMaxUnits(trialChars, extraTrackingUnits);
      if (trialW <= maxUnits) {
        if (curChars.length > 0) {
          curChars.push(' ');
          curIdxs.push(Math.max(startIdx, word.idxs[0] - 1));
        }
        curChars.push(...word.chars);
        curIdxs.push(...word.idxs);
      } else if (curChars.length > 0) {
        flush();
        if (measureBudMaxUnits(word.chars, extraTrackingUnits) <= maxUnits) {
          curChars.push(...word.chars);
          curIdxs.push(...word.idxs);
        } else {
          // Break oversized single token cleanly by BudMax advance units
          for (let wi = 0; wi < word.chars.length; wi++) {
            const nextTrial = [...curChars, word.chars[wi]];
            if (curChars.length > 0 && measureBudMaxUnits(nextTrial, extraTrackingUnits) > maxUnits) {
              flush();
            }
            curChars.push(word.chars[wi]);
            curIdxs.push(word.idxs[wi]);
          }
        }
      } else {
        for (let wi = 0; wi < word.chars.length; wi++) {
          const nextTrial = [...curChars, word.chars[wi]];
          if (curChars.length > 0 && measureBudMaxUnits(nextTrial, extraTrackingUnits) > maxUnits) {
            flush();
          }
          curChars.push(word.chars[wi]);
          curIdxs.push(word.idxs[wi]);
        }
      }
    }
    if (curChars.length > 0) flush();
  };

  for (let i = 0; i <= allChars.length; i++) {
    if (i === allChars.length || allChars[i] === '\n') {
      pushWrappedSpan(lineStart, i);
      lineStart = i + 1;
    }
  }
  return out.length ? out : [{ chars: [], srcIndices: [], widthUnits: 0 }];
}

/**
 * Renders live typing, live speech transcription, or Plato correspondence directly onto
 * the canvas using BudMax v0.5.8-a-dot pure polygonal contours.
 *
 * Every letter unfolds along its exact 0/45/90-degree octagonal geometry as it enters:
 * expanding from the conjugate chamfer scale (sqrt(2) - 1) -> 1.0 while tracing its exact
 * polygonal perimeter by arc-length and crystallizing smoothly into solid even-odd form.
 */
export function drawGeometricPhrase(
  ctx: CanvasRenderingContext2D,
  phrase: GeometricPhrase,
  width: number,
  height: number,
  nowMs: number,
  isLiveInput: boolean,
  surfaceStyle: TextStyleConfig = DEFAULT_TEXT_STYLE,
  safeTopPx = 0,
  safeBottomPx = 0
): GeometricTextRect | null {
  const style: TextStyleConfig = phrase.style ? { ...surfaceStyle, ...phrase.style } : surfaceStyle;
  const age = Math.max(0, nowMs - phrase.bornMs);
  let alpha = 1;
  if (!isLiveInput) {
    if (age > phrase.holdMs + phrase.fadeMs) return null;
    if (age > phrase.holdMs) {
      alpha = Math.max(0, 1 - (age - phrase.holdMs) / phrase.fadeMs);
      alpha = alpha * alpha;
    }
  }

  // Expressive coupling (0.5 is neutral)
  const precision = style.precision ?? 0.5;
  const cadence = style.cadence ?? 0.5;
  const depth = style.depth ?? 0.5;
  const chirality = style.chirality ?? 1;
  const phaseSeed = (style.phase ?? 0) * 977;

  // Map responsive viewport size onto BudMax's 96x120 grid cell (cap height = 92 units)
  const baseCapPx = Math.max(15, Math.min(26, width * (phrase.kind === 'prompt' ? 0.0205 : 0.0172)));
  const capPx = baseCapPx * style.scaleMult;
  const unitPx = capPx / (BUDMAX_CAP_BOTTOM - BUDMAX_CAP_TOP); // exact px per BudMax grid unit
  const cellH = BUDMAX_CELL_H * unitPx;
  // Style tracking 0.74 is optical neutral (0 extra BudMax units); wider/tighter shifts cleanly
  const extraTrackingUnits = (style.tracking - 0.74) * 32;
  const maxWidthPx = Math.min(width * 0.84, 820);
  const maxUnits = Math.max(BUDMAX_CELL_W * 12, maxWidthPx / unitPx);

  const wrapped = wrapBudMaxLines(phrase.text, maxUnits, extraTrackingUnits);
  const lineH = BUDMAX_LINE_H * unitPx * (1.18 + 0.14 * (depth - 0.5));
  const totalH = wrapped.length * lineH;

  const usableTop = safeTopPx + 24;
  const usableBottom = height - safeBottomPx - 24;
  const idealCenterY = height * phrase.yFrac;
  const clampedCenterY = Math.max(
    usableTop + totalH * 0.5,
    Math.min(usableBottom - totalH * 0.5, idealCenterY)
  );
  const baseY = clampedCenterY - totalH * 0.5;

  const rgb = phrase.kind === 'prompt' ? style.promptRgb : style.replyRgb;
  const [cr, cg, cb] = rgb;
  const outlineBaseW =
    Math.max(0.85, unitPx * (phrase.kind === 'prompt' ? 2.4 : 2.15) * (1 + 0.14 * (depth - 0.5))) *
    Math.min(1.8, Math.max(0.7, style.weight));
  const handAmpUnits =
    (style.texture === 'hand' ? 1.85 : style.texture === 'chalk' ? 2.45 : 0) * (1.6 - 1.2 * precision);
  // Generative form of this phrase (identity: the BudMax contours as extracted)
  const morph = resolveGlyphMorph(style);
  const morphKey = isIdentityMorph(morph) ? '' : glyphMorphKey(morph);
  // A pointed pen and a drafting hand are drawn by their line: lighter fill, the outline kept
  const etched = Math.max(morph.pressure * 0.5, morph.overshoot * 0.78);
  // BudMax octagonal corners are mitered by default unless hand/chalk or a curved form softens the nib
  const ruled = style.texture !== 'hand' && style.texture !== 'chalk' && morph.curvature < 0.25 && morph.organic === 0;

  // Per-character live typing unfold duration (ms) & reply cascade duration (ms)
  const liveUnfoldMs = 220 / (0.8 + 0.4 * cadence);
  const replyCascadeMs = Math.min(680, Math.max(240, phrase.text.length * 10)) / (0.75 + 0.5 * cadence);

  ctx.save();
  ctx.lineCap = ruled ? 'square' : 'round';
  ctx.lineJoin = ruled ? 'miter' : 'round';
  ctx.miterLimit = 3;
  if (style.texture === 'glow' || style.glow > 0.05) {
    const gAmt = Math.max(style.glow, style.texture === 'glow' ? 0.85 : 0);
    ctx.shadowColor = `rgba(${cr}, ${cg}, ${cb}, ${(0.55 * gAmt * alpha).toFixed(3)})`;
    ctx.shadowBlur = Math.round(capPx * 0.65 * gAmt);
  }

  const totalChars = Math.max(1, wrapped.reduce((s, l) => s + l.chars.length, 0));
  const charBornMs = phrase.charBornMs;
  let globalIdx = 0;
  let maxLineWPx = 0;
  const plainLines: string[] = [];

  for (let li = 0; li < wrapped.length; li++) {
    const wl = wrapped[li];
    plainLines.push(wl.chars.join(''));
    const lineWPx = wl.widthUnits * unitPx;
    if (lineWPx > maxLineWPx) maxLineWPx = lineWPx;
    let cursorX = (width - lineWPx) * 0.5;
    const y0 = baseY + li * lineH;

    for (let ci = 0; ci < wl.chars.length; ci++) {
      const ch = wl.chars[ci];
      const nextCh = wl.chars[ci + 1];
      const srcIdx = wl.srcIndices[ci];
      const advUnits = budmaxAdvanceUnits(ch, nextCh, extraTrackingUnits);
      const frac = globalIdx / totalChars;
      globalIdx++;

      // Compute individual character unfold progress u in [0, 1]
      let u: number;
      if (phrase.unfolded) {
        u = 1;
      } else if (isLiveInput) {
        const born = charBornMs && srcIdx < charBornMs.length ? charBornMs[srcIdx] : nowMs - liveUnfoldMs;
        u = Math.max(0, Math.min(1, (nowMs - born) / liveUnfoldMs));
      } else {
        const globalProgress = Math.min(1, age / replyCascadeMs);
        u = Math.max(0, Math.min(1, (globalProgress * 1.42 - frac * 0.56) * 2.4));
      }

      if (u <= 0.005 || ch === ' ') {
        cursorX += advUnits * unitPx;
        continue;
      }

      // Smooth cubic ease governed by BudMax's exact 45-degree octagonal chamfer constant (2 - sqrt(2))
      const inv = 1 - u;
      const ease = 1 - inv * inv * inv;
      // Scale opens from exact conjugate inner bevel ratio (sqrt(2) - 1 ~= 0.4142) to 1.0000
      const geomScale = BUDMAX_UNFOLD_BASE_SCALE + BUDMAX_CHAMFER_CONSTANT * ease;
      // Perimeter trace completes slightly ahead of full solid crystallization
      const traceFrac = Math.min(1, ease / 0.78);
      // Solid BudMax interior polygon crystallizes cleanly across u in [0.34, 1.0]
      const fillFrac = Math.max(0, Math.min(1, (u - 0.34) / 0.66));
      const fillEase = fillFrac * fillFrac * (3 - 2 * fillFrac);

      const baseAlpha = alpha * (phrase.kind === 'prompt' ? 0.94 : 0.86);
      const glyph = BUDMAX_GLYPHS[ch];

      if (glyph && glyph.p.length > 0) {
        const prepared = getPreparedGlyph(ch, glyph, morph, morphKey);
        const polys = prepared.polys;
        const cxUnits = glyph.a * 0.5;
        const cyUnits = (BUDMAX_CAP_TOP + BUDMAX_CAP_BOTTOM) * 0.5; // 60.0 exact vertical symmetry axis

        const projectX = (gx: number, gy: number, seed: number): number => {
          const sx = cxUnits + (gx - cxUnits) * geomScale;
          const sy = cyUnits + (gy - cyUnits) * geomScale;
          const jx = handAmpUnits > 0 ? Math.sin(seed * 1.91) * handAmpUnits * chirality : 0;
          const slantUnits = (BUDMAX_CAP_BOTTOM - sy) * style.slant;
          return cursorX + (sx + slantUnits + jx) * unitPx;
        };
        const projectY = (gy: number, seed: number): number => {
          const sy = cyUnits + (gy - cyUnits) * geomScale;
          const jy = handAmpUnits > 0 ? Math.cos(seed * 2.37) * handAmpUnits : 0;
          return y0 + (sy + jy) * unitPx;
        };

        // 1. Solid even-odd polygonal fill crystallization (blueprint keeps subtle fill + dominant outline)
        const targetFillAlpha =
          (style.texture === 'blueprint' ? baseAlpha * 0.16 * fillEase : baseAlpha * fillEase) * (1 - 0.82 * etched);
        if (targetFillAlpha > 0.01) {
          ctx.beginPath();
          for (let pi = 0; pi < polys.length; pi++) {
            const pts = polys[pi].pts;
            const n = pts.length >> 1;
            for (let vi = 0; vi < n; vi++) {
              const seed = globalIdx * 17 + pi * 7 + vi * 13 + phaseSeed;
              const px = projectX(pts[vi * 2], pts[vi * 2 + 1], seed);
              const py = projectY(pts[vi * 2 + 1], seed);
              if (vi === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
          }
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${targetFillAlpha.toFixed(3)})`;
          ctx.fill('evenodd');
        }

        // 2. Octagonal facet perimeter unfolding stroke (full brilliance while unfolding, settles into edge)
        const strokeFade =
          style.texture === 'blueprint'
            ? 0.92
            : style.texture === 'chalk'
              ? 0.65
              : Math.max(0.18 * Math.max(0, style.weight - 0.85), 0.9 * etched, (1 - fillEase * 0.88) * 0.96);
        const strokeAlpha = baseAlpha * strokeFade * Math.min(1, u * 3.2);

        if (strokeAlpha > 0.015) {
          ctx.lineWidth = outlineBaseW * (1 - 0.25 * fillEase) * (1 - 0.45 * etched);
          ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${strokeAlpha.toFixed(3)})`;
          ctx.beginPath();
          for (let pi = 0; pi < polys.length; pi++) {
            const poly = polys[pi];
            const pts = poly.pts;
            const n = pts.length >> 1;
            let rem = poly.totalLen * traceFrac;
            const startVi = chirality < 0 ? (n - 1) : 0;
            const firstSeed = globalIdx * 17 + pi * 7 + startVi * 13 + phaseSeed;
            ctx.moveTo(
              projectX(pts[startVi * 2], pts[startVi * 2 + 1], firstSeed),
              projectY(pts[startVi * 2 + 1], firstSeed)
            );
            for (let step = 0; step < n && rem > 0; step++) {
              const i0 = chirality < 0 ? (n - 1 - step) : step;
              const i1 = chirality < 0 ? (i0 - 1 + n) % n : (i0 + 1) % n;
              const segIdx = chirality < 0 ? i1 : i0;
              const segLen = poly.segLens[segIdx];
              const seed1 = globalIdx * 17 + pi * 7 + i1 * 13 + phaseSeed;
              if (rem >= segLen || step === n - 1) {
                ctx.lineTo(
                  projectX(pts[i1 * 2], pts[i1 * 2 + 1], seed1),
                  projectY(pts[i1 * 2 + 1], seed1)
                );
                rem -= segLen;
              } else {
                const f = segLen > 1e-5 ? rem / segLen : 1;
                const ix = pts[i0 * 2] + (pts[i1 * 2] - pts[i0 * 2]) * f;
                const iy = pts[i0 * 2 + 1] + (pts[i1 * 2 + 1] - pts[i0 * 2 + 1]) * f;
                ctx.lineTo(projectX(ix, iy, seed1), projectY(iy, seed1));
                rem = 0;
              }
            }
          }
          ctx.stroke();

          // Drafting overshoot: at each square corner both edges run on past the vertex, once the
          // perimeter trace has passed (they enter with the last quarter of the unfolding)
          if (prepared.ticks.length > 0 && u > 0.75) {
            const tk = prepared.ticks;
            const grow = Math.min(1, (u - 0.75) / 0.25);
            ctx.lineWidth = Math.max(0.6, outlineBaseW * 0.5);
            ctx.beginPath();
            for (let ti = 0; ti + 3 < tk.length; ti += 4) {
              const seed = globalIdx * 17 + ti * 3 + phaseSeed;
              const ex = tk[ti] + (tk[ti + 2] - tk[ti]) * grow;
              const ey = tk[ti + 1] + (tk[ti + 3] - tk[ti + 1]) * grow;
              ctx.moveTo(projectX(tk[ti], tk[ti + 1], seed), projectY(tk[ti + 1], seed));
              ctx.lineTo(projectX(ex, ey, seed), projectY(ey, seed));
            }
            ctx.stroke();
          }
        }
      } else {
        // Non-ASCII Unicode scripts unfold smoothly along the same geometric scale constant
        const contour = sampleUnicodeGeometry(ch);
        const a = baseAlpha * ease * 0.92;
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${a.toFixed(3)})`;
        const pts = contour.points;
        const r = Math.max(0.85, capPx * 0.048 * style.weight);
        const boxW = advUnits * unitPx;
        for (let i = 0; i < pts.length; i += 2) {
          const nx = 0.5 + (pts[i] - 0.5) * geomScale;
          const ny = 0.5 + (pts[i + 1] - 0.5) * geomScale;
          const px = cursorX + nx * boxW + (1 - ny) * capPx * style.slant;
          const py = y0 + ny * cellH;
          ctx.fillRect(px, py, r, r);
        }
      }

      cursorX += advUnits * unitPx;
    }
  }

  ctx.restore();

  const avgCharW = (BUDMAX_CELL_W * 0.72 + extraTrackingUnits) * unitPx;
  return {
    id: phrase.id,
    text: phrase.text,
    lines: plainLines,
    x: (width - Math.max(avgCharW * 2, maxLineWPx)) * 0.5,
    y: baseY,
    width: Math.max(avgCharW * 2, maxLineWPx),
    height: totalH,
    fontSize: capPx,
    lineHeight: lineH,
    charWidth: avgCharW,
    alpha,
    unitPx,
    wrapWidth: maxUnits * unitPx,
    trackingPx: extraTrackingUnits * unitPx,
  };
}
