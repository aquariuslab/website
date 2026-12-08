#!/bin/bash
# deploy.sh: build and deploy computer.aquariuslab.org to Cloudflare Workers
# Uses the same Cloudflare account as visualizer.aquariuslab.org (CLOUDFLARE_NEW_ACCOUNT_ID)
# via /usr/local/bin/mini-envstack run --, sharing D1 database aquariuslab-accounts.
#
# Prerequisites before first deploy:
#   1. Create shared D1 database once (or reuse database_id from deploy-account.sh):
#        /usr/local/bin/mini-envstack run -- /bin/sh -c 'CLOUDFLARE_API_TOKEN="$CLOUDFLARE_NEW_API_TOKEN" CLOUDFLARE_ACCOUNT_ID="$CLOUDFLARE_NEW_ACCOUNT_ID" npx wrangler d1 create aquariuslab-accounts'
#      and set database_id in wrangler.toml (or pass D1_DATABASE_ID env var).
#   2. Deploy account.aquariuslab.org with ./deploy-account.sh.
#
# Usage: ./deploy.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

echo "Building client bundle..."
npm run build:client

# Verify all static assets fit Cloudflare Workers' 25 MiB per-file limit
while IFS= read -r -d '' f; do
  sz="$(stat -f%z "$f" 2>/dev/null || stat -c%s "$f")"
  if [ "$sz" -ge 26214400 ]; then
    echo "ERROR: static asset $f is $sz bytes (>= 25 MiB limit)" >&2
    exit 2
  fi
done < <(find "$ROOT/dist/client" -type f -print0)

if grep -q '00000000-0000-0000-0000-000000000000' "$ROOT/wrangler.toml"; then
  if [ -z "${D1_DATABASE_ID:-}" ]; then
    echo "ERROR: wrangler.toml still has placeholder D1 database_id. Create aquariuslab-accounts and update wrangler.toml or set D1_DATABASE_ID." >&2
    exit 2
  fi
fi

WRANGLER_CFG="$ROOT/wrangler.toml"
TMP_CFG=""
cleanup() {
  [ -n "$TMP_CFG" ] && rm -f "$TMP_CFG" || true
}
trap cleanup EXIT

if [ -n "${D1_DATABASE_ID:-}" ]; then
  TMP_CFG="$(mktemp "$ROOT/.wrangler-deploy.XXXXXX.toml")"
  sed "s/00000000-0000-0000-0000-000000000000/$D1_DATABASE_ID/g" "$ROOT/wrangler.toml" > "$TMP_CFG"
  WRANGLER_CFG="$TMP_CFG"
fi

echo "Applying remote D1 migrations to aquariuslab-accounts..."
/usr/local/bin/mini-envstack run -- /bin/sh -c \
  'CLOUDFLARE_API_TOKEN="$CLOUDFLARE_NEW_API_TOKEN" CLOUDFLARE_ACCOUNT_ID="$CLOUDFLARE_NEW_ACCOUNT_ID" CI=1 npx --yes wrangler@4 d1 migrations apply aquariuslab-accounts --remote --config "'"$WRANGLER_CFG"'"'

echo "Deploying Cloudflare Worker aquarius-computer to computer.aquariuslab.org..."
/usr/local/bin/mini-envstack run -- /bin/sh -c '
  export CLOUDFLARE_API_TOKEN="$CLOUDFLARE_NEW_API_TOKEN"
  export CLOUDFLARE_ACCOUNT_ID="$CLOUDFLARE_NEW_ACCOUNT_ID"
  VAR_ARGS=""
  if [ -n "${TURNSTILE_SITE_KEY:-}" ]; then
    VAR_ARGS="--var TURNSTILE_SITE_KEY:$TURNSTILE_SITE_KEY"
  fi
  # shellcheck disable=SC2086
  npx --yes wrangler@4 deploy --config "'"$WRANGLER_CFG"'" $VAR_ARGS
'

ip="$(dig +short computer.aquariuslab.org @1.1.1.1 | grep -E '^[0-9.]+$' | head -1 || true)"
if [ -n "$ip" ]; then
  for i in 1 2 3 4 5 6; do
    code="$(curl -s -o /dev/null -w '%{http_code}' --resolve "computer.aquariuslab.org:443:$ip" "https://computer.aquariuslab.org/api/me" || true)"
    if [ "$code" = "200" ]; then
      echo "LIVE https://computer.aquariuslab.org (GET /api/me -> 200)"
      exit 0
    fi
    sleep 5
  done
  echo "Deployed, but https://computer.aquariuslab.org/api/me returned HTTP ${code:-none}" >&2
  exit 1
else
  echo "Deployed. DNS for computer.aquariuslab.org not yet propagated."
fi
