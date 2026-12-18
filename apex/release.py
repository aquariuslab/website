"""Build each public entry from the same sealed Aquarius edition."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from assemble import APEX, WORLDS, assemble

revisions = json.loads((APEX / "worlds.json").read_text())
if set(revisions) != set(WORLDS):
    raise ValueError("Incomplete release")


def fetch(parent, name):
    revision = revisions[name]
    if not re.fullmatch("[a-f0-9]{40}", revision):
        raise ValueError("Invalid revision")
    owner = "colonytech" if name == "fluid" else "aquariuslab"
    url = f"https://github.com/{owner}/{name}.git"
    repo = parent / ("aquarius-" + name)
    repo.mkdir()

    def run(*args):
        subprocess.run(args, cwd=repo, check=True)

    run("git", "init", "-q")
    run("git", "fetch", "-q", "--depth=1", "--no-tags", url, revision)
    run("git", "checkout", "-q", "--detach", revision)
    if name == "fluid":
        run(sys.executable, "build.py", "--prebuilt")
    else:
        run("npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund")
        run("npm", "run", "build")


def publish_tree(out, parent):
    for name in WORLDS:
        repo = parent / ("aquarius-" + name)
        head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=repo, text=True).strip()
        if head != revisions[name]:
            raise ValueError(f"Wrong revision for {name}")
    out.mkdir(parents=True)
    site = out / "apex"
    assemble(site, parent)
    program, = site.glob("aquarius-*.aq")
    digest = sha256(program.read_bytes()).hexdigest()
    if program.stem != "aquarius-" + digest[:20]:
        raise ValueError("Unsealed release")
    for name in WORLDS:
        src = parent / ("aquarius-" + name) / "dist"
        dest = out / name
        # The temporary world directories were inputs to the sealed
        # program. Publish each as its own host only, never below apex.
        (site / name).rename(dest)
        page = (dest / "index.html").read_text()
        if program.name not in page or 'name="aq-edition"' not in page:
            raise ValueError(f"Unlinked entry for {name}")
        page = page.replace("<head>", f'<head><meta name="aq-entry" content="{name}">', 1)
        (dest / "index.html").write_text(page)
        # Retain the local fallback during a rolling deployment. Every
        # ordinary visit uses the same immutable address on the apex.
        shutil.copyfile(program, dest / program.name)
        if name == "fluid" and not (dest / "space/fluid.wasm").is_file():
            raise ValueError("Missing Fluid program")
        config = (src.parent / "wrangler.toml").read_text()
        if f'name = "aquariuslab-{name}"' not in config or f'pattern = "{name}.aquariuslab.org"' not in config:
            raise ValueError("Unexpected deployment target")
        # Keep deployment targets under this repository's control.
        (out / (name + ".toml")).write_text(
            f'name = "aquariuslab-{name}"\ncompatibility_date = "2026-12-16"\n'
            f'routes = [{{ pattern = "{name}.aquariuslab.org", custom_domain = true }}]\n'
            f'[assets]\ndirectory = "./{name}"\n')
    cover = (site / "index.html").read_text()
    for name in WORLDS:
        if (site / name).exists() or f'href="/{name}' in cover:
            raise ValueError(f"Duplicate apex route for {name}")
        if cover.count(f'href="https://{name}.aquariuslab.org/" data-stage=') != 2:
            raise ValueError(f"Missing canonical launch or directory link for {name}")
    (out / "edition.json").write_text(json.dumps(dict(sha256=digest, worlds=revisions), indent=2))
    print("Verified public package", program.name, program.stat().st_size, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--worlds", type=Path, help="Use existing built, pinned world checkouts")
    args = parser.parse_args()
    if args.worlds:
        publish_tree(args.output.resolve(), args.worlds.resolve())
    else:
        with TemporaryDirectory() as folder:
            parent = Path(folder)
            (parent / "aquarius-website").symlink_to(APEX.parent, target_is_directory=True)
            with ThreadPoolExecutor(4) as pool:
                list(pool.map(lambda name: fetch(parent, name), WORLDS))
            publish_tree(args.output.resolve(), parent)
