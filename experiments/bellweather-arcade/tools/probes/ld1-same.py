"""(task LD1) How far apart two ld1-same runs are, picture by picture, and a sheet: a | b | difference x8.   python tools/probes/ld1-same.py <a> <b> [sheet.jpg]"""
import sys, os
import numpy as np
from PIL import Image
a, b = sys.argv[1:3]; rows = []
for f in sorted(x for x in os.listdir(a) if x.endswith('.png') and os.path.exists(b + '/' + x)):
    A, B = (np.asarray(Image.open(d + '/' + f).convert('RGB')).astype(int) for d in (a, b)); d = np.abs(A - B).max(2)
    print(f'{f:12} mean {d.mean():6.3f}  over 8: {(d > 8).mean() * 100:5.2f} %  over 32: {(d > 32).mean() * 100:5.2f} %  mean colour {A.mean((0, 1)).round(1)} {B.mean((0, 1)).round(1)}')
    rows.append(np.hstack([A, B, np.repeat(np.clip(d * 8, 0, 255)[:, :, None], 3, 2)]).astype('uint8'))
if len(sys.argv) > 3:
    s = Image.fromarray(np.vstack(rows)); k = min(1, 1900 / s.width); s.resize((int(s.width * k), int(s.height * k))).save(sys.argv[3], quality=88)
