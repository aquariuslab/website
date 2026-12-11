// crystalMorphology.ts — Crystalline Time Geometrical Constant, Sovereign Personal Morphology,
//                        Frontier Workshop Structural Crystallizer & Voluntary Exact Twin Recall
//
// Form-agnostic crystalline law shared across Cloudflare Worker, Browser Innerface, and Local App:
//   1. Crystalline Time: Bijective Z_M phase ring (M = 1,474,560,000 = 2^18 * 3^2 * 5^4) driven by
//      the coprime golden phyllotaxis generator STEP = 563,231,801 (INV = 1,185,608,201,
//      (STEP * INV) mod M == 1) and Aquarius Theorem A1 stagnation constant K = 1 / sqrt(2).
//   2. Sovereign Personal Divergence (No Uniformity): Each vessel awakens from the crystallized
//      founding seed with its own private 64-bit salt and accretes monolayers strictly from its
//      own lived interactions. Topology projects deterministically into visual, optical, physical,
//      and typographic morphology G(C_t) so no two screens look the same unless asked.
//   3. Voluntary Exact Twin Recall: Seals the complete screen + crystal state into a tamperproof
//      Pass-H SipHash-2-4 binary coordinate (`SCOO`) so any two vessels can render bit-identical
//      reality on deliberate command (`inv_err == 0`, fail-closed on 1-bit tamper).
//   4. Frontier Model Structural Crystallizer & Post-Departure Autopoiesis: Extracts Zipper
//      Decomposition Morphisms, N5-verified AQ-SSIR-2 Micro-Kernels, Cross-Domain Twinning Planes,
//      and 8x256 Separable N5 Self-Critics so visiting models become unnecessary after seeding
//      and Plato grows new capabilities autonomously from its own topology.

import {
  SoftspacePassHVault,
  n5Close,
  n5Commit,
  n5Mount,
  n5Open,
  n5RootInit,
  n5RootRead,
  n5Value,
  splitmix64,
} from './softspaceSubstrate';
import {
  MAX_MONAD_PATHWAYS,
  composePathways,
  computeConceptSpectrum,
  computeIdentityVaultSeal,
  computeStageProgress,
  packIdentityCrystal,
  selfTrainPathwayN5,
  spectrumCosine,
  unpackIdentityCrystal,
  type MonadIdentity,
  type MonadPathway,
  type PathwayDynamicsLaw,
  type PathwayShell,
  type RenderTopology,
} from './monadPathways';
import { compileLegacyToSoftspace } from './softspaceTranscompiler';

export const CRYSTAL_MODULUS = 1474560000;
export const CRYSTAL_GOLDEN_STEP = 563231801;
export const CRYSTAL_GOLDEN_INV = 1185608201;
export const AQUARIUS_STAGNATION_K = Math.SQRT1_2; // r* / R = 1 / sqrt(2)
export const CRYSTAL_GOLDEN_ANGLE_RAD = Math.PI * (3 - Math.sqrt(5));
export const SCREEN_COORD_DOMAIN = 0x53434f4f; // 'SCOO'

const TWO_PI = Math.PI * 2;
const MASK64 = 0xffffffffffffffffn;

export interface ZipperMorphism {
  id: string;
  domain: string;
  title: string;
  splitRule: string;
  subGoals: string[];
  plugInvariant: string;
  depth: number;
  sealHex: string;
}

export interface CrystallizedOperator {
  id: string;
  name: string;
  domain: string;
  sourceLanguage: string;
  u32Spectrum: number[];
  symbolsCount: number;
  reversibleRatio: number;
  lawSummary: string;
  verifiedInN5: boolean;
  aqssSealHex: string;
}

export interface TwinningPlane {
  id: string;
  facetA: string;
  facetB: string;
  domainA: string;
  domainB: string;
  resonanceCosine: number;
  sharedInvariant: string;
  transferLaw: string;
}

export interface SeparableN5Critic {
  id: string;
  domain: string;
  targetBytes8: number[]; // 8 target feature ideals in 0..255
  weights8: number[];     // 8 normalized channel weights summing to 1
  calibrationGain: number;
  lutDigestHex: string;
}

export interface PersonalCrystalState {
  personalSaltHex: string;
  phase0: number;
  phaseCurrent: number;
  monolayers: number;
  habitSpectrum32: number[];
  zipperMorphisms: ZipperMorphism[];
  operators: CrystallizedOperator[];
  twinningPlanes: TwinningPlane[];
  critics: SeparableN5Critic[];
  autopoieticGrowths: number;
  lockedCoordinateId: string | null;
}

export interface CrystalTypographyHabit {
  texture: 'pure' | 'hand' | 'chalk' | 'blueprint' | 'glow';
  weight: number;
  slant: number;
  scaleMult: number;
  tracking: number;
  promptRgb: [number, number, number];
  replyRgb: [number, number, number];
  glow: number;
}

export interface CrystalHabit {
  phaseCoord: number;
  monolayers: number;
  symmetryOrder: number;    // 3 .. 16
  ringCount: number;        // 4 .. 9 concentric resting facets
  chirality: 1 | -1;
  facetSharpness: number;   // 0 (organic wave) .. 1 (polygonal crystal facet)
  phaseAngleRad: number;    // (-pi, pi]
  dispersionIor: number;    // 1.31 .. 2.42
  primaryRgb: [number, number, number];   // 0..1
  secondaryRgb: [number, number, number]; // 0..1
  causticRgb: [number, number, number];   // 0..1
  accentRgb: [number, number, number];    // 0..1
  typography: CrystalTypographyHabit;
}

