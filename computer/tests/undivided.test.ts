// Plato undivided: generative typography, per-character unfolding, the arrival moment, the two-vessel
// crystal (canonical base read by digest, nothing personal kept in a browser), anonymous structural
// absorption, and the server-side guards that keep a visitor's words out of storage.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleComputerRequest } from '../src/worker/index';
import type { Env } from '../src/worker/env';
import { ABSORB_LIMITS, ABSORB_MAX_BODY_BYTES, INNERFACE_LINEAGE, parseAbsorbPayload } from '../src/worker/dwelling';
import { CANONICAL_OPERATOR_COUNT, CANONICAL_OPERATOR_HASHES, CANONICAL_RELEASE, CANONICAL_SHA256 } from '../src/worker/canonicalCatalog';
import { BUDMAX_CAP_STROKE, BUDMAX_GLYPHS } from '../src/client/plato/budmaxData';
import {
  DEFAULT_TEXT_STYLE,
  IDENTITY_MORPH,
  blendGlyphMorph,
  calibrateBudMaxUnitsPerEm,
  curveContour,
  glyphMorphKey,
  isIdentityMorph,
  reconcileCharBirths,
  resolveGlyphMorph,
  snapToLattice,
  synthesizeGlyphContours,
  warpChamfers,
  type GenerativeForm,
  type GlyphMorph,
} from '../src/client/plato/glyphs';
import { compilePlatoPrompt, parseGenerativeFormDirective, parseTextStyleDirective } from '../src/client/plato/compiler';
import { composeArrival, sophiaTickPhase, spectralDescriptor, type ArrivalInput } from '../src/client/plato/arrival';
import {
  ABSORB_SCHEMA,
  AbsorptionLedger,
  SESSION_KEY,
  SESSION_MAX_BYTES,
  discoverVessel,
  fnv1a32,
  hilbertCellOf,
  loadCanonicalCrystal,
  loadSession,
  saveSession,
} from '../src/client/plato/vessel';
import {
  composeSovereignIdentity,
  createSovereignOverlay,
  extractSovereignOverlay,
  isCanonicalCrystalRelease,
  selectCanonicalBase,
  stableStringify,
  type CanonicalCrystalRelease,
} from '../src/client/plato/crystalMorphology';
import { selfTrainPathwayN5, unpackIdentityCrystal } from '../src/client/plato/monadPathways';
import spaceSrc from '../src/client/IndefiniteSpace.tsx?raw';
import arrivalSrc from '../src/client/plato/arrival.ts?raw';
import mainSrc from '../src/client/main.tsx?raw';
import { retireLegacyBrowserTiers } from '../src/client/plato/monadStorage';
import { askWorkerBuild, pageBuild, settleWorkerGeneration, WORKER_CACHE_PREFIX } from '../src/client/plato/workerGeneration';

const __dir = dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(resolve(__dir, '..', rel));
const spaceCssSrc = read('src/client/space.css').toString('utf8');
const swSrc = read('public/sw.js').toString('utf8');
const crystalBytes = new Uint8Array(read('public/dwelling/founding-crystal.mcry'));
const manifest = JSON.parse(read('public/dwelling/canonical.json').toString('utf8')) as CanonicalCrystalRelease & { operators: number };
const ORIGIN = 'https://' + 'computer.aquariuslab.org';

// ── geometry helpers ─────────────────────────────────────────────────────────
const bbox = (contours: readonly (readonly number[])[]) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of contours) for (let i = 0; i < c.length; i += 2) {
    x0 = Math.min(x0, c[i]); x1 = Math.max(x1, c[i]); y0 = Math.min(y0, c[i + 1]); y1 = Math.max(y1, c[i + 1]);
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
};
const area = (p: readonly number[]) => {
  let s = 0;
  for (let i = 0, n = p.length >> 1; i < n; i++) {
    const j = (i + 1) % n;
    s += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1];
  }
  return Math.abs(s) / 2;
};
const edgeAngles = (p: readonly number[], minLen: number) => {
  const out: number[] = [];
  for (let i = 0, n = p.length >> 1; i < n; i++) {
    const j = (i + 1) % n;
    const dx = p[2 * j] - p[2 * i], dy = p[2 * j + 1] - p[2 * i + 1];
    if (Math.hypot(dx, dy) >= minLen) out.push(Math.atan2(dy, dx));
  }
  return out;
};
const morphOf = (form: GenerativeForm, extra: Partial<typeof DEFAULT_TEXT_STYLE> = {}): GlyphMorph =>
  resolveGlyphMorph({ ...DEFAULT_TEXT_STYLE, generativeForm: form, ...extra });

