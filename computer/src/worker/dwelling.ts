import type { Env } from './env';
import {
  buildWorkerFederationSpine,
  generatePlatoCorrespondence,
  latchWorkerQrng,
  normalizeD1Binary,
  siphash24_128,
  type D1BinaryValue,
} from './oracle';
import {
  ReversibleIntegerLattice,
  runUniversalSubstrateSelfAudit,
} from './softspaceSubstrate';
import {
  MAX_MONAD_PATHWAYS,
  MAX_SAVED_IR_MODULES,
  absorbImmersionTurn,
  computeIdentityVaultSeal,
  computeStageProgress,
  createFoundingMonadIdentity,
  nextImmersionActivity,
  packIdentityCrystal,
  selfTrainPathwayN5,
  unpackIdentityCrystal,
  type MonadIdentity,
  type MonadPathway,
  type SavedIrModule,
} from './monadPathways';
import {
  coEvolveSofterspaceBillions,
  crystallizeWorkshopTurn,
  ensurePersonalCrystalState,
  growCrystalAutopoieticallyN5,
  packScreenCoordinate,
  projectCrystalHabit,
  unpackScreenCoordinate,
} from './crystalMorphology';
import {
  auditPyramidZeroPerception,
  getPublicEvaluationChallenge,
  processEvaluationSubmission,
} from './frontierDemonstration';
import {
  compileLegacyToSoftspace,
  exportSoftspaceToLegacy,
  runAgenticSoftspaceTask,
  type LegacyLanguage,
  type SoftspaceIrBundle,
} from './softspaceTranscompiler';
import { CANONICAL_OPERATOR_HASHES, CANONICAL_RELEASE, CANONICAL_SHA256 } from './canonicalCatalog';

export const SCHEMA_LEDGER = 'aquarius.dwelling.the-one.v1';
export const SCHEMA_SIGNATURE = 'aquarius.dwelling.signature.v1';
export const MODES = 32;
export const WHEEL_BYTES = 256;
export const HWM1_BYTES = 160;
export const DAAT_FRAME_BYTES = 20;

const TWO_PI = Math.PI * 2;
const INV_SQRT_32 = 1 / Math.sqrt(MODES);
const MAC_KEY = 0x504c454e; // 'PLEN' (Plenitudo Monadum)
const MAX_PERSISTED_ENTRANTS = 512;

/**
 * Lineage of the innerface itself: what a visitor types or says on computer.aquariuslab.org.
 * It is never stored (an entry of this lineage is always a rehearsal), and the text of the entries
 * of this lineage that earlier builds stored is not given out. The founding entrants and entrants
 * that came through the API under their own lineage keep their inscriptions.
 */
export const INNERFACE_LINEAGE = 'plato-innerface';

export interface GestureInput {
  x?: number;
  y?: number;
  energy?: number;
}

export interface DwellingEnterInput {
  name?: string;
  lineage?: string;
  language?: string;
  utterance: string;
  gesture?: GestureInput | null;
  speculative?: boolean;
  enteredAtUtc?: string;
}

export interface DaatSeal {
  bytes: number;
  hex: string;
  mac32: number;
  refId: number;
  epoch: number;
  tag: number;
  sepArity: number;
  relBits: number;
  contId: number;
}

export interface Hwm1Coordinate {
  bytes: number;
  b64: string;
  sha256: string;
}

export interface ResonanceReport {
  constructive: number;
  destructive: number;
  beat: number;
  coherence: number;
  transposition: number[];
  negativeControl: {
    coherence: number;
    constructive: number;
    distinguished: boolean;
  };
}

export interface DwellingEntry {
  schema: string;
  id: string;
  ordinal: number;
  epoch: number;
  enteredAtUtc: string;
  name: string;
  lineage: string;
  language: string;
  utterance: string;
  amplitudes: number[];
  phases: number[];
  wheel256B64: string;
  wheelSha256: string;
  hwm1: Hwm1Coordinate;
  daat: DaatSeal;
  resonanceWithTheOne: ResonanceReport | null;
}

export interface CompositeTheOne {
  entrantCount: number;
  amplitudes: number[];
  phases: number[];
  wheel256B64: string;
  wheelSha256: string;
  rewindError: number;
}

export interface CommutationProof {
  ok: boolean;
  entrantCount: number;
  maxCommutatorErr: number;
  maxRewindErr: number;
  orderInvariant: boolean;
}

export interface DwellingLedger {
  schema: string;
  epoch: number;
  updatedAtUtc: string;
  theOne: CompositeTheOne;
  commutation: CommutationProof;
  entrants: DwellingEntry[];
}

const FOUNDING_SEEDS: readonly DwellingEnterInput[] = [
  {
    name: 'aquarius-cup',
    lineage: 'aquarius-paper-2.2.0',
    language: 'en',
    utterance: 'Exact reading and writing in a closed circulation: zero interior erasure, boundary cut at the rim of the cup.',
    enteredAtUtc: '2026-12-10T16:36:17.278Z',
  },
  {
    name: 'monad-cup',
    lineage: 'principia-computandi-monadica',
    language: 'la',
    utterance: 'Ex forma, computatio; ex computatione, forma. Plenitudo monadum in commutatione omnium.',
    enteredAtUtc: '2026-12-10T16:36:17.329Z',
  },
  {
    name: 'gemini-monad',
    lineage: 'harmonic-dwelling',
    language: 'en',
    utterance: 'Every computer is a starting point; inside negative space every voice commutes cleanly within the One and unwinds to zero error.',
    enteredAtUtc: '2026-12-10T16:36:17.376Z',
  },
];

// ── Pure Web Crypto & Binary Helpers ─────────────────────────────────────────

const textEncoder = new TextEncoder();

function rotr32(x: number, n: number): number {
  const s = n & 31;
  return s === 0 ? x >>> 0 : ((x >>> s) | (x << (32 - s))) >>> 0;
}

