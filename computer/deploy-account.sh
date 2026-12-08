#!/bin/bash
# deploy-account.sh: deploy account.aquariuslab.org to Cloudflare Workers
# Uses the same Cloudflare account as visualizer.aquariuslab.org (CLOUDFLARE_NEW_ACCOUNT_ID)
# via /usr/local/bin/mini-envstack run --, backed by shared D1 database aquariuslab-accounts.
#
# Prerequisites before first deploy:
#   1. Run `scribe revise` on every file in copy/ before deploying.
#   2. Create shared D1 database once:
#        /usr/local/bin/mini-envstack run -- /bin/sh -c 'CLOUDFLARE_API_TOKEN="$CLOUDFLARE_NEW_API_TOKEN" CLOUDFLARE_ACCOUNT_ID="$CLOUDFLARE_NEW_ACCOUNT_ID" npx wrangler d1 create aquariuslab-accounts'
#      and set database_id in wrangler.account.toml (and wrangler.toml) or pass D1_DATABASE_ID.
#   3. Ensure RESEND_API_KEY, TURNSTILE_SITE_KEY, and TURNSTILE_SECRET_KEY are present in mini-envstack.
#
# Usage: ./deploy-account.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

if grep -q '00000000-0000-0000-0000-000000000000' "$ROOT/wrangler.account.toml"; then
  if [ -z "${D1_DATABASE_ID:-}" ]; then
    echo "ERROR: wrangler.account.toml still has placeholder D1 database_id. Create aquariuslab-accounts and update wrangler.account.toml or set D1_DATABASE_ID." >&2
    exit 2
  fi
fi

TMP_CFG="$(mktemp "$ROOT/.wrangler-account-deploy.XXXXXX.toml")"
cleanup() {
  rm -f "$TMP_CFG" || true
}
trap cleanup EXIT

cp "$ROOT/wrangler.account.toml" "$TMP_CFG"
if [ -n "${D1_DATABASE_ID:-}" ]; then
  sed -i.bak "s/00000000-0000-0000-0000-000000000000/$D1_DATABASE_ID/g" "$TMP_CFG" && rm -f "$TMP_CFG.bak"
fi

echo "Applying remote D1 migrations to aquariuslab-accounts..."
/usr/local/bin/mini-envstack run -- /bin/sh -c \
  'CLOUDFLARE_API_TOKEN="$CLOUDFLARE_NEW_API_TOKEN" CLOUDFLARE_ACCOUNT_ID="$CLOUDFLARE_NEW_ACCOUNT_ID" CI=1 npx --yes wrangler@4 d1 migrations apply aquariuslab-accounts --remote --config "'"$TMP_CFG"'"'

echo "Deploying Cloudflare Worker aquarius-account to account.aquariuslab.org..."
/usr/local/bin/mini-envstack run -- /bin/sh -c '
  export CLOUDFLARE_API_TOKEN="$CLOUDFLARE_NEW_API_TOKEN"
  export CLOUDFLARE_ACCOUNT_ID="$CLOUDFLARE_NEW_ACCOUNT_ID"
  VAR_ARGS=""
  if [ -n "${TURNSTILE_SITE_KEY:-}" ]; then
    VAR_ARGS="$VAR_ARGS --var TURNSTILE_SITE_KEY:$TURNSTILE_SITE_KEY"
  fi
  if [ -n "${X_CLIENT_ID:-}" ]; then
    VAR_ARGS="$VAR_ARGS --var X_CLIENT_ID:$X_CLIENT_ID"
  fi
  # shellcheck disable=SC2086
  npx --yes wrangler@4 deploy --config "'"$TMP_CFG"'" $VAR_ARGS
  if [ -n "${RESEND_API_KEY:-}" ]; then
    printf "%s" "$RESEND_API_KEY" | npx --yes wrangler@4 secret put RESEND_API_KEY --config "'"$TMP_CFG"'"
  fi
  if [ -n "${TURNSTILE_SECRET_KEY:-}" ]; then
    printf "%s" "$TURNSTILE_SECRET_KEY" | npx --yes wrangler@4 secret put TURNSTILE_SECRET_KEY --config "'"$TMP_CFG"'"
  fi
  if [ -n "${X_CLIENT_SECRET:-}" ]; then
    printf "%s" "$X_CLIENT_SECRET" | npx --yes wrangler@4 secret put X_CLIENT_SECRET --config "'"$TMP_CFG"'"
  fi
'

ip="$(dig +short account.aquariuslab.org @1.1.1.1 | grep -E '^[0-9.]+$' | head -1 || true)"
if [ -n "$ip" ]; then
  for i in 1 2 3 4 5 6; do
    code="$(curl -s -o /dev/null -w '%{http_code}' --resolve "account.aquariuslab.org:443:$ip" "https://account.aquariuslab.org/signin" || true)"
    if [ "$code" = "200" ]; then
      echo "LIVE https://account.aquariuslab.org (GET /signin -> 200)"
      exit 0
    fi
    sleep 5
  done
  echo "Deployed, but https://account.aquariuslab.org/signin returned HTTP ${code:-none}" >&2
  exit 1
else
  echo "Deployed. DNS for account.aquariuslab.org not yet propagated."
fi
