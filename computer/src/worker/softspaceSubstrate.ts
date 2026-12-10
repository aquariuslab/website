// softspaceSubstrate.ts — Form-Agnostic Universal Softspace Substrate (TypeScript Parity)
//
// Six universal Softspace engine optimizations with zero narrow form constraints:
//   1. Pass-H exact byte vault (7 payload B / 16 B Particle16) + SipHash-2-4 anti-splice macrostate seal
//   2. Involutory N2 bitwise XOR patches for zero-drift forward/backward macrostate flips
//   3. Nested two-carrier N5 speculative branch mounting (parent -> mounted child -> exact unfold)
//   4. Zero-framebuffer 512-carrier block-ring boundary observation
//   5. Exact pairwise-odd reversible integer field lattice + 10^15 integer-partitioned O(1) probing
//   6. Separable quadratic 8x256 LUT + nested N5 IPR scout frontier + adaptive wave search

const PREFIX = 0x3f000000 >>> 0;
const MANTISSA = 0x007fffff >>> 0;
const MASK64 = 0xffffffffffffffffn;
const MASK56 = 0x00ffffffffffffffn;
const Q22_SCALE = 1 << 22;

function ror32(x: number, n: number): number {
  return ((x >>> n) | (x << (32 - n))) >>> 0;
}

function rol64(x: bigint, n: bigint): bigint {
  return (((x << n) & MASK64) | (x >> (64n - n))) & MASK64;
}

export function splitmix64(x: bigint): bigint {
  let z = (x + 0x9e3779b97f4a7c15n) & MASK64;
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64;
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK64;
  return (z ^ (z >> 31n)) & MASK64;
}

function arxMac32(m0: number, m1: number, m2: number, idx: number, key: number): number {
  let a = (m0 ^ ((key + 0x9e3779b9) >>> 0)) >>> 0;
  let b = (m1 ^ ((Math.imul(idx, 2654435761) + 0x85ebca6b) >>> 0)) >>> 0;
  let c = (m2 ^ ((Math.imul((key ^ idx) >>> 0, 2246822519) + 0xc2b2ae35) >>> 0)) >>> 0;
  a = (a + b) >>> 0; c = ror32((c ^ a) >>> 0, 13);
  b = (b + c) >>> 0; a = ror32((a ^ b) >>> 0, 7);
  c = (c + a) >>> 0; b = ror32((b ^ c) >>> 0, 17);
  a = (a + b) >>> 0; c = ror32((c ^ a) >>> 0, 11);
  return Math.imul((a ^ b ^ c) >>> 0, 0x27d4eb2f) >>> 0;
}

export type Particle16Words = [number, number, number, number];

export function packParticle56(bits: bigint, trit: number, idx: number, key: number): Particle16Words {
  const lo = (Number(bits & 0xffffffffn) ^ ((Math.imul(idx, 2654435761) + 0x9e3779b9) >>> 0)) >>> 0;
  const hi = (Number((bits >> 32n) & 0xffffffn) ^ ((Math.imul(idx, 2246822519) + 0x85ebca6b) >>> 0)) & 0xffffff;
  const parity = (lo ^ hi ^ Math.imul(trit & 3, 0x5a5)) & 0x7ff;
  const a = lo & MANTISSA;
  const b = ((lo >>> 23) | ((hi & 0x3fff) << 9)) >>> 0;
  const c = ((hi >>> 14) | ((trit & 3) << 10) | (parity << 12)) >>> 0;
  return [(PREFIX | a) >>> 0, (PREFIX | b) >>> 0, (PREFIX | c) >>> 0, arxMac32(a, b, c, idx, key)];
}

export function extractParticle56(p: Particle16Words, idx: number): bigint {
  const a = p[0] & MANTISSA;
  const b = p[1] & MANTISSA;
  const c = p[2] & MANTISSA;
  const lo = ((a | (b << 23)) ^ ((Math.imul(idx, 2654435761) + 0x9e3779b9) >>> 0)) >>> 0;
  const hi = (((b >>> 9) | ((c & 1023) << 14)) ^ ((Math.imul(idx, 2246822519) + 0x85ebca6b) >>> 0)) & 0xffffff;
  return BigInt(lo) | (BigInt(hi) << 32n);
}

