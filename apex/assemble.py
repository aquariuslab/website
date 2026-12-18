"""Build a self-contained static site from five clean release outputs.

Run python3 apex/assemble.py OUTPUT --worlds PARENT where PARENT contains the
four aquarius-* directories after their builds. OUTPUT must be new.
The existing standalone releases remain independently addressable.
"""
from pathlib import Path
from edition import bundle, symbols
import argparse
import hashlib
import subprocess
from base64 import b64encode
import json
import re
import shutil
from tempfile import TemporaryDirectory

APEX = Path(__file__).resolve().parent
WORLDS = ("water", "brot", "beach", "fluid")


def copy_release(source: Path, target: Path):
    if not (source / "index.html").is_file():
        raise ValueError(f"Missing built entry in {source}")
    if source.is_symlink() or any(f.is_symlink() for f in source.rglob("*")):
        raise ValueError(f"Refusing links in release input {source}")
    shutil.copytree(source, target)


def members(inputs, stage):
    """Fix the four source intervals before the first child can borrow memory."""
    table = {name: {} for name in inputs}
    start = 65536
    for name, kind in (("beach", "arrival.tide"), ("water", "softspace_vessel12.wasm"),
                       ("beach", "softspace_beach_shared.wasm"), ("brot", "softspace_brot.wasm")):
        stem, ext = kind.split(".")
        data = (inputs[name] / "space" / kind).read_bytes()
        digest = hashlib.sha256(data)
        asset = "assets/" + stem + "-" + digest.hexdigest()[:16] + "." + ext
        if not data or (inputs[name] / asset).read_bytes() != data:
            raise ValueError(f"Invalid source for {asset}")
        key = "tide" if ext == "tide" else "machine"
        table[name][key] = dict(bank=start, size=len(data),
            url=f"/{name}/{asset}", fallback=f"/{name}/space/{kind}",
            integrity="sha256-" + b64encode(digest.digest()).decode())
        # Water is linked once and takes its observer from the parent.
        # Its original binary is never sent to a worker. Reuse its interval
        # for the material common to all the children.
        if name == "water":
            del table[name][key]["bank"]
            table[name][key]["word"] = int.from_bytes(digest.digest()[:4], "little")
            continue
        start = (start + len(data) + 15) & ~15
        if start > (17 if ext == "tide" else 28)*65536:
            raise ValueError(f"Parent address range exceeded by {asset}")
        if ext == "tide":
            if start > 17*65536 - 3*9216:
                raise ValueError("Tide overlaps optical lanes")
            start = 17*65536 + 8192*4+16
    # The observer is a fifth, lazy member of the same arrival. Only its
    # validated module and three fixed working intervals survive a handoff.
    code = (inputs["water"] / "space/observer.wasm").read_bytes()
    def observer_source(name, fmt):
        return subprocess.check_output([
            str(APEX / "node_modules/.bin/esbuild"), name, "--bundle", "--minify", "--legal-comments=none",
            "--target=es2022", "--platform=browser", "--format=" + fmt], cwd=APEX)

    worker = observer_source("observer.js", "iife")
    if start + len(code) > 28*65536:
        raise ValueError("No room for the observer")
    key = hashlib.sha256(code)
    url = "/observer-" + key.hexdigest()[:16] + ".wasm"
    script = "/observer-" + hashlib.sha256(worker).hexdigest()[:16] + ".js"
    (stage / url[1:]).write_bytes(code)
    (stage / script[1:]).write_bytes(worker)
    spec = dict(bank=start, size=len(code), url=url, fallback="/water/space/observer.wasm",
                integrity="sha256-" + b64encode(key.digest()).decode())
    # The Fluid worker takes the compiled module directly. No second
    # byte bank is needed for a linker or an additional observer.
    fluid = (inputs["fluid"] / "space/fluid.wasm").read_bytes()
    seal = hashlib.sha256(fluid)
    file = "assets/fluid-" + seal.hexdigest()[:16] + ".wasm"
    if not fluid or fluid != (inputs["fluid"] / file).read_bytes():
        raise ValueError("Mismatched fluid source")
    table["fluid"]["machine"] = dict(word=int.from_bytes(seal.digest()[:4], "little"),
        size=len(fluid), url="/fluid/" + file, fallback="/fluid/space/fluid.wasm",
        integrity="sha256-" + b64encode(seal.digest()).decode())
    view = observer_source("machine.mjs", "esm")
    license_text = (APEX / "node_modules/@chenglou/pretext/LICENSE").read_bytes()
    view += b"\n/*!\n" + license_text + b"\n*/\n"
    path = "/machine-" + hashlib.sha256(view).hexdigest()[:16] + ".mjs"
    (stage / path[1:]).write_bytes(view)
    return table, dict(spec=spec, worker=script, view=path)


