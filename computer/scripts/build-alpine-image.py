#!/usr/bin/env python3
"""Build a minimal Alpine Linux v3.24 x86 (i686) kernel + initramfs for v86.

Includes:
- linux-virt 6.18.x x86 kernel + virtio_net & ne2k-pci modules
- busybox (ash, vi, coreutils, ip, etc.) via alpine-minirootfs
- curl + ca-certificates-bundle (TLS HTTPS)
- lynx (text web browser)
- nano (terminal editor, alongside busybox vi)

Outputs into third_party/alpine-x86/work/:
- vmlinuz-virt
- initramfs.cpio.gz
And writes third_party/alpine-x86/manifest.json with every upstream URL, license, and SHA-256.
"""

from __future__ import annotations

import gzip
import hashlib
import io
import json
import os
import stat
import sys
import tarfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "third_party" / "alpine-x86"
CACHE_DIR = OUT_DIR / "cache"
WORK_DIR = OUT_DIR / "work"

ALPINE_BRANCH = "v3.24"
ALPINE_VERSION = "3.24.4"
MIRROR = f"https://dl-cdn.alpinelinux.org/alpine/{ALPINE_BRANCH}"
MINIROOTFS_FILE = f"alpine-minirootfs-{ALPINE_VERSION}-x86.tar.gz"
MINIROOTFS_URL = f"{MIRROR}/releases/x86/{MINIROOTFS_FILE}"

WANTED_PACKAGES = [
    "curl",
    "lynx",
    "nano",
    "ca-certificates-bundle",
    "ncurses-terminfo-base",
]

KERNEL_PACKAGE = "linux-virt"
KERNEL_MODULES_KEEP = [
    "kernel/net/core/failover.ko.gz",
    "kernel/drivers/net/net_failover.ko.gz",
    "kernel/drivers/net/virtio_net.ko.gz",
    "kernel/drivers/net/ethernet/8390/8390.ko.gz",
    "kernel/drivers/net/ethernet/8390/ne2k-pci.ko.gz",
]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def download(url: str, dest: Path) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if not dest.exists():
        print(f"Downloading {url}")
        req = urllib.request.Request(url, headers={"User-Agent": "aquarius-computer-image-builder/1.0"})
        with urllib.request.urlopen(req, timeout=60) as resp, dest.open("wb") as out:
            while True:
                buf = resp.read(65536)
                if not buf:
                    break
                out.write(buf)
    return dest


def parse_apkindex(path: Path, repo: str) -> tuple[dict[str, dict], dict[str, list[str]]]:
    """Return (packages_by_name, provides_map)."""
    pkgs: dict[str, dict] = {}
    provides: dict[str, list[str]] = {}
    with tarfile.open(path, "r:gz") as tf:
        raw = tf.extractfile("APKINDEX").read().decode("utf-8")
    for block in raw.strip().split("\n\n"):
        d: dict[str, str] = {"repo": repo}
        for line in block.splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                d[k] = v
        name = d.get("P")
        if not name:
            continue
        pkgs[name] = d
        provides.setdefault(name, []).append(name)
        for p in d.get("p", "").split():
            key = p.split("=")[0].split("<")[0].split(">")[0]
            provides.setdefault(key, []).append(name)
    return pkgs, provides


def resolve_deps(roots: list[str], pkgs: dict[str, dict], provides: dict[str, list[str]]) -> list[str]:
    resolved: dict[str, bool] = {}
    queue = list(roots)
    while queue:
        item = queue.pop(0)
        if item.startswith("!"):
            continue
        # Strip version constraints
        clean = item
        for sep in ("=", "<", ">", "~"):
            if sep in clean:
                clean = clean.split(sep, 1)[0]
        if clean in ("/bin/sh", "so:libc.musl-x86.so.1"):
            continue
        if clean in pkgs:
            pkg_name = clean
        elif clean in provides:
            # Prefer exact match or shortest non-compat name
            candidates = provides[clean]
            pkg_name = candidates[0]
        else:
            print(f"Warning: unresolved dependency {item!r}", file=sys.stderr)
            continue
        if pkg_name in resolved:
            continue
        resolved[pkg_name] = True
        for dep in pkgs[pkg_name].get("D", "").split():
            queue.append(dep)
    return sorted(resolved.keys())


