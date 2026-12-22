# Task GT1: a contact sheet of a run's stills. python tools/probes/gt1-sheet.py <run folder> <out.jpg> [cols=5] [width=380] [from] [to]
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1:3]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5; w = int(sys.argv[4]) if len(sys.argv) > 4 else 380
fs = sorted(glob.glob(d + '/e-*.jpg')); a = int(sys.argv[5]) if len(sys.argv) > 5 else 0; b = int(sys.argv[6]) if len(sys.argv) > 6 else 999
fs = [f for f in fs if a <= int(os.path.basename(f)[2:5]) <= b]
im0 = Image.open(fs[0]); h = round(w * im0.height / im0.width); rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * (w + 4), rows * (h + 18)), '#222'); D = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    x, y = (i % cols) * (w + 4), (i // cols) * (h + 18); S.paste(Image.open(f).convert('RGB').resize((w, h)), (x, y + 14)); D.text((x + 3, y + 1), os.path.basename(f)[2:-4], fill='#fff')
S.save(out, quality=88); print(out, S.size, len(fs))
