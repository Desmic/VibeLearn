# Task PB1: stills into sheets.  python pb1-sheet.py <folder of jpgs> <out.jpg> [filter,filter] [columns] [width of one]
import sys, pathlib
from PIL import Image, ImageDraw
src, out = pathlib.Path(sys.argv[1]), sys.argv[2]
keep = [k for k in (sys.argv[3] if len(sys.argv) > 3 else '').split(',') if k]; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 3; w = int(sys.argv[5]) if len(sys.argv) > 5 else 560
fs = [f for f in sorted(src.rglob('*.jpg')) if not keep or any(k in f.as_posix() for k in keep)]
if not fs: sys.exit('no stills')
ims = [Image.open(f).convert('RGB') for f in fs]; h = round(w * ims[0].height / ims[0].width); rows = -(-len(ims) // cols)
S = Image.new('RGB', (cols * w, rows * (h + 18)), '#111'); d = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = i % cols * w, i // cols * (h + 18); S.paste(im.resize((w, h)), (x, y + 18)); d.text((x + 4, y + 3), f.stem, fill='#ddd')
S.save(out, quality=82); print(out, len(ims), S.size)
