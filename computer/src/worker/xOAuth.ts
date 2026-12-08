import {
  DEFAULT_ACCOUNT_ORIGIN,
  DEFAULT_X_OAUTH_AUTHORIZE_URL,
  DEFAULT_X_OAUTH_SCOPE,
  DEFAULT_X_OAUTH_TOKEN_URL,
  DEFAULT_X_OAUTH_USERINFO_URL,
  OAUTH_STATE_COOKIE_NAME,
  OAUTH_STATE_TTL_MS,
  SESSION_TTL_MS,
  type Env,
} from './env';
import {
  buildSessionCookie,
  getClientIp,
  parseCookie,
  sanitizeNextUrl,
} from './auth';
import {
  generateAccountId,
  generatePkceVerifier,
  generateRandomToken,
  pkceChallengeS256,
  sha256Hex,
} from './crypto';
import { renderAuthErrorPage, renderErrorPage } from './pages';

export interface XOAuthDeps {
  fetchFn?: typeof fetch;
  now?: () => number;
  defaultRedirect?: string;
}

const OAUTH_STATE_TTL_SECONDS = Math.floor(OAUTH_STATE_TTL_MS / 1000);

export function isXOAuthConfigured(env: Env): boolean {
  return Boolean((env.X_CLIENT_ID || '').trim());
}