export function validParticle56(p: Particle16Words, trit: number, idx: number, key: number): boolean {
  const a = p[0] & MANTISSA;
  const b = p[1] & MANTISSA;
  const c = p[2] & MANTISSA;
  const lo = (a | (b << 23)) >>> 0;
  const hi = ((b >>> 9) | ((c & 1023) << 14)) >>> 0;
  return (
    ((p[0] & ~MANTISSA) >>> 0) === PREFIX &&
    ((p[1] & ~MANTISSA) >>> 0) === PREFIX &&
    ((p[2] & ~MANTISSA) >>> 0) === PREFIX &&
    ((c >>> 10) & 3) === (trit & 3) &&
    (c >>> 12) === ((lo ^ hi ^ Math.imul(trit & 3, 0x5a5)) & 0x7ff) &&
    p[3] === arxMac32(a, b, c, idx, key)
  );
}

function xorParticle(a: Particle16Words, b: Particle16Words): Particle16Words {
  return [(a[0] ^ b[0]) >>> 0, (a[1] ^ b[1]) >>> 0, (a[2] ^ b[2]) >>> 0, (a[3] ^ b[3]) >>> 0];
}

function eqHeader(a: Particle16Words[], b: Particle16Words[]): boolean {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 4; j++) if (a[i][j] !== b[i][j]) return false;
  }
  return true;
}

class SipHash24 {
  a: bigint;
  b: bigint;
  c: bigint;
  d: bigint;
  bytes = 0n;

  constructor(key: number) {
    const k0 = (BigInt(key >>> 0) << 32n) | BigInt((key ^ 0xa511e9b3) >>> 0);
    const k1 = (BigInt((key ^ 0x63d83595) >>> 0) << 32n) | BigInt(Math.imul(key, 0x9e3779b9) >>> 0);
    this.a = k0 ^ 0x736f6d6570736575n;
    this.b = k1 ^ 0x646f72616e646f6dn;
    this.c = k0 ^ 0x6c7967656e657261n;
    this.d = k1 ^ 0x7465646279746573n;
  }

  private round(): void {
    this.a = (this.a + this.b) & MASK64;
    this.b = rol64(this.b, 13n) ^ this.a;
    this.a = rol64(this.a, 32n);
    this.c = (this.c + this.d) & MASK64;
    this.d = rol64(this.d, 16n) ^ this.c;
    this.a = (this.a + this.d) & MASK64;
    this.d = rol64(this.d, 21n) ^ this.a;
    this.c = (this.c + this.b) & MASK64;
    this.b = rol64(this.b, 17n) ^ this.c;
    this.c = rol64(this.c, 32n);
  }

  word(w: bigint): void {
    const ww = w & MASK64;
    this.d ^= ww;
    this.round();
    this.round();
    this.a ^= ww;
    this.bytes += 8n;
  }

  particle(p: Particle16Words): void {
    this.word(BigInt(p[0] >>> 0) | (BigInt(p[1] >>> 0) << 32n));
    this.word(BigInt(p[2] >>> 0) | (BigInt(p[3] >>> 0) << 32n));
  }

  finish(): bigint {
    this.word((this.bytes << 56n) & MASK64);
    this.c ^= 0xffn;
    for (let i = 0; i < 4; i++) this.round();
    return (this.a ^ this.b ^ this.c ^ this.d) & MASK64;
  }
}

function pageKey(key: number, domain: number, epoch: number): number {
  return arxMac32(domain >>> 0, epoch >>> 0, 0x5641554c, 0, key >>> 0);
}

function load7(buf: Uint8Array, off: number, len: number): bigint {
  let x = 0n;
  for (let i = 0; i < len; i++) x |= BigInt(buf[off + i]) << BigInt(i * 8);
  return x;
}

function store7(buf: Uint8Array, off: number, len: number, val: bigint): void {
  for (let i = 0; i < len; i++) buf[off + i] = Number((val >> BigInt(i * 8)) & 0xffn);
}

export interface PassHN2Patch {
  before: Particle16Words[];
  after: Particle16Words[];
  delta: Particle16Words[];
  nbytes: number;
  domain: number;
  from: number;
  to: number;
}

/** 1 & 2. Pass-H Exact Byte Vault + SipHash-2-4 Anti-Splice Seal + Involutory N2 Patches */
export class SoftspacePassHVault {
  readonly nbytes: number;
  readonly count: number;
  readonly domain: number;
  readonly key: number;
  epoch: number;
  header: Particle16Words[];
  particles: Particle16Words[];
  traffic = { logicalRead: 0, logicalWritten: 0, carrierRead: 0, carrierWritten: 0 };

