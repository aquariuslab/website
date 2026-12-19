#!/usr/bin/env node
// Unified computer E2E: control bar, split-screen visualizer (water default, sapphire secondary),
// internet on/off gate, colony suite, and full offline operation through the service worker.
//
// Usage:
//   AQ_E2E_BASE=https://computer.aquariuslab.org node tests/unified.e2e.mjs
//   AQ_E2E_BASE=http://127.0.0.1:8899 AQ_E2E_OUT=./e2e-out node tests/unified.e2e.mjs
// Optional: AQ_E2E_BROWSER=/path/to/chromium-based-browser, AQ_E2E_LIVE_EDGE=1 (also checks
// visualizer.aquariuslab.org redirect and aquariuslab.org nav).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const BASE = (process.env.AQ_E2E_BASE || 'https://computer.aquariuslab.org').replace(/\/$/, '');
const OUT = resolve(process.env.AQ_E2E_OUT || 'e2e-out');
const LIVE_EDGE = process.env.AQ_E2E_LIVE_EDGE === '1';
mkdirSync(OUT, { recursive: true });

const BROWSERS = [
  process.env.AQ_E2E_BROWSER,
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
].filter(Boolean);

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  ·  ${detail}` : ''}`);
};

async function check(name, fn) {
  try {
    const detail = await fn();
    record(name, true, typeof detail === 'string' ? detail : '');
  } catch (err) {
    record(name, false, err instanceof Error ? err.message.split('\n')[0] : String(err));
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function waitForOutput(page, predicate, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const out = await page.evaluate(() => window.__linuxTerminal?.getOutput() ?? '');
    if (predicate(out)) return out;
    await page.waitForTimeout(250);
  }
  throw new Error('timed out waiting for terminal output');
}

async function waitForShell(page, timeoutMs = 180_000) {
  const t0 = Date.now();
  await page.waitForSelector('[data-terminal="linux"][data-vm-state="ready"]', { timeout: timeoutMs });
  await waitForOutput(page, (o) => /[#$] ?$/.test(o.trimEnd()) || /~ ?[#$]/.test(o), timeoutMs);
  return Date.now() - t0;
}

async function runShell(page, marker, timeoutMs = 60_000) {
  const before = await page.evaluate(() => window.__linuxTerminal?.getOutput().length ?? 0);
  await page.evaluate((cmd) => window.__linuxTerminal?.send(`${cmd}\n`), `echo ${marker}-$((6*7))`);
  const out = await waitForOutput(page, (o) => o.slice(before).includes(`${marker}-42`), timeoutMs);
  return out.slice(before).includes(`${marker}-42`);
}

async function visualizerFrame(page) {
  const handle = await page.waitForSelector('[data-visualizer-frame]', { timeout: 20_000 });
  const frame = await handle.contentFrame();
  assert(frame, 'visualizer iframe has no frame');
  return frame;
}

async function main() {
  const executablePath = BROWSERS.find((p) => existsSync(p));
  assert(executablePath, 'no Chromium-based browser found');
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    // Hardware WebGPU (Metal on macOS): the CPU particle fallback is too slow for a timed boot.
    args: ['--no-sandbox', '--enable-unsafe-webgpu', '--use-angle=metal', '--ignore-gpu-blocklist'],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('crash', () => pageErrors.push('page crashed'));

  try {
    // ── Default landing ───────────────────────────────────────────────────────
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-computer-controls]', { timeout: 30_000 });

    await check('landing: visualizer toggle visible and OFF', async () => {
      const t = page.locator('[data-visualizer-toggle]');
      assert(await t.isVisible(), 'toggle not visible');
      assert((await t.getAttribute('aria-pressed')) === 'false', 'toggle pressed on landing');
      assert((await page.locator('[data-visualizer-split]').count()) === 0, 'split pane rendered on landing');
      assert((await page.locator('[data-visualizer-frame]').count()) === 0, '3D frame loaded on landing');
    });
    await check('landing: internet toggle visible and on', async () => {
      const t = page.locator('[data-internet-toggle]');
      assert(await t.isVisible(), 'toggle not visible');
      const state = await t.getAttribute('data-internet-state');
      assert(state === 'on', `state ${state}`);
      return (await t.textContent())?.trim() ?? '';
    });
    await check('landing: BIOS control visible', async () => {
      assert(await page.locator('[data-strip-bios-btn]').isVisible(), 'BIOS not visible');
    });
    await check('landing: colony suite entry visible', async () => {
      assert(await page.locator('[data-colony-tab]').isVisible(), 'colony suite tab not visible');
    });
    await check('landing: install link points at aquariuslab/computer', async () => {
      const hrefs = await page.$$eval('a[href*="github.com/aquariuslab"]', (as) => as.map((a) => a.href));
      assert(hrefs.length > 0, 'no repo link');
      assert(hrefs.every((h) => h.startsWith('https://git.aquariuslab.org/aquariuslab/computer')), hrefs.join(','));
    });
    await page.screenshot({ path: join(OUT, '01-landing.png') });

    await check('service worker precache completes (offline ready pill)', async () => {
      await page.waitForSelector('[data-offline-ready]', { timeout: 120_000 });
      const status = await page.evaluate(
        () =>
          new Promise((resolveStatus) => {
            const sw = navigator.serviceWorker.controller;
            if (!sw) return resolveStatus(null);
            navigator.serviceWorker.addEventListener('message', (e) => resolveStatus(e.data), { once: true });
            sw.postMessage({ type: 'aq-sw-status' });
            setTimeout(() => resolveStatus(null), 5000);
          })
      );
      assert(status && status.files > 20, `sw status ${JSON.stringify(status)}`);
      return `${status.files} files precached · version ${status.version}`;
    });

    let bootMs = 0;
    await check('online: Linux 6.5.12 reaches a shell prompt', async () => {
      bootMs = await waitForShell(page);
      return `${(bootMs / 1000).toFixed(1)} s`;
    });
    await check('online: shell executes a command', async () => {
      assert(await runShell(page, 'aq-online'), 'no echo');
    });

    // ── Split-screen visualizer ──────────────────────────────────────────────
    await check('visualizer toggle splits the screen 50/50 with water default', async () => {
      await page.click('[data-visualizer-toggle]');
      await page.waitForSelector('[data-visualizer-split][data-visualizer-vessel="water"]', { timeout: 10_000 });
      assert((await page.locator('[data-visualizer-toggle]').getAttribute('aria-pressed')) === 'true', 'not pressed');
      const left = await page.locator('.aq-split-primary').boundingBox();
      const right = await page.locator('[data-visualizer-split]').boundingBox();
      assert(left && right, 'missing boxes');
      assert(right.x >= left.x + left.width - 2, 'panes overlap: not side by side');
      const ratio = left.width / (left.width + right.width);
      assert(ratio > 0.4 && ratio < 0.6, `ratio ${ratio.toFixed(2)}`);
      assert(new URL(page.url()).searchParams.get('visualizer') === '1', 'url not synced');
      return `split ${(ratio * 100).toFixed(0)}/${(100 - ratio * 100).toFixed(0)}`;
    });
    await check('embedded visualizer loads same-origin, water (PMMA D12) primary', async () => {
      await page.waitForSelector('[data-visualizer-split][data-visualizer-ready="true"]', { timeout: 30_000 });
      const frame = await visualizerFrame(page);
      assert(frame.url().startsWith(`${BASE}/visualizer/`), frame.url());
      await frame.waitForSelector('[data-embed-telemetry][data-embed-vessel="water"]', { timeout: 30_000 });
      const water = frame.locator('button[data-vessel="water"]');
      assert((await water.getAttribute('aria-pressed')) === 'true', 'water not pressed in visualizer');
      const order = await frame.$$eval('button[data-vessel]', (bs) => bs.map((b) => b.getAttribute('data-vessel')));
      assert(order[0] === 'water' && order[1] === 'sapphire', `order ${order}`);
      assert((await frame.locator('nav.bar').isVisible()) === false, 'site nav visible inside embed');
      return frame.url();
    });
    await check('visualizer renders a scene canvas', async () => {
      const frame = await visualizerFrame(page);
      await frame.waitForSelector('canvas', { timeout: 60_000 });
      const box = await frame.waitForFunction(
        () => {
          const sizes = [...document.querySelectorAll('canvas')].map((c) => c.getBoundingClientRect());
          const big = sizes.sort((a, b) => b.width * b.height - a.width * a.height)[0];
          return big && big.width > 200 && big.height > 200 ? { w: big.width, h: big.height } : null;
        },
        null,
        { timeout: 60_000 }
      );
      const { w, h } = await box.jsonValue();
      return `${Math.round(w)}×${Math.round(h)}`;
    });
    await check('telemetry reaches the visualizer', async () => {
      const frame = await visualizerFrame(page);
      await frame.waitForFunction(
        () => document.querySelector('[data-embed-telemetry]')?.textContent?.includes('linux'),
        null,
        { timeout: 15_000 }
      );
      return (await frame.locator('[data-embed-telemetry]').textContent())?.trim() ?? '';
    });
    await check('sapphire secondary vessel switches without reloading the frame', async () => {
      const frame = await visualizerFrame(page);
      await page.click('[data-vessel-btn="sapphire"]');
      await frame.waitForSelector('[data-embed-telemetry][data-embed-vessel="sapphire"]', { timeout: 15_000 });
      assert((await visualizerFrame(page)) === frame, 'frame reloaded');
      await page.click('[data-vessel-btn="water"]');
      await frame.waitForSelector('[data-embed-telemetry][data-embed-vessel="water"]', { timeout: 15_000 });
    });
    await page.screenshot({ path: join(OUT, '02-split-water.png') });

    // ── Internet OFF + network severed ───────────────────────────────────────
    await check('internet OFF answers egress locally without hanging', async () => {
      await page.click('[data-internet-toggle]');
      const state = await page.locator('[data-internet-toggle]').getAttribute('data-internet-state');
      assert(state === 'off', `state ${state}`);
      const t0 = Date.now();
      const out = await page.evaluate(() => window.__aqComputerRuntime.execHttpcCommand('curl https://example.org/'));
      const ms = Date.now() - t0;
      assert(out.stderr.includes('internet off — running locally in softspace'), out.stderr);
      assert(ms < 1000, `${ms} ms`);
      return `${ms} ms · ${out.stderr}`;
    });

    await context.setOffline(true);
    await check('network severed: control bar reflects offline (local softspace)', async () => {
      await page.waitForSelector('[data-internet-toggle][data-internet-state="offline"]', { timeout: 10_000 });
      return (await page.locator('[data-internet-toggle]').textContent())?.trim() ?? '';
    });
    await check('offline: terminal keeps running', async () => {
      assert(await runShell(page, 'aq-offline'), 'no echo');
    });
    await check('offline: Pass H / softerspace runtime dispatches', async () => {
      const res = await page.evaluate(async () => {
        const r = await window.__aqComputerRuntime.dispatchAqv2CrtPulse();
        return JSON.stringify(r, (_k, v) => (typeof v === 'bigint' ? v.toString() : v));
      });
      assert(res && res !== 'null', 'no result');
      return res.slice(0, 120);
    });
    await check('offline: colony suite demos run', async () => {
      await page.click('[data-colony-tab]');
      await page.waitForSelector('[data-colony-suite]:not(.is-phone-hidden)');
      await page.click('[data-colony-item="softspace"]');
      await page.click('[data-colony-unwind]');
      await page.waitForFunction(() => document.querySelector('[data-colony-log]')?.textContent?.includes('restore exact'));
      await page.click('[data-colony-item="frac"]');
      await page.click('.aq-colony-act');
      await page.waitForFunction(() => document.querySelector('[data-colony-log]')?.textContent?.includes('round-trip mismatches 0'));
      await page.click('[data-colony-item="particleaccelerator"]');
      await page.click('.aq-colony-act');
      await page.waitForFunction(() => document.querySelector('[data-colony-log]')?.textContent?.startsWith('CRT pulse ·'), null, { timeout: 30_000 });
      await page.click('[data-colony-item="httpc"]');
      await page.click('[data-colony-httpc-status]');
      await page.waitForFunction(() => document.querySelector('[data-colony-log]')?.textContent?.includes('running locally in softspace'));
      return (await page.locator('[data-colony-log]').textContent())?.trim() ?? '';
    });
    await check('offline: visualizer keeps rendering', async () => {
      const frame = await visualizerFrame(page);
      await frame.waitForFunction(
        () => document.querySelector('[data-embed-telemetry]')?.textContent?.includes('local softspace'),
        null,
        { timeout: 15_000 }
      );
      assert((await frame.locator('canvas').count()) > 0, 'no canvas');
    });
    await page.screenshot({ path: join(OUT, '03-offline-colony-split.png') });

    await check('offline reload: computer, split visualizer, and Linux boot from the precache', async () => {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-computer-controls]', { timeout: 30_000 });
      await page.waitForSelector('[data-internet-toggle][data-internet-state="offline"]', { timeout: 10_000 });
      await page.waitForSelector('[data-visualizer-split][data-visualizer-ready="true"]', { timeout: 60_000 });
      const frame = await visualizerFrame(page);
      await frame.waitForSelector('canvas', { timeout: 60_000 });
      const ms = await waitForShell(page);
      assert(await runShell(page, 'aq-reload-offline'), 'no echo after offline reload');
      return `shell in ${(ms / 1000).toFixed(1)} s with network severed`;
    });
    await page.screenshot({ path: join(OUT, '04-offline-reload.png') });

    await context.setOffline(false);
    await check('network restored: internet switch returns to its own position', async () => {
      await page.waitForSelector('[data-internet-toggle][data-internet-state="on"]', { timeout: 10_000 });
    });

    // ── Mobile stacking ──────────────────────────────────────────────────────
    await check('mobile: split stacks vertically', async () => {
      await page.setViewportSize({ width: 420, height: 900 });
      await page.waitForTimeout(400);
      const left = await page.locator('.aq-split-primary').boundingBox();
      const right = await page.locator('[data-visualizer-split]').boundingBox();
      assert(left && right && right.y >= left.y + left.height - 2, 'not stacked');
      await page.screenshot({ path: join(OUT, '05-mobile-stacked.png'), fullPage: false });
    });

    await check('no uncaught page errors', async () => {
      assert(pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
    });
  } finally {
    await browser.close();
  }

  if (LIVE_EDGE) {
    await check('visualizer.aquariuslab.org → 301 computer.aquariuslab.org/?visualizer=1', async () => {
      const res = await fetch('https://visualizer.aquariuslab.org/', { redirect: 'manual' });
      const loc = res.headers.get('location');
      assert(res.status === 301, `status ${res.status}`);
      assert(loc === 'https://computer.aquariuslab.org/?visualizer=1', `location ${loc}`);
      const res2 = await fetch('https://visualizer.aquariuslab.org/?vessel=sapphire', { redirect: 'manual' });
      const loc2 = res2.headers.get('location');
      assert(loc2 === 'https://computer.aquariuslab.org/?visualizer=1&vessel=sapphire', `location ${loc2}`);
      return `${loc} · ${loc2}`;
    });
    await check('aquariuslab.org nav: no standalone visualizer, computer first and marked primary', async () => {
      const html = await (await fetch('https://aquariuslab.org/', { cache: 'no-store' })).text();
      const nav = html.match(/<nav[^>]*aria-label="Primary"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
      assert(nav, 'no nav');
      assert(!nav.includes('visualizer.aquariuslab.org'), 'visualizer link present');
      const links = [...nav.matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)].filter((m) => !m[1].includes('class="home"'));
      assert(links[0]?.[2] === 'computer', `first item ${links[0]?.[2]}`);
      assert(/data-primary/.test(links[0][1]), 'computer not marked primary');
      assert(nav.includes('https://git.aquariuslab.org/aquariuslab/computer'), 'repo link not aquariuslab/computer');
      return links.map((m) => m[2]).join(' · ');
    });
  }

  const summary = {
    base: BASE,
    at: new Date().toISOString(),
    passed: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  };
  writeFileSync(join(OUT, 'results.json'), JSON.stringify(summary, null, 2));
  console.log(`\n${summary.passed} passed · ${summary.failed} failed · ${OUT}`);
  process.exit(summary.failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
