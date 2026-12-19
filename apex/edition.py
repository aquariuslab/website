"""One authenticated arrival shared by the cover, reader and four instruments."""
import base64
import subprocess
import hashlib
import json
from pathlib import Path
import re
import struct

from paper_faces import reader


def symbols(html, stage):
    # Browser icon selection follows document.baseURI on every Back. Keep
    # the same Aquarius mark through those moves. Installed icons remain
    # ordinary per-scope manifest URLs.
    mark = base64.b64encode((stage / 'favicon.svg').read_bytes()).decode('ascii')
    html = re.sub(r'<link rel="icon"[^>]*>', '', html)
    return html.replace('</head>', '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' + mark + '"></head>', 1)


def bundle(stage, programs, lens, modules):
    data = bytearray()
    index = {}

    def add(name, raw=None):
        if name in index:
            raise ValueError('Duplicate member ' + name)
        if raw is None:
            raw = (stage / name.lstrip('/')).read_bytes()
        if name.endswith(('.woff2', '.tide')):
            # The tide and fonts are already compressed. The reader borrows it directly.
            packed = raw
        else:
            # Use the same gzip reader for code and paper. Keep the search at build time.
            packed = subprocess.check_output([
                "node", "-e", "require('@gfx/zopfli').gzipAsync(require('fs').readFileSync(0),"
                "{numiterations:15}).then(data=>process.stdout.write(data))"
            ], input=raw, cwd=Path(__file__).parent)
        index[name] = [len(data), len(packed), len(raw)]
        data.extend(packed)

    for src in [*modules.values(), lens['type']]:
        add(src)
    for name, specs in programs.items():
        for spec in specs.values():
            add(spec['url'])
        for worker in sorted((stage / name / 'assets').glob('*.js')):
            if 'worker-' in worker.name or worker.name.startswith('step-'):
                add('/' + str(worker.relative_to(stage)))
    add('/water/space/softspace-optics-worker.js')
    add('/liquidlight_core.wasm')
    add('/softshell.wasm')
    # Store the opening once. Only the bundled reader uses the smaller
    # span and its offsets. Keep the public manuscript and index intact.
    body = (stage / 'paper-body.html').read_bytes()
    front = (stage / 'paper-start.html').read_bytes()
    plan = json.loads((stage / 'paper-parts.json').read_bytes())
    first, last = plan['parts'][0][1], plan['parts'][-1][2]
    if plan['bytes'] != len(body) or front != body[:first] + body[last:]:
        raise ValueError('paper opening and body differ')
    for item in plan['parts']:
        if not first <= item[1] < item[2] <= last:
            raise ValueError('invalid paper span')
        item[1] -= first
        item[2] -= first
    plan['bytes'] = last - first
    add('/paper-start.html', front)
    add('/paper-parts.json', json.dumps(plan, separators=(',', ':')).encode())
    add('/paper-body.html', body[first:last])
    for path in ('paper.css','katex/katex.min.css'):
        add('/' + path)
    face = reader(stage)
    for folder in ['fonts','katex/fonts']:
        for font in sorted((stage / folder).glob('*.woff2')):
            # The cover carries these faces inline. The direct entry
            # carries its own BudMax. Neither requires a book copy.
            if font.name not in {'budmax-058.woff2','aq-mono-regular.woff2'}:
                add('/' + str(font.relative_to(stage)), face(font))
    directory = json.dumps(dict(segments=index, modules=modules), separators=(',', ':')).encode()
    payload = struct.pack('<I',len(directory)) + directory + data
    digest = hashlib.sha256(payload)
    file = 'aquarius-' + digest.hexdigest()[:20] + '.aq'
    (stage / file).write_bytes(payload)
    sri = 'sha256-' + base64.b64encode(digest.digest()).decode('ascii')
    return ('<meta name="aq-edition" content="/' + file + '" data-integrity="' + sri +
            '" data-bytes="' + str(len(payload)) + '">')
