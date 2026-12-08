import signinMd from '../../copy/signin.md';
import { parseStructuredCopy } from '../shared/copyParser';
import {
  DEFAULT_ACCOUNT_ORIGIN,
  DEFAULT_COOKIE_DOMAIN,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  SESSION_TTL_SECONDS,
  SIGNIN_TOKEN_TTL_MS,
  type Env,
} from './env';
import { generateAccountId, generateRandomToken, sha256Hex } from './crypto';
import { createEmailSender, type EmailSender } from './email';
import { defaultTurnstileVerifier, type TurnstileVerifier } from './turnstile';
import { renderAuthErrorPage, renderErrorPage } from './pages';

export interface SessionInfo {
  sessionHash: string;
  accountId: string;
  email: string;
  expiresAt: number;
}

export interface AuthDeps {
  emailSender?: EmailSender;
  verifyTurnstile?: TurnstileVerifier;
  now?: () => number;
  defaultRedirect?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SIGNIN_COPY = parseStructuredCopy(signinMd);

export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const DAILY_MAIL_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
export const RATE_LIMIT_PER_IP = 10;
export const RATE_LIMIT_PER_EMAIL = 5;
export const DEFAULT_MAX_EMAILS_PER_DAY = 95; // stay below Resend's 100/day limit

export function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  if (email.length < 3 || email.length > 254 || !EMAIL_RE.test(email)) {
    return null;
  }
  return email;
}

/**
 * Accept only aquariuslab.org hosts in `next` redirects (https://aquariuslab.org or https://*.aquariuslab.org).
 * In local dev/test mode (DEV_AUTH_ECHO=1), localhost / 127.0.0.1 over http is also accepted.
 */
