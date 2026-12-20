# Task AN2: a sheet of the mouth close-ups (tools/probes/an2-mouths.mjs), each labelled with the clip's time as heard,
# the cue letter and the generic open / closed.
#   python tools/probes/an2-mouthsheet.py quality/an2/mouths <who> [first last] [--cols 8] [--crop x0,y0,x1,y1]
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
d, who = sys.argv[1], sys.argv[2]
a = [x for x in sys.argv[3:] if not x.startswith('--')]
def opt(k, v): return sys.argv[sys.argv.index('--' + k) + 1] if '--' + k in sys.argv else v
rows = [r for r in json.load(open(os.path.join(d, 'mouths.json'))) if r['who'] == who and r['t'] is not None]
if len(a) >= 2: rows = [r for r in rows if int(a[0]) <= r['i'] <= int(a[1])]
cols = int(opt('cols', '8')); c = [float(x) for x in opt('crop', '.15,.15,.85,.85').split(',')]
font = ImageFont.truetype('arial.ttf', 13)
tiles = []
for r in rows:
    im = Image.open(os.path.join(d, r['file'])).convert('RGB'); w, h = im.size
    tiles.append((r, im.crop((int(w * c[0]), int(h * c[1]), int(w * c[2]), int(h * c[3]))).resize((180, 180))))
W = 180; H = 180 + 18
sheet = Image.new('RGB', (W * cols, H * ((len(tiles) + cols - 1) // cols)), (16, 20, 28)); dr = ImageDraw.Draw(sheet)
for k, (r, im) in enumerate(tiles):
    x, y = (k % cols) * W, (k // cols) * H
    sheet.paste(im, (x, y + 18))
    dr.text((x + 3, y + 2), f"{r['t']:.2f}-{r.get('tAfter') or 0:.2f} {r['cue']}>{r.get('cueAfter','')} o{r['open']} c{r['closed']}", fill=(255, 120, 120) if 'A' in (r['cue'] + r.get('cueAfter','')) else (235, 235, 235), font=font)
out = os.path.join(d, f"sheet-{who.lower()}{'-' + a[0] if a else ''}.jpg"); sheet.save(out, quality=88); print(out, len(tiles))
