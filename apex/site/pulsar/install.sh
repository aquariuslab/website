#!/bin/sh
set -eu

repo_url="${PULSAR_REPO:-https://git.colony.technology/pulsar.git}"
install_dir="${PULSAR_DIR:-$HOME/.local/share/pulsar}"
bin_dir="${PULSAR_BIN_DIR:-$HOME/.local/bin}"

mkdir -p "$(dirname "$install_dir")" "$bin_dir"

if [ -d "$install_dir/.git" ]; then
  git -C "$install_dir" pull --ff-only origin main
else
  git clone --depth 1 "$repo_url" "$install_dir"
fi

if command -v cc >/dev/null 2>&1; then
  cc -O3 -std=c11 -Wall -Wextra -Werror -ffp-contract=off \
    "$install_dir/src/pbit_core.c" \
    "$install_dir/src/highwayman_core.c" \
    "$install_dir/src/pulsar_core.c" \
    "$install_dir/src/pulsar_cli.c" \
    -o "$install_dir/bin/pulsar"
  echo "[pulsar] compiled native iso c11 cli"
fi

chmod +x "$install_dir/bin/pulsar.mjs"
if [ -x "$install_dir/bin/pulsar" ] && ! command -v node >/dev/null 2>&1; then
  ln -sf "$install_dir/bin/pulsar" "$bin_dir/pulsar"
else
  ln -sf "$install_dir/bin/pulsar.mjs" "$bin_dir/pulsar"
fi

echo "[pulsar] installed -> $bin_dir/pulsar"
"$bin_dir/pulsar" verify --scale 100
