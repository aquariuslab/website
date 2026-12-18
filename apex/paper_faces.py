"""Build the reading faces from the published characters and original fonts.

Run python3 paper_faces.py after a change to the article or type. Only this
regeneration uses fonttools 4.69.1 and brotli. Ordinary builds use the source
face automatically if the document or font has changed.
"""
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import io
import json
import re


FACES = Path(__file__).resolve().parent / 'paper-faces'
PAGES = ('paper-start.html', 'paper-body.html', 'paper.css', 'katex/katex.min.css')


def stamp(site):
    return {name: sha256((site / name).read_bytes()).hexdigest() for name in PAGES}


def reader(site):
    seal = json.loads((FACES / 'seal.json').read_text())
    faces = seal['faces'] if seal['paper'] == stamp(site) else {}

    def face(path):
        rel = str(path.relative_to(site))
        src = path.read_bytes()
        if rel in faces and sha256(src).hexdigest() == faces[rel][0]:
            packed = (FACES / rel).read_bytes()
            if sha256(packed).hexdigest() == faces[rel][1]:
                return packed
        return src
    return face


def characters(site):
    # Keep every character of the paper in each face that contains it.
    # Include mathematical pseudo-elements, spaces, case and punctuation.
    chars = set(map(chr, range(32, 127))) | set(map(chr, range(0x2000, 0x2070)))
    chars.update('♒︎\u00a0\u00ad\u00a9\u00ae\u00b7\u2212\u00d7\u25a0\ufeff')

    class Text(HTMLParser):
        def handle_data(self, text):
            chars.update(text.lower() + text.upper() + text)

    page = Text()
    for name in PAGES:
        text = (site / name).read_text(encoding='utf-8')
        if name.endswith('.html'):
            page.feed(text)
        else:
            chars.update(text)
            for n in re.findall(r'\\([0-9a-fA-F]{1,6})', text):
                chars.add(chr(int(n, 16)))
    page.close()
    return set(map(ord, chars))


def build(site):
    from fontTools import subset
    from fontTools.ttLib import TTFont

    chars = characters(site)
    faces = {}
    for folder in ('fonts', 'katex/fonts'):
        for path in sorted((site / folder).glob('*.woff2')):
            if path.name in ('budmax-058.woff2', 'aq-mono-regular.woff2'):
                continue
            raw = path.read_bytes()
            font = TTFont(io.BytesIO(raw), recalcTimestamp=False)
            required = set(font.getBestCmap()) & chars
            opts = subset.Options()
            opts.name_IDs = ['*']
            opts.name_languages = ['*']
            opts.layout_features = ['*']
            opts.notdef_outline = True
            opts.recalc_timestamp = False
            tool = subset.Subsetter(options=opts)
            tool.populate(unicodes=chars)
            tool.subset(font)
            target = io.BytesIO()
            font.save(target)
            data = target.getvalue()
            if len(data) >= len(raw):
                continue
            result = TTFont(io.BytesIO(data))
            assert set(result.getBestCmap()) >= required
            original = TTFont(io.BytesIO(raw))
            for key in (0, 1, 2, 4, 5, 6, 13, 14):
                assert result['name'].getDebugName(key) == original['name'].getDebugName(key)
            rel = str(path.relative_to(site))
            out = FACES / rel
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(data)
            faces[rel] = [sha256(raw).hexdigest(), sha256(data).hexdigest()]
    (FACES / 'seal.json').write_text(json.dumps(dict(paper=stamp(site), faces=faces), indent=2) + '\n')


if __name__ == '__main__':
    build(Path(__file__).resolve().parent / 'site')
