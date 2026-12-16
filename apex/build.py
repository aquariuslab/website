from __future__ import annotations

import html
import json
import os
import re
import subprocess
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
W = Path(sys.argv[1]).resolve()

site = json.loads((BASE / "site.json").read_text(encoding="utf-8"))
research_src = BASE / "research.json"
if not research_src.is_file():
    research_src = BASE.parent.parent / "aquariuslab-shared/research.json"
research = json.loads(research_src.read_text(encoding="utf-8"))
shared_css = (BASE / "shared_aquarius.css").read_text(encoding="utf-8")
paper_css = (BASE / "paper.css").read_text(encoding="utf-8")
aq_plate_css_path = BASE / "aq-plate.css"
aq_plate_css = aq_plate_css_path.read_text(encoding="utf-8") if aq_plate_css_path.is_file() else ""
paper_html = (BASE / "paper_fragment.html").read_text(encoding="utf-8")

ALLOWED_STATUSES = {"proved", "measured", "simulated", "submitted"}
for _entry in research.get("entries", []):
    if _entry.get("status") not in ALLOWED_STATUSES:
        raise SystemExit(f"Invalid status {_entry.get('status')!r} on research entry {_entry.get('id')!r}")

SITE_NAME = site["siteName"]
AUTHOR = site["author"]
APEX_META = site["pages"]["apex"]
RESEARCH_META = site["pages"]["research"]
NF_META = site["pages"]["notFound"]
OG_W = site["ogImageWidth"]
OG_H = site["ogImageHeight"]
OG_MIME = site.get("ogImageType", "image/jpeg")
OG_IMAGE = APEX_META["ogImage"]
OG_ALT = APEX_META["ogImageAlt"]
APEX_DESC = APEX_META["description"]
RESEARCH_TITLE = RESEARCH_META["title"]
RESEARCH_URL = RESEARCH_META["url"]
RESEARCH_DESC = RESEARCH_META["description"]
RESEARCH_IMAGE = RESEARCH_META["ogImage"]
RESEARCH_ALT = RESEARCH_META["ogImageAlt"]
NF_IMAGE = NF_META["ogImage"]
NF_ALT = NF_META["ogImageAlt"]
NF_DESC = NF_META["description"]
GLYPH_PATH = site["glyphPath"]
ICON_V = site["iconVersion"]


def render_icons() -> str:
    v = ICON_V
    return "\n".join([
        f'<link rel="icon" href="/favicon.ico?v={v}" sizes="48x48">',
        f'<link rel="icon" type="image/svg+xml" href="/favicon.svg?v={v}">',
        f'<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v={v}">',
    ])


def render_brand_mark() -> str:
    return (
        '<span class="aq-brand">aquarius<span class="aq-sr">♒︎</span>'
        f'<svg class="aq-brand-glyph" viewBox="0 0 32 32" width="16" height="16" aria-hidden="true">'
        f'<path d="{GLYPH_PATH}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>lab</span>'
    )


def render_bar(current_id: str | None = None, overlay: bool = False) -> str:
    cls = "bar bar--overlay" if overlay else "bar"
    home_cur = ' aria-current="page"' if current_id == "home" else ""
    home = (
        f'<a class="home" href="https://aquariuslab.org/" aria-label="{SITE_NAME}"{home_cur}>'
        f'<svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true">'
        f'<path d="{GLYPH_PATH}" fill="none" stroke="currentColor" stroke-width="2.6"/>'
        f"</svg></a>"
    )
    items = []
    for item in site["nav"]:
        cur = ' aria-current="page"' if item["id"] == current_id else ""
        primary = ' data-primary="true"' if item.get("primary") else ""
        items.append(f'<a href="{item["href"]}"{cur}{primary}>{item["label"]}</a>')
    return f'<nav class="{cls}" aria-label="Primary">{home}{"".join(items)}</nav>'


# Validate HTML paper edition & self-hosted KaTeX assets
katex_css = W / "katex" / "katex.min.css"
katex_fonts = sorted((W / "katex" / "fonts").glob("*.woff2")) if (W / "katex" / "fonts").is_dir() else []
if not katex_css.is_file() or len(katex_fonts) != 20:
    raise SystemExit(f"Expected katex.min.css + 20 WOFF2 fonts, found css={katex_css.is_file()} fonts={len(katex_fonts)}")
if (
    'data-eq-num="50"' not in paper_html
    or 'id="bib.bib76"' not in paper_html
    or 'data-thm="A20"' not in paper_html
    or 'Version 1.9.0' not in paper_html
):
    raise SystemExit("paper_fragment.html failed structural sanity check (missing eq 50, bib 76, A20, or Version 1.9.0)")