def iter_apk_tar_members(apk_path: Path):
    """Iterate all tar members across all concatenated gzip streams in an Alpine .apk."""
    raw = apk_path.read_bytes()
    # Split concatenated gzip streams at magic bytes (using zlib decompressor)
    import zlib

    offset = 0
    stream_idx = 0
    while offset < len(raw):
        decomp = zlib.decompressobj(16 + zlib.MAX_WBITS)
        try:
            data = decomp.decompress(raw[offset:])
            data += decomp.flush()
        except zlib.error:
            break
        consumed = len(raw[offset:]) - len(decomp.unused_data)
        offset += consumed
        stream_idx += 1
        # Check if this tar stream contains PKGINFO or actual files
        bio = io.BytesIO(data)
        try:
            with tarfile.open(fileobj=bio, mode="r:") as tf:
                for m in tf.getmembers():
                    if m.name.startswith(".SIGN.") or m.name in (".PKGINFO", ".pre-install", ".post-install", ".post-upgrade", ".trigger"):
                        continue
                    fobj = tf.extractfile(m) if m.isfile() else None
                    content = fobj.read() if fobj is not None else b""
                    yield m, content
        except tarfile.TarError:
            continue


class CpioBuilder:
    """Pure-Python deterministic Linux initramfs (SVR4 newc) writer."""

    def __init__(self) -> None:
        self.entries: dict[str, dict] = {}
        self._ino = 1

    def _norm(self, path: str) -> str:
        p = path.lstrip("./").rstrip("/")
        return p

    def ensure_parents(self, path: str) -> None:
        parts = path.split("/")
        for i in range(1, len(parts)):
            d = "/".join(parts[:i])
            if d and d not in self.entries:
                self.add_dir(d, 0o755)

    def add_dir(self, path: str, mode: int = 0o755) -> None:
        p = self._norm(path)
        if not p:
            return
        self.ensure_parents(p)
        self.entries[p] = {
            "mode": stat.S_IFDIR | (mode & 0o7777),
            "data": b"",
            "rdev_maj": 0,
            "rdev_min": 0,
        }

    def add_file(self, path: str, data: bytes, mode: int = 0o644) -> None:
        p = self._norm(path)
        if not p:
            return
        self.ensure_parents(p)
        self.entries[p] = {
            "mode": stat.S_IFREG | (mode & 0o7777),
            "data": data,
            "rdev_maj": 0,
            "rdev_min": 0,
        }

    def add_symlink(self, path: str, target: str) -> None:
        p = self._norm(path)
        if not p:
            return
        self.ensure_parents(p)
        self.entries[p] = {
            "mode": stat.S_IFLNK | 0o777,
            "data": target.encode("utf-8"),
            "rdev_maj": 0,
            "rdev_min": 0,
        }

    def add_char_dev(self, path: str, maj: int, min_: int, mode: int = 0o600) -> None:
        p = self._norm(path)
        self.ensure_parents(p)
        self.entries[p] = {
            "mode": stat.S_IFCHR | (mode & 0o7777),
            "data": b"",
            "rdev_maj": maj,
            "rdev_min": min_,
        }

    def add_tar_member(self, m: tarfile.TarInfo, content: bytes) -> None:
        p = self._norm(m.name)
        if not p:
            return
        # Skip documentation/man/locales to keep initramfs small
        if any(p.startswith(prefix) for prefix in ("usr/share/doc/", "usr/share/man/", "usr/share/info/", "usr/share/locale/", "usr/include/")):
            return
        if m.isdir():
            self.add_dir(p, m.mode or 0o755)
        elif m.issym():
            self.add_symlink(p, m.linkname)
        elif m.islnk():
            target = self._norm(m.linkname)
            if target in self.entries and stat.S_ISREG(self.entries[target]["mode"]):
                self.add_file(p, self.entries[target]["data"], self.entries[target]["mode"] & 0o7777)
            else:
                self.add_symlink(p, "/" + target)
        elif m.isfile():
            self.add_file(p, content, m.mode or 0o644)

    def write_gz(self, out_path: Path) -> None:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        buf = io.BytesIO()
        ino = 1
        for path in sorted(self.entries.keys()):
            e = self.entries[path]
            name_bytes = path.encode("utf-8") + b"\x00"
            data = e["data"]
            nlink = 2 if stat.S_ISDIR(e["mode"]) else 1
            header = (
                f"070701"
                f"{ino:08x}"
                f"{e['mode']:08x}"
                f"{0:08x}"  # uid
                f"{0:08x}"  # gid
                f"{nlink:08x}"
                f"{0:08x}"  # mtime
                f"{len(data):08x}"
                f"{0:08x}"  # devmajor
                f"{0:08x}"  # devminor
                f"{e['rdev_maj']:08x}"
                f"{e['rdev_min']:08x}"
                f"{len(name_bytes):08x}"
                f"{0:08x}"  # check
            ).encode("ascii")
            buf.write(header)
            buf.write(name_bytes)
            pad = (4 - (buf.tell() % 4)) % 4
            if pad:
                buf.write(b"\x00" * pad)
            buf.write(data)
            pad = (4 - (buf.tell() % 4)) % 4
            if pad:
                buf.write(b"\x00" * pad)
            ino += 1

        # TRAILER!!!
        trailer_name = b"TRAILER!!!\x00"
        header = (
            f"070701"
            f"{0:08x}{0:08x}{0:08x}{0:08x}{1:08x}{0:08x}{0:08x}"
            f"{0:08x}{0:08x}{0:08x}{0:08x}{len(trailer_name):08x}{0:08x}"
        ).encode("ascii")
        buf.write(header)
        buf.write(trailer_name)
        pad = (4 - (buf.tell() % 4)) % 4
        if pad:
            buf.write(b"\x00" * pad)

        with gzip.GzipFile(filename="", mode="wb", fileobj=out_path.open("wb"), compresslevel=9, mtime=0) as gz:
            gz.write(buf.getvalue())


