# (task FM1) one sheet of many stills: python fm1-sheet.py <out.jpg> <columns> <width of one> <still> ...  (a still may be "label=path")
import sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ims = []
for a in sys.argv[4:]:
    lab, p = a.split('=', 1) if '=' in a else (a.replace('\\', '/').split('/')[-1].rsplit('.', 1)[0], a)
    im = Image.open(p).convert('RGB'); im = im.resize((w, round(im.height * w / im.width))); ImageDraw.Draw(im).text((6, 4), lab, fill=(255, 255, 0), stroke_width=2, stroke_fill=(0, 0, 0)); ims.append(im)
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]; S = Image.new('RGB', (cols * w, sum(max(i.height for i in r) for r in rows))); y = 0
for r in rows:
    for i, im in enumerate(r): S.paste(im, (i * w, y))
    y += max(i.height for i in r)
S.save(out, quality=84); print(out, S.size)
