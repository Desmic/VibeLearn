# Task RD1: a sheet of a burst, one picture every STEP game seconds from the moment he asks: python rd1-burst-sheet.py <folder>/<what> [step] [seconds] [columns]
import json, sys; from PIL import Image, ImageDraw
d = sys.argv[1]; step = float(sys.argv[2]) if len(sys.argv) > 2 else .4; secs = float(sys.argv[3]) if len(sys.argv) > 3 else 11; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 5
j = json.load(open(d + '/lens.json')); L = j['lens']; F = j['frames']; T0 = L[0][1]
def game(t): return min(L, key=lambda r: abs(r[0] - t))
want = [i * step for i in range(int(secs / step) + 1)]; fs = [(game(f['t']), f['name']) for f in F]; pick = []
for w in want:
    r, n = min(fs, key=lambda q: abs(q[0][1] - T0 - w)); pick.append((r, n))
im = Image.open(d + '/' + pick[0][1]); W = 384; H = round(W * im.height / im.width); S = Image.new('RGB', (W * cols, H * -(-len(pick) // cols)))
for i, (r, n) in enumerate(pick):
    p = Image.open(d + '/' + n).convert('RGB').resize((W, H)); ImageDraw.Draw(p).text((4, 3), f"{r[1] - T0:.1f}s {r[2]} cam {r[4]:.1f} lift {r[6] if r[6] is not None else '-'}", fill='white', stroke_width=2, stroke_fill='black'); S.paste(p, (i % cols * W, i // cols * H))
S.save(d + '/sheet.jpg', quality=88)
last = None; turns = 0; ext = L[0][4]; way = 0   # turns of the lens's height by more than .25 m
for r in L:
    y = r[4]
    if way >= 0 and y > ext or way <= 0 and y < ext: way = way or (1 if y > ext else -1); ext = y
    elif abs(y - ext) > .25: turns += 1; way = -way; ext = y
step_ = max((abs(a[4] - b[4]) / max(1e-3, a[1] - b[1]) for a, b in zip(L[1:], L) if a[1] - b[1] > .004), default=0)
print(d, 'frames', len(F), 'turns of the lens height over .25 m', turns, 'fastest', round(step_, 1), 'm/s; lens and mount each half second'); print(' | '.join(f"{r[1]-T0:.1f} y{r[4]:.1f} m{r[8] if r[8] is not None else '-'}" for r in L[::max(1, len(L) // 22)]))
