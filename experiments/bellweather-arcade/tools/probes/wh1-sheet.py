# Task WH1: before and after side by side, one sheet a size (the same probe's stills from two builds).
#   python tools/probes/wh1-sheet.py b0 b4 [b0s]  -> quality/wh1/sheet-844.png, sheet-1920.png (b0s: the before's shell run)
import sys, os
from PIL import Image, ImageDraw
A, B = sys.argv[1], sys.argv[2]
AS = sys.argv[3] if len(sys.argv) > 3 else A
Q = 'quality/wh1'
ROWS = [('', '01-say-court-rest'), ('', '02-say-court-typed'), ('', '06-wheel-open'), ('', '07-wheel-turning'), ('', '09-hover-pic-kite'),
        ('', '10-row-ghost'), ('', '11-row-made'), ('-shell', '02-say-shell-typed'), ('-shell', '04-shell-wheel-open'), ('-shell', '05-shell-row-ghost')]
for size, w in (('844', 844), ('1920', 960)):
    tiles = []
    for sub, name in ROWS:
        pair = []
        for b in (A, B):
            d = f'{Q}/{(AS if (b == A and sub) else b)}{sub}-{size}'
            f = next((os.path.join(d, x) for x in sorted(os.listdir(d)) if x[3:-4] == name[3:]) , None) if os.path.isdir(d) else None
            pair.append(Image.open(f).convert('RGB') if f else None)
        if not any(pair): continue
        tiles.append((name[3:], pair))
    h = round(w * (390 / 844 if size == '844' else 1080 / 1920))
    sheet = Image.new('RGB', (w * 2 + 30, (h + 26) * len(tiles) + 10), (20, 22, 34))
    g = ImageDraw.Draw(sheet)
    for i, (name, pair) in enumerate(tiles):
        y = 10 + i * (h + 26)
        for j, im in enumerate(pair):
            x = 10 + j * (w + 10)
            g.text((x, y), f'{(A, B)[j]}  {name}', fill=(230, 230, 230))
            if im: sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y + 14))
    sheet.save(f'{Q}/sheet-{size}.png'); print(f'{Q}/sheet-{size}.png', sheet.size)
