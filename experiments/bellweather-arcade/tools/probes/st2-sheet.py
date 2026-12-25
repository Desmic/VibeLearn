# (task ST2) many stills to one JPEG: python st2-sheet.py <out.jpg> <columns> <cell width> <glob or file> ...
import sys, glob, re; from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = []
for a in sys.argv[4:]: fs += sorted(glob.glob(a))
ims = [(re.sub(r'-f\d+\.png$', '', f.replace('\\', '/').split('/')[-1]), Image.open(f).convert('RGB')) for f in fs]; h = int(w * ims[0][1].height / ims[0][1].width) + 16
S = Image.new('RGB', (cols * w, -(-len(ims) // cols) * h), '#111')
for i, (n, im) in enumerate(ims): x, y = i % cols * w, i // cols * h; S.paste(im.resize((w, h - 16), Image.LANCZOS), (x, y + 16)); ImageDraw.Draw(S).text((x + 4, y + 2), n, fill='#fff')
S.save(out, quality=86); print(out, len(ims), S.size)
