"""(task AS3) The brush: a small tile of dry strokes that every living thing here is painted with. Multiplies the vertex colour.
python strokes.py  ->  strokes.png (256 x 256, tiles both ways; strokes run along u)"""
import numpy as np, os
from PIL import Image
r = np.random.default_rng(39); N = 512
im = np.ones((N, N, 3))
yy, xx = np.mgrid[0:N, 0:N]
warm, cool = np.array([1, .985, .95]), np.array([.80, .76, .90])
for i in range(520):
    cx, cy = r.uniform(0, N, 2); L = r.uniform(30, 120); W = r.uniform(4, 15); a = r.normal(0, .16)
    dx = (xx - cx + N / 2) % N - N / 2; dy = (yy - cy + N / 2) % N - N / 2
    u = (dx * np.cos(a) + dy * np.sin(a)) / L; v = (-dx * np.sin(a) + dy * np.cos(a)) / W
    rag = .16 * np.sin(v * 9 + i) + .1 * np.sin(v * 23 + i * 2)          # the bristles leave ragged ends
    m = ((np.abs(u) + np.abs(rag)) < .5) & (np.abs(v) < .5)
    dry = (np.sin(dy * 1.9 + i) * .5 + .5) * np.clip(u + .6, 0, 1)       # and run dry along their length
    k = r.uniform(.25, .8) * (1 - .55 * dry)
    col = cool if r.random() < .42 else warm
    im = np.where(m[..., None], im * (1 - k[..., None]) + col * k[..., None], im)
im = im / im.max()
Image.fromarray((im.clip(0, 1) * 255).astype('uint8')).resize((256, 256), 1).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'strokes.png'))
