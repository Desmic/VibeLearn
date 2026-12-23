# (task AS4) lays look.py's stills out as JPEG sheets in quality/as4/, and measures how far each far copy is from the full one at each distance.
#   python sheets.py            every sheet for whatever stills there are
import os, glob, sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, '..', '..', '..', '..')); IN = os.path.normpath(os.path.join(GAME, '..', '..', '_scratch_review', 'as4', 'stills')); OUT = os.path.join(GAME, 'quality', 'as4'); os.makedirs(OUT, exist_ok=True)
CAST = ['baker', 'gardener', 'tuner', 'weaver', 'kiter', 'child', 'twists', 'braid', 'topknot', 'cloud', 'seagreen', 'tails', 'elder', 'warden']; KINDS = ('full', 'low', 'far')
F = ImageFont.truetype('arial.ttf', 17); BG = (176, 186, 198)
def im(who, st, what, kd):
    p = os.path.join(IN, f'{who}-{st}-{what}-{kd}.png'); return Image.open(p).convert('RGB') if os.path.exists(p) else None
def grid(rows, path, labels=None, heads=None, pad=4, q=88):
    """rows of pictures (None: empty) with a label at the left of each row and one over each column"""
    cw = [max((r[i].width for r in rows if i < len(r) and r[i]), default=1) for i in range(max(len(r) for r in rows))]; rh = [max((c.height for c in r if c), default=1) for r in rows]; L = 96 if labels else 0; T = 24 if heads else 0
    s = Image.new('RGB', (L + sum(cw) + pad * len(cw), T + sum(rh) + pad * len(rh)), BG); d = ImageDraw.Draw(s); y = T
    for h, x in zip(heads or [], np.cumsum([L] + [c + pad for c in cw])): d.text((x + 4, 3), h, (20, 20, 30), F)
    for ri, r in enumerate(rows):
        x = L
        if labels: d.text((4, y + 4), labels[ri], (20, 20, 30), F)
        for i, c in enumerate(r):
            if c: s.paste(c, (x, y))
            x += cw[i] + pad
        y += rh[ri] + pad
    s.save(os.path.join(OUT, path), quality=q); print(path, s.size)
def gap(a, b):
    """how unlike two stills are: mean difference over the figure (0-255), the worst after a one-pixel blur, and the share of the outline that differs"""
    A, B = (np.asarray(x, 'f') for x in (a, b)); bgc = A[1, 1]; ma, mb = (np.abs(x - bgc).max(2) > 9 for x in (A, B)); u = ma | mb; dA, dB = (np.asarray(x.filter(ImageFilter.GaussianBlur(1)), 'f') for x in (a, b)); d = np.abs(dA - dB).mean(2)
    return [round(float(d[u].mean()), 1), round(float(np.percentile(d[u], 99)), 1), round(float((ma ^ mb).sum() / max(ma.sum(), 1)), 3)]
have = [w for w in CAST if im(w, 'cast', 'front', 'full')]; only = sys.argv[1].split(',') if len(sys.argv) > 1 else have; num = {}
if len(have) > 1: grid([[(lambda i: i.resize((i.width * 3 // 4, i.height * 3 // 4), Image.LANCZOS) if i else None)(im(w, 'cast', 'front', k)) for w in part] for part in (have[:7], have[7:]) for k in KINDS], 'all-fourteen.jpg', labels=list(KINDS) * 2)
for w in only:
    D = [16, 30, 60, 120] if w == 'warden' else [7, 12, 18]; rows, lab = [], []
    for rh in (390, 1080):
        for d in D:
            c = [im(w, 'dist', f'{d}-{rh}', k) for k in KINDS]
            if not c[0]: continue
            num.setdefault(w, {})[f'{d}m@{rh}'] = {k: gap(c[0], x) for k, x in zip(KINDS[1:], c[1:]) if x}; z = max(1, round((300 if w != 'warden' else 420) / c[0].height)); rows.append([x for x in c] + [x.resize((x.width * z, x.height * z), Image.NEAREST) if x and z > 1 else None for x in c]); lab.append(f'{d} m {rh}p')
    if rows: grid(rows, f'{w}-distances.jpg', lab, ['full', 'low', 'far', 'full x', 'low x', 'far x'], q=92)
    P = ['reach', 'gather', 'bow', 'aside', 'back'] if w == 'warden' else ['armsup', 'elbow', 'sit', 'stride', 'turned', 'back']
    if im(w, 'pose', P[0], 'full'): grid([[im(w, 'pose', p, k) for p in P] for k in KINDS], f'{w}-poses.jpg', list(KINDS), P, q=86)
    P = ['mask', 'maskside', 'jaw', 'handL', 'handR'] if w == 'warden' else ['rest', 'blink', 'smile', 'open', 'press', 'browUp', 'browSad', 'hand']
    if im(w, 'face', P[0], 'full'): grid([[im(w, 'face', p, k) for p in P] for k in (KINDS if w == 'warden' else KINDS[:2])], f'{w}-close.jpg', list(KINDS), P, q=86)
    P = ['nearrest', 'nearblink', 'nearopen']
    if im(w, 'face', P[0], 'full'): grid([[im(w, 'face', p, k) for p in P] for k in KINDS[:2]], f'{w}-eyes-mouth.jpg', list(KINDS), P, q=88)
    rows, lab = [], []
    for sd, d in (('front', 12), ('front', 18), ('front', 24), ('front', 30), ('back', 12), ('back', 24), ('back', 30), ('side', 12), ('side', 24), ('side', 30)):
        for rh in (390, 1080):
            c = [im(w, 'far', f'{d}{sd}-{rh}', k) for k in KINDS]
            if c[0] and all(c): num.setdefault(w, {})[f'{d}m {sd} @{rh}'] = {k: gap(c[0], x) for k, x in zip(KINDS[1:], c[1:])}; z = max(1, round(230 / c[0].height)); rows.append((c, [x.resize((x.width * z, x.height * z), Image.NEAREST) for x in c])); lab.append(f'{d}{sd[0]} {rh}p')
    if rows: h = (len(rows) + 1) // 2; grid([sum(([*c, *x] for c, x in rows[q::h]), []) for q in range(h)], f'{w}-farther.jpg', ['left:\n%s\nright:\n%s' % (*lab[q::h], '-')[:2] for q in range(h)], ['full', 'low', 'far', 'full x', 'low x', 'far x'] * 2, q=92)
    P = ['back', 'backR', 'side', 'up', 'upback', 'upunder'] + (['foot', 'footback'] if w == 'warden' else ['coat'])
    if im(w, 'one', 'back', 'full'): grid([[im(w, 'one', p, k) for p in P] for k in KINDS], f'{w}-onesided.jpg', list(KINDS), P, q=88)
for w, v in num.items():
    print(w); [print('   ', k, '(mean, 99th, outline share)', x) for k, x in v.items()]
json.dump(num, open(os.path.join(IN, 'gaps.json'), 'w'), indent=1)