APEX_CSS = """
html, body { background: #000000; overscroll-behavior: none; }
.paint { position: fixed; left: 0; right: 0; top: -100px; bottom: -100px; background: #000000; z-index: -1; pointer-events: none; }
body { min-height: 100vh; min-height: 100lvh; }
img { display: block; border: 0; max-width: none; }
.top { position: relative; width: 100%; height: 100vh; height: 100dvh; min-height: 620px; display: flex; align-items: center; justify-content: center; background: #000000; overflow: hidden; }
.pole {
  position: relative;
  z-index: 1;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100vh;
  max-height: 100dvh;
  object-fit: contain;
  object-position: 50% 50%;
  background: #000000;
  transition: opacity 600ms cubic-bezier(0.22, 1, 0.36, 1);
}
.pole.is-faded { opacity: 0; pointer-events: none; }
.aq-hero-canvas {
  position: fixed;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  display: block;
  opacity: 0;
  transition: opacity 600ms cubic-bezier(0.22, 1, 0.36, 1);
  cursor: grab;
}
.aq-hero-canvas:active { cursor: grabbing; }
.aq-hero-canvas.is-live { opacity: 1; }
.aq-hero-ring {
  position: fixed;
  z-index: 2;
  pointer-events: none;
  opacity: 0;
  transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1);
}
.aq-hero-mark {
  position: absolute;
  top: max(18px, env(safe-area-inset-top));
  left: clamp(16px, 4vw, 64px);
  z-index: 3;
  font: 11px/1.2 var(--aq-font-mono);
  letter-spacing: 0.14em;
  color: #a9b2bc;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.95);
  padding-top: 6px;
  padding-left: 8px;
}
.aq-hero-mark::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 7px;
  height: 7px;
  border-top: 1px solid rgba(255, 255, 255, 0.32);
  border-left: 1px solid rgba(255, 255, 255, 0.32);
}
.aq-hero-overlay {
  position: absolute;
  left: clamp(16px, 4vw, 64px);
  right: clamp(16px, 4vw, 64px);
  bottom: max(26px, env(safe-area-inset-bottom));
  z-index: 3;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  pointer-events: none;
}
.aq-hero-copy {
  max-width: 440px;
  pointer-events: auto;
}
.aq-hero-title {
  margin: 0 0 8px;
  max-width: 26ch;
  font: 400 21px/1.3 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif;
  letter-spacing: -0.015em;
  color: #f2f2f2;
}
.aq-hero-thesis {
  margin: 0 0 18px;
  font: 11px/1.5 var(--aq-font-mono);
  color: #7d8590;
  font-variant-numeric: tabular-nums slashed-zero;
}
.aq-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.aq-hero-btn {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 16px;
  font: 12px/1 var(--aq-font-mono);
  letter-spacing: 0.04em;
  text-decoration: none;
  border-radius: 2px;
  border: 1px solid rgba(255, 255, 255, 0.30);
  color: #e8e8e8;
  background: rgba(5, 7, 10, 0.82);
  transition: border-color 180ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}
.aq-hero-btn:hover { border-color: rgba(255, 255, 255, 0.72); color: #ffffff; }
.aq-hero-btn--primary {
  border-color: #e5a93c;
  color: #fff4e6;
  background: rgba(5, 7, 10, 0.88);
}
.aq-hero-btn--primary:hover {
  border-color: #f2be5c;
  color: #ffffff;
}
.aq-hero-rail {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  pointer-events: auto;
}
.aq-plate-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.aq-plate-chip {
  background: #05070a;
  color: #7d8590;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 1px;
  padding: 5px 9px;
  font: 10px/1 var(--aq-font-mono);
  letter-spacing: 0.06em;
  cursor: pointer;
}
.aq-plate-chip:hover { color: #e8e8e8; border-color: rgba(255, 255, 255, 0.22); }
.aq-plate-chip[aria-pressed="true"] {
  border-color: #e5a93c;
  color: #fff4e6;
}
.aq-tel-stack {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  font: 10.5px/1.35 var(--aq-font-mono);
  color: #7d8590;
  font-variant-numeric: tabular-nums slashed-zero;
}
.aq-tel-row { display: inline-flex; align-items: center; gap: 7px; }
.aq-tel-val { color: #e8e8e8; }
.aq-led {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
  background: #4cc9f0;
  box-shadow: 0 0 6px rgba(76, 201, 240, 0.6);
}
.aq-led--amber {
  background: #e5a93c;
  box-shadow: 0 0 6px rgba(229, 169, 60, 0.6);
}
.aq-story {
  position: relative;
  z-index: 2;
  background: linear-gradient(180deg, rgba(0,0,0,0.0) 0%, rgba(0,0,0,0.78) 12%, rgba(0,0,0,0.92) 88%, #000000 100%);
  border-top: 1px solid rgba(255, 255, 255, 0.09);
}
.aq-story-grid {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
.aq-story-plate {
  position: relative;
  padding: 28px 22px;
  border-left: 1px solid rgba(255, 255, 255, 0.09);
  background: rgba(5, 7, 10, 0.78);
}
.aq-story-plate:first-child { border-left: none; }
.aq-story-idx {
  display: block;
  margin-bottom: 8px;
  font: 10px/1.2 var(--aq-font-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #7d8590;
}
.aq-story-plate h2 {
  margin: 0 0 8px;
  font: 500 13.5px/1.3 var(--aq-font-mono);
  color: #ffffff;
}
.aq-story-plate p {
  margin: 0;
  font: 13px/1.55 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif;
  color: #e8e8e8;
  opacity: 0.84;
}
.aq-story-plate code {
  display: inline-block;
  margin-top: 8px;
  font: 11px/1.4 var(--aq-font-mono);
  color: #4cc9f0;
  word-break: break-all;
}
@media (max-width: 900px) {
  .aq-story-grid { grid-template-columns: repeat(2, 1fr); }
  .aq-story-plate:nth-child(3) { border-left: none; }
  .aq-story-plate { border-top: 1px solid rgba(255, 255, 255, 0.09); }
  .aq-story-plate:nth-child(-n+2) { border-top: none; }
}
@media (max-width: 600px) {
  .aq-story-grid { grid-template-columns: 1fr; }
  .aq-story-plate { border-left: none; }
  .aq-hero-rail { align-items: flex-start; }
  .aq-tel-stack { flex-direction: row; flex-wrap: wrap; gap: 6px 12px; align-items: center; }
  .aq-hero-mark { display: none; }
}
.apex-band, .paper, .pdf { position: relative; z-index: 2; }
.pdf {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 6px 14px;
  width: 100%;
  margin: 0;
  padding:
    28px
    max(16px, env(safe-area-inset-right))
    calc(28px + env(safe-area-inset-bottom))
    max(16px, env(safe-area-inset-left));
  border-top: 1px solid var(--aq-rule-subtle);
  color: var(--aq-ink);
  text-align: center;
  font: 13px/1.4 var(--aq-font-mono);
  letter-spacing: 0.02em;
}
.pdf a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-decoration-color: var(--aq-rule-strong);
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
}
.pdf a:hover { text-decoration-color: var(--aq-ink-strong); }
.pdf-sep { opacity: 0.45; }
.apex-band {
  background: #000000;
  color: var(--aq-ink);
  border-top: 1px solid var(--aq-rule-subtle);
  border-bottom: 1px solid var(--aq-rule-subtle);
}
.apex-band .apex-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  max-width: 1200px;
  margin: 0 auto;
}
.apex-band .pillar {
  padding: 28px 22px;
  border-left: 1px solid var(--aq-rule-subtle);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
}
.apex-band .pillar:first-child { border-left: none; }
.apex-band .pillar h2 {
  margin: 0;
  font: 11px/1.2 var(--aq-font-mono);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--aq-ink-muted, #8e8e8e);
}
.apex-band .pillar .metric {
  display: block;
  font: 600 22px/1.2 var(--aq-font-mono);
  letter-spacing: -0.02em;
  color: var(--aq-ink-strong);
}
.apex-band .pillar p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--aq-ink);
  opacity: 0.88;
}
.apex-band .pillar .pillar-links {
  margin-top: 4px;
  font: 12px/1.4 var(--aq-font-mono);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.apex-band .pillar a {
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-decoration-color: var(--aq-rule-strong);
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
}
.apex-band .pillar a:hover { text-decoration-color: var(--aq-ink-strong); }
@media (max-width: 900px) {
  .apex-band .apex-grid { grid-template-columns: repeat(2, 1fr); }
  .apex-band .pillar:nth-child(3) { border-left: none; }
  .apex-band .pillar { border-top: 1px solid var(--aq-rule-subtle); }
  .apex-band .pillar:nth-child(-n+2) { border-top: none; }
}
@media (max-width: 560px) {
  .apex-band .apex-grid { grid-template-columns: 1fr; }
  .apex-band .pillar { border-left: none; border-top: 1px solid var(--aq-rule-subtle); }
  .apex-band .pillar:first-child { border-top: none; }
}
"""

index_html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<meta name="color-scheme" content="dark light">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{SITE_NAME}">
<meta name="application-name" content="{SITE_NAME}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>{SITE_NAME}</title>
<meta name="description" content="{APEX_DESC}">
<link rel="canonical" href="https://aquariuslab.org/">
{render_icons()}
<meta property="og:type" content="article">
<meta property="og:title" content="{SITE_NAME}">
<meta property="og:url" content="https://aquariuslab.org/">
<meta property="og:image" content="{OG_IMAGE}">
<meta property="og:image:width" content="{OG_W}">
<meta property="og:image:height" content="{OG_H}">
<meta property="og:image:type" content="{OG_MIME}">
<meta property="og:image:alt" content="{OG_ALT}">
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:description" content="{APEX_DESC}">
<link rel="image_src" href="{OG_IMAGE}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{SITE_NAME}">
<meta name="twitter:description" content="{APEX_DESC}">
<meta name="twitter:image" content="{OG_IMAGE}">
<meta name="twitter:image:alt" content="{OG_ALT}">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"ScholarlyArticle","name":"Aquarius: Exact Reading and Writing in a Closed Circulation","author":{{"@type":"Person","name":"{AUTHOR}"}},"datePublished":"2026-11-27","dateModified":"2026-12-07","version":"2.2.0","identifier":"https://doi.org/10.5281/zenodo.24620018","url":"https://aquariuslab.org/","publisher":{{"@type":"Organization","name":"{SITE_NAME}","url":"https://aquariuslab.org/"}},"encoding":{{"@type":"MediaObject","contentUrl":"https://aquariuslab.org/aquarius.pdf","encodingFormat":"application/pdf"}}}}</script>
<link rel="stylesheet" href="/aquarius.css?v=20261216">
<link rel="stylesheet" href="/aq-plate.css?v=20261216">
<link rel="stylesheet" href="/paper.css?v=20261216" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/katex/katex.min.css" media="print" onload="this.media='all'">
<style>
{APEX_CSS}
</style>
</head>
<body>
<div class="paint" aria-hidden="true"></div>
<a class="aq-skip" href="#paper">skip to paper</a>
<a class="aq-skip" href="#pdf">skip to PDF and DOI</a>
<div class="top" data-plate="0">
{render_bar(current_id="home", overlay=True)}
<canvas id="aq-hero-canvas" class="aq-hero-canvas" aria-label="live webgpu optical vessel"></canvas>
<img id="aq-hero-poster" class="pole" src="/plates/hero-poster.jpg" width="680" height="680" alt="aquarius, looking down the symmetry axis at the core ring" decoding="async" fetchpriority="high">
<svg id="aq-hero-ring" class="aq-hero-ring" viewBox="-118 -118 236 236" aria-hidden="true"></svg>
<div class="aq-hero-overlay">
  <div class="aq-hero-copy">
    <h1 class="aq-hero-title">Exact reading and writing in a closed circulation</h1>
    <p class="aq-hero-thesis">290 lean 4.35.0 declarations · theorems A0–A26</p>
    <div class="aq-hero-actions">
      <a class="aq-hero-btn aq-hero-btn--primary" href="https://computer.aquariuslab.org/">launch computer →</a>
      <a class="aq-hero-link" href="#paper">read paper 2.2.0</a>
    </div>
  </div>
  <div class="aq-hero-rail">
    <div class="aq-plate-chips" role="group" aria-label="optical plates">
      <button type="button" class="aq-plate-chip" data-optical-plate="0" aria-pressed="true">01 pole</button>
      <button type="button" class="aq-plate-chip" data-optical-plate="1" aria-pressed="false">02 cutaway</button>
      <button type="button" class="aq-plate-chip" data-optical-plate="2" aria-pressed="false">03 sapphire</button>
      <button type="button" class="aq-plate-chip" data-optical-plate="3" aria-pressed="false">04 ring</button>
    </div>
    <div class="aq-tel-stack" aria-live="polite">
      <span class="aq-tel-row"><span id="aq-tel-fps" class="aq-tel-val">60 fps</span> · <span id="aq-tel-frame">16.6 ms</span></span>
      <span class="aq-tel-row"><span id="aq-tel-parts" class="aq-tel-val">32,000</span> trails · <span id="aq-tel-tier">webgpu · t0</span></span>
    </div>
  </div>
