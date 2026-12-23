# (task GP1) the colour sheet: the sweep's colours side by side beside Painting 34's ground and the court of today.
#   python gp1-sheet.py <pictures dir> <out.jpg> [picked colour] [sun: lt1 or now] [the last sheet's picture]
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageStat
src, out = sys.argv[1], sys.argv[2]; pick = sys.argv[3] if len(sys.argv) > 3 else 'vermilion'; sun = sys.argv[4] if len(sys.argv) > 4 else 'lt1'
G = 'E:/Projects/VibeLearn/experiments/bellweather-arcade/authoring/concepts/out/'
W1 = 'E:/Projects/VibeLearn/_scratch_review/wl1/h1-1920x1080/floor/paving3.jpg'
P = 16; CW = 940; FW = CW * 2 + P * 3; font = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 22)
def im(p): return Image.open(p).convert('RGB')
def fit(i, w, h=None): return ImageOps.fit(i, (w, h), Image.LANCZOS) if h else i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
p34, p37, today = im(G + '34-wind-print-habitat-chatgpt-20261217.png'), im(G + '37-play-height-chatgpt-20261218.jpg'), im(W1)
cols = [c for c in ['vermilion', 'saffron', 'teal', 'chalk'] if os.path.exists(f'{src}/hand-{c}-{sun}-1920.jpg')]; was = im(sys.argv[5]) if len(sys.argv) > 5 else None; hand = {c: im(f'{src}/hand-{c}-{sun}-1920.jpg') for c in cols}
low = lambda i: i.crop((0, round(i.height * .67), i.width, i.height))
grey = lambda i: round(ImageStat.Stat(low(i).convert('L')).mean[0] / 2.55)
rows = []
rows.append([(fit(p34.crop((90, 560, 1390, 887)), CW, 236), 'Painting 34, its ground'), (fit(p37.crop((0, 450, 1456, 819)), CW, 236), 'Painting 37, its ground')])
rows.append([(fit(today, CW), f'The game today, from about the same spot (bottom third {grey(today)} of 100 in grey)'), (fit(hand[pick], CW), f'New ground, {pick} (bottom third {grey(hand[pick])}); the things on it are stand-ins')])
rest = [c for c in cols if c != pick]
if rest: rows.append([(fit(hand[c], (FW - P * 4) // 3), f'{c} (bottom third {grey(hand[c])})') for c in rest])
def g(i): return fit(low(i) if i.width / i.height < 2.2 else i, 300, 100).convert('L').convert('RGB')
rows.append([(g(p34.crop((90, 560, 1390, 887))), 'small, grey: 34'), (g(today), f'today {grey(today)}')] + ([(g(was), f'last sheet {grey(was)}')] if was else []) + [(g(hand[c]), f'{c} {grey(hand[c])}') for c in cols])
ex = [(f'close-{pick}-{sun}-1920', 'close to the ground'), (f'shade-{pick}-{sun}-1920', 'by the west bed'), (f'over-{pick}-{sun}-1920', 'past the channel'), (f'above-{pick}-{sun}-1920', 'from above (north up)'), (f'hand-{pick}-now-1920', "under today's sun in place of LT1's")]
have = [(im(f'{src}/{n}.jpg'), t) for n, t in ex if os.path.exists(f'{src}/{n}.jpg')]
for k in range(0, len(have), 2): rows.append([(fit(i, CW), t) for i, t in have[k:k + 2]])
ph = [(f'hand-{c}-{sun}-844', f'844x390, {c}') for c in [pick] + rest[:1]]; ph = [(im(f'{src}/{n}.jpg'), t) for n, t in ph if os.path.exists(f'{src}/{n}.jpg')]
if ph: rows.append([(i, t) for i, t in ph])
H = P + sum(max(i.height for i, _ in r) + 30 + P for r in rows); S = Image.new('RGB', (FW, H), '#15131c'); d = ImageDraw.Draw(S); y = P
for r in rows:
    x = P
    for i, t in r: d.text((x, y), t, font=font, fill='#f0e8dc'); S.paste(i, (x, y + 30)); x += i.width + P
    y += max(i.height for i, _ in r) + 30 + P
os.makedirs(os.path.dirname(out), exist_ok=True); S.save(out, quality=88); print(out, S.size, {c: grey(hand[c]) for c in cols}, 'today', grey(today), '34', grey(p34))
