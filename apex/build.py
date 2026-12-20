from __future__ import annotations

import hashlib
import html
import json
import os
import re
import subprocess
import sys
from pathlib import Path

from paper_parts import write_parts
from return_link import HOME

BASE = Path(__file__).resolve().parent
W = Path(sys.argv[1]).resolve()

# Clean stale content-hashed apex shell assets before building fresh ones.
W.mkdir(parents=True, exist_ok=True)
for _stale_pat in ("apex-boot-*.mjs", "apex-radiance-*.mjs", "apex-shell-*.css"):
    for _stale in W.glob(_stale_pat):
        _stale.unlink()

for _runtime_wasm in ("liquidlight_core.wasm", "softshell.wasm"):
    _wasm_src = BASE / _runtime_wasm
    if _wasm_src.is_file():
        (W / _runtime_wasm).write_bytes(_wasm_src.read_bytes())

ESBUILD = str(BASE / "node_modules/.bin/esbuild")

def _bundle_hashed_esm(entry: Path, prefix: str) -> str:
    raw = subprocess.check_output(
        [ESBUILD, str(entry), "--bundle", "--format=esm", "--platform=browser",
         "--target=es2022", "--minify", "--legal-comments=none"],
        cwd=BASE,
    )
    digest = hashlib.sha256(raw).hexdigest()[:12]
    name = f"{prefix}-{digest}.mjs"
    (W / name).write_bytes(raw)
    return name

APEX_BOOT_JS = _bundle_hashed_esm(BASE / "boot-secondary.mjs", "apex-boot")
APEX_RADIANCE_JS = _bundle_hashed_esm(BASE / "radiance.mjs", "apex-radiance")

# The optical visit and reader share one tree of Plato carriers.
# Inline its bundled cover executable so the first touch needs no import round trip,
# while secondary stage/paper/fallback code loads lazily from content-hashed modules.
subprocess.run([ESBUILD, str(BASE / "optical.mjs"),
    "--bundle", "--format=esm", "--platform=browser", "--target=es2022",
    "--minify", "--legal-comments=none",
    f"--define:__APEX_BOOT_URL__={json.dumps('./' + APEX_BOOT_JS)}",
    f"--define:__APEX_RADIANCE_URL__={json.dumps('./' + APEX_RADIANCE_JS)}",
    "--external:./apex-boot-*.mjs", "--external:./apex-radiance-*.mjs",
    "--outfile=" + str(W / "apex-optical-hero.mjs")],
    cwd=BASE, check=True)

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
        '<link rel="manifest" href="/manifest.webmanifest">',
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
    if current_id != "home":
        return HOME
    items = []
    for item in site["nav"]:
        cur = ' aria-current="page"' if item["id"] == current_id else ""
        primary = ' data-primary="true"' if item.get("primary") else ""
        items.append(f'<a href="{item["href"]}"{cur}{primary}>{item["label"]}</a>')
    return f"""<button type="button" class="aq-index-toggle" popovertarget="aq-index" aria-label="site index">
    <svg viewBox="0 0 32 32" width="27" height="27" aria-hidden="true"><path d="{GLYPH_PATH}" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
    <div id="aq-index" class="aq-index" popover>
      <button type="button" class="aq-index-toggle" popovertarget="aq-index" popovertargetaction="hide" aria-label="close">×</button>
      <nav aria-label="site index"><a class="home" href="https://aquariuslab.org/">{SITE_NAME}</a>{"".join(items)}
        <a href="https://aquariuslab.org/#paper">paper</a></nav>
    </div>"""


# Validate HTML paper edition & self-hosted KaTeX assets
katex_css = W / "katex" / "katex.min.css"
katex_fonts = sorted((W / "katex" / "fonts").glob("*.woff2")) if (W / "katex" / "fonts").is_dir() else []
if not katex_css.is_file() or len(katex_fonts) != 20:
    raise SystemExit(f"Expected katex.min.css + 20 WOFF2 fonts, found css={katex_css.is_file()} fonts={len(katex_fonts)}")
if (
    'data-eq-num="63"' not in paper_html
    or 'id="bib.bib99"' not in paper_html
    or 'data-thm="A26"' not in paper_html
    or 'Version 2.2.0' not in paper_html
):
    raise SystemExit("paper_fragment.html failed structural sanity check (missing eq 63, bib 99, A26, or Version 2.2.0)")


# The landing needs the fonts, navigation and glyph. Paper furniture,
# article grids and donation styles have no role on the first screen.
aq_launch_css = (aq_plate_css[:aq_plate_css.index("/* ===", aq_plate_css.index("* Navigation"))]
                 + aq_plate_css[aq_plate_css.index("/* Keep navigation"):])

# Include the colophon here. Loading all of aq-plate.css on the first
# swipe would replace the mobile landing height with 100svh.
colophon = aq_plate_css.index("* Home: colophon")
aq_launch_css += aq_plate_css[aq_plate_css.index(".pdf.aq-colophon", colophon):
                               aq_plate_css.index("/* ===", colophon)]

APEX_CSS = (BASE / "surface.css").read_text() + """
html,body{margin:0;padding:0;border:0;color:#ecf0f3;background:#000;overscroll-behavior:none}
.top{isolation:isolate;background:#000}
.top #aq-hero-canvas{
  display:block;position:absolute;inset:0;width:100%;height:100%;opacity:1;transform:none;
  mask-image:none;-webkit-mask-image:none;cursor:grab;touch-action:none;transition:none;
  clip-path:circle(min(52vw,35lvh) at 50% 41.4%);
}
.top #aq-hero-canvas:active{cursor:grabbing}
.top .aq-launch{
  position:absolute;z-index:2;inset-inline:0;inset-block-start:var(--origin,0px);
  display:flex;flex-direction:column;justify-content:flex-end;block-size:100svh;
  text-align:center;color:#f5f6f6;pointer-events:none;
}
.aq-launch h1{display:flex;align-items:baseline;justify-content:center;margin:0;font:normal clamp(32px,5.5vmin,64px)/1.1 BudMax,system-ui,sans-serif;letter-spacing:0}
.aq-launch h1 svg{align-self:center;margin:0 .05em;width:.9em;height:.9em;transform:translateY(.005em)}
.aq-launch .aq-lab-by{margin:6px 0 0;font:normal 12px/1.3 BudMax,monospace;letter-spacing:.06em;color:#8fa0b0;opacity:.72}
.aq-launch .aq-lab-by a{color:inherit;text-decoration:none;pointer-events:auto}
.aq-launch .aq-lab-by a:hover,.aq-launch .aq-lab-by a:focus-visible{color:#ffc386;text-decoration:underline;text-underline-offset:3px}
.aq-launch nav{display:flex;flex-wrap:wrap;justify-content:center;gap:0 clamp(16px,3.2vmin,44px);margin-top:clamp(8px,1.8vmin,20px);margin-bottom:max(4svh,env(safe-area-inset-bottom))}
.aq-launch nav a{font:normal clamp(16px,2.2vmin,25px)/1.2 BudMax,system-ui,sans-serif;
  display:flex;align-items:center;min-height:44px;color:#c4cfd6;text-decoration:none;pointer-events:auto}
.aq-launch nav a:hover,.aq-launch nav a:focus-visible{color:#ffc386}
@media(max-width:30rem){.aq-launch nav{gap:0 22px}.aq-launch nav::before{content:"";flex-basis:100%;order:1}.aq-launch nav a:nth-child(n+5){order:2;font-size:14px;color:#8e9aa3}}
#aq-reading{position:absolute;left:max(16px,calc(env(safe-area-inset-left) + 12px));top:calc(var(--origin,0px) + max(9px,env(safe-area-inset-top)) + 16px);font:13px/16px BudMax,monospace;letter-spacing:.04em;font-variant-numeric:tabular-nums;white-space:pre;color:#fff;text-shadow:0 0 1px #000e,0 0 1px #000e,0 0 5px #0008,0 1px 10px #0006;pointer-events:none}
@media(max-resolution:1.5dppx){#aq-reading{font-size:14px}}
/* Keep the original index reachable from the paper. The scene owns the
   entire surface while mounted. Only the reader clears the button. */
:root{--index-width:2.75rem;--index-edge:max(.25rem,env(safe-area-inset-right));--index-clear:calc(var(--index-edge) + var(--index-width) + .875rem)}
#aq-surface.top:not([data-world]){z-index:1}
.top > .aq-index-toggle{position:fixed;top:max(9px,env(safe-area-inset-top));right:var(--index-edge);width:var(--index-width)}
.top > .aq-index-toggle svg{width:1.5rem;height:1.5rem}
@media(prefers-color-scheme:light){.top > .aq-index-toggle{color:#798697}}
@media(max-width:54rem){#paper .aq-paper{padding-inline-end:var(--index-clear)}}
#pdf.aq-colophon{padding-inline-end:max(var(--index-clear),var(--aq-margin))}
#paper .aq-paper-sec:not(.aq-paper-front){content-visibility:auto;contain-intrinsic-block-size:auto 72rem}
#paper{position:relative;min-height:12em;background:var(--aq-bg)}
#paper>p{max-width:64ch;margin:0 auto;padding:3em 1em;font:18px/1.5 Newsreader,Georgia,serif}
@media (max-height:520px){
  .top .aq-launch h1{font-size:23px}
  .top .aq-launch nav{margin-top:0;margin-bottom:env(safe-area-inset-bottom)}
}
.pdf { position: relative; z-index: 2; }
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
.aq-colophon-legal {
  grid-column: 1 / -1;
  flex-basis: 100%;
  margin-top: 12px;
  padding-top: 14px;
  border-top: 1px solid var(--aq-rule-subtle);
  color: var(--aq-ink-muted);
  font: 11.5px/1.6 var(--aq-font-mono);
  letter-spacing: 0.03em;
}
.aq-colophon-legal a {
  min-height: 32px;
  color: var(--aq-ink-secondary);
  text-decoration: none;
}
.aq-colophon-legal a:hover { color: var(--aq-ink-strong); text-decoration: underline; }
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
  text-transform: lowercase;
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
  text-transform: lowercase;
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

# Keep the first screen self-contained. Preserve strings, including
# spaces inside font names and CSS content, while compacting rule whitespace.
def landing_css(*sources):
    def compact(match):
        string, comment, spacing = match.groups()
        if string is not None:
            return string
        return "" if comment is not None else spacing or " "

    tokens = r"""("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(/\*.*?\*/)|\s*([{};])\s*"""
    return re.sub(tokens, compact, "\n".join(sources), flags=re.S)


# Keep the first screen self-contained and under the 48 KB landing budget.
# Preserve 100% of parsed CSS rules and exact cascade order: @font-face rules
# (consumed by assemble.py) plus critical cover/surface styles stay inline,
# while non-critical shared/article/footer rules live in a content-hashed stylesheet.
FONT_FACE_RE = re.compile(r"@font-face\s*\{[^}]*\}")
_font_faces = list(dict.fromkeys(
    FONT_FACE_RE.findall(landing_css(shared_css)) + FONT_FACE_RE.findall(landing_css(aq_launch_css))
))
_shared_body_css = FONT_FACE_RE.sub("", shared_css)
_aq_launch_body_css = FONT_FACE_RE.sub("", aq_launch_css)
_apex_split = APEX_CSS.index("\n.pdf {")
_apex_cover_css = APEX_CSS[:_apex_split]
_apex_below_css = APEX_CSS[_apex_split:]

_apex_shell_css_text = landing_css(_shared_body_css, _aq_launch_body_css, _apex_below_css)
APEX_SHELL_CSS = f"apex-shell-{hashlib.sha256(_apex_shell_css_text.encode('utf-8')).hexdigest()[:12]}.css"
(W / APEX_SHELL_CSS).write_text(_apex_shell_css_text, encoding="utf-8")
_apex_inline_css_text = landing_css("\n".join(_font_faces), _apex_cover_css)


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
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"ScholarlyArticle","name":"aquarius: exact reading and writing in a closed circulation","author":{{"@type":"Person","name":"{AUTHOR}"}},"datePublished":"2026-11-27","dateModified":"2026-12-20","version":"2.2.2","identifier":"https://doi.org/10.5281/zenodo.24620018","url":"https://aquariuslab.org/","publisher":{{"@type":"Organization","name":"{SITE_NAME}","url":"https://aquariuslab.org/"}},"encoding":{{"@type":"MediaObject","contentUrl":"https://aquariuslab.org/aquarius.pdf","encodingFormat":"application/pdf"}}}}</script>
<link rel="preload" as="font" type="font/woff2" href="/fonts/budmax-058.woff2" crossorigin>
<link rel="stylesheet" href="/{APEX_SHELL_CSS}">
<link rel="modulepreload" href="/{APEX_BOOT_JS}">
<style>
{_apex_inline_css_text}
</style>
</head>
<body>
<a class="aq-skip" href="#paper">skip to paper</a>
<section class="top" id="aq-surface" aria-label="{SITE_NAME}">
<canvas id="aq-hero-canvas" aria-label="twelve coupled modes of the aquarius circulation. drag to turn, tap to send a pulse."></canvas>
<div id="aq-reading" aria-live="off"></div>
{render_bar(current_id="home", overlay=True)}
<div class="aq-launch">
<h1 aria-label="{SITE_NAME}">aquarius<svg viewBox="0 0 32 32" aria-hidden="true"><path d="{GLYPH_PATH}" fill="none" stroke="currentColor" stroke-width="2.35"/></svg>lab</h1>
<p class="aq-lab-by"><a href="https://colony.technology/">a colony.technology lab</a></p>
<nav aria-label="open">
  <a href="https://water.aquariuslab.org/">water</a>
  <a href="https://brot.aquariuslab.org/">brot</a>
  <a href="https://beach.aquariuslab.org/">beach</a>
  <a href="https://fluid.aquariuslab.org/">fluid</a>
  <a href="https://research.aquariuslab.org/">research</a>
  <a href="https://donate.aquariuslab.org/">donate</a>