describe('BudMax v0.5.8-a-dot is the opening form: the identity morph draws the extracted contours exactly', () => {
  it('the default style resolves to the identity morph and every one of the 95 glyphs (143 polygons) is returned bit for bit', () => {
    const m = resolveGlyphMorph(DEFAULT_TEXT_STYLE);
    expect(isIdentityMorph(m)).toBe(true);
    expect(m).toEqual(IDENTITY_MORPH);
    const glyphs = Object.values(BUDMAX_GLYPHS);
    expect(glyphs.length).toBe(95);
    expect(glyphs.reduce((n, g) => n + g.p.length, 0)).toBe(143);
    for (const g of glyphs) expect(synthesizeGlyphContours(g, m).contours).toEqual(g.p.map((c) => c.slice()));
  });

  it('the chamfer constant warps continuously: -1 collapses every 45-degree chamfer of O to a mitre, -0.5 halves it, +0.5 enlarges it', () => {
    const outer = BUDMAX_GLYPHS.O.p[0];
    const box = bbox([outer]);
    const mitred = warpChamfers(outer, -1);
    // every chamfer edge has closed onto its mitre point: the octagon covers its whole bounding box
    expect(area(mitred)).toBeCloseTo(box.w * box.h, 6);
    const legOf = (p: readonly number[]) => {
      // the first diagonal edge of the contour
      for (let i = 0, n = p.length >> 1; i < n; i++) {
        const j = (i + 1) % n;
        const dx = Math.abs(p[2 * j] - p[2 * i]), dy = Math.abs(p[2 * j + 1] - p[2 * i + 1]);
        if (dx > 0.5 && Math.abs(dx - dy) < 0.05 * dx) return dx;
      }
      return 0;
    };
    const leg = legOf(outer);
    expect(leg).toBeGreaterThan(5);
    expect(legOf(warpChamfers(outer, -0.5))).toBeCloseTo(leg * 0.5, 6);
    expect(legOf(warpChamfers(outer, 0.5))).toBeCloseTo(leg * 1.5, 6);
    expect(warpChamfers(outer, 0)).toEqual(outer.slice());
    // a true diagonal stroke is no chamfer: A, V and K keep their vertices
    for (const ch of ['A', 'V']) expect(warpChamfers(BUDMAX_GLYPHS[ch].p[0], -1)).toEqual(BUDMAX_GLYPHS[ch].p[0].slice());
  });

  it('curvature turns the straight octagonal segments into curves: quadratic blends up to 0.5, circular-arc cubics above', () => {
    const outer = BUDMAX_GLYPHS.O.p[0];
    const box = bbox([outer]);
    for (const k of [0.4, 1]) {
      const c = curveContour(outer, k);
      expect(c.length).toBeGreaterThan(outer.length * 3);
      const b = bbox([c]);
      // the curve stays inside its control polygon
      expect(b.x0).toBeGreaterThanOrEqual(box.x0 - 1e-9);
      expect(b.x1).toBeLessThanOrEqual(box.x1 + 1e-9);
      expect(b.y0).toBeGreaterThanOrEqual(box.y0 - 1e-9);
      expect(b.y1).toBeLessThanOrEqual(box.y1 + 1e-9);
      expect(area(c)).toBeLessThan(area(outer));
      // no corner sharper than a facet of the flattening
      const a = edgeAngles(c, 0);
      let maxTurn = 0;
      for (let i = 0; i < a.length; i++) {
        let d = Math.abs(a[(i + 1) % a.length] - a[i]);
        if (d > Math.PI) d = 2 * Math.PI - d;
        maxTurn = Math.max(maxTurn, d);
      }
      expect(maxTurn).toBeLessThan(k === 1 ? 0.5 : 0.8);
    }
    // a square corner at full curvature is a circular arc: every point at one radius from the centre
    const square = [0, 0, 40, 0, 40, 40, 0, 40];
    const round = curveContour(square, 1);
    const r = round.reduce((acc: number[], _, i) => (i % 2 === 0 ? [...acc, Math.hypot(round[i] - 20, round[i + 1] - 20)] : acc), []);
    expect(Math.max(...r) - Math.min(...r)).toBeLessThan(0.02);
    expect(curveContour(outer, 0)).toEqual(outer.slice());
  });

  it('an invented script rebuilds the letters on an n-fold direction lattice: every edge of E lies on the lattice', () => {
    for (const order of [3, 5, 6]) {
      const step = Math.PI / order;
      const phase = 0.11;
      for (const contour of BUDMAX_GLYPHS.E.p) {
        const snapped = snapToLattice(contour, order, phase, 1);
        expect(snapped.length).toBe(contour.length);
        for (const a of edgeAngles(snapped, 6)) {
          const off = Math.abs(((a - phase) / step) - Math.round((a - phase) / step)) * step;
          expect(off).toBeLessThan(0.06);
        }
      }
    }
    expect(snapToLattice(BUDMAX_GLYPHS.E.p[0], 6, 0, 0)).toEqual(BUDMAX_GLYPHS.E.p[0].slice());
  });

  it('a broad nib and a pointed pen redistribute stroke weight: stems thicken, bars thin, the counter of O narrows', () => {
    // nib segment along x (angle 0): strokes whose normal lies along x gain, strokes whose normal lies along y lose
    const nib: GlyphMorph = { ...IDENTITY_MORPH, nib: 1, nibAngleRad: 0 };
    const stem = bbox(BUDMAX_GLYPHS.l.p), stemNib = bbox(synthesizeGlyphContours(BUDMAX_GLYPHS.l, nib).contours);
    expect(stemNib.w).toBeGreaterThan(stem.w + 0.25 * BUDMAX_CAP_STROKE);
    const bar = bbox(BUDMAX_GLYPHS['-'].p), barNib = bbox(synthesizeGlyphContours(BUDMAX_GLYPHS['-'], nib).contours);
    expect(barNib.h).toBeLessThan(bar.h - 0.4 * BUDMAX_CAP_STROKE);
    const o = synthesizeGlyphContours(BUDMAX_GLYPHS.O, nib).contours;
    expect(bbox([o[0]]).w).toBeGreaterThan(bbox([BUDMAX_GLYPHS.O.p[0]]).w);
    expect(bbox([o[1]]).w).toBeLessThan(bbox([BUDMAX_GLYPHS.O.p[1]]).w);

    // copperplate: the stem swells and the bar becomes a hairline under half the BudMax stroke
    const pen = morphOf('copperplate');
    expect(pen.pressure).toBe(1);
    const penBar = bbox(synthesizeGlyphContours(BUDMAX_GLYPHS['-'], { ...pen, curvature: 0, chamfer: 0 }).contours);
    expect(penBar.h).toBeLessThan(0.5 * BUDMAX_CAP_STROKE);
    const penStem = bbox(synthesizeGlyphContours(BUDMAX_GLYPHS.l, { ...pen, curvature: 0, chamfer: 0 }).contours);
    expect(penStem.w).toBeGreaterThan(stem.w + 0.3 * BUDMAX_CAP_STROKE);
  });

  it('every form synthesizes every glyph into closed finite contours inside its cell, and each form differs from BudMax', () => {
    const forms: GenerativeForm[] = ['calligraphic', 'copperplate', 'architectural', 'organic', 'invented'];
    for (const form of forms) {
      const morph = morphOf(form, { scriptSeed: 0x5eed1234, symmetryOrder: 6 });
      expect(isIdentityMorph(morph)).toBe(false);
      let changed = 0;
      for (const [ch, g] of Object.entries(BUDMAX_GLYPHS)) {
        const { contours, ticks } = synthesizeGlyphContours(g, morph);
        expect(contours.length, `${form} ${ch}`).toBe(g.p.length);
        for (const c of contours) {
          expect(c.length).toBeGreaterThanOrEqual(6);
          for (const v of c) expect(Number.isFinite(v)).toBe(true);
        }
        for (const v of ticks) expect(Number.isFinite(v)).toBe(true);
        if (g.p.length > 0) {
          const b = bbox(contours);
          expect(b.x0, `${form} ${ch}`).toBeGreaterThan(-24);
          expect(b.x1, `${form} ${ch}`).toBeLessThan(g.a + 24);
          expect(b.y0, `${form} ${ch}`).toBeGreaterThan(-14);
          expect(b.y1, `${form} ${ch}`).toBeLessThan(140);
          if (stableStringify(contours) !== stableStringify(g.p)) changed++;
        }
      }
      expect(changed).toBeGreaterThan(80);
    }
    // the drafting hand overshoots at square corners
    expect(synthesizeGlyphContours(BUDMAX_GLYPHS.E, morphOf('architectural')).ticks.length).toBeGreaterThan(0);
  });

  it('an invented script is fixed by its seed: the same words give the same script, other words another; with no seed the crystal habit gives it', () => {
    const a = parseGenerativeFormDirective('invent a script of frozen lightning')!;
    const b = parseGenerativeFormDirective('invent a script of frozen lightning')!;
    const c = parseGenerativeFormDirective('invent a script for the tide')!;
    expect(a.generativeForm).toBe('invented');
    expect(a.scriptSeed).toBe(b.scriptSeed);
    expect(a.scriptSeed).not.toBe(c.scriptSeed);
    const ma = resolveGlyphMorph({ ...DEFAULT_TEXT_STYLE, ...a }), mc = resolveGlyphMorph({ ...DEFAULT_TEXT_STYLE, ...c });
    expect(glyphMorphKey(ma)).toBe(glyphMorphKey(resolveGlyphMorph({ ...DEFAULT_TEXT_STYLE, ...b })));
    expect(glyphMorphKey(ma)).not.toBe(glyphMorphKey(mc));
    expect([3, 5, 6, 7, 9, 10]).toContain(ma.lattice);
    expect(stableStringify(synthesizeGlyphContours(BUDMAX_GLYPHS.R, ma).contours)).not.toBe(stableStringify(synthesizeGlyphContours(BUDMAX_GLYPHS.R, mc).contours));
    // no seed: the lattice is the symmetry order of the live crystal habit, turned by its phase and chirality
    const habit5 = resolveGlyphMorph({ ...DEFAULT_TEXT_STYLE, generativeForm: 'invented', scriptSeed: 0, symmetryOrder: 5, phase: 0.25, chirality: 1 });
    const habit7 = resolveGlyphMorph({ ...DEFAULT_TEXT_STYLE, generativeForm: 'invented', scriptSeed: 0, symmetryOrder: 7, phase: 0.25, chirality: -1 });
    expect(habit5.lattice).toBe(5);
    expect(habit7.lattice).toBe(7);
    expect(habit5.latticePhaseRad).toBeGreaterThan(0);
    expect(habit7.latticePhaseRad).toBeLessThan(0);
  });

  it('a change of form is a morph: the blend runs from one morph to the other through few cache keys', () => {
    const from = IDENTITY_MORPH, to = morphOf('calligraphic');
    expect(blendGlyphMorph(from, to, 0)).toBe(from);
    expect(blendGlyphMorph(from, to, 1)).toBe(to);
    const mid = blendGlyphMorph(from, to, 0.5);
    expect(mid.curvature).toBeCloseTo(to.curvature / 2, 9);
    expect(mid.nib).toBeCloseTo(0.5, 9);
    const keys = new Set<string>();
    for (let i = 0; i <= 120; i++) keys.add(glyphMorphKey(blendGlyphMorph(from, to, i / 120)));
    expect(keys.size).toBeGreaterThan(8);
    expect(keys.size).toBeLessThanOrEqual(60);
    // between two lattices the amount passes through zero where the order switches
    const inv = morphOf('invented', { scriptSeed: 77 });
    const half = blendGlyphMorph(inv, { ...inv, lattice: inv.lattice === 3 ? 5 : 3 }, 0.5);
    expect(half.latticeAmount).toBe(0);
  });

  it('the compiler drives the generative layer from plain requests and leaves the world as it is', () => {
    const cases: [string, Partial<typeof DEFAULT_TEXT_STYLE>][] = [
      ['write in calligraphy', { generativeForm: 'calligraphic' }],
      ['copperplate', { generativeForm: 'copperplate' }],
      ['invent a script', { generativeForm: 'invented' }],
      ['sharper geometry', { chamferMorph: -0.7 }],
      ['budmax', { generativeForm: 'budmax', chamferMorph: 0, curvature: 0, scriptSeed: 0 }],
      ["architect's lettering", { generativeForm: 'architectural' }],
      ['living script', { generativeForm: 'organic' }],
      ['rounder letters', { curvature: 0.62 }],
    ];
    for (const [said, want] of cases) {
      const patch = parseTextStyleDirective(said);
      expect(patch, said).not.toBeNull();
      expect(patch).toMatchObject(want);
      const genome = compilePlatoPrompt(said, 'manifold', 'fluid', 'tumbler');
      expect(genome.isTextStyleOnly, said).toBe(true);
      expect(genome.law).toBe('fluid');
      expect(genome.shell).toBe('tumbler');
    }
    expect(parseTextStyleDirective('invent a script')!.scriptSeed).toBeGreaterThan(0);
    // requests that are not about letters stay what they were
    expect(parseGenerativeFormDirective('a glass of water')).toBeNull();
    expect(parseGenerativeFormDirective('sharper')).toBeNull();
    expect(compilePlatoPrompt('a glass of water', 'stillness').isTextStyleOnly).toBe(false);
    expect(parseTextStyleDirective('blueprint typography')?.texture).toBe('blueprint');
  });
});

