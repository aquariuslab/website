import { AQUARIUS_SHARED_CSS, AQUARIUS_SITE } from './shared/aquariusCss';

const BOOT_PAGE_CSS = `
${AQUARIUS_SHARED_CSS}

.boot-wrap {
  width: min(1240px, 100%);
  margin: 0 auto;
  padding:
    clamp(20px, 3vw, 36px)
    max(18px, env(safe-area-inset-right))
    calc(48px + env(safe-area-inset-bottom))
    max(18px, env(safe-area-inset-left));
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.boot-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 78ch;
}

.boot-head-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 20px;
}

.boot-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font: 12px/1 var(--aq-font-mono);
  letter-spacing: 0.06em;
  color: var(--aq-ink-secondary);
}

.boot-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--aq-ink-muted);
}

.boot-dot.is-live {
  background: var(--aq-accent);
}

.boot-dot.is-shell {
  background: #ffffff;
}

.boot-dot.is-mismatch {
  background: var(--aq-danger);
}

.boot-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(300px, 0.95fr);
  gap: 24px;
  align-items: start;
}

.boot-console-panel {
  border: 1px solid var(--aq-rule);
  border-radius: var(--aq-radius-lg);
  background: var(--aq-surface-inset);
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.boot-panel-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--aq-rule-subtle);
  font: 11.5px/1.2 var(--aq-font-mono);
  color: var(--aq-ink-muted);
  letter-spacing: 0.06em;
}

.boot-panel-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
}

.boot-panel-actions a,
.boot-panel-actions button {
  background: none;
  border: 0;
  padding: 0;
  color: var(--aq-ink-secondary);
  font: 11.5px/1.2 var(--aq-font-mono);
  letter-spacing: 0.04em;
  text-transform: lowercase;
  text-decoration: none;
  cursor: pointer;
}

.boot-panel-actions a:hover,
.boot-panel-actions button:hover {
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.boot-term {
  margin: 0;
  padding: 16px 18px 20px;
  min-height: 460px;
  max-height: 68vh;
  overflow: auto;
  font: 12.5px/1.55 var(--aq-font-mono);
  color: var(--aq-ink);
  white-space: pre-wrap;
  word-break: break-word;
  tab-size: 8;
}

.boot-cursor {
  display: inline-block;
  width: 7px;
  height: 13px;
  vertical-align: -2px;
  background: var(--aq-accent);
  margin-left: 2px;
}

.boot-side {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.boot-box {
  border: 1px solid var(--aq-rule);
  border-radius: var(--aq-radius-lg);
  background: var(--aq-surface);
  padding: 16px 18px;
}

.boot-box-title {
  margin: 0 0 12px;
  color: var(--aq-ink-muted);
  font: 11px/1.4 var(--aq-font-mono);
  letter-spacing: 0.12em;
}

.boot-kv {
  margin: 0;
  display: flex;
  flex-direction: column;
}

.boot-kv-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 14px;
  padding: 8px 0;
  border-top: 1px solid var(--aq-rule-subtle);
  font: 12.5px/1.45 var(--aq-font-mono);
}

.boot-kv-row:first-child {
  border-top: 0;
  padding-top: 0;
}

.boot-kv-row dt {
  margin: 0;
  color: var(--aq-ink-muted);
  white-space: nowrap;
}

.boot-kv-row dd {
  margin: 0;
  color: var(--aq-ink-strong);
  text-align: right;
  overflow-wrap: anywhere;
}

.boot-kv-row dd.is-ok {
  color: var(--aq-ink-strong);
}

.boot-kv-row dd.is-err {
  color: var(--aq-danger);
}

.boot-hash {
  font-size: 11.5px;
  color: var(--aq-ink-secondary);
}

.boot-cps {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 220px;
  overflow-y: auto;
  font: 11.5px/1.45 var(--aq-font-mono);
}

.boot-cp-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 8px;
  border-top: 1px solid var(--aq-rule-subtle);
}

.boot-cp-item:first-child {
  border-top: 0;
  padding-top: 0;
}

.boot-cp-top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  color: var(--aq-ink-strong);
}

.boot-cp-hash {
  color: var(--aq-ink-muted);
  font-size: 11px;
  overflow-wrap: anywhere;
}

.boot-notes {
  max-width: 78ch;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--aq-ink-secondary);
  font-size: 14px;
  line-height: 1.65;
}

.boot-notes p {
  margin: 0;
}

.aq-lede a,
.boot-notes a {
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-decoration-color: var(--aq-rule);
  text-underline-offset: 3px;
}

.aq-lede a:hover,
.boot-notes a:hover {
  text-decoration-color: var(--aq-ink-strong);
}

.boot-credit {
  color: var(--aq-ink-muted);
  font-size: 13px;
}

.boot-credit a {
  color: var(--aq-ink-secondary);
}

.boot-kv-row dd a {
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-decoration-color: var(--aq-rule);
  text-underline-offset: 3px;
}

.boot-kv-row dd a:hover {
  text-decoration-color: var(--aq-ink-strong);
}

@media (max-width: 920px) {
  .boot-grid {
    grid-template-columns: 1fr;
  }
  .boot-term {
    min-height: 340px;
    max-height: 55vh;
  }
}
`;

