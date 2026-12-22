# (task FZ1) reads the runs of fz1-load.mjs: a contact sheet of what stood on screen every 250 ms, and when the picture changed kind
import json, sys, os
from PIL import Image, ImageDraw
import numpy as np
for d in sys.argv[1:]:
    J = json.load(open(d + '/load.json')); t0 = J['t0']; T = [t - t0 for t in J['frames']]
    ims = lambda i: Image.open(f'{d}/f/{i+1:05d}.jpg').convert('RGB')
    stat = []
    for i in range(len(T)):
        a = np.asarray(ims(i).resize((240, 135))).astype(float); l = a.mean(axis=2); stat.append((T[i], l.mean(), l.max(), np.median(l)))
    kind = lambda s: 'white' if s[3] > 200 and s[1] > 200 else 'lit' if s[1] > 14 else 'dark with something' if s[2] > 45 else 'dark'
    rows = []; last = None
    for s in stat:
        k = kind(s)
        if k != last: rows.append((s[0], k, round(s[1], 1), round(s[2]), round(s[3]))); last = k
    print(d); [print(f'   {r[0]:6.2f} s {r[1]}  mean {r[2]} max {r[3]} middle {r[4]}') for r in rows[:40]]
    end = min(T[-1], 75); n = int(end / .25) + 1; cols = 12; w = 240; h = int(w * ims(0).height / ims(0).width)
    sheet = Image.new('RGB', (cols * w, ((n + cols - 1) // cols) * (h + 14)), (60, 60, 60)); dr = ImageDraw.Draw(sheet); j = 0
    for k in range(n):
        t = k * .25
        while j + 1 < len(T) and T[j + 1] <= t: j += 1
        x, y = (k % cols) * w, (k // cols) * (h + 14)
        sheet.paste(ims(j).resize((w, h)), (x, y + 14)); dr.text((x + 2, y + 1), f'{t:.2f} s', fill=(255, 255, 255))
    sheet.save(d + '/strip.jpg', quality=80)
