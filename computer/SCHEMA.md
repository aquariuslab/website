# Shared Account Schema (`aquariuslab-accounts`)

One Cloudflare D1 database, **`aquariuslab-accounts`**, is shared by:

- `account.aquariuslab.org` — sign-in (`/signin`, `/auth`, `/signout`), API key management (`/account`), `/privacy`, `/terms`
- `computer.aquariuslab.org` — browser terminals and Wisp relay
- `api.aquariuslab.org` — API Worker
- `mcp.aquariuslab.org` — MCP Worker (`aquarius-mcp`)

## Conventions

- **D1 binding name**: `DB`
- **Timestamps**: Unix epoch milliseconds (`INTEGER`, i.e., `Date.now()`).
- **Session cookie**:
  - Name: `aq_session`
  - Value: 64 lowercase hex characters (32 random bytes)
  - Flags: `HttpOnly; Secure; SameSite=Lax; Domain=.aquariuslab.org; Path=/; Max-Age=2592000` (30 days)
  - Storage: `sessions.session_hash = hex(SHA-256(utf8(cookieValue)))`
- **API keys**:
  - Header convention: `Authorization: Bearer <raw_key>` (or `X-API-Key: <raw_key>`)
  - Format: `aqk_` followed by 64 lowercase hex characters (32 random bytes, 68 chars total)
  - Display prefix: `key_prefix` = first 12 characters (`aqk_<8 hex>`), non-secret, for display on `/account`
  - Storage: `api_keys.key_hash = hex(SHA-256(utf8(rawKey)))`. The raw key is shown once at creation and never stored.

## Schema (`migrations/0001_init.sql`)

```sql
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  last_signin_at INTEGER
);

CREATE TABLE IF NOT EXISTS signin_tokens (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  next_url TEXT,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  request_ip TEXT
);
CREATE INDEX IF NOT EXISTS idx_signin_tokens_expires ON signin_tokens(expires_at);

CREATE TABLE IF NOT EXISTS sessions (
  session_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sessions_account ON sessions(account_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  name TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  last_used_at INTEGER,
  revoked_at INTEGER,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_api_keys_account ON api_keys(account_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);

CREATE TABLE IF NOT EXISTS signin_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL,
  email TEXT NOT NULL,
  signed_in_at INTEGER NOT NULL,
  client_ip TEXT
);
CREATE INDEX IF NOT EXISTS idx_signin_events_account ON signin_events(account_id);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  window_start INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS relay_connections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL,
  session_hash TEXT NOT NULL,
  target_host TEXT NOT NULL,
  resolved_ip TEXT,
  target_port INTEGER NOT NULL,
  allowed INTEGER NOT NULL,
  deny_reason TEXT,
  bytes_in INTEGER NOT NULL DEFAULT 0,
  bytes_out INTEGER NOT NULL DEFAULT 0,
  opened_at INTEGER NOT NULL,
  closed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_relay_connections_account ON relay_connections(account_id, opened_at);
```

## Queries Allowed for Other Workers (`computer`, `api`, `mcp`)

Other Workers treat `accounts`, `signin_tokens`, `signin_events`, and `rate_limits` as owned by `account.aquariuslab.org`. They run only the following two lookups (plus optional `last_seen_at` / `last_used_at` timestamp updates, and `computer` writes to `relay_connections`):

### 1. Session lookup by cookie hash

Given cookie `aq_session` (must match `/^[0-9a-f]{64}$/i`), compute `session_hash = sha256Hex(rawCookie)` and `now = Date.now()`:

```sql
SELECT s.session_hash, s.account_id, a.email, s.expires_at
FROM sessions s
JOIN accounts a ON a.id = s.account_id
WHERE s.session_hash = ?1
  AND s.expires_at > ?2;
```

Bindings: `[sessionHash, nowMs]`.
Returns `null` if missing or expired.

Optional touch (throttled or best-effort):

```sql
UPDATE sessions SET last_seen_at = ?1 WHERE session_hash = ?2;
```

### 2. API-key lookup by key hash

Given bearer/header API key (must match `/^aqk_[0-9a-f]{64}$/i`), compute `key_hash = sha256Hex(rawKey)` and `now = Date.now()`:

```sql
SELECT k.id AS key_id, k.account_id, a.email, k.name, k.key_prefix, k.created_at, k.last_used_at
FROM api_keys k
JOIN accounts a ON a.id = k.account_id
WHERE k.key_hash = ?1
  AND k.revoked_at IS NULL;
```

Bindings: `[keyHash]`.
Returns `null` if missing or revoked (`revoked_at IS NOT NULL`).

Record last-use time when the key authenticates a request (may be executed via `ctx.waitUntil(...)` or inline):

```sql
UPDATE api_keys SET last_used_at = ?1 WHERE id = ?2 AND revoked_at IS NULL;
```

Bindings: `[nowMs, keyId]`.

## Unauthenticated Browser Redirect Rule

Sites that require browser sign-in (such as `computer.aquariuslab.org`) redirect unauthenticated visitors to:

```
https://account.aquariuslab.org/signin?next=<encodeURIComponent(currentUrl)>
```

`account.aquariuslab.org` accepts `next` only when it parses as an `https:` URL whose hostname is `aquariuslab.org` or a subdomain of `.aquariuslab.org` (no userinfo, no other hosts). Otherwise `next` is ignored and `/auth` redirects to `/account`.
