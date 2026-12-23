# (task JG1) The leap's curves as one picture, from tools/leap-table.mjs --curves <json>.   python jg1-curves.py <curves.json> <out.jpg>
import json, sys
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1], encoding='utf-8')); C = d['curves']; W, H = 1800, 1330
im = Image.new('RGB', (W, H), '#fbf6ef'); g = ImageDraw.Draw(im)
def font(s, b=False):
    try: return ImageFont.truetype('C:/Windows/Fonts/' + ('segoeuib.ttf' if b else 'segoeui.ttf'), s)
    except OSError: return ImageFont.load_default()
F, B, S = font(20), font(26, True), font(17); INK, GRID = '#2c2350', '#e2d8d6'; COL = {'rise': '#d8622e', 'top': '#e8a33a', 'fall': '#2c2350', 'glide': '#0f9d92', 'back': '#999999', 'foot': '#2c2350'}
def panel(x0, y0, w, h, title, names, xi, xmax, ymax, xl, yl, sx, sy):
    g.text((x0, y0 - 44), title, font=B, fill=INK); X = lambda v: x0 + v / xmax * w; Y = lambda v: y0 + h - v / ymax * h
    v = 0
    while v <= xmax + 1e-6: g.line([X(v), y0, X(v), y0 + h], fill=GRID); g.text((X(v), y0 + h + 6), f'{v:g}', font=S, fill=INK, anchor='ma'); v = round(v + sx, 3)
    v = 0
    while v <= ymax + 1e-6: g.line([x0, Y(v), x0 + w, Y(v)], fill=GRID); g.text((x0 - 8, Y(v)), f'{v:g}', font=S, fill=INK, anchor='rm'); v = round(v + sy, 3)
    g.text((x0 + w, y0 + h + 28), xl, font=S, fill=INK, anchor='ra'); g.text((x0 - 8, y0 - 10), yl, font=S, fill=INK, anchor='rb')
    for n, (name, lab, dx, dy) in enumerate(names):
        p = C[name]['pts']
        for a, b in zip(p, p[1:]):
            if a[xi] <= xmax and b[xi] <= xmax: g.line([X(a[xi]), Y(a[2]), X(b[xi]), Y(b[2])], fill=COL[a[3]], width=4)
        m = max(p, key=lambda q: q[2]) if xi == 1 and len(p) < 400 else p[len(p) // 2]
        if lab: q = min(p, key=lambda q: abs(q[xi] - dx)); g.text((X(q[xi]) + 6, Y(q[2]) - dy), lab, font=F, fill=INK)
    return X, Y
panel(90, 90, 760, 400, 'Height over time', [('a jump, walking (3.15 m/s)', 'a jump', .74, 26), ('a short tap of a key', 'a tap', .39, 28), ('a jump kept: he opens', 'kept: he opens', 1.05, 30)], 0, 1.8, 1.4, 'seconds', 'm', .2, .2)
p = C['a jump kept: he opens']['pts']; X = lambda v: 90 + v / 1.8 * 760; Y = lambda v: 490 - v / 1.4 * 400
for a in p[::6]: g.ellipse([X(a[0]) - 2, Y(a[4]) - 2, X(a[0]) + 2, Y(a[4]) + 2], fill='#b0a0c0')
g.text((X(1.02), Y(.14)), 'dots: how far the lens follows him', font=S, fill='#8a7a9a')
panel(960, 90, 760, 400, 'Height over distance, level ground', [('a jump, walking (3.15 m/s)', 'walking, 3.15 m/s', 2.6, 40), ('a jump at a run (5 m/s)', 'at 5 m/s', 4.05, 50), ('the same at 5 m/s', '5 m/s, open', 5.2, 34), ('a jump kept: he opens', '', 4, 24)], 1, 8, 1.4, 'metres along', 'm', 1, .2)
g.line([960 + 5.1 / 8 * 760, 90, 960 + 5.1 / 8 * 760, 490], fill='#c23a5a', width=2); g.text((960 + 5.1 / 8 * 760 + 6, 96), 'the gap, 5.1 m', font=S, fill='#c23a5a')
g.line([960, 490 - .85 / 1.4 * 400, 960 + 760, 490 - .85 / 1.4 * 400], fill='#c23a5a', width=1); g.text((960 + 754, 490 - .85 / 1.4 * 400 - 4), 'the rail, .85 m', font=S, fill='#c23a5a', anchor='rb')
panel(90, 640, 1630, 560, 'Off something high, open, a full push', [('off a rail (.85 m), open', 'off a rail', 6.4, 40), ('off 4.5 m, open', 'off 4.5 m (the nest wall)', 9, 36), ('off 9 m, open', "off 9 m (the great tree's top)", 14, 36)], 1, 42, 11, 'metres along (the court is 18 by 22 m; its longest way across is 28 m)', 'm', 2, 1)
f = d['feel']; g.text((90, 1262), f"Colours: rising, the soft top, open, falling.   height {f['height']} m, glide {f['glide']['speed']} m/s along and {f['glide']['sink']} m/s down ({f['glide']['speed'] / f['glide']['sink']:.1f} to 1).   From src/kit/leap.ts in plain node; nobody has felt it.", font=F, fill=INK)
x = 90
for k, n in (('rise', 'rising'), ('top', 'the soft top'), ('glide', 'open'), ('fall', 'falling')): g.line([x, 1306, x + 40, 1306], fill=COL[k], width=6); g.text((x + 48, 1306), n, font=F, fill=INK, anchor='lm'); x += 210
im.save(sys.argv[2], quality=88)
