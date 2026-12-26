# the aquariuslab.org top bar and icons

every `aquariuslab.org` section carries the same `.bar` top navigation and the same icon set from `aquariuslab-shared/`, synced by `sync.py` so every host reads as one site.

## icons

icons live in `aquariuslab-shared/icons/` and `sync.py` copies them into every section's public root:
- `favicon.svg`: 32×32 transparent sharp mitered ♒︎ glyph (`#000` light / `#fff` dark via `@media (prefers-color-scheme: dark)`).
- `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `icon-192.png`, `icon-512.png`: sharp mitered neutral `#808080` on transparent for legacy raster fallbacks.
- `apple-touch-icon.png`: 180×180 opaque rgb, solid `#000000` ground with centered sharp mitered `#ffffff` ♒︎ glyph.

use this exact 3-tag `<head>` block, versioned with `site.json`'s `iconVersion` (`"3"`):

```html
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48">
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=3">
```

putting `.ico` before `.svg` and omitting png `<link>` tags ensures modern browsers (chromium, safari, firefox) select the adaptive monochrome svg while legacy browsers fall back cleanly to `.ico`.

## the bar

defined in `site.json` (`nav` array) and styled in `aquarius.css`. the bar opens with the inline svg ♒︎ glyph as the home link (`aria-label="aquarius♒︎lab"`), followed by `research`, `visualizer`, `computer`, `bench`, `boot`, `api`, `mcp`, `account`, and `engine`, with the active section marked `aria-current="page"`:

```html
<nav class="bar" aria-label="Primary"><a class="home" href="https://aquariuslab.org/" aria-label="aquarius♒︎lab"><svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path d="M2.5 13.5 6.8 8.5l4.3 5 4.3-5 4.3 5 4.3-5 4.3 5M2.5 23.5 6.8 18.5l4.3 5 4.3-5 4.3 5 4.3-5 4.3 5" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></a><a href="https://research.aquariuslab.org/">research</a><a href="https://visualizer.aquariuslab.org/">visualizer</a><a href="https://computer.aquariuslab.org/">computer</a><a href="https://bench.aquariuslab.org/">bench</a><a href="https://boot.aquariuslab.org/">boot</a><a href="https://api.aquariuslab.org/">api</a><a href="https://mcp.aquariuslab.org/">mcp</a><a href="https://account.aquariuslab.org/">account</a><a href="https://git.aquariuslab.org/aquariuslab/computer">engine</a></nav>
```

- on pages that scroll, `.bar` is sticky on the page ground with no border, rule, shadow, or divider underneath.
- on full-bleed optical surfaces (`apex` top plates, `visualizer` 3d canvas), add `.bar--overlay` so the bar floats cleanly over the dark frame.
- on plain-text endpoints (`api` and `mcp` `GET /`), serve the html sheet carrying `.bar` to browsers and plain text when `Accept` requests `text/plain`.

## open graph cards

per-page 1200×630 jpeg previews live under `https://aquariuslab.org/og/` and are referenced from `site.json` `pages.*`:
`aquarius.jpg`, `research.jpg`, `visualizer.jpg`, `computer.jpg`, `bench.jpg`, `api.jpg`, `mcp.jpg`, `account.jpg`, `boot.jpg`, `hvc.jpg` (also used by canonical `hvcp.aquariuslab.org`), `privacy.jpg`, `terms.jpg`, `not-found.jpg`.
