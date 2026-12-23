"""(task HP1, the whole file) The high place's plan on one JPEG: python hp1-sheet.py <plan.json> <out.jpg>   (plan.json: tools/high-place-plan.mjs)"""
import sys, json, math, os
from PIL import Image, ImageDraw, ImageFont
P = json.load(open(sys.argv[1], encoding='utf8')); HERE = os.path.dirname(os.path.abspath(__file__)); Q = os.path.join(HERE, '..', '..', 'quality')
W = 2400; H = 3640; S = Image.new('RGB', (W, H), '#f5efe6'); D = ImageDraw.Draw(S, 'RGBA')
def F(n, b=False): return ImageFont.truetype('C:/Windows/Fonts/' + ('segoeuib.ttf' if b else 'segoeui.ttf'), n)
INK = '#2a2140'; COL = {'fold': (214, 60, 40), 'crown': (120, 60, 170), 'roof': (30, 110, 200), 'isle': (20, 130, 90)}; LET = {'fold': 'A', 'crown': 'B', 'roof': 'C', 'isle': 'D'}
def T(x, y, s, n=22, b=False, c=INK): D.text((x, y), s, font=F(n, b), fill=c)
def wrap(x, y, w, s, n=21, c=INK, b=False):
    f = F(n, b)
    for para in s.split('\n'):
        line = ''
        for q in para.split(' '):
            if D.textlength(line + q, font=f) > w: D.text((x, y), line, font=f, fill=c); y += int(n * 1.32); line = ''
            line += q + ' '
        D.text((x, y), line, font=f, fill=c); y += int(n * 1.32)
    return y
def dash(a, b, c, w=2, on=10, off=8):
    L = math.dist(a, b); n = int(L / (on + off)) + 1
    for i in range(n):
        t0 = i * (on + off) / max(L, 1); t1 = min(1, t0 + on / max(L, 1))
        if t0 < 1: D.line([(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0), (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)], fill=c, width=w)
def tag(x, y, i, r=17): D.ellipse([x - r, y - r, x + r, y + r], fill=COL[i], outline='#fff', width=2); D.text((x, y), LET[i], font=F(20, True), fill='#fff', anchor='mm')
SP = {s['id']: s for s in P['spots']}; f1 = lambda v: f'{v:.1f}'
T(40, 22, 'HP1: one high place worth the trip. Where should it stand?', 44, True)
T(40, 80, 'Four spots, drawn from the game\'s own measures, 23 December 2026. Nothing here is built, climbed or seen in the game yet. A is the one HP1 argues for.', 24)
# ── 1: the first view ──
y0 = 130; T(40, y0, '1  The first view, where he is handed the stick', 30, True)
def first(n, file, box, x, y, sc):
    im = Image.open(os.path.join(Q, 'ct1', file)).convert('RGB').crop(box); c = P['cams'][n]; im = im.resize((round(c['W'] * sc), round(c['H'] * sc)), Image.LANCZOS)
    L = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L); m = lambda v: (v[0] * sc, v[1] * sc)
    for s in P['spots']:
        q = s['first'][n]; k = COL[s['id']]
        for poly, a in ((q['leg'], 90), (q['sail'], 130), (q['top'], 170)):
            if len(poly) > 2: d.polygon([m(v) for v in poly], fill=k + (a,), outline=(255, 255, 255, 255))
        if s['id'] in ('fold', 'isle'):
            for l in q['ledges']: d.polygon([m(v) for v in l], fill=k + (170,), outline=(255, 255, 255, 220))
    im = Image.alpha_composite(im.convert('RGBA'), L).convert('RGB'); S.paste(im, (x, y))
    for s in P['spots']:
        q = s['first'][n]
        if q['out'] < .8: a = m(q['top'][0]); tag(x + a[0] - 26, max(y + 22, y + a[1] - 8), s['id'])
    return im.size
