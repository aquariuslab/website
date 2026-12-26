# aquarius♒︎lab unified design system

single source of truth for every section of `aquariuslab.org`:
- `aquarius.css`: canonical tokens, reset, edge-to-edge rules, `.bar` top navigation, document/reference sheets, forms, buttons, footers, 404 layout, focus treatment, and reduced-motion rules.
- `site.json`: canonical brand name (`aquarius♒︎lab`), author (`🜘lmtlssss🜐`), per-page open graph metadata (`https://aquariuslab.org/og/*.jpg`, default `https://aquariuslab.org/og/aquarius.jpg`), ♒︎ svg glyph path, `iconVersion` (`"3"`), and navigation destinations.
- `icons/`: canonical sharp mitered monochrome favicon set (`favicon.svg`, neutral `#808080` raster fallbacks `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `icon-192.png`, `icon-512.png`, and solid `#000000` opaque 180×180 `apple-touch-icon.png`).
- `sync.py`: propagates `aquarius.css`, `site.json`, `icons/`, legal docs, and `research.json`-generated `llms.txt` and `sitemap.xml` into `apex`, `hvc`, `visualizer`, `computer`/`account`, `api`/`mcp`, and `boot` (and publishes `https://aquariuslab.org/aquarius.css`).

## visual principles
1. **pure neutral obsidian (`#000000`) & paper (`#ffffff`):** zero blue cast, zero gradients, zero cards or ornament.
2. **dark default, device-adaptive documents, no toggle:**
   - optical instruments (`apex` top plates, `visualizer` 3d canvas, `computer` dual terminals, `boot` live serial console) stay pure `#000000` (`theme-color: #000000`, `color-scheme: dark`).
   - reading, reference, account, and error pages (`research`, `hvc`, `api`, `mcp`, `account`, `privacy`, `terms`, `404`, and the paper web edition on `apex`) follow `(prefers-color-scheme: light)` automatically via `html.aq-adaptive` and dual `theme-color` metas (`#000000` default, `#ffffff` light).
3. **one top bar everywhere (`.bar`):** `♒︎` svg home link, then `research`, `visualizer`, `computer`, `api`, `mcp`, `account`, `engine` (hvc hidden until released). zero border, rule, shadow, or divider under the bar. fits one clean horizontal line on desktop and 390×844 phone with 44px touch targets.
4. **uniform footer (`.aq-footer`):** every non-canvas section renders `.aq-footer` with the inline svg `aquarius♒︎lab` brand mark and `terms` and `privacy` links.
5. **edge-to-edge safari:** `viewport-fit=cover`, `overscroll-behavior: none`, `theme-color` matching top colour, safe-area insets on text/controls only.
6. **link previews:** every html section serves per-page `og:image` and `twitter:image` pointing to its 1200×630 jpeg card under `https://aquariuslab.org/og/` (`aquarius.jpg`, `research.jpg`, `visualizer.jpg`, `computer.jpg`, `api.jpg`, `mcp.jpg`, `account.jpg`, `boot.jpg`, `hvc.jpg`, `privacy.jpg`, `terms.jpg`, `not-found.jpg`).
