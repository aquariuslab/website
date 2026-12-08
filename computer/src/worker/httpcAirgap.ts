import {
  DEFAULT_ACCOUNT_ORIGIN,
  DEFAULT_APP_ORIGIN,
  DEFAULT_VISUALIZER_ORIGIN,
  type Env,
} from './env';
import { getAuthenticatedSession, type SessionInfo } from './auth';
import { validateAndResolveTarget, type FetchLike } from './ipFilter';
import type { StoredHttpcAuthority } from './relayLimiter';
import {
  HTTPC_AIRGAP_AUTH_REQUIRED,
  HTTPC_ISSUE_RECEIPT_DOMAIN,
  HTTPC_PROOF_SCHEMA,
  HTTPC_SHELL_SCHEMA,
  HTTPC_TICKET_DOMAIN,
  HttpcAirgapError,
  base64UrlToBigInt,
  base64UrlToBytes,
  bigIntToBase64Url,
  bigModPow,
  bytesToBase64Url,
  bytesToHex,
  canonicalJson,
  computeMirrorCommitmentSha256,
  decodeShellOperation,
  normalizeShellUrl,
  sha256Bytes,
  sha256HexBytes,
  sha256HexString,
  verifyBlindRsaSignature,
  type HttpcAuthorityConfig,
  type HttpcContentProof,
  type HttpcContentProofBody,
  type HttpcMerkleProof,
  type HttpcQuotientTransitionReceipt,
  type HttpcQuotientTransitionReceiptBody,
  type HttpcShellIntent,
  type HttpcShellMethod,
  type HttpcUnblindedTicket,
} from '../client/runtime/httpcShellTransport';

export const HTTPC_SHELL_AUDIENCE = 'aquariuslab.org/shell-airgap';
export const HTTPC_SHELL_SCOPE = 'shell:egress:get-head';
export const HTTPC_SHELL_SCOPE_INDEX = 0;
export const HTTPC_DEFAULT_EPOCH = '2026-12';
export const HTTPC_DEFAULT_MAX_RESPONSE_BYTES = 256 * 1024; // 256 KiB
export const HTTPC_MAX_REDIRECT_HOPS = 3;
export const HTTPC_UPSTREAM_TIMEOUT_MS = 10_000;

// Exact httpc v0.3.0 conjugate quotient policy model:
// 4 phases (0=pending, 1=active, 2=suspended, 3=revoked) x 65 quota values (0..64) x 16 scope masks (0..15)
export const HTTPC_QUOTIENT_ACTIONS = [
  'activate',
  'suspend',
  'resume',
  'revoke',
  'issue:0',
  'issue:1',
  'issue:2',
  'issue:3',
] as const;
export const HTTPC_QUOTIENT_LIMIT = 64;
export const HTTPC_QUOTIENT_MASKS = 16;
export const HTTPC_QUOTIENT_STATES = 4 * (HTTPC_QUOTIENT_LIMIT + 1) * HTTPC_QUOTIENT_MASKS; // 4160
export const HTTPC_QUOTIENT_CLASSES = 4 + 3 * HTTPC_QUOTIENT_LIMIT * (HTTPC_QUOTIENT_MASKS - 1); // 2884

const UTF8_ENCODER = new TextEncoder();

export function packPolicyState(phase: number, quota: number, mask: number): number {
  return (phase * (HTTPC_QUOTIENT_LIMIT + 1) + quota) * HTTPC_QUOTIENT_MASKS + mask;
}

export function unpackPolicyState(s: number): [number, number, number] {
  const mask = s % HTTPC_QUOTIENT_MASKS;
  const q = Math.floor(s / HTTPC_QUOTIENT_MASKS);
  return [Math.floor(q / (HTTPC_QUOTIENT_LIMIT + 1)), q % (HTTPC_QUOTIENT_LIMIT + 1), mask];
}

/**
 * Concrete policy transition F(s, a) = (o, t).
 */
export function stepPolicyState(s: number, a: number): [number, number] {
  let [p, q, m] = unpackPolicyState(s);
  let out = 0;
  if (a === 0 && p === 0) {
    p = 1;
    out = 2;
  } else if (a === 1 && p === 1) {
    p = 2;
    out = 2;
  } else if (a === 2 && p === 2) {
    p = 1;
    out = 2;
  } else if (a === 3 && p !== 3) {
    p = 3;
    out = 2;
  } else if (a >= 4 && a < 8 && p === 1 && q > 0 && (m & (1 << (a - 4))) !== 0) {
    q -= 1;
    out = 2;
  }
  return [out, packPolicyState(p, q, m)];
}

/**
 * Exact minimal future-observable quotient projection pi(s) in O(1):
 * Collapses 4,160 concrete states into 2,884 minimal observable classes.
 */
export function projectPolicyState(s: number): number {
  const [p, q, m] = unpackPolicyState(s);
  if (p === 3) return 0;
  if (q === 0 || m === 0) return 1 + p;
  return 4 + (p * HTTPC_QUOTIENT_LIMIT + (q - 1)) * (HTTPC_QUOTIENT_MASKS - 1) + (m - 1);
}

export function initialActiveHolderQuotientClass(): number {
  // Active phase (1), full 64-ticket rolling quota, scope mask 0b0001 (scope 0 enabled)
  return projectPolicyState(packPolicyState(1, HTTPC_QUOTIENT_LIMIT, 1 << HTTPC_SHELL_SCOPE_INDEX));
}

