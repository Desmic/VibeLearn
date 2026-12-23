"""(task LT1) grey thumbnails, their numbers, and the light plan on paper. No game window.
python lt1-grey.py paper <folder with plan.json> <out folder>       the painted-over court and pool, today's scenes in grey, the plan as a picture
python lt1-grey.py stills <out.jpg> <name=file[@x0,y0,x1,y1]> ...   any stills side by side: colour over grey, with numbers
Numbers: brightness 0 to 100 in grey on a small copy (160 wide), lettering included: median of the bottom third / of the top third, the
darkest tenth, the lightest tenth; `shade colour`: the mean saturation (0 to 100, HSV) of the darkest third. A compass, not a pass mark."""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

Q = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def font(n):
    for f in ('segoeui.ttf', 'arial.ttf'):
        try: return ImageFont.truetype(f, n)
        except OSError: pass
    return ImageFont.load_default()
def load(spec):
    f, _, box = spec.partition('@'); im = Image.open(f if os.path.isabs(f) else os.path.join(Q, f)).convert('RGB')
    return im.crop(tuple(int(v) for v in box.split(','))) if box else im
def grey(im): s = im.convert('L'); return s.resize((160, max(1, round(160 * im.height / im.width))), Image.LANCZOS)
def nums(im):
    a = np.asarray(grey(im), float) / 2.55; h = a.shape[0]
    c = np.asarray(im.resize((a.shape[1], h), Image.LANCZOS), float); hi, lo = c.max(2), c.min(2); sat = np.where(hi > 0, (hi - lo) / np.maximum(hi, 1), 0) * 100
    return dict(sat=sat[a <= np.percentile(a, 100 / 3)].mean(), bottom=np.median(a[-(h // 3):]), top=np.median(a[:h // 3]), dark=np.percentile(a, 10), light=np.percentile(a, 90))
def say(n): return f"bottom {n['bottom']:.0f} / top {n['top']:.0f}  darkest {n['dark']:.0f}  lightest {n['light']:.0f}  shade colour {n['sat']:.0f}"

def sheet(cells, out, w=940, cols=2, title=''):
    F, f = font(20), font(17); cells = [(n, im.resize((w, round(w * im.height / im.width)), Image.LANCZOS), nums(im)) for n, im in cells]
    gw = w // 2; rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
    H = sum(max(c[1].height + 34 + round(gw * c[1].height / w) + 12 for c in r) for r in rows) + (40 if title else 0)
    S = Image.new('RGB', (cols * (w + 10) + 10, H + 10), '#15151b'); d = ImageDraw.Draw(S); y = 10
    if title: d.text((12, y), title, font=F, fill='#ffffff'); y += 40
    for r in rows:
        for i, (n, im, k) in enumerate(r):
            x = 10 + i * (w + 10); d.text((x, y), n, font=F, fill='#ffe2a8'); S.paste(im, (x, y + 30))
            g = im.convert('L').resize((gw, round(gw * im.height / w)), Image.LANCZOS).convert('RGB'); yy = y + 34 + im.height; S.paste(g, (x, yy))
            # and as three flat values, the order alone
            a = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(5)).resize(g.size), float) / 2.55; p = np.where(a < 38, 30, np.where(a < 62, 128, 225)).astype('uint8')
            S.paste(Image.fromarray(p).convert('RGB').resize((gw - 6, g.height)), (x + gw + 6, yy)); d.rectangle((x, yy, x + min(gw, 560), yy + 22), fill='#15151b'); d.text((x + 4, yy), say(k), font=f, fill='#ffffff')
        y += max(c[1].height + 34 + round(gw * c[1].height / w) + 12 for c in r)
    S.save(out, quality=88); print(out, S.size)
    for n, _, k in cells: print('  ', n, '|', say(k))

# ── painting over a still ──
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
srgb = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.clip(a, 0, None) ** (1 / 2.4) - .055)
class Paint:
    def __init__(s, im): s.w, s.h = im.size; s.a = lin(np.asarray(im, float) / 255); s.src = s.a.copy(); s.rng = np.random.default_rng(7)
    def poly(s, pts, soft=8): m = Image.new('L', (s.w, s.h)); ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)), float) / 255
    def oval(s, x, y, rx, ry, soft=8): m = Image.new('L', (s.w, s.h)); ImageDraw.Draw(m).ellipse((x - rx, y - ry, x + rx, y + ry), fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)), float) / 255
    def mul(s, m, rgb): s.a *= 1 + m[..., None] * (np.array(rgb) - 1)
    def add(s, m, rgb): s.a += m[..., None] * np.array(rgb)
    def level(s, m, to, keep=.35, tint=(1, 1, 1), mix=0):
        """a region brought to one brightness (0 to 100 in grey), its own light and dark kept by `keep`; its colour goes toward `tint` by `mix` (the
        colour that bounces into shade), else is only multiplied by it"""
        lum = np.array([.2126, .7152, .0722]); L = np.clip(s.a @ lum, 1e-4, None); mid = np.exp(np.average(np.log(L), weights=m + 1e-9)); want = lin(np.array(to / 100)) * (L / mid) ** keep
        c = s.a / L[..., None]; v = np.array(tint, float); c = c * (1 - mix) + v / (v @ lum) * mix if mix else c * v; s.a = s.a * (1 - m[..., None]) + c * want[..., None] * m[..., None]
    def leaves(s, size, cut, stretch=3.):
        """broken light: soft blots in clusters, drawn wide as the ground is seen"""
        def n(z): return np.asarray(Image.fromarray((s.rng.random((max(2, int(s.h / z * stretch)), max(2, int(s.w / z)))) * 255).astype('uint8')).resize((s.w, s.h), Image.BICUBIC), float) / 255
        return np.clip((n(size * 4) * .45 + n(size) * .35 + n(size * .45) * .2 - cut) / .06, 0, 1)
    def edge(s, m, dx, rgb, k):
        """light on the side of a figure the sun is on"""
        s.add(np.clip(m - np.roll(m, dx, axis=1) * .98, 0, 1) * k, rgb)
    def body(s, *parts): return np.maximum.reduce([s.poly(q, .8) for q in parts])
    def done(s): return Image.fromarray((np.clip(srgb(s.a), 0, 1) * 255).astype('uint8'))