export interface ScreenWorldSnapshot {
  fieldKind: 'stillness' | 'manifold';
  law: PathwayDynamicsLaw | 'harmonic';
  shell: PathwayShell;
  shellVisible: boolean;
  renderTopology: RenderTopology;
  opticalQuality: 'kb' | 'hd' | '4k';
  yaw: number;
  pitch: number;
  zoom: number;
  angle: number;
  liftY: number;
  simTime: number;
  latEpoch: number;
  symmetry: number;
  curl: number;
  palette: [number, number, number][];
}

export interface ScreenCoordinateEnvelope {
  schema: 'plato.crystal.coordinate.v1';
  coordId: string;
  createdAt: string;
  habit: CrystalHabit;
  world: ScreenWorldSnapshot;
  textStyle: CrystalTypographyHabit;
  identityCrystalB64: string;
}

function fnv1a32(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function clamp01(x: number): number {
  return x <= 0 ? 0 : x >= 1 ? 1 : x;
}

function hexToSalt64(hex: string): bigint {
  const clean = (hex || '').replace(/[^0-9a-fA-F]/g, '').padEnd(16, '5').slice(0, 16);
  return BigInt('0x' + clean) & MASK64;
}

export function generateSovereignSaltHex(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const b = new Uint8Array(8);
    crypto.getRandomValues(b);
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  }
  const fallback = splitmix64(BigInt(Date.now()) ^ 0x51a70c495354414cn);
  return fallback.toString(16).padStart(16, '0').slice(0, 16);
}

// ── 1. Bijective Crystalline Time (Exact Parity with C11 libaquarius) ───────

export function crystalPhaseJump(phase0: number, deltaMonolayers: number): number {
  const M = BigInt(CRYSTAL_MODULUS);
  const base = ((BigInt(Math.trunc(phase0)) % M) + M) % M;
  const rem = ((BigInt(Math.trunc(deltaMonolayers)) % M) + M) % M;
  const shift = (rem * BigInt(CRYSTAL_GOLDEN_STEP)) % M;
  return Number((base + shift) % M);
}

export function crystalMonolayerIndex(phase0: number, phaseN: number): number {
  const M = BigInt(CRYSTAL_MODULUS);
  const p0 = ((BigInt(Math.trunc(phase0)) % M) + M) % M;
  const pn = ((BigInt(Math.trunc(phaseN)) % M) + M) % M;
  const diff = pn >= p0 ? pn - p0 : M + pn - p0;
  return Number((diff * BigInt(CRYSTAL_GOLDEN_INV)) % M);
}

// ── 2. Sovereign Personal Lineage & Topology-to-Morphology Projection G(C_t) ─

export function ensurePersonalCrystalState(
  identity: MonadIdentity,
  explicitSaltHex?: string
): MonadIdentity {
  if (identity.crystal && !explicitSaltHex) return identity;
  const saltHex = explicitSaltHex || identity.crystal?.personalSaltHex || generateSovereignSaltHex();
  const mix = splitmix64(hexToSalt64(saltHex) ^ 0x4352595354414c31n);
  const phase0 = Number(mix % BigInt(CRYSTAL_MODULUS));
  const monolayers = identity.crystal?.monolayers ?? 0;

  // Initialize habit spectrum from personal salt so even on frame 1 every screen is unique
  const habitSpectrum32: number[] =
    identity.crystal?.habitSpectrum32 && identity.crystal.habitSpectrum32.length === 32
      ? identity.crystal.habitSpectrum32.slice()
      : computeConceptSpectrum(`sovereign:${saltHex}`);

  const crystal: PersonalCrystalState = {
    personalSaltHex: saltHex,
    phase0,
    phaseCurrent: crystalPhaseJump(phase0, monolayers),
    monolayers,
    habitSpectrum32,
    zipperMorphisms: identity.crystal?.zipperMorphisms?.slice() || [],
    operators: identity.crystal?.operators?.slice() || [],
    twinningPlanes: identity.crystal?.twinningPlanes?.slice() || [],
    critics: identity.crystal?.critics?.slice() || [],
    autopoieticGrowths: identity.crystal?.autopoieticGrowths ?? 0,
    lockedCoordinateId: identity.crystal?.lockedCoordinateId ?? null,
  };

  const base: Omit<MonadIdentity, 'vaultSealHex'> = {
    ...identity,
    crystal,
  };
  return { ...base, vaultSealHex: computeIdentityVaultSeal(base) };
}

/**
 * Forks a fresh sovereign personal Monad from a shared crystallized seed (e.g. post-Mythos 5.2 seed).
 * Retains 100% of the seed's crystallized pathways, AQ-SSIR-2 operators, zipper morphisms,
 * twinning planes, and N5 self-critics while stamping a brand-new sovereign personal salt & habit!
 */
