"""AS2, third round: quality/as2/f3-*.jpg. usage: python sheets3.py <scratch folder with ba bb g3 t3 tb l3 w3a w3b s3a s3b>"""
import sys
from PIL import Image, ImageDraw, ImageFont
import os
HERE = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]
exec(open(os.path.join(HERE, "sheets2.py"), encoding="utf-8").read().split("def ab(")[0])      # its `sheet` and where it puts things
lay = sheet
def sheet(n, c, cols, w=None): lay("f3-" + n, c, cols, w)
def f(d, n): return f"{S}/{d}/{n}.jpg"


def named(p):
    """the game's name laid over the picture as src/first-run.ts sets it (its scrim, 11vh, 9vh from the top); the typeface is a stand-in"""
    im = Image.open(p).convert("RGB"); W, H = im.size; sc = Image.new("RGBA", im.size); d = ImageDraw.Draw(sc)
    for y in range(int(H * .56)): t = y / H; a = .85 + (.60 - .85) * t / .24 if t < .24 else .60 * (1 - (t - .24) / .32); d.line([(0, y), (W, y)], fill=(26, 16, 48, int(255 * a)))
    im = Image.alpha_composite(im.convert("RGBA"), sc); d = ImageDraw.Draw(im); s = max(34, min(104, round(H * .11))); y = H * .09
    for t, k in (("Bellweather", s), ("The First Words", round(s * .42))): fo = ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf", k); d.text((W / 2, y), t, font=fo, fill=(255, 250, 240, 255), anchor="ma"); y += k * 1.2
    return im


SZ = (("844", "844x390"), ("1920", "1920x1080"))
c = [(f(d, f"b-{e}-{a}-1"), f"{t}: blink over {e}, eyes {a} down") for d, t in (("bb", "before"), ("ba", "after")) for e in ("rest", "asking", "puzzled") for a in (20, 25)]; sheet("blink-close", c, 6)
sheet("blink-half-way", [(f("ba", f"b-{e}-20-0.5"), f"blink .5 over {e}, eyes 20 down") for e in ("rest", "asking", "puzzled")], 3)
for z, n in SZ:
    sheet("blink-" + n, [(f(d, f"t{z}-blink-{e}-{a}"), f"{t}: {e}, eyes {a} down") for e in ("asking", "puzzled") for a in (20, 25) for d, t in (("tb", "before"), ("t3", "after"))], 2)
    sheet("grown-arch-" + n, [(f("t3", f"t{z}-{k}"), l) for k, l in (("two48-asking", "48 degrees, asking"), ("two48-let-through", "48 degrees, let through"), ("wide36-asking", "36 degrees, asking"), ("wide36-let-through", "36 degrees, let through"), ("wide36-no-entry", "36 degrees, no entry"))] + [(f("l3", f"l{z}-raised-end"), "40 degrees, the last picture, look raised, at its end")], 2)
    sheet("last-picture-" + n, [(f("l3", f"l{z}-{u}-{w}") if w != "name" else named(f("l3", f"l{z}-{u}-{w}")), f"{t}: {l}") for u, t in (("today", "today"), ("raised", "look raised 1 m, easing to .5")) for w, l in (("start", "0 s"), ("name", "6 s, the name up (stand-in typeface)"), ("end", "14 s"))], 3)
    sheet("answer-" + n, [(f("t3", f"t{z}-seq{k}"), l) for k, l in ((0, "puzzled"), (2, "eyes to the book, pages .5"), (3, "pages 1"), (5, "slow blink, pages .3"), (6, "let through"))], 2 if z == "1920" else 3)
    sheet("lodge-vine-" + n, [(f(d, "c" + z), t) for d, t in (("s3b", "before"), ("s3a", "after"))], 2)
    sheet("door-far-corner-" + n, [(f(d, "c" + z), t) for d, t in (("w3b", "before"), ("w3a", "after"))], 2)
sheet("answer-close", [(f("g3", f"a{k}"), l) for k, l in enumerate(("puzzled", "eyes aside", "to the book, pages .5", "pages 1", "blink half way, pages .3", "blink, pages .3", "let through", "eyes past him"))], 4)
sheet("books-riffle", [(f("g3", f"p{k}"), f"pages {k / 5:.1f}") for k in range(6)], 3, 640)
sheet("books-views", [(f(d, n) if d == "g3" else f"{S}/before3/gf/{n}.jpg", f"{t}: {l}") for d, t in (("old", "before"), ("g3", "after")) for n, l in (("v-shade-2three", "shade"), ("v-warm-2three", "warm light"), ("v-warm-4below", "from Zip's place"))], 3)
E3 = ["rest", "asking", "listening", "reading", "no-entry", "puzzled", "let-through", "asleep"]; sheet("expressions", [(f("g3", f"x{k}-{n}"), n) for k, n in enumerate(E3)], 4)
sheet("eyes", [(f("g3", f"e{k}-{n}"), f"{l}, lids driven") for k, (n, l) in enumerate((("left", "32 left"), ("ahead", "ahead"), ("right", "32 right"), ("up", "16 up"), ("down_14", "14 down"), ("down_25", "25 down")))], 6)
KE = "rest blink open smile browUp browSad eyeX eyeY wide round closed teeth browL browR smirk narrow pages smile_-.9 blink_-.4 browSad_-.7".split(); sheet("each-key", [(f("g3", f"k{k:02d}-{n}"), n.replace("_", " ") + ("" if k in (0, 17, 18, 19) else " 1")) for k, n in enumerate(KE)], 5)
sheet("lodge-side", [(f(d, "v2-seal_side"), t) for d, t in (("s3b", "before"), ("s3a", "after"))], 2)