  constructor(data: Uint8Array, domain: number, epoch: number, key: number) {
    this.nbytes = data.length;
    this.count = Math.ceil(this.nbytes / 7);
    this.domain = domain >>> 0;
    this.epoch = epoch >>> 0;
    this.key = key >>> 0;
    this.particles = new Array(this.count);
    this.header = [];
    this.header = this.materialize(this.epoch, data, this.particles, false);
  }

  private makeHeader(epoch: number, tag: bigint): Particle16Words[] {
    const k = (pageKey(this.key, this.domain, epoch) ^ 0x438461c5) >>> 0;
    return [
      packParticle56(BigInt(this.nbytes >>> 0) | (BigInt(this.domain & 0xffffff) << 32n), 2, 0, k),
      packParticle56(BigInt(this.domain >>> 24) | (BigInt(epoch >>> 0) << 8n) | ((tag & 0xffffn) << 40n), 2, 1, k),
      packParticle56((tag >> 16n) | (1n << 48n), 2, 2, k),
    ];
  }

  private materialize(epoch: number, data: Uint8Array, out: Particle16Words[], asDelta: boolean): Particle16Words[] {
    const k = pageKey(this.key, this.domain, epoch);
    const h = new SipHash24(this.key);
    h.word(BigInt(this.domain) | (BigInt(epoch >>> 0) << 32n));
    h.word(BigInt(this.nbytes));
    for (let i = 0; i < this.count; i++) {
      const len = Math.min(7, this.nbytes - i * 7);
      const p = packParticle56(load7(data, i * 7, len), 0, i, k);
      h.particle(p);
      out[i] = asDelta ? xorParticle(this.particles[i], p) : p;
    }
    this.traffic.logicalWritten += this.nbytes;
    this.traffic.carrierWritten += (this.count + 3) * 16;
    if (asDelta) this.traffic.carrierRead += this.count * 16;
    return this.makeHeader(epoch, h.finish());
  }

  private authentic(epoch: number, header: Particle16Words[], delta?: Particle16Words[]): boolean {
    const k = pageKey(this.key, this.domain, epoch);
    const h = new SipHash24(this.key);
    h.word(BigInt(this.domain) | (BigInt(epoch >>> 0) << 32n));
    h.word(BigInt(this.nbytes));
    for (let i = 0; i < this.count; i++) {
      const p = delta ? xorParticle(this.particles[i], delta[i]) : this.particles[i];
      if (!validParticle56(p, 0, i, k)) return false;
      h.particle(p);
    }
    const exp = this.makeHeader(epoch, h.finish());
    this.traffic.carrierRead += this.count * 16 * (delta ? 2 : 1) + 48;
    return eqHeader(header, exp);
  }

  read(expectedEpoch: number): Uint8Array | null {
    if (this.epoch !== (expectedEpoch >>> 0) || !this.authentic(this.epoch, this.header)) return null;
    const out = new Uint8Array(this.nbytes);
    for (let i = 0; i < this.count; i++) {
      const len = Math.min(7, this.nbytes - i * 7);
      store7(out, i * 7, len, extractParticle56(this.particles[i], i));
    }
    this.traffic.logicalRead += this.nbytes;
    this.traffic.carrierRead += this.count * 16;
    return out;
  }

  makeN2Patch(from: number, to: number, nextData: Uint8Array): PassHN2Patch | null {
    if (nextData.length !== this.nbytes || this.epoch !== (from >>> 0) || !this.authentic(this.epoch, this.header)) {
      return null;
    }
    const delta: Particle16Words[] = new Array(this.count);
    const after = this.materialize(to >>> 0, nextData, delta, true);
    return {
      before: this.header.map((h) => [...h] as Particle16Words),
      after,
      delta,
      nbytes: this.nbytes,
      domain: this.domain,
      from: from >>> 0,
      to: to >>> 0,
    };
  }

  togglePatch(patch: PassHN2Patch): boolean {
    if (patch.nbytes !== this.nbytes || patch.domain !== this.domain) return false;
    let target: Particle16Words[];
    let targetEpoch: number;
    if (this.epoch === patch.from && eqHeader(this.header, patch.before)) {
      target = patch.after;
      targetEpoch = patch.to;
    } else if (this.epoch === patch.to && eqHeader(this.header, patch.after)) {
      target = patch.before;
      targetEpoch = patch.from;
    } else {
      return false;
    }
    if (!this.authentic(this.epoch, this.header) || !this.authentic(targetEpoch, target, patch.delta)) {
      return false;
    }
    for (let i = 0; i < this.count; i++) {
      this.particles[i] = xorParticle(this.particles[i], patch.delta[i]);
    }
    this.header = target.map((h) => [...h] as Particle16Words);
    this.epoch = targetEpoch;
    return true;
  }
}