describe('every typed or spoken character unfolds from its own birth', () => {
  it('typing at the end keeps every earlier birth; backspace keeps the prefix; submit resets', () => {
    let r = reconcileCharBirths([], [], 'p', 1000);
    expect(r.births).toEqual([1000]);
    r = reconcileCharBirths(r.chars, r.births, 'pl', 1100);
    r = reconcileCharBirths(r.chars, r.births, 'pla', 1180);
    expect(r.births).toEqual([1000, 1100, 1180]);
    r = reconcileCharBirths(r.chars, r.births, 'pl', 1300);
    expect(r.births).toEqual([1000, 1100]);
    r = reconcileCharBirths(r.chars, r.births, 'plx', 1400);
    expect(r.births).toEqual([1000, 1100, 1400]);
    r = reconcileCharBirths(r.chars, r.births, '', 1500);
    expect(r).toEqual({ chars: [], births: [] });
  });

  it('an edit in the middle keeps the prefix and the suffix; a spoken word lands as one short wave; births are per code point', () => {
    const start = reconcileCharBirths([], [], 'water', 0, 0);
    const edited = reconcileCharBirths(start.chars, [10, 20, 30, 40, 50], 'waXter', 900);
    expect(edited.births).toEqual([10, 20, 900, 30, 40, 50]);
    // interim speech results replace the buffer with a longer transcript
    const said = reconcileCharBirths(['a', ' '], [5, 6], 'a glass', 2000, 16);
    expect(said.births.slice(0, 2)).toEqual([5, 6]);
    expect(said.births.slice(2)).toEqual([2000, 2016, 2032, 2048, 2064]);
    // a long paste never takes more than 220 ms to start its last character
    const paste = reconcileCharBirths([], [], 'x'.repeat(200), 3000, 16);
    expect(paste.births[199] - 3000).toBeLessThanOrEqual(220 + 1e-9);
    // an astral character is one character with one birth
    const astral = reconcileCharBirths([], [], 'a\u{1F30A}b', 100, 0);
    expect(astral.chars).toEqual(['a', '\u{1F30A}', 'b']);
    expect(astral.births.length).toBe(3);
  });

  it('the innerface keeps bufferCharBornMs, routes every buffer change through it and draws the live buffer with it', () => {
    expect(spaceSrc).toContain('bufferCharBornMs: [] as number[]');
    expect(spaceSrc).toContain('charBornMs: state.bufferCharBornMs');
    // the only assignment to the live buffer is inside setLiveBuffer
    expect(spaceSrc.match(/state\.buffer = /g)?.length).toBe(1);
    expect(spaceSrc.match(/setLiveBuffer\(/g)?.length).toBe(8); // typing, composition, speech, spoken commit, submit, two clears
    expect(spaceCssSrc).toContain("font-family: 'BudMax', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;");
    // the selectable mirror is set at the drawn grid scale once the web font answers with BudMax's advances
    const unitsPerEm = 1024;
    const budmax = (text: string) => (BUDMAX_GLYPHS[text].a / unitsPerEm) * 1000;
    expect(calibrateBudMaxUnitsPerEm(budmax, 1000)).toBeCloseTo(unitsPerEm, 6);
    expect(calibrateBudMaxUnitsPerEm(() => 602, 1000)).toBeNull(); // a monospace fallback is not BudMax
  });
});

describe("Plato's arrival: one voluntary moment, read off the live state", () => {
  const amps = (dominant: number) => Array.from({ length: 32 }, (_, k) => (k === dominant ? 0.9 : 0.3 + 0.01 * k));
  const phases = (spread: number) => Array.from({ length: 32 }, (_, k) => Math.sin(k * 1.7) * spread);
  const base = (over: Partial<ArrivalInput> = {}): ArrivalInput => ({
    sophia: { tickHeight: 515, progress: 0.4, saturated: false, toriTotal: 12 },
    amplitudes: amps(4),
    phases: phases(1.2),
    reflexive: { nu: { equalBranchBalance: 0.9999, observedEnergy: 1.0987 }, z: { epoch: 433, operators: 350, execVerified: 296, domains: 40, twinningEdges: 900 } },
    nowMs: 1_797_000_000_000,
    habitPhase: 0.3,
    lineChars: 43,
    ...over,
  });

  it('is a pure function of Sophia, The One and the crystal, and introduces Plato in one or two lines that fit the surface', () => {
    const plan = composeArrival(base());
    expect(composeArrival(base())).toEqual(plan);
    expect(plan.lines.length).toBe(2);
    expect(plan.lines[0]).toMatch(/Plato/);
    expect(plan.text).toBe(plan.lines.join('\n'));
    for (const wide of [true, false]) {
      for (let i = 0; i < 400; i++) {
        const p = composeArrival(base({ nowMs: 1_797_000_000_000 + i * 7919_000, habitPhase: (i * 0.137) % 1, amplitudes: amps(i % 32), lineChars: wide ? 43 : 30, sophia: { tickHeight: 500 + i, progress: (i % 10) / 10, saturated: i % 9 === 0, toriTotal: 12 } }));
        expect(p.lines[0]).toMatch(/Plato/);
        for (const line of p.lines) expect(line.length, line).toBeLessThanOrEqual(wide ? 42 : 28);
      }
    }
  });

  it('chooses among the three demonstrations by phase, and its words change with the live state', () => {
    const demos = new Set<string>();
    const texts = new Set<string>();
    for (let i = 0; i < 720; i++) {
      const p = composeArrival(base({ nowMs: 1_797_000_000_000 + i * 61_000, habitPhase: (i * 0.0731) % 1, amplitudes: amps((i * 5) % 32), sophia: { tickHeight: 515 + (i % 40), progress: 0.4, saturated: false, toriTotal: 12 } }));
      demos.add(p.demonstration);
      texts.add(p.text);
      expect(p.arcs[0] + p.arcs[1] + p.arcs[2]).toBeCloseTo(1, 9);
    }
    expect([...demos].sort()).toEqual(['cutaway', 'manifold', 'meniscus']);
    expect(texts.size).toBeGreaterThanOrEqual(24);
    // Sophia's phase alone moves the choice: the same spectrum and crystal, another minute of her cycle
    const byMinute = new Set(Array.from({ length: 12 }, (_, m) => composeArrival(base({ nowMs: 1_797_000_000_000 + m * 60_000 })).demonstration));
    expect(byMinute.size).toBe(3); // one full cycle of twelve minutes passes through all three arcs
    // the spectrum widens the arc of its own demonstration: a spectrum held in the low modes favours water
    const low = Array.from({ length: 32 }, (_, k) => (k < 10 ? 1 : 0.02));
    expect(composeArrival(base({ amplitudes: low })).arcs[0]).toBeGreaterThan(composeArrival(base({ amplitudes: amps(30) })).arcs[0]);
    // one turn states the crystal as it stands
    const figures = [...texts].filter((t) => /296 tested programs/.test(t));
    expect(figures.length).toBeGreaterThan(0);
  });

  it('reads Sophia and the spectrum the way it says: the tick phase moves within the minute, the descriptor finds the dominant mode', () => {
    const s = { tickHeight: 515, progress: 0, saturated: false, toriTotal: 12 };
    const a = sophiaTickPhase(s, 0), b = sophiaTickPhase(s, 30_000);
    expect(b - a).toBeCloseTo(0.5 / 12, 9);
    expect((sophiaTickPhase({ ...s, tickHeight: 516 }, 0) - a + 1) % 1).toBeCloseTo(1 / 12, 9);
    expect((sophiaTickPhase(s, 60_000) - a + 1) % 1).toBeCloseTo(1 / 12, 9); // the next minute is the next torus
    expect(sophiaTickPhase(null, 123_456)).toBeGreaterThanOrEqual(0);
    const d = spectralDescriptor(amps(17), new Array(32).fill(0));
    expect(d.dominantMode).toBe(17);
    expect(d.coherence).toBeCloseTo(1, 9);
    expect(spectralDescriptor(new Array(32).fill(0), new Array(32).fill(0)).coherence).toBe(0);
  });

  it('carries no stock phrases, and leaves at the first key, word or touch', () => {
    const banned = /\b(welcome|hello there|how can i help|assistant|ai model|language model|journey|unlock|unleash|seamless|magic|delve|explore the|dive in|let's get started|i'm here to)\b/i;
    for (let i = 0; i < 300; i++) {
      const p = composeArrival(base({ nowMs: i * 3_333_000, habitPhase: (i * 0.31) % 1, amplitudes: amps(i % 32), lineChars: i % 2 ? 43 : 30 }));
      expect(p.text).not.toMatch(banned);
      expect(p.text).not.toMatch(/!/);
    }
    expect(arrivalSrc).not.toMatch(/document\.|window\./);
    // the innerface yields in every first-interaction handler, before anything else is decided
    for (const handler of ['const onWinKeyDown = (e: KeyboardEvent) => {', 'const onPointerDown = (e: PointerEvent) => {', 'rec.onresult = (ev) => {', 'const onInput = () => {', 'const onCompStart = () => {']) {
      const at = spaceSrc.indexOf(handler);
      expect(at, handler).toBeGreaterThan(0);
      expect(spaceSrc.slice(at, at + 220)).toContain('yieldArrival();');
    }
    const y = spaceSrc.slice(spaceSrc.indexOf('const yieldArrival = () => {'), spaceSrc.indexOf('const beginArrival = () => {'));
    expect(y).toContain('state.interacted = true;');
    expect(y).toContain('state.phrases = state.phrases.filter((ph) => ph.id !== a.phraseId);');
    expect(y).toContain('window.clearTimeout(t)');
    // an arrival begins only before any interaction, once per load, and adds no element to the page
    const b = spaceSrc.slice(spaceSrc.indexOf('const beginArrival = () => {'), spaceSrc.indexOf('const syncSelectableTextMirrors'));
    expect(b).toContain('state.interacted || state.arrived');
    expect(b).not.toMatch(/createElement|innerHTML|appendChild/);
    for (const tag of ['<label', '<nav', '<header', '<footer', '<p>']) expect(spaceSrc.toLowerCase()).not.toContain(tag);
    expect((spaceSrc.toLowerCase().match(/<button\b/g) || []).length).toBe(2);
    expect(spaceSrc).toContain('data-control="keyboard-toggle"');
    expect(spaceSrc).toContain('data-control="mic-mute"');
  });

  it('settles line 2 directly from a live crystal operator lawLine when the Cycle 90 crystal is supplied', () => {
    const identity = unpackIdentityCrystal(new Uint8Array(crystalBytes));
    expect(identity).not.toBeNull();
    const withLaws = (identity!.crystal?.operators ?? []).filter((op) => typeof op.lawLine === 'string' && op.lawLine.length >= 8);
    expect(withLaws.length).toBeGreaterThanOrEqual(30);
    const settledLaws = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const p = composeArrival(base({
        crystal: identity!.crystal,
        nowMs: 1_797_000_000_000 + i * 67_000,
        habitPhase: (i * 0.173) % 1,
        amplitudes: amps(i % 32),
        lineChars: 44,
      }));
      if (p.excitedOperatorId) {
        settledLaws.add(p.lines[1]);
        expect(p.lines[1].length).toBeLessThanOrEqual(42);
      }
    }
    expect(settledLaws.size).toBeGreaterThanOrEqual(8);
  });
});