export function stepQuotientClass(qClass: number, action: number): [number, number] {
  if (!Number.isInteger(qClass) || qClass < 0 || qClass >= HTTPC_QUOTIENT_CLASSES) {
    throw new Error('Invalid quotient class');
  }
  let p = 0;
  let q = 0;
  let m = 0;
  if (qClass === 0) {
    p = 3;
  } else if (qClass <= 3) {
    p = qClass - 1;
  } else {
    const idx = qClass - 4;
    m = (idx % (HTTPC_QUOTIENT_MASKS - 1)) + 1;
    const rem = Math.floor(idx / (HTTPC_QUOTIENT_MASKS - 1));
    q = (rem % HTTPC_QUOTIENT_LIMIT) + 1;
    p = Math.floor(rem / HTTPC_QUOTIENT_LIMIT);
  }
  const [out, nextConcrete] = stepPolicyState(packPolicyState(p, q, m), action);
  return [out, projectPolicyState(nextConcrete)];
}

let cachedQuotientTable: Array<Array<[number, number]>> | null = null;

export function buildQuotientTable(): Array<Array<[number, number]>> {
  if (cachedQuotientTable) return cachedQuotientTable;
  const table: Array<Array<[number, number]>> = new Array(HTTPC_QUOTIENT_CLASSES);
  for (let cls = 0; cls < HTTPC_QUOTIENT_CLASSES; cls++) {
    const row: Array<[number, number]> = new Array(HTTPC_QUOTIENT_ACTIONS.length);
    for (let a = 0; a < HTTPC_QUOTIENT_ACTIONS.length; a++) {
      row[a] = stepQuotientClass(cls, a);
    }
    table[cls] = row;
  }
  cachedQuotientTable = table;
  return table;
}

/**
 * Exhaustively verifies conjugate equivariance G(pi(s), a) = (o, pi(t)) across all 33,280 edges.
 */
export function verifyQuotientEquivariance(): {
  states: number;
  classes: number;
  edges: number;
} {
  const table = buildQuotientTable();
  let edges = 0;
  for (let s = 0; s < HTTPC_QUOTIENT_STATES; s++) {
    const q = projectPolicyState(s);
    for (let a = 0; a < HTTPC_QUOTIENT_ACTIONS.length; a++) {
      const [o, t] = stepPolicyState(s, a);
      const [go, gt] = table[q][a];
      if (go !== o || gt !== projectPolicyState(t)) {
        throw new Error(`Quotient equivariance violation at state=${s} action=${a}`);
      }
      edges++;
    }
  }
  return { states: HTTPC_QUOTIENT_STATES, classes: HTTPC_QUOTIENT_CLASSES, edges };
}

// ---------------------------------------------------------------------------
// Cached Merkle Tree over the 2,884-class Quotient Table
// ---------------------------------------------------------------------------

interface QuotientMerkleTree {
  root: string;
  count: number;
  levels: Uint8Array[][];
  table: Array<Array<[number, number]>>;
}

let cachedMerkleTreePromise: Promise<QuotientMerkleTree> | null = null;

async function hashLeaf(index: number, value: unknown): Promise<Uint8Array> {
  const payload = UTF8_ENCODER.encode(canonicalJson({ index, value }));
  const buf = new Uint8Array(1 + payload.byteLength);
  buf[0] = 0;
  buf.set(payload, 1);
  return sha256Bytes(buf);
}

async function hashPaddingLeaf(index: number): Promise<Uint8Array> {
  const payload = UTF8_ENCODER.encode(canonicalJson({ index, padding: true }));
  const buf = new Uint8Array(1 + payload.byteLength);
  buf[0] = 0;
  buf.set(payload, 1);
  return sha256Bytes(buf);
}

async function hashNode(left: Uint8Array, right: Uint8Array): Promise<Uint8Array> {
  const buf = new Uint8Array(1 + left.byteLength + right.byteLength);
  buf[0] = 1;
  buf.set(left, 1);
  buf.set(right, 1 + left.byteLength);
  return sha256Bytes(buf);
}

export function getQuotientMerkleTree(): Promise<QuotientMerkleTree> {
  if (!cachedMerkleTreePromise) {
    cachedMerkleTreePromise = (async () => {
      const table = buildQuotientTable();
      let size = 1;
      while (size < table.length) size *= 2;
      const leaves: Uint8Array[] = new Array(size);
      const batchSize = 128;
      for (let i = 0; i < size; i += batchSize) {
        const end = Math.min(size, i + batchSize);
        const batch: Array<Promise<Uint8Array>> = [];
        for (let j = i; j < end; j++) {
          batch.push(j < table.length ? hashLeaf(j, table[j]) : hashPaddingLeaf(j));
        }
        const resolved = await Promise.all(batch);
        for (let k = 0; k < resolved.length; k++) {
          leaves[i + k] = resolved[k];
        }
      }
      const levels: Uint8Array[][] = [leaves];
      while (levels[levels.length - 1].length > 1) {
        const prev = levels[levels.length - 1];
        const next: Uint8Array[] = new Array(prev.length / 2);
        for (let i = 0; i < prev.length; i += 2) {
          next[i / 2] = await hashNode(prev[i], prev[i + 1]);
        }
        levels.push(next);
      }
      return {
        root: bytesToHex(levels[levels.length - 1][0]),
        count: table.length,
        levels,
        table,
      };
    })();
  }
  return cachedMerkleTreePromise;
}

export function buildQuotientMerkleProof(
  tree: QuotientMerkleTree,
  index: number
): HttpcMerkleProof<Array<[number, number]>> {
  if (!Number.isInteger(index) || index < 0 || index >= tree.count) {
    throw new Error('Invalid quotient Merkle leaf index');
  }
  const siblings: string[] = [];
  let cursor = index;
  for (let level = 0; level < tree.levels.length - 1; level++) {
    siblings.push(bytesToHex(tree.levels[level][cursor ^ 1]));
    cursor >>= 1;
  }
  return {
    index,
    value: tree.table[index],
    siblings,
  };
}

// ---------------------------------------------------------------------------
// Strict CORS Allowlist & Response Helpers
// ---------------------------------------------------------------------------