INIT_SCRIPT = """#!/bin/busybox sh
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export HOME=/root
export TERM=xterm-256color
export SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt

/bin/busybox mkdir -p /proc /sys /dev /dev/pts /tmp /run /root /etc /usr/bin /usr/sbin /bin /sbin
/bin/busybox --install -s 2>/dev/null || true
/bin/busybox mount -t proc proc /proc
/bin/busybox mount -t sysfs sysfs /sys
/bin/busybox mount -t devtmpfs devtmpfs /dev 2>/dev/null || true
/bin/busybox mkdir -p /dev/pts
/bin/busybox mount -t devpts devpts /dev/pts

/bin/busybox hostname linux
/bin/busybox ip link set lo up 2>/dev/null || /bin/busybox ifconfig lo 127.0.0.1 up

# Load network driver (virtio_net primary, ne2k-pci fallback)
for mod in /lib/modules/failover.ko /lib/modules/net_failover.ko /lib/modules/virtio_net.ko /lib/modules/8390.ko /lib/modules/ne2k-pci.ko; do
  [ -f "$mod" ] && /bin/busybox insmod "$mod" 2>/dev/null || true
done

# Wait briefly for eth0
i=0
while [ $i -lt 20 ]; do
  [ -d /sys/class/net/eth0 ] && break
  /bin/busybox sleep 0.1
  i=$((i + 1))
done

if [ -d /sys/class/net/eth0 ]; then
  /bin/busybox ip addr add 192.168.86.100/24 dev eth0 2>/dev/null || /bin/busybox ifconfig eth0 192.168.86.100 netmask 255.255.255.0 up
  /bin/busybox ip link set eth0 up 2>/dev/null || true
  /bin/busybox ip route add default via 192.168.86.1 2>/dev/null || /bin/busybox route add default gw 192.168.86.1
fi

# Configure /dev/ttyS1 (COM2 / uart1) raw mode for the host AQ-8R array bridge (`aq`)
if [ -c /dev/ttyS1 ]; then
  /bin/busybox stty -F /dev/ttyS1 raw -echo -echoe -echok -icrnl -onlcr -opost -isig -icanon -ixon -ixoff min 1 time 0 2>/dev/null || true
fi

# Silence kernel printk noise on the interactive console
echo 1 > /proc/sys/kernel/printk 2>/dev/null || true

cd /root
echo ""
echo "aquarius linux (x86 / alpine 3.24)"
echo "tools: aq, busybox, curl, lynx, nano, vi"
echo ""

while true; do
  /bin/busybox setsid /bin/sh -c 'exec /bin/sh -l </dev/ttyS0 >/dev/ttyS0 2>&1'
  /bin/busybox sleep 0.2
done
"""

