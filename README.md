# aquariuslab.org

[![aquarius♒︎lab](.github/social-preview.jpg)](https://aquariuslab.org/)

the source for every aquariuslab.org site, in one repository. a push to `main` builds and
deploys all of them through GitHub Actions.

| directory | host | worker |
| --- | --- | --- |
| `apex/` | aquariuslab.org, www | `aquariuslab-apex` |
| `computer/` | computer.aquariuslab.org | `aquarius-computer` |
| `computer/` (`wrangler.account.toml`) | account.aquariuslab.org | `aquarius-account` |
| `visualizer-redirect/` | visualizer.aquariuslab.org → `computer.aquariuslab.org/?visualizer=1` (301) | `aquarius-visualizer` |
| `bench/` | bench.aquariuslab.org | `aquariuslab-bench` |
| `boot/worker/` | boot.aquariuslab.org | `aquarius-boot` |
| `shared/` | design system, top bar, site metadata, research ledger | — |

## computer

computer.aquariuslab.org is an offline-first PWA. after the first visit the service worker holds
every built file (shell, JS, CSS, WASM, the Linux 6.5.12 runtime image, and the embedded
visualizer), so the computer, both terminals, the Pass H / softerspace runtime, the colony suite,
and the split-screen visualizer keep running with the network severed.

- **internet: on / off** gates every httpc egress call. off answers locally and immediately.
  the switch also follows the browser's own online / offline state.
- **visualizer** opens the 3D visualizer beside the workspace (50/50 on wide screens, stacked on
  phones). water (cast-PMMA D12 ring) is the default vessel; sapphire is the second.
  `?visualizer=1` opens it on load and `?vessel=sapphire` picks the vessel.
- **colony suite** presents the nine colony.technology systems with demonstrations that run
  locally.

`computer/public/visualizer/` is a prebuilt static bundle from
[aquariuslab/visualizer](https://git.aquariuslab.org/aquariuslab/visualizer) built with
`VITE_EMBED_BASE=/visualizer/`. to refresh it from a sibling checkout:
`cd computer && npm run build:visualizer`.

`npm run build` in `computer/` runs `scripts/inject-sw-precache.mjs`, which writes the exact
list of built files and a content hash into `dist/client/sw.js`.

## working locally

```sh
cd computer && npm ci && npm run typecheck && npm test && npm run build
cd bench && npm ci && npm test && npm run build
cd apex && python3 build.py site
python3 shared/sync.py            # push shared css, nav, metadata, llms.txt, sitemaps into every section
```

end-to-end check against any host (Chromium-based browser with WebGPU):

```sh
cd computer && AQ_E2E_BASE=https://computer.aquariuslab.org node tests/unified.e2e.mjs
```

## deploys

`.github/workflows/deploy.yml` runs on every push to `main` and on manual dispatch:
verify (credential scan, typecheck, tests, apex build), then deploy each worker, purge the
aquariuslab.org cache, and smoke-check the live hosts.

this repository holds zero credentials. the workflow reads `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` from repository secrets. worker secrets (email, Turnstile secret,
OAuth secret, boot write secret) live on the workers themselves and persist across deploys;
deploy-time public vars are kept with `wrangler deploy --keep-vars`.

## design

1960s architectural drawing, workshop manual, homologation cutaway. analog precision, generous
negative space, thin rules, monospace labels. no gradients, no gloss. names stay lowercase:
colony, colony.technology, softspace, softerspace, aquarius, denserender, particleaccelerator,
minefield, frac, pricklypair, httpc, speedrunpapi.
