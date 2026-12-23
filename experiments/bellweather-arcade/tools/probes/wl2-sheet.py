"""(task WL2) stills of a run on one sheet: python wl2-sheet.py <run dir> <out.jpg> <columns> <width of each> name name ..."""
import sys, os
from PIL import Image, ImageDraw
d, out, cols, w, names = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
ims = [(n, Image.open(f'{d}/{n}.jpg').convert('RGB')) for n in names if os.path.exists(f'{d}/{n}.jpg')]
h = round(ims[0][1].height * w / ims[0][1].width); rows = -(-len(ims) // cols); S = Image.new('RGB', (cols * w, rows * (h + 16)), '#16121f'); D = ImageDraw.Draw(S)
for i, (n, im) in enumerate(ims): x, y = i % cols * w, i // cols * (h + 16); D.text((x + 4, y + 2), n, fill='#fff'); S.paste(im.resize((w, h), Image.LANCZOS), (x, y + 16))
S.save(out, quality=88); print(out, S.size, [n for n in names if not os.path.exists(f'{d}/{n}.jpg')])
