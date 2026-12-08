from __future__ import annotations

import html
import json
import os
import re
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
html, body { background: #000000; }
body { min-height: 100vh; min-height: 100lvh; }
img { display: block; border: 0; max-width: none; }
.top { position: relative; width: 100%; min-height: 100vh; min-height: 100svh; display: flex; align-items: center; justify-content: center; background: #000000; }
.pole {
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100vh;
  max-height: 100svh;
  object-fit: contain;
  object-position: 50% 50%;
  background: #000000;
}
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
<link rel="stylesheet" href="/katex/katex.min.css">
<style>
{shared_css}
{APEX_CSS}
{paper_css}
</style>
</head>
<body>
<a class="aq-skip" href="#paper">skip to paper</a>
<a class="aq-skip" href="#pdf">skip to PDF and DOI</a>
<div class="top">
{render_bar(current_id="home", overlay=True)}
<img class="pole" src="/plates/05-aquarius-pole-sq-1280.jpg" srcset="/plates/05-aquarius-pole-sq-1280.jpg 1280w, /plates/05-aquarius-pole-sq-2560.jpg 2560w" sizes="(min-aspect-ratio: 1/1) 100vh, 100vw" width="2560" height="2560" alt="aquarius, looking down the symmetry axis at the core ring" decoding="async" fetchpriority="high">
</div>
<section class="apex-band" aria-label="Technical orientation">
  <div class="apex-grid">
    <div class="pillar">
      <h2>Physical Sapphire Core</h2>
      <span class="metric">6.7 × 10⁶×</span>
      <p>Simulated monocrystalline sapphire core (Frame-0 Prototype 1.5.0) over measured Tesla T4 packed NAND: one litre of 3&nbsp;µm cells at 1.16–1.17 × 10¹⁹ exact controlled swaps/J.</p>
      <div class="pillar-links"><a href="/research">Research</a></div>
    </div>
    <div class="pillar">
      <h2>Curved Silicon NVML</h2>
      <span class="metric">1.135 × 10¹⁶ A10-j/J</span>
      <p>Measured live on dual Tesla T4 (5.881 × 10¹⁵ gross, 1.278 × 10¹⁵ net LUT-6/J, 0 mismatches): 405× Theorem A0 contraction plus LUT-3 at 1.11×–1.14× native speed.</p>
      <div class="pillar-links"><a href="https://bench.aquariuslab.org">Bench</a></div>
    </div>
    <div class="pillar">
      <h2>Particle Capacitor &amp; v1.4.0</h2>
      <span class="metric">57.585 b/p · 10¹⁵ CRT</span>
      <p>216.2 quadrillion states/particle, Kernel Library v1 (@aquarius.kernel) 4/4 on M1 Metal, and 57.7&nbsp;s live WebGPU Linux 6.5.12 boot behind the httpc airgap.</p>
      <div class="pillar-links"><a href="https://computer.aquariuslab.org">Computer</a> <span class="pdf-sep" aria-hidden="true">·</span> <a href="https://visualizer.aquariuslab.org">Visualizer</a></div>
    </div>
    <div class="pillar">
      <h2>Formal Spine</h2>
      <span class="metric">290 proofs · 0 sorry</span>
      <p>Paper 2.2.0: 290 Lean 4.35.0 declarations across 22 modules (Theorems A0–A26), proved with standard axioms alone, synchronized with IETF draft-lmtlssss-softspace-02.</p>
      <div class="pillar-links"><a href="https://boot.aquariuslab.org">Boot</a> <span class="pdf-sep" aria-hidden="true">·</span> <a href="https://github.com/aquariuslab/computer">Computer</a></div>
    </div>
  </div>
</section>
<main id="paper" class="paper" tabindex="-1">
{paper_html.replace(f'<p class="aq-paper-kicker">{SITE_NAME}</p>', f'<p class="aq-paper-kicker">{render_brand_mark()}</p>')}
</main>
<footer id="pdf" class="pdf">
<a href="/aquarius.pdf?v=220">aquarius.pdf</a>
<span class="pdf-sep" aria-hidden="true">·</span>
<a href="https://doi.org/10.5281/zenodo.24958314">version 2.2.0 · doi 10.5281/zenodo.24958314</a>
<span class="pdf-sep" aria-hidden="true">·</span>
<a href="/install.sh">curl -fsSL https://aquariuslab.org/install.sh | sh</a>
<span class="pdf-sep" aria-hidden="true">·</span>
<a href="/install.ps1">windows: irm https://aquariuslab.org/install.ps1 | iex</a>
<span class="pdf-sep" aria-hidden="true">·</span>
<a href="https://github.com/aquariuslab/computer">computer on GitHub</a>
<span class="pdf-sep" aria-hidden="true">·</span>
<a href="/donate">donate</a>
      <a href="/terms">terms</a>
<span class="pdf-sep" aria-hidden="true">·</span>
<a href="/privacy">privacy</a>
</footer>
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
</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#main">skip to research list</a>
{render_bar(current_id="research", overlay=False)}
<main id="main" class="aq-sheet" tabindex="-1">
  <header>
    <p class="aq-kicker">{html.escape(research_page["kicker"]).replace(SITE_NAME, render_brand_mark())}</p>
    <h1 class="aq-title">{html.escape(research_page["title"])}</h1>
    <p class="aq-lede">{html.escape(research_page["lede"])}</p>
  </header>
  <ol class="aq-entries rq-list">
{render_research_entries(research_entries)}
  </ol>
  <footer class="aq-footer">
    <span>{render_brand_mark()} · updated {research_updated}</span>
    <span class="aq-footer-links">
      <a href="/research.json">research.json</a>
      <a href="/llms.txt">llms.txt</a>
      <a href="/sitemap.xml">sitemap.xml</a>
      <a href="{html.escape(paper_pdf_href, quote=True)}">aquarius.pdf</a>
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


def render_inline_md(line: str) -> str:
    parts = re.split(r"(`[^`]+`|\[[^\]]+\]\([^)]+\))", line)
    out: list[str] = []
    for part in parts:
        if not part:
            continue
        if part.startswith("`") and part.endswith("`"):
            out.append(f"<code>{html.escape(part[1:-1])}</code>")
        elif part.startswith("[") and "](" in part and part.endswith(")"):
            m = re.match(r"^\[([^\]]+)\]\(([^)]+)\)$", part)
            if m:
                out.append(
                    f'<a href="{html.escape(m.group(2), quote=True)}">{html.escape(m.group(1))}</a>'
                )
            else:
                out.append(html.escape(part))
        else:
            out.append(html.escape(part))
    return "".join(out)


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
</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#main">skip to content</a>
{render_bar(current_id=None, overlay=False)}
<main id="main" class="aq-sheet aq-sheet--narrow aq-doc" tabindex="-1">
  <p class="aq-kicker">{render_brand_mark()}</p>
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


privacy_html = render_doc_page("privacy", "privacy.md")
terms_html = render_doc_page("terms", "terms.md")

(W / "index.html").write_text(index_html, encoding="utf-8")
(W / "research.html").write_text(research_html, encoding="utf-8")
(W / "privacy.html").write_text(privacy_html, encoding="utf-8")
(W / "terms.html").write_text(terms_html, encoding="utf-8")
(W / "research.json").write_text(json.dumps(research, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(W / "404.html").write_text(not_found_html, encoding="utf-8")
print("ok html paper edition +", len(katex_fonts), "katex fonts + research.html (", len(research_entries), "entries ) + privacy.html + terms.html + research.json + 404.html")