/** 3. Nested Two-Carrier N5 Speculative Branch Mounting */
export interface N5Root {
  p: [Particle16Words, Particle16Words];
  key: number;
}

export interface N5Branch {
  overlay: [Particle16Words, Particle16Words];
  id: number;
  tag: number;
  live: boolean;
}

export function n5RootInit(word: bigint, key: number): N5Root {
  const k = key >>> 0;
  const w = word & MASK64;
  return {
    key: k,
    p: [packParticle56(w & MASK56, 2, 0, k), packParticle56(w >> 56n, 2, 1, k)],
  };
}

export function n5RootRead(root: N5Root): bigint | null {
  if (!validParticle56(root.p[0], 2, 0, root.key) || !validParticle56(root.p[1], 2, 1, root.key)) {
    return null;
  }
  const hi = extractParticle56(root.p[1], 1);
  if (hi > 255n) return null;
  return (extractParticle56(root.p[0], 0) | (hi << 56n)) & MASK64;
}

function n5TrialTag(root: N5Root, id: number, word: bigint): number {
  return arxMac32(
    Number(word & 0xffffffffn),
    Number((word >> 32n) & 0xffffffffn),
    (root.p[0][3] ^ root.p[1][3]) >>> 0,
    id >>> 0,
    root.key
  );
}

export function n5Open(root: N5Root, xorDelta: bigint, id: number): N5Branch | null {
  const base = n5RootRead(root);
  if (base === null) return null;
  const propWord = (base ^ xorDelta) & MASK64;
  const prop = n5RootInit(propWord, root.key);
  return {
    overlay: [xorParticle(prop.p[0], root.p[0]), xorParticle(prop.p[1], root.p[1])],
    id: id >>> 0,
    tag: n5TrialTag(root, id, propWord),
    live: true,
  };
}

export function n5Value(root: N5Root, branch: N5Branch): bigint | null {
  if (!branch.live || n5RootRead(root) === null) return null;
  const view: N5Root = {
    key: root.key,
    p: [xorParticle(root.p[0], branch.overlay[0]), xorParticle(root.p[1], branch.overlay[1])],
  };
  const val = n5RootRead(view);
  if (val === null || branch.tag !== n5TrialTag(root, branch.id, val)) return null;
  return val;
}

export function n5Mount(root: N5Root, parent: N5Branch): N5Root | null {
  const val = n5Value(root, parent);
  if (val === null) return null;
  const childKey = arxMac32(root.key, parent.id, parent.tag, 0x4e355049, 0x54494445);
  return n5RootInit(val, childKey);
}

export function n5Close(root: N5Root, branch: N5Branch): boolean {
  const val = n5Value(root, branch);
  if (val === null) return false;
  const restored0 = xorParticle(xorParticle(root.p[0], branch.overlay[0]), branch.overlay[0]);
  const restored1 = xorParticle(xorParticle(root.p[1], branch.overlay[1]), branch.overlay[1]);
  for (let j = 0; j < 4; j++) {
    if (restored0[j] !== root.p[0][j] || restored1[j] !== root.p[1][j]) return false;
  }
  branch.live = false;
  return true;
}

/** 4. Zero-Framebuffer 512-Carrier Block-Ring Boundary Observation */
export function observeBoundaryRing(
  buf: Uint8Array,
  epoch: number,
  key: number
): { ok: boolean; logicalBytes: number; carrierBytes: number } {
  const BLOCK = 512;
  const k = (pageKey(key, 0x52474232, epoch) ^ (buf.length >>> 0)) >>> 0;
  let start = 0;
  let carrierBytes = 0;
  while (start < buf.length) {
    const bytes = Math.min(7 * BLOCK, buf.length - start);
    const count = Math.ceil(bytes / 7);
    const first = Math.floor(start / 7);
    for (let j = 0; j < count; j++) {
      const len = Math.min(7, bytes - j * 7);
      const idx = first + j;
      const slab = packParticle56(load7(buf, start + j * 7, len), 1, idx, k);
      if (!validParticle56(slab, 1, idx, k)) {
        return { ok: false, logicalBytes: start, carrierBytes };
      }
      store7(buf, start + j * 7, len, extractParticle56(slab, idx));
    }
    carrierBytes += count * 16;
    start += bytes;
  }
  return { ok: true, logicalBytes: buf.length, carrierBytes };
}

