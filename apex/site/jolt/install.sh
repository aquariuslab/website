#!/bin/sh
# jolt softspace cavity installer (Theorem A20 / CREATURE-LATTICE-002)
# Usage:
#   curl -fsSL https://aquariuslab.org/jolt/install.sh | sh
#   curl -fsSL https://aquariuslab.org/jolt/install.sh | JOLT_MODEL="hf:bartowski/DeepSeek-R1-Distill-Qwen-7B-GGUF:DeepSeek-R1-Distill-Qwen-7B-IQ4_XS.gguf" sh
set -eu

JOLT_HOME="${JOLT_HOME:-$HOME/Projects/jolt-creature-002}"
JOLT_BIN_DIR="${JOLT_BIN_DIR:-$HOME/.local/bin}"
JOLT_PORT="${JOLT_PORT:-17650}"
JOLT_MODEL="${JOLT_MODEL:-hf:bartowski/DeepSeek-R1-Distill-Qwen-7B-GGUF:DeepSeek-R1-Distill-Qwen-7B-IQ4_XS.gguf}"
OS="$(uname -s)"
ARCH="$(uname -m)"

echo "jolt softspace cavity installer ($OS / $ARCH)"
mkdir -p "$JOLT_HOME" "$JOLT_BIN_DIR" "$JOLT_HOME/models" "$JOLT_HOME/bundles" "$JOLT_HOME/state"

if ! command -v python3 >/dev/null 2>&1; then
  echo "error: python3 is required" >&2
  exit 1
fi

if [ "$OS" = "Darwin" ]; then
  if ! command -v llama-server >/dev/null 2>&1; then
    if command -v brew >/dev/null 2>&1; then
      echo "[jolt] installing llama.cpp Metal runtime via Homebrew..."
      brew install llama.cpp
    else
      echo "error: install Homebrew or llama-server first" >&2
      exit 1
    fi
  fi
  if [ -f "$JOLT_HOME/jolt_cavity_metal.mm" ] && [ ! -x "$JOLT_HOME/jolt_cavity_metal" ]; then
    echo "[jolt] compiling native Apple Metal cavity host..."
    clang++ -std=c++17 -O3 -ObjC++ -fobjc-arc \
      -framework Metal -framework Foundation \
      "$JOLT_HOME/jolt_cavity_metal.mm" -o "$JOLT_HOME/jolt_cavity_metal"
  fi
fi

if [ -f "$JOLT_HOME/jolt" ]; then
  cp "$JOLT_HOME/jolt" "$JOLT_BIN_DIR/jolt"
  chmod +x "$JOLT_BIN_DIR/jolt"
fi

if [ -x "$JOLT_BIN_DIR/jolt" ] && [ -f "$JOLT_HOME/jolt_resolve.py" ]; then
  echo "[jolt] mounting open-weight model: $JOLT_MODEL"
  JOLT_HOME="$JOLT_HOME" JOLT_PORT="$JOLT_PORT" "$JOLT_BIN_DIR/jolt" mount "$JOLT_MODEL"
fi

echo ""
echo "jolt softspace cavity ready:"
echo "  speech   : http://127.0.0.1:${JOLT_PORT}/v1/chat/completions  (Logos: clean speech, zero CoT stream)"
echo "  thoughts : http://127.0.0.1:${JOLT_PORT}/v1/jolt/thoughts/latest  (Nous: sensory state + inner thought)"
echo "  health   : http://127.0.0.1:${JOLT_PORT}/healthz"
echo "  cli      : jolt status | jolt ask \"...\" | jolt thought [--lang ...] | jolt mount <model>"