a = first('1920x1080', 'quiet-morning-1920x1080.jpg', (0, 16, 960, 556), 40, y0 + 46, 1.2); b = first('844x390', 'quiet-morning-844x390.jpg', (0, 16, 844, 406), 1212, y0 + 46, 1.364)
T(40, y0 + 700, '1920x1080. The picture is a real still (quality/ct1, before the crown and the gate are remade); the shapes are drawn over it.', 19)
x = 1212; y = y0 + 590
T(x, y, '844x390. B stands out of the picture, over its top left corner, at both sizes.', 19)
T(x, y + 34, 'D shares A\'s first three lips. Lens: an estimate, fitted to 8 and 7 known points of these two stills; off by %s and %s px.' % (f1(P['cams']['1920x1080']['off'] * 2), f1(P['cams']['844x390']['off'])), 19)
T(x, y + 62, 'A\'s lower lips are hidden by the gate\'s right leg or stand against the water beside it.', 19)
# ── 2: top view ──
y0 = 890; T(40, y0, '2  From above (north is up)', 30, True); Z = 39; ox, oz = 40 + 15 * Z, y0 + 50 + 19 * Z
X = lambda x, z: (ox + x * Z, oz + z * Z)
D.rectangle([40, y0 + 46, 1190, y0 + 46 + 31 * Z], fill='#cfe3ee'); D.rectangle([*X(9.6, -19), *(1190, y0 + 46 + 31 * Z)], fill='#9fd6de'); D.rectangle([*X(-9, -12), *X(9, 10)], fill='#e9dcc4', outline=INK, width=3)
def rect(b, fill, out=None, w=1): D.rectangle([*X(b[0], b[2]), *X(b[1], b[3])], fill=fill, outline=out, width=w)
for q in P['beds']: rect([*q['x'], *q['z']], '#d99aa8')
g = P['gate']; n = P['nest']; rect([*n['x'], *n['z']], '#b9a8c4', INK); rect([*g['x'], *g['z']], '#a98468', INK, 2)
for m in P['crown']: D.ellipse([*X(m['c'][0] - m['r'][0] * .95, m['c'][2] - m['r'][2]), *X(m['c'][0] + m['r'][0] * .95, m['c'][2] + m['r'][2])], fill=(214, 60, 70, 60), outline=(170, 30, 60, 120))
h = P['hold']; D.rectangle([*X(-9, h['z'][0]), *X(9, h['z'][1])], fill=(30, 20, 60, 70)); D.rectangle([*X(-9, h['z'][1]), *X(9, h['z'][1] + h['reach'])], fill=(30, 20, 60, 28))
way = [X(q[0], q[2]) for q in P['swifts']]; 
for i in range(len(way)): dash(way[i], way[(i + 1) % len(way)], '#30527a', 3)
for q in P['perches']: D.ellipse([X(q[0], q[2])[0] - 4, X(q[0], q[2])[1] - 4, X(q[0], q[2])[0] + 4, X(q[0], q[2])[1] + 4], fill='#30527a')
for z in P['wall']: a = X(-9.2, z[0]); D.ellipse([a[0] - 4, a[1] - 4, a[0] + 4, a[1] + 4], fill='#30527a')
D.ellipse([*X(2.5 - 2.4, -19.5 - 2.4 + 2), *X(2.5 + 2.4, -19.5 + 2.4)], outline=INK, width=2); rect([1.2, 3.8, -12.1, -11.7], '#7a4a2a')
folk = [(-3.9, 4.25), (-4.75, 6.95), (-3.85, 7.3), (3.35, 4), (2.48, 4.34), (2.13, 3.91), (-5.15, 8.12), (-4.65, 1.15), (-5.92, .88), (-1.62, -3), (-3.3, -1.3), (8.6, -.05)]
for q in folk: a = X(*q); D.ellipse([a[0] - 6, a[1] - 6, a[0] + 6, a[1] + 6], fill='#fff', outline=INK, width=2)
c = P['cams']['1920x1080']['lens']; st = (-1.2, 5.6); a = X(c[0], c[2])
for half in (40.9, -40.9):
    an = c[3] + math.radians(half); L = 30; e = (c[0] - math.sin(an) * L, c[2] - math.cos(an) * L); t = min(1, (c[2] + 18.9) / (c[2] - e[1])); dash(a, X(c[0] + (e[0] - c[0]) * t, c[2] + (e[1] - c[2]) * t) if t > 0 else a, (42, 33, 64, 140), 2)