export function sanitizeNextUrl(rawNext: string | null | undefined, env?: Env): string | null {
  if (!rawNext) return null;
  const trimmed = rawNext.trim();
  if (!trimmed || trimmed.length > 2048) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  // Reject userinfo tricks (e.g. https://aquariuslab.org@evil.com)
  if (parsed.username || parsed.password) {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol === 'https:' && (host === 'aquariuslab.org' || host.endsWith('.aquariuslab.org'))) {
    return parsed.toString();
  }

  if (
    String(env?.DEV_AUTH_ECHO) === '1' &&
    (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
    (host === '127.0.0.1' || host === 'localhost')
  ) {
    return parsed.toString();
  }

  return null;
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return '127.0.0.1';
}

export function parseCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export function buildSessionCookie(token: string, env: Env, maxAgeSeconds = SESSION_TTL_SECONDS): string {
  const secure = env.COOKIE_SECURE !== 'false';
  const domain = env.COOKIE_DOMAIN !== undefined ? env.COOKIE_DOMAIN : DEFAULT_COOKIE_DOMAIN;
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (secure) {
    parts.push('Secure');
  }
  if (domain) {
    parts.push(`Domain=${domain}`);
  }
  return parts.join('; ');
}

export function buildClearSessionCookie(env: Env): string {
  return buildSessionCookie('', env, 0);
}

async function checkAndIncrementRateLimit(
  db: D1Database,
  bucketKey: string,
  limit: number,
  windowMs: number,
  nowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const existing = await db
    .prepare('SELECT count, window_start FROM rate_limits WHERE bucket_key = ?')
    .bind(bucketKey)
    .first<{ count: number; window_start: number }>();

  if (!existing || nowMs - existing.window_start >= windowMs) {
    await db
      .prepare(
        'INSERT INTO rate_limits (bucket_key, count, window_start) VALUES (?, 1, ?) ON CONFLICT(bucket_key) DO UPDATE SET count = 1, window_start = excluded.window_start'
      )
      .bind(bucketKey, nowMs)
      .run();
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.window_start + windowMs - nowMs) / 1000));
    return { allowed: false, retryAfterSec };
  }

  await db
    .prepare('UPDATE rate_limits SET count = count + 1 WHERE bucket_key = ?')
    .bind(bucketKey)
    .run();
  return { allowed: true, retryAfterSec: 0 };
}

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function handleSignIn(
  request: Request,
  env: Env,
  deps: AuthDeps = {}
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'method not allowed.' }, 405);
  }

  const now = deps.now ? deps.now() : Date.now();
  const emailSender = deps.emailSender ?? createEmailSender(env);
  const verifyTurnstile = deps.verifyTurnstile ?? defaultTurnstileVerifier;

  let rawEmail = '';
  let turnstileToken = '';
  let rawNext = new URL(request.url).searchParams.get('next') || '';
  const contentType = request.headers.get('content-type') || '';
  try {
    if (contentType.includes('application/json')) {
      const payload = (await request.json()) as {
        email?: unknown;
        turnstileToken?: unknown;
        'cf-turnstile-response'?: unknown;
        next?: unknown;
      };
      rawEmail = typeof payload.email === 'string' ? payload.email : '';
      turnstileToken =
        typeof payload.turnstileToken === 'string'
          ? payload.turnstileToken
          : typeof payload['cf-turnstile-response'] === 'string'
            ? payload['cf-turnstile-response']
            : '';
      if (typeof payload.next === 'string' && payload.next) {
        rawNext = payload.next;
      }
    } else {
      const form = await request.formData();
      rawEmail = String(form.get('email') ?? '');
      turnstileToken = String(form.get('cf-turnstile-response') ?? form.get('turnstileToken') ?? '');
      const formNext = form.get('next');
      if (typeof formNext === 'string' && formNext) {
        rawNext = formNext;
      }
    }
  } catch {
    return jsonResponse({ error: 'invalid request body.' }, 400);
  }

  const email = normalizeEmail(rawEmail);
  if (!email) {
    return jsonResponse(
      { error: SIGNIN_COPY.fields['Invalid email'] || 'enter a valid email address.' },
      400
    );
  }

  const nextUrl = sanitizeNextUrl(rawNext, env);
  const clientIp = getClientIp(request);

  // Per-IP rate limit
  const ipLimit = await checkAndIncrementRateLimit(
    env.DB,
    `signin:ip:${clientIp}`,
    RATE_LIMIT_PER_IP,
    RATE_LIMIT_WINDOW_MS,
    now
  );
  if (!ipLimit.allowed) {
    return jsonResponse(
      {
        error:
          SIGNIN_COPY.fields['Rate limited IP'] ||
          'too many sign-in requests from this network. wait and try again.',
      },
      429,
      { 'retry-after': String(ipLimit.retryAfterSec) }
    );
  }

  // Per-email rate limit
  const emailLimit = await checkAndIncrementRateLimit(
    env.DB,
    `signin:email:${email}`,
    RATE_LIMIT_PER_EMAIL,
    RATE_LIMIT_WINDOW_MS,
    now
  );
  if (!emailLimit.allowed) {
    return jsonResponse(
      {
        error:
          SIGNIN_COPY.fields['Rate limited email'] ||
          'too many sign-in requests for this email address. wait and try again.',
      },
      429,
      { 'retry-after': String(emailLimit.retryAfterSec) }
    );
  }

  // Turnstile verification before consuming daily mail budget
  const turnstile = await verifyTurnstile(turnstileToken, clientIp, env);
  if (!turnstile.ok) {
    return jsonResponse({ error: turnstile.error || 'verification failed.' }, 403);
  }

  // Global daily mail cap (keeps outbound Resend mail under 100/day)
  const dailyCap = Number(env.MAX_EMAILS_PER_DAY) || DEFAULT_MAX_EMAILS_PER_DAY;
  const dayBucket = `signin:day:${new Date(now).toISOString().slice(0, 10)}`;
  const dailyLimit = await checkAndIncrementRateLimit(
    env.DB,
    dayBucket,
    dailyCap,
    DAILY_MAIL_WINDOW_MS,
    now
  );
  if (!dailyLimit.allowed) {
    return jsonResponse(
      {
        error:
          SIGNIN_COPY.fields['Rate limited daily'] ||
          'daily sign-in email limit reached. try again tomorrow.',
      },
      429,
      { 'retry-after': String(dailyLimit.retryAfterSec) }
    );
  }

  // Issue 32-byte random token; store only its SHA-256 hash
  const rawToken = generateRandomToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = now + SIGNIN_TOKEN_TTL_MS;

  await env.DB.prepare(
    'INSERT INTO signin_tokens (token_hash, email, next_url, created_at, expires_at, used_at, request_ip) VALUES (?, ?, ?, ?, ?, NULL, ?)'
  )
    .bind(tokenHash, email, nextUrl, now, expiresAt, clientIp)
    .run();

  const origin = (env.ACCOUNT_ORIGIN || env.APP_ORIGIN || DEFAULT_ACCOUNT_ORIGIN).replace(/\/$/, '');
  const magicUrl = `${origin}/auth?token=${encodeURIComponent(rawToken)}`;

  try {
    await emailSender.sendMagicLink({
      to: email,
      url: magicUrl,
      expiresAt: new Date(expiresAt),
    });
  } catch (err) {
    console.error('[auth] sendMagicLink failed:', err instanceof Error ? err.message : String(err));
    return jsonResponse(
      { error: 'could not deliver the sign-in email right now. check the address and try again.' },
      502
    );
  }

  const fromAddr = env.EMAIL_FROM || 'signin@aquariuslab.org';
  const responseBody: Record<string, unknown> = {
    ok: true,
    email,
    from: fromAddr,
    expiresInMinutes: Math.round(SIGNIN_TOKEN_TTL_MS / 60000),
    message:
      SIGNIN_COPY.fields['Sent'] ||
      'sign-in link sent. it expires in 15 minutes.',
  };
  if (String(env.DEV_AUTH_ECHO) === '1') {
    responseBody.devAuthUrl = magicUrl;
  }

  return jsonResponse(responseBody, 200);
}