AQ_CLI_SCRIPT = """#!/bin/sh
# aq — guest CLI bridging Linux over /dev/ttyS1 (uart1) to the browser AQ-8R junction array.
set -eu

DEV="/dev/ttyS1"
if [ ! -c "$DEV" ]; then
  echo "aq: host junction array channel ($DEV) is not present" >&2
  exit 1
fi

stty -F "$DEV" raw -echo -echoe -echok -icrnl -onlcr -opost -isig -icanon -ixon -ixoff min 1 time 0 2>/dev/null || true

b64() {
  printf '%s' "$1" | base64 | tr -d '\\r\\n'
}

CMD="${1:-help}"
if [ $# -gt 0 ]; then
  shift
fi

REQ_ID="$$_$(date +%s 2>/dev/null || echo 0)"

exec 3<>"$DEV"

printf '__AQ_BEGIN__ %s\\n' "$REQ_ID" >&3
printf 'CMD %s\\n' "$(b64 "$CMD")" >&3

if [ "$CMD" = "run" ] && [ $# -ge 1 ]; then
  FIRST="$1"
  if [ "$FIRST" = "-" ]; then
    CONTENT_B64="$(base64 | tr -d '\\r\\n')"
    printf 'FILE %s %s\\n' "$(b64 "stdin")" "$CONTENT_B64" >&3
  elif [ -f "$FIRST" ]; then
    CONTENT_B64="$(base64 "$FIRST" | tr -d '\\r\\n')"
    printf 'FILE %s %s\\n' "$(b64 "$FIRST")" "$CONTENT_B64" >&3
  fi
fi

for ARG in "$@"; do
  printf 'ARG %s\\n' "$(b64 "$ARG")" >&3
done

printf '__AQ_COMMIT__ %s\\n' "$REQ_ID" >&3

EXIT_CODE=0
PREFIX="__AQ_END__ ${REQ_ID} "
while IFS= read -r LINE <&3; do
  LINE="$(printf '%s' "$LINE" | tr -d '\\r')"
  case "$LINE" in
    "$PREFIX"*)
      EXIT_CODE="${LINE#"$PREFIX"}"
      break
      ;;
    *)
      printf '%s\\n' "$LINE"
      ;;
  esac
done

exec 3<&- 3>&-
exit "$EXIT_CODE"
"""

EXAMPLE_HELLO_ASM = """; Print "hello aquarius\\n" via TERM_OUT (0xF0) and halt.
  LDI R2, 0x00
  LDI R3, msg
loop:
  LDROM R0
  CMPI R0, 0
  BEQ done
  ST R0, [0xF0]
  ADDI R3, 1
  JMP loop
done:
  HALT

msg:
  .asciz "hello aquarius\\n"
"""

EXAMPLE_FIB_ASM = """; Print the first 10 Fibonacci numbers via TERM_OUT (0xF0) and halt.
  LDI R0, 10
  ST  R0, [0x0A]
  LDI R0, 0
  ST  R0, [0x08]
  LDI R0, 1
  ST  R0, [0x09]

fib_loop:
  LD  R0, [0x08]
  JAL print_dec
  LD  R0, [0x0A]
  ADDI R0, 255
  ST  R0, [0x0A]
  BEQ fib_done
  LDI R0, ' '
  ST  R0, [0xF0]
  LD  R0, [0x08]
  LD  R1, [0x09]
  MOV R2, R0
  ADD R2, R1
  ST  R1, [0x08]
  ST  R2, [0x09]
  JMP fib_loop

fib_done:
  LDI R0, 10
  ST  R0, [0xF0]
  HALT

print_dec:
  ST  R0, [0x00]
  LDI R1, 0
  ST  R1, [0x01]
  LDI R2, 0
pd_100:
  LD  R0, [0x00]
  CMPI R0, 100
  BCC pd_100_out
  LDI R3, 100
  SUB R0, R3
  ST  R0, [0x00]
  ADDI R2, 1
  JMP pd_100
pd_100_out:
  CMPI R2, 0
  BEQ pd_10_init
  LDI R0, 1
  ST  R0, [0x01]
  MOV R0, R2
  ADDI R0, '0'
  ST  R0, [0xF0]
pd_10_init:
  LDI R2, 0
pd_10:
  LD  R0, [0x00]
  CMPI R0, 10
  BCC pd_10_out
  LDI R3, 10
  SUB R0, R3
  ST  R0, [0x00]
  ADDI R2, 1
  JMP pd_10
pd_10_out:
  CMPI R2, 0
  BNE pd_10_emit
  LD  R0, [0x01]
  CMPI R0, 0
  BEQ pd_ones
pd_10_emit:
  MOV R0, R2
  ADDI R0, '0'
  ST  R0, [0xF0]
pd_ones:
  LD  R0, [0x00]
  ADDI R0, '0'
  ST  R0, [0xF0]
  RET
"""