describe('web vessel: the upstream canonical crystal, read by digest, with nothing personal kept', () => {
  const manifestText = read('public/dwelling/canonical.json').toString('utf8');
  const serve = (opts: { manifest?: string | null; first?: Uint8Array; then?: Uint8Array } = {}) => {
    const calls: { url: string; cache?: string }[] = [];
    let crystalReads = 0;
    const fetchImpl = async (url: string, init?: RequestInit) => {
      calls.push({ url, cache: init?.cache });
      if (url === '/dwelling/canonical.json') {
        return opts.manifest === null ? new Response('offline', { status: 503 }) : new Response(opts.manifest ?? manifestText, { status: 200 });
      }
      if (url.startsWith('/dwelling/founding-crystal.mcry')) {
        const body = crystalReads++ === 0 ? opts.first ?? crystalBytes : opts.then ?? crystalBytes;
        return new Response(body.slice().buffer, { status: 200 });
      }
      return new Response('not found', { status: 404 });
    };
    return { fetchImpl, calls };
  };

  it('the committed release descriptor and operator catalog describe the committed image', () => {
    const sha256 = createHash('sha256').update(crystalBytes).digest('hex');
    expect(isCanonicalCrystalRelease(manifest)).toBe(true);
    expect(manifest.sha256).toBe(sha256);
    expect(manifest.bytes).toBe(crystalBytes.byteLength);
    expect(CANONICAL_SHA256).toBe(sha256);
    expect(CANONICAL_RELEASE).toBe(manifest.release);
    const identity = unpackIdentityCrystal(crystalBytes)!;
    const ops = identity.crystal!.operators;
    expect(ops.length).toBe(manifest.operators);
    expect(CANONICAL_OPERATOR_COUNT).toBe(ops.length);
    expect([...CANONICAL_OPERATOR_HASHES]).toEqual([...new Set(ops.map((op) => fnv1a32(op.id)))].sort((a, b) => a - b));
  });

  it('boots from the release descriptor and the image under its digest, and from nothing a browser stored', async () => {
    const { fetchImpl, calls } = serve();
    const got = await loadCanonicalCrystal(fetchImpl);
    expect(got).not.toBeNull();
    expect(got!.release!.release).toBe(manifest.release);
    expect(got!.sha256).toBe(manifest.sha256);
    expect(got!.identity.crystal!.operators.length).toBe(manifest.operators);
    expect(calls[0]).toEqual({ url: '/dwelling/canonical.json', cache: 'no-store' });
    expect(calls[1]).toEqual({ url: `/dwelling/founding-crystal.mcry?d=${manifest.sha256}`, cache: 'no-cache' });
    expect(calls.length).toBe(2);
    // the innerface boots through this path only
    expect(spaceSrc).not.toContain('localStorage.setItem');
    expect(spaceSrc).not.toContain('localStorage.getItem');
    expect(spaceSrc).not.toContain("'/api/dwelling/identity'");
    expect(spaceSrc).toContain('retireLegacyBrowserTiers()');
  });

  it('negative_control: a stale cached image is not accepted; the image is read again past the cache', async () => {
    // an older crystal of the same length cannot exist under this digest: flip one carrier byte
    const stale = crystalBytes.slice();
    stale[4096] ^= 0x01;
    const { fetchImpl, calls } = serve({ first: stale });
    const got = await loadCanonicalCrystal(fetchImpl);
    expect(got!.sha256).toBe(manifest.sha256);
    expect(calls.map((c) => c.cache)).toEqual(['no-store', 'no-cache', 'reload']);
    expect(calls[2].url).toContain('fresh=1');

    // every copy altered: nothing is accepted (the altered image does not pass its own seal either)
    const none = await loadCanonicalCrystal(serve({ first: stale, then: stale }).fetchImpl);
    expect(none).toBeNull();

    // a truncated image, a wrong size
    const cut = await loadCanonicalCrystal(serve({ first: crystalBytes.slice(0, 1000), then: crystalBytes.slice(0, 1000) }).fetchImpl);
    expect(cut).toBeNull();
  });

  it('offline with no descriptor, the image alone is accepted on its own seal', async () => {
    const got = await loadCanonicalCrystal(serve({ manifest: null }).fetchImpl);
    expect(got!.release).toBeNull();
    expect(got!.sha256).toBe(manifest.sha256);
    const garbled = await loadCanonicalCrystal(serve({ manifest: '{"schema":"other"}' }).fetchImpl);
    expect(garbled!.release).toBeNull();
  });

  it('a vessel that does not say what it is keeps and sends nothing', async () => {
    const none = { kind: 'collective-web', absorb: null, overlay: null };
    expect(await discoverVessel(async () => new Response('nope', { status: 404 }))).toEqual(none);
    expect(await discoverVessel(async () => { throw new Error('offline'); })).toEqual(none);
    expect(await discoverVessel(async () => new Response(JSON.stringify({ schema: 'plato.vessel.v1', kind: 'collective-web', absorb: 'https://elsewhere.example/collect' })))).toEqual(none);
    expect(await discoverVessel(async () => new Response(JSON.stringify({ schema: 'plato.vessel.v1', kind: 'collective-web', absorb: '/api/dwelling/absorb' })))).toEqual({ kind: 'collective-web', absorb: '/api/dwelling/absorb', overlay: null });
    expect(await discoverVessel(async () => new Response(JSON.stringify({ schema: 'plato.vessel.v1', kind: 'sovereign-local', overlay: '/api/dwelling/overlay', absorb: '/api/dwelling/absorb' })))).toEqual({ kind: 'sovereign-local', absorb: null, overlay: '/api/dwelling/overlay' });
  });

  it('the one record a browser keeps is a session record: a salt and the look of the text, under 2 KB', () => {
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
    expect(loadSession(storage)).toBeNull();
    expect(saveSession(storage, { v: 2, salt: '0123456789abcdef', style: { generativeForm: 'calligraphic', chamferMorph: 0.2 }, quality: 'hd' })).toBe(true);
    expect([...mem.keys()]).toEqual([SESSION_KEY]);
    expect(mem.get(SESSION_KEY)!.length).toBeLessThan(200);
    expect(loadSession(storage)).toEqual({ v: 2, salt: '0123456789abcdef', style: { generativeForm: 'calligraphic', chamferMorph: 0.2 }, quality: 'hd' });
    // a record over the bound is not written; an oversized or foreign record is not read
    expect(saveSession(storage, { v: 2, salt: '0123456789abcdef', style: { blob: 'x'.repeat(SESSION_MAX_BYTES) } })).toBe(false);
    mem.set(SESSION_KEY, JSON.stringify({ v: 2, salt: 'not-a-salt' }));
    expect(loadSession(storage)).toBeNull();
    mem.set(SESSION_KEY, 'x'.repeat(SESSION_MAX_BYTES + 1));
    expect(loadSession(storage)).toBeNull();
  });

  it('the service worker answers the canonical image from its precache only for the digest it was built with', () => {
    expect(swSrc).toContain("const CANONICAL_CRYSTAL_SHA256 = 'dev'; /*__AQ_CANONICAL_SHA256__*/");
    expect(swSrc).toContain('wanted === CANONICAL_CRYSTAL_SHA256');
    expect(swSrc).toContain("cache: 'no-store'");
    expect(swSrc).toContain('handleCanonicalManifest');
    const inject = read('scripts/inject-sw-precache.mjs').toString('utf8');
    expect(inject).toContain('__AQ_CANONICAL_SHA256__');
    expect(inject).toContain('does not describe dwelling/founding-crystal.mcry');
  });

  it('the web identity is the canonical crystal composed with a session salt: every canonical record, nothing else', () => {
    const base = unpackIdentityCrystal(crystalBytes)!;
    const overlay = createSovereignOverlay('0123456789abcdef', '2026-12-14T00:00:00.000Z');
    const a = composeSovereignIdentity(base, overlay);
    expect(a.personalRecords + a.appliedRevisions + a.displacedRevisions + a.withheld).toBe(0);
    expect(a.identity.pathways.map((p) => p.id)).toEqual(base.pathways.map((p) => p.id));
    expect(a.identity.crystal!.operators.map((o) => o.id)).toEqual(base.crystal!.operators.map((o) => o.id));
    expect(a.identity.crystal!.personalSaltHex).toBe('0123456789abcdef');
    expect(a.identity.epoch).toBe(base.epoch);
    // the same pair composes to the same seal; another salt is another vessel over the same crystal
    expect(composeSovereignIdentity(base, overlay).identity.vaultSealHex).toBe(a.identity.vaultSealHex);
    const other = composeSovereignIdentity(base, createSovereignOverlay('fedcba9876543210', '2026-12-14T00:00:00.000Z')).identity;
    expect(other.vaultSealHex).not.toBe(a.identity.vaultSealHex);
    // what a visit adds is an overlay of its own records; the canonical records never enter it
    const trained = selfTrainPathwayN5(a.identity, 'a quiet standing wave in a brass bowl', '', 'self_train', undefined, 32);
    const grown = extractSovereignOverlay(trained.identity, base);
    expect(grown.records.filter((r) => r.kind === 'pathway').map((r) => r.id)).toContain(trained.pathway.id);
    expect(grown.records.every((r) => r.revises !== null || !base.pathways.some((p) => p.id === r.id))).toBe(true);
    expect(grown.records.length).toBeLessThan(12);
    // release ordering: only a newer release replaces the held one
    const next = { ...manifest, release: manifest.release + 1, sha256: 'a'.repeat(64) };
    expect(selectCanonicalBase(manifest, next).verdict).toBe('adopt_candidate');
    expect(selectCanonicalBase(next, manifest).verdict).toBe('keep_current');
    expect(selectCanonicalBase(manifest, { ...manifest, sha256: 'b'.repeat(64) }).verdict).toBe('state_mismatch');
  });
});