export async function handleAuthCallback(
  request: Request,
  env: Env,
  deps: AuthDeps = {}
): Promise<Response> {
  if (request.method !== 'GET') {
    return renderErrorPage({
      sectionTitle: 'method not allowed',
      heading: 'method not allowed',
      message: 'this endpoint accepts GET.',
      status: 405,
      currentSite: 'account',
      actionHref: '/signin',
      actionLabel: 'go to sign in',
    });
  }

  const now = deps.now ? deps.now() : Date.now();
  const url = new URL(request.url);
  const rawToken = (url.searchParams.get('token') || '').trim();
  if (!/^[0-9a-f]{64}$/i.test(rawToken)) {
    return renderAuthErrorPage(
      SIGNIN_COPY.fields['Link malformed'] || 'this sign-in link is invalid or incomplete.',
      400
    );
  }

  const tokenHash = await sha256Hex(rawToken);

  // Atomically consume the token only if unused and unexpired
  const consumed = await env.DB.prepare(
    'UPDATE signin_tokens SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at > ? RETURNING email, next_url'
  )
    .bind(now, tokenHash, now)
    .first<{ email: string; next_url: string | null }>();

  if (!consumed) {
    return renderAuthErrorPage(
      SIGNIN_COPY.fields['Link expired'] || 'this sign-in link has expired or been used.',
      400
    );
  }

  const email = consumed.email;
  const clientIp = getClientIp(request);

  // Ensure account exists and update last_signin_at
  const account = await env.DB.prepare('SELECT id FROM accounts WHERE email = ?')
    .bind(email)
    .first<{ id: string }>();

  let accountId: string;
  if (!account) {
    accountId = generateAccountId();
    await env.DB.prepare(
      'INSERT INTO accounts (id, email, created_at, last_signin_at) VALUES (?, ?, ?, ?)'
    )
      .bind(accountId, email, now, now)
      .run();
  } else {
    accountId = account.id;
    await env.DB.prepare('UPDATE accounts SET last_signin_at = ? WHERE id = ?')
      .bind(now, accountId)
      .run();
  }

  await env.DB.prepare(
    'INSERT INTO signin_events (account_id, email, signed_in_at, client_ip) VALUES (?, ?, ?, ?)'
  )
    .bind(accountId, email, now, clientIp)
    .run();

  // Create 30-day session (store only hash in D1)
  const rawSession = generateRandomToken(32);
  const sessionHash = await sha256Hex(rawSession);
  const sessionExpiresAt = now + SESSION_TTL_MS;

  await env.DB.prepare(
    'INSERT INTO sessions (session_hash, account_id, email, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(sessionHash, accountId, email, now, sessionExpiresAt, now)
    .run();

  const safeNext = sanitizeNextUrl(consumed.next_url, env);
  const redirectTarget = safeNext || deps.defaultRedirect || '/account';

  const headers = new Headers();
  headers.set('location', redirectTarget);
  headers.set('cache-control', 'no-store');
  headers.append('set-cookie', buildSessionCookie(rawSession, env));

  return new Response(null, { status: 302, headers });
}

/**
 * Shared D1 session lookup query across `.aquariuslab.org`.
 */
export async function getAuthenticatedSession(
  request: Request,
  env: Env,
  nowMs = Date.now()
): Promise<SessionInfo | null> {
  const rawSession = parseCookie(request.headers.get('cookie'), SESSION_COOKIE_NAME);
  if (!rawSession || !/^[0-9a-f]{64}$/i.test(rawSession)) {
    return null;
  }

  const sessionHash = await sha256Hex(rawSession);
  const row = await env.DB.prepare(
    'SELECT s.session_hash, s.account_id, a.email, s.expires_at FROM sessions s JOIN accounts a ON a.id = s.account_id WHERE s.session_hash = ? AND s.expires_at > ?'
  )
    .bind(sessionHash, nowMs)
    .first<{
      session_hash: string;
      account_id: string;
      email: string;
      expires_at: number;
    }>();

  if (!row) {
    return null;
  }

  return {
    sessionHash: row.session_hash,
    accountId: row.account_id,
    email: row.email,
    expiresAt: row.expires_at,
  };
}

export function handleRetiredApiKeyEndpoint(): Response {
  return jsonResponse(
    {
      code: 'KEY_ENDPOINTS_RETIRED',
      error:
        'Key endpoints have been retired. Sign in with email for httpc-airgapped shell internet access.',
    },
    410
  );
}

export async function handleSignOut(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'method not allowed.' }, 405);
  }

  const rawSession = parseCookie(request.headers.get('cookie'), SESSION_COOKIE_NAME);
  if (rawSession && /^[0-9a-f]{64}$/i.test(rawSession)) {
    const sessionHash = await sha256Hex(rawSession);
    await env.DB.prepare('DELETE FROM sessions WHERE session_hash = ?').bind(sessionHash).run();
  }

  const headers = new Headers();
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('cache-control', 'no-store');
  headers.append('set-cookie', buildClearSessionCookie(env));

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
}

export async function handleMe(request: Request, env: Env, deps: AuthDeps = {}): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'method not allowed.' }, 405);
  }
  const now = deps.now ? deps.now() : Date.now();
  const session = await getAuthenticatedSession(request, env, now);
  const accountOrigin = (env.ACCOUNT_ORIGIN || DEFAULT_ACCOUNT_ORIGIN).replace(/\/$/, '');
  if (!session) {
    return jsonResponse({
      authenticated: false,
      airgapMode: 'guest-offline',
      turnstileSiteKey: env.TURNSTILE_SITE_KEY || '',
      accountOrigin,
    });
  }
  return jsonResponse({
    authenticated: true,
    airgapMode: 'httpc-authenticated',
    email: session.email,
    accountId: session.accountId,
    expiresAt: session.expiresAt,
    accountOrigin,
  });
}
