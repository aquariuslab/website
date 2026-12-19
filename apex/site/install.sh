#!/usr/bin/env sh
# Aquarius Portable User-Local Installer (`S14` — macOS arm64 Metal & Linux NVIDIA CUDA)
# plus the aquarius computer desktop app (macOS and Linux; Windows uses install.ps1).
#
# Usage:
#   curl -fsSL https://aquariuslab.org/install.sh | sh
#   curl -fsSL https://raw.githubusercontent.com/aquariuslab/computer/main/install.sh | sh -s -- --desktop-only
#
# Guarantees:
#   - User-local install to ~/.local (~/.local/bin/aq, ~/.local/lib/libaquarius.{dylib,so},
#     ~/.local/include/aquarius.h, ~/.local/share/aquarius/current) with zero sudo/root.
#   - Fail-closed SHA-256 verification BEFORE archive extraction.
#   - Automatic hardware & compiler detection (compiles Apple Metal host + libaquarius.dylib
#     on macOS when clang++ is available; compiles NVIDIA CUDA host + libaquarius.so on Linux
#     when nvcc / g++ is available).
#   - Idempotent install, --upgrade, --rollback, --uninstall, and --preview / --dry-run.
#   - Never modifies ~/.zshrc, ~/.bashrc, ~/.profile, or any shell configuration file.
#   - Desktop app: ~/.local/share/aquarius/desktop, ~/.local/bin/aquarius-computer, and
#     ~/Applications/Aquarius Computer.app (macOS) or
#     ~/.local/share/applications/aquarius-computer.desktop (Linux).
set -eu

VERSION="1.4.0"
BASE_URL="https://aquariuslab.org/releases"
GITHUB_RELEASE_BASE="https://github.com/aquariuslab/computer/releases/download"
PREFIX="${HOME}/.local"
BIN_DIR=""
LIB_DIR=""
INC_DIR=""
SHARE_DIR=""
FROM_TARBALL=""
CHECKSUM_FILE=""
EXPECTED_SHA256=""
PREVIEW=0
SMOKE_CHECK=1
NATIVE_BUILD=1
ACTION="install"
DESKTOP=1
DESKTOP_ONLY=0
DESKTOP_SOURCE=""
DESKTOP_REPO_URL="https://git.aquariuslab.org/aquariuslab/computer.git"
DESKTOP_TARBALL_URL="https://codeload.github.com/aquariuslab/computer/tar.gz/refs/heads/main"
MAC_APP_DIR="${HOME}/Applications/Aquarius Computer.app"
LINUX_DESKTOP_FILE="${XDG_DATA_HOME:-${HOME}/.local/share}/applications/aquarius-computer.desktop"

usage() {
  cat <<'EOF'
Aquarius portable user-local installer (macOS arm64 Metal & Linux NVIDIA CUDA)

Usage:
  curl -fsSL https://aquariuslab.org/install.sh | sh
  sh install.sh [options]

Lifecycle modes:
  (default)                   Idempotent install into ~/.local
  --upgrade                   Upgrade active release and preserve prior release for --rollback
  --rollback                  Atomically roll back ~/.local/share/aquarius/current to previous release
  --uninstall                 Remove Aquarius binaries, shared library, header, and share directory
  --preview, --dry-run        Print detected host, source, checksum, and target paths without writing

Options:
  --version <ver>             Release version (default: 1.4.0)
  --prefix <dir>              User-local prefix (default: ~/.local)
  --bin-dir <dir>             Override executable directory (default: <prefix>/bin)
  --lib-dir <dir>             Override shared library directory (default: <prefix>/lib)
  --include-dir <dir>         Override C header directory (default: <prefix>/include)
  --share-dir <dir>           Override release directory (default: <prefix>/share/aquarius)
  --from-tarball <path>       Install offline from a local .tar.gz archive (zero network calls)
  --checksum-file <path>      SHA256SUMS file for archive verification (GNU or BSD format)
  --sha256 <hex>              Explicit expected 64-char SHA-256 hex digest
  --base-url <url>            Primary release base URL (default: https://aquariuslab.org/releases)
  --no-native-build           Skip compiling native GPU host & C shared library during install
  --no-smoke-check            Skip offline post-install `aq capacity --json` self-check

Desktop app (aquarius computer: offline-first computer UI, water / sapphire visualizer,
colony suite, and the native softspace engine bridge in a frameless app window):
  --desktop-only              Install only the desktop app (no engine release download)
  --no-desktop                Skip the desktop app
  --desktop-source <dir>      Install the desktop app from a local app/ directory
  -h, --help                  Show this help
EOF
}

require_arg() {
  if [ "$2" -lt 2 ]; then
    echo "install.sh: missing value for option: $1" >&2
    exit 2
  fi
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --preview|--dry-run) PREVIEW=1; shift ;;
    --upgrade) ACTION="upgrade"; shift ;;
    --rollback) ACTION="rollback"; shift ;;
    --uninstall) ACTION="uninstall"; shift ;;
    --no-smoke-check) SMOKE_CHECK=0; shift ;;
    --no-native-build) NATIVE_BUILD=0; shift ;;
    --version) require_arg "$1" "$#"; VERSION="$2"; shift 2 ;;
    --prefix) require_arg "$1" "$#"; PREFIX="$2"; shift 2 ;;
    --bin-dir) require_arg "$1" "$#"; BIN_DIR="$2"; shift 2 ;;
    --lib-dir) require_arg "$1" "$#"; LIB_DIR="$2"; shift 2 ;;
    --include-dir) require_arg "$1" "$#"; INC_DIR="$2"; shift 2 ;;
    --share-dir) require_arg "$1" "$#"; SHARE_DIR="$2"; shift 2 ;;
    --from-tarball) require_arg "$1" "$#"; FROM_TARBALL="$2"; shift 2 ;;
    --checksum-file) require_arg "$1" "$#"; CHECKSUM_FILE="$2"; shift 2 ;;
    --sha256) require_arg "$1" "$#"; EXPECTED_SHA256="$2"; shift 2 ;;
    --base-url) require_arg "$1" "$#"; BASE_URL="$2"; shift 2 ;;
    --desktop-only) DESKTOP_ONLY=1; DESKTOP=1; shift ;;
    --no-desktop) DESKTOP=0; shift ;;
    --desktop-source) require_arg "$1" "$#"; DESKTOP_SOURCE="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "install.sh: unknown option: $1" >&2; exit 2 ;;
  esac
