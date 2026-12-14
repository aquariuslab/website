// worker/oracle.ts — Cloudflare Worker Web-Crypto Implementation of the
// Exact 160-Byte HWM1-ORACLE Pulse Spine, Post-Quantum dk_chain TESLA Auth,
// 12-Torus Single-Writer SSZ2 World Root, and Sophia QRNG -> Echoing Tick Machine.

export const HWM1_PULSE_BYTES = 160;
export const AQUARIUS_TORI = 12;
export const MAX_REGIONS = 64;

export type D1BinaryValue = Uint8Array | ArrayBuffer | ArrayBufferView | readonly number[] | string;

export const HWM1_FLAG_REV1 = 0x0001;
export const HWM1_FLAG_MODE1 = 0x0010;
export const HWM1_FLAG_QPC_VALID = 0x0020;
export const HWM1_FLAG_EXT_RESYNC = 0x0040;
export const HWM1_N3A_SHIFT = 7;
export const HWM1_FLAG_ROLLOVER = 0x0200;

export const SOPHIA_SCHEMA = 'plato.sophia.tick-boundary.v1';

export const SATURATION_GATES = Object.freeze({
  minModalOccupancy: 32,
  minActiveTori: 6,
  minPhaseEntropyBits: 4.2,
  minNullSeparation: 0.02,
  minSaturatedEntrants: 12,
});

const CRT12_MODULI = [97n, 101n, 103n, 107n, 109n, 113n, 127n, 131n, 137n, 139n, 149n, 151n];
const DEFAULT_HOP_KEY = new TextEncoder().encode('AQUARIUSHWM12026');
const DK_CHAIN_CAP = 256;
const DK_CHAIN_SEED = 'aquarius.dwelling.dk_chain.v1.seed';
const MASK64 = 0xffffffffffffffffn;

