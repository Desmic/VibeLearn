# Task SB1: a run's stills on one sheet: python tools/probes/sb1-stills.py <dir> <out.jpg> <cols> <width> [part of a name ...]
import glob, sys
from PIL import Image, ImageDraw
d, out, c, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); f = [p for p in sorted(glob.glob(d + '/*.png')) if not sys.argv[5:] or any(k in p for k in sys.argv[5:])]
i0 = Image.open(f[0]); h = int(w * i0.height / i0.width); S = Image.new('RGB', (c * w, -(-len(f) // c) * (h + 14))); D = ImageDraw.Draw(S)
for i, p in enumerate(f):
    x, y = i % c * w, i // c * (h + 14); S.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 14)); D.text((x + 2, y + 1), p.replace('\\', '/').split('/')[-1], fill='white')
S.save(out, quality=84)