VIOLET = (.30, .22, .62); BLUE = (.20, .27, .60)   # what bounces into the shade, linear

def court(im):   # quiet01 of quality/ct1/quiet-morning-1920x1080.jpg, 960x540
    P = Paint(im); yy = np.mgrid[0:P.h, 0:P.w][0]
    zip_ = P.body([(297, 326), (310, 313), (326, 315), (327, 336), (318, 343), (306, 342)], [(300, 344), (324, 344), (329, 376), (328, 397), (302, 397), (306, 374)], [(300, 348), (298, 366), (289, 374), (294, 386), (288, 399), (281, 376)], [(328, 375), (347, 394), (343, 400), (326, 380)],
        [(302, 396), (315, 396), (309, 438), (303, 471), (295, 471), (302, 430)], [(317, 396), (327, 396), (331, 424), (325, 458), (337, 479), (314, 482), (319, 452), (322, 424)], [(300, 350), (320, 345), (356, 370), (376, 384), (372, 386), (348, 373)])
    not_ = 1 - zip_
    wall = P.poly([(556, 192), (960, 8), (960, 330), (760, 302), (600, 285)], 5); P.level(wall, 53, .45, (.9, 1, 1.1))
    P.level(P.poly([(330, 0), (960, 0), (960, 8), (560, 188), (335, 178)], 5), 65, .6, (.96, 1, 1.06))
    P.level(P.poly([(288, 188), (548, 188), (548, 338), (505, 338), (500, 250), (350, 250), (348, 338), (288, 338)], 4) * not_, 24, .7, VIOLET, .45)
    P.add(P.poly([(352, 268), (498, 268), (498, 328), (352, 328)], 8) * not_, (.20, .14, .05))   # the street beyond the arch, in sun
    P.level(P.poly([(0, 196), (290, 200), (290, 322), (0, 372)], 14) * not_, 25, .8, VIOLET, .3)      # the stall and the trunk, the picture's dark side
    P.mul(P.poly([(0, 0), (300, 0), (330, 110), (250, 190), (0, 190)], 12), (.62, .5, .62)); P.add(P.poly([(200, 0), (285, 0), (334, 110), (312, 150), (285, 70)], 10), (.22, .06, .0))
    P.level(P.poly([(620, 300), (960, 330), (960, 430), (760, 430), (760, 400), (630, 380)], 8), 36, .8, VIOLET, .25)
    ground = P.poly([(0, 372), (290, 322), (560, 340), (640, 385), (760, 405), (760, 440), (960, 505), (960, 540), (0, 540)], 5)
    folk = np.maximum(P.poly([(447, 300), (490, 300), (490, 392), (447, 392)], 5), P.poly([(505, 290), (625, 290), (632, 402), (525, 402)], 6)); P.a = P.a * 1; stay = P.a.copy()
    P.level(ground * not_, 30, .4, VIOLET, .62); P.a = P.a * (1 - folk[..., None]) + stay * np.array((.62, .55, .66)) * folk[..., None]
    patch = P.oval(338, 462, 165, 26, 6) * np.clip(P.leaves(40, .33) + P.oval(330, 466, 105, 18, 6), 0, 1); far = P.poly([(350, 338), (560, 342), (640, 384), (560, 402), (380, 384)], 8) * P.leaves(30, .42)
    coins = P.leaves(20, .60) * np.clip((yy - 395) / 60, 0, 1) * .7
    lit = np.clip(np.maximum.reduce([patch, far * .85, coins]), 0, 1) * ground * not_ * (1 - folk); P.a = P.a * (1 - lit[..., None]) + P.src * np.array([1.2, 1.06, .80]) * lit[..., None]
    P.level(P.poly([(300, 470), (338, 478), (505, 540), (415, 540)], 3) * not_, 23, .4, VIOLET, .7)   # his own shade, toward us
    P.mul(zip_, (.74, .68, .8)); P.edge(zip_, 2, (1.0, .84, .52), .75)
    return P.done()

