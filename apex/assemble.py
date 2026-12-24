"""Build a self-contained static site from five clean release outputs.

Run python3 apex/assemble.py OUTPUT --worlds PARENT where PARENT contains the
four aquarius-* directories after their builds. OUTPUT must be new.
The existing standalone releases remain independently addressable.
"""
from pathlib import Path
from edition import bundle, symbols
from html import escape, unescape
from html.parser import HTMLParser
from return_link import HOME, HOME_CSS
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
    def observer_source(name, fmt):
        return subprocess.check_output([
            str(APEX / "node_modules/.bin/esbuild"), name, "--bundle", "--minify", "--legal-comments=none",
            "--target=es2022", "--platform=browser", "--format=" + fmt], cwd=APEX)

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
    # Keep shared type metrics and gesture handling in the arrival.
    # Leave the computer renderer, lens workers and observer wasm out.
    view = observer_source("type.mjs", "esm")
    license_text = (APEX / "node_modules/@chenglou/pretext/LICENSE").read_bytes()
    view += b"\n/*!\n" + license_text + b"\n*/\n"
    path = "/type-" + hashlib.sha256(view).hexdigest()[:16] + ".mjs"
    (stage / path[1:]).write_bytes(view)
    return table, dict(type=path)


class InstrumentHead(HTMLParser):
    """locate the supported publication slots without rewriting other markup."""

    meta_fields = {"og:title", "twitter:title", "og:site_name"}
    content = re.compile(r"""(?<=\s)content\s*=\s*(['"])(.*?)\1""", re.I | re.S)

    def __init__(self, entry: str):
        super().__init__(convert_charrefs=False)
        self.fields = {slot: [] for slot in self.meta_fields | {"title"}}
        self.lines = [0, *(found.end() for found in re.finditer("\n", entry))]
        self.in_head = False
        self.closed_head = False
        self.title_start = None
        self.inert = []
        self.feed(entry)
        self.close()
        if not self.closed_head:
            raise ValueError("missing instrument head")

    def source_offset(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        if self.title_start is not None:
            raise ValueError("nested markup in instrument title")
        if tag == "head":
            if self.in_head or self.closed_head:
                raise ValueError("duplicate instrument head")
            self.in_head = True
            return
        if not self.in_head:
            return
        if tag in ("template", "noscript"):
            self.inert.append(tag)
        if self.inert:
            return
        if tag == "title":
            self.title_start = self.source_offset() + len(self.get_starttag_text())
        if tag != "meta":
            return
        labels = [(key, value) for key, value in attrs if key in ("name", "property")
                  and value and value.strip().casefold() in self.meta_fields]
        if not labels:
            return
        label, slot = labels[0]
        attributes = dict(attrs)
        if len(labels) != 1 or slot not in self.meta_fields or len(attrs) != 2 or set(attributes) != {label, "content"}:
            raise ValueError(f"ambiguous instrument {slot}")
        found = list(self.content.finditer(self.get_starttag_text()))
        if len(found) != 1 or unescape(found[0][2]) != attributes["content"]:
            raise ValueError(f"malformed instrument {slot} content")
        lo, hi = found[0].span(2)
        start = self.source_offset()
        self.fields[slot].append((start + lo, start + hi, start))

    def handle_startendtag(self, tag, attrs):
        if tag in ("head", "title", "template", "noscript"):
            raise ValueError(f"self-closing instrument {tag}")
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if not self.in_head:
            return
        if self.inert:
            if tag == self.inert[-1]:
                self.inert.pop()
            elif tag == "head":
                raise ValueError("instrument head ends inside inert content")
            return
        if tag == "title":
            if self.title_start is None:
                raise ValueError("unexpected instrument title end")
            self.fields["title"].append((self.title_start, self.source_offset(), self.title_start))
            self.title_start = None
        elif self.title_start is not None:
            raise ValueError("malformed instrument title")
        elif tag == "head":
            self.in_head = False
            self.closed_head = True


def world_metadata(entry: str, title: str, site_name: str) -> str:
    """project the parsed slots modeled in proofs/lean/metadata_projection/model.lean."""
    fields = InstrumentHead(entry).fields
    edits = []
    for slot in ("title", "og:title", "twitter:title"):
        if len(fields[slot]) != 1:
            raise ValueError(f"missing or duplicate instrument {slot}")
        lo, hi, _ = fields[slot][0]
        edits.append((lo, hi, escape(title)))
    site = fields["og:site_name"]
    if len(site) > 1:
        raise ValueError("duplicate instrument og:site_name")
    if site:
        lo, hi, _ = site[0]
        edits.append((lo, hi, escape(site_name)))
    else:
        _, _, start = fields["og:title"][0]
        edits.append((start, start, f'<meta property="og:site_name" content="{escape(site_name)}">\n'))
    for lo, hi, value in sorted(edits, reverse=True):
        entry = entry[:lo] + value + entry[hi:]
    return entry


def link_stage(path: Path, entry: str, name: str, sources: dict, observer: dict, title: str) -> str:
    """Compile the same standalone markup and boot code into a child module."""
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
        setup = ("(()=>{" + code + "\nworld.surface();"
                 + "if (globalThis.crossOriginIsolated && typeof SharedArrayBuffer !== 'undefined') {"
                 + "world.enter(" + args + ")} else {" + m[2] + "}})();")
        return m[1] + setup + "</script>"
    linked, count = re.subn(r'(<script [^>]+>)(.*?document\.currentScript.*?)</script>',
                             replace, entry, count=1, flags=re.S)
    if not count:
        raise ValueError("Missing source tag")
    surface = (APEX / "surface.css").read_text() + HOME_CSS
    linked = linked.replace("</head>", "<style>" + surface + "</style></head>", 1)
    return linked.replace("<body>", f'<body><section id="aq-surface" data-world="{name}">', 1).replace("</body>", "</section>" + HOME + "</body>", 1)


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
            # The paper holds mathematics typeset by katex 0.16.47 beside mathematics typeset by 0.19.1, whose
            # stylesheet travels with the edition. The names only 0.16.47 uses are styled from reader-katex.css.
            # They wait in the same inert template and reach the page with the paper's type.
            names = re.sub(r"/\*.*?\*/\s*", "", (APEX / "reader-katex.css").read_text(encoding="utf-8"), flags=re.S)
            html = re.sub(face_rule, "", html).replace("</head>", f'<template id="aq-paper-type"><style>{faces}{names}</style></template></head>', 1)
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
        registry = json.loads((APEX / "site.json").read_text())
        for name, source in inputs.items():
            path = stage / name
            copy_release(source, path)
            title = registry["pages"][name]["title"]
            world_index = path / "index.html"
            entry = world_metadata(world_index.read_bytes().decode("utf-8"), title, registry["siteName"])
            entry = symbols(entry, path.parent)
            # Limit the substitution to navigation, preserving publication
            # citations, canonical metadata, and the standalone addresses.
            href = f'href="https://{name}.aquariuslab.org/"'
            if href not in html:
                raise ValueError(f"Missing launch link for {name}")
            stage_module = link_stage(path, entry, name, program_sources[name], observer, title)
            modules[name]=stage_module
            desc = json.dumps(program_sources[name], separators=(",", ":"))
            if "'" in desc or "<" in desc:
                raise ValueError("Invalid link descriptor")
            html = html.replace(href, f'{href} data-stage="{stage_module}"' + f" data-sources='{desc}'")
            world_index.write_bytes(direct_entry(
                entry, direct, name, program_sources[name], observer).encode("utf-8"))
            for asset in re.findall(r'(?:src|href|data-[\w-]+)="\./([^"#?]+)', entry):
                if not (path / asset).is_file():
                    raise ValueError(f"Missing {name} asset {asset}")
            if isolation not in (path / "_headers").read_text():
                raise ValueError(f"Missing cross-origin isolation for {name}")
        meta=bundle(stage,program_sources,observer,modules)
        html=symbols(html,stage).replace('<head>', '<head>'+meta, 1)
        for name in inputs:
            target=stage / name / 'index.html'
            entry=symbols(target.read_bytes().decode('utf-8'),stage).replace('<head>','<head>'+meta,1)
            # The existing standalone boot remains available without isolation.
            inline=b64encode((stage / 'fonts/budmax-058.woff2').read_bytes()).decode()
            entry=entry.replace('url(./fonts/budmax-058.woff2)','url(data:font/woff2;base64,'+inline+')')
            entry,n=re.subn(r'<script type="module"[^>]*?src="(\./assets/index-[\w-]+\.js)"[^>]*></script>',
                lambda m: '<script type="module">if(!globalThis.crossOriginIsolated || typeof SharedArrayBuffer==="undefined")import("'+m[1]+'")</script>',entry)
            if n!=1:raise ValueError('Missing direct bootstrap')
            target.write_bytes(entry.encode("utf-8"))
        # This exact digest is the browser cache key on every host. Only
        # the public, immutable edition can be read across origins.
        program, = stage.glob("aquarius-*.aq")
        rules += (f"\n/{program.name}\n"
                  "  Access-Control-Allow-Origin: *\n"
                  "  Timing-Allow-Origin: *\n"
                  "  Cross-Origin-Resource-Policy: same-site\n"
                  "  Cache-Control: public, max-age=31536000, immutable\n")
        headers.write_text(rules)
        index.write_text(html)
        stage.rename(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--worlds", type=Path, default=APEX.parent.parent)
    args = parser.parse_args()
    assemble(args.out, args.worlds)
