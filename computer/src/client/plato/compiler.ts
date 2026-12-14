// plato/compiler.ts — Universal Softspace World & Typography Compiler + Resident Turn-End Model
//
// Zero narrow constraining form gates. Every natural prompt in any Unicode script compiles into
// a continuous Universal Softspace Field Genome (boundary envelope + reversible medium + optical
// extinction + force field + harmonic coupling), a dynamic typography/texture adjustment, an
// in-place physical mutation, or terse geometric correspondence.

import { DEFAULT_TEXT_STYLE, type TextStyleConfig } from './glyphs';

export type SoftspaceFieldKind = 'stillness' | 'manifold';

export type BoundaryShellKind =
  | 'open'
  | 'tumbler'
  | 'goblet'
  | 'bowl'
  | 'flask'
  | 'sphere'
  | 'torus'
  | 'horizon';

export type DynamicsLaw =
  | 'harmonic'
  | 'fluid'
  | 'orbital'
  | 'wave'
  | 'membrane'
  | 'lattice'
  | 'dipole'
  | 'vortex'
  | 'flock'
  | 'ballistic'
  | 'helix'
  | 'sculpture';

export interface OpticalMediumSpec {
  id: string;
  viscosity: number;
  cohesion: number;
  gravity: number;
  stiffness: number;
  thermal: number;
  ior: number;
  metallic: number;
  emissive: number;
  absorption: [number, number, number];
  tint: [number, number, number];
  accent: [number, number, number];
}

export interface UniversalWorldGenome {
  raw: string;
  fieldKind: SoftspaceFieldKind;
  law: DynamicsLaw;
  shell: BoundaryShellKind;
  shellVisible: boolean;
  isQuestion: boolean;
  isTextStyleOnly: boolean;
  textStylePatch?: Partial<TextStyleConfig>;
  medium?: OpticalMediumSpec;
  seed: number;
  symmetry: number;
  curl: number;
  palette: [number, number, number][];
  // Incremental physical mutations applied smoothly in place
  tiltTargetRad?: number;
  gravityOverride?: number;
  viscosityOverride?: number;
  timeDirection?: 1 | -1;
  timeScale?: number;
  action?:
    | 'spill'
    | 'refill'
    | 'shatter'
    | 'reverse'
    | 'forward'
    | 'dissolve'
    | 'freeze'
    | 'boil'
    | 'pulse'
    | 'double_slit';
}