def pool(im):   # q6/pool/pool-play of quality/zm1/15-walk-run-pool-near-v5.jpg, 960x540, Zip v5
    P = Paint(im); yy = np.mgrid[0:P.h, 0:P.w][0]
    zip_ = P.body([(310, 303), (319, 287), (353, 293), (353, 308), (337, 332), (320, 327)], [(296, 342), (314, 334), (344, 333), (362, 339), (349, 373), (340, 410), (308, 410), (307, 367)], [(296, 339), (310, 355), (302, 388), (290, 429), (280, 424), (284, 393), (293, 365)], [(351, 337), (364, 347), (378, 408), (374, 416), (362, 414), (349, 367)],
        [(308, 398), (326, 403), (321, 538), (301, 537), (311, 521), (306, 483)], [(330, 403), (344, 398), (360, 460), (365, 508), (376, 517), (352, 524), (353, 501), (343, 470)], [(311, 332), (344, 330), (380, 437), (387, 458), (378, 464), (357, 411), (324, 347)])
    not_ = 1 - zip_; card = P.poly([(388, 388), (632, 388), (632, 417), (388, 417)], 1); stay = P.a.copy()
    P.mul(np.ones((P.h, P.w)), (.84, .95, 1.03))
    P.level(P.poly([(700, 262), (960, 108), (960, 368), (720, 348), (640, 338)], 6), 43, .4, (.88, .98, 1.14))
    P.level(P.poly([(560, 0), (960, 0), (960, 100), (640, 245), (545, 150)], 8), 58, .5, (.88, .99, 1.14))
    P.level(P.poly([(215, 120), (510, 120), (500, 210), (420, 245), (260, 230)], 12), 38, .8, BLUE, .25); P.level(P.poly([(0, 60), (150, 90), (215, 170), (230, 330), (0, 380)], 16), 42, .8, BLUE, .3)
    P.level(P.poly([(490, 230), (740, 125), (740, 260), (660, 335), (500, 335)], 10), 26, .8, BLUE, .25)
    P.level(P.oval(456, 268, 48, 48, 5), 62, .5, (.94, .99, 1.05))   # the seal: a pale moon, next, not first
    ground = P.poly([(0, 392), (180, 358), (520, 352), (740, 378), (890, 440), (960, 490), (960, 540), (0, 540)], 6); water = P.oval(430, 387, 164, 29, 2)
    dry = ground * (1 - P.oval(430, 387, 172, 33, 2)) * not_; P.level(dry, 29, .5, BLUE, .55)
    P.level(dry * np.clip(P.oval(640, 372, 170, 12, 7) * P.leaves(40, .36), 0, 1), 60, .4, (1.0, 1, 1))   # the sun comes over the rock and lies along the far rim
    P.level(water * not_, 70, .25, (.8, 1.03, 1.04)); P.add(water * not_ * np.clip(1 - np.abs(yy - 378) / 14, 0, 1) * (.35 + .65 * P.leaves(16, .5, 7.)), (.30, .32, .27))
    P.level(P.poly([(304, 530), (374, 522), (560, 540), (330, 540)], 4) * not_, 19, .4, BLUE, .6)
    P.a = P.a * (1 - card[..., None]) + stay * card[..., None]
    P.mul(zip_, (.60, .66, .84)); P.edge(zip_, 2, (.86, .95, 1.0), .7)
    return P.done()