// ── a D1 stand-in that records every statement and every bound value ─────────
function makeFakeD1(stored: Record<string, unknown>[] = []) {
  const absorption = new Map<string, { canonical: string; kind: string; key: string; weight: number; day: string }>();
  const statements: { sql: string; params: unknown[] }[] = [];
  const exec = (sql: string, params: unknown[]) => {
    statements.push({ sql, params });
    if (/INSERT INTO dwelling_absorption/.test(sql)) {
      const [canonical, kind, key, weight, day] = params as [string, string, string, number, string];
      const id = `${canonical}|${kind}|${key}`;
      const held = absorption.get(id);
      absorption.set(id, { canonical, kind, key, weight: (held?.weight ?? 0) + weight, day });
    }
  };
  const query = (sql: string, params: unknown[]): Record<string, unknown>[] => {
    statements.push({ sql, params });
    if (/FROM dwelling_absorption/.test(sql) && /kind = 'meta'/.test(sql)) {
      const row = absorption.get(`${params[0]}|meta|${params[1]}`);
      return row ? [{ weight: row.weight }] : [];
    }
    if (/FROM dwelling_absorption/.test(sql)) return [...absorption.values()].filter((r) => r.canonical === params[0] && r.kind !== 'meta').sort((a, b) => b.weight - a.weight);
    if (/FROM dwelling_entrants/.test(sql)) return stored;
    return [];
  };
  const stmt = (sql: string, params: unknown[] = []): Record<string, unknown> => ({
    sql,
    params,
    bind: (...p: unknown[]) => stmt(sql, p),
    run: async () => { exec(sql, params); return { success: true }; },
    first: async () => query(sql, params)[0] ?? null,
    all: async () => ({ results: query(sql, params) }),
  });
  const db = {
    prepare: (sql: string) => stmt(sql),
    batch: async (list: { sql: string; params: unknown[] }[]) => { for (const s of list) exec(s.sql, s.params); return list.map(() => ({ success: true })); },
  };
  return { db: db as unknown as D1Database, absorption, statements };
}