export function getAllowedOrigins(requestUrl: string, env: Env): Set<string> {
  const allowed = new Set<string>([
    new URL(requestUrl).origin,
    DEFAULT_APP_ORIGIN,
    DEFAULT_VISUALIZER_ORIGIN,
    DEFAULT_ACCOUNT_ORIGIN,
  ]);
  if (env.APP_ORIGIN) allowed.add(env.APP_ORIGIN.replace(/\/$/, ''));
  if (env.ACCOUNT_ORIGIN) allowed.add(env.ACCOUNT_ORIGIN.replace(/\/$/, ''));
  return allowed;
}

export function isAllowedHttpcOrigin(
  originHeader: string | null,
  requestUrl: string,
  env: Env
): boolean {
  if (!originHeader) return true;
  const trimmed = originHeader.trim();
  if (!trimmed) return false;
  if (getAllowedOrigins(requestUrl, env).has(trimmed)) {
    return true;
  }
  if (String(env.DEV_AUTH_ECHO) === '1' || String(env.DEV_LOCAL_AUTH) === '1') {
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && (host === 'localhost' || host === '127.0.0.1')) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

export function applyHttpcCorsHeaders(headers: Headers, request: Request, env: Env): void {
  const origin = request.headers.get('origin');
  if (origin && isAllowedHttpcOrigin(origin, request.url, env)) {
    headers.set('access-control-allow-origin', origin);
    headers.set('access-control-allow-credentials', 'true');
    headers.set('access-control-allow-methods', 'GET, POST, OPTIONS');
    headers.set('access-control-allow-headers', 'content-type, accept');
    headers.set('vary', 'Origin');
  }
}

export function handleHttpcCorsPreflight(request: Request, env: Env): Response {
  const origin = request.headers.get('origin');
  if (!origin || !isAllowedHttpcOrigin(origin, request.url, env)) {
    return new Response('Forbidden origin', {
      status: 403,
      headers: { 'cache-control': 'no-store' },
    });
  }
  const headers = new Headers({
    'cache-control': 'no-store',
    'access-control-max-age': '600',
  });
  applyHttpcCorsHeaders(headers, request, env);
  return new Response(null, { status: 204, headers });
}

function httpcJson(
  request: Request,
  env: Env,
  body: unknown,
  status = 200
): Response {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  applyHttpcCorsHeaders(headers, request, env);
  return new Response(JSON.stringify(body), { status, headers });
}

export function buildAirgapAuthRequiredResponse(request: Request, env: Env): Response {
  const accountOrigin = (env.ACCOUNT_ORIGIN || DEFAULT_ACCOUNT_ORIGIN).replace(/\/$/, '');
  const origin = request.headers.get('origin');
  const nextOrigin =
    origin && isAllowedHttpcOrigin(origin, request.url, env)
      ? origin
      : (env.APP_ORIGIN || DEFAULT_APP_ORIGIN).replace(/\/$/, '');
  const signInUrl = `${accountOrigin}/signin?next=${encodeURIComponent(`${nextOrigin}/`)}`;
  return httpcJson(
    request,
    env,
    {
      code: HTTPC_AIRGAP_AUTH_REQUIRED,
      error:
        'Email sign-in is required for httpc-airgapped shell internet access. Guests have full local execution with zero outbound network.',
      signInUrl,
    },
    401
  );
}

// ---------------------------------------------------------------------------
// Authority Persistence (Durable Object Singleton + In-Memory Fallback for Unit Tests)
// ---------------------------------------------------------------------------

interface AuthorityRuntime {
  epoch: string;
  rsaN: bigint;
  rsaE: bigint;
  rsaP: bigint;
  rsaQ: bigint;
  rsaDp: bigint;
  rsaDq: bigint;
  rsaQi: bigint;
  rsaPublicKey: { n: string; e: string };
  ecdsaPrivateKey: CryptoKey;
  ecdsaPublicKeyJwk: JsonWebKey;
}

const isolateAuthorityCache = new Map<string, Promise<AuthorityRuntime>>();
const isolateSpentNonces = new Map<string, number>();
const isolateHolderQuotient = new Map<
  string,
  { windowStart: number; qClass: number; seenBlinded: Set<string> }
>();

export function resetIsolateHttpcStateForTests(): void {
  isolateAuthorityCache.clear();
  isolateSpentNonces.clear();
  isolateHolderQuotient.clear();
}

async function hydrateAuthorityRuntime(stored: StoredHttpcAuthority): Promise<AuthorityRuntime> {
  const rsa = stored.rsaPrivateJwk;
  if (!rsa.n || !rsa.e || !rsa.p || !rsa.q || !rsa.dp || !rsa.dq || !rsa.qi) {
    throw new Error('Incomplete RSA private JWK for httpc authority');
  }
  const ecdsaPrivateKey = await crypto.subtle.importKey(
    'jwk',
    stored.ecdsaPrivateJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
  return {
    epoch: stored.epoch,
    rsaN: base64UrlToBigInt(rsa.n),
    rsaE: base64UrlToBigInt(rsa.e),
    rsaP: base64UrlToBigInt(rsa.p),
    rsaQ: base64UrlToBigInt(rsa.q),
    rsaDp: base64UrlToBigInt(rsa.dp),
    rsaDq: base64UrlToBigInt(rsa.dq),
    rsaQi: base64UrlToBigInt(rsa.qi),
    rsaPublicKey: { n: rsa.n, e: rsa.e },
    ecdsaPrivateKey,
    ecdsaPublicKeyJwk: stored.ecdsaPublicJwk,
  };
}

function hasUsableLimiter(env: Env): env is Env & { RELAY_LIMITER: DurableObjectNamespace } {
  return Boolean(
    env.RELAY_LIMITER &&
      typeof env.RELAY_LIMITER.idFromName === 'function' &&
      typeof env.RELAY_LIMITER.get === 'function'
  );
}

async function getAuthorityRuntime(env: Env): Promise<AuthorityRuntime> {
  const epoch = (env.HTTPC_EPOCH || HTTPC_DEFAULT_EPOCH).trim();
  const cacheKey = `${hasUsableLimiter(env) ? 'do' : 'mem'}:${epoch}`;
  const existing = isolateAuthorityCache.get(cacheKey);
  if (existing) return existing;

  const loader = (async () => {
    if (hasUsableLimiter(env)) {
      const id = env.RELAY_LIMITER.idFromName(`__httpc_authority_v1__:${epoch}`);
      const stub = env.RELAY_LIMITER.get(id);
      const resp = await stub.fetch('https://limiter/httpc/authority', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ epoch }),
      });
      if (resp.ok) {
        const stored = (await resp.json()) as StoredHttpcAuthority;
        return hydrateAuthorityRuntime(stored);
      }
    }

    // Local/test fallback when RELAY_LIMITER DO is not bound
    const rsaPair = (await crypto.subtle.generateKey(
      {
        name: 'RSA-PSS',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-384',
      },
      true,
      ['sign', 'verify']
    )) as CryptoKeyPair;
    const rsaPrivateJwk = (await crypto.subtle.exportKey('jwk', rsaPair.privateKey)) as JsonWebKey;
    const ecdsaPair = (await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify']
    )) as CryptoKeyPair;
    const ecdsaPrivateJwk = (await crypto.subtle.exportKey('jwk', ecdsaPair.privateKey)) as JsonWebKey;
    const ecdsaPublicJwk = (await crypto.subtle.exportKey('jwk', ecdsaPair.publicKey)) as JsonWebKey;

    return hydrateAuthorityRuntime({
      epoch,
      rsaPrivateJwk,
      rsaPublicJwk: {
        n: String(rsaPrivateJwk.n || ''),
        e: String(rsaPrivateJwk.e || ''),
      },
      ecdsaPrivateJwk,
      ecdsaPublicJwk,
      createdAt: Date.now(),
    });
  })();

  isolateAuthorityCache.set(cacheKey, loader);
  return loader;
}