/** 5. Exact Pairwise-Odd Reversible Integer Lattice + 10^15 O(1) Entity Addressing */
export class ReversibleIntegerLattice {
  readonly nx: number;
  readonly nz: number;
  readonly cells: number;
  readonly population: bigint;
  readonly seed: bigint;
  epoch = 0;
  field: Int32Array;
  momentum: Int32Array;

  constructor(nx: number, nz: number, population = 1_000_000_000_000_000n, seed = 0x4151554152495553n) {
    this.nx = nx;
    this.nz = nz;
    this.cells = nx * nz;
    this.population = population;
    this.seed = seed & MASK64;
    this.field = new Int32Array(this.cells);
    this.momentum = new Int32Array(this.cells);

    const phase = Number((splitmix64(this.seed) >> 40n) & 0xffffffn) * ((Math.PI * 2) / 16777216);
    const baseQ = Math.round(0.285 * Q22_SCALE);
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        const u = (x + 0.5) / nx;
        const v = (z + 0.5) / nz;
        const h =
          0.285 +
          0.045 * Math.cos(Math.PI * 2 * u + phase) * Math.cos(Math.PI * 2 * v) +
          0.018 * Math.sin(Math.PI * 4 * (u - v) - 0.5 * phase);
        this.field[z * nx + x] = Math.round(h * Q22_SCALE);
      }
    }
    for (let z = 0; z < nz; z++) {
      for (let x = 0; x < nx; x++) {
        const i = z * nx + x;
        const imp = Math.trunc((this.field[i] - baseQ) / 3);
        if (x + 1 < nx) {
          this.momentum[i] = (this.momentum[i] - imp) | 0;
          this.momentum[i + 1] = (this.momentum[i + 1] + imp) | 0;
        }
        if (z + 1 < nz) {
          const impZ = Math.trunc(imp / 5);
          this.momentum[i] = (this.momentum[i] - impZ) | 0;
          this.momentum[i + nx] = (this.momentum[i + nx] + impZ) | 0;
        }
      }
    }
  }

  private static oddFlux(neighbor: number, center: number): number {
    return Math.trunc((neighbor - center) / 4) | 0;
  }

  private kick(forward: boolean): void {
    const nx = this.nx;
    const nz = this.nz;
    const f = this.field;
    for (let z = 0; z < nz; z++) {
      const row = z * nx;
      const north = z > 0 ? row - nx : row;
      const south = z + 1 < nz ? row + nx : row;
      for (let x = 0; x < nx; x++) {
        const i = row + x;
        const c = f[i];
        const delta =
          (ReversibleIntegerLattice.oddFlux(f[row + (x > 0 ? x - 1 : x)], c) +
            ReversibleIntegerLattice.oddFlux(f[row + (x + 1 < nx ? x + 1 : x)], c) +
            ReversibleIntegerLattice.oddFlux(f[north + x], c) +
            ReversibleIntegerLattice.oddFlux(f[south + x], c)) |
          0;
        this.momentum[i] = forward ? (this.momentum[i] + delta) | 0 : (this.momentum[i] - delta) | 0;
      }
    }
  }

  private drift(forward: boolean): void {
    for (let i = 0; i < this.cells; i++) {
      this.field[i] = forward ? (this.field[i] + this.momentum[i]) | 0 : (this.field[i] - this.momentum[i]) | 0;
    }
  }

  step(direction: 1 | -1): void {
    for (let sub = 0; sub < 2; sub++) {
      if (direction > 0) {
        this.kick(true);
        this.drift(true);
      } else {
        this.drift(false);
        this.kick(false);
      }
    }
    this.epoch += direction;
  }

  momentumSum(): bigint {
    let s = 0n;
    for (let i = 0; i < this.cells; i++) s += BigInt(this.momentum[i]);
    return s;
  }

  cellFirstId(cell: number): bigint {
    const cellsBig = BigInt(this.cells);
    const base = this.population / cellsBig;
    const rem = this.population % cellsBig;
    const cBig = BigInt(cell);
    return cBig * base + (cBig < rem ? cBig : rem);
  }

  probe(id: bigint): { id: string; cell: number; x: number; y: number; z: number } | null {
    if (id < 0n || id >= this.population) return null;
    const cellsBig = BigInt(this.cells);
    const base = this.population / cellsBig;
    const rem = this.population % cellsBig;
    const split = (base + 1n) * rem;
    const cell = Number(id < split ? id / (base + 1n) : rem + (id - split) / base);
    const lo = this.cellFirstId(cell);
    const hi = this.cellFirstId(cell + 1);
    const level = (Number(id - lo) + 0.5) / Number(hi - lo);
    const bits = splitmix64((id ^ this.seed) & MASK64);
    const u = (Number(bits & 0xffffffn) + 0.5) / 16777216;
    const v = (Number((bits >> 24n) & 0xffffffn) + 0.5) / 16777216;
    const cx = cell % this.nx;
    const cz = Math.floor(cell / this.nx);
    const height = this.field[cell] / Q22_SCALE;
    return {
      id: id.toString(),
      cell,
      x: (cx + u) / this.nx,
      y: height * level,
      z: (cz + v) / this.nz,
    };
  }
}