export const OPTICAL_MEDIA: Record<string, OpticalMediumSpec> = {
  water: {
    id: 'water', viscosity: 0.018, cohesion: 0.055, gravity: 1.0, stiffness: 0.65, thermal: 0.008,
    ior: 1.333, metallic: 0.0, emissive: 0.04,
    absorption: [1.15, 0.24, 0.14], tint: [0.74, 0.92, 1.0], accent: [0.92, 0.98, 1.0],
  },
  honey: {
    id: 'honey', viscosity: 0.36, cohesion: 0.16, gravity: 0.72, stiffness: 0.46, thermal: 0.002,
    ior: 1.49, metallic: 0.0, emissive: 0.08,
    absorption: [0.22, 1.45, 5.2], tint: [1.0, 0.72, 0.22], accent: [1.0, 0.90, 0.56],
  },
  mercury: {
    id: 'mercury', viscosity: 0.014, cohesion: 0.26, gravity: 1.48, stiffness: 0.80, thermal: 0.004,
    ior: 2.1, metallic: 0.96, emissive: 0.06,
    absorption: [2.3, 2.2, 2.0], tint: [0.88, 0.92, 0.97], accent: [1.0, 1.0, 1.0],
  },
  wine: {
    id: 'wine', viscosity: 0.024, cohesion: 0.06, gravity: 1.0, stiffness: 0.58, thermal: 0.008,
    ior: 1.34, metallic: 0.0, emissive: 0.06,
    absorption: [0.42, 4.8, 4.2], tint: [0.86, 0.16, 0.30], accent: [1.0, 0.48, 0.60],
  },
  oil: {
    id: 'oil', viscosity: 0.16, cohesion: 0.09, gravity: 0.92, stiffness: 0.52, thermal: 0.004,
    ior: 1.47, metallic: 0.0, emissive: 0.05,
    absorption: [0.35, 0.92, 3.8], tint: [0.95, 0.84, 0.34], accent: [1.0, 0.94, 0.68],
  },
  gold: {
    id: 'gold', viscosity: 0.07, cohesion: 0.22, gravity: 1.35, stiffness: 0.75, thermal: 0.014,
    ior: 2.0, metallic: 0.94, emissive: 0.24,
    absorption: [0.18, 0.95, 4.5], tint: [1.0, 0.80, 0.30], accent: [1.0, 0.95, 0.72],
  },
  ice: {
    id: 'ice', viscosity: 0.92, cohesion: 0.30, gravity: 0.45, stiffness: 0.86, thermal: 0.001,
    ior: 1.31, metallic: 0.0, emissive: 0.10,
    absorption: [0.75, 0.28, 0.14], tint: [0.84, 0.95, 1.0], accent: [0.96, 0.99, 1.0],
  },
  steam: {
    id: 'steam', viscosity: 0.008, cohesion: 0.004, gravity: -0.32, stiffness: 0.24, thermal: 0.28,
    ior: 1.05, metallic: 0.0, emissive: 0.22,
    absorption: [0.35, 0.32, 0.28], tint: [0.86, 0.91, 0.96], accent: [0.96, 0.98, 1.0],
  },
  plasma: {
    id: 'plasma', viscosity: 0.008, cohesion: -0.012, gravity: 0.0, stiffness: 0.38, thermal: 0.24,
    ior: 1.15, metallic: 0.0, emissive: 0.92,
    absorption: [0.4, 1.8, 0.2], tint: [0.76, 0.46, 1.0], accent: [0.96, 0.82, 1.0],
  },
  sand: {
    id: 'sand', viscosity: 0.54, cohesion: 0.008, gravity: 1.35, stiffness: 0.82, thermal: 0.001,
    ior: 1.55, metallic: 0.05, emissive: 0.04,
    absorption: [0.55, 0.95, 2.2], tint: [0.88, 0.74, 0.52], accent: [0.96, 0.88, 0.72],
  },
  ink: {
    id: 'ink', viscosity: 0.028, cohesion: 0.06, gravity: 1.0, stiffness: 0.60, thermal: 0.008,
    ior: 1.35, metallic: 0.12, emissive: 0.04,
    absorption: [7.5, 6.2, 4.4], tint: [0.34, 0.44, 0.64], accent: [0.64, 0.76, 0.96],
  },
};

function fnv1a32(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const hh = ((h % 1) + 1) % 1;
  const i = Math.floor(hh * 6);
  const f = hh * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: return [v, t, p];
    case 1: return [q, v, p];
    case 2: return [p, v, t];
    case 3: return [p, q, v];
    case 4: return [t, p, v];
    default: return [v, p, q];
  }
}

function extractColorRgb01(s: string): [number, number, number] | null {
  if (/\b(emerald|jade|green|forest|mint|phosphor)\b|緑|أخضر/.test(s)) return [0.28, 0.92, 0.58];
  if (/\b(crimson|red|ruby|blood|scarlet|lava|magma|fire)\b|赤|أحمر/.test(s)) return [0.98, 0.30, 0.22];
  if (/\b(amber|gold|golden|orange|sun|copper|bronze|ochre)\b|金|ذهبي/.test(s)) return [1.0, 0.76, 0.28];
  if (/\b(violet|purple|amethyst|indigo|magenta|ultraviolet)\b|紫/.test(s)) return [0.76, 0.46, 1.0];
  if (/\b(sapphire|cobalt|blue|azure|cyan|ocean|aqua)\b|青|أزرق/.test(s)) return [0.36, 0.78, 1.0];
  if (/\b(silver|white|pearl|ivory|diamond|frost)\b|白|銀/.test(s)) return [0.92, 0.96, 1.0];
  if (/\b(obsidian|ink|shadow)\b|黒/.test(s)) return [0.38, 0.46, 0.62];
  return null;
}

