"""Build a self-contained static site from four clean release outputs.

Run python3 apex/assemble.py OUTPUT --worlds PARENT where PARENT contains the
three aquarius-* directories after npm run build. OUTPUT must be new.
The existing standalone releases remain independently addressable.
"""
from pathlib import Path
import argparse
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
            html = html.replace(href, f'href="{target}"')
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