z = X(*st); D.ellipse([z[0] - 9, z[1] - 9, z[0] + 9, z[1] + 9], fill='#0f8f86'); T(z[0] + 14, z[1] - 14, 'he starts here', 18, True)
for s in P['spots']:
    k = COL[s['id']]; old = None
    if s['id'] in ('fold', 'crown', 'isle'):
        for l in (s['ledges'][3:] if s['id'] == 'isle' else s['ledges']):
            q = l['at']; hx, hz = l['half']; rect([q[0] - hx, q[0] + hx, q[2] - hz, q[2] + hz], k + (150,), '#fff'); p = X(q[0], q[2])
            if old: D.line([old, p], fill=k, width=2)
            old = p
        D.line([old, X(s['at'][0], s['at'][2])], fill=k, width=2)
    if len(s['sail']) > 4: D.polygon([X(q[0], q[2]) for q in s['sail']], fill=k + (70,))
    q = s['at']; rect([q[0] - s['half'][0], q[0] + s['half'][0], q[2] - s['half'][1], q[2] + s['half'][1]], k + (150,), k, 3); p = X(q[0], q[2]); tag(p[0], p[1], s['id'])
A = SP['fold']['at']; 
for e in ((-8, 9), (0, 9.4), (8.2, 9), (-8.2, 1)): dash(X(A[0], A[2] + .6), X(*e), COL['fold'], 3, 6, 9)
for x, z, s in ((-14.8, -18.7, 'open air, the town side'), (10, -15.4, 'the water'), (-14.7, -13.6, 'nest wall'), (.1, -16.3, 'gap, landing (not ground\nbefore the gap is solved)'), (-8.6, -10.2, 'back court'), (-8.8, -5.9, 'JG1\'s hold, while the dark stands'), (-14.8, 1.2, 'the swifts\' way\n(WL2)'), (-1.0, 8.4, 'glide down: any corner')): D.multiline_text(X(x, z), s, font=F(18), fill=INK)
# ── 3: side views ──
sx = 1212; T(sx, y0, '3  From the side, looking north: heights and steps', 30, True); Z2 = 39; bx = sx + 14.6 * Z2; by = y0 + 46 + 13.2 * Z2; Y = lambda x, y: (bx + x * Z2, by - y * Z2)
D.rectangle([sx, y0 + 46, sx + 1148, by + 40], fill='#e4eef4'); D.rectangle([*Y(9.2, 13.2), sx + 1148, by + 40], fill='#c3e4e8'); D.rectangle([*Y(-9, .13), *Y(9, -.9)], fill='#e9dcc4', outline=INK)
for m in range(0, 13): D.line([Y(-14.6, m), Y(14.8, m)], fill=(42, 33, 64, 40)); T(sx + 4, Y(0, m)[1] - 22, str(m), 15)
D.rectangle([*Y(n['x'][0], n['y'][1]), *Y(n['x'][1], -.5)], fill='#b9a8c4', outline=INK); D.rectangle([*Y(4.6, .68), *Y(7.85, .13)], fill='#d99aa8'); D.rectangle([*Y(g['x'][0], 4.25), *Y(g['x'][1], .13)], fill='#a98468', outline=INK)
for m in P['crown']: D.ellipse([*Y(m['c'][0] - m['r'][0] * .95, m['c'][1] + m['r'][1]), *Y(m['c'][0] + m['r'][0] * .95, m['c'][1] - m['r'][1])], fill=(214, 60, 70, 60), outline=(170, 30, 60, 110))
for i in range(len(P['swifts'])): a = P['swifts'][i]; b = P['swifts'][(i + 1) % len(P['swifts'])]; dash(Y(max(-14.5, min(14.5, a[0])), a[1]), Y(max(-14.5, min(14.5, b[0])), b[1]), (48, 82, 122, 150), 2)
for s in P['spots']:
    k = COL[s['id']]; old = None
    if len(s['leg']) > 2: D.polygon([Y(q[0], q[1]) for q in s['leg']], fill=k + (50,))
    if len(s['sail']) > 4: D.polygon([Y(q[0], q[1]) for q in s['sail']], fill=k + (90,), outline=k)
    if s['id'] != 'roof':
        for l in (s['ledges'][3:] if s['id'] == 'isle' else s['ledges']):
            q = l['at']; a = Y(q[0] - l['half'][0], q[1]); b = Y(q[0] + l['half'][0], q[1] - .18); D.rectangle([*a, *b], fill=k)
            if s['id'] == 'fold': D.text(Y(q[0] + l['half'][0] + .08, q[1] + .3), f'{q[1]:.1f}', font=F(16, True), fill=k)
    q = s['at']; D.rectangle([*Y(q[0] - s['half'][0], q[1]), *Y(q[0] + s['half'][0], q[1] - .25)], fill=k); a = Y(q[0] - s['half'][0] - .5, q[1] + .3); tag(a[0], a[1], s['id']); 
