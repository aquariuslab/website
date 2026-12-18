import { paused } from './paused';
import type { Env } from './env';
import {
  handleAuthCallback,
  handleMe,
  handleSignIn,
  handleSignOut,
} from './auth';
import {
  applyHttpcCorsHeaders,
  handleHttpcConfig,
  handleHttpcCorsPreflight,
  handleHttpcExec,
  handleHttpcIssue,
  handleHttpcShellRoute,
  isAllowedHttpcOrigin,
  type HttpcAirgapDeps,
} from './httpcAirgap';
import { handleDwellingRequest } from './dwelling';
import { renderNotFoundPage } from './pages';
import { handleWispUpgrade } from './wisp';
export { RelayAccountLimiter } from './relayLimiter';

/**
 * Worker for computer.aquariuslab.org:
 * - Serves the substrate-first WebGPU particle computer directly with zero login wall.
 * - Guests get full local execution (Linux 6.5.12 + BIOS OS sideloading) and ZERO shell internet.
 * - Signed-in `.aquariuslab.org` email sessions unlock shell internet strictly through
 *   the mathematical `httpc` airgap (`/api/httpc/*`, `/httpc-shell/*`), with strict origin-allowlisted
 *   CORS for `computer.aquariuslab.org` and `visualizer.aquariuslab.org`.
 */
export async function handleComputerRequest(
  request: Request,
  env: Env,
  httpcDeps?: HttpcAirgapDeps
): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (pathname === '/privacy') {
    return Response.redirect('https://privacy.aquariuslab.org/', 301);
  }

  if (pathname === '/terms') {
    return Response.redirect('https://terms.aquariuslab.org/', 301);
  }

  if (pathname === '/signout') {
    if (request.method === 'OPTIONS') {
      return handleHttpcCorsPreflight(request, env);
    }
    if (!isAllowedHttpcOrigin(request.headers.get('origin'), request.url, env)) {
      return new Response('Forbidden origin', {
        status: 403,
        headers: { 'cache-control': 'no-store' },
      });
    }
    const resp = await handleSignOut(request, env);
    const headers = new Headers(resp.headers);
    applyHttpcCorsHeaders(headers, request, env);
    return new Response(resp.body, { status: resp.status, headers });
  }

  if (pathname === '/api/me') {
    if (request.method === 'OPTIONS') {
      return handleHttpcCorsPreflight(request, env);
    }
    if (!isAllowedHttpcOrigin(request.headers.get('origin'), request.url, env)) {
      return new Response('Forbidden origin', {
        status: 403,
        headers: { 'cache-control': 'no-store' },
      });
    }
    const resp = await handleMe(request, env);
    const headers = new Headers(resp.headers);
    applyHttpcCorsHeaders(headers, request, env);
    return new Response(resp.body, { status: resp.status, headers });
  }

  if (pathname === '/api/dwelling' || pathname.startsWith('/api/dwelling/')) {
    return handleDwellingRequest(request, env);
  }

  if (pathname === '/api/httpc/config') {
    return handleHttpcConfig(request, env, httpcDeps);
  }

  if (pathname === '/api/httpc/issue') {
    return handleHttpcIssue(request, env, httpcDeps);
  }

  if (pathname === '/api/httpc/exec') {
    return handleHttpcExec(request, env, httpcDeps);
  }

  if (pathname === '/httpc-shell' || pathname.startsWith('/httpc-shell/')) {
    return handleHttpcShellRoute(request, env, httpcDeps);
  }

  // Local single-worker dev convenience (never used when account.aquariuslab.org handles sign-in)
  if (env.DEV_LOCAL_AUTH === '1') {
    if (pathname === '/signin') {
      return handleSignIn(request, env);
    }
    if (pathname === '/auth') {
      return handleAuthCallback(request, env, { defaultRedirect: '/' });
    }
  }

  if (pathname === '/wisp' || pathname === '/wisp/' || pathname.startsWith('/wisp/')) {
    return handleWispUpgrade(request, env);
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

  return renderNotFoundPage('computer');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return paused(request) ?? handleComputerRequest(request, env);
  },
};