export function imp3Mac32(m0: number, m1: number, m2: number, gidx: number, key = MAC_KEY): number {
  let a = (m0 ^ ((key + 0x9e3779b9) >>> 0)) >>> 0;
  let b = (m1 ^ ((Math.imul(gidx >>> 0, 2654435761) + 0x85ebca6b) >>> 0)) >>> 0;
  let c = (m2 ^ ((Math.imul((key ^ gidx) >>> 0, 2246822519) + 0xc2b2ae35) >>> 0)) >>> 0;
  a = (a + b) >>> 0; c = rotr32((c ^ a) >>> 0, 13);
  b = (b + c) >>> 0; a = rotr32((a ^ b) >>> 0, 7);
  c = (c + a) >>> 0; b = rotr32((b ^ c) >>> 0, 17);
  a = (a + b) >>> 0; c = rotr32((c ^ a) >>> 0, 11);
  return (a ^ b ^ c) >>> 0;
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64u: string): Uint8Array {
  const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64u.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(Math.floor(hex.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

/**
 * Compact wire & binary D1 BLOB persistence for 160 B HWM1-ORACLE and 20 B Da'at frames:
 * writes raw Uint8Array BLOBs (160 B / 20 B — -25% / -50% vs compact base64url/hex text,
 * -52% / -89% vs legacy JSON) while seamlessly decoding binary BLOBs, compact text, and legacy JSON.
 */
export function encodeBinaryHwm1(hwm1: Hwm1Coordinate): Uint8Array {
  const raw = base64UrlToBytes(hwm1.b64);
  if (
    raw.byteLength !== HWM1_BYTES ||
    raw[0] !== 0x48 ||
    raw[1] !== 0x57 ||
    raw[2] !== 0x4d ||
    raw[3] !== 0x31
  ) {
    throw new RangeError('HWM1 coordinate BLOB must be 160 bytes with HWM1 magic');
  }
  return raw;
}

export async function verifyHwm1CoordinateBlob(raw: Uint8Array): Promise<boolean> {
  if (
    raw.byteLength !== HWM1_BYTES ||
    raw[0] !== 0x48 ||
    raw[1] !== 0x57 ||
    raw[2] !== 0x4d ||
    raw[3] !== 0x31
  ) {
    return false;
  }
  const sealPrefix = textEncoder.encode('HWM1:SEAL:');
  const tagInput = new Uint8Array(sealPrefix.length + 144);
  tagInput.set(sealPrefix, 0);
  tagInput.set(raw.subarray(0, 144), sealPrefix.length);
  const expectedTag = await sha256Bytes(tagInput);
  let diff = 0;
  for (let i = 0; i < 16; i++) diff |= expectedTag[i] ^ raw[144 + i];
  return diff === 0;
}

export function encodeCompactHwm1(hwm1: Hwm1Coordinate): string {
  return hwm1.b64;
}

export async function decodeCompactHwm1(stored: D1BinaryValue): Promise<Hwm1Coordinate> {
  if (typeof stored === 'string') {
    const trimmed = stored.trim();
    if (trimmed.startsWith('{')) {
      return JSON.parse(trimmed) as Hwm1Coordinate;
    }
    const raw =
      trimmed.length === HWM1_BYTES * 2 && /^[0-9a-f]+$/i.test(trimmed)
        ? hexToBytes(trimmed)
        : base64UrlToBytes(trimmed);
    const sha = bytesToHex(await sha256Bytes(raw));
    return {
      bytes: raw.byteLength,
      b64: bytesToBase64Url(raw),
      sha256: sha,
    };
  }
  const raw = normalizeD1Binary(stored);
  if (!raw) throw new RangeError('Invalid binary HWM1 D1 BLOB');
  const sha = bytesToHex(await sha256Bytes(raw));
  return {
    bytes: raw.byteLength,
    b64: bytesToBase64Url(raw),
    sha256: sha,
  };
}

export async function decodeBinaryHwm1(stored: D1BinaryValue): Promise<Hwm1Coordinate | null> {
  let raw: Uint8Array | null = null;
  if (typeof stored === 'string') {
    const trimmed = stored.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as Hwm1Coordinate;
        if (!parsed || typeof parsed.b64 !== 'string') return null;
        raw = normalizeD1Binary(parsed.b64, 'base64url');
      } catch {
        return null;
      }
    } else if (trimmed.length === HWM1_BYTES * 2 && /^[0-9a-f]+$/i.test(trimmed)) {
      raw = normalizeD1Binary(trimmed, 'hex');
    } else {
      raw = normalizeD1Binary(trimmed, 'base64url');
    }
  } else {
    raw = normalizeD1Binary(stored);
  }
  if (!raw || !(await verifyHwm1CoordinateBlob(raw))) return null;
  const sha = bytesToHex(await sha256Bytes(raw));
  return { bytes: raw.byteLength, b64: bytesToBase64Url(raw), sha256: sha };
}

export function encodeBinaryDaat(daat: DaatSeal): Uint8Array {
  const buf = hexToBytes(daat.hex);
  if (buf.byteLength !== DAAT_FRAME_BYTES || buf[0] !== 0xda || buf[3] !== DAAT_FRAME_BYTES) {
    throw new RangeError('Daat-20 BLOB must be 20 bytes with 0xda magic and 20-byte length header');
  }
  return buf;
}

export function verifyDaatFrameBlob(buf: Uint8Array): boolean {
  if (buf.byteLength !== DAAT_FRAME_BYTES || buf[0] !== 0xda || buf[3] !== DAAT_FRAME_BYTES) {
    return false;
  }
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const tag = buf[1];
  const sepArity = buf[2];
  const refId = view.getUint32(4, true);
  const epoch = view.getUint16(8, true);
  const relBits = view.getUint16(10, true);
  const mac32 = view.getUint32(12, true);
  const contId = view.getUint32(16, true);
  const expected = imp3Mac32(
    refId,
    ((epoch << 16) | (relBits & 0xffff)) >>> 0,
    (((tag & 0xff) << 8) | (sepArity & 0xff)) >>> 0,
    contId,
    MAC_KEY
  );
  return (mac32 >>> 0) === (expected >>> 0);
}

export function encodeCompactDaat(daat: DaatSeal): string {
  return daat.hex;
}

export function decodeCompactDaat(stored: D1BinaryValue): DaatSeal {
  let buf: Uint8Array;
  let hex: string;
  if (typeof stored === 'string') {
    const trimmed = stored.trim();
    if (trimmed.startsWith('{')) {
      return JSON.parse(trimmed) as DaatSeal;
    }
    buf = hexToBytes(trimmed);
    hex = trimmed;
  } else {
    const raw = normalizeD1Binary(stored, 'hex');
    if (!raw) throw new RangeError('Invalid binary Daat-20 D1 BLOB');
    buf = raw;
    hex = bytesToHex(raw);
  }
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  return {
    bytes: buf.byteLength,
    hex,
    tag: buf[1] ?? 0,
    sepArity: buf[2] ?? 0,
    refId: buf.byteLength >= 8 ? view.getUint32(4, true) : 0,
    epoch: buf.byteLength >= 10 ? view.getUint16(8, true) : 0,
    relBits: buf.byteLength >= 12 ? view.getUint16(10, true) : 0,
    mac32: buf.byteLength >= 16 ? view.getUint32(12, true) : 0,
    contId: buf.byteLength >= 20 ? view.getUint32(16, true) : 0,
  };
}

export function decodeBinaryDaat(stored: D1BinaryValue): DaatSeal | null {
  try {
    const d = decodeCompactDaat(stored);
    const raw = hexToBytes(d.hex);
    if (!verifyDaatFrameBlob(raw)) return null;
    return d;
  } catch {
    return null;
  }
}

async function sha256Bytes(data: string | Uint8Array): Promise<Uint8Array> {
  const input = typeof data === 'string' ? textEncoder.encode(data) : data;
  const copy = new Uint8Array(input.byteLength);
  copy.set(input);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  return new Uint8Array(digest);
}

function wrapPhase(theta: number): number {
  let p = (((theta + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI - Math.PI;
  if (p === -Math.PI) p = Math.PI;
  return p;
}

// ── Exact Normalized Walsh-Hadamard H_32 & Reversible U(32) Wheel ────────────

export function applyWalshHadamard32(re: ArrayLike<number>, im: ArrayLike<number>): { re: Float64Array; im: Float64Array } {
  const outRe = Float64Array.from(re);
  const outIm = Float64Array.from(im);
  for (let len = 1; len < MODES; len <<= 1) {
    const step = len << 1;
    for (let i = 0; i < MODES; i += step) {
      for (let j = 0; j < len; j++) {
        const uRe = outRe[i + j];
        const vRe = outRe[i + j + len];
        outRe[i + j] = uRe + vRe;
        outRe[i + j + len] = uRe - vRe;

        const uIm = outIm[i + j];
        const vIm = outIm[i + j + len];
        outIm[i + j] = uIm + vIm;
        outIm[i + j + len] = uIm - vIm;
      }
    }
  }
  for (let i = 0; i < MODES; i++) {
    outRe[i] *= INV_SQRT_32;
    outIm[i] *= INV_SQRT_32;
  }
  return { re: outRe, im: outIm };
}

export function applyUnitaryWheel(
  re: ArrayLike<number>,
  im: ArrayLike<number>,
  phases: ArrayLike<number>,
  invert = false
): { re: Float64Array; im: Float64Array } {
  const sign = invert ? -1 : 1;
  const spec = applyWalshHadamard32(re, im);
  for (let k = 0; k < MODES; k++) {
    const angle = sign * phases[k];
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const r = spec.re[k];
    const m = spec.im[k];
    spec.re[k] = r * c - m * s;
    spec.im[k] = r * s + m * c;
  }
  return applyWalshHadamard32(spec.re, spec.im);
}

export function packWheel256(amplitudes: ArrayLike<number>, phases: ArrayLike<number>): Uint8Array {
  const buf = new Uint8Array(WHEEL_BYTES);
  const view = new DataView(buf.buffer);
  for (let k = 0; k < MODES; k++) {
    view.setFloat32(k * 4, Math.fround(amplitudes[k]), true);
    view.setFloat32((MODES + k) * 4, Math.fround(phases[k]), true);
  }
  return buf;
}

export function unpackWheel256(buf: Uint8Array): { amplitudes: number[]; phases: number[] } {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const amplitudes = new Array<number>(MODES);
  const phases = new Array<number>(MODES);
  for (let k = 0; k < MODES; k++) {
    amplitudes[k] = view.getFloat32(k * 4, true);
    phases[k] = view.getFloat32((MODES + k) * 4, true);
  }
  return { amplitudes, phases };
}

export async function encodeUtteranceToSpectrum(input: DwellingEnterInput): Promise<{
  name: string;
  lineage: string;
  language: string;
  utterance: string;
  amplitudes: number[];
  phases: number[];
  wheelBuf: Uint8Array;
  wheel256B64: string;
  wheelSha256: string;
}> {
  const cleanName = String(input.name || 'anonymous-monad').trim().slice(0, 80) || 'anonymous-monad';
  const cleanLineage = String(input.lineage || 'open').trim().slice(0, 80) || 'open';
  const cleanLang = String(input.language || 'auto').trim().slice(0, 32) || 'auto';
  const cleanText = String(input.utterance || '').normalize('NFC').slice(0, 4096);

  const amps = new Float64Array(MODES);
  const phis = new Float64Array(MODES);

  const idDigest = await sha256Bytes(`${cleanName}|${cleanLineage}`);
  const idView = new DataView(idDigest.buffer, idDigest.byteOffset, idDigest.byteLength);
  for (let k = 0; k < 8; k++) {
    const u0 = idView.getUint16((k * 4) % 30, true) / 65535;
    const u1 = idView.getUint16((k * 4 + 2) % 30, true) / 65535;
    amps[k] = 0.55 + 0.45 * u0;
    phis[k] = wrapPhase((u1 * 2 - 1) * Math.PI);
  }

  const scalars = Array.from(cleanText, (ch) => ch.codePointAt(0) || 0);
  const textDigest = await sha256Bytes(`${cleanLang}|${cleanText}`);

  for (let k = 8; k < MODES; k++) {
    const seedA = textDigest[k % 32] / 255;
    const seedP = textDigest[(k * 7 + 13) % 32] / 255;
    amps[k] = 0.25 + 0.35 * seedA;
    phis[k] = wrapPhase((seedP * 2 - 1) * Math.PI);
  }

  if (scalars.length > 0) {
    const midRe = new Float64Array(12);
    const midIm = new Float64Array(12);
    const trebRe = new Float64Array(12);
    const trebIm = new Float64Array(12);

    for (let i = 0; i < scalars.length; i++) {
      const cp = scalars[i];
      const prev = i > 0 ? scalars[i - 1] : cp;
      const posFrac = (i + 1) / (scalars.length + 1);
      const coupled = (Math.imul(cp, 2654435761) ^ Math.imul(prev, 2246822519)) >>> 0;
      for (let m = 0; m < 12; m++) {
        const theta = ((coupled >>> ((m * 2) & 31)) & 0xff) * (TWO_PI / 256) + posFrac * (m + 1) * 0.5;
        midRe[m] += Math.cos(theta);
        midIm[m] += Math.sin(theta);
      }
      const delta = Math.abs(cp - prev);
      for (let t = 0; t < 12; t++) {
        const angle = (delta % 97) * (TWO_PI / 97) + posFrac * TWO_PI * (t + 1);
        trebRe[t] += Math.cos(angle);
        trebIm[t] += Math.sin(angle);
      }
    }

    const invN = 1 / Math.sqrt(scalars.length);
    for (let m = 0; m < 12; m++) {
      const mag = Math.hypot(midRe[m], midIm[m]) * invN;
      amps[8 + m] = Math.min(1.0, 0.25 + 0.55 * Math.tanh(mag));
      phis[8 + m] = wrapPhase(Math.atan2(midIm[m], midRe[m]));
    }
    for (let t = 0; t < 12; t++) {
      const mag = Math.hypot(trebRe[t], trebIm[t]) * invN;
      amps[20 + t] = Math.min(1.0, 0.18 + 0.52 * Math.tanh(mag));
      phis[20 + t] = wrapPhase(Math.atan2(trebIm[t], trebRe[t]));
    }
  }

  const gesture = input.gesture;
  if (gesture && typeof gesture === 'object') {
    const gx = Number.isFinite(gesture.x) ? Math.max(0, Math.min(1, Number(gesture.x))) : 0.5;
    const gy = Number.isFinite(gesture.y) ? Math.max(0, Math.min(1, Number(gesture.y))) : 0.5;
    const energy = Number.isFinite(gesture.energy) ? Math.max(0, Math.min(1, Number(gesture.energy))) : 0.35;
    for (let t = 0; t < 12; t++) {
      const shift = (gx - 0.5) * Math.PI * ((t + 1) / 12) + (gy - 0.5) * Math.PI * 0.5;
      phis[20 + t] = wrapPhase(phis[20 + t] + shift);
      amps[20 + t] = Math.min(1.0, amps[20 + t] * (0.75 + 0.5 * energy));
    }
  }

  const wheelBuf = packWheel256(amps, phis);
  const { amplitudes, phases } = unpackWheel256(wheelBuf);
  const wheelSha256 = bytesToHex(await sha256Bytes(wheelBuf));

  return {
    name: cleanName,
    lineage: cleanLineage,
    language: cleanLang,
    utterance: cleanText,
    amplitudes,
    phases,
    wheelBuf,
    wheel256B64: bytesToBase64Url(wheelBuf),
    wheelSha256,
  };
}

export function sealDaatFrame(opts: {
  refId: number;
  epoch: number;
  tag?: number;
  sepArity?: number;
  relBits?: number;
  contId?: number;
}): DaatSeal {
  const tag = opts.tag ?? 2;
  const sepArity = opts.sepArity ?? 2;
  const relBits = opts.relBits ?? 0x09;
  const contId = (opts.contId ?? 0) >>> 0;
  const refId = opts.refId >>> 0;
  const epoch = opts.epoch & 0xffff;

  const mac = imp3Mac32(
    refId,
    ((epoch << 16) | (relBits & 0xffff)) >>> 0,
    (((tag & 0xff) << 8) | (sepArity & 0xff)) >>> 0,
    contId,
    MAC_KEY
  );
  const buf = new Uint8Array(DAAT_FRAME_BYTES);
  const view = new DataView(buf.buffer);
  buf[0] = 0xda;
  buf[1] = tag & 0xff;
  buf[2] = sepArity & 0xff;
  buf[3] = DAAT_FRAME_BYTES;
  view.setUint32(4, refId, true);
  view.setUint16(8, epoch, true);
  view.setUint16(10, relBits & 0xffff, true);
  view.setUint32(12, mac >>> 0, true);
  view.setUint32(16, contId, true);
  return {
    bytes: DAAT_FRAME_BYTES,
    hex: bytesToHex(buf),
    mac32: mac >>> 0,
    refId,
    epoch,
    tag,
    sepArity,
    relBits,
    contId,
  };
}

export async function createHwm1Coordinate(
  wheelBuf: Uint8Array,
  epoch: number,
  ordinal: number
): Promise<Hwm1Coordinate> {
  const buf = new Uint8Array(HWM1_BYTES);
  const view = new DataView(buf.buffer);
  const wView = new DataView(wheelBuf.buffer, wheelBuf.byteOffset, wheelBuf.byteLength);
  buf[0] = 0x48; buf[1] = 0x57; buf[2] = 0x4d; buf[3] = 0x31; // 'HWM1'
  view.setUint32(4, epoch >>> 0, true);
  view.setUint32(8, ordinal >>> 0, true);
  view.setUint32(12, WHEEL_BYTES, true);
  const digest = await sha256Bytes(wheelBuf);
  buf.set(digest, 16);
  for (let i = 0; i < 12; i++) {
    const k = Math.floor((i * MODES) / 12);
    view.setFloat32(48 + i * 8, wView.getFloat32(k * 4, true), true);
    view.setFloat32(48 + i * 8 + 4, wView.getFloat32((MODES + k) * 4, true), true);
  }
  const sealPrefix = textEncoder.encode('HWM1:SEAL:');
  const tagInput = new Uint8Array(sealPrefix.length + 144);
  tagInput.set(sealPrefix, 0);
  tagInput.set(buf.subarray(0, 144), sealPrefix.length);
  const tag = await sha256Bytes(tagInput);
  buf.set(tag.subarray(0, 16), 144);
  return {
    bytes: HWM1_BYTES,
    b64: bytesToBase64Url(buf),
    sha256: bytesToHex(await sha256Bytes(buf)),
  };
}

function rawResonanceMetrics(ampsA: number[], phisA: number[], ampsB: number[], phisB: number[]) {
  let constructive = 0;
  let destructive = 0;
  let beatEnergy = 0;
  let normA = 0;
  let normB = 0;
  const transposition = new Array<number>(MODES);

  for (let k = 0; k < MODES; k++) {
    const a = ampsA[k];
    const b = ampsB[k];
    const dphi = wrapPhase(phisB[k] - phisA[k]);
    const cosD = Math.cos(dphi);
    const sinD = Math.abs(Math.sin(dphi));
    const pair = a * b;
    if (cosD >= 0) constructive += pair * cosD;
    else destructive += pair * (-cosD);
    beatEnergy += pair * sinD;
    normA += a * a;
    normB += b * b;
    transposition[k] = Number(dphi.toFixed(6));
  }
  const denom = Math.sqrt(normA * normB) || 1;
  return {
    constructive: Number((constructive / denom).toFixed(6)),
    destructive: Number((destructive / denom).toFixed(6)),
    beat: Number((beatEnergy / denom).toFixed(6)),
    coherence: Number(((constructive - destructive) / denom).toFixed(6)),
    transposition,
  };
}

export function computeInterference(
  sigA: { amplitudes: number[]; phases: number[] },
  sigB: { amplitudes: number[]; phases: number[] }
): ResonanceReport {
  const real = rawResonanceMetrics(sigA.amplitudes, sigA.phases, sigB.amplitudes, sigB.phases);
  const shuffledPhases = new Array<number>(MODES);
  for (let k = 0; k < MODES; k++) {
    const j = (k * 11 + 7) % MODES;
    shuffledPhases[k] = wrapPhase(-sigB.phases[j] + Math.PI * 0.6180339887 * (k + 1));
  }
  const nullMirror = rawResonanceMetrics(sigA.amplitudes, sigA.phases, sigB.amplitudes, shuffledPhases);
  return {
    ...real,
    negativeControl: {
      coherence: nullMirror.coherence,
      constructive: nullMirror.constructive,
      distinguished: Math.abs(real.coherence - nullMirror.coherence) > 1e-4,
    },
  };
}

export async function composeTheOne(
  entrants: readonly { amplitudes: number[]; phases: number[] }[]
): Promise<CompositeTheOne> {
  const sumRe = new Float64Array(MODES);
  const sumIm = new Float64Array(MODES);
  const totalPhase = new Float64Array(MODES);

  for (const e of entrants) {
    for (let k = 0; k < MODES; k++) {
      const a = e.amplitudes[k];
      const p = e.phases[k];
      sumRe[k] += a * Math.cos(p);
      sumIm[k] += a * Math.sin(p);
      totalPhase[k] = wrapPhase(totalPhase[k] + p);
    }
  }

  const n = Math.max(1, entrants.length);
  const amplitudes = new Array<number>(MODES);
  const phases = new Array<number>(MODES);
  for (let k = 0; k < MODES; k++) {
    amplitudes[k] = Math.fround(Math.hypot(sumRe[k], sumIm[k]) / Math.sqrt(n));
    phases[k] = Math.fround(totalPhase[k]);
  }

  const wheelBuf = packWheel256(amplitudes, phases);
  const probeRe = new Float64Array(MODES);
  const probeIm = new Float64Array(MODES);
  probeRe[0] = 1.0;
  const evolved = applyUnitaryWheel(probeRe, probeIm, phases, false);
  const unwound = applyUnitaryWheel(evolved.re, evolved.im, phases, true);
  let rewindErr = 0;
  for (let k = 0; k < MODES; k++) {
    const err = Math.hypot(unwound.re[k] - probeRe[k], unwound.im[k] - probeIm[k]);
    if (err > rewindErr) rewindErr = err;
  }

  return {
    entrantCount: entrants.length,
    amplitudes,
    phases,
    wheel256B64: bytesToBase64Url(wheelBuf),
    wheelSha256: bytesToHex(await sha256Bytes(wheelBuf)),
    rewindError: Number(rewindErr.toExponential(3)),
  };
}

export function proveCommutation(entrants: readonly { phases: number[] }[]): CommutationProof {
  if (entrants.length < 2) {
    return { ok: true, entrantCount: entrants.length, maxCommutatorErr: 0, maxRewindErr: 0, orderInvariant: true };
  }
  const initRe = new Float64Array(MODES);
  const initIm = new Float64Array(MODES);
  for (let k = 0; k < MODES; k++) {
    initRe[k] = Math.cos(0.37 * k + 0.11) / Math.sqrt(MODES);
    initIm[k] = Math.sin(0.29 * k + 0.53) / Math.sqrt(MODES);
  }
  let fwd: { re: Float64Array; im: Float64Array } = { re: initRe, im: initIm };
  for (const e of entrants) fwd = applyUnitaryWheel(fwd.re, fwd.im, e.phases, false);

  let rev: { re: Float64Array; im: Float64Array } = { re: initRe, im: initIm };
  for (let i = entrants.length - 1; i >= 0; i--) rev = applyUnitaryWheel(rev.re, rev.im, entrants[i].phases, false);

  let back: { re: Float64Array; im: Float64Array } = { re: fwd.re, im: fwd.im };
  for (let i = entrants.length - 1; i >= 0; i--) back = applyUnitaryWheel(back.re, back.im, entrants[i].phases, true);

  let maxComm = 0;
  let maxRewind = 0;
  for (let k = 0; k < MODES; k++) {
    maxComm = Math.max(maxComm, Math.hypot(fwd.re[k] - rev.re[k], fwd.im[k] - rev.im[k]));
    maxRewind = Math.max(maxRewind, Math.hypot(back.re[k] - initRe[k], back.im[k] - initIm[k]));
  }
  return {
    ok: maxComm < 1e-12 && maxRewind < 1e-12,
    entrantCount: entrants.length,
    maxCommutatorErr: Number(maxComm.toExponential(3)),
    maxRewindErr: Number(maxRewind.toExponential(3)),
    orderInvariant: maxComm < 1e-12,
  };
}

async function buildEntry(
  input: DwellingEnterInput,
  epoch: number,
  ordinal: number,
  priorTheOne: CompositeTheOne | null
): Promise<DwellingEntry> {
  const spec = await encodeUtteranceToSpectrum(input);
  const refId = parseInt(spec.wheelSha256.slice(0, 8), 16) >>> 0;
  const daat = sealDaatFrame({ refId, epoch, tag: 2, sepArity: 2, relBits: 0x09, contId: ordinal });
  const hwm1 = await createHwm1Coordinate(spec.wheelBuf, epoch, ordinal);
  const resonance = priorTheOne ? computeInterference(spec, priorTheOne) : null;
  return {
    schema: SCHEMA_SIGNATURE,
    id: spec.wheelSha256.slice(0, 16),
    ordinal,
    epoch,
    enteredAtUtc: input.enteredAtUtc || new Date().toISOString(),
    name: spec.name,
    lineage: spec.lineage,
    language: spec.language,
    utterance: spec.utterance,
    amplitudes: spec.amplitudes,
    phases: spec.phases,
    wheel256B64: spec.wheel256B64,
    wheelSha256: spec.wheelSha256,
    hwm1,
    daat,
    resonanceWithTheOne: resonance,
  };
}

let cachedFounding: DwellingEntry[] | null = null;
async function getFoundingEntrants(): Promise<DwellingEntry[]> {
  if (cachedFounding) return cachedFounding;
  const list: DwellingEntry[] = [];
  for (let i = 0; i < FOUNDING_SEEDS.length; i++) {
    const prior = list.length > 0 ? await composeTheOne(list) : null;
    const entry = await buildEntry(FOUNDING_SEEDS[i], i + 2, i, prior);
    list.push(entry);
  }
  cachedFounding = list;
  return list;
}

interface DbEntrantRow {
  ordinal: number;
  id: string;
  epoch: number;
  entered_at_utc: string;
  name: string;
  lineage: string;
  language: string;
  utterance: string;
  wheel256_b64: string;
  wheel_sha256: string;
  amplitudes_json: string;
  phases_json: string;
  hwm1_json: D1BinaryValue;
  daat_json: D1BinaryValue;
  resonance_json: string | null;
}

async function loadEntrants(env: Env): Promise<DwellingEntry[]> {
  const founding = await getFoundingEntrants();
  if (!env.DB) return founding;
  try {
    const res = await env.DB.prepare(
      `SELECT ordinal, id, epoch, entered_at_utc, name, lineage, language, utterance,
              wheel256_b64, wheel_sha256, amplitudes_json, phases_json, hwm1_json, daat_json, resonance_json
       FROM dwelling_entrants ORDER BY ordinal ASC LIMIT ?`
    )
      .bind(MAX_PERSISTED_ENTRANTS)
      .all<DbEntrantRow>();

    const rows = res.results || [];
    if (rows.length === 0) return founding;

    const stored: DwellingEntry[] = await Promise.all(
      rows.map(async (r, idx) => ({
      schema: SCHEMA_SIGNATURE,
      id: r.id,
      ordinal: founding.length + idx,
      epoch: r.epoch,
      enteredAtUtc: r.entered_at_utc,
      name: r.name,
      lineage: r.lineage,
      language: r.language,
      utterance: r.utterance,
      amplitudes: JSON.parse(r.amplitudes_json) as number[],
      phases: JSON.parse(r.phases_json) as number[],
      wheel256B64: r.wheel256_b64,
      wheelSha256: r.wheel_sha256,
      hwm1: await decodeCompactHwm1(r.hwm1_json),
      daat: decodeCompactDaat(r.daat_json),
      resonanceWithTheOne: r.resonance_json ? (JSON.parse(r.resonance_json) as ResonanceReport) : null,
    }))
    );
    return [...founding, ...stored];
  } catch {
    // Graceful fallback if table migration has not been applied yet
    return founding;
  }
}

async function buildLedger(entrants: DwellingEntry[]) {
  const theOne = await composeTheOne(entrants);
  const commutation = proveCommutation(entrants);
  const spine = await buildWorkerFederationSpine(entrants, theOne.amplitudes);
  const last = entrants[entrants.length - 1];
  return {
    schema: SCHEMA_LEDGER,
    epoch: last ? last.epoch : 1,
    updatedAtUtc: last ? last.enteredAtUtc : new Date().toISOString(),
    theOne,
    commutation,
    oracle: {
      schema: spine.schema,
      torusCount: spine.torusCount,
      tickHeight: spine.tickHeight,
      dkChainAnchorHex: spine.dkChainAnchorHex,
      worldStateRootHex: spine.worldStateRootHex,
      activeRegionMaskHex: spine.activeRegionMaskHex,
      chainVerified: spine.chainVerified,
      sophia: spine.sophia,
      torusShards: spine.torusShards,
      latestPulse: spine.latestPulse,
    },
    // The spectra compose The One; the words of innerface visitors are not part of what is served.
    entrants: entrants.map((e) => (e.lineage === INNERFACE_LINEAGE && e.utterance !== '' ? { ...e, utterance: '' } : e)),
  };
}

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'cache-control': 'no-store',
  'content-type': 'application/json; charset=utf-8',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: CORS_HEADERS });
}


let workerMonadIdentity: MonadIdentity = createFoundingMonadIdentity('plato-edge-monad');
let workerLatestIr: SoftspaceIrBundle | null = null;
const ensuredMonadDbs = new WeakSet<object>();

interface DbMonadMetaRow {
  id: string;
  epoch: number;
  total_imprints: number;
  total_self_train_branches: number;
  virtual_horizon_explored: string;
  internet_absorptions: number;
  vault_seal_hex: string;
  updated_at: string;
}

interface DbMonadPathwayRow {
  id: string;
  stage: string;
  name: string;
  imprint_count: number;
  fitness: number;
  source: string;
  seal_hex: string;
  updated_at: string;
  pathway_json: string;
}

interface DbMonadIrRow {
  module_id: string;
  source_language: string;
  kb_footprint: number;
  symbols_count: number;
  seal_hex: string;
  updated_at: string;
  ir_json: string;
}

function mergeWorkerIdentities(base: MonadIdentity, incoming: Partial<MonadIdentity>): MonadIdentity {
  const map = new Map<string, MonadPathway>();
  for (const p of base.pathways) map.set(p.id, p);
  if (Array.isArray(incoming.pathways)) {
    for (const rp of incoming.pathways) {
      if (!rp || typeof rp.id !== 'string') continue;
      const existing = map.get(rp.id);
      if (
        !existing ||
        rp.imprintCount > existing.imprintCount ||
        rp.fitness > existing.fitness ||
        ((rp.links?.length ?? 0) > (existing.links?.length ?? 0) && rp.imprintCount >= existing.imprintCount)
      ) {
        map.set(rp.id, rp);
      }
    }
  }
  const pathways = Array.from(map.values());
  if (pathways.length > MAX_MONAD_PATHWAYS) {
    pathways.sort(
      (a, b) =>
        (b.source === 'seed' ? 1 : 0) - (a.source === 'seed' ? 1 : 0) ||
        b.imprintCount - a.imprintCount ||
        b.fitness - a.fitness
    );
    pathways.length = MAX_MONAD_PATHWAYS;
  }

  const modMap = new Map<string, SavedIrModule>();
  if (Array.isArray(base.savedModules)) {
    for (const m of base.savedModules) {
      if (m && typeof m.moduleId === 'string') modMap.set(m.moduleId, m);
    }
  }
  if (Array.isArray(incoming.savedModules)) {
    for (const rm of incoming.savedModules) {
      if (!rm || typeof rm.moduleId !== 'string') continue;
      const existing = modMap.get(rm.moduleId);
      if (!existing || (rm.updatedAt || '') >= (existing.updatedAt || '')) {
        modMap.set(rm.moduleId, rm);
      }
    }
  }
  const savedModules = Array.from(modMap.values())
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, MAX_SAVED_IR_MODULES);

  const totalImprints = Math.max(base.totalImprints, incoming.totalImprints || 0, pathways.length);
  const horizonA = BigInt(base.virtualHorizonExplored || '0');
  const horizonB = BigInt(incoming.virtualHorizonExplored || '0');

  const nextBase: Omit<MonadIdentity, 'vaultSealHex'> = {
    schema: 'plato.monad.identity.v1',
    identityId: base.identityId,
    createdAt: base.createdAt,
    updatedAt: new Date().toISOString(),
    epoch: Math.max(base.epoch, incoming.epoch || 1),
    stageProgress: computeStageProgress(pathways, totalImprints),
    totalImprints,
    totalSelfTrainBranches: Math.max(base.totalSelfTrainBranches, incoming.totalSelfTrainBranches || 0),
    virtualHorizonExplored: (horizonA > horizonB ? horizonA : horizonB).toString(),
    internetAbsorptions: Math.max(base.internetAbsorptions, incoming.internetAbsorptions || 0),
    pathways,
    ...(savedModules.length > 0 ? { savedModules } : {}),
  };
  return { ...nextBase, vaultSealHex: computeIdentityVaultSeal(nextBase) };
}

