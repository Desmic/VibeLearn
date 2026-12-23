"""(task AS1) The house Zip makes: this world's own, one swept shell over warm light (Painting 34's terraces), a round door, a garden on the sill."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
STONE = Mat('Stone', '#f3e2d4', keep=True); ROOF = Mat('Roof', '#ff7a5a'); LIGHT = Mat('Light', '#ffc766', keep=True, glow=.85); DARK = Mat('Dark', '#4a2f52', keep=True); LEAF = Mat('Leaf', '#ffffff', keep=True, sides=2); GOLD = Mat('Gold', '#ffd98a', keep=True)
stone = lambda m, n: mix(mix(lin('#b79ab4'), lin('#fff0de'), n.z * .4 + .55), lin('#f2a988'), max(0, noise(m * 3) + n.y * .1 - .15))
roof = lambda m, n: ramp(n.z * .5 + .45 + noise(m * 2.4) * .4, (0, lin('#7a1f45')), (.4, lin('#c8283a')), (.65, lin('#f0503a')), (1, lin('#ff9a62')))
from mathutils.bvhtree import BVHTree
h = Part('House', (0, 0, 0))
ground = lambda T: [t for t in (tuple(V((p[0], p[1], max(p[2], 0))) for p in t) for t in T) if (t[1] - t[0]).cross(t[2] - t[0]).length > 1e-7]   # it stands flat
# the body: soft walls that lean, cut to planes
WALL = ground(clay([('ball', (0, 0, .38), (.72, .58, .55)), ('ball', (-.35, .05, .3), (.5, .48, .42)), ('ball', (.45, .0, .22), (.42, .42, .3)), ('ball', (0, 0, .04), (.98, .74, .12))], voxel=.04, smooth=5, count=420))
h.paint(WALL, STONE, stone, fleck=.1, shade=.45, jitter=.07)
tree = BVHTree.FromPolygons([p for t in WALL for p in t], [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(len(WALL))])
on = lambda p, n: (tree.ray_cast(p + n * 1.2, -n)[0] or p) + n * .035   # a pane lies on the wall
# two swept roof blades, one over the other, each a skin with thickness: up at the prow, down at the heel
def sail(pts, th, seed):
    A, B = pts; T = skin(A, B, 9, 7, 0, .2)
    top = [tuple(x[0] for x in t) for t in T]; top = [t if (t[1] - t[0]).cross(t[2] - t[0]).z > 0 else (t[0], t[2], t[1]) for t in top]
    h.paint(top, ROOF, roof, fleck=.22, shade=.2, jitter=.12)
    dn = V((0, 0, -th)); h.paint([(a + dn, c + dn, b + dn) for a, b, c in top], STONE, lambda m, n: lin('#ffd2a4'), shade=.5)
    cnt = {}
    for a, b, c in top:
        for p, q in ((a, b), (b, c), (c, a)):
            k = (tuple(round(x, 4) for x in p), tuple(round(x, 4) for x in q)); cnt[k] = (p, q)
    h.paint([t for k, (p, q) in cnt.items() if (k[1], k[0]) not in cnt for t in ((p, p + dn, q + dn), (p, q + dn, q))], ROOF, lambda m, n: lin('#ffb07a'), shade=.2)
sail([[(-1.0, -.62, .5), (-.35, -.82, .66), (.5, -.72, .92), (1.5, -.12, 1.42)], [(-1.05, .55, .5), (-.4, .82, .62), (.45, .7, .86), (1.5, -.08, 1.41)]], .055, 1)
sail([[(-.85, -.34, .98), (-.3, -.46, 1.1), (.2, -.36, 1.32), (.86, .0, 1.86)], [(-.85, .36, .98), (-.3, .48, 1.08), (.2, .38, 1.28), (.86, .03, 1.85)]], .045, 2)
h.paint(clay([('ball', (-.25, 0, .92), (.42, .3, .22))], voxel=.03, smooth=2, count=110), STONE, stone, fleck=.1)
# the door and the lit panes, on both long sides and at the prow
def disc(c, r, n, out, mat, col, k=10, sy=1, tilt=0):
    c, n = V(c), V(n).normalized(); u = n.cross(V((0, 0, 1))).normalized(); w = u.cross(n) * -1; w = w if w.z > 0 else -w
    P = [on(c + u * math.cos(i / k * math.tau) * r + w * math.sin(i / k * math.tau) * r * sy, n) for i in range(k)]; m = on(c, n) + n * .01
    T = [(m, P[i], P[(i + 1) % k]) for i in range(k)]; T = [t if (t[1] - t[0]).cross(t[2] - t[0]).dot(n) > 0 else (t[0], t[2], t[1]) for t in T]
    h.paint(T, mat, col, shade=0, jitter=.1); return P
glow = lambda m, n: mix(lin('#ff9a3c'), lin('#ffe9ac'), R.random())
def frame(P, r, mat=GOLD): h.paint([t for i in range(len(P)) for t in tube([(P[i], r), (P[(i + 1) % len(P)], r)], 4, False)], mat, lambda m, n: mix(lin('#a8622e'), lin('#ffe0a0'), n.z * .5 + .5), shade=.2)
for s in (1, -1):
    frame(disc((.3, .5 * s, .31), .19, (.25, s, .05), .09, LIGHT, glow, 10, 1.25), .02)
    for x, z, r in ((-.12, .42, .12), (-.42, .42, .1), (-.68, .38, .075)): frame(disc((x, (.53 - abs(x) * .06) * s, z), r, (-.1 + x * .3, s, .1), .09, LIGHT, glow, 7, 1.3), .013)
frame(disc((.79, 0, .29), .19, (1, 0, .12), .07, LIGHT, glow, 10, 1.15), .02)
for i in range(3): h.paint(ground(clay([('ball', (1.0 + i * .17, 0, .02 - i * .006), (.12, .24 - i * .03, .045))], voxel=.022, smooth=1, count=40)), STONE, stone, shade=.3)
rr = random.Random(3)
for cx, cy, rad, cols in ((-.95, .35, .24, ('#c8203e', '#ff6a5a', '#1f7d6a')), (-.9, -.42, .22, ('#1f7d6a', '#3fb58a', '#ff7a90')), (.62, .52, .18, ('#1f7d6a', '#ff6a5a', '#63b35c')), (.6, -.54, .18, ('#c8203e', '#1f7d6a', '#ffb84d')), (-.55, 0, .3, ('#c8203e', '#f0453c', '#ff8a6a'))):
    base = .02 if cx != -.55 else 1.04
    for j in range(48):
        a = rr.uniform(0, math.tau); e = rr.random() ** .5; q = V((cx + math.cos(a) * rad * e * .6, cy + math.sin(a) * rad * e * .6, base + rad * .25 * rr.random())); d = V((math.cos(a) * e, math.sin(a) * e, rr.uniform(.5, 1.2))).normalized(); w = d.cross(V((.1, .2, 1))).normalized(); L = rad * rr.uniform(.5, .95); c = lin(cols[j % 3]) * rr.uniform(.7, 1.2)
        h.paint([(q, q + d * L * .55 + w * L * .2, q + d * L), (q, q + d * L, q + d * L * .55 - w * L * .2)], LEAF, lambda m, n: c, shade=0)
motes(h, [t[:3] for t in h.tris if t[4] is ROOF], 16, .016, lambda m, k: k.z > .3)
export([h], OUT)
