// plato/vessel.ts — one crystal, two vessels
//
// The same client runs in two places and asks the server which one it is in:
//
//   collective-web    computer.aquariuslab.org. The crystal is the upstream canonical image, read by
//                     digest on every load. Nothing personal is stored: the browser keeps one small
//                     session record (a salt and the look of the text), and what a visit teaches the
//                     crystal leaves only as anonymous structural counts (POST /api/dwelling/absorb).
//   sovereign-local   the aquarius computer on the person's own machine. The canonical image is the
//                     base, kept current by the local server; everything personal is an overlay the
//                     local server seals on disk. Nothing is sent upstream.
//
// A server that does not answer GET /api/dwelling/vessel is treated as the collective web vessel with
// no absorption: the client then keeps nothing and sends nothing.

import {
  crystalImageMatchesRelease,
  describeCrystalImage,
  hilbertKeyFromSpectrum32,
  isCanonicalCrystalRelease,
  isSovereignOverlay,
  type CanonicalCrystalRelease,
  type SovereignOverlay,
} from './crystalMorphology';
import { computeConceptSpectrum, unpackIdentityCrystal, type MonadIdentity } from './monadPathways';

export const CANONICAL_MANIFEST_URL = '/dwelling/canonical.json';
export const CANONICAL_CRYSTAL_URL = '/dwelling/founding-crystal.mcry';
export const VESSEL_URL = '/api/dwelling/vessel';
export const SESSION_KEY = 'aquarius.plato.session.v2';
export const ABSORB_SCHEMA = 'plato.dwelling.absorb.v1';

export type VesselKind = 'collective-web' | 'sovereign-local';

export interface VesselDescriptor {
  kind: VesselKind;
  /** Where anonymous structural counts go (collective web), or null. */
  absorb: string | null;
  /** Where the personal overlay is read and written (sovereign local), or null. */
  overlay: string | null;
}

const KEEPS_NOTHING: VesselDescriptor = { kind: 'collective-web', absorb: null, overlay: null };

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

const sameOriginPath = (v: unknown): string | null =>
  typeof v === 'string' && /^\/api\/dwelling\/[a-z-]{1,32}$/.test(v) ? v : null;

/** Asks the server which vessel this is. Any failure gives the vessel that keeps and sends nothing. */
export async function discoverVessel(fetchImpl: FetchLike = fetch): Promise<VesselDescriptor> {
  try {
    const res = await fetchImpl(VESSEL_URL, { cache: 'no-store' });
    if (!res.ok) return KEEPS_NOTHING;
    const body = (await res.json()) as { schema?: unknown; kind?: unknown; absorb?: unknown; overlay?: unknown };
    if (body.schema !== 'plato.vessel.v1') return KEEPS_NOTHING;
    if (body.kind === 'sovereign-local') return { kind: 'sovereign-local', absorb: null, overlay: sameOriginPath(body.overlay) };
    if (body.kind === 'collective-web') return { kind: 'collective-web', absorb: sameOriginPath(body.absorb), overlay: null };
    return KEEPS_NOTHING;
  } catch {
    return KEEPS_NOTHING;
  }
}

export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', copy.buffer));
  let out = '';
  for (let i = 0; i < digest.length; i++) out += digest[i].toString(16).padStart(2, '0');
  return out;
}

export interface CanonicalCrystal {
  identity: MonadIdentity;
  /** The release the image was read under, or null when only the image itself could be read. */
  release: CanonicalCrystalRelease | null;
  sha256: string;
  bytes: number;
}

