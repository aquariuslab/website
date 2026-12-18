import { describe, expect, it } from 'vitest';
import { sanitizeNextUrl } from '../src/worker/auth';
import { handleAccountRequest } from '../src/worker/account';
import { handleComputerRequest } from '../src/worker/index';
import { ResendEmailSender, StubEmailSender, createEmailSender } from '../src/worker/email';
import type { Env } from '../src/worker/env';
import { createTestD1 } from './helpers/sqliteD1';
import { AQUARIUS_SITE } from '../src/shared/aquariusCss';

function makeEnv(db: D1Database, overrides: Partial<Env> = {}): Env {
  return {
    DB: db,
    ACCOUNT_ORIGIN: 'https://account.aquariuslab.org',
    APP_ORIGIN: 'https://computer.aquariuslab.org',
    COOKIE_DOMAIN: '.aquariuslab.org',
    COOKIE_SECURE: 'true',
    EMAIL_FROM: 'signin@aquariuslab.org',
    EMAIL_DISABLE_SEND: '1',
    TURNSTILE_SITE_KEY: 'test-site-key',
    TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
    DEV_AUTH_ECHO: '1',
    ...overrides,
  };
}

describe('account.aquariuslab.org & cross-site SSO (email-only httpc airgap)', () => {
  it('accepts only aquariuslab.org hosts in `next` redirects', () => {
    expect(sanitizeNextUrl('https://computer.aquariuslab.org/')).toBe('https://computer.aquariuslab.org/');
    expect(sanitizeNextUrl('https://visualizer.aquariuslab.org/')).toBe('https://visualizer.aquariuslab.org/');
    expect(sanitizeNextUrl('https://aquariuslab.org/')).toBe('https://aquariuslab.org/');

    for (const bad of [
      'https://evil.com/',
      'https://evil-aquariuslab.org/',
      'https://aquariuslab.org.evil.com/',
      'https://aquariuslab.org@evil.com/',
      'http://computer.aquariuslab.org/',
      'javascript:alert(1)',
      '//evil.com/path',
    ]) {
      expect(sanitizeNextUrl(bad), `expected ${bad} to be rejected`).toBeNull();
    }
  });

  it('serves computer.aquariuslab.org/ directly to anonymous visitors with no sign-in redirect, while failing closed 401 HTTPC_AIRGAP_AUTH_REQUIRED on shell egress', async () => {
    const { db } = createTestD1();
    const assetFetches: string[] = [];
    const assets = {
      async fetch(req: Request) {
        assetFetches.push(new URL(req.url).pathname);
        return new Response('<!doctype html><title>computer / aquarius♒︎lab</title>', {
          status: 200,
          headers: { 'content-type': 'text/html; charset=utf-8' },
        });
      },
    } as unknown as Fetcher;
    const env = makeEnv(db, { DEV_AUTH_ECHO: undefined, ASSETS: assets });

    const rootRes = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/'),
      env
    );
    expect(rootRes.status).toBe(200);
    expect(rootRes.headers.get('location')).toBeNull();
    expect(await rootRes.text()).toContain('computer / aquarius♒︎lab');

    const indexRes = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/index.html'),
      env
    );
    expect(indexRes.status).toBe(200);
    expect(assetFetches).toEqual(['/', '/index.html']);

    const wispRes = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/wisp/', {
        headers: { upgrade: 'websocket' },
      }),
      env
    );
    expect(wispRes.status).toBe(401);
    expect(await wispRes.json()).toMatchObject({ code: 'HTTPC_AIRGAP_AUTH_REQUIRED' });

    const httpcRes = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/api/httpc/exec', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      }),
      env
    );
    expect(httpcRes.status).toBe(401);
    expect(await httpcRes.json()).toMatchObject({ code: 'HTTPC_AIRGAP_AUTH_REQUIRED' });

    const acctRedirect = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/account'),
      env
    );
    expect(acctRedirect.status).toBe(302);
    expect(acctRedirect.headers.get('location')).toBe(
      'https://account.aquariuslab.org/signin?next=https%3A%2F%2Faccount.aquariuslab.org%2Faccount'
    );
  });

  it('signs in on account.aquariuslab.org, preserves next redirect, renders email-only httpc airgap account dashboard, and returns 410 Gone on retired /account/keys endpoints', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);

    // 1. Start sign-in with next=https://computer.aquariuslab.org/
    const signinRes = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/signin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '198.51.100.20' },
        body: JSON.stringify({
          email: 'owner@aquariuslab.org',
          turnstileToken: 'dev-ok',
          next: 'https://computer.aquariuslab.org/',
        }),
      }),
      env
    );
    expect(signinRes.status).toBe(200);
    const { devAuthUrl } = (await signinRes.json()) as { devAuthUrl: string };
    expect(devAuthUrl).toMatch(/^https:\/\/account\.aquariuslab\.org\/auth\?token=[0-9a-f]{64}$/);

    // 2. Redeem magic link -> redirects to computer.aquariuslab.org with .aquariuslab.org session cookie
    const authRes = await handleAccountRequest(new Request(devAuthUrl), env);
    expect(authRes.status).toBe(302);
    expect(authRes.headers.get('location')).toBe('https://computer.aquariuslab.org/');
    const setCookie = authRes.headers.get('set-cookie')!;
    expect(setCookie).toContain('Domain=.aquariuslab.org');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('SameSite=Lax');
    const cookieHeader = setCookie.split(';')[0];

    // 3. Open /account -> shows signed-in email + httpc airgap status, ZERO API/MCP key issuance UI
    const acctPage = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/account', {
        headers: { cookie: cookieHeader },
      }),
      env
    );
    expect(acctPage.status).toBe(200);
    const acctHtml = await acctPage.text();
    expect(acctHtml).toContain('owner@aquariuslab.org');
    expect(acctHtml).toContain('httpc airgapped internet active');
    expect(acctHtml).not.toContain('create-key-form');
    expect(acctHtml).not.toContain('api.aquariuslab.org');
    expect(acctHtml).not.toContain('mcp.aquariuslab.org');

    // 4. Retired /account/keys endpoints return HTTP 410 Gone
    const createRes = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/account/keys', {
        method: 'POST',
        headers: { cookie: cookieHeader, 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'legacy-key' }),
      }),
      env
    );
    expect(createRes.status).toBe(410);
    expect(await createRes.json()).toMatchObject({ code: 'KEY_ENDPOINTS_RETIRED' });

    const listRes = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/account/keys', {
        headers: { cookie: cookieHeader },
      }),
      env
    );
    expect(listRes.status).toBe(410);

    const revRes = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/account/keys/some-id/revoke', {
        method: 'POST',
        headers: { cookie: cookieHeader },
      }),
      env
    );
    expect(revRes.status).toBe(410);
  });

  it('formats Resend API payload from signin@aquariuslab.org using RESEND_API_KEY and stays stubbed when disabled', async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), init: init || {} });
      return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
    }) as typeof fetch;

    const sender = new ResendEmailSender({
      apiKey: 're_test_key_123',
      from: 'signin@aquariuslab.org',
      fetchFn: mockFetch,
    });
    await sender.sendMagicLink({
      to: 'delivered@resend.dev',
      url: 'https://account.aquariuslab.org/auth?token=abc',
      expiresAt: new Date('2026-11-28T23:45:00Z'),
    });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.resend.com/emails');
    expect((calls[0].init.headers as Record<string, string>).authorization).toBe('Bearer re_test_key_123');
    const body = JSON.parse(String(calls[0].init.body));
    expect(body.from).toBe('aquarius♒︎lab <signin@aquariuslab.org>');
    expect(body.to).toEqual(['delivered@resend.dev']);
    expect(body.text).toContain('https://account.aquariuslab.org/auth?token=abc');
    expect(body.html).toContain('sign in to aquarius♒︎lab');

    const { db } = createTestD1();
    const disabledSender = createEmailSender(
      makeEnv(db, { RESEND_API_KEY: 're_live', EMAIL_DISABLE_SEND: '1', DEV_AUTH_ECHO: undefined })
    );
    expect(disabledSender).toBeInstanceOf(StubEmailSender);

    const enabledSender = createEmailSender(
      makeEnv(db, { RESEND_API_KEY: 're_live', EMAIL_DISABLE_SEND: undefined, DEV_AUTH_ECHO: undefined })
    );
    expect(enabledSender).toBeInstanceOf(ResendEmailSender);
  });

  it('enforces the daily global sign-in email budget (protects 100/day Resend limit)', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db, { MAX_EMAILS_PER_DAY: '2' });

    for (let i = 0; i < 2; i++) {
      const r = await handleAccountRequest(
        new Request('https://account.aquariuslab.org/signin', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'cf-connecting-ip': `198.51.100.${50 + i}` },
          body: JSON.stringify({ email: `delivered+u${i}@resend.dev`, turnstileToken: 'dev-ok' }),
        }),
        env
      );
      expect(r.status).toBe(200);
    }

    const overDaily = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/signin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': '198.51.100.99' },
        body: JSON.stringify({ email: 'delivered+u3@resend.dev', turnstileToken: 'dev-ok' }),
      }),
      env
    );
    expect(overDaily.status).toBe(429);
  });

  it('serves dark edge-to-edge 404 and auth error pages with canonical aquarius♒︎lab naming and scribed copy', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);

    const acct404 = await handleAccountRequest(new Request('https://account.aquariuslab.org/nope'), env);
    expect(acct404.status).toBe(404);
    const acct404Html = await acct404.text();
    expect(acct404Html).toContain('<title>not found / aquarius\u2652\uFE0Elab</title>');
    expect(acct404Html).toContain('that page does not exist.');
    expect(acct404Html).toContain('viewport-fit=cover');
    expect(acct404Html).toContain('<a id="aq-return" href="https://aquariuslab.org/" aria-label="aquarius home">');
    expect(acct404Html).not.toContain('popovertarget="aq-directory"');

    const comp404 = await handleComputerRequest(new Request('https://computer.aquariuslab.org/nope'), env);
    expect(comp404.status).toBe(404);
    const comp404Html = await comp404.text();
    expect(comp404Html).toContain('<title>not found / aquarius\u2652\uFE0Elab</title>');
    expect(comp404Html).toContain('<a id="aq-return" href="https://aquariuslab.org/" aria-label="aquarius home">');
    expect(comp404Html).not.toContain('popovertarget="aq-directory"');

    const api404 = await handleComputerRequest(new Request('https://computer.aquariuslab.org/api/nope'), env);
    expect(api404.status).toBe(404);
    expect(api404.headers.get('content-type')).toContain('application/json');

    const badAuth = await handleAccountRequest(new Request('https://account.aquariuslab.org/auth?token=short'), env);
    expect(badAuth.status).toBe(400);
    const badAuthHtml = await badAuth.text();
    expect(badAuthHtml).toContain('<title>sign-in error / aquarius\u2652\uFE0Elab</title>');
    expect(badAuthHtml).toContain('this sign-in link is invalid or incomplete.');
  });

  it('serves clean email-only /signin copy with zero API/MCP key claims and canonical /privacy and /terms redirects', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);

    const signinHtml = await (
      await handleAccountRequest(new Request('https://account.aquariuslab.org/signin'), env)
    ).text();
    expect(signinHtml).toContain(AQUARIUS_SITE.pages.signin.ogImage);
    expect(signinHtml).toContain(AQUARIUS_SITE.pages.signin.description);
    expect(signinHtml).toContain('the visualizer, local browser computer, and BIOS OS sideloader run without an account.');
    expect(signinHtml).toContain('httpc-airgapped internet access inside the shell');
    expect(signinHtml).not.toContain('api.aquariuslab.org');
    expect(signinHtml).not.toContain('mcp.aquariuslab.org');
    expect(signinHtml).not.toContain('API and MCP keys');
    expect(signinHtml).toContain('https://terms.aquariuslab.org/');
    expect(signinHtml).toContain('https://privacy.aquariuslab.org/');

    const compSigninHtml = await (
      await handleAccountRequest(
        new Request('https://account.aquariuslab.org/signin?next=https%3A%2F%2Fcomputer.aquariuslab.org%2F'),
        env
      )
    ).text();
    expect(compSigninHtml).toContain('<title>computer / aquarius\u2652\uFE0Elab</title>');
    expect(compSigninHtml).toContain(AQUARIUS_SITE.pages.computer.ogImage);
    expect(compSigninHtml).toContain(AQUARIUS_SITE.pages.account.description);

    const privacyRes = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/privacy'),
      env
    );
    expect(privacyRes.status).toBe(301);
    expect(privacyRes.headers.get('location')).toBe('https://privacy.aquariuslab.org/');

    const termsRes = await handleAccountRequest(
      new Request('https://account.aquariuslab.org/terms'),
      env
    );
    expect(termsRes.status).toBe(301);
    expect(termsRes.headers.get('location')).toBe('https://terms.aquariuslab.org/');

    const compPrivacyRes = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/privacy'),
      env
    );
    expect(compPrivacyRes.status).toBe(301);
    expect(compPrivacyRes.headers.get('location')).toBe('https://privacy.aquariuslab.org/');

    const compTermsRes = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/terms'),
      env
    );
    expect(compTermsRes.status).toBe(301);
    expect(compTermsRes.headers.get('location')).toBe('https://terms.aquariuslab.org/');

    const nfHtml = await (
      await handleAccountRequest(new Request('https://account.aquariuslab.org/missing'), env)
    ).text();
    expect(nfHtml).toContain(AQUARIUS_SITE.pages.notFound.ogImage);
  });

  it('renders robust Turnstile explicit onload/ready script and inline SVG brand mark on /signin', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db, { TURNSTILE_SITE_KEY: '1x00000000000000000000AA' });

    const signinHtml = await (
      await handleAccountRequest(new Request('https://account.aquariuslab.org/signin'), env)
    ).text();

    // Documented onload/ready mount, never window.load
    expect(signinHtml).toContain(
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onAquariusTurnstileLoad'
    );
    expect(signinHtml).toContain('window.turnstile.ready');
    expect(signinHtml).not.toContain("addEventListener('load', mountTurnstile)");

    // Reads getResponse(widgetId) with callback fallback and blocks empty submit client-side
    expect(signinHtml).toContain('window.turnstile.getResponse(widgetId)');
    expect(signinHtml).toContain('complete the check first.');
    expect(signinHtml).toContain("id !== null && id !== undefined && id !== ''");

    // Brand mark in monospace kicker uses inline SVG glyph instead of bare Unicode glyph
    expect(signinHtml).toMatch(/<p class="aq-kicker"><span class="aq-brand">aquarius<span class="aq-sr">♒︎<\/span><svg class="aq-brand-glyph"/);
  });
});
