"""(task AS1) The house Zip makes: this world's own, two swept roofs over soft walls (Painting 34's terraces), hollow: a lit room behind its windows, a door that stands
open on each long side (the game shows either side, by where it finds room), brushwork on roof and wall, a garden round its foot.
(task AS1, third round) The door is as tall as Zip: in this file it is 1.35 high, and MADE_LOOKS fits the house so that this is 1.95 m."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *
from mathutils.bvhtree import BVHTree

OUT = sys.argv[sys.argv.index('--') + 1]
STONE = Mat('Stone', '#fff0e2', keep=True, glow=.07, lift='#ffb890'); ROOF = Mat('Roof', '#ff9a7a'); ROOM = Mat('Room', '#ffffff', keep=True, glow=.17, lift='#ffc890'); LIT = Mat('Lit', '#ffd8a0', keep=True, glow=.62, lift='#ff9c3e'); LAMP = Mat('Lamp', '#fff0c0', keep=True, glow=1.25, lift='#ffcf80'); SHINE = Mat('Shine', '#ffd28a', keep=True, glow=.9, sides=2, fade=True)
WOOD = Mat('Wood', '#ffffff', keep=True, sides=2); GOLD = Mat('Gold', '#ffd98a', keep=True)
stone = lambda m, n: mix(mix(lin('#b79ab4'), lin('#fff0de'), n.z * .4 + .6), lin('#f2a988'), max(0, noise(m * 3) + n.y * .1 - .15))
roof = lambda m, n: ramp(n.z * .5 + .45 + noise(m * 2.4) * .4, (0, lin('#7a1f45')), (.4, lin('#c8283a')), (.65, lin('#f0503a')), (1, lin('#ff9a62')))
h = Part('House', (0, 0, 0))
area = lambda t: (t[1] - t[0]).cross(t[2] - t[0]).length
ground = lambda T: [t for t in (tuple(V((p[0], p[1], max(p[2], 0))) for p in t) for t in T) if area(t) > 1e-7]   # it stands flat


def box(c, d, turn=0):
    c = V(c); q = Matrix.Rotation(turn, 3, 'Z'); P = [c + q @ V((d[0] / 2 * x, d[1] / 2 * y, d[2] / 2 * z)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    return [t for a, b, e, f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)) for t in ((P[a], P[b], P[e]), (P[a], P[e], P[f]))]


# the walls: soft, leaning, straight into the ground (no lip), then hollowed and opened
WALL = ground(clay([('ball', (0, 0, .7), (.8, .62, 1.1)), ('ball', (-.5, .03, .46), (.46, .48, .8)), ('ball', (.44, 0, .5), (.46, .5, .9))], voxel=.05, smooth=5, count=480))
tree = BVHTree.FromPolygons([p for t in WALL for p in t], [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(len(WALL))])
on = lambda p, n, off=.0: (tree.ray_cast(p + n * 1.4, -n)[0] or p) + n * off
def opening(c, n, w, tall, sill, k=8):
    """an arched outline on the wall: c (x, y) about where, n the way it looks out, half its width, its height, its foot"""
    n = V((*n, 0)).normalized(); u = V((0, 0, 1)).cross(n); c = V((c[0], c[1], 0)); top = tall - w
    line = [(-w, 0), (w, 0)] + [(math.cos(i / k * math.pi) * w, top + math.sin(i / k * math.pi) * w) for i in range(k + 1)]
    return n, u, [on(c + u * x + V((0, 0, sill + z)), n) for x, z in line]
HALF, TALL = .24, 1.35; DOOR = opening((.34, -.5), (.06, -1), HALF, TALL, .05); BACK = opening((.34, .5), (.06, 1), HALF, TALL, .05)   # (task AS1) as tall as he is
DOORS = (DOOR, BACK)   # one on each long side
holes = [DOOR, BACK, opening((-.6, -.42), (-.55, -1), .15, .52, .62), opening((-.6, .42), (-.55, 1), .15, .52, .62), opening((.8, 0), (1, 0), .17, .52, .6)]
flat = lambda o: ([p + o[0] * (.2 - (p - o[2][0]).dot(o[0])) for p in o[2]], o[0] * -.62)
SHELL, INSIDE = carve(WALL, [((.06, 0, .82), (.64, .48, .74)), ((.06, 0, .505), (.66, .49, .455)), ((-.44, .02, .62), (.4, .38, .56))], [flat(o) for o in holes])
h.paint(SHELL, STONE, stone, fleck=.05, shade=.3, jitter=.06)
bulb = V((-.3, 0, 1.2))
def warm(m, n):
    return ramp((m - bulb).length + noise(m * 5) * .12 + max(0, n.z) * .1, (.12, lin('#fff0c0')), (.3, lin('#ffd48a')), (.46, lin('#f4a058')), (.64, lin('#c25a4c')), (.9, lin('#7a3460')))
h.paint(INSIDE, LIT, warm, shade=0, jitter=.07)
strokes(h, SHELL, STONE, lambda r, c: lin(r.choice(('#fff8ea', '#ffeddc', '#e6d2e2', '#f8cdb2', '#dcc4da'))), 270, .13, .042, lambda c: V((-c.y * .35, c.x * .35, 1)), 3, off=.002, where=lambda m, k: m.z > .14 and all(abs((m - (o[2][0] + o[2][1]) / 2).dot(o[1])) > (o[2][1] - o[2][0]).length / 2 + .06 or (m - o[2][0]).dot(o[0]) < -.25 or not o[2][0].z - .08 < m.z < max(p.z for p in o[2]) + .08 for o in holes))
# the room: boards; a tall dark shelf standing free in the line of sight through either door, books on both its faces; a table with a cup and a book; a lamp   (task AS1)
h.paint([(V((.02, 0, .1)), V((math.cos(i / 14 * math.tau) * .7 - .04, math.sin(i / 14 * math.tau) * .47, .1)), V((math.cos((i + 1) / 14 * math.tau) * .7 - .04, math.sin((i + 1) / 14 * math.tau) * .47, .1))) for i in range(14)], LIT, lambda m, n: mix(lin('#c8683e'), lin('#e8a058'), R.random()), shade=0)
SX, SW = .1, .4; wall = [((SX, 0, z), (SW, .17, .024), '#4a2050') for z in (.12, .38, .64, .9, 1.16)] + [((SX + s * SW / 2, 0, .64), (.026, .18, 1.08), '#3a1844') for s in (1, -1)] + [((SX, 0, .64), (SW, .012, 1.04), '#331440')]
table = [((-.4, 0, .52), (.3, .34, .03), '#8a3440'), ((-.5, 0, .31), (.035, .24, .4), '#5a2040'), ((-.3, 0, .31), (.035, .24, .4), '#5a2040'), ((-.42, -.08, .57), (.06, .06, .07), '#22b0ac'), ((-.38, .07, .55), (.12, .09, .022), '#fff0d0')]
for c, d, col in wall + table:
    h.paint(box(c, d), ROOM, lambda m, n: lin(col), shade=.15)
for i in range(54):   # (task AS1) books on three boards, on both faces; a gap here and there
    k = i % 9; row = i // 9 % 3; t = .13 + (i * 7 % 4) * .02
    if i % 11 == 4: continue
    h.paint(box((SX - .165 + k * .041, .048 if i < 27 else -.048, .392 + row * .26 + t / 2), (.034, .07, t)), ROOM, lambda m, n: lin(('#2f9fa8', '#ff6a5a', '#ffd070', '#7a56b0', '#f4f0d8', '#d8303e', '#3fc090', '#ffa050')[(i * 5) % 8]), shade=.1)
def ball(c, r, mat, col):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=r); h.paint([tuple(V(c) + v.co for v in f.verts) for f in b.faces], mat, lambda m, n: lin(col), jitter=.03, shade=0); b.free()
ball(bulb, .08, LAMP, '#fff0c0'); h.paint(tube([(bulb + V((0, 0, .06)), .006), (bulb + V((0, 0, .3)), .006)], 4), GOLD, lambda m, n: lin('#a8622e'))
# frames of gold; the windows have a bar each way and a sill; the door has boards, a ring, and stands open, folded flat on its own wall on the inner side, so the far one is never seen past the house   (task AS1)
bone = lambda m, n: mix(lin('#b06a34'), lin('#ffe0a0'), n.z * .5 + .5)
for o in holes:
    n, u, P = o; Q = [p + n * .012 for p in P]; r = .026 if o in DOORS else .02
    h.paint([t for i in range(len(Q)) if not (o in DOORS and i == 0) for t in tube([(Q[i], r), (Q[(i + 1) % len(Q)], r)], 5, False)], GOLD, bone, shade=.2)
    if o in DOORS: continue
    a, b = (P[0] + P[1]) / 2, P[2 + 4]; h.paint(tube([(a, .009), (b, .009)], 4) + tube([(P[0].lerp(P[-1], .85), .009), (P[1].lerp(P[2], .85), .009)], 4), GOLD, bone, shade=.2)
    h.paint(box((P[0] + P[1]) / 2 + n * .035 - V((0, 0, .02)), ((P[1] - P[0]).length + .09, .1, .035), math.atan2(u.y, u.x)), STONE, stone, shade=.4)
for o in DOORS:
    n, u, P = o; hinge = P[0] if (P[1] - P[0]).x > 0 else P[1]; far = P[1] if hinge is P[0] else P[0]; side = (far - hinge).normalized(); sy = 1 if n.y > 0 else -1; swing = V((-1, sy * .05, 0)).normalized(); wide = (far - hinge).length
    off = max(abs(on(hinge + swing * wide * a / 6 + V((0, 0, z / 8 * TALL)), V((0, sy, 0))).y) for a in range(7) for z in range(1, 7)) + .03; hinge = V((hinge.x - .015, sy * off, hinge.z))   # (task AS1) clear of the wall's belly
    for i in range(5):   # five boards, cut to the arch
        a, b = i / 5, (i + 1) / 5 - .012; zt = lambda t: TALL - HALF + math.sqrt(max(0, HALF ** 2 - (t * 2 * HALF - HALF) ** 2)) - .015; base = hinge.copy(); base.z = .055
        q = [base + swing * wide * a, base + swing * wide * b, base + swing * wide * b + V((0, 0, zt(b))), base + swing * wide * a + V((0, 0, zt(a)))]; th = swing.cross(V((0, 0, 1))).normalized() * .016; c = lin(('#1f9c9c', '#27b0a8', '#178890', '#2fbcb0', '#1b8f98')[i])
        for s in (1, -1):
            f = [(q[0] + th * s, q[1] + th * s, q[2] + th * s), (q[0] + th * s, q[2] + th * s, q[3] + th * s)]; h.paint(f, WOOD, lambda m, n: c, shade=0, jitter=.12)
        if i == 4: h.paint([(q[1] + th, q[1] - th, q[2] - th), (q[1] + th, q[2] - th, q[2] + th)], WOOD, lambda m, n: lin('#0f6a78'), shade=0)
    for z in (.24, .95):
        for s in (1, -1): h.paint(tube([(base + swing * wide * .02 + th * 1.4 * s + V((0, 0, z)), .014), (base + swing * wide * .8 + th * 1.4 * s + V((0, 0, z)), .008)], 4), GOLD, bone, shade=.1)
    for s in (1, -1): ball(base + swing * wide * .84 + th * 2.2 * s + V((0, 0, .62)), .026, GOLD, '#ffe0a0')
    h.paint([t for z in (.24, .95) for t in tube([(base + V((0, 0, z)), .016), (V((P[0 if hinge.x < .2 and (P[1] - P[0]).x > 0 else 1].x + .02, base.y - sy * .1, base.z + z)), .016)], 4)], GOLD, bone)
    lamp = far + side * .13 + n * .1; lamp.z = 1.12; ball(lamp, .042, LAMP, '#fff0c0'); halo(h, lamp, .24, SHINE, .75, k=14); h.paint(tube([(lamp - n * .13 + V((0, 0, .09)), .01), (lamp + V((0, 0, .1)), .009), (lamp + V((0, 0, .03)), .007)], 4), GOLD, bone)
    mid = (P[0] + P[1]) / 2; mid.z = 0
    for i, (dx, dy, r) in enumerate(((0, .1, .2), (.06, .3, .13), (-.02, .47, .11))): h.paint([t for t in ground(clay([('ball', mid + n * dy + u * dx + V((0, 0, .02 - i * .006)), (r, r * .62, .05))], voxel=.024, smooth=1, count=46)) if max(p.z for p in t) > .002], STONE, stone, shade=.2)


def sail(A, B, th, belly, n, seed):
    """a swept roof: a skin with a thickness, up at the prow and down at the heel, with the brush's strokes along it"""
    bent = lambda p: p + V((noise(p * 6.1) * .07, noise(p * 5.3 + V((4, 0, 0))) * .1, noise(p * 4.7 + V((0, 9, 0))) * .05)); T = [tuple(bent(x[0]) for x in t) for t in skin(A, B, 7, 12, 0, belly)]; top = [t if (t[1] - t[0]).cross(t[2] - t[0]).z > 0 else (t[0], t[2], t[1]) for t in T]
    h.paint(top, ROOF, roof, fleck=.1, shade=.2, jitter=.12); dn = V((0, 0, -th)); h.paint([(a + dn, c + dn, b + dn) for a, b, c in top], STONE, lambda m, n: mix(lin('#8e2450'), lin('#ee5a44'), .5 + noise(m * 4) * .9), fleck=.1, shade=.05); strokes(h, [(a + dn, c + dn, b + dn) for a, b, c in top], STONE, lambda r, c: lin(r.choice(('#6e1c4e', '#7a3a80', '#b01f3c', '#d8322f', '#ff6a3c', '#ff8a52', '#ffb27a'))), n, .32, .06, lambda c: V((1, 0, .4)), seed + 7, .006)
    cnt = {(tuple(round(x, 4) for x in p), tuple(round(x, 4) for x in q)): (p, q) for a, b, c in top for p, q in ((a, b), (b, c), (c, a))}
    h.paint([t for k, (p, q) in cnt.items() if (k[1], k[0]) not in cnt for t in ((p, p + dn, q + dn), (p, q + dn, q))], ROOF, lambda m, n: lin('#ffb07a'), shade=.2)
    mid = sum((p for t in top for p in t), V()) / (len(top) * 3); e2 = random.Random(seed + 40)   # (task AS1) shingles of paint standing out past the edge: no long straight line
    for k, (p, q) in cnt.items():
        if (k[1], k[0]) in cnt: continue
        d = (p + q) / 2 - mid; d.z = 0; d = d.normalized()
        for a in (0, .5):
            if e2.random() < .42: a0 = p.lerp(q, a + e2.uniform(0, .15)); a1 = p.lerp(q, a + e2.uniform(.3, .5)); w = d * e2.uniform(.02, .06) + V((0, 0, e2.uniform(-.03, .01))); c = lin(e2.choice(('#8a2050', '#b01f3c', '#d8322f', '#ff6a3c', '#ffb27a'))); u0 = V((0, 0, e2.uniform(.002, .012))); h.paint([(a0 + u0, a0 + w * .8, a1 + w), (a0 + u0, a1 + w, a1 + u0)], WOOD, lambda m, n: c, shade=0)
    strokes(h, top, ROOF, lambda r, c: lin(r.choice(('#6e1c4e', '#8a2050', '#b01f3c', '#d8322f', '#ff6a3c', '#ff8a52', '#ffb27a', '#ffd0a0', '#7a3a80'))), n, .3, .062, lambda c: V((1, c.y * -.5, .4)), seed, .009)
