"""(task JN1) stills of a run side by side in one JPEG: python jn1-strip.py <out.jpg> <columns> <tile width> <still> <still> ...  (a still may end in :x0,y0,x1,y1, shares of its size)"""
import os, re, sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); tiles = []
for a in sys.argv[4:]:
    m = re.match(r'(.+\.(?:png|jpg)):([\d.,]+)$', a); f, box = (m[1], [float(x) for x in m[2].split(',')]) if m else (a, None)
    im = Image.open(f).convert('RGB')
    if box: im = im.crop((int(box[0] * im.width), int(box[1] * im.height), int(box[2] * im.width), int(box[3] * im.height)))
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); d = ImageDraw.Draw(im); t = re.sub(r'^s-\d+-|-f\d+\.png$', '', os.path.basename(f)); d.rectangle((0, 0, 7 * len(t) + 8, 15), fill=(0, 0, 0)); d.text((4, 2), t, fill=(255, 255, 255)); tiles.append(im)
h = max(t.height for t in tiles); rows = -(-len(tiles) // cols); S = Image.new('RGB', (cols * w, rows * h), (20, 20, 24))
for i, t in enumerate(tiles): S.paste(t, (i % cols * w, i // cols * h))
S.save(out, quality=86); print(out, S.size)