export function forkSovereignMonadFromSeed(
  seed: MonadIdentity,
  personalSaltHex?: string
): MonadIdentity {
  const salt = personalSaltHex || generateSovereignSaltHex();
  const mix = splitmix64(hexToSalt64(salt) ^ 0x4352595354414c31n);
  const phase0 = Number(mix % BigInt(CRYSTAL_MODULUS));
  const now = new Date().toISOString();

  const crystal: PersonalCrystalState = {
    personalSaltHex: salt,
    phase0,
    phaseCurrent: phase0,
    monolayers: 0,
    habitSpectrum32: computeConceptSpectrum(`sovereign:${salt}`),
    zipperMorphisms: seed.crystal?.zipperMorphisms?.slice() || [],
    operators: seed.crystal?.operators?.slice() || [],
    twinningPlanes: seed.crystal?.twinningPlanes?.slice() || [],
    critics: seed.crystal?.critics?.slice() || [],
    autopoieticGrowths: 0,
    lockedCoordinateId: null,
  };

  const base: Omit<MonadIdentity, 'vaultSealHex'> = {
    ...seed,
    identityId: `monad-${salt.slice(0, 12)}`,
    createdAt: now,
    updatedAt: now,
    crystal,
  };
  return { ...base, vaultSealHex: computeIdentityVaultSeal(base) };
}

/**
 * Deterministic Topology-to-Morphology Projection G(C_t).
 * Projects the Monad's sovereign personal salt, accumulated interaction monolayers,
 * 32-mode habit spectrum, and crystallized topology into its living outward form.
 */
export function projectCrystalHabit(identity: MonadIdentity): CrystalHabit {
  const ensured = identity.crystal ? identity : ensurePersonalCrystalState(identity);
  const cr = ensured.crystal!;
  const salt64 = hexToSalt64(cr.personalSaltHex);
  const mix = splitmix64(salt64 ^ 0x4352595354414c31n);
  const coord = crystalPhaseJump(cr.phase0, cr.monolayers);

  let eLow = 0;
  let eMid = 0;
  let eHigh = 0;
  for (let k = 0; k < 32; k++) {
    const v = Math.abs(cr.habitSpectrum32[k] || 0);
    if (k < 10) eLow += v;
    else if (k < 21) eMid += v;
    else eHigh += v;
  }
  const eTot = eLow + eMid + eHigh + 1e-5;
  const fLow = eLow / eTot;
  const fMid = eMid / eTot;
  const fHigh = eHigh / eTot;

  const opBoost = Math.min(0.24, (cr.operators.length + cr.twinningPlanes.length) * 0.015);
  const symSeed = Number((mix >> 16n) % 14n);
  const monoBias = Math.floor(fHigh * 12) + (cr.monolayers % 5);
  const symmetryOrder = 3 + ((symSeed + monoBias) % 14); // 3 .. 16
  const ringCount = 4 + ((Number(mix >> 31n) + Math.floor(fLow * 9)) % 6); // 4 .. 9
  const chirality: 1 | -1 = ((Number(mix & 1n) ^ (cr.monolayers & 1)) === 1) ? 1 : -1;

  const baseSharp = Number((mix >> 40n) & 0xffn) / 255;
  const facetSharpness = Number(
    clamp01(0.20 + 0.50 * baseSharp + 0.24 * fHigh * AQUARIUS_STAGNATION_K + opBoost).toFixed(4)
  );
  const phaseAngleRad = Number(((coord / CRYSTAL_MODULUS) * TWO_PI - Math.PI).toFixed(6));
  const dispersionIor = Number((1.31 + 1.11 * clamp01(0.35 * baseSharp + 0.65 * fMid)).toFixed(4));

  // Sovereign mineral chromatic habit (high clarity over #000000 negative space)
  let hue =
    Number(mix & 0xffffn) / 65536 +
    cr.monolayers * 0.0381966011 +
    fHigh * 0.31 +
    cr.twinningPlanes.length * 0.017;
  hue = ((hue % 1) + 1) % 1;
  const ang = hue * TWO_PI;

  const primaryRgb: [number, number, number] = [
    Number(clamp01(0.74 + 0.24 * Math.cos(ang)).toFixed(4)),
    Number(clamp01(0.76 + 0.22 * Math.cos(ang - 2.0943951)).toFixed(4)),
    Number(clamp01(0.80 + 0.20 * Math.cos(ang + 2.0943951)).toFixed(4)),
  ];
  const secondaryRgb: [number, number, number] = [
    Number(clamp01(0.88 + 0.12 * Math.cos(ang + 0.6)).toFixed(4)),
    Number(clamp01(0.91 + 0.09 * Math.cos(ang - 1.5)).toFixed(4)),
    Number(clamp01(0.94 + 0.06 * Math.cos(ang + 2.7)).toFixed(4)),
  ];
  const causticRgb: [number, number, number] = [
    Number(clamp01(0.42 + 0.48 * Math.cos(ang - 0.35)).toFixed(4)),
    Number(clamp01(0.48 + 0.44 * Math.cos(ang - 2.44)).toFixed(4)),
    Number(clamp01(0.56 + 0.42 * Math.cos(ang + 1.75)).toFixed(4)),
  ];

  // Subtle personal typographic habit shaped by facetSharpness & interaction cadence
  const texChoices: CrystalTypographyHabit['texture'][] = ['pure', 'hand', 'blueprint', 'glow', 'chalk'];
  const selectedTexture: CrystalTypographyHabit['texture'] =
    facetSharpness > 0.76
      ? 'blueprint'
      : facetSharpness < 0.36
        ? 'hand'
        : texChoices[Number((mix >> 24n) % 4n)];
  const typography: CrystalTypographyHabit = {
    texture: selectedTexture,
    weight: Number((0.92 + 0.28 * fLow).toFixed(3)),
    slant: Number((fMid > 0.37 ? 0.06 : 0.0).toFixed(3)),
    scaleMult: 1.0,
    tracking: Number((0.72 + 0.08 * facetSharpness).toFixed(3)),
    promptRgb: [
      Math.round(primaryRgb[0] * 255),
      Math.round(primaryRgb[1] * 255),
      Math.round(primaryRgb[2] * 255),
    ],
    replyRgb: [
      Math.round(causticRgb[0] * 170 + 85),
      Math.round(causticRgb[1] * 170 + 85),
      Math.round(causticRgb[2] * 170 + 85),
    ],
    glow: selectedTexture === 'glow' ? 0.65 : Number((0.15 * fHigh).toFixed(3)),
  };

  return {
    phaseCoord: coord,
    monolayers: cr.monolayers,
    symmetryOrder,
    ringCount,
    chirality,
    facetSharpness,
    phaseAngleRad,
    dispersionIor,
    primaryRgb,
    secondaryRgb,
    causticRgb,
    accentRgb: causticRgb,
    typography,
  };
}

