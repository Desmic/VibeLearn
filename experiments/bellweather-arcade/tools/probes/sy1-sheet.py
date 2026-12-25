"""(task SY1) every still of a run on one sheet, in order: python sy1-sheet.py <run dir> <out.jpg> <columns> <width of each>"""
import sys, glob, os, re
from PIL import Image, ImageDraw
d, out, cols, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
fs = sorted(glob.glob(f'{d}/s-*.png')) + sorted(glob.glob(f'{d}-b/s-*.png')); ims = [(re.sub(r'^s-\d+-|-t[\d.]+-f\d+\.png$', '', os.path.basename(f)), Image.open(f).convert('RGB')) for f in fs]
h = round(ims[0][1].height * w / ims[0][1].width); rows = -(-len(ims) // cols); S = Image.new('RGB', (cols * w, rows * (h + 16)), '#16121f'); D = ImageDraw.Draw(S)
for i, (n, im) in enumerate(ims): x, y = i % cols * w, i // cols * (h + 16); D.text((x + 4, y + 2), n, fill='#fff'); S.paste(im.resize((w, h), Image.LANCZOS), (x, y + 16))
os.makedirs(os.path.dirname(out), exist_ok=True); S.save(out, quality=88); print(out, S.size, len(ims))
