"""(task AS1) The dragon Zip makes. blender -b -t 4 --factory-startup --python build_dragon.py -- <out.glb>"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
HIDE = Mat('Hide', '#ffb494', glow=.028, lift='#7a48e0')   # (task AS1) violet in its shade, as Painting 34 has it: a breath of violet light of its own, and violet in the paint of what looks away from the sun
#                     # coral, the town's own roofs
SKIN = Mat('Wing', '#7ff0e4', sides=2)              # a kite's skin
GOLD = Mat('Gold', '#ffd98a', keep=True)            # horns, claws, ribs
EYE = Mat('Eye', '#b8fff2', keep=True, glow=.9)
DARK = Mat('Dark', '#4a2f52', keep=True)
EMBER = Mat('Ember', '#ffb347', keep=True, glow=.7)

wine, coral, hot, peach, gold = lin('#8a2440'), lin('#e8432f'), lin('#ff6a3c'), lin('#ffb27a'), lin('#ffd98a')
teal, turq, pale, deep = lin('#0f7f8c'), lin('#2fd0c4'), lin('#c9fff0'), lin('#1b4a78')


def hide(m, n):
    """wine along the spine, coral on the flank, peach under: belly found by the way a plane looks"""
    k = n.z * .5 + .5 + noise(m * 3.1) * .3
    return ramp(k, (0, lin('#ffe3a0')), (.24, lin('#ffc27a')), (.36, hot), (.55, coral), (.72, lin('#94286a')), (1, lin('#6e2c92')))   # (task AS1) wine and violet along the spine


def bone(m, n):
    return ramp(n.z * .5 + .5, (0, lin('#a8622e')), (.5, lin('#e8a94c')), (1, lin('#ffe6a8')))


def fin(m, n):
    return mix(teal, turq, .6 + noise(m * 5) * .9)


parts = {}
def part(name, pivot, parent='Body'):
    parts[name] = Part(name, pivot, parent if name != 'Body' else None); return parts[name]


# ── the trunk: a deep chest, a waist, haunches ──
body = part('Body', (0, 0, 1.05))
body.paint(clay([('ball', (.28, 0, 1.02), (.40, .27, .34), (0, 12, 0)), ('ball', (-.12, 0, 1.06), (.44, .20, .23)), ('ball', (-.58, 0, 1.05), (.32, .20, .23)),
                 ('ball', (.24, .2, 1.18), (.22, .13, .15)), ('ball', (.24, -.2, 1.18), (.22, .13, .15)), ('limb', [((.45, 0, 1.12), .22), ((.66, 0, 1.27), .175)]),
                 ('ball', (-.6, .17, .98), (.23, .12, .22), (0, 25, 0)), ('ball', (-.6, -.17, .98), (.23, .12, .22), (0, 25, 0)), ('limb', [((-.7, 0, 1.07), .19), ((-.98, 0, 1.06), .15)])],
                voxel=.028, smooth=9, count=900), HIDE, hide, fleck=.12, shade=.25)
# ── neck: three links and the head, a swan's curve with the weight forward ──
N = [V((.62, 0, 1.25)), V((.86, 0, 1.47)), V((.99, 0, 1.75)), V((1.17, 0, 1.97))]
r = [.18, .145, .12, .115]
par = 'Body'
for i in range(3):
    p = part(f'Neck{i + 1}', N[i], par); par = p.name
    d = (N[i + 1] - N[i])
    p.paint(clay([('limb', [(N[i] - d * .12, r[i]), (N[i] + d * .5, (r[i] + r[i + 1]) / 2 * .98), (N[i + 1] + d * .1, r[i + 1])])], voxel=.02, smooth=4, count=230), HIDE, hide, fleck=.1, shade=.25)
    for j in range(2):
        q = N[i] + d * (.2 + j * .5); nrm = V((-d.z, 0, d.x)).normalized(); f = d.normalized()
        rr = r[i] * .86
        p.paint(blade(q + nrm * rr - f * .02, q + nrm * rr + f * .13, q + nrm * (rr + .17 - i * .02) - f * .1, .016), SKIN, fin, shade=.2)

# ── the head: a wedge with a heavy brow, long swept horns, a jaw that opens ──
H = V((1.2, 0, 2.0))
head = part('Head', H, par)
head.paint(clay([('ball', H + V((.08, 0, .03)), (.17, .135, .125)), ('ball', H + V((.2, .062, .055)), (.12, .055, .05), (0, 18, 14)), ('ball', H + V((.2, -.062, .055)), (.12, .055, .05), (0, 18, -14)),
                 ('limb', [(H + V((.16, 0, .0)), .1), (H + V((.36, 0, -.04)), .072), (H + V((.5, 0, -.07)), .056)]), ('ball', H + V((.505, .032, -.05)), (.05, .034, .036)), ('ball', H + V((.505, -.032, -.05)), (.05, .034, .036)),
                 ('ball', H + V((.03, .1, -.05)), (.11, .055, .075)), ('ball', H + V((.03, -.1, -.05)), (.11, .055, .075))], voxel=.013, smooth=4, count=620), HIDE, hide, fleck=.06)
for s in (1, -1):
    Y = lambda x, y, z: H + V((x, y * s, z))
    head.paint(tube(curve(Y(.02, .085, .1), Y(-.2, .17, .24), Y(-.56, .2, .2), .045, .004, 7), 6), GOLD, bone)
    head.paint(tube(curve(Y(-.02, .13, -.02), Y(-.12, .22, .0), Y(-.29, .24, .02), .03, .003, 4), 5), GOLD, bone)
    head.paint(tube(curve(Y(.0, .13, -.09), Y(-.07, .2, -.1), Y(-.19, .21, -.12), .024, .003, 4), 5), GOLD, bone)
    # the brow hangs over the eye; the eye is a slanted almond of light with a slit in it
    head.paint(blade(Y(.33, .045, .06), Y(.06, .125, .115), Y(.02, .19, .15), .02), HIDE, lambda m, n: wine, shade=.2)
    e = [Y(.285, .084, .03), Y(.225, .112, .062), Y(.15, .124, .058), Y(.205, .118, .022)]
    f = [(e[0], e[1], e[3]), (e[1], e[2], e[3])]
    f = f if s < 0 else [(a, c, b) for a, b, c in f]
    head.paint(f, EYE, lambda m, n: EYE.colour, jitter=0, shade=0)
    o = V((.0, .004 * s, 0)); g = [Y(.225, .1125, .062) + o, Y(.205, .117, .022) + o, Y(.216, .117, .04) + o + V((.012, .002 * s, 0)), Y(.216, .117, .04) + o - V((.012, -.002 * s, 0))]
    head.paint([(g[0], g[2], g[1]), (g[0], g[1], g[3])] if s > 0 else [(g[0], g[1], g[2]), (g[0], g[3], g[1])], DARK, lambda m, n: lin('#2a1030'), jitter=0, shade=0)
    for i in range(5):   # upper teeth
        q = Y(.47 - i * .055, .045 + i * .007, -.105 + i * .008)
        head.paint(tube([(q, .011), (q + V((.004, 0, -.04 if i % 2 else -.055)), .001)], 4), GOLD, lambda m, n: lin('#fff3d8'), shade=.2)
    q = Y(.545, .034, -.032); head.paint(blade(q, q + V((-.03, .012 * s, .008)), q + V((-.012, .012 * s, .022)), .005), DARK, lambda m, n: lin('#2a1030'), shade=0)
for i in range(3):
    x = .16 - i * .1; head.paint(blade(H + V((x, 0, .1 + i * .01)), H + V((x - .1, 0, .12)), H + V((x - .15, 0, .23)), .014), SKIN, fin, shade=.2)
J = H + V((.06, 0, -.07))
jaw = part('Jaw', J, 'Head')
tilt = Matrix.Rotation(math.radians(17), 3, 'Y')
T = lambda x, y, z: J + tilt @ V((x, y, z))
jaw.paint(clay([('limb', [(T(0, .055, -.02), .042), (T(.2, .045, -.03), .036), (T(.41, .018, -.02), .03)]), ('limb', [(T(0, -.055, -.02), .042), (T(.2, -.045, -.03), .036), (T(.41, -.018, -.02), .03)]), ('ball', T(.2, 0, -.045), (.2, .05, .022), (0, 17, 0))],
               voxel=.012, smooth=3, count=230), HIDE, hide)
jaw.paint([(T(.05, .03, .0), T(.05, -.03, .0), T(.34, 0, .006))], EMBER, lambda m, n: EMBER.colour, jitter=0, shade=0)
for s in (1, -1):
    for i in range(4):
        q = T(.385 - i * .06, s * (.022 + i * .007), 0); jaw.paint(tube([(q, .009), (q + V((-.004, 0, .042 if i % 2 == 0 else .03)), .001)], 4), GOLD, lambda m, n: lin('#fff3d8'), shade=.2)
    jaw.paint(blade(T(.02, s * .07, -.05), T(.14, s * .06, -.06), T(-.06, s * .1, -.15), .01), SKIN, fin, shade=.2)

for q in ('Head', 'Jaw'):   # a heavier head reads from further off
    g = parts[q]; g.pivot = H + (g.pivot - H) * 1.24; g.tris = [(*(H + (v - H) * 1.24 for v in t[:3]), *t[3:]) for t in g.tris]

# ── the tail: six links, a long slack S, a kite at its end ──
Tp = [V(p) for p in ((-.92, 0, 1.06), (-1.28, 0, .98), (-1.66, 0, .92), (-2.04, 0, .95), (-2.4, 0, 1.07), (-2.72, 0, 1.24), (-2.98, 0, 1.42))]
tr = [.15, .122, .096, .073, .054, .038, .024]
par = 'Body'
for i in range(6):
    p = part(f'Tail{i + 1}', Tp[i], par); par = p.name; d = Tp[i + 1] - Tp[i]
    p.paint(clay([('limb', [(Tp[i] - d * .1, tr[i]), (Tp[i + 1] + d * .06, tr[i + 1])])], voxel=.02 - i * .0022, smooth=3, count=190 - i * 20), HIDE, hide, fleck=.1, shade=.25)
    for j in range(2):
        q = Tp[i] + d * (.15 + j * .5); f = d.normalized(); u = V((-f.z, 0, f.x)); u = u if u.z > 0 else -u; rr = tr[i] * .85; h = .15 - i * .014
        p.paint(blade(q + u * rr + f * -.05, q + u * rr + f * .09, q + u * (rr + h) + f * .12, .013), SKIN, fin, shade=.2)
e = Tp[6]; d = (Tp[6] - Tp[5]).normalized()
paint_skin(p, skin([e, e + d * .16 + V((0, .2, .02))], [e + d * .16, e + d * .52], 3, 3, 0, .02) + mirror(skin([e, e + d * .16 + V((0, .2, .02))], [e + d * .16, e + d * .52], 3, 3, 0, .02)), SKIN, lambda u, v, m: mix(turq, pale, v))
p.paint(tube([(e - d * .05, .02), (e + d * .5, .005)], 5), GOLD, bone)
for i in range(7):   # the ridge of the back
    x = .5 - i * .21; z = 1.31 - .03 * i + (.02 if i < 2 else 0)
    body.paint(blade((x, 0, z - .03), (x - .15, 0, z - .045), (x - .22, 0, z + .17 - abs(i - 2) * .012), .017), SKIN, fin, shade=.2)

# ── legs, gathered under it in the air ──
for s, L in ((1, 'L'), (-1, 'R')):
    Y = lambda x, y, z: V((x, y * s, z))
    fl = part('Fore' + L, Y(.34, .2, .92))
    fl.paint(clay([('limb', [(Y(.34, .2, .92), .105), (Y(.14, .29, .72), .066)]), ('limb', [(Y(.14, .29, .72), .06), (Y(.36, .31, .56), .042)]), ('ball', Y(.4, .31, .545), (.065, .05, .035))], voxel=.018, smooth=4, count=260), HIDE, hide)
    hl = part('Hind' + L, Y(-.58, .18, .95))
    hl.paint(clay([('limb', [(Y(-.6, .2, .93), .15), (Y(-.36, .27, .7), .085)]), ('limb', [(Y(-.36, .27, .7), .075), (Y(-.74, .29, .55), .045)]), ('limb', [(Y(-.74, .29, .55), .045), (Y(-.93, .29, .47), .042)])], voxel=.02, smooth=4, count=300), HIDE, hide)
    for k in (-1, 0, 1):
        q = Y(.43, .31 + k * .032, .54); fl.paint(tube(curve(q, q + V((.09, k * .02 * s, .0)), q + V((.1, k * .025 * s, -.08)), .018, .002, 3), 5), GOLD, bone)
        q = Y(-.95, .29 + k * .032, .465); hl.paint(tube(curve(q, q + V((-.08, k * .02 * s, -.0)), q + V((-.11, k * .025 * s, -.08)), .018, .002, 3), 5), GOLD, bone)

# ── the wings: three pieces a side, hinged on lines that run fore and aft so the skins never part ──
S, E, W = V((.3, .17, 1.27)), V((.1, .78, 1.84)), V((.44, 1.42, 2.16))
B, Te, F4 = V((-.72, .1, 1.13)), V((-1.02, .8, 1.74)), V((-1.0, 1.46, 2.1))
F1, F2, F3 = V((-.1, 3.05, 2.86)), V((-.62, 2.72, 2.62)), V((-.98, 2.14, 2.36))


def wing_col(u, v, m):
    k = u + noise(m * 2.2) * .22
    c = ramp(k, (0, deep), (.22, teal), (.55, turq), (.82, pale), (1, lin('#ffe9a0')))
    return mix(c, lin('#ffb06a'), max(0, noise(m * 1.7 + V((9, 0, 0))) - .22) * 1.6)


def both(L, name, pivot, parent, limbs, skins, thumbs=()):
    s = 1 if L == 'L' else -1
    f = (lambda t: t) if s > 0 else mirror
    pv = V((pivot.x, pivot.y * s, pivot.z))
    p = part(name + L, pv, parent if parent == 'Body' else parent + L)
    for pts, mat, fn in limbs:
        p.paint(f(tube(pts, 6)), mat, fn, fleck=.08 if mat is HIDE else 0)
    for sk in skins:
        paint_skin(p, f(sk), SKIN, wing_col)


for L in 'LR':
    both(L, 'Wing1', S, 'Body', [([(S - V((.0, .06, .04)), .1), (S.lerp(E, .35) + V((0, 0, .03)), .085), (E, .052)], HIDE, hide), ([(E, .03), (E.lerp(Te, .5) + V((0, 0, .012)), .017), (Te, .005)], GOLD, bone)],
         [skin([S, E], [B, Te], 7, 6, .16, .07)])
    both(L, 'Wing2', E, 'Wing1', [([(E - (W - E) * .04, .055), (E.lerp(W, .4), .05), (W, .042)], HIDE, hide), ([(W, .026), (W.lerp(F4, .5) + V((0, 0, .012)), .015), (F4, .004)], GOLD, bone)],
         [skin([E, W], [Te, F4], 7, 6, .15, .06)])
    rib = lambda t: ([(W, .032), (W.lerp(t, .45) + V((0, 0, .05)), .022), (t, .004)], GOLD, bone)
    fan = lambda a, b: skin([W], [W.lerp(a, 1), W.lerp(b, 1)], 8, 4, .17, .05)
    both(L, 'Wing3', W, 'Wing2', [([(W, .045), (W.lerp(F1, .3) + V((.1, 0, .05)), .034), (W.lerp(F1, .65) + V((.08, 0, .05)), .022), (F1, .005)], HIDE, hide), rib(F2), rib(F3),
                                   (curve(W, W + V((.13, .02, .06)), W + V((.2, .03, -.03)), .03, .003, 4), GOLD, bone)],
         [skin([W], [W.lerp(F1, .5) + V((.09, 0, .05)), F1], 1, 1, 0, 0)[:0] + fan(F1, F2), fan(F2, F3), fan(F3, F4)])

for q, n, z in (('Body', 26, .02), ('Neck1', 5, .013), ('Neck2', 5, .012), ('Neck3', 4, .011), ('Head', 5, .009), ('Tail1', 6, .015), ('Tail2', 5, .014), ('Tail3', 4, .012), ('Tail4', 4, .01), ('Tail5', 3, .008)):
    g = parts[q]; motes(g, [t[:3] for t in g.tris if t[4] is HIDE], n, z * .72, lambda m, k: -.1 < k.z < .8 and abs(k.y) > .4)
export(list(parts.values()), OUT, [('Seat', (.08, 0, 1.33), 'Body')])