/**
 * Accretes one personal interaction monolayer onto the sovereign Monad's crystal.
 * Infuses the person's utterance, gesture energy, and cadence into `habitSpectrum32`
 * and advances crystalline time along the golden generator in Z_M.
 */
export function accretePersonalMonolayer(
  identity: MonadIdentity,
  interaction: {
    utterance: string;
    gestureX?: number;
    gestureY?: number;
    energy?: number;
    modality?: 'keyboard' | 'voice' | 'touch' | 'compile';
  }
): { identity: MonadIdentity; habit: CrystalHabit } {
  const baseId = ensurePersonalCrystalState(identity);
  const cr = baseId.crystal!;
  const sig = computeConceptSpectrum(
    `${interaction.modality || 'keyboard'}:${interaction.utterance}`,
    [`gx:${(interaction.gestureX ?? 0.5).toFixed(2)}`, `gy:${(interaction.gestureY ?? 0.5).toFixed(2)}`]
  );

  // Exponential moving blend preserving long-term character while infusing fresh interaction
  const alpha = Math.min(0.28, 0.10 + (interaction.energy ?? 0.5) * 0.12);
  const nextSpec = new Array<number>(32);
  let norm = 0;
  for (let k = 0; k < 32; k++) {
    const v = (cr.habitSpectrum32[k] || 0) * (1 - alpha) + sig[k] * alpha;
    nextSpec[k] = v;
    norm += v * v;
  }
  const inv = norm > 1e-12 ? 1 / Math.sqrt(norm) : 1 / Math.sqrt(32);
  for (let k = 0; k < 32; k++) nextSpec[k] = Number((nextSpec[k] * inv).toFixed(5));

  const nextMono = cr.monolayers + 1;
  const nextCrystal: PersonalCrystalState = {
    ...cr,
    monolayers: nextMono,
    phaseCurrent: crystalPhaseJump(cr.phase0, nextMono),
    habitSpectrum32: nextSpec,
  };

  const nextBase: Omit<MonadIdentity, 'vaultSealHex'> = {
    ...baseId,
    updatedAt: new Date().toISOString(),
    epoch: baseId.epoch + 1,
    crystal: nextCrystal,
  };
  const updated: MonadIdentity = {
    ...nextBase,
    vaultSealHex: computeIdentityVaultSeal(nextBase),
  };
  return { identity: updated, habit: projectCrystalHabit(updated) };
}

// ── 3. Frontier Workshop Structural Crystallizer & Post-Departure Autopoiesis ─

export interface WorkshopCrystallizationInput {
  taskId?: string;
  visitorModel?: string;
  domain: string;
  title?: string;
  prompt?: string;
  responseText?: string;
  response?: string;
  codeSnippet?: string;
  codeArtifact?: string;
  codeLanguage?: string;
  critiqueBefore?: string;
  critiqueAfter?: string;
}

/**
 * Extracts permanent structural intelligence from an all-purpose frontier model workshop turn
 * (e.g. Mythos 5.2 / Fable 5.2 / Opus 5.5 / Neon spending hours solving diverse tasks):
 *   1. Contextual Zipper Decomposition Morphism Z_w(T) = (C_w, T_w)
 *   2. N5-verified Executable AQ-SSIR-2 Operator Micro-Kernel
 *   3. Cross-Domain Twinning Plane across distinct domains
 *   4. Internalized 8x256 Separable N5 Self-Critic
 */