def link_stage(path: Path, name: str, sources: dict, observer: dict) -> str:
    """Compile the same standalone markup and boot code into a child module."""
    entry = symbols((path / "index.html").read_text(),path.parent)
    head = re.search(r"<head>(.*?)</head>", entry, re.S)[1]
    body = re.search(r"<body>(.*?)</body>", entry, re.S)[1]
    programs = re.findall(r"<script([^>]*)>(.*?)</script>", head, re.S)
    warm = re.findall(r"<script>(.*?)</script>", body, re.S)
    if name == "fluid" and not warm:
        warm = [""]
    if len(programs) != 2 or len(warm) != 1 or "document.currentScript" not in programs[0][1]:
        raise ValueError(f"Unexpected {name} boot sequence")
    module = re.search(r'src="\./(assets/index-[\w-]+\.js)"', programs[1][0])[1]
    code = (path / module).read_text()
    if "__aquariusStage" not in code:
        raise ValueError(f"Rebuild the {name} program before assembly")
    attrs = programs[0][0]
    if any('".' + item["url"][len(name)+1:] + '"' not in attrs for item in sources.values()):
        raise ValueError(f"Unmatched {name} generation")
    head = re.sub(r"<script[^>]*>.*?</script>", "", head, flags=re.S)
    # Only the scene style and source descriptor travel with an instrument.
    # Preserve the active viewport, fonts, icons and metadata throughout.
    title = re.search(r"<title>(.*?)</title>", head, re.S)[1]
    head = "".join(re.findall(r"<style>.*?</style>", head, re.S))
    if not head:
        raise ValueError("Missing scene style")
    face = "budmax-058.woff2"
    if (path / "fonts" / face).read_bytes() == (path.parent / "fonts" / face).read_bytes():
        head = re.sub(r'@font-face\{font-family:BudMax;src:url\(\./fonts/budmax-058\.woff2\)[^}]*\}', '', head)
    head += f'<script type="application/json"{attrs}></script>'
    body = re.sub(r"<script>.*?</script>", "", body, flags=re.S)
    source = ("export function install(){\n" + code + "\n}\nexport const title=" + json.dumps(title) + ",assets=" + json.dumps(head) + ",body=" + json.dumps(body) +
              ",observer=" + json.dumps(observer,separators=(",",":")) + ",sources=" + json.dumps(sources, separators=(",",":")) + ";\nexport function prepare(){\n" + warm[0] + "\n}\n")
    key = hashlib.sha256(source.encode()).hexdigest()[:16]
    target = f"assets/stage-{key}.mjs"
    (path / target).write_text(source)
    return f"/{name}/{target}"


def direct_entry(entry, code, name, sources, lens):
    # Keep the original warm-up on file previews or without isolation.
    # In the isolated edition the original tag itself opens the parent.
    def replace(m):
        args = ",".join(json.dumps(x, separators=(",", ":")) for x in (name, sources, lens))
        if "</script" in code.lower() or "</script" in args.lower():
            raise ValueError("Unsafe direct program")
        setup = ("if (globalThis.crossOriginIsolated && typeof SharedArrayBuffer !== 'undefined') {"
                 + "(()=>{" + code + "\nworld.enter(" + args + ")})();} else {" + m[2] + "}")
        return m[1] + setup + "</script>"
    linked, count = re.subn(r'(<script [^>]+>)(.*?document\.currentScript.*?)</script>',
                             replace, entry, count=1, flags=re.S)
    if not count:
        raise ValueError("Missing source tag")
    surface = (APEX / "surface.css").read_text()
    linked = linked.replace("</head>", "<style>" + surface + "</style></head>", 1)
    return linked.replace("<body>", f'<body><section id="aq-surface" data-world="{name}">', 1).replace("</body>", "</section></body>", 1)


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
        if html.count('href="https://fluid.aquariuslab.org/"') != 2:
            raise ValueError("Missing Fluid route in the index or cover")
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
        # The root and all four optical apertures must have matching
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
        program_sources, observer = members(inputs, stage)
        direct = subprocess.check_output([str(APEX / "node_modules/.bin/esbuild"), "direct.mjs",
            "--bundle", "--minify", "--format=iife", "--global-name=world", "--platform=browser",
            "--target=es2022", "--legal-comments=none"], cwd=APEX, text=True)
        modules={}
        for name, source in inputs.items():
            path = stage / name
            copy_release(source, path)
            target = f"/{name}/"
            # Limit the substitution to navigation, preserving publication
            # citations, canonical metadata, and the standalone addresses.
            href = f'href="https://{name}.aquariuslab.org/"'
            if href not in html:
                raise ValueError(f"Missing launch link for {name}")
            stage_module = link_stage(path, name, program_sources[name], observer)
            modules[name]=stage_module
            desc = json.dumps(program_sources[name], separators=(",", ":"))
            if "'" in desc or "<" in desc:
                raise ValueError("Invalid link descriptor")
            html = html.replace(href, f'href="{target}" data-stage="{stage_module}"' + f" data-sources='{desc}'")
            entry = symbols((path / "index.html").read_text(),path.parent)
            (path / "index.html").write_text(direct_entry(
                entry, direct, name, program_sources[name], observer))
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
        meta=bundle(stage,program_sources,observer,modules)
        html=symbols(html,stage).replace('<head>', '<head>'+meta, 1)
        for name in inputs:
            target=stage / name / 'index.html'
            entry=symbols(target.read_text(),stage).replace('<head>','<head>'+meta,1)
            # The existing standalone boot remains available without isolation.
            inline=b64encode((stage / 'fonts/budmax-058.woff2').read_bytes()).decode()
            entry=entry.replace('url(./fonts/budmax-058.woff2)','url(data:font/woff2;base64,'+inline+')')
            entry,n=re.subn(r'<script type="module"[^>]*?src="(\./assets/index-[\w-]+\.js)"[^>]*></script>',
                lambda m: '<script type="module">if(!globalThis.crossOriginIsolated || typeof SharedArrayBuffer==="undefined")import("'+m[1]+'")</script>',entry)
            if n!=1:raise ValueError('Missing direct bootstrap')
            target.write_text(entry)
        headers.write_text(rules)
        index.write_text(html)
        stage.rename(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--worlds", type=Path, default=APEX.parent.parent)
    args = parser.parse_args()
    assemble(args.out, args.worlds)