function rsaBlindSignCrt(authority: AuthorityRuntime, blindedInt: bigint): bigint {
  const m1 = bigModPow(blindedInt, authority.rsaDp, authority.rsaP);
  const m2 = bigModPow(blindedInt, authority.rsaDq, authority.rsaQ);
  const h = (((authority.rsaQi * (m1 - m2)) % authority.rsaP) + authority.rsaP) % authority.rsaP;
  return m2 + h * authority.rsaQ;
}

async function signEcdsaReceipt(
  authority: AuthorityRuntime,
  domain: string,
  body: unknown
): Promise<string> {
  const data = UTF8_ENCODER.encode(`${domain}\n${canonicalJson(body)}`);
  const owned = new Uint8Array(data.byteLength);
  owned.set(data);
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    authority.ecdsaPrivateKey,
    owned
  );
  return bytesToBase64Url(new Uint8Array(sig));
}

async function claimTicketNonce(
  env: Env,
  epoch: string,
  nonce: string,
  expiresSec: number,
  nowMs: number
): Promise<boolean> {
  if (hasUsableLimiter(env)) {
    const id = env.RELAY_LIMITER.idFromName(`__httpc_authority_v1__:${epoch}`);
    const stub = env.RELAY_LIMITER.get(id);
    const resp = await stub.fetch('https://limiter/httpc/nonce', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nonce, expires: expiresSec }),
    });
    return resp.status === 200;
  }

  const nowSec = Math.floor(nowMs / 1000);
  for (const [k, exp] of isolateSpentNonces.entries()) {
    if (exp <= nowSec) isolateSpentNonces.delete(k);
  }
  if (isolateSpentNonces.has(nonce)) {
    return false;
  }
  isolateSpentNonces.set(nonce, Math.max(expiresSec, nowSec + 180));
  return true;
}

async function advanceHolderQuotient(
  env: Env,
  accountId: string,
  blindedSha256: string,
  action: number,
  nowMs: number
): Promise<
  | { ok: true; from: number; to: number }
  | { ok: false; code: 'HTTPC_TICKET_REPLAY' | 'HTTPC_QUOTIENT_DENIED'; status: number }
> {
  const initialClass = initialActiveHolderQuotientClass();
  if (hasUsableLimiter(env)) {
    const id = env.RELAY_LIMITER.idFromName(accountId);
    const stub = env.RELAY_LIMITER.get(id);
    const resp = await stub.fetch('https://limiter/httpc/quotient', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ initialClass, blindedSha256, action }),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      ok?: boolean;
      from?: number;
      to?: number;
      code?: 'HTTPC_TICKET_REPLAY' | 'HTTPC_QUOTIENT_DENIED';
    };
    if (resp.ok && data.ok && typeof data.from === 'number' && typeof data.to === 'number') {
      return { ok: true, from: data.from, to: data.to };
    }
    return {
      ok: false,
      code: data.code || (resp.status === 409 ? 'HTTPC_TICKET_REPLAY' : 'HTTPC_QUOTIENT_DENIED'),
      status: resp.status === 409 ? 409 : 429,
    };
  }

  const HOUR_MS = 60 * 60 * 1000;
  let state = isolateHolderQuotient.get(accountId);
  if (!state || nowMs - state.windowStart >= HOUR_MS) {
    state = { windowStart: nowMs, qClass: initialClass, seenBlinded: new Set<string>() };
    isolateHolderQuotient.set(accountId, state);
  }
  if (state.seenBlinded.has(blindedSha256)) {
    return { ok: false, code: 'HTTPC_TICKET_REPLAY', status: 409 };
  }
  const from = state.qClass;
  const [decision, to] = stepQuotientClass(from, action);
  if (decision !== 2) {
    return { ok: false, code: 'HTTPC_QUOTIENT_DENIED', status: 429 };
  }
  state.qClass = to;
  state.seenBlinded.add(blindedSha256);
  return { ok: true, from, to };
}

