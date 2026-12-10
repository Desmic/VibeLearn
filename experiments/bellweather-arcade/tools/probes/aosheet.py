# Task P: the AO candidates side by side per view (labels on top), and a 2x crop of a corner per view.
#   python3 tools/probes/aosheet.py <P dir> <out dir> cand1 cand2 ...
import sys, os
from PIL import Image, ImageDraw
P, out, *cands = sys.argv[1:]; os.makedirs(out, exist_ok=True)
CROPS = {'bellbase': (820, 440, 1120, 600), 'postbase': (980, 560, 1200, 700), 'arch-close': (500, 380, 1100, 720), 'courtyard': (300, 300, 900, 640), 'looking-back': (0, 300, 600, 640), 'arch-reveal': (100, 300, 700, 640), 'bell-close': (850, 380, 1280, 720)}
for v, box in CROPS.items():
    src = {'bellbase': 'arch-close', 'postbase': 'arch-close'}.get(v, v)
    ims = [(c, Image.open(f'{P}/ao-{c}/{src}.png').convert('RGB')) for c in cands if os.path.exists(f'{P}/ao-{c}/{src}.png')]
    if not ims: continue
    w, h = box[2] - box[0], box[3] - box[1]; s = 1.0 if w > 500 else 2.0
    tw, th = int(w * s), int(h * s); cols = 3; rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, rows * (th + 18)), 'white'); d = ImageDraw.Draw(sheet)
    for i, (c, im) in enumerate(ims):
        x, y = (i % cols) * tw, (i // cols) * (th + 18)
        sheet.paste(im.crop(box).resize((tw, th), Image.LANCZOS), (x, y + 18)); d.text((x + 4, y + 3), c, fill='black')
    sheet.save(f'{out}/{v}.png')
print('ok')