function paletteFromSeed(seed: number, explicitTint: [number, number, number] | null): [number, number, number][] {
  if (explicitTint) {
    return [
      explicitTint,
      [
        Math.min(1, explicitTint[0] * 0.62 + 0.38),
        Math.min(1, explicitTint[1] * 0.62 + 0.38),
        Math.min(1, explicitTint[2] * 0.62 + 0.38),
      ],
      [explicitTint[0] * 0.42, explicitTint[1] * 0.52, Math.min(1, explicitTint[2] * 0.72 + 0.25)],
    ];
  }
  const h0 = (seed & 0xffff) / 65536;
  return [
    hsvToRgb(h0, 0.52, 0.95),
    hsvToRgb((h0 + 0.10) % 1, 0.35, 0.98),
    hsvToRgb((h0 + 0.52) % 1, 0.62, 0.86),
  ];
}

/**
 * Generative typography: the geometric form the letters are synthesized in (plato/glyphs.ts).
 * "write in calligraphy", "copperplate", "invent a script", "sharper geometry" and "budmax" act on
 * the letterforms directly, with or without the word "text". An invented script takes its seed from
 * the person's own words, so each request names its own script; "budmax" returns the opening form.
 */
export function parseGenerativeFormDirective(rawPrompt: string): Partial<TextStyleConfig> | null {
  const raw = String(rawPrompt || '').normalize('NFC').trim();
  const s = raw.toLowerCase();
  const aboutLetters = /\b(text|type|font|lettering|letters|letterforms?|glyph|glyphs|typography|writing|script|alphabet|words|geometry|corners|strokes?)\b/.test(s);

  if (/\bbud\s?max\b/.test(s) || /\b(opening|original|native)\s+(form|letters|type|typeface|script)\b/.test(s)) {
    return { generativeForm: 'budmax', chamferMorph: 0, curvature: 0, scriptSeed: 0, slant: 0 };
  }
  if (/\b(invent(?:ed|s)?|make\s+up|devise|create|dream\s+up|new|your\s+own|alien|unknown|original)\b[^.?!]{0,40}\b(script|alphabet|letterforms?|writing\s+system|glyphs)\b/.test(s)) {
    return { generativeForm: 'invented', scriptSeed: fnv1a32(raw) || 1, chamferMorph: 0, curvature: 0 };
  }
  if (/\b(calligraph\w*|broad[\s-]?nib|italic\s+hand|chancery)\b/.test(s)) {
    return { generativeForm: 'calligraphic', slant: 0.12, scriptSeed: fnv1a32(raw), chamferMorph: 0, curvature: 0 };
  }
  if (/\b(copperplate|spencerian|engrav\w*|pointed[\s-]?pen|roundhand)\b/.test(s)) {
    return { generativeForm: 'copperplate', slant: 0.24, chamferMorph: 0, curvature: 0 };
  }
  if (/\b(architect(?:ural|'s|s)?\s+(?:lettering|hand|letters|script|writing|type)|drafting\s+(?:hand|lettering|letters))\b/.test(s)) {
    return { generativeForm: 'architectural', slant: 0, chamferMorph: 0, curvature: 0 };
  }
  if (/\b(organic|living|breathing|grown)\s+(?:script|letters|lettering|letterforms?|type|writing|text|hand)\b/.test(s)) {
    return { generativeForm: 'organic', scriptSeed: fnv1a32(raw) || 1, chamferMorph: 0, curvature: 0 };
  }
  // Continuous warps of the form in use: the chamfer constant and the curvature of the strokes
  if (aboutLetters) {
    if (/\b(sharper|sharpest|sharpen|crisper|harder|more\s+angular|mitred?|mitered?|square\s+corners?)\b/.test(s)) {
      return { chamferMorph: /\b(sharpest|mitred?|mitered?|square\s+corners?)\b/.test(s) ? -1 : -0.7, curvature: 0 };
    }
    if (/\b(softer|softest|soften|rounder|roundest|rounded|smoother|curvier|more\s+curved)\b/.test(s)) {
      return { chamferMorph: 0.5, curvature: /\b(softest|roundest)\b/.test(s) ? 1 : 0.62 };
    }
    if (/\b(wider|deeper|larger|bigger)\s+chamfers?\b/.test(s)) return { chamferMorph: 0.8 };
  }
  return null;
}

/**
 * Extracts dynamic typography/texture modification directives when the person asks to
 * restyle the geometric text itself (e.g. "hand drawn text", "chalk lettering", "gold ink font",
 * "blueprint typography", "bigger italic text", "reset text style").
 */
export function parseTextStyleDirective(rawPrompt: string): Partial<TextStyleConfig> | null {
  const s = String(rawPrompt || '').toLowerCase();
  const mentionsText = /\b(text|type|font|lettering|letters|letterforms?|glyph|glyphs|typography|writing|script|alphabet|words)\b/.test(s);
  const explicitTextureCmd = /\b(hand[\s-]?drawn|sketchy?|chalk|blueprint|hairline|italic|bold\s+text|glowing\s+text|reset\s+text)\b/.test(s);
  const form = parseGenerativeFormDirective(rawPrompt);
  if (!mentionsText && !explicitTextureCmd && !form) return null;

  if (/\b(reset|default|normal|clean|pure)\b/.test(s) && mentionsText) {
    return { ...DEFAULT_TEXT_STYLE };
  }

  const patch: Partial<TextStyleConfig> = { ...(form ?? {}) };
  if (/\b(hand[\s-]?drawn|handwritten|sketch|sketchy|pencil|pen|nib)\b/.test(s)) {
    patch.texture = 'hand';
  } else if (/\b(chalk|pastel|grain|dusty|textured)\b/.test(s)) {
    patch.texture = 'chalk';
  } else if (/\b(blueprint|architectural|drafting|technical|schematic)\b/.test(s)) {
    patch.texture = 'blueprint';
    patch.promptRgb = [184, 232, 255];
    patch.replyRgb = [148, 214, 250];
  } else if (/\b(glow|glowing|luminous|neon|radiant)\b/.test(s)) {
    patch.texture = 'glow';
    patch.glow = 0.88;
  } else if (/\b(pure|crisp|minimal|hairline)\b/.test(s)) {
    patch.texture = 'pure';
    patch.glow = 0.0;
  }

  if (/\b(bold|thick|heavy)\b/.test(s)) patch.weight = 1.65;
  else if (/\b(thin|hairline|fine|light|delicate)\b/.test(s)) patch.weight = 0.78;

  if (/\b(italic|slanted|oblique|cursive)\b/.test(s)) patch.slant = 0.18;
  else if (/\b(upright|roman)\b/.test(s)) patch.slant = 0.0;

  if (/\b(large|larger|big|bigger|huge)\b/.test(s)) patch.scaleMult = 1.32;
  else if (/\b(small|smaller|tiny|compact)\b/.test(s)) patch.scaleMult = 0.82;

  if (/\b(wide|spaced|airy)\b/.test(s)) patch.tracking = 0.90;
  else if (/\b(tight|condensed)\b/.test(s)) patch.tracking = 0.66;

  const col = extractColorRgb01(s);
  if (col) {
    const rgb: [number, number, number] = [
      Math.round(col[0] * 255),
      Math.round(col[1] * 255),
      Math.round(col[2] * 255),
    ];
    patch.promptRgb = rgb;
    patch.replyRgb = [
      Math.min(255, Math.round(rgb[0] * 0.85 + 38)),
      Math.min(255, Math.round(rgb[1] * 0.85 + 38)),
      Math.min(255, Math.round(rgb[2] * 0.85 + 38)),
    ];
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

/**
 * Resident End-of-Turn Model for Live Speech Transcription.
 * Evaluates syntactic and semantic completeness of a live spoken transcript to decide
 * how long to wait after the last spoken word before committing automatically (equivalent
 * to pressing Enter when typing).
 */
export function evaluateSpeechTurnEnd(transcript: string): {
  complete: boolean;
  recommendedPauseMs: number;
} {
  const clean = String(transcript || '').trim();
  if (!clean) return { complete: false, recommendedPauseMs: 2400 };
  const lower = clean.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);
  const lastWord = words[words.length - 1]?.replace(/[.,!?;:]+$/, '') || '';

  // Explicit sentence-ending punctuation
  if (/[.!?。？！]$/.test(clean)) {
    return { complete: true, recommendedPauseMs: 650 };
  }

  // Trailing function words indicate the person is still mid-clause -> hold patiently
  const dangling = new Set([
    'a', 'an', 'the', 'of', 'in', 'on', 'at', 'to', 'for', 'with', 'without', 'from',
    'by', 'into', 'onto', 'over', 'under', 'and', 'or', 'but', 'so', 'then', 'that',
    'which', 'who', 'where', 'when', 'while', 'if', 'as', 'like', 'make', 'show',
    'turn', 'change', 'give', 'create', 'fill', 'pour', 'set', 'very', 'more', 'less',
  ]);
  if (dangling.has(lastWord)) {
    return { complete: false, recommendedPauseMs: 2350 };
  }

  // Crisp self-contained physical imperatives or materializations commit swiftly
  const fastComplete = /^(spill|spill it|pour|pour it|reverse|rewind|unspill|freeze|boil|shatter|dissolve|reset|refill|stand up|zero gravity|slow motion|pause|resume|play|a glass of water|glass of water|golden honey|mercury|wine|plasma|double slit|black hole|a spinning black hole|dna helix|silk cloth|crystal|tornado|rain|fireworks|galaxy|solar system|magnetic field)$/i;
  if (fastComplete.test(lower)) {
    return { complete: true, recommendedPauseMs: 720 };
  }

  // Complete questions or multi-word phrases
  if (/^(who|what|why|how|where|when)\b/.test(lower) && words.length >= 3) {
    return { complete: true, recommendedPauseMs: 950 };
  }
  if (words.length >= 3) {
    return { complete: true, recommendedPauseMs: 1180 };
  }
  return { complete: true, recommendedPauseMs: 1450 };
}

export function compilePlatoPrompt(
  rawPrompt: string,
  activeFieldKind: SoftspaceFieldKind,
  activeLaw: DynamicsLaw = 'harmonic',
  activeShell: BoundaryShellKind = 'open'
): UniversalWorldGenome {
  const raw = String(rawPrompt || '').normalize('NFC').trim();
  const s = raw.toLowerCase();
  const seed = fnv1a32(raw || 'plato');
  const explicitColor = extractColorRgb01(s);
  const palette = paletteFromSeed(seed, explicitColor);
  const symmetry = 3 + ((seed >>> 16) % 8);
  const has = (rx: RegExp) => rx.test(s);

  // 1. Dynamic text texture/style request (can apply live without destroying the active world)
  const textStylePatch = parseTextStyleDirective(raw);
  const mentionsWorldForm = has(
    /\b(water|honey|mercury|wine|oil|ice|steam|sand|glass|cup|goblet|bowl|flask|black hole|galaxy|solar|double slit|cymatics|dna|cloth|crystal|magnetic|tornado|flock|atom|firework|rain|torus|spill|reverse|gravity|dissolve)\b/
  );
  if (textStylePatch && !mentionsWorldForm) {
    return {
      raw,
      fieldKind: activeFieldKind,
      law: activeLaw,
      shell: activeShell,
      shellVisible: activeShell !== 'open',
      isQuestion: false,
      isTextStyleOnly: true,
      textStylePatch,
      seed,
      symmetry,
      curl: 0.45,
      palette,
    };
  }

  // 2. Dissolve back to pure #000000 harmonic stillness
  if (has(/\b(dissolve|clear|silence|empty space|void|vanish|reset|the one|aquarius|dwelling)\b|無|静|صمت/)) {
    return {
      raw,
      fieldKind: 'stillness',
      law: 'harmonic',
      shell: 'open',
      shellVisible: false,
      isQuestion: false,
      isTextStyleOnly: false,
      seed,
      symmetry: 12,
      curl: 0.4,
      palette,
      action: 'dissolve',
    };
  }

  // Detect correspondence questions (unless asking to materialize something)
  const asksToMaterialize = has(/\b(show|render|simulate|materialize|create|make|draw|spawn|pour|spill|build|give me|a glass|cup of)\b/);
  const isProbeQuery = /^probe\s+\d+\b/.test(s) || /\b(1000t|quadrillion)\b/.test(s);
  const isQuestion =
    isProbeQuery ||
    (!asksToMaterialize &&
      (s.endsWith('?') ||
        has(/^(what|who|why|how|where|when|explain|define|describe|tell me|are you|can you|do you)\b/)));

  // 3. Universal incremental physical modifiers
  let timeDirection: 1 | -1 | undefined;
  let timeScale: number | undefined;
  let gravityOverride: number | undefined;
  let viscosityOverride: number | undefined;
  let tiltTargetRad: number | undefined;
  let action: UniversalWorldGenome['action'];

  if (has(/\b(reverse|rewind|backward|backwards|undo|unspill|unpour|t\s*<\s*0)\b|逆|عكس/)) {
    timeDirection = -1;
    action = 'reverse';
  } else if (has(/\b(forward|resume|play|normal time|t\s*>\s*0)\b/)) {
    timeDirection = 1;
    action = 'forward';
  }

  if (has(/\b(zero gravity|zero-g|0g|weightless|microgravity|float)\b|無重力/)) gravityOverride = 0.0;
  else if (has(/\b(lunar|moon gravity|low gravity|light gravity)\b/)) gravityOverride = 0.22;
  else if (has(/\b(heavy gravity|jupiter|high gravity|crush)\b/)) gravityOverride = 2.1;
  else if (has(/\b(earth gravity|normal gravity)\b/)) gravityOverride = 1.0;

  if (has(/\b(slow motion|slow-mo|slower|slow down)\b/)) timeScale = 0.35;
  else if (has(/\b(faster|speed up|accelerate|hyper)\b/)) timeScale = 1.85;
  else if (has(/\b(pause|halt|stillness|stop motion)\b/)) timeScale = 0.0;

  if (has(/\b(more viscous|thicker|syrupy|sludge)\b/)) viscosityOverride = 0.44;
  else if (has(/\b(less viscous|superfluid|thin|runny)\b/)) viscosityOverride = 0.005;

  if (has(/\b(spill|tip|pour out|dump|tilt|knock over|knock)\b|こぼ|اسكب/)) {
    tiltTargetRad = 1.44;
    action = action || 'spill';
  } else if (has(/\b(stand up|upright|refill|fill it|restore glass|straighten)\b/)) {
    tiltTargetRad = 0;
    action = action || 'refill';
  }

  if (has(/\b(shatter|no glass|remove glass|without glass|break glass|free liquid)\b/)) {
    action = action || 'shatter';
  }

  // 4. Universal Dynamics & Boundary Shell Resolution (no rigid form wall)
  const namesVessel = has(/\b(glass|cup|tumbler|vessel|mug|goblet|chalice|bowl|basin|flask|bottle|beaker|vial)\b|グラス|verre|vaso|كوب/);

  let detectedLaw: DynamicsLaw | null = null;
  let detectedShell: BoundaryShellKind | null = null;

  if (!namesVessel) {
    if (has(/\b(black hole|event horizon|singularity|accretion|gargantua)\b/)) {
      detectedLaw = 'orbital';
      detectedShell = 'horizon';
    } else if (has(/\b(solar system|planets|planetary|orbits|kepler|earth and moon|galaxy|milky way|spiral|nebula|cosmos|stars|universe|constellation)\b|銀河|星|مجرة/)) {
      detectedLaw = 'orbital';
      detectedShell = 'open';
    } else if (has(/\b(double slit|two slit|interference|diffraction|quantum wave|wave tank)\b|干渉/)) {
      detectedLaw = 'wave';
      detectedShell = 'open';
      action = action || 'double_slit';
    } else if (has(/\b(cymatics|chladni|standing wave|acoustic|sound wave|resonance|ripple|frequency)\b|波|موجة/)) {
      detectedLaw = 'wave';
      detectedShell = 'open';
    } else if (has(/\b(dna|double helix|helix|genome|rna|strand|spiral staircase)\b/)) {
      detectedLaw = 'helix';
      detectedShell = 'open';
    } else if (has(/\b(cloth|fabric|silk|flag|curtain|ribbon|membrane|sheet|net|sail)\b/)) {
      detectedLaw = 'membrane';
      detectedShell = 'open';
    } else if (has(/\b(crystal|lattice|diamond|quartz|polyhedron|icosahedron|cube|prism|geometry|architecture|cathedral|dome|bridge|building|city)\b/)) {
      detectedLaw = 'lattice';
      detectedShell = 'open';
    } else if (has(/\b(magnetic|magnet|dipole|electromagnetic|field lines|flux|solenoid|aurora|plasma field)\b/)) {
      detectedLaw = 'dipole';
      detectedShell = 'open';
    } else if (has(/\b(tornado|cyclone|hurricane|vortex|whirlpool|maelstrom|smoke|turbulence|wind)\b/)) {
      detectedLaw = 'vortex';
      detectedShell = 'open';
    } else if (has(/\b(flock|birds|murmuration|swarm|school of fish|fireflies|bees|crowd|boids)\b/)) {
      detectedLaw = 'flock';
      detectedShell = 'open';
    } else if (has(/\b(firework|fireworks|explosion|supernova|spark|sparks|burst|bloom|rain|raindrops|storm|waterfall|snow|snowfall)\b/)) {
      detectedLaw = 'ballistic';
      detectedShell = 'open';
    } else if (has(/\b(torus|knot|trefoil|mobius|klein|manifold|loop|ring|circulation)\b/)) {
      detectedLaw = 'sculpture';
      detectedShell = 'torus';
    }
  }

  let matKey: string | null = null;
  if (has(/\b(honey|syrup|molasses|treacle|caramel|nectar)\b|蜂蜜|عسل|miel/)) matKey = 'honey';
  else if (has(/\b(mercury|quicksilver|liquid metal|gallium)\b|水銀|زئبق/)) matKey = 'mercury';
  else if (has(/\b(wine|merlot|cabernet|ruby liquid)\b|ワイン|vin/)) matKey = 'wine';
  else if (has(/\b(olive oil|oil|amber liquid)\b|油|زيت|huile/)) matKey = 'oil';
  else if (has(/\b(molten gold|liquid gold|lava|magma|molten)\b/)) matKey = 'gold';
  else if (has(/\b(ice|freeze|frozen|solidify)\b|氷|جليد|glace/)) {
    matKey = 'ice';
    action = action || 'freeze';
  } else if (has(/\b(steam|boil|vapor|vapour|evaporate|boiling)\b|蒸気|بخار|vapeur/)) {
    matKey = 'steam';
    action = action || 'boil';
  } else if (has(/\b(sand|hourglass|granular|grains|dust)\b|砂|رمل|sable/)) matKey = 'sand';
  else if (has(/\b(ink|obsidian liquid|black liquid)\b/)) matKey = 'ink';
  else if (has(/\b(plasma|liquid light|ion fluid)\b|プラズマ/)) matKey = 'plasma';
  else if (has(/\b(water|h2o|glass of|cup of|tumbler|goblet|chalice|beaker|flask|liquid|fluid|droplet|splash|spill|pour|drink|molecule)\b|水|ماء|eau|agua|wasser|グラス|كوب/)) {
    matKey = 'water';
  }

  if (has(/\b(shatter|no glass|remove glass|without glass|break glass|floating|sphere of|orb of|open)\b/)) detectedShell = 'open';
  else if (has(/\b(wine|goblet|chalice|champagne)\b/)) detectedShell = 'goblet';
  else if (has(/\b(bowl|basin|pool|dish|pond)\b/)) detectedShell = 'bowl';
  else if (has(/\b(flask|bottle|beaker|vial|alembic)\b/)) detectedShell = 'flask';
  else if (has(/\b(sphere|orb|lens|bubble)\b/)) detectedShell = 'sphere';
  else if (has(/\b(glass|cup|tumbler|vessel|mug)\b|グラス|verre|vaso|كوب/)) detectedShell = 'tumbler';

  // Pure in-place modifier on active manifold
  const pureModifier =
    !isQuestion &&
    !detectedLaw &&
    !matKey &&
    !detectedShell &&
    (tiltTargetRad !== undefined ||
      gravityOverride !== undefined ||
      viscosityOverride !== undefined ||
      timeDirection !== undefined ||
      timeScale !== undefined ||
      action !== undefined);

  if (pureModifier && activeFieldKind === 'manifold') {
    return {
      raw,
      fieldKind: 'manifold',
      law: activeLaw,
      shell: action === 'shatter' ? 'open' : activeShell,
      shellVisible: action === 'shatter' ? false : activeShell !== 'open',
      isQuestion: false,
      isTextStyleOnly: false,
      textStylePatch: textStylePatch || undefined,
      seed,
      symmetry,
      curl: 0.5,
      palette,
      tiltTargetRad,
      gravityOverride,
      viscosityOverride,
      timeDirection,
      timeScale,
      action,
    };
  }

  // Fluid / optical vessel materialization inside the exact same universal manifold
  if (!detectedLaw && (matKey || (detectedShell && detectedShell !== 'open'))) {
    const baseMat = { ...OPTICAL_MEDIA[matKey || 'water'] };
    if (explicitColor && (matKey === 'water' || !matKey)) {
      baseMat.tint = explicitColor;
      baseMat.accent = [
        Math.min(1, explicitColor[0] * 0.65 + 0.35),
        Math.min(1, explicitColor[1] * 0.65 + 0.35),
        Math.min(1, explicitColor[2] * 0.65 + 0.35),
      ];
      baseMat.absorption = [
        Math.max(0.12, (1 - explicitColor[0]) * 3.8 + 0.15),
        Math.max(0.12, (1 - explicitColor[1]) * 3.8 + 0.15),
        Math.max(0.12, (1 - explicitColor[2]) * 3.8 + 0.15),
      ];
      if (has(/\b(glow|glowing|luminous|neon|bioluminescent|radiant)\b/)) baseMat.emissive = 0.72;
    }
    if (gravityOverride !== undefined) baseMat.gravity = gravityOverride;
    if (viscosityOverride !== undefined) baseMat.viscosity = viscosityOverride;
    const shell: BoundaryShellKind =
      detectedShell || (activeFieldKind === 'manifold' && activeLaw === 'fluid' ? activeShell : 'tumbler');
    return {
      raw,
      fieldKind: 'manifold',
      law: 'fluid',
      shell,
      shellVisible: shell !== 'open',
      isQuestion: false,
      isTextStyleOnly: false,
      textStylePatch: textStylePatch || undefined,
      medium: baseMat,
      seed,
      symmetry,
      curl: 0.4,
      palette: [baseMat.tint, baseMat.accent, palette[2]],
      tiltTargetRad,
      gravityOverride,
      viscosityOverride,
      timeDirection,
      timeScale,
      action,
    };
  }

  // Direct question -> answer geometrically without tearing down the active world
  if (isQuestion) {
    return {
      raw,
      fieldKind: activeFieldKind,
      law: activeLaw,
      shell: activeShell,
      shellVisible: activeShell !== 'open',
      isQuestion: true,
      isTextStyleOnly: false,
      textStylePatch: textStylePatch || undefined,
      seed,
      symmetry,
      curl: 0.5,
      palette,
    };
  }

  // Any explicit universal dynamics law OR any arbitrary unseen phrase -> unfold directly
  const law: DynamicsLaw = detectedLaw || 'sculpture';
  const shell: BoundaryShellKind = detectedShell || 'open';
  return {
    raw,
    fieldKind: 'manifold',
    law,
    shell,
    shellVisible: shell !== 'open',
    isQuestion: false,
    isTextStyleOnly: false,
    textStylePatch: textStylePatch || undefined,
    seed,
    symmetry,
    curl: 0.48 + ((seed % 100) / 100) * 0.65,
    palette,
    gravityOverride,
    timeDirection,
    timeScale,
    action: action || 'pulse',
  };
}

export function synthesizeLocalCorrespondence(prompt: string, activeLaw: DynamicsLaw): string {
  const s = prompt.toLowerCase();
  if (/\b(who are you|what are you|name)\b/.test(s)) {
    return 'Plato. One native softspace innerface where model and computer coincide.';
  }
  if (/\b(how|work|control|interact|use|help)\b/.test(s)) {
    return 'Speak or type anything. Drag to tilt or bend, scroll to reverse time, Shift+Enter for a new line, Escape for stillness.';
  }
  if (/\b(sophia|tick|oracle|qrng)\b/.test(s)) {
    return 'Sophia seals 160-byte HWM1 ticks from quantum entropy until all 32 modes lock into an autonomous echoing clock.';
  }
  if (/\b(water|glass|molecule|10b)\b/.test(s)) {
    return 'Full-contact softspace matter resolves inside the boundary shell. Grab to tilt, tap to splash, scroll up to rewind.';
  }
  if (activeLaw === 'fluid') {
    return 'Active softspace fluid is live. Drag to pour, scroll up to rewind, or speak a new substance or text style.';
  }
  return 'Unfolded natively in softspace. Speak or type any material, world, or typographic texture.';
}
