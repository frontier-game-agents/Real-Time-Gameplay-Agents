"""Check a Pages checkout using the Python standard library."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json
import re

root = Path(__file__).resolve().parents[1]

def local_file(base, ref):
    parts = urlsplit(ref)
    if parts.scheme in {'http', 'https'}:
        return
    assert not parts.scheme and not parts.netloc and not parts.path.startswith('/'), ref
    if not parts.path:
        return
    path = (base / parts.path).resolve()
    assert root in path.parents or path == root, ref
    if path.is_dir():
        path = path / 'index.html'
    assert path.is_file() and path.stat().st_size, path

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.anchors = set()
        self.path = path
        self.feed(path.read_text(encoding='utf-8'))
        self.close()
        assert self.anchors <= self.ids, self.anchors - self.ids

    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, attrs['id']
            self.ids.add(attrs['id'])
        for key in ('href', 'src', 'poster'):
            if key in attrs:
                ref = attrs[key]
                if ref.startswith('#'):
                    self.anchors.add(ref[1:])
                local_file(self.path.parent, ref)

assert (root / '.nojekyll').exists()
en = (root / 'en/index.html').read_text(encoding='utf-8')
assert (root / 'index.html').read_text(encoding='utf-8') == re.sub(
    r'((?:href|src)=")\.\./', r'\g<1>./', en
), 'Run python3 tools/sync_home.py after editing the English article.'
assert Page(root / 'index.html').ids == Page(root / 'en/index.html').ids == Page(root / 'zh/index.html').ids
for ref in re.findall(r'url\(([^)]+)\)', (root/'style.css').read_text(encoding='utf-8')):
    local_file(root, ref.strip('"\''))
data = json.loads((root/'data/records.js').read_text(encoding='utf-8').split('=', 1)[1])
for key in ['wall', *data['times']]:
    local_file(root, f'media/clip-{key}.mp4')
for images in [*data['pics'], *(row['images'] for row in data['prompts'])]:
    for ref in images:
        local_file(root, ref)
for key, rows in data['times'].items():
    assert len(rows) == len(data['captures'][key]) + 1, key
    assert all(a[0]<b[0] for a,b in zip(rows, rows[1:])), key
assert len({len(row) for row in data['series']}) == 1
print('OK: bilingual pages, section links, local assets, clip timings and chart series.')
