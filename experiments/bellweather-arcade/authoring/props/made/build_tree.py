"""(task AS1) The tree Zip makes: Painting 34's, a dark leaning trunk under flat shelves of coral leaves."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
BARK = Mat('Bark', '#6a4a7a', keep=True); LEAF = Mat('Leaf', '#ff7a68', sides=2)
ink, plum, ember = lin('#2a1c40'), lin('#4e3260'), lin('#b8583e')
wine, crim, coral, rose, sun = lin('#7a1840'), lin('#c8203e'), lin('#f0453c'), lin('#ff7a5e'), lin('#ffb27a')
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
    p.paint(clay([('ball', c, (rx, ry, .1)), ('ball', c + V((rx * .25, ry * .2, .1)), (rx * .6, ry * .6, .15)), ('ball', c + V((-rx * .35, -ry * .25, .05)), (rx * .55, ry * .55, .13)), ('ball', c + V((rx * .1, -ry * .62, -.03)), (rx * .42, ry * .42, .09)), ('ball', c + V((-rx * .7, ry * .4, -.02)), (rx * .4, ry * .4, .08)), ('ball', c + V((rx * .72, ry * .35, -.03)), (rx * .38, ry * .4, .08))], voxel=.035, smooth=2, count=230), LEAF, leaf, fleck=.25, shade=.5, jitter=.2)
    for j in range(95):   # single leaves, three-pointed, thrown out from the shelf's rim and over its back
        a = rr.uniform(0, math.tau); e = rr.random() ** .6; q = c + V((math.cos(a) * rx * e * 1.02, math.sin(a) * ry * e * 1.02, .19 * (1 - e * e) ** .5 + rr.uniform(-.05, .05)))
        d = V((math.cos(a), math.sin(a), rr.uniform(-.75, .4))).normalized(); w = d.cross(V((0, 0, 1))).normalized(); L = rr.uniform(.09, .17); u = V((0, 0, rr.uniform(-.02, .03)))
        t = [(q, q + d * L * .55 + w * L * .52 + u, q + d * L * .5), (q, q + d * L * .5, q + d * L * .55 - w * L * .52 + u), (q + w * L * .12 + d * L * .3, q + d * L * 1.15, q - w * L * .12 + d * L * .3)]
        p.paint(t, LEAF, lambda m, n: ramp(e * .5 + rr.uniform(0, .5), (0, crim), (.4, coral), (.75, rose), (1, sun)), shade=.15, jitter=.15)
for g in [trunk]: motes(g, [t[:3] for t in g.tris], 14, .013, lambda m, k: .1 < m.z < 1.5)
export([trunk] + crown, OUT)
