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

assert len(data['catalog']) == 43
assert set(data['catalog']) == {p['id'] for p in data['prompts']} | set(data['diagnostic'])
assert all('count' not in p for p in data['prompts'])
for image in data['diagnostic'].values():
    local_file(root, image)
for page in (root/'zh/index.html', root/'en/index.html'):
    html = page.read_text()
    assert html.index('id="atlas"') < html.index('id="replay"') < html.index('id="training"') < html.index('id="results"')
    assert 'dataBook' not in html
print('OK: 43 game nodes, no sample counts, evaluation after PPO.')

assert data['profiles'].keys() == data['catalog'].keys()
for game, profile in data['profiles'].items():
    for field in ('play', 'unit', 'rule'):
        assert len(profile[field]) == 2 and all(profile[field]), (game, field)
    rows = profile.get('rows', [])
    if profile.get('source') == 'paired':
        assert len(rows) == 2 and profile['seed'] and profile['goal'] > 0
        for raw, score in rows:
            assert abs(score - min(1, raw / profile['goal'])) < 1e-6, game
        for offset in (0, 18):
            local_file(root, f"media/clip-{profile['game'] + offset}.mp4")
    elif profile.get('source') in ('oracle', 'sft'):
        assert len(rows) == 1, game
    else:
        assert not rows and profile.get('source') is None, game
    assert all(raw is not None and 0 <= score <= 1 for raw, score in rows), game
print('OK: bilingual game profiles, paired replay assets, score ranges and targets.')

for path in ('en/index.html', 'zh/index.html'):
    article = (root / path).read_text()
    sections = re.findall(r'<section [^>]*id="([^"]+)"', article)
    assert sections[:10] == ['hero','atlas','learning','replay','native','sim','pipeline','training','results','test']
    assert '<dialog' not in article and '<a class="dataBadge"' not in article
    assert '配对差值' not in article and '逐游戏配对分析' not in article
    assert 'NVIDIA H20' in article and 'P50' in article and 'P95' in article
    assert 'Coming soon' in article and 'disabled' in article
print('OK: stage order, inline inspector, timing and pending joint training.')

profiles = data['profiles']
assert len({p['genre'][0] for p in profiles.values()}) == 5
assert {g for g,p in profiles.items() if p['turnBased']} == {'game2048', 'wordle', 'minesweeper'}
assert sum(bool(p['reward']) for p in profiles.values()) == 18
for p in profiles.values():
    assert all(p['genre']) and len(p['genre']) == 2
    if p['reward'] is not None:
        assert len(p['reward']) == 2 and all(p['reward'])
for path in ('en/index.html','zh/index.html'):
    article = (root / path).read_text()
    assert 'timeBox simTime' in article and 'timeBox realTime' in article
    assert 'timeHub' not in article and 'FLAPPY　/　PPO' not in article
print('OK: two clocks, five genres, step-based games and reward descriptions.')
for lang in ('zh','en'):
    page = (root / lang / 'index.html').read_text()
    assert page.index('id="atlas"') < page.index('class="dataBadge"') < page.index('id="learning"')
    assert page.count('class="dataBadge"') == 1
    assert 'SFT 起点需要逐游戏验收' not in page and 'Check the SFT checkpoint game by game' not in page
    for anchor in ('recording-notes','capture-budget','parallel','wallms','budgetDraw','coverage','balancing'):
        assert page.count(f'id="{anchor}"') == 1, anchor
print('OK: overview metric, recording notes, timing examples and article anchors.')
