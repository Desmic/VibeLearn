# Task H2: the share of each frame that is the cloud sea (pairs DIR/*-a.png sea on, *-b.png sea off), from seaprobe.mjs.
import sys, glob, os
from PIL import Image, ImageChops
d = sys.argv[1]; tot = []
for a in sorted(glob.glob(os.path.join(d, '*-a.png'))):
    b = a[:-6] + '-b.png'; A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB')
    diff = ImageChops.difference(A, B).convert('L').point(lambda v: 255 if v > 12 else 0)
    frac = sum(1 for v in diff.getdata() if v) / (A.width * A.height)
    tot.append(frac); print(os.path.basename(a)[:-6], f'{frac*100:.1f}%')
print('mean', f'{sum(tot)/len(tot)*100:.1f}%')