const envWith = (db?: D1Database): Env => ({ APP_ORIGIN: ORIGIN, ACCOUNT_ORIGIN: 'https://' + 'account.aquariuslab.org', COOKIE_DOMAIN: '.aquariuslab.org', COOKIE_SECURE: 'true', ...(db ? { DB: db } : {}) } as Env);
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(new URL(path, ORIGIN), { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const hex8 = (n: number) => n.toString(16).padStart(8, '0');

describe('POST /api/dwelling/absorb: anonymous structural gains, counted over closed vocabularies', () => {
  const canonical = CANONICAL_SHA256.slice(0, 12);
  const good = () => ({
    schema: ABSORB_SCHEMA,
    canonical,
    operatorHits: [[hex8(CANONICAL_OPERATOR_HASHES[0]), 2], [hex8(CANONICAL_OPERATOR_HASHES[7]), 1]],
    facets: [['program', '3fa', 1], ['field', '0c1', 2]],
    controller: { deepen: 0, retry: 0, split: 3, stop: 2 },
  });

  it('the vessel says what it is and what it stores', async () => {
    const res = await handleComputerRequest(new Request(new URL('/api/dwelling/vessel', ORIGIN)), envWith());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      schema: 'plato.vessel.v1',
      kind: 'collective-web',
      absorb: '/api/dwelling/absorb',
      overlay: null,
      canonical: { release: CANONICAL_RELEASE, sha256: CANONICAL_SHA256 },
      stores: { ipAddress: false, location: false, transcript: false, profile: false },
    });
  });

  it('folds verified operator hits, facet cells and controller counts into saturating weights', async () => {
    const d1 = makeFakeD1();
    const env = envWith(d1.db);
    const first = await handleComputerRequest(post('/api/dwelling/absorb', good()), env);
    expect(first.status).toBe(200);
    const receipt = (await first.json()) as Record<string, unknown>;
    expect(receipt).toMatchObject({ ok: true, absorbed: { operatorHits: 2, facets: 2, controller: 2 }, rejected: 0, persisted: true, stores: { ipAddress: false, location: false, transcript: false, profile: false } });
    await handleComputerRequest(post('/api/dwelling/absorb', good()), env);
    const rows = [...d1.absorption.values()];
    expect(rows.find((r) => r.kind === 'operator' && r.key === hex8(CANONICAL_OPERATOR_HASHES[0]))!.weight).toBe(4);
    expect(rows.find((r) => r.kind === 'facet' && r.key === 'field:0c1')!.weight).toBe(4);
    expect(rows.find((r) => r.kind === 'controller' && r.key === 'split')!.weight).toBe(6);
    expect(rows.find((r) => r.kind === 'meta')!.weight).toBe(2);
    expect(rows.every((r) => r.canonical === canonical && /^\d{4}-\d{2}-\d{2}$/.test(r.day))).toBe(true);

    const summary = (await (await handleComputerRequest(new Request(new URL('/api/dwelling/absorb', ORIGIN)), env)).json()) as { operators: { distinct: number; weight: number }; facets: { byProjection: Record<string, number> }; controller: Record<string, number> };
    expect(summary.operators).toMatchObject({ distinct: 2, weight: 6 });
    expect(summary.facets.byProjection).toEqual({ field: 4, program: 2 });
    expect(summary.controller).toEqual({ deepen: 0, retry: 0, split: 6, stop: 4 });
  });

  it('negative_control: no address, location, text or identifier of a visit reaches storage, whatever the request carries', async () => {
    const d1 = makeFakeD1();
    const marks = ['203.0.113.77', '2001:db8::77', 'Reykjavik', 'country-mark-ZQ', '64.1466', 'visitor-cookie-9f2', 'Mozilla/5.0 (TestAgent)', 'https://referrer.example/page'];
    const res = await handleComputerRequest(
      post('/api/dwelling/absorb', good(), {
        'cf-connecting-ip': marks[0], 'x-forwarded-for': `${marks[0]}, ${marks[1]}`, 'x-real-ip': marks[1], 'cf-ipcity': marks[2], 'cf-ipcountry': marks[3],
        'cf-iplatitude': marks[4], cookie: `aq_session=${marks[5]}`, 'user-agent': marks[6], referer: marks[7],
      }),
      envWith(d1.db)
    );
    expect(res.status).toBe(200);
    const everything = JSON.stringify(d1.statements) + JSON.stringify([...d1.absorption.values()]) + JSON.stringify(await res.json());
    for (const m of marks) expect(everything).not.toContain(m);
    // the table has five columns and none of them can hold a person
    const create = d1.statements.find((s) => /CREATE TABLE IF NOT EXISTS dwelling_absorption/.test(s.sql))!.sql;
    expect(create.match(/^\s+(\w+) (TEXT|INTEGER)/gm)!.map((c) => c.trim().split(' ')[0])).toEqual(['canonical', 'kind', 'key', 'weight', 'day']);
    expect(read('migrations/0005_dwelling_absorption.sql').toString('utf8')).toContain('PRIMARY KEY (canonical, kind, key)');
    // every bound value is a canonical prefix, a closed-vocabulary key, a small count or a day
    for (const s of d1.statements.filter((x) => /INSERT INTO dwelling_absorption/.test(x.sql))) {
      const [c, kind, key, weight, day] = s.params as [string, string, string, number, string];
      expect(c).toBe(canonical);
      expect(['operator', 'facet', 'controller', 'meta']).toContain(kind);
      expect(key).toMatch(/^([0-9a-f]{8}|(program|field|vessel|correspondence):[0-9a-f]{3}|deepen|retry|split|stop|requests:\d{4}-\d{2}-\d{2})$/);
      expect(weight).toBeGreaterThanOrEqual(1);
      expect(weight).toBeLessThanOrEqual(ABSORB_LIMITS.controller);
      expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('negative_control: a payload with any field outside the schema is refused whole, so words have no way in', async () => {
    const d1 = makeFakeD1();
    const env = envWith(d1.db);
    for (const extra of [{ utterance: 'what I said to the glass' }, { text: 'x' }, { name: 'visitor' }, { session: 'abc' }, { gesture: { x: 0.5 } }]) {
      const res = await handleComputerRequest(post('/api/dwelling/absorb', { ...good(), ...extra }), env);
      expect(res.status).toBe(400);
      expect(((await res.json()) as { error: string }).error).toBe('unknown_field');
    }
    const nested = await handleComputerRequest(post('/api/dwelling/absorb', { ...good(), controller: { split: 1, note: 'hello' } }), env);
    expect(nested.status).toBe(400);
    expect(d1.absorption.size).toBe(0);
    expect(d1.statements.filter((s) => /INSERT/.test(s.sql)).length).toBe(0);
  });

  it('negative_control: keys outside the canonical vocabulary are dropped and counted; malformed requests are refused', async () => {
    const d1 = makeFakeD1();
    const env = envWith(d1.db);
    let notCanonical = 0x12345678;
    while (CANONICAL_OPERATOR_HASHES.includes(notCanonical)) notCanonical++;
    const mixed = { ...good(), operatorHits: [[hex8(CANONICAL_OPERATOR_HASHES[3]), 1], [hex8(notCanonical), 5], ['hello world', 1], [hex8(CANONICAL_OPERATOR_HASHES[3]), 1], [hex8(CANONICAL_OPERATOR_HASHES[4]), 9999]], facets: [['program', 'zzz', 1], ['secret', '001', 1], ['vessel', '0aa', 1]] };
    const r = (await (await handleComputerRequest(post('/api/dwelling/absorb', mixed), env)).json()) as { absorbed: Record<string, number>; rejected: number };
    expect(r.absorbed).toEqual({ operatorHits: 1, facets: 1, controller: 2 });
    expect(r.rejected).toBe(6);
    expect([...d1.absorption.values()].filter((x) => x.kind === 'operator').map((x) => x.key)).toEqual([hex8(CANONICAL_OPERATOR_HASHES[3])]);

    expect((await handleComputerRequest(post('/api/dwelling/absorb', 'not json'), env)).status).toBe(400);
    expect((await handleComputerRequest(post('/api/dwelling/absorb', { ...good(), schema: 'other' }), env)).status).toBe(400);
    expect((await handleComputerRequest(post('/api/dwelling/absorb', { ...good(), canonical: 'f'.repeat(12) }), env)).status).toBe(409);
    expect((await handleComputerRequest(post('/api/dwelling/absorb', { ...good(), operatorHits: Array.from({ length: ABSORB_LIMITS.operatorHits + 1 }, () => [hex8(CANONICAL_OPERATOR_HASHES[0]), 1]) }), env)).status).toBe(400);
    const big = JSON.stringify({ ...good(), facets: [] }).replace('"facets":[]', `"facets":[${' '.repeat(ABSORB_MAX_BODY_BYTES)}]`);
    expect((await handleComputerRequest(post('/api/dwelling/absorb', big), env)).status).toBe(413);
    expect(parseAbsorbPayload(null)).toEqual({ error: 'payload_not_an_object' });
    expect(parseAbsorbPayload([])).toEqual({ error: 'payload_not_an_object' });
  });

  it('what the innerface gathers during a visit is exactly such a payload', async () => {
    const base = unpackIdentityCrystal(crystalBytes)!;
    const verified = base.crystal!.operators.filter((op) => op.execVerified).slice(0, 5).map((op) => op.id);
    const ledger = new AbsorptionLedger(CANONICAL_SHA256);
    expect(ledger.drain()).toBeNull();
    ledger.noteResolution({ projection: 'program', hilbertCell: hilbertCellOf('fast fourier transform of a real signal'), verifiedOperatorIds: verified, clauses: 3 });
    ledger.noteResolution({ projection: 'program', hilbertCell: hilbertCellOf('fast fourier transform of a real signal'), verifiedOperatorIds: verified.slice(0, 2), clauses: 1 });
    ledger.noteResolution({ projection: 'correspondence', hilbertCell: hilbertCellOf('who are you'), verifiedOperatorIds: [], clauses: 1 });
    const payload = ledger.drain()!;
    expect(ledger.empty).toBe(true);
    expect(payload.controller).toEqual({ deepen: 0, retry: 0, split: 2, stop: 3 });
    expect(JSON.stringify(payload)).not.toMatch(/fourier|who are you/);
    const fold = parseAbsorbPayload(payload);
    expect('error' in fold).toBe(false);
    if (!('error' in fold)) {
      expect(fold.rejected).toBe(0);
      expect(fold.operator.length).toBe(5);
      expect(fold.facet.length).toBe(2);
    }
    const d1 = makeFakeD1();
    const res = await handleComputerRequest(post('/api/dwelling/absorb', payload), envWith(d1.db));
    expect(((await res.json()) as { persisted: boolean }).persisted).toBe(true);
    // the innerface sends it only on the collective vessel, and only through the ledger
    expect(spaceSrc).toContain("if (vessel.absorb) state.absorption = new AbsorptionLedger(canonical.sha256);");
    expect(spaceSrc).toContain('navigator.sendBeacon(url');
  });
});

describe('a visitor\'s words are composed and answered, never stored', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('an entry of the innerface lineage is always a rehearsal: nothing is inserted, whatever the request asks', async () => {
    const d1 = makeFakeD1();
    const res = await handleComputerRequest(post('/api/dwelling/enter', { name: 'visitor', lineage: INNERFACE_LINEAGE, language: 'en', utterance: 'the words of a visitor', speculative: false }), envWith(d1.db));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { persisted: boolean; trialTheOne?: { amplitudes: number[] }; theOne?: unknown };
    expect(body.persisted).toBe(false);
    expect(body.trialTheOne!.amplitudes.length).toBe(32);
    expect(d1.statements.filter((s) => /INSERT INTO dwelling_entrants/.test(s.sql)).length).toBe(0);
    expect(JSON.stringify(d1.statements)).not.toContain('the words of a visitor');
    // an entrant that comes through the API under its own lineage is still inscribed
    const api = await handleComputerRequest(post('/api/dwelling/enter', { name: 'a-model', lineage: 'open', utterance: 'an inscription made on purpose' }), envWith(d1.db));
    expect(((await api.json()) as { persisted: boolean }).persisted).toBe(true);
    expect(d1.statements.filter((s) => /INSERT INTO dwelling_entrants/.test(s.sql)).length).toBe(1);
  });

  it('the ledger no longer gives out the words of innerface entries that earlier builds stored; founding inscriptions stay', async () => {
    const rehearsal = (await (await handleComputerRequest(post('/api/dwelling/enter', { name: 'visitor', lineage: INNERFACE_LINEAGE, utterance: 'words stored by an earlier build' }), envWith())).json()) as { entry: Record<string, unknown> };
    const e = rehearsal.entry as { id: string; epoch: number; enteredAtUtc: string; name: string; language: string; utterance: string; wheel256B64: string; wheelSha256: string; amplitudes: number[]; phases: number[]; hwm1: unknown; daat: unknown };
    const row = (lineage: string, utterance: string, n: number) => ({
      ordinal: n, id: `${e.id}-${n}`, epoch: e.epoch + n, entered_at_utc: e.enteredAtUtc, name: e.name, lineage, language: e.language, utterance,
      wheel256_b64: e.wheel256B64, wheel_sha256: `${e.wheelSha256}${n}`, amplitudes_json: JSON.stringify(e.amplitudes), phases_json: JSON.stringify(e.phases),
      hwm1_json: JSON.stringify(e.hwm1), daat_json: JSON.stringify(e.daat), resonance_json: null,
    });
    const d1 = makeFakeD1([row(INNERFACE_LINEAGE, 'words stored by an earlier build', 1), row('open', 'an inscription made on purpose', 2)]);
    const ledger = (await (await handleComputerRequest(new Request(new URL('/api/dwelling', ORIGIN)), envWith(d1.db))).json()) as { entrants: { lineage: string; utterance: string; amplitudes: number[] }[]; theOne: { entrantCount: number } };
    expect(ledger.entrants.length).toBe(5);
    expect(ledger.theOne.entrantCount).toBe(5);
    const innerface = ledger.entrants.filter((x) => x.lineage === INNERFACE_LINEAGE);
    expect(innerface.length).toBe(1);
    expect(innerface[0].utterance).toBe('');
    expect(innerface[0].amplitudes.length).toBe(32);
    expect(JSON.stringify(ledger)).not.toContain('words stored by an earlier build');
    expect(ledger.entrants.find((x) => x.lineage === 'open')!.utterance).toBe('an inscription made on purpose');
    expect(ledger.entrants.slice(0, 3).every((x) => x.utterance.length > 20)).toBe(true);
  });

  it('a topic sent to learn is answered and kept nowhere unless an API caller asks; the innerface cannot ask', async () => {
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 404 }));
    const d1 = makeFakeD1();
    const env = envWith(d1.db);
    const plain = (await (await handleComputerRequest(post('/api/dwelling/learn', { topic: 'a topic a visitor typed', prompt: 'a topic a visitor typed' }), env)).json()) as { ok: boolean; persisted: boolean; pathway: { name: string } };
    expect(plain.ok).toBe(true);
    expect(plain.persisted).toBe(false);
    expect(plain.pathway.name.length).toBeGreaterThan(0);
    const innerface = (await (await handleComputerRequest(post('/api/dwelling/learn', { topic: 'a topic a visitor typed', lineage: INNERFACE_LINEAGE, persist: true }), env)).json()) as { persisted: boolean };
    expect(innerface.persisted).toBe(false);
    expect(d1.statements.filter((s) => /INSERT/.test(s.sql)).length).toBe(0);
    expect(JSON.stringify(d1.statements)).not.toContain('a topic a visitor typed');
    const asked = (await (await handleComputerRequest(post('/api/dwelling/learn', { topic: 'reversible computing', persist: true }), env)).json()) as { persisted: boolean };
    expect(asked.persisted).toBe(true);
    expect(d1.statements.filter((s) => /INSERT INTO monad_pathways/.test(s.sql)).length).toBe(1);
    // the innerface marks its own requests, rehearses on the collective vessel, and keeps no log of utterances
    expect(spaceSrc).toContain("lineage: INNERFACE_LINEAGE }),");
    expect(spaceSrc).toContain('speculative: !sovereign,');
    expect(spaceSrc).not.toContain('saveLocalCache');
  });
});

