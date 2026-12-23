"""(task AS1) The boat Zip makes: this world's own craft, not a dinghy. (task AS1, third round: Desmic, 23 December, "Boat: rework".)
No mast and no cloth: a pointed body in a few large folds, like the town's roofs, and two wings that run on out of its rim, where a sail would be. The
stern is forked, a flat deck between its points to stand on. Red outside, pale gold within, a line of light under the keel. In metres, faces +x.
Chosen from three grey outlines (quality/as1/boat-outlines.jpg): a hood curling back from the prow, these two wings, and one upright petal."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
RED = Mat('Hull', '#ff8a68', glow=.05, lift='#ff5a3a'); INSIDE = Mat('Inside', '#ffe2bd', keep=True, glow=.1, lift='#ffb070'); PETAL = Mat('Petal', '#ff8a68', glow=.12, lift='#ff5a3a'); PALE = Mat('PetalIn', '#ffe9c8', keep=True, glow=.2, lift='#ffb878')
GOLD = Mat('Gold', '#ffd98a', keep=True, glow=.12, lift='#ffb84d'); LIGHT = Mat('Light', '#8ff5e4', keep=True, glow=1.6)
bez = lambda a, b, c, t: V(a) * (1 - t) ** 2 + V(b) * 2 * t * (1 - t) + V(c) * t * t
line = lambda a, b, c, n=8: [bez(a, b, c, i / n) for i in range(n + 1)]
bone = lambda m, n: mix(lin('#b8702e'), lin('#ffe6a8'), n.z * .5 + .55)

# ── the hull: rim, a high fold, the keel. The prow is drawn up into a blade ──
hull = Part('Hull', (0, 0, .3)); X0, X1, FOLD, IN = -1.45, 2.1, .36, .7
def at(t):
    w = .36 + .32 * math.sin(math.pi / 2 * t / .4) if t < .4 else max(.01, .68 * (1 - ((t - .4) / .6) ** 1.7))
    keel = .05 + .2 * (max(0, .3 - t) / .3) ** 1.6 + 1.2 * (max(0, t - .5) / .5) ** 2.1; rim = max(keel + .03, .56 + .12 * (max(0, .3 - t) / .3) ** 1.4 + .8 * (max(0, t - .45) / .55) ** 2.1)
    return X0 + (X1 - X0) * t, w, keel, rim
def sheet(G, flip=False, k=0):
    out = []
    for i in range(len(G) - 1):
        for j in range(len(G[0]) - 1):
            a, b, c, d = G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]; f = [(a, b, c), (a, c, d)] if (i + j + k) % 2 else [(a, b, d), (b, c, d)]; out += [(p, r, q) for p, q, r in f] if flip else f
    return out
TS = [0, .09, .2, .31, .42, .53, .63, .72, .8, .87, .94, 1]; G = []
for t in TS:
    x, w, keel, rim = at(t); G.append([V((x, s * w * k, z)) for s, k, z in ((-1, 1, rim), (-1, IN, keel + (rim - keel) * FOLD), (0, 0, keel), (1, IN, keel + (rim - keel) * FOLD), (1, 1, rim))])
S = sheet(G); side = [t for i, t in enumerate(S) if (i // 2) % 4 in (0, 3)]; under = [t for i, t in enumerate(S) if (i // 2) % 4 in (1, 2)]
red = lambda m, n: ramp((m.z - .15) * .6 + .1 + m.x * .1 + noise(m * 2.3) * .5, (0, lin('#a81f44')), (.3, lin('#e02f34')), (.6, lin('#ff5a3a')), (1, lin('#ff9a5a')))
wine = lambda m, n: ramp(.35 + m.x * .12 + noise(m * 2.6) * .6, (0, lin('#4a1848')), (.45, lin('#86204c')), (1, lin('#c83248')))
hull.paint(side, RED, red, fleck=.12, shade=.1, jitter=.1); hull.paint(under, RED, wine, fleck=.08, shade=.1)
hull.paint([(G[0][2], G[0][1], G[0][0]), (G[0][2], G[0][0], G[0][4]), (G[0][2], G[0][4], G[0][3])], RED, wine, shade=.1)   # the stern board
fore = [[V((at(t)[0], -at(t)[1], at(t)[3])), V((at(t)[0], 0, at(t)[3] + at(t)[1] * .3)), V((at(t)[0], at(t)[1], at(t)[3]))] for t in TS[6:]]; F = sheet(fore); hull.paint(F, RED, red, fleck=.12, shade=.1)
tail = []   # the forked stern: the rim runs on past the deck in two points
for s in (1, -1):
    r0, r1, lo, tip = G[0][4 if s > 0 else 0], G[2][4 if s > 0 else 0], G[0][3 if s > 0 else 1], V((-2.02, .46 * s, .98)); inn = r0 + V((.02, -.17 * s, -.12))
    f = [(r0, tip, lo), (lo, tip, inn), (inn, tip, r0)]; tail += f if s < 0 else [(a, c, b) for a, b, c in f]
hull.paint(tail, RED, red, shade=.1)
strokes(hull, side + F, RED, lambda r, c: lin(r.choice(('#8a1a44', '#b81f38', '#ff6a3c', '#ff8a4a', '#ffb060', '#ffd08a', '#6e2a78'))), 120, .34, .045, lambda c: V((1, 0, .1 + max(0, c.x - .6) * .6)), 4, off=.005, wander=.12)
strokes(hull, under, RED, lambda r, c: lin(r.choice(('#3a1450', '#5e2a78', '#b02844', '#e0483c'))), 50, .34, .05, lambda c: V((1, 0, .1)), 6, off=.005, wander=.12)
# inside: one folded shell, a floor, a seat with a low back moulded into it, a deck at the stern
ins = [[V((p.x, p.y * .95, p.z + (.03 if j in (1, 2, 3) else -.004))) for j, p in enumerate(g)] for g in G[:8]]; warm = lambda m, n: ramp((m.z - .15) * 1.5 + noise(m * 4) * .35, (0, lin('#c8704a')), (.4, lin('#ffc07a')), (1, lin('#fff0cc')))
hull.paint(sheet(ins, True), INSIDE, warm, shade=0)
def wide(t, z):   # how far out the inside goes at this height
    x, w, keel, rim = at(t); c = keel + (rim - keel) * FOLD; return .94 * (w * IN * (z - keel) / (c - keel) if z < c else w * (IN + (1 - IN) * (z - c) / (rim - c)))
def plank(t0, t1, z, fn, n=5):
    T = [t0 + (t1 - t0) * i / n for i in range(n + 1)]; hull.paint(sheet([[V((at(t)[0], y * wide(t, z), z)) for y in (-1, 0, 1)] for t in T]), INSIDE, fn, shade=0)
boards = lambda m, n: mix(lin('#d8824e'), lin('#ffcf94'), R.random() * .7 + .15)
plank(.3, .66, .2, boards); plank(.004, .3, .45, boards)
xt = lambda x: (x - X0) / (X1 - X0); a, b = xt(-.38), xt(.1)
L = [(xt(.12), .2), (xt(.1), .45), (xt(-.14), .42), (xt(-.34), .47), (xt(-.44), .74), (xt(-.5), .73), (xt(-.5), .45)]
hull.paint(sheet([[V((at(t)[0], y * wide(t, z), z + abs(y) * .05 * (z > .46))) for y in (-1, -.5, 0, .5, 1)] for t, z in L], True), INSIDE, lambda m, n: ramp(m.z * 1.2 + noise(m * 5) * .3, (.2, lin('#b03a48')), (.6, lin('#e8604a')), (1, lin('#ffb070'))), shade=.1)   # the seat, red like a cushion
for e in (0, 4): hull.paint(tube([(V((-2.02, .46 if e == 4 else -.46, .98)), .006)] + [(g[e], (.05 if i < 10 else .02, .022)) for i, g in enumerate(G)], 5), GOLD, bone, shade=.15)
hull.paint(tube([(p, .02) for p in fore[0]], 5), GOLD, bone); hull.paint(tube([(g[2] + V((.03 if i > 5 else 0, 0, -.018)), (.028 * math.sin(math.pi * min(1, .12 + i / 12)) + .006, .02)) for i, g in enumerate(G)], 5), LIGHT, lambda m, n: LIGHT.colour, shade=0)
for s in (1, -1): hull.paint(tube([(G[i][3 if s > 0 else 1] + V((0, .008 * s, 0)), .011) for i in range(12)], 4), GOLD, bone)   # the fold

# ── the wings: each leading edge leaves the rim near the prow, so the two are one line ──
wings, marks = [], []
for s, nm in ((1, 'WingL'), (-1, 'WingR')):
    w = Part(nm, (.45, .62 * s, .66), 'Hull'); wings.append(w); Y = lambda x, y, z: V((x, y * s, z))
    lead = line(Y(1.32, .3, .79), Y(.95, .62, 1.75), Y(-.98, 1.12, 2.2), 9); trail = line(Y(-.12, .655, .57), Y(.2, .82, 1.28), Y(-.98, 1.12, 2.2), 9); up = V((0, s, .15)); f = skin(lead, trail, 6, 9, .06, .16, up); T = [tuple(p[0] for p in t) for t in f]; UV = [sum(p[2] for p in t) / 3 for t in f]
    if s < 0: T = [(a, c, b) for a, b, c in T]
    n0 = (T[0][1] - T[0][0]).cross(T[0][2] - T[0][0])
    if n0.y * s < 0: T = [(a, c, b) for a, b, c in T]
    col = lambda m, n: ramp((m.z - .6) * .62 + noise(m * 2.2) * .35, (0, lin('#b81f3c')), (.3, lin('#e8322f')), (.62, lin('#ff6a3c')), (.85, lin('#ffa24e')), (1, lin('#ffd884')))
    mk = lead[3].lerp(trail[3], .43) + up * .16 * math.sin(math.pi / 3) * math.sin(math.pi * .444); marks.append((f'Mark{nm[-1]}', mk + up * .01, nm)); calm = lambda m, r=.27: (m - mk).length > r   # one quiet place, a hand and a half across, for the mark MW1 gives every made thing
    w.paint([t for t in T if calm(sum(t, V()) / 3)], PETAL, col, fleck=.1, shade=.08, jitter=.1); w.paint([t for t in T if not calm(sum(t, V()) / 3)], PETAL, lambda m, n: mix(col(mk, n), col(m, n), .3), shade=0, jitter=.02); strokes(w, T, PETAL, lambda r, c: lin(r.choice(('#8a1a44', '#c8242f', '#ff7a42', '#ff9a50', '#ffc070', '#7a2a70'))), 34, .32, .05, lambda c: V((-.8, .2 * s, .7)), 8, off=.006, wander=.15, where=lambda m, k: calm(m, .4) and m.z < 1.85)
    d = up.normalized() * .022; inn = [(a - d, c - d, b - d) for a, b, c in T]; w.paint(inn, PALE, lambda m, n: ramp((m.z - .6) * .55 + noise(m * 2.6) * .4, (0, lin('#ff9a62')), (.3, lin('#ffcf94')), (.7, lin('#fff0cc')), (1, lin('#ffd070'))), shade=0)
    strokes(w, inn, PALE, lambda r, c: lin(r.choice(('#ffb074', '#ffe0a8', '#fff6e0', '#ff9a72'))), 40, .34, .05, lambda c: V((-.8, .2 * s, .7)), 9, off=.005, wander=.15, where=lambda m, k: calm(m, .4) and m.z < 1.85)
    w.paint(tube([(p, .03 * (1 - i / 10) + .004) for i, p in enumerate(lead)], 5), GOLD, bone); w.paint(tube([(p, .014) for p in trail], 4), GOLD, bone)
    for k in (.3, .56, .8):   # three ribs, fanned from the root, let into the skin
        rib = [None] * 7
        for q in range(7):
            v = q / 6 * .985; p = lead_t = None; j = min(8, int(v * 9)); e = v * 9 - j; p = lead[j].lerp(lead[j + 1], e); q2 = trail[j].lerp(trail[j + 1], e); uu = k * (1 - .06 * math.sin(math.pi * v) * k); rib[q] = (p.lerp(q2, uu) + up * .16 * math.sin(math.pi * v) * math.sin(math.pi * min(1, uu * .8 + .1)), .013 * (1 - q / 8))
        w.paint(tube(rib, 5), GOLD, bone)
# (task AS1) no lights of its own left on it: the one mark of a thing made by a word is MW1's
export([hull] + wings, OUT, [('Seat', (-.12, 0, .45), 'Hull'), ('Stand', (-.95, 0, .45), 'Hull'), *marks])
print('MARKS', marks, flush=True)
