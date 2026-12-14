#!/bin/bash
# deploy.sh: deploy aquarius-boot Worker + BOOT_WRITE_SECRET to https://boot.aquariuslab.org
# Requires CLOUDFLARE_API_TOKEN (or CLOUDFLARE_NEW_API_TOKEN), CLOUDFLARE_ACCOUNT_ID (or CLOUDFLARE_NEW_ACCOUNT_ID),
# and AQUARIUS_BOOT_WRITE_SECRET in the caller's environment. Never prints secrets.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

export CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN:-${CLOUDFLARE_NEW_API_TOKEN:-}}"
export CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-${CLOUDFLARE_NEW_ACCOUNT_ID:-}}"
: "${CLOUDFLARE_API_TOKEN:?CLOUDFLARE_API_TOKEN is required}"
: "${CLOUDFLARE_ACCOUNT_ID:?CLOUDFLARE_ACCOUNT_ID is required}"

npx --yes wrangler@4 deploy

if [ -n "${AQUARIUS_BOOT_WRITE_SECRET:-}" ]; then
  printf "%s" "$AQUARIUS_BOOT_WRITE_SECRET" | npx --yes wrangler@4 secret put BOOT_WRITE_SECRET
fi
