# publishing research updates on aquarius♒︎lab

`research.json` is the single source of truth.

```text
research.json
   │
   ├─ aquariuslab.org/research
   ├─ aquariuslab.org/research.json
   ├─ aquariuslab.org/og/research.jpg
   └─ every section
      ├─ llms.txt
      └─ sitemap.xml
```

## publish

```sh
./publish-research
```

```text
flag          action
──────────────────────────────────────────────────────────────
--no-deploy   validate research.json, run sync.py, regenerate
              og/research.jpg, and build every section locally
              without deploying to Cloudflare
--skip-og     skip regenerating <site-repo>/apex/site/og/research.jpg
```

## add or update a release

```text
01  verify every figure against its primary record
02  revise and lint every new or edited summary
03  edit research.json
04  run ./publish-research
```

verify every figure against its primary receipt, JSON output, Zenodo record, or GitHub PR before editing `research.json`. never copy numbers from memory or chat summaries.

verify every new or edited summary against primary receipts before publishing. keep every receipt figure and protected passage exact. make no comparison against conventional hardware beyond what a cited receipt states with its baseline.

in `research.json`:

- set top-level `"updated"` to the ISO date (`YYYY-MM-DD`).
- add the new entry at the top of `"entries"`, newest first, or update the existing entry in place.
- set `"status"` to one of:

```text
status      meaning
──────────────────────────────────────────────────────────────
proved      Lean 4 proof audited on the standard axioms
measured    hardware benchmark or live measured system
simulated   simulated physical design: CFD, LBM, fluid-structure
submitted   external pull request or benchmark submission
```

- populate `"title"`, `"version"`, `"date"`, `"status"`, `"doi"` / `"conceptDoi"`, `"repoPath"` / `"repoUrl"`, `"livePage"`, `"receiptUrl"`, optional `"extraLinks"`, and `"summary"`.
- if the paper version changed, also update `site.json` (`pages.apex.description`) and `apex/site/aquarius.pdf`.

then run:

```sh
./publish-research
```

## what `publish-research` updates and deploys

### 01 sync

```sh
python3 sync.py
```

this validates the `research.json` schema and statuses, syncs `aquarius.css`, `site.json`, and `research.json` across `apex`, `hvc`, `visualizer`, `computer`, `account`, `api`, `mcp`, and `boot`, and generates `llms.txt`, `sitemap.xml`, and `robots.txt` from `research.json`:

```text
section                         output
──────────────────────────────────────────────────────────────
aquariuslab.org                 apex/site/llms.txt
                                apex/site/sitemap.xml

hvc.aquariuslab.org             hvc/site/llms.txt
                                hvc/site/sitemap.xml

visualizer.aquariuslab.org      aquarius-viewer/public/llms.txt
                                aquarius-viewer/public/sitemap.xml
                                <visualizer-seo-output>/

computer.aquariuslab.org        aquarius-computer/public/llms.txt
                                aquarius-computer/public/sitemap.xml
                                aquarius-computer/public/robots.txt

account.aquariuslab.org         aquarius-computer/public-account/llms.txt
                                aquarius-computer/public-account/sitemap.xml
                                aquarius-computer/public-account/robots.txt

api.aquariuslab.org             aquarius-mcp/src/core/researchAssets.ts
mcp.aquariuslab.org             aquarius-mcp/src/core/researchAssets.ts

boot.aquariuslab.org            aquarius-rv32/worker/src/shared/researchAssets.ts
```

### 02 research card

```sh
python3 generate_research_og.py
```

renders the 1200×630 Open Graph card at `<site-repo>/apex/site/og/research.jpg` from `research.json`.

### 03 commit and build from `HEAD`

`publish-research` never builds or deploys uncommitted working-tree changes.

- for every git-backed section repo (`aquarius-viewer`, `aquarius-computer`, `aquarius-mcp`, `aquarius-rv32`), it commits only the generated files written by `sync.py`, as `🜘lmtlssss🜐`, with no trailers.
- if a repo has uncommitted changes outside those generated files, `publish-research` prints them and continues from `HEAD` without touching or building them.
- it checks out a clean `git worktree add --detach` of `HEAD` in a temporary scratch directory.
- it symlinks the main tree's `node_modules` only when `package-lock.json` matches byte-for-byte; otherwise it runs `npm ci`.
- it builds and deploys from that worktree, then removes the worktree on exit.

### 04 deploy

all sections build and deploy through Cloudflare Workers (`wrangler@4` with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the environment):

```text
worker                  public surface
──────────────────────────────────────────────────────────────
aquariuslab-apex        https://aquariuslab.org/
                        https://research.aquariuslab.org/
                        https://terms.aquariuslab.org/
                        https://privacy.aquariuslab.org/
                        /research.json
                        /llms.txt
                        /sitemap.xml

aquariuslab-hvc         https://hvc.aquariuslab.org/
aquarius-visualizer     https://visualizer.aquariuslab.org/
aquarius-computer       https://computer.aquariuslab.org/
aquarius-account        https://account.aquariuslab.org/
aquarius-api            https://api.aquariuslab.org/
aquarius-mcp            https://mcp.aquariuslab.org/
aquarius-boot           https://boot.aquariuslab.org/
```

### 05 verify

the final pass checks HTTP 200 and content against:

```text
https://research.aquariuslab.org/
https://aquariuslab.org/research.json
https://aquariuslab.org/og/research.jpg
every section's /llms.txt
every section's /sitemap.xml
```
