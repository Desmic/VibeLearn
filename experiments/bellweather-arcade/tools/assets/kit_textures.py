"""Painted-looking tileables for the year-4000 kit (task P1-K part 2), made by script (numpy + pillow), until the supervisor's
projected paint-overs come. One texture per kit material (tools/assets/build_kit.py MATS), 512 px for a metre (the bible's
512 px/m on props) and a half-size copy for phones (`-256`). Every texture tiles: each stroke and mark is drawn again one
tile to each side.
  saidstone   rose-cream with horizontal glyph strata 2-6 cm apart (invented marks: arcs, dots, bars; never letters)
  bellbrass   warm brass, lit strokes on the upper half of each 25 cm band, darker in its recesses, engraved glyph bands
  alloy       pale bronze-grey, smooth, with root-like ridges along its length where it grew
  weft        coral nano-fibre with a woven grid at 1 cm
  hardlight   scan lines every 6 mm (an emissive map: the game tints it teal)
  glyphline   the bridge's crawling glyph edge: a row of glyphs, 1 m long, 12.5 cm tall (emissive)
  glass       the window's lantern glass (not tiled): a warm room behind a cool reflected band
Colours: docs/WORLD-BIBLE.md section 2 (palette). Brush strokes 3-8 cm long (15-40 px), hue varied by about 4%, painted
occlusion in shadow ink, no painted cast shadows, no highlight more than 20% above the lit mid.

  PY=/tmp/claude-0/P1T/venv/bin/python
  $PY tools/assets/kit_textures.py --out public/props/kit/tex [--sheet authoring/props/kit/tileables.jpg]
Deterministic: the same seeds give the same bytes.
"""
import argparse, colorsys, math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 512          # px per tile (one metre)
SS = 2           # supersampling while painting


def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def jitter(rgb, r, hue=.04, val=.06, sat=.05):
    h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in rgb])
    h = (h + r.uniform(-hue, hue) * .25) % 1; v = min(1, max(0, v * (1 + r.uniform(-val, val)))); s = min(1, max(0, s * (1 + r.uniform(-sat, sat))))
    return tuple(int(c * 255) for c in colorsys.hsv_to_rgb(h, s, v))