done

[ -n "$BIN_DIR" ] || BIN_DIR="${PREFIX}/bin"
[ -n "$LIB_DIR" ] || LIB_DIR="${PREFIX}/lib"
[ -n "$INC_DIR" ] || INC_DIR="${PREFIX}/include"
[ -n "$SHARE_DIR" ] || SHARE_DIR="${PREFIX}/share/aquarius"

HOST_OS="$(uname -s)"
HOST_ARCH="$(uname -m)"
SHARED_EXT="so"
if [ "$HOST_OS" = "Darwin" ]; then
  SHARED_EXT="dylib"
fi
SHARED_LIB_NAME="libaquarius.${SHARED_EXT}"

NODE_BIN="$(command -v node || true)"
NODE_VER="missing"
NODE_MAJOR=0
if [ -n "$NODE_BIN" ]; then
  NODE_VER="$("$NODE_BIN" -v)"
  NODE_MAJOR="$(printf '%s' "$NODE_VER" | sed 's/^v//' | cut -d. -f1)"
fi

CXX_BIN="$(command -v clang++ || command -v g++ || command -v c++ || true)"
NVCC_BIN="$(command -v nvcc || true)"

# ----------------------------------------------------------------------------
# Mode: --uninstall
# ----------------------------------------------------------------------------
if [ "$ACTION" = "uninstall" ]; then
  echo "Aquarius uninstall (${PREFIX}):"
  if [ "$PREVIEW" -eq 1 ]; then
    echo "  mode:       preview (no files removed)"
    echo "  would remove: ${BIN_DIR}/aq, ${BIN_DIR}/aquarius, ${LIB_DIR}/${SHARED_LIB_NAME}, ${INC_DIR}/aquarius.h, ${SHARE_DIR}"
    echo "  would remove: ${BIN_DIR}/aquarius-computer, ${MAC_APP_DIR}, ${LINUX_DESKTOP_FILE}"
    exit 0
  fi
  rm -f "${BIN_DIR}/aquarius-computer" "${LINUX_DESKTOP_FILE}"
  rm -rf "${MAC_APP_DIR}"
  rm -f "${BIN_DIR}/aq" "${BIN_DIR}/aquarius" \
        "${LIB_DIR}/libaquarius.dylib" "${LIB_DIR}/libaquarius.so" \
        "${INC_DIR}/aquarius.h" "${INC_DIR}/aquarius_guest_bridge.h"
  rm -rf "${SHARE_DIR}"
  echo "  removed:    ${BIN_DIR}/aq, ${BIN_DIR}/aquarius, ${LIB_DIR}/${SHARED_LIB_NAME}, ${INC_DIR}/aquarius.h, ${SHARE_DIR}"
  echo "  removed:    ${BIN_DIR}/aquarius-computer, ${MAC_APP_DIR}, ${LINUX_DESKTOP_FILE}"
  echo "  preserved:  existing shell profiles and non-Aquarius files under ${PREFIX}"
  exit 0
fi

