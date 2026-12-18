import type { Env } from './env';
import {
  getAuthenticatedSession,
  handleAuthCallback,
  handleMe,
  handleRetiredApiKeyEndpoint,
  handleSignIn,
  handleSignOut,
  sanitizeNextUrl,
} from './auth';
import { renderErrorPage, renderNotFoundPage } from './pages';
import { renderAccountDashboardPage, renderAccountSignInPage } from './accountPages';
import { handleXOAuthCallback, handleXOAuthStart, isXOAuthConfigured } from './xOAuth';

/**
 * Worker for account.aquariuslab.org:
 * Serves /signin, /auth, /auth/x, /auth/x/callback, /account, /signout, /api/me, /privacy, /terms.
 * Sets session cookie for .aquariuslab.org to unlock httpc-airgapped shell internet on
 * computer.aquariuslab.org and visualizer.aquariuslab.org.
 * Retired /account/keys* endpoints return HTTP 410 Gone.
 */
export async function handleAccountRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (pathname === '/') {
    const session = await getAuthenticatedSession(request, env);
    return Response.redirect(new URL(session ? '/account' : '/signin', url.origin).toString(), 302);
  }

  if (pathname === '/signin') {
    if (request.method === 'GET') {
      const safeNext = sanitizeNextUrl(url.searchParams.get('next'), env);
      const session = await getAuthenticatedSession(request, env);
      if (session) {
        return Response.redirect(safeNext || new URL('/account', url.origin).toString(), 302);
      }
      return renderAccountSignInPage({
        turnstileSiteKey: env.TURNSTILE_SITE_KEY || '',
        nextUrl: safeNext,
        xOAuthEnabled: isXOAuthConfigured(env),
        oauthError: url.searchParams.get('oauth_error'),
        emailFrom: env.EMAIL_FROM || 'signin@aquariuslab.org',
      });
    }
    if (request.method === 'POST') {
      return handleSignIn(request, env);
    }
    return renderErrorPage({
      sectionTitle: 'method not allowed',
      heading: 'method not allowed',
      message: 'this endpoint accepts GET or POST.',
      status: 405,
      currentSite: 'account',
      actionHref: '/signin',
      actionLabel: 'go to sign in',
    });
  }

  if (pathname === '/auth') {
    return handleAuthCallback(request, env, { defaultRedirect: '/account' });
  }

  if (pathname === '/auth/x') {
    return handleXOAuthStart(request, env);
  }

  if (pathname === '/auth/x/callback') {
    return handleXOAuthCallback(request, env, { defaultRedirect: '/account' });
  }

  if (pathname === '/signout') {
    return handleSignOut(request, env);
  }

  if (pathname === '/api/me') {
    return handleMe(request, env);
  }

  if (pathname === '/account') {
    if (request.method !== 'GET') {
      return renderErrorPage({
        sectionTitle: 'method not allowed',
        heading: 'method not allowed',
        message: 'this page accepts GET.',
        status: 405,
        currentSite: 'account',
        actionHref: '/account',
        actionLabel: 'go to account',
      });
    }
    const session = await getAuthenticatedSession(request, env);
    if (!session) {
      const signinUrl = new URL('/signin', url.origin);
      signinUrl.searchParams.set('next', url.toString());
      return Response.redirect(signinUrl.toString(), 302);
    }
    return renderAccountDashboardPage(session);
  }

  if (pathname === '/account/keys' || pathname.startsWith('/account/keys/')) {
    return handleRetiredApiKeyEndpoint();
  }

  if (pathname === '/privacy') {
    return Response.redirect('https://privacy.aquariuslab.org/', 301);
  }

  if (pathname === '/terms') {
    return Response.redirect('https://terms.aquariuslab.org/', 301);
  }

  if (env.ASSETS) {
    const assetRes = await env.ASSETS.fetch(request);
    if (assetRes.status !== 404) {
      return assetRes;
    }
  }

  if (pathname.startsWith('/api/')) {
    return new Response(JSON.stringify({ error: 'not found.' }), {
      status: 404,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  return renderNotFoundPage('account');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleAccountRequest(request, env);
  },
};
