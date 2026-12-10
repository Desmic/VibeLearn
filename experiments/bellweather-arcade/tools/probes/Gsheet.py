#!/usr/bin/env python3
# Task G: contact sheet of the same views from several shot dirs, side by side (one row per view), labelled.
#   python3 tools/probes/Gsheet.py out.png width dirA dirB [dirC …] [-- view1 view2 …]
import sys, os
from PIL import Image, ImageDraw
args = sys.argv[1:]; out = args[0]; W = int(args[1]); rest = args[2:]
views = None
if '--' in rest: i = rest.index('--'); views = rest[i + 1:]; rest = rest[:i]
dirs = rest
if views is None: views = sorted(f[:-4] for f in os.listdir(dirs[0]) if f.endswith('.png') and not f.endswith('.world.png'))
cells = []
for v in views:
    row = []
    for d in dirs:
        f = os.path.join(d, v + '.png')
        im = Image.open(f).convert('RGB') if os.path.exists(f) else Image.new('RGB', (1280, 720), 'grey')
        h = int(im.height * W / im.width); row.append(im.resize((W, h), Image.LANCZOS))
    cells.append(row)
H = sum(max(c.height for c in r) + 18 for r in cells)
sheet = Image.new('RGB', (W * len(dirs), H), 'white'); dr = ImageDraw.Draw(sheet); y = 0
for v, r in zip(views, cells):
    for j, c in enumerate(r):
        sheet.paste(c, (j * W, y + 18)); dr.text((j * W + 4, y + 3), f'{v}  [{os.path.basename(dirs[j].rstrip("/"))}]', fill='black')
    y += max(c.height for c in r) + 18
sheet.save(out); print(out, sheet.size)
