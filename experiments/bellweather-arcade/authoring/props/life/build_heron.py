"""(task AS3) The heron at the pool: painting 39's white heron, a little severe. blender -b --factory-startup --python build_heron.py -- <out.glb>"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
OUT = sys.argv[sys.argv.index('--') + 1]
clear(); M = Model(jitter=.045, tile=.34)
WHITE, CREAM, LILAC, DEEP = lin('#f6efe6'), lin('#fff0d8'), lin('#c6b9ea'), lin('#9685cc')
INK, INK2, GOLD, CORAL, LEG, LEGD = lin('#2a2150'), lin('#4a3f86'), lin('#ffb52e'), lin('#f0672f'), lin('#e8902f'), lin('#8a3f3a')

NK = [(0, .872, .150), (0, .925, .245), (0, 1.010, .255), (0, 1.090, .185), (0, 1.175, .135), (0, 1.262, .150)]   # the S of the neck; the last is the head's joint
rig = Rig({'Root': ((0, 0, 0), (0, .1, 0), None), 'Body': ((0, .69, -.02), (0, .80, .12), 'Root'),
  **{f'Neck{i + 1}': (NK[i], NK[i + 1], f'Neck{i}' if i else 'Body') for i in range(5)},
  'Head': (NK[5], (0, 1.285, .27), 'Neck5'), 'Jaw': ((0, 1.262, .205), (0, 1.235, .45), 'Head'), 'Crest': ((0, 1.30, .115), (0, 1.20, -.10), 'Head'),
  'Tail': ((0, .70, -.30), (0, .60, -.50), 'Body'), 'WingL': ((.095, .84, .05), (.10, .66, -.36), 'Body'), 'WingR': ((-.095, .84, .05), (-.10, .66, -.36), 'Body'),
  'ThighL': ((.05, .69, .0), (.05, .36, -.03), 'Root'), 'ShankL': ((.05, .36, -.03), (.05, .03, .0), 'ThighL'), 'FootL': ((.05, .03, .0), (.05, .01, .1), 'ShankL'),
  'ThighR': ((-.05, .69, .0), (-.05, .36, -.03), 'Root'), 'ShankR': ((-.05, .36, -.03), (-.05, .03, .0), 'ThighR'), 'FootR': ((-.05, .03, .0), (-.05, .01, .1), 'ShankR')})
b = lambda **k: k


def white(p, n, u, a):
    """white paint: warm where the sun finds it, lilac turned under"""
    k = n.y * .5 + .5; c = mix(DEEP, LILAC, k / .28) if k < .28 else mix(LILAC, WHITE, (k - .28) / .3)
    c = mix(c, CREAM, .5 * max(0, n.y - .5) * 2); nk = smooth(.84, .95, p.y)
    if nk: c = mix(c, lin('#ffcf8a'), nk * .55 * smooth(.15, .95, n.x)); c = mix(c, LILAC, nk * .62 * smooth(.10, .95, -n.x)); c = mix(c, DEEP, nk * .45 * smooth(.35, 1, n.z) * smooth(1.27, 1.20, p.y))   # the neck: gold on its left, lavender on its right and under the throat
    return c


# body, neck and head are one drawn line from the tail to the beak
body = [((0, .665, -.40), .020, .014, b(Tail=1)), ((0, .690, -.30), .052, .040, b(Tail=.5, Body=.5)), ((0, .725, -.18), .092, (.078, .082), b(Body=1)), ((0, .758, -.04), .112, (.094, .112), b(Body=1)),
        ((0, .806, .080), .098, (.082, .108), b(Body=1)), ((0, .868, .158), .064, (.058, .078), b(Body=.6, Neck1=.4)),
        ((0, .925, .232), .040, .046, b(Neck1=.5, Neck2=.5)), ((0, 1.010, .250), .031, .034, b(Neck2=.5, Neck3=.5)), ((0, 1.090, .190), .027, .029, b(Neck3=.5, Neck4=.5)),
        ((0, 1.175, .138), .0255, .027, b(Neck4=.5, Neck5=.5)), ((0, 1.235, .130), .029, .031, b(Neck5=.6, Head=.4)), ((0, 1.283, .158), .037, (.036, .034), b(Head=1)),
        ((0, 1.283, .205), .031, (.027, .028), b(Head=1)), ((0, 1.272, .243), .017, (.016, .017), b(Head=1))]
L = M.loft(body, sides=10, sub=4, paint=white, wob=.0012)


def on(u, deg, lift=0): p, n, w = L.on(u, math.radians(deg)); return p + n * lift, n, w


# the folded wing: long quills first, then the coverts over them, each row nearer the shoulder
m0 = M.mark(); wing = b(WingL=1); back = V((.02, -.42, -1))
def row(u0, u1, a0, a1, n, length, width, root, tip, lift, way0, way1, bend=.05):
    for i in range(n):
        t = i / max(1, n - 1); p, nn, w = on(u0 + (u1 - u0) * t, a0 + (a1 - a0) * t, lift); q = V(way0).lerp(V(way1), t)
        M.blade(p, q + V((R.uniform(-.02, .02), R.uniform(-.04, .04), 0)), nn, length * R.uniform(.92, 1.08), width, wing, root, tip, bend=bend, ridge=.10, split=.80)
row(.20, .27, 44, -14, 7, .30, .058, mix(INK2, DEEP, .45), mix(LILAC, WHITE, .25), .004, (-.05, -.16, -1), (-.12, -.42, -1))                          # quills, lilac-dark at the ends of the wing
row(.20, .31, 60, -30, 8, .235, .062, mix(LILAC, DEEP, .4), WHITE, .010, (-.08, -.18, -1), (-.10, -.62, -1))
row(.26, .36, 66, -34, 8, .175, .062, LILAC, WHITE, .015, (-.06, -.24, -1), (0, -.78, -1))
row(.31, .40, 62, -28, 7, .125, .058, mix(LILAC, WHITE, .4), CREAM, .019, (0, -.34, -1), (0, -.95, -.9))
row(.355, .425, 52, -16, 5, .085, .052, mix(LILAC, WHITE, .6), WHITE, .021, (0, -.5, -1), (0, -1, -.6))
M.mirror(m0)
for i in range(7):                                                                                                    # the tail under them
    t = i / 6 * 2 - 1; M.blade((t * .022, .668, -.36), (t * .16, -.32, -1), (t * .3, 1, 0), .115, .044, b(Tail=1), LILAC, WHITE, ridge=.06, split=.8)
m0 = M.mark()                                                                                                         # the plumes she is vain about: long, thin, over the back
for i in range(6):
    p, n, w = on(.38 - i * .012, 84 - i * 9, .012); M.blade(p, (.03 + i * .02, -.20 - .04 * i, -1), n, .50 - i * .035, .019, b(Body=1), WHITE, CREAM, bend=.10, w2=b(Tail=1), ridge=.2, n=4, at=.3)
for i in range(6):                                                                                                    # and hanging at the root of the neck
    p, n, w = on(.455 - (i % 3) * .014, -88 + i * 12, .002); M.blade(p, (.02 * i, -1, .16 - .03 * i), n, .185 - i * .012, .026, b(Neck1=.7, Body=.3), LILAC, WHITE, bend=-.12, w2=b(Body=1), ridge=.16, n=3, at=.35)
M.loft([((.05, .76, -.01), .030, .040, b(Body=.6, ThighL=.4)), ((.05, .69, -.006), .030, .036, b(ThighL=1)), ((.05, .60, -.010), .014, .017, b(ThighL=1))], sides=7, sub=1, paint=white)
for i in range(5):                                                                                                    # the thighs' own feathers
    M.blade((.05 + math.cos(i * 1.257) * .028, .745, -.005 + math.sin(i * 1.257) * .030), (.0, -1, -.06), (math.cos(i * 1.257), 0, math.sin(i * 1.257)), .215, .060, b(ThighL=1), LILAC, mix(LILAC, WHITE, .3), ridge=.12, bend=.10)
# a leg: thin, jointed, long-toed
leg = lambda p, n, u, a: mix(LEGD, LEG, .35 + n.y * .3 + n.x * .25 + .35)
M.loft([((.05, .66, -.004), .024, .026, b(ThighL=1)), ((.05, .54, -.014), .0125, .014, b(ThighL=1)), ((.05, .40, -.027), .0085, .009, b(ThighL=1)), ((.05, .36, -.030), .0135, .0145, b(ThighL=.5, ShankL=.5)),
        ((.05, .32, -.027), .0085, .009, b(ShankL=1)), ((.05, .16, -.013), .0075, .008, b(ShankL=1)), ((.05, .035, -.002), .010, .011, b(ShankL=.6, FootL=.4)), ((.05, .008, .0), .012, .010, b(FootL=1))], sides=6, sub=1, paint=leg, turn=0)
for ang, ln in ((-24, .115), (3, .135), (31, .115), (184, .072)):
    d = V((math.sin(math.radians(ang)), 0, math.cos(math.radians(ang)))); o = V((.05, .010, 0))
    M.loft([(o, .0085, .008, b(FootL=1)), (o + d * ln * .5 + V((0, .002, 0)), .0062, .0065, b(FootL=1)), (o + d * ln * .86 - V((0, .002, 0)), .005, .005, b(FootL=1)), (o + d * ln * 1.06 - V((0, .006, 0)), .001, .001, b(FootL=1))], sides=5, sub=1, paint=leg, turn=0, side=d.cross(V((0, -1, 0))))
M.mirror(m0)
# the beak: two long blades of gold, coral at the root
bk = lambda dark: (lambda p, n, u, a: mix(mix(CORAL, GOLD, u * 2.2), LEGD, dark + max(0, -n.y) * .45))
hd, jw = b(Head=1), b(Jaw=1)
M.loft([((0, 1.276, .226), .0165, (.014, .004), hd), ((0, 1.2705, .29), .0105, (.010, .002), hd), ((0, 1.260, .37), .0066, (.0066, .001), hd), ((0, 1.249, .462), .0010, .001, hd)], sides=6, sub=2, paint=bk(0), turn=0)
M.loft([((0, 1.270, .222), .0150, (.001, .013), jw), ((0, 1.2675, .29), .0092, (.001, .0085), jw), ((0, 1.2575, .37), .0056, (.001, .0055), jw), ((0, 1.248, .452), .0010, .001, jw)], sides=6, sub=2, paint=bk(.28), turn=0)
# the severe part: an ink stripe from the beak through the eye to the nape, low like a brow, and two long plumes
m0 = M.mark()
E = V((.0320, 1.2900, .197))
strip = [(.990, 8, 32), (.945, 9, 42), (.90, 13, 50), (.855, 17, 53), (.80, 22, 54), (.755, 32, 56)]
S = [[M.vert(on(u, a, .0022)[0], hd) for a in (lo, (lo + hi) / 2, hi)] for u, lo, hi in strip]
for A, C in zip(S, S[1:]):
    for i in (0, 1):
        for t in ((A[i], C[i], C[i + 1]), (A[i], C[i + 1], A[i + 1])): M.tri(*t, INK2 if i else INK, [(0, 0), (.1, 0), (.1, .1)])
for r, x, c in ((.0108, .0, INK), (.0088, .0022, GOLD), (.0046, .0040, lin('#0d0a1c'))):
    r *= 1.28; M.flake([E + V((x + .0012, 0, 0))] + [E + V((x - .0022, math.sin(i / 8 * math.tau) * r, math.cos(i / 8 * math.tau) * r)) for i in range(9)], hd, c, jitter=0)
M.flake([E + V((.0066, .0036, .0016)), E + V((.0062, .0058, .0004)), E + V((.0062, .0040, -.0010))], hd, lin('#ffffff'), jitter=0)
M.blade(E + V((.0035, .0085, .021)), (0, .10, -1), (.55, 1, 0), .056, .018, hd, INK, INK2, ridge=.25, at=.35, bend=.12)   # the brow, over the eye
M.mirror(m0)
for x, l, a in ((.009, .27, -.62), (-.010, .235, -.78), (0, .16, -.42)):
    M.blade((x, 1.306, .128), (x * 2.5, a, -1), (0, 1, a), l, .017, hd, INK, INK2, bend=.20, w2=b(Crest=1), ridge=.22, n=5, at=.25)

arm = armature(rig, 'HeronRig'); mat = material('Heron'); ob = mesh(M, 'Heron', [mat], rig); bind(ob, arm)

# ── how it moves ──
N5 = [f'Neck{i + 1}' for i in range(5)]
def stand(p, dy=0):
    for s in 'LR': rig.leg(p, 'Thigh' + s, 'Shank' + s, 'Foot' + s, (0, .03, 0), -1)
    return p
def neck(p, dirs, head):
    for n, d in zip(N5, dirs): rig.aim(p, n, d)
    rig.aim(p, 'Head', head)
REST = [rig.ang(n) for n in N5]; HREST = rig.ang('Head')
def turn(p, n, ry=0, rz=0): r = p.get(n, (0, 0, 0)); p[n] = (r[0], r[1] + ry, r[2] + rz, *r[3:])

def still(t):
    """eight seconds of hardly anything: a breath, the plumes stirring, one small look down at the water that thinks better of it"""
    w = math.tau / 8; br = math.sin(w * 2 * t); p = {'Root': (0, 0, 0), 'Body': (br * .5, 0, 0, 0, br * .0016, 0)}
    d = keys(t, (0, 0), (2.6, 0), (3.0, 1), (4.6, 1), (5.0, 0), (8, 0))
    neck(p, [REST[0] + br * .8, REST[1] - d * 3, REST[2] - d * 5, REST[3] - d * 2, REST[4] + d * 1 - br * .5], HREST - d * 20 + br * .4)
    turn(p, 'Head', keys(t, (0, 0), (5.6, 0), (5.8, -13), (7.1, -13), (7.35, 0), (8, 0)))
    p['Crest'] = (math.sin(w * t) * 2.5 + d * 5, 0, math.sin(w * 2 * t + 1) * 2); p['Tail'] = (math.sin(w * t + 2) * 1.2, 0, 0)
    for s, q in (('L', 1), ('R', -1)): p['Wing' + s] = (0, 0, q * (br * .5 + .5) * .9)
    return stand(p)

def look(t):
    """to its left: first only the head, quick as a bird; then the neck draws up tall; then the head tips to one side, unconvinced; back"""
    y = keys(t, (0, 0), (.30, 0), (.48, 42, 'o'), (.95, 42), (1.10, 58, 'o'), (2.95, 58), (3.25, 0), (4, 0)); up = keys(t, (0, 0), (.55, 0), (1.0, 1), (2.8, 1), (3.5, 0), (4, 0))
    ti = keys(t, (0, 0), (1.65, 0), (1.80, 1, 'o'), (2.75, 1), (2.95, 0), (4, 0)); p = {'Root': (0, 0, 0), 'Body': (-up * 2.5, y * .06, 0)}
    neck(p, [REST[0] + up * 8, REST[1] + up * 2, REST[2] - up * 13, REST[3] - up * 14, REST[4] - up * 6], HREST - up * 13)
    for n, k in (('Neck3', .06), ('Neck4', .16), ('Neck5', .24), ('Head', .54)): turn(p, n, y * k)
    turn(p, 'Head', rz=-ti * 24); p['Crest'] = (-up * 9 + ti * 5, 0, 0); return stand(p)

def fish(t):
    """the lean, slow enough to miss; the wait; the strike; and the swallow, chin up, as if nobody had seen it go in"""
    k = keys(t, (0, 0), (1.5, .62), (2.15, .66), (2.24, 1.0, 'i'), (2.42, 1.0), (2.75, .45, 'o'), (3.2, 0), (5, 0))                     # how far the body is over the water
    p = {'Root': (0, 0, 0), 'Body': (k * 40, 0, 0, 0, -k * .085, k * .035)}
    coil = [38, 58, 118, 122, 96]; hit = [-34, -48, -56, -60, -62]; tall = [62, 66, 98, 104, 90]
    d = keys(t, (0, (*REST, HREST)), (1.5, (30, 52, 104, 92, 62, -30)), (2.15, (22, 60, 128, 118, 74, -40)), (2.235, (*hit, -64), 'i'), (2.42, (*hit, -62)), (2.78, (*coil, -6), 'o'), (3.15, (*tall, 40)), (3.95, (*tall, 36)), (4.6, (*REST, HREST)), (5, (*REST, HREST)))
    gulp = math.sin(max(0, min(1, (t - 3.2) / .65)) * math.pi * 2) * 5 * (3.2 < t < 3.85); d = [d[0], d[1], d[2] + gulp, d[3] - gulp, d[4] - gulp, d[5] + gulp]
    neck(p, d[:5], d[5])
    p['Jaw'] = (keys(t, (0, 0), (2.17, 0), (2.21, 17), (2.27, 2, 'i'), (2.8, 3), (3.1, 15), (3.35, 0), (5, 0)), 0, 0)
    ruf = keys(t, (0, 0), (4.0, 0), (4.15, 1), (4.75, 0), (5, 0)); sh = math.sin(t * 46) * ruf
    p['Tail'] = (keys(t, (0, 0), (1.5, -8), (2.2, -14), (3.2, 0), (5, 0)), sh * 9, 0); turn(p, 'Body', sh * 2.2); p['Crest'] = (-k * 26, sh * 7, 0)
    for s, q in (('L', 1), ('R', -1)): p['Wing' + s] = (0, q * ruf * 5, q * (ruf * 9 + keys(t, (0, 0), (2.15, 0), (2.3, 7), (2.9, 0), (5, 0))))
    return stand(p)

p = {'Root': (0, 0, 0), 'Body': (40, 0, 0, 0, -.085, .035)}; neck(p, [-34, -48, -56, -60, -62], -64); print('BEAK at the strike', [round(x, 3) for x in rig.place(p, 'Head', (0, 1.249, .462))])
clip(arm, rig, 'Still', 8, still, True); clip(arm, rig, 'Look', 4, look); clip(arm, rig, 'Fish', 5, fish)
export(OUT, anim=True, skin=True)
