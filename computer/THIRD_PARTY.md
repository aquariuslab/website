# Third-Party Components

All downloaded third-party emulators, firmware, and Linux image inputs are kept in `third_party/` and reviewed before use.

## Emulator & Firmware (`third_party/v86/`)

| Component | Source | License | Local Path | SHA-256 |
| --- | --- | --- | --- | --- |
| v86 `0.5.494` (`libv86.mjs`) | `https://registry.npmjs.org/v86/-/v86-0.5.494.tgz` | BSD-2-Clause | `third_party/v86/build/libv86.mjs` | `65891be1bf55be4f6d77e29e0aedd3c661c723916063620b14432d321cbba1c9` |
| v86 `0.5.494` (`v86.wasm`) | `https://registry.npmjs.org/v86/-/v86-0.5.494.tgz` | BSD-2-Clause | `third_party/v86/build/v86.wasm` (copied to `public/vm/v86.wasm`) | `89743e8a7cceb91f8a702b0bd84b975711e7feacff7803f577cde3cb4087502a` |
| SeaBIOS (`seabios.bin`) | `https://raw.githubusercontent.com/copy/v86/master/bios/seabios.bin` | LGPL-3.0-or-later | `third_party/v86/bios/seabios.bin` (copied to `public/vm/seabios.bin`) | `73e3f359102e3a9982c35fce98eb7cd08f18303ac7f1ba6ebfbe6cdc1c244d98` |
| Bochs/SeaBIOS VGA BIOS (`vgabios.bin`) | `https://raw.githubusercontent.com/copy/v86/master/bios/vgabios.bin` | LGPL-3.0-or-later | `third_party/v86/bios/vgabios.bin` (copied to `public/vm/vgabios.bin`) | `a4bc0d80cc3ca028c73dafa8fee396b8d054ce87ebd8abfbd31b06b437607880` |

Reviewed source files from `copy/v86`:
- `third_party/v86/v86.d.ts`, `third_party/v86/LICENSE`
- `src/browser/wisp_network.js` (Wisp v1 framing, stream 0 CONTINUE credit, TCP CONNECT/DATA/CLOSE)
- `src/browser/fake_network.js` (DoH DNS forwarding to `cloudflare-dns.com`, local NTP, ARP/DHCP/TCP)
- `src/browser/starter.js` (`initial_state` restoration, built-in `.zst` decompression, `net_device` wiring)

## Linux Image (`third_party/alpine-x86/` -> `public/vm/linux-state.bin.zst`)

Built reproducibly by `scripts/build-alpine-image.py` from official Alpine Linux `v3.24` (`3.24.4`, `x86` / `i686`) packages and captured after a clean boot by `scripts/capture-v86-state.mjs`. Full machine-readable provenance is recorded in `third_party/alpine-x86/manifest.json`.

