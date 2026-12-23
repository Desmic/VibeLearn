# Task ZP1: contact sheets, JPEG.  python zp1-sheet.py clips <run>/clips <out.jpg> Clip,Clip...   |   python zp1-sheet.py rows <out.jpg> <width> "label=file,file,file" ...
#   |   python zp1-sheet.py strip <run folder> <tag> <out.jpg> <columns> [every nth]
import sys, json, pathlib
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('arial.ttf', 15)
def put(sheet, im, x, y, text=''):
    sheet.paste(im, (x, y))
    if text: d = ImageDraw.Draw(sheet); w = d.textlength(text, font=F); d.rectangle((x, y, x + w + 8, y + 20), fill=(0, 0, 0)); d.text((x + 4, y + 1), text, font=F, fill=(255, 255, 255))
def fit(f, w, box=None):
    im = Image.open(f).convert('RGB'); im = im.crop(box) if box else im; return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
mode = sys.argv[1]
if mode == 'clips':
    run, out, names = pathlib.Path(sys.argv[2]), sys.argv[3], sys.argv[4].split(','); one = Image.open(run / f'{names[0].split(":")[0]}-0.jpg'); W, H = one.size; box = (W // 2 - H * 2 // 5, 0, W // 2 + H * 2 // 5, H); w = 150; h = round(w * 5 / 4); cols = 3
    sheet = Image.new('RGB', (cols * (w * 3 + 12), ((len(names) + cols - 1) // cols) * (h + 6)), (20, 20, 24))
    for i, n in enumerate(names):
        n = n.split(':')[0]
        for k in range(3):
            f = run / f'{n}-{k}.jpg'
            if f.exists(): put(sheet, fit(f, w, box), (i % cols) * (w * 3 + 12) + k * w, i // cols * (h + 6), n if k == 0 else '')
    sheet.save(out, quality=86)
elif mode == 'rows':
    out, w = sys.argv[2], int(sys.argv[3]); rows = [(a.split('=', 1)[0], a.split('=', 1)[1].split(',')) for a in sys.argv[4:]]; h = fit(rows[0][1][0], w).height
    sheet = Image.new('RGB', (w * max(len(r[1]) for r in rows), h * len(rows)), (20, 20, 24))
    for j, (label, fs) in enumerate(rows):
        for i, f in enumerate(fs): put(sheet, fit(f, w), i * w, j * h, label if i == 0 else '')
    sheet.save(out, quality=86)
else:
    run, tag, out, cols = pathlib.Path(sys.argv[2]), sys.argv[3], sys.argv[4], int(sys.argv[5]); L = json.loads((run / f'{tag}.json').read_text())[::int(sys.argv[6]) if len(sys.argv) > 6 else 1]
    w = 1560 // cols; h = fit(run / f'{L[0]["name"]}.jpg', w).height; sheet = Image.new('RGB', (w * cols, h * ((len(L) + cols - 1) // cols)), (20, 20, 24))
    for i, x in enumerate(L): put(sheet, fit(run / f'{x["name"]}.jpg', w), i % cols * w, i // cols * h, f'{x["clock"] - L[0]["clock"]:.1f}s {x["eyes"] or "-"} {x["body"] or ""}')
    sheet.save(out, quality=84)