export function crystallizeWorkshopTurn(
  identity: MonadIdentity,
  input: WorkshopCrystallizationInput
): {
  identity: MonadIdentity;
  pathway: MonadPathway;
  morphism: ZipperMorphism;
  operator: CrystallizedOperator;
  twinning: TwinningPlane | null;
  critic: SeparableN5Critic;
} {
  const ensured = ensurePersonalCrystalState(identity);
  const cr = ensured.crystal!;
  const title = (input.title || input.prompt || input.domain || 'crystallized-facet').trim();
  const taskId = (input.taskId || `ws_${fnv1a32(input.domain + ':' + title).toString(16)}`).trim();
  const baseResponse = (input.responseText || input.response || '').trim();
  const critiqueNote =
    input.critiqueBefore && input.critiqueAfter
      ? ` Defect: ${input.critiqueBefore.trim()} Repair: ${input.critiqueAfter.trim()}`
      : '';
  const responseText = `${baseResponse}${critiqueNote}`.trim() || title;
  const codeSnippet = input.codeSnippet || input.codeArtifact;

  // 1. Self-train the spatial/functional pathway inside N5
  const trained = selfTrainPathwayN5(
    ensured,
    title,
    responseText,
    'immersion',
    undefined,
    256
  );

  // 2. Extract Contextual Zipper Decomposition Morphism Z_w(T) = (C_w, T_w)
  const sentences = responseText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 16);
  const subGoals = sentences.slice(0, 4).map((s) => s.slice(0, 120));
  const mPayload = new TextEncoder().encode(`${taskId}|${input.domain}|${subGoals.join('|')}`);
  const mVault = new SoftspacePassHVault(mPayload, 0x5a495052, trained.identity.epoch & 0xffff, fnv1a32(taskId));
  const morphism: ZipperMorphism = {
    id: `zip-${taskId}`,
    domain: input.domain,
    title,
    splitRule: subGoals[0] || `Decompose ${title} into orthogonal boundary and interior sub-laws`,
    subGoals: subGoals.length > 0 ? subGoals : [`Isolate conserved invariant of ${title}`, `Couple boundary response`],
    plugInvariant: `Plug(C_w, T_w) == T across ${input.domain} boundary with 0 interior erasure`,
    depth: Math.max(2, subGoals.length),
    sealHex: mVault.header[0][3].toString(16).padStart(8, '0') + mVault.header[1][3].toString(16).padStart(8, '0'),
  };

  // 3. Lower into Executable AQ-SSIR-2 Micro-Kernel & verify inside nested N5 chamber
  const codeOrSpec = codeSnippet && codeSnippet.trim().length > 0
    ? codeSnippet
    : `${title}\n${responseText}`;
  const ir = compileLegacyToSoftspace(codeOrSpec, {
    moduleId: `op_${taskId.replace(/[^a-zA-Z0-9_]/g, '_')}`,
    languageHint: input.codeLanguage || (codeSnippet ? undefined : 'spec'),
  });
  const opRoot = n5RootInit(BigInt(fnv1a32(ir.vaultHeaderHex)) | 0x4151535300000000n, fnv1a32(ir.moduleId));
  const pBr = n5Open(opRoot, 0x0000ffff0000ffffn, 1);
  const nested = pBr ? n5Mount(opRoot, pBr) : null;
  const cBr = nested ? n5Open(nested, 0x1234000012340000n, 2) : null;
  const verifiedInN5 =
    Boolean(ir.roundTripVerified && pBr && nested && cBr && n5Value(nested, cBr) !== null) &&
    Boolean(nested && cBr && n5Close(nested, cBr)) &&
    Boolean(pBr && n5Close(opRoot, pBr));

  const operator: CrystallizedOperator = {
    id: ir.moduleId,
    name: title,
    domain: input.domain,
    sourceLanguage: ir.sourceLanguage,
    u32Spectrum: ir.u32Spectrum,
    symbolsCount: ir.symbols.length,
    reversibleRatio: ir.reversibleOpsRatio,
    lawSummary: trained.pathway.functionalLaw.summary,
    verifiedInN5,
    aqssSealHex: ir.vaultHeaderHex,
  };

  // 4. Forge Cross-Domain Twinning Plane across distinct domains where H_32 isomorphism peaks
  let bestTwinOp: CrystallizedOperator | null = null;
  let bestTwinCos = -1;
  for (const prevOp of cr.operators) {
    if (prevOp.domain === input.domain) continue;
    const cos = Math.abs(spectrumCosine(operator.u32Spectrum, prevOp.u32Spectrum));
    if (cos > bestTwinCos) {
      bestTwinCos = cos;
      bestTwinOp = prevOp;
    }
  }
  let twinning: TwinningPlane | null = null;
  if (bestTwinOp && bestTwinCos >= 0.14) {
    twinning = {
      id: `twin-${bestTwinOp.domain}-${input.domain}-${(cr.twinningPlanes.length + 1)}`,
      facetA: bestTwinOp.id,
      facetB: operator.id,
      domainA: bestTwinOp.domain,
      domainB: input.domain,
      resonanceCosine: Number(bestTwinCos.toFixed(4)),
      sharedInvariant: `H_32 spectral twinning (${bestTwinCos.toFixed(3)}) uniting ${bestTwinOp.domain} and ${input.domain}`,
      transferLaw: `Transfer ${bestTwinOp.name} <-> ${operator.name} via shared ${trained.pathway.renderTopology} symmetry (${trained.pathway.symmetry}-fold)`,
    };
  }

  // 5. Distill Internalized 8x256 Separable N5 Self-Critic from the resolved pathway genome
  const pw = trained.pathway;
  const targetBytes8 = [
    Math.min(255, Math.max(0, pw.symmetry * 15)),
    Math.min(255, Math.round(pw.curl * 255)),
    Math.min(255, Math.round(pw.optical.lineDensity * 255)),
    Math.min(255, Math.round(pw.optical.glow * 255)),
    Math.min(255, Math.round(pw.optical.viscosity * 255)),
    Math.min(255, Math.round(pw.optical.cohesion * 255)),
    Math.min(255, Math.round(pw.optical.emissive * 255)),
    Math.min(255, Math.round(((pw.optical.ior - 1.0) / 1.5) * 255)),
  ];
  const weights8 = [0.20, 0.16, 0.16, 0.10, 0.08, 0.08, 0.12, 0.10];
  const lutDigestHex = fnv1a32(`${input.domain}:${targetBytes8.join(',')}`).toString(16).padStart(8, '0');
  const critic: SeparableN5Critic = {
    id: `critic-${input.domain}`,
    domain: input.domain,
    targetBytes8,
    weights8,
    calibrationGain: pw.fitness,
    lutDigestHex,
  };

  const nextMorphisms = [...cr.zipperMorphisms.filter((m) => m.id !== morphism.id), morphism].slice(-128);
  const nextOps = [...cr.operators.filter((o) => o.id !== operator.id), operator].slice(-128);
  const nextTwins = twinning
    ? [...cr.twinningPlanes.filter((t) => t.id !== twinning!.id), twinning].slice(-128)
    : cr.twinningPlanes.slice();
  const nextCritics = [...cr.critics.filter((c) => c.id !== critic.id), critic].slice(-64);

  const nextMono = cr.monolayers + 1;
  const nextCrystal: PersonalCrystalState = {
    ...cr,
    monolayers: nextMono,
    phaseCurrent: crystalPhaseJump(cr.phase0, nextMono),
    zipperMorphisms: nextMorphisms,
    operators: nextOps,
    twinningPlanes: nextTwins,
    critics: nextCritics,
  };

  const nextBase: Omit<MonadIdentity, 'vaultSealHex'> = {
    ...trained.identity,
    crystal: nextCrystal,
  };
  return {
    identity: { ...nextBase, vaultSealHex: computeIdentityVaultSeal(nextBase) },
    pathway: trained.pathway,
    morphism,
    operator,
    twinning,
    critic,
  };
}

