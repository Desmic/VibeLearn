# Task ZP1: the sheets of zip-read.mjs, JPEG quality 88.   python zip-read-sheet.py <out dir>
# Near and far tiles are cut round him at the picture's own size (never enlarged; made smaller only where he does not fit), so his masses are judged as a player gets them.
import sys, json, pathlib
from PIL import Image, ImageDraw, ImageFont
out = pathlib.Path(sys.argv[1]); J = json.loads((out / 'shots.json').read_text(encoding='utf8')); S = {s['name']: s for s in J['shots']}
F, f = ImageFont.truetype('arial.ttf', 20), ImageFont.truetype('arial.ttf', 14); H = int(J['size'].split('x')[1]); TW, TH = 640, 600
def tag(d, x, y, t, font=F):
    w = d.textlength(t, font=font); d.rectangle((x, y, x + w + 10, y + font.size + 8), fill=(0, 0, 0)); d.text((x + 5, y + 3), t, font=font, fill=(255, 255, 255))
def tile(s, w, h):
    im = Image.open(out / f"{s['name']}.jpg").convert('RGB'); W0, H0 = im.size
    if s['wide']: k = min(w / W0, h / H0); return im.resize((round(W0 * k), round(H0 * k)), Image.LANCZOS), 'whole picture'
    tall = 1.95 / (2 * s['d'] * .5317) * H0; ch = min(H0, max(h, tall)); cw = min(W0, ch * w / h); x, y = (W0 - cw) / 2, (H0 - ch) / 2
    im = im.crop((round(x), round(y), round(x + cw), round(y + ch))); k = min(1, h / ch)
    return (im.resize((round(cw * k), round(ch * k)), Image.LANCZOS) if k < 1 else im), 'at its own size' if k == 1 else f'at {k:.0%}'
def sheet(name, rows, title):
    rows = [[S[n] for n in r if n in S] for r in rows]; rows = [r for r in rows if r]
    if not rows: return
    W = TW * 3; made = []
    for r in rows:
        one = any(s['wide'] for s in r); made.append([(s, *tile(s, W - TW if s['wide'] else TW, 720 if one else TH), W - TW if s['wide'] else TW) for s in r])
    hs = [max(t[1].height for t in r) for r in made]; im = Image.new('RGB', (W, sum(hs) + 30), (18, 18, 22)); d = ImageDraw.Draw(im); y = 0
    for r, h in zip(made, hs):
        x = 0
        for s, t, how, w in r: im.paste(t, (x + (w - t.width) // 2, y)); tag(d, x + 4, y + 4, s['label'] + ('  (SOMETHING STANDS BEFORE HIM)' if s['blocked'] else '')); tag(d, x + 4, y + 34, how, f); x += w
        y += h
    d.text((8, y + 7), f"{title}   |   {J['size']}, lens 56   |   {J['corner']}   |   {J['when'][:16]}Z", font=f, fill=(230, 230, 230)); p = out / f'{name}.jpg'; im.save(p, quality=88); print(p)
sheet('sheet-1-near', [['day-1.5', 'day-3', 'day-4.5'], ['joy-1.5', 'joy-3', 'joy-4.5']], 'ZIP, NEAR: as he is / joy')
sheet('sheet-2-far', [['day-6', 'day-9', 'day-14'], ['joy-6', 'joy-9', 'joy-14']], 'ZIP, FAR: as he is / joy')
sheet('sheet-3-scenes', [['grey-1.5', 'grey-4.5', 'grey-9'], ['lanterns-6', 'evening-4.5']], 'ZIP: his voice taken / among lanterns, evening')