def table(plan, out):
    R = json.load(open(os.path.join(plan, 'plan.json'), encoding='utf8')); F, f, b = font(24), font(17), font(19); rh = 132; W = 1900
    S = Image.new('RGB', (W, 96 + rh * len(R)), '#15151b'); d = ImageDraw.Draw(S)
    d.text((16, 10), 'The light of the first level, as the data has it (task LT1; court and pool tried in the game; the rest is only data)', font=F, fill='#ffffff')
    for x, t in ((16, 'scene'), (250, 'the sun from above (he walks up the page), its height'), (640, 'sky'), (770, 'sun'), (860, 'shade'), (955, 'numbers'), (1330, 'what the eye should land on, and the order of dark and light')): d.text((x, 58), t, font=f, fill='#9fb0c8')
    for i, r in enumerate(R):
        y = 92 + i * rh; d.rectangle((0, y, W, y + rh - 6), fill='#20202a' if i else '#2a2020'); d.text((16, y + 10), r['id'], font=F, fill='#ffe2a8')
        d.text((16, y + 46), f"comes in {r['secs']} s" if i and r['secs'] else 'at once, on a cut' if i else 'one light, all level', font=f, fill='#c8d0dc');
        if i: d.text((16, y + 70), 'sun stays' if r['sun'] == R[i - 1]['sun'] else f"sun turns {r['turn']:g} s" if r['turn'] else 'sun on the cut', font=f, fill='#c8d0dc')
        cx, cy, q = 330, y + 62, 48; d.ellipse((cx - q, cy - q, cx + q, cy + q), outline='#667'); a = np.radians(r['sun'][0]); sx, sy = cx - np.sin(a) * q, cy - np.cos(a) * q
        d.line((sx, sy, cx + np.sin(a) * q, cy + np.cos(a) * q), fill='#556', width=2); d.polygon([(cx, cy - 11), (cx - 6, cy + 7), (cx + 6, cy + 7)], fill='#ff9a5e'); d.ellipse((sx - 9, sy - 9, sx + 9, sy + 9), fill=r['sunColor'])
        hx, hy = 430, y + 100; e = np.radians(r['sun'][1]); d.line((hx, hy, hx + 150, hy), fill='#667', width=2); ex, ey = hx + np.cos(e) * 105, hy - np.sin(e) * 105; d.line((hx, hy, ex, ey), fill='#556', width=2); d.ellipse((ex - 9, ey - 9, ex + 9, ey + 9), fill=r['sunColor']); d.text((hx, hy + 2), f"{r['sun'][0]:.0f}° round, {r['sun'][1]:.0f}° up", font=f, fill='#c8d0dc')
        c = [np.array(Image.new('RGB', (1, 1), r[k]).getpixel((0, 0)), float) for k in ('zenith', 'mid', 'horizon')]
        for j in range(rh - 26): u = j / (rh - 27) * 2; v = c[0] + (c[1] - c[0]) * u if u < 1 else c[1] + (c[2] - c[1]) * (u - 1); d.line((640, y + 10 + j, 740, y + 10 + j), fill=tuple(int(q) for q in v))
        d.rectangle((770, y + 10, 835, y + rh - 16), fill=r['sunColor']); d.rectangle((860, y + 10, 925, y + rh - 16), fill=r['shade'])
        for j, t in enumerate((f"sun {r['sunIntensity']}   shade {r['shadeK']}   fill {r['hemiIntensity']}", f"edge light {r['rimK']}   exposure {r['exposure']}" + (f"   a cloud's shade {r['cloudK']}" if r.get('cloudK') else ''), f"the wall of water at {r['wall']:.2f} (today 1.09)")): d.text((955, y + 14 + j * 30), t, font=f, fill='#e6ebf2')
        d.text((1330, y + 8), r['eye'], font=b, fill='#ffffff')
        for j, k in enumerate(('dark', 'middle', 'bright')):
            if r.get(k): d.text((1330, y + 38 + j * 26), f"{k}: {r[k]}", font=f, fill=('#8f9ad0', '#b9c2cc', '#fff0c8')[j])
    S.save(out, quality=90); print(out, S.size)