| Package | Upstream URL | License | SHA-256 |
| --- | --- | --- | --- |
| `alpine-minirootfs-3.24.4-x86` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/releases/x86/alpine-minirootfs-3.24.4-x86.tar.gz` | MIT / GPL-2.0-only (Alpine base) | `df793865bf166c10acaad3a4d5d40498f9ee3f89fa405d39c7f540464fb3b0c1` |
| `linux-virt-6.18.65-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/linux-virt-6.18.65-r0.apk` | GPL-2.0-only | `8a2bb4d4460373dc1e00eb3c42df405367f0a38e0d3f300eb1d8bfa8522342f8` |
| `curl-8.23.0-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/curl-8.23.0-r0.apk` | curl | `e3c4dafb7317bcc5f0ab7598f24dcfee6ce0b36be73c4cc62bff0b017cff6135` |
| `libcurl-8.23.0-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libcurl-8.23.0-r0.apk` | curl | `7f2a753a3284abfba65d34aea2caf73f60d13c4cc240f689c23d266287c4a55a` |
| `lynx-2.9.3-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/lynx-2.9.3-r0.apk` | GPL-2.0-only | `bbb14632fa40ebf8edd80394eb7e18f3d530e3846d886220415bcff6d20acdf8` |
| `nano-9.3-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/nano-9.3-r0.apk` | GPL-3.0-or-later | `22f9e80f856b64073dd9a77b30016e2bbd6c3f79ab956f1701cd0294ce6bf737` |
| `ca-certificates-bundle-20261020-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/ca-certificates-bundle-20261020-r0.apk` | MPL-2.0 AND MIT | `af840a7d1841ad86d3722f22b8b9124d5f643c76bfd431bfe9aad68ce34df1f4` |
| `libcrypto3-3.5.9-r1` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libcrypto3-3.5.9-r1.apk` | Apache-2.0 | `84aa06e9fceebbbb919c6506d6163bd83fd38a2ea243a396964e64cdee362213` |
| `libssl3-3.5.9-r1` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libssl3-3.5.9-r1.apk` | Apache-2.0 | `a42acf6e63b1814b4c950f751ceceb84e0bff1147b53b35daa39c4dc17ee7a97` |
| `brotli-libs-1.2.1-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/brotli-libs-1.2.1-r0.apk` | MIT | `10817bac91a6be6d82321ca64275fa32e9420c0611d6fd765700b3152b8cdcd1` |
| `c-ares-1.34.9-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/c-ares-1.34.9-r0.apk` | MIT | `50e6cdf8a90dcfe63104e4cd1b74edff6497cb6396d7d77406a519c1eda476e0` |
| `libbz2-1.0.8-r6` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libbz2-1.0.8-r6.apk` | bzip2-1.0.6 | `636ace113aaf002da7b28dfb9e99e0d04df466cc177ffa27f68c4e6ebbb4ce2c` |
| `libidn2-2.3.8-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libidn2-2.3.8-r0.apk` | GPL-2.0-or-later OR LGPL-3.0-or-later | `cae318b487162b91342504a6e85c3d6381b83988f5904a1099d212184d1a8afd` |
| `libintl-1.0-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libintl-1.0-r0.apk` | LGPL-2.1-or-later | `30a0b7afca0cfbffe7d9a76de7cbd2f8a106c5eac5797893839d6648f3dbc294` |
| `libncursesw-6.6_p20260516-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libncursesw-6.6_p20260516-r0.apk` | X11 | `49a048c29a93046b3fc5e72a21bb55ef537558d026f1064a42d25f42f19a90e9` |
| `libpsl-0.21.5-r3` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libpsl-0.21.5-r3.apk` | MIT | `b1877322d6a3e54c156e7f838e03dfaf723dae86859508b63fc8193961b9022d` |
| `libunistring-1.4.2-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/libunistring-1.4.2-r0.apk` | GPL-2.0-or-later OR LGPL-3.0-or-later | `5d7e61eea90b783075bb995f3346165f25fd0fc2f1b5975e9d0ec70ade3c8c34` |
| `ncurses-terminfo-base-6.6_p20260516-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/ncurses-terminfo-base-6.6_p20260516-r0.apk` | X11 | `dbb8268b7a8c9e98b109dc6bd1a989f846bd49b71a186308a2224f3195620501` |
| `nghttp2-libs-1.70.0-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/nghttp2-libs-1.70.0-r0.apk` | MIT | `8765db08140efa8a6b86b3e2ca9db674e49c6dd88ec5b6dd73159b069095febc` |
| `zlib-1.4-r0` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/zlib-1.4-r0.apk` | Zlib | `909b895b67a2de227c694764f697a8679570a603560100d050c3193154150396` |
| `zstd-libs-1.6.0-r1` | `https://dl-cdn.alpinelinux.org/alpine/v3.24/main/x86/zstd-libs-1.6.0-r1.apk` | BSD-3-Clause OR GPL-2.0-or-later | `4272e713b2890a34de2bf7caaf5a7ad625e1a0fd37005fc2dd53c81cf3518d5a` |

## Runtime npm Dependencies

- `react` / `react-dom` — MIT
- `@xterm/xterm` / `@xterm/addon-fit` — MIT
