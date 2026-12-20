#!/bin/sh
# native jolt softspace installer (clones directly from git.colony.technology/jolt)
# usage:
#   curl --fail --silent --show-error --location https://aquariuslab.org/jolt/install.sh | sh
#   sh install.sh [--preview] [--launch] [--dir <path>] [--bin-dir <path>] [--port <num>]
set -eu

jolt_dir="${JOLT_DIR:-$HOME/jolt}"
jolt_bin_dir="${JOLT_BIN_DIR:-$HOME/.local/bin}"
jolt_repo_url="${JOLT_REPO_URL:-https://git.colony.technology/jolt}"
jolt_port="${JOLT_PORT:-17660}"
jolt_harness_port="${JOLT_HARNESS_PORT:-17670}"
preview=0
launch=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --preview|--dry-run) preview=1; shift ;;
    --launch) launch=1; shift ;;
    --dir) jolt_dir="$2"; shift 2 ;;
    --bin-dir) jolt_bin_dir="$2"; shift 2 ;;
    --repo) jolt_repo_url="$2"; shift 2 ;;
    --port) jolt_port="$2"; shift 2 ;;
    -h|--help)
      echo "jolt native softspace installer"
      echo "  source:   https://git.colony.technology/jolt"
      echo "  options:  --preview | --launch | --dir <path> | --bin-dir <path> | --port <num>"
      exit 0
      ;;
    *)
      echo "jolt install error: unknown option $1" >&2
      exit 2
      ;;
  esac
done

host_os="$(uname -s | tr '[:upper:]' '[:lower:]')"
host_arch="$(uname -m | tr '[:upper:]' '[:lower:]')"

echo "jolt native softspace installer (${host_os}/${host_arch})"
echo "  source:   ${jolt_repo_url}"
echo "  dir:      ${jolt_dir}"
echo "  bin-dir:  ${jolt_bin_dir}"

if [ "$preview" -eq 1 ]; then
  echo "  mode:     preview (no files modified)"
  exit 0
fi

for req in git python3 make; do
  if ! command -v "$req" >/dev/null 2>&1; then
    echo "jolt install error: ${req} is required" >&2
    exit 1
  fi
done

mkdir -p "$jolt_bin_dir"

if [ -d "$jolt_dir/.git" ]; then
  echo "jolt: updating native checkout in ${jolt_dir}"
  git -C "$jolt_dir" pull --ff-only origin main
else
  echo "jolt: cloning native repository from ${jolt_repo_url}"
  git clone --depth 1 "$jolt_repo_url" "$jolt_dir"
fi

if [ "$host_os" = "darwin" ] && xcode-select -p >/dev/null 2>&1; then
  echo "jolt: building native apple metal softspace cavity, harness, and prism"
  make -C "$jolt_dir/softspace" metal harness prism
elif command -v nvcc >/dev/null 2>&1; then
  echo "jolt: building native nvidia cuda softspace cavity, harness, and prism"
  make -C "$jolt_dir/softspace" cuda harness prism
else
  echo "jolt: building native iso c11 softspace harness and prism"
  make -C "$jolt_dir/softspace" harness prism
fi

chmod +x \
  "$jolt_dir/softspace/jolt-softspace" \
  "$jolt_dir/softspace/jolt-harness" \
  "$jolt_dir/softspace/jolt_softspace_server.py" \
  "$jolt_dir/softspace/jolt_softspace_cpu.py"

ln -sf "$jolt_dir/softspace/jolt-softspace" "$jolt_bin_dir/jolt-softspace"
ln -sf "$jolt_dir/softspace/jolt-harness" "$jolt_bin_dir/jolt-harness"

echo "jolt native softspace ready:"
echo "  ui:       http://127.0.0.1:${jolt_port}"
echo "  harness:  http://127.0.0.1:${jolt_harness_port}"
echo "  run ui:   ${jolt_bin_dir}/jolt-softspace --port ${jolt_port}"
echo "  run api:  ${jolt_bin_dir}/jolt-harness serve <model> --host 127.0.0.1 --port ${jolt_harness_port}"

if [ "$launch" -eq 1 ]; then
  exec "$jolt_bin_dir/jolt-softspace" --port "$jolt_port"
fi
