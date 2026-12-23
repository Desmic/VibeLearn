"""(task HP1, the whole file) one look run's stills on one JPEG: python hp1-stills.py <run folder> <out.jpg> <title>"""
import sys, glob, os, re
from PIL import Image, ImageDraw, ImageFont
fs = sorted(glob.glob(sys.argv[1] + '/s-*.png')); W = 800; f = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 20)
ims = [(re.sub(r'-t[\d.]+-f\d+$', '', os.path.basename(p)[2:-4]), Image.open(p).convert('RGB')) for p in fs]
if not ims: sys.exit('no stills in ' + sys.argv[1])
h = round(W * ims[0][1].height / ims[0][1].width); rows = (len(ims) + 2) // 3; S = Image.new('RGB', (W * 3 + 40, rows * (h + 34) + 50), '#f5efe6'); d = ImageDraw.Draw(S); d.text((10, 10), sys.argv[3], font=f, fill='#2a2140')
for i, (n, im) in enumerate(ims): x, y = 10 + i % 3 * (W + 10), 44 + i // 3 * (h + 34); S.paste(im.resize((W, h), Image.LANCZOS), (x, y)); d.text((x, y + h + 3), n, font=f, fill='#2a2140')
S.save(sys.argv[2], quality=88); print(S.size, len(ims))