async function readImage(fetchImpl: FetchLike, url: string, cache: RequestCache): Promise<Uint8Array | null> {
  try {
    const res = await fetchImpl(url, { cache });
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

/**
 * Reads the canonical crystal the way every load does: the release descriptor first (never from a
 * cache), then the image under that release's digest. The image is accepted only when its size,
 * preamble and SHA-256 are the release's and its Pass-H seal opens. A copy that does not match
 * (a stale cache between the page and the origin) is read once more past every cache; no stored
 * identity is consulted at any point. Offline with no descriptor, the image alone is read and its
 * seal decides.
 */
export async function loadCanonicalCrystal(fetchImpl: FetchLike = fetch): Promise<CanonicalCrystal | null> {
  let release: CanonicalCrystalRelease | null = null;
  try {
    const res = await fetchImpl(CANONICAL_MANIFEST_URL, { cache: 'no-store' });
    if (res.ok) {
      const parsed: unknown = await res.json();
      if (isCanonicalCrystalRelease(parsed)) release = parsed;
    }
  } catch {
    release = null;
  }

  if (release) {
    const url = `${CANONICAL_CRYSTAL_URL}?d=${release.sha256}`;
    for (const cache of ['no-cache', 'reload'] as const) {
      const bytes = await readImage(fetchImpl, cache === 'reload' ? `${url}&fresh=1` : url, cache);
      if (!bytes || !crystalImageMatchesRelease(bytes, release)) continue;
      const sha256 = await sha256Hex(bytes);
      if (sha256 !== release.sha256) continue;
      const identity = unpackIdentityCrystal(bytes);
      if (identity) return { identity, release, sha256, bytes: bytes.byteLength };
    }
  }

  // No descriptor could be read (offline without a precache), or no copy matched it: the image
  // alone, accepted on its own seal.
  const bytes = await readImage(fetchImpl, CANONICAL_CRYSTAL_URL, 'no-cache');
  if (!bytes || !describeCrystalImage(bytes)) return null;
  const identity = unpackIdentityCrystal(bytes);
  if (!identity) return null;
  return { identity, release: null, sha256: await sha256Hex(bytes), bytes: bytes.byteLength };
}

// ── The one small record a browser keeps ─────────────────────────────────────────────────────

/** A salt for the vessel's habit and the look of the text the person chose. Well under 1 KB. */
export interface PlatoSession {
  v: 2;
  salt: string;
  /** Typography the person asked for (form, warp, tint), as a plain record. */
  style?: Record<string, unknown>;
  quality?: string;
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const SESSION_MAX_BYTES = 2048;

export function loadSession(storage: StorageLike | null): PlatoSession | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SESSION_KEY);
    if (!raw || raw.length > SESSION_MAX_BYTES) return null;
    const s = JSON.parse(raw) as Partial<PlatoSession>;
    if (s.v !== 2 || typeof s.salt !== 'string' || !/^[0-9a-f]{16}$/i.test(s.salt)) return null;
    return {
      v: 2,
      salt: s.salt,
      ...(s.style && typeof s.style === 'object' ? { style: s.style } : {}),
      ...(typeof s.quality === 'string' && s.quality.length <= 16 ? { quality: s.quality } : {}),
    };
  } catch {
    return null;
  }
}

/** Writes the session record. A record over the bound is not written (it would not be a session record). */
export function saveSession(storage: StorageLike | null, session: PlatoSession): boolean {
  if (!storage) return false;
  try {
    const text = JSON.stringify(session);
    if (text.length > SESSION_MAX_BYTES) return false;
    storage.setItem(SESSION_KEY, text);
    return true;
  } catch {
    return false;
  }
}

// ── Sovereign local overlay (read and written through the local server) ──────────────────────