function renderTopBar(): string {
  const name = AQUARIUS_SITE.siteName;
  const glyph = AQUARIUS_SITE.glyphPath;
  const home = `<a class="home" href="https://aquariuslab.org/" aria-label="${name}"><svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path d="${glyph}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></a>`;
  const links = AQUARIUS_SITE.nav
    .map((item) => `<a href="${item.href}">${item.label}</a>`)
    .join('');
  return `<button type="button" class="aq-open" aria-label="site index" popovertarget="aq-directory"><svg viewBox="0 0 32 32" width="25" height="25" aria-hidden="true"><path d="${glyph}" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button>
  <div id="aq-directory" popover><button class="aq-open" type="button" aria-label="close" popovertarget="aq-directory" popovertargetaction="hide">×</button><nav aria-label="Primary">${home}${links}</nav></div>`;
}

function renderBrandMark(): string {
  const glyph = AQUARIUS_SITE.glyphPath;
  return `<span class="aq-brand">aquarius<span class="aq-sr">♒︎</span><svg class="aq-brand-glyph" viewBox="${AQUARIUS_SITE.glyphViewBox}" width="16" height="16" aria-hidden="true"><path d="${glyph}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>lab</span>`;
}

export function renderBootPage(): Response {
  const v = AQUARIUS_SITE.iconVersion;
  const name = AQUARIUS_SITE.siteName;
  const bootPage = (
    AQUARIUS_SITE.pages as Record<
      string,
      { title: string; description: string; ogImage: string; ogImageAlt: string }
    >
  ).boot;
  const title = bootPage?.title ?? `boot / ${name}`;
  const desc =
    bootPage?.description ??
    'Linux 6.5.12 boots on 41,667 Aquarius junctions with 16 MB of Theorem A13 memory (671,088,512 RAM junctions in 32 U_22 networks), checked in lockstep against mini-rv32ima.';
  const ogImg = bootPage?.ogImage ?? 'https://aquariuslab.org/og/boot.jpg';
  const ogAlt =
    bootPage?.ogImageAlt ??
    'live RV32IMA Linux 6.5.12 boot console on 41,667 Aquarius junctions and 16 MB of Theorem A13 junction memory.';

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#000000">
  <meta name="color-scheme" content="dark">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="${name}">
  <meta name="application-name" content="${name}">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="https://boot.aquariuslab.org/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${name}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="https://boot.aquariuslab.org/">
  <meta property="og:image" content="${ogImg}">
  <meta property="og:image:width" content="${AQUARIUS_SITE.ogImageWidth}">
  <meta property="og:image:height" content="${AQUARIUS_SITE.ogImageHeight}">
  <meta property="og:image:type" content="${AQUARIUS_SITE.ogImageType}">
  <meta property="og:image:alt" content="${ogAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${desc}">
  <meta name="twitter:image" content="${ogImg}">
  <meta name="twitter:image:alt" content="${ogAlt}">
  <link rel="icon" href="/favicon.ico?v=${v}" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=${v}">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=${v}">
  <style>${BOOT_PAGE_CSS}</style>
</head>
<body class="aq-flex-shell">
  <a class="aq-skip" href="#main">skip to content</a>
  ${renderTopBar()}
  <main id="main" class="boot-wrap" tabindex="-1">
    <header class="boot-head">
      <div class="boot-head-row">
        <p class="aq-kicker" style="margin:0">${renderBrandMark()} / rv32ima linux boot</p>
        <span class="boot-status-pill">
          <span id="status-dot" class="boot-dot" aria-hidden="true"></span>
          <span id="status-text">connecting</span>
        </span>
      </div>
      <h1 class="aq-title">RV32IMA Linux boot on Aquarius junctions</h1>
      <p class="aq-lede" style="margin:0">Linux 6.5.12 boots on <span id="lede-core">41,667</span> Aquarius junctions with 16 MB of Theorem A13 memory (671,088,512 RAM junctions in 32 U_22 networks, 671,130,179 total), checked in lockstep against mini-rv32ima with the RISC-V spec-conformance fixes listed in <a href="/vendor.md">VENDOR.md</a>.</p>
    </header>

    <section class="boot-grid" aria-label="Live serial console and junction telemetry">
      <div class="boot-console-panel">
        <div class="boot-panel-bar">
          <span>uart0 &middot; 16550a &middot; 0x10000000</span>
          <span class="boot-panel-actions">
            <span id="uart-bytes">0 B</span>
            <button id="btn-follow" type="button">follow: on</button>
            <a href="/api/log.txt" target="_blank" rel="noopener">raw log</a>
            <a href="/api/state" target="_blank" rel="noopener">json</a>
            <a href="/receipt.json" target="_blank" rel="noopener">receipt</a>
          </span>
        </div>
        <pre id="console" class="boot-term" aria-live="polite"><span id="console-text"></span><span id="console-cursor" class="boot-cursor" aria-hidden="true"></span></pre>
      </div>

      <aside class="boot-side" aria-label="Processor counters and checkpoints">
        <div class="boot-box">
          <h2 class="boot-box-title">counters</h2>
          <dl class="boot-kv">
            <div class="boot-kv-row"><dt>instructions</dt><dd id="m-insns">0</dd></div>
            <div class="boot-kv-row"><dt>clock cycles</dt><dd id="m-cycles">0</dd></div>
            <div class="boot-kv-row"><dt>junction evals</dt><dd id="m-evals">0</dd></div>
            <div class="boot-kv-row"><dt>wall time</dt><dd id="m-wall">0.0 s</dd></div>
            <div class="boot-kv-row"><dt>rate</dt><dd id="m-ips">0 insns/s</dd></div>
            <div class="boot-kv-row"><dt>shell prompt</dt><dd id="m-prompt">pending</dd></div>
          </dl>
        </div>

        <div class="boot-box">
          <h2 class="boot-box-title">junction structure</h2>
          <dl class="boot-kv">
            <div class="boot-kv-row"><dt>core junctions</dt><dd id="m-core-j">41,667</dd></div>
            <div class="boot-kv-row"><dt>ram junctions</dt><dd id="m-ram-j">671,088,512</dd></div>
            <div class="boot-kv-row"><dt>ram network</dt><dd id="m-ram-tree">16 MB (32 &times; U_22)</dd></div>
            <div class="boot-kv-row"><dt>total junctions</dt><dd id="m-total-j">671,130,179</dd></div>
          </dl>
        </div>

        <div class="boot-box">
          <h2 class="boot-box-title">lockstep checkpoints</h2>
          <dl class="boot-kv" style="margin-bottom:12px">
            <div class="boot-kv-row"><dt>mismatches</dt><dd id="m-mismatches" class="is-ok">0</dd></div>
            <div class="boot-kv-row"><dt>verified</dt><dd id="m-cp-count">0</dd></div>
            <div class="boot-kv-row"><dt>last hash</dt><dd id="m-cp-hash" class="boot-hash">-</dd></div>
            <div class="boot-kv-row"><dt>receipt</dt><dd><a href="/receipt.json" target="_blank" rel="noopener">receipt.json</a></dd></div>
          </dl>
          <ul id="cp-list" class="boot-cps"></ul>
        </div>
      </aside>
    </section>

    <section class="boot-notes" aria-label="Architecture notes">
      <pre class="aq-schematic">41,667 A10 NAND core + 16 MB A13 RAM (32 x U_22)
   │
   ├─ uart0 ──► live serial console (busybox shell)
   └─ SHA-256 every 10,000,000 insns ──► mini-rv32ima lockstep (halt on mismatch)</pre>
      <p>every combinational gate in the core is a Theorem A10 NAND junction; every state bit is an eight-junction two-phase master-slave latch. every memory read traverses the addressed Theorem A13 multiplexer path.</p>
      <p>the serial console streams from the core's UART as the kernel boots to a busybox shell. we hash every register and all 16 MB of RAM with SHA-256 every 10,000,000 retired instructions and halt on any mismatch.</p>
      <p class="boot-credit">the kernel image is mini-rv32ima buildroot Linux 6.5.12, and the reference emulator is <a href="https://github.com/cnlohr/mini-rv32ima" target="_blank" rel="noopener">mini-rv32ima</a> (MIT, by CNLohr).</p>
    </section>

    <footer class="aq-footer" style="margin-top:auto">
      <span>${renderBrandMark()}</span>
      <span class="aq-footer-links">
        <a href="https://aquariuslab.org/">paper</a>
        <a href="https://visualizer.aquariuslab.org/">visualizer</a>
        <a href="https://computer.aquariuslab.org/">computer</a>
        <a href="https://github.com/aquariuslab/computer">computer</a>
        <a href="https://donate.aquariuslab.org/">donate</a>
        <a href="https://terms.aquariuslab.org/">terms</a>
        <a href="https://privacy.aquariuslab.org/">privacy</a>
      </span>
    </footer>
  </main>

  <script>
  (function () {
    const elText = document.getElementById('console-text');
    const elTerm = document.getElementById('console');
    const elDot = document.getElementById('status-dot');
    const elStatus = document.getElementById('status-text');
    const elUartBytes = document.getElementById('uart-bytes');
    const elFollow = document.getElementById('btn-follow');
    const elInsns = document.getElementById('m-insns');
    const elCycles = document.getElementById('m-cycles');
    const elEvals = document.getElementById('m-evals');
    const elWall = document.getElementById('m-wall');
    const elIps = document.getElementById('m-ips');
    const elPrompt = document.getElementById('m-prompt');
    const elCoreJ = document.getElementById('m-core-j');
    const elRamJ = document.getElementById('m-ram-j');
    const elRamTree = document.getElementById('m-ram-tree');
    const elTotalJ = document.getElementById('m-total-j');
    const elLedeCore = document.getElementById('lede-core');
    const elMismatches = document.getElementById('m-mismatches');
    const elCpCount = document.getElementById('m-cp-count');
    const elCpHash = document.getElementById('m-cp-hash');
    const elCpList = document.getElementById('cp-list');

    let autoFollow = true;
    let lastSeq = 0;
    let checkpoints = [];

    elFollow.addEventListener('click', function () {
      autoFollow = !autoFollow;
      elFollow.textContent = autoFollow ? 'follow: on' : 'follow: off';
      if (autoFollow) elTerm.scrollTop = elTerm.scrollHeight;
    });

    function fmtInt(n) {
      return Number(n || 0).toLocaleString('en-US');
    }

    function fmtSci(n) {
      const v = Number(n || 0);
      if (v < 1e9) return fmtInt(Math.round(v));
      const exp = Math.floor(Math.log10(v));
      const mant = v / Math.pow(10, exp);
      return mant.toFixed(3) + ' \\u00d7 10^' + exp;
    }

    function fmtWall(s) {
      const v = Number(s || 0);
      if (v < 60) return v.toFixed(1) + ' s';
      const m = Math.floor(v / 60);
      const r = v - m * 60;
      if (m < 60) return m + 'm ' + r.toFixed(1) + 's';
      const h = Math.floor(m / 60);
      const rm = m % 60;
      return h + 'h ' + rm + 'm ' + Math.floor(r) + 's';
    }

    function renderCheckpoints() {
      elCpList.textContent = '';
      const list = checkpoints.slice().reverse();
      for (const cp of list) {
        const li = document.createElement('li');
        li.className = 'boot-cp-item';
        const top = document.createElement('div');
        top.className = 'boot-cp-top';
        const left = document.createElement('span');
        left.textContent = fmtInt(cp.instructions) + ' insns (' + cp.event + ')';
        const right = document.createElement('span');
        right.textContent = cp.mismatches ? ('mismatch ' + cp.mismatches) : '0 diff';
        if (cp.mismatches) right.style.color = 'var(--aq-danger)';
        top.appendChild(left);
        top.appendChild(right);
        const h = document.createElement('div');
        h.className = 'boot-cp-hash';
        h.textContent = cp.hash ? ('sha256:' + cp.hash.slice(0, 24) + '...') : '';
        li.appendChild(top);
        li.appendChild(h);
        elCpList.appendChild(li);
      }
    }

    function applyMetrics(m) {
      if (!m) return;
      elInsns.textContent = fmtInt(m.instructions);
      elCycles.textContent = fmtInt(m.cycles);
      elEvals.textContent = fmtSci(m.total_evals);
      elWall.textContent = fmtWall(m.wall_s);
      elIps.textContent = fmtInt(Math.round(m.ips || 0)) + ' insns/s';
      elUartBytes.textContent = fmtInt(m.uart_bytes_total) + ' B';

      const cj = Number(m.core_junctions || 41667);
      const rj = Number(m.ram_junctions || 671088512);
      elCoreJ.textContent = fmtInt(cj);
      elLedeCore.textContent = fmtInt(cj);
      elRamJ.textContent = fmtInt(rj);
      elTotalJ.textContent = fmtInt(cj + rj);
      elRamTree.textContent = (m.ram_mb || 16) + ' MB (' + (m.ram_tree || '32 x U_22') + ')';

      elMismatches.textContent = fmtInt(m.mismatches || 0);
      elMismatches.className = (m.mismatches > 0) ? 'is-err' : 'is-ok';
      elCpCount.textContent = fmtInt(m.checkpoints || 0);
      elCpHash.textContent = m.last_cp_hash ? (m.last_cp_hash.slice(0, 16) + '...') : '-';
      if (m.last_cp_hash) elCpHash.title = m.last_cp_hash;

      if (m.prompt_reached) {
        elPrompt.textContent = 'reached @ ' + fmtInt(m.prompt_insn);
      } else {
        elPrompt.textContent = 'pending';
      }

      const st = m.status || 'waiting';
      elStatus.textContent = st;
      elDot.className = 'boot-dot' + (
        st === 'mismatch' ? ' is-mismatch' :
        st === 'shell' || st === 'complete' ? ' is-shell' :
        st === 'booting' ? ' is-live' : ''
      );
    }

    function connect() {
      const es = new EventSource('/api/events');
      es.addEventListener('init', function (ev) {
        const snap = JSON.parse(ev.data);
        elText.textContent = snap.uart_text || '';
        lastSeq = (snap.latest && snap.latest.seq) ? snap.latest.seq : 0;
        checkpoints = snap.checkpoints || [];
        applyMetrics(snap.latest);
        renderCheckpoints();
        if (autoFollow) elTerm.scrollTop = elTerm.scrollHeight;
      });
      es.addEventListener('delta', function (ev) {
        const d = JSON.parse(ev.data);
        if (d.seq && d.seq <= lastSeq) return;
        if (d.seq) lastSeq = d.seq;
        if (d.uart_text) {
          elText.appendChild(document.createTextNode(d.uart_text));
          if (autoFollow) elTerm.scrollTop = elTerm.scrollHeight;
        }
        if (d.event === 'checkpoint' || d.event === 'prompt' || d.event === 'mismatch' || d.event === 'complete') {
          checkpoints.push({
            seq: d.seq,
            ts: d.ts,
            event: d.event,
            instructions: d.instructions,
            cycles: d.cycles,
            wall_s: d.wall_s,
            hash: d.last_cp_hash,
            mismatches: d.mismatches,
            detail: d.detail
          });
          renderCheckpoints();
        }
        applyMetrics(d);
      });
      es.onerror = function () {
        elStatus.textContent = 'reconnecting';
      };
    }

    connect();
  })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-cache',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
    },
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderBootNotFoundPage(pathname: string): Response {
  const v = AQUARIUS_SITE.iconVersion;
  const name = AQUARIUS_SITE.siteName;
  const nf = AQUARIUS_SITE.pages.notFound;
  const safePath = escapeHtml(pathname);

  const html = `<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#000000">
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
  <meta name="color-scheme" content="dark light">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="${name}">
  <meta name="application-name" content="${name}">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <title>${escapeHtml(nf.title)}</title>
  <meta name="description" content="${escapeHtml(nf.description)}">
  <meta name="robots" content="noindex">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${name}">
  <meta property="og:title" content="${escapeHtml(nf.title)}">
  <meta property="og:description" content="${escapeHtml(nf.description)}">
  <meta property="og:image" content="${escapeHtml(nf.ogImage)}">
  <meta property="og:image:width" content="${AQUARIUS_SITE.ogImageWidth}">
  <meta property="og:image:height" content="${AQUARIUS_SITE.ogImageHeight}">
  <meta property="og:image:type" content="${AQUARIUS_SITE.ogImageType}">
  <meta property="og:image:alt" content="${escapeHtml(nf.ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(nf.title)}">
  <meta name="twitter:description" content="${escapeHtml(nf.description)}">
  <meta name="twitter:image" content="${escapeHtml(nf.ogImage)}">
  <meta name="twitter:image:alt" content="${escapeHtml(nf.ogImageAlt)}">
  <link rel="icon" href="/favicon.ico?v=${v}" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=${v}">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=${v}">
  <style>${AQUARIUS_SHARED_CSS}</style>
</head>
<body class="aq-flex-shell">
  <a class="aq-skip" href="#main">skip to content</a>
  ${renderTopBar()}
  <main id="main" class="aq-sheet aq-sheet--narrow" tabindex="-1">
    <p class="aq-kicker">404</p>
    <h1 class="aq-title">page not found</h1>
    <p class="aq-lede">nothing is served at <code>${safePath}</code> on boot.aquariuslab.org.</p>
    <div class="aq-not-found-actions">
      <a class="aq-btn aq-btn--primary" href="https://boot.aquariuslab.org/">boot console</a>
      <a class="aq-btn" href="https://aquariuslab.org/">aquariuslab.org</a>
    </div>
    <footer class="aq-footer">
      <span>${renderBrandMark()}</span>
      <span class="aq-footer-links">
        <a href="https://donate.aquariuslab.org/">donate</a>
        <a href="https://terms.aquariuslab.org/">terms</a>
        <a href="https://privacy.aquariuslab.org/">privacy</a>
      </span>
    </footer>
  </main>
</body>
</html>`;

  return new Response(html, {
    status: 404,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
    },
  });
}