</div>
</div>
<section id="aq-optical-story" class="aq-story" aria-label="Optical cutaway plates">
  <div class="aq-story-grid">
    <article class="aq-story-plate" data-story-plate="0">
      <span class="aq-story-idx">plate 01 / pole</span>
      <h2>water pmma d₁₂ crown</h2>
      <p>240 × 80 mm cast-pmma oblate ring (n = 1.49) anchoring theorems A0–A26 across 290 verified lean 4.35.0 declarations.</p>
    </article>
    <article class="aq-story-plate" data-story-plate="1">
      <span class="aq-story-idx">plate 02 / equatorial cutaway</span>
      <h2>softspace reversible core</h2>
      <p>piv laser light-sheet section exposing the golden-amber inner core and cobalt outer circulation under draft-lmtlssss-softspace-03.</p>
    </article>
    <article class="aq-story-plate" data-story-plate="2">
      <span class="aq-story-idx">plate 03 / sapphire core</span>
      <h2>α-al₂o₃ crystal prism</h2>
      <p>hexagonal c-plane monocrystalline sapphire (n_o = 1.768, n_e = 1.760) with 532 nm conoscopic dark-port detector (A17 / A18c).</p>
    </article>
    <article class="aq-story-plate" data-story-plate="3">
      <span class="aq-story-idx">plate 04 / computer</span>
      <h2>browser &amp; local desktop</h2>
      <p>offline-first pwa at computer.aquariuslab.org and native desktop app for macos, linux, and windows.</p>
      <code class="aq-story-code">curl -fsSL https://aquariuslab.org/install.sh | sh</code>
    </article>
  </div>
</section>
<main id="paper" class="paper" tabindex="-1" data-paper-src="/paper-body.html">
  <noscript><p><a href="/paper-body.html">read full html edition (paper 2.2.0)</a> · <a href="/aquarius.pdf?v=220">download aquarius.pdf</a></p></noscript>
</main>
<script>
(() => {{
  const m = document.getElementById('paper');
  if (!m) return;
  let loaded = false;
  const load = () => {{
    if (loaded) return;
    loaded = true;
    fetch(m.dataset.paperSrc || '/paper-body.html')
      .then((r) => (r.ok ? r.text() : ''))
      .then((h) => {{
        if (!h) return;
        m.innerHTML = h;
        if (location.hash && location.hash !== '#paper') {{
          const t = document.getElementById(location.hash.slice(1));
          if (t) t.scrollIntoView();
        }}
      }})
      .catch(() => {{}});
  }};
  if (location.hash && location.hash.length > 1) {{ load(); return; }}
  const trigger = () => {{ if (scrollY > 80) {{ load(); removeEventListener('scroll', trigger); }} }};
  addEventListener('scroll', trigger, {{ passive: true }});
  if ('requestIdleCallback' in window) requestIdleCallback(load, {{ timeout: 1200 }});
  else setTimeout(load, 500);
}})();
</script>
<footer id="pdf" class="pdf aq-colophon">
  <div class="aq-colophon-col"><a href="/aquarius.pdf?v=220">aquarius.pdf</a><a href="/plato.pdf">plato.pdf (v3.2.0)</a><a href="https://doi.org/10.5281/zenodo.24958314">paper 2.2.0 · doi 10.5281/zenodo.24958314</a><a href="https://doi.org/10.5281/zenodo.25165508">plato 3.2.0 · concept doi 10.5281/zenodo.25165508</a></div>
  <div class="aq-colophon-col"><a href="https://colony.technology/">colony.technology</a><a href="https://github.com/aquariuslab">github/aquariuslab</a><a href="https://github.com/colonytech">github/colonytech</a><a href="https://github.com/colonytech/plato">colonytech/plato</a></div>
  <div class="aq-colophon-col"><a href="mailto:lmtlssss@colony.technology">lmtlssss@colony.technology</a><a href="/install.sh">curl -fsSL https://aquariuslab.org/install.sh | sh</a></div>
  <div class="aq-colophon-col"><a href="/donate">donate</a><a href="/terms">terms</a><a href="/privacy">privacy</a></div>
</footer>
<script type="module" src="/apex-optical-hero.mjs?v=20261214"></script>
</body>
</html>
"""

not_found_html = f"""<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<meta name="color-scheme" content="dark light">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="robots" content="noindex">
<title>not found / {SITE_NAME}</title>
<meta name="description" content="{NF_DESC}">
{render_icons()}
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:type" content="website">
<meta property="og:title" content="not found / {SITE_NAME}">
<meta property="og:description" content="{NF_DESC}">
<meta property="og:image" content="{NF_IMAGE}">
<meta property="og:image:width" content="{OG_W}">
<meta property="og:image:height" content="{OG_H}">
<meta property="og:image:type" content="{OG_MIME}">
<meta property="og:image:alt" content="{NF_ALT}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="not found / {SITE_NAME}">
<meta name="twitter:description" content="{NF_DESC}">
<meta name="twitter:image" content="{NF_IMAGE}">
<meta name="twitter:image:alt" content="{NF_ALT}">
<style>
{shared_css}
{aq_plate_css}
</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#main">skip to content</a>
{render_bar(current_id=None, overlay=False)}
<main id="main" class="aq-sheet aq-sheet--narrow" tabindex="-1">
  <p class="aq-kicker">404</p>
  <h1 class="aq-title">not found</h1>
  <p class="aq-lede">that page does not exist on {SITE_NAME}.</p>
  <div class="aq-not-found-actions">
    <a class="aq-btn aq-btn--primary" href="https://aquariuslab.org/">{render_brand_mark()} home</a>
    <a class="aq-btn" href="https://aquariuslab.org/aquarius.pdf?v=220">aquarius.pdf</a>
  </div>
  <footer class="aq-footer">
    <span>{render_brand_mark()}</span>
    <span class="aq-footer-links">
      <a href="/donate">donate</a>
      <a href="/terms">terms</a>
      <a href="/privacy">privacy</a>
    </span>
  </footer>
