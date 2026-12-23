"""AS2: the door of the way (public/props/way/way-door.glb).

A ring of folded stone with a gold lip, and in it two leaves like the two halves of a bud: each is one pleated fan of
grown shell, coral at the foot and sea-green at the head, its ribs gold. They meet along a curved seam of light. High on the seam a
dark latch lies across them with its tip turned up: a perch. At the foot the two leaves lift off the sill and leave a
hole that something tiny can use.
The latch turns on the frame, so it stays behind when the leaves go.
It opens by curling: each leaf turns about its own jamb and rolls back on itself (shape key `furl`), away from whoever stands before it.
Front (the player's side) is +z. L is on the left as you face it (-x).
usage: blender -b -t 4 --factory-startup --python build_way_door.py -- [quick]
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from way_lib import *

fresh("Prop_way_door")
STONE, STONE2, STONE3 = srgb("#f1cdb6"), srgb("#e2ab98"), srgb("#c9a3bd")
GOLD, GOLD_HI, GOLD_LO = srgb("#f0ae48"), srgb("#ffd683"), srgb("#b97a3a")
DARK, DARK2 = srgb("#5a2a3a"), srgb("#8a4038")
A, C, HB = .74, 1.02, 1.40                      # the opening: half width, centre height, half height
half = lambda y: A * np.sqrt(np.clip(1 - ((np.asarray(y, float) - C) / HB) ** 2, 0, 1))
TOP = C + HB
F = []

# ── the ring: folded stone, thick at the foot like a bell's lip, swept to a point high on the left ──
t0 = math.degrees(math.asin(-C / HB)); secs = []
ST = [(t0, .60, .34), (-18, .46, .30), (6, .40, .27), (26, .54, .28), (44, .60, .24), (62, .56, .24), (80, .30, .22), (97, .34, .24), (113, .44, .22), (128, .74, .15), (141, .44, .23), (160, .36, .27), (183, .47, .27), (200, .44, .31), (180 - t0, .64, .35)]
for th, o, d in ST:
    a = math.radians(th); n_ = np.array([math.cos(a) / A, math.sin(a) / HB]); n_ /= np.linalg.norm(n_); c = np.array([A * math.cos(a), C + HB * math.sin(a)])
    sec = []
    for r_, z in ((.045, d * .66), (o * .42, d), (o, d * .42), (o * .92, -d * .5), (o * .4, -d), (.045, -d * .66)):
        q = c + n_ * r_
        if th in (t0, 180 - t0): q = np.array([c[0] + math.copysign(r_, math.cos(a)), 0.])
        sec.append((q[0], q[1], z))
    secs.append(sec)
F.append(fold(secs, .013, [(STONE, .6), (STONE2, .24), (STONE3, .16)], 12, jitter=.08))

# ── the shoulders: the same stone running down into the paving either side, so that the way is shut from wall to wall ──
def shoulder(s, H):
    rr = []
    for x, top, d, y0 in ((.80, H, .26, 0), (1.06, H * .86, .33, 0), (1.27, H * .60, .27, 0), (1.44, H * .34, .20, 0), (1.56, H * .10, .10, 0)):
        rr.append([(s * x, 0, d), (s * (x - .03), top * .55, d * .8), (s * (x - .05), top, d * .1), (s * (x - .03), top * .6, -d * .8), (s * x, 0, -d)])
    return fold(rr, .013, [(STONE, .5), (STONE2, .3), (STONE3, .2)], 30 + s)
F += [shoulder(-1, 1.32), shoulder(1, 1.62)]
F.append(plate([(-1.18, .30, 0), (-.7, .40, .02), (.0, .43, .035), (.75, .39, .02), (1.2, .27, 0), (1.12, -.24, 0), (.3, -.38, .02), (-.5, -.36, .02), (-1.1, -.26, 0)], [(-.4, .04, .05), (.45, .02, .05)], back=.06, bevel=.012, tone=STONE2, jitter=.1, seed=4))
F[-1].move(lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1) * np.array([1, 1, -1]) if False else np.stack([v[:, 0], v[:, 2], v[:, 1]], 1)); F[-1].f = [tuple(reversed(q)) for q in F[-1].f]

# ── the gold lip of the opening ──
lip = []
for th in np.linspace(t0, 180 - t0, 44):
    a = math.radians(th); n_ = np.array([math.cos(a) / A, math.sin(a) / HB]); n_ /= np.linalg.norm(n_); c = np.array([A * math.cos(a), C + HB * math.sin(a)]); k = 1 + .35 * math.exp(-((th - t0) / 14) ** 2) + .35 * math.exp(-((th - 180 + t0) / 14) ** 2)
    lip.append([(*(c + n_ * r_ * k), z) for r_, z in ((-.012, .17), (.028, .235), (.075, .20), (.075, -.20), (.028, -.235), (-.012, -.17))])
F.append(fold(lip, .006, [(GOLD, .8), (GOLD_HI, .2)], 3, jitter=.05))

# ── what grows on it ──
ON = surface(F)
F += spray([(.62, 2.50, .20), (.92, 2.28, .24), (1.10, 1.92, .25), (1.16, 1.50, .28), (1.24, 1.10, .34)], 126, .115, .28, 5, .11, on=ON)
F += spray([(.30, 2.66, .16), (.58, 2.60, .22), (.85, 2.44, .28)], 49, .10, .22, 6, .10, on=ON)
F += spray([(-1.40, .05, .22), (-1.22, .35, .33), (-1.30, .70, .28)], 49, .13, .70, 8, .13, on=ON)
F += spray([(1.52, .04, .16), (1.42, .30, .28)], 28, .13, .7, 9, .13, on=ON)
F += spray([(-1.0, 2.52, .05), (-1.18, 2.30, -.14), (-1.22, 1.95, -.20)], 56, .11, .3, 10, .09, fwd=-1., on=ON, taper=True)
F += spray([(-.78, 2.62, -.08), (-.98, 2.50, -.16), (-1.14, 2.30, -.20)], 84, .115, .22, 14, .10, fwd=-1., on=ON, taper=True)   # a clump on the far corner (AS2-R18)
frame = build("Frame", F)

# ── the leaves ──
seam_x = lambda y: .115 * np.sin(2 * np.pi * np.asarray(y, float) / TOP * .92 + .55) * np.clip((TOP - np.asarray(y, float)) / .35, 0, 1)
NV, NU = 27, 12                                 # pleats, steps along each
GRAD = [(0, srgb("#c22f45")), (.22, srgb("#ea5b48")), (.42, srgb("#f39a78")), (.60, srgb("#c99bd0")), (.80, srgb("#6fc3cf")), (1, srgb("#3fae9f"))]
def grad(t):
    t = min(max(t, 0), 1)
    for (a, ca), (b, cb) in zip(GRAD, GRAD[1:]):
        if t <= b: w = (t - a) / (b - a); return np.array(ca) * (1 - w) + np.array(cb) * w
    return np.array(GRAD[-1][1])
def leafmesh(s):
    v = np.linspace(0, 1, NV); u = np.linspace(0, 1, NU); g = np.zeros((NV, NU, 3)); r_ = random.Random(7 + s)
    for i in range(NV):
        yr = .045 + (TOP - .06) * v[i] ** 1.55; ys = .165 + (TOP - .18) * v[i] ** .80
        for j in range(NU):
            y = yr + (ys - yr) * u[j] + .16 * math.sin(math.pi * u[j]) * (1 - v[i]) * v[i] * 2.2 - .05 * math.sin(math.pi * u[j]) * (1 - v[i])
            y = min(y, TOP - .012); xj = s * (float(half(y)) + .012); xs = float(seam_x(y)) + s * .009
            ple = (1 if i % 2 else -1) * .022 * math.sin(math.pi * min(1, .12 + u[j] * .95)) ** .7
            g[i, j] = (xj + (xs - xj) * u[j], y, .035 + .055 * math.sin(math.pi * u[j]) + ple)
    n = NV * NU; fr = g.reshape(-1, 3); bk = fr * np.array([1, 1, 1]) - np.array([0, 0, .055]); V = np.concatenate([fr, bk]); f, t = [], []
    for i in range(NV - 1):
        for j in range(NU - 1):
            q = (i * NU + j, i * NU + j + 1, (i + 1) * NU + j + 1, (i + 1) * NU + j)
            if s > 0: q = tuple(reversed(q))
            y = g[i, j, 1] / TOP; c = grad(y * .80 + .24 * u[j] + (.05 if i % 2 else -.05)) * r_.uniform(.90, 1.08) * (1.10 if i % 2 else .90)
            f.append(q); t.append(tuple(c)); f.append(tuple(k + n for k in reversed(q))); t.append(tuple(c * .92))
    ring = [i * NU for i in range(NV)] + [(NV - 1) * NU + j for j in range(1, NU)] + [i * NU + NU - 1 for i in range(NV - 2, -1, -1)] + [j for j in range(NU - 2, 0, -1)]
    for a, b in zip(ring, ring[1:] + ring[:1]): q = (a, b, b + n, a + n); f.append(q if s < 0 else tuple(reversed(q))); t.append(GOLD)
    P = [Piece(V, f, t)]
    for i in range(1, NV - 1, 2):                # gold ribs along the ridges, both sides
        w = .5 + .5 * math.sin(math.pi * i / NV); rad = np.interp(u, [0, .3, 1], [.011, .009, .0045]) * (.75 + .45 * w)
        P.append(tube(g[i] + np.array([0, 0, .003]), rad, GOLD_HI if i % 4 == 1 else GOLD, seg=5)); P.append(tube(g[i - 1] - np.array([0, 0, .058]), rad, GOLD, seg=5))
    e = g[:, -1] - np.array([0, 0, .0275]); P.append(tube(e, [.024] * (NV - 1) + [.012], GOLD_HI, seg=8, flat=1.75, up=(0, 0, 1)))
    if s > 0:                                    # the keep the latch drops into
        yk = 1.80; xk = .235; P.append(fold([[(xk + dx, yk - .12 + dy, .09), (xk + dx, yk - .10 + dy, .235), (xk + dx + .008, yk + .035 + dy, .262), (xk + dx + .008, yk + .035 + dy, .238), (xk + dx, yk - .062 + dy, .200), (xk + dx, yk + .02 + dy, .09)] for dx, dy in ((-.03, 0), (.045, .01))], .005, [(GOLD, 1)], 2))
    x0 = s * A; kap = math.radians(100) / .80
    for p in P:
        q = p.v.copy(); d = np.abs(q[:, 0] - x0); z = q[:, 2]; b = kap * d; q[:, 0] = x0 - s * (np.sin(b) / kap - 0) + s * 0; off = z
        q[:, 0] = x0 - s * (np.sin(b) / kap + off * np.sin(b)); q[:, 2] = -(1 - np.cos(b)) / kap + off * np.cos(b); p.keys["furl"] = q
    return P
leaves = [build("LeafL", leafmesh(-1), pivot=(-A, 0, 0), keys=["furl"]), build("LeafR", leafmesh(1), pivot=(A, 0, 0), keys=["furl"])]

# ── the latch: one dark stroke from the gold lip across both leaves; its tip is a perch, its pivot is on the frame ──
PV = (-.660, 1.74, .275)
low = [(-.735, 1.715, .24), (-.66, 1.675, .27), (-.40, 1.705, .26), (-.06, 1.755, .235), (.20, 1.775, .215), (.37, 1.815, .20), (.55, 1.965, .185)]
high = [(.36, 1.885, .195), (.20, 1.840, .205), (-.06, 1.832, .225), (-.40, 1.795, .25), (-.64, 1.805, .26), (-.735, 1.775, .24)]
LT = [plate(low + high, [(-.64, 1.74, .315), (-.40, 1.75, .305), (-.06, 1.795, .28), (.20, 1.808, .255), (.37, 1.85, .23)], back=.05, bevel=.006, tone=DARK, jitter=.2, seed=3, extra=[(13, 14), (14, 15), (15, 16), (16, 17), (17, 6)], local=True)]
LT.append(ball((PV[0], PV[1], .31), (.046, .046, .032), GOLD_HI, 14, 8, local=True))
CH = []; TOPP = (.05, 1.772, .235)               # the charms hang from one ring and are a node of their own, so they can stay upright
for k, (x, y) in enumerate(((.02, 1.77), (.08, 1.775))): CH.append(tube([TOPP, (x + .005, y - .05 - .03 * k, .24), (x - .004, y - .10 - .06 * k, .24)], [.005, .004, .003], GOLD, seg=4)); CH.append(leaf((x - .004, y - .09 - .06 * k, .242), .085, (0, -1, .05), (0, 0, 1), GOLD_HI if k else srgb("#e8483a")))
latch = build("Latch", LT, pivot=PV); charms = build("Charms", CH, pivot=TOPP)

# ── the seam's light ──
ys = np.linspace(.17, TOP - .02, 30); sp = [(float(seam_x(y)), y, .016) for y in ys]
seam = build("Seam", [tube(sp, np.interp(np.linspace(0, 1, 30), [0, .06, .9, 1], [.005, .017, .017, .005]), (1, 1, 1), seg=8, flat=4.4, up=(0, 0, 1))])

uv_all([frame] + leaves + [latch, charms], margin=.003)
stone = paint_mat(scale=.95, edge=.026, edge_tint="#ffeccf", patch="#f0a070", patch_k=.45, cool_k=.22, dab=.10, ao=.40, ao_k=.8, fleck=.5)
shell = paint_mat(scale=2.0, edge=.008, edge_tint="#fff0c8", patch="#ffc890", patch_k=.22, cool_k=.05, dab=.09, ao=.14, ao_k=.6, fleck=.12)
img = bake([([frame], stone), (leaves + [latch, charms], shell)], "way-door-paint", 2048)
dress([frame], flat_mat("DoorStone", img)); dress(leaves + [latch, charms], flat_mat("DoorLeaf", img)); dress([seam], flat_mat("DoorSeam", color=srgb("#0e2a2e"), emit=srgb("#5ff2de"), strength=1.5))
charms.parent = latch; charms.location = to_b(np.array(TOPP) - np.array(PV))[0]
export("way-door.glb", draco=False, morphs=True)
