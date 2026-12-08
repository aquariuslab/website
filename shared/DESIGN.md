# aquarius♒︎lab Unified Design System

Single source of truth for every section of `aquariuslab.org`:
- `aquarius.css` — canonical tokens, reset, edge-to-edge rules, `.bar` top navigation, document/reference sheets, forms, buttons, footers, 404 layout, focus treatment, and reduced-motion rules.
- `site.json` — canonical brand name (`aquarius♒︎lab`), author (`🜘lmtlssss🜐`), per-page Open Graph metadata (`https://aquariuslab.org/og/*.jpg`, default `https://aquariuslab.org/og/aquarius.jpg`), ♒︎ SVG glyph path, `iconVersion` (`"3"`), and navigation destinations.
- `icons/` — canonical sharp mitered monochrome favicon set (`favicon.svg`, neutral `#808080` raster fallbacks `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `icon-192.png`, `icon-512.png`, and solid `#000000` opaque 180×180 `apple-touch-icon.png`).
- `sync.py` — propagates `aquarius.css`, `site.json`, `icons/`, legal docs, and `research.json`-generated `llms.txt` and `sitemap.xml` into `apex`, `hvc`, `visualizer`, `computer`/`account`, `api`/`mcp`, and `boot` (and publishes `https://aquariuslab.org/aquarius.css`).

## Visual Principles
1. **Pure neutral obsidian (`#000000`) & paper (`#ffffff`)** — zero blue cast, zero gradients, zero SaaS cards or ornament.
2. **Dark default, device-adaptive documents, no toggle:**
   - Optical instruments (`apex` top plates, `visualizer` 3D canvas, `computer` dual terminals, `boot` live serial console) stay pure `#000000` (`theme-color: #000000`, `color-scheme: dark`).
   - Reading, reference, account, and error pages (`research`, `hvc`, `api`, `mcp`, `account`, `privacy`, `terms`, `404`, and the paper web edition on `apex`) follow `(prefers-color-scheme: light)` automatically via `html.aq-adaptive` and dual `theme-color` metas (`#000000` default, `#ffffff` light).
3. **One top bar everywhere (`.bar`):** `♒︎` SVG home link, then `research`, `visualizer`, `computer`, `api`, `mcp`, `account`, `engine` (HVC hidden until released). Zero border, rule, shadow, or divider under the bar. Fits one clean horizontal line on desktop and 390×844 phone with 44px touch targets.
4. **Uniform footer (`.aq-footer`):** Every non-canvas section renders `.aq-footer` with the inline SVG `aquarius♒︎lab` brand mark and `terms` and `privacy` links.
5. **Edge-to-edge Safari:** `viewport-fit=cover`, `overscroll-behavior: none`, `theme-color` matching top colour, safe-area insets on text/controls only.
6. **Link previews:** Every HTML section serves per-page `og:image` and `twitter:image` pointing to its 1200×630 JPEG card under `https://aquariuslab.org/og/` (`aquarius.jpg`, `research.jpg`, `visualizer.jpg`, `computer.jpg`, `api.jpg`, `mcp.jpg`, `account.jpg`, `boot.jpg`, `hvc.jpg`, `privacy.jpg`, `terms.jpg`, `not-found.jpg`).