</nav>
</div>
</section>
{HOME}
<main id="paper" class="paper" tabindex="-1" data-paper-src="/paper-body.html">
  <p><a href="/paper-body.html">paper 2.2.2</a> · <a href="/aquarius.pdf?v=222">aquarius.pdf</a></p>
</main>

<footer id="pdf" class="pdf aq-colophon">
  <div class="aq-colophon-col"><a href="/aquarius.pdf?v=222">aquarius.pdf</a><a href="/plato.pdf">plato.pdf (v3.3.0)</a><a href="https://doi.org/10.5281/zenodo.24620018">paper 2.2.2 · doi 10.5281/zenodo.24620018</a><a href="https://doi.org/10.5281/zenodo.25165508">plato 3.3.0 · doi 10.5281/zenodo.25165508</a></div>
  <div class="aq-colophon-col"><a href="https://git.colony.technology/demos">git/demos</a><a href="https://git.colony.technology/leanonme">git/leanonme</a><a href="https://git.aquariuslab.org/aquariuslab">git/aquariuslab</a><a href="https://git.colony.technology/colonytech">git/colonytech</a></div>
  <div class="aq-colophon-col"><a href="mailto:lmtlssss@colony.technology">lmtlssss@colony.technology</a><a href="/install.sh">curl -fsSL https://aquariuslab.org/install.sh | sh</a></div>
  <div class="aq-colophon-legal">© 2027 aquarius♒︎lab · a <a href="https://colony.technology/">colony.technology</a> lab · <a href="https://privacy.aquariuslab.org/">privacy</a> · <a href="https://terms.aquariuslab.org/">terms</a> · <a href="https://donate.aquariuslab.org/">donate</a></div>
</footer>
<script type="module">{(W / "apex-optical-hero.mjs").read_text(encoding="utf-8")}</script>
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
    <span>© 2027 {render_brand_mark()} · a <a href="https://colony.technology/">colony.technology</a> lab</span>
    <span class="aq-footer-links">
      <a href="https://donate.aquariuslab.org/">donate</a>
      <a href="https://terms.aquariuslab.org/">terms</a>
      <a href="https://privacy.aquariuslab.org/">privacy</a>
    </span>
  </footer>
