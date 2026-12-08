import type { Env } from './env';

interface LimiterState {
  hourStart: number;
  hourConns: number;
  dayStart: number;
  dayBytes: number;
}

export interface StoredHttpcAuthority {
  epoch: string;
  rsaPrivateJwk: JsonWebKey;
  rsaPublicJwk: { n: string; e: string };
  ecdsaPrivateJwk: JsonWebKey;
  ecdsaPublicJwk: JsonWebKey;
  createdAt: number;
}

interface StoredHolderQuotient {
  windowStart: number;
  quotientClass: number;
  seenBlinded: string[];
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_MAX_CONCURRENT = 8;
const DEFAULT_MAX_CONNS_PER_HOUR = 120;
const DEFAULT_MAX_BYTES_PER_DAY = 50 * 1024 * 1024; // 50 MiB
const NONCE_MAX_ENTRIES = 2048;
const QUOTIENT_LIMIT = 64;
const QUOTIENT_MASKS = 16;

function projectMinimalQuotient(phase: number, quota: number, mask: number): number {
  if (phase === 3) return 0;
  if (quota === 0 || mask === 0) return 1 + phase;
  return 4 + (phase * QUOTIENT_LIMIT + (quota - 1)) * (QUOTIENT_MASKS - 1) + (mask - 1);
}

function stepMinimalQuotientClass(
  qClass: number,
  action: number
): { decision: number; to: number } | null {
  if (!Number.isInteger(qClass) || qClass < 0 || qClass >= 4 + 3 * QUOTIENT_LIMIT * (QUOTIENT_MASKS - 1)) {
    return null;
  }
  let p = 0;
  let q = 0;
  let m = 0;
  if (qClass === 0) {
    p = 3;
  } else if (qClass <= 3) {
    p = qClass - 1;
    q = 0;
    m = 0;
  } else {
    const idx = qClass - 4;
    m = (idx % (QUOTIENT_MASKS - 1)) + 1;
    const rem = Math.floor(idx / (QUOTIENT_MASKS - 1));
    q = (rem % QUOTIENT_LIMIT) + 1;
    p = Math.floor(rem / QUOTIENT_LIMIT);
  }
  let out = 0;
  if (action === 0 && p === 0) {
    p = 1;
    out = 2;
  } else if (action === 1 && p === 1) {
    p = 2;
    out = 2;
  } else if (action === 2 && p === 2) {
    p = 1;
    out = 2;
  } else if (action === 3 && p !== 3) {
    p = 3;
    out = 2;
  } else if (action >= 4 && action < 8 && p === 1 && q > 0 && (m & (1 << (action - 4))) !== 0) {
    q -= 1;
    out = 2;
  }
  return { decision: out, to: projectMinimalQuotient(p, q, m) };
}

/**
 * Durable Object enforcing:
 * - Per-account relay/egress limits (concurrent, hourly, daily bytes)
 * - Persistent per-epoch `httpc` blind RSA + ECDSA P-256 authority keys
 * - Atomic single-use `httpc` ticket nonce consumption (replay prevention)
 * - Persistent per-account conjugate quotient state coordinate + blinded replay tracking
 */
export class RelayAccountLimiter {
  private state: DurableObjectState;
  private env: Env;
  private activeConns = 0;
  private loaded: LimiterState | null = null;
  private authority: StoredHttpcAuthority | null = null;
  private spentNonces: Map<string, number> | null = null;
  private holderQuotient: StoredHolderQuotient | null = null;

  constructor(state: DurableObjectState, env: Env) {
    this.state = state;
    this.env = env;
  }

  private getLimits() {
    const maxConcurrent = Number(this.env.RELAY_MAX_CONCURRENT_CONNS) || DEFAULT_MAX_CONCURRENT;
    const maxConnsPerHour = Number(this.env.RELAY_MAX_CONNS_PER_HOUR) || DEFAULT_MAX_CONNS_PER_HOUR;
    const maxBytesPerDay = Number(this.env.RELAY_MAX_BYTES_PER_DAY) || DEFAULT_MAX_BYTES_PER_DAY;
    return { maxConcurrent, maxConnsPerHour, maxBytesPerDay };
  }