</main>
</body>
</html>
"""

RESEARCH_CSS = """
.rq-list {
  margin-top: 36px;
}
.rq-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.rq-status {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid var(--aq-rule);
  font: 11.5px/1.5 var(--aq-font-mono);
  letter-spacing: 0.04em;
  color: var(--aq-ink-secondary);
}
.rq-status--proved {
  color: var(--aq-ink-strong);
  border-color: var(--aq-rule-strong);
}
.rq-status--measured {
  color: var(--aq-accent-ink);
  background: var(--aq-accent-bg);
  border-color: var(--aq-accent-border);
}
.rq-status--simulated {
  color: var(--aq-ink-secondary);
  border-color: var(--aq-rule);
}
.rq-status--submitted {
  color: var(--aq-ink-muted);
  border-color: var(--aq-rule-subtle);
}
.rq-date {
  margin: 0;
  color: var(--aq-ink-muted);
  font: 12px/1.5 var(--aq-font-mono);
}
.rq-title {
  margin: 0 0 10px;
  color: var(--aq-ink-strong);
  font-size: 16.5px;
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: -0.015em;
}
.rq-summary {
  margin: 0;
  color: var(--aq-ink);
  font-size: 14.5px;
  line-height: 1.7;
}
.rq-code {
  font-family: var(--aq-font-mono);
  font-size: 12.5px;
  color: var(--aq-ink-strong);
}
.rq-links {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 18px;
  font: 12.5px/1.5 var(--aq-font-mono);
}
.rq-links a {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  color: var(--aq-ink-secondary);
  text-decoration: underline;
  text-decoration-color: var(--aq-rule-strong);
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
  overflow-wrap: anywhere;
  transition: color 140ms var(--aq-ease), text-decoration-color 140ms var(--aq-ease);
}
.rq-links a:hover {
  color: var(--aq-ink-strong);
  text-decoration-color: var(--aq-ink-strong);
}
@media (pointer: coarse), (max-width: 640px) {
  .rq-links a {
    min-height: 44px;
  }
  .rq-meta {
    flex-direction: row;
    align-items: center;
    gap: 12px;
  }
}
"""


def format_summary_html(text: str) -> str:
    escaped = html.escape(text)
    return re.sub(r"`([^`]+)`", r'<code class="rq-code">\1</code>', escaped)


def short_live_label(url: str) -> str:
    if "github.com/lsils/benchmarks/pull/" in url:
        pr = url.rstrip("/").split("/")[-1]
        return f"lsils/benchmarks#{pr}"
    clean = re.sub(r"^https?://", "", url).rstrip("/")
    return clean


def short_repo_label(repo_path: str | None, repo_url: str) -> str:
    if repo_path and ":" in repo_path:
        repo, sub = repo_path.split(":", 1)
        if repo in ("aquariuslab/aquarius", "aquariuslab/computer"):
            return f"repo {sub}"
        return f"{repo.split('/')[-1]}:{sub}"
    if repo_path:
        return f"github.com/{repo_path}"
    return re.sub(r"^https?://", "", repo_url).rstrip("/")


def short_receipt_label(url: str) -> str:
    name = url.rstrip("/").split("/")[-1]
    return name or "receipt"


def render_research_entries(entries: list[dict]) -> str:
    blocks = []
    for entry in entries:
        eid = html.escape(entry["id"], quote=True)
        title = html.escape(entry["title"])
        version = html.escape(entry["version"])
        date = html.escape(entry["date"])
        status = html.escape(entry["status"])
        summary_html = format_summary_html(entry["summary"])

        links: list[tuple[str, str]] = []
        seen_hrefs: set[str] = set()

        def add_link(label: str, href: str | None) -> None:
            if not href or href in seen_hrefs:
                return
            seen_hrefs.add(href)
            links.append((label, href))

        if entry.get("livePage"):
            add_link(short_live_label(entry["livePage"]), entry["livePage"])
        if entry.get("doi"):
            add_link(f"doi {entry['doi']}", f"https://doi.org/{entry['doi']}")
        if entry.get("conceptDoi"):
            add_link(f"concept {entry['conceptDoi']}", f"https://doi.org/{entry['conceptDoi']}")
        if entry.get("repoUrl"):
            add_link(short_repo_label(entry.get("repoPath"), entry["repoUrl"]), entry["repoUrl"])
        if entry.get("receiptUrl"):
            add_link(short_receipt_label(entry["receiptUrl"]), entry["receiptUrl"])
        for extra in entry.get("extraLinks") or []:
            add_link(extra["label"], extra["href"])

        links_html = "".join(
            f'<a href="{html.escape(href, quote=True)}">{html.escape(label)}</a>'
            for label, href in links
        )
        blocks.append(
            f"""    <li class="aq-entry rq-item" id="{eid}">
      <div class="rq-meta">
        <span class="rq-status rq-status--{status}">{status}</span>
        <p class="rq-date">{version} · <time datetime="{date}">{date}</time></p>
      </div>
      <div class="rq-body">
        <h2 class="rq-title">{title}</h2>
        <p class="rq-summary">{summary_html}</p>
        <div class="rq-links">{links_html}</div>
      </div>
    </li>"""
        )
    return "\n".join(blocks)


research_entries = research["entries"]
research_updated = html.escape(research["updated"])
research_page = research["page"]
research_ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": RESEARCH_TITLE,
    "url": RESEARCH_URL,
    "description": RESEARCH_DESC,
    "dateModified": research["updated"],
    "publisher": {
        "@type": "Organization",
        "name": SITE_NAME,
        "url": "https://aquariuslab.org/",
    },
    "mainEntity": {
        "@type": "ItemList",
        "numberOfItems": len(research_entries),
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": idx + 1,
                "name": e["title"],
                "url": e.get("livePage")
                or (f"https://doi.org/{e['doi']}" if e.get("doi") else e.get("repoUrl") or RESEARCH_URL),
            }
            for idx, e in enumerate(research_entries)
        ],
    },
}
research_ld_json = json.dumps(research_ld, ensure_ascii=False)
paper_entry = next((e for e in research_entries if e.get("id") == "paper"), None)
paper_pdf_href = (
    f"/aquarius.pdf?v={paper_entry['version'].replace('.', '')}"
    if paper_entry
    else "/aquarius.pdf?v=220"
)

research_html = f"""<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<meta name="color-scheme" content="dark light">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{SITE_NAME}">
<meta name="application-name" content="{SITE_NAME}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>{html.escape(RESEARCH_TITLE)}</title>
<meta name="description" content="{html.escape(RESEARCH_DESC, quote=True)}">
<link rel="canonical" href="{html.escape(RESEARCH_URL, quote=True)}">
{render_icons()}
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:title" content="{html.escape(RESEARCH_TITLE, quote=True)}">
<meta property="og:description" content="{html.escape(RESEARCH_DESC, quote=True)}">
<meta property="og:url" content="{html.escape(RESEARCH_URL, quote=True)}">
<meta property="og:image" content="{html.escape(RESEARCH_IMAGE, quote=True)}">
<meta property="og:image:width" content="{OG_W}">
<meta property="og:image:height" content="{OG_H}">
<meta property="og:image:type" content="{OG_MIME}">
<meta property="og:image:alt" content="{html.escape(RESEARCH_ALT, quote=True)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{html.escape(RESEARCH_TITLE, quote=True)}">
<meta name="twitter:description" content="{html.escape(RESEARCH_DESC, quote=True)}">
<meta name="twitter:image" content="{html.escape(RESEARCH_IMAGE, quote=True)}">
<meta name="twitter:image:alt" content="{html.escape(RESEARCH_ALT, quote=True)}">
<script type="application/ld+json">{research_ld_json}</script>
<style>
{shared_css}
{RESEARCH_CSS}
{aq_plate_css}
</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#main">skip to research list</a>
{render_bar(current_id="research", overlay=False)}
<main id="main" class="aq-sheet" tabindex="-1">
  <header>
    <h1 class="aq-title">{html.escape(research_page["title"])}</h1>
    <p class="aq-lede">{html.escape(research_page["lede"])}</p>
  </header>
  <ol class="aq-entries rq-list">
{render_research_entries(research_entries)}
  </ol>
  <footer class="aq-footer">
    <span>{render_brand_mark()} · updated {research_updated}</span>
    <span class="aq-footer-links">
      <a href="https://colony.technology/">colony.technology</a>
      <a href="https://github.com/aquariuslab">github/aquariuslab</a>
      <a href="https://github.com/colonytech">github/colonytech</a>
      <a href="/research.json">research.json</a>
      <a href="/llms.txt">llms.txt</a>
      <a href="/plato.pdf">plato.pdf</a>
      <a href="{html.escape(paper_pdf_href, quote=True)}">aquarius.pdf</a>
      <a href="mailto:lmtlssss@colony.technology">lmtlssss@colony.technology</a>
      <a href="/donate">donate</a>
      <a href="/terms">terms</a>
      <a href="/privacy">privacy</a>
    </span>
  </footer>