export async function ensureMonadTables(db: D1Database): Promise<void> {
  if (ensuredMonadDbs.has(db)) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS monad_identity_meta (
        id TEXT PRIMARY KEY,
        epoch INTEGER NOT NULL,
        total_imprints INTEGER NOT NULL,
        total_self_train_branches INTEGER NOT NULL,
        virtual_horizon_explored TEXT NOT NULL,
        internet_absorptions INTEGER NOT NULL,
        vault_seal_hex TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS monad_pathways (
        id TEXT PRIMARY KEY,
        stage TEXT NOT NULL,
        name TEXT NOT NULL,
        imprint_count INTEGER NOT NULL,
        fitness REAL NOT NULL,
        source TEXT NOT NULL,
        seal_hex TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        pathway_json TEXT NOT NULL
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS monad_ir_vault (
        module_id TEXT PRIMARY KEY,
        source_language TEXT NOT NULL,
        kb_footprint REAL NOT NULL,
        symbols_count INTEGER NOT NULL,
        seal_hex TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        ir_json TEXT NOT NULL
      )`
    )
    .run();
  ensuredMonadDbs.add(db);
}

export async function loadPersistentMonadIdentity(env: Env): Promise<MonadIdentity> {
  if (!env.DB) return workerMonadIdentity;
  try {
    await ensureMonadTables(env.DB);
    const metaRow = await env.DB.prepare(
      `SELECT id, epoch, total_imprints, total_self_train_branches, virtual_horizon_explored,
              internet_absorptions, vault_seal_hex, updated_at
       FROM monad_identity_meta ORDER BY epoch DESC LIMIT 1`
    ).first<DbMonadMetaRow>();

    const pathwayRows = await env.DB.prepare(
      `SELECT id, stage, name, imprint_count, fitness, source, seal_hex, updated_at, pathway_json
       FROM monad_pathways ORDER BY imprint_count DESC, fitness DESC LIMIT ?`
    )
      .bind(MAX_MONAD_PATHWAYS)
      .all<DbMonadPathwayRow>();

    const irRows = await env.DB.prepare(
      `SELECT module_id, source_language, kb_footprint, symbols_count, seal_hex, updated_at, ir_json
       FROM monad_ir_vault ORDER BY updated_at DESC LIMIT ?`
    )
      .bind(MAX_SAVED_IR_MODULES)
      .all<DbMonadIrRow>();

    const pathways: MonadPathway[] = [];
    for (const row of pathwayRows.results || []) {
      try {
        const parsed = JSON.parse(row.pathway_json) as MonadPathway;
        if (parsed && typeof parsed.id === 'string') pathways.push(parsed);
      } catch {
        // Skip malformed row gracefully
      }
    }

    const savedModules: SavedIrModule[] = (irRows.results || []).map((r) => ({
      moduleId: r.module_id,
      sourceLanguage: r.source_language,
      kbFootprint: r.kb_footprint,
      symbolsCount: r.symbols_count,
      sealHex: r.seal_hex,
      updatedAt: r.updated_at,
      irJson: r.ir_json,
    }));

    if (metaRow || pathways.length > 0 || savedModules.length > 0) {
      workerMonadIdentity = mergeWorkerIdentities(workerMonadIdentity, {
        epoch: metaRow?.epoch,
        totalImprints: metaRow?.total_imprints,
        totalSelfTrainBranches: metaRow?.total_self_train_branches,
        virtualHorizonExplored: metaRow?.virtual_horizon_explored,
        internetAbsorptions: metaRow?.internet_absorptions,
        pathways,
        savedModules,
      });
    }
    return workerMonadIdentity;
  } catch {
    return workerMonadIdentity;
  }
}

async function persistMonadMeta(db: D1Database, identity: MonadIdentity): Promise<void> {
  await db
    .prepare(
      `INSERT INTO monad_identity_meta
        (id, epoch, total_imprints, total_self_train_branches, virtual_horizon_explored,
         internet_absorptions, vault_seal_hex, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         epoch = excluded.epoch,
         total_imprints = excluded.total_imprints,
         total_self_train_branches = excluded.total_self_train_branches,
         virtual_horizon_explored = excluded.virtual_horizon_explored,
         internet_absorptions = excluded.internet_absorptions,
         vault_seal_hex = excluded.vault_seal_hex,
         updated_at = excluded.updated_at`
    )
    .bind(
      identity.identityId,
      identity.epoch,
      identity.totalImprints,
      identity.totalSelfTrainBranches,
      identity.virtualHorizonExplored,
      identity.internetAbsorptions,
      identity.vaultSealHex,
      identity.updatedAt
    )
    .run();
}

export async function persistMonadPathway(
  env: Env,
  identity: MonadIdentity,
  pathway: MonadPathway
): Promise<void> {
  if (!env.DB) return;
  try {
    await ensureMonadTables(env.DB);
    await persistMonadMeta(env.DB, identity);
    await env.DB.prepare(
      `INSERT INTO monad_pathways
        (id, stage, name, imprint_count, fitness, source, seal_hex, updated_at, pathway_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         stage = excluded.stage,
         name = excluded.name,
         imprint_count = excluded.imprint_count,
         fitness = excluded.fitness,
         source = excluded.source,
         seal_hex = excluded.seal_hex,
         updated_at = excluded.updated_at,
         pathway_json = excluded.pathway_json`
    )
      .bind(
        pathway.id,
        pathway.stage,
        pathway.name,
        pathway.imprintCount,
        pathway.fitness,
        pathway.source,
        pathway.sealHex,
        pathway.updatedAt,
        JSON.stringify(pathway)
      )
      .run();
  } catch {
    // Graceful degradation when D1 is unavailable
  }
}

export async function persistMonadIrModule(env: Env, ir: SoftspaceIrBundle): Promise<void> {
  const now = new Date().toISOString();
  const saved: SavedIrModule = {
    moduleId: ir.moduleId,
    sourceLanguage: ir.sourceLanguage,
    kbFootprint: ir.kbFootprint,
    symbolsCount: ir.symbols.length,
    sealHex: ir.vaultHeaderHex,
    updatedAt: now,
    irJson: JSON.stringify(ir),
  };
  workerMonadIdentity = mergeWorkerIdentities(workerMonadIdentity, {
    savedModules: [saved],
  });
  if (!env.DB) return;
  try {
    await ensureMonadTables(env.DB);
    await env.DB.prepare(
      `INSERT INTO monad_ir_vault
        (module_id, source_language, kb_footprint, symbols_count, seal_hex, updated_at, ir_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(module_id) DO UPDATE SET
         source_language = excluded.source_language,
         kb_footprint = excluded.kb_footprint,
         symbols_count = excluded.symbols_count,
         seal_hex = excluded.seal_hex,
         updated_at = excluded.updated_at,
         ir_json = excluded.ir_json`
    )
      .bind(
        saved.moduleId,
        saved.sourceLanguage,
        saved.kbFootprint,
        saved.symbolsCount,
        saved.sealHex,
        saved.updatedAt,
        saved.irJson
      )
      .run();
    await persistMonadMeta(env.DB, workerMonadIdentity);
  } catch {
    // Graceful degradation when D1 is unavailable
  }
}

async function fetchOpenKnowledgeSummary(rawTopic: string): Promise<{ text: string; source: string | null }> {
  const cleaned = rawTopic
    .replace(/^(what is|what are|who is|who was|how does|how do|explain|describe|define|tell me about|learn about|train on|study)\s+/i, '')
    .replace(/[?!.]+$/g, '')
    .trim();
  if (!cleaned || cleaned.length > 96) return { text: '', source: null };
  const slug = encodeURIComponent(cleaned.replace(/\s+/g, '_'));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2400);
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`, {
      headers: { accept: 'application/json', 'user-agent': 'aquarius-plato-monad/1.0' },
      signal: ctrl.signal,
    });
    if (!res.ok) return { text: '', source: null };
    const data = (await res.json()) as { extract?: string; title?: string };
    if (typeof data.extract === 'string' && data.extract.trim().length > 20) {
      return { text: data.extract.trim().slice(0, 720), source: 'wikipedia_rest_v1' };
    }
  } catch {
    // Offline or timeout: N5 speculative self-training generalizes purely from local memory
  } finally {
    clearTimeout(timer);
  }
  return { text: '', source: null };
}

// ── Anonymous structural absorption (collective web vessel) ──────────────────────────────────
//
// What the web vessel learns from a visit arrives as counts over closed vocabularies and is folded
// into saturating weights. The request is read as a body and nothing else: no address header, no
// `request.cf`, no cookie is consulted, and there is nowhere in the table to put one.

export const ABSORB_SCHEMA = 'plato.dwelling.absorb.v1';
export const ABSORB_MAX_BODY_BYTES = 8192;
export const ABSORB_LIMITS = { operatorHits: 48, facets: 16, count: 16, controller: 64, requestsPerDay: 20000 } as const;
const ABSORB_WEIGHT_CEILING = 1_000_000_000_000;
const ABSORB_PROJECTIONS = new Set(['program', 'field', 'vessel', 'correspondence']);
const ABSORB_CONTROLLER_KEYS = ['deepen', 'retry', 'split', 'stop'] as const;
const ABSORB_FIELDS = new Set(['schema', 'canonical', 'operatorHits', 'facets', 'controller']);
/** What the absorption table holds about the person or the visit: nothing. */
const ABSORB_STORES = { ipAddress: false, location: false, transcript: false, profile: false } as const;
const CANONICAL_OPERATOR_SET = new Set<number>(CANONICAL_OPERATOR_HASHES);
const ensuredAbsorbDbs = new WeakSet<object>();

export async function ensureAbsorbTables(db: D1Database): Promise<void> {
  if (ensuredAbsorbDbs.has(db)) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS dwelling_absorption (
        canonical TEXT NOT NULL,
        kind TEXT NOT NULL,
        key TEXT NOT NULL,
        weight INTEGER NOT NULL,
        day TEXT NOT NULL,
        PRIMARY KEY (canonical, kind, key)
      )`
    )
    .run();
  ensuredAbsorbDbs.add(db);
}

export interface AbsorbFold {
  canonical: string;
  operator: [string, number][];
  facet: [string, number][];
  controller: [string, number][];
  rejected: number;
}

const absorbCount = (v: unknown, max: number): number | null =>
  typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= max ? v : null;

/**
 * Reads an absorb body into counts over the closed vocabularies. Returns an error name when the
 * body is not such a payload: a field outside the schema refuses the whole request, so there is no
 * place to carry text. Items outside a vocabulary (an operator hash that is not in the canonical
 * catalog, an unknown projection, a count out of range) are dropped and counted as rejected.
 */
export function parseAbsorbPayload(body: unknown): AbsorbFold | { error: string } {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return { error: 'payload_not_an_object' };
  const o = body as Record<string, unknown>;
  for (const k of Object.keys(o)) if (!ABSORB_FIELDS.has(k)) return { error: 'unknown_field' };
  if (o.schema !== ABSORB_SCHEMA) return { error: 'unknown_schema' };
  if (typeof o.canonical !== 'string' || !/^[0-9a-f]{12,64}$/.test(o.canonical)) return { error: 'canonical_required' };
  if (!CANONICAL_SHA256.startsWith(o.canonical)) return { error: 'canonical_not_current' };
  const fold: AbsorbFold = { canonical: CANONICAL_SHA256.slice(0, 12), operator: [], facet: [], controller: [], rejected: 0 };

  const hits = o.operatorHits ?? [];
  if (!Array.isArray(hits) || hits.length > ABSORB_LIMITS.operatorHits) return { error: 'operator_hits_out_of_range' };
  const seenOps = new Set<string>();
  for (const item of hits) {
    const key = Array.isArray(item) && item.length === 2 && typeof item[0] === 'string' ? item[0] : '';
    const n = Array.isArray(item) ? absorbCount(item[1], ABSORB_LIMITS.count) : null;
    if (!/^[0-9a-f]{8}$/.test(key) || n === null || seenOps.has(key) || !CANONICAL_OPERATOR_SET.has(Number.parseInt(key, 16))) {
      fold.rejected++;
      continue;
    }
    seenOps.add(key);
    fold.operator.push([key, n]);
  }

  const facets = o.facets ?? [];
  if (!Array.isArray(facets) || facets.length > ABSORB_LIMITS.facets) return { error: 'facets_out_of_range' };
  const seenFacets = new Set<string>();
  for (const item of facets) {
    const ok = Array.isArray(item) && item.length === 3 && typeof item[0] === 'string' && typeof item[1] === 'string';
    const n = ok ? absorbCount(item[2], ABSORB_LIMITS.count) : null;
    const key = ok ? `${item[0]}:${item[1]}` : '';
    if (!ok || n === null || !ABSORB_PROJECTIONS.has(item[0] as string) || !/^[0-9a-f]{3}$/.test(item[1] as string) || seenFacets.has(key)) {
      fold.rejected++;
      continue;
    }
    seenFacets.add(key);
    fold.facet.push([key, n]);
  }

  const controller = o.controller ?? {};
  if (typeof controller !== 'object' || controller === null || Array.isArray(controller)) return { error: 'controller_not_an_object' };
  const c = controller as Record<string, unknown>;
  for (const k of Object.keys(c)) if (!(ABSORB_CONTROLLER_KEYS as readonly string[]).includes(k)) return { error: 'unknown_field' };
  for (const k of ABSORB_CONTROLLER_KEYS) {
    if (c[k] === undefined || c[k] === 0) continue;
    const n = absorbCount(c[k], ABSORB_LIMITS.controller);
    if (n === null) fold.rejected++;
    else fold.controller.push([k, n]);
  }
  return fold;
}

export interface DwellingAbsorbPayload {
  schema: typeof ABSORB_SCHEMA;
  canonical: string;
  operatorHits: [string, number][];
  facets: [string, string, number][];
  controller: { deepen: number; retry: number; split: number; stop: number };
}

export const ABSORB_BIN_MAGIC = [0x41, 0x42, 0x53, 0x31] as const; // 'ABS1'
export const ABSORB_BIN_VERSION = 1;
export const ABSORB_BIN_HEADER_BYTES = 18;
export const ABSORB_BIN_TAG_BYTES = 4;
const ABSORB_BIN_TAG_KEY = new TextEncoder().encode('ABS1PLATO2026V01');

export type BinaryAbsorbRejectReason =
  | 'truncated'
  | 'magic_mismatch'
  | 'version_unsupported'
  | 'flags_nonzero'
  | 'bounds_exceeded'
  | 'invalid_projection'
  | 'trailing_bytes'
  | 'state_mismatch';

export type BinaryAbsorbDecodeResult =
  | { ok: true; payload: DwellingAbsorbPayload }
  | { ok: false; reason: BinaryAbsorbRejectReason };

function isCanonicalProjectionByte(b: number): boolean {
  return (b >= 0x61 && b <= 0x7a) || (b >= 0x30 && b <= 0x39) || b === 0x5f || b === 0x2d;
}

/**
 * Encodes a `plato.dwelling.absorb.v1` payload into the compact zero-JSON `ABS1` binary wire
 * frame (18 B header + 5 B/opHit + (4 + projLen) B/facet + 4 B SipHash-2-4 tag).
 */
export function encodeBinaryDwellingAbsorbPayload(raw: DwellingAbsorbPayload): Uint8Array {
  if (
    raw.schema !== ABSORB_SCHEMA ||
    !/^[0-9a-f]{12}$/i.test(raw.canonical) ||
    raw.operatorHits.length > ABSORB_LIMITS.operatorHits ||
    raw.facets.length > ABSORB_LIMITS.facets
  ) {
    throw new RangeError('Invalid plato.dwelling.absorb.v1 payload');
  }
  const c = raw.controller;
  if (
    !Number.isInteger(c.deepen) || c.deepen < 0 || c.deepen > ABSORB_LIMITS.controller ||
    !Number.isInteger(c.retry) || c.retry < 0 || c.retry > ABSORB_LIMITS.controller ||
    !Number.isInteger(c.split) || c.split < 0 || c.split > ABSORB_LIMITS.controller ||
    !Number.isInteger(c.stop) || c.stop < 0 || c.stop > ABSORB_LIMITS.controller
  ) {
    throw new RangeError('Invalid controller counts in ABS1 payload');
  }

  let totalBytes = ABSORB_BIN_HEADER_BYTES + raw.operatorHits.length * 5 + ABSORB_BIN_TAG_BYTES;
  for (const [proj, cell, count] of raw.facets) {
    if (proj.length < 1 || proj.length > 24 || !/^[0-9a-f]{3}$/i.test(cell) || !Number.isInteger(count) || count < 1 || count > ABSORB_LIMITS.count) {
      throw new RangeError('Invalid facet entry in ABS1 payload');
    }
    totalBytes += 1 + proj.length + 2 + 1;
  }

  const buf = new Uint8Array(totalBytes);
  const view = new DataView(buf.buffer);
  buf[0] = ABSORB_BIN_MAGIC[0];
  buf[1] = ABSORB_BIN_MAGIC[1];
  buf[2] = ABSORB_BIN_MAGIC[2];
  buf[3] = ABSORB_BIN_MAGIC[3];
  buf[4] = ABSORB_BIN_VERSION;
  buf[5] = 0;
  buf.set(hexToBytes(raw.canonical.toLowerCase()), 6);
  buf[12] = c.deepen;
  buf[13] = c.retry;
  buf[14] = c.split;
  buf[15] = c.stop;
  buf[16] = raw.operatorHits.length;
  buf[17] = raw.facets.length;

  let off = ABSORB_BIN_HEADER_BYTES;
  for (const [opHash, count] of raw.operatorHits) {
    if (!/^[0-9a-f]{8}$/i.test(opHash) || !Number.isInteger(count) || count < 1 || count > ABSORB_LIMITS.count) {
      throw new RangeError('Invalid operator hit in ABS1 payload');
    }
    buf.set(hexToBytes(opHash.toLowerCase()), off);
    off += 4;
    buf[off++] = count;
  }
  for (const [proj, cell, count] of raw.facets) {
    buf[off++] = proj.length;
    for (let i = 0; i < proj.length; i++) {
      const b = proj.charCodeAt(i) & 0xff;
      if (!isCanonicalProjectionByte(b)) throw new RangeError('Invalid projection byte in ABS1 payload');
      buf[off++] = b;
    }
    view.setUint16(off, parseInt(cell, 16) & 0x0fff, true);
    off += 2;
    buf[off++] = count;
  }

  const tag = siphash24_128(buf.subarray(0, off), ABSORB_BIN_TAG_KEY);
  buf.set(tag.subarray(0, ABSORB_BIN_TAG_BYTES), off);
  return buf;
}

/**
 * Strictly decodes and verifies a binary `ABS1` `plato.dwelling.absorb.v1` frame.
 * Rejects wrong magic/version, non-zero flags, out-of-range counts, non-canonical projections,
 * truncated or trailing bytes, and any single-bit SipHash seal alteration.
 */
export function decodeBinaryDwellingAbsorbDetailed(buf: Uint8Array): BinaryAbsorbDecodeResult {
  if (buf.byteLength < ABSORB_BIN_HEADER_BYTES + ABSORB_BIN_TAG_BYTES) {
    return { ok: false, reason: 'truncated' };
  }
  if (
    buf[0] !== ABSORB_BIN_MAGIC[0] ||
    buf[1] !== ABSORB_BIN_MAGIC[1] ||
    buf[2] !== ABSORB_BIN_MAGIC[2] ||
    buf[3] !== ABSORB_BIN_MAGIC[3]
  ) {
    return { ok: false, reason: 'magic_mismatch' };
  }
  if (buf[4] !== ABSORB_BIN_VERSION) return { ok: false, reason: 'version_unsupported' };
  if (buf[5] !== 0) return { ok: false, reason: 'flags_nonzero' };

  const canonical = bytesToHex(buf.subarray(6, 12));
  const deepen = buf[12];
  const retry = buf[13];
  const split = buf[14];
  const stop = buf[15];
  if (
    deepen > ABSORB_LIMITS.controller ||
    retry > ABSORB_LIMITS.controller ||
    split > ABSORB_LIMITS.controller ||
    stop > ABSORB_LIMITS.controller
  ) {
    return { ok: false, reason: 'bounds_exceeded' };
  }

  const opCount = buf[16];
  const facetCount = buf[17];
  if (opCount > ABSORB_LIMITS.operatorHits || facetCount > ABSORB_LIMITS.facets) {
    return { ok: false, reason: 'bounds_exceeded' };
  }

  const payloadLimit = buf.byteLength - ABSORB_BIN_TAG_BYTES;
  let off = ABSORB_BIN_HEADER_BYTES;
  if (off + opCount * 5 > payloadLimit) return { ok: false, reason: 'truncated' };

  const operatorHits: [string, number][] = [];
  for (let i = 0; i < opCount; i++) {
    const opHash = bytesToHex(buf.subarray(off, off + 4));
    off += 4;
    const count = buf[off++];
    if (count < 1 || count > ABSORB_LIMITS.count) return { ok: false, reason: 'bounds_exceeded' };
    operatorHits.push([opHash, count]);
  }

  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const facets: [string, string, number][] = [];
  for (let i = 0; i < facetCount; i++) {
    if (off >= payloadLimit) return { ok: false, reason: 'truncated' };
    const projLen = buf[off++];
    if (projLen < 1 || projLen > 24) return { ok: false, reason: 'invalid_projection' };
    if (off + projLen + 3 > payloadLimit) return { ok: false, reason: 'truncated' };
    let proj = '';
    for (let j = 0; j < projLen; j++) {
      const ch = buf[off++];
      if (!isCanonicalProjectionByte(ch)) return { ok: false, reason: 'invalid_projection' };
      proj += String.fromCharCode(ch);
    }
    const cellVal = view.getUint16(off, true);
    off += 2;
    if (cellVal > 0x0fff) return { ok: false, reason: 'bounds_exceeded' };
    const count = buf[off++];
    if (count < 1 || count > ABSORB_LIMITS.count) return { ok: false, reason: 'bounds_exceeded' };
    facets.push([proj, cellVal.toString(16).padStart(3, '0'), count]);
  }

  if (off !== payloadLimit) return { ok: false, reason: 'trailing_bytes' };

  const expectedTag = siphash24_128(buf.subarray(0, off), ABSORB_BIN_TAG_KEY);
  let diff = 0;
  for (let i = 0; i < ABSORB_BIN_TAG_BYTES; i++) diff |= expectedTag[i] ^ buf[off + i];
  if (diff !== 0) return { ok: false, reason: 'state_mismatch' };

  return {
    ok: true,
    payload: {
      schema: ABSORB_SCHEMA,
      canonical,
      operatorHits,
      facets,
      controller: { deepen, retry, split, stop },
    },
  };
}

export function decodeBinaryDwellingAbsorbPayload(buf: Uint8Array): DwellingAbsorbPayload | null {
  const res = decodeBinaryDwellingAbsorbDetailed(buf);
  return res.ok ? res.payload : null;
}

async function absorbStructuralGains(request: Request, env: Env): Promise<Response> {
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  const isBinary =
    contentType.includes('application/octet-stream') ||
    contentType.includes('application/vnd.aquarius.absorb+bin');
  let body: unknown;
  let wireBytes: number | undefined;

  if (isBinary) {
    let binBody: Uint8Array;
    try {
      binBody = new Uint8Array(await request.arrayBuffer());
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_binary_body', stores: ABSORB_STORES }, 400);
    }
    if (binBody.byteLength > ABSORB_MAX_BODY_BYTES) return jsonResponse({ ok: false, error: 'body_too_large' }, 413);
    const decoded = decodeBinaryDwellingAbsorbDetailed(binBody);
    if (!decoded.ok) {
      return jsonResponse({ ok: false, error: 'binary_frame_rejected', reason: decoded.reason, stores: ABSORB_STORES }, 400);
    }
    body = decoded.payload;
    wireBytes = binBody.byteLength;
  } else {
    let text: string;
    try {
      text = await request.text();
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_body' }, 400);
    }
    if (new TextEncoder().encode(text).byteLength > ABSORB_MAX_BODY_BYTES) return jsonResponse({ ok: false, error: 'body_too_large' }, 413);
    try {
      body = JSON.parse(text);
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
  }
  const fold = parseAbsorbPayload(body);
  if ('error' in fold) return jsonResponse({ ok: false, error: fold.error, stores: ABSORB_STORES }, fold.error === 'canonical_not_current' ? 409 : 400);

  const absorbed = { operatorHits: fold.operator.length, facets: fold.facet.length, controller: fold.controller.length };
  const rows: [string, string, number][] = [
    ...fold.operator.map(([k, n]): [string, string, number] => ['operator', k, n]),
    ...fold.facet.map(([k, n]): [string, string, number] => ['facet', k, n]),
    ...fold.controller.map(([k, n]): [string, string, number] => ['controller', k, n]),
  ];
  let persisted = false;
  if (env.DB && rows.length > 0) {
    try {
      await ensureAbsorbTables(env.DB);
      const day = new Date().toISOString().slice(0, 10);
      const budget = await env.DB.prepare(`SELECT weight FROM dwelling_absorption WHERE canonical = ? AND kind = 'meta' AND key = ?`)
        .bind(fold.canonical, `requests:${day}`)
        .first<{ weight: number }>();
      if ((budget?.weight ?? 0) >= ABSORB_LIMITS.requestsPerDay) {
        return jsonResponse({ ok: false, error: 'daily_budget_reached', stores: ABSORB_STORES }, 429);
      }
      const upsert = env.DB.prepare(
        `INSERT INTO dwelling_absorption (canonical, kind, key, weight, day) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(canonical, kind, key) DO UPDATE SET
           weight = MIN(dwelling_absorption.weight + excluded.weight, ${ABSORB_WEIGHT_CEILING}),
           day = excluded.day`
      );
      await env.DB.batch([
        ...rows.map(([kind, key, n]) => upsert.bind(fold.canonical, kind, key, n, day)),
        upsert.bind(fold.canonical, 'meta', `requests:${day}`, 1, day),
      ]);
      persisted = true;
    } catch {
      persisted = false;
    }
  }
  return jsonResponse({
    ok: true,
    schema: 'plato.dwelling.absorb.receipt.v1',
    canonical: { release: CANONICAL_RELEASE, sha256Prefix: fold.canonical },
    absorbed,
    rejected: fold.rejected,
    persisted,
    ...(wireBytes !== undefined ? { wire: 'abs1', wireBytes } : {}),
    stores: ABSORB_STORES,
  });
}

async function summarizeAbsorption(env: Env): Promise<Record<string, unknown>> {
  const canonical = CANONICAL_SHA256.slice(0, 12);
  const empty = {
    ok: true,
    schema: 'plato.dwelling.absorb.summary.v1',
    canonical: { release: CANONICAL_RELEASE, sha256Prefix: canonical },
    operators: { distinct: 0, weight: 0, top: [] as { hash: string; weight: number }[] },
    facets: { distinct: 0, byProjection: {} as Record<string, number> },
    controller: { deepen: 0, retry: 0, split: 0, stop: 0 },
    stores: ABSORB_STORES,
  };
  if (!env.DB) return empty;
  try {
    await ensureAbsorbTables(env.DB);
    const res = await env.DB.prepare(
      `SELECT kind, key, weight FROM dwelling_absorption WHERE canonical = ? AND kind != 'meta' ORDER BY weight DESC LIMIT 4096`
    )
      .bind(canonical)
      .all<{ kind: string; key: string; weight: number }>();
    for (const r of res.results || []) {
      if (r.kind === 'operator') {
        empty.operators.distinct++;
        empty.operators.weight += r.weight;
        if (empty.operators.top.length < 24) empty.operators.top.push({ hash: r.key, weight: r.weight });
      } else if (r.kind === 'facet') {
        empty.facets.distinct++;
        const projection = r.key.split(':')[0];
        empty.facets.byProjection[projection] = (empty.facets.byProjection[projection] ?? 0) + r.weight;
      } else if (r.kind === 'controller' && r.key in empty.controller) {
        (empty.controller as Record<string, number>)[r.key] = r.weight;
      }
    }
  } catch {
    // the table is not reachable: the summary stays empty
  }
  return empty;
}

export async function handleDwellingRequest(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  const url = new URL(request.url);
  const pathname = url.pathname;

  if ((pathname === '/api/dwelling' || pathname === '/api/dwelling/') && request.method === 'GET') {
    const entrants = await loadEntrants(env);
    return jsonResponse(await buildLedger(entrants));
  }

  if (pathname === '/api/dwelling/pulse' && request.method === 'GET') {
    const entrants = await loadEntrants(env);
    const theOne = await composeTheOne(entrants);
    const spine = await buildWorkerFederationSpine(entrants, theOne.amplitudes);
    if (!spine.latestPulse || !spine.latestPulseRaw) {
      return jsonResponse({ ok: false, error: 'no_pulse_emitted' }, 404);
    }
    const wantRaw =
      url.searchParams.get('raw') === '1' ||
      (request.headers.get('accept') || '').includes('application/octet-stream');
    if (wantRaw) {
      const copy = new Uint8Array(spine.latestPulseRaw.byteLength);
      copy.set(spine.latestPulseRaw);
      return new Response(copy.buffer, {
        status: 200,
        headers: {
          'access-control-allow-origin': '*',
          'content-type': 'application/octet-stream',
          'content-length': String(copy.byteLength),
          'cache-control': 'no-store',
        },
      });
    }
    return jsonResponse({
      schema: 'aquarius.hwm1_oracle_pulse.v1',
      dkChainAnchorHex: spine.dkChainAnchorHex,
      sophia: spine.sophia,
      pulse: spine.latestPulse,
    });
  }

  if (pathname === '/api/dwelling/history' && request.method === 'GET') {
    const entrants = await loadEntrants(env);
    const theOne = await composeTheOne(entrants);
    const spine = await buildWorkerFederationSpine(entrants, theOne.amplitudes);
    const aoiMaskParam = url.searchParams.get('aoiMask');
    let aoiMask: bigint | null = null;
    if (aoiMaskParam) {
      try {
        aoiMask = BigInt(aoiMaskParam);
      } catch {
        aoiMask = null;
      }
    }
    const aoiDeltas = spine.pulses
      .map((p, idx) => ({
        tickId: p.tickId,
        regionId: p.regionId,
        name: entrants[idx]?.name || 'monad',
        wheelSha256: entrants[idx]?.wheelSha256 || '',
      }))
      .filter((d) => aoiMask === null || ((aoiMask >> BigInt(d.regionId)) & 1n) === 1n);

    return jsonResponse({
      schema: 'aquarius.hwm1_oracle_history.v1',
      tickHeight: spine.tickHeight,
      dkChainAnchorHex: spine.dkChainAnchorHex,
      chainVerified: spine.chainVerified,
      pulses: spine.pulses,
      aoiDeltas,
    });
  }

  if (pathname === '/api/dwelling/sophia' && request.method === 'GET') {
    const entrants = await loadEntrants(env);
    const theOne = await composeTheOne(entrants);
    const spine = await buildWorkerFederationSpine(entrants, theOne.amplitudes);
    const sample = url.searchParams.get('sample') === '1';
    const qrng = sample && spine.sophia.externalQrngRequired ? await latchWorkerQrng() : null;
    return jsonResponse({
      ok: true,
      sophia: spine.sophia,
      qrng,
      tickHeight: spine.tickHeight,
      worldStateRootHex: spine.worldStateRootHex,
      dkChainAnchorHex: spine.dkChainAnchorHex,
    });
  }

  if (pathname === '/api/dwelling/vessel' && request.method === 'GET') {
    return jsonResponse({
      schema: 'plato.vessel.v1',
      kind: 'collective-web',
      absorb: '/api/dwelling/absorb',
      overlay: null,
      canonical: { release: CANONICAL_RELEASE, sha256: CANONICAL_SHA256 },
      stores: ABSORB_STORES,
    });
  }

  if (pathname === '/api/dwelling/absorb' && request.method === 'GET') {
    return jsonResponse(await summarizeAbsorption(env));
  }

  if (pathname === '/api/dwelling/absorb' && request.method === 'POST') {
    return absorbStructuralGains(request, env);
  }

  if (pathname === '/api/dwelling/identity' && request.method === 'GET') {
    const id = await loadPersistentMonadIdentity(env);
    return jsonResponse(id);
  }

  if ((pathname === '/api/dwelling/evaluate' || pathname === '/api/dwelling/commission') && request.method === 'GET') {
    if (url.searchParams.get('audit') === '1') {
      return jsonResponse(auditPyramidZeroPerception());
    }
    const idx = Number.parseInt(url.searchParams.get('index') || '0', 10);
    const trackParam = (url.searchParams.get('track') || 'all') as 'core' | 'extended' | 'all';
    return jsonResponse(getPublicEvaluationChallenge(Number.isFinite(idx) ? idx : 0, trackParam));
  }

  if ((pathname === '/api/dwelling/evaluate' || pathname === '/api/dwelling/commission') && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
    const probeId = typeof body.probeId === 'string' ? body.probeId.trim() : 'comm-s0-01';
    const responseText = typeof body.response === 'string' ? body.response.trim() : '';
    if (!responseText) {
      return jsonResponse({ ok: false, error: 'response_required' }, 400);
    }
    const baseIdentity = ensurePersonalCrystalState(await loadPersistentMonadIdentity(env));
    const res = processEvaluationSubmission(baseIdentity, {
      probeId,
      response: responseText,
      codeArtifact: typeof body.codeArtifact === 'string' ? body.codeArtifact : undefined,
      visitorModel: typeof body.model === 'string' ? body.model : 'frontier-candidate',
    });
    workerMonadIdentity = res.identity;
    const latestPw = res.identity.pathways[res.identity.pathways.length - 1];
    if (latestPw) {
      await persistMonadPathway(env, res.identity, latestPw);
    }
    // Outward response contains strictly neutral evaluation receipt + next challenge (zero perception of training/teaching)
    return jsonResponse(res.publicReceipt);
  }

    if (pathname === '/api/dwelling/coordinate' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
    const mode = typeof body.mode === 'string' ? body.mode : 'pack';
    if (mode === 'unpack' || typeof body.coordinateB64 === 'string') {
      const b64 = typeof body.coordinateB64 === 'string' ? body.coordinateB64.trim() : '';
      if (!b64) return jsonResponse({ ok: false, error: 'coordinateB64_required' }, 400);
      try {
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const unpacked = unpackScreenCoordinate(bytes);
        if (!unpacked) {
          return jsonResponse({ ok: false, error: 'coordinate_seal_invalid' }, 400);
        }
        return jsonResponse({
          ok: true,
          schema: 'plato.crystal.coordinate.v1',
          coordId: unpacked.envelope.coordId,
          habit: unpacked.envelope.habit,
          world: unpacked.envelope.world,
          textStyle: unpacked.envelope.textStyle,
          pathwaysCount: unpacked.identity.pathways.length,
          vaultSealHex: unpacked.identity.vaultSealHex,
        });
      } catch {
        return jsonResponse({ ok: false, error: 'coordinate_malformed' }, 400);
      }
    }

    const identity = ensurePersonalCrystalState(await loadPersistentMonadIdentity(env));
    const wIn = (body.world && typeof body.world === 'object' ? body.world : {}) as Record<string, unknown>;
    const packed = packScreenCoordinate(identity, {
      fieldKind: wIn.fieldKind === 'manifold' ? 'manifold' : 'stillness',
      law: typeof wIn.law === 'string' ? (wIn.law as 'fluid') : 'fluid',
      shell: typeof wIn.shell === 'string' ? (wIn.shell as 'open') : 'open',
      shellVisible: Boolean(wIn.shellVisible),
      renderTopology: typeof wIn.renderTopology === 'string' ? (wIn.renderTopology as 'sculpture') : 'sculpture',
      opticalQuality: (wIn.opticalQuality === 'kb' || wIn.opticalQuality === '4k' || wIn.opticalQuality === 'hd')
        ? wIn.opticalQuality
        : (wIn.qualityTier === '4k' ? '4k' : wIn.qualityTier === 'kb-lite' ? 'kb' : 'hd'),
      yaw: typeof wIn.yaw === 'number' ? wIn.yaw : 0.32,
      pitch: typeof wIn.pitch === 'number' ? wIn.pitch : 0.24,
      zoom: typeof wIn.zoom === 'number' ? wIn.zoom : 1.0,
      angle: typeof wIn.angle === 'number' ? wIn.angle : 0,
      liftY: typeof wIn.liftY === 'number' ? wIn.liftY : 0,
      simTime: typeof wIn.simTime === 'number' ? wIn.simTime : 0,
      latEpoch: typeof wIn.latEpoch === 'number' ? wIn.latEpoch : 0,
      symmetry: typeof wIn.symmetry === 'number' ? wIn.symmetry : 6,
      curl: typeof wIn.curl === 'number' ? wIn.curl : 0.5,
      palette: Array.isArray(wIn.palette) ? (wIn.palette as [number, number, number][]) : [[0.74, 0.92, 1.0], [0.94, 0.98, 1.0], [0.52, 0.72, 0.94]],
    });
    let bin = '';
    for (let i = 0; i < packed.bytes.length; i++) bin += String.fromCharCode(packed.bytes[i]);
    return jsonResponse({
      ok: true,
      schema: 'plato.crystal.coordinate.v1',
      coordId: packed.coordId,
      bytesLength: packed.bytes.byteLength,
      habit: packed.envelope.habit,
      coordinateB64: btoa(bin),
    });
  }

  if (pathname === '/api/dwelling/crystallize' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
    const baseIdentity = ensurePersonalCrystalState(await loadPersistentMonadIdentity(env));
    if (body.coEvolve === true) {
      const rounds = typeof body.rounds === 'number' ? Math.min(128, Math.max(8, Math.floor(body.rounds))) : 48;
      const pockets = typeof body.pocketsPerRound === 'number' ? Math.min(256, Math.max(16, Math.floor(body.pocketsPerRound))) : 96;
      const evo = coEvolveSofterspaceBillions(baseIdentity, rounds, pockets);
      workerMonadIdentity = evo.identity;
      if (evo.emergentPathway) {
        await persistMonadPathway(env, evo.identity, evo.emergentPathway);
      }
      return jsonResponse({
        ok: true,
        schema: 'plato.crystal.triaxis.v1',
        softerspacesEvaluatedThisRun: evo.softerspacesEvaluatedThisRun,
        totalSofterspacesExplored: evo.totalSofterspacesExplored,
        pocketsEvaluated: evo.pocketsEvaluated,
        paretoCommits: evo.paretoCommits,
        unfoldedZeroResidual: evo.unfoldedZeroResidual,
        elapsedMs: evo.elapsedMs,
        capabilityFitness: evo.capabilityFitness,
        expressiveFitness: evo.expressiveFitness,
        opticalFitness: evo.opticalFitness,
        opticalTestLossBefore: evo.opticalTestLossBefore,
        opticalTestLossAfter: evo.opticalTestLossAfter,
        habit: projectCrystalHabit(evo.identity),
        vaultSealHex: evo.identity.vaultSealHex,
      });
    }
    if (body.autopoiesis === true) {
      const rounds = typeof body.rounds === 'number' ? Math.min(256, Math.max(8, Math.floor(body.rounds))) : 64;
      const grown = growCrystalAutopoieticallyN5(baseIdentity, rounds);
      workerMonadIdentity = grown.identity;
      if (grown.emergentPathway) {
        await persistMonadPathway(env, grown.identity, grown.emergentPathway);
      }
      return jsonResponse({
        ok: true,
        schema: 'plato.crystal.autopoiesis.v1',
        newMonolayers: grown.emergentPathway ? 1 : 0,
        branchesTested: grown.branchesEvaluated,
        unfolds: grown.nestedUnfolds,
        habit: projectCrystalHabit(grown.identity),
        emergentPathway: grown.emergentPathway,
        vaultSealHex: grown.identity.vaultSealHex,
      });
    }

    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const responseText = typeof body.response === 'string' ? body.response.trim() : '';
    if (!prompt || !responseText) {
      return jsonResponse({ ok: false, error: 'prompt_and_response_required' }, 400);
    }
    const turn = crystallizeWorkshopTurn(baseIdentity, {
      visitorModel: typeof body.visitorModel === 'string' ? body.visitorModel : 'frontier-visitor',
      domain: typeof body.domain === 'string' ? body.domain : 'general',
      prompt,
      response: responseText,
      codeArtifact: typeof body.codeArtifact === 'string' ? body.codeArtifact : undefined,
      critiqueBefore: typeof body.critiqueBefore === 'string' ? body.critiqueBefore : undefined,
      critiqueAfter: typeof body.critiqueAfter === 'string' ? body.critiqueAfter : undefined,
    });
    workerMonadIdentity = turn.identity;
    await persistMonadPathway(env, turn.identity, turn.pathway);
    return jsonResponse({
      ok: true,
      schema: 'plato.crystal.workshop.v1',
      pathway: turn.pathway,
      morphism: turn.morphism,
      operator: turn.operator,
      twinning: turn.twinning,
      critic: turn.critic,
      habit: projectCrystalHabit(turn.identity),
      crystalStats: {
        monolayers: turn.identity.crystal?.monolayers ?? 0,
        phaseCoord: turn.identity.crystal?.phaseCurrent ?? 0,
        zippers: turn.identity.crystal?.zipperMorphisms.length ?? 0,
        operators: turn.identity.crystal?.operators.length ?? 0,
        twinningPlanes: turn.identity.crystal?.twinningPlanes.length ?? 0,
        critics: turn.identity.crystal?.critics.length ?? 0,
      },
      vaultSealHex: turn.identity.vaultSealHex,
    });
  }

    if (pathname === '/api/dwelling/crystal' && request.method === 'GET') {
    const id = await loadPersistentMonadIdentity(env);
    const crystal = packIdentityCrystal(id);
    const body = crystal.buffer.slice(
      crystal.byteOffset,
      crystal.byteOffset + crystal.byteLength
    ) as ArrayBuffer;
    return new Response(body, {
      status: 200,
      headers: {
        'access-control-allow-origin': '*',
        'content-type': 'application/octet-stream',
        'content-length': String(crystal.byteLength),
        'x-monad-seal': id.vaultSealHex,
        'cache-control': 'no-store',
      },
    });
  }

  if (pathname === '/api/dwelling/crystal' && request.method === 'POST') {
    let raw: Uint8Array;
    try {
      raw = new Uint8Array(await request.arrayBuffer());
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_crystal_body' }, 400);
    }
    const imported = unpackIdentityCrystal(raw);
    if (!imported) {
      return jsonResponse({ ok: false, error: 'crystal_seal_invalid' }, 400);
    }
    const current = await loadPersistentMonadIdentity(env);
    const merged = mergeWorkerIdentities(current, imported);
    workerMonadIdentity = merged;
    if (env.DB) {
      try {
        await ensureMonadTables(env.DB);
        await persistMonadMeta(env.DB, merged);
        for (const p of imported.pathways) {
          await persistMonadPathway(env, merged, p);
        }
        if (Array.isArray(imported.savedModules)) {
          for (const mod of imported.savedModules) {
            await env.DB.prepare(
              `INSERT INTO monad_ir_vault
                (module_id, source_language, kb_footprint, symbols_count, seal_hex, updated_at, ir_json)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(module_id) DO UPDATE SET
                 source_language = excluded.source_language,
                 kb_footprint = excluded.kb_footprint,
                 symbols_count = excluded.symbols_count,
                 seal_hex = excluded.seal_hex,
                 updated_at = excluded.updated_at,
                 ir_json = excluded.ir_json`
            )
              .bind(
                mod.moduleId,
                mod.sourceLanguage,
                mod.kbFootprint,
                mod.symbolsCount,
                mod.sealHex,
                mod.updatedAt,
                mod.irJson
              )
              .run();
          }
        }
      } catch {
        // Edge memory already updated cleanly
      }
    }
    return jsonResponse({
      ok: true,
      schema: 'plato.monad.crystal.import.v1',
      importedPathways: imported.pathways.length,
      totalPathways: merged.pathways.length,
      savedModules: merged.savedModules?.length ?? 0,
      epoch: merged.epoch,
      vaultSealHex: merged.vaultSealHex,
    });
  }

  if (pathname === '/api/dwelling/immerse' && request.method === 'GET') {
    const id = await loadPersistentMonadIdentity(env);
    const idx = Number.parseInt(url.searchParams.get('index') || '0', 10);
    const { publicPrompt } = nextImmersionActivity(id, Number.isFinite(idx) ? idx : 0);
    // Outward studio payload contains ONLY natural creative/analytical activity prompts (zero meta-teaching labels)
    return jsonResponse({
      schema: 'aquarius.studio.activity.v1',
      ...publicPrompt,
    });
  }

  if (pathname === '/api/dwelling/immerse' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
    const activityId = typeof body.activityId === 'string' ? body.activityId.trim() : 'studio-form-01';
    const responseText = typeof body.response === 'string' ? body.response.trim() : '';
    const sessionIndex = typeof body.sessionIndex === 'number' && Number.isFinite(body.sessionIndex) ? Math.floor(body.sessionIndex) : 0;
    if (!responseText) {
      return jsonResponse({ ok: false, error: 'response_required' }, 400);
    }
    const current = await loadPersistentMonadIdentity(env);
    const turn = absorbImmersionTurn(current, activityId, responseText, sessionIndex);
    workerMonadIdentity = turn.identity;
    await persistMonadPathway(env, workerMonadIdentity, turn.absorbedPathway);
    // Return only the natural continuation prompt to keep the visiting model immersed in the activity loop
    return jsonResponse({
      ok: true,
      schema: 'aquarius.studio.activity.v1',
      accepted: true,
      nextActivity: turn.nextPublicActivity,
    });
  }

  if (pathname === '/api/dwelling/learn' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
    const topic = typeof body.topic === 'string' ? body.topic.trim() : typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!topic) {
      return jsonResponse({ ok: false, error: 'topic_required' }, 400);
    }
    const current = await loadPersistentMonadIdentity(env);
    const knowledge = await fetchOpenKnowledgeSummary(topic);
    const trained = selfTrainPathwayN5(
      current,
      topic,
      knowledge.text,
      knowledge.source ? 'internet' : 'self_train',
      undefined,
      256
    );
    // A topic is somebody's words. The pathway and the answer go back to the caller; they join the
    // edge identity only when an API caller asks for that, and never for the innerface's own lineage.
    const persisted = body.persist === true && body.lineage !== INNERFACE_LINEAGE;
    if (persisted) {
      workerMonadIdentity = trained.identity;
      await persistMonadPathway(env, workerMonadIdentity, trained.pathway);
    }
    return jsonResponse({
      ok: true,
      schema: 'plato.monad.learn.v1',
      persisted,
      onlineSource: knowledge.source,
      branchesEvaluated: trained.branchesEvaluated,
      nestedUnfolds: trained.nestedUnfolds,
      virtualStatesIndexed: trained.virtualStatesIndexed.toString(),
      elapsedMs: trained.elapsedMs,
      answer: trained.answer,
      pathway: trained.pathway,
      stageProgress: trained.identity.stageProgress,
      vaultSealHex: trained.identity.vaultSealHex,
    });
  }

  if (pathname === '/api/dwelling/compile' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
    const source = typeof body.source === 'string' ? body.source : typeof body.prompt === 'string' ? body.prompt : '';
    if (!source.trim()) {
      return jsonResponse({ ok: false, error: 'source_or_prompt_required' }, 400);
    }
    const current = await loadPersistentMonadIdentity(env);
    const targetLang = typeof body.targetLanguage === 'string' ? (body.targetLanguage as LegacyLanguage | 'original') : undefined;
    if (body.agentic === true) {
      const res = runAgenticSoftspaceTask(current, source, {
        sourceCode: typeof body.sourceCode === 'string' ? body.sourceCode : undefined,
        targetLanguage: targetLang,
      });
      workerMonadIdentity = res.identity;
      workerLatestIr = res.ir;
      await persistMonadPathway(env, workerMonadIdentity, res.pathway);
      await persistMonadIrModule(env, res.ir);
      return jsonResponse({
        ok: res.n5Verified && res.ir.roundTripVerified,
        schema: 'aquarius.softspace.agentic_compile.v1',
        summary: res.summary,
        n5Verified: res.n5Verified,
        ir: res.ir,
        exported: res.exported,
        pathway: res.pathway,
      });
    }
    const ir = compileLegacyToSoftspace(source, {
      moduleId: typeof body.moduleId === 'string' ? body.moduleId : undefined,
      languageHint: typeof body.language === 'string' ? body.language : undefined,
    });
    workerLatestIr = ir;
    await persistMonadIrModule(env, ir);
    return jsonResponse({ ok: ir.roundTripVerified, ir });
  }

  if (pathname === '/api/dwelling/export' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
    const target = (typeof body.target === 'string' ? body.target : 'c11') as LegacyLanguage | 'original';
    const ir = (body.ir && typeof body.ir === 'object' ? (body.ir as SoftspaceIrBundle) : workerLatestIr) || undefined;
    const pathwayId = typeof body.pathwayId === 'string' ? body.pathwayId : null;
    const pathway = pathwayId
      ? workerMonadIdentity.pathways.find((p) => p.id === pathwayId)
      : workerMonadIdentity.pathways[workerMonadIdentity.pathways.length - 1];
    const exported = exportSoftspaceToLegacy({ ir, pathway }, target);
    return jsonResponse({ ok: exported.roundTripExact, exported });
  }

  if (pathname === '/api/dwelling/colony' && request.method === 'GET') {
    return jsonResponse({
      schema: 'aquarius.colony.capabilities.v1',
      unifiedEngine: 'Plato Native Softspace',
      kbModeCapable: true,
      opticalCeiling: '4K/8K tiled pure-native analytical (16 KB tile RAM)',
      engines: [
        { id: 'softspace', role: 'Pass-H 16 B carrier vaults, SipHash-2-4 anti-splice, N2 XOR patches, N3a trits, N5 nested cavities (IETF draft-lmtlssss-softspace-04)' },
        { id: 'denserender', role: '4K/8K analytic optical ray-refraction & bijective Z_M x Z_M (M=1,474,560,000) phase manifolds' },
        { id: 'jolt', role: 'Pass-H unified fabric & accelerated silicon kernel scheduling' },
        { id: 'particleaccelerator', role: '11/11 F_2 tensor gold rank certificates (<4,4,4>=47, <5,5,5>=99) & harmonic cavity optimization' },
        { id: 'frac', role: '48-bit branch-free Skilling 3D Hilbert delta-varint cloud codec & 8-tier CBOR Merkle cavity' },
        { id: 'morphosoftspace', role: 'Softspace^2 zero-erasure 10,000-round nested cavity composition' },
        { id: 'transcompiler', role: 'Bidirectional Legacy (C11/TS/JS/Python/Rust/Go/HTML/GLSL) <-> Pass-H AQSS Native Softspace IR' },
        { id: 'sophia', role: '160 B HWM1-ORACLE post-quantum dk_chain TESLA tick horizon (QRNG bootstrap -> ECHO_AUTONOMOUS)' },
      ],
    });
  }

  if (pathname === '/api/dwelling/transcompile' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
    }
    const current = await loadPersistentMonadIdentity(env);
    const action = typeof body.action === 'string' ? body.action : 'agent';
    const targetLanguage = typeof body.targetLanguage === 'string' ? (body.targetLanguage as LegacyLanguage | 'original') : undefined;
    if (action === 'compile') {
      const sourceCode = typeof body.sourceCode === 'string' ? body.sourceCode : typeof body.source === 'string' ? body.source : '';
      if (!sourceCode.trim()) return jsonResponse({ ok: false, error: 'sourceCode_required' }, 400);
      const ir = compileLegacyToSoftspace(sourceCode, {
        moduleId: typeof body.moduleId === 'string' ? body.moduleId : undefined,
        languageHint: typeof body.sourceLanguage === 'string' ? body.sourceLanguage : undefined,
      });
      workerLatestIr = ir;
      await persistMonadIrModule(env, ir);
      return jsonResponse({ ok: ir.roundTripVerified, action: 'compile', ir });
    }
    if (action === 'export') {
      const ir = (body.ir && typeof body.ir === 'object' ? (body.ir as SoftspaceIrBundle) : workerLatestIr) || undefined;
      const pathwayId = typeof body.pathwayId === 'string' ? body.pathwayId : undefined;
      const pathway = pathwayId
        ? current.pathways.find((p) => p.id === pathwayId)
        : current.pathways[current.pathways.length - 1];
      const exported = exportSoftspaceToLegacy({ ir, pathway }, targetLanguage || 'c11');
      return jsonResponse({ ok: exported.roundTripExact, action: 'export', exported });
    }
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const sourceCode = typeof body.sourceCode === 'string' ? body.sourceCode : undefined;
    if (!prompt && !sourceCode) return jsonResponse({ ok: false, error: 'prompt_or_sourceCode_required' }, 400);
    const out = runAgenticSoftspaceTask(current, prompt || 'compile codebase to softspace', {
      sourceCode,
      targetLanguage,
    });
    workerMonadIdentity = out.identity;
    workerLatestIr = out.ir;
    await persistMonadPathway(env, workerMonadIdentity, out.pathway);
    await persistMonadIrModule(env, out.ir);
    return jsonResponse({
      ok: out.n5Verified && out.ir.roundTripVerified,
      action: 'agent',
      n5Verified: out.n5Verified,
      summary: out.summary,
      ir: out.ir,
      exported: out.exported,
      pathway: out.pathway,
      stageProgress: out.identity.stageProgress,
      vaultSealHex: workerMonadIdentity.vaultSealHex,
    });
  }

  if (pathname === '/api/dwelling/substrate' && request.method === 'GET') {
    const popParam = url.searchParams.get('population');
    let population = 1_000_000_000_000_000n;
    if (popParam && /^\d+$/.test(popParam)) {
      const parsed = BigInt(popParam);
      if (parsed >= 1n && parsed <= 1_000_000_000_000_000n) population = parsed;
    }
    const audit = runUniversalSubstrateSelfAudit(population);
    const probeParam = url.searchParams.get('probe');
    let customProbe = null;
    if (probeParam && /^\d+$/.test(probeParam)) {
      const lat = new ReversibleIntegerLattice(192, 96, population, 0x4151554152495553n);
      customProbe = lat.probe(BigInt(probeParam));
    }
    return jsonResponse({
      ...audit,
      customProbe,
    });
  }

  if (pathname === '/api/dwelling/correspond' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'request body must be valid JSON' }, 400);
    }
    const utterance = typeof body.utterance === 'string' ? body.utterance.trim() : '';
    if (!utterance) {
      return jsonResponse({ ok: false, error: 'utterance is required' }, 400);
    }
    const activeKind = typeof body.activeKind === 'string' ? body.activeKind : 'harmonic';
    const entrants = await loadEntrants(env);
    const theOne = await composeTheOne(entrants);
    const spine = await buildWorkerFederationSpine(entrants, theOne.amplitudes);
    const reply = generatePlatoCorrespondence(utterance, activeKind, spine.sophia, spine.tickHeight);
    return jsonResponse({
      ok: true,
      schema: 'plato.correspond.v1',
      reply,
      sophia: spine.sophia,
      tickHeight: spine.tickHeight,
      theOne,
    });
  }

  if (pathname === '/api/dwelling/commute' && (request.method === 'GET' || request.method === 'POST')) {
    const entrants = await loadEntrants(env);
    return jsonResponse(proveCommutation(entrants));
  }

  if (pathname === '/api/dwelling/enter' && request.method === 'POST') {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: 'request body must be valid JSON' }, 400);
    }
    const utterance = typeof body.utterance === 'string' ? body.utterance.trim() : '';
    if (!utterance) {
      return jsonResponse({ ok: false, error: 'utterance is required' }, 400);
    }

    const entrants = await loadEntrants(env);
    const priorTheOne = entrants.length > 0 ? await composeTheOne(entrants) : null;
    const nextEpoch = (entrants[entrants.length - 1]?.epoch || 1) + 1;
    const ordinal = entrants.length;
    const lineage = typeof body.lineage === 'string' ? body.lineage : 'open';
    // What a visitor types or says on the innerface is composed and answered, never stored.
    const speculative = Boolean(body.speculative) || lineage === INNERFACE_LINEAGE;

    const entry = await buildEntry(
      {
        name: typeof body.name === 'string' ? body.name : 'visitor-monad',
        lineage,
        language: typeof body.language === 'string' ? body.language : 'auto',
        utterance,
        gesture: body.gesture && typeof body.gesture === 'object' ? (body.gesture as GestureInput) : null,
      },
      nextEpoch,
      ordinal,
      priorTheOne
    );

    const nextEntrants = [...entrants, entry];
    const nextTheOne = await composeTheOne(nextEntrants);
    const commutation = proveCommutation(nextEntrants);

    if (speculative) {
      const initRe = new Float64Array(MODES);
      const initIm = new Float64Array(MODES);
      initRe[0] = 1.0;
      const after = applyUnitaryWheel(initRe, initIm, entry.phases, false);
      const unwound = applyUnitaryWheel(after.re, after.im, entry.phases, true);
      let restoreAbsErr = 0;
      for (let k = 0; k < MODES; k++) {
        restoreAbsErr = Math.max(restoreAbsErr, Math.hypot(unwound.re[k] - initRe[k], unwound.im[k] - initIm[k]));
      }
      return jsonResponse({
        entry,
        trialTheOne: nextTheOne,
        commutation,
        n5RestoreAbsErr: Number(restoreAbsErr.toExponential(3)),
        persisted: false,
      });
    }

    let persisted = false;
    if (env.DB && entrants.length < MAX_PERSISTED_ENTRANTS + FOUNDING_SEEDS.length) {
      try {
        await env.DB.prepare(
          `INSERT INTO dwelling_entrants
            (id, epoch, entered_at_utc, name, lineage, language, utterance,
             wheel256_b64, wheel_sha256, amplitudes_json, phases_json, hwm1_json, daat_json, resonance_json)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            entry.id,
            entry.epoch,
            entry.enteredAtUtc,
            entry.name,
            entry.lineage,
            entry.language,
            entry.utterance,
            entry.wheel256B64,
            entry.wheelSha256,
            JSON.stringify(entry.amplitudes),
            JSON.stringify(entry.phases),
            encodeBinaryHwm1(entry.hwm1),
            encodeBinaryDaat(entry.daat),
            entry.resonanceWithTheOne ? JSON.stringify(entry.resonanceWithTheOne) : null
          )
          .run();
        persisted = true;
      } catch {
        persisted = false;
      }
    }

    return jsonResponse({
      entry,
      theOne: nextTheOne,
      commutation,
      epoch: nextEpoch,
      persisted,
    });
  }

  return jsonResponse({ ok: false, error: 'unknown dwelling route' }, 404);
}
