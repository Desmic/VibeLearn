# Pixels a press changed (task P1-Y2): for each press in a pressprobe.json, the share of pixels whose colour moved by more than
# 24 (of 255, any channel) in the 0.2 s after the press, minus the same share over the 0.2 s just before it with no press (the
# scene's own motion). The button's own box, speech, toasts, the goal line and prompts are masked out of both.
#   python3 tools/pressdiff.py <pressprobe.json> [...]
import json, sys
from PIL import Image, ImageChops
def share(a, b, masks):
    A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB'); W, H = A.size
    d = ImageChops.difference(A, B).convert('L').point(lambda v: 255 if v > 24 else 0)
    from PIL import ImageDraw
    dr = ImageDraw.Draw(d)
    for x0, y0, x1, y1 in masks: dr.rectangle([max(0, x0), max(0, y0), min(W, x1), min(H, y1)], fill=0)
    total = W * H - 0
    return sum(1 for v in d.getdata() if v) / total
for f in sys.argv[1:]:
    j = json.load(open(f)); print(f, j['viewport'], j['mode'])
    for p in j['presses']:
        c = share(p['files']['c0'], p['files']['c1'], p['masks']); q = share(p['files']['p0'], p['files']['p1'], p['masks'])
        print(f"  {p['name']:<16} press {q*100:5.1f}%  control {c*100:5.1f}%  shown by the press {(q-c)*100:+5.1f} pts{'' if p['ok'] else '  (NOT PRESSED)'}")
    for k in ('bedInFrame', 'bedOutAt'):
        if k in j: print('  ', k, j[k])
