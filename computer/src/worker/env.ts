export interface Env {
  DB: D1Database;
  RELAY_LIMITER?: DurableObjectNamespace;
  ASSETS?: Fetcher;
  APP_ORIGIN?: string;
  ACCOUNT_ORIGIN?: string;
  COOKIE_DOMAIN?: string;
  COOKIE_SECURE?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  EMAIL_DISABLE_SEND?: string;
  MAX_EMAILS_PER_DAY?: string;
  RELAY_MAX_CONCURRENT_CONNS?: string;
  RELAY_MAX_CONNS_PER_HOUR?: string;
  RELAY_MAX_BYTES_PER_DAY?: string;
  HTTPC_EPOCH?: string;
  HTTPC_MAX_RESPONSE_BYTES?: string;
  DEV_AUTH_ECHO?: string;
  DEV_LOCAL_AUTH?: string;
  X_CLIENT_ID?: string;
  X_CLIENT_SECRET?: string;
  X_OAUTH_SCOPE?: string;
  X_OAUTH_AUTHORIZE_URL?: string;
  X_OAUTH_TOKEN_URL?: string;
  X_OAUTH_USERINFO_URL?: string;
}

export const DEFAULT_APP_ORIGIN = 'https://computer.aquariuslab.org';
export const DEFAULT_VISUALIZER_ORIGIN = 'https://visualizer.aquariuslab.org';
export const DEFAULT_ACCOUNT_ORIGIN = 'https://account.aquariuslab.org';
export const DEFAULT_COOKIE_DOMAIN = '.aquariuslab.org';
export const DEFAULT_EMAIL_FROM = 'signin@aquariuslab.org';
export const SESSION_COOKIE_NAME = 'aq_session';
export const OAUTH_STATE_COOKIE_NAME = 'aq_oauth_state';
export const SIGNIN_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
export const OAUTH_STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
export const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;

export const DEFAULT_X_OAUTH_AUTHORIZE_URL = 'https://x.com/i/oauth2/authorize';
export const DEFAULT_X_OAUTH_TOKEN_URL = 'https://api.x.com/2/oauth2/token';
export const DEFAULT_X_OAUTH_USERINFO_URL = 'https://api.x.com/2/users/me';
export const DEFAULT_X_OAUTH_SCOPE = 'users.read tweet.read';
