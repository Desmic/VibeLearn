"""(task AS1) The house Zip makes: this world's own, two swept roofs over soft walls (Painting 34's terraces), hollow: a lit room behind its windows, a door that stands
open on each long side (the game shows either side, by where it finds room), brushwork on roof and wall, a garden round its foot."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *
from mathutils.bvhtree import BVHTree

OUT = sys.argv[sys.argv.index('--') + 1]
STONE = Mat('Stone', '#fff0e2', keep=True, glow=.07, lift='#ffb890'); ROOF = Mat('Roof', '#ff9a7a'); ROOM = Mat('Room', '#ffffff', keep=True, glow=.17, lift='#ffc890'); LIT = Mat('Lit', '#ffd8a0', keep=True, glow=.62, lift='#ff9c3e'); LAMP = Mat('Lamp', '#fff0c0', keep=True, glow=1.25, lift='#ffcf80')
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
WALL = ground(clay([('ball', (0, 0, .46), (.8, .6, .8)), ('ball', (-.5, .03, .32), (.46, .48, .58)), ('ball', (.44, 0, .3), (.44, .48, .6))], voxel=.045, smooth=5, count=420))
tree = BVHTree.FromPolygons([p for t in WALL for p in t], [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(len(WALL))])
on = lambda p, n, off=.0: (tree.ray_cast(p + n * 1.4, -n)[0] or p) + n * off
def opening(c, n, w, tall, sill, k=8):
    """an arched outline on the wall: c (x, y) about where, n the way it looks out, half its width, its height, its foot"""
    n = V((*n, 0)).normalized(); u = V((0, 0, 1)).cross(n); c = V((c[0], c[1], 0)); top = tall - w
    line = [(-w, 0), (w, 0)] + [(math.cos(i / k * math.pi) * w, top + math.sin(i / k * math.pi) * w) for i in range(k + 1)]
    return n, u, [on(c + u * x + V((0, 0, sill + z)), n) for x, z in line]
DOOR = opening((.34, -.5), (.12, -1), .2, .84, .07); BACK = opening((.34, .5), (.12, 1), .2, .84, .07); LONG = opening((-.17, -.5), (0, -1), .17, .5, .36); BACKW = opening((-.62, -.4), (-.45, -1), .115, .36, .38)
DOORS = (DOOR, BACK)   # one on each long side
holes = [DOOR, LONG, BACKW, BACK, opening((-.13, .5), (0, 1), .15, .5, .36), opening((.8, 0), (1, 0), .17, .46, .36)]
flat = lambda o: ([p + o[0] * (.2 - (p - o[2][0]).dot(o[0])) for p in o[2]], o[0] * -.62)
SHELL, INSIDE = carve(WALL, [((.06, 0, .531), (.647, .483, .487)), ((-.44, .02, .46), (.4, .38, .42))], [flat(o) for o in holes])
h.paint(SHELL, STONE, stone, fleck=.05, shade=.3, jitter=.06)
bulb = V((-.27, .08, .79))
def warm(m, n):
    return ramp((m - bulb).length + noise(m * 5) * .12 + max(0, n.z) * .1, (.12, lin('#fff0c0')), (.3, lin('#ffd48a')), (.46, lin('#f4a058')), (.64, lin('#c25a4c')), (.9, lin('#7a3460')))
h.paint(INSIDE, LIT, warm, shade=0, jitter=.07)
strokes(h, SHELL, STONE, lambda r, c: lin(r.choice(('#fff8ea', '#ffeddc', '#e6d2e2', '#f8cdb2', '#dcc4da'))), 190, .12, .04, lambda c: V((-c.y * .35, c.x * .35, 1)), 3, off=.002, where=lambda m, k: m.z > .14 and all((m - (o[2][0] + o[2][1]) / 2 - V((0, 0, .25))).length > .3 for o in holes))
# the room: boards, a table with a cup and a book, a shelf on the far wall, a lamp
h.paint([(V((.02, 0, .1)), V((math.cos(i / 14 * math.tau) * .7 - .04, math.sin(i / 14 * math.tau) * .47, .1)), V((math.cos((i + 1) / 14 * math.tau) * .7 - .04, math.sin((i + 1) / 14 * math.tau) * .47, .1))) for i in range(14)], LIT, lambda m, n: mix(lin('#c8683e'), lin('#e8a058'), R.random()), shade=0)
wall = [((-.52, .27, z), (.3, .09, .022), '#7a3040') for z in (.44, .6, .75)] + [((-.52, .31, .6), (.31, .012, .36), '#93404a')]   # the shelf stands where the window looks: across the room and a little to the left
table = [((.12, .02, .42), (.3, .3, .03), '#a04a38'), ((.01, .02, .26), (.035, .2, .32), '#6e2c40'), ((.23, .02, .26), (.035, .2, .32), '#6e2c40'), ((.07, -.03, .465), (.06, .06, .06), '#22b0ac'), ((.17, .06, .447), (.12, .09, .022), '#fff0d0')]
for c, d, col in wall + table:
    h.paint(box(c, d), ROOM, lambda m, n: lin(col), shade=.15)
for i in range(16):
    k = i % 8; t = .085 + (i * 7 % 4) * .013; h.paint(box((-.645 + k * .036, .26, (.455 if i < 8 else .611) + t / 2), (.03, .07, t)), ROOM, lambda m, n: lin(('#2f9fa8', '#ff6a5a', '#ffd070', '#7a56b0', '#f4f0d8', '#d8303e', '#3fc090', '#ffa050')[(i * 5) % 8]), shade=.1)
def ball(c, r, mat, col):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=r); h.paint([tuple(V(c) + v.co for v in f.verts) for f in b.faces], mat, lambda m, n: lin(col), jitter=.03, shade=0); b.free()
ball(bulb, .07, LAMP, '#fff0c0'); h.paint(tube([(bulb + V((0, 0, .06)), .006), (bulb + V((0, 0, .24)), .006)], 4), GOLD, lambda m, n: lin('#a8622e'))
# frames of gold; the windows have a bar each way and a sill; the door has boards, a ring, and stands ajar
bone = lambda m, n: mix(lin('#b06a34'), lin('#ffe0a0'), n.z * .5 + .5)
for o in holes:
    n, u, P = o; Q = [p + n * .012 for p in P]; r = .026 if o in DOORS else .02
    h.paint([t for i in range(len(Q)) if not (o in DOORS and i == 0) for t in tube([(Q[i], r), (Q[(i + 1) % len(Q)], r)], 5, False)], GOLD, bone, shade=.2)
    if o in DOORS: continue
    a, b = (P[0] + P[1]) / 2, P[2 + 4]; h.paint(tube([(a, .009), (b, .009)], 4) + tube([(P[0].lerp(P[-1], .85), .009), (P[1].lerp(P[2], .85), .009)], 4), GOLD, bone, shade=.2)
    h.paint(box((P[0] + P[1]) / 2 + n * .035 - V((0, 0, .02)), ((P[1] - P[0]).length + .09, .1, .035), math.atan2(u.y, u.x)), STONE, stone, shade=.4)
for o in DOORS:
    n, u, P = o; hinge = P[1] if (P[1] - P[0]).x > 0 else P[0]; far = P[0] if hinge is P[1] else P[1]; side = (far - hinge).normalized(); swing = (side * math.cos(math.radians(138 if o is DOOR else 163)) + n * math.sin(math.radians(138 if o is DOOR else 163))).normalized(); wide = (far - hinge).length
    for i in range(5):   # five boards, cut to the arch
        a, b = i / 5, (i + 1) / 5 - .012; zt = lambda t: .64 + math.sqrt(max(0, .04 - (t * .4 - .2) ** 2)) - .015; base = hinge.copy(); base.z = .075
        q = [base + swing * wide * a, base + swing * wide * b, base + swing * wide * b + V((0, 0, zt(b))), base + swing * wide * a + V((0, 0, zt(a)))]; th = swing.cross(V((0, 0, 1))).normalized() * .016; c = lin(('#1f9c9c', '#27b0a8', '#178890', '#2fbcb0', '#1b8f98')[i])
        for s in (1, -1):
            f = [(q[0] + th * s, q[1] + th * s, q[2] + th * s), (q[0] + th * s, q[2] + th * s, q[3] + th * s)]; h.paint(f, WOOD, lambda m, n: c, shade=0, jitter=.12)
        if i == 4: h.paint([(q[1] + th, q[1] - th, q[2] - th), (q[1] + th, q[2] - th, q[2] + th)], WOOD, lambda m, n: lin('#0f6a78'), shade=0)
    for z in (.2, .56):
        for s in (1, -1): h.paint(tube([(base + swing * wide * .02 + th * 1.4 * s + V((0, 0, z)), .014), (base + swing * wide * .8 + th * 1.4 * s + V((0, 0, z)), .008)], 4), GOLD, bone, shade=.1)
    for s in (1, -1): ball(base + swing * wide * .84 + th * 2.2 * s + V((0, 0, .38)), .024, GOLD, '#ffe0a0')
    lamp = P[0 if hinge is P[1] else 1] - side * -.1 + n * .1 + V((0, 0, .66)); ball(lamp, .036, LAMP, '#fff0c0'); h.paint(tube([(lamp - n * .13 + V((0, 0, .09)), .01), (lamp + V((0, 0, .1)), .009), (lamp + V((0, 0, .03)), .007)], 4), GOLD, bone)
    mid = (P[0] + P[1]) / 2; mid.z = 0
    for i, (dx, dy, r) in enumerate(((0, .1, .2), (.06, .3, .13), (-.02, .47, .11))): h.paint([t for t in ground(clay([('ball', mid + n * dy + u * dx + V((0, 0, .02 - i * .006)), (r, r * .62, .05))], voxel=.024, smooth=1, count=46)) if max(p.z for p in t) > .002], STONE, stone, shade=.2)


def sail(A, B, th, belly, n, seed):
    """a swept roof: a skin with a thickness, up at the prow and down at the heel, with the brush's strokes along it"""
    T = [tuple(x[0] for x in t) for t in skin(A, B, 7, 9, 0, belly)]; top = [t if (t[1] - t[0]).cross(t[2] - t[0]).z > 0 else (t[0], t[2], t[1]) for t in T]
    h.paint(top, ROOF, roof, fleck=.1, shade=.2, jitter=.12); dn = V((0, 0, -th)); h.paint([(a + dn, c + dn, b + dn) for a, b, c in top], STONE, lambda m, n: mix(lin('#b04a66'), lin('#ff9a72'), .5 + noise(m * 5)), shade=.05); strokes(h, [(a + dn, c + dn, b + dn) for a, b, c in top], STONE, lambda r, c: lin(r.choice(('#7a2c60', '#a83e5e', '#ffb488', '#d8604e'))), n // 3, .34, .05, lambda c: V((1, 0, .4)), seed + 7, .006)
    cnt = {(tuple(round(x, 4) for x in p), tuple(round(x, 4) for x in q)): (p, q) for a, b, c in top for p, q in ((a, b), (b, c), (c, a))}
    h.paint([t for k, (p, q) in cnt.items() if (k[1], k[0]) not in cnt for t in ((p, p + dn, q + dn), (p, q + dn, q))], ROOF, lambda m, n: lin('#ffb07a'), shade=.2)
    strokes(h, top, ROOF, lambda r, c: lin(r.choice(('#6e1c4e', '#8a2050', '#b01f3c', '#d8322f', '#ff6a3c', '#ff8a52', '#ffb27a', '#ffd0a0', '#7a3a80'))), n, .3, .062, lambda c: V((1, c.y * -.5, .4)), seed, .009)
sail([(-1.08, -.6, .74), (-.45, -.84, .98), (.4, -.8, 1.17), (1.3, -.12, 1.6)], [(-1.1, .56, .74), (-.45, .84, .96), (.4, .78, 1.15), (1.3, -.06, 1.59)], .05, .32, 210, 1)
h.paint(clay([('ball', (-.2, 0, 1.42), (.42, .33, .3))], voxel=.035, smooth=2, count=110), STONE, stone, fleck=.1)
sail([(-.82, -.34, 1.52), (-.3, -.5, 1.64), (.2, -.42, 1.8), (.8, -.03, 2.2)], [(-.82, .36, 1.52), (-.3, .52, 1.62), (.2, .42, 1.78), (.8, .02, 2.19)], .042, .2, 110, 2)
o = V((-.2, -.31, 1.43)); C = [o + V((math.cos(i / 9 * math.tau) * .1, -.012, math.sin(i / 9 * math.tau) * .1)) for i in range(9)]   # the loft's round window: a lamp is on up there
h.paint([(o + V((0, -.018, 0)), C[i], C[(i + 1) % 9]) for i in range(9)], ROOM, lambda m, n: mix(lin('#ffcb78'), lin('#fff0c0'), R.random()), shade=0); h.paint([t for i in range(9) for t in tube([(C[i], .016), (C[(i + 1) % 9], .016)], 4, False)], GOLD, bone, shade=.2)
rr = random.Random(3)
for cx, cy, z, rad, cols in ((-.98, .3, .02, .24, ('#c8203e', '#ff6a5a', '#1f7d6a')), (-.86, -.4, .02, .24, ('#1f7d6a', '#3fb58a', '#ff7a90')), (-.2, -.66, .02, .17, ('#1f7d6a', '#ff6a5a', '#63b35c')), (.95, -.3, .02, .18, ('#c8203e', '#1f7d6a', '#ffb84d')), (.95, .3, .02, .18, ('#1f7d6a', '#ff6a5a', '#63b35c')), (-.2, .66, .02, .17, ('#1f7d6a', '#ff6a5a', '#63b35c')), (-.62, 0, 1.36, .3, ('#c8203e', '#f0453c', '#ff8a6a'))):
    for j in range(46):
        a = rr.uniform(0, math.tau); e = rr.random() ** .5; q = V((cx + math.cos(a) * rad * e * .6, cy + math.sin(a) * rad * e * .6, z + rad * .25 * rr.random())); d = V((math.cos(a) * e, math.sin(a) * e, rr.uniform(.5, 1.2))).normalized(); w = d.cross(V((.1, .2, 1))).normalized(); L = rad * rr.uniform(.5, .95); c = lin(cols[j % 3]) * rr.uniform(.7, 1.2)
        h.paint([(q, q + d * L * .55 + w * L * .2, q + d * L), (q, q + d * L, q + d * L * .55 - w * L * .2)], WOOD, lambda m, n: c, shade=0)
motes(h, [t[:3] for t in h.tris if t[4] is ROOF and area(t) > .004], 14, .016, lambda m, k: k.z > .3)
h.tris = [(*(V((p.x, p.y, max(p.z, 0))) for p in t[:3]), *t[3:]) for t in h.tris]   # nothing under its foot, or it would stand on that
export([h], OUT)
