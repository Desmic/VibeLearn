# Task MV3: versions of the same moment under each other, the same camera and the same seconds.
#   python tools/probes/mv3-sheet.py <out.jpg> <cell width> <crop x0,y0,x1,y1 in shares> <label>=<run dir> [<label>=<run dir> ...]
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
out, cw, crop = sys.argv[1], int(sys.argv[2]), [float(x) for x in sys.argv[3].split(',')]; V = [a.split('=', 1) for a in sys.argv[4:]]
names = sorted((os.path.basename(f) for f in glob.glob(V[0][1] + '/s*.jpg')), key=lambda n: float(n[1:-4].replace('_', '.'))); font = ImageFont.truetype('arialbd.ttf', max(15, cw // 26))
def cell(d, n, tag):
    im = Image.open(f'{d}/{n}').convert('RGB'); W, H = im.size; im = im.crop((int(crop[0] * W), int(crop[1] * H), int(crop[2] * W), int(crop[3] * H))); im = im.resize((cw, round(cw * im.height / im.width)), Image.LANCZOS)
    ImageDraw.Draw(im).text((8, 6), f"{n[1:-4].replace('_', '.')} s  {tag}", fill='white', font=font, stroke_width=3, stroke_fill='black'); return im
cols, gap = 4, 14; cells = [[cell(d, n, l) for l, d in V] for n in names]; ch = cells[0][0].height; rows = -(-len(cells) // cols); hh = len(V) * ch + gap
S = Image.new('RGB', (cols * cw, rows * hh), '#222')
for i, c in enumerate(cells):
    for j, im in enumerate(c): S.paste(im, ((i % cols) * cw, (i // cols) * hh + j * ch))
os.makedirs(os.path.dirname(out) or '.', exist_ok=True); S.save(out, quality=88); print(out, S.size)