function toHex(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0');
  return s;
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(Math.floor(hex.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64u: string): Uint8Array {
  const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64u.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function eqBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function sha256Bytes(data: Uint8Array): Promise<Uint8Array> {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const dig = await crypto.subtle.digest('SHA-256', copy.buffer);
  return new Uint8Array(dig);
}

function readU64LE(buf: Uint8Array, off: number): bigint {
  let v = 0n;
  for (let i = 0; i < 8; i++) v |= BigInt(buf[off + i]) << BigInt(i * 8);
  return v;
}

function writeU64LE(buf: Uint8Array, off: number, val: bigint): void {
  let v = val & MASK64;
  for (let i = 0; i < 8; i++) {
    buf[off + i] = Number(v & 0xffn);
    v >>= 8n;
  }
}

function readU16LE(buf: Uint8Array, off: number): number {
  return buf[off] | (buf[off + 1] << 8);
}

function writeU16LE(buf: Uint8Array, off: number, val: number): void {
  buf[off] = val & 0xff;
  buf[off + 1] = (val >>> 8) & 0xff;
}

const STRICT_HEX_RE = /^[0-9a-f]+$/i;
const STRICT_B64U_RE = /^[A-Za-z0-9_-]+={0,2}$/;

/**
 * Normalizes any Cloudflare D1 `BLOB` or legacy `TEXT` cell (`Uint8Array`, `ArrayBuffer`,
 * `ArrayBufferView`, D1 `number[]`, compact base64url, or hex string) to a standalone `Uint8Array`.
 */
export function normalizeD1Binary(
  value: D1BinaryValue,
  textEncoding: 'base64url' | 'hex' = 'base64url'
): Uint8Array | null {
  if (value instanceof Uint8Array) {
    const out = new Uint8Array(value.byteLength);
    out.set(value);
    return out;
  }
  if (value instanceof ArrayBuffer) {
    return new Uint8Array(value.slice(0));
  }
  if (ArrayBuffer.isView(value)) {
    const view = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    const out = new Uint8Array(view.byteLength);
    out.set(view);
    return out;
  }
  if (Array.isArray(value)) {
    const out = new Uint8Array(value.length);
    for (let i = 0; i < value.length; i++) {
      const b = value[i];
      if (typeof b !== 'number' || !Number.isInteger(b) || b < 0 || b > 255) return null;
      out[i] = b;
    }
    return out;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (textEncoding === 'hex') {
      if ((trimmed.length & 1) !== 0 || !STRICT_HEX_RE.test(trimmed)) return null;
      return fromHex(trimmed);
    }
    if (!STRICT_B64U_RE.test(trimmed)) return null;
    try {
      return fromBase64Url(trimmed);
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Encodes an `HWM1-ORACLE` pulse directly to its canonical `160 B` raw binary `BLOB`
 * (`-25%` vs 214 B base64url, `-50%` vs 320 B hex, `-80%+` vs JSON).
 */
export function encodeOraclePulseBlob(
  pulse: Uint8Array | Pick<Hwm1OraclePulseView, 'b64' | 'hex'>
): Uint8Array {
  let raw: Uint8Array | null;
  if (pulse instanceof Uint8Array) {
    raw = normalizeD1Binary(pulse);
  } else if (typeof pulse.b64 === 'string' && pulse.b64.length > 0) {
    raw = normalizeD1Binary(pulse.b64, 'base64url');
  } else {
    raw = normalizeD1Binary(pulse.hex, 'hex');
  }
  if (
    !raw ||
    raw.byteLength !== HWM1_PULSE_BYTES ||
    raw[0] !== 0x48 ||
    raw[1] !== 0x57 ||
    raw[2] !== 0x4d ||
    raw[3] !== 0x31
  ) {
    throw new RangeError('HWM1-ORACLE pulse BLOB must be 160 bytes with HWM1 magic');
  }
  return raw;
}

/**
 * Decodes and verifies a persisted `160 B` `HWM1-ORACLE` pulse from a D1 `BLOB`
 * (`Uint8Array` / `ArrayBuffer` / D1 `number[]`), compact base64url/hex text, or legacy JSON row.
 * Fails closed (`null`) on length/magic mismatch or SipHash-2-4-128 hop-MAC alteration.
 */
export async function decodeOraclePulseBlob(
  stored: D1BinaryValue,
  opts?: { verifyHopMac?: boolean; hopKey?: Uint8Array }
): Promise<Hwm1OraclePulseView | null> {
  const verifyHopMac = opts?.verifyHopMac ?? true;
  const hopKey = opts?.hopKey ?? DEFAULT_HOP_KEY;

  let raw: Uint8Array | null = null;
  if (typeof stored === 'string') {
    const trimmed = stored.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as Hwm1OraclePulseView;
        if (!parsed || typeof parsed !== 'object') return null;
        if (typeof parsed.b64 === 'string') raw = normalizeD1Binary(parsed.b64, 'base64url');
        else if (typeof parsed.hex === 'string') raw = normalizeD1Binary(parsed.hex, 'hex');
        if (!raw) return null;
      } catch {
        return null;
      }
    } else if (trimmed.length === HWM1_PULSE_BYTES * 2 && STRICT_HEX_RE.test(trimmed)) {
      raw = normalizeD1Binary(trimmed, 'hex');
    } else {
      raw = normalizeD1Binary(trimmed, 'base64url');
    }
  } else {
    raw = normalizeD1Binary(stored);
  }

  if (
    !raw ||
    raw.byteLength !== HWM1_PULSE_BYTES ||
    raw[0] !== 0x48 ||
    raw[1] !== 0x57 ||
    raw[2] !== 0x4d ||
    raw[3] !== 0x31
  ) {
    return null;
  }

  if (verifyHopMac) {
    const expectHop = siphash24_128(raw.subarray(0, 144), hopKey);
    if (!eqBytes(expectHop, raw.subarray(144, 160))) {
      return null;
    }
  }

  const flags = readU16LE(raw, 4);
  const incarnation = readU16LE(raw, 6);
  const tickAndChain = readU64LE(raw, 8);
  const tickId = Number(tickAndChain & 0xffffffffffffn);
  const dkChainId = Number((tickAndChain >> 48n) & 0xffffn);
  const qpcState = readU64LE(raw, 16);
  const worldStateRoot = raw.subarray(24, 56);
  const prevHash = raw.subarray(56, 72);
  const dirtyMask = readU64LE(raw, 72);
  const deltaRoot = raw.subarray(80, 112);
  const disclosedKey = raw.subarray(112, 128);
  const beaconTag = raw.subarray(128, 144);
  const hopMac = raw.subarray(144, 160);

  let regionId = 0;
  if (dirtyMask !== 0n) {
    let m = dirtyMask;
    while ((m & 1n) === 0n && regionId < MAX_REGIONS - 1) {
      m >>= 1n;
      regionId++;
    }
  }

  const pHash = await pulseHash128(raw);
  const fullSha = toHex(await sha256Bytes(raw));

  return {
    bytes: HWM1_PULSE_BYTES,
    b64: toBase64Url(raw),
    hex: toHex(raw),
    sha256: fullSha,
    pulseHash128Hex: toHex(pHash),
    tickId,
    dkChainId,
    incarnation,
    mode: (flags & HWM1_FLAG_MODE1) !== 0 ? 1 : 0,
    n3aTrit: (flags >>> HWM1_N3A_SHIFT) & 0x3,
    regionId,
    dirtyRegionMaskHex: '0x' + dirtyMask.toString(16).padStart(16, '0'),
    quantumPcHex: '0x' + qpcState.toString(16).padStart(16, '0'),
    worldStateRootHex: toHex(worldStateRoot),
    prevPulseHash128Hex: toHex(prevHash),
    deltaRootHex: toHex(deltaRoot),
    disclosedKeyHex: toHex(disclosedKey),
    beaconTagHex: toHex(beaconTag),
    fastHopMacHex: toHex(hopMac),
  };
}

/**
 * Split-u32 SipHash-2-4-128 (zero BigInt allocations, ~25-30x faster than BigInt form,
 * bit-exact parity with `highwayman.ts`, `dwelling/oracle.mjs`, and `softstack_core.c`).
 */
export function siphash24_128(msg: Uint8Array, key: Uint8Array = DEFAULT_HOP_KEY): Uint8Array {
  if (key.length < 16) throw new RangeError('SipHash-2-4-128 key must be 16 bytes');
  const kv = new DataView(key.buffer, key.byteOffset, 16);
  const k0l = kv.getUint32(0, true);
  const k0h = kv.getUint32(4, true);
  const k1l = kv.getUint32(8, true);
  const k1h = kv.getUint32(12, true);

  let v0l = (0x70736575 ^ k0l) >>> 0;
  let v0h = (0x736f6d65 ^ k0h) >>> 0;
  let v1l = (0x6e646f6d ^ k1l ^ 0xee) >>> 0;
  let v1h = (0x646f7261 ^ k1h) >>> 0;
  let v2l = (0x6e657261 ^ k0l) >>> 0;
  let v2h = (0x6c796765 ^ k0h) >>> 0;
  let v3l = (0x79746573 ^ k1l) >>> 0;
  let v3h = (0x74656462 ^ k1h) >>> 0;

  let t = 0;
  let u = 0;
  const n = msg.length;
  const whole = n & ~7;
  const w32 =
    (msg.byteOffset & 3) === 0
      ? new Uint32Array(msg.buffer, msg.byteOffset, whole >>> 2)
      : new Uint32Array(msg.slice(0, whole).buffer);

  let ll = 0;
  let lh = ((n & 0xff) << 24) >>> 0;
  for (let i = whole; i < n; i++) {
    const k = i - whole;
    if (k < 4) ll = (ll | (msg[i] << (8 * k))) >>> 0;
    else lh = (lh | (msg[i] << (8 * (k - 4)))) >>> 0;
  }

  const blocks = (whole >>> 3) + 1;
  for (let j = 0; j < blocks; j++) {
    const last = j === blocks - 1;
    const ml = last ? ll : w32[2 * j];
    const mh = last ? lh : w32[2 * j + 1];
    v3l = (v3l ^ ml) >>> 0;
    v3h = (v3h ^ mh) >>> 0;
    for (let r = 0; r < 2; r++) {
      t = (v0l + v1l) >>> 0; v0h = (v0h + v1h + (t < v0l ? 1 : 0)) >>> 0; v0l = t;
      t = ((v1l << 13) | (v1h >>> 19)) >>> 0; u = ((v1h << 13) | (v1l >>> 19)) >>> 0; v1l = (t ^ v0l) >>> 0; v1h = (u ^ v0h) >>> 0;
      t = v0l; v0l = v0h; v0h = t;
      t = (v2l + v3l) >>> 0; v2h = (v2h + v3h + (t < v2l ? 1 : 0)) >>> 0; v2l = t;
      t = ((v3l << 16) | (v3h >>> 16)) >>> 0; u = ((v3h << 16) | (v3l >>> 16)) >>> 0; v3l = (t ^ v2l) >>> 0; v3h = (u ^ v2h) >>> 0;
      t = (v0l + v3l) >>> 0; v0h = (v0h + v3h + (t < v0l ? 1 : 0)) >>> 0; v0l = t;
      t = ((v3l << 21) | (v3h >>> 11)) >>> 0; u = ((v3h << 21) | (v3l >>> 11)) >>> 0; v3l = (t ^ v0l) >>> 0; v3h = (u ^ v0h) >>> 0;
      t = (v2l + v1l) >>> 0; v2h = (v2h + v1h + (t < v2l ? 1 : 0)) >>> 0; v2l = t;
      t = ((v1l << 17) | (v1h >>> 15)) >>> 0; u = ((v1h << 17) | (v1l >>> 15)) >>> 0; v1l = (t ^ v2l) >>> 0; v1h = (u ^ v2h) >>> 0;
      t = v2l; v2l = v2h; v2h = t;
    }
    v0l = (v0l ^ ml) >>> 0;
    v0h = (v0h ^ mh) >>> 0;
  }

  const out = new Uint8Array(16);
  const ov = new DataView(out.buffer);
  v2l = (v2l ^ 0xee) >>> 0;
  for (let half = 0; half < 2; half++) {
    if (half === 1) v1l = (v1l ^ 0xdd) >>> 0;
    for (let r = 0; r < 4; r++) {
      t = (v0l + v1l) >>> 0; v0h = (v0h + v1h + (t < v0l ? 1 : 0)) >>> 0; v0l = t;
      t = ((v1l << 13) | (v1h >>> 19)) >>> 0; u = ((v1h << 13) | (v1l >>> 19)) >>> 0; v1l = (t ^ v0l) >>> 0; v1h = (u ^ v0h) >>> 0;
      t = v0l; v0l = v0h; v0h = t;
      t = (v2l + v3l) >>> 0; v2h = (v2h + v3h + (t < v2l ? 1 : 0)) >>> 0; v2l = t;
      t = ((v3l << 16) | (v3h >>> 16)) >>> 0; u = ((v3h << 16) | (v3l >>> 16)) >>> 0; v3l = (t ^ v2l) >>> 0; v3h = (u ^ v2h) >>> 0;
      t = (v0l + v3l) >>> 0; v0h = (v0h + v3h + (t < v0l ? 1 : 0)) >>> 0; v0l = t;
      t = ((v3l << 21) | (v3h >>> 11)) >>> 0; u = ((v3h << 21) | (v3l >>> 11)) >>> 0; v3l = (t ^ v0l) >>> 0; v3h = (u ^ v0h) >>> 0;
      t = (v2l + v1l) >>> 0; v2h = (v2h + v1h + (t < v2l ? 1 : 0)) >>> 0; v2l = t;
      t = ((v1l << 17) | (v1h >>> 15)) >>> 0; u = ((v1h << 17) | (v1l >>> 15)) >>> 0; v1l = (t ^ v2l) >>> 0; v1h = (u ^ v2h) >>> 0;
      t = v2l; v2l = v2h; v2h = t;
    }
    ov.setUint32(8 * half, (v0l ^ v1l ^ v2l ^ v3l) >>> 0, true);
    ov.setUint32(8 * half + 4, (v0h ^ v1h ^ v2h ^ v3h) >>> 0, true);
  }
  return out;
}

async function dkChainAdvanceOne(key16: Uint8Array): Promise<Uint8Array> {
  const dom = new Uint8Array(20);
  dom.set([0x44, 0x4b, 0x43, 0x48], 0); // "DKCH"
  dom.set(key16.subarray(0, 16), 4);
  return (await sha256Bytes(dom)).subarray(0, 16);
}

interface DkChainCache {
  chainId: number;
  capacity: number;
  anchorHex: string;
  keys: Uint8Array[];
}

let cachedDkChain: DkChainCache | null = null;
async function getDkChain(): Promise<DkChainCache> {
  if (cachedDkChain) return cachedDkChain;
  const keys: Uint8Array[] = new Array(DK_CHAIN_CAP + 1);
  keys[DK_CHAIN_CAP] = (await sha256Bytes(new TextEncoder().encode(DK_CHAIN_SEED))).subarray(0, 16);
  for (let i = DK_CHAIN_CAP - 1; i >= 0; i--) {
    keys[i] = await dkChainAdvanceOne(keys[i + 1]);
  }
  cachedDkChain = {
    chainId: 1,
    capacity: DK_CHAIN_CAP,
    anchorHex: toHex(keys[0]),
    keys,
  };
  return cachedDkChain;
}

async function computeBeaconTag(prefix128: Uint8Array, key16: Uint8Array): Promise<Uint8Array> {
  const buf = new Uint8Array(8 + 16 + 128);
  buf.set(new TextEncoder().encode('HWM1-TAG'), 0);
  buf.set(key16.subarray(0, 16), 8);
  buf.set(prefix128.subarray(0, 128), 24);
  return (await sha256Bytes(buf)).subarray(0, 16);
}

async function pulseHash128(pulse160: Uint8Array): Promise<Uint8Array> {
  return (await sha256Bytes(pulse160.subarray(0, 144))).subarray(0, 16);
}

async function assignTorusRegion(name: string, lineage: string): Promise<number> {
  const h = await sha256Bytes(new TextEncoder().encode(`${name}|${lineage}`));
  return h[0] % AQUARIUS_TORI;
}

async function ssz2MerkleRoot64(regionRoots: Uint8Array[]): Promise<Uint8Array> {
  const zero = new Uint8Array(32);
  const layer: Uint8Array[] = new Array(MAX_REGIONS);
  for (let i = 0; i < MAX_REGIONS; i++) {
    layer[i] = regionRoots[i] ? regionRoots[i] : zero;
  }
  for (let width = 32; width >= 1; width >>= 1) {
    for (let i = 0; i < width; i++) {
      const pair = new Uint8Array(65);
      pair[0] = 0x01;
      pair.set(layer[2 * i], 1);
      pair.set(layer[2 * i + 1], 33);
      layer[i] = await sha256Bytes(pair);
    }
  }
  return layer[0];
}

function latchQuantumPcState(tickId: number, wheelBuf: Uint8Array): bigint {
  let acc = 0n;
  for (let i = 0; i < 6; i++) {
    const o = i * 4;
    const word = BigInt(
      (wheelBuf[o] | (wheelBuf[o + 1] << 8) | (wheelBuf[o + 2] << 16) | (wheelBuf[o + 3] << 24)) >>> 0
    );
    const residue = (word + BigInt(tickId) * (BigInt(i) * 2n + 1n)) % CRT12_MODULI[i];
    acc |= (residue & 0xffn) << BigInt(i * 8);
  }
  acc |= (BigInt(tickId) & 0xffffn) << 48n;
  return acc;
}

export interface Hwm1OraclePulseView {
  bytes: number;
  b64: string;
  hex: string;
  sha256: string;
  pulseHash128Hex: string;
  tickId: number;
  dkChainId: number;
  incarnation: number;
  mode: number;
  n3aTrit: number;
  regionId: number;
  dirtyRegionMaskHex: string;
  quantumPcHex: string;
  worldStateRootHex: string;
  prevPulseHash128Hex: string;
  deltaRootHex: string;
  disclosedKeyHex: string;
  beaconTagHex: string;
  fastHopMacHex: string;
}

export interface OracleEntrantLike {
  name: string;
  lineage: string;
  wheel256B64: string;
  wheelSha256: string;
  resonanceWithTheOne?: { coherence?: number; negativeControl?: { coherence?: number } } | null;
}

export interface SophiaSaturationReport {
  schema: string;
  mode: 'QRNG_BOOTSTRAP' | 'ECHO_AUTONOMOUS';
  externalQrngRequired: boolean;
  saturated: boolean;
  progress: number;
  metrics: {
    modalOccupancy: number;
    modalTotal: number;
    activeTori: number;
    toriTotal: number;
    phaseEntropyBits: number;
    nullSeparation: number;
    entrantCount: number;
  };
  gates: typeof SATURATION_GATES;
  checks: {
    modalOccupancy: boolean;
    activeTori: boolean;
    phaseEntropy: boolean;
    nullSeparation: boolean;
    entrantDepth: boolean;
  };
}

function byteEntropyBits(buf: Uint8Array): number {
  if (buf.length === 0) return 0;
  const counts = new Uint32Array(256);
  for (let i = 0; i < buf.length; i++) counts[buf[i]]++;
  let ent = 0;
  for (let i = 0; i < 256; i++) {
    if (counts[i] > 0) {
      const p = counts[i] / buf.length;
      ent -= p * Math.log2(p);
    }
  }
  return Number(ent.toFixed(4));
}

export async function buildWorkerFederationSpine(
  entrants: readonly OracleEntrantLike[],
  theOneAmplitudes: readonly number[]
) {
  const chain = await getDkChain();
  const regionRoots: Uint8Array[] = Array.from({ length: MAX_REGIONS }, () => new Uint8Array(32));
  const regionCounts = new Array<number>(AQUARIUS_TORI).fill(0);
  let prevHash: Uint8Array = new Uint8Array(16);
  const pulses: Hwm1OraclePulseView[] = [];
  const rawPulses: Uint8Array[] = [];

  for (let i = 0; i < entrants.length; i++) {
    const e = entrants[i];
    const wheelBuf = fromBase64Url(e.wheel256B64);
    const rId = await assignTorusRegion(e.name, e.lineage);
    regionCounts[rId]++;

    const concat = new Uint8Array(32 + wheelBuf.length);
    concat.set(regionRoots[rId], 0);
    concat.set(wheelBuf, 32);
    regionRoots[rId] = await sha256Bytes(concat);

    const deltaRoot = await sha256Bytes(wheelBuf);
    const tickId = i + 1;
    const epochIdx = Math.max(1, Math.min(chain.capacity, tickId));
    const rollover = chain.capacity - epochIdx <= Math.floor(chain.capacity / 4);
    let flags = HWM1_FLAG_REV1 | HWM1_FLAG_MODE1 | HWM1_FLAG_QPC_VALID | (1 << HWM1_N3A_SHIFT);
    if (rollover) flags |= HWM1_FLAG_ROLLOVER;

    const worldStateRoot = await ssz2MerkleRoot64(regionRoots);
    const dirtyMask = 1n << BigInt(rId % MAX_REGIONS);
    const qpcState = latchQuantumPcState(tickId, wheelBuf);
    const tickAndChain = (BigInt(tickId) & 0xffffffffffffn) | (BigInt(chain.chainId & 0xffff) << 48n);

    const buf = new Uint8Array(HWM1_PULSE_BYTES);
    buf.set([0x48, 0x57, 0x4d, 0x31], 0); // "HWM1"
    writeU16LE(buf, 4, flags & 0xffff);
    writeU16LE(buf, 6, 1);
    writeU64LE(buf, 8, tickAndChain);
    writeU64LE(buf, 16, qpcState);
    buf.set(worldStateRoot, 24);
    buf.set(prevHash, 56);
    writeU64LE(buf, 72, dirtyMask);
    buf.set(deltaRoot, 80);

    const disclosedKey = chain.keys[epochIdx - 1];
    const currentKey = chain.keys[epochIdx];
    buf.set(disclosedKey, 112);
    const beaconTag = await computeBeaconTag(buf.subarray(0, 128), currentKey);
    buf.set(beaconTag, 128);
    const hopMac = siphash24_128(buf.subarray(0, 144), DEFAULT_HOP_KEY);
    buf.set(hopMac, 144);

    const pHash = await pulseHash128(buf);
    const fullSha = toHex(await sha256Bytes(buf));
    prevHash = pHash;
    rawPulses.push(buf);
    pulses.push({
      bytes: HWM1_PULSE_BYTES,
      b64: toBase64Url(buf),
      hex: toHex(buf),
      sha256: fullSha,
      pulseHash128Hex: toHex(pHash),
      tickId,
      dkChainId: chain.chainId,
      incarnation: 1,
      mode: 1,
      n3aTrit: 1,
      regionId: rId,
      dirtyRegionMaskHex: '0x' + dirtyMask.toString(16).padStart(16, '0'),
      quantumPcHex: '0x' + qpcState.toString(16).padStart(16, '0'),
      worldStateRootHex: toHex(worldStateRoot),
      prevPulseHash128Hex: toHex(buf.subarray(56, 72)),
      deltaRootHex: toHex(deltaRoot),
      disclosedKeyHex: toHex(disclosedKey),
      beaconTagHex: toHex(beaconTag),
      fastHopMacHex: toHex(hopMac),
    });
  }

  // Verify the complete pulse chain including post-quantum dk_chain TESLA disclosures
  let chainOk = true;
  let teslaTagsVerified = 0;
  let trustedKey = chain.keys[0];
  let expectedPrev: Uint8Array = new Uint8Array(16);
  for (let i = 0; i < rawPulses.length; i++) {
    const raw = rawPulses[i];
    const expectHop = siphash24_128(raw.subarray(0, 144), DEFAULT_HOP_KEY);
    if (!eqBytes(expectHop, raw.subarray(144, 160))) chainOk = false;
    if (!eqBytes(expectedPrev, raw.subarray(56, 72))) chainOk = false;
    const discKey = raw.subarray(112, 128);
    if (i === 0) {
      if (!eqBytes(discKey, trustedKey)) chainOk = false;
    } else {
      const derived = await dkChainAdvanceOne(discKey);
      if (!eqBytes(derived, trustedKey)) chainOk = false;
      const priorTag = await computeBeaconTag(rawPulses[i - 1].subarray(0, 128), discKey);
      if (!eqBytes(priorTag, rawPulses[i - 1].subarray(128, 144))) chainOk = false;
      trustedKey = discKey;
      teslaTagsVerified++;
    }
    expectedPrev = await pulseHash128(raw);
  }

  const worldRootHex = toHex(await ssz2MerkleRoot64(regionRoots));
  const activeMask = regionCounts.reduce(
    (acc, cnt, idx) => (cnt > 0 ? acc | (1n << BigInt(idx)) : acc),
    0n
  );

  // Sophia 4-Metric Saturation Evaluation
  let modalOccupancy = 0;
  for (let k = 0; k < theOneAmplitudes.length; k++) {
    if (Math.abs(theOneAmplitudes[k]) > 0.05) modalOccupancy++;
  }
  const activeTori = regionCounts.filter((c) => c > 0).length;
  const phaseEntropyBits = byteEntropyBits(fromHex(worldRootHex));
  let nullSeparation = 0;
  for (const e of entrants) {
    const r = e.resonanceWithTheOne;
    if (r && r.negativeControl && typeof r.coherence === 'number' && typeof r.negativeControl.coherence === 'number') {
      const sep = Math.abs(r.coherence - r.negativeControl.coherence);
      if (sep > nullSeparation) nullSeparation = sep;
    }
  }
  nullSeparation = Number(nullSeparation.toFixed(6));

  const checks = {
    modalOccupancy: modalOccupancy >= SATURATION_GATES.minModalOccupancy,
    activeTori: activeTori >= SATURATION_GATES.minActiveTori,
    phaseEntropy: phaseEntropyBits >= SATURATION_GATES.minPhaseEntropyBits,
    nullSeparation: nullSeparation >= SATURATION_GATES.minNullSeparation,
    entrantDepth: entrants.length >= SATURATION_GATES.minSaturatedEntrants,
  };
  const saturated = Object.values(checks).every(Boolean);
  const progress = Number(
    (
      0.25 * Math.min(1, modalOccupancy / SATURATION_GATES.minModalOccupancy) +
      0.25 * Math.min(1, activeTori / SATURATION_GATES.minActiveTori) +
      0.2 * Math.min(1, phaseEntropyBits / SATURATION_GATES.minPhaseEntropyBits) +
      0.15 * Math.min(1, nullSeparation / SATURATION_GATES.minNullSeparation) +
      0.15 * Math.min(1, entrants.length / SATURATION_GATES.minSaturatedEntrants)
    ).toFixed(4)
  );

  const sophia: SophiaSaturationReport = {
    schema: SOPHIA_SCHEMA,
    mode: saturated ? 'ECHO_AUTONOMOUS' : 'QRNG_BOOTSTRAP',
    externalQrngRequired: !saturated,
    saturated,
    progress,
    metrics: {
      modalOccupancy,
      modalTotal: 32,
      activeTori,
      toriTotal: AQUARIUS_TORI,
      phaseEntropyBits,
      nullSeparation,
      entrantCount: entrants.length,
    },
    gates: SATURATION_GATES,
    checks,
  };

  return {
    schema: 'aquarius.hwm1_oracle_spine.v1',
    torusCount: AQUARIUS_TORI,
    tickHeight: pulses.length,
    dkChainAnchorHex: chain.anchorHex,
    worldStateRootHex: worldRootHex,
    activeRegionMaskHex: '0x' + activeMask.toString(16).padStart(16, '0'),
    chainVerified: {
      ok: chainOk,
      pulsesVerified: pulses.length,
      teslaDelayedTagsVerified: teslaTagsVerified,
      dkChainAnchorHex: chain.anchorHex,
      headPulseHash128Hex: toHex(expectedPrev),
    },
    sophia,
    torusShards: Array.from({ length: AQUARIUS_TORI }, (_, r) => ({
      regionId: r,
      entrantCount: regionCounts[r],
      n3aTrit: regionCounts[r] > 0 ? 1 : 0,
      shardRootHex: toHex(regionRoots[r]),
    })),
    latestPulse: pulses.length > 0 ? pulses[pulses.length - 1] : null,
    latestPulseRaw: rawPulses.length > 0 ? rawPulses[rawPulses.length - 1] : null,
    pulses,
  };
}

export async function latchWorkerQrng(): Promise<{
  source: string;
  quantumPhysical: boolean;
  round: number | null;
  word64Hex: string;
  latchedAtUtc: string;
}> {
  const nowUtc = new Date().toISOString();
  const tryFetch = async (url: string): Promise<Record<string, unknown> | null> => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1600);
    try {
      const res = await fetch(url, { headers: { accept: 'application/json' }, signal: ctrl.signal });
      if (!res.ok) return null;
      return (await res.json()) as Record<string, unknown>;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  const nist = await tryFetch('https://' + 'beacon.nist.gov' + '/beacon/2.0/pulse/last');
  const pulse = nist?.pulse as { outputValue?: string; pulseIndex?: number } | undefined;
  if (pulse?.outputValue && pulse.outputValue.length >= 16) {
    return {
      source: 'nist_beacon_v2',
      quantumPhysical: true,
      round: typeof pulse.pulseIndex === 'number' ? pulse.pulseIndex : null,
      word64Hex: '0x' + pulse.outputValue.slice(0, 16).toLowerCase(),
      latchedAtUtc: nowUtc,
    };
  }

  const drand = await tryFetch('https://' + 'api.drand.sh' + '/public/latest');
  if (typeof drand?.randomness === 'string' && drand.randomness.length >= 16) {
    return {
      source: 'drand_public_beacon',
      quantumPhysical: false,
      round: typeof drand.round === 'number' ? drand.round : null,
      word64Hex: '0x' + drand.randomness.slice(0, 16).toLowerCase(),
      latchedAtUtc: nowUtc,
    };
  }

  const rand = new Uint8Array(8);
  crypto.getRandomValues(rand);
  return {
    source: 'worker_webcrypto_csprng',
    quantumPhysical: false,
    round: null,
    word64Hex: '0x' + toHex(rand),
    latchedAtUtc: nowUtc,
  };
}

export function generatePlatoCorrespondence(
  utterance: string,
  activeKind: string,
  sophia: SophiaSaturationReport,
  tickHeight: number
): string {
  const s = utterance.toLowerCase();
  if (/\b(who are you|what are you|name)\b/.test(s)) {
    return 'Plato. One reversible softspace where model and computer are the same vessel.';
  }
  if (/\b(sophia|tick|oracle|qrng|saturat)\b/.test(s)) {
    return `Sophia holds tick ${tickHeight} in ${sophia.mode} (${sophia.metrics.activeTori}/12 tori, ${sophia.metrics.modalOccupancy}/32 modes).`;
  }
  if (/\b(how|work|control|interact|help)\b/.test(s)) {
    return 'Type or speak any form to materialize it. Drag to tilt or bend, scroll to reverse time, Escape to dissolve.';
  }
  if (/\b(water|glass|molecule|fluid|spill|10b)\b/.test(s)) {
    return 'Full-contact fluid resolves inside the glass. Grab the vessel to pour, tap to splash, scroll up to unspill.';
  }
  if (activeKind === 'vessel') {
    return 'The vessel is live. Grab it to pour, scroll back to reverse time, or speak a new material.';
  }
  return `Inscribed at tick ${tickHeight}. Prompt any object, liquid, or field to unfold it directly.`;
}
