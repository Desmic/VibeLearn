"""A mask texture of the stone body's four faces, in the asset's own UVs, for measuring them in propview frames.

  python tools/assets/propview/facemask.py --maps WORK/debug/maps.npy --part 2 --out mask.png
Red: the face toward the front (-Y in Blender, +Z in the GLB); blue: back; green: left (-X); yellow: right (+X).
maps.npy is written by tools/assets/paintproject.py bake (mask, part, nrm per texel).
"""
import argparse
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('--maps', required=True); ap.add_argument('--part', type=int, default=2)
ap.add_argument('--out', required=True); a = ap.parse_args()
m = np.load(a.maps, allow_pickle=True).item()
sel = m['mask'] & (m['part'] == a.part); n = m['nrm']
img = np.zeros(sel.shape + (3,), np.uint8)
for axis, sign, col in ((1, -1, (255, 0, 0)), (1, 1, (0, 0, 255)), (0, -1, (0, 255, 0)), (0, 1, (255, 255, 0))):
    img[sel & (n[..., axis] * sign > 0.9)] = col
Image.fromarray(img).save(a.out)
print('faces px:', {c: int((img == np.array(col)).all(-1).sum()) for c, col in (('front', (255, 0, 0)), ('back', (0, 0, 255)), ('left', (0, 255, 0)), ('right', (255, 255, 0)))})
