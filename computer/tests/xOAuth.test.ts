import { describe, expect, it } from 'vitest';
import { handleAccountRequest } from '../src/worker/account';
import { handleXOAuthCallback, handleXOAuthStart } from '../src/worker/xOAuth';
import { handleSignIn } from '../src/worker/auth';
import { ResendEmailSender, renderMagicLinkEmail } from '../src/worker/email';
import { pkceChallengeS256 } from '../src/worker/crypto';
import {
  DEFAULT_ACCOUNT_ORIGIN,
  DEFAULT_APP_ORIGIN,
  DEFAULT_X_OAUTH_AUTHORIZE_URL,
  DEFAULT_X_OAUTH_SCOPE,
  DEFAULT_X_OAUTH_TOKEN_URL,
  DEFAULT_X_OAUTH_USERINFO_URL,
  type Env,
} from '../src/worker/env';
import { createTestD1 } from './helpers/sqliteD1';

function makeEnv(db: D1Database, overrides: Partial<Env> = {}): Env {
  return {
    DB: db,
    ACCOUNT_ORIGIN: DEFAULT_ACCOUNT_ORIGIN,
    APP_ORIGIN: DEFAULT_APP_ORIGIN,
    COOKIE_DOMAIN: '.aquariuslab.org',
    COOKIE_SECURE: 'true',
    EMAIL_FROM: 'signin@aquariuslab.org',
    EMAIL_DISABLE_SEND: '1',
    TURNSTILE_SITE_KEY: 'test-site-key',
    TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
    X_CLIENT_ID: 'x_test_client_id',
    X_CLIENT_SECRET: 'x_test_client_secret',
    ...overrides,
  };
}

describe('Email login notification & HTML delivery', () => {
  it('renders both HTML button email and plain text with display-named From header', async () => {
    const sampleUrl = `${DEFAULT_ACCOUNT_ORIGIN}/auth?token=abc`;
    const rendered = renderMagicLinkEmail(sampleUrl);
    expect(rendered.text).toContain(sampleUrl);
    expect(rendered.html).toContain(`href="${sampleUrl}"`);
    expect(rendered.html).toContain('15 minutes');

    let capturedBody: Record<string, unknown> = {};
    const sender = new ResendEmailSender({
      apiKey: 're_test',
      from: 'signin@aquariuslab.org',
      fetchFn: (async (_url: RequestInfo | URL, init?: RequestInit) => {
        capturedBody = JSON.parse(String(init?.body || '{}'));
        return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
      }) as typeof fetch,
    });

    await sender.sendMagicLink({
      to: 'builder@example.com',
      url: sampleUrl,
      expiresAt: new Date(Date.now() + 900_000),
    });

    expect(capturedBody.from).toBe('aquarius♒︎lab <signin@aquariuslab.org>');
    expect(capturedBody.html).toContain('sign in to aquarius♒︎lab');
    expect(capturedBody.text).toContain(sampleUrl);
  });

  it('returns structured recipient/sender metadata on POST /signin and clean 502 on mail failure', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);

    const okRes = await handleSignIn(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/signin`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'Alice@Example.com', turnstileToken: 'tok' }),
      }),
      env,
      {
        verifyTurnstile: async () => ({ ok: true }),
        emailSender: { sendMagicLink: async () => {} },
      }
    );
    expect(okRes.status).toBe(200);
    const okData = (await okRes.json()) as Record<string, unknown>;
    expect(okData.ok).toBe(true);
    expect(okData.email).toBe('alice@example.com');
    expect(okData.from).toBe('signin@aquariuslab.org');
    expect(okData.expiresInMinutes).toBe(15);

    const failRes = await handleSignIn(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/signin`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'bob@example.com', turnstileToken: 'tok' }),
      }),
      env,
      {
        verifyTurnstile: async () => ({ ok: true }),
        emailSender: {
          sendMagicLink: async () => {
            throw new Error('Resend 503');
          },
        },
      }
    );
    expect(failRes.status).toBe(502);
    const failData = (await failRes.json()) as { error?: string };
    expect(failData.error).toContain('could not deliver');
  });

  it('renders confirmation card, resend/change controls, and X button on GET /signin when configured', async () => {
    const { db } = createTestD1();
    const nextUrl = `${DEFAULT_APP_ORIGIN}/`;
    const res = await handleAccountRequest(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/signin?next=${encodeURIComponent(nextUrl)}`),
      makeEnv(db)
    );
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('id="signin-sent-box"');
    expect(html).toContain('check your email');
    expect(html).toContain('id="signin-resend-btn"');
    expect(html).toContain('id="signin-change-btn"');
    expect(html).toContain('id="x-signin-btn"');
    expect(html).toContain(`/auth/x?next=${encodeURIComponent(nextUrl)}`);

    const resNoX = await handleAccountRequest(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/signin`),
      makeEnv(db, { X_CLIENT_ID: '' })
    );
    const htmlNoX = await resNoX.text();
    expect(htmlNoX).not.toContain('id="x-signin-btn"');
  });
});