def man(x, y, c='#0f8f86'): a = Y(x, y); D.rounded_rectangle([a[0] - 6, a[1] - 1.6 * Z2, a[0] + 6, a[1]], 6, fill=c)
man(A[0] - .3, A[1]); man(6.9, .68); b = P['life']['bell']['at']; a = Y(A[0] + b[0], A[1] + b[1]); D.ellipse([a[0] - 15, a[1] - 13, a[0] + 15, a[1] + 15], fill='#e0a83a', outline=INK)
for x, w_, hh, s in ((-7.8, 1.9, 2.7, 'house'), (-5.4, 1.5, 3.4, 'tower\ndrum'), (-3.3, 2.0, 1.2, 'steps')): D.rectangle([*Y(x - w_ / 2, .13 + hh), *Y(x + w_ / 2, .13)], outline=INK, fill=(255, 255, 255, 120), width=2); D.multiline_text(Y(x - w_ / 2 + .1, .13 + hh - .08), s + f'\n{hh}', font=F(16), fill=INK)
T(sx + 6, by + 8, 'White boxes: made things at the size their data gives (a spoken size changes it). A jump off the drum (3.5) reaches 4.4: A\'s fourth lip.', 17)
# the section along the sight line
yy = by + 62; T(sx, yy, '4  From the first lens to A, cut along the line of sight', 30, True); L0 = P['cams']['1920x1080']['lens']; dist = math.hypot(A[0] - L0[0], A[2] - L0[2]); Z3 = 34; gx = sx + 60; gy = yy + 50 + 11.4 * Z3
U = lambda t, y: (gx + (t + 1) * Z3 * 1.6, gy - y * Z3); D.rectangle([sx, yy + 46, sx + 1148, gy + 30], fill='#e4eef4'); D.rectangle([*U(-.6, .13), *U(dist + 1.5, -.5)], fill='#e9dcc4')
T0 = math.tan(math.radians(26)); dash(U(0, L0[1]), U(dist + 1, L0[1] + (dist + 1) * T0), INK, 2); T(*U(8.0, 7.4), 'top of the picture', 17)
D.line([U(0, L0[1]), U(dist, A[1])], fill=COL['fold'], width=4); D.rectangle([*U(dist - 1.1, A[1]), *U(dist + 1.1, A[1] - .25)], fill=COL['fold']); D.line([U(dist, A[1]), U(dist + .2, .68)], fill=COL['fold'] + (120,), width=12)
e = SP['fold']['eye'][1]; 
for t in (dist - 2.0, dist - 6, dist - 11): dash(U(dist - .9, e), U(t, .13), '#0f8f86', 3)
T(*U(dist - 5.2, 1.0), 'his line back down: nothing stands in it', 17, True, '#0f6f68'); D.ellipse([U(0, L0[1])[0] - 8, U(0, L0[1])[1] - 8, U(0, L0[1])[0] + 8, U(0, L0[1])[1] + 8], fill=INK); T(*U(-.8, 3.3), 'the lens, 2.1 m up', 17); T(*U(dist - 3.6, A[1] + .55), f'A: {A[1]} m', 20, True, COL['fold'])
hgt = math.dist(L0[:3], A); T(sx + 8, gy + 4, f'{hgt:.0f} m from the lens. The scale along the ground is 1.6 times the height\'s.', 17)
# ── 5: the views back ──
y0 = 2170; T(40, y0, '5  What he sees when he turns round (blocks, not art: 52 degrees tall as in the game, from his eyes at the edge, looking at the middle of the court)', 30, True)
def view(s, x0, y0, w, h):
    im = Image.new('RGB', (w, h), '#bcd8ee'); d = ImageDraw.Draw(im, 'RGBA'); eye = s['eye']; at = (0, .13, 3.2); f = [at[i] - eye[i] for i in range(3)]; L = math.hypot(*f); f = [v / L for v in f]; rr = (-f[2], 0, f[0]); L = math.hypot(*rr); rr = [v / L for v in rr]; u = (rr[1] * f[2] - rr[2] * f[1], rr[2] * f[0] - rr[0] * f[2], rr[0] * f[1] - rr[1] * f[0]); k = h / 2 / T0
    cam = lambda p: (sum((p[i] - eye[i]) * rr[i] for i in range(3)), sum((p[i] - eye[i]) * u[i] for i in range(3)), sum((p[i] - eye[i]) * f[i] for i in range(3)))
    def poly(ps, c, out=None):
        q = [cam(p) for p in ps]; o = []
        for i in range(len(q)):
            a, b = q[i], q[(i + 1) % len(q)]
            if a[2] > .1: o.append(a)
            if (a[2] > .1) != (b[2] > .1): t = (.1 - a[2]) / (b[2] - a[2]); o.append(tuple(a[j] + (b[j] - a[j]) * t for j in range(3)))
        if len(o) > 2: d.polygon([(w / 2 + v[0] / v[2] * k, h / 2 - v[1] / v[2] * k) for v in o], fill=c, outline=out)
    poly([(-300, -30, -300), (300, -30, -300), (300, -30, 300), (-300, -30, 300)], '#e3dbe8'); poly([(40, -8, -200), (40, -8, 200), (40, 80, 200), (40, 80, -200)], '#5fc3cf'); poly([(9.6, -6, -60), (40, -6, -60), (40, -6, 90), (9.6, -6, 90)], '#3fa9bb')
    poly([(-9, .13, -12), (9, .13, -12), (9, .13, 10), (-9, .13, 10)], '#ead9bd', INK); it = []
    def box(x, y, z, c):
        ctr = (sum(x) / 2, sum(y) / 2, sum(z) / 2)
        def go():
            fs = [([(x[i], y[0], z[0]), (x[i], y[1], z[0]), (x[i], y[1], z[1]), (x[i], y[0], z[1])], (x[i], ctr[1], ctr[2])) for i in (0, 1)] + [([(x[0], y[0], z[i]), (x[1], y[0], z[i]), (x[1], y[1], z[i]), (x[0], y[1], z[i])], (ctr[0], ctr[1], z[i])) for i in (0, 1)] + [([(x[0], y[1], z[0]), (x[1], y[1], z[0]), (x[1], y[1], z[1]), (x[0], y[1], z[1])], (ctr[0], y[1], ctr[2]))]
            for q, m in sorted(fs, key=lambda v: -math.dist(v[1], eye)): poly(q, c, (60, 40, 60, 160))
        it.append((math.dist(ctr, eye), go))
    for q in P['beds']: box(q['x'], (.13, .13 + q['h']), q['z'], (205, 130, 150, 255))
    for q in (((-9, -8.7), (-12, 10)), ((8.7, 9), (-12, 10))): box(q[0], (.13, .97), q[1], (244, 230, 205, 255))
    box(n['x'], n['y'], n['z'], (180, 160, 195, 255))
    (box(g['x'], g['y'], g['z'], (165, 128, 100, 255)) if s['id'] != 'roof' else None)
    for m in P['crown']:
        def go(m=m):
            pts = []
            for i in range(14):
                for j in range(7): a = i / 14 * 6.283; b = (j / 6 - .5) * 3.1; pts.append(cam((m['c'][0] + m['r'][0] * math.cos(b) * math.cos(a), m['c'][1] + m['r'][1] * math.sin(b), m['c'][2] + m['r'][2] * math.cos(b) * math.sin(a))))
            pts = [(w / 2 + v[0] / v[2] * k, h / 2 - v[1] / v[2] * k) for v in pts if v[2] > .3]
            if len(pts) > 20: xs = [v[0] for v in pts]; ys = [v[1] for v in pts]; d.ellipse([min(xs), min(ys), max(xs), max(ys)], fill=(200, 45, 60, 255), outline=(150, 20, 50, 255))
        it.append((math.dist(m['c'], eye), go))
    for q in folk + [(st[0], st[1])]:
        def go(q=q): a = cam((q[0], .13, q[1])); b = cam((q[0], 1.8, q[1])); (d.line([(w / 2 + a[0] / a[2] * k, h / 2 - a[1] / a[2] * k), (w / 2 + b[0] / b[2] * k, h / 2 - b[1] / b[2] * k)], fill='#0f8f86' if q == st else INK, width=6) if a[2] > .3 and b[2] > .3 else None)
        it.append((math.dist((q[0], .9, q[1]), eye), go))
    for _, go in sorted(it, key=lambda v: -v[0]): go()
    S.paste(im, (x0, y0)); D.rectangle([x0, y0, x0 + w, y0 + h], outline=COL[s['id']], width=4); tag(x0 + 26, y0 + 26, s['id'])
