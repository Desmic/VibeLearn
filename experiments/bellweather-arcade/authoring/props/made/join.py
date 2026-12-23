"""(task AS1) one sheet from a folder of stills. python join.py <folder> <out.jpg> <title> <name,name,...> <columns> [extra picture]"""
import os, sys
from PIL import Image, ImageDraw
d, out, title, names, cols = sys.argv[1:6]; cols = int(cols)
im = [(n, Image.open(f'{d}/{n}.png').convert('RGB')) for n in names.split(',') if os.path.exists(f'{d}/{n}.png')]
if len(sys.argv) > 6: im.append(('Painting 34, a crop', Image.open(sys.argv[6]).convert('RGB')))
W, H = max(i.size[0] for _, i in im), max(i.size[1] for _, i in im); rows = -(-len(im) // cols)
s = Image.new('RGB', (W * cols, H * rows + 26), '#1c1826'); g = ImageDraw.Draw(s); g.text((8, 7), title, fill='#fff')
for k, (n, i) in enumerate(im):
    x, y = k % cols * W, k // cols * H + 26
    if n.startswith('Paint'): i.thumbnail((W, H))
    s.paste(i, (x + (W - i.size[0]) // 2, y + (H - i.size[1]) // 2)); g.text((x + 8, y + 6), n, fill='#fff')
if s.size[0] > 1900: s.thumbnail((1900, 4000))
s.save(out, quality=88); print(out, s.size)
