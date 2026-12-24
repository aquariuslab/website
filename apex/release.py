"""Build each public entry from the same sealed Aquarius edition."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from html import escape
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from assemble import APEX, WORLDS, InstrumentHead, assemble

spec = json.loads((APEX / "worlds.json").read_text())
if not (isinstance(spec, dict) and {"repo", "commit", "worlds"} <= set(spec)):
    raise ValueError("Incomplete release manifest")
DEMOS_REPO = spec["repo"]
DEMOS_COMMIT = spec["commit"]
WORLD_DIRS = spec["worlds"]
if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", DEMOS_REPO):
    raise ValueError("Invalid demos repository")
if not re.fullmatch("[a-f0-9]{40}", DEMOS_COMMIT):
    raise ValueError("Invalid revision")
if set(WORLD_DIRS) != set(WORLDS):
    raise ValueError("Incomplete release")
revisions = {name: DEMOS_COMMIT for name in WORLDS}


def fetch_demos(parent: Path) -> Path:
    demos = parent / "demos"
    demos.mkdir()
    host = "git.aquariuslab.org" if DEMOS_REPO.startswith("aquariuslab/") else "git.colony.technology"
    url = f"https://{host}/{DEMOS_REPO}.git"

    def run(*args, cwd=demos):
        subprocess.run(args, cwd=cwd, check=True)

    run("git", "init", "-q")
    run("git", "fetch", "-q", "--depth=1", "--no-tags", url, DEMOS_COMMIT)
    run("git", "checkout", "-q", "--detach", DEMOS_COMMIT)
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=demos, text=True).strip()
    if head != DEMOS_COMMIT:
        raise ValueError(f"Wrong revision for {DEMOS_REPO}")
    # Expose aquarius-website to sibling build scripts (e.g. fluid/build.py esbuild path).
    (demos / "aquarius-website").symlink_to(APEX.parent, target_is_directory=True)

    def build_world(name: str) -> None:
        subdir = demos / WORLD_DIRS[name]
        if not subdir.is_dir():
            raise ValueError(f"Missing world directory {WORLD_DIRS[name]} in {DEMOS_REPO}")
        if name == "fluid":
            run(sys.executable, "build.py", "--prebuilt", cwd=subdir)
        else:
            run("npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund", cwd=subdir)
            run("npm", "run", "build", cwd=subdir)

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(build_world, WORLDS))
    for name in WORLDS:
        (demos / WORLD_DIRS[name]).rename(parent / ("aquarius-" + name))
    return demos


def preview_first(page: str, name: str) -> str:
    """Place the link card before the inline vessel without changing program order."""
    head, end, rest = page.partition("</head>")
    start = head.index("<script")
    stop = head.index("</script>", start) + len("</script>")
    # The pinned builds emit the title, link and meta tags between the two
    # programs. Move only that contiguous block so both scripts stay intact.
    tags = re.match(r"(?:\s*(?:<(?:meta|link)\b[^>]*>|<title>[^<]*</title>))+", head[stop:])
    if tags:
        at = stop + tags.end()
        head = head[:start] + tags[0] + "\n" + head[start:stop] + head[at:]
    prefix = head[:head.index("<script")].encode()[:4096].decode(errors="ignore")
    registry = json.loads((APEX / "site.json").read_text())
    card = registry["pages"][name]
    fields = InstrumentHead(head + end).fields
    title = escape(card["title"])
    for key, value in [("title", title), ("og:title", title), ("twitter:title", title),
                       ("og:site_name", escape(registry["siteName"]))]:
        if len(fields[key]) != 1:
            raise ValueError(f"missing or duplicate {key} for {name}")
        lo, hi, _ = fields[key][0]
        if hi > len(prefix) or prefix[lo:hi] != value:
            raise ValueError(f"missing early {key} for {name}")
    for key, expected in [("og:url", card["url"]), ("og:image", card["ogImage"]),
                          ("twitter:image", card["ogImage"])]:
        if not re.search(rf'<meta\s+(?:name|property)="{key}"\s+content="{re.escape(expected)}"', prefix):
            raise ValueError(f"Missing early {key} for {name}")
    if name == "fluid" and 'name="twitter:image:alt"' not in head:
        # The pinned fluid build supplies the description on its Open Graph card.
        alt = escape(card["ogImageAlt"])
        image = f'<meta name="twitter:image" content="{escape(card["ogImage"])}">'
        if image not in prefix or f'<meta property="og:image:alt" content="{alt}">' not in prefix:
            raise ValueError("Unexpected fluid preview metadata")
        head = head.replace(image, image + f'<meta name="twitter:image:alt" content="{alt}">', 1)
    return head + end + rest


def publish_tree(out, parent):
    demos = parent / "demos"
    if (demos / ".git").exists():
        head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=demos, text=True).strip()
        if head != DEMOS_COMMIT:
            raise ValueError(f"Wrong revision for {DEMOS_REPO}")
    else:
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
        entry = dest / "index.html"
        page = entry.read_bytes().decode("utf-8")
        if program.name not in page or 'name="aq-edition"' not in page:
            raise ValueError(f"Unlinked entry for {name}")
        page = page.replace("<head>", f'<head><meta name="aq-entry" content="{name}">', 1)
        entry.write_bytes(preview_first(page, name).encode("utf-8"))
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
    (out / "edition.json").write_text(
        json.dumps(dict(sha256=digest, repo=DEMOS_REPO, commit=DEMOS_COMMIT, worlds=revisions), indent=2)
    )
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
            fetch_demos(parent)
            publish_tree(args.output.resolve(), parent)
