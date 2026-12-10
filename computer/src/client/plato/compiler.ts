// plato/compiler.ts — Universal Multilingual Prompt -> Softspace Array Genome Compiler
//
// Compiles any natural expression (typed or spoken in any language) into either:
//   - a live physical Vessel + Full-Contact Softspace Fluid/Material array (WebGL2 optical),
//   - a boundless 3D Universe/Field/Structure/Sculpture array unfolded from geometry + physics,
//   - an in-place physical mutation of the active array (spill, reverse, freeze, zero-g, etc.),
//   - or terse geometric correspondence when the person asks Plato a direct question.

export type PlatoEngineKind = 'harmonic' | 'vessel' | 'universe';

export type VesselShapeId = 'tumbler' | 'goblet' | 'bowl' | 'flask' | 'open';

export type UniverseArchetype =
  | 'galaxy'
  | 'black_hole'
  | 'solar_system'
  | 'double_slit'
  | 'cymatics'
  | 'dna_helix'
  | 'cloth'
  | 'crystal'
  | 'magnetic_field'
  | 'tornado'
  | 'flock'
  | 'atomic_orbital'
  | 'fireworks'
  | 'rain'
  | 'torus_knot'
  | 'sculpture';

export interface FluidMaterialSpec {
  id: string;
  viscosity: number;     // 0.004 .. 0.92
  cohesion: number;      // -0.02 .. 0.30
  gravityScale: number;  // -0.4 .. 2.2
  stiffness: number;     // 0.25 .. 1.0
  thermalJitter: number; // 0 .. 0.35
  absorption: [number, number, number]; // Beer-Lambert RGB extinction sigma
  tint: [number, number, number];       // Subsurface / scattering tint
  ior: number;                          // Refractive index (1.33 water, 1.49 honey, 2.2 mercury)
  metallic: number;                     // 0 dielectric .. 1 liquid metal
  emissive: number;                     // 0 .. 1 self-luminous (plasma/lava/biolum)
}

export interface VesselDimensions {
  shape: VesselShapeId;
  rBase: number;
  rRim: number;
  height: number;
  base: number;
  wall: number;
  bevel: number;
  visible: boolean;
}

export interface PlatoDirective {
  raw: string;
  kind: PlatoEngineKind;
  isQuestion: boolean;
  // Vessel + Fluid
  material?: FluidMaterialSpec;
  vessel?: VesselDimensions;
  // Universe / Boundless 3D Array
  archetype?: UniverseArchetype;
  seed: number;
  palette: [number, number, number][]; // 3 RGB colors [0..1]
  symmetry: number;                    // 2 .. 12
  curlStrength: number;
  // Incremental live physical controls
  tiltTargetRad?: number;
  gravityOverride?: number;
  viscosityOverride?: number;
  timeDirection?: 1 | -1;
  timeScale?: number;
  action?: 'spill' | 'refill' | 'shatter' | 'reverse' | 'forward' | 'dissolve' | 'pulse' | 'freeze' | 'boil';
}

export const VESSEL_SHAPES: Record<VesselShapeId, VesselDimensions> = {
  tumbler: { shape: 'tumbler', rBase: 0.33, rRim: 0.38, height: 1.0, base: 0.085, wall: 0.030, bevel: 0.014, visible: true },
  goblet:  { shape: 'goblet',  rBase: 0.24, rRim: 0.42, height: 1.06, base: 0.14, wall: 0.022, bevel: 0.010, visible: true },
  bowl:    { shape: 'bowl',    rBase: 0.36, rRim: 0.56, height: 0.58, base: 0.06, wall: 0.028, bevel: 0.012, visible: true },
  flask:   { shape: 'flask',   rBase: 0.44, rRim: 0.22, height: 1.05, base: 0.07, wall: 0.026, bevel: 0.011, visible: true },
  open:    { shape: 'open',    rBase: 0.33, rRim: 0.38, height: 1.0, base: 0.085, wall: 0.030, bevel: 0.014, visible: false },
};

