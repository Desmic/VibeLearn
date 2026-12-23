# Task IN1: a sheet of stills.  python in1-sheet.py <folder> <out.jpg> <columns> <cell width> <name part> [...]
import sys, pathlib
from PIL import Image, ImageDraw
d, out, cols, w = pathlib.Path(sys.argv[1]), sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); names = sys.argv[5:]
fs = [f for n in names for f in sorted(d.glob('*.png')) if n in f.stem] if names else sorted(d.glob('*.png'))
ims = [Image.open(f).convert('RGB') for f in fs]; h = round(w * ims[0].height / ims[0].width); rows = -(-len(ims) // cols)
S = Image.new('RGB', (cols * w, rows * (h + 18)), '#15131f'); D = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(fs, ims)): x, y = i % cols * w, i // cols * (h + 18); S.paste(im.resize((w, h), Image.LANCZOS), (x, y + 18)); D.text((x + 4, y + 3), f.stem, fill='#ffffff')
S.save(out, quality=88); print(out, S.size)
