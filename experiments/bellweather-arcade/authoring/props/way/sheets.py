"""AS2: lays the stills of look_way.py out as the JPEG sheets of quality/as2/.
usage: python sheets.py <folder with gf, gt, wd, sl, sl2> [face|door|lodge]"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
S, OUT, CON = sys.argv[1], os.path.join(GAME, "quality", "as2"), os.path.join(GAME, "authoring", "concepts", "out")
what = sys.argv[2] if len(sys.argv) > 2 else "face door lodge"; os.makedirs(OUT, exist_ok=True)
FONT = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 17)


def sheet(name, cells, cols, w):
    ims = []
    for im, lab in cells:
        im = (Image.open(im) if isinstance(im, str) else im).convert("RGB")
        ims.append((im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if im.width != w else im, lab))
    rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]; H = [max(i.height for i, _ in r) + 26 for r in rows]
    o = Image.new("RGB", (cols * w + (cols - 1) * 4, sum(H)), (24, 22, 30)); d = ImageDraw.Draw(o); y = 0
    for r, h in zip(rows, H):
        for k, (im, lab) in enumerate(r): o.paste(im, (k * (w + 4), y + 26)); d.text((k * (w + 4) + 6, y + 1), lab, font=FONT, fill=(240, 230, 210))
        y += h
    p = os.path.join(OUT, name + ".jpg"); o.save(p, quality=88); print(p, o.size, os.path.getsize(p))


def strip(folder, prefix): return [(p, os.path.basename(p)[len(prefix):-4].split("-", 1)[-1].replace("_", " ")) for p in sorted(glob.glob(f"{S}/{folder}/{prefix}*.jpg"))]
def crop(f, box, size=None): im = Image.open(os.path.join(CON, f)).convert("RGB").crop(box); return im if not size else im.resize(size, Image.LANCZOS)
P34, P58, P42 = "34-wind-print-habitat-chatgpt-20261217.png", "58-town-buildings-chatgpt-20261220.png", "42-everyday-things-chatgpt-20261219.png"

if "face" in what:
    n = ["front", "three-quarter", "side", "from Zip's place, asking"]
    sheet("face-1-views", [(f"{S}/gf/v-{l}-{k}.jpg", f"{t}: {n[i]}") for l, t in (("shade", "cool shade"), ("warm", "warm low light")) for i, k in enumerate(("1front", "2three", "3side", "4below"))], 4, 560)
    sheet("face-2-keys", strip("gf", "k"), 5, 340); sheet("face-3-expressions", strip("gf", "x"), 4, 480)
    sheet("face-4-eyes", strip("gf", "e"), 6, 320); sheet("face-5-what-are-you-after", strip("gf", "m"), 9, 300)
    for z, w in (("844", 844), ("1920", 1920)):
        for p in strip("gt", f"t{z}"): pass
        fs = sorted(glob.glob(f"{S}/gt/t{z}-*.jpg")); sheet(f"face-6-true-size-{z}", [(p, os.path.basename(p)[len(z) + 2:-4]) for p in fs], 2, w if z == "844" else 1920)
    f844 = [p for p in sorted(glob.glob(f"{S}/gt/t844-*.jpg"))]
    cells = []
    for p in f844:
        im = Image.open(p); box = (330, 0, 530, 170) if "two48" in p else (330, 0, 530, 170) if "wide36" in p else (260, 0, 584, 275); c = im.crop(box); cells.append((c.resize((c.width * 3, c.height * 3), Image.NEAREST) if "last" not in p else c.resize((600, round(c.height * 600 / c.width)), Image.NEAREST), os.path.basename(p)[5:-4] + " (844 frame, its own pixels enlarged)"))
    sheet("face-7-true-size-844-pixels", cells, 4, 600)
    sheet("face-8-beside-the-paintings", [(f"{S}/gf/v-warm-2three.jpg", "the Gate"), (crop(P34, (0, 90, 460, 492)), "Painting 34"), (crop(P58, (590, 100, 1060, 511)), "sheet 58")], 3, 640)
if "door" in what:
    sheet("door-1-views", [(f"{S}/wd/v{i}.jpg", t) for i, t in (("1-front", "the player's side, a 1.7 m figure"), ("2-three", "three-quarter, warm light"), ("3-back", "the far side, shade"), ("4-latch", "the latch and the seam"))], 4, 640)
    sheet("door-2-opening", strip("wd", "s"), 6, 480); sheet("door-3-true-size-844", [(f"{S}/wd/t844-play.jpg", "at 844x390, a 46 degree lens, 7.5 m")], 1, 844)
    sheet("door-4-beside-the-paintings", [(f"{S}/wd/v2-three.jpg", "the door"), (crop(P42, (610, 0, 1050, 440)), "sheet 42, the grown doorway"), (crop(P42, (1090, 300, 1600, 810)), "sheet 42, the kite"), (crop(P34, (1240, 440, 1774, 887)), "Painting 34")], 4, 560)
if "lodge" in what:
    sheet("lodge-1-sides", [(f"{S}/sl/v{i}.jpg", t) for i, t in (("1-front", "front, a 1.7 m figure"), ("2-seal_side", "the side toward the seal"), ("3-back", "back"), ("4-far_side", "the far side"), ("5-three", "three-quarter, warm light"), ("6-door", "the door that stays open"))], 3, 720)
    sheet("lodge-2-past-the-seal", [(f"{S}/sl2/v7-past_the_seal.jpg", "past the seal (a stand-in disc where the seal stands)"), (f"{S}/sl2/v8-close_to_the_wall.jpg", "close to its wall")], 2, 1200)
    sheet("lodge-3-true-size-844", [(f"{S}/sl2/v7-past_the_seal_844.jpg", "past the seal at 844x390")], 1, 844)
    sheet("lodge-4-beside-the-paintings", [(f"{S}/sl/v5-three.jpg", "the lodge"), (crop(P58, (580, 100, 1062, 510)), "sheet 58, the shell house"), (crop(P34, (300, 230, 780, 638)), "Painting 34")], 3, 720)
