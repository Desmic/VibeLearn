# (task JG1) JPEG sheets of the leap's stills.   python jg1-sheet.py <look folder> <out.jpg> <columns> <cell width> <crop: 0 whole | 1 round him> name1 name2 ...
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
src, out, cols, w, crop, names = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5] == '1', sys.argv[6:]
f = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 20); cells = []
for n in names:
    hit = sorted(glob.glob(os.path.join(src, f's-*-{n}-t*.png')))
    if not hit: print('missing', n); continue
    im = Image.open(hit[-1]).convert('RGB'); W, H = im.size
    if crop: im = im.crop((int(W * .27), int(H * .08), int(W * .73), int(H * .90)))
    im = im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS); d = ImageDraw.Draw(im); d.rectangle([0, 0, 12 + d.textlength(n, font=f), 30], fill='#2c2350'); d.text((6, 2), n, font=f, fill='white'); cells.append(im)
h = max(c.size[1] for c in cells); rows = -(-len(cells) // cols); sheet = Image.new('RGB', (cols * w, rows * h), '#fbf6ef')
for i, c in enumerate(cells): sheet.paste(c, ((i % cols) * w, (i // cols) * h))
sheet.save(out, quality=86); print(out, sheet.size)
