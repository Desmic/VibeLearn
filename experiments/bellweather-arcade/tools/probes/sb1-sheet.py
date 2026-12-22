# Task SB1: what stood on screen at given seconds of an sb1-start.mjs run: python tools/probes/sb1-sheet.py <run dir> <out.jpg> <cols> <width> t1,t2,... | a:b:step
import json, sys
from PIL import Image, ImageDraw
d, out, cols, w, ts = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
J = json.load(open(d + '/load.json')); T = [t - J['t0'] for t in J['frames']]
if ':' in ts:
    a, b, s = map(float, ts.split(':')); L = [a + i * s for i in range(int((b - a) / s) + 1)]
else: L = [float(x) for x in ts.split(',')]
ims = []
for t in L:
    j = max([i for i, x in enumerate(T) if x <= t] or [0]); ims.append((t, Image.open(f'{d}/f/{j+1:05d}.jpg').convert('RGB')))
h = int(w * ims[0][1].height / ims[0][1].width); S = Image.new('RGB', (cols * w, -(-len(L) // cols) * (h + 14)), (60, 60, 60)); D = ImageDraw.Draw(S)
for k, (t, im) in enumerate(ims):
    x, y = k % cols * w, k // cols * (h + 14); S.paste(im.resize((w, h), Image.LANCZOS), (x, y + 14)); D.text((x + 3, y + 1), f'{t:.2f} s', fill='white')
S.save(out, quality=88)