class Canvas:
    """A tile painted at SS x: every mark is drawn at its place and one tile to each side, so the result tiles."""
    def __init__(self, base, w=S, h=S):
        self.w, self.h = w * SS, h * SS
        self.im = Image.new('RGB', (self.w, self.h), base)
        self.layer = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.layer)

    def flush(self):
        self.im = Image.alpha_composite(self.im.convert('RGBA'), self.layer).convert('RGB')
        self.layer = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.layer)

    def wrap(self, fn, x, y):
        for ox in (-self.w, 0, self.w):
            for oy in (-self.h, 0, self.h):
                fn(x + ox, y + oy)

    def stroke(self, x, y, length, angle, width, rgba, bend=0.0):
        def draw(x0, y0):
            pts = []
            for k in range(7):
                t = k / 6 - .5
                pts.append((x0 + math.cos(angle) * length * t - math.sin(angle) * bend * (t * t - .25) * length,
                            y0 + math.sin(angle) * length * t + math.cos(angle) * bend * (t * t - .25) * length))
            self.d.line(pts, fill=rgba, width=max(1, int(width)), joint='curve')
            r = width / 2
            for p in (pts[0], pts[-1]): self.d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=rgba)
        self.wrap(draw, x, y)

    def glyph(self, x, y, size, rgba, r, width=None):
        """One invented glyph: two or three of arc, dot, bar, hook, round (x, y) in a box `size` tall (px at SS)."""
        width = width or max(1, size * .13)
        parts = r.sample(['arc', 'dot', 'bar', 'hook', 'ring', 'tick'], r.choice((2, 2, 3)))
        def draw(x0, y0):
            for p in parts:
                cx, cy = x0 + r.uniform(-.25, .25) * size, y0 + r.uniform(-.25, .25) * size
                if p == 'arc':
                    a0 = r.choice((0, 90, 180, 270)); rr = size * r.uniform(.3, .45)
                    self.d.arc([cx - rr, cy - rr, cx + rr, cy + rr], a0, a0 + r.choice((120, 180, 220)), fill=rgba, width=int(width))
                elif p == 'dot':
                    rr = width * .9; self.d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=rgba)
                elif p == 'bar':
                    L = size * r.uniform(.35, .6); a = r.choice((0, math.pi / 2, math.pi / 5))
                    self.d.line([(cx - math.cos(a) * L / 2, cy - math.sin(a) * L / 2), (cx + math.cos(a) * L / 2, cy + math.sin(a) * L / 2)], fill=rgba, width=int(width))
                elif p == 'hook':
                    L = size * .45; self.d.line([(cx, cy - L / 2), (cx, cy + L / 3)], fill=rgba, width=int(width))
                    rr = L / 4; self.d.arc([cx, cy + L / 3 - rr, cx + 2 * rr, cy + L / 3 + rr], 0, 180, fill=rgba, width=int(width))
                elif p == 'ring':
                    rr = size * .16; self.d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=rgba, width=int(width))
                else:
                    L = size * .25; self.d.line([(cx - L / 2, cy + L / 2), (cx + L / 2, cy - L / 2)], fill=rgba, width=int(width))
        # the same glyph at every wrap offset: fix the random choices first
        state = r.getstate(); first = True
        for ox in (-self.w, 0, self.w):
            for oy in (-self.h, 0, self.h):
                r.setstate(state); draw(x + ox, y + oy)

    def out(self, w=None, h=None):
        return self.im.resize((w or self.w // SS, h or self.h // SS), Image.LANCZOS)


def brush_field(c, r, base, n, length=(15, 40), width=(3, 7), alpha=(18, 46), angle=0.0, spread=.35, palette=None, bend=.25):
    for _ in range(n):
        col = jitter(r.choice(palette) if palette else base, r)
        c.stroke(r.uniform(0, c.w), r.uniform(0, c.h), r.uniform(*length) * SS, angle + r.uniform(-spread, spread), r.uniform(*width) * SS,
                 (*col, r.randint(*alpha)), bend=r.uniform(-bend, bend))


def saidstone(seed=11):
    r = random.Random(seed); lit, mid, shade = hexrgb('#F3CDBA'), hexrgb('#E2A89A'), hexrgb('#A86E78')
    base = tuple(int(a * .6 + b * .4) for a, b in zip(lit, mid))
    c = Canvas(base)
    brush_field(c, r, base, 900, palette=[lit, mid, base, lit], alpha=(20, 50)); c.flush()
    # strata: horizontal bands 2-6 cm apart (10-30 px), each a faint darker line with glyph marks along it
    gaps = []
    while sum(gaps) < S: gaps.append(r.uniform(10, 30))
    k = S / sum(gaps); ys = list(np.cumsum([g * k for g in gaps]))        # the strata's period is the tile
    for yy in ys:
        Y = yy * SS
        for x in range(0, c.w, 6 * SS):
            c.stroke(x + r.uniform(0, 6 * SS), Y + r.uniform(-1, 1) * SS, r.uniform(20, 40) * SS, r.uniform(-.04, .04), 1.6 * SS, (*shade, 34))
        x = r.uniform(0, 30) * SS
        while x < c.w:
            if r.random() < .55: c.glyph(x, Y - 4.5 * SS, r.uniform(6, 9) * SS, (*shade, r.randint(50, 85)), r, width=1.1 * SS)
            x += r.uniform(9, 22) * SS
    c.flush()
    # painted occlusion speckle in the grain (shadow ink, faint) and lighter wear strokes
    brush_field(c, r, hexrgb('#2C2350'), 120, length=(6, 14), width=(2, 3), alpha=(8, 18), spread=1.5)
    brush_field(c, r, lit, 160, length=(8, 20), width=(1, 2), alpha=(30, 60))
    c.flush(); return c.out()


def bellbrass(seed=12):
    r = random.Random(seed); lit, mid, shade = hexrgb('#F2D49A'), hexrgb('#C99A4E'), hexrgb('#7E5A2E')
    c = Canvas(mid)
    brush_field(c, r, mid, 700, palette=[mid, mid, tuple(int(a * .55 + b * .45) for a, b in zip(lit, mid)), tuple(int(a * .6 + b * .4) for a, b in zip(mid, shade))], alpha=(22, 55), spread=.15)
    c.flush()
    # 25 cm bands (128 px): lit strokes in the upper part of each band, darker near its lower edge (soft, not a shadow)
    for k in range(4):
        y0 = k * 128 * SS
        brush_field_band(c, r, y0 + 8 * SS, y0 + 60 * SS, lit, 110, alpha=(16, 34))
        brush_field_band(c, r, y0 + 92 * SS, y0 + 124 * SS, shade, 90, alpha=(14, 30))
        # an engraved glyph band 3 cm tall at the band's middle: incised dark marks with a lit lower edge
        yg = y0 + 76 * SS
        for edge, col in ((-1.6, (*shade, 150)), (1.6, (*lit, 70))):
            c.stroke(c.w / 2, yg - 9 * SS + edge * SS * .6, c.w * 1.02, 0, 1.2 * SS, col)
            c.stroke(c.w / 2, yg + 9 * SS + edge * SS * .6, c.w * 1.02, 0, 1.2 * SS, col)
        x = 4 * SS; st = r.getstate()
        while x < c.w:
            s2 = r.random()
            c.glyph(x, yg, 12 * SS, (*shade, 170), r, width=1.6 * SS)
            x += r.uniform(14, 19) * SS
        c.flush()
        r.setstate(st); x = 4 * SS
        while x < c.w:
            c.glyph(x + .9 * SS, yg + 1.1 * SS, 12 * SS, (*lit, 60), r, width=1.0 * SS)
            x += r.uniform(14, 19) * SS
        c.flush()
    brush_field(c, r, lit, 90, length=(10, 30), width=(1, 2), alpha=(40, 70), spread=.08)   # edge wear: thin light strokes
    c.flush(); return c.out()


def brush_field_band(c, r, y0, y1, col, n, alpha):
    for _ in range(n):
        cc = jitter(col, r)
        c.stroke(r.uniform(0, c.w), r.uniform(y0, y1), r.uniform(18, 40) * SS, r.uniform(-.12, .12), r.uniform(4, 9) * SS, (*cc, r.randint(*alpha)))


def alloy(seed=13):
    r = random.Random(seed); base = hexrgb('#C8AE8E'); lit = hexrgb('#E8D8BE'); shade = hexrgb('#8E7A6A')
    c = Canvas(base)
    brush_field(c, r, base, 650, palette=[base, base, lit, tuple(int(a * .7 + b * .3) for a, b in zip(base, shade))], alpha=(18, 40), angle=math.pi / 2, spread=.12)
    c.flush()
    # root-like ridges: wandering lines down the length (v), branching; a light upper edge and a darker lower one
    for k in range(9):
        x = r.uniform(0, c.w); y = r.uniform(0, c.h); ang = math.pi / 2 + r.uniform(-.2, .2)
        for step in range(40):
            nx, ny = x + math.cos(ang) * 14 * SS, y + math.sin(ang) * 14 * SS
            w = (2.6 - step / 22) * SS
            if w < .6 * SS: break
            c.stroke((x + nx) / 2 + 1.2 * SS, (y + ny) / 2, 15 * SS, ang, w, (*shade, 44))
            c.stroke((x + nx) / 2 - 1.0 * SS, (y + ny) / 2, 15 * SS, ang, w * .8, (*lit, 60))
            x, y = nx, ny; ang += r.uniform(-.25, .25)
            if r.random() < .08: ang += r.choice((-.7, .7))
    c.flush()
    return c.out()


def weft(seed=14):
    r = random.Random(seed); base = hexrgb('#D98A6A'); lit = hexrgb('#ECA486'); shade = hexrgb('#A85E52')
    c = Canvas(base)
    brush_field(c, r, base, 400, palette=[base, lit, base], alpha=(16, 36))
    c.flush()
    a = np.asarray(c.out(), dtype=np.float32)
    # the woven grid at 1 cm (5.12 px): warp and weft threads crossing over and under
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    p = S / 100.0
    u, v = (xx / p) % 1, (yy / p) % 1
    over = ((np.floor(xx / p) + np.floor(yy / p)) % 2) > 0
    warp = np.exp(-((u - .5) / .32) ** 2); wft = np.exp(-((v - .5) / .32) ** 2)
    k = np.where(over, .82 + .22 * warp, .82 + .22 * wft)
    a = np.clip(a * k[..., None], 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def hardlight():
    """scan lines every 6 mm (512 px/m: 3.07 px) on a 128 px tile (25 cm): a luminance map the game tints teal"""
    n = 128; yy = np.arange(n, dtype=np.float32)
    period = n / round(.25 / .006)
    line = .72 + .28 * (np.cos(2 * math.pi * yy / period) * .5 + .5) ** 3
    a = np.repeat(line[:, None], n, axis=1)
    return Image.fromarray((a * 255).astype(np.uint8)).convert('RGB')


def glyphline(seed=15):
    """a 1 m strip of glyphs, 12.5 cm tall (512 x 64): bright marks on dark (an emissive map: the game tints it)"""
    r = random.Random(seed); c = Canvas((0, 0, 0), S, 64)
    x = 8 * SS
    while x < c.w - 4 * SS:
        c.glyph(x, 32 * SS, 34 * SS, (255, 255, 255, 235), r, width=3.4 * SS)
        x += r.uniform(30, 44) * SS
    c.flush()
    im = c.out().filter(ImageFilter.GaussianBlur(.6))
    glow = im.filter(ImageFilter.GaussianBlur(4))
    return Image.fromarray(np.clip(np.asarray(im, np.float32) + np.asarray(glow, np.float32) * .8, 0, 255).astype(np.uint8))


def glass(seed=16):
    """the window's lantern glass: a warm room (a lamp, a shelf, a doorway's glow) behind a cool reflected band"""
    r = random.Random(seed); c = Canvas(hexrgb('#5B4A8E'), S, S)
    d = c.d; W, H = c.w, c.h
    # the room: warm walls, darker floor, a lit doorway at the back
    d.rectangle([0, 0, W, H], fill=(*hexrgb('#A86E78'), 255))
    d.rectangle([0, H * .62, W, H], fill=(*hexrgb('#5B4A8E'), 255))
    d.rounded_rectangle([W * .52, H * .22, W * .78, H * .64], radius=W * .12, fill=(*hexrgb('#FFBF66'), 230))
    d.rectangle([W * .08, H * .40, W * .44, H * .43], fill=(*hexrgb('#7E5A2E'), 255))           # a shelf
    for x in (.12, .2, .3, .38):
        d.ellipse([W * x, H * .33, W * (x + .05), H * .40], fill=(*hexrgb('#F2D49A'), 220))      # jars on it
    d.ellipse([W * .22, H * .12, W * .32, H * .24], fill=(*hexrgb('#FFBF66'), 255))              # a lamp
    c.flush()
    brush_field(c, r, hexrgb('#E2A89A'), 500, length=(20, 50), width=(6, 12), alpha=(14, 34), palette=[hexrgb('#E2A89A'), hexrgb('#FFBF66'), hexrgb('#5B4A8E')])
    c.flush()
    im = c.out().filter(ImageFilter.GaussianBlur(3))
    a = np.asarray(im, np.float32)
    # the cool reflected band across the glass (the sky in it)
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    band = np.exp(-(((xx * .55 + yy) / S - .55) / .09) ** 2) * .55
    sky = np.array(hexrgb('#C9D6FF'), np.float32)
    a = a * (1 - band[..., None]) + sky * band[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


MAKE = {'saidstone': saidstone, 'bellbrass': bellbrass, 'alloy': alloy, 'weft': weft, 'hardlight': hardlight, 'glyphline': glyphline, 'glass': glass}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--sheet'); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); tiles = []
    for name, fn in MAKE.items():
        im = fn(); full = os.path.join(a.out, f'{name}.jpg'); im.save(full, quality=88, optimize=True)
        half = im.resize((im.width // 2, im.height // 2), Image.LANCZOS); half.save(os.path.join(a.out, f'{name}-256.jpg'), quality=88, optimize=True)
        print(f'[tex] {name}: {im.width}x{im.height} {os.path.getsize(full)} bytes (+ half {half.width}x{half.height})')
        tiles.append((name, im))
    if a.sheet:
        # each tile 2 x 2 (shows it tiles), side by side
        T = 384; sheet = Image.new('RGB', (T * len(tiles), T + 24), 'white'); d = ImageDraw.Draw(sheet)
        for i, (n, im) in enumerate(tiles):
            t = im.resize((T // 2, max(1, int(T // 2 * im.height / im.width))))
            for ox in (0, 1):
                for oy in range(0, T, t.height):
                    sheet.paste(t, (i * T + ox * T // 2, 24 + oy))
            d.text((i * T + 6, 6), n, fill='black')
        sheet.save(a.sheet, quality=90); print('[tex] sheet', a.sheet)


if __name__ == '__main__':
    main()
