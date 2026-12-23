# Task AF1: one JPEG of many stills.  python af1-sheet.py <out.jpg> <columns> <cell width> <still> [<still> ...]   (each named under it)
import sys, pathlib
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = [f for f in sys.argv[4:] if pathlib.Path(f).exists()]
if not fs: sys.exit('no stills')
ims = [Image.open(f).convert('RGB') for f in fs]; h = round(w * ims[0].height / ims[0].width); rows = -(-len(ims) // cols)
S = Image.new('RGB', (cols * (w + 6), rows * (h + 22)), '#181818'); d = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = i % cols * (w + 6), i // cols * (h + 22); S.paste(im.resize((w, h), Image.LANCZOS), (x, y)); d.text((x + 4, y + h + 5), pathlib.Path(f).parent.name + ' / ' + pathlib.Path(f).stem, fill='#ddd')
pathlib.Path(out).parent.mkdir(parents=True, exist_ok=True); S.save(out, quality=88); print(out, S.size, len(ims))
