import { describe, expect, it } from 'vitest';
import {
  RATE_LIMIT_PER_EMAIL,
  RATE_LIMIT_PER_IP,
  handleAuthCallback,
  handleMe,
  handleSignIn,
  handleSignOut,
} from '../src/worker/auth';
import { renderPrivacyPage, renderTermsPage } from '../src/worker/pages';
import { SESSION_TTL_SECONDS, SIGNIN_TOKEN_TTL_MS, type Env } from '../src/worker/env';
import type { EmailSender, MagicLinkMessage } from '../src/worker/email';
import { sha256Hex } from '../src/worker/crypto';
import { createTestD1 } from './helpers/sqliteD1';

function createCapturingSender() {
  const sent: MagicLinkMessage[] = [];
  const sender: EmailSender = {
    async sendMagicLink(msg) {
      sent.push(msg);
    },
  };
  return { sender, sent };
}

function makeEnv(db: D1Database, overrides: Partial<Env> = {}): Env {
  return {
    DB: db,
    RELAY_LIMITER: {} as DurableObjectNamespace,
    ASSETS: {} as Fetcher,
    APP_ORIGIN: 'https://computer.aquariuslab.org',
    COOKIE_DOMAIN: '.aquariuslab.org',
    COOKIE_SECURE: 'true',
    TURNSTILE_SITE_KEY: 'test-site-key',
    TURNSTILE_SECRET_KEY: 'test-secret',
    ...overrides,
  };
}