activate_links() {
  _target="$1"
  _supports_sym="$2"
  mkdir -p "${BIN_DIR}" "${LIB_DIR}" "${INC_DIR}" "${SHARE_DIR}"

  if [ "${_supports_sym}" -eq 1 ] && \
     ln -s "${_target}" "${SHARE_DIR}/.current.tmp-$$" 2>/dev/null && \
     mv -f "${SHARE_DIR}/.current.tmp-$$" "${SHARE_DIR}/current" 2>/dev/null && \
     ln -s "${SHARE_DIR}/current/bin/aquarius.js" "${BIN_DIR}/.aq.tmp-$$" 2>/dev/null && \
     mv -f "${BIN_DIR}/.aq.tmp-$$" "${BIN_DIR}/aq" 2>/dev/null && \
     ln -s "${SHARE_DIR}/current/bin/aquarius.js" "${BIN_DIR}/.aquarius.tmp-$$" 2>/dev/null && \
     mv -f "${BIN_DIR}/.aquarius.tmp-$$" "${BIN_DIR}/aquarius" 2>/dev/null; then
    LINK_MODE="symlink"
    if [ -f "${_target}/include/aquarius.h" ]; then
      ln -s "${SHARE_DIR}/current/include/aquarius.h" "${INC_DIR}/.aquarius.h.tmp-$$" 2>/dev/null && \
        mv -f "${INC_DIR}/.aquarius.h.tmp-$$" "${INC_DIR}/aquarius.h"
    fi
    if [ -f "${_target}/include/aquarius_guest_bridge.h" ]; then
      ln -s "${SHARE_DIR}/current/include/aquarius_guest_bridge.h" "${INC_DIR}/.aquarius_guest_bridge.h.tmp-$$" 2>/dev/null && \
        mv -f "${INC_DIR}/.aquarius_guest_bridge.h.tmp-$$" "${INC_DIR}/aquarius_guest_bridge.h"
    fi
    if [ -f "${_target}/lib/${SHARED_LIB_NAME}" ]; then
      ln -s "${SHARE_DIR}/current/lib/${SHARED_LIB_NAME}" "${LIB_DIR}/.${SHARED_LIB_NAME}.tmp-$$" 2>/dev/null && \
        mv -f "${LIB_DIR}/.${SHARED_LIB_NAME}.tmp-$$" "${LIB_DIR}/${SHARED_LIB_NAME}"
    fi
  else
    rm -f "${SHARE_DIR}/.current.tmp-$$" "${BIN_DIR}/.aq.tmp-$$" "${BIN_DIR}/.aquarius.tmp-$$"
    LINK_MODE="wrapper"
    printf '%s\n' "${_target}" > "${SHARE_DIR}/CURRENT_VERSION"
    for cmd in aq aquarius; do
      TMP_WRAP="${BIN_DIR}/.${cmd}.tmp-$$"
      cat > "${TMP_WRAP}" <<WRAPPER_EOF
#!/usr/bin/env sh
exec "${NODE_BIN}" "${_target}/bin/aquarius.js" "\$@"
WRAPPER_EOF
      chmod +x "${TMP_WRAP}"
      mv -f "${TMP_WRAP}" "${BIN_DIR}/${cmd}"
    done
    if [ -f "${_target}/include/aquarius.h" ]; then
      cp -f "${_target}/include/aquarius.h" "${INC_DIR}/aquarius.h"
    fi
    if [ -f "${_target}/include/aquarius_guest_bridge.h" ]; then
      cp -f "${_target}/include/aquarius_guest_bridge.h" "${INC_DIR}/aquarius_guest_bridge.h"
    fi
    if [ -f "${_target}/lib/${SHARED_LIB_NAME}" ]; then
      cp -f "${_target}/lib/${SHARED_LIB_NAME}" "${LIB_DIR}/${SHARED_LIB_NAME}"
    fi
  fi
}

# ----------------------------------------------------------------------------
# Desktop app: aquarius computer
# ----------------------------------------------------------------------------
desktop_download() {
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$1" -o "$2"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$2" "$1"
  else
    return 1
  fi
}

# Prints the path of an app/ directory holding aquarius-computer.mjs and web/index.html.
# $1: scratch directory for downloads (owned and removed by the caller).
desktop_fetch_source() {
  _dl="$1"
  if [ -n "${DESKTOP_SOURCE}" ]; then
    printf '%s\n' "${DESKTOP_SOURCE}"
    return 0
  fi
  _script_dir="$(cd "$(dirname "$0")" 2>/dev/null && pwd || true)"
  if [ -n "${_script_dir}" ] && [ -f "${_script_dir}/app/aquarius-computer.mjs" ] && [ -f "${_script_dir}/app/web/index.html" ]; then
    printf '%s\n' "${_script_dir}/app"
    return 0
  fi
  # Sparse, blob-filtered clone fetches only app/ (about 4 MiB) instead of the whole repository.
  if command -v git >/dev/null 2>&1 && \
     git clone --quiet --depth 1 --filter=blob:none --sparse "${DESKTOP_REPO_URL}" "${_dl}/src" >/dev/null 2>&1 && \
     git -C "${_dl}/src" sparse-checkout set app >/dev/null 2>&1 && \
     [ -f "${_dl}/src/app/aquarius-computer.mjs" ]; then
    printf '%s\n' "${_dl}/src/app"
    return 0
  fi
  if desktop_download "${DESKTOP_TARBALL_URL}" "${_dl}/src.tar.gz" && \
     mkdir -p "${_dl}/x" && tar -xzf "${_dl}/src.tar.gz" -C "${_dl}/x" && \
     [ -f "${_dl}/x/computer-main/app/aquarius-computer.mjs" ]; then
    printf '%s\n' "${_dl}/x/computer-main/app"
    return 0
  fi
  return 1
}

desktop_macos_app() {
  _dest="$1"
  _app="${MAC_APP_DIR}"
  _stage_app="${_app}.stage-$$"
  rm -rf "${_stage_app}"
  mkdir -p "${_stage_app}/Contents/MacOS" "${_stage_app}/Contents/Resources"
  cat > "${_stage_app}/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Aquarius Computer</string>
  <key>CFBundleDisplayName</key><string>Aquarius Computer</string>
  <key>CFBundleIdentifier</key><string>org.aquariuslab.computer</string>
  <key>CFBundleExecutable</key><string>aquarius-computer</string>
  <key>CFBundleIconFile</key><string>aquarius</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>${DESKTOP_VERSION}</string>
  <key>CFBundleVersion</key><string>${DESKTOP_VERSION}</string>
  <key>LSMinimumSystemVersion</key><string>11.0</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
  cat > "${_stage_app}/Contents/MacOS/aquarius-computer" <<LAUNCH
#!/bin/sh
# Finder launches apps without a login PATH: the launcher records the node used at install time.
mkdir -p "\${HOME}/Library/Logs"
exec "${BIN_DIR}/aquarius-computer" >>"\${HOME}/Library/Logs/aquarius-computer.log" 2>&1
LAUNCH
  chmod +x "${_stage_app}/Contents/MacOS/aquarius-computer"
  if [ -f "${_dest}/web/icon-512.png" ] && command -v sips >/dev/null 2>&1 && command -v iconutil >/dev/null 2>&1; then
    _iconset="$(mktemp -d "${TMPDIR:-/tmp}/aquarius-icon.XXXXXX")/aquarius.iconset"
    mkdir -p "${_iconset}"
    for _sz in 16 32 128 256 512; do
      sips -z "${_sz}" "${_sz}" "${_dest}/web/icon-512.png" --out "${_iconset}/icon_${_sz}x${_sz}.png" >/dev/null 2>&1 || true
      _dbl=$((_sz * 2))
      [ "${_dbl}" -le 512 ] && sips -z "${_dbl}" "${_dbl}" "${_dest}/web/icon-512.png" --out "${_iconset}/icon_${_sz}x${_sz}@2x.png" >/dev/null 2>&1 || true
    done
    iconutil -c icns "${_iconset}" -o "${_stage_app}/Contents/Resources/aquarius.icns" >/dev/null 2>&1 || true
    rm -rf "$(dirname "${_iconset}")"
  fi
  mkdir -p "$(dirname "${_app}")"
  rm -rf "${_app}"
  mv "${_stage_app}" "${_app}"
  echo "  desktop-app:  ${_app}"
}

