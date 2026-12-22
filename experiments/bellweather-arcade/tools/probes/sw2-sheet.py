# Task SW2 (from cs2-sheet.py): a contact sheet of stills, two across, each scaled to 844 wide.
#   python tools/probes/sw2-sheet.py <out.jpg> <still> [<still> ...]
import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
ims = []
for f in files:
    i = Image.open(f).convert('RGB'); w, h = i.size; s = 844 / w; ims.append(i.resize((844, int(h * s))))
W = 844; H = max(i.size[1] for i in ims); n = len(ims); rows = (n + 1) // 2
S = Image.new('RGB', (W * 2 if n > 1 else W, H * rows), (0, 0, 0))
for k, i in enumerate(ims): S.paste(i, ((k % 2) * W, (k // 2) * H))
S.save(out, quality=86)
print(out, S.size)
