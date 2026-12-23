"""(task AS1) The tree Zip makes: Painting 34's, a dark leaning trunk under flat shelves of coral leaves."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
BARK = Mat('Bark', '#6a4a7a', keep=True); LEAF = Mat('Leaf', '#ff9c94', sides=2, glow=.05, lift='#ff5a50')
ink, plum, ember = lin('#2a1c40'), lin('#4e3260'), lin('#b8583e')
wine, crim, coral, rose, sun = lin('#7a1840'), lin('#c8203e'), lin('#f0453c'), lin('#ff7a5e'), lin('#ffb27a')
REDS = [lin(c) for c in ('#8e1440', '#b81742', '#d8203c', '#ee3a34', '#ff5a3c', '#ff7a52', '#ff4f72', '#ffa56a')]   # (task AS1) the great tree's: wine to rose to orange
bark = lambda m, n: mix(mix(ink, plum, n.z * .5 + .5), ember, max(0, n.x * .5 + n.y * .3 + noise(m * 6) * .7 - .25))
leaf = lambda m, n: ramp(n.z * .45 + .45 + noise(m * 2.6) * .5, (0, wine), (.3, crim), (.55, coral), (.8, rose), (1, sun))
trunk, crown = Part('Trunk', (0, 0, 0)), []
limb = lambda *p: ('limb', [(V(a), r) for a, r in p])
fork, hi = (.1, .02, .95), (-.12, .06, 1.42)
trunk.paint([t for t in (tuple(V((p[0], p[1], max(p[2], 0))) for p in t) for t in clay([limb(((0, 0, .12), .15), ((.06, 0, .36), .125), ((-.03, 0, .62), .115), (fork, .11)), limb((fork, .095), ((.42, .05, 1.28), .065), ((.86, .1, 1.5), .04)), limb((fork, .1), (hi, .07), ((-.2, .1, 1.95), .045)),
                  limb((hi, .06), ((-.55, -.1, 1.62), .042), ((-.85, -.12, 1.72), .028)), limb((fork, .07), ((.12, -.35, 1.35), .045), ((.2, -.62, 1.5), .028)), limb((hi, .05), ((.02, .42, 1.62), .04), ((.05, .62, 1.7), .026)),
                  limb(((0, 0, .17), .11), ((0.21, 0.07, .06), .075), ((0.42, 0.14, -.03), .035)), limb(((0, 0, .17), .11), ((-0.18, 0.12, .06), .075), ((-0.36, 0.24, -.03), .035)), limb(((0, 0, .17), .11), ((-0.06, -0.21, .06), .075), ((-0.12, -0.42, -.03), .035)), limb(((0, 0, .17), .11), ((0.15, -0.14, .06), .075), ((0.3, -0.28, -.03), .035)), limb(((0, 0, .17), .11), ((0.01, 0.2, .06), .075), ((0.02, 0.4, -.03), .035))], voxel=.026, smooth=3, count=760)) if (t[1] - t[0]).cross(t[2] - t[0]).length > 1e-7], BARK, bark, fleck=.1, shade=.2)
pads = [((.84, .1, 1.62), .5, .42), ((-.18, .1, 2.12), .62, .55), ((-.86, -.12, 1.84), .44, .4), ((.2, -.66, 1.62), .42, .38), ((.08, .66, 1.84), .44, .4), ((.38, -.1, 2.0), .46, .42)]
rr = random.Random(5)
for i, (c, rx, ry) in enumerate(pads):
    c = V(c); p = Part(f'Crown{i + 1}', c, 'Trunk'); crown.append(p)
    p.paint(clay([('ball', c, (rx, ry, .1)), ('ball', c + V((rx * .25, ry * .2, .1)), (rx * .6, ry * .6, .15)), ('ball', c + V((-rx * .35, -ry * .25, .05)), (rx * .55, ry * .55, .13)), ('ball', c + V((rx * .1, -ry * .62, -.03)), (rx * .42, ry * .42, .09)), ('ball', c + V((-rx * .7, ry * .4, -.02)), (rx * .4, ry * .4, .08)), ('ball', c + V((rx * .72, ry * .35, -.03)), (rx * .38, ry * .4, .08))], voxel=.035, smooth=2, count=120), LEAF, leaf, fleck=0, shade=.5, jitter=.2)
    base = [t[:3] for t in p.tris]; wgt = [(t[1] - t[0]).cross(t[2] - t[0]).length for t in base]   # (task AS1) ragged leaves over the whole shelf, above and below, each cluster in its own red
    for t in rr.choices(base, weights=wgt, k=210):   # (task AS1)
        k = (t[1] - t[0]).cross(t[2] - t[0]).normalized(); m = (t[0] + t[1] + t[2]) / 3 + V([rr.uniform(-.05, .05) for _ in range(3)]); a = V((m.x - c.x, m.y - c.y, 0)).normalized()
        d = (a * rr.uniform(.2, 1) + k * rr.uniform(.15, .6) + V([rr.uniform(-.6, .6) for _ in range(3)])).normalized(); w = d.cross(k + V((.01, .02, .03))).normalized(); L = rr.uniform(.11, .21)
        s = noise(m * 3.4) * 3.2 + 3.4 + k.z * 1.5 + rr.uniform(-1.2, 1.2); col = REDS[max(0, min(7, int(s)))]; q = m + k * .012
        p.paint([(q - w * L * .3, q + d * L * .5 + w * L * .42 + k * .015, q + d * L), (q - w * L * .3, q + d * L, q + d * L * .3 - w * L * .55), (q + d * L * .45 + w * L * .3, q + d * L * .8 + w * L * .75, q + d * L * .8)], LEAF, lambda m0, n: col, shade=.12, jitter=.12)
    for j in range(60):   # (task AS1) single leaves, three-pointed, thrown out from the shelf's rim and over its back
        a = rr.uniform(0, math.tau); e = rr.random() ** .6; q = c + V((math.cos(a) * rx * e * 1.02, math.sin(a) * ry * e * 1.02, .19 * (1 - e * e) ** .5 + rr.uniform(-.05, .05)))
        d = V((math.cos(a), math.sin(a), rr.uniform(-.75, .4))).normalized(); w = d.cross(V((0, 0, 1))).normalized(); L = rr.uniform(.09, .17); u = V((0, 0, rr.uniform(-.02, .03)))
        t = [(q, q + d * L * .55 + w * L * .52 + u, q + d * L * .5), (q, q + d * L * .5, q + d * L * .55 - w * L * .52 + u), (q + w * L * .12 + d * L * .3, q + d * L * 1.15, q - w * L * .12 + d * L * .3)]
        p.paint(t, LEAF, lambda m, n: ramp(e * .5 + rr.uniform(0, .5), (0, crim), (.4, coral), (.75, rose), (1, sun)), shade=.15, jitter=.15)
for g in [trunk]: motes(g, [t[:3] for t in g.tris], 14, .013, lambda m, k: .1 < m.z < 1.5)
export([trunk] + crown, OUT)
