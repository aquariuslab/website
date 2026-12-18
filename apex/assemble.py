"""Build a self-contained static site from four clean release outputs.

Run python3 apex/assemble.py OUTPUT --worlds PARENT where PARENT contains the
three aquarius-* directories after npm run build. OUTPUT must be new.
The existing standalone releases remain independently addressable.
"""
from pathlib import Path
import argparse
from base64 import b64encode
import json
import re
import shutil
from tempfile import TemporaryDirectory

APEX = Path(__file__).resolve().parent
WORLDS = ("water", "brot", "beach")


def copy_release(source: Path, target: Path):
    if not (source / "index.html").is_file():
        raise ValueError(f"Missing built entry in {source}")
    if source.is_symlink() or any(f.is_symlink() for f in source.rglob("*")):
        raise ValueError(f"Refusing links in release input {source}")
    shutil.copytree(source, target)


def link_stage(path: Path, name: str) -> str:
    """Compile the same standalone markup and boot code into a child module."""
    import hashlib
    entry = (path / "index.html").read_text()
    head = re.search(r"<head>(.*?)</head>", entry, re.S)[1]
    body = re.search(r"<body>(.*?)</body>", entry, re.S)[1]
    programs = re.findall(r"<script([^>]*)>(.*?)</script>", head, re.S)
    warm = re.findall(r"<script>(.*?)</script>", body, re.S)
    if len(programs) != 2 or len(warm) != 1 or "document.currentScript" not in programs[0][1]:
        raise ValueError(f"Unexpected {name} boot sequence")
    module = re.search(r'src="\./(assets/index-[\w-]+\.js)"', programs[1][0])[1]
    code = (path / module).read_text()
    if "__aquariusStage" not in code:
        raise ValueError(f"Rebuild the {name} program before assembly")
    attrs = programs[0][0]
    tag = re.search(r'id="([\w-]+)"', attrs)[1]
    request = programs[0][1].replace("document.currentScript", f'document.getElementById("{tag}")')
    head = re.sub(r"<script[^>]*>.*?</script>", "", head, flags=re.S)
    # The cover already carries this exact font. The child inherits the
    # same face even when the cover's head has been detached.
    face = "budmax-058.woff2"
    if (path / "fonts" / face).read_bytes() == (path.parent / "fonts" / face).read_bytes():
        head = re.sub(r'@font-face\{font-family:BudMax;src:url\(\./fonts/budmax-058\.woff2\)[^}]*\}', '', head)
    head += f'<script type="application/json"{attrs}></script>'
    body = re.sub(r"<script>.*?</script>", "", body, flags=re.S)
    source = ("export function install(){\n" + code + "\n}\nexport const head=" + json.dumps(head) + ",body=" + json.dumps(body) +
              ";\nexport function prepare(){\n" + request + "\n" + warm[0] + "\n}\n")
    key = hashlib.sha256(source.encode()).hexdigest()[:16]
    target = f"assets/stage-{key}.mjs"
    (path / target).write_text(source)
    return f"/{name}/{target}"


def assemble(out: Path, parent: Path):
    out = out.absolute()
    if out.exists() or out.is_symlink():
        raise FileExistsError(out)
    inputs = {w: parent / ("aquarius-" + w) / "dist" for w in WORLDS}
    for source in (APEX / "site", *inputs.values()):
        if out.resolve().is_relative_to(source.resolve()):
            raise ValueError("Build outside the release inputs")
    out.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as tmp:
        stage = Path(tmp) / "site"
        copy_release(APEX / "site", stage)
        index = stage / "index.html"
        html = index.read_text()
        # Retain the paper's type in an inert template until its first
        # opening. Reattaching the cover should never fetch the book font.
        face_rule = r'@font-face\s*\{[^}]*(?:Newsreader|AQ Text)[^}]*\}'
        faces = "".join(dict.fromkeys(re.findall(face_rule, html)))
        if faces:
            html = re.sub(face_rule, "", html).replace("</head>", f'<template id="aq-paper-type"><style>{faces}</style></template></head>', 1)
        # The small home fonts travel with the root. Restoring the same
        # head after Back cannot start a second transfer in the next world.
        for face in ("aq-mono-regular.woff2", "budmax-058.woff2"):
            data = b64encode((stage / "fonts" / face).read_bytes()).decode()
            html = re.sub(r'<link rel="preload" [^>]*href="/fonts/' + re.escape(face) + r'"[^>]*>', "", html)
            html = html.replace(f'url("/fonts/{face}")', f'url("data:font/woff2;base64,{data}")')
        bud = r'@font-face\s*\{[^}]*font-family:BudMax;[^}]*\}'
        faces = "".join(dict.fromkeys(re.findall(bud, html)))
        if not faces:
            raise ValueError("Missing cover type")
        html = re.sub(bud, "", html).replace("</head>", f'<style id="aq-shared-type">{faces}</style></head>', 1)
        # The root and all three optical apertures must have matching
        # isolation policies. A cross-document jump can reuse its context.
        isolation = ("  Cross-Origin-Opener-Policy: same-origin\n"
                     "  Cross-Origin-Embedder-Policy: require-corp\n")
        headers = stage / "_headers"
        rules = headers.read_text()
        for route in ("/", "/index.html"):
            marker = "\n" + route + "\n"
            if rules.count(marker) != 1:
                raise ValueError(f"No unique entry headers for {route}")
            rules = rules.replace(marker, marker + isolation)
        for name, source in inputs.items():
            path = stage / name
            copy_release(source, path)
            target = f"/{name}/"
            # Limit the substitution to navigation, preserving publication
            # citations, canonical metadata, and the standalone addresses.
            href = f'href="https://{name}.aquariuslab.org/"'
            if href not in html:
                raise ValueError(f"Missing launch link for {name}")
            stage_module = link_stage(path, name)
            html = html.replace(href, f'href="{target}" data-stage="{stage_module}"')
            entry = (path / "index.html").read_text()
            for asset in re.findall(r'(?:src|href|data-[\w-]+)="\./([^"#?]+)', entry):
                if not (path / asset).is_file():
                    raise ValueError(f"Missing {name} asset {asset}")
            manifest = path / "manifest.webmanifest"
            app = json.loads(manifest.read_text())
            app.update(id=target, start_url=target, scope=target)
            for icon in app["icons"]:
                icon["src"] = target + icon["src"].lstrip("/")
                if not (stage / icon["src"].lstrip("/").split("?")[0]).is_file():
                    raise ValueError(f"Missing {name} icon")
            manifest.write_text(json.dumps(app, ensure_ascii=False, indent=2) + "\n")
            # Static hosting reads only the root header file.
            child = path / "_headers"
            policy = child.read_text()
            if isolation not in policy:
                raise ValueError(f"Missing cross-origin isolation for {name}")
            rules += "\n" + re.sub(r"^/", target, policy, flags=re.M)
            child.unlink()
        headers.write_text(rules)
        index.write_text(html)
        stage.rename(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--worlds", type=Path, default=APEX.parent.parent)
    args = parser.parse_args()
    assemble(args.out, args.worlds)