for i, s in enumerate(P['spots']): view(s, 40 + i * 584, y0 + 50, 568, 320)
# ── 6: the four side by side ──
y0 = 2570; T(40, y0, '6  Side by side', 30, True); cx = [40, 430, 920, 1410, 1900]; rows = [('', [LET[s['id']] + '  ' + s['name'] for s in P['spots']])]
def fv(s, n): q = s['first'][n]; return f"{q['size'][0]} x {q['size'][1]} px, {q['seen'] * 100:.0f} % of it seen" if q['out'] < .8 else 'out of the picture'
rows += [('Height of its floor', [f"{s['at'][1]} m" for s in P['spots']]), ('In the first view, 1920x1080', [fv(s, '1920x1080') for s in P['spots']]), ('In the first view, 844x390', [fv(s, '844x390') for s in P['spots']]), ('Of what is seen, over the water', [f"{s['first']['1920x1080']['overWater'] * 100:.0f} %" if s['first']['1920x1080']['out'] < .8 else '-' for s in P['spots']]),
  ('Front court seen from up there', [f"{s['court']['seen'] * 100:.0f} %" + (f" (crown hides {s['court']['crown'] * 100:.0f}, gate {s['court']['gate'] * 100:.0f})" if s['court']['seen'] < .995 else '') for s in P['spots']]),
  ('Jumps from the paving', [f"{len(s['ways'][0]['steps']) + (0 if s['id'] == 'crown' else 1)}" for s in P['spots']]), ('Largest rise and gap', [f"{max(t['rise'] for t in s['ways'][0]['steps']):.2f} up, {max(t['gap'] for t in s['ways'][0]['steps']):.2f} across" for s in P['spots']]),
  ('While the dark stands (JG1\'s hold)', [('shut: it stands in the hold' if any(t['wind'] > 90 for t in s['ways'][0]['steps']) else f"open, but wind to {max(t['wind'] for t in s['ways'][0]['steps']):.0f} m/s on a lip") for s in P['spots']]), ('Swifts\' way passes at', [f"{s['swifts']:.0f} m" for s in P['spots']]), ('Leans on another package', ['no: stands in the bed', 'PT1 rebuilds the crown', 'TN1 replaces the roof', 'TN1 (roof is a step)'])]
