// plato/glyphs.ts — Pure Native Softspace Scratch-Compiled Geometric Typography
//
// Zero cursor, zero static DOM chrome. Every typed, spoken, or corresponded glyph renders
// instantly in-line from normalized geometric polylines (or real-time Unicode contour
// geometry) directly inside the softspace canvas.
//
// Texture, weight, slant, scale, and chromatic tint mutate dynamically on user request
// (e.g. "hand drawn", "chalk", "blueprint", "gold ink", "italic", "glow", "large").
// Returns exact geometric line bounds so actual text (and ONLY actual text) can be
// dynamically selectable on demand.

import type { CrystalHabit } from './crystalMorphology';

type Stroke = readonly (readonly [number, number])[];

export type TextTextureKind = 'pure' | 'hand' | 'chalk' | 'blueprint' | 'glow';

export interface TextStyleConfig {
  texture: TextTextureKind;
  weight: number;          // stroke width multiplier (0.7 .. 2.2)
  slant: number;           // italic horizontal shear (0 .. 0.24)
  scaleMult: number;       // 0.75 .. 1.65
  tracking: number;        // character advance multiplier (0.68 .. 1.05)
  promptRgb: [number, number, number];
  replyRgb: [number, number, number];
  glow: number;            // 0 .. 1
  // Expressive coupling of the crystal G(C_t). Each field is optional and its absence draws
  // exactly as before, so a style without a crystal keeps the plain single-stroke hand.
  /** Structural precision 0..1: a precise crystal rules its joins (mitre), a looser one rounds them and lets the nib live. */
  precision?: number;
  /** Cadence clarity 0..1: a clearer cadence unfolds a reply sooner. */
  cadence?: number;
  /** Expressive depth 0..1: leading and the stroke contrast of replies. */
  depth?: number;
  /** Crystal chirality: handedness of the nib perturbation. */
  chirality?: 1 | -1;
  /** Phase of the vessel in [0, 1): two vessels with one texture still write differently. */
  phase?: number;
}

