# Task WT2: lay a run of stills (wt2-look.mjs --strip) in a strip: each frame cropped (optional, fractions x0,y0,x1,y1 of
# the frame) and scaled to `width`, in rows of `per`, numbered with its time.
#   python tools/probes/wt2-strip.py <dir with 00.png..> <out.png> [--crop .5,.2,1,.8] [--width 480] [--per 5] [--times 0,150,..]
import sys, os, glob
from PIL import Image, ImageDraw
args = sys.argv[1:]
src, dst = args[0], args[1]
opt = {args[i][2:]: args[i + 1] for i in range(2, len(args) - 1, 2)}
crop = [float(x) for x in opt.get('crop', '0,0,1,1').split(',')]
W, per = int(opt.get('width', '480')), int(opt.get('per', '5'))
times = opt.get('times', '').split(',') if opt.get('times') else None
files = sorted(f for f in glob.glob(os.path.join(src, '*')) if f.lower().endswith(('.png', '.jpg', '.jpeg')))
tiles = []
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB'); w, h = im.size
    im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    im = im.resize((W, max(1, round(im.size[1] * W / im.size[0]))), Image.LANCZOS)
    d = ImageDraw.Draw(im); label = f'{i}' + (f'  {times[i]} ms' if times and i < len(times) else '')
    d.rectangle((0, 0, 8 * len(label) + 8, 16), fill=(0, 0, 0)); d.text((4, 2), label, fill=(255, 255, 255))
    tiles.append(im)
th = tiles[0].size[1]; rows = (len(tiles) + per - 1) // per
sheet = Image.new('RGB', (W * min(per, len(tiles)) + 4 * (min(per, len(tiles)) - 1), th * rows + 4 * (rows - 1)), (20, 20, 20))
for i, t in enumerate(tiles): sheet.paste(t, ((i % per) * (W + 4), (i // per) * (th + 4)))
sheet.save(dst); print(dst, sheet.size)