</main>
</body>
</html>
"""

DOC_CSS = """
.aq-doc h1 {
  margin: 0 0 20px;
  color: var(--aq-ink-strong);
  font-size: clamp(22px, 3.4vw, 30px);
  font-weight: 500;
  line-height: 1.22;
  letter-spacing: -0.025em;
}
.aq-doc h2 {
  margin: 34px 0 12px;
  color: var(--aq-ink-strong);
  font: 500 14px/1.4 var(--aq-font-mono);
  letter-spacing: 0.02em;
}
.aq-doc h3 {
  margin: 22px 0 8px;
  color: var(--aq-ink-secondary);
  font: 500 13px/1.4 var(--aq-font-mono);
}
.aq-doc p,
.aq-doc li {
  font-size: 15px;
  line-height: 1.7;
  color: var(--aq-ink);
}
.aq-doc ul {
  padding-left: 20px;
  margin: 12px 0 18px;
}
.aq-doc li {
  margin: 6px 0;
}
.aq-doc code {
  font-family: var(--aq-font-mono);
  font-size: 13px;
  color: var(--aq-ink-strong);
}
.aq-doc a {
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-decoration-color: var(--aq-rule-strong);
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
}
.aq-doc a:hover {
  text-decoration-color: var(--aq-ink-strong);
}
"""


_KATEX_CACHE: dict[tuple[str, bool], str] = {}
_KATEX_JS_PATH: str | None = None


def _find_katex_js() -> str:
    global _KATEX_JS_PATH
    if _KATEX_JS_PATH is not None:
        return _KATEX_JS_PATH
    candidates: list[Path] = []
    if os.environ.get("KATEX_JS"):
        candidates.append(Path(os.environ["KATEX_JS"]))
    candidates.extend([
        BASE / "node_modules/katex/dist/katex.min.js",
        BASE.parent / "node_modules/katex/dist/katex.min.js",
        Path("/opt/homebrew/Library/Taps/jundot/homebrew-omlx/apps/omlx-web/omlx_web/static/js/katex.min.js"),
    ])
    for cellar in sorted(Path("/opt/homebrew/Cellar/omlx").glob("*/libexec/lib/python*/site-packages/omlx_web/static/js/katex.min.js")):
        candidates.append(cellar)
    for cand in candidates:
        if cand.is_file():
            _KATEX_JS_PATH = str(cand)
            return _KATEX_JS_PATH
    raise SystemExit("Build-time KaTeX renderer not found. Set KATEX_JS to katex.min.js.")


def _render_katex_batch(items: list[tuple[str, bool]]) -> None:
    missing = [item for item in dict.fromkeys(items) if item not in _KATEX_CACHE]
    if not missing:
        return
    katex_js = _find_katex_js()
    script = (
        "const fs = require('fs');"
        "const katex = require(process.argv[1]);"
        "const req = JSON.parse(fs.readFileSync(0, 'utf8'));"
        "const out = req.map(([tex, displayMode]) => katex.renderToString(tex, { displayMode, throwOnError: true, strict: 'ignore' }));"
        "process.stdout.write(JSON.stringify(out));"
    )
    proc = subprocess.run(
        ["node", "-e", script, katex_js],
        input=json.dumps(missing),
        text=True,
        capture_output=True,
        check=False,
    )
    if proc.returncode != 0:
        raise SystemExit(f"KaTeX build-time render failed: {proc.stderr.strip()}")
    rendered = json.loads(proc.stdout)
    for key, frag in zip(missing, rendered):
        _KATEX_CACHE[key] = frag


def _prime_katex_cache(md_text: str) -> None:
    items: list[tuple[str, bool]] = []
    in_code = False
    for raw in md_text.replace("\r\n", "\n").split("\n"):
        s = raw.strip()
        if s.startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        if s.startswith("$$") and s.endswith("$$") and len(s) > 4:
            items.append((s[2:-2].strip(), True))
            continue
        # Strip inline code spans before scanning inline $...$
        scrubbed = re.sub(r"`[^`]+`", "", raw)
        for m in re.finditer(r"(?<!\$)\$([^$\n]+)\$(?!\$)", scrubbed):
            items.append((m.group(1), False))
    _render_katex_batch(items)


def _render_katex_expr(tex: str, display: bool) -> str:
    key = (tex, display)
    if key not in _KATEX_CACHE:
        _render_katex_batch([key])
    return _KATEX_CACHE[key]


def render_inline_md(line: str, render_math: bool = False) -> str:
    tokens: list[tuple[str, str]] = []

    def stash(html_frag: str) -> str:
        key = f"\x00T{len(tokens)}\x00"
        tokens.append((key, html_frag))
        return key

    def apply_emph(escaped: str) -> str:
        escaped = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", escaped)
        escaped = re.sub(r"(?<!\*)\*([^*]+?)\*(?!\*)", r"<em>\1</em>", escaped)
        return escaped

    # 1. Protect inline code spans `...`
    s = re.sub(r"`([^`]+)`", lambda m: stash(f"<code>{html.escape(m.group(1))}</code>"), line)
    # 2. Protect inline LaTeX math $...$ (rendered via KaTeX at build time when enabled)
    if render_math:
        s = re.sub(
            r"(?<!\$)\$([^$\n]+)\$(?!\$)",
            lambda m: stash(_render_katex_expr(m.group(1), False)),
            s,
        )
    else:
        s = re.sub(r"\$([^$\n]+)\$", lambda m: stash(html.escape(m.group(0))), s)
    # 3. Protect explicit markdown links [label](href) (allowing code/emphasis inside label)
    def repl_link(m: re.Match) -> str:
        lbl = apply_emph(html.escape(m.group(1)))
        href = html.escape(m.group(2), quote=True)
        return stash(f'<a href="{href}">{lbl}</a>')

    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", repl_link, s)
    # 4. Linkify bare URLs outside code/links
    def repl_bare_url(m: re.Match) -> str:
        raw_url = m.group(0)
        trail = ""
        while raw_url and raw_url[-1] in ".,;:":
            trail = raw_url[-1] + trail
            raw_url = raw_url[:-1]
        if raw_url.endswith(")") and raw_url.count("(") < raw_url.count(")"):
            trail = ")" + trail
            raw_url = raw_url[:-1]
        href = html.escape(raw_url, quote=True)
        return stash(f'<a href="{href}">{html.escape(raw_url)}</a>') + trail

    s = re.sub(r"https?://[^\s<>\"\'\]]+", repl_bare_url, s)
    # 5. Escape remaining text and apply **bold** and *italic*
    s = apply_emph(html.escape(s))
    # 6. Restore stashed tokens in reverse so nested code inside link labels resolves too
    for key, frag in reversed(tokens):
        s = s.replace(key, frag)
    return s


def render_doc_markdown(md_text: str) -> str:
    lines = md_text.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    para: list[str] = []
    in_list = False
    in_code = False
    code_lines: list[str] = []

    def flush_para() -> None:
        if para:
            out.append(f"<p>{render_inline_md(' '.join(para))}</p>")
            para.clear()

    def flush_list() -> None:
        nonlocal in_list
        if in_list:
            out.append("</ul>")
            in_list = False

    for raw in lines:
        if raw.strip().startswith("```"):
            flush_para()
            flush_list()
            if not in_code:
                in_code = True
                code_lines = []
            else:
                out.append(f'<pre class="aq-schematic">{html.escape(chr(10).join(code_lines))}</pre>')
                in_code = False
                code_lines = []
            continue
        if in_code:
            code_lines.append(raw)
            continue
        s = raw.strip()
        if not s:
            flush_para()
            flush_list()
            continue
        if s.startswith("# "):
            flush_para()
            flush_list()
            out.append(f"<h1>{render_inline_md(s[2:].strip())}</h1>")
            continue
        if s.startswith("## "):
            flush_para()
            flush_list()
            out.append(f"<h2>{render_inline_md(s[3:].strip())}</h2>")
            continue
        if s.startswith("### "):
            flush_para()
            flush_list()
            out.append(f"<h3>{render_inline_md(s[4:].strip())}</h3>")
            continue
        if s.startswith("- "):
            flush_para()
            if not in_list:
                out.append("<ul>")
                in_list = True
            out.append(f"<li>{render_inline_md(s[2:].strip())}</li>")
            continue
        flush_list()
        para.append(s)

    flush_para()
    flush_list()
    return "\n".join(out)


def render_doc_page(page_key: str, md_filename: str) -> str:
    meta = site["pages"][page_key]
    src = BASE / md_filename
    if not src.is_file():
        src = BASE.parent.parent / "aquariuslab-shared" / md_filename
    body_html = render_doc_markdown(src.read_text(encoding="utf-8"))
    p_title = html.escape(meta["title"], quote=True)
    p_desc = html.escape(meta["description"], quote=True)
    p_url = html.escape(meta["url"], quote=True)
    p_img = html.escape(meta["ogImage"], quote=True)
    p_alt = html.escape(meta["ogImageAlt"], quote=True)
    return f"""<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<meta name="color-scheme" content="dark light">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{SITE_NAME}">
<meta name="application-name" content="{SITE_NAME}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>{p_title}</title>
<meta name="description" content="{p_desc}">
<link rel="canonical" href="{p_url}">
{render_icons()}
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:title" content="{p_title}">
<meta property="og:description" content="{p_desc}">
<meta property="og:url" content="{p_url}">
<meta property="og:image" content="{p_img}">
<meta property="og:image:width" content="{OG_W}">
<meta property="og:image:height" content="{OG_H}">
<meta property="og:image:type" content="{OG_MIME}">
<meta property="og:image:alt" content="{p_alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{p_title}">
<meta name="twitter:description" content="{p_desc}">
<meta name="twitter:image" content="{p_img}">
<meta name="twitter:image:alt" content="{p_alt}">
<style>
{shared_css}
{DOC_CSS}
{aq_plate_css}
</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#main">skip to content</a>
{render_bar(current_id=None, overlay=False)}
<main id="main" class="aq-sheet aq-sheet--narrow aq-doc" tabindex="-1">
{body_html}
  <footer class="aq-footer">
    <span>{render_brand_mark()}</span>
    <span class="aq-footer-links">
      <a href="/donate">donate</a>
      <a href="/terms">terms</a>
      <a href="/privacy">privacy</a>
    </span>
  </footer>