y = y0 + 48
for r, (a, vs) in enumerate(rows):
    if r % 2: D.rectangle([40, y - 3, 2360, y + 27], fill=(42, 33, 64, 16))
    T(cx[0], y, a, 20, True)
    for i, v in enumerate(vs): T(cx[i + 1], y, v, 20, r == 0, COL[P['spots'][i]['id']] if r == 0 else INK)
    y += 31
# ── 7: where a way up stops working; 8: words ──
y0 = y + 22; T(40, y0, '7  Where a way up stops working', 30, True); px, py, pw, ph = 100, y0 + 60, 620, 380; GX = lambda v: px + v / 4.2 * pw; GY = lambda v: py + ph - v / 1.8 * ph; D.rectangle([px, py, px + pw, py + ph], fill='#fff', outline=INK)
for v in (0, 1, 2, 3, 4): T(GX(v) - 5, py + ph + 4, str(v), 16)
for v in (0, .5, 1, 1.5): T(px - 40, GY(v) - 10, str(v), 16); D.line([(px, GY(v)), (px + pw, GY(v))], fill=(42, 33, 64, 40))
T(px + 200, py + ph + 26, 'gap, edge to edge (m), at a walk of 3.15 m/s', 17); T(px + 6, py + 4, 'rise (m)', 17)
for c, k in zip(P['curves'], ('#c7bfd6', '#8f82ad', '#5a4a86')):
    pts = {}
    for q in c['walk']: pts[round(q[0], 2)] = q[1] + P['lip']
    line = [(GX(a), GY(b)) for a, b in sorted(pts.items()) if a > max(pts, key=pts.get) and 0 <= b <= 1.8 and a < 4.2]
    if line: line = [(GX(0), line[0][1])] + line; D.line(line, fill=k, width=5); T(line[1][0] + 4 if False else GX(.08), line[0][1] - 24, f"jump of {c['height']} m", 16, True, k)
