# Task M2: the cloud sea's skip of hidden pixels against marching them all, on the same held frame (M2probe SEAM=1).
#   python3 tools/probes/M2seam.py <probe dir> [view ...]  -> per view: share of pixels that differ, the largest difference, and
#   <view>-seam.png (the difference x8, red where it is over 8 levels)
import sys, os
import numpy as np
from PIL import Image
d = sys.argv[1]; views = sys.argv[2:] or sorted(f[:-9] for f in os.listdir(d) if f.endswith('-skip.png'))
for v in views:
    sk = v + ('-skip2.png' if os.path.exists(os.path.join(d, v + '-skip2.png')) else '-skip.png')   # (the later skip frame: drawn after the all frame)
    a = np.asarray(Image.open(os.path.join(d, sk)).convert('RGB')).astype(int)
    b = np.asarray(Image.open(os.path.join(d, v + '-all.png')).convert('RGB')).astype(int)
    x = np.abs(a - b).max(axis=2)
    img = np.stack([np.clip(x * 8, 0, 255)] * 3, axis=2).astype('uint8'); img[x > 8] = [255, 0, 0]
    Image.fromarray(img).save(os.path.join(d, v + '-seam.png'))
    print(f'{v}: differ {(x > 0).mean() * 100:.3f}% of pixels, over 8 levels {(x > 8).mean() * 100:.4f}%, max {x.max()}')