  private async loadState(now: number): Promise<LimiterState> {
    if (!this.loaded) {
      const stored = await this.state.storage.get<LimiterState>('quota');
      this.loaded = stored ?? {
        hourStart: now,
        hourConns: 0,
        dayStart: now,
        dayBytes: 0,
      };
    }
    if (now - this.loaded.hourStart >= HOUR_MS) {
      this.loaded.hourStart = now;
      this.loaded.hourConns = 0;
    }
    if (now - this.loaded.dayStart >= DAY_MS) {
      this.loaded.dayStart = now;
      this.loaded.dayBytes = 0;
    }
    return this.loaded;
  }

  private async saveState(s: LimiterState): Promise<void> {
    this.loaded = s;
    await this.state.storage.put('quota', s);
  }

  private async loadOrCreateAuthority(epoch: string, now: number): Promise<StoredHttpcAuthority> {
    if (!this.authority) {
      const stored = await this.state.storage.get<StoredHttpcAuthority>('httpc_authority_v1');
      if (stored && stored.epoch === epoch && stored.rsaPrivateJwk?.n && stored.ecdsaPrivateJwk?.d) {
        this.authority = stored;
      }
    }
    if (this.authority && this.authority.epoch === epoch) {
      return this.authority;
    }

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

    const fresh: StoredHttpcAuthority = {
      epoch,
      rsaPrivateJwk,
      rsaPublicJwk: {
        n: String(rsaPrivateJwk.n || ''),
        e: String(rsaPrivateJwk.e || ''),
      },
      ecdsaPrivateJwk,
      ecdsaPublicJwk,
      createdAt: now,
    };
    this.authority = fresh;
    await this.state.storage.put('httpc_authority_v1', fresh);
    return fresh;
  }

  private async claimNonce(nonce: string, expiresAtSec: number, nowMs: number): Promise<boolean> {
    if (!this.spentNonces) {
      const stored = await this.state.storage.get<Record<string, number>>('httpc_nonces_v1');
      this.spentNonces = new Map(Object.entries(stored || {}));
    }
    const nowSec = Math.floor(nowMs / 1000);
    for (const [k, exp] of this.spentNonces.entries()) {
      if (exp <= nowSec) {
        this.spentNonces.delete(k);
      }
    }
    if (this.spentNonces.has(nonce)) {
      return false;
    }
    if (this.spentNonces.size >= NONCE_MAX_ENTRIES) {
      const oldest = this.spentNonces.keys().next().value;
      if (oldest) this.spentNonces.delete(oldest);
    }
    this.spentNonces.set(nonce, Math.max(expiresAtSec, nowSec + 180));
    await this.state.storage.put('httpc_nonces_v1', Object.fromEntries(this.spentNonces));
    return true;
  }