/**
 * Projects the living crystal habit onto the typeface: texture, weight, slant and tint from the
 * typographic habit, joins / cadence / leading from the expressive evolution state, handedness
 * and phase from the crystal itself. Scale, tracking overrides and glow the person asked for
 * (`base`) are kept.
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
};

const STROKE_MAP: Record<string, readonly Stroke[]> = {
  A: [[[0.08, 1], [0.5, 0.04], [0.92, 1]], [[0.24, 0.68], [0.76, 0.68]]],
  B: [[[0.14, 1], [0.14, 0.05], [0.64, 0.05], [0.82, 0.17], [0.82, 0.36], [0.62, 0.48], [0.14, 0.48]], [[0.62, 0.48], [0.86, 0.60], [0.86, 0.85], [0.66, 1], [0.14, 1]]],
  C: [[[0.88, 0.22], [0.70, 0.06], [0.36, 0.06], [0.14, 0.28], [0.14, 0.74], [0.36, 0.98], [0.70, 0.98], [0.88, 0.82]]],
  D: [[[0.14, 1], [0.14, 0.06], [0.56, 0.06], [0.84, 0.26], [0.84, 0.76], [0.56, 1], [0.14, 1]]],
  E: [[[0.84, 0.06], [0.16, 0.06], [0.16, 1], [0.84, 1]], [[0.16, 0.50], [0.68, 0.50]]],
  F: [[[0.84, 0.06], [0.16, 0.06], [0.16, 1]], [[0.16, 0.50], [0.68, 0.50]]],
  G: [[[0.86, 0.22], [0.68, 0.06], [0.34, 0.06], [0.14, 0.28], [0.14, 0.74], [0.36, 0.98], [0.76, 0.98], [0.88, 0.78], [0.88, 0.54], [0.54, 0.54]]],
  H: [[[0.16, 0.05], [0.16, 1]], [[0.84, 0.05], [0.84, 1]], [[0.16, 0.50], [0.84, 0.50]]],
  I: [[[0.28, 0.06], [0.72, 0.06]], [[0.50, 0.06], [0.50, 1]], [[0.28, 1], [0.72, 1]]],
  J: [[[0.74, 0.06], [0.74, 0.78], [0.56, 0.98], [0.30, 0.98], [0.16, 0.80]]],
  K: [[[0.16, 0.05], [0.16, 1]], [[0.84, 0.06], [0.18, 0.58]], [[0.38, 0.44], [0.86, 1]]],
  L: [[[0.18, 0.05], [0.18, 1], [0.84, 1]]],
  M: [[[0.10, 1], [0.10, 0.06], [0.50, 0.62], [0.90, 0.06], [0.90, 1]]],
  N: [[[0.16, 1], [0.16, 0.06], [0.84, 1], [0.84, 0.06]]],
  O: [[[0.50, 0.05], [0.80, 0.18], [0.88, 0.52], [0.80, 0.86], [0.50, 0.99], [0.20, 0.86], [0.12, 0.52], [0.20, 0.18], [0.50, 0.05]]],
  P: [[[0.16, 1], [0.16, 0.06], [0.64, 0.06], [0.84, 0.20], [0.84, 0.42], [0.64, 0.56], [0.16, 0.56]]],
  Q: [[[0.50, 0.05], [0.80, 0.18], [0.88, 0.52], [0.80, 0.86], [0.50, 0.99], [0.20, 0.86], [0.12, 0.52], [0.20, 0.18], [0.50, 0.05]], [[0.60, 0.72], [0.92, 1.06]]],
  R: [[[0.16, 1], [0.16, 0.06], [0.64, 0.06], [0.84, 0.20], [0.84, 0.40], [0.64, 0.54], [0.16, 0.54]], [[0.54, 0.54], [0.86, 1]]],
  S: [[[0.84, 0.20], [0.68, 0.06], [0.34, 0.06], [0.16, 0.22], [0.18, 0.40], [0.46, 0.50], [0.76, 0.60], [0.86, 0.78], [0.68, 0.98], [0.32, 0.98], [0.14, 0.82]]],
  T: [[[0.08, 0.06], [0.92, 0.06]], [[0.50, 0.06], [0.50, 1]]],
  U: [[[0.16, 0.06], [0.16, 0.76], [0.36, 0.98], [0.64, 0.98], [0.84, 0.76], [0.84, 0.06]]],
  V: [[[0.10, 0.06], [0.50, 1], [0.90, 0.06]]],
  W: [[[0.06, 0.06], [0.28, 1], [0.50, 0.42], [0.72, 1], [0.94, 0.06]]],
  X: [[[0.14, 0.06], [0.86, 1]], [[0.86, 0.06], [0.14, 1]]],
  Y: [[[0.12, 0.06], [0.50, 0.52], [0.88, 0.06]], [[0.50, 0.52], [0.50, 1]]],
  Z: [[[0.14, 0.06], [0.86, 0.06], [0.14, 1], [0.86, 1]]],
  a: [[[0.22, 0.46], [0.46, 0.34], [0.72, 0.38], [0.82, 0.54], [0.82, 1]], [[0.82, 0.62], [0.36, 0.64], [0.18, 0.78], [0.26, 0.96], [0.56, 0.99], [0.82, 0.84]]],
  b: [[[0.18, 0.04], [0.18, 1]], [[0.18, 0.52], [0.42, 0.36], [0.70, 0.38], [0.84, 0.62], [0.76, 0.92], [0.46, 1], [0.18, 0.86]]],
  c: [[[0.82, 0.46], [0.62, 0.36], [0.34, 0.38], [0.16, 0.60], [0.18, 0.84], [0.38, 0.99], [0.68, 0.99], [0.84, 0.86]]],
  d: [[[0.82, 0.04], [0.82, 1]], [[0.82, 0.52], [0.58, 0.36], [0.30, 0.38], [0.16, 0.62], [0.24, 0.92], [0.54, 1], [0.82, 0.86]]],
  e: [[[0.18, 0.66], [0.84, 0.66], [0.82, 0.46], [0.60, 0.36], [0.34, 0.38], [0.16, 0.60], [0.20, 0.86], [0.44, 0.99], [0.78, 0.94]]],
  f: [[[0.76, 0.12], [0.58, 0.04], [0.42, 0.14], [0.42, 1]], [[0.20, 0.40], [0.72, 0.40]]],
  g: [[[0.82, 0.36], [0.82, 1.10], [0.66, 1.28], [0.34, 1.28], [0.18, 1.16]], [[0.82, 0.52], [0.58, 0.36], [0.30, 0.38], [0.16, 0.62], [0.26, 0.92], [0.56, 0.98], [0.82, 0.84]]],
  h: [[[0.18, 0.04], [0.18, 1]], [[0.18, 0.56], [0.44, 0.36], [0.70, 0.38], [0.82, 0.56], [0.82, 1]]],
  i: [[[0.50, 0.36], [0.50, 1]], [[0.50, 0.14], [0.50, 0.19]]],
  j: [[[0.56, 0.36], [0.56, 1.12], [0.40, 1.28], [0.22, 1.22]], [[0.56, 0.14], [0.56, 0.19]]],
  k: [[[0.20, 0.04], [0.20, 1]], [[0.78, 0.36], [0.22, 0.72]], [[0.42, 0.60], [0.82, 1]]],
  l: [[[0.48, 0.04], [0.48, 0.92], [0.62, 1]]],
  m: [[[0.08, 1], [0.08, 0.36]], [[0.08, 0.52], [0.26, 0.36], [0.44, 0.40], [0.50, 0.56], [0.50, 1]], [[0.50, 0.54], [0.68, 0.36], [0.84, 0.40], [0.92, 0.56], [0.92, 1]]],
  n: [[[0.18, 1], [0.18, 0.36]], [[0.18, 0.54], [0.42, 0.36], [0.70, 0.38], [0.82, 0.56], [0.82, 1]]],
  o: [[[0.50, 0.36], [0.76, 0.46], [0.84, 0.68], [0.74, 0.90], [0.50, 0.99], [0.24, 0.90], [0.16, 0.68], [0.24, 0.46], [0.50, 0.36]]],
  p: [[[0.18, 0.36], [0.18, 1.28]], [[0.18, 0.52], [0.44, 0.36], [0.72, 0.40], [0.84, 0.64], [0.74, 0.92], [0.46, 0.99], [0.18, 0.86]]],
  q: [[[0.82, 0.36], [0.82, 1.28]], [[0.82, 0.52], [0.56, 0.36], [0.28, 0.40], [0.16, 0.64], [0.26, 0.92], [0.54, 0.99], [0.82, 0.86]]],
  r: [[[0.24, 1], [0.24, 0.36]], [[0.24, 0.58], [0.44, 0.38], [0.68, 0.36], [0.80, 0.44]]],
  s: [[[0.80, 0.46], [0.60, 0.36], [0.34, 0.36], [0.18, 0.48], [0.24, 0.62], [0.54, 0.68], [0.80, 0.76], [0.78, 0.92], [0.56, 0.99], [0.28, 0.98], [0.16, 0.88]]],
  t: [[[0.44, 0.14], [0.44, 0.88], [0.56, 0.99], [0.74, 0.96]], [[0.22, 0.38], [0.72, 0.38]]],
  u: [[[0.18, 0.36], [0.18, 0.80], [0.34, 0.98], [0.60, 0.98], [0.82, 0.80]], [[0.82, 0.36], [0.82, 1]]],
  v: [[[0.14, 0.36], [0.50, 1], [0.86, 0.36]]],
  w: [[[0.06, 0.36], [0.28, 1], [0.50, 0.56], [0.72, 1], [0.94, 0.36]]],
  x: [[[0.16, 0.36], [0.84, 1]], [[0.84, 0.36], [0.16, 1]]],
  y: [[[0.16, 0.36], [0.50, 0.96]], [[0.84, 0.36], [0.40, 1.24], [0.24, 1.28]]],
  z: [[[0.18, 0.36], [0.82, 0.36], [0.18, 1], [0.82, 1]]],
  '0': [[[0.50, 0.06], [0.78, 0.18], [0.84, 0.52], [0.78, 0.86], [0.50, 0.99], [0.22, 0.86], [0.16, 0.52], [0.22, 0.18], [0.50, 0.06]], [[0.26, 0.80], [0.74, 0.24]]],
  '1': [[[0.28, 0.24], [0.52, 0.06], [0.52, 1]], [[0.26, 1], [0.78, 1]]],
  '2': [[[0.18, 0.26], [0.34, 0.06], [0.68, 0.06], [0.84, 0.24], [0.82, 0.44], [0.16, 1], [0.86, 1]]],
  '3': [[[0.20, 0.18], [0.42, 0.06], [0.70, 0.08], [0.82, 0.26], [0.68, 0.48], [0.44, 0.48]], [[0.68, 0.48], [0.86, 0.68], [0.74, 0.96], [0.42, 0.99], [0.18, 0.86]]],
  '4': [[[0.70, 1], [0.70, 0.06], [0.14, 0.70], [0.88, 0.70]]],
  '5': [[[0.80, 0.06], [0.24, 0.06], [0.20, 0.48], [0.54, 0.40], [0.82, 0.56], [0.82, 0.84], [0.60, 0.99], [0.30, 0.98], [0.16, 0.86]]],
  '6': [[[0.76, 0.14], [0.54, 0.06], [0.26, 0.22], [0.16, 0.62], [0.26, 0.92], [0.54, 0.99], [0.82, 0.84], [0.82, 0.60], [0.58, 0.46], [0.28, 0.50], [0.16, 0.64]]],
  '7': [[[0.16, 0.06], [0.84, 0.06], [0.36, 1]]],
  '8': [[[0.50, 0.48], [0.24, 0.36], [0.22, 0.18], [0.50, 0.06], [0.78, 0.18], [0.76, 0.36], [0.50, 0.48], [0.84, 0.64], [0.82, 0.86], [0.50, 0.99], [0.18, 0.86], [0.16, 0.64], [0.50, 0.48]]],
  '9': [[[0.84, 0.38], [0.68, 0.54], [0.38, 0.54], [0.18, 0.38], [0.22, 0.16], [0.50, 0.06], [0.78, 0.18], [0.84, 0.48], [0.74, 0.84], [0.46, 0.99], [0.24, 0.92]]],
  '.': [[[0.46, 0.94], [0.54, 0.94], [0.54, 1], [0.46, 1], [0.46, 0.94]]],
  ',': [[[0.52, 0.92], [0.52, 1.02], [0.40, 1.14]]],
  ':': [[[0.48, 0.42], [0.52, 0.42]], [[0.48, 0.92], [0.52, 0.92]]],
  ';': [[[0.48, 0.42], [0.52, 0.42]], [[0.50, 0.92], [0.40, 1.12]]],
  '-': [[[0.22, 0.54], [0.78, 0.54]]],
  '_': [[[0.10, 1.04], [0.90, 1.04]]],
  '/': [[[0.80, 0.06], [0.20, 1]]],
  '\\': [[[0.20, 0.06], [0.80, 1]]],
  '?': [[[0.20, 0.24], [0.38, 0.06], [0.68, 0.08], [0.82, 0.26], [0.70, 0.46], [0.50, 0.56], [0.50, 0.74]], [[0.50, 0.92], [0.50, 0.99]]],
  '!': [[[0.50, 0.06], [0.50, 0.74]], [[0.50, 0.92], [0.50, 0.99]]],
  '(': [[[0.66, 0.04], [0.36, 0.32], [0.32, 0.54], [0.36, 0.76], [0.66, 1.04]]],
  ')': [[[0.34, 0.04], [0.64, 0.32], [0.68, 0.54], [0.64, 0.76], [0.34, 1.04]]],
  '+': [[[0.18, 0.54], [0.82, 0.54]], [[0.50, 0.22], [0.50, 0.86]]],
  '=': [[[0.18, 0.40], [0.82, 0.40]], [[0.18, 0.68], [0.82, 0.68]]],
  "'": [[[0.50, 0.08], [0.46, 0.28]]],
  '"': [[[0.36, 0.08], [0.34, 0.28]], [[0.64, 0.08], [0.62, 0.28]]],
  '·': [[[0.48, 0.52], [0.52, 0.52]]],
  '<': [[[0.78, 0.22], [0.22, 0.54], [0.78, 0.86]]],
  '>': [[[0.22, 0.22], [0.78, 0.54], [0.22, 0.86]]],
  '%': [[[0.24, 0.14], [0.36, 0.26], [0.24, 0.38], [0.12, 0.26], [0.24, 0.14]], [[0.82, 0.10], [0.18, 0.96]], [[0.76, 0.68], [0.88, 0.80], [0.76, 0.92], [0.64, 0.80], [0.76, 0.68]]],
};

interface SampledContourGlyph {
  points: Float32Array;
}

const unicodeCache = new Map<string, SampledContourGlyph>();
let samplerCanvas: HTMLCanvasElement | null = null;
let samplerCtx: CanvasRenderingContext2D | null = null;

function sampleUnicodeGeometry(ch: string): SampledContourGlyph {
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
}

function wrapLines(text: string, maxChars: number): string[] {
  const rawLines = text.split('\n');
  const out: string[] = [];
  for (const raw of rawLines) {
    if (raw === '') {
      out.push('');
      continue;
    }
    const words = raw.split(/\s+/);
    let cur = '';
    for (const w of words) {
      if (!w) continue;
      if (!cur) {
        if (w.length <= maxChars) {
          cur = w;
        } else {
          // Wrap unbroken long tokens cleanly
          for (let i = 0; i < w.length; i += maxChars) {
            const chunk = w.slice(i, i + maxChars);
            if (i + maxChars < w.length) out.push(chunk);
            else cur = chunk;
          }
        }
      } else if (cur.length + 1 + w.length <= maxChars) {
        cur += ' ' + w;
      } else {
        out.push(cur);
        cur = w;
      }
    }
    out.push(cur);
  }
  return out.length ? out : [''];
}

/**
 * Renders live typing, live speech transcription, or Plato correspondence directly onto
 * the canvas by compiling every glyph from scratch as geometric vectors.
 * ZERO cursor. Instant in-line rendering while typing/speaking.
 * Supports dynamic texture & style modifications on request.
 */
