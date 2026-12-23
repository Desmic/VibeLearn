"""TN1: lays out quality/tn1/town-shapes.jpg from the stills of build_shapes.py and crops of Painting 34. (task TN1)
usage: python sheet_shapes.py <stills folder> <out.jpg> [preview]"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); S, OUT = sys.argv[1:3]
P34 = Image.open(os.path.join(HERE, "..", "..", "concepts", "out", "34-wind-print-habitat-chatgpt-20261217.png")).convert("RGB")
ROWS = [("gateway", "Gateway", (0, 150, 430, 660), "the open workshop front (my reading: the painting has no gateway standing alone)"),
        ("wall_end", "Wall end", (1250, 470, 1774, 790), "the wall's end over the water"),
        ("roof", "Roof", (585, 130, 1170, 520), "the red halls"),
        ("rail", "Rail", (300, 235, 700, 560), "the terrace rails"),
        ("planter", "Planter", (1440, 480, 1774, 790), "the planted fold by the water"),
        ("lamp", "Lamp", (20, 220, 330, 540), "the lit paper wings in the workshop (my reading: the painting has no lamp)")]
def font(n, b=False):
    try: return ImageFont.truetype("C:/Windows/Fonts/" + ("segoeuib.ttf" if b else "segoeui.ttf"), n)
    except OSError: return ImageFont.load_default()
CW, CH, G, BG, INK = 640, 457, 10, (244, 238, 228), (45, 35, 70)
def fit(im, w, h):
    k = min(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); c = Image.new("RGB", (w, h), (45, 35, 70)); c.paste(im, ((w - im.width) // 2, (h - im.height) // 2)); return c
cw = CW * 2 + 4; WID = 2 * cw + 3 * G; top = 56; row = CH + 34 + G; bh = 268; HEI = top + 3 * row + 34 + bh + 2 * G
sh = Image.new("RGB", (WID, HEI), BG); d = ImageDraw.Draw(sh); d.text((G, 12), "One hand for the town: a sheet folded once, one side curling, one end run out to a point", INK, font(25, True))
for i, (k, t, box, note) in enumerate(ROWS):
    x, y = G + (i % 2) * (cw + G), top + (i // 2) * row
    d.text((x, y), t, INK, font(20, True)); d.text((x + 110, y + 4), "Painting 34: " + note, INK, font(14)); y += 30
    sh.paste(fit(P34.crop(box), CW, CH), (x, y)); p = os.path.join(S, k + ".jpg")
    if os.path.exists(p): sh.paste(fit(Image.open(p).convert("RGB"), CW, CH), (x + CW + 4, y))
y = top + 3 * row; d.text((G, y), "The same six in flat black", INK, font(20, True)); y += 30; bw = (WID - G) // 6 - G
for i, (k, *_ ) in enumerate(ROWS):
    p = os.path.join(S, k + "-black.jpg")
    if os.path.exists(p): sh.paste(Image.open(p).convert("RGB").resize((bw, round(bw * 5 / 7)), Image.LANCZOS).crop((0, 0, bw, bh)), (G + i * (bw + G), y))
sh.save(OUT, quality=88); print(OUT, sh.size, os.path.getsize(OUT))
