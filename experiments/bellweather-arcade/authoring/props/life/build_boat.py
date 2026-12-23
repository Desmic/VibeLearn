"""(task AS3) The boat of the quiet pool: a folded shell with a kite for a sail and a lamp at the prow. Origin on the waterline."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
OUT = sys.argv[sys.argv.index('--') + 1]
SHELL, WARM, LILAC, CORAL, RED, TEAL, DEEP, GOLD, BRASS, INK = [lin(x) for x in ('#fff3e2', '#ffd9b0', '#a896d6', '#f4644a', '#c93438', '#3fc3bd', '#17506f', '#ffc04a', '#b06a2a', '#2a2150')]
clear(); M = Model(jitter=.05, tile=.42); W = {}; LEN = 1.56


def st(s):
    """station s, 0 the stern to 1 the prow: z, half beam, sheer (rail height), keel depth"""
    z = (s - .47) * LEN; b = .285 * max(0, math.sin(math.pi * (.06 + .94 * s) ** .92)) ** .72 * (1 - .15 * s)
    sheer = .150 + 1.38 * max(0, s - .52) ** 2 + .22 * max(0, .25 - s); keel = -.085 + 2.08 * max(0, s - .70) ** 1.7 + 1.04 * max(0, .20 - s) ** 1.4
    return z, max(b, .002), sheer, min(keel, sheer - .012)


N, K = 22, 5
def hull(s, k, out=0):
    """a point on the shell: k 0 at the keel to 1 at the rail"""
    z, b, top, bot = st(s); a = k ** .82; x = b * math.sin(a * math.pi / 2) ** .8
    return V((x + out * (k > 0), bot + (top - bot) * max(0, 1 - math.cos(a * math.pi / 2)) ** .95, z + max(0, s - .8) * k * .16))


def quad(P, col, uv=.42):
    q = [M.vert(p) for p in P]; t = [(p.z / uv, (p.y + abs(p.x) * .7) / uv) for p in P]; c = col if isinstance(col, (list, tuple)) else [col] * 4   # the strokes run the boat's length
    M.tri(q[0], q[1], q[2], [c[0], c[1], c[2]], [t[0], t[1], t[2]]); M.tri(q[0], q[2], q[3], [c[0], c[2], c[3]], [t[0], t[2], t[3]])


m0 = M.mark()
for k in range(K):   # five long petals a side, each lapping the one below
    for i in range(N):
        s0, s1 = i / N, (i + 1) / N; a, b_ = k / K, (k + 1) / K; lap = .011 if k else 0; taper = lambda s: lap * min(1, (1 - s) * 7)
        P = [hull(s0, a, taper(s0)), hull(s1, a, taper(s1)), hull(s1, b_, .002), hull(s0, b_, .002)]
        if k < K - 1: c = mix(LILAC, SHELL, .20 + k * .22); lo, hi = mix(c, LILAC, .45), mix(c, WARM, .45)
        else: lo, hi = RED, mix(CORAL, GOLD, .25 * i / N)
        quad(P, [lo, lo, hi, hi])
        if k: quad([hull(s0, a, .002), hull(s1, a, .002), P[1], P[0]], mix(LILAC, INK, .4))
ins = lambda s, q: V((hull(s, q).x * .93, hull(s, q).y + .016, hull(s, q).z))
for i in range(N):   # inside: deep water colour, going to light at the rail
    s0, s1 = i / N, (i + 1) / N
    for k in range(3):
        a, b_ = .06 + k * .3133, .06 + (k + 1) * .3133; ca, cb = mix(DEEP, TEAL, a * .7), mix(DEEP, TEAL, b_ * .7); quad([ins(s0, a), ins(s0, b_), ins(s1, b_), ins(s1, a)], [ca, cb, cb, ca])
rail = lambda s: hull(s, 1, .006) + V((0, .004, 0))
gold = lambda p, n, u, a: mix(BRASS, GOLD, .45 + n.y * .5 + n.x * .15)
M.loft([(rail(i / 14), .0125, .0125, W) for i in range(15)], sides=5, sub=1, paint=gold, side=(0, 1, 0))
for s in (.16, .30, .44, .58, .72):   # ribs of gold, thin as a leaf's
    M.loft([(V((hull(s, q).x * .915, hull(s, q).y + .022, hull(s, q).z)), .006, .008, W) for q in (.04, .25, .5, .75, .985)], sides=4, sub=1, paint=gold, side=(0, 0, 1))
M.mirror(m0)
# the floor, a cushion to lie on and a folded cloth somebody left
FLOOR = .046   # above the waterline, so the pool's flat water does not show inside
for i in range(0, 19):
    h = lambda s: (next((hull(s, q / 40).x * .95 for q in range(41) if ins(s, q / 40).y >= FLOOR), .001), st(s)[0]); (x0, z0), (x1, z1) = h(i / N), h((i + 1) / N)
    quad([V((-x0, FLOOR, z0)), V((-x1, FLOOR, z1)), V((x1, FLOOR, z1)), V((x0, FLOOR, z0))], mix(DEEP, INK, .30) if i % 2 else mix(DEEP, TEAL, .22))
M.loft([((0, .060, -.46), .10, .022, W), ((0, .068, -.40), .155, .034, W), ((0, .068, -.22), .175, .034, W), ((0, .062, -.16), .155, .024, W)], sides=8, sub=2, paint=lambda p, n, u, a: mix(RED, CORAL, .4 + n.y * .6))
for j in range(3):
    M.loft([((-.12, .104 + j * .017, -.33 + j * .004), .055, .010, W), ((.0, .110 + j * .017, -.335), .060, .012, W), ((.12, .104 + j * .017, -.33 - j * .004), .055, .010, W)], sides=6, sub=2, side=(0, 0, 1),
           paint=lambda p, n, u, a, j=j: mix([TEAL, SHELL, TEAL][j], LILAC, .3 - n.y * .3))
# the mast bends like a stem, and the sail hangs from it as a kite does: gold ribs, a skin of three colours
ma = [V(p) for p in ((0, -.02, .10), (0, .34, .135), (0, .74, .115), (0, 1.08, .02), (0, 1.30, -.13))]
M.loft([(p, r, r, W) for p, r in zip(ma, (.020, .017, .013, .009, .003))], sides=6, sub=3, paint=gold)
boom = [V(p) for p in ((0, .285, .12), (0, .265, -.12), (0, .285, -.36), (0, .345, -.60))]
M.loft([(p, r, r, W) for p, r in zip(boom, (.011, .010, .008, .003))], sides=5, sub=2, paint=gold)
LM, LB = Loft([(p, 1, 1, {}) for p in ma], (1, 0, 0)), Loft([(p, 1, 1, {}) for p in boom], (1, 0, 0))


def sail(u, v):
    """u from the mast to the free edge, v from the boom to the peak; it bellies to its left"""
    m = LM.at(.30 + .70 * v)[0]; f = LB.at(u)[0]; e = V((0, .345, -.60)).lerp(ma[-1], v) + V((0, .02, .16)) * math.sin(math.pi * v) * .9
    p = m.lerp(e, u); p = p.lerp(V((0, f.y, f.z)), (1 - v) ** 6); p.x = .135 * math.sin(math.pi * min(1, u * .9 + .04)) * math.sin(math.pi * min(1, v * .88 + .07)); return p


SU, SV = 8, 20
MINT, STRAW = lin('#c9f0dc'), lin('#ffe9b4')


def panel(u, v):
    """the sail's skin is four sewn pieces between the ribs, each seamed once more down its length, as painting 39's kites are"""
    k = 0 if v < .295 else 1 if v < .575 else 2 if v < .815 else 3; cut = u > (.60, .36, .60, .36)[k]
    return [(TEAL, mix(TEAL, DEEP, .35)), (MINT, mix(MINT, TEAL, .45)), (STRAW, GOLD), (CORAL, RED)][k][cut]
for i in range(SU):
    for j in range(SV):
        P = [sail(i / SU, j / SV), sail((i + 1) / SU, j / SV), sail((i + 1) / SU, (j + 1) / SV), sail(i / SU, (j + 1) / SV)]
        quad(P, panel(i / SU, j / SV), uv=.5)
for v in (.30, .58, .82): M.loft([(sail(u, v) + V((.004, 0, 0)), .0055 - u * .003, .0055 - u * .003, W) for u in (0, .25, .5, .75, 1)], sides=4, sub=1, paint=gold)
M.loft([(sail(1, i / 9), .004, .004, W) for i in range(10)], sides=4, sub=1, paint=gold)
# the prow curls over a small lamp
pr = hull(1, 1); cur = [pr + V(p) for p in ((0, -.03, -.05), (0, .055, .000), (0, .125, .012), (0, .165, -.030), (0, .150, -.075), (0, .122, -.078))]
M.loft([(p, r, r, W) for p, r in zip(cur, (.022, .017, .013, .010, .007, .004))], sides=6, sub=2, paint=gold)
# the stem that closes the two sides at the prow, and the small coral board across the stern
M.loft([(hull(1, k) + V((0, 0, .004)), .013, .013, W) for k in (0, .25, .5, .75, 1)], sides=6, sub=2, paint=gold)
tr = [hull(0, k / 8, .002) for k in range(9)]
for i in range(8):
    mx = lambda p: V((-p.x, p.y, p.z)); quad([tr[i], tr[i + 1], mx(tr[i + 1]), mx(tr[i])], mix(LILAC, SHELL, i / 9) if i < 6 else mix(CORAL, RED, .4))
lamp = cur[-1] + V((0, -.052, 0))
for i in range(6):
    a = i / 6 * math.tau; d = V((math.cos(a), 0, math.sin(a))); M.blade(lamp + V((0, .044, 0)) + d * .004, d * .75 + V((0, -1, 0)), d + V((0, .5, 0)), .055, .034, W, BRASS, GOLD, ridge=.12, bend=-.12)
M.ball(lamp, .021, W, lin('#fff1c4'), n=7, m=5, mat=1, jitter=0)
mesh(M, 'Boat', [material('Boat', tile='strokes-soft'), material('BoatLamp', tex=False, glow=('#ffc766', 1.0))]); export(OUT)
lo = [min(p[i] for p in M.v) for i in range(3)]; hi = [max(p[i] for p in M.v) for i in range(3)]
print('NOTE boat box', [round(x, 3) for x in lo], [round(x, 3) for x in hi], 'lamp', [round(x, 3) for x in lamp])
