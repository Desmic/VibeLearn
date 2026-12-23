"""TN1: the gate's sheets from build_court_gate.py's stills. (task TN1)   python sheet_gate.py <stills folder> <out.jpg>
Writes <out>.jpg (desktop), <out>-phone.jpg (844x390 stills) and <out>-town.jpg (with the hall and shells, beside Painting 34)."""
import sys, os
from PIL import Image, ImageDraw
sys.argv += [""]; HERE = os.path.dirname(os.path.abspath(__file__)); S, OUT = sys.argv[1:3]; B = os.path.splitext(OUT)[0]
from PIL import ImageFont
def font(n, b=False):
    try: return ImageFont.truetype("C:/Windows/Fonts/" + ("segoeuib.ttf" if b else "segoeui.ttf"), n)
    except OSError: return ImageFont.load_default()
BG, INK, G = (244, 238, 228), (45, 35, 70), 10
P34 = Image.open(os.path.join(HERE, "..", "..", "concepts", "out", "34-wind-print-habitat-chatgpt-20261217.png")).convert("RGB")
def lay(rows, width, title, out):
    """rows: [[(picture or name, words)]]; each row fills the width"""
    pics = []
    for r in rows:
        q = [(Image.open(os.path.join(S, a + ".jpg")).convert("RGB") if isinstance(a, str) else a, w) for a, w in r]; h = (width - G * (len(q) + 1)) / sum(i.width / i.height for i, _ in q); pics.append((round(h), q))
    H = 60 + sum(h + 34 + G for h, _ in pics); sh = Image.new("RGB", (width, H), BG); d = ImageDraw.Draw(sh); d.text((G, 14), title, INK, font(24, True)); y = 56
    for h, q in pics:
        x = G
        for i, w in q: t = i.resize((round(i.width / i.height * h), h), Image.LANCZOS); d.text((x, y), w, INK, font(16)); sh.paste(t, (x, y + 26)); x += t.width + G
        y += h + 34 + G
    sh.save(out, quality=88); print(out, sh.size, os.path.getsize(out))
lay([[("new-court", "From the court, at play height. The sun LT1 gives the court once the Warden has gone (74 round, 40 up)")],
     [("morning-court", "The same under LT1's opening sun, behind the gate (46 round, 30 up)"), ("new-wide", "From further off")],
     [("new-bells", "Coming under the bells"), ("new-inside", "Inside, looking out"), ("new-behind", "From behind")],
     [("new-dark", "With a flat stand-in for the smoke, at the dark's full size"), ("new-dark-behind", "The same from behind"), ("new-side", "From the east")],
     [("old-court", "Before: the brown box at its own size (its leaves not drawn)"), ("low-court", "The phone's lighter copy")]], 2200, "The court's gate. Blender stills of the exported file: not the game's light, haze or paint", OUT)
lay([[("phone-court", "Court"), ("phone-dark", "With the stand-in for the smoke")], [("phone-bells", "Coming under the bells"), ("phone-inside", "Inside, looking out")], [("phone-behind", "From behind")]], 1740, "The court's gate at 844x390. Blender stills", B + "-phone.jpg")
lay([[("new-far", "The gate with place-hall.glb (46 m wide, 66 m behind it) and two place-shell.glb (19 m wide at 44 m, 17 m at 84 m), true sizes")], [(P34.crop((0, 0, P34.width, P34.height)), "Painting 34"), ("black-far", "The same picture in flat black"), ("black-wide", "The gate alone in flat black")]], 2200, "One town? The gate, the hall and the shells in one picture", B + "-town.jpg")
