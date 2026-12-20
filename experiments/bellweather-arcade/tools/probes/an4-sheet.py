# Task AN4: a contact sheet of stills (two across, labelled):  python tools/probes/an4-sheet.py <out.jpg> <png> [<png> ...]
import sys, os
from PIL import Image, ImageDraw
out, fs = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in fs]; w, h = ims[0].size
sheet = Image.new('RGB', (w * 2, h * ((len(ims) + 1) // 2)))
for i, (f, im) in enumerate(zip(fs, ims)):
    sheet.paste(im, ((i % 2) * w, (i // 2) * h)); ImageDraw.Draw(sheet).text(((i % 2) * w + 6, (i // 2) * h + 4), os.path.basename(f), fill=(255, 255, 0))
sheet.save(out, quality=86)
