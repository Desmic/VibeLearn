# (task TG1) a sheet of stills: python tools/probes/tg1-sheet.py <folder> <out.jpg> <columns> <width of one> name name ...
import sys
from PIL import Image, ImageDraw
folder, out, cols, wide, names = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
pics = [(n, Image.open(f'{folder}/{n}').convert('RGB')) for n in names]
pics = [(n, p.resize((wide, round(p.height * wide / p.width)), Image.LANCZOS)) for n, p in pics]
high = max(p.height for _, p in pics) + 18; rows = -(-len(pics) // cols)
sheet = Image.new('RGB', (cols * (wide + 6), rows * (high + 6)), '#222'); d = ImageDraw.Draw(sheet)
for i, (n, p) in enumerate(pics):
    x, y = i % cols * (wide + 6), i // cols * (high + 6); d.text((x + 4, y + 3), n, fill='#fff'); sheet.paste(p, (x, y + 18))
sheet.save(out, quality=86)