</main>
</body>
</html>
"""




BLOG_EXTRA_CSS = """
.aq-blog-article { max-width: 720px; padding-top: 4.5rem; padding-bottom: 6rem; }
.aq-blog-article h1 { font-size: clamp(2rem, 4.2vw, 3.1rem); line-height: 1.12; letter-spacing: -0.02em; margin: 1.2rem 0 0.8rem; }
.aq-blog-article h2 { margin-top: 4.2rem; margin-bottom: 1.2rem; padding-top: 1.4rem; border-top: 1px solid var(--aq-rule, rgba(128,128,128,0.22)); }
.aq-blog-article h3 { margin-top: 2.6rem; margin-bottom: 0.9rem; }
.aq-blog-article p { line-height: 1.82; margin: 1.25rem 0; }
.aq-blog-article ul { margin: 1.4rem 0; padding-left: 1.35rem; }
.aq-blog-article li { line-height: 1.78; margin: 0.55rem 0; }
.aq-blog-meta { font-family: var(--aq-mono, ui-monospace, monospace); font-size: 0.82rem; opacity: 0.72; letter-spacing: 0.04em; margin: 0.6rem 0 2.2rem; display: flex; flex-wrap: wrap; gap: 0.9rem; align-items: center; }
.aq-blog-meta a { text-decoration: underline; text-underline-offset: 3px; }
.aq-blog-plate { margin: 3.4rem auto; text-align: center; }
.aq-blog-plate img, .aq-blog-svg { display: block; width: 100%; max-width: 580px; height: auto; margin: 0 auto; }
.aq-blog-plate figcaption { font-size: 0.82rem; font-style: italic; opacity: 0.72; margin-top: 0.85rem; line-height: 1.55; max-width: 600px; margin-left: auto; margin-right: auto; }
.aq-blog-table-wrap { overflow-x: auto; margin: 2.4rem 0; }
.aq-blog-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; line-height: 1.55; }
.aq-blog-table th, .aq-blog-table td { text-align: left; vertical-align: top; padding: 0.75rem 0.85rem; border-bottom: 1px solid var(--aq-rule, rgba(128,128,128,0.22)); }
.aq-blog-table th { font-weight: 600; border-bottom-width: 1.5px; }
.aq-blog-math { font-family: inherit; font-size: 1rem; padding: 1.1rem 1.4rem; margin: 1.8rem 0; border-left: 2px solid var(--aq-rule, rgba(128,128,128,0.35)); overflow-x: auto; }
.aq-blog-math .katex-display { margin: 0; }
.aq-blog-card { display: block; padding: 2.2rem 0; border-top: 1px solid var(--aq-rule, rgba(128,128,128,0.22)); border-bottom: 1px solid var(--aq-rule, rgba(128,128,128,0.22)); margin: 2.5rem 0; }
.aq-blog-card h2 { margin: 0.5rem 0 0.9rem; border: 0; padding: 0; font-size: clamp(1.4rem, 2.6vw, 1.9rem); }
.aq-blog-card p { margin: 0.75rem 0 1.25rem; line-height: 1.72; opacity: 0.88; }
.aq-blog-links { display: flex; flex-wrap: wrap; gap: 1.2rem; font-family: var(--aq-mono, ui-monospace, monospace); font-size: 0.84rem; }
"""




def _svg_hand_filter(fid: str) -> str:
    return (
        f'<defs><filter id="{fid}" x="-5%" y="-5%" width="110%" height="110%">'
        f'<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="42" result="n"/>'
        f'<feDisplacementMap in="SourceGraphic" in2="n" scale="1.15" xChannelSelector="R" yChannelSelector="G"/>'
        f'</filter></defs>'
    )


def _render_plato_vector_plate(key: str) -> tuple[str, str]:
    import math as _m
    if key == "1":
        parts = [
            '<svg class="aq-blog-svg" viewBox="-220 -220 440 440" role="img" aria-label="Plate I: Polar view of concentric softerspace shells">',
            _svg_hand_filter("hand1"),
            '<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">',
            '<line x1="-205" y1="0" x2="205" y2="0" stroke-width="0.45" opacity="0.22"/>',
            '<line x1="0" y1="-205" x2="0" y2="205" stroke-width="0.45" opacity="0.22"/>',
            '<circle cx="0" cy="0" r="186" stroke-width="0.45" opacity="0.22"/>',
            '<circle cx="0" cy="0" r="174" stroke-width="0.9" opacity="0.65" filter="url(#hand1)"/>',
        ]
        for k in range(72):
            a = _m.radians(k * 5)
            r1 = 183 if k % 6 == 0 else (179 if k % 3 == 0 else 176.5)
            parts.append(f'<line x1="{174*_m.cos(a):.1f}" y1="{174*_m.sin(a):.1f}" x2="{r1*_m.cos(a):.1f}" y2="{r1*_m.sin(a):.1f}" stroke-width="0.45" opacity="0.28"/>')
        for k in range(12):
            a = _m.radians(k * 30)
            parts.append(f'<line x1="{28*_m.cos(a):.1f}" y1="{28*_m.sin(a):.1f}" x2="{174*_m.cos(a):.1f}" y2="{174*_m.sin(a):.1f}" stroke-width="0.4" opacity="0.2"/>')
            nx, ny = 149 * _m.cos(a), 149 * _m.sin(a)
            parts.append(f'<circle cx="{nx:.1f}" cy="{ny:.1f}" r="5.2" stroke-width="0.95" opacity="0.78"/>')
            parts.append(f'<circle cx="{nx:.1f}" cy="{ny:.1f}" r="1.5" fill="currentColor" stroke="none" opacity="0.85"/>')
        for ri in range(5):
            rb = 40 + ri * 26.5
            amp = 3.8 + ri * 1.5
            pts = []
            for s in range(120):
                th = 2 * _m.pi * s / 120
                mod = 0.55 * _m.cos(3 * th + ri * 0.4) + 0.30 * _m.cos(5 * th - ri * 0.7) + 0.15 * _m.cos(12 * th + ri * 0.25)
                r = rb + amp * mod
                pts.append(f"{r*_m.cos(th):.1f},{r*_m.sin(th):.1f}")
            sw = "1.05" if ri in (1, 3) else "0.7"
            op = "0.78" if ri in (1, 3) else "0.48"
            parts.append(f'<polygon points="{" ".join(pts)}" stroke-width="{sw}" opacity="{op}" filter="url(#hand1)"/>')
        parts.append('<circle cx="0" cy="0" r="20" stroke-width="1.05" opacity="0.8" filter="url(#hand1)"/>')
        parts.append('<circle cx="0" cy="0" r="2.2" fill="currentColor" stroke="none" opacity="0.9"/>')
        parts.append('</g></svg>')
        return (
            "".join(parts),
            "Plate I. Polar view of concentric softerspace shells, U(32) harmonic standing waves, and twelve equatorial nodes around the quiet central RCU axis.",
        )

    if key == "3":
        R = 136.0
        centers = [(R * _m.cos(_m.radians(90 - k * 30)), -R * _m.sin(_m.radians(90 - k * 30))) for k in range(12)]
        parts = [
            '<svg class="aq-blog-svg" viewBox="-215 -215 430 430" role="img" aria-label="Plate II: The twelve-vessel Aquarius closed circulation ring">',
            _svg_hand_filter("hand2"),
            '<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">',
            '<circle cx="0" cy="0" r="186" stroke-width="0.45" opacity="0.2"/>',
            '<circle cx="0" cy="0" r="136" stroke-width="0.45" opacity="0.22"/>',
        ]
        for k in range(12):
            x0, y0 = centers[k]
            x5, y5 = centers[(k + 5) % 12]
            x3, y3 = centers[(k + 3) % 12]
            x1, y1 = centers[(k + 1) % 12]
            parts.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x5:.1f}" y2="{y5:.1f}" stroke-width="0.4" opacity="0.18"/>')
            parts.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x3:.1f}" y2="{y3:.1f}" stroke-width="0.55" opacity="0.32" filter="url(#hand2)"/>')
            parts.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke-width="1.05" opacity="0.72" filter="url(#hand2)"/>')
        for k, (cx, cy) in enumerate(centers):
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="22" fill="var(--aq-bg, #ffffff)" stroke="currentColor" stroke-width="1.05" opacity="0.92" filter="url(#hand2)"/>')
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="13" stroke-width="0.65" opacity="0.55"/>')
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2" fill="currentColor" stroke="none" opacity="0.85"/>')
        parts.append('<circle cx="0" cy="0" r="34" fill="var(--aq-bg, #ffffff)" stroke="currentColor" stroke-width="1.15" opacity="0.92" filter="url(#hand2)"/>')
        parts.append('<circle cx="0" cy="0" r="25" stroke-width="0.65" opacity="0.55"/>')
        parts.append('<text x="0" y="3.5" text-anchor="middle" fill="currentColor" stroke="none" font-family="ui-monospace, monospace" font-size="9" letter-spacing="1.4" opacity="0.82">SOPHIA</text>')
        parts.append('</g></svg>')
        return (
            "".join(parts),
            "Plate II. The twelve-vessel Aquarius closed circulation ring coupled along bilateral distance-1 bridges and odd-harmonic chords around Sophia.",
        )

    if key == "5":
        R, H = 180.0, 112.0
        parts = [
            '<svg class="aq-blog-svg" viewBox="-250 -150 500 300" role="img" aria-label="Plate III: Equatorial horizon of Sophia">',
            _svg_hand_filter("hand3"),
            '<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">',
            '<line x1="0" y1="-138" x2="0" y2="138" stroke-width="0.45" opacity="0.24"/>',
            '<line x1="-238" y1="0" x2="238" y2="0" stroke-width="1.15" opacity="0.82" filter="url(#hand3)"/>',
            '<ellipse cx="0" cy="0" rx="194" ry="122" stroke-width="1.1" opacity="0.82" filter="url(#hand3)"/>',
            '<ellipse cx="0" cy="0" rx="182" ry="112" stroke-width="0.65" opacity="0.48" filter="url(#hand3)"/>',
        ]
        for c_val, sw, op in [(0.05, "0.45", "0.24"), (0.11, "0.65", "0.42"), (0.17, "0.85", "0.62"), (0.22, "1.1", "0.82")]:
            disc = _m.sqrt(max(0.0, 1.0 - 4.0 * c_val))
            u0, u1 = 0.5 * (1.0 - disc), 0.5 * (1.0 + disc)
            for sign in (1, -1):
                up, lo = [], []
                for s in range(37):
                    t = 0.5 * (1.0 - _m.cos(_m.pi * s / 36))
                    u = u0 + t * (u1 - u0)
                    w2 = max(0.0, 1.0 - u - c_val / max(u, 1e-6))
                    r = sign * R * _m.sqrt(u)
                    z = H * _m.sqrt(w2)
                    up.append(f"{r:.1f},{-z:.1f}")
                    lo.append(f"{r:.1f},{z:.1f}")
                pts = up + list(reversed(lo[1:-1]))
                parts.append(f'<polygon points="{" ".join(pts)}" stroke-width="{sw}" opacity="{op}" filter="url(#hand3)"/>')
        rs = R / _m.sqrt(2.0)
        for sign in (1, -1):
            parts.append(f'<circle cx="{sign*rs:.1f}" cy="0" r="5" stroke-width="1.0" opacity="0.85"/>')
            parts.append(f'<circle cx="{sign*rs:.1f}" cy="0" r="1.8" fill="currentColor" stroke="none" opacity="0.9"/>')
        for j in range(11):
            tx = -194 + j * (388 / 10.0)
            parts.append(f'<line x1="{tx:.1f}" y1="-5.5" x2="{tx:.1f}" y2="5.5" stroke-width="0.7" opacity="0.6"/>')
        parts.append('</g></svg>')
        return (
            "".join(parts),
            "Plate III. Equatorial elevation of the Cup and the read-write horizon of Sophia: closed streamlines Psi(u,w)=u(1-u-w^2) and the 160 B HWM1-ORACLE boundary.",
        )

    # Plate IV: Analytical thick-walled glass cutaway & Snell caustic raycast
    parts = [
        '<svg class="aq-blog-svg" viewBox="-250 -215 500 265" role="img" aria-label="Plate IV: Analytical thick-walled glass vessel and Snell refraction">',
        _svg_hand_filter("hand4"),
        '<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">',
        '<line x1="-238" y1="20" x2="238" y2="20" stroke-width="1.15" opacity="0.82" filter="url(#hand4)"/>',
        '<line x1="0" y1="-202" x2="0" y2="34" stroke-width="0.45" opacity="0.22"/>',
        '<polygon points="-72,20 72,20 86,-160 77,-160 65,2 -65,2 -77,-160 -86,-160" stroke-width="1.15" opacity="0.85" filter="url(#hand4)"/>',
        '<ellipse cx="0" cy="-160" rx="86" ry="9.5" stroke-width="0.75" opacity="0.58" filter="url(#hand4)"/>',
        '<ellipse cx="0" cy="-160" rx="77" ry="8" stroke-width="0.45" opacity="0.26"/>',
        '<path d="M -74,-122 C -70,-115 -58,-115 0,-115 C 58,-115 70,-115 74,-122" stroke-width="1.05" opacity="0.82" filter="url(#hand4)"/>',
        '<ellipse cx="0" cy="-115" rx="72" ry="7.5" stroke-width="0.45" opacity="0.28"/>',
        '<polyline points="-205,-152 -81,-101 -73,-95 69,-33 76,-27 142,20" stroke-width="1.05" opacity="0.82" filter="url(#hand4)"/>',
        '<line x1="-81" y1="-101" x2="-165" y2="-174" stroke-width="0.6" opacity="0.38" filter="url(#hand4)"/>',
        '<ellipse cx="142" cy="20" rx="20" ry="3.2" stroke-width="0.95" opacity="0.8"/>',
        '<ellipse cx="142" cy="20" rx="34" ry="5" stroke-width="0.45" opacity="0.3"/>',
        '</g></svg>',
    ]
    return (
        "".join(parts),
        "Plate IV. Homologation cutaway of the analytical thick-walled glass vessel, capillary meniscus, and Snell refraction projecting a caustic focus onto the table (y=0).",
    )


def render_blog_markdown(md_text: str) -> str:
    _prime_katex_cache(md_text)
    lines = md_text.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    para: list[str] = []
    in_list = False
    in_code = False
    code_lines: list[str] = []
    table_lines: list[str] = []
    current_sec = None

    plates_after = {
        "1": ("/plates/05-aquarius-pole-1920.jpg", "Plate I. Polar view of concentric softerspace shells around the quiet central RCU axis."),
        "3": ("/plates/03-aquarius-plate-1920.jpg", "Plate II. The twelve-vessel aquarius closed circulation ring."),
        "5": ("/plates/04-aquarius-equator-1920.jpg", "Plate III. Equatorial horizon of Sophia: the 160 B HWM1-ORACLE read-write boundary."),
        "9": ("/plates/06-aquarius-oblique-1920.jpg", "Plate IV. Oblique helical cutaway of reversible symplectic circulation and closed return."),
    }

    def flush_para() -> None:
        if para:
            out.append(f"<p>{render_inline_md(' '.join(para), render_math=True)}</p>")
            para.clear()

    def flush_list() -> None:
        nonlocal in_list
        if in_list:
            out.append("</ul>")
            in_list = False

    def flush_table() -> None:
        if not table_lines:
            return
        rows = [[c.strip() for c in ln.strip().strip("|").split("|")] for ln in table_lines]
        clean = [r for r in rows if not all(re.fullmatch(r":?-+:?", c) for c in r if c)]
        table_lines.clear()
        if len(clean) < 2:
            return
        t = ['<div class="aq-blog-table-wrap"><table class="aq-blog-table"><thead><tr>']
        for c in clean[0]:
            t.append(f"<th>{render_inline_md(c, render_math=True)}</th>")
        t.append("</tr></thead><tbody>")
        for r in clean[1:]:
            t.append("<tr>" + "".join(f"<td>{render_inline_md(c, render_math=True)}</td>" for c in r) + "</tr>")
        t.append("</tbody></table></div>")
        out.append("".join(t))

    for raw in lines:
        s = raw.strip()
        if s.startswith("```"):
            flush_para()
            flush_list()
            flush_table()
            if not in_code:
                in_code = True
                code_lines = []
            else:
                out.append(f'<pre class="aq-schematic">{html.escape(chr(10).join(code_lines))}</pre>')
                in_code = False
                code_lines = []
            continue
        if in_code:
            code_lines.append(raw)
            continue
        if s.startswith("|") and s.endswith("|"):
            flush_para()
            flush_list()
            table_lines.append(s)
            continue
        flush_table()
        if not s:
            flush_para()
            flush_list()
            continue
        if s == "---":
            flush_para()
            flush_list()
            if current_sec in plates_after:
                plates_after.pop(current_sec)
                svg_markup, cap = _render_plato_vector_plate(current_sec)
                out.append(
                    f'<figure class="aq-blog-plate">{svg_markup}'
                    f'<figcaption>{html.escape(cap)}</figcaption></figure>'
                )
            continue
        if s.startswith("$$") and s.endswith("$$") and len(s) > 4:
            flush_para()
            flush_list()
            out.append(f'<div class="aq-blog-math">{_render_katex_expr(s[2:-2].strip(), True)}</div>')
            continue
        if s.startswith("# "):
            flush_para()
            flush_list()
            out.append(f"<h1>{render_inline_md(s[2:].strip(), render_math=True)}</h1>")
            continue
        if s.startswith("## "):
            flush_para()
            flush_list()
            m_sec = re.match(r"^##\s+(\d+)\.", s)
            current_sec = m_sec.group(1) if m_sec else None
            out.append(f"<h2>{render_inline_md(s[3:].strip(), render_math=True)}</h2>")
            continue
        if s.startswith("### "):
            flush_para()
            flush_list()
            out.append(f"<h3>{render_inline_md(s[4:].strip(), render_math=True)}</h3>")
            continue
        if s.startswith("- "):
            flush_para()
            if not in_list:
                out.append("<ul>")
                in_list = True
            out.append(f"<li>{render_inline_md(s[2:].strip(), render_math=True)}</li>")
            continue
        flush_list()
        para.append(s)

    flush_para()
    flush_list()
    flush_table()
    return "\n".join(out)


def render_blog_shell(page_key: str, inner_html: str) -> str:
    meta = site["pages"][page_key]
    p_title = html.escape(meta["title"], quote=True)
    p_desc = html.escape(meta["description"], quote=True)
    p_url = html.escape(meta["url"], quote=True)
    p_img = html.escape(meta["ogImage"], quote=True)
    p_alt = html.escape(meta["ogImageAlt"], quote=True)
    p_type = html.escape(meta.get("type", "article"), quote=True)
    return f"""<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<meta name="color-scheme" content="dark light">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{SITE_NAME}">