desktop_linux_entry() {
  _dest="$1"
  mkdir -p "$(dirname "${LINUX_DESKTOP_FILE}")"
  cat > "${LINUX_DESKTOP_FILE}" <<ENTRY
[Desktop Entry]
Type=Application
Version=1.0
Name=aquarius computer
GenericName=softspace computer
Comment=offline-first softspace computer with the water / sapphire visualizer and colony suite
Exec="${BIN_DIR}/aquarius-computer"
Icon=${_dest}/web/icon-512.png
Terminal=false
Categories=Science;Development;Education;
Keywords=aquarius;softspace;colony;linux;visualizer;
StartupNotify=true
ENTRY
  chmod 0644 "${LINUX_DESKTOP_FILE}"
  command -v update-desktop-database >/dev/null 2>&1 && \
    update-desktop-database "$(dirname "${LINUX_DESKTOP_FILE}")" >/dev/null 2>&1 || true
  echo "  desktop-app:  ${LINUX_DESKTOP_FILE}"
}

install_desktop() {
  echo "Aquarius computer desktop app:"
  if [ "${NODE_MAJOR}" -lt 20 ]; then
    echo "install.sh: the desktop app needs Node.js 20+ (found ${NODE_VER})" >&2
    return 1
  fi
  DESKTOP_TMP="$(mktemp -d "${TMPDIR:-/tmp}/aquarius-desktop.XXXXXX")"
  if ! _src="$(desktop_fetch_source "${DESKTOP_TMP}")"; then
    rm -rf "${DESKTOP_TMP}"
    echo "install.sh: could not fetch the desktop app from ${DESKTOP_REPO_URL}" >&2
    return 1
  fi
  if [ ! -f "${_src}/aquarius-computer.mjs" ] || [ ! -f "${_src}/web/index.html" ] || [ ! -f "${_src}/web/sw.js" ]; then
    rm -rf "${DESKTOP_TMP}"
    echo "install.sh: ${_src} is not a complete desktop app (aquarius-computer.mjs, web/index.html, web/sw.js)" >&2
    return 1
  fi
  _dest="${SHARE_DIR}/desktop"
  _stage="${SHARE_DIR}/.desktop-stage-$$"
  mkdir -p "${SHARE_DIR}" "${BIN_DIR}"
  rm -rf "${_stage}"
  mkdir -p "${_stage}"
  cp -R "${_src}/." "${_stage}/"
  rm -rf "${_stage}/node_modules"
  if [ -d "${_dest}" ]; then
    rm -rf "${_dest}.previous"
    mv "${_dest}" "${_dest}.previous"
  fi
  mv "${_stage}" "${_dest}"
  rm -rf "${_dest}.previous"
  rm -rf "${DESKTOP_TMP}"
  DESKTOP_VERSION="$("${NODE_BIN}" "${_dest}/aquarius-computer.mjs" --version 2>/dev/null || echo 1.0.0)"

  cat > "${BIN_DIR}/aquarius-computer" <<LAUNCHER
#!/bin/sh
# aquarius computer desktop app launcher (installed by install.sh)
NODE_BIN="${NODE_BIN}"
[ -x "\${NODE_BIN}" ] || NODE_BIN="\$(command -v node || true)"
if [ -z "\${NODE_BIN}" ]; then
  echo "aquarius-computer: Node.js 20+ is required" >&2
  exit 1
fi
exec "\${NODE_BIN}" "${_dest}/aquarius-computer.mjs" "\$@"
LAUNCHER
  chmod +x "${BIN_DIR}/aquarius-computer"
  echo "  app-dir:      ${_dest} (${DESKTOP_VERSION})"
  echo "  launcher:     ${BIN_DIR}/aquarius-computer"

  case "${HOST_OS}" in
    Darwin) desktop_macos_app "${_dest}" ;;
    Linux) desktop_linux_entry "${_dest}" ;;
    *) echo "  desktop-app:  launcher only on ${HOST_OS}" ;;
  esac

  if "${BIN_DIR}/aquarius-computer" --self-test >/dev/null 2>&1; then
    echo "  self-test:    PASS (aquarius-computer --self-test)"
  else
    echo "install.sh: desktop app self-test failed (run '${BIN_DIR}/aquarius-computer --self-test')" >&2
    return 1
  fi
  echo "  open:         ${BIN_DIR}/aquarius-computer"
  return 0
}

