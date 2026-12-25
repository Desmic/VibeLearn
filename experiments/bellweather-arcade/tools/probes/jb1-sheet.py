"""(task JB1) stills of a folder (and the folders in it) laid out as JPEG sheets: python jb1-sheet.py <folder> <out without .jpg> [per sheet, 24] [width of one picture, 480]"""
import sys, pathlib
from PIL import Image, ImageDraw
D, out = pathlib.Path(sys.argv[1]), sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 24; W = int(sys.argv[4]) if len(sys.argv) > 4 else 480
F = sorted((p for p in D.rglob('*') if p.suffix in ('.png', '.jpg')), key=lambda p: p.stat().st_mtime); pathlib.Path(out).parent.mkdir(parents=True, exist_ok=True)
for k in range(0, len(F), N):
    P = F[k:k + N]; ims = []
    for p in P:
        try: im = Image.open(p).convert('RGB')
        except Exception as e: print('cannot be read:', p, e); continue
        ims.append((p, im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)))
    if not ims: continue
    H = max(i.height for _, i in ims) + 16; c = 4; S = Image.new('RGB', (c * W, H * -(-len(ims) // c)), (24, 24, 28)); d = ImageDraw.Draw(S)
    for j, (p, i) in enumerate(ims): x, y = j % c * W, j // c * H; S.paste(i, (x, y + 16)); d.text((x + 4, y + 2), str(p.relative_to(D).with_suffix(''))[-76:], fill=(230, 230, 230))
    n = f'{out}-{k // N + 1}.jpg'; S.save(n, quality=84); print(n, len(ims))
