# Task P: pixel differences between two shot folders (same file names).
#   python3 tools/probes/pdiff.py <before dir> <after dir> <out dir>
# Per image: mean and max absolute difference (0-255, over RGB), share of pixels off by more than 8 and 32, the box
# holding the pixels off by more than 32, a heat map (difference x4) and a before | after | heat strip.
import sys, os, json
import numpy as np
from PIL import Image
a_dir, b_dir, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
rep = {}
for f in sorted(os.listdir(a_dir)):
    if not f.endswith('.png') or not os.path.exists(os.path.join(b_dir, f)): continue
    A = np.asarray(Image.open(os.path.join(a_dir, f)).convert('RGB')).astype(np.int16)
    B = np.asarray(Image.open(os.path.join(b_dir, f)).convert('RGB')).astype(np.int16)
    if A.shape != B.shape: rep[f] = 'size differs'; continue
    d = np.abs(A - B).max(axis=2)
    big = np.argwhere(d > 32)
    box = [int(big[:, 1].min()), int(big[:, 0].min()), int(big[:, 1].max()), int(big[:, 0].max())] if len(big) else None
    rep[f] = {'mean': round(float(np.abs(A - B).mean()), 3), 'max': int(d.max()), 'over8': round(float((d > 8).mean()) * 100, 3), 'over32': round(float((d > 32).mean()) * 100, 3), 'box32': box}
    heat = np.clip(d * 4, 0, 255).astype(np.uint8)
    strip = np.concatenate([A.astype(np.uint8), B.astype(np.uint8), np.stack([heat] * 3, axis=2)], axis=1)
    Image.fromarray(strip).save(os.path.join(out, f.replace('.png', '-ab-heat.png')))
json.dump(rep, open(os.path.join(out, 'diff.json'), 'w'), indent=1)
for k, v in rep.items(): print(k, v)
