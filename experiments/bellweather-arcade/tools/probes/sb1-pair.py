# Task SB1: the same lines before and after: python tools/probes/sb1-pair.py <before dir> <after dir> <out.jpg> <width> "L0-later-Warden" "part a=part b" ...
import glob, sys
from PIL import Image, ImageDraw
A, B, out, w = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); R = []
for k in sys.argv[5:]:
    a, _, b = k.partition('='); R.append([(n, (sorted(glob.glob(f'{d}/*{q}*.png')) or [None])[0]) for n, d, q in (('BEFORE', A, a), ('AFTER', B, b or a))])
h = int(w * Image.open(R[0][0][1]).height / Image.open(R[0][0][1]).width); S = Image.new('RGB', (2 * w, len(R) * (h + 14))); D = ImageDraw.Draw(S)
for j, r in enumerate(R):
    for i, (n, p) in enumerate(r):
        if p: S.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (i * w, j * (h + 14) + 14)); D.text((i * w + 3, j * (h + 14) + 1), n + ' ' + p.replace('\\', '/').split('/')[-1], fill='yellow')
S.save(out, quality=88)