if __name__ == '__main__':
    if sys.argv[1] == 'stills': sheet([(a.split('=', 1)[0], load(a.split('=', 1)[1])) for a in sys.argv[3:]], sys.argv[2])
    else:
        plan, out = sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True); p34 = load('authoring/concepts/out/34-wind-print-habitat-chatgpt-20261217.png')
        c0, q0 = load('quality/ct1/quiet-morning-1920x1080.jpg@0,16,960,556'), load('quality/zm1/15-walk-run-pool-near-v5.jpg@1920,0,2880,540')
        sheet([('The court at the hand-over: today', c0), ('The same still, painted over: the light intended', court(c0)), ('Painting 34', p34)], f'{out}/paper-court.jpg')
        sheet([('The pool: today (Zip v5)', q0), ('The same still, painted over: the light intended', pool(q0)), ('Painting 34', p34)], f'{out}/paper-pool.jpg')
        W, T = 'quality/cm2/r2-way-1920-b-658883c60b16.jpg', 'quality/ts4/r2-beyond-1920.jpg'
        sheet([('after the loss', load(f'{W}@0,180,320,360')), ('the dark of the way', load(f'{T}@0,540,480,810')), ('door', load(f'{W}@640,360,960,540')), ('gap', load(f'{W}@1280,360,1600,540')), ('the pool', load(f'{W}@0,540,320,720')), ('the seal', load(f'{W}@320,720,640,900')), ('after the seal', load(f'{W}@1600,900,1920,1080')), ('painting 34', p34)], f'{out}/today-in-grey.jpg', 470, 4, 'The level as it is, in colour, in grey and in three values (small stills: the numbers are rough)')
        table(plan, f'{out}/plan-table.jpg')
