"""(task TQ1) the look runs as sheets: python tq1-sheet.py <look folder of one size> <out folder> tiers|copies|walk|loss|all
tiers: a view per row, a tier per column   copies: a size per column, full / low / far per row, the chosen one framed   walk: full over chosen   loss, all: pairs"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
L, O, what = sys.argv[1].replace('\\', '/').rstrip('/'), sys.argv[2], sys.argv[3]; os.makedirs(O, exist_ok=True); size = os.path.basename(L)
F = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 17)


def cell(p, w, h, label, frame=None):
    c = Image.new('RGB', (w, h + 24), '#15171c')
    if p and os.path.exists(p):
        im = Image.open(p).convert('RGB'); k = min(w / im.width, h / im.height); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS if k < 1 else Image.NEAREST); c.paste(im, ((w - im.width) // 2, 24 + (h - im.height) // 2))
    d = ImageDraw.Draw(c); d.text((4, 0), label, font=F, fill='#ffd98a' if frame else '#e8e8e8')
    if frame: d.rectangle((0, 24, w - 1, h + 23), outline='#ffb020', width=3)
    return c


def sheet(rows, name):
    W = max(sum(c.width + 4 for c in r) for r in rows); H = sum(max(c.height for c in r) + 4 for r in rows); s = Image.new('RGB', (W, H), '#000'); y = 0
    for r in rows:
        x = 0
        for c in r: s.paste(c, (x, y)); x += c.width + 4
        y += max(c.height for c in r) + 4
    p = f'{O}/{name}-{size}.jpg'; s.save(p, quality=90); print(p, s.size)


if what == 'tiers':
    T = [t for t in ['high', 'medium', 'medium-shafts', 'low-post', 'low-was'] if os.path.isdir(f'{L}/tiers-{t}')]
    for n, V in (('tiers-1', ['first', 'tree', 'wide']), ('tiers-2', ['face', 'dusk', 'lake']), ('tiers-3', ['down', 'sun'])):
        rows = [[cell(f'{L}/tiers-{t}/{v}.jpg', 620, 288 if size == '844' else 350, f'{v}: {t}') for t in T] for v in V]; sheet(rows, n)
elif what == 'copies':
    R = json.load(open(f'{L}/court/copies.json'))
    for who in dict.fromkeys(r['who'] for r in R):
        rows = []
        for side in ('front', 'back'):
            S = [r for r in R if r['who'] == who and r['side'] == side]
            for c in ('full', 'low', 'far'): rows.append([cell(f"{L}/court/{r['files'][c]}", 230, 230, f"{side} {c} {r['px']} px" + (' blocked' if r['blocked'] else ''), r['chosen'] == c) for r in S])
        sheet(rows, 'copies-' + who)
elif what == 'walk':
    R = json.load(open(f'{L}/court/walk.json')); rows = []
    for key in dict.fromkeys((r['who'], r['px']) for r in R):
        S = [r for r in R if (r['who'], r['px']) == key]
        for c in ('full', 'chosen'): rows.append([cell(f"{L}/court/{r['files'][c]}", 260, 260, f"{key[0]} {key[1]} px, {c if c == 'full' else r['worn']}") for r in S])
    sheet(rows, 'walk')
elif what == 'loss':
    D = f'{L}/' + ('court' if os.path.exists(f'{L}/court/loss-play-before.jpg') else 'loss')
    sheet([[cell(f'{D}/{n}-{k}.jpg', 800, 372 if size == '844' else 450, f'{t}: {k}') for k in ('before', 'first', 'later')] for n, t in (('loss-was', 'as the checkout is'), ('loss-play', 'mended, in play'), ('loss-card', 'mended, pause card open'))], 'loss')
elif what == 'all':
    sheet([[cell(f'{L}/court/all-{v}-{c}.jpg', 1100, 510 if size == '844' else 620, f'{v}: ' + ('everybody full' if c == 'full' else 'by size')) for c in ('full', 'chosen')] for v in ('first', 'wide')], 'people-all')
