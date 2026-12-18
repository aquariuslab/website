"""Index safe insertion boundaries without changing the published paper."""
from html.parser import HTMLParser
import json
import re


class Blocks(HTMLParser):
    """Only split complete sibling blocks. Leave math, figures and tables intact."""
    containers = {"article", "section", "div", "ul", "li"}
    empty = {"area", "base", "br", "col", "embed", "hr", "img", "input",
             "link", "meta", "param", "source", "track", "wbr"}

    def __init__(self, text):
        super().__init__()
        self.lines = [0] + [m.end() for m in re.finditer(r"\n", text)]
        self.nodes = []
        self.parents = []
        self.feed(text)
        self.close()
        assert not self.parents and len(self.nodes) == 1

    def location(self):
        row, col = self.getpos()
        return self.lines[row - 1] + col

    def handle_starttag(self, tag, attrs):
        if tag in self.empty:
            return
        parent = self.parents[-1] if self.parents else self.nodes
        if parent is None or tag not in self.containers:
            self.parents.append(None)
            return
        start = self.location()
        children = []
        parent.append([start, start + len(self.get_starttag_text()), children])
        self.parents.append(children)

    def handle_endtag(self, tag):
        if tag not in self.empty and self.parents.pop() is not None:
            stop = self.location()
            parent = self.parents[-1] if self.parents else self.nodes
            parent[-1].extend([stop, stop + len(tag) + 3])


def write_parts(folder, text):
    start, _, sections, end, _ = Blocks(text).nodes[0]
    assert start == 0 and len(sections) == 14
    front = text[:sections[1][0]] + text[end:]
    (folder / "paper-start.html").write_text(front, encoding="utf-8")
    # UTF-8 offsets into the exact file served at the direct reading route.
    parts = []
    pos = byte = 0

    def offset(k):
        nonlocal pos, byte
        assert k >= pos
        byte += len(text[pos:k].encode())
        pos = k
        return byte

    def add(depth, left, right):
        if right > left:
            parts.append([depth, offset(left), offset(right)])

    def split(depth, left, right, children):
        for start, content, nested, end, stop in children:
            if stop - start > 32000 and nested:
                add(depth, left, content)
                split(depth + 1, content, end, nested)
                left = stop
            elif stop - left > 32000:
                add(depth, left, start)
                left = start
        add(depth, left, right)

    split(0, sections[1][0], end, sections[1:])
    plan = dict(bytes=len(text.encode()), parts=parts)
    (folder / "paper-parts.json").write_text(json.dumps(plan, separators=(",", ":")), encoding="utf-8")
