# Task WL1: stills side by side. python tools/probes/wl1-sheet.py out.jpg cols width name=path ...
import sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); it = [a.split('=', 1) for a in sys.argv[4:]]
ims = [(n, Image.open(p).convert('RGB')) for n, p in it]; h = max(int(w * i.height / i.width) for _, i in ims) + 14
S = Image.new('RGB', (cols * w, h * -(-len(ims) // cols)), '#10131c'); d = ImageDraw.Draw(S)
for k, (n, i) in enumerate(ims):
    x, y = k % cols * w, k // cols * h; S.paste(i.resize((w, int(w * i.height / i.width)), Image.LANCZOS), (x, y + 14)); d.text((x + 3, y + 1), n, fill='#ffe27a')
S.save(out, quality=88)