if [ "${ACTION}" != "rollback" ] && [ "${DESKTOP}" -eq 1 ]; then
  if [ "${PREVIEW}" -eq 1 ]; then
    echo "Aquarius computer desktop app (preview, no files modified):"
    echo "  app-dir:      ${SHARE_DIR}/desktop"
    echo "  launcher:     ${BIN_DIR}/aquarius-computer"
    case "${HOST_OS}" in
      Darwin) echo "  desktop-app:  ${MAC_APP_DIR}" ;;
      Linux) echo "  desktop-app:  ${LINUX_DESKTOP_FILE}" ;;
    esac
  elif ! install_desktop; then
    if [ "${DESKTOP_ONLY}" -eq 1 ]; then
      exit 1
    fi
    echo "  desktop-app:  skipped after the error above; continuing with the engine install" >&2
  fi
  if [ "${DESKTOP_ONLY}" -eq 1 ]; then
    exit 0
  fi
fi

# ----------------------------------------------------------------------------
# Mode: --rollback
# ----------------------------------------------------------------------------
if [ "$ACTION" = "rollback" ]; then
  echo "Aquarius rollback (${SHARE_DIR}):"
  PREV_TARGET=""
  if [ -L "${SHARE_DIR}/previous" ]; then
    PREV_TARGET="$(cd "${SHARE_DIR}/previous" 2>/dev/null && pwd || true)"
  elif [ -f "${SHARE_DIR}/PREVIOUS_VERSION" ]; then
    PREV_TARGET="$(cat "${SHARE_DIR}/PREVIOUS_VERSION")"
  fi
  if [ -z "$PREV_TARGET" ] || [ ! -d "$PREV_TARGET" ] || [ ! -f "${PREV_TARGET}/bin/aquarius.js" ]; then
    echo "install.sh: no valid previous release available to roll back to in ${SHARE_DIR}" >&2
    exit 1
  fi
  if [ "$PREVIEW" -eq 1 ]; then
    echo "  mode:       preview (would restore ${PREV_TARGET})"
    exit 0
  fi
  SUPPORTS_SYM=0
  if ln -s "${SHARE_DIR}" "${SHARE_DIR}/.sym-rb-$$" 2>/dev/null; then
    rm -f "${SHARE_DIR}/.sym-rb-$$"
    SUPPORTS_SYM=1
  fi
  activate_links "${PREV_TARGET}" "${SUPPORTS_SYM}"
  RB_VER="$("${BIN_DIR}/aq" --version)"
  echo "  rolled-back: ${SHARE_DIR}/current -> ${PREV_TARGET} (aq ${RB_VER})"
  if [ "$SMOKE_CHECK" -eq 1 ]; then
    "${BIN_DIR}/aq" capacity --json >/dev/null 2>&1
    echo "  self-check: PASS (offline aq capacity --json)"
  fi
  exit 0
fi

ARCHIVE_NAME="aquarius-${VERSION}.tar.gz"
if [ -n "$FROM_TARBALL" ]; then
  SOURCE_DESC="local-tarball:${FROM_TARBALL}"
else
  SOURCE_DESC="remote:${BASE_URL}/${ARCHIVE_NAME} (fallback: ${GITHUB_RELEASE_BASE}/v${VERSION}/${ARCHIVE_NAME})"
fi

compute_sha256() {
  if command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print tolower($1)}'
  elif command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print tolower($1)}'
  else
    echo "install.sh: neither shasum nor sha256sum found" >&2
    exit 1
  fi
}

normalize_sha256() {
  printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | tr -d '[:space:]'
}

validate_sha256_hex() {
  case "$1" in
    *[!0-9a-f]*) return 1 ;;
  esac
  [ "${#1}" -eq 64 ]
}

echo "Aquarius installer (${ACTION}):"
echo "  host:         ${HOST_OS}/${HOST_ARCH}"
echo "  node:         ${NODE_VER} (${NODE_BIN:-not found})"
echo "  c++ compiler: ${CXX_BIN:-not found}${NVCC_BIN:+ · nvcc: ${NVCC_BIN}}"
echo "  version:      ${VERSION}"
echo "  source:       ${SOURCE_DESC}"
echo "  prefix:       ${PREFIX}"
echo "  bin-dir:      ${BIN_DIR}"
echo "  lib-dir:      ${LIB_DIR}"
echo "  include-dir:  ${INC_DIR}"
echo "  share-dir:    ${SHARE_DIR}"
echo "  privileges:   user-local (no sudo, shell profiles untouched)"

if [ "$PREVIEW" -eq 1 ]; then
  echo "  mode:         preview (no files modified)"
  echo "  actions:"
  echo "    1. Verify SHA-256 digest before unpack (fail-closed)"
  echo "    2. Stage into ${SHARE_DIR}/releases/aquarius-${VERSION} and link ${SHARE_DIR}/current"
  echo "    3. Compile native GPU service & ${SHARED_LIB_NAME} if host toolchain present"
  echo "    4. Link ${BIN_DIR}/aq, ${LIB_DIR}/${SHARED_LIB_NAME}, and ${INC_DIR}/aquarius.h"
  echo "    5. Verify offline with: ${BIN_DIR}/aq --version and ${BIN_DIR}/aq capacity --json"
  exit 0
fi

if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "install.sh: Node.js >= 20 is required (found: ${NODE_VER})" >&2
  exit 1
fi

mkdir -p "${SHARE_DIR}/releases" "${SHARE_DIR}/downloads" "${BIN_DIR}" "${LIB_DIR}" "${INC_DIR}"
SHARE_DIR="$(cd "${SHARE_DIR}" && pwd)"
BIN_DIR="$(cd "${BIN_DIR}" && pwd)"
LIB_DIR="$(cd "${LIB_DIR}" && pwd)"
INC_DIR="$(cd "${INC_DIR}" && pwd)"

download_with_fallback() {
  _dest="$1"
  shift
  for _url in "$@"; do
    if curl -fsSL "${_url}" -o "${_dest}" 2>/dev/null; then
      return 0
    fi
  done
  return 1
}