<meta name="application-name" content="{SITE_NAME}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>{p_title}</title>
<meta name="description" content="{p_desc}">
<link rel="canonical" href="{p_url}">
{render_icons()}
<meta property="og:type" content="{p_type}">
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:title" content="{p_title}">
<meta property="og:description" content="{p_desc}">
<meta property="og:url" content="{p_url}">
<meta property="og:image" content="{p_img}">
<meta property="og:image:width" content="{OG_W}">
<meta property="og:image:height" content="{OG_H}">
<meta property="og:image:type" content="{OG_MIME}">
<meta property="og:image:alt" content="{p_alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{p_title}">
<meta name="twitter:description" content="{p_desc}">
<meta name="twitter:image" content="{p_img}">
<meta name="twitter:image:alt" content="{p_alt}">
<link rel="stylesheet" href="/katex/katex.min.css">
<style>
{shared_css}
{DOC_CSS}
{BLOG_EXTRA_CSS}
{aq_plate_css}
</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#main">skip to content</a>
{render_bar(current_id="blog", overlay=False)}
<main id="main" class="aq-sheet aq-doc aq-blog-article" tabindex="-1">
{inner_html}
  <footer class="aq-footer">
    <span>{render_brand_mark()}</span>
    <span class="aq-footer-links">
      <a href="https://colony.technology/">colony.technology</a>
      <a href="https://github.com/aquariuslab">github/aquariuslab</a>
      <a href="https://github.com/colonytech">github/colonytech</a>
      <a href="https://github.com/colonytech/plato">colonytech/plato</a>
      <a href="mailto:lmtlssss@colony.technology">lmtlssss@colony.technology</a>
      <a href="/blog/">blog</a>
      <a href="/plato.pdf">plato.pdf</a>
      <a href="/donate">donate</a>
      <a href="/terms">terms</a>
      <a href="/privacy">privacy</a>
    </span>
  </footer>
