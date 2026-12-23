"""(task AS1) The dog Zip makes. blender -b -t 4 --factory-startup --python build_dog.py -- <out.glb>"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
FUR = Mat('Fur', '#ffcf8a')
CLOTH = Mat('Scarf', '#ff6a4d', keep=True, sides=2)
DARK = Mat('Dark', '#4a2f52', keep=True)
TONGUE = Mat('Tongue', '#ff8f8a', keep=True, sides=2)
cream, honey, amber, rust, plum = lin('#fff0cf'), lin('#f7b65a'), lin('#dd8231'), lin('#9c4526'), lin('#5a2440')


def fur(m, n):
    """cream under, honey on the side, a rust saddle along the back"""
    k = n.z * .5 + .5 + noise(m * 7) * .22
    return ramp(k, (.1, cream), (.32, lin('#ffd48e')), (.55, honey), (.76, amber), (1, rust))


def pale(m, n):
    return mix(cream, lin('#ffd48e'), .3 + noise(m * 9) * .6)


def dark(m, n):
    return mix(plum, rust, .45 + noise(m * 11) * .8 + n.z * .2)


parts = {}
def part(name, pivot, parent='Body'):
    parts[name] = Part(name, pivot, parent if name != 'Body' else None); return parts[name]


kw = dict(fleck=.06, shade=.25, jitter=.09)
body = part('Body', (-.25, 0, .43))
body.paint(clay([('ball', (.15, 0, .465), (.16, .125, .165), (0, -12, 0)), ('ball', (-.06, 0, .475), (.2, .1, .112)), ('ball', (-.25, 0, .455), (.13, .112, .125)), ('limb', [((.18, 0, .55), .115), ((.28, 0, .67), .09)]),
                 ('ball', (.17, .08, .46), (.09, .05, .12)), ('ball', (.17, -.08, .46), (.09, .05, .12))], voxel=.0125, smooth=7, count=620), FUR, fur, **kw)
for i, (x, z, l) in enumerate(((.315, .50, .10), (.29, .43, .11), (.24, .37, .09))):   # the ruff on its chest
    for y in (-.05, 0, .05):
        body.paint(blade((x - .03, y - .035, z + .05), (x - .03, y + .035, z + .05), (x + .035 - abs(y) * .3, y * 1.25, z - l * .6), .012), FUR, pale, shade=.2)

# the scarf: a coral band and its corner, as the town wears its colour
ring = []
for i in range(13):
    a = i / 12 * math.tau; ring.append(V((.262, 0, .63)) + V((-.62, 0, .78)).normalized() * math.sin(a) * .107 + V((0, 1, 0)) * math.cos(a) * .1)
ax = V((.78, 0, .62)).normalized()
for a, b in zip(ring, ring[1:]):
    o = lambda p: (p - V((.262, 0, .63))) * .1
    body.paint([(a - ax * .03, b - ax * .034, b + o(b)), (a - ax * .03, b + o(b), a + o(a)), (a + o(a), b + o(b), b + ax * .032), (a + o(a), b + ax * .032, a + ax * .03)], CLOTH, lambda m, n: mix(lin('#c8283a'), lin('#ff6a4d'), .5 + noise(m * 14)), shade=.3)
t0, t1, t2, tm = V((.335, .085, .56)), V((.335, -.085, .56)), V((.375, 0, .40)), V((.40, 0, .52))
body.paint([(t0, tm, t1), (t0, t2, tm), (t1, tm, t2)], CLOTH, lambda m, n: mix(lin('#c8283a'), lin('#ff7a55'), R.random()), shade=.2)

# ── head: large, a soft square muzzle, a brow that asks ──
H = V((.30, 0, .70))
head = part('Head', H)
P = lambda x, y, z: H + V((x, y, z))
head.paint(clay([('ball', P(.05, 0, .085), (.13, .125, .118)), ('ball', P(.1, .058, .04), (.085, .06, .062)), ('ball', P(.1, -.058, .04), (.085, .06, .062)), ('limb', [(P(.13, 0, .04), .07), (P(.225, 0, .022), .054)]),
                 ('ball', P(.225, .024, .012), (.045, .036, .036)), ('ball', P(.225, -.024, .012), (.045, .036, .036)), ('ball', P(.115, .045, .125), (.045, .034, .028)), ('ball', P(.115, -.045, .125), (.045, .034, .028))],
                voxel=.0095, smooth=5, count=560), FUR, lambda m, n: mix(fur(m, n), pale(m, n), max(0, min(1, (m.x - H.x - .12) * 12)) if abs(m.y) > -1 else 0), fleck=.03, shade=.25, jitter=.07)
def ball(c, r, n=2):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=r); out = [tuple(V(c) + v.co for v in f.verts) for f in bm.faces]; bm.free(); return out

head.paint(ball(P(.268, 0, .052), .026), DARK, lambda m, n: mix(lin('#2a1030'), lin('#6a4a70'), n.z), shade=0)
for s in (1, -1):
    head.paint(ball(P(.146, .064 * s, .092), .0265), DARK, lambda m, n: lin('#24102c'), jitter=0, shade=0)
    head.paint(ball(P(.166, .062 * s, .104), .0075, 1), PEARL, lambda m, n: PEARL.colour, jitter=0, shade=0)
    head.paint(blade(P(.168, .03 * s, .13), P(.115, .092 * s, .125), P(.13, .06 * s, .152), .012), FUR, lambda m, n: cream, shade=.1)
    for i in range(2):
        head.paint(blade(P(.04, .105 * s, .06 - i * .05), P(.1, .1 * s, .03 - i * .04), P(.0, .15 * s, -.02 - i * .045), .012), FUR, pale, shade=.2)
    # an ear: up from the skull, then folded over and hanging; heavy enough to flop
    r = P(.035, .075 * s, .175); ear = part('Ear' + ('L' if s > 0 else 'R'), r, 'Head')
    a, b = r + V((.045, -.01 * s, .0)), r + V((-.05, 0, -.01)); c, d = r + V((.05, .055 * s, .045)), r + V((-.055, .06 * s, .035)); e, f, g = r + V((.055, .105 * s, -.045)), r + V((-.04, .115 * s, -.055)), r + V((.03, .118 * s, -.135))
    m1, m2 = (a + b + c + d) / 4 + V((0, 0, .018)), (c + d + e + f) / 4 + V((0, .016 * s, .006))
    T1 = [(a, c, m1), (c, d, m1), (d, b, m1), (b, a, m1), (c, e, m2), (e, f, m2), (f, d, m2), (d, c, m2), (e, g, f)]
    T1 = T1 if s > 0 else [(x, z, y) for x, y, z in T1]
    ear.paint(T1, FUR, dark, shade=0); ear.paint([(x + V((0, -.012 * s, -.012)), z + V((0, -.012 * s, -.012)), y + V((0, -.012 * s, -.012))) for x, y, z in T1], FUR, lambda m, n: lin('#ffb48a'), shade=.2)
k = [P(.2, .02, -.022), P(.2, -.02, -.022), P(.245, -.022, -.05), P(.245, .022, -.05), P(.25, 0, -.082)]
head.paint([(k[0], k[1], k[2]), (k[0], k[2], k[3]), (k[3], k[2], k[4])], TONGUE, lambda m, n: mix(lin('#e2506a'), lin('#ff8f8a'), R.random()), shade=0)
head.paint(clay([('limb', [(P(.1, 0, -.022), .042), (P(.205, 0, -.034), .026)])], voxel=.008, smooth=3, count=90), FUR, pale, shade=.3)

# ── tail: a plume carried high ──
C = [V(p) for p in ((-.35, 0, .50), (-.45, 0, .585), (-.495, 0, .70), (-.45, 0, .82))]
rad = [.036, .058, .06, .012]; par = 'Body'
for i in range(3):
    p = part(f'Tail{i + 1}', C[i], par); par = p.name; d = C[i + 1] - C[i]
    p.paint(clay([('limb', [(C[i] - d * .1, rad[i]), (C[i] + d * .5, (rad[i] + rad[i + 1]) / 2 + .006), (C[i + 1], rad[i + 1])])], voxel=.0095, smooth=3, count=110), FUR, (lambda m, n: mix(fur(m, n), cream, (m.z - .68) * 9)), **kw)
    f = d.normalized(); o = V((-f.z, 0, f.x)) * (1 if i < 2 else 1)
    for j in range(3):
        q = C[i] + d * (.15 + j * .33); p.paint(blade(q + V((0, .03, 0)), q + V((0, -.03, 0)), q + o * .066 + f * .075, .016), FUR, lambda m, n: mix(amber, cream, i / 2), shade=.2)

# ── legs: two pieces each, big soft paws ──
for s, L in ((1, 'L'), (-1, 'R')):
    y = .078 * s
    a, b, c = V((.19, y, .42)), V((.165, y * 1.05, .245)), V((.19, y * 1.05, .055))
    p = part('Fore' + L, a); p.paint(clay([('limb', [(a, .062), (b, .04)])], voxel=.011, smooth=3, count=110), FUR, fur, **kw)
    p.paint(blade(b + V((-.02, .02 * s, .06)), b + V((-.02, -.012 * s, .05)), b + V((-.075, 0, .01)), .012), FUR, pale, shade=.2)
    p = part('Fore' + L + '2', b, p.name); p.paint(clay([('limb', [(b, .04), (c, .031)]), ('ball', c + V((.024, 0, -.02)), (.056, .043, .036))], voxel=.01, smooth=3, count=170), FUR, lambda m, n: mix(cream, fur(m, n), (m.z - .1) * 9), shade=.25, jitter=.08)
    a, b, c, d = V((-.25, y, .43)), V((-.185, y * 1.1, .265)), V((-.315, y * 1.1, .15)), V((-.285, y * 1.1, .05))
    p = part('Hind' + L, a); p.paint(clay([('limb', [(a, .09), (b, .05)]), ('ball', a + V((-.0, .01 * s, -.05)), (.085, .045, .1))], voxel=.012, smooth=4, count=140), FUR, fur, **kw)
    p.paint(blade(a + V((-.05, .02 * s, -.02)), a + V((-.05, -.02 * s, -.03)), a + V((-.12, 0, -.13)), .014), FUR, pale, shade=.2)
    p = part('Hind' + L + '2', b, p.name); p.paint(clay([('limb', [(b, .046), (c, .032), (d, .03)]), ('ball', d + V((.03, 0, -.016)), (.057, .043, .034))], voxel=.01, smooth=3, count=190), FUR, lambda m, n: mix(cream, fur(m, n), (m.z - .1) * 9), shade=.25, jitter=.08)
for q, n in (('Body', 9), ('Tail2', 2), ('Tail3', 2)):
    g = parts[q]; motes(g, [t[:3] for t in g.tris if t[4] is FUR], n, .0065, lambda m, k: -.05 < k.z < .95 and (abs(k.y) > .3) and m.x < .15)

export(list(parts.values()), OUT, [('Seat', (-.04, 0, .58), 'Body')])