TARBALL_PATH=""
if [ -n "$FROM_TARBALL" ]; then
  if [ ! -f "$FROM_TARBALL" ]; then
    echo "install.sh: tarball not found: ${FROM_TARBALL}" >&2
    exit 1
  fi
  TARBALL_PATH="$FROM_TARBALL"
else
  if ! command -v curl >/dev/null 2>&1; then
    echo "install.sh: curl is required for remote download (or pass --from-tarball)" >&2
    exit 1
  fi
  TARBALL_PATH="${SHARE_DIR}/downloads/${ARCHIVE_NAME}"
  TMP_DL="${SHARE_DIR}/downloads/.${ARCHIVE_NAME}.tmp-$$"
  if ! download_with_fallback "${TMP_DL}" \
       "${BASE_URL}/${ARCHIVE_NAME}" \
       "${BASE_URL}/v${VERSION}/${ARCHIVE_NAME}" \
       "${GITHUB_RELEASE_BASE}/v${VERSION}/${ARCHIVE_NAME}"; then
    rm -f "${TMP_DL}"
    echo "install.sh: failed to download ${ARCHIVE_NAME} from ${BASE_URL} or GitHub Releases" >&2
    exit 1
  fi
  mv -f "${TMP_DL}" "${TARBALL_PATH}"
  if [ -z "$CHECKSUM_FILE" ] && [ -z "$EXPECTED_SHA256" ]; then
    CHECKSUM_FILE="${SHARE_DIR}/downloads/SHA256SUMS"
    TMP_SUM="${SHARE_DIR}/downloads/.SHA256SUMS.tmp-$$"
    if ! download_with_fallback "${TMP_SUM}" \
         "${BASE_URL}/SHA256SUMS" \
         "${BASE_URL}/v${VERSION}/SHA256SUMS" \
         "${GITHUB_RELEASE_BASE}/v${VERSION}/SHA256SUMS"; then
      rm -f "${TMP_SUM}"
      echo "install.sh: failed to download SHA256SUMS for verification" >&2
      exit 1
    fi
    mv -f "${TMP_SUM}" "${CHECKSUM_FILE}"
  fi
fi