// ---------------------------------------------------------------------------
// D1 Audit Logging Helper (Reuses existing relay_connections table)
// ---------------------------------------------------------------------------

async function logHttpcConnection(
  db: D1Database | undefined,
  session: SessionInfo,
  targetHost: string,
  resolvedIp: string | null,
  targetPort: number,
  allowed: boolean,
  denyReason: string | null,
  bytesIn = 0,
  bytesOut = 0
): Promise<void> {
  if (!db) return;
  try {
    const now = Date.now();
    await db
      .prepare(
        'INSERT INTO relay_connections (account_id, session_hash, target_host, resolved_ip, target_port, allowed, deny_reason, bytes_in, bytes_out, opened_at, closed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .bind(
        session.accountId,
        session.sessionHash,
        targetHost,
        resolvedIp,
        targetPort,
        allowed ? 1 : 0,
        denyReason,
        bytesIn,
        bytesOut,
        now,
        now
      )
      .run();
  } catch {
    // Best-effort audit logging
  }
}

// ---------------------------------------------------------------------------
// Route Handlers
// ---------------------------------------------------------------------------

export interface HttpcAirgapDeps {
  fetchFn?: FetchLike;
  dohFetchFn?: FetchLike;
  now?: () => number;
}

const SAFE_RESPONSE_HEADERS = [
  'content-type',
  'content-length',
  'cache-control',
  'etag',
  'last-modified',
  'date',
  'location',
] as const;

function parseUrlPort(parsed: URL): number {
  if (parsed.port) {
    return Number(parsed.port);
  }
  return parsed.protocol === 'https:' ? 443 : 80;
}

async function readBoundedResponseBody(
  response: Response,
  maxBytes: number
): Promise<{ bytes: Uint8Array; truncated: boolean }> {
  if (!response.body) {
    return { bytes: new Uint8Array(0), truncated: false };
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      if (total + value.byteLength > maxBytes) {
        const remaining = maxBytes - total;
        if (remaining > 0) {
          chunks.push(value.subarray(0, remaining));
          total += remaining;
        }
        truncated = true;
        try {
          await reader.cancel();
        } catch {
          // ignore
        }
        break;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore
    }
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return { bytes: merged, truncated };
}

export async function handleHttpcConfig(
  request: Request,
  env: Env,
  deps: HttpcAirgapDeps = {}
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return handleHttpcCorsPreflight(request, env);
  }
  if (!isAllowedHttpcOrigin(request.headers.get('origin'), request.url, env)) {
    return new Response('Forbidden origin', {
      status: 403,
      headers: { 'cache-control': 'no-store' },
    });
  }
  if (request.method !== 'GET') {
    return httpcJson(request, env, { code: 'HTTPC_INVALID_REQUEST', error: 'method not allowed.' }, 405);
  }

  const now = deps.now ? deps.now() : Date.now();
  const session = await getAuthenticatedSession(request, env, now);
  if (!session) {
    return buildAirgapAuthRequiredResponse(request, env);
  }

  const [authority, merkle] = await Promise.all([
    getAuthorityRuntime(env),
    getQuotientMerkleTree(),
  ]);
  const maxResponseBytes =
    Number(env.HTTPC_MAX_RESPONSE_BYTES) || HTTPC_DEFAULT_MAX_RESPONSE_BYTES;

  const config: HttpcAuthorityConfig = {
    schema: 'httpc.shell.config.v1',
    audience: HTTPC_SHELL_AUDIENCE,
    epoch: authority.epoch,
    scope: HTTPC_SHELL_SCOPE,
    scopeIndex: HTTPC_SHELL_SCOPE_INDEX,
    policyRoot: merkle.root,
    policyCount: merkle.count,
    policyStates: HTTPC_QUOTIENT_STATES,
    policyClasses: HTTPC_QUOTIENT_CLASSES,
    blindPublicKey: authority.rsaPublicKey,
    receiptPublicKeyJwk: authority.ecdsaPublicKeyJwk,
    maxResponseBytes,
    allowedMethods: ['GET', 'HEAD'],
  };
  return httpcJson(request, env, config, 200);
}