sail([(-1.06, -.58, 1.24), (-.45, -.82, 1.48), (.4, -.8, 1.66), (1.24, -.12, 2.0)], [(-1.08, .54, 1.24), (-.45, .82, 1.46), (.4, .78, 1.64), (1.24, -.06, 1.99)], .05, .3, 210, 1)
h.paint(clay([('ball', (-.2, 0, 1.88), (.38, .3, .24))], voxel=.035, smooth=2, count=110), STONE, stone, fleck=.1)
sail([(-.74, -.3, 1.95), (-.3, -.44, 2.04), (.14, -.38, 2.15), (.66, -.03, 2.42)], [(-.74, .32, 1.95), (-.3, .46, 2.02), (.14, .38, 2.13), (.66, .02, 2.41)], .042, .17, 110, 2)
for sy in (-1, 1):   # (task AS1) one on each side
    o = V((-.2, .29 * sy, 1.88)); C = [o + V((math.cos(i / 9 * math.tau) * .09, .012 * sy, math.sin(i / 9 * math.tau) * .09)) for i in range(9)]   # the loft's round window: a lamp is on up there
    h.paint([(o + V((0, .018 * sy, 0)), *((C[i], C[(i + 1) % 9]) if sy < 0 else (C[(i + 1) % 9], C[i]))) for i in range(9)], ROOM, lambda m, n: mix(lin('#ffcb78'), lin('#fff0c0'), R.random()), shade=0); h.paint([t for i in range(9) for t in tube([(C[i], .016), (C[(i + 1) % 9], .016)], 4, False)], GOLD, bone, shade=.2)