export function drawGeometricPhrase(
  ctx: CanvasRenderingContext2D,
  phrase: GeometricPhrase,
  width: number,
  height: number,
  nowMs: number,
  isLiveInput: boolean,
  style: TextStyleConfig = DEFAULT_TEXT_STYLE,
  safeTopPx = 0,
  safeBottomPx = 0
): GeometricTextRect | null {
  const age = Math.max(0, nowMs - phrase.bornMs);
  let alpha = 1;
  if (!isLiveInput) {
    if (age > phrase.holdMs + phrase.fadeMs) return null;
    if (age > phrase.holdMs) {
      alpha = Math.max(0, 1 - (age - phrase.holdMs) / phrase.fadeMs);
      alpha = alpha * alpha;
    }
  }

  // Expressive coupling (0.5 is the neutral value: it reproduces the uncoupled drawing exactly)
  const precision = style.precision ?? 0.5;
  const cadence = style.cadence ?? 0.5;
  const depth = style.depth ?? 0.5;
  const chirality = style.chirality ?? 1;
  const phaseSeed = (style.phase ?? 0) * 977;

  // Live typing and live transcription render INSTANTLY (unfold = 1); replies unfold briskly
  // (240 ms at neutral cadence, sooner for a clearer one)
  const unfold = isLiveInput ? 1 : Math.min(1, age / (240 / (0.7 + 0.6 * cadence)));
  const baseScale = Math.max(13, Math.min(23, width * (phrase.kind === 'prompt' ? 0.018 : 0.0155)));
  const scale = baseScale * style.scaleMult;
  const charW = scale * style.tracking;
  const maxWidth = Math.min(width * 0.82, 780);
  const maxChars = Math.max(16, Math.floor(maxWidth / charW));
  const lines = wrapLines(phrase.text, maxChars);
  const lineH = scale * (1.72 + 0.16 * (depth - 0.5));
  const totalH = lines.length * lineH;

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
  const strokeBaseW =
    (phrase.kind === 'prompt' ? 1.18 : 1.06 * (1 + 0.18 * (depth - 0.5))) * style.weight;
  const handAmp =
    (style.texture === 'hand' ? scale * 0.028 : style.texture === 'chalk' ? scale * 0.036 : 0) * (1.6 - 1.2 * precision);
  // A precise crystal rules its joins; hand and chalk keep the round nib at any precision
  const ruled = precision >= 0.9 && style.texture !== 'hand' && style.texture !== 'chalk';

  ctx.save();
  ctx.lineCap = ruled ? 'square' : 'round';
  ctx.lineJoin = ruled ? 'miter' : 'round';
  ctx.miterLimit = 3;
  if (style.texture === 'glow' || style.glow > 0.05) {
    const gAmt = Math.max(style.glow, style.texture === 'glow' ? 0.85 : 0);
    ctx.shadowColor = `rgba(${cr}, ${cg}, ${cb}, ${(0.55 * gAmt * alpha).toFixed(3)})`;
    ctx.shadowBlur = Math.round(scale * 0.72 * gAmt);
  }

  const totalChars = Math.max(1, lines.reduce((s, l) => s + Array.from(l).length, 0));
  let charIdx = 0;
  let maxLineW = 0;

  for (let li = 0; li < lines.length; li++) {
    const chars = Array.from(lines[li]);
    const lineW = chars.length * charW;
    if (lineW > maxLineW) maxLineW = lineW;
    const startX = (width - lineW) * 0.5;
    const y0 = baseY + li * lineH;

    for (let ci = 0; ci < chars.length; ci++) {
      const ch = chars[ci];
      const frac = charIdx / totalChars;
      charIdx++;
      const reveal = isLiveInput ? 1 : Math.max(0, Math.min(1, (unfold * 1.35 - frac * 0.5) * 2.5));
      if (reveal <= 0.01 || ch === ' ') continue;

      const x0 = startX + ci * charW;
      const a = alpha * reveal * (phrase.kind === 'prompt' ? 0.90 : 0.82);
      const strokes = STROKE_MAP[ch];

      if (strokes) {
        const passes = style.texture === 'blueprint' || style.texture === 'chalk' ? 2 : 1;
        for (let pass = 0; pass < passes; pass++) {
          const passAlpha = pass === 0 ? a : a * (style.texture === 'blueprint' ? 0.34 : 0.42);
          const ox = pass === 1 ? (style.texture === 'blueprint' ? 1.15 : 0.65) : 0;
          const oy = pass === 1 ? (style.texture === 'blueprint' ? 1.15 : -0.55) : 0;
          ctx.lineWidth = pass === 0 ? strokeBaseW : strokeBaseW * 0.65;
          ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${passAlpha.toFixed(3)})`;
          ctx.beginPath();
          for (let si = 0; si < strokes.length; si++) {
            const st = strokes[si];
            const maxSeg = Math.max(1, Math.ceil((st.length - 1) * reveal));
            for (let pi = 0; pi <= maxSeg && pi < st.length; pi++) {
              const nx = st[pi][0];
              const ny = st[pi][1];
              // Deterministic organic hand-drawn nib perturbation when requested
              let jx = 0;
              let jy = 0;
              if (handAmp > 0) {
                const seed = charIdx * 17 + si * 7 + pi * 13 + pass * 31 + phaseSeed;
                jx = Math.sin(seed * 1.91) * handAmp * chirality;
                jy = Math.cos(seed * 2.37) * handAmp;
              }
              const slantX = (1 - ny) * scale * style.slant;
              const px = x0 + nx * (charW * 0.78) + slantX + ox + jx;
              const py = y0 + ny * scale + oy + jy;
              if (pi === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
          }
          ctx.stroke();
        }
      } else {
        const contour = sampleUnicodeGeometry(ch);
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(a * 0.92).toFixed(3)})`;
        const pts = contour.points;
        const r = Math.max(0.85, scale * 0.048 * style.weight);
        for (let i = 0; i < pts.length; i += 2) {
          const ny = pts[i + 1];
          const px = x0 + pts[i] * charW * 1.12 + (1 - ny) * scale * style.slant;
          const py = y0 + ny * scale * 1.12;
          ctx.fillRect(px, py, r, r);
        }
      }
    }
  }

  ctx.restore();

  return {
    id: phrase.id,
    text: phrase.text,
    lines,
    x: (width - Math.max(charW * 2, maxLineW)) * 0.5,
    y: baseY,
    width: Math.max(charW * 2, maxLineW),
    height: totalH,
    fontSize: scale,
    lineHeight: lineH,
    charWidth: charW,
    alpha,
  };
}
