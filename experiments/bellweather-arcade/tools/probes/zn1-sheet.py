# Task ZN1: stills onto one sheet.  python tools/probes/zn1-sheet.py out.jpg <columns> <cell width> file [file...]   (label=stem; "a.png@x0,y0,x1,y1" crops, in shares)
import sys
from pathlib import Path
from PIL import Image, ImageDraw
out, cols, w, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
cells = []
for f in files:
    p, _, c = f.partition('@'); im = Image.open(p).convert('RGB')
    if c: x0, y0, x1, y1 = [float(v) for v in c.split(',')]; im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); cells.append((Path(p).parent.parent.name + ' ' + Path(p).stem, im))
h = max(i.height for _, i in cells) + 14; rows = -(-len(cells) // cols); S = Image.new('RGB', (cols * w, rows * h), '#101014'); d = ImageDraw.Draw(S)
for i, (n, im) in enumerate(cells): x, y = i % cols * w, i // cols * h; S.paste(im, (x, y + 14)); d.text((x + 3, y + 1), n, fill='#ffe860')
S.save(out, quality=90)
