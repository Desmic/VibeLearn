# Task SB3: a few whole stills of a run side by side, captions UNDER each picture (sb3-sheet.py's caption bar hides the top 20 px).
#   python tools/probes/sb3-pick.py <run dir> <out.jpg> <cols> <width> <number,number,...>
import sys, glob, os
from PIL import Image, ImageDraw
d, out, cols, w, nums = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5].split(',')
fs = [glob.glob(f'{d}/s-{n}-*.png')[0] for n in nums]; im0 = Image.open(fs[0]); h = round(w * im0.height / im0.width)
s = Image.new('RGB', (cols * (w + 4), -(-len(fs) // cols) * (h + 18)), (14, 14, 18)); g = ImageDraw.Draw(s)
for i, f in enumerate(fs):
    x, y = i % cols * (w + 4), i // cols * (h + 18); s.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), (x, y)); g.text((x + 4, y + h + 3), os.path.basename(f)[:-4], fill=(230, 220, 160))
s.save(out, quality=88); print(out, s.size, os.path.getsize(out) // 1024, 'KB')