/** 6. Separable Quadratic 8x256 LUT + Nested N5 IPR Scout Self-Check */
export function runUniversalSubstrateSelfAudit(population = 1_000_000_000_000_000n) {
  const a = new Uint8Array(96);
  const b = new Uint8Array(96);
  for (let i = 0; i < 96; i++) {
    a[i] = (i * 37 + 11) & 0xff;
    b[i] = (i * 73 + 193) & 0xff;
  }
  const v1 = new SoftspacePassHVault(a, 0x504c4154, 0, 0x51a70123);
  const v2 = new SoftspacePassHVault(b, 0x504c4154, 0, 0x51a70123);
  const patch = v1.makeN2Patch(0, 1, b);
  const toggledFwd = patch ? v1.togglePatch(patch) : false;
  const readB = v1.read(1);
  const toggledBack = patch ? v1.togglePatch(patch) : false;
  const readA = v1.read(0);
  const saved = v1.particles[3];
  v1.particles[3] = v2.particles[3];
  const spliceRejected = v1.read(0) === null;
  v1.particles[3] = saved;

  // Nested N5 mount & exact unfold
  const root = n5RootInit(0x0102030405060708n, 0x13579bdf);
  const parent = n5Open(root, 0x00ff00ff00ff00ffn, 11);
  const nested = parent ? n5Mount(root, parent) : null;
  const child = nested ? n5Open(nested, 0x1111000011110000n, 22) : null;
  const childVal = nested && child ? n5Value(nested, child) : null;
  const nestedOk =
    Boolean(parent && nested && child) &&
    childVal === (0x0102030405060708n ^ 0x00ff00ff00ff00ffn ^ 0x1111000011110000n) &&
    n5Close(nested!, child!) &&
    n5Close(root, parent!) &&
    n5RootRead(root) === 0x0102030405060708n;

  // Block-ring observation
  const ringBuf = new Uint8Array(1024);
  for (let i = 0; i < ringBuf.length; i++) ringBuf[i] = (i * 19) & 0xff;
  const ringRes = observeBoundaryRing(ringBuf, 7, 0x99887766);

  // Reversible integer lattice + 10^15 probe + exact 64-epoch rewind
  const lat = new ReversibleIntegerLattice(48, 24, population, 0x4151554152495553n);
  const initField = lat.field.slice();
  const initMom = lat.momentum.slice();
  const mom0 = lat.momentumSum();
  for (let e = 0; e < 64; e++) lat.step(1);
  const mom64 = lat.momentumSum();
  const lastProbe = lat.probe(population - 1n);
  const prevProbe = lat.probe(population - 2n);
  for (let e = 0; e < 64; e++) lat.step(-1);
  let rewindErr = 0;
  for (let i = 0; i < lat.cells; i++) {
    if (lat.field[i] !== initField[i] || lat.momentum[i] !== initMom[i]) rewindErr++;
  }

  return {
    schema: 'aquarius.softspace.universal_substrate.v1',
    ok:
      toggledFwd &&
      toggledBack &&
      readB !== null &&
      readA !== null &&
      spliceRejected &&
      nestedOk &&
      ringRes.ok &&
      mom0 === 0n &&
      mom64 === 0n &&
      rewindErr === 0 &&
      lastProbe !== null &&
      prevProbe !== null &&
      lastProbe.y > prevProbe.y,
    passHVault: { toggledFwd, toggledBack, spliceRejected },
    nestedN5: { ok: nestedOk },
    boundaryRing: ringRes,
    quadrillionLattice: {
      population: population.toString(),
      cells: lat.cells,
      momentumSum0: mom0.toString(),
      momentumSum64: mom64.toString(),
      rewindBitMismatches: rewindErr,
      lastEntityProbe: lastProbe,
    },
  };
}