if [ -n "$CHECKSUM_FILE" ] && [ -z "$EXPECTED_SHA256" ]; then
  if [ ! -f "$CHECKSUM_FILE" ]; then
    echo "install.sh: checksum file not found: ${CHECKSUM_FILE}" >&2
    exit 1
  fi
  TAR_BASENAME="$(basename "$TARBALL_PATH")"
  EXPECTED_SHA256="$(awk -v f="$TAR_BASENAME" '
    {
      if ($1 == "SHA256" && $2 == "(" f ")" && $3 == "=") { count++; val = $4; next }
      name = $2
      sub(/^\*/, "", name)
      sub(/^\.\//, "", name)
      if (name == f) { count++; val = $1 }
    }
    END {
      if (count == 1) print val
      else if (count > 1) print "DUPLICATE"
    }
  ' "$CHECKSUM_FILE")"
  if [ "$EXPECTED_SHA256" = "DUPLICATE" ]; then
    echo "install.sh: duplicate checksum entries for ${TAR_BASENAME} in ${CHECKSUM_FILE}" >&2
    exit 1
  fi
  if [ -z "$EXPECTED_SHA256" ]; then
    echo "install.sh: no checksum entry for ${TAR_BASENAME} in ${CHECKSUM_FILE}" >&2
    exit 1
  fi
fi

if [ -z "$EXPECTED_SHA256" ]; then
  echo "install.sh: refusing unverified install; provide --checksum-file or --sha256" >&2
  exit 1
fi

EXPECTED_SHA256="$(normalize_sha256 "$EXPECTED_SHA256")"
if ! validate_sha256_hex "$EXPECTED_SHA256"; then
  echo "install.sh: invalid expected SHA-256 digest: ${EXPECTED_SHA256}" >&2
  exit 1
fi

ACTUAL_SHA256="$(compute_sha256 "$TARBALL_PATH")"
if [ "$ACTUAL_SHA256" != "$EXPECTED_SHA256" ]; then
  echo "install.sh: SHA-256 mismatch before unpack!" >&2
  echo "  expected: ${EXPECTED_SHA256}" >&2
  echo "  actual:   ${ACTUAL_SHA256}" >&2
  exit 1
fi
echo "  checksum:     verified before unpack (${ACTUAL_SHA256})"

# Validate safe single-root archive paths & entry types before extraction
ARCHIVE_ROOT="$(tar -tzf "${TARBALL_PATH}" | awk 'index($0, "PaxHeaders") != 1 && NF > 0 { sub(/\/.*/, "", $0); print $0; exit }')"
if [ -z "$ARCHIVE_ROOT" ]; then
  echo "install.sh: empty or unreadable archive" >&2
  exit 1
fi

if ! tar -tzf "${TARBALL_PATH}" | awk -v root="${ARCHIVE_ROOT}" '
  /^\/|(^|\/)\.\.(\/|$)|\\/ { exit 1 }
  index($0, root "/") != 1 && $0 != root && $0 != root "/" && index($0, "PaxHeaders") != 1 { exit 1 }
  { n++ }
  END { if (n + 0 < 1) exit 1 }
'; then
  echo "install.sh: refusing archive with unsafe or unexpected entry paths" >&2
  exit 1
fi

if ! tar -tvzf "${TARBALL_PATH}" | awk '
  NF > 0 {
    t = substr($1, 1, 1)
    if (t != "-" && t != "d" && t != "x" && t != "g") { exit 1 }
  }
'; then
  echo "install.sh: refusing archive containing symlink, hardlink, device, or special entries" >&2
  exit 1
fi

EXPECTED_FILE_COUNT="$(tar -tzf "${TARBALL_PATH}" | awk '!/\/$/ && index($0, "PaxHeaders") != 1 && NF > 0 { n++ } END { print n + 0 }')"

verify_extracted_pkg() {
  _pkg="$1"
  if [ ! -f "${_pkg}/bin/aquarius.js" ] || \
     [ ! -f "${_pkg}/src/cli.ts" ] || \
     [ ! -f "${_pkg}/src/localServer.ts" ] || \
     [ ! -f "${_pkg}/runtime/src/contract.ts" ] || \
     [ ! -f "${_pkg}/runtime/fixtures/rv32-ir/manifest.json" ]; then
    echo "install.sh: extracted archive missing required Aquarius runtime/CLI files in ${_pkg}" >&2
    return 1
  fi
  _actual_count="$(find "${_pkg}" -type f | wc -l | tr -d '[:space:]')"
  if [ "${_actual_count}" -lt "${EXPECTED_FILE_COUNT}" ]; then
    echo "install.sh: incomplete extraction in ${_pkg} (${_actual_count}/${EXPECTED_FILE_COUNT} files)" >&2
    return 1
  fi
  return 0
}

SUPPORTS_SYMLINK=0
if ln -s "${SHARE_DIR}/releases" "${SHARE_DIR}/.symlink-probe-$$" 2>/dev/null; then
  rm -f "${SHARE_DIR}/.symlink-probe-$$"
  SUPPORTS_SYMLINK=1
fi

PRIOR_CURRENT=""
if [ -L "${SHARE_DIR}/current" ]; then
  PRIOR_CURRENT="$(cd "${SHARE_DIR}/current" 2>/dev/null && pwd || true)"
elif [ -f "${SHARE_DIR}/CURRENT_VERSION" ]; then
  PRIOR_CURRENT="$(cat "${SHARE_DIR}/CURRENT_VERSION")"
fi

STAGE_DIR="${SHARE_DIR}/releases/.stage-${VERSION}-$$"
TARGET_DIR="${SHARE_DIR}/releases/aquarius-${VERSION}"
BACKUP_DIR="${SHARE_DIR}/releases/.backup-${VERSION}-$$"
ROLLBACK_COPY_DIR="${SHARE_DIR}/releases/.previous-${VERSION}"
UNCOMMITTED_DIR=""
ACTIVE_TARGET=""

cleanup_stage() {
  rm -rf "${STAGE_DIR}" "${BACKUP_DIR}" \
    "${SHARE_DIR}/.symlink-probe-$$" "${SHARE_DIR}/.current.tmp-$$" "${SHARE_DIR}/.previous.tmp-$$" \
    "${BIN_DIR}/.aq.tmp-$$" "${BIN_DIR}/.aquarius.tmp-$$" \
    "${INC_DIR}/.aquarius.h.tmp-$$" "${LIB_DIR}/.${SHARED_LIB_NAME}.tmp-$$"
  if [ -n "${UNCOMMITTED_DIR}" ]; then
    rm -rf "${UNCOMMITTED_DIR}"
  fi
}
trap cleanup_stage EXIT INT TERM

if [ "${SUPPORTS_SYMLINK}" -eq 1 ]; then
  rm -rf "${STAGE_DIR}" "${BACKUP_DIR}"
  mkdir -p "${STAGE_DIR}"
  tar -xzf "${TARBALL_PATH}" -C "${STAGE_DIR}"
  STAGED_PKG="${STAGE_DIR}/${ARCHIVE_ROOT}"
  verify_extracted_pkg "${STAGED_PKG}"
  chmod +x "${STAGED_PKG}/bin/aquarius.js"

  # Preserve prior active release for --rollback before overwriting same-version slot on --upgrade
  if [ -n "${PRIOR_CURRENT}" ] && [ -d "${PRIOR_CURRENT}" ]; then
    if [ "${PRIOR_CURRENT}" = "${TARGET_DIR}" ] && [ "${ACTION}" = "upgrade" ]; then
      rm -rf "${ROLLBACK_COPY_DIR}"
      cp -R "${TARGET_DIR}" "${ROLLBACK_COPY_DIR}"
      PRIOR_CURRENT="${ROLLBACK_COPY_DIR}"
    fi
  fi

  if [ -d "${TARGET_DIR}" ]; then
    mv "${TARGET_DIR}" "${BACKUP_DIR}"
  fi
  if ! mv "${STAGED_PKG}" "${TARGET_DIR}"; then
    if [ -d "${BACKUP_DIR}" ]; then
      mv "${BACKUP_DIR}" "${TARGET_DIR}" || true
    fi
    echo "install.sh: failed to move staged release into ${TARGET_DIR}" >&2
    exit 1
  fi
  rm -rf "${BACKUP_DIR}" "${STAGE_DIR}"
  ACTIVE_TARGET="${TARGET_DIR}"
else
  if [ ! -d "${TARGET_DIR}" ]; then
    UNCOMMITTED_DIR="${TARGET_DIR}"
    tar -xzf "${TARBALL_PATH}" -C "${SHARE_DIR}/releases"
    if [ "${ARCHIVE_ROOT}" != "aquarius-${VERSION}" ] && [ -d "${SHARE_DIR}/releases/${ARCHIVE_ROOT}" ]; then
      mv "${SHARE_DIR}/releases/${ARCHIVE_ROOT}" "${TARGET_DIR}"
    fi
    ACTIVE_TARGET="${TARGET_DIR}"
  else
    SLOT_DIR="${SHARE_DIR}/releases/install-${VERSION}-$$"
    UNCOMMITTED_DIR="${SLOT_DIR}"
    mkdir -p "${SLOT_DIR}"
    tar -xzf "${TARBALL_PATH}" -C "${SLOT_DIR}"
    ACTIVE_TARGET="${SLOT_DIR}/${ARCHIVE_ROOT}"
  fi
  verify_extracted_pkg "${ACTIVE_TARGET}"
  chmod +x "${ACTIVE_TARGET}/bin/aquarius.js"
fi
UNCOMMITTED_DIR=""

# Record previous target for --rollback whenever switching from an existing installation
if [ -n "${PRIOR_CURRENT}" ] && [ -d "${PRIOR_CURRENT}" ] && [ "${PRIOR_CURRENT}" != "${ACTIVE_TARGET}" ]; then
  if [ "${SUPPORTS_SYMLINK}" -eq 1 ]; then
    ln -s "${PRIOR_CURRENT}" "${SHARE_DIR}/.previous.tmp-$$" 2>/dev/null && \
      mv -f "${SHARE_DIR}/.previous.tmp-$$" "${SHARE_DIR}/previous"
  else
    printf '%s\n' "${PRIOR_CURRENT}" > "${SHARE_DIR}/PREVIOUS_VERSION"
  fi
fi

# Compile native GPU host service, RV32 guest host, & C shared library when host toolchain is available
NATIVE_STATUS="skipped"
if [ "$NATIVE_BUILD" -eq 1 ]; then
  if [ "$HOST_OS" = "Darwin" ] && [ -n "$CXX_BIN" ] && command -v make >/dev/null 2>&1; then
    _mac_stacked=0
    _mac_rv32=0
    _mac_lib=0
    if make -C "${ACTIVE_TARGET}/runtime/kernels/metal" stacked >/dev/null 2>&1; then _mac_stacked=1; fi
    if make -C "${ACTIVE_TARGET}/runtime/kernels/metal" rv32 >/dev/null 2>&1; then _mac_rv32=1; fi
    if make -C "${ACTIVE_TARGET}/native" lib >/dev/null 2>&1; then _mac_lib=1; fi
    if [ "$_mac_stacked" -eq 1 ] && [ "$_mac_rv32" -eq 1 ] && [ "$_mac_lib" -eq 1 ]; then
      NATIVE_STATUS="compiled (Apple Metal stacked_capacity_metal_host + rv32_metal_host_a0 + libaquarius.dylib)"
    else
      NATIVE_STATUS="partial (stacked=${_mac_stacked} rv32=${_mac_rv32} lib=${_mac_lib})"
    fi
  elif [ "$HOST_OS" = "Linux" ] && command -v make >/dev/null 2>&1; then
    _cuda_stacked=0
    _cuda_rv32=0
    _linux_lib=0
    if [ -n "$NVCC_BIN" ]; then
      if make -C "${ACTIVE_TARGET}/runtime/kernels/cuda" stacked >/dev/null 2>&1; then _cuda_stacked=1; fi
      if make -C "${ACTIVE_TARGET}/runtime/kernels/cuda" rv32 >/dev/null 2>&1; then _cuda_rv32=1; fi
    fi
    if [ -n "$CXX_BIN" ] && make -C "${ACTIVE_TARGET}/native" lib >/dev/null 2>&1; then
      _linux_lib=1
    fi
    if [ "$_cuda_stacked" -eq 1 ] && [ "$_cuda_rv32" -eq 1 ] && [ "$_linux_lib" -eq 1 ]; then
      NATIVE_STATUS="compiled (NVIDIA CUDA stacked_capacity_cuda_host + rv32_cuda_host + libaquarius.so)"
    elif [ "$_linux_lib" -eq 1 ]; then
      NATIVE_STATUS="compiled (libaquarius.so; cuda_stacked=${_cuda_stacked} cuda_rv32=${_cuda_rv32})"
    else
      NATIVE_STATUS="partial (cuda_stacked=${_cuda_stacked} cuda_rv32=${_cuda_rv32} lib=${_linux_lib})"
    fi
  fi
fi
echo "  native-sdk:   ${NATIVE_STATUS}"

activate_links "${ACTIVE_TARGET}" "${SUPPORTS_SYMLINK}"

INSTALLED_VER="$("${BIN_DIR}/aq" --version)"
echo "  link-mode:    ${LINK_MODE}"
echo "  installed:    aq ${INSTALLED_VER} at ${BIN_DIR}/aq"
[ -f "${LIB_DIR}/${SHARED_LIB_NAME}" ] && echo "  shared-lib:   ${LIB_DIR}/${SHARED_LIB_NAME}"
[ -f "${INC_DIR}/aquarius.h" ] && echo "  c-header:     ${INC_DIR}/aquarius.h"
[ -f "${INC_DIR}/aquarius_guest_bridge.h" ] && echo "  guest-header: ${INC_DIR}/aquarius_guest_bridge.h"

if [ "$SMOKE_CHECK" -eq 1 ]; then
  if "${BIN_DIR}/aq" capacity --json >/dev/null 2>&1; then
    echo "  self-check:   PASS (offline aq capacity --json)"
  else
    echo "install.sh: post-install offline self-check failed (aq capacity --json)" >&2
    exit 1
  fi
fi

case ":${PATH}:" in
  *":${BIN_DIR}:"*) ;;
  *) echo "  path-hint:    optional: export PATH=\"${BIN_DIR}:\$PATH\" (shell profile left untouched)" ;;
esac
echo "  next:         run '${BIN_DIR}/aq info', '${BIN_DIR}/aq run --stacked-v2 --json', or '${BIN_DIR}/aq serve'"
