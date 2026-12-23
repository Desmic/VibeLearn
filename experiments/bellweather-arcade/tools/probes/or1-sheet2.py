"""(task OR1) the chosen crimson (A, the head against sky). usage: python tools/probes/or1-sheet2.py <new stills> <old stills, for B and the old A> <out.jpg>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
d, old, out = sys.argv[1:4]; W, H, M, T = 844, 390, 10, 28; F = lambda n, s: ImageFont.truetype("C:/Windows/Fonts/" + n, s); f = F("segoeui.ttf", 17)
o = lambda r, n, p: Image.open(os.path.join(p, f"{n}-{r}.jpg")).convert("RGB")
def name(im):
    q = ImageDraw.Draw(im); w, h = im.size; k = h / 390
    for t, s, y in (("Bellweather", 46, .80), ("The First Words", 18, .925)): q.text((w / 2, h * y), t, font=F("georgiab.ttf", int(s * k)), fill="#fff6e6", anchor="mm")
    return im
rows = [("he arrives, and the last picture drawn back: 844x390, true pixels (the letters are a stand-in)", H, [o("behind-phone", "lean", d), name(o("last-phone", "lean", d))]),
        ("the same two at 1920x1080, shown smaller", 475, [o("behind-pc", "lean", d), name(o("last-pc", "lean", d))]),
        ("the two of them, and the last picture as it opens: 844x390", H, [o("two-phone", "lean", d), o("last0-phone", "lean", d)])]
S = Image.new("RGB", (2 * W + 3 * M, sum(h + T for _, h, _ in rows) + 3 * (T + 193) + 20), "#17131f"); q = ImageDraw.Draw(S); y = 6
for t, h, ims in rows:
    q.text((M, y + 2), t, font=f, fill="#cfc6e0"); y += T
    for i, im in enumerate(ims): S.paste(im if im.size == (W, h) else im.resize((W, h), Image.LANCZOS), (M + i * (W + M), y))
    y += h
for t, n, p in (("small and grey, LT1's light: A as it is now", "lean", d), ("B, the measure for the head", "wave", old), ("A as it was", "lean", old)):
    q.text((M, y + 2), t, font=f, fill="#cfc6e0"); y += T
    for i, r in enumerate(("behind-phone", "last-phone")):
        im = o(r, n, p); S.paste(im.resize((417, 193), Image.LANCZOS).convert("L").convert("RGB"), (M + i * (W + M), y)); S.paste(im.resize((417, 193), Image.LANCZOS), (M + i * (W + M) + 427, y))
    y += 193
S.save(out, quality=89); print(S.size, out)