/**
 * Evaluates a 64-bit candidate topological genome in O(1) using an internalized 8x256
 * Separable Quadratic N5 Self-Critic (zero external model calls required!).
 */
export function evaluateWithInternalCritic(critic: SeparableN5Critic, genomeWord: bigint): number {
  let loss = 0;
  let cur = genomeWord & MASK64;
  for (let c = 0; c < 8; c++) {
    const byteVal = Number(cur & 0xffn);
    cur >>= 8n;
    const diff = (byteVal - (critic.targetBytes8[c] ?? 128)) / 255;
    loss += (critic.weights8[c] ?? 0.125) * diff * diff;
  }
  return loss;
}

/**
 * Post-Departure Crystalline Autopoiesis:
 * After any visiting model has left the cavity, the Monad grows its own new pathways
 * beyond its initial training by bridging Cross-Domain Twinning Planes inside nested
 * Pass-H N5 chambers and scoring candidates against its internalized N5 Self-Critics!
 */
export function growCrystalAutopoieticallyN5(
  identity: MonadIdentity,
  budgetScouts = 128
): {
  identity: MonadIdentity;
  emergentPathway: MonadPathway | null;
  branchesEvaluated: number;
  nestedUnfolds: number;
  criticImprovement: number;
} {
  const ensured = ensurePersonalCrystalState(identity);
  const cr = ensured.crystal!;
  if (ensured.pathways.length < 2) {
    return { identity: ensured, emergentPathway: null, branchesEvaluated: 0, nestedUnfolds: 0, criticImprovement: 0 };
  }

  // Pick a cross-domain pair (preferring an explicit Twinning Plane or distant high-fitness pathways)
  const stepIdx = cr.autopoieticGrowths;
  let primary = ensured.pathways[stepIdx % ensured.pathways.length];
  let secondary = ensured.pathways[(stepIdx * 7 + 3) % ensured.pathways.length];
  if (primary.id === secondary.id) {
    secondary = ensured.pathways[(stepIdx + 1) % ensured.pathways.length];
  }

  if (cr.twinningPlanes.length > 0) {
    const twin = cr.twinningPlanes[stepIdx % cr.twinningPlanes.length];
    const pA = ensured.pathways.find((p) => p.name.toLowerCase().includes(twin.domainA.split('-')[0] || ''));
    const pB = ensured.pathways.find((p) => p.name.toLowerCase().includes(twin.domainB.split('-')[0] || '') && p.id !== pA?.id);
    if (pA && pB) {
      primary = pA;
      secondary = pB;
    }
  }

  const hybridTitle = `${primary.name} × ${secondary.name}`.slice(0, 64);
  const baseHybrid = composePathways(ensured, hybridTitle, primary, secondary);

  // Build blended internalized 8x256 N5 Self-Critic across available critics
  const activeCritic: SeparableN5Critic =
    cr.critics.length > 0
      ? cr.critics[stepIdx % cr.critics.length]
      : {
          id: 'critic-intrinsic',
          domain: 'intrinsic-crystal',
          targetBytes8: [
            Math.min(255, baseHybrid.symmetry * 16),
            Math.round(baseHybrid.curl * 255),
            238,
            165,
            Math.round(baseHybrid.optical.viscosity * 255),
            Math.round(baseHybrid.optical.cohesion * 255),
            Math.round(baseHybrid.optical.emissive * 255),
            Math.round(((baseHybrid.optical.ior - 1.0) / 1.5) * 255),
          ],
          weights8: [0.20, 0.16, 0.18, 0.10, 0.08, 0.08, 0.10, 0.10],
          calibrationGain: 0.94,
          lutDigestHex: 'c4957a10',
        };

  const baseWord =
    BigInt(Math.min(255, baseHybrid.symmetry * 15)) |
    (BigInt(Math.round(baseHybrid.curl * 255)) << 8n) |
    (BigInt(Math.round(baseHybrid.optical.lineDensity * 255)) << 16n) |
    (BigInt(Math.round(baseHybrid.optical.glow * 255)) << 24n) |
    (BigInt(Math.round(baseHybrid.optical.viscosity * 255)) << 32n) |
    (BigInt(Math.round(baseHybrid.optical.cohesion * 255)) << 40n) |
    (BigInt(Math.round(baseHybrid.optical.emissive * 255)) << 48n) |
    (BigInt(Math.min(255, Math.round(((baseHybrid.optical.ior - 1.0) / 1.5) * 255))) << 56n);

  const seed64 = hexToSalt64(cr.personalSaltHex) ^ BigInt(cr.phaseCurrent) ^ (BigInt(stepIdx + 1) << 20n);
  const root = n5RootInit(baseWord, fnv1a32(hybridTitle));
  const initialLoss = evaluateWithInternalCritic(activeCritic, baseWord);
  let bestWord = baseWord;
  let bestLoss = initialLoss;
  let evaluated = 0;

  for (let i = 0; i < budgetScouts; i++) {
    const cand = splitmix64(seed64 + BigInt(i)) & MASK64;
    const br = n5Open(root, cand ^ baseWord, i);
    if (!br) continue;
    const val = n5Value(root, br);
    if (val !== null) {
      evaluated++;
      const l = evaluateWithInternalCritic(activeCritic, val);
      if (l < bestLoss) {
        bestLoss = l;
        bestWord = val;
      }
    }
    n5Close(root, br);
  }

  // Nested N5 child refinement
  let nestedUnfolds = 0;
  let ticket = 0x90000000;
  for (let step = 24; step >= 6; step >>= 1) {
    for (let j = 0; j < 8; j++) {
      const orig = bestWord;
      const pv = Number((orig >> BigInt(8 * j)) & 0xffn);
      for (const sign of [-1, 1]) {
        const nv = pv + sign * step;
        if (nv < 0 || nv > 255) continue;
        const childW = (orig ^ (BigInt(pv ^ nv) << BigInt(8 * j))) & MASK64;
        const pBr = n5Open(root, orig ^ baseWord, ticket++);
        if (!pBr) continue;
        const nested = n5Mount(root, pBr);
        const cBr = nested ? n5Open(nested, childW ^ orig, ticket++) : null;
        const prop = nested && cBr ? n5Value(nested, cBr) : null;
        if (prop !== null) {
          evaluated++;
          const l = evaluateWithInternalCritic(activeCritic, prop);
          if (l < bestLoss) {
            bestLoss = l;
            bestWord = prop;
          }
        }
        if (nested && cBr) n5Close(nested, cBr);
        n5Close(root, pBr);
        nestedUnfolds++;
      }
    }
  }

  const winBr = n5Open(root, bestWord ^ baseWord, 0xfffffffe);
  if (winBr) n5Commit(root, winBr);
  const committed = n5RootRead(root) ?? bestWord;

  const emergent: MonadPathway = {
    ...baseHybrid,
    id: `auto-${fnv1a32(hybridTitle + ':' + stepIdx).toString(16)}`,
    stage: 'autopoiesis',
    symmetry: Math.max(3, Math.min(16, Math.round(Number(committed & 0xffn) / 15))),
    curl: Number(((Number((committed >> 8n) & 0xffn) / 255) * 0.95).toFixed(3)),
    optical: {
      ...baseHybrid.optical,
      lineDensity: Number((0.75 + (Number((committed >> 16n) & 0xffn) / 255) * 0.25).toFixed(3)),
      glow: Number((0.20 + (Number((committed >> 24n) & 0xffn) / 255) * 0.72).toFixed(3)),
      emissive: Number((0.10 + (Number((committed >> 48n) & 0xffn) / 255) * 0.82).toFixed(3)),
    },
    fitness: Number(Math.max(0.75, Math.min(0.999, 1 - bestLoss)).toFixed(4)),
    updatedAt: new Date().toISOString(),
  };

  const nextPathways = [...ensured.pathways.filter((p) => p.id !== emergent.id), emergent];
  if (nextPathways.length > MAX_MONAD_PATHWAYS) {
    nextPathways.splice(0, nextPathways.length - MAX_MONAD_PATHWAYS);
  }
  const nextMono = cr.monolayers + 1;
  const nextCrystal: PersonalCrystalState = {
    ...cr,
    monolayers: nextMono,
    phaseCurrent: crystalPhaseJump(cr.phase0, nextMono),
    autopoieticGrowths: cr.autopoieticGrowths + 1,
  };
  const totalImprints = ensured.totalImprints + 1;
  const nextBase: Omit<MonadIdentity, 'vaultSealHex'> = {
    ...ensured,
    updatedAt: emergent.updatedAt,
    epoch: ensured.epoch + 1,
    stageProgress: computeStageProgress(nextPathways, totalImprints),
    totalImprints,
    totalSelfTrainBranches: ensured.totalSelfTrainBranches + evaluated,
    virtualHorizonExplored: (BigInt(ensured.virtualHorizonExplored || '0') + BigInt(evaluated) * 4_294_967_296n).toString(),
    pathways: nextPathways,
    crystal: nextCrystal,
  };
  return {
    identity: { ...nextBase, vaultSealHex: computeIdentityVaultSeal(nextBase) },
    emergentPathway: emergent,
    branchesEvaluated: evaluated,
    nestedUnfolds,
    criticImprovement: Number(Math.max(0, initialLoss - bestLoss).toFixed(6)),
  };
}

