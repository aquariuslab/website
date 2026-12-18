"""The same Aquarius glyph as the cover index, with a direct home address."""
from pathlib import Path
import json

site = json.loads(Path(__file__).with_name("site.json").read_text())
HOME = (
    f'<a id="aq-return" href="{site["origin"]}/" aria-label="aquarius home">'
    f'<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">'
    f'<path d="{site["glyphPath"]}" fill="none" stroke="currentColor" stroke-width="2"/></svg></a>'
)
css = Path(__file__).with_name("shared_aquarius.css").read_text()
HOME_CSS = css[css.index("#aq-return {"):]