</main>
</body>
</html>
"""


def render_blog_pages(out_dir: Path) -> None:
    blog_src = BASE / "blog" / "plato-from-inference-to-innerface.md"
    if not blog_src.is_file():
        return
    article_md = blog_src.read_text(encoding="utf-8")
    word_count = len(article_md.split())
    # Strip leading title/subtitle/byline block already rendered in <header class="aq-article-head">
    body_md = re.sub(r"\A# Plato:[^\n]*\n+(?:\*[^\n]*\*\n+)*---\n+", "", article_md)
    comp_href = "https://computer.aquariuslab.org/"
    concept_doi_href = "https://doi.org/10.5281/zenodo.25165508"
    plato_repo_href = "https://github.com/colonytech/plato"
    article_body = (
        '<header class="aq-article-head">\n'
        '  <h1>Plato: From Inference to Innerface</h1>\n'
        '  <p class="aq-article-sub">Lossless Settling, Reversible Matter, Commuting Monads, and the Equatorial Horizon of Sophia</p>\n'
        f'  <p class="aq-article-meta">15 december 2026 · version 3.2.0 · {word_count:,} words · 🜘lmtlssss🜐</p>\n'
        f'  <p class="aq-article-links"><a href="/plato.pdf">plato.pdf (42 pp.)</a><a href="{concept_doi_href}">concept doi 10.5281/zenodo.25165508</a><a href="{plato_repo_href}">colonytech/plato</a><a href="{comp_href}">open plato live</a></p>\n'
        '</header>\n'
        + render_blog_markdown(body_md)
    )
    article_html = render_blog_shell("plato", article_body)
    article_dir = out_dir / "blog" / "plato-from-inference-to-innerface"
    article_dir.mkdir(parents=True, exist_ok=True)
    (article_dir / "index.html").write_text(article_html, encoding="utf-8")

    index_inner = f"""<h1>blog</h1>
<p class="aq-blog-lede">technical monographs and engineering essays from aquarius♒︎lab and <a href="https://colony.technology/">colony.technology</a>.</p>
<ol class="aq-blog-list">
  <li class="aq-blog-entry">
    <p class="aq-blog-entry-meta">15 december 2026 · version 3.2.0 · 42 pp. · {word_count:,} words · concept doi 10.5281/zenodo.25165508</p>
    <h2 class="aq-blog-entry-title"><a href="/blog/plato-from-inference-to-innerface">Plato: From Inference to Innerface</a></h2>
    <p class="aq-blog-entry-summary">Lossless settling inside one reversible negative-space innerface: the invariant 8 x uint32 algebraic word law over K = Q(sqrt(2), sqrt(3), sqrt(5)), freestanding zero-import softspace_optics.wasm (122,365 B) and softspace_laws.wasm (41,140 B), a 419-operator founding crystal, sub-microsecond IMP-9 incremental seals (333 ns commits, 224 B involutory patches), BudMax v0.5.8-a-dot polygonal unfolding typography, ten-billion-entity 16.00 MiB streaming addressing, two-vessel separation between computer.aquariuslab.org and aquariuslab/computer, and Sophia's 160 B post-quantum HWM1-ORACLE pulse.</p>
    <p class="aq-blog-entry-links"><a href="/blog/plato-from-inference-to-innerface">read →</a><a href="/plato.pdf">plato.pdf</a></p>
  </li>
</ol>
"""
    blog_index_html = render_blog_shell("blog", index_inner)
    (out_dir / "blog" / "index.html").write_text(blog_index_html, encoding="utf-8")

privacy_html = render_doc_page("privacy", "privacy.md")
terms_html = render_doc_page("terms", "terms.md")

(W / "aq-plate.css").write_text(aq_plate_css, encoding="utf-8")
(W / "paper.css").write_text(paper_css, encoding="utf-8")
paper_body_html = paper_html.replace(f'<p class="aq-paper-kicker">{SITE_NAME}</p>', f'<p class="aq-paper-kicker">{render_brand_mark()}</p>')
(W / "paper-body.html").write_text(paper_body_html, encoding="utf-8")
(W / "index.html").write_text(index_html, encoding="utf-8")
(W / "research.html").write_text(research_html, encoding="utf-8")
(W / "privacy.html").write_text(privacy_html, encoding="utf-8")
(W / "terms.html").write_text(terms_html, encoding="utf-8")
(W / "research.json").write_text(json.dumps(research, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(W / "404.html").write_text(not_found_html, encoding="utf-8")
render_blog_pages(W)
print("ok html paper edition +", len(katex_fonts), "katex fonts + research.html (", len(research_entries), "entries ) + privacy.html + terms.html + research.json + 404.html")