export async function handleHttpcIssue(
  request: Request,
  env: Env,
  deps: HttpcAirgapDeps = {}
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return handleHttpcCorsPreflight(request, env);
  }
  if (!isAllowedHttpcOrigin(request.headers.get('origin'), request.url, env)) {
    return new Response('Forbidden origin', {
      status: 403,
      headers: { 'cache-control': 'no-store' },
    });
  }
  if (request.method !== 'POST') {
    return httpcJson(request, env, { code: 'HTTPC_INVALID_REQUEST', error: 'method not allowed.' }, 405);
  }

  const now = deps.now ? deps.now() : Date.now();
  const session = await getAuthenticatedSession(request, env, now);
  if (!session) {
    return buildAirgapAuthRequiredResponse(request, env);
  }

  let body: { epoch?: unknown; scope?: unknown; blinded?: unknown };
  try {
    body = (await request.json()) as { epoch?: unknown; scope?: unknown; blinded?: unknown };
  } catch {
    return httpcJson(request, env, { code: 'HTTPC_INVALID_REQUEST', error: 'invalid JSON body.' }, 400);
  }

  const [authority, merkle] = await Promise.all([
    getAuthorityRuntime(env),
    getQuotientMerkleTree(),
  ]);

  if (body.epoch !== authority.epoch || body.scope !== HTTPC_SHELL_SCOPE) {
    return httpcJson(
      request,
      env,
      { code: 'HTTPC_SEAM_REJECTED', error: 'epoch or scope mismatch.' },
      400
    );
  }

  if (typeof body.blinded !== 'string') {
    return httpcJson(
      request,
      env,
      { code: 'HTTPC_SEAM_REJECTED', error: 'blinded message required.' },
      400
    );
  }

  let blindedBytes: Uint8Array;
  let blindedInt: bigint;
  try {
    blindedBytes = base64UrlToBytes(body.blinded);
    if (blindedBytes.byteLength !== 256) {
      throw new Error('blinded message must be 256 bytes');
    }
    blindedInt = base64UrlToBigInt(body.blinded);
    if (blindedInt <= 1n || blindedInt >= authority.rsaN) {
      throw new Error('blinded integer out of modulus range');
    }
  } catch (err) {
    return httpcJson(
      request,
      env,
      {
        code: 'HTTPC_SEAM_REJECTED',
        error: err instanceof Error ? err.message : 'invalid blinded message.',
      },
      400
    );
  }

  const blindedSha256 = await sha256HexBytes(blindedBytes);
  const action = 4 + HTTPC_SHELL_SCOPE_INDEX;
  const step = await advanceHolderQuotient(env, session.accountId, blindedSha256, action, now);
  if (!step.ok) {
    return httpcJson(
      request,
      env,
      {
        code: step.code,
        error:
          step.code === 'HTTPC_TICKET_REPLAY'
            ? 'blinded credential issuance replay rejected.'
            : 'conjugate quotient authority quota exhausted for this window.',
      },
      step.status
    );
  }

  const blindSigInt = rsaBlindSignCrt(authority, blindedInt);
  const blindSignature = bigIntToBase64Url(blindSigInt, 256);
  const blindSigSha256 = await sha256HexBytes(base64UrlToBytes(blindSignature));

  const receiptBody: HttpcQuotientTransitionReceiptBody = {
    domain: HTTPC_ISSUE_RECEIPT_DOMAIN,
    policy_root: merkle.root,
    blinded_sha256: blindedSha256,
    blind_signature_sha256: blindSigSha256,
    from: step.from,
    to: step.to,
    action,
    proof: buildQuotientMerkleProof(merkle, step.from),
  };
  const receiptSig = await signEcdsaReceipt(authority, HTTPC_ISSUE_RECEIPT_DOMAIN, receiptBody);
  const receipt: HttpcQuotientTransitionReceipt = {
    body: receiptBody,
    signature: receiptSig,
  };

  return httpcJson(
    request,
    env,
    {
      blindSignature,
      expires: Math.floor(now / 1000) + 120,
      receipt,
    },
    200
  );
}

