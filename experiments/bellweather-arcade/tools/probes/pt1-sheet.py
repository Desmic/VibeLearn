# (task PT1) puts pt1-shoot.mjs's pictures on JPEG sheets beside painting 34's foliage.
#   python tools/probes/pt1-sheet.py OUT.jpg WIDTH row [row ...]     a row: caption=file|caption=file ; file "p34:x0,y0,x1,y1" crops the painting
import sys, os
from PIL import Image, ImageDraw, ImageFont
game = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
shots = os.path.join(game, '..', '..', '_scratch_review', 'pt1', 'shots')
p34 = os.path.join(game, 'authoring', 'concepts', 'out', '34-wind-print-habitat-chatgpt-20261217.png')
out, W = sys.argv[1], int(sys.argv[2])
font = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 17)
rows = []
for a in sys.argv[3:]:
    cells = []
    for c in a.split('|'):
        cap, f = c.split('=', 1)
        im = Image.open(p34).convert('RGB').crop(tuple(int(v) for v in f[4:].split(','))) if f.startswith('p34:') else Image.open(os.path.join(shots, f)).convert('RGB')
        cells.append((cap, im))
    # one height for the row; never drawn larger than it is unless the row needs it to fill the width
    asp = sum(im.width / im.height for _, im in cells); h = min(int((W - 8 * (len(cells) - 1)) / asp), max(im.height for _, im in cells))
    rows.append((h, [(cap, im.resize((round(im.width * h / im.height), h), Image.LANCZOS)) for cap, im in cells]))
sheet = Image.new('RGB', (W, sum(h + 32 for h, _ in rows)), '#14141c'); d = ImageDraw.Draw(sheet); y = 0
for h, cells in rows:
    x = 0
    for cap, im in cells:
        d.text((x + 4, y + 4), cap, font=font, fill='#e8e2d4'); sheet.paste(im, (x, y + 28)); x += im.width + 8
    y += h + 32
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); sheet.save(out, quality=90); print(out, sheet.size)
