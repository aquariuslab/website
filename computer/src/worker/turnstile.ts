import type { Env } from './env';

export interface TurnstileResult {
  ok: boolean;
  error?: string;
}

export type TurnstileVerifier = (
  token: string,
  remoteIp: string | null,
  env: Env
) => Promise<TurnstileResult>;

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TEST_ALWAYS_PASS_SECRET = '1x0000000000000000000000000000000AA';

export const defaultTurnstileVerifier: TurnstileVerifier = async (token, remoteIp, env) => {
  const trimmed = token.trim();
  if (!trimmed) {
    return { ok: false, error: 'missing Turnstile verification.' };
  }

  // Local development bypass when DEV_AUTH_ECHO=1 and no secret is configured
  if (String(env.DEV_AUTH_ECHO) === '1' && (!env.TURNSTILE_SECRET_KEY || env.TURNSTILE_SECRET_KEY === TEST_ALWAYS_PASS_SECRET)) {
    if (trimmed === 'dev-fail') {
      return { ok: false, error: 'Turnstile check failed.' };
    }
    return { ok: true };
  }

  const secret = env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: false, error: 'sign-in verification is not configured.' };
  }

  const body = new URLSearchParams();
  body.set('secret', secret);
  body.set('response', trimmed);
  if (remoteIp) {
    body.set('remoteip', remoteIp);
  }

  try {
    const resp = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!resp.ok) {
      return { ok: false, error: 'verification service error.' };
    }
    const data = (await resp.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (data.success) {
      return { ok: true };
    }
    return { ok: false, error: 'verification failed. try again.' };
  } catch {
    return { ok: false, error: 'could not reach verification service.' };
  }
};
