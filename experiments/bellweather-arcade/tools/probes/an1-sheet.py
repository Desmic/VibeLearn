# Task AN1: contact sheets from the clip stage's frames (tools/probes/an1-stage.mjs): one row per clip, its four moments
# side by side, cropped to the three bodies; six clips to a sheet.
#   python tools/probes/an1-sheet.py quality/an1/stage [--crop .18,.0,.82,1] [--per 6]
import sys, json, os
from PIL import Image, ImageDraw, ImageFont

d = sys.argv[1]
args = sys.argv[2:]
def opt(k, v):
    return args[args.index('--' + k) + 1] if '--' + k in args else v
crop = [float(x) for x in opt('crop', '.16,0,.84,1').split(',')]
per = int(opt('per', '6'))
meta = json.load(open(os.path.join(d, 'stage.json')))
names = [n for n in meta['names'] if os.path.exists(os.path.join(d, f'clip-{n}-0.png'))]
k = len(meta['at'])
try:
    font = ImageFont.truetype('arial.ttf', 15)
except OSError:
    font = ImageFont.load_default()
for s in range(0, len(names), per):
    group = names[s:s + per]
    tiles = []
    for n in group:
        row = []
        for i in range(k):
            im = Image.open(os.path.join(d, f'clip-{n}-{i}.png')).convert('RGB')
            w, h = im.size
            row.append(im.crop((int(w * crop[0]), int(h * crop[1]), int(w * crop[2]), int(h * crop[3]))))
        tiles.append((n, row))
    tw, th = tiles[0][1][0].size
    sheet = Image.new('RGB', (tw * k, (th + 22) * len(tiles)), (16, 20, 28))
    dr = ImageDraw.Draw(sheet)
    for r, (n, row) in enumerate(tiles):
        y = r * (th + 22)
        dr.text((6, y + 3), f'{n}   (at {", ".join(str(a) for a in meta["at"])} of its length)', fill=(235, 235, 235), font=font)
        for i, im in enumerate(row):
            sheet.paste(im, (i * tw, y + 22))
    out = os.path.join(d, f'sheet-{s // per + 1:02d}.jpg')
    sheet.save(out, quality=88)
    print(out, ', '.join(group))