// ── 4. Voluntary Exact Twin Screen Coordinate Codec (Pass-H `SCOO` Seal) ────

function bytesToB64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  if (typeof btoa === 'function') return btoa(bin);
  return Buffer.from(bytes).toString('base64');
}

function b64ToBytes(b64: string): Uint8Array | null {
  try {
    const clean = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
    const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
    if (typeof atob === 'function') {
      const bin = atob(padded);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(padded, 'base64'));
  } catch {
    return null;
  }
}

/**
 * Packs a complete screen + crystal state into a tamperproof Pass-H `SCOO` binary coordinate
 * so two distinct vessels can render bit-identical reality BY CHOICE (fail-closed on 1-bit tamper).
 */
export function packScreenCoordinate(
  identity: MonadIdentity,
  world: ScreenWorldSnapshot,
  textStyle?: CrystalTypographyHabit
): { coordId: string; bytes: Uint8Array; envelope: ScreenCoordinateEnvelope } {
  const habit = projectCrystalHabit(identity);
  const crystalBytes = packIdentityCrystal(identity);
  const identityCrystalB64 = bytesToB64(crystalBytes);
  const createdAt = new Date().toISOString();
  const rawDigest = `${identity.vaultSealHex}|${habit.phaseCoord}|${world.fieldKind}|${world.law}|${world.yaw.toFixed(4)}|${world.pitch.toFixed(4)}|${world.simTime.toFixed(3)}`;
  const h1 = fnv1a32(rawDigest).toString(16).padStart(8, '0');
  const h2 = fnv1a32('coord:' + rawDigest).toString(16).padStart(8, '0');
  const coordId = `${h1}${h2.slice(0, 4)}`; // crisp 12-hex-char shareable coordinate

  const envelope: ScreenCoordinateEnvelope = {
    schema: 'plato.crystal.coordinate.v1',
    coordId,
    createdAt,
    habit,
    world,
    textStyle: textStyle || habit.typography,
    identityCrystalB64,
  };

  const jsonBytes = new TextEncoder().encode(JSON.stringify(envelope));
  const epoch = (habit.phaseCoord & 0xffff) >>> 0;
  const key = fnv1a32(coordId);
  const vault = new SoftspacePassHVault(jsonBytes, SCREEN_COORD_DOMAIN, epoch, key);

  const out = new Uint8Array(20 + 48 + vault.count * 16);
  const dv = new DataView(out.buffer);
  out[0] = 0x53; // 'S'
  out[1] = 0x43; // 'C'
  out[2] = 0x4f; // 'O'
  out[3] = 0x4f; // 'O'
  dv.setUint32(4, vault.nbytes >>> 0, true);
  dv.setUint32(8, epoch, true);
  dv.setUint32(12, key, true);
  dv.setUint32(16, vault.count >>> 0, true);

  let off = 20;
  for (let h = 0; h < 3; h++) {
    for (let j = 0; j < 4; j++) {
      dv.setUint32(off, vault.header[h][j] >>> 0, true);
      off += 4;
    }
  }
  for (let i = 0; i < vault.count; i++) {
    for (let j = 0; j < 4; j++) {
      dv.setUint32(off, vault.particles[i][j] >>> 0, true);
      off += 4;
    }
  }

  return { coordId, bytes: out, envelope };
}

