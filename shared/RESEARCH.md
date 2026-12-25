# publishing research at aquarius lab

[research.aquariuslab.org](https://research.aquariuslab.org/) and the [machine-readable catalogue](https://aquariuslab.org/research.json) share one source, `shared/research.json`. the public reader uses `categories[].items`. the summaries and discovery files use `entries`.

## record a result

1. open the paper, its citation file and its proof or measurement record. match the version, date and DOI to the same release.
2. state the result first. name the model, assumptions and quantity that establish its scope. give the hardware, workload and baseline for measurements. keep the original record intact.
3. use `proved` for a checked theorem, `measured` for an observation, `simulated` for a model run and `submitted` for a submission. use the same status and scope wherever the result appears.
4. update the matching entry and reader item. keep the DOI, version, date, public URL and source link in agreement. set `updated` to the catalogue date.
5. for a new reader, put the typeset body in `apex/papers/<slug>.html` and register the slug in `apex/src/pages.mjs`. check the paper, its links and its preview from the public reader URL.

## build

run the [local checks](../README.md#working-locally) from the repository root. the research sync copies the catalogue to `apex/research.json` and writes the section indexes. `apex/build.py` builds the public JSON, catalogue, reader pages and their social descriptions. review the diff after generation.

```sh
(cd apex && node tests/surface.mjs && node tests/landing.mjs && node tests/pages.mjs && node tests/aperture.mjs)
python3 shared/check_previews.py
git diff --check
```

## publish

push `main` to the forge, [git.colony.technology/aquariuslab/website](https://git.colony.technology/aquariuslab/website). its mirror carries the commit to github, where it runs the [deployment workflow](../.github/workflows/deploy.yml). a commit pushed to github alone is replaced at the next mirror run, within the hour. the workflow builds and deploys the workers, then checks the live hosts. match the deployed revision to the release commit. open the [catalogue](https://research.aquariuslab.org/), the reader and its source and PDF links. confirm the version and result in [research.json](https://aquariuslab.org/research.json) and [llms.txt](https://aquariuslab.org/llms.txt).