export async function handleHttpcExec(
  request: Request,
  env: Env,
  deps: HttpcAirgapDeps = {}
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return handleHttpcCorsPreflight(request, env);
  }
  if (!isAllowedHttpcOrigin(request.headers.get('origin'), request.url, env)) {
    return new Response('Forbidden origin', {
      status: 403,
      headers: { 'cache-control': 'no-store' },
    });
  }
  if (request.method !== 'POST') {
    return httpcJson(request, env, { code: 'HTTPC_INVALID_REQUEST', error: 'method not allowed.' }, 405);
  }

  const nowMs = deps.now ? deps.now() : Date.now();
  const nowSec = Math.floor(nowMs / 1000);
  const session = await getAuthenticatedSession(request, env, nowMs);
  if (!session) {
    return buildAirgapAuthRequiredResponse(request, env);
  }

  let body: {
    intent?: HttpcShellIntent;
    operation?: string;
    ticket?: HttpcUnblindedTicket;
  };
  try {
    body = (await request.json()) as {
      intent?: HttpcShellIntent;
      operation?: string;
      ticket?: HttpcUnblindedTicket;
    };
  } catch {
    return httpcJson(request, env, { code: 'HTTPC_INVALID_REQUEST', error: 'invalid JSON body.' }, 400);
  }

  const [authority, merkle] = await Promise.all([
    getAuthorityRuntime(env),
    getQuotientMerkleTree(),
  ]);

  // 1. Independently decode binary operation bytes (ONLY decoded bytes drive routing!)
  let opBytes: Uint8Array;
  let effect: { method: HttpcShellMethod; url: string };
  try {
    if (typeof body.operation !== 'string') {
      throw new HttpcAirgapError('HTTPC_SEAM_REJECTED', 'missing binary operation.', 400);
    }
    opBytes = base64UrlToBytes(body.operation);
    effect = decodeShellOperation(opBytes);
  } catch (err) {
    return httpcJson(
      request,
      env,
      {
        code: 'HTTPC_SEAM_REJECTED',
        error: err instanceof Error ? err.message : 'binary operation decode rejected.',
      },
      400
    );
  }

  // 2. Independently compute operation_sha256 and Hilbert-ring mirror_sha256 commitment
  const [operationSha256, mirrorSha256] = await Promise.all([
    sha256HexBytes(opBytes),
    computeMirrorCommitmentSha256(opBytes),
  ]);

  const expectedIntent: HttpcShellIntent = {
    schema: HTTPC_SHELL_SCHEMA,
    audience: HTTPC_SHELL_AUDIENCE,
    epoch: authority.epoch,
    scope: HTTPC_SHELL_SCOPE,
    method: effect.method,
    url: effect.url,
    operation_sha256: operationSha256,
    mirror_sha256: mirrorSha256,
  };

  let canonicalIncomingIntent = '';
  const canonicalExpectedIntent = canonicalJson(expectedIntent);
  try {
    canonicalIncomingIntent = canonicalJson(body.intent);
  } catch {
    return httpcJson(
      request,
      env,
      { code: 'HTTPC_SEAM_REJECTED', error: 'non-canonical intent object.' },
      400
    );
  }

  if (canonicalIncomingIntent !== canonicalExpectedIntent) {
    return httpcJson(
      request,
      env,
      {
        code: 'HTTPC_SEAM_REJECTED',
        error: 'declared intent disagrees with independent binary decoder or mirror commitment.',
      },
      400
    );
  }
  const intentSha256 = await sha256HexString(canonicalExpectedIntent);

  // 3. Verify unblinded single-use RSA credential
  const ticket = body.ticket;
  if (
    !ticket ||
    !ticket.payload ||
    typeof ticket.signature !== 'string' ||
    ticket.payload.domain !== HTTPC_TICKET_DOMAIN ||
    ticket.payload.audience !== HTTPC_SHELL_AUDIENCE ||
    ticket.payload.epoch !== authority.epoch ||
    ticket.payload.scope !== HTTPC_SHELL_SCOPE ||
    ticket.payload.intent_sha256 !== intentSha256 ||
    typeof ticket.payload.nonce !== 'string' ||
    !/^[a-f0-9]{64}$/.test(ticket.payload.nonce) ||
    !Number.isSafeInteger(ticket.payload.expires) ||
    ticket.payload.expires <= nowSec ||
    ticket.payload.expires > nowSec + 300
  ) {
    return httpcJson(
      request,
      env,
      { code: 'HTTPC_SEAM_REJECTED', error: 'blind credential context or expiry rejected.' },
      403
    );
  }

  const ticketSigOk = await verifyBlindRsaSignature(
    authority.rsaPublicKey,
    ticket.payload,
    ticket.signature
  );
  if (!ticketSigOk) {
    return httpcJson(
      request,
      env,
      { code: 'HTTPC_SEAM_REJECTED', error: 'blind credential RSA signature verification failed.' },
      403
    );
  }

  // 4. Atomically consume single-use nonce (reject replay)
  const claimed = await claimTicketNonce(
    env,
    authority.epoch,
    ticket.payload.nonce,
    ticket.payload.expires,
    nowMs
  );
  if (!claimed) {
    return httpcJson(
      request,
      env,
      { code: 'HTTPC_TICKET_REPLAY', error: 'single-use httpc credential replay rejected.' },
      409
    );
  }

  // 5. SSRF / RFC1918 / loopback / metadata / Cloudflare IP validation via ipFilter.ts
  const fetchFn = deps.fetchFn ?? fetch.bind(globalThis);
  const dohFetchFn = deps.dohFetchFn ?? deps.fetchFn ?? fetch.bind(globalThis);

  const initialParsed = new URL(effect.url);
  const initialPort = parseUrlPort(initialParsed);
  const initialValidation = await validateAndResolveTarget(
    initialParsed.hostname,
    initialPort,
    dohFetchFn
  );
  if (!initialValidation.ok) {
    await logHttpcConnection(
      env.DB,
      session,
      initialParsed.hostname,
      null,
      initialPort,
      false,
      `httpc_ssrf:${initialValidation.reason}`
    );
    return httpcJson(
      request,
      env,
      {
        code: 'HTTPC_SSRF_BLOCKED',
        error: `Outbound target blocked by airgap IP policy (${initialValidation.reason}).`,
        detail: initialValidation.reason,
      },
      403
    );
  }

  // 6. Per-account concurrency / hourly / daily byte limiter
  let acquiredLimiter: DurableObjectStub | null = null;
  if (hasUsableLimiter(env)) {
    const limiterId = env.RELAY_LIMITER.idFromName(session.accountId);
    const stub = env.RELAY_LIMITER.get(limiterId);
    const acq = await stub.fetch('https://limiter/acquire', { method: 'POST' });
    if (!acq.ok) {
      const errInfo = (await acq.json().catch(() => ({}))) as { reason?: string };
      await logHttpcConnection(
        env.DB,
        session,
        initialValidation.hostname,
        initialValidation.resolvedIp,
        initialValidation.port,
        false,
        errInfo.reason || 'rate_limited'
      );
      return httpcJson(
        request,
        env,
        {
          code: 'HTTPC_RATE_LIMITED',
          error: `Per-account egress quota reached (${errInfo.reason || 'rate_limited'}).`,
        },
        429
      );
    }
    acquiredLimiter = stub;
  }

  // 7. Execute outbound GET/HEAD with strict re-validated redirect hops (zero redirect-to-SSRF)
  const maxResponseBytes =
    Number(env.HTTPC_MAX_RESPONSE_BYTES) || HTTPC_DEFAULT_MAX_RESPONSE_BYTES;
  let currentUrl = effect.url;
  let resolvedIp = initialValidation.resolvedIp;
  let finalHost = initialValidation.hostname;
  let finalPort = initialValidation.port;
  let transferredBytes = 0;

  try {
    let upstream: Response | null = null;
    for (let hop = 0; hop <= HTTPC_MAX_REDIRECT_HOPS; hop++) {
      const resp = await fetchFn(currentUrl, {
        method: effect.method,
        redirect: 'manual',
        headers: {
          'user-agent': 'aquarius-httpc-airgap/1.0',
          accept: '*/*',
        },
        signal: AbortSignal.timeout(HTTPC_UPSTREAM_TIMEOUT_MS),
      });

      const isRedirect =
        resp.status === 301 ||
        resp.status === 302 ||
        resp.status === 303 ||
        resp.status === 307 ||
        resp.status === 308;
      const location = resp.headers.get('location');
      if (isRedirect && location && hop < HTTPC_MAX_REDIRECT_HOPS) {
        let nextUrl: string;
        try {
          nextUrl = normalizeShellUrl(new URL(location, currentUrl).toString());
        } catch {
          await logHttpcConnection(
            env.DB,
            session,
            finalHost,
            resolvedIp,
            finalPort,
            false,
            'httpc_invalid_redirect'
          );
          return httpcJson(
            request,
            env,
            { code: 'HTTPC_SSRF_BLOCKED', error: 'Upstream redirect URL failed airgap validation.' },
            403
          );
        }
        const nextParsed = new URL(nextUrl);
        const nextPort = parseUrlPort(nextParsed);
        const nextValidation = await validateAndResolveTarget(
          nextParsed.hostname,
          nextPort,
          dohFetchFn
        );
        if (!nextValidation.ok) {
          await logHttpcConnection(
            env.DB,
            session,
            nextParsed.hostname,
            null,
            nextPort,
            false,
            `httpc_redirect_ssrf:${nextValidation.reason}`
          );
          return httpcJson(
            request,
            env,
            {
              code: 'HTTPC_SSRF_BLOCKED',
              error: `Redirect target blocked by airgap IP policy (${nextValidation.reason}).`,
              detail: nextValidation.reason,
            },
            403
          );
        }
        currentUrl = nextUrl;
        resolvedIp = nextValidation.resolvedIp;
        finalHost = nextValidation.hostname;
        finalPort = nextValidation.port;
        continue;
      }

      upstream = resp;
      break;
    }

    if (!upstream) {
      return httpcJson(
        request,
        env,
        { code: 'HTTPC_UPSTREAM_FAILED', error: 'Upstream request did not produce a response.' },
        502
      );
    }

    const { bytes: bodyBytes, truncated } =
      effect.method === 'HEAD'
        ? { bytes: new Uint8Array(0), truncated: false }
        : await readBoundedResponseBody(upstream, maxResponseBytes);

    transferredBytes = bodyBytes.byteLength;
    const safeHeaders: Record<string, string> = {};
    for (const key of SAFE_RESPONSE_HEADERS) {
      const val = upstream.headers.get(key);
      if (val !== null) {
        safeHeaders[key] = val;
      }
    }
    const contentType = safeHeaders['content-type'] || 'application/octet-stream';
    const bodySha256 = await sha256HexBytes(bodyBytes);
    const contentCommitmentSha256 = await sha256HexString(
      canonicalJson({
        body_sha256: bodySha256,
        byte_length: bodyBytes.byteLength,
        content_type: contentType,
        final_url: currentUrl,
        method: effect.method,
        status: upstream.status,
        url: effect.url,
      })
    );

    const proofBody: HttpcContentProofBody = {
      schema: HTTPC_PROOF_SCHEMA,
      audience: HTTPC_SHELL_AUDIENCE,
      epoch: authority.epoch,
      scope: HTTPC_SHELL_SCOPE,
      issued_at: nowSec,
      intent_sha256: intentSha256,
      operation_sha256: operationSha256,
      mirror_sha256: mirrorSha256,
      ticket_nonce: ticket.payload.nonce,
      quotient_policy_root: merkle.root,
      method: effect.method,
      url: effect.url,
      final_url: currentUrl,
      resolved_ip: resolvedIp,
      status: upstream.status,
      content_type: contentType,
      byte_length: bodyBytes.byteLength,
      body_sha256: bodySha256,
      content_commitment_sha256: contentCommitmentSha256,
    };
    const proofSignature = await signEcdsaReceipt(authority, HTTPC_PROOF_SCHEMA, proofBody);
    const proof: HttpcContentProof = {
      body: proofBody,
      signature: proofSignature,
    };

    await logHttpcConnection(
      env.DB,
      session,
      finalHost,
      resolvedIp,
      finalPort,
      true,
      null,
      bodyBytes.byteLength,
      opBytes.byteLength
    );

    return httpcJson(
      request,
      env,
      {
        ok: upstream.ok,
        status: upstream.status,
        statusText: upstream.statusText || '',
        method: effect.method,
        url: effect.url,
        finalUrl: currentUrl,
        contentType,
        headers: safeHeaders,
        bodyBase64Url: bodyBytes.byteLength > 0 ? bytesToBase64Url(bodyBytes) : '',
        byteLength: bodyBytes.byteLength,
        truncated,
        proof,
      },
      200
    );
  } catch (err) {
    await logHttpcConnection(
      env.DB,
      session,
      finalHost,
      resolvedIp,
      finalPort,
      false,
      'httpc_upstream_error'
    );
    return httpcJson(
      request,
      env,
      {
        code: 'HTTPC_UPSTREAM_FAILED',
        error: err instanceof Error ? err.message : 'upstream fetch failed.',
      },
      502
    );
  } finally {
    if (acquiredLimiter) {
      await acquiredLimiter
        .fetch('https://limiter/release', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ bytes: transferredBytes }),
        })
        .catch(() => {});
    }
  }
}