function buildOAuthStateCookie(state: string, env: Env, maxAgeSeconds = OAUTH_STATE_TTL_SECONDS): string {
  const secure = env.COOKIE_SECURE !== 'false';
  const parts = [
    `${OAUTH_STATE_COOKIE_NAME}=${encodeURIComponent(state)}`,
    'Path=/auth/x',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (secure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function getXOAuthCallbackUrl(env: Env, requestUrl: URL): string {
  const origin = (env.ACCOUNT_ORIGIN || requestUrl.origin || DEFAULT_ACCOUNT_ORIGIN).replace(/\/$/, '');
  return `${origin}/auth/x/callback`;
}

function redirectToSignInWithError(
  requestUrl: URL,
  code: string,
  env: Env,
  clearStateCookie = true
): Response {
  const target = new URL('/signin', requestUrl.origin);
  target.searchParams.set('oauth_error', code);
  const headers = new Headers();
  headers.set('location', target.toString());
  headers.set('cache-control', 'no-store');
  if (clearStateCookie) {
    headers.append('set-cookie', buildOAuthStateCookie('', env, 0));
  }
  return new Response(null, { status: 302, headers });
}

/**
 * GET /auth/x — Start X OAuth 2.0 Authorization Code Flow with PKCE (S256).
 * Spec: https://docs.x.com/fundamentals/authentication/oauth-2-0/overview
 */
export async function handleXOAuthStart(
  request: Request,
  env: Env,
  deps: XOAuthDeps = {}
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

  const clientId = (env.X_CLIENT_ID || '').trim();
  if (!clientId) {
    return renderAuthErrorPage(
      'sign in with X is not configured yet. use an email sign-in link instead.',
      503
    );
  }

  const now = deps.now ? deps.now() : Date.now();
  const url = new URL(request.url);
  const safeNext = sanitizeNextUrl(url.searchParams.get('next'), env);
  const clientIp = getClientIp(request);

  const rawState = generateRandomToken(32);
  const stateHash = await sha256Hex(rawState);
  const codeVerifier = generatePkceVerifier(48);
  const codeChallenge = await pkceChallengeS256(codeVerifier);
  const expiresAt = now + OAUTH_STATE_TTL_MS;

  await env.DB.prepare(
    'INSERT INTO oauth_states (state_hash, provider, code_verifier, next_url, created_at, expires_at, used_at, request_ip) VALUES (?, ?, ?, ?, ?, ?, NULL, ?)'
  )
    .bind(stateHash, 'x', codeVerifier, safeNext, now, expiresAt, clientIp)
    .run();

  const authorizeUrl = new URL(env.X_OAUTH_AUTHORIZE_URL || DEFAULT_X_OAUTH_AUTHORIZE_URL);
  authorizeUrl.searchParams.set('response_type', 'code');
  authorizeUrl.searchParams.set('client_id', clientId);
  authorizeUrl.searchParams.set('redirect_uri', getXOAuthCallbackUrl(env, url));
  authorizeUrl.searchParams.set('scope', (env.X_OAUTH_SCOPE || DEFAULT_X_OAUTH_SCOPE).trim());
  authorizeUrl.searchParams.set('state', rawState);
  authorizeUrl.searchParams.set('code_challenge', codeChallenge);
  authorizeUrl.searchParams.set('code_challenge_method', 'S256');

  const headers = new Headers();
  headers.set('location', authorizeUrl.toString());
  headers.set('cache-control', 'no-store');
  headers.append('set-cookie', buildOAuthStateCookie(rawState, env));

  return new Response(null, { status: 302, headers });
}

/**
 * GET /auth/x/callback — Complete X OAuth 2.0 Authorization Code Flow with PKCE.
 * Exchanges the authorization code (30 s X lifetime) with code_verifier,
 * loads GET /2/users/me, links or creates the account, and issues the shared .aquariuslab.org session cookie.
 */
export async function handleXOAuthCallback(
  request: Request,
  env: Env,
  deps: XOAuthDeps = {}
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

  const clientId = (env.X_CLIENT_ID || '').trim();
  if (!clientId) {
    return renderAuthErrorPage(
      'sign in with X is not configured yet. use an email sign-in link instead.',
      503
    );
  }

  const url = new URL(request.url);
  const oauthError = (url.searchParams.get('error') || '').trim();
  if (oauthError) {
    return redirectToSignInWithError(
      url,
      oauthError === 'access_denied' ? 'x_denied' : 'x_failed',
      env
    );
  }

  const code = (url.searchParams.get('code') || '').trim();
  const state = (url.searchParams.get('state') || '').trim();
  const cookieState = (parseCookie(request.headers.get('cookie'), OAUTH_STATE_COOKIE_NAME) || '').trim();

  if (!code || !/^[0-9a-f]{64}$/i.test(state) || !cookieState || cookieState !== state) {
    return redirectToSignInWithError(url, 'x_state', env);
  }

  const now = deps.now ? deps.now() : Date.now();
  const stateHash = await sha256Hex(state);

  const consumed = await env.DB.prepare(
    "UPDATE oauth_states SET used_at = ? WHERE state_hash = ? AND provider = 'x' AND used_at IS NULL AND expires_at > ? RETURNING code_verifier, next_url"
  )
    .bind(now, stateHash, now)
    .first<{ code_verifier: string; next_url: string | null }>();

  if (!consumed) {
    return redirectToSignInWithError(url, 'x_expired', env);
  }

  const fetchFn = deps.fetchFn || fetch.bind(globalThis);
  const tokenEndpoint = env.X_OAUTH_TOKEN_URL || DEFAULT_X_OAUTH_TOKEN_URL;
  const redirectUri = getXOAuthCallbackUrl(env, url);

  const tokenBody = new URLSearchParams({
    code,
    grant_type: 'authorization_code',
    client_id: clientId,
    redirect_uri: redirectUri,
    code_verifier: consumed.code_verifier,
  });

  const tokenHeaders: Record<string, string> = {
    'content-type': 'application/x-www-form-urlencoded',
    accept: 'application/json',
  };
  const clientSecret = (env.X_CLIENT_SECRET || '').trim();
  if (clientSecret) {
    tokenHeaders.authorization = `Basic ${btoa(`${clientId}:${clientSecret}`)}`;
  }

  let accessToken = '';
  try {
    const tokenResp = await fetchFn(tokenEndpoint, {
      method: 'POST',
      headers: tokenHeaders,
      body: tokenBody.toString(),
    });
    if (!tokenResp.ok) {
      return redirectToSignInWithError(url, 'x_token', env);
    }
    const tokenJson = (await tokenResp.json()) as { access_token?: unknown };
    accessToken = typeof tokenJson.access_token === 'string' ? tokenJson.access_token.trim() : '';
  } catch {
    return redirectToSignInWithError(url, 'x_token', env);
  }

  if (!accessToken) {
    return redirectToSignInWithError(url, 'x_token', env);
  }

  const userInfoUrl = new URL(env.X_OAUTH_USERINFO_URL || DEFAULT_X_OAUTH_USERINFO_URL);
  if (!userInfoUrl.searchParams.has('user.fields')) {
    userInfoUrl.searchParams.set('user.fields', 'id,name,username');
  }

  let xUserId = '';
  let xUsername = '';
  let xDisplayName = '';
  try {
    const userResp = await fetchFn(userInfoUrl.toString(), {
      method: 'GET',
      headers: {
        authorization: `Bearer ${accessToken}`,
        accept: 'application/json',
      },
    });
    if (!userResp.ok) {
      return redirectToSignInWithError(url, 'x_profile', env);
    }
    const userJson = (await userResp.json()) as {
      data?: { id?: unknown; username?: unknown; name?: unknown };
    };
    xUserId = typeof userJson.data?.id === 'string' ? userJson.data.id.trim() : '';
    xUsername = typeof userJson.data?.username === 'string' ? userJson.data.username.trim() : '';
    xDisplayName = typeof userJson.data?.name === 'string' ? userJson.data.name.trim() : '';
  } catch {
    return redirectToSignInWithError(url, 'x_profile', env);
  }

  if (!xUserId) {
    return redirectToSignInWithError(url, 'x_profile', env);
  }

  const safeHandle = xUsername.replace(/[^A-Za-z0-9_]/g, '');
  const accountLabel = safeHandle ? `@${safeHandle}` : `x:${xUserId}`;

  const existingLink = await env.DB.prepare(
    "SELECT o.account_id, a.email FROM oauth_identities o JOIN accounts a ON a.id = o.account_id WHERE o.provider = 'x' AND o.provider_user_id = ?"
  )
    .bind(xUserId)
    .first<{ account_id: string; email: string }>();

  let accountId: string;
  let sessionLabel: string;

  if (existingLink) {
    accountId = existingLink.account_id;
    sessionLabel = existingLink.email;
    await env.DB.prepare('UPDATE accounts SET last_signin_at = ? WHERE id = ?')
      .bind(now, accountId)
      .run();
    await env.DB.prepare(
      "UPDATE oauth_identities SET username = ?, display_name = ?, updated_at = ? WHERE provider = 'x' AND provider_user_id = ?"
    )
      .bind(safeHandle || null, xDisplayName || null, now, xUserId)
      .run();
  } else {
    accountId = generateAccountId();
    // Keep accounts.email unique & stable even if an X handle changes later
    sessionLabel = safeHandle ? `@${safeHandle} (X)` : `x:${xUserId}`;
    const existingLabel = await env.DB.prepare('SELECT id FROM accounts WHERE email = ?')
      .bind(sessionLabel)
      .first<{ id: string }>();
    if (existingLabel) {
      sessionLabel = `@${safeHandle || 'user'}#${xUserId.slice(-6)} (X)`;
    }

    await env.DB.prepare(
      'INSERT INTO accounts (id, email, created_at, last_signin_at) VALUES (?, ?, ?, ?)'
    )
      .bind(accountId, sessionLabel, now, now)
      .run();

    await env.DB.prepare(
      "INSERT INTO oauth_identities (provider, provider_user_id, account_id, username, display_name, created_at, updated_at) VALUES ('x', ?, ?, ?, ?, ?, ?)"
    )
      .bind(xUserId, accountId, safeHandle || accountLabel, xDisplayName || null, now, now)
      .run();
  }

  const clientIp = getClientIp(request);
  await env.DB.prepare(
    'INSERT INTO signin_events (account_id, email, signed_in_at, client_ip) VALUES (?, ?, ?, ?)'
  )
    .bind(accountId, sessionLabel, now, clientIp)
    .run();

  const rawSession = generateRandomToken(32);
  const sessionHash = await sha256Hex(rawSession);
  const sessionExpiresAt = now + SESSION_TTL_MS;

  await env.DB.prepare(
    'INSERT INTO sessions (session_hash, account_id, email, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(sessionHash, accountId, sessionLabel, now, sessionExpiresAt, now)
    .run();

  const safeNext = sanitizeNextUrl(consumed.next_url, env);
  const redirectTarget = safeNext || deps.defaultRedirect || '/account';

  const headers = new Headers();
  headers.set('location', redirectTarget);
  headers.set('cache-control', 'no-store');
  headers.append('set-cookie', buildOAuthStateCookie('', env, 0));
  headers.append('set-cookie', buildSessionCookie(rawSession, env));

  return new Response(null, { status: 302, headers });
}
