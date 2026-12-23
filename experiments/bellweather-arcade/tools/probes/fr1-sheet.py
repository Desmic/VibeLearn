# Task FR1: raw pictures from fr1-still.mjs to JPEG; `draft` puts them on one page to look at.
#   python tools/probes/fr1-sheet.py draft <raw dir> <out.jpg> name.WxH [name.WxH ...]
import sys, os
from PIL import Image, ImageDraw


def raw(d, n):
    w, h = map(int, n.split('.')[1].split('x'))
    with open(os.path.join(d, n + '.raw'), 'rb') as f: im = Image.frombytes('RGBA', (w, h), f.read())
    r, g, b, a = im.split()
    return Image.merge('RGB', (r, g, b)), a        # a: 0 sky, 80 water, 160 land in the sheet, 240 the shore's own things


if __name__ == '__main__' and sys.argv[1] == 'draft':
    d, out, names = sys.argv[2], sys.argv[3], sys.argv[4:]
    ims = [raw(d, n)[0] for n in names]; W = 1600; ims = [i.resize((W, round(i.height * W / i.width)), Image.LANCZOS) if i.width > W else i for i in ims]
    page = Image.new('RGB', (W, sum(i.height + 6 for i in ims))); y = 0
    for i in ims: page.paste(i, (0, y)); y += i.height + 6
    page.save(out, quality=90)


# The shore painted over WL1's still `courtwide` (its lens is fixed, so the two lie on each other). By hand: where the old land was,
# and what stands before it (the hanging isles, the great tree, the flight hall's sails). In the 1920x1080 still's pixels.
LAND = [(775, 0), (735, 110), (712, 150), (790, 182), (868, 232), (880, 262), (1058, 236), (1036, 272), (1168, 243), (1176, 180), (1600, -14), (775, -14)]
BEFORE = [[(600, 0), (862, 0), (852, 42), (790, 52), (745, 106), (690, 112), (610, 62)], [(888, 0), (900, 32), (965, 57), (1042, 47), (1066, 18), (1146, 27), (1152, 0)],
          [(700, 140), (790, 182), (868, 232), (884, 262), (884, 420), (700, 420)], [(870, 270), (1062, 234), (1062, 242), (1000, 300), (1268, 236), (1268, 400), (800, 400)]]


def over(still, d, n):
    from PIL import ImageFilter, ImageChops
    base = Image.open(still).convert('RGB'); new, ids = raw(d, n); W, H = base.size; k = H / 1080; f = lambda P: [(W / 2 + (x - 960) * k, y * k) for x, y in P]
    m = Image.new('L', (W * 2, H * 2)); q = ImageDraw.Draw(m); q.polygon([(x * 2, y * 2) for x, y in f(LAND)], fill=255); m = m.resize((W, H), Image.LANCZOS)
    m = ImageChops.lighter(m, ids.point(lambda v: 255 if v > 200 else 0))
    o = Image.new('L', (W * 2, H * 2)); q = ImageDraw.Draw(o)
    for P in BEFORE: q.polygon([(x * 2, y * 2) for x, y in f(P)], fill=255)
    m = ImageChops.subtract(m, o.resize((W, H), Image.LANCZOS)); return base, Image.composite(new, base, m.filter(ImageFilter.GaussianBlur(.6)))


if __name__ == '__main__' and sys.argv[1] == 'sheet':        # sheet <raw dir> <still 1920> <still 844> <painting 34> <out.jpg>
    from PIL import ImageFont
    d, big, small, art, out = sys.argv[2:7]; W, G = 2000, 8; page = Image.new('RGB', (W, 4000), (24, 22, 34)); q = ImageDraw.Draw(page); font = ImageFont.load_default(19); y = 0
    def row(items, h):
        global y
        s = [(i.resize((round(i.width * h / i.height), h), Image.LANCZOS), t) for i, t in items]; k = (W - G * (len(s) - 1)) / sum(i.width for i, _ in s); hh = round(h * k); x = 0
        for (i, t) in s:
            i = i.resize((round(i.width * k), hh), Image.LANCZOS); page.paste(i, (x, y)); tw = q.textlength(t, font=font); q.rectangle((x, y + hh - 28, x + tw + 14, y + hh), fill=(24, 22, 34)); q.text((x + 7, y + hh - 25), t, font=font, fill=(255, 246, 230)); x += i.width + G
        y += hh + G
    P = Image.open(art).convert('RGB'); k = P.width / 1774; crop = P.crop([round(v * k) for v in (1000, 0, 1774, 560)])
    alone = raw(d, 'alone.1920x1080')[0]; b0, b1 = over(big, d, 'courtwide.1920x1080'); s0, s1 = over(small, d, 'courtwide844.844x390')
    row([(crop, 'Painting 34, its right side'), (alone.crop((300, 0, 1920, 1080)), 'The shore on its own, seen from the court (drawn from the game\'s builder, plain water)')], 700)
    row([(b0, 'The court today, 1920x1080'), (b1, 'The shore painted over the same still')], 540)
    row([(s0, 'Today, 844x390'), (s1, 'The shore over it')], 390)
    row([(raw(d, 'ride.1280x720')[0], 'From the ride, high on the wall'), (raw(d, 'crest.1280x720')[0], 'Close under the crest')], 540)
    page.crop((0, 0, W, y - G)).save(out, quality=90)
