"""(task AS3) The town's small golden beast of paintings 34 and 39: a weasel's back, a lion's ruff, a tail longer than it is.
blender -b --factory-startup --python build_ground-animal.py -- <out.glb>"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
from mathutils.bvhtree import BVHTree
OUT = sys.argv[sys.argv.index('--') + 1]
GOLD, SUN, RUST, EMBER, CREAM, DARK, INK = lin('#f2a02e'), lin('#ffd277'), lin('#c2521f'), lin('#e8502f'), lin('#ffeecb'), lin('#6a2338'), lin('#1a1030')
clear(); M = Model(jitter=.07, tile=.22); b = lambda **k: k
TL = [(0, .262, -.185), (0, .300, -.285), (0, .395, -.375), (0, .515, -.395), (0, .605, -.320), (0, .600, -.215)]
bones = {'Root': ((0, 0, 0), (0, .05, 0), None), 'Hips': ((0, .245, -.10), (0, .245, -.18), 'Root'), 'Chest': ((0, .245, -.02), (0, .25, .10), 'Hips'),
         'Neck': ((0, .275, .125), (0, .335, .175), 'Chest'), 'Head': ((0, .338, .178), (0, .345, .26), 'Neck'),
         'EarL': ((.032, .385, .175), (.075, .455, .120), 'Head'), 'EarR': ((-.032, .385, .175), (-.075, .455, .120), 'Head')}
for i in range(5): bones[f'Tail{i + 1}'] = (TL[i], TL[i + 1], f'Tail{i}' if i else 'Hips')
for s, q in (('L', 1), ('R', -1)):
    for k, h, t, p in (('Arm', (.044, .225, .100), (.046, .133, .066), 'Chest'), ('Fore', (.046, .133, .066), (.044, .026, .100), 'Arm'), ('Hand', (.044, .026, .100), (.044, .012, .140), 'Fore'),
                       ('Thigh', (.044, .235, -.125), (.056, .135, -.075), 'Hips'), ('Shin', (.056, .135, -.075), (.052, .078, -.170), 'Thigh'), ('Foot', (.052, .078, -.170), (.050, .012, -.125), 'Shin')):
        bones[k + s] = ((q * h[0], h[1], h[2]), (q * t[0], t[1], t[2]), p if p in ('Chest', 'Hips') else p + s)
rig = Rig(bones)


def fur(p, n, u, a):
    k = n.y
    if k <= 0: return mix(GOLD, CREAM, min(1, -k * 1.5))
    return mix(mix(GOLD, SUN, (k - .2) * .7), RUST, .5 * smooth(.35, .95, k) * smooth(.30, .20, p.z))


Hp, Ch, Nk, Hd = b(Hips=1), b(Chest=1), b(Neck=1), b(Head=1)
BODY = M.loft([((0, .258, -.198), .014, .014, Hp), ((0, .255, -.160), .045, .047, Hp), ((0, .258, -.105), .056, (.054, .058), Hp), ((0, .276, -.034), .045, (.046, .047), b(Hips=.5, Chest=.5)),
        ((0, .262, .045), .052, (.046, .062), Ch), ((0, .262, .105), .051, (.043, .060), Ch), ((0, .304, .150), .035, .038, Nk), ((0, .345, .178), .038, (.036, .036), Hd), ((0, .353, .208), .042, (.036, .035), Hd),
        ((0, .344, .240), .030, (.026, .024), Hd), ((0, .333, .272), .0155, (.013, .012), Hd), ((0, .328, .292), .006, .006, Hd)], sides=9, sub=2, paint=fur, wob=.0015)
SKN = M.mark()
M.ball((0, .3305, .2925), (.0085, .0068, .0065), Hd, INK, n=6, m=3, jitter=0)


# the tail: a long question
def tail(p, n, u, a): return mix(mix(RUST, GOLD, u * 1.6), SUN, max(0, n.y) * .6 + max(0, n.z) * .2) if u < .9 else mix(GOLD, EMBER, (u - .9) * 8)


tw = [b(Hips=.6, Tail1=.4)] + [b(**{f'Tail{i}': .5, f'Tail{i + 1}': .5}) for i in range(1, 5)] + [b(Tail5=1)]
TV = [V(x) for x in TL]
M.loft([((0, .262, -.170), .020, .020, Hp)] + [(TL[i], [.019, .017, .018, .021, .020, .010][i], [.019, .017, .019, .023, .021, .010][i], tw[i]) for i in range(6)], sides=7, sub=3, paint=tail)
for i in range(15):   # its brush: tufts laid along the outside of the curl, longer to the end
    t = i / 14; k = 1.6 + t * 3.3; j = min(4, int(k)); f = k - j; p = cat(TV, j, f); d = (cat(TV, j, min(1, f + .05)) - cat(TV, j, max(0, f - .05))).normalized(); o = V((0, d.z, -d.y))
    if (p - V((0, .47, -.29))).dot(o) < 0: o = -o
    M.blade(p + o * .008, d + o * .30 + V((R.uniform(-.25, .25), 0, 0)), V((1, 0, 0)) if i % 2 else V((-1, 0, 0)), .075 + t * .055, .024 + t * .010, tw[min(5, j + (f > .5))], GOLD, SUN if t < .7 else EMBER, ridge=.12, split=.75, bend=.08 * (1 if i % 2 else -1))
for q, l, x in ((.55, .135, .3), (-.15, .115, -.35), (-.75, .085, .1)): M.blade(V(TL[5]) - V((0, 0, .012)), (x, q, 1), (0, 1, -q), l, .026, b(Tail5=1), EMBER, SUN, ridge=.25, split=.75, bend=.12)

m0 = M.mark()
# the ruff: three rounds of tufts, swept back, so its face sits in a sun
for r, (z, y, rad, ln, wd) in enumerate(((.168, .333, .036, .082, .040), (.140, .305, .040, .090, .044), (.112, .278, .044, .082, .044))):
    for i in range(6):
        a = math.radians(84 - i * 34 - r * 9); d = V((math.cos(a), math.sin(a), 0)); w = [b(Head=.6, Neck=.4), Nk, b(Neck=.4, Chest=.6)][r]
        M.blade((d.x * rad, y + d.y * rad, z), d * .75 + V((0, -.12, -.9)), d + V((0, 0, .6)), ln * R.uniform(.85, 1.12), wd, w, mix(RUST, GOLD, .55 + .3 * d.y), SUN if d.y > -.3 else CREAM, ridge=.12, split=.78, bend=.08)
for i, (ln, dx) in enumerate(((.12, .42), (.105, .62), (.085, .25))):   # ears: long tufts, blown back
    M.blade((.028, .378 - i * .004, .186 - i * .006), (dx, .78 - i * .12, -.62), (.25, .35, 1), ln, .034 - i * .006, b(EarL=1), RUST if i == 0 else GOLD, SUN, ridge=-.16, split=.72, bend=.12, at=.4)
E = V((.0350, .3585, .2225)); nE = V((.86, .16, .48)).normalized(); uE = (V((0, 1, 0)) - nE * nE.y).normalized(); sE = uE.cross(nE)
SK = BVHTree.FromPolygons(M.v[:SKN[0]], [f[0] for f in M.f[:SKN[1]]])
def eye(x, y, up=0):   # one low lens laid on the skull itself, so no ring floats off it or sinks into it (AS3-R25)
    p = E + sE * x + uE * y; q, *_ = SK.ray_cast(p + nE * .05, -nE); q = q or p; return q + nE * (.0027 + .0030 * max(0, 1 - (x * x + y * y) / .0165 ** 2) + up)


RG = [[eye(math.cos(i / 14 * math.tau) * 1.10 * r, math.sin(i / 14 * math.tau) * .94 * r) for i in range(14)] for r in (.0075, .0118, .0160)]; RG = [[M.vert(p, Hd) for p in x] for x in RG]; c0 = M.vert(eye(0, 0), Hd)
for i in range(14):
    k = (i + 1) % 14; M.tri(c0, RG[0][i], RG[0][k], lin('#060410'), jitter=0)
    for x, y, c in ((RG[0], RG[1], lin('#58230f')), (RG[1], RG[2], INK)): M.tri(x[i], y[i], y[k], c, jitter=0); M.tri(x[i], y[k], x[k], c, jitter=0)
for x, y, r in ((.0035, .0055, .0036), (-.004, -.004, .0018)): M.flake([eye(x, y + r, .0012), eye(x + r, y, .0012), eye(x, y - r, .0012), eye(x - r, y, .0012)], Hd, lin('#ffffff'), jitter=0)
for i in range(3): M.blade((.013, .3305 - i * .003, .272), (.9, .12 - i * .16, -.42), (0, 1, .1), .050, .0022, Hd, CREAM, CREAM, ridge=.5, at=.2)


def leg(p, n, u, a): return mix(mix(GOLD, SUN, max(0, n.z) * .5), DARK, smooth(.085, .03, p.y))


A_, F_, H_, T_, S_, P_ = b(ArmL=1), b(ForeL=1), b(HandL=1), b(ThighL=1), b(ShinL=1), b(FootL=1)
M.loft([((.034, .245, .100), .022, .034, b(Chest=.7, ArmL=.3)), ((.044, .200, .096), .020, .027, A_), ((.046, .134, .067), .0130, .0155, b(ArmL=.5, ForeL=.5)), ((.045, .076, .083), .0095, .0105, F_),
        ((.044, .029, .100), .0105, .0110, b(ForeL=.5, HandL=.5)), ((.044, .0125, .110), .0135, .0110, H_), ((.044, .010, .124), .0120, .0080, H_)], sides=6, sub=2, paint=leg)
M.loft([((.030, .262, -.130), .024, .036, b(Hips=.7, ThighL=.3)), ((.046, .215, -.118), .027, .043, T_), ((.056, .140, -.080), .0165, .0200, b(ThighL=.5, ShinL=.5)), ((.054, .105, -.126), .0105, .0125, S_),
        ((.052, .078, -.168), .0100, .0110, b(ShinL=.5, FootL=.5)), ((.051, .040, -.152), .0095, .0100, P_), ((.050, .013, -.132), .0140, .0105, P_), ((.050, .010, -.112), .0125, .0080, P_)], sides=6, sub=2, paint=leg)
for x, z, w in ((.044, .118, H_), (.050, -.118, P_)):   # three toes to a foot
    for k in (-1, 0, 1): M.loft([((x + k * .0070, .0085, z), .0050, .0060, w), ((x + k * .0100, .0080, z + .017 + (k == 0) * .003), .0056, .0068, w), ((x + k * .0112, .0045, z + .028 + (k == 0) * .003), .0022, .0030, w)], sides=5, sub=1, turn=0, paint=lambda p, n, u, a, k=k: mix(DARK, RUST, .10 + .22 * (k == 0) + .25 * max(0, n.y)))
for i in range(3): M.blade((.058, .205 - i * .022, -.120 + i * .008), (.10, -1, -.35), (1, .1, 0), .06, .030, T_, GOLD, SUN, ridge=.12, split=.8)
M.mirror(m0)
arm = armature(rig, 'GroundAnimalRig'); ob = mesh(M, 'GroundAnimal', [material('GroundAnimal')], rig); bind(ob, arm)


def feet(p, fr=None, hd=None):
    """front and hind paws reach for places: ((z, y, tip) left, (...) right) from where they rest"""
    fr = fr or ((0, 0, 0),) * 2; hd = hd or ((0, 0, 0),) * 2
    for i, s in enumerate('LR'):
        for (z, y, a), names, bend, (py, pz), (ay, az) in ((fr[i], ('Arm', 'Fore', 'Hand'), -1, (.003, .147), (.026, .100)), (hd[i], ('Thigh', 'Shin', 'Foot'), 1, (.003, -.089), (.078, -.170))):
            c, k = math.cos(math.radians(a)), math.sin(math.radians(a)); vy, vz = ay - py, az - pz             # wrist and heel lift about the toes' tips, so nothing dips under the ground
            rig.leg(p, *[x + s for x in names], (0, py + y + vy * c - vz * k, pz + z + vy * k + vz * c), bend, a)
    return p


def tl(p, *r):
    for i, x in enumerate(r): p[f'Tail{i + 1}'] = x


def idle(t):
    """six seconds: it noses the air, looks hard to its left, forgets why, flicks an ear; the tail goes on thinking"""
    w = math.tau / 6; br = math.sin(w * 3 * t); sh = keys(t, (0, 0), (.5, 1), (2.5, 1), (3.3, -1), (4.7, -1), (5.6, 0), (6, 0));   # sh: its weight, on the left feet and then the right
    y = keys(t, (0, 0), (1.2, 0), (1.34, 46, 'o'), (2.6, 46), (2.74, 20, 'o'), (3.2, 20), (3.4, -14), (4.6, -14), (4.85, 0), (6, 0)); up = keys(t, (0, 0), (1.2, 0), (1.45, 1), (2.6, 1), (3.1, 0), (6, 0))
    sn = math.sin(t * 34) * keys(t, (0, 0), (3.5, 0), (3.6, 1), (4.3, 1), (4.5, 0), (6, 0)); fl = keys(t, (0, 0), (5.0, 0), (5.07, 1), (5.17, .1), (5.24, 1), (5.4, 0), (6, 0))
    p = {'Root': (0, 0, 0), 'Hips': (0, 0, sh * 1.2, sh * .0075, br * .0014 - .004 - abs(sh) * .002, up * .006), 'Chest': (br * .7 - up * 4, 0, -sh * 2.4), 'Neck': (-up * 9, y * .28, 0), 'Head': (up * 4 + sn * 2 - 3, y * .62, -y * .16), 'EarL': (fl * 26 - up * 8, 0, -fl * 18), 'EarR': (-up * 8, 0, 0)}
    for q in 'LR': p['Thigh' + q] = (0, 0, -sh * 3.2); p['Arm' + q] = (0, 0, -sh * 1.2)
    s = lambda k: math.sin(w * 2 * t - k * .8); tl(p, (s(0) * 3, s(0) * 9, 0), (s(1) * 4, s(1) * 9, 0), (s(2) * 5, s(2) * 10, 0), (s(3) * 6, s(3) * 12, 0), (s(4) * 8, s(4) * 14, 0)); return feet(p)


HT, SPEED = .5, 1.6
def hop(t):
    """a bound: both hind feet, a stretch, both hands, a gather. In place; it covers 0.8 m each time"""
    def step(ph, lift, tip0, tip1, duty=.25):
        ph %= 1; reach = SPEED * HT * duty / 2
        if ph < duty: k = ph / duty; return (reach * (1 - 2 * k), 0, tip1 * max(0, k - .5) * 2)
        k = (ph - duty) / (1 - duty); return (-reach + 2 * reach * (k * k * (3 - 2 * k)), lift * math.sin(math.pi * k) ** .8, tip1 * (1 - k) ** 2 + tip0 * math.sin(math.pi * k))
    f = t / HT; w = f * math.tau; s = math.sin; hd = (step(f, .052, 20, 42), step(f - .05, .052, 20, 42)); fr = (step(f - .53, .080, 40, 30, .23), step(f - .47, .080, 40, 30, .23))
    p = {'Root': (0, 0, 0), 'Hips': (s(w - 1.0) * 9.5, 0, 0, 0, -.019 + .018 * (1 - math.cos(2 * (w - .80))), 0), 'Chest': (-s(w - 1.6) * 9.5, 0, 0), 'Neck': (s(w - 1.2) * 9 + 6, 0, 0), 'Head': (-s(w - 1.4) * 8 - 2, 0, 0), 'EarL': (-s(w - 2) * 14 - 12, 0, 0), 'EarR': (-s(w - 2.2) * 14 - 12, 0, 0)}
    tl(p, *[(s(w - .9 - i * .75) * (10 + i * 3) + [-18, -14, -10, -4, 0][i], 0, 0) for i in range(5)]); return feet(p, fr, hd)


def startle(t):
    """straight up off all four, comes down flat, stares, and lets it go"""
    a = keys(t, (0, 0), (.07, -.035, 'o'), (.22, .15, 'o'), (.40, 0, 'i'), (.46, -.075, 'o'), (1.15, -.065), (1.55, 0), (1.8, 0)); air = max(0, a); sp = keys(t, (0, 0), (.08, 0), (.18, 1, 'o'), (.34, .8), (.44, 0), (1.8, 0))
    fz = keys(t, (0, 0), (.1, 1, 'o'), (1.15, 1), (1.55, 0), (1.8, 0)); sh = math.sin(t * 70) * keys(t, (0, 0), (.5, 0), (.55, 1), (1.1, .6), (1.3, 0), (1.8, 0))
    p = {'Root': (0, 0, 0), 'Hips': (sp * -9, sh * .8, 0, 0, a, -.012 * fz), 'Chest': (-sp * 10 + fz * 3, 0, 0), 'Neck': (-fz * 6 + sp * 12, 0, 0), 'Head': (fz * 3 - sp * 8, sh * 1.5, 0), 'EarL': (fz * 34, 0, -fz * 16), 'EarR': (fz * 34, 0, fz * 16)}
    tl(p, (-fz * 24 + sp * 20, sh * 3, 0), (-fz * 26, sh * 3, 0), (-fz * 22, 0, 0), (-fz * 14, sh * 5, 0), (fz * 10, 0, 0)); g = lambda z, tip: (z * sp, air * 1.05 - .02 * sp * (air > .02), tip * sp)
    return feet(p, (g(.075, 25), g(.055, 35)), (g(-.05, 40), g(-.07, 45)))


clip(arm, rig, 'Idle', 6, idle, True); clip(arm, rig, 'Hop', HT, hop, True); clip(arm, rig, 'Startle', 1.8, startle)
export(OUT, anim=True, skin=True)