describe('a returning browser: the worker of an earlier build gives up its cache before the page reads', () => {
  const BUILD = '295b03b702c22eda';
  const EARLIER = '7aa47f7b816552f5';
  const shell = (content: string | null) => ({
    querySelector: (selector: string) => (selector === 'meta[name="aq-build"]' && content !== null ? { getAttribute: () => content } : null),
  });
  const cachesOf = (names: string[]) => {
    const held = new Set(names);
    return { held, keys: async () => [...held], delete: async (name: string) => held.delete(name) };
  };
  /** `version`: a string the worker names, null for a worker that never answers, undefined for no worker in control. */
  const containerOf = (version: string | null | undefined) => {
    const listeners = new Set<(event: { data?: unknown }) => void>();
    const state = { posted: [] as unknown[], started: 0 };
    const controller =
      version === undefined
        ? null
        : {
            postMessage: (message: unknown) => {
              state.posted.push(message);
              if (version !== null) queueMicrotask(() => listeners.forEach((l) => l({ data: { type: 'aq-sw-status', version, files: 63 } })));
            },
          };
    return {
      state,
      listeners,
      controller,
      addEventListener: (_type: 'message', l: (event: { data?: unknown }) => void) => void listeners.add(l),
      removeEventListener: (_type: 'message', l: (event: { data?: unknown }) => void) => void listeners.delete(l),
      startMessages: () => void state.started++,
    };
  };

  it('the page shell names its build; an unbuilt or malformed shell names none', () => {
    expect(pageBuild(shell(BUILD))).toBe(BUILD);
    expect(pageBuild(shell(` ${BUILD} `))).toBe(BUILD);
    for (const none of ['dev', '', 'not-a-build', '<script>', null]) expect(pageBuild(shell(none))).toBeNull();
    expect(pageBuild(null)).toBeNull();
    expect(read('src/client/index.html').toString('utf8')).toContain('<meta name="aq-build" content="dev">');
  });

  it('asks the worker in control for its build, hears the answer once, and stops listening', async () => {
    const container = containerOf(EARLIER);
    expect(await askWorkerBuild(container, 50)).toBe(EARLIER);
    expect(container.state.posted).toEqual([{ type: 'aq-sw-status' }]);
    expect(container.state.started).toBe(1);
    expect(container.listeners.size).toBe(0);
    // a worker that never answers, and no worker at all
    const silent = containerOf(null);
    expect(await askWorkerBuild(silent, 20)).toBeNull();
    expect(silent.listeners.size).toBe(0);
    expect(await askWorkerBuild(containerOf(undefined), 20)).toBeNull();
  });

  it('with no worker in control, the worker of this build, or an unbuilt page, nothing is retired', async () => {
    const names = [`${WORKER_CACHE_PREFIX}${EARLIER}`, `${WORKER_CACHE_PREFIX}${BUILD}`, 'plato-monad-identity-v1'];
    for (const [build, version] of [
      [BUILD, undefined],
      [BUILD, BUILD],
      [null, EARLIER],
    ] as const) {
      const caches = cachesOf(names);
      const out = await settleWorkerGeneration({ build, container: containerOf(version), caches, waitMs: 20 });
      expect(out.retired).toEqual([]);
      expect([...caches.held]).toEqual(names);
    }
    // no Cache Storage and no worker container: the page goes on
    expect((await settleWorkerGeneration({ build: BUILD, container: null, caches: cachesOf(names) })).retired).toEqual([]);
    expect((await settleWorkerGeneration({ build: BUILD, container: containerOf(EARLIER), caches: null })).retired).toEqual([]);
  });

  it('a worker of another build loses its own cache and only that one', async () => {
    const other = `${WORKER_CACHE_PREFIX}0123456789abcdef`;
    const caches = cachesOf([`${WORKER_CACHE_PREFIX}${EARLIER}`, `${WORKER_CACHE_PREFIX}${BUILD}`, other, 'plato-monad-identity-v1']);
    const out = await settleWorkerGeneration({ build: BUILD, container: containerOf(EARLIER), caches, waitMs: 50 });
    expect(out).toEqual({ build: BUILD, controller: EARLIER, retired: [`${WORKER_CACHE_PREFIX}${EARLIER}`] });
    // this build's cache (its worker may be installing into it), an unrelated worker's and a cache of another kind stay
    expect([...caches.held]).toEqual([`${WORKER_CACHE_PREFIX}${BUILD}`, other, 'plato-monad-identity-v1']);
  });

  it("a worker that names no build loses every worker cache except this build's", async () => {
    const caches = cachesOf([`${WORKER_CACHE_PREFIX}${EARLIER}`, `${WORKER_CACHE_PREFIX}${BUILD}`, `${WORKER_CACHE_PREFIX}0123456789abcdef`, 'plato-monad-identity-v1']);
    const out = await settleWorkerGeneration({ build: BUILD, container: containerOf(null), caches, waitMs: 20 });
    expect(out.controller).toBe('silent');
    expect(out.retired).toEqual([`${WORKER_CACHE_PREFIX}${EARLIER}`, `${WORKER_CACHE_PREFIX}0123456789abcdef`]);
    expect([...caches.held]).toEqual([`${WORKER_CACHE_PREFIX}${BUILD}`, 'plato-monad-identity-v1']);
  });

  it('negative_control: a Cache Storage that refuses is survived, and the page still starts', async () => {
    const refusing = { keys: async () => Promise.reject(new Error('closed')), delete: async () => false };
    const out = await settleWorkerGeneration({ build: BUILD, container: containerOf(EARLIER), caches: refusing, waitMs: 20 });
    expect(out.retired).toEqual([]);
    expect(out.controller).toBe(EARLIER);
  });

  it('the page settles its worker before it renders, and one build name goes into the worker and the shell', () => {
    // the only render is inside start(), and start runs whether the settling resolves or rejects
    expect(mainSrc).toContain('void settleWorkerGenerationInBrowser().then(start, start);');
    expect(mainSrc.match(/createRoot\(/g)).toHaveLength(1);
    expect(mainSrc.indexOf('const start = () => {')).toBeLessThan(mainSrc.indexOf('createRoot('));
    expect(mainSrc.indexOf('createRoot(')).toBeLessThan(mainSrc.indexOf('settleWorkerGenerationInBrowser().then('));
    const inject = read('scripts/inject-sw-precache.mjs').toString('utf8');
    expect(inject).toContain('<meta name="aq-build" content="${version}">');
    // the version is the hash of the shell as built, so a second run over the same files agrees
    expect(inject).toContain('.replace(buildMeta, UNBUILT_META)');
    // the worker answers with the same name, and still answers assets from its cache whatever the query
    expect(swSrc).toContain('version: PRECACHE_VERSION,');
    expect(swSrc).toContain('cache.match(request, { ignoreSearch: true })');
  });
});

describe('what an earlier build left in the browser is removed at once, tier by tier', () => {
  afterEach(() => vi.unstubAllGlobals());

  /** A browser's four stores, as far as the retirement touches them. `foreignHandles` are handles another page holds. */
  const browser = (foreignHandles = 0) => {
    const local = new Map<string, string>([
      ['plato.monad.identity.v1', 'x'.repeat(2_660_000)],
      ['aquarius.dwelling.the-one.local.v1', '[{"utterance":"words an earlier build kept"}]'],
      ['aquarius.plato.session.v2', '{"v":2,"salt":"0123456789abcdef"}'],
    ]);
    const cacheNames = new Set(['plato-monad-identity-v1', 'aquarius-computer-90c7233071e906f8']);
    const opfs = new Set(['plato-monad-identity.aqss', 'another-file']);
    const idb = { exists: true, open: foreignHandles, deletePending: false, deleted: false, blockedEvents: 0 };
    const settleDelete = () => {
      if (idb.deletePending && idb.open === 0) {
        idb.deletePending = false;
        idb.exists = false;
        idb.deleted = true;
      }
    };
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => (local.has(k) ? local.get(k)! : null),
      setItem: (k: string, v: string) => void local.set(k, v),
      removeItem: (k: string) => void local.delete(k),
    });
    vi.stubGlobal('caches', {
      has: async (n: string) => cacheNames.has(n),
      delete: async (n: string) => cacheNames.delete(n),
      open: async () => ({ match: async () => undefined }),
    });
    vi.stubGlobal('navigator', {
      storage: {
        getDirectory: async () => ({
          removeEntry: async (name: string) => {
            if (!opfs.delete(name)) throw new Error('NotFoundError');
          },
        }),
      },
    });
    vi.stubGlobal('indexedDB', {
      open: () => {
        const req: { result?: unknown; onsuccess?: () => void; onupgradeneeded?: () => void; onerror?: () => void; transaction?: { abort(): void } } = {};
        queueMicrotask(() => {
          if (!idb.exists) {
            req.transaction = { abort: () => undefined };
            req.onupgradeneeded?.();
            req.result = { objectStoreNames: { contains: () => false }, close: () => undefined };
            req.onsuccess?.();
            return;
          }
          idb.open++;
          let closed = false;
          req.result = {
            objectStoreNames: { contains: (store: string) => store === 'identity' },
            close: () => {
              if (closed) return;
              closed = true;
              idb.open--;
              settleDelete();
            },
          };
          req.onsuccess?.();
        });
        return req;
      },
      deleteDatabase: () => {
        const req: { onsuccess?: () => void; onerror?: () => void; onblocked?: () => void } = {};
        queueMicrotask(() => {
          idb.deletePending = true;
          if (idb.open > 0) {
            idb.blockedEvents++;
            req.onblocked?.();
          } else {
            settleDelete();
            req.onsuccess?.();
          }
        });
        return req;
      },
    });
    return { local, cacheNames, opfs, idb };
  };

  it('all four tiers are gone when the call returns, and what is not theirs stays', async () => {
    const b = browser();
    const retired = await retireLegacyBrowserTiers();
    expect(retired).toEqual([
      'localStorage:plato.monad.identity.v1',
      'localStorage:aquarius.dwelling.the-one.local.v1',
      'cache:plato-monad-identity-v1',
      'indexedDB:plato_monad_identity_db',
      'opfs:plato-monad-identity.aqss',
    ]);
    expect([...b.local.keys()]).toEqual(['aquarius.plato.session.v2']);
    expect([...b.cacheNames]).toEqual(['aquarius-computer-90c7233071e906f8']);
    expect([...b.opfs]).toEqual(['another-file']);
    // the database is deleted, not waiting: this page held no handle when it asked for the delete
    expect(b.idb).toMatchObject({ deleted: true, deletePending: false, open: 0, blockedEvents: 0 });
  });

  it('a second call finds nothing and removes nothing', async () => {
    browser();
    await retireLegacyBrowserTiers();
    expect(await retireLegacyBrowserTiers()).toEqual([]);
  });

  it('negative_control: a database another page still holds open is left waiting, and the call still returns with the other tiers gone', async () => {
    const b = browser(1);
    const retired = await retireLegacyBrowserTiers();
    expect(retired).toContain('localStorage:plato.monad.identity.v1');
    expect(retired).toContain('opfs:plato-monad-identity.aqss');
    // only the other page's handle remains; the delete completes when that page lets go
    expect(b.idb).toMatchObject({ deleted: false, deletePending: true, open: 1, blockedEvents: 1 });
  });
});