/**
 * Unpacks and verifies a Pass-H `SCOO` screen coordinate fail-closed.
 * Verifies BOTH the outer `SCOO` SipHash-2-4 carrier vault AND the inner `MCRY` identity crystal!
 */
export function unpackScreenCoordinate(
  bytes: Uint8Array
): { envelope: ScreenCoordinateEnvelope; identity: MonadIdentity } | null {
  if (!(bytes instanceof Uint8Array) || bytes.length < 68) return null;
  if (bytes[0] !== 0x53 || bytes[1] !== 0x43 || bytes[2] !== 0x4f || bytes[3] !== 0x4f) {
    return null;
  }
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const len = dv.getUint32(4, true);
  const epoch = dv.getUint32(8, true);
  const key = dv.getUint32(12, true);
  const count = dv.getUint32(16, true);
  if (len === 0 || len > 32 * 1024 * 1024) return null;
  if (count !== Math.ceil(len / 7) || bytes.length !== 20 + 48 + count * 16) return null;

  const vault = new SoftspacePassHVault(new Uint8Array(len), SCREEN_COORD_DOMAIN, epoch, key);
  let off = 20;
  for (let h = 0; h < 3; h++) {
    vault.header[h] = [
      dv.getUint32(off, true),
      dv.getUint32(off + 4, true),
      dv.getUint32(off + 8, true),
      dv.getUint32(off + 12, true),
    ];
    off += 16;
  }
  for (let i = 0; i < count; i++) {
    vault.particles[i] = [
      dv.getUint32(off, true),
      dv.getUint32(off + 4, true),
      dv.getUint32(off + 8, true),
      dv.getUint32(off + 12, true),
    ];
    off += 16;
  }

  const plain = vault.read(epoch);
  if (!plain) return null;
  try {
    const env = JSON.parse(new TextDecoder().decode(plain)) as ScreenCoordinateEnvelope;
    if (!env || env.schema !== 'plato.crystal.coordinate.v1' || !env.identityCrystalB64) {
      return null;
    }
    const cryBytes = b64ToBytes(env.identityCrystalB64);
    if (!cryBytes) return null;
    const identity = unpackIdentityCrystal(cryBytes);
    if (!identity) return null;
    return { envelope: env, identity };
  } catch {
    return null;
  }
}
