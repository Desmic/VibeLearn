"""AS2, second round: before and after, side by side, as quality/as2/f2-*.jpg.
usage: python sheets2.py <folder with gf, gt, wd, sl, sl2, ga and before/>"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
S, OUT, CON = sys.argv[1], os.path.join(GAME, "quality", "as2"), os.path.join(GAME, "authoring", "concepts", "out")
FONT = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 17)


def sheet(name, cells, cols, w=None):
    ims = []
    for im, lab in cells:
        im = (Image.open(im) if isinstance(im, str) else im).convert("RGB")
        ims.append((im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if w and im.width != w else im, lab))
    w = w or max(i.width for i, _ in ims); rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]; H = [max(i.height for i, _ in r) + 26 for r in rows]
    o = Image.new("RGB", (cols * w + (cols - 1) * 4, sum(H)), (24, 22, 30)); d = ImageDraw.Draw(o); y = 0
    for r, h in zip(rows, H):
        for k, (im, lab) in enumerate(r): o.paste(im, (k * (w + 4), y + 26)); d.text((k * (w + 4) + 6, y + 1), lab, font=FONT, fill=(240, 230, 210))
        y += h
    p = os.path.join(OUT, name + ".jpg"); o.save(p, quality=88); print(p, o.size, os.path.getsize(p))


def ab(folder, names, labels): return [(f"{S}/{b}{folder}/{n}.jpg", f"{t}: {l}") for n, l in zip(names, labels) for b, t in (("before/", "before"), ("", "after"))]
def rows(folder, names, labels): return [(f"{S}/{b}{folder}/{n}.jpg", f"{t}: {l}") for b, t in (("before/", "before"), ("", "after")) for n, l in zip(names, labels)]
def crop(f, box): return Image.open(os.path.join(CON, f)).convert("RGB").crop(box)
P34, P58 = "34-wind-print-habitat-chatgpt-20261217.png", "58-town-buildings-chatgpt-20261220.png"

E = [("x0-rest", "rest"), ("x1-asking", "asking"), ("x2-listening", "listening"), ("x3-reading", "reading"), ("x4-no-entry", "no entry"), ("x5-puzzled", "puzzled"), ("x6-let-through", "let through"), ("x7-asleep", "asleep")]
for part, q in (("a", E[:4]), ("b", E[4:])): sheet("f2-face-expressions-" + part, rows("gf", *zip(*q)), 4)
sheet("f2-face-views", rows("gf", ("v-shade-1front", "v-shade-2three", "v-warm-2three", "v-warm-4below"), ("shade", "shade", "warm light", "warm light, from Zip's place")), 4)
sheet("f2-face-beside-the-paintings", [(f"{S}/before/gf/v-warm-2three.jpg", "before"), (f"{S}/gf/v-warm-2three.jpg", "after"), (crop(P34, (0, 90, 460, 492)), "Painting 34"), (crop(P58, (590, 100, 1060, 511)), "sheet 58")], 4, 640)
sheet("f2-face-pages-riffle", [(f"{S}/gf/p{n}-pages_{n / 5:.1f}.jpg", f"pages {n / 5:.1f}") for n in range(6)], 6)
sheet("f2-face-what-are-you-after", [(f"{S}/gf/m{n}-{k}.jpg", k) for n, k in enumerate(("Wh", "a", "t", "are", "you", "a", "f", "ter", "(rest)"))], 9)
sheet("f2-face-blink", ab("gf", ("k00-rest", "k01-blink"), ("rest", "blink")), 4)
T = [("two48-asking", "48 degrees, asking"), ("two48-puzzled", "48 degrees, puzzled"), ("two48-let-through", "48 degrees, let through"), ("wide36-asking", "36 degrees, asking"), ("wide36-let-through", "36 degrees, let through"), ("wide36-no-entry", "36 degrees, no entry"), ("last40-let-through", "40 degrees, let through")]
sheet("f2-face-true-size-844x390", ab("gt", ["t844-" + n for n, _ in T], [l for _, l in T]), 2)
for n, l in T[:1] + T[2:5]: sheet(f"f2-face-true-size-1920x1080-{n}", ab("gt", ["t1920-" + n], [l]), 2)      # every frame at its own 1920 pixels
sheet("f2-arch", [(f"{S}/before/gf/../gt/t1920-two48-asking.jpg", "before: first face, old arch"), (f"{S}/gt/t1920-two48-asking.jpg", "after: new face, gate-arch-face.glb"), (f"{S}/ga/t1920-two48-asking.jpg", "after: new face, gate-arch-grown.glb")], 3, 960)
sheet("f2-arch-grown-views", [(f"{S}/ga/{n}.jpg", l) for n, l in (("a-front", "front, shade"), ("b-three", "three-quarter, warm light"), ("c-back", "back"))], 3)
sheet("f2-arch-true-size-844x390", [(f"{S}/gt/t844-two48-asking.jpg", "gate-arch-face.glb"), (f"{S}/ga/t844-two48-asking.jpg", "gate-arch-grown.glb")], 2)
sheet("f2-door-opening", rows("wd", ("s0-shut", "s1-latch_lifted", "s2-a_third", "s3-two_thirds", "s4-open", "s5-open,_from_beyond"), ("shut", "latch lifted", "a third", "two thirds", "open", "open, from beyond")), 6)
sheet("f2-door-views", rows("wd", ("v1-front", "v2-three", "v3-back", "v4-latch"), ("the player's side", "warm light", "the far side", "the latch")), 4, 640)
sheet("f2-door-true-size-844x390", ab("wd", ("t844-play",), ("46 degrees, 7.5 m",)), 2)
sheet("f2-lodge-sides", rows("sl", ("v2-seal_side", "v4-far_side", "v5-three", "v1-front"), ("the side toward the seal", "the far side", "three-quarter", "front")), 4, 640)
sheet("f2-lodge-close-to-the-wall-1920x1080", ab("sl2", ("v8-close_to_the_wall",), ("close to its wall",)), 2)
sheet("f2-lodge-past-the-seal-844x390", ab("sl2", ("v7-past_the_seal_844",), ("past the seal",)), 2)
sheet("f2-lodge-door-shut", [(f"{S}/sl/v6-door.jpg", "as it rests"), (f"{S}/sl/v9-leaves_shut.jpg", "shut: LeafL y +128, LeafR y -128")], 2)
