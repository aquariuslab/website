#!/usr/bin/env node
/**
 * Boot Alpine Linux v3.24 x86 (vmlinuz-virt + initramfs.cpio.gz) inside v86
 * in headless Brave/Chromium, verify busybox/curl/lynx/nano/vi + eth0,
 * capture the v86 machine state, zstd-compress it to public/vm/linux-state.bin.zst,
 * and verify fast restore from the saved state.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WORK = path.join(ROOT, 'third_party/alpine-x86/work');
const STATE_RAW = path.join(WORK, 'linux-state.bin');
const STATE_ZST = path.join(ROOT, 'public/vm/linux-state.bin.zst');

const BROWSER_CANDIDATES = [
  process.env.BROWSER_PATH,
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean);

function findBrowser() {
  for (const p of BROWSER_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chromium/Brave browser found. Set BROWSER_PATH.');
}

const FILES = {
  '/libv86.mjs': path.join(ROOT, 'third_party/v86/build/libv86.mjs'),
  '/vm/v86.wasm': path.join(ROOT, 'public/vm/v86.wasm'),
  '/vm/seabios.bin': path.join(ROOT, 'public/vm/seabios.bin'),
  '/vm/vgabios.bin': path.join(ROOT, 'public/vm/vgabios.bin'),
  '/work/vmlinuz-virt': path.join(WORK, 'vmlinuz-virt'),
  '/work/initramfs.cpio.gz': path.join(WORK, 'initramfs.cpio.gz'),
  '/vm/linux-state.bin.zst': STATE_ZST,
};

const MIME = {
  '.mjs': 'application/javascript',
  '.js': 'application/javascript',
  '.wasm': 'application/wasm',
  '.html': 'text/html',
};

const HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>v86 state capture</title></head>
<body>
<pre id="out"></pre>
<script type="module">
import { V86 } from '/libv86.mjs';

let serialBuf = '';
let emu = null;

window.__getSerial = () => serialBuf;
window.__clearSerial = () => { serialBuf = ''; };
window.__sendSerial = (text) => { emu.serial0_send(text); };

window.__bootCold = () => new Promise((resolve, reject) => {
  serialBuf = '';
  emu = new V86({
    wasm_path: '/vm/v86.wasm',
    memory_size: 128 * 1024 * 1024,
    vga_memory_size: 2 * 1024 * 1024,
    bios: { url: '/vm/seabios.bin' },
    vga_bios: { url: '/vm/vgabios.bin' },
    bzimage: { url: '/work/vmlinuz-virt' },
    initrd: { url: '/work/initramfs.cpio.gz' },
    cmdline: 'console=ttyS0 loglevel=3 rdinit=/init',
    uart1: true,
    net_device: { type: 'virtio' },
    disable_mouse: true,
    disable_speaker: true,
    disable_keyboard: true,
    autostart: true,
  });
  emu.add_listener('serial0-output-byte', (b) => {
    serialBuf += String.fromCharCode(b);
  });
  let s1Line = '';
  emu.add_listener('serial1-output-byte', (b) => {
    if (b === 10) {
      if (s1Line.startsWith('__AQ_COMMIT__ ')) {
        const id = s1Line.slice('__AQ_COMMIT__ '.length).trim();
        const resp = new TextEncoder().encode('aq-serial1-loopback-ok\\n__AQ_END__ ' + id + ' 0\\n');
        emu.serial_send_bytes(1, resp);
      }
      s1Line = '';
    } else if (b !== 13) {
      s1Line += String.fromCharCode(b);
    }
  });
  emu.add_listener('emulator-ready', () => resolve('ready'));
  emu.add_listener('download-error', (e) => reject(new Error('download-error: ' + JSON.stringify(e))));
});

window.__saveStateToServer = async () => {
  emu.stop();
  const stateBuf = await emu.save_state();
  const res = await fetch('/upload-state', {
    method: 'POST',
    headers: { 'content-type': 'application/octet-stream' },
    body: stateBuf,
  });
  if (!res.ok) throw new Error('upload failed: ' + res.status);
  return stateBuf.byteLength;
};

window.__bootFromState = () => new Promise((resolve, reject) => {
  if (emu) {
    try { emu.destroy(); } catch {}
    emu = null;
  }
  serialBuf = '';
  const t0 = performance.now();
  emu = new V86({
    wasm_path: '/vm/v86.wasm',
    memory_size: 128 * 1024 * 1024,
    vga_memory_size: 2 * 1024 * 1024,
    bios: { url: '/vm/seabios.bin' },
    vga_bios: { url: '/vm/vgabios.bin' },
    initial_state: { url: '/vm/linux-state.bin.zst' },
    uart1: true,
    net_device: { type: 'virtio' },
    disable_mouse: true,
    disable_speaker: true,
    disable_keyboard: true,
    autostart: true,
  });
  emu.add_listener('serial0-output-byte', (b) => {
    serialBuf += String.fromCharCode(b);
  });
  let s1Line = '';
  emu.add_listener('serial1-output-byte', (b) => {
    if (b === 10) {
      if (s1Line.startsWith('__AQ_COMMIT__ ')) {
        const id = s1Line.slice('__AQ_COMMIT__ '.length).trim();
        const resp = new TextEncoder().encode('aq-serial1-loopback-ok\\n__AQ_END__ ' + id + ' 0\\n');
        emu.serial_send_bytes(1, resp);
      }
      s1Line = '';
    } else if (b !== 13) {
      s1Line += String.fromCharCode(b);
    }
  });
  emu.add_listener('emulator-started', () => resolve(Math.round(performance.now() - t0)));
  emu.add_listener('download-error', (e) => reject(new Error('download-error: ' + JSON.stringify(e))));
});
</script>
</body>
</html>`;

async function waitForSerial(page, needle, timeoutMs = 120_000) {
  const start = Date.now();
  let lastLen = 0;
  while (Date.now() - start < timeoutMs) {
    const buf = await page.evaluate(() => window.__getSerial());
    if (buf.length > lastLen) {
      process.stdout.write(buf.slice(lastLen));
      lastLen = buf.length;
    }
    if (buf.includes(needle)) return buf;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${JSON.stringify(needle)} after ${timeoutMs}ms`);
}

async function main() {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/') {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end(HTML);
      return;
    }
    if (urlPath === '/upload-state' && req.method === 'POST') {
      const ws = fs.createWriteStream(STATE_RAW);
      req.pipe(ws);
      ws.on('finish', () => {
        res.writeHead(200);
        res.end('ok');
      });
      return;
    }
    const filePath = FILES[urlPath];
    if (filePath && fs.existsSync(filePath)) {
      const ext = path.extname(filePath);
      res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`Capture server listening on ${baseUrl}`);

  const browser = await chromium.launch({
    executablePath: findBrowser(),
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  try {
    const page = await browser.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') console.error('[browser error]', m.text());
    });
    page.on('pageerror', (e) => console.error('[pageerror]', e));

    await page.goto(baseUrl);
    console.log('--- Cold booting Alpine Linux x86 in v86 ---');
    const t0 = Date.now();
    await page.evaluate(() => window.__bootCold());
    await waitForSerial(page, 'root@linux:~# ', 180_000);
    console.log(`\n--- Cold boot reached prompt in ${((Date.now() - t0) / 1000).toFixed(1)}s ---`);

    // Verify tools, aq CLI, serial1 loopback, and network interface inside guest
    await page.evaluate(() => {
      window.__clearSerial();
      window.__sendSerial(
        'uname -a && ip -o -4 addr show eth0 && which aq busybox curl lynx nano vi && aq info && ls /root/examples && echo __VERIFY_OK__\n'
      );
    });
    await waitForSerial(page, 'aq-serial1-loopback-ok', 30_000);
    await waitForSerial(page, '__VERIFY_OK__', 30_000);
    await waitForSerial(page, 'root@linux:~# ', 10_000);

    // Clean scrollback/caches and settle at a clean prompt before saving state
    await page.evaluate(() => {
      window.__clearSerial();
      window.__sendSerial('echo 3 > /proc/sys/vm/drop_caches 2>/dev/null; history -c 2>/dev/null; clear\n');
    });
    await waitForSerial(page, 'root@linux:~# ', 10_000);
    await new Promise((r) => setTimeout(r, 400));

    console.log('\n--- Saving v86 machine state ---');
    const rawSize = await page.evaluate(() => window.__saveStateToServer());
    console.log(`Raw state size: ${(rawSize / (1024 * 1024)).toFixed(2)} MiB`);

    console.log('--- Compressing state with zstd -19 ---');
    execFileSync('zstd', ['-f', '-19', '-T0', STATE_RAW, '-o', STATE_ZST], { stdio: 'inherit' });
    const zstSize = fs.statSync(STATE_ZST).size;
    console.log(`Compressed state size: ${(zstSize / (1024 * 1024)).toFixed(2)} MiB (${zstSize} bytes)`);
    if (zstSize >= 25 * 1024 * 1024) {
      throw new Error(`State file ${zstSize} exceeds Cloudflare Workers 25 MiB static asset limit!`);
    }

    // Verify fast restore from compressed saved state
    console.log('--- Testing restore from linux-state.bin.zst ---');
    const restoreMs = await page.evaluate(() => window.__bootFromState());
    console.log(`v86 emulator-started in ${restoreMs} ms`);

    const tPrompt = Date.now();
    await page.evaluate(() => {
      window.__clearSerial();
      window.__sendSerial('uname -m && aq info && echo __RESTORE_OK__\n');
    });
    await waitForSerial(page, 'aq-serial1-loopback-ok', 15_000);
    await waitForSerial(page, '__RESTORE_OK__', 15_000);
    console.log(`\n--- Restored shell responded in ${Date.now() - tPrompt} ms (total ${restoreMs + (Date.now() - tPrompt)} ms) ---`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
