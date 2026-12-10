// plato/glyphs.ts — Scratch-Compiled Geometric Vector Typography for Plato's Innerface
//
// Zero DOM text nodes, zero UI chrome. Every glyph in live user prompting or Plato's
// correspondence is compiled from scratch into normalized geometric polylines (parametric
// architectural single-stroke vectors for ASCII/Latin, and real-time geometric contour
// point-sampling for non-Latin Unicode scripts), rendered directly onto the canvas with
// progressive geometric unfolding and phase-coupled luminescence.

type Stroke = readonly (readonly [number, number])[];

// Parametric architectural single-stroke glyph library in normalized [0..1] x [0..1] cell
// (y = 0 top, y = 1 baseline). Compiled geometrically per stroke with zero system font dependency.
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
  '—': [[[0.04, 0.54], [0.96, 0.54]]],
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
  points: Float32Array; // [x0, y0, x1, y1, ...] in [0..1] x [0..1]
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
    // Extract boundary/skeleton pixels as pure geometric coordinates
    for (let y = 1; y < 39; y += 2) {
      for (let x = 1; x < 39; x += 2) {
        const a = data[(y * 40 + x) * 4 + 3];
        if (a > 96) {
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
  text: string;
  bornMs: number;
  holdMs: number;
  fadeMs: number;
  yFrac: number;
  kind: 'prompt' | 'reply';
}

function wrapLines(text: string, maxChars: number): string[] {
  const rawLines = text.split('\n');
  const out: string[] = [];
  for (const raw of rawLines) {
    const words = raw.split(/\s+/);
    let cur = '';
    for (const w of words) {
      if (!w) continue;
      if (!cur) {
        cur = w;
      } else if (cur.length + 1 + w.length <= maxChars) {
        cur += ' ' + w;
      } else {
        out.push(cur);
        cur = w;
      }
    }
    if (cur) out.push(cur);
  }
  return out.length ? out : [''];
}

/**
 * Renders live typing or Plato's correspondence directly onto the 2D canvas by compiling
 * every glyph from scratch as geometric polylines (or contour micro-points for non-Latin scripts).
 * Zero DOM elements, zero static text chrome.
 */
export function drawGeometricPhrase(
  ctx: CanvasRenderingContext2D,
  phrase: GeometricPhrase,
  width: number,
  height: number,
  nowMs: number,
  isLiveTyping: boolean
): boolean {
  const age = nowMs - phrase.bornMs;
  let alpha = 1;
  if (!isLiveTyping) {
    if (age > phrase.holdMs + phrase.fadeMs) return false;
    if (age > phrase.holdMs) {
      alpha = Math.max(0, 1 - (age - phrase.holdMs) / phrase.fadeMs);
      alpha = alpha * alpha;
    }
  }

  const unfold = isLiveTyping ? 1 : Math.min(1, age / 420);
  const scale = Math.max(13, Math.min(22, width * (phrase.kind === 'prompt' ? 0.017 : 0.0145)));
  const charW = scale * 0.74;
  const maxChars = Math.max(22, Math.floor((Math.min(width * 0.78, 760)) / charW));
  const lines = wrapLines(phrase.text, maxChars);
  const lineH = scale * 1.72;
  const totalH = lines.length * lineH;
  const baseY = height * phrase.yFrac - totalH * 0.5;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = phrase.kind === 'prompt' ? 1.15 : 1.05;

  const totalChars = Math.max(1, lines.reduce((s, l) => s + Array.from(l).length, 0));
  let charIdx = 0;

  for (let li = 0; li < lines.length; li++) {
    const chars = Array.from(lines[li]);
    const lineW = chars.length * charW;
    const startX = (width - lineW) * 0.5;
    const y0 = baseY + li * lineH;

    for (let ci = 0; ci < chars.length; ci++) {
      const ch = chars[ci];
      const frac = charIdx / totalChars;
      charIdx++;
      const reveal = Math.max(0, Math.min(1, (unfold * 1.35 - frac * 0.55) * 2.4));
      if (reveal <= 0.01 || ch === ' ') continue;

      const x0 = startX + ci * charW;
      const lift = (1 - reveal) * 5;
      const a = alpha * reveal * (phrase.kind === 'prompt' ? 0.88 : 0.78);
      const strokes = STROKE_MAP[ch];

      if (strokes) {
        ctx.strokeStyle =
          phrase.kind === 'prompt'
            ? `rgba(244, 246, 248, ${a.toFixed(3)})`
            : `rgba(188, 228, 244, ${a.toFixed(3)})`;
        ctx.beginPath();
        for (let si = 0; si < strokes.length; si++) {
          const st = strokes[si];
          const maxSeg = Math.max(1, Math.ceil((st.length - 1) * reveal));
          for (let pi = 0; pi <= maxSeg && pi < st.length; pi++) {
            const px = x0 + st[pi][0] * (charW * 0.78);
            const py = y0 + lift + st[pi][1] * scale;
            if (pi === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      } else {
        const contour = sampleUnicodeGeometry(ch);
        ctx.fillStyle =
          phrase.kind === 'prompt'
            ? `rgba(244, 246, 248, ${(a * 0.92).toFixed(3)})`
            : `rgba(188, 228, 244, ${(a * 0.86).toFixed(3)})`;
        const pts = contour.points;
        const r = Math.max(0.85, scale * 0.048);
        for (let i = 0; i < pts.length; i += 2) {
          const px = x0 + pts[i] * charW * 1.12;
          const py = y0 + lift + pts[i + 1] * scale * 1.12;
          ctx.fillRect(px, py, r, r);
        }
      }
    }
  }

  // Subtle breathing geometric cursor hairline while typing (zero box/border)
  if (isLiveTyping && lines.length > 0) {
    const lastChars = Array.from(lines[lines.length - 1]);
    const cx = (width + lastChars.length * charW) * 0.5 + 3;
    const cy = baseY + (lines.length - 1) * lineH;
    const pulse = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(nowMs * 0.006));
    ctx.strokeStyle = `rgba(216, 244, 255, ${(pulse * alpha).toFixed(3)})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy + scale * 0.08);
    ctx.lineTo(cx, cy + scale * 1.02);
    ctx.stroke();
  }

  ctx.restore();
  return true;
}
