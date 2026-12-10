# Task M2 contact sheet: one row per view, one column per run dir (labelled), each shot scaled to `width` px.
#   python3 tools/probes/M2sheet.py <out.png> <width> <label=dir> [label=dir ...] [-- view,view,...]
import sys, os
from PIL import Image, ImageDraw
args = sys.argv[1:]; out = args[0]; W = int(args[1]); rest = args[2:]
views = None
if '--' in rest: i = rest.index('--'); views = rest[i + 1].split(','); rest = rest[:i]
cols = [a.split('=', 1) for a in rest]
if views is None: views = sorted({f[:-4] for _, d in cols for f in os.listdir(d) if f.endswith('.png')})
ims = {}
for _, d in cols:
    for v in views:
        p = os.path.join(d, v + '.png')
        if os.path.exists(p): ims[(d, v)] = Image.open(p).convert('RGB')
any_im = next(iter(ims.values())); H = round(any_im.size[1] * W / any_im.size[0]); top = 18; left = 110
sheet = Image.new('RGB', (left + W * len(cols), top + H * len(views)), (24, 24, 28)); g = ImageDraw.Draw(sheet)
for c, (lab, d) in enumerate(cols):
    g.text((left + c * W + 6, 3), lab, fill=(255, 255, 255))
    for r, v in enumerate(views):
        im = ims.get((d, v))
        if im: sheet.paste(im.resize((W, H), Image.LANCZOS), (left + c * W, top + r * H))
for r, v in enumerate(views): g.text((4, top + r * H + H // 2 - 6), v, fill=(255, 255, 255))
sheet.save(out); print(out, sheet.size)