describe('Sign-in magic link flow', () => {
  it('issues a 32-byte token, stores only its SHA-256 hash, works once, and sets exact production cookie flags', async () => {
    const { db, sqlite } = createTestD1();
    const env = makeEnv(db);
    const { sender, sent } = createCapturingSender();
    const now = 1_764_360_000_000;

    const req = new Request('https://computer.aquariuslab.org/signin', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '198.51.100.10',
      },
      body: JSON.stringify({ email: 'Alice@Example.ORG', turnstileToken: 'ok' }),
    });

    const res = await handleSignIn(req, env, {
      emailSender: sender,
      verifyTurnstile: async () => ({ ok: true }),
      now: () => now,
    });
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('alice@example.org');
    expect(sent[0].url).toMatch(/^https:\/\/computer\.aquariuslab\.org\/auth\?token=[0-9a-f]{64}$/);

    const rawToken = new URL(sent[0].url).searchParams.get('token')!;
    expect(rawToken).toHaveLength(64); // 32 random bytes as hex

    // Verify D1 stores ONLY the hash, never the raw token
    const tokenRows = sqlite.prepare('SELECT token_hash, email, expires_at, used_at FROM signin_tokens').all() as Array<{
      token_hash: string;
      email: string;
      expires_at: number;
      used_at: number | null;
    }>;
    expect(tokenRows).toHaveLength(1);
    expect(tokenRows[0].token_hash).toBe(await sha256Hex(rawToken));
    expect(tokenRows[0].token_hash).not.toBe(rawToken);
    expect(tokenRows[0].expires_at).toBe(now + SIGNIN_TOKEN_TTL_MS);
    expect(tokenRows[0].used_at).toBeNull();

    // First use succeeds and sets exact production cookie flags
    const authRes1 = await handleAuthCallback(
      new Request(sent[0].url, { headers: { 'cf-connecting-ip': '198.51.100.10' } }),
      env,
      { now: () => now + 60_000 }
    );
    expect(authRes1.status).toBe(302);
    expect(authRes1.headers.get('location')).toBe('/account');

    const setCookie = authRes1.headers.get('set-cookie')!;
    expect(setCookie).toContain('aq_session=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Domain=.aquariuslab.org');
    expect(setCookie).toContain(`Max-Age=${SESSION_TTL_SECONDS}`);

    // Session token stored as hash in D1 and authenticates /api/me
    const cookiePair = setCookie.split(';')[0];
    const rawSession = cookiePair.split('=')[1];
    const sessionRows = sqlite.prepare('SELECT session_hash, email FROM sessions').all() as Array<{
      session_hash: string;
      email: string;
    }>;
    expect(sessionRows).toHaveLength(1);
    expect(sessionRows[0].session_hash).toBe(await sha256Hex(rawSession));
    expect(sessionRows[0].session_hash).not.toBe(rawSession);

    const meRes = await handleMe(
      new Request('https://computer.aquariuslab.org/api/me', {
        headers: { cookie: cookiePair },
      }),
      env,
      { now: () => now + 60_000 }
    );
    expect(await meRes.json()).toMatchObject({
      authenticated: true,
      email: 'alice@example.org',
    });

    // Second use of the SAME token fails (single-use)
    const authRes2 = await handleAuthCallback(new Request(sent[0].url), env, {
      now: () => now + 61_000,
    });
    expect(authRes2.status).toBe(400);

    // Sign-out deletes session from D1 and invalidates cookie
    const outRes = await handleSignOut(
      new Request('https://computer.aquariuslab.org/signout', {
        method: 'POST',
        headers: { cookie: cookiePair },
      }),
      env
    );
    expect(outRes.status).toBe(200);
    expect(outRes.headers.get('set-cookie')).toContain('Max-Age=0');
    expect(sqlite.prepare('SELECT COUNT(*) as c FROM sessions').get()).toMatchObject({ c: 0 });

    const meAfter = await handleMe(
      new Request('https://computer.aquariuslab.org/api/me', {
        headers: { cookie: cookiePair },
      }),
      env,
      { now: () => now + 62_000 }
    );
    expect(await meAfter.json()).toMatchObject({ authenticated: false });
  });

  it('rejects expired tokens after 15 minutes', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);
    const { sender, sent } = createCapturingSender();
    const now = 1_764_360_000_000;

    await handleSignIn(
      new Request('https://computer.aquariuslab.org/signin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '198.51.100.11' },
        body: JSON.stringify({ email: 'bob@example.org', turnstileToken: 'ok' }),
      }),
      env,
      {
        emailSender: sender,
        verifyTurnstile: async () => ({ ok: true }),
        now: () => now,
      }
    );

    const expiredRes = await handleAuthCallback(new Request(sent[0].url), env, {
      now: () => now + SIGNIN_TOKEN_TTL_MS + 1,
    });
    expect(expiredRes.status).toBe(400);
  });

  it('enforces per-email and per-IP rate limits and Turnstile verification', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);
    const { sender } = createCapturingSender();
    const now = 1_764_360_000_000;

    // Turnstile failure returns 403
    const failTurnstile = await handleSignIn(
      new Request('https://computer.aquariuslab.org/signin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '198.51.100.50' },
        body: JSON.stringify({ email: 'ts@example.org', turnstileToken: 'bad' }),
      }),
      env,
      {
        emailSender: sender,
        verifyTurnstile: async () => ({ ok: false, error: 'Verification failed.' }),
        now: () => now,
      }
    );
    expect(failTurnstile.status).toBe(403);

    // Per-email rate limit (across different IPs)
    for (let i = 0; i < RATE_LIMIT_PER_EMAIL; i++) {
      const r = await handleSignIn(
        new Request('https://computer.aquariuslab.org/signin', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'cf-connecting-ip': `198.51.100.${100 + i}`,
          },
          body: JSON.stringify({ email: 'target@example.org', turnstileToken: 'ok' }),
        }),
        env,
        { emailSender: sender, verifyTurnstile: async () => ({ ok: true }), now: () => now }
      );
      expect(r.status).toBe(200);
    }
    const emailLimited = await handleSignIn(
      new Request('https://computer.aquariuslab.org/signin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '198.51.100.200' },
        body: JSON.stringify({ email: 'target@example.org', turnstileToken: 'ok' }),
      }),
      env,
      { emailSender: sender, verifyTurnstile: async () => ({ ok: true }), now: () => now }
    );
    expect(emailLimited.status).toBe(429);
    expect(Number(emailLimited.headers.get('retry-after'))).toBeGreaterThan(0);

    // Per-IP rate limit (across different emails)
    for (let i = 0; i < RATE_LIMIT_PER_IP; i++) {
      const r = await handleSignIn(
        new Request('https://computer.aquariuslab.org/signin', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.77' },
          body: JSON.stringify({ email: `user${i}@example.org`, turnstileToken: 'ok' }),
        }),
        env,
        { emailSender: sender, verifyTurnstile: async () => ({ ok: true }), now: () => now }
      );
      expect(r.status).toBe(200);
    }
    const ipLimited = await handleSignIn(
      new Request('https://computer.aquariuslab.org/signin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.77' },
        body: JSON.stringify({ email: 'user99@example.org', turnstileToken: 'ok' }),
      }),
      env,
      { emailSender: sender, verifyTurnstile: async () => ({ ok: true }), now: () => now }
    );
    expect(ipLimited.status).toBe(429);
  });

  it('serves plain /privacy and /terms pages describing anonymous use, email-only httpc airgap, stored data, and processors', async () => {
    const privacy = await renderPrivacyPage().text();
    const terms = await renderTermsPage().text();

    expect(privacy).toContain('anonymous use');
    expect(privacy).toContain('store no per-visitor records');
    expect(privacy).toContain('Resend');
    expect(privacy).toContain('Cloudflare');
    expect(privacy).toContain('email sign-in');
    expect(privacy).toContain('httpc-airgapped shell internet');
    expect(privacy).toContain('sessions');
    expect(privacy).toContain('relay_connections');
    expect(privacy).not.toContain('api.aquariuslab.org');
    expect(privacy).not.toContain('mcp.aquariuslab.org');
    expect(privacy).not.toContain('colony');

    expect(terms).toContain('need no account');
    expect(terms).toContain('httpc-airgapped shell internet');
    expect(terms).toContain('raw TCP and UDP sockets are never exposed');
    expect(terms).toContain('relay_connections');
    expect(terms).toContain('https://aquariuslab.org/terms');
    expect(terms).toContain('https://aquariuslab.org/privacy');
    expect(terms).not.toContain('api.aquariuslab.org');
    expect(terms).not.toContain('mcp.aquariuslab.org');
    expect(terms).not.toContain('colony');
  });
});
