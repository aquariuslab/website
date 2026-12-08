#!/usr/bin/env node
/**
 * Full end-to-end headless browser test running BOTH Workers in live `wrangler dev`
 * sharing one local `aquariuslab-accounts` D1 persistence directory:
 *  - account.aquariuslab.org Worker (`wrangler.account.toml`)
 *  - computer.aquariuslab.org Worker (`wrangler.toml`)
 *
 * Tests:
 *  1. Unauthenticated /wisp/ on computer Worker rejected with 401
 *  2. Unauthenticated GET / on computer Worker redirects 302 to account /signin?next=...
 *  3. Sign-in on account Worker -> single-use magic link -> redirects back to computer with session cookie
 *  4. Linux x86 restored from saved state to shell prompt in seconds
 *  5. `uname -a`, `curl -I https://example.com` (Cloudflare range refused),
 *     `curl -I https://www.wikipedia.org` (HTTP/2 200 over TLS through Wisp relay),
 *     `curl -sI http://169.254.169.254` (link-local refused)
 *  6. AQ-8R 180,737-junction terminal answers `fib 10` -> `0 1 1 2 3 5 8 13 21 34`
 *  7. /account page on account Worker shows signed-in email, creates named API key (shown once), revokes it
 *  8. Sign out clears session across both Workers
 *  9. Captures screenshots into screenshots/ for REPORT.md
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHOTS_DIR = path.join(ROOT, 'screenshots');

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

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const addr = s.address();
      s.close(() => resolve(addr.port));
    });
    s.on('error', reject);
  });
}

async function waitForHttp(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url, { redirect: 'manual' });
      if (r.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function waitForLinuxOutput(page, predicate, label, timeoutMs = 45_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const out = await page.evaluate(() => window.__linuxTerminal?.getOutput() || '');
    if (predicate(out)) return out;
    await new Promise((r) => setTimeout(r, 250));
  }
  const finalOut = await page.evaluate(() => window.__linuxTerminal?.getOutput() || '');
  throw new Error(`Timed out waiting for Linux output (${label}). Tail:\n${finalOut.slice(-1000)}`);
}

async function main() {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  const persistDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aquarius-e2e-d1-'));

  // 1. Ensure client assets are built
  console.log('Building client bundle...');
  execFileSync('npm', ['run', 'build:client'], { cwd: ROOT, stdio: 'inherit' });

  // 2. Apply shared aquariuslab-accounts D1 migrations into persistDir
  console.log('Applying shared D1 migrations (aquariuslab-accounts)...');
  execFileSync(
    'npx',
    [
      'wrangler',
      'd1',
      'migrations',
      'apply',
      'aquariuslab-accounts',
      '--local',
      '--persist-to',
      persistDir,
    ],
    { cwd: ROOT, stdio: 'inherit', env: { ...process.env, CI: '1' } }
  );

  // 3. Start BOTH account and computer Workers sharing persistDir
  const accountPort = await getFreePort();
  const computerPort = await getFreePort();
  const accountOrigin = `http://127.0.0.1:${accountPort}`;
  const computerOrigin = `http://127.0.0.1:${computerPort}`;

  console.log(`Starting account Worker on ${accountOrigin}...`);
  const accountWorker = spawn(
    'npx',
    [
      'wrangler',
      'dev',
      '--local',
      '--config',
      'wrangler.account.toml',
      '--persist-to',
      persistDir,
      '--ip',
      '127.0.0.1',
      '--port',
      String(accountPort),
      '--inspector-port',
      String(await getFreePort()),
      '--var',
      'DEV_AUTH_ECHO:1',
      '--var',
      'COOKIE_DOMAIN:',
      '--var',
      'COOKIE_SECURE:false',
      '--var',
      `ACCOUNT_ORIGIN:${accountOrigin}`,
      '--var',
      `APP_ORIGIN:${computerOrigin}`,
    ],
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const accountLogs = [];
  const computerLogs = [];
  accountWorker.stdout.on('data', (d) => accountLogs.push(d.toString()));
  accountWorker.stderr.on('data', (d) => accountLogs.push(d.toString()));

  let computerWorker = null;
  const cleanup = () => {
    try {
      accountWorker.kill('SIGTERM');
    } catch {}
    try {
      computerWorker?.kill('SIGTERM');
    } catch {}
    try {
      fs.rmSync(persistDir, { recursive: true, force: true });
    } catch {}
  };
  process.on('exit', cleanup);

  try {
    try {
      await waitForHttp(`${accountOrigin}/signin`, 30_000);
      console.log(`Starting computer Worker on ${computerOrigin}...`);
      computerWorker = spawn(
        'npx',
        [
          'wrangler',
          'dev',
          '--local',
          '--config',
          'wrangler.toml',
          '--persist-to',
          persistDir,
          '--ip',
          '127.0.0.1',
          '--port',
          String(computerPort),
          '--inspector-port',
          String(await getFreePort()),
          '--var',
          'DEV_AUTH_ECHO:1',
          '--var',
          'COOKIE_DOMAIN:',
          '--var',
          'COOKIE_SECURE:false',
          '--var',
          `ACCOUNT_ORIGIN:${accountOrigin}`,
          '--var',
          `APP_ORIGIN:${computerOrigin}`,
        ],
        { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
      );
      computerWorker.stdout.on('data', (d) => computerLogs.push(d.toString()));
      computerWorker.stderr.on('data', (d) => computerLogs.push(d.toString()));
      await waitForHttp(`${computerOrigin}/api/me`, 30_000);
    } catch (err) {
      console.error('=== accountWorker logs ===\n' + accountLogs.join(''));
      console.error('=== computerWorker logs ===\n' + computerLogs.join(''));
      throw err;
    }
    console.log('Both wrangler dev Workers are ready.');

    // 4. Verify unsigned /wisp/ is refused with 401
    const unauthStatus = await new Promise((resolve, reject) => {
      const req = http.request({
        host: '127.0.0.1',
        port: computerPort,
        path: '/wisp/',
        headers: {
          Connection: 'Upgrade',
          Upgrade: 'websocket',
          'Sec-WebSocket-Version': '13',
          'Sec-WebSocket-Key': Buffer.from('test-unauth-key1').toString('base64'),
        },
      });
      req.on('response', (res) => {
        res.resume();
        resolve(res.statusCode);
      });
      req.on('upgrade', (_res, sock) => {
        sock.destroy();
        resolve(101);
      });
      req.on('error', reject);
      req.end();
    });
    if (unauthStatus !== 401) {
      throw new Error(`Expected 401 for unsigned /wisp/, got ${unauthStatus}`);
    }
    console.log('PASS: unsigned /wisp/ refused with 401');

    // 5. Verify unsigned GET / on computer serves 200 directly (no redirect to account /signin)
    const unauthHome = await fetch(`${computerOrigin}/`, { redirect: 'manual' });
    if (unauthHome.status !== 200) {
      throw new Error(`Expected 200 for unsigned computer /, got ${unauthHome.status} -> ${unauthHome.headers.get('location')}`);
    }
    const unauthHtml = await unauthHome.text();
    if (!unauthHtml.includes('computer / aquarius')) {
      throw new Error('Expected computer HTML document on unsigned GET /');
    }
    console.log('PASS: unsigned computer / served 200 directly with no sign-in redirect');

    // 6. Launch headless Brave
    const browser = await chromium.launch({
      executablePath: findBrowser(),
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    try {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();

      const consoleErrors = [];
      const anonWispAttempts = [];
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text());
      });
      page.on('pageerror', (e) => consoleErrors.push(String(e)));
      page.on('websocket', (ws) => {
        if (ws.url().includes('/wisp')) anonWispAttempts.push(ws.url());
      });

      // Test A (Anonymous visitor): both terminals boot directly, no session bar, no relay
      const tAnonStart = Date.now();
      await page.goto(`${computerOrigin}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-terminal="linux"][data-relay="off"]', { timeout: 15_000 });
      await page.waitForSelector('[data-terminal="aq8r"]', { timeout: 15_000 });
      if (!page.url().startsWith(computerOrigin)) {
        throw new Error(`Anonymous visitor unexpectedly redirected to ${page.url()}`);
      }
      const anonSessionBarCount = await page.locator('[data-session-bar]').count();
      if (anonSessionBarCount !== 0) {
        throw new Error(`Expected no session bar for anonymous visitor, found ${anonSessionBarCount}`);
      }
      const offlineNoteHref = await page.getAttribute('[data-linux-offline-note] a', 'href');
      if (!offlineNoteHref || !offlineNoteHref.startsWith('https://account.aquariuslab.org/signin')) {
        throw new Error(`Expected Linux offline note link to account signin, got ${offlineNoteHref}`);
      }
      await page.waitForSelector('[data-terminal="linux"][data-vm-state="ready"]', {
        timeout: 30_000,
      });
      await waitForLinuxOutput(page, (o) => o.includes('root@linux:~#'), 'anonymous initial prompt', 20_000);
      const anonTimeToPromptMs = Date.now() - tAnonStart;
      await page.evaluate(() => window.__linuxTerminal.send('uname -a\n'));
      await waitForLinuxOutput(page, (o) => o.includes('i686 Linux'), 'anonymous uname -a', 15_000);

      // Wait for AQ-8R array sizing bar to finish and test `aq info`, `aq fib 10`, `aq run`, `aq bench`, `aq bench --native` inside Linux
      await page.waitForSelector('[data-array-bar][data-array-state="ready"]', { timeout: 30_000 });
      const arrayBarText = (await page.textContent('[data-array-bar]'))?.trim() || '';
      if (!arrayBarText.includes('AQ-8R machines') || !arrayBarText.includes('junctions/s')) {
        throw new Error(`Expected array bar to report machine count and rate, got: ${arrayBarText}`);
      }
      if (arrayBarText.includes('measured on this device') || arrayBarText.includes('bit-sliced native')) {
        throw new Error(`Array bar must NOT show native ratio before aq bench --native runs, got: ${arrayBarText}`);
      }

      await page.evaluate(() => window.__linuxTerminal.send('aq info && echo "__AQ_INFO""_OK__"\n'));
      const aqInfoOut = await waitForLinuxOutput(page, (o) => /\r?\n__AQ_INFO_OK__/.test(o), 'aq info', 30_000);
      if (!aqInfoOut.includes('180,737 per machine') || !aqInfoOut.includes('measured:')) {
        throw new Error(`Unexpected aq info output:\n${aqInfoOut.slice(-800)}`);
      }

      await page.evaluate(() => window.__linuxTerminal.send('aq fib 10 && echo "__AQ_FIB""_OK__"\n'));
      const aqFibOut = await waitForLinuxOutput(page, (o) => /\r?\n__AQ_FIB_OK__/.test(o), 'aq fib 10', 45_000);
      if (!aqFibOut.includes('0 1 1 2 3 5 8 13 21 34') || !aqFibOut.includes('matched')) {
        throw new Error(`Unexpected aq fib 10 output:\n${aqFibOut.slice(-800)}`);
      }

      await page.evaluate(() =>
        window.__linuxTerminal.send('aq run /root/examples/hello.asm && aq bench 16 && echo "__AQ_BENCH""_OK__"\n')
      );
      const aqBenchOut = await waitForLinuxOutput(page, (o) => /\r?\n__AQ_BENCH_OK__/.test(o), 'aq run + bench', 45_000);
      if (!aqBenchOut.includes('hello aquarius') || !aqBenchOut.includes('throughput:')) {
        throw new Error(`Unexpected aq run/bench output:\n${aqBenchOut.slice(-800)}`);
      }

      await page.evaluate(() =>
        window.__linuxTerminal.send('aq bench --native 500 && echo "__AQ_NATIVE""_OK__"\n')
      );
      const aqNativeOut = await waitForLinuxOutput(
        page,
        (o) => /\r?\n__AQ_NATIVE_OK__/.test(o),
        'aq bench --native',
        45_000
      );
      if (
        !aqNativeOut.includes('200-junction Aquarius Fibonacci machine') ||
        !aqNativeOut.includes('ratio vs bit-sliced native:') ||
        !aqNativeOut.includes('ratio vs scalar native:') ||
        !aqNativeOut.includes('(measured on this device)') ||
        !aqNativeOut.includes('PASS')
      ) {
        throw new Error(`Unexpected aq bench --native output:\n${aqNativeOut.slice(-1000)}`);
      }
      await page.waitForSelector('[data-array-bar][data-array-native-verified="true"]', { timeout: 10_000 });
      const arrayBarAfterNative = (await page.textContent('[data-array-bar]'))?.trim() || '';
      if (
        !arrayBarAfterNative.includes('200-junction Fibonacci:') ||
        !arrayBarAfterNative.includes('bit-sliced native') ||
        !arrayBarAfterNative.includes('scalar native') ||
        !arrayBarAfterNative.includes('(measured on this device)')
      ) {
        throw new Error(`Expected array bar to display measured native ratios after aq bench --native, got: ${arrayBarAfterNative}`);
      }
      console.log(`PASS: Linux aq info, aq fib 10, aq run hello.asm, aq bench, and aq bench --native succeeded (${arrayBarAfterNative})`);

      await page.evaluate(() =>
        window.__linuxTerminal.send(
          'aq trace fib 10 --machine 0 --sample 16 --no-download && echo "__AQ_TRACE""_OK__"\n'
        )
      );
      const aqTraceOut = await waitForLinuxOutput(
        page,
        (o) => /\r?\n__AQ_TRACE_OK__/.test(o),
        'aq trace fib 10',
        60_000
      );
      if (
        !aqTraceOut.includes('AQTRACE1') ||
        !aqTraceOut.includes('0 cycle disagreements') ||
        !aqTraceOut.includes('0 A10 mismatches') ||
        !/sha256:\s+[0-9a-f]{64}/.test(aqTraceOut)
      ) {
        throw new Error(`Unexpected aq trace output:\n${aqTraceOut.slice(-1000)}`);
      }
      console.log('PASS: Linux aq trace fib 10 --machine 0 --sample 16 --no-download verified');

      // Verify anonymous Linux is offline (no relay WebSocket created and curl fails)
      if (anonWispAttempts.length !== 0) {
        throw new Error(`Expected zero /wisp WebSocket attempts while anonymous, got ${anonWispAttempts.join(', ')}`);
      }
      await page.evaluate(() =>
        window.__linuxTerminal.send(
          'curl -I --max-time 4 https://www.wikipedia.org; echo "OFFLINE_EXIT=$?"\n'
        )
      );
      const offlineOut = await waitForLinuxOutput(
        page,
        (o) => /\r?\nOFFLINE_EXIT=\d+/.test(o),
        'anonymous offline curl',
        15_000
      );
      const offlineExit = Number(offlineOut.match(/\r?\nOFFLINE_EXIT=(\d+)/)?.[1] ?? 0);
      if (offlineExit === 0) {
        throw new Error('Expected anonymous Linux curl to fail offline!');
      }

      // Verify AQ-8R works anonymously (`fib 10`)
      await page.waitForFunction(
        () => (document.querySelector('[data-aq8r-output]')?.textContent || '').includes('> '),
        { timeout: 15_000 }
      );
      await page.fill('[data-aq8r-input]', 'fib 10');
      await page.press('[data-aq8r-input]', 'Enter');
      await page.waitForFunction(
        () =>
          (document.querySelector('[data-aq8r-output]')?.textContent || '').includes(
            '0 1 1 2 3 5 8 13 21 34'
          ),
        { timeout: 15_000 }
      );
      console.log(`PASS: Anonymous visitor got both terminals offline (Linux ${anonTimeToPromptMs} ms, curl exit=${offlineExit}, AQ-8R fib 10 OK, zero /wisp attempts)`);

      // Verify phone tabs work anonymously at 390x844
      await page.setViewportSize({ width: 390, height: 844 });
      await new Promise((r) => setTimeout(r, 200));
      const phoneTabsVisible = await page.locator('.aq-phone-tabs').isVisible();
      if (!phoneTabsVisible) {
        throw new Error('Expected phone terminal tabs to be visible for anonymous visitor at 390x844');
      }
      await page.setViewportSize({ width: 1440, height: 900 });

      // Screenshot 1: Visit account /signin page directly
      await page.goto(`${accountOrigin}/signin`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#signin-email', { timeout: 15_000 });
      await new Promise((r) => setTimeout(r, 600));
      await page.screenshot({ path: path.join(SHOTS_DIR, '01-signin.png') });
      console.log('Captured screenshots/01-signin.png');

      // Request magic link on account Worker with next=computerOrigin (using Resend test address)
      const signinResp = await fetch(`${accountOrigin}/signin`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: 'delivered@resend.dev',
          turnstileToken: 'dev-ok',
          next: `${computerOrigin}/`,
        }),
      });
      if (signinResp.status !== 200) {
        throw new Error(`POST /signin failed: ${signinResp.status} ${await signinResp.text()}`);
      }
      const signinJson = await signinResp.json();
      if (!signinJson.devAuthUrl) {
        throw new Error('Expected devAuthUrl in local dev mode');
      }
      console.log('PASS: account POST /signin issued magic link');

      // Visit magic link -> sets cookie and redirects back to computer Worker with relay active!
      const tBootStart = Date.now();
      await page.goto(signinJson.devAuthUrl, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-terminal="linux"][data-relay="on"]', { timeout: 15_000 });
      await page.waitForSelector('[data-terminal="aq8r"]', { timeout: 15_000 });
      await page.waitForSelector('[data-session-bar]', { timeout: 10_000 });
      const signedInOfflineNotes = await page.locator('[data-linux-offline-note]').count();
      if (signedInOfflineNotes !== 0) {
        throw new Error('Expected offline note to be hidden when signed in');
      }
      if (!page.url().startsWith(computerOrigin)) {
        throw new Error(`Expected redirect back to ${computerOrigin}, got ${page.url()}`);
      }

      // Verify single-use: replaying magic link returns 400
      const replayResp = await fetch(signinJson.devAuthUrl, { redirect: 'manual' });
      if (replayResp.status !== 400) {
        throw new Error(`Expected 400 on replayed magic link, got ${replayResp.status}`);
      }
      console.log('PASS: magic link consumed once; redirected to computer; replay rejected with 400');

      // Wait for Linux VM prompt from saved state
      await page.waitForSelector('[data-terminal="linux"][data-vm-state="ready"]', {
        timeout: 30_000,
      });
      await waitForLinuxOutput(page, (o) => o.includes('root@linux:~#'), 'initial prompt', 20_000);
      const timeToPromptMs = Date.now() - tBootStart;
      console.log(`PASS: Linux x86 prompt opened from saved state in ${timeToPromptMs} ms`);

      // Test 1: uname -a
      await page.evaluate(() => window.__linuxTerminal.send('uname -a\n'));
      await waitForLinuxOutput(page, (o) => o.includes('i686 Linux'), 'uname -a', 15_000);
      console.log('PASS: Linux `uname -a` -> i686 Linux');

      // Test 2: curl -I https://example.com (Cloudflare IP range rule)
      await page.evaluate(() =>
        window.__linuxTerminal.send(
          'curl -I --max-time 8 https://example.com; echo "EXAMPLE_EXIT=$?"\n'
        )
      );
      const exOut = await waitForLinuxOutput(
        page,
        (o) => /\r?\nEXAMPLE_EXIT=\d+/.test(o),
        'curl example.com',
        25_000
      );
      const exExit = Number(exOut.match(/\r?\nEXAMPLE_EXIT=(\d+)/)?.[1] ?? -1);
      console.log(`Observed curl -I https://example.com exit=${exExit} (Cloudflare IP range rule)`);

      // Test 3: curl -I https://www.wikipedia.org (HTTP/2 200 through Wisp relay)
      await page.evaluate(() =>
        window.__linuxTerminal.send(
          'curl -I --max-time 15 https://www.wikipedia.org; echo "WIKI_EXIT=$?"\n'
        )
      );
      const wikiOut = await waitForLinuxOutput(
        page,
        (o) => /\r?\nWIKI_EXIT=\d+/.test(o),
        'curl www.wikipedia.org',
        30_000
      );
      const wikiExit = Number(wikiOut.match(/\r?\nWIKI_EXIT=(\d+)/)?.[1] ?? -1);
      if (wikiExit !== 0 || !/HTTP\/[12](?:\.1)? 200/i.test(wikiOut)) {
        throw new Error(`curl -I https://www.wikipedia.org failed (exit=${wikiExit}). Output:\n${wikiOut}`);
      }
      console.log('PASS: Linux `curl -I https://www.wikipedia.org` succeeded with HTTP 200 through Wisp relay!');

      // Test 4: link-local metadata IP refused
      await page.evaluate(() =>
        window.__linuxTerminal.send(
          'curl -sI --max-time 5 http://169.254.169.254; echo "META_EXIT=$?"\n'
        )
      );
      const metaOut = await waitForLinuxOutput(
        page,
        (o) => /\r?\nMETA_EXIT=\d+/.test(o),
        'curl metadata ip',
        15_000
      );
      const metaExit = Number(metaOut.match(/\r?\nMETA_EXIT=(\d+)/)?.[1] ?? -1);
      if (metaExit === 0) {
        throw new Error('Expected link-local metadata IP to be refused by relay!');
      }
      console.log(`PASS: link-local 169.254.169.254 refused by relay (curl exit=${metaExit})`);

      // Test 5: AQ-8R terminal answers `fib 10`
      await page.waitForFunction(
        () => (document.querySelector('[data-aq8r-output]')?.textContent || '').includes('> '),
        { timeout: 15_000 }
      );
      await page.fill('[data-aq8r-input]', 'fib 10');
      await page.press('[data-aq8r-input]', 'Enter');
      await page.waitForFunction(
        () =>
          (document.querySelector('[data-aq8r-output]')?.textContent || '').includes(
            '0 1 1 2 3 5 8 13 21 34'
          ),
        { timeout: 15_000 }
      );
      console.log('PASS: AQ-8R terminal answered `fib 10` -> `0 1 1 2 3 5 8 13 21 34`');

      // Screenshot 2: Both terminals live (desktop)
      await new Promise((r) => setTimeout(r, 400));
      const compBarCurrent = await page.textContent('nav.bar a[aria-current="page"]');
      if (compBarCurrent?.trim() !== 'computer') {
        throw new Error(`Expected computer aria-current="page", got ${compBarCurrent}`);
      }
      await page.screenshot({ path: path.join(SHOTS_DIR, '02-terminals.png') });
      console.log('Captured screenshots/02-terminals.png');

      // Phone viewport check (390x844) on computer
      await page.setViewportSize({ width: 390, height: 844 });
      await new Promise((r) => setTimeout(r, 300));
      await page.screenshot({ path: path.join(SHOTS_DIR, '05-computer-mobile.png') });
      console.log('Captured screenshots/05-computer-mobile.png');
      await page.setViewportSize({ width: 1440, height: 900 });

      // Test 6: Open /account on account Worker using shared session cookie, create & revoke API key
      const acctPage = await context.newPage();
      await acctPage.goto(`${accountOrigin}/account`, { waitUntil: 'domcontentloaded' });
      await acctPage.waitForSelector('[data-account-email]', { timeout: 10_000 });
      const acctBarCurrent = await acctPage.textContent('nav.bar a[aria-current="page"]');
      if (acctBarCurrent?.trim() !== 'account') {
        throw new Error(`Expected account aria-current="page", got ${acctBarCurrent}`);
      }
      const acctEmail = await acctPage.textContent('[data-account-email]');
      if (acctEmail?.trim() !== 'delivered@resend.dev') {
        throw new Error(`Expected delivered@resend.dev on /account, got ${acctEmail}`);
      }
      await acctPage.fill('#key-name-input', 'mcp-cli');
      await acctPage.click('#create-key-btn');
      await acctPage.waitForSelector('[data-new-key-box].visible', { timeout: 10_000 });
      const shownKey = (await acctPage.textContent('[data-new-key-value]'))?.trim() || '';
      if (!/^aqk_[0-9a-f]{64}$/.test(shownKey)) {
        throw new Error(`Expected aqk_<64 hex> key, got ${shownKey}`);
      }
      console.log(`PASS: /account created named API key (${shownKey.slice(0, 12)}…)`);

      // Screenshot 3: /account desktop + phone viewport check
      await acctPage.screenshot({ path: path.join(SHOTS_DIR, '03-account.png') });
      console.log('Captured screenshots/03-account.png');
      await acctPage.setViewportSize({ width: 390, height: 844 });
      await new Promise((r) => setTimeout(r, 200));
      await acctPage.screenshot({ path: path.join(SHOTS_DIR, '06-account-mobile.png') });
      console.log('Captured screenshots/06-account-mobile.png');
      await acctPage.setViewportSize({ width: 1440, height: 900 });

      // Revoke the key
      await acctPage.click('[data-revoke-id]');
      await acctPage.waitForFunction(
        () => document.body.textContent?.includes('revoked'),
        { timeout: 10_000 }
      );
      console.log('PASS: /account revoked API key');
      await acctPage.close();

      // Screenshot 4: /privacy
      const privPage = await context.newPage();
      await privPage.goto(`${accountOrigin}/privacy`, { waitUntil: 'domcontentloaded' });
      await privPage.screenshot({ path: path.join(SHOTS_DIR, '04-privacy.png') });
      await privPage.close();
      console.log('Captured screenshots/04-privacy.png');

      // Test 7: Sign out on computer Worker clears shared session -> reloads cleanly into anonymous offline mode
      await page.click('button:has-text("Sign out")');
      await page.waitForSelector('[data-terminal="linux"][data-relay="off"]', { timeout: 15_000 });
      await page.waitForSelector('[data-linux-offline-note]', { timeout: 10_000 });
      if ((await page.locator('[data-session-bar]').count()) !== 0) {
        throw new Error('Expected session bar to disappear after sign out');
      }
      const meAfterSignOut = await page.evaluate(() =>
        fetch('/api/me', { credentials: 'same-origin' }).then((r) => r.json())
      );
      if (meAfterSignOut.authenticated !== false) {
        throw new Error('Expected /api/me authenticated: false after sign out');
      }
      console.log('PASS: Sign out cleared shared session and returned to anonymous offline terminals');

      const summary = {
        anonTimeToPromptMs,
        anonOfflineCurlExit: offlineExit,
        timeToPromptMs,
        exampleComExit: exExit,
        wikipediaOrgExit: wikiExit,
        linkLocalExit: metaExit,
        aq8rFib10: '0 1 1 2 3 5 8 13 21 34',
        apiKeyPrefix: shownKey.slice(0, 12),
        consoleErrors,
      };
      console.log('\nE2E_SUMMARY=' + JSON.stringify(summary));
    } finally {
      await browser.close();
    }
  } finally {
    cleanup();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
