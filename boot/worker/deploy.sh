#!/bin/bash
# deploy.sh: deploy aquarius-boot Worker + BOOT_WRITE_SECRET to https://boot.aquariuslab.org
# Uses CLOUDFLARE_NEW_* and AQUARIUS_BOOT_WRITE_SECRET from mini-envstack; never prints secrets.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

/usr/local/bin/mini-envstack run -- /bin/sh -c '
  CLOUDFLARE_API_TOKEN="$CLOUDFLARE_NEW_API_TOKEN" \
  CLOUDFLARE_ACCOUNT_ID="$CLOUDFLARE_NEW_ACCOUNT_ID" \
  npx --yes wrangler@4 deploy
'

/usr/local/bin/mini-envstack run -- /bin/sh -c '
  printf "%s" "$AQUARIUS_BOOT_WRITE_SECRET" | \
  CLOUDFLARE_API_TOKEN="$CLOUDFLARE_NEW_API_TOKEN" \
  CLOUDFLARE_ACCOUNT_ID="$CLOUDFLARE_NEW_ACCOUNT_ID" \
  npx --yes wrangler@4 secret put BOOT_WRITE_SECRET
'

for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
  ip="$(dig +short boot.aquariuslab.org @1.1.1.1 | grep -E '^[0-9.]+$' | head -1 || true)"
  resolve_args=()
  if [ -n "$ip" ]; then
    resolve_args=(--resolve "boot.aquariuslab.org:443:$ip")
  fi
  root_code="$(curl -s -o /dev/null -w '%{http_code}' ${resolve_args[@]+"${resolve_args[@]}"} "https://boot.aquariuslab.org/" || true)"
  state_code="$(curl -s -o /dev/null -w '%{http_code}' ${resolve_args[@]+"${resolve_args[@]}"} "https://boot.aquariuslab.org/api/state" || true)"
  unauth_code="$(curl -s -o /dev/null -w '%{http_code}' ${resolve_args[@]+"${resolve_args[@]}"} -X POST -H 'Content-Type: application/json' -d '{}' "https://boot.aquariuslab.org/api/ingest" || true)"
  if [ "$root_code" = "200" ] && [ "$state_code" = "200" ] && [ "$unauth_code" = "401" ]; then
    echo "LIVE https://boot.aquariuslab.org/ (root=$root_code state=$state_code unauth_ingest=$unauth_code)"
    exit 0
  fi
  sleep 5
done

echo "Deployed, waiting for TLS/DNS propagation at https://boot.aquariuslab.org" >&2
exit 1