  private async stepHolderQuotient(
    initialClass: number,
    blindedSha256: string,
    nextClassFor: (from: number) => { decision: number; to: number } | null,
    nowMs: number
  ): Promise<
    | { ok: true; from: number; to: number }
    | { ok: false; code: 'HTTPC_TICKET_REPLAY' | 'HTTPC_QUOTIENT_DENIED'; status: number }
  > {
    if (!this.holderQuotient) {
      const stored = await this.state.storage.get<StoredHolderQuotient>('httpc_quotient_v1');
      this.holderQuotient = stored ?? {
        windowStart: nowMs,
        quotientClass: initialClass,
        seenBlinded: [],
      };
    }
    if (nowMs - this.holderQuotient.windowStart >= HOUR_MS) {
      this.holderQuotient = {
        windowStart: nowMs,
        quotientClass: initialClass,
        seenBlinded: [],
      };
    }
    if (this.holderQuotient.seenBlinded.includes(blindedSha256)) {
      return { ok: false, code: 'HTTPC_TICKET_REPLAY', status: 409 };
    }
    const from = this.holderQuotient.quotientClass;
    const step = nextClassFor(from);
    if (!step || step.decision !== 2) {
      return { ok: false, code: 'HTTPC_QUOTIENT_DENIED', status: 429 };
    }
    this.holderQuotient.quotientClass = step.to;
    this.holderQuotient.seenBlinded.push(blindedSha256);
    if (this.holderQuotient.seenBlinded.length > 128) {
      this.holderQuotient.seenBlinded = this.holderQuotient.seenBlinded.slice(-128);
    }
    await this.state.storage.put('httpc_quotient_v1', this.holderQuotient);
    return { ok: true, from, to: step.to };
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const now = Date.now();
    const { maxConcurrent, maxConnsPerHour, maxBytesPerDay } = this.getLimits();
    const s = await this.loadState(now);

    if (url.pathname === '/acquire' && request.method === 'POST') {
      if (this.activeConns >= maxConcurrent) {
        return Response.json(
          { allowed: false, reason: 'max_concurrent_connections' },
          { status: 429 }
        );
      }
      if (s.hourConns >= maxConnsPerHour) {
        return Response.json(
          { allowed: false, reason: 'max_hourly_connections' },
          { status: 429 }
        );
      }
      if (s.dayBytes >= maxBytesPerDay) {
        return Response.json({ allowed: false, reason: 'max_daily_bytes' }, { status: 429 });
      }
      this.activeConns++;
      s.hourConns++;
      await this.saveState(s);
      return Response.json({
        allowed: true,
        activeConns: this.activeConns,
        remainingBytes: Math.max(0, maxBytesPerDay - s.dayBytes),
      });
    }

    if (url.pathname === '/usage' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as { bytes?: number };
      const delta = Math.max(0, Math.floor(Number(body.bytes) || 0));
      s.dayBytes += delta;
      await this.saveState(s);
      if (s.dayBytes > maxBytesPerDay) {
        return Response.json(
          { allowed: false, reason: 'max_daily_bytes', dayBytes: s.dayBytes },
          { status: 429 }
        );
      }
      return Response.json({
        allowed: true,
        dayBytes: s.dayBytes,
        remainingBytes: maxBytesPerDay - s.dayBytes,
      });
    }

    if (url.pathname === '/release' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as { bytes?: number };
      const delta = Math.max(0, Math.floor(Number(body.bytes) || 0));
      if (this.activeConns > 0) this.activeConns--;
      if (delta > 0) {
        s.dayBytes += delta;
        await this.saveState(s);
      }
      return Response.json({ ok: true, activeConns: this.activeConns, dayBytes: s.dayBytes });
    }

    if (url.pathname === '/status' && request.method === 'GET') {
      return Response.json({
        activeConns: this.activeConns,
        hourConns: s.hourConns,
        dayBytes: s.dayBytes,
        limits: { maxConcurrent, maxConnsPerHour, maxBytesPerDay },
      });
    }

    if (url.pathname === '/httpc/authority' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as { epoch?: string };
      const epoch = typeof body.epoch === 'string' && body.epoch ? body.epoch : '2026-12';
      const auth = await this.loadOrCreateAuthority(epoch, now);
      return Response.json(auth);
    }

    if (url.pathname === '/httpc/nonce' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        nonce?: string;
        expires?: number;
      };
      if (typeof body.nonce !== 'string' || !/^[a-f0-9]{64}$/.test(body.nonce)) {
        return Response.json({ claimed: false, code: 'HTTPC_SEAM_REJECTED' }, { status: 400 });
      }
      const claimed = await this.claimNonce(body.nonce, Number(body.expires) || 0, now);
      if (!claimed) {
        return Response.json({ claimed: false, code: 'HTTPC_TICKET_REPLAY' }, { status: 409 });
      }
      return Response.json({ claimed: true });
    }

    if (url.pathname === '/httpc/quotient' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        initialClass?: number;
        blindedSha256?: string;
        action?: number;
      };
      const initialClass = Number(body.initialClass);
      const blindedSha256 = typeof body.blindedSha256 === 'string' ? body.blindedSha256 : '';
      const action = Number(body.action);
      if (
        !Number.isInteger(initialClass) ||
        !/^[a-f0-9]{64}$/.test(blindedSha256) ||
        !Number.isInteger(action) ||
        action < 0 ||
        action > 7
      ) {
        return Response.json({ ok: false, code: 'HTTPC_SEAM_REJECTED' }, { status: 400 });
      }
      const res = await this.stepHolderQuotient(
        initialClass,
        blindedSha256,
        (from) => stepMinimalQuotientClass(from, action),
        now
      );
      return Response.json(res, { status: res.ok ? 200 : res.status });
    }

    return new Response('Not found', { status: 404 });
  }
}
