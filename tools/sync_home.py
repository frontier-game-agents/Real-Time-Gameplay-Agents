"""Refresh the English root page after editing en/index.html."""
from pathlib import Path
import re

site = Path(__file__).resolve().parents[1]
english = (site / 'en/index.html').read_text(encoding='utf-8')
root = re.sub(r'((?:href|src)=")\.\./', r'\g<1>./', english)
(site / 'index.html').write_text(root, encoding='utf-8')