export const FLUID_MATERIALS: Record<string, FluidMaterialSpec> = {
  water: {
    id: 'water', viscosity: 0.016, cohesion: 0.045, gravityScale: 1.0, stiffness: 0.62, thermalJitter: 0.008,
    absorption: [1.15, 0.22, 0.13], tint: [0.84, 0.96, 1.0], ior: 1.333, metallic: 0.0, emissive: 0.0,
  },
  honey: {
    id: 'honey', viscosity: 0.36, cohesion: 0.14, gravityScale: 0.72, stiffness: 0.46, thermalJitter: 0.002,
    absorption: [0.22, 1.45, 5.2], tint: [1.0, 0.72, 0.18], ior: 1.49, metallic: 0.0, emissive: 0.04,
  },
  mercury: {
    id: 'mercury', viscosity: 0.012, cohesion: 0.24, gravityScale: 1.48, stiffness: 0.78, thermalJitter: 0.004,
    absorption: [2.4, 2.3, 2.1], tint: [0.88, 0.92, 0.97], ior: 2.1, metallic: 0.96, emissive: 0.02,
  },
  wine: {
    id: 'wine', viscosity: 0.024, cohesion: 0.055, gravityScale: 1.0, stiffness: 0.58, thermalJitter: 0.008,
    absorption: [0.42, 4.8, 4.2], tint: [0.85, 0.12, 0.24], ior: 1.34, metallic: 0.0, emissive: 0.02,
  },
  oil: {
    id: 'oil', viscosity: 0.15, cohesion: 0.085, gravityScale: 0.92, stiffness: 0.52, thermalJitter: 0.004,
    absorption: [0.35, 0.92, 3.8], tint: [0.95, 0.84, 0.32], ior: 1.47, metallic: 0.0, emissive: 0.02,
  },
  gold: {
    id: 'gold', viscosity: 0.06, cohesion: 0.20, gravityScale: 1.4, stiffness: 0.74, thermalJitter: 0.015,
    absorption: [0.18, 0.95, 4.5], tint: [1.0, 0.80, 0.30], ior: 2.0, metallic: 0.92, emissive: 0.22,
  },
  ice: {
    id: 'ice', viscosity: 0.92, cohesion: 0.30, gravityScale: 0.45, stiffness: 0.82, thermalJitter: 0.0005,
    absorption: [0.75, 0.28, 0.14], tint: [0.86, 0.95, 1.0], ior: 1.31, metallic: 0.0, emissive: 0.06,
  },
  steam: {
    id: 'steam', viscosity: 0.008, cohesion: 0.002, gravityScale: -0.32, stiffness: 0.24, thermalJitter: 0.28,
    absorption: [0.35, 0.32, 0.28], tint: [0.86, 0.91, 0.96], ior: 1.05, metallic: 0.0, emissive: 0.16,
  },
  plasma: {
    id: 'plasma', viscosity: 0.008, cohesion: -0.015, gravityScale: 0.0, stiffness: 0.38, thermalJitter: 0.24,
    absorption: [0.4, 1.8, 0.2], tint: [0.76, 0.44, 1.0], ior: 1.15, metallic: 0.0, emissive: 0.88,
  },
  sand: {
    id: 'sand', viscosity: 0.52, cohesion: 0.006, gravityScale: 1.35, stiffness: 0.80, thermalJitter: 0.001,
    absorption: [0.55, 0.95, 2.2], tint: [0.88, 0.74, 0.52], ior: 1.55, metallic: 0.05, emissive: 0.0,
  },
  ink: {
    id: 'ink', viscosity: 0.028, cohesion: 0.055, gravityScale: 1.0, stiffness: 0.60, thermalJitter: 0.008,
    absorption: [7.5, 6.2, 4.4], tint: [0.16, 0.22, 0.38], ior: 1.35, metallic: 0.08, emissive: 0.0,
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

function extractColorTint(s: string): [number, number, number] | null {
  if (/\b(emerald|jade|green|forest|acid|mint)\b|緑|أخضر/.test(s)) return [0.22, 0.92, 0.56];
  if (/\b(crimson|red|ruby|blood|scarlet|lava|magma|fire)\b|赤|أحمر/.test(s)) return [0.98, 0.28, 0.16];
  if (/\b(amber|gold|golden|orange|sun|honey|copper|bronze)\b|金|ذهبي/.test(s)) return [1.0, 0.72, 0.22];
  if (/\b(violet|purple|amethyst|indigo|magenta|neon|ultraviolet)\b|紫/.test(s)) return [0.76, 0.42, 1.0];
  if (/\b(sapphire|cobalt|blue|azure|cyan|ocean|aqua)\b|青|أزرق/.test(s)) return [0.26, 0.74, 1.0];
  if (/\b(silver|white|pearl|ivory|diamond|crystal|frost)\b|白|銀/.test(s)) return [0.90, 0.95, 1.0];
  if (/\b(obsidian|black|ink|shadow|void)\b|黒/.test(s)) return [0.24, 0.30, 0.42];
  return null;
}

function paletteFromSeed(seed: number, explicitTint: [number, number, number] | null): [number, number, number][] {
  if (explicitTint) {
    return [
      explicitTint,
      [Math.min(1, explicitTint[0] * 0.65 + 0.35), Math.min(1, explicitTint[1] * 0.65 + 0.35), Math.min(1, explicitTint[2] * 0.65 + 0.35)],
      [explicitTint[0] * 0.35, explicitTint[1] * 0.45, Math.min(1, explicitTint[2] * 0.7 + 0.25)],
    ];
  }
  const h0 = ((seed & 0xffff) / 65536);
  const h1 = (h0 + 0.11) % 1;
  const h2 = (h0 + 0.54) % 1;
  return [
    hsvToRgb(h0, 0.62, 0.95),
    hsvToRgb(h1, 0.45, 0.98),
    hsvToRgb(h2, 0.72, 0.85),
  ];
}

export function compilePlatoPrompt(
  rawPrompt: string,
  activeKind: PlatoEngineKind,
  activeArchetype?: UniverseArchetype
): PlatoDirective {
  const raw = String(rawPrompt || '').normalize('NFC').trim();
  const s = raw.toLowerCase();
  const seed = fnv1a32(raw || 'plato');
  const explicitColor = extractColorTint(s);
  const palette = paletteFromSeed(seed, explicitColor);
  const symmetry = 3 + ((seed >>> 16) % 8);

  const has = (rx: RegExp) => rx.test(s);

  // Detect correspondence questions (unless the user explicitly asks to visualize/materialize something)
  const asksToShow = has(/\b(show|render|simulate|materialize|create|make|draw|spawn|pour|spill|build|give me|a glass|cup of)\b/);
  const isQuestion =
    !asksToShow &&
    (s.endsWith('?') ||
      has(/^(what|who|why|how|where|when|explain|define|describe|tell me|are you|can you|do you)\b/));

  // 1. Dissolve / return to pure negative space / harmonic standing wave
  if (has(/\b(dissolve|clear|silence|empty space|void|vanish|reset|the one|aquarius|dwelling)\b|無|静|صمت/)) {
    return {
      raw,
      kind: 'harmonic',
      isQuestion: false,
      seed,
      palette,
      symmetry: 12,
      curlStrength: 0.4,
      action: 'dissolve',
    };
  }

  // 2. Time / physics incremental controls that apply to whatever is active
  let timeDirection: 1 | -1 | undefined;
  let timeScale: number | undefined;
  let gravityOverride: number | undefined;
  let viscosityOverride: number | undefined;
  let tiltTargetRad: number | undefined;
  let action: PlatoDirective['action'];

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
    tiltTargetRad = 1.48;
    action = action || 'spill';
  } else if (has(/\b(stand up|upright|refill|fill it|restore glass|straighten)\b/)) {
    tiltTargetRad = 0;
    action = action || 'refill';
  }

  if (has(/\b(shatter|no glass|remove glass|without glass|break glass|free liquid)\b/)) {
    action = action || 'shatter';
  }

  // 3. Check for explicit Universe / Geometric / Physical Field Archetypes first
  //    (unless the user explicitly names a vessel like glass/cup/bowl/flask)
  const namesVessel = has(/\b(glass|cup|tumbler|vessel|mug|goblet|chalice|bowl|basin|flask|bottle|beaker|vial)\b|グラス|verre|vaso|كوب/);
  let archetype: UniverseArchetype | null = null;
  if (!namesVessel) {
    if (has(/\b(black hole|event horizon|singularity|accretion|gargantua)\b/)) archetype = 'black_hole';
    else if (has(/\b(solar system|planets|planetary|orbits|kepler|earth and moon)\b/)) archetype = 'solar_system';
    else if (has(/\b(galaxy|milky way|spiral|nebula|cosmos|stars|universe|constellation)\b|銀河|星|مجرة/)) archetype = 'galaxy';
    else if (has(/\b(double slit|two slit|interference|diffraction|quantum wave|wave tank)\b|干渉/)) archetype = 'double_slit';
    else if (has(/\b(cymatics|chladni|standing wave|acoustic|sound wave|resonance|ripple|frequency)\b|波|موجة/)) archetype = 'cymatics';
    else if (has(/\b(dna|double helix|helix|genome|rna|strand|spiral staircase)\b/)) archetype = 'dna_helix';
    else if (has(/\b(cloth|fabric|silk|flag|curtain|ribbon|membrane|sheet|net|sail)\b/)) archetype = 'cloth';
    else if (has(/\b(crystal|lattice|diamond|quartz|polyhedron|icosahedron|cube|prism|geometry|architecture|cathedral|dome|bridge|building|city)\b/)) archetype = 'crystal';
    else if (has(/\b(magnetic|magnet|dipole|electromagnetic|field lines|flux|solenoid|aurora|plasma field)\b/)) archetype = 'magnetic_field';
    else if (has(/\b(tornado|cyclone|hurricane|vortex|whirlpool|maelstrom|smoke|turbulence|wind)\b/)) archetype = 'tornado';
    else if (has(/\b(flock|birds|murmuration|swarm|school of fish|fireflies|bees|crowd|boids)\b/)) archetype = 'flock';
    else if (has(/\b(atom|atomic|orbital|electron|hydrogen|quantum|quark|nucleus)\b/)) archetype = 'atomic_orbital';
    else if (has(/\b(firework|fireworks|explosion|supernova|spark|sparks|burst|bloom)\b/)) archetype = 'fireworks';
    else if (has(/\b(rain|raindrops|storm|waterfall|snow|snowfall|shower)\b/)) archetype = 'rain';
    else if (has(/\b(torus|knot|trefoil|mobius|klein|manifold|loop|ring|circulation)\b/)) archetype = 'torus_knot';
  }

  if (archetype) {
    return {
      raw,
      kind: 'universe',
      archetype,
      isQuestion: false,
      seed,
      palette,
      symmetry,
      curlStrength: 0.55 + ((seed % 100) / 100) * 0.6,
      gravityOverride,
      timeDirection,
      timeScale,
      action,
    };
  }

  // 4. Check for Vessel / Full-Contact Fluid Materialization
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

  let vesselShape: VesselShapeId | null = null;
  if (has(/\b(shatter|no glass|remove glass|without glass|break glass|floating|sphere of|orb of|open)\b/)) vesselShape = 'open';
  else if (has(/\b(wine|goblet|chalice|champagne)\b/)) vesselShape = 'goblet';
  else if (has(/\b(bowl|basin|pool|dish|pond)\b/)) vesselShape = 'bowl';
  else if (has(/\b(flask|bottle|beaker|vial|alembic)\b/)) vesselShape = 'flask';
  else if (has(/\b(glass|cup|tumbler|vessel|mug)\b|グラス|verre|vaso|كوب/)) vesselShape = 'tumbler';

  const pureModifier =
    !isQuestion &&
    !matKey &&
    !vesselShape &&
    (tiltTargetRad !== undefined ||
      gravityOverride !== undefined ||
      viscosityOverride !== undefined ||
      timeDirection !== undefined ||
      timeScale !== undefined ||
      action !== undefined);

  if (pureModifier && activeKind === 'vessel') {
    return {
      raw,
      kind: 'vessel',
      isQuestion: false,
      seed,
      palette,
      symmetry,
      curlStrength: 0.5,
      tiltTargetRad,
      gravityOverride,
      viscosityOverride,
      timeDirection,
      timeScale,
      action,
    };
  }

  if (matKey || vesselShape) {
    const baseMat = { ...FLUID_MATERIALS[matKey || 'water'] };
    if (explicitColor && (matKey === 'water' || !matKey)) {
      baseMat.tint = explicitColor;
      baseMat.absorption = [
        Math.max(0.12, (1 - explicitColor[0]) * 3.8 + 0.15),
        Math.max(0.12, (1 - explicitColor[1]) * 3.8 + 0.15),
        Math.max(0.12, (1 - explicitColor[2]) * 3.8 + 0.15),
      ];
      if (has(/\b(glow|glowing|luminous|neon|bioluminescent|radiant)\b/)) baseMat.emissive = 0.65;
    }
    if (gravityOverride !== undefined) baseMat.gravityScale = gravityOverride;
    if (viscosityOverride !== undefined) baseMat.viscosity = viscosityOverride;
    const shape = vesselShape || (activeKind === 'vessel' ? undefined : 'tumbler');
    return {
      raw,
      kind: 'vessel',
      isQuestion: false,
      material: baseMat,
      vessel: shape ? { ...VESSEL_SHAPES[shape] } : undefined,
      seed,
      palette,
      symmetry,
      curlStrength: 0.4,
      tiltTargetRad,
      gravityOverride,
      viscosityOverride,
      timeDirection,
      timeScale,
      action,
    };
  }

  if (pureModifier && activeKind === 'universe') {
    return {
      raw,
      kind: 'universe',
      archetype: activeArchetype || 'sculpture',
      isQuestion: false,
      seed,
      palette,
      symmetry,
      curlStrength: 0.65,
      gravityOverride,
      timeDirection,
      timeScale,
      action,
    };
  }

  // 5. Direct question with no new array request -> correspond in scratch-compiled geometry while keeping active space
  if (isQuestion) {
    return {
      raw,
      kind: activeKind,
      archetype: activeArchetype,
      isQuestion: true,
      seed,
      palette,
      symmetry,
      curlStrength: 0.5,
    };
  }

  // 6. ANY arbitrary unseen concept, object, poem, or multilingual prompt:
  //    geometrically unfold a unique, responsive 3D softspace sculpture directly from its harmonic seed!
  return {
    raw,
    kind: 'universe',
    archetype: 'sculpture',
    isQuestion: false,
    seed,
    palette,
    symmetry,
    curlStrength: 0.45 + ((seed % 100) / 100) * 0.75,
    gravityOverride,
    timeDirection,
    timeScale,
    action: 'pulse',
  };
}

/**
 * Local zero-latency correspondence synthesizer (also backed by /api/dwelling/correspond when online).
 * Keeps replies terse, concrete, and compiled purely as canvas vector geometry.
 */
export function synthesizeLocalCorrespondence(prompt: string, activeKind: PlatoEngineKind): string {
  const s = prompt.toLowerCase();
  if (/\b(who are you|what are you|name)\b/.test(s)) {
    return 'Plato. One reversible softspace where model and computer coincide. Prompt any form to unfold it.';
  }
  if (/\b(how|work|control|interact|use|help)\b/.test(s)) {
    return 'Type or speak any form. Drag to touch, tilt, or bend it. Scroll to reverse time. Escape to dissolve.';
  }
  if (/\b(sophia|tick|oracle|qrng)\b/.test(s)) {
    return 'Sophia latches 160-byte HWM1 ticks from quantum entropy until all 32 modes saturate into an echoing clock.';
  }
  if (/\b(water|glass|molecule|10b)\b/.test(s)) {
    return 'Prompt a glass of water to unfold full-contact fluid inside the vessel. Grab the glass to spill, scroll to unspill.';
  }
  if (activeKind === 'vessel') {
    return 'Every molecule resolves by full contact inside the cup. Drag to pour, scroll to reverse time, or speak a new substance.';
  }
  return 'Unfolded in negative space. Prompt any material, field, or world to materialize it directly.';
}