describe('X OAuth 2.0 Authorization Code Flow with PKCE', () => {
  it('starts PKCE S256 redirect to X authorize endpoint and completes callback with session cookie', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);
    const now = 1_800_000_000_000;
    const nextUrl = `${DEFAULT_APP_ORIGIN}/`;

    const startRes = await handleXOAuthStart(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/auth/x?next=${encodeURIComponent(nextUrl)}`),
      env,
      { now: () => now }
    );
    expect(startRes.status).toBe(302);
    const location = startRes.headers.get('location') || '';
    const authUrl = new URL(location);
    expect(authUrl.origin + authUrl.pathname).toBe(DEFAULT_X_OAUTH_AUTHORIZE_URL);
    expect(authUrl.searchParams.get('response_type')).toBe('code');
    expect(authUrl.searchParams.get('client_id')).toBe('x_test_client_id');
    expect(authUrl.searchParams.get('redirect_uri')).toBe(`${DEFAULT_ACCOUNT_ORIGIN}/auth/x/callback`);
    expect(authUrl.searchParams.get('code_challenge_method')).toBe('S256');
    expect(authUrl.searchParams.get('scope')).toBe(DEFAULT_X_OAUTH_SCOPE);

    const state = authUrl.searchParams.get('state') || '';
    const challenge = authUrl.searchParams.get('code_challenge') || '';
    expect(state).toMatch(/^[0-9a-f]{64}$/);
    expect(challenge.length).toBeGreaterThan(32);

    const setCookie = startRes.headers.get('set-cookie') || '';
    expect(setCookie).toContain(`aq_oauth_state=${state}`);

    const badCsrfRes = await handleXOAuthCallback(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/auth/x/callback?code=abc&state=${state}`),
      env,
      { now: () => now + 5000 }
    );
    expect(badCsrfRes.status).toBe(302);
    expect(badCsrfRes.headers.get('location')).toContain('/signin?oauth_error=x_state');

    let sentAuthHeader = '';
    let sentVerifier = '';
    const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const u = String(input);
      if (u === DEFAULT_X_OAUTH_TOKEN_URL) {
        const headers = new Headers(init?.headers);
        sentAuthHeader = headers.get('authorization') || '';
        const params = new URLSearchParams(String(init?.body || ''));
        sentVerifier = params.get('code_verifier') || '';
        expect(params.get('grant_type')).toBe('authorization_code');
        expect(params.get('code')).toBe('x_auth_code_123');
        expect(params.get('redirect_uri')).toBe(`${DEFAULT_ACCOUNT_ORIGIN}/auth/x/callback`);
        return new Response(JSON.stringify({ access_token: 'x_access_tok_999', token_type: 'bearer' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      if (u.startsWith(DEFAULT_X_OAUTH_USERINFO_URL)) {
        const headers = new Headers(init?.headers);
        expect(headers.get('authorization')).toBe('Bearer x_access_tok_999');
        return new Response(
          JSON.stringify({ data: { id: '424242', username: 'speedrunpapi', name: 'Speedrun' } }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      throw new Error(`Unexpected fetch URL: ${u}`);
    }) as typeof fetch;

    const cbRes = await handleXOAuthCallback(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/auth/x/callback?code=x_auth_code_123&state=${state}`, {
        headers: { cookie: `aq_oauth_state=${state}` },
      }),
      env,
      { fetchFn: mockFetch, now: () => now + 5000 }
    );
    expect(cbRes.status).toBe(302);
    expect(cbRes.headers.get('location')).toBe(nextUrl);
    expect(sentAuthHeader).toBe(`Basic ${btoa('x_test_client_id:x_test_client_secret')}`);
    expect(await pkceChallengeS256(sentVerifier)).toBe(challenge);

    const cookies = cbRes.headers.getSetCookie ? cbRes.headers.getSetCookie() : [cbRes.headers.get('set-cookie') || ''];
    const sessionCookie = cookies.find((c) => c.startsWith('aq_session=')) || '';
    expect(sessionCookie).toContain('Domain=.aquariuslab.org');
    const cookiePair = sessionCookie.split(';')[0];

    const meRes = await handleAccountRequest(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/api/me`, { headers: { cookie: cookiePair } }),
      env
    );
    const meData = (await meRes.json()) as { authenticated: boolean; email: string };
    expect(meData.authenticated).toBe(true);
    expect(meData.email).toBe('@speedrunpapi (X)');

    const replayRes = await handleXOAuthCallback(
      new Request(`${DEFAULT_ACCOUNT_ORIGIN}/auth/x/callback?code=x_auth_code_123&state=${state}`, {
        headers: { cookie: `aq_oauth_state=${state}` },
      }),
      env,
      { fetchFn: mockFetch, now: () => now + 6000 }
    );
    expect(replayRes.status).toBe(302);
    expect(replayRes.headers.get('location')).toContain('/signin?oauth_error=x_expired');
  });
});
