# Task PS1: a contact sheet of a run's stills: python tools/probes/ps1-sheet.py <run dir> <out.jpg> <cols> <cell width> <first> <last>
import sys, glob, os
from PIL import Image, ImageDraw
d, out, cols, cw, a, b = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
fs = sorted(glob.glob(d + '/s-*.png'), key=lambda f: int(os.path.basename(f).split('-')[1]))[a-1:b]
ims = [Image.open(f).convert('RGB') for f in fs]; ch = int(cw * ims[0].size[1] / ims[0].size[0])
S = Image.new('RGB', (cw * cols, (ch + 14) * ((len(ims) + cols - 1) // cols)))
D = ImageDraw.Draw(S)
for k, i in enumerate(ims):
    x, y = k % cols * cw, k // cols * (ch + 14); S.paste(i.resize((cw, ch)), (x, y + 14)); D.text((x + 3, y + 1), os.path.basename(fs[k])[2:-4], fill=(255, 255, 255))
S.save(out, quality=88); print(out, S.size, len(ims))