export async function handleHttpcShellRoute(
  request: Request,
  env: Env,
  deps: HttpcAirgapDeps = {}
): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return handleHttpcCorsPreflight(request, env);
  }
  if (!isAllowedHttpcOrigin(request.headers.get('origin'), request.url, env)) {
    return new Response('Forbidden origin', {
      status: 403,
      headers: { 'cache-control': 'no-store' },
    });
  }

  const url = new URL(request.url);
  const sub = url.pathname.replace(/^\/httpc-shell\/?/, '');

  if (sub === 'config') return handleHttpcConfig(request, env, deps);
  if (sub === 'issue') return handleHttpcIssue(request, env, deps);
  if (sub === 'exec') return handleHttpcExec(request, env, deps);

  // Every other /httpc-shell/* request still fails closed with 401 HTTPC_AIRGAP_AUTH_REQUIRED if unauthenticated
  const now = deps.now ? deps.now() : Date.now();
  const session = await getAuthenticatedSession(request, env, now);
  if (!session) {
    return buildAirgapAuthRequiredResponse(request, env);
  }

  if (sub === '' || sub === 'status') {
    const [authority, merkle] = await Promise.all([
      getAuthorityRuntime(env),
      getQuotientMerkleTree(),
    ]);
    return httpcJson(
      request,
      env,
      {
        ok: true,
        airgapMode: 'httpc-authenticated',
        email: session.email,
        audience: HTTPC_SHELL_AUDIENCE,
        epoch: authority.epoch,
        scope: HTTPC_SHELL_SCOPE,
        policyRoot: merkle.root,
        endpoints: {
          config: '/api/httpc/config',
          issue: '/api/httpc/issue',
          exec: '/api/httpc/exec',
        },
      },
      200
    );
  }

  return httpcJson(request, env, { code: 'HTTPC_INVALID_REQUEST', error: 'unknown httpc-shell route.' }, 404);
}