EXAMPLE_UPPER_ASM = """; Read ASCII line from TERM_IN (0xF1), uppercase a-z, echo to TERM_OUT (0xF0), halt on LF.
loop:
  LD  R1, [0xF2]
  LDI R2, 1
  AND R1, R2
  BEQ loop
  LD  R0, [0xF1]
  CMPI R0, 10
  BEQ done
  CMPI R0, 'a'
  BCC emit
  CMPI R0, 123
  BCS emit
  LDI R2, 32
  SUB R0, R2
emit:
  ST  R0, [0xF0]
  JMP loop
done:
  LDI R0, 10
  ST  R0, [0xF0]
  HALT
"""

PROFILE_SCRIPT = """export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export HOME=/root
export TERM=xterm-256color
export SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt
export EDITOR=nano
export PS1='root@linux:\\w\\$ '
"""


def main() -> None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    WORK_DIR.mkdir(parents=True, exist_ok=True)

    manifest_items = []

    # 1. Download minirootfs + APKINDEX
    minirootfs_path = download(MINIROOTFS_URL, CACHE_DIR / MINIROOTFS_FILE)
    manifest_items.append({
        "name": f"alpine-minirootfs-{ALPINE_VERSION}-x86",
        "url": MINIROOTFS_URL,
        "license": "MIT / GPL-2.0-only (Alpine base)",
        "sha256": sha256_file(minirootfs_path),
    })

    idx_main_url = f"{MIRROR}/main/x86/APKINDEX.tar.gz"
    idx_comm_url = f"{MIRROR}/community/x86/APKINDEX.tar.gz"
    idx_main = download(idx_main_url, CACHE_DIR / "APKINDEX-main.tar.gz")
    idx_comm = download(idx_comm_url, CACHE_DIR / "APKINDEX-community.tar.gz")

    pkgs_m, prov_m = parse_apkindex(idx_main, "main")
    pkgs_c, prov_c = parse_apkindex(idx_comm, "community")
    pkgs = {**pkgs_c, **pkgs_m}
    provides: dict[str, list[str]] = {}
    for src in (prov_m, prov_c):
        for k, v in src.items():
            provides.setdefault(k, []).extend(v)

    # 2. Resolve userland package closure
    resolved_names = resolve_deps(WANTED_PACKAGES, pkgs, provides)
    print(f"Resolved {len(resolved_names)} packages: {', '.join(resolved_names)}")

    cpio = CpioBuilder()

    # 3. Load alpine-minirootfs into initramfs
    print(f"Extracting {minirootfs_path.name}...")
    with tarfile.open(minirootfs_path, "r:gz") as tf:
        for m in tf.getmembers():
            fobj = tf.extractfile(m) if m.isfile() else None
            content = fobj.read() if fobj is not None else b""
            cpio.add_tar_member(m, content)

    # 4. Download and overlay resolved packages
    for name in resolved_names:
        p = pkgs[name]
        ver = p["V"]
        repo = p["repo"]
        filename = f"{name}-{ver}.apk"
        url = f"{MIRROR}/{repo}/x86/{filename}"
        apk_path = download(url, CACHE_DIR / filename)
        manifest_items.append({
            "name": f"{name}-{ver}",
            "url": url,
            "license": p.get("L", "unknown"),
            "sha256": sha256_file(apk_path),
        })
        for m, content in iter_apk_tar_members(apk_path):
            cpio.add_tar_member(m, content)

    # 5. Download linux-virt kernel + selected network modules
    kp = pkgs[KERNEL_PACKAGE]
    kver = kp["V"]
    kfile = f"{KERNEL_PACKAGE}-{kver}.apk"
    kurl = f"{MIRROR}/{kp['repo']}/x86/{kfile}"
    kapk = download(kurl, CACHE_DIR / kfile)
    manifest_items.append({
        "name": f"{KERNEL_PACKAGE}-{kver}",
        "url": kurl,
        "license": kp.get("L", "GPL-2.0-only"),
        "sha256": sha256_file(kapk),
    })

    vmlinuz_out = WORK_DIR / "vmlinuz-virt"
    found_mods = []
    for m, content in iter_apk_tar_members(kapk):
        if m.name == "boot/vmlinuz-virt":
            vmlinuz_out.write_bytes(content)
            print(f"Extracted vmlinuz-virt ({len(content):,} bytes)")
        else:
            for suffix in KERNEL_MODULES_KEEP:
                if m.name.endswith(suffix):
                    mod_base = Path(m.name).name[:-3]  # strip .gz
                    mod_raw = gzip.decompress(content)
                    cpio.add_file(f"lib/modules/{mod_base}", mod_raw, 0o644)
                    found_mods.append(mod_base)
    print(f"Included kernel modules: {', '.join(sorted(found_mods))}")
    if not vmlinuz_out.exists():
        raise RuntimeError("boot/vmlinuz-virt not found in linux-virt APK")

    # 6. Ensure busybox applets and essential files/devices
    cpio.add_dir("dev", 0o755)
    cpio.add_dir("proc", 0o755)
    cpio.add_dir("sys", 0o755)
    cpio.add_dir("tmp", 0o1777)
    cpio.add_dir("run", 0o755)
    cpio.add_dir("root", 0o700)
    cpio.add_char_dev("dev/console", 5, 1, 0o600)
    cpio.add_char_dev("dev/null", 1, 3, 0o666)
    cpio.add_char_dev("dev/ttyS0", 4, 64, 0o660)
    cpio.add_char_dev("dev/ttyS1", 4, 65, 0o660)

    # Install /usr/local/bin/aq and example AQ-8R programs
    cpio.add_dir("usr/local/bin", 0o755)
    cpio.add_file("usr/local/bin/aq", AQ_CLI_SCRIPT.encode("utf-8"), 0o755)
    cpio.add_dir("root/examples", 0o755)
    cpio.add_file("root/examples/hello.asm", EXAMPLE_HELLO_ASM.encode("utf-8"), 0o644)
    cpio.add_file("root/examples/fibonacci.asm", EXAMPLE_FIB_ASM.encode("utf-8"), 0o644)
    cpio.add_file("root/examples/upper.asm", EXAMPLE_UPPER_ASM.encode("utf-8"), 0o644)

    # Ensure /etc/resolv.conf, /etc/hosts, /etc/profile, /init
    cpio.add_file("etc/resolv.conf", b"nameserver 192.168.86.1\n", 0o644)
    cpio.add_file("etc/hosts", b"127.0.0.1 localhost linux\n", 0o644)
    cpio.add_file("etc/hostname", b"linux\n", 0o644)
    cpio.add_file("etc/profile", PROFILE_SCRIPT.encode("utf-8"), 0o644)
    cpio.add_file("init", INIT_SCRIPT.encode("utf-8"), 0o755)

    # Ensure /etc/ssl/cert.pem points to ca-certificates.crt if present
    if "etc/ssl/certs/ca-certificates.crt" in cpio.entries and "etc/ssl/cert.pem" not in cpio.entries:
        cpio.add_symlink("etc/ssl/cert.pem", "/etc/ssl/certs/ca-certificates.crt")

    # Remove unneeded apk cache/db bloat if any
    for k in list(cpio.entries.keys()):
        if k.startswith("var/cache/apk/"):
            del cpio.entries[k]

    initramfs_out = WORK_DIR / "initramfs.cpio.gz"
    cpio.write_gz(initramfs_out)
    print(f"Wrote {initramfs_out} ({initramfs_out.stat().st_size:,} bytes, {len(cpio.entries)} entries)")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(
        json.dumps(
            {
                "alpine_branch": ALPINE_BRANCH,
                "alpine_version": ALPINE_VERSION,
                "arch": "x86",
                "vmlinuz_sha256": sha256_file(vmlinuz_out),
                "vmlinuz_bytes": vmlinuz_out.stat().st_size,
                "initramfs_sha256": sha256_file(initramfs_out),
                "initramfs_bytes": initramfs_out.stat().st_size,
                "packages": manifest_items,
            },
            indent=2,
        )
        + "\n"
    )
    print(f"Wrote {manifest_path}")


if __name__ == "__main__":
    main()
