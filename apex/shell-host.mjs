import { display } from './display.mjs';
import { N3A, createAquariusRuntimeBus } from './vendor/runtime-bus.mjs';

const siteBuses = new WeakMap();

export function ensureSiteRuntime(site, runtimeBytes = null) {
  let pending = siteBuses.get(site);
  if (pending) return pending;
  pending = (async () => {
    try {
      let llBytes = runtimeBytes?.liquidlight ?? null;
      let ssBytes = runtimeBytes?.softshell ?? null;
      if ((!llBytes || !ssBytes) && typeof fetch === 'function') {
        const [llRes, ssRes] = await Promise.all([
          fetch('/liquidlight_core.wasm'),
          fetch('/softshell.wasm'),
        ]);
        if (!llRes.ok || !ssRes.ok) return null;
        const [llBuf, ssBuf] = await Promise.all([llRes.arrayBuffer(), ssRes.arrayBuffer()]);
        llBytes = new Uint8Array(llBuf);
        ssBytes = new Uint8Array(ssBuf);
      }
      if (!llBytes || !ssBytes) return null;
      const bus = await createAquariusRuntimeBus({
        liquidlightWasm: llBytes,
        softshellWasm: ssBytes,
        display,
        siteMemory: site?.memory ?? null,
        mirrorOffset: 830720,
      });
      site?.bindShell?.(bus.shell.core.arenaBytes, bus.liquidlight.core.width * bus.liquidlight.core.height);
      if (typeof globalThis !== 'undefined') {
        globalThis.__aquariusRuntimeBus = bus;
      }
      return bus;
    } catch {
      return null;
    }
  })();
  siteBuses.set(site, pending);
  return pending;
}

export function bindCoverChrome(site, bus) {
  if (!bus || typeof document === 'undefined') return;
  const { shell, liquidlight } = bus;
  const hero = document.getElementById('aq-hero-canvas');
  const reading = document.getElementById('aq-reading');
  const index = document.getElementById('aq-index');
  const paper = document.getElementById('paper');

  if (hero && hero.width > 0 && hero.height > 0) {
    liquidlight.ensureLattice(hero.width, hero.height);
  }

  // 1. Single-line live readout -> softshell port (updates strictly on 500 ms string change or 'at rest', 0 quiescent commits).
  if (reading && typeof MutationObserver !== 'undefined') {
    const syncReadout = () => {
      const text = reading.textContent || '';
      const atRest = text.includes('at rest');
      const changed = shell.syncCover({
        readout: text,
        wakeMode: atRest ? N3A.SLEEP : N3A.PHASE_TRACK,
      });
      if (changed) {
        liquidlight.stepFrame(0);
        if (atRest) liquidlight.stepFrame(0);
      }
    };
    syncReadout();
    new MutationObserver(syncReadout).observe(reading, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  // 2. Popover directory drawer (#aq-index) -> reversible N2 delta commit.
  if (index) {
    index.addEventListener('toggle', () => {
      const open = index.matches(':popover-open');
      shell.syncCover({
        drawerOpen: open,
        navKey: open ? 'cover:index-open' : 'cover:idle',
        wakeMode: N3A.DELTA_COMMIT,
      });
    });
  }

  // 3. Cover nav & drawer links -> speculative N5 branch on hover/focus, commit on stage open, rollback on leave (0 leaked slots).
  let activeBranch = 0;
  let previewTarget = '';
  const clearPreview = () => {
    if (activeBranch) {
      shell.rollbackBranch(activeBranch);
      activeBranch = 0;
      previewTarget = '';
    }
  };
  const links = document.querySelectorAll('.aq-launch nav a, #aq-index a');
  for (const link of links) {
    const startPreview = () => {
      const href = link.getAttribute('href') || '';
      if (!href || previewTarget === href) return;
      clearPreview();
      const b = shell.beginBranch();
      if (b > 0) {
        activeBranch = b;
        previewTarget = href;
        shell.previewBranch(b, () => {});
      }
    };
    link.addEventListener('pointerenter', startPreview, { passive: true });
    link.addEventListener('focus', startPreview, { passive: true });
    link.addEventListener('pointerleave', clearPreview, { passive: true });
    link.addEventListener('blur', clearPreview, { passive: true });
    link.addEventListener('click', () => {
      if (activeBranch) {
        shell.commitBranch(activeBranch);
        activeBranch = 0;
        previewTarget = '';
      }
      const href = link.getAttribute('href') || '';
      shell.syncCover({ navKey: `nav:${href}`, wakeMode: N3A.DELTA_COMMIT });
    }, { passive: true });
  }

  // 4. Paper reading cursor -> wakes strictly when paper streaming position or #hash changes (0 commits while reading statically).
  if (paper) {
    let lastPart = -1;
    let lastHash = '';
    const syncPaper = () => {
      const part = site?.position?.() ?? 0;
      const hash = typeof location !== 'undefined' ? (location.hash || '') : '';
      if (part === lastPart && hash === lastHash) return;
      lastPart = part;
      lastHash = hash;
      shell.syncCover({
        paperPart: part,
        navKey: hash ? `paper:${hash}` : 'cover:idle',
        wakeMode: N3A.DELTA_COMMIT,
      });
    };
    addEventListener('hashchange', syncPaper, { passive: true });
    addEventListener('scroll', syncPaper, { passive: true });
  }
}
