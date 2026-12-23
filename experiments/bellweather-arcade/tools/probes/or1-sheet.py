"""(task OR1) the crimson, three ways, on one sheet. usage: python tools/probes/or1-sheet.py <stills folder> <out.jpg>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]; G = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")); W, H, M, T = 844, 390, 10, 30
F = lambda n, s: ImageFont.truetype(os.path.join("C:/Windows/Fonts", n), s); f, fb = F("segoeui.ttf", 17), F("segoeuib.ttf", 26)
COL = [("lean", "A  LEAN: one old tree behind the Gate, leaning over it"), ("wave", "B  WAVE: a bank rising behind the wall, no tree"), ("grove", "C  GROVE: three trees on the right, by the water")]
ROW = [("behind-phone", "he arrives (844x390, true pixels)"), ("two-phone", "the two of them, 48 degrees"), ("last0-phone", "the last picture opens"), ("last-phone", "the last picture drawn back, with the name (stand-in letters)"), ("last-pc", "the same at 1920x1080, shown smaller")]
hs = [H, H, H, H, 475]; grey_h = 195
tot_h = 60 + sum(h + T for h in hs) + grey_h + T + 560 + T; S = Image.new("RGB", (3 * W + 4 * M, tot_h), "#17131f"); dr = ImageDraw.Draw(S); y = 12
def name(im):
    q = ImageDraw.Draw(im); w, h = im.size; k = h / 390
    for t, s, yy in (("Bellweather", 46, .80), ("The First Words", 18, .925)):
        ft = F("georgiab.ttf", int(s * k)); q.text((w / 2, h * yy), t, font=ft, fill="#fff6e6", anchor="mm")
    return im
for i, (c, t) in enumerate(COL): dr.text((M + i * (W + M), y), t, font=fb, fill="#ffe2b8")
y += 48
for (r, t), h in zip(ROW, hs):
    dr.text((M, y + 3), t, font=f, fill="#b9b0cc"); y += T
    for i, (c, _) in enumerate(COL):
        p = os.path.join(d, f"{c}-{r}.jpg")
        if not os.path.exists(p): dr.text((M + i * (W + M) + 300, y + 150), "no still", font=fb, fill="#ff7766"); continue
        im = Image.open(p).convert("RGB"); im = name(im) if r.startswith("last-") else im; S.paste(im.resize((W, h), Image.LANCZOS) if im.size != (W, h) else im, (M + i * (W + M), y))
    y += h
dr.text((M, y + 3), "small and grey: the last picture, and the arrival", font=f, fill="#b9b0cc"); y += T
for i, (c, _) in enumerate(COL):
    for j, r in enumerate(("last-phone", "behind-phone")):
        p = os.path.join(d, f"{c}-{r}.jpg")
        if os.path.exists(p): S.paste(Image.open(p).convert("L").resize((417, 193), Image.LANCZOS).convert("RGB"), (M + i * (W + M) + j * 427, y))
y += grey_h; dr.text((M, y + 3), "the last picture in the game on 22 December  |  painting 34, the agreed look  |  plan of A from above: his walk (white), the lens (yellow), solids he cannot pass (blue)", font=f, fill="#b9b0cc"); y += T
b = Image.open(os.path.join(G, "quality", "gt1", "big-g6.jpg")).convert("RGB"); b = b.crop((800, b.size[1] - 343, 1600, b.size[1] - 27)); S.paste(b.resize((W, int(W * 316 / 800))), (M, y))
p = Image.open(os.path.join(G, "authoring", "concepts", "out", "34-wind-print-habitat-chatgpt-20261217.png")).convert("RGB"); S.paste(p.resize((W, int(W * p.size[1] / p.size[0]))), (2 * M + W, y))
p = os.path.join(d, "lean-plan-plan.jpg")
if os.path.exists(p):
    im = Image.open(p).convert("RGB"); q = ImageDraw.Draw(im); at = lambda x, z: (400 + x * 32, 400 + (z - 48) * 32)
    for x0, x1 in ((1.7, 9.7), (-9.7, -1.7)): q.rectangle([*at(x0, 45.7), *at(x1, 46.3)], outline="#63b8ff", width=3)
    q.line([at(-.3, 57.2), at(-.3, 50.3), at(0, 46.4), at(0, 43.7)], fill="white", width=4); q.line([at(.85, 51.7), at(.3, 55.6)], fill="#ffe04a", width=5)
    for x, z in ((.45, 57), (.42, 49.55), (.75, 52.4), (-1.0, 48.4), (.3, 55.6)): q.ellipse([at(x, z)[0] - 6, at(x, z)[1] - 6, at(x, z)[0] + 6, at(x, z)[1] + 6], fill="#ffe04a")
    S.paste(im.resize((550, 550)), (3 * M + 2 * W + 147, y))
os.makedirs(os.path.dirname(out), exist_ok=True); S.save(out, quality=88); print(S.size, out)