</main>
</body>
</html>
"""

RESEARCH_CSS = """
.rq-nav {
  margin: 28px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  font: 12px/1.6 var(--aq-font-mono);
  letter-spacing: 0.03em;
}
.rq-nav a {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  color: var(--aq-ink-muted);
  text-decoration: none;
  transition: color 140ms var(--aq-ease);
}
.rq-nav a:hover,
.rq-nav a:focus-visible {
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.rq-section {
  margin-top: 64px;
  scroll-margin-top: 32px;
}
.rq-cat-title {
  margin: 0;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--aq-rule);
  color: var(--aq-ink-muted);
  font: 400 12px/1.4 var(--aq-font-mono);
  letter-spacing: 0.06em;
  text-transform: lowercase;
}
.rq-cat-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.rq-row {
  display: grid;
  grid-template-columns: 108px minmax(0, 1fr);
  gap: 6px 32px;
  align-items: baseline;
  padding: 20px 0;
  border-bottom: 1px solid var(--aq-rule-subtle);
}
.rq-row:last-child {
  border-bottom-color: var(--aq-rule);
}
.rq-row-date {
  color: var(--aq-ink-muted);
  font: 12px/1.6 var(--aq-font-mono);
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.rq-row-body {
  min-width: 0;
}
.rq-row-title {
  margin: 0;
  font: 400 18.5px/1.38 var(--aq-font-serif);
  letter-spacing: -0.005em;
  color: var(--aq-ink-strong);
}
.rq-row-title a {
  color: inherit;
  text-decoration: none;
  transition: color 140ms var(--aq-ease);
}
.rq-row-title a:hover,
.rq-row-title a:focus-visible {
  text-decoration: underline;
  text-decoration-color: var(--aq-rule-strong);
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
}
.rq-row-meta {
  margin-top: 7px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 16px;
  color: var(--aq-ink-muted);
  font: 12px/1.5 var(--aq-font-mono);
  letter-spacing: 0.02em;
}
.rq-row-meta a {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  color: var(--aq-ink-secondary);
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: color 140ms var(--aq-ease);
}
.rq-row-meta a:hover,
.rq-row-meta a:focus-visible {
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
}
.rq-row-tag {
  color: var(--aq-ink-muted);
}
@media (max-width: 640px) {
  .rq-section {
    margin-top: 48px;
  }
  .rq-row {
    grid-template-columns: 1fr;
    gap: 4px;
    padding: 18px 0;
  }
  .rq-row-title {
    font-size: 17.5px;
  }
  .rq-row-meta a {
    min-height: 40px;
  }
}
"""


def _research_item_links(item: dict) -> list[tuple[str, str]]:
    links: list[tuple[str, str]] = []
    seen: set[str] = set()

    def add(label: str, href: str | None) -> None:
        if not href or href in seen:
            return
        seen.add(href)
        links.append((label, href))

    if item.get("pdf_url"):
        add(item.get("pdf_label") or "pdf", item["pdf_url"])
    if item.get("datatracker_url"):
        add("datatracker", item["datatracker_url"])
    if item.get("txt_url"):
        add("txt", item["txt_url"])
    if item.get("doi"):
        add(f"doi {item['doi']}", f"https://doi.org/{item['doi']}")
    if item.get("repo_url"):
        add("source", item["repo_url"])
    return links


def render_research_catalogue(data: dict) -> tuple[str, str]:
    categories = data.get("categories") or []
    receipts = data.get("receipts") or []

    nav_links = [
        f'<a href="#cat-{html.escape(c["id"], quote=True)}">{html.escape(c["title"])}</a>'
        for c in categories
    ]
    if receipts:
        nav_links.append('<a href="#cat-receipts">hardware proofs &amp; benchmark receipts</a>')
    nav_html = f'  <nav class="rq-nav" aria-label="catalogue sections">\n    ' + "\n    ".join(nav_links) + "\n  </nav>"

    sections_html: list[str] = []
    for cat in categories:
        cid = html.escape(cat["id"], quote=True)
        ctitle = html.escape(cat["title"])
        rows: list[str] = []
        for item in cat.get("items") or []:
            slug = html.escape(item["slug"], quote=True)
            title = html.escape(item["title"])
            date = html.escape(item["date"])
            reader_href = item.get("reader_url") or f"https://research.aquariuslab.org/{item['slug']}/"
            if reader_href.startswith("https://research.aquariuslab.org/"):
                reader_href = "/" + reader_href.removeprefix("https://research.aquariuslab.org/")

            meta_bits: list[str] = []
            if item.get("spec_id"):
                meta_bits.append(f'<span class="rq-row-tag">{html.escape(item["spec_id"])}</span>')
            elif item.get("version"):
                meta_bits.append(f'<span class="rq-row-tag">v{html.escape(item["version"])}</span>')
            for lbl, href in _research_item_links(item):
                meta_bits.append(f'<a href="{html.escape(href, quote=True)}">{html.escape(lbl)}</a>')

            meta_html = f'\n          <div class="rq-row-meta">{"".join(meta_bits)}</div>' if meta_bits else ""
            rows.append(
                f"""      <li class="rq-row" id="{slug}">
        <time class="rq-row-date" datetime="{date}">{date}</time>
        <div class="rq-row-body">
          <h3 class="rq-row-title"><a href="{html.escape(reader_href, quote=True)}">{title}</a></h3>{meta_html}
        </div>
      </li>"""
            )
        sections_html.append(
            f"""  <section class="rq-section" id="cat-{cid}" aria-labelledby="cat-h-{cid}">
    <h2 class="rq-cat-title" id="cat-h-{cid}">{ctitle}</h2>
    <ol class="rq-cat-list">
{chr(10).join(rows)}
    </ol>
  </section>"""
        )

    if receipts:
        r_rows: list[str] = []
        for rec in receipts:
            rid = html.escape(rec["id"], quote=True)
            title = html.escape(rec["title"])
            date = html.escape(rec["date"])
            href = html.escape(rec["href"], quote=True)
            links_html = "".join(
                f'<a href="{html.escape(lk["href"], quote=True)}">{html.escape(lk["label"])}</a>'
                for lk in rec.get("links") or []
            )
            r_rows.append(
                f"""      <li class="rq-row" id="{rid}">
        <time class="rq-row-date" datetime="{date}">{date}</time>
        <div class="rq-row-body">
          <h3 class="rq-row-title"><a href="{href}">{title}</a></h3>
          <div class="rq-row-meta">{links_html}</div>
        </div>
      </li>"""
            )
        sections_html.append(
            f"""  <section class="rq-section" id="cat-receipts" aria-labelledby="cat-h-receipts">
    <h2 class="rq-cat-title" id="cat-h-receipts">hardware proofs &amp; benchmark receipts</h2>
    <ol class="rq-cat-list">
{chr(10).join(r_rows)}
    </ol>
  </section>"""
        )

    return nav_html, "\n".join(sections_html)


PAPER_READER_CSS = """
.aq-paper-kicker a {
  color: var(--aq-ink-muted);
  text-decoration: none;
  transition: color 140ms var(--aq-ease);
}
.aq-paper-kicker a:hover,
.aq-paper-kicker a:focus-visible {
  color: var(--aq-ink-strong);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.aq-paper-meta-links {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 16px;
  color: var(--aq-ink-muted);
  font: 12px/1.5 var(--aq-font-mono);
  letter-spacing: 0.02em;
}
.aq-paper-meta-links a {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  color: var(--aq-ink-secondary);
  text-decoration: underline;
  text-decoration-color: var(--aq-rule-strong);
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
}
.aq-paper-meta-links a:hover,
.aq-paper-meta-links a:focus-visible {
  color: var(--aq-ink-strong);
  text-decoration-color: var(--aq-ink-strong);
}
.aq-toc-list span {
  display: flex;
  align-items: center;
  min-height: 34px;
  padding: 3px 0;
  color: var(--aq-ink-secondary);
  font: 13px/1.4 var(--aq-font-mono);
}
"""


def render_research_papers(out_dir: Path) -> int:
    papers_src = BASE / "papers"
    if not papers_src.is_dir():
        return 0
    papers_out = out_dir / "papers"
    if papers_out.exists():
        import shutil as _sh
        _sh.rmtree(papers_out)
    count = 0
    for cat in research.get("categories") or []:
        for item in cat.get("items") or []:
            slug = item["slug"]
            frag_path = papers_src / f"{slug}.html"
            if not frag_path.is_file():
                continue
            frag_html = frag_path.read_text(encoding="utf-8")
            title_raw = item["title"]
            page_title = f"{title_raw} / research / {SITE_NAME}"
            canonical = f"https://research.aquariuslab.org/{slug}/"
            date_str = item["date"]
            meta_bits = [f'<time datetime="{html.escape(date_str, quote=True)}">{html.escape(date_str)}</time>']
            if item.get("spec_id"):
                meta_bits.append(html.escape(item["spec_id"]))
            elif item.get("version"):
                meta_bits.append(f"version {html.escape(item['version'])}")
            if item.get("pages"):
                meta_bits.append(f"{item['pages']} pp.")

            action_links = "".join(
                f'<a href="{html.escape(href, quote=True)}">{html.escape(lbl)}</a>'
                for lbl, href in _research_item_links(item)
            )
            desc = f"{title_raw} ({date_str})."

            page_html = f"""<!doctype html>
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
<title>{html.escape(page_title)}</title>
<meta name="description" content="{html.escape(desc, quote=True)}">
<link rel="canonical" href="{html.escape(canonical, quote=True)}">
{render_icons()}
<meta property="og:type" content="article">
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:title" content="{html.escape(page_title, quote=True)}">
<meta property="og:description" content="{html.escape(desc, quote=True)}">
<meta property="og:url" content="{html.escape(canonical, quote=True)}">
<meta property="og:image" content="{html.escape(RESEARCH_IMAGE, quote=True)}">
<meta property="og:image:width" content="{OG_W}">
<meta property="og:image:height" content="{OG_H}">
<meta property="og:image:type" content="{OG_MIME}">
<meta property="og:image:alt" content="{html.escape(RESEARCH_ALT, quote=True)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{html.escape(page_title, quote=True)}">
<meta name="twitter:description" content="{html.escape(desc, quote=True)}">
<meta name="twitter:image" content="{html.escape(RESEARCH_IMAGE, quote=True)}">
<meta name="twitter:image:alt" content="{html.escape(RESEARCH_ALT, quote=True)}">
<link rel="stylesheet" href="/katex/katex.min.css">
<link rel="stylesheet" href="/aquarius.css">
<link rel="stylesheet" href="/paper.css">
<link rel="stylesheet" href="/aq-plate.css">
<style>{PAPER_READER_CSS}</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#paper">skip to document</a>
{HOME}
<main id="paper" class="paper" tabindex="-1">
<article class="aq-paper">
  <header class="aq-paper-header">
    <p class="aq-paper-kicker"><a href="https://research.aquariuslab.org/">← research</a></p>
    <h1 class="aq-paper-title">{html.escape(title_raw)}</h1>
    <p class="aq-paper-meta">{' <span class="aq-meta-sep">·</span> '.join(meta_bits)}</p>
    {f'<div class="aq-paper-meta-links">{action_links}</div>' if action_links else ''}
  </header>
{frag_html}
  <footer class="aq-footer">
    <span>© 2027 {render_brand_mark()} · a <a href="https://colony.technology/">colony.technology</a> lab</span>
    <span class="aq-footer-links">
      <a href="https://research.aquariuslab.org/">research</a>
      <a href="https://donate.aquariuslab.org/">donate</a>
      <a href="https://terms.aquariuslab.org/">terms</a>
      <a href="https://privacy.aquariuslab.org/">privacy</a>
    </span>
  </footer>
</article>
</main>
</body>
</html>
"""
            dest_dir = papers_out / slug
            dest_dir.mkdir(parents=True, exist_ok=True)
            (dest_dir / "index.html").write_text(page_html, encoding="utf-8")
            count += 1
    return count


research_entries = research["entries"]
research_updated = html.escape(research["updated"])
research_page = research["page"]
research_nav_html, research_sections_html = render_research_catalogue(research)
catalogue_items = [it for c in (research.get("categories") or []) for it in (c.get("items") or [])]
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
        "numberOfItems": len(catalogue_items),
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": idx + 1,
                "name": it["title"],
                "url": it.get("reader_url") or RESEARCH_URL,
            }
            for idx, it in enumerate(catalogue_items)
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
{aq_plate_css}
{RESEARCH_CSS}
</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#main">skip to research catalogue</a>
{render_bar(current_id="research", overlay=False)}
<main id="main" class="aq-sheet" tabindex="-1">
  <header>
    <h1 class="aq-title">{html.escape(research_page["title"])}</h1>
    <p class="aq-lede">{html.escape(research_page["lede"])}</p>
{research_nav_html}
  </header>
{research_sections_html}
  <footer class="aq-footer">
    <span>© 2027 {render_brand_mark()} · a <a href="https://colony.technology/">colony.technology</a> lab · updated {research_updated}</span>
    <span class="aq-footer-links">
      <a href="https://git.colony.technology/demos">git/demos</a>
      <a href="https://git.colony.technology/leanonme">git/leanonme</a>
      <a href="https://git.aquariuslab.org/aquariuslab">git/aquariuslab</a>
      <a href="https://git.colony.technology/colonytech">git/colonytech</a>
      <a href="/research.json">research.json</a>
      <a href="/llms.txt">llms.txt</a>
      <a href="/plato.pdf">plato.pdf</a>
      <a href="{html.escape(paper_pdf_href, quote=True)}">aquarius.pdf</a>
      <a href="mailto:lmtlssss@colony.technology">lmtlssss@colony.technology</a>
      <a href="https://donate.aquariuslab.org/">donate</a>
      <a href="https://terms.aquariuslab.org/">terms</a>
      <a href="https://privacy.aquariuslab.org/">privacy</a>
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
    <span>© 2027 {render_brand_mark()} · a <a href="https://colony.technology/">colony.technology</a> lab</span>
    <span class="aq-footer-links">
      <a href="https://donate.aquariuslab.org/">donate</a>
      <a href="https://terms.aquariuslab.org/">terms</a>
      <a href="https://privacy.aquariuslab.org/">privacy</a>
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
            '<svg class="aq-blog-svg" viewBox="-220 -220 440 440" role="img" aria-label="plate i: polar view of concentric softerspace shells">',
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
            "plate i. polar view of concentric softerspace shells, u(32) harmonic standing waves, and twelve equatorial nodes around the quiet central rcu axis.",
        )

    if key == "3":
        R = 136.0
        centers = [(R * _m.cos(_m.radians(90 - k * 30)), -R * _m.sin(_m.radians(90 - k * 30))) for k in range(12)]
        parts = [
            '<svg class="aq-blog-svg" viewBox="-215 -215 430 430" role="img" aria-label="plate ii: the twelve-vessel aquarius closed circulation ring">',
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
        parts.append('<text x="0" y="3.5" text-anchor="middle" fill="currentColor" stroke="none" font-family="ui-monospace, monospace" font-size="9" letter-spacing="1.4" opacity="0.82">sophia</text>')
        parts.append('</g></svg>')
        return (
            "".join(parts),
            "plate ii. the twelve-vessel aquarius closed circulation ring coupled along bilateral distance-1 bridges and odd-harmonic chords around sophia.",
        )

    if key == "5":
        R, H = 180.0, 112.0
        parts = [
            '<svg class="aq-blog-svg" viewBox="-250 -150 500 300" role="img" aria-label="plate iii: equatorial horizon of sophia">',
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
            "plate iii. equatorial elevation of the cup and the read-write horizon of sophia: closed streamlines psi(u,w)=u(1-u-w^2) and the 160 b hwm1-oracle boundary.",
        )

    # Plate IV: Analytical thick-walled glass cutaway & Snell caustic raycast
    parts = [
        '<svg class="aq-blog-svg" viewBox="-250 -215 500 265" role="img" aria-label="plate iv: analytical thick-walled glass vessel and snell refraction">',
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
        "plate iv. homologation cutaway of the analytical thick-walled glass vessel, capillary meniscus, and snell refraction projecting a caustic focus onto the table (y=0).",
    )


def _render_jolt_vector_plate(key: str) -> tuple[str, str]:
    import math as _m

    def n(v: float) -> str:
        return f"{v:.1f}"

    mono = 'font-family="ui-monospace, monospace"'
    serif = "font-family=\"'Iowan Old Style', 'New York', Georgia, serif\""

    if key == "2":
        # Plate I: the four theses as one closed loop around the sealed .jolt generator
        R = 150.0
        st = {"I": -90.0, "II": 0.0, "III": 90.0, "IV": 180.0}
        pos = {k: (R * _m.cos(_m.radians(a)), R * _m.sin(_m.radians(a))) for k, a in st.items()}
        parts = [
            '<svg class="aq-blog-svg" viewBox="-232 -226 464 452" role="img" aria-label="plate i: the four theses of jolt as one closed loop">',
            _svg_hand_filter("jhand1"),
            '<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">',
            f'<circle cx="0" cy="0" r="{n(R)}" stroke-width="0.45" opacity="0.22"/>',
            '<circle cx="0" cy="0" r="186" stroke-width="0.45" opacity="0.16"/>',
        ]
        for k in range(72):
            a = _m.radians(k * 5)
            r1 = 160 if k % 18 == 0 else (156 if k % 3 == 0 else 153.5)
            parts.append(f'<line x1="{n(R*_m.cos(a))}" y1="{n(R*_m.sin(a))}" x2="{n(r1*_m.cos(a))}" y2="{n(r1*_m.sin(a))}" stroke-width="0.45" opacity="0.26"/>')
        # spokes to the generator
        for k, (x, y) in pos.items():
            parts.append(f'<line x1="{n(0.2*x)}" y1="{n(0.2*y)}" x2="{n(0.74*x)}" y2="{n(0.74*y)}" stroke-width="0.45" opacity="0.24" stroke-dasharray="3 4"/>')
        # clockwise dataflow arcs I -> II -> III -> IV -> I with drafted arrowheads
        gap = 17.0
        for a0 in (-90.0, 0.0, 90.0, 180.0):
            s, e = _m.radians(a0 + gap), _m.radians(a0 + 90.0 - gap)
            x0, y0 = R * _m.cos(s), R * _m.sin(s)
            x1, y1 = R * _m.cos(e), R * _m.sin(e)
            parts.append(f'<path d="M{n(x0)},{n(y0)} A{n(R)},{n(R)} 0 0 1 {n(x1)},{n(y1)}" stroke-width="1.05" opacity="0.74" filter="url(#jhand1)"/>')
            tx, ty = -_m.sin(e), _m.cos(e)          # tangent (clockwise)
            nx, ny = _m.cos(e), _m.sin(e)            # outward normal
            for side in (1, -1):
                hx = x1 - 8.5 * tx + side * 4.2 * nx
                hy = y1 - 8.5 * ty + side * 4.2 * ny
                parts.append(f'<line x1="{n(x1)}" y1="{n(y1)}" x2="{n(hx)}" y2="{n(hy)}" stroke-width="1.0" opacity="0.8"/>')
        # stations
        for k, (x, y) in pos.items():
            parts.append(f'<circle cx="{n(x)}" cy="{n(y)}" r="36" fill="var(--aq-bg, #ffffff)" stroke-width="1.05" opacity="0.92" filter="url(#jhand1)"/>')
            parts.append(f'<circle cx="{n(x)}" cy="{n(y)}" r="30" stroke-width="0.45" opacity="0.3"/>')
        # I: byte-addressable tensor plane (rows of byte cells, one range read)
        x, y = pos["I"]
        for row in range(3):
            for col in range(5):
                parts.append(f'<rect x="{n(x-20+col*8)}" y="{n(y-11+row*8)}" width="7" height="6" stroke-width="0.55" opacity="0.5"/>')
        parts.append(f'<rect x="{n(x-12.5)}" y="{n(y-3.5)}" width="22" height="7" stroke-width="1.05" opacity="0.92"/>')
        parts.append(f'<line x1="{n(x-12)}" y1="{n(y+16)}" x2="{n(x+9)}" y2="{n(y+16)}" stroke-width="0.7" opacity="0.7"/>')
        parts.append(f'<line x1="{n(x-12)}" y1="{n(y+13)}" x2="{n(x-12)}" y2="{n(y+19)}" stroke-width="0.7" opacity="0.7"/>')
        parts.append(f'<line x1="{n(x+9)}" y1="{n(y+13)}" x2="{n(x+9)}" y2="{n(y+19)}" stroke-width="0.7" opacity="0.7"/>')
        # II: bounded cavity with two hydration slots
        x, y = pos["II"]
        parts.append(f'<rect x="{n(x-21)}" y="{n(y-14)}" width="42" height="28" rx="5" stroke-width="1.0" opacity="0.9"/>')
        parts.append(f'<rect x="{n(x-17)}" y="{n(y-10)}" width="34" height="20" rx="2.5" stroke-width="0.5" opacity="0.5"/>')
        parts.append(f'<line x1="{n(x)}" y1="{n(y-10)}" x2="{n(x)}" y2="{n(y+10)}" stroke-width="0.6" opacity="0.6"/>')
        parts.append(f'<circle cx="{n(x-8.5)}" cy="{n(y)}" r="2" fill="currentColor" stroke="none" opacity="0.85"/>')
        parts.append(f'<circle cx="{n(x+8.5)}" cy="{n(y)}" r="2" stroke-width="0.7" opacity="0.7"/>')
        # III: phase circle expanding into a waveform
        x, y = pos["III"]
        parts.append(f'<circle cx="{n(x-13)}" cy="{n(y)}" r="9" stroke-width="0.8" opacity="0.85"/>')
        th = _m.radians(50)
        parts.append(f'<line x1="{n(x-13)}" y1="{n(y)}" x2="{n(x-13+9*_m.cos(th))}" y2="{n(y-9*_m.sin(th))}" stroke-width="0.9" opacity="0.9"/>')
        wave = " ".join(f"{n(x-2+s*0.75)},{n(y-9*_m.sin(th + s*0.75/7.0))}" for s in range(33))
        parts.append(f'<polyline points="{wave}" stroke-width="0.85" opacity="0.85"/>')
        # IV: Hilbert locality curve (order 2)
        x, y = pos["IV"]
        hil = [(0, 0), (0, 1), (1, 1), (1, 0), (2, 0), (3, 0), (3, 1), (2, 1), (2, 2), (3, 2), (3, 3), (2, 3), (1, 3), (1, 2), (0, 2), (0, 3)]
        pts = " ".join(f"{n(x-15+hx*10)},{n(y+15-hy*10)}" for hx, hy in hil)
        parts.append(f'<polyline points="{pts}" stroke-width="0.95" opacity="0.88"/>')
        # roman numerals
        for k, (x, y) in pos.items():
            ux, uy = (x / R, y / R)
            parts.append(f'<text x="{n(x + ux*54)}" y="{n(y + uy*54 + 4.5)}" text-anchor="middle" fill="currentColor" stroke="none" {serif} font-size="14" opacity="0.82">{k}</text>')
        # the sealed .jolt generator at the centre
        hexo = " ".join(f"{n(24*_m.cos(_m.radians(60*i+30)))},{n(24*_m.sin(_m.radians(60*i+30)))}" for i in range(6))
        hexi = " ".join(f"{n(17.5*_m.cos(_m.radians(60*i+30)))},{n(17.5*_m.sin(_m.radians(60*i+30)))}" for i in range(6))
        parts.append(f'<polygon points="{hexo}" fill="var(--aq-bg, #ffffff)" stroke-width="1.1" opacity="0.92" filter="url(#jhand1)"/>')
        parts.append(f'<polygon points="{hexi}" stroke-width="0.5" opacity="0.45"/>')
        parts.append(f'<text x="0" y="3.2" text-anchor="middle" fill="currentColor" stroke="none" {mono} font-size="8.5" letter-spacing="0.8" opacity="0.85">.jolt</text>')
        parts.append('</g></svg>')
        return (
            "".join(parts),
            "plate i. the four theses as one closed loop: i storage as a byte-addressable tensor plane, ii one bounded pass h cavity, iii trigonometric weight expansion, iv the petabit manifold and its harness, closing on the sealed offline .jolt generator.",
        )

    if key == "4":
        # Plate II: the bounded PassHArena and its four statically sized pools
        X0, X1, Y0, Y1, WALL = -196.0, 196.0, -118.0, 118.0, 7.0
        ix0, ix1, iy0, iy1 = X0 + WALL, X1 - WALL, Y0 + WALL, Y1 - WALL
        parts = [
            '<svg class="aq-blog-svg" viewBox="-250 -150 500 300" role="img" aria-label="plate ii: the bounded pass h cavity and its four pools">',
            _svg_hand_filter("jhand2"),
            '<defs><pattern id="jhatch2" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            '<line x1="0" y1="0" x2="0" y2="4.6" stroke="currentColor" stroke-width="0.55" opacity="0.42"/></pattern></defs>',
            '<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">',
            f'<path d="M{n(X0)},{n(Y0)} H{n(X1)} V{n(Y1)} H{n(X0)} Z M{n(ix0)},{n(iy0)} V{n(iy1)} H{n(ix1)} V{n(iy0)} Z" fill="url(#jhatch2)" fill-rule="evenodd" stroke="none"/>',
            f'<rect x="{n(X0)}" y="{n(Y0)}" width="{n(X1-X0)}" height="{n(Y1-Y0)}" stroke-width="1.15" opacity="0.88" filter="url(#jhand2)"/>',
            f'<rect x="{n(ix0)}" y="{n(iy0)}" width="{n(ix1-ix0)}" height="{n(iy1-iy0)}" stroke-width="0.65" opacity="0.55"/>',
            '<line x1="-240" y1="0" x2="-206" y2="0" stroke-width="0.45" opacity="0.22" stroke-dasharray="12 4 2 4"/>',
            '<line x1="206" y1="0" x2="240" y2="0" stroke-width="0.45" opacity="0.22" stroke-dasharray="12 4 2 4"/>',
        ]
        # pool partitions (drafted as interior walls)
        p1b, p2b, p3b = -64.0, 34.0, 74.0
        for yy in (p1b, p2b, p3b):
            parts.append(f'<line x1="{n(ix0)}" y1="{n(yy)}" x2="{n(ix1)}" y2="{n(yy)}" stroke-width="0.65" opacity="0.55"/>')
        parts.append(f'<line x1="0" y1="{n(p1b)}" x2="0" y2="{n(p2b)}" stroke-width="0.65" opacity="0.55"/>')
        # pool 1: pinned backbone slab (norms, routers, shared trunks) as a resident register strip
        for k in range(22):
            xx = ix0 + 22 + k * 15.2
            parts.append(f'<rect x="{n(xx)}" y="-96" width="9" height="16" stroke-width="0.55" opacity="{0.62 if k % 4 == 0 else 0.34}"/>')
        # pool 2a: active slot (encode -> matvec) and pool 2b: async prefetch (dashed)
        for r_ in range(4):
            for c_ in range(6):
                parts.append(f'<circle cx="{n(-150+c_*13)}" cy="{n(-34+r_*13)}" r="2.1" fill="currentColor" stroke="none" opacity="0.72"/>')
        parts.append('<path d="M -64,-34 L -44,-15 L -64,4" stroke-width="0.85" opacity="0.75"/>')
        parts.append('<line x1="-44" y1="-15" x2="-22" y2="-15" stroke-width="0.85" opacity="0.75"/>')
        parts.append('<circle cx="-16" cy="-15" r="4.2" stroke-width="0.85" opacity="0.8"/>')
        for r_ in range(4):
            for c_ in range(6):
                parts.append(f'<circle cx="{n(40+c_*13)}" cy="{n(-34+r_*13)}" r="2.1" stroke-width="0.6" opacity="0.5"/>')
        parts.append(f'<rect x="28" y="-46" width="88" height="62" rx="3" stroke-width="0.55" opacity="0.4" stroke-dasharray="3 3"/>')
        # {1,1,1,1} XOR vacuum involution: the finished slot unwinds to vacuum and is reused (circular arrow)
        ra, cxr, cyr = 7.5, -34.0, 18.0
        a0, a1 = _m.radians(-60), _m.radians(225)
        parts.append(f'<path d="M{n(cxr+ra*_m.cos(a0))},{n(cyr+ra*_m.sin(a0))} A{n(ra)},{n(ra)} 0 1 1 {n(cxr+ra*_m.cos(a1))},{n(cyr+ra*_m.sin(a1))}" stroke-width="0.8" opacity="0.78"/>')
        ex, ey = cxr + ra * _m.cos(a1), cyr + ra * _m.sin(a1)
        tx, ty = -_m.sin(a1), _m.cos(a1)
        rx_, ry_ = _m.cos(a1), _m.sin(a1)
        for side in (1, -1):
            parts.append(f'<line x1="{n(ex)}" y1="{n(ey)}" x2="{n(ex-4.4*tx+side*2.6*rx_)}" y2="{n(ey-4.4*ty+side*2.6*ry_)}" stroke-width="0.8" opacity="0.78"/>')
        for yy, d in ((-6.0, -1), (4.0, 1)):
            x_tip = 9.0 * d
            parts.append(f'<line x1="{n(-x_tip)}" y1="{n(yy)}" x2="{n(x_tip)}" y2="{n(yy)}" stroke-width="0.7" opacity="0.7"/>')
            parts.append(f'<line x1="{n(x_tip)}" y1="{n(yy)}" x2="{n(x_tip-3.6*d)}" y2="{n(yy-2.4)}" stroke-width="0.7" opacity="0.7"/>')
            parts.append(f'<line x1="{n(x_tip)}" y1="{n(yy)}" x2="{n(x_tip-3.6*d)}" y2="{n(yy+2.4)}" stroke-width="0.7" opacity="0.7"/>')
        # pool 3: catalytic N2 paged KV sub-cavities
        for k in range(18):
            xx = ix0 + 22 + k * 18.6
            parts.append(f'<rect x="{n(xx)}" y="44" width="13" height="20" rx="1.5" stroke-width="0.55" opacity="{0.6 if k < 11 else 0.3}"/>')
            if k < 11:
                parts.append(f'<line x1="{n(xx+3)}" y1="50" x2="{n(xx+10)}" y2="50" stroke-width="0.45" opacity="0.45"/>')
        # pool 4: Pass-2 Prism cache (sealed hexagonal prisms) + on-cavity sampler
        for k in range(7):
            cx = -150 + k * 26
            hx = " ".join(f"{n(cx+8*_m.cos(_m.radians(60*i)))},{n(92+8*_m.sin(_m.radians(60*i)))}" for i in range(6))
            parts.append(f'<polygon points="{hx}" stroke-width="0.6" opacity="0.62"/>')
        parts.append('<path d="M 70,82 L 92,92 L 70,102 Z" stroke-width="0.8" opacity="0.8"/>')
        parts.append('<line x1="92" y1="92" x2="150" y2="92" stroke-width="0.8" opacity="0.75"/>')
        parts.append('<rect x="150" y="86" width="20" height="12" stroke-width="0.9" opacity="0.88"/>')
        parts.append(f'<line x1="170" y1="92" x2="{n(ix1)}" y2="92" stroke-width="0.8" opacity="0.7"/>')
        # storage range reads entering, one 4 B token id leaving
        for k, yy in enumerate((-40.0, -28.0, -16.0)):
            parts.append(f'<line x1="-244" y1="{n(yy)}" x2="{n(X0-4)}" y2="{n(yy)}" stroke-width="0.6" opacity="0.5" stroke-dasharray="4 3"/>')
        parts.append(f'<line x1="{n(X1+4)}" y1="92" x2="240" y2="92" stroke-width="0.9" opacity="0.82"/>')
        parts.append('<line x1="240" y1="92" x2="233" y2="88.5" stroke-width="0.9" opacity="0.82"/>')
        parts.append('<line x1="240" y1="92" x2="233" y2="95.5" stroke-width="0.9" opacity="0.82"/>')
        # pool numbers (drafting callouts)
        for label, lx, ly in (("1", -180, -86), ("2a", -180, -50), ("2b", 10, -50), ("3", -180, 56), ("4", -180, 96)):
            parts.append(f'<text x="{lx}" y="{ly}" fill="currentColor" stroke="none" {mono} font-size="9" letter-spacing="0.6" opacity="0.7">{label}</text>')
        parts.append(f'<text x="220" y="112" text-anchor="middle" fill="currentColor" stroke="none" {mono} font-size="8.5" letter-spacing="0.6" opacity="0.72">4 B</text>')
        parts.append('</g></svg>')
        return (
            "".join(parts),
            "plate ii. the bounded pass h cavity (passharena, 128 mb on phones to 2+ gb on laptops) in section: 1 pinned backbone slab, 2a/2b two-slot hydration arena cleared by {1,1,1,1} xor vacuum involution, 3 catalytic n2 paged kv sub-cavities, 4 pass-2 prism cache and on-cavity sampler emitting a 4 b token id.",
        )

    if key == "5":
        # Plate III: W = Q(theta) T R(phi)^T as Givens ladders around a shared spectral trunk
        lanes = [-70.0 + 20.0 * k for k in range(8)]
        parts = [
            '<svg class="aq-blog-svg" viewBox="-250 -128 500 256" role="img" aria-label="plate iii: trigonometric weight expansion through givens rotations and a shared spectral trunk">',
            _svg_hand_filter("jhand3"),
            '<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">',
        ]
        for yy in lanes:
            parts.append(f'<line x1="-236" y1="{n(yy)}" x2="236" y2="{n(yy)}" stroke-width="0.5" opacity="0.32"/>')
            parts.append(f'<circle cx="-236" cy="{n(yy)}" r="1.8" fill="currentColor" stroke="none" opacity="0.7"/>')
            parts.append(f'<circle cx="236" cy="{n(yy)}" r="1.8" fill="currentColor" stroke="none" opacity="0.7"/>')

        def givens_ladder(xs: list[float]) -> None:
            for ci, xx in enumerate(xs):
                start = ci % 2
                for a in range(start, 7, 2):
                    y_a, y_b = lanes[a], lanes[a + 1]
                    parts.append(f'<line x1="{n(xx)}" y1="{n(y_a)}" x2="{n(xx)}" y2="{n(y_b)}" stroke-width="0.95" opacity="0.78"/>')
                    for yy in (y_a, y_b):
                        parts.append(f'<circle cx="{n(xx)}" cy="{n(yy)}" r="3.3" fill="var(--aq-bg, #ffffff)" stroke-width="0.9" opacity="0.9"/>')

        givens_ladder([-200.0, -180.0, -160.0, -140.0, -120.0, -100.0])
        givens_ladder([100.0, 120.0, 140.0, 160.0, 180.0, 200.0])
        # shared N4 spectral trunk T: fast Walsh-Hadamard butterfly (stages 1, 2, 4)
        parts.append('<rect x="-62" y="-86" width="124" height="172" rx="4" fill="var(--aq-bg, #ffffff)" stroke-width="1.1" opacity="0.9" filter="url(#jhand3)"/>')
        for si, (xs, span) in enumerate(((-38.0, 1), (0.0, 2), (38.0, 4))):
            for i in range(8):
                j = i ^ span
                parts.append(f'<line x1="{n(xs-13)}" y1="{n(lanes[i])}" x2="{n(xs+13)}" y2="{n(lanes[j])}" stroke-width="0.6" opacity="0.55"/>')
                parts.append(f'<line x1="{n(xs-13)}" y1="{n(lanes[i])}" x2="{n(xs+13)}" y2="{n(lanes[i])}" stroke-width="0.45" opacity="0.3"/>')
            for yy in lanes:
                parts.append(f'<circle cx="{n(xs+13)}" cy="{n(yy)}" r="1.5" fill="currentColor" stroke="none" opacity="0.75"/>')
        # labels
        for txt, lx in (("Q(θ)", -150), ("T", 0), ("R(φ)ᵀ", 150)):
            parts.append(f'<text x="{lx}" y="-100" text-anchor="middle" fill="currentColor" stroke="none" {serif} font-style="italic" font-size="15" opacity="0.86">{txt}</text>')
        for txt, lx in (("phase angles", -150), ("shared trunk", 0), ("phase angles", 150)):
            parts.append(f'<text x="{lx}" y="112" text-anchor="middle" fill="currentColor" stroke="none" {mono} font-size="8.5" letter-spacing="0.8" opacity="0.62">{txt}</text>')
        parts.append('</g></svg>')
        return (
            "".join(parts),
            "plate iii. trigonometric weight expansion w = q(θ) t r(φ)ᵀ: staggered ladders of 2 x 2 givens plane rotations carry each expert's compact phase angles around one shared n4 spectral trunk, drawn here as a fast walsh-hadamard butterfly.",
        )

    # key == "6": Plate IV: the petabit manifold (Hilbert locality + Zeckendorf spiral + N3a trits)
    def d2xy(order: int, d: int) -> tuple[int, int]:
        x = y = 0
        s, t = 1, d
        while s < order:
            rx = 1 & (t // 2)
            ry = 1 & (t ^ rx)
            if ry == 0:
                if rx == 1:
                    x, y = s - 1 - x, s - 1 - y
                x, y = y, x
            x += s * rx
            y += s * ry
            t //= 4
            s *= 2
        return x, y

    N, side = 16, 208.0
    cell = side / N
    gx0, gy0 = -240.0, -side / 2
    parts = [
        '<svg class="aq-blog-svg" viewBox="-250 -140 500 280" role="img" aria-label="plate iv: the petabit manifold with hilbert locality, zeckendorf addressing, and inline n3a trits">',
        _svg_hand_filter("jhand4"),
        '<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">',
        f'<rect x="{n(gx0)}" y="{n(gy0)}" width="{n(side)}" height="{n(side)}" stroke-width="0.45" opacity="0.24"/>',
    ]
    for k in range(1, 4):
        v = gx0 + k * side / 4
        parts.append(f'<line x1="{n(v)}" y1="{n(gy0)}" x2="{n(v)}" y2="{n(gy0+side)}" stroke-width="0.4" opacity="0.14"/>')
        h = gy0 + k * side / 4
        parts.append(f'<line x1="{n(gx0)}" y1="{n(h)}" x2="{n(gx0+side)}" y2="{n(h)}" stroke-width="0.4" opacity="0.14"/>')
    pts = []
    coords = []
    for d in range(N * N):
        hx, hy = d2xy(N, d)
        px, py = gx0 + (hx + 0.5) * cell, gy0 + side - (hy + 0.5) * cell
        coords.append((px, py))
        pts.append(f"{n(px)},{n(py)}")
    parts.append(f'<polyline points="{" ".join(pts)}" stroke-width="0.7" opacity="0.62" filter="url(#jhand4)"/>')
    # inline N3a trits on realized coordinates (blank = 0 calm / vacuum)
    for d in range(5, N * N, 11):
        trit = (d * 7 + 3) % 4
        px, py = coords[d]
        if trit == 1:
            parts.append(f'<circle cx="{n(px)}" cy="{n(py)}" r="3.4" fill="var(--aq-bg, #ffffff)" stroke-width="0.85" opacity="0.92"/>')
        elif trit == 2:
            parts.append(f'<circle cx="{n(px)}" cy="{n(py)}" r="3.4" fill="var(--aq-bg, #ffffff)" stroke-width="0.85" opacity="0.92"/>')
            parts.append(f'<circle cx="{n(px)}" cy="{n(py)}" r="1.3" fill="currentColor" stroke="none" opacity="0.92"/>')
        elif trit == 3:
            parts.append(f'<rect x="{n(px-3)}" y="{n(py-3)}" width="6" height="6" fill="currentColor" stroke="none" opacity="0.85"/>')
    # Fibonacci squares and the golden (Zeckendorf) spiral
    fib = [1, 1, 2, 3, 5, 8, 13, 21]
    sq = [(0, 0, 1)]
    bx0, by0, bx1, by1 = 0, 0, 1, 1
    dirs = ["right", "down", "left", "up"]
    for i, f in enumerate(fib[1:]):
        dd = dirs[i % 4]
        if dd == "right":
            sq.append((bx1, by0, f)); bx1 += f
        elif dd == "down":
            sq.append((bx0, by1, f)); by1 += f
        elif dd == "left":
            sq.append((bx0 - f, by0, f)); bx0 -= f
        else:
            sq.append((bx0, by0 - f, f)); by0 -= f
    sc = 7.0
    ox = -8.0 - bx0 * sc
    oy = -((by0 + by1) / 2.0) * sc - 18.0
    arcs = []
    for i, (qx, qy, f) in enumerate(sq):
        X, Y, F = ox + qx * sc, oy + qy * sc, f * sc
        parts.append(f'<rect x="{n(X)}" y="{n(Y)}" width="{n(F)}" height="{n(F)}" stroke-width="0.45" opacity="{0.26 if f < 8 else 0.34}"/>')
        dd = "up" if i == 0 else dirs[(i - 1) % 4]
        if dd == "right":
            a, b = (X, Y), (X + F, Y + F)
        elif dd == "down":
            a, b = (X + F, Y), (X, Y + F)
        elif dd == "left":
            a, b = (X + F, Y + F), (X, Y)
        else:
            a, b = (X, Y + F), (X + F, Y)
        arcs.append(f'M{n(a[0])},{n(a[1])} A{n(F)},{n(F)} 0 0 1 {n(b[0])},{n(b[1])}')
    parts.append(f'<path d="{" ".join(arcs)}" stroke-width="1.05" opacity="0.82" filter="url(#jhand4)"/>')
    # a Zeckendorf word: 300 = 233 + 55 + 8 + 3 + 1 (no two adjacent Fibonacci bits)
    zf = [233, 144, 89, 55, 34, 21, 13, 8, 5, 3, 2, 1]
    bits = {233, 55, 8, 3, 1}
    zx0, zy = -8.0, oy + (by1 - by0) * sc + 30.0
    for i, fv in enumerate(zf):
        X = zx0 + i * 15.5
        fill = 'fill="currentColor" ' if fv in bits else 'fill="none" '
        parts.append(f'<rect x="{n(X)}" y="{n(zy)}" width="10" height="10" {fill}stroke-width="0.7" opacity="{0.86 if fv in bits else 0.5}"/>')
    parts.append('</g></svg>')
    return (
        "".join(parts),
        "plate iv. the petabit manifold: a 16 x 16 face of the skilling hilbert locality cube carrying inline n3a trits (blank = 0 calm vacuum, ring = 1 trigonometric generator, ring and dot = 2 generator plus n2 delta, square = 3 direct resident) beside the fibonacci zeckendorf spiral; the strip spells 300 = 233 + 55 + 8 + 3 + 1 with no adjacent 1 bits.",
    )


def render_blog_markdown(md_text: str, plate_renderer=None, plate_keys: tuple[str, ...] = ()) -> str:
    _prime_katex_cache(md_text)
    lines = md_text.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    para: list[str] = []
    list_tag: str | None = None
    in_code = False
    code_lines: list[str] = []
    table_lines: list[str] = []
    math_lines: list[str] | None = None
    current_sec = None

    plates_after = {
        "1": ("/plates/05-aquarius-pole-1920.jpg", "Plate I. Polar view of concentric softerspace shells around the quiet central RCU axis."),
        "3": ("/plates/03-aquarius-plate-1920.jpg", "Plate II. The twelve-vessel aquarius closed circulation ring."),
        "5": ("/plates/04-aquarius-equator-1920.jpg", "Plate III. Equatorial horizon of Sophia: the 160 B HWM1-ORACLE read-write boundary."),
        "9": ("/plates/06-aquarius-oblique-1920.jpg", "Plate IV. Oblique helical cutaway of reversible symplectic circulation and closed return."),
    }
    if plate_renderer is None:
        plate_renderer = _render_plato_vector_plate
    else:
        plates_after = {k: None for k in plate_keys}

    def flush_para() -> None:
        if para:
            out.append(f"<p>{render_inline_md(' '.join(para), render_math=True)}</p>")
            para.clear()

    def flush_list() -> None:
        nonlocal list_tag
        if list_tag:
            out.append(f"</{list_tag}>")
            list_tag = None

    def emit_plate() -> None:
        if current_sec in plates_after:
            plates_after.pop(current_sec)
            svg_markup, cap = plate_renderer(current_sec)
            out.append(
                f'<figure class="aq-blog-plate">{svg_markup}'
                f'<figcaption>{html.escape(cap)}</figcaption></figure>'
            )

    def flush_table() -> None:
        if not table_lines:
            return
        # GFM: an escaped pipe (\|) stays inside its cell, including inside code spans
        rows = [
            [c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", ln.strip().strip("|"))]
            for ln in table_lines
        ]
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
        if math_lines is not None:
            if s == "$$":
                out.append(f'<div class="aq-blog-math">{_render_katex_expr(" ".join(math_lines).strip(), True)}</div>')
                math_lines = None
            else:
                math_lines.append(s)
            continue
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
            emit_plate()
            continue
        if s == "$$":
            flush_para()
            flush_list()
            math_lines = []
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
            emit_plate()
            m_sec = re.match(r"^##\s+(\d+)\.", s)
            current_sec = m_sec.group(1) if m_sec else None
            out.append(f"<h2>{render_inline_md(s[3:].strip(), render_math=True)}</h2>")
            continue
        if s.startswith("#### "):
            flush_para()
            flush_list()
            out.append(f"<h4>{render_inline_md(s[5:].strip(), render_math=True)}</h4>")
            continue
        if s.startswith("### "):
            flush_para()
            flush_list()
            out.append(f"<h3>{render_inline_md(s[4:].strip(), render_math=True)}</h3>")
            continue
        if s.startswith("- "):
            flush_para()
            if list_tag != "ul":
                flush_list()
                out.append("<ul>")
                list_tag = "ul"
            out.append(f"<li>{render_inline_md(s[2:].strip(), render_math=True)}</li>")
            continue
        m_ol = re.match(r"^(\d+)\.\s+(.+)$", s)
        if m_ol:
            flush_para()
            if list_tag != "ol":
                flush_list()
                start = int(m_ol.group(1))
                out.append("<ol>" if start == 1 else f'<ol start="{start}">')
                list_tag = "ol"
            out.append(f"<li>{render_inline_md(m_ol.group(2).strip(), render_math=True)}</li>")
            continue
        flush_list()
        para.append(s)

    flush_para()
    flush_list()
    flush_table()
    if math_lines is not None:
        raise SystemExit("blog markdown: unterminated $$ display-math block")
    emit_plate()
    return "\n".join(out)


def _count_md_math(md_text: str) -> int:
    """Count the math expressions render_blog_markdown typesets (display blocks + inline spans)."""
    count = 0
    in_code = False
    in_block = False
    for raw in md_text.replace("\r\n", "\n").split("\n"):
        s = raw.strip()
        if in_block:
            if s == "$$":
                in_block = False
                count += 1
            continue
        if s.startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        if s == "$$":
            in_block = True
            continue
        if s.startswith("$$") and s.endswith("$$") and len(s) > 4:
            count += 1
            continue
        scrubbed = re.sub(r"`[^`]+`", "", raw)
        count += len(re.findall(r"(?<!\$)\$([^$\n]+)\$(?!\$)", scrubbed))
    return count


def _verify_blog_math(label: str, md_text: str, body_html: str) -> dict:
    """Fail closed when any math escapes build-time KaTeX or LaTeX leaks into visible text."""
    expected = _count_md_math(md_text)
    rendered = body_html.count('<span class="katex">')
    visible = re.sub(r"<annotation[^>]*>.*?</annotation>", "", body_html, flags=re.S)
    visible = re.sub(r"<pre[^>]*>.*?</pre>", "", visible, flags=re.S)
    visible = re.sub(r"<code>.*?</code>", "", visible, flags=re.S)
    visible = re.sub(r"<svg[^>]*>.*?</svg>", "", visible, flags=re.S)
    visible = re.sub(r"<[^>]+>", "", visible)
    leaked_dollars = visible.count("$")
    leaked_ticks = visible.count("`")
    leaked_tex = re.findall(r"\\(?:mathbb|mathrm|text|frac|times|cdot|boldsymbol|begin|end|top|sum|ell|dots|theta|phi)\b", visible)
    code_tex = re.findall(r"<code>[^<]*\\(?:mathbb|mathrm|text|frac|times|cdot|boldsymbol|top|sum|ell|dots)\b[^<]*</code>", body_html)
    if rendered != expected or leaked_dollars or leaked_ticks or leaked_tex or code_tex:
        raise SystemExit(
            f"{label}: KaTeX/markdown check failed (rendered {rendered} / expected {expected}, "
            f"visible $ {leaked_dollars}, visible backticks {leaked_ticks}, raw TeX {leaked_tex[:5]}, TeX in code {code_tex[:3]})"
        )
    return {"katex": rendered, "expected": expected}


BLOG_FOOTER_LINKS = """      <a href="https://colony.technology/">colony.technology</a>
      <a href="https://git.aquariuslab.org/aquariuslab">git/aquariuslab</a>
      <a href="https://git.colony.technology/leanonme">git/leanonme</a>
      <a href="https://git.colony.technology/plato">git/plato</a>
      <a href="mailto:lmtlssss@colony.technology">lmtlssss@colony.technology</a>
      <a href="https://blog.aquariuslab.org/">blog</a>
      <a href="/plato.pdf">plato.pdf</a>
      <a href="https://donate.aquariuslab.org/">donate</a>
      <a href="https://terms.aquariuslab.org/">terms</a>
      <a href="https://privacy.aquariuslab.org/">privacy</a>
"""


def render_blog_shell(page_key: str, inner_html: str, footer_links: str | None = None, extra_css: str = "") -> str:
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
{BLOG_EXTRA_CSS}{extra_css}
{aq_plate_css}
</style>
</head>
<body class="aq-flex-shell">
<a class="aq-skip" href="#main">skip to content</a>
{render_bar(current_id="blog", overlay=False)}
<main id="main" class="aq-sheet aq-doc aq-blog-article" tabindex="-1">
{inner_html}
  <footer class="aq-footer">
    <span>© 2027 {render_brand_mark()} · a <a href="https://colony.technology/">colony.technology</a> lab</span>
    <span class="aq-footer-links">
{footer_links if footer_links is not None else BLOG_FOOTER_LINKS}    </span>
  </footer>
</main>
</body>
</html>
"""


JOLT_SLUG = "jolt-from-warehouse-to-generator"
JOLT_PDF_PAGES = 42
JOLT_INDEX_SUMMARY = (
    "universal nested kinetic-pod host for any existing open-weight model (from 8b dense to 510.3 gb forty-layer moe): "
    "replaces static dense tensors with local collision certificates inside infinite dyadic softerspace charts, separating deterministic generative manifold law "
    "from sparse n2 boundary shannon surprise. one sovereign identity scales across pod clusters through school-of-fish unified movement over highwayman grp1 round points "
    "inside constant pbit and pass h slabs (0 b external disk staging, {1,1,1,1} xor vacuum unwind, 224 b imp-9 seals), while softshell shields quiescent subtrees at n3a = 0 "
    "at the outer language entrance and exit boundary."
)
JOLT_BLOG_CSS = """.aq-blog-article h4 { margin: 36px 0 10px; font: 500 17px/1.4 var(--aq-font-serif); letter-spacing: 0.005em; color: var(--aq-ink-strong); }
"""
JOLT_FOOTER_LINKS = """      <a href="https://colony.technology/">colony.technology</a>
      <a href="https://git.aquariuslab.org/aquariuslab">git/aquariuslab</a>
      <a href="https://git.colony.technology/jolt">git/jolt</a>
      <a href="https://git.colony.technology/leanonme">git/leanonme</a>
      <a href="mailto:lmtlssss@colony.technology">lmtlssss@colony.technology</a>
      <a href="https://blog.aquariuslab.org/">blog</a>
      <a href="/jolt.pdf">jolt.pdf</a>
      <a href="/plato.pdf">plato.pdf</a>
      <a href="https://donate.aquariuslab.org/">donate</a>
      <a href="https://terms.aquariuslab.org/">terms</a>
      <a href="https://privacy.aquariuslab.org/">privacy</a>
"""
BLOG_INDEX_FOOTER_LINKS = BLOG_FOOTER_LINKS.replace(
    '      <a href="/plato.pdf">plato.pdf</a>\n',
    '      <a href="/jolt.pdf">jolt.pdf</a>\n      <a href="/plato.pdf">plato.pdf</a>\n',
)


def render_jolt_page(out_dir: Path) -> dict | None:
    src = BASE / "blog" / f"{JOLT_SLUG}.md"
    if not src.is_file():
        return None
    article_md = src.read_text(encoding="utf-8")
    word_count = len(article_md.split())
    head = re.match(
        r"\A# (jolt:[^\n]+)\n+\*([^*\n]+)\*\n+\*By [^\n]*?·\s*(\d{1,2} [A-Za-z]+ \d{4})\s*·\s*Version ([0-9.]+)[^\n]*\*\n+---\n+",
        article_md,
    )
    if not head:
        raise SystemExit("jolt blog source: title / subtitle / byline block not recognised")
    title, subtitle, date_label, version = (g.strip() for g in head.groups())
    title = title.lower()
    subtitle = subtitle.lower()
    body_md = article_md[head.end():]
    body_html = render_blog_markdown(body_md, _render_jolt_vector_plate, ("2", "4", "5", "6"))
    math_check = _verify_blog_math("jolt", body_md, body_html)
    plates = body_html.count('<figure class="aq-blog-plate">')
    if plates != 4 or JOLT_PDF_PAGES <= 0:
        raise SystemExit(f"jolt blog: expected 4 plates and a page count (plates={plates}, pages={JOLT_PDF_PAGES})")
    article_body = (
        '<header class="aq-article-head">\n'
        f'  <h1>{html.escape(title)}</h1>\n'
        f'  <p class="aq-article-sub">{html.escape(subtitle)}</p>\n'
        f'  <p class="aq-article-meta">{html.escape(date_label.lower())} · version {html.escape(version)} · {word_count:,} words · 🜘lmtlssss🜐</p>\n'
        f'  <p class="aq-article-links"><a href="/jolt.pdf">jolt.pdf ({JOLT_PDF_PAGES} pp.)</a><a href="https://doi.org/10.5281/zenodo.25455773">concept doi 10.5281/zenodo.25455773</a><a href="https://git.colony.technology/jolt">git/jolt</a><a href="https://plato.aquariuslab.org/">sister monograph: plato</a></p>\n'
        '</header>\n'
        + body_html
    )
    article_html = render_blog_shell("jolt", article_body, footer_links=JOLT_FOOTER_LINKS, extra_css=JOLT_BLOG_CSS)
    article_dir = out_dir / "blog" / JOLT_SLUG
    article_dir.mkdir(parents=True, exist_ok=True)
    (article_dir / "index.html").write_text(article_html, encoding="utf-8")
    return {
        "title": html.escape(title),
        "date": html.escape(date_label.lower()),
        "version": html.escape(version),
        "words": word_count,
        "plates": plates,
        **math_check,
    }


def render_blog_pages(out_dir: Path) -> None:
    blog_src = BASE / "blog" / "plato-from-inference-to-innerface.md"
    if not blog_src.is_file():
        return
    article_md = blog_src.read_text(encoding="utf-8")
    word_count = len(article_md.split())
    # Strip leading title/subtitle/byline block already rendered in <header class="aq-article-head">
    body_md = re.sub(r"\A# Plato:[^\n]*\n+(?:\*[^\n]*\*\n+)*---\n+", "", article_md)
    concept_doi_href = "https://doi.org/10.5281/zenodo.25165508"
    plato_repo_href = "https://git.colony.technology/plato"
    plato_body_html = render_blog_markdown(body_md)
    _verify_blog_math("plato", body_md, plato_body_html)
    article_body = (
        '<header class="aq-article-head">\n'
        '  <h1>plato: from inference to innerface</h1>\n'
        '  <p class="aq-article-sub">lossless settling, reversible matter, commuting monads, and the equatorial horizon of sophia</p>\n'
        f'  <p class="aq-article-meta">20 december 2026 · version 3.3.0 · {word_count:,} words · 🜘lmtlssss🜐</p>\n'
        f'  <p class="aq-article-links"><a href="/plato.pdf">plato.pdf (42 pp.)</a><a href="{concept_doi_href}">concept doi 10.5281/zenodo.25165508</a><a href="{plato_repo_href}">git/plato</a></p>\n'
        '</header>\n'
        + plato_body_html
    )
    article_html = render_blog_shell("plato", article_body)
    article_dir = out_dir / "blog" / "plato-from-inference-to-innerface"
    article_dir.mkdir(parents=True, exist_ok=True)
    (article_dir / "index.html").write_text(article_html, encoding="utf-8")

    jolt = render_jolt_page(out_dir)
    jolt_entry = ""
    if jolt is not None:
        jolt_entry = f"""  <li class="aq-blog-entry">
    <p class="aq-blog-entry-meta">{jolt['date']} · version {jolt['version']} · {JOLT_PDF_PAGES} pp. · {jolt['words']:,} words · concept doi 10.5281/zenodo.25455773</p>
    <h2 class="aq-blog-entry-title"><a href="https://jolt.aquariuslab.org/">{jolt['title']}</a></h2>
    <p class="aq-blog-entry-summary">{JOLT_INDEX_SUMMARY}</p>
    <p class="aq-blog-entry-links"><a href="https://jolt.aquariuslab.org/">read →</a><a href="/jolt.pdf">jolt.pdf</a><a href="https://git.colony.technology/jolt">git/jolt</a></p>
  </li>
"""

    index_inner = f"""<h1>blog</h1>
<p class="aq-blog-lede">technical monographs and engineering essays from aquarius♒︎lab and <a href="https://colony.technology/">colony.technology</a>.</p>
<ol class="aq-blog-list">
{jolt_entry}  <li class="aq-blog-entry">
    <p class="aq-blog-entry-meta">20 december 2026 · version 3.3.0 · 42 pp. · {word_count:,} words · concept doi 10.5281/zenodo.25165508</p>
    <h2 class="aq-blog-entry-title"><a href="https://plato.aquariuslab.org/">plato: from inference to innerface</a></h2>
    <p class="aq-blog-entry-summary">our own developed native innerface model inhabiting dynamically scaled nested kinetic pods inside infinite dyadic softerspace charts: school-of-fish unified movement over highwayman grp1 round points without an external wire, deterministic generative manifold law separated from sparse n2 boundary shannon surprise, softshell outer language boundary membrane shielding quiescent subtrees at n3a = 0, constant 237,600 b pbit slab, 419-operator founding crystal, 333 ns imp-9 incremental seals, budmax polygonal typography, and sophia 160 b post-quantum hwm1-oracle pulses.</p>
    <p class="aq-blog-entry-links"><a href="https://plato.aquariuslab.org/">read →</a><a href="/plato.pdf">plato.pdf</a><a href="https://git.colony.technology/plato">git/plato</a></p>
  </li>
</ol>
"""
    blog_index_html = render_blog_shell("blog", index_inner, footer_links=BLOG_INDEX_FOOTER_LINKS if jolt is not None else None)
    (out_dir / "blog" / "index.html").write_text(blog_index_html, encoding="utf-8")

privacy_html = render_doc_page("privacy", "privacy.md")
terms_html = render_doc_page("terms", "terms.md")

(W / "aq-plate.css").write_text(aq_plate_css, encoding="utf-8")
(W / "paper.css").write_text(paper_css, encoding="utf-8")
paper_body_html = paper_html.replace(f'<p class="aq-paper-kicker">{SITE_NAME}</p>', f'<p class="aq-paper-kicker">{render_brand_mark()}</p>')
write_parts(W, paper_body_html)
(W / "paper-body.html").write_text(paper_body_html, encoding="utf-8")
(W / "index.html").write_text(index_html, encoding="utf-8")
(W / "research.html").write_text(research_html, encoding="utf-8")
(W / "privacy.html").write_text(privacy_html, encoding="utf-8")
(W / "terms.html").write_text(terms_html, encoding="utf-8")
(W / "research.json").write_text(json.dumps(research, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(W / "404.html").write_text(not_found_html, encoding="utf-8")
render_blog_pages(W)
papers_built = render_research_papers(W)
print("ok html paper edition +", len(katex_fonts), "katex fonts + research.html (", len(catalogue_items), "docs +", papers_built, "reader pages ) + privacy.html + terms.html + research.json + 404.html")