export async function fetchSovereignOverlay(url: string, fetchImpl: FetchLike = fetch): Promise<{ overlay: SovereignOverlay | null; fresh: boolean } | null> {
  try {
    const res = await fetchImpl(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const body = (await res.json()) as { overlay?: unknown; fresh?: unknown };
    if (body.overlay === null || body.overlay === undefined) return { overlay: null, fresh: true };
    return isSovereignOverlay(body.overlay) ? { overlay: body.overlay, fresh: body.fresh === true } : null;
  } catch {
    return null;
  }
}

export async function pushSovereignOverlay(url: string, overlay: SovereignOverlay, fetchImpl: FetchLike = fetch): Promise<boolean> {
  try {
    const res = await fetchImpl(url, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ schema: 'plato.sovereign.overlay.put.v1', overlay }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ── Anonymous structural absorption (collective web) ─────────────────────────────────────────
//
// What a resolution teaches the collective crystal, as counts over closed vocabularies:
//   operatorHits  verified canonical operators that a resolution used, keyed by the 32-bit hash of
//                 the operator id (the server counts only hashes of its own catalog)
//   facets        which projection resolved in which 12-bit cell of the 32-mode Hilbert address space
//   controller    how resolutions were decomposed (deepen / retry / split / stop)
// No text, no identifier of the person or the visit, no time finer than the server's own day.

export function fnv1a32(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export type AbsorbProjection = 'program' | 'field' | 'vessel' | 'correspondence';

export interface AbsorbPayload {
  schema: typeof ABSORB_SCHEMA;
  canonical: string;
  operatorHits: [string, number][];
  facets: [AbsorbProjection, string, number][];
  controller: { deepen: number; retry: number; split: number; stop: number };
}

export const ABSORB_LIMITS = { operatorHits: 48, facets: 16, count: 16, controller: 64 } as const;

/** The 12-bit Hilbert cell of an utterance's 32-mode concept spectrum (three hex digits). */
export function hilbertCellOf(utterance: string): string {
  const key = hilbertKeyFromSpectrum32(computeConceptSpectrum(utterance)) >>> 0;
  return (key >>> 20).toString(16).padStart(3, '0');
}

export class AbsorptionLedger {
  private readonly operators = new Map<string, number>();
  private readonly facets = new Map<string, number>();
  private readonly controller = { deepen: 0, retry: 0, split: 0, stop: 0 };
  private readonly canonical: string;

  constructor(canonicalSha256: string) {
    this.canonical = canonicalSha256.slice(0, 12);
  }

  /** One resolution: its projection and Hilbert cell, the verified operators it used, how it was decomposed. */
  noteResolution(r: { projection: AbsorbProjection; hilbertCell: string; verifiedOperatorIds: readonly string[]; clauses: number }): void {
    for (const id of r.verifiedOperatorIds) {
      const key = fnv1a32(id).toString(16).padStart(8, '0');
      this.operators.set(key, Math.min(ABSORB_LIMITS.count, (this.operators.get(key) ?? 0) + 1));
    }
    if (/^[0-9a-f]{3}$/.test(r.hilbertCell)) {
      const key = `${r.projection}:${r.hilbertCell}`;
      this.facets.set(key, Math.min(ABSORB_LIMITS.count, (this.facets.get(key) ?? 0) + 1));
    }
    const c = this.controller;
    if (r.clauses > 1) c.split = Math.min(ABSORB_LIMITS.controller, c.split + (r.clauses - 1));
    c.stop = Math.min(ABSORB_LIMITS.controller, c.stop + 1);
  }

  get empty(): boolean {
    return this.operators.size === 0 && this.facets.size === 0 && this.controller.stop === 0;
  }

  /** The counts gathered so far as one payload, and a clean ledger; null when there is nothing to send. */
  drain(): AbsorbPayload | null {
    if (this.empty) return null;
    const top = <K>(m: Map<K, number>, n: number): [K, number][] => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
    const payload: AbsorbPayload = {
      schema: ABSORB_SCHEMA,
      canonical: this.canonical,
      operatorHits: top(this.operators, ABSORB_LIMITS.operatorHits),
      facets: top(this.facets, ABSORB_LIMITS.facets).map(([k, n]) => {
        const [projection, cell] = k.split(':') as [AbsorbProjection, string];
        return [projection, cell, n];
      }),
      controller: { ...this.controller },
    };
    this.operators.clear();
    this.facets.clear();
    this.controller.deepen = this.controller.retry = this.controller.split = this.controller.stop = 0;
    return payload;
  }
}
