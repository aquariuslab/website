"""Check the built link cards against the shared page records."""
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import urlparse

root = Path(__file__).resolve().parents[1]
site = json.loads((root / "shared/site.json").read_text())
pages = site["pages"]


class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.data = {}

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta":
            k = a.get("property") or a.get("name")
            if k in ("og:url", "og:image", "twitter:image", "og:title", "twitter:title"):
                assert k not in self.data, f"duplicate tag {k}"
                self.data[k] = a.get("content")
        elif tag == "link" and a.get("rel") == "canonical":
            self.data["canonical"] = a["href"]


for name, page in pages.items():
    image = urlparse(page["ogImage"])
    if image.hostname == "aquariuslab.org":
        asset = root / "apex/site" / image.path.lstrip("/")
        data = asset.read_bytes()
        width = page.get("ogImageWidth", site["ogImageWidth"])
        height = page.get("ogImageHeight", site["ogImageHeight"])
        assert data[:8] == b"\x89PNG\r\n\x1a\n" and data[16:24] == width.to_bytes(4, "big") + height.to_bytes(4, "big"), name
        assert asset.stem.endswith(sha256(data).hexdigest()[:12]), asset

sources = {
    "apex": "apex/site/index.html", "donate": "apex/site/donate.html",
    "research": "apex/site/research.html", "privacy": "apex/site/privacy.html",
    "terms": "apex/site/terms.html", "blog": "apex/site/blog/index.html",
    "pulsar": "apex/site/blog/pulsar/index.html",
    "computer": "computer/src/client/index.html", "bench": "bench/index.html",
}
for name, source in sources.items():
    tags = Tags()
    tags.feed((root / source).read_text().split("</head>", 1)[0])
    page, meta = pages[name], tags.data
    assert meta["og:image"] == meta["twitter:image"] == page["ogImage"], (name, meta)
    assert meta["og:title"] == meta["twitter:title"] == page["title"], (name, meta)
    assert meta["og:url"] == meta["canonical"] == page["url"], (name, meta)
print(f"verified {len(sources)} HTML heads and local image integrity for {len(pages)} routes")
