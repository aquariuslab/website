# edge to edge on every aquariuslab.org section

the owner, 00:11 utc 29 nov: "also all sections of the site need the same edge to  edge treatment". the reference is aquariuslab.org itself (and caduseus.cloud in safari): the page reaches every edge of the screen, with no imposed padding, no light strip at the top or bottom, and no seam where the page meets the browser.

## head
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000000">
<meta name="color-scheme" content="dark light">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
```
a section that is always dark (the visualizer canvas) uses one theme-color, `#000000`, which matches its own background exactly. the rule is that theme-color equals the page's top colour in each scheme.

## css
```css
html,body{margin:0;padding:0;border:0;background:<page colour>;overscroll-behavior:none}
/* full-screen surfaces (canvas, hero) */
.fill{width:100vw;height:100lvh}
/* text and controls step in from the notch and home bar; the background does not */
.inset{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
```
- the background colour runs under the status bar, the notch and the home indicator. only text and controls take the safe-area insets.
- no centred max-width column with bands either side for full-bleed content. reading text may keep a measure, but its background spans the full width.
- overscroll shows the page colour, never white.
- light and dark follow the device with no toggle, black when nothing is sensed (as the apex does). hvc keeps colony.technology's model.

## per section (audit 00:15 utc)
- visualizer: viewport lacks `viewport-fit=cover`; theme-color `#020306` against the canvas; no status-bar meta.
- account (and the sign-in page computer redirects to): viewport lacks `viewport-fit=cover`; theme-color `#020306`; no status-bar meta.
- api: the root answers text/plain, which safari shows on white. give browsers (accept: text/html) the same page as html on black, and keep text/plain for clients.
- mcp: not live yet; build it to this from the start.
- hvc: done by ceo (theme-color now follows the scheme).

check each one in safari on the mac and in the iphone simulator or a real phone before calling it done.