rr = random.Random(3)
for cx, cy, z, rad, cols in ((-.98, .24, .02, .22, ('#c8203e', '#ff6a5a', '#1f7d6a')), (-.98, -.24, .02, .22, ('#1f7d6a', '#3fb58a', '#ff7a90')), (-.62, -.62, .02, .17, ('#1f7d6a', '#ff6a5a', '#63b35c')), (.95, -.3, .02, .18, ('#c8203e', '#1f7d6a', '#ffb84d')), (.95, .3, .02, .18, ('#1f7d6a', '#ff6a5a', '#63b35c')), (-.62, .62, .02, .17, ('#1f7d6a', '#ff6a5a', '#63b35c')), (-.6, 0, 1.8, .26, ('#c8203e', '#f0453c', '#ff8a6a'))):
    for j in range(46):
        a = rr.uniform(0, math.tau); e = rr.random() ** .5; q = V((cx + math.cos(a) * rad * e * .6, cy + math.sin(a) * rad * e * .6, z + rad * .25 * rr.random())); d = V((math.cos(a) * e, math.sin(a) * e, rr.uniform(.5, 1.2))).normalized(); w = d.cross(V((.1, .2, 1))).normalized(); L = rad * rr.uniform(.5, .95); c = lin(cols[j % 3]) * rr.uniform(.7, 1.2)
        h.paint([(q, q + d * L * .55 + w * L * .2, q + d * L), (q, q + d * L, q + d * L * .55 - w * L * .2)], WOOD, lambda m, n: c, shade=0)
# (task AS1) no lights of its own left on it: the one mark of a thing made by a word is MW1's
h.tris = [(*(V((p.x, p.y, max(p.z, 0))) for p in t[:3]), *t[3:]) for t in h.tris]   # nothing under its foot, or it would stand on that
export([h], OUT)