for s in P['spots']:
    for t in s['ways'][0]['steps']: a = (GX(t['gap']), GY(t['rise'])); D.ellipse([a[0] - 7, a[1] - 7, a[0] + 7, a[1] + 7], fill=COL[s['id']] + (190,), outline='#fff')
wrap(px + pw + 24, py, 420, 'Each dot is one step of a way on foot. Under a line, that jump makes it. JG1 says 1.19 m, give or take .2, plus a .22 m lip; the numbers are the game\'s own leap flown in plain node, and no hand has felt them.\nAll of A\'s steps hold at the lowest jump. If his jump fell under about .75 m, only a made thing or a mount would get him up.\nGlide down from A: %.0f m as JG1 flies it, %.0f to %.0f m over JG1\'s range. The far corner of the court is 18 m off, the landing past the gap %.0f m.' % (SP['fold']['glide']['asFlown'] or 0, SP['fold']['glide']['slope3'], SP['fold']['glide']['slope5'], SP['fold']['glide']['far']), 19)
x = 1230; T(x, y0, '8  Why A, and what speaks against it', 30, True); fo = SP['fold']['first']
yb = wrap(x, y0 + 48, 1130, 'For A: it stands in open picture between the gate and the crest of the water, nearly whole (94 %%) at both sizes. From its edge nothing hides the front court. Looking to its middle, the crimson tree is at the right edge of the picture and the water just out of it on the left: he has to turn for it. It stands in a bed that is solid today, in nobody else\'s building.\nAgainst A, the strongest: it makes the middle of the first picture busier. Gate, red halls, hanging isles and crest already meet there, and a fourth shape may read as one more roof and call to nobody. Only a still in the game can settle that. A thin, dark silhouette with one glint of brass is the answer to try.\nAlso: its foot takes part of the east bed, about an eighth of what is seen of it lies over the water (the water\'s edge read off the still by eye), and a glide from it reaches past the gap: JG1 has to stop that until the gap is solved.\nWhat calls: an old bell under the sail turns slowly and catches the sun; a ribbon runs from the point.\nWho is there: the Bell-singer, singing into it, after one note for a century. A proposal for CT1.\nThe Warden: from A one looks at him across the whole court, %.0f m off, and then the scene puts Zip on his mark. It would be a hard cut from a height; the scene\'s owner may want him to come down first.\nThe dark: JG1\'s hold is felt to z -2.4, over some of A\'s lips. It should reach .8 m there, not 2.2.' % SP['fold']['warden'], 20)
wrap(40, H - 110, 2320, 'Sources: OA_PLACE, OA_TREE_LOOK, OA_ARCADE, OA_BEDS (src/worlds/first-words-city.ts); place.json; leafCards (src/city/court-paint.ts); PLAY_PROBLEMS; SWIFTS; LEAP_FEEL, LEAP_HOLDS and src/kit/leap.ts; court x -9 to 9, z -12 to 10 (src/facade.ts). Roof 4.25 is from the briefs. People: first-words-court-acting.ts. The running speed (5 m/s) is a stand-in until FT1\'s STRIDE_SPEEDS. RD1\'s mounts may fly from x -21 to 30, z -30 to 21, up to 15 m: all four spots are inside, so whichever is chosen must be solid to them.', 18)
S.save(sys.argv[2], quality=88); print(S.size, 'table ends', y, 'words end', yb)
