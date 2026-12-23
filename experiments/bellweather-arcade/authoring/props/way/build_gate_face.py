"""AS2: the Gate's face (public/props/way/gate-face.glb) and the arch it sits on without its blank plate
(public/props/way/gate-arch-face.glb).

A face made of folded leaves of bellbrass, held in a cowl of the arch's own stone: two heavy brows that sweep up like an
owl's, a long folded nose, cheeks, a jaw, a letterbox mouth, and at the temples three thin leaves that stand like the
pages of a book. The Gate reads. Nothing in it is soft: each leaf moves as a leaf.
L is on the left of the picture as you stand before it (-x), R on the right (+x); so in all three models.
usage: blender -b -t 4 --factory-startup --python build_gate_face.py -- [quick] [arch]
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from way_lib import *

KEYS = ["blink", "open", "smile", "browUp", "browSad", "eyeX", "eyeY", "wide", "round", "closed", "teeth",
        "browL", "browR", "smirk", "narrow", "pages"]
BRASS, BRASS_HI, BRASS_LO, LIP, LIP_HI = srgb("#fbb343"), srgb("#ffd984"), srgb("#c98a40"), srgb("#5e2a35"), srgb("#7d3a3a")
BROW, BROW_HI, BROW_LO = srgb("#6e3238"), srgb("#b8623a"), srgb("#3d2036")
MASK, LIDC = srgb("#dc9a45"), srgb("#eebf72")
INK, THROAT, CREAM = srgb("#3a2844"), srgb("#1d1026"), srgb("#ffeec6")
PAGE2 = srgb("#f7d9a6")
STONE, STONE2, STONE3 = srgb("#ecc9b8"), srgb("#e0ae9f"), srgb("#cfa6b4")
EYE = np.array([.365, 3.165, .345]); RB, RL = .172, .196        # the ball, the lid over it
LEAN = rot("X", 9, (0, 2.45, .3))                                # the whole face leans down to whoever stands under it

fresh("Prop_gate_face")
P = []
SWAP = {"browL": "browR", "browR": "browL", "smirk": "_"}


def both(p, rename=None):
    P.append(p); P.append(p.mirrored(rename)); return p


# ── the sheet: one leaf of brass folded into a face (heights over x, y; the folds are where planes meet) ──
def smax(a, b, k=.024): return .5 * (a + b + np.sqrt((a - b) ** 2 + k * k))
def smin(a, b, k=.03): return .5 * (a + b - np.sqrt((a - b) ** 2 + k * k))
pos_ = lambda q: np.maximum(q, 0)
def brow_y(ax): return 3.385 + .115 * np.exp(-((ax - .47) / .30) ** 2) - .05 * pos_(ax - .7)
def field(x, y):
    ax = np.abs(x)
    z = smin(.50 - .10 * ax, .80 - .72 * ax, .04)
    z = smin(z, .555 - .42 * (y - 3.42) - .10 * ax, .04)
    z = z - .22 * np.exp(-(((ax - .365) / .25) ** 2 + ((y - 3.165) / .165) ** 2) ** 1.4)
    yb = brow_y(ax); br = .635 - .20 * ax - .12 * pos_(ax - .6); z = smax(z, br - .50 * pos_(y - yb) - 2.0 * pos_(yb - y))
    yc = 2.955 + .55 * pos_(ax - .5) ** 1.2 + .06 * pos_(.3 - ax); ch = .60 - .22 * np.abs(ax - .44) - .55 * pos_(ax - .62)
    z = smax(z, ch - 1.7 * pos_(y - yc) - .55 * pos_(yc - y))
    tip = 2.965; nz = .615 + .185 * np.clip((3.42 - y) / (3.42 - tip), 0, 1.05) ** 1.15
    z = smax(z, nz - (2.5 - .9 * np.clip((3.42 - y) / .46, 0, 1)) * ax - 2.6 * pos_(tip - y) - 1.1 * pos_(y - 3.42), .018)
    z = smax(z, .585 - .42 * ax - .62 * np.abs(y - 2.74), .04)
    z = smax(z, .60 - .55 * ax - .85 * pos_(y - 2.44) - 1.0 * pos_(2.44 - y), .03)
    return z


MC, MA, MU, MD = 2.735, .57, .200, .210          # the mouth's own patch: centre, half width, up, down
def g2(x, y, cx, cy, sx, sy): return np.exp(-((np.abs(x) - cx) / sx) ** 2 - ((y - cy) / sy) ** 2)
def browk(x): return np.clip((np.abs(x) - .07) / .95, 0, 1.2)
def lift(x, y):                                  # how much of the brow's move the sheet takes with it
    yb = brow_y(np.abs(x)); return np.where(y > yb - .02, np.exp(-(pos_(y - yb - .03) / .20) ** 2), np.exp(-((yb - .02 - y) / .045) ** 2))
def sad_y(x): return .185 * (1 - 2.5 * np.clip(browk(x), 0, .62))
def one_y(x, side): return np.where(x * side > .02, .07 + .165 * np.exp(-((np.abs(x) - .5) / .3) ** 2), 0)
def moved(x, y, k):
    """how the sheet itself moves for a key"""
    z0 = np.zeros_like(x); jawk = 1 - smooth01(2.58, 2.80, y)
    L = lift(x, y)
    if k == "open": return z0, -.150 * jawk, -.02 * jawk
    if k == "round": return -np.sign(x) * .02 * g2(x, y, .5, 2.8, .25, .3), -.055 * jawk, -.012 * g2(x, y, .5, 2.8, .2, .25)
    if k == "wide": return np.sign(x) * .015 * g2(x, y, .5, 2.85, .2, .2), .016 * jawk + .012 * g2(x, y, .5, 2.9, .25, .15), z0
    if k == "closed": return z0, .012 * jawk, z0
    if k == "teeth": return z0, .012 * jawk, -.02 * jawk
    if k == "smile": g = g2(x, y, .50, 2.93, .22, .16); return np.sign(x) * .01 * g, .060 * g, .035 * g
    if k == "smirk": g = g2(x, y, .50, 2.93, .22, .16) * (x > 0); return .01 * g, .060 * g, .035 * g
    if k == "narrow": g = g2(x, y, .40, 2.97, .28, .10); return z0, .028 * g, .01 * g
    if k == "browUp": return z0, L * .14, L * .015
    if k == "browSad": return z0, L * sad_y(x), L * .01
    if k == "browL": return z0, L * one_y(x, -1), z0
    if k == "browR": return z0, L * one_y(x, 1), z0
    return z0, z0, z0
MOVES = ["open", "round", "wide", "closed", "teeth", "smile", "smirk", "narrow", "browUp", "browSad", "browL", "browR"]

# the folds, by hand: the right half (x, y, z); the two eyes and the mouth are openings cut in the leaf
H = dict(c0=(0, 4.03, .32), c1=(0, 3.64, .50), c2=(0, 3.425, .60), c3=(0, 2.975, .80), c4=(0, 2.905, .655), m0=(0, 2.885, .60), m6=(0, 2.572, .56), c5=(0, 2.44, .635), c6=(0, 2.17, .45),
         b1=(.105, 3.40, .64), b2=(.30, 3.485, .645), b3=(.53, 3.505, .60), b4=(.74, 3.42, .52), b5=(.865, 3.37, .39), f1=(.33, 3.90, .33), f2=(.71, 3.86, .29), f3=(.865, 3.58, .34), f4=(.31, 3.71, .50),
         e1=(.128, 3.13, .50), e2=(.21, 3.295, .565), e3=(.37, 3.365, .575), e4=(.54, 3.325, .53), e5=(.635, 3.18, .45), e6=(.54, 3.035, .505), e7=(.37, 2.985, .55), e8=(.21, 3.03, .53),
         k1=(.16, 2.945, .555), k2=(.42, 2.915, .62), k3=(.63, 2.975, .59), k4=(.755, 3.13, .48), k5=(.85, 3.17, .35), n1=(.07, 3.31, .555), n2=(.092, 3.09, .575), n3=(.128, 2.97, .585), n4=(.06, 2.90, .625),
         m1=(.22, 2.888, .585), m2=(.43, 2.838, .535), m3=(.505, 2.735, .475), m4=(.41, 2.625, .47), m5=(.21, 2.580, .53), j1=(.80, 2.92, .33), j2=(.665, 2.655, .35), j3=(.425, 2.40, .39), j4=(.17, 2.215, .43), q1=(.19, 2.47, .555), h1=(.63, 2.795, .485))
hn = list(H); hi_ = {k: i for i, k in enumerate(hn)}; hp = np.array([H[k] for k in hn])
line = lambda t: [(hi_[a_], hi_[b_]) for a_, b_ in zip(t.split()[:-1], t.split()[1:])]
rim = line("c0 f1 f2 f3 b5 k5 j1 j2 j3 j4 c6"); eyeh = line("e1 e2 e3 e4 e5 e6 e7 e8 e1"); mouthh = line("m0 m1 m2 m3 m4 m5 m6")
folds = line("c0 c1 c2 c3 c4 m0") + line("m6 c5 c6") + line("c2 b1 b2 b3 b4 b5") + line("c1 f4 b3") + line("f4 f1") + line("k1 k2 k3 k4 k5") + line("c2 n1 n2 n3 c3") + line("n3 n4 c4") + line("n3 k1") + line("c5 q1 j3") + line("k3 h1 j2") + line("m3 h1") + line("e5 k4") + line("e5 b4") + line("n2 e1")
_, _, tri, *_ = geometry.delaunay_2d_cdt([Vector(q[:2]) for q in hp], rim + eyeh + mouthh + folds, [], 0, 1e-6)
def inside(pt, poly):
    c = False
    for i in range(len(poly)):
        (x0, y0), (x1, y1) = poly[i - 1], poly[i]
        if (y0 > pt[1]) != (y1 > pt[1]) and pt[0] < (x1 - x0) * (pt[1] - y0) / (y1 - y0) + x0: c = not c
    return c
poly = lambda t: [H[k][:2] for k in t.split()]
whole, eh, mh = poly("c0 f1 f2 f3 b5 k5 j1 j2 j3 j4 c6"), poly("e1 e2 e3 e4 e5 e6 e7 e8"), poly("m0 m1 m2 m3 m4 m5 m6")
bm = bmesh.new(); vr = [bm.verts.new(q) for q in hp]; vl = [v if q[0] == 0 else bm.verts.new((-q[0], q[1], q[2])) for v, q in zip(vr, hp)]
lay = bm.faces.layers.int.new("fac"); ft = {0: BRASS}; r_ = random.Random(4)
def tone_at(x, y):
    if y > 3.5 - .1 * x: return BRASS_HI if x < .22 else BRASS
    if x < .11 and y > 2.93: return BRASS_HI if x < .06 else BRASS
    if y > 2.93 and x > .6: return BRASS_HI
    return BRASS
k_ = 1
for t in tri:
    c = hp[list(t)].mean(0)
    if not inside(c, whole) or inside(c, eh) or inside(c, mh): continue
    a_, b_, c_ = (hp[i] for i in t)
    if (b_[0] - a_[0]) * (c_[1] - a_[1]) - (b_[1] - a_[1]) * (c_[0] - a_[0]) < 0: t = tuple(reversed(t))
    for vs, tt in ((vr, t), (vl, tuple(reversed(t)))):
        q = 1 + r_.uniform(-.09, .07); ft[k_] = tuple(np.array(tone_at(c[0], c[1])) * q); bm.faces.new([vs[i] for i in tt])[lay] = k_; k_ += 1
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
back = {}
for e in [e for e in bm.edges if len(e.link_faces) == 1]:
    f0 = e.link_faces[0]; l0 = next(l for l in f0.loops if l.edge == e); a_, b_ = l0.vert, l0.link_loop_next.vert
    for v in (a_, b_):
        if v not in back:
            hole = min(math.hypot(abs(v.co.x) - .37, v.co.y - 3.17) / .33, math.hypot(v.co.x / .56, (v.co.y - 2.73) / .2)) < 1
            back[v] = bm.verts.new(v.co + (Vector((0, 0, -.07)) if hole else Vector((v.co.x * .01, 0, -.34))))
    nf = bm.faces.new((b_, a_, back[a_], back[b_])); nf[lay] = 0
bmesh.ops.bevel(bm, geom=[e for e in bm.edges if len(e.link_faces) == 2], offset=.0085, segments=2, affect="EDGES", profile=.5, clamp_overlap=True)
bm.faces.index_update(); tl = [ft[f_[lay]] for f_ in bm.faces]
sh = from_bm(bm, tl); V = sh.v
for k in MOVES: sh.keys[k] = V + np.stack(moved(V[:, 0], V[:, 1], k), 1)
P.append(sh); n_sheet = 1

# ── the brows: two folded strokes of dark bronze that leave the face at their ends, swept like the town's roofs ──
def browmove(k):
    def f(v):
        x = v[:, 0]; e = np.clip(1 - (x - .85) / .8, .5, 1)
        v[:, 1] += {"browUp": .15 * e, "browSad": sad_y(np.minimum(x, .85)), "browR": one_y(x, 1), "browL": one_y(x, -1)}[k]; v[:, 2] += {"browUp": .016, "browSad": .012, "browR": .015, "browL": 0}[k]; return v
    return f
bp = plate([(.10, 3.415, .655), (.30, 3.485, .685), (.53, 3.500, .645), (.80, 3.415, .555), (1.03, 3.445, .50), (1.42, 3.74, .46), (1.00, 3.535, .47), (.78, 3.515, .52), (.51, 3.625, .585), (.28, 3.605, .62), (.085, 3.515, .65)],
           [(.17, 3.49, .735), (.34, 3.55, .74), (.55, 3.565, .69), (.79, 3.465, .60), (1.03, 3.49, .54)], back=.10, bevel=.009, tone=BROW, jitter=.22, seed=6, extra=[(10, 11), (11, 12), (12, 13), (13, 14), (14, 15), (15, 5)], local=True)
for k in ("browUp", "browSad", "browL", "browR"): bp.key(k, browmove(k))
bp.away = 1; both(bp, SWAP)

# ── the mouth: one skin from the sheet in over the lips to the throat, so a slot can become any mouth ──
NA = 64
def mouth(W=.33, hu=.010, hl=.022, lift=.022, liftL=0., fwd=0., n=5., lip=.046, tuck=0., drop=0., key=None):
    ph = np.linspace(0, 2 * np.pi, NA, endpoint=False) + np.pi / NA; c, s = np.cos(ph), np.sin(ph); low = s < 0
    e = 2 / n; sx, sy = np.sign(c) * np.abs(c) ** e, np.sign(s) * np.abs(s) ** e
    def ring(off, dz, k=1., on=1.):
        w = W + off * .9; h = np.where(low, hl + off, hu + off); x = w * sx; y = MC + h * sy
        u = np.clip(np.abs(x) / W, 0, 1.15); y = y + k * (lift * u ** 2 + liftL * (x > 0) * u ** 2)
        return np.stack([x, y, (.565 - .34 * x * x - .10 * np.abs(x)) * on + (1 - on) * .5 + dz + k * fwd * (1 - .3 * u) - tuck * low * k], 1)
    outer = np.stack([MA * c, MC + np.where(low, MD, MU) * s, .455 - .40 * (MA * c) ** 2], 1)
    r2 = ring(lip, -.012); out = [outer]
    for t in (.33, .68): q = outer * (1 - t) + r2 * t; q[:, 2] += .03; out.append(q)
    if key:
        for q, w in zip(out, (1., .6, .2)): d = moved(outer[:, 0], outer[:, 1], key); q += np.stack(d, 1) * w
    return np.concatenate(out + [r2, ring(lip * .86, .022), ring(lip * .5, .040), ring(lip * .14, .028), ring(0., -.02), ring(.02, -.12, .8), ring(.02, -.20, .5, .6)])
v0 = mouth(); nr = len(v0) // NA; f = grid_faces(nr, NA, loop=True)
tones = [([MASK, MASK, MASK, LIP, LIP_HI, LIP_HI, INK, THROAT, THROAT])[i // NA] for i in range(len(f))]
f.append(tuple(range((nr - 1) * NA, nr * NA))); tones.append(THROAT)
mo = Piece(v0, f, tones, smooth=True, local=True)
for k, a in dict(open=dict(W=.300, hu=.040, hl=.170, lift=.0, n=3.0), smile=dict(W=.40, hu=.010, hl=.036, lift=.100), wide=dict(W=.42, hu=.034, hl=.050, lift=.026, n=5.), round=dict(W=.140, hu=.090, hl=.105, fwd=.075, n=2.3, lift=0, lip=.052),
                 closed=dict(W=.325, hu=-.010, hl=-.004, lift=.004, lip=.038, fwd=.010), teeth=dict(W=.355, hu=.040, hl=-.022, lift=.006, tuck=.05, lip=.042), smirk=dict(W=.365, lift=.006, liftL=.110, hl=.026)).items():
    mo.keys[k] = mouth(**a, key=k)
for k in ("browUp",): pass
mo.away = 2; P.append(mo)
# the flap of the letterbox: at rest just behind the upper lip; it is what shows for teeth
fl = plate([(-.31, 2.746, .43), (0, 2.740, .50), (.31, 2.746, .43), (.32, 2.86, .41), (-.32, 2.86, .41)], [], back=.03, bevel=.006, tone=CREAM, jitter=.03, seed=2, local=True)
def flap(dy, sx=1., dz=0.): return lambda v: np.stack([v[:, 0] * sx, v[:, 1] + dy, v[:, 2] + dz], 1)
fl.away = 3; fl.move(lambda v: v + np.array([0, .045, 0]))
fl.key("teeth", flap(-.072, 1.05, .01)).key("wide", flap(-.045, 1.25)).key("round", flap(.02, .42, .04)).key("open", flap(-.035, .9)).key("smile", flap(.012, 1.1)); P.append(fl)

# ── the lids ──
def lid(which, eu=30., el=-31., tilt=-3., dx=0.):
    th = np.linspace(-98, 98, 27); p = np.clip(1 - (np.abs(th - dx) / 74) ** 2.2, 0, 1) ** .62
    ee = -3 + (eu + 3) * p + tilt * th / 74 * p if which == "u" else -3 + (el + 3) * p
    far = 112 if which == "u" else -112; rows = []
    for k, r in [(0, RB + .004), (0, RL - .003), (.012, RL + .009), (.05, RL + .009), (.09, RL)] + [(q, RL) for q in (.22, .4, .6, .8, 1.)]:
        e = np.radians(ee + (far - ee) * k); a = np.radians(th); rows.append(np.stack([np.sin(a) * np.cos(e) * r, np.sin(e) * r, np.cos(a) * np.cos(e) * r], 1))
    return np.concatenate(rows) + EYE
for w in "ul":
    g = grid_faces(10, 27, flip=(w == "l"))
    lp = Piece(lid(w), g, [INK] * 26 + ([BROW_LO] * 52 if w == "u" else [BRASS] * 52) + [LIDC] * 26 * 6, smooth=True, local=True)
    for k, a in dict(blink=dict(eu=-15, el=-8), narrow=dict(eu=17, el=-15), smile=dict(eu=30, el=-23), browUp=dict(eu=35, el=-33), browSad=dict(eu=26, tilt=-14), eyeY=dict(eu=38, el=-26), eyeX=dict(dx=7), smirk=dict(el=-24), browR=dict(eu=41), open=dict(eu=29)).items():
        lp.keys[k] = lid(w, **a)
    lp.away = 4 if w == "u" else 5; P.append(lp); m = lp.mirrored(SWAP); m.keys["eyeX"] = lid(w, dx=-7) * np.array([-1, 1, 1.]); P.append(m)

# ── the pages: thin cream leaves standing out from behind each temple, as from a book held open ──
for i, (tip, w, z, zt) in enumerate([((1.10, 4.02), .13, .12, .05), ((1.42, 3.78), .15, .15, .10), ((1.57, 3.40), .155, .18, .20), ((1.49, 3.02), .14, .21, .22), ((1.22, 2.72), .12, .24, .19)]):
    r0 = np.array([.52, 3.22 - i * .05]); t = np.array(tip); d = t - r0; L = np.linalg.norm(d); d /= L; q = np.array([-d[1], d[0]]); a = 11 - i * 5
    at = lambda s, o, zz: (*(r0 + d * L * s + q * o), z + zz + zt * s)
    pg = plate([at(0, -.05, .0), at(.55, -w, .02), at(.88, -w * .75, .015), at(1, -.01, 0), at(.90, w * .62, .02), at(.55, w * .8, .02), at(0, .05, .0)], [at(.55, 0, .055), at(.9, 0, .035)], back=.022, bevel=.005, segs=1, tone=[CREAM, PAGE2][i % 2], jitter=.05, seed=21 + i, extra=[(7, 8), (8, 3)]); pg.page = 1; rp = random.Random(60 + i); marks = []
    for k in range(4):                           # lines of its writing, too small to read
        o_ = w * (-.48 + .30 * k); z_ = lambda s0: .0665 - .045 * abs(o_) / w - .022 * abs(s0 - .55) - .02 * pos_(s0 - .9); e = .90 - .09 * abs(k - 1.4)
        for a0, a1 in ((.40, .40 + rp.uniform(.10, .18)), (.62, .62 + rp.uniform(.06, .13)), (.79, e)):
            if a1 - a0 > .03: marks.append(tube([at(a0, o_, z_(a0)), at((a0 + a1) / 2, o_ + .003, z_((a0 + a1) / 2)), at(a1, o_, z_(a1))], [.0035, .006, .003], srgb("#a06a4a"), seg=3, local=True, cap=False))
    pg = [pg] + marks
    for g_ in pg: g_.key("pages", lambda v, a=a: rot("Z", a, (.45, 3.1, 0))(v) + np.array([.05 * (1 - abs(a) / 14), 0, .03])).key("browUp", lambda v, a=a: rot("Z", a * .2, (.45, 3.1, 0))(v)); both(g_)
P.append(plate([(0, 3.85, .30), (.64, 3.72, .28), (.80, 3.35, .28), (.76, 2.86, .28), (.58, 2.56, .30), (.2, 2.34, .32), (-.2, 2.34, .32), (-.58, 2.56, .30), (-.76, 2.86, .28), (-.80, 3.35, .28), (-.64, 3.72, .28)], [], back=.1, bevel=0, tone=INK, jitter=0, local=True))
for p in P: p.keys.pop("_", None); p.move(LEAN)
face = build("GateFace", P, keys=KEYS)

# ── the cowl: the arch's stone, folded round the face ──
M = []
out = [(-1.22, 3.02, .12), (-1.26, 3.52, .08), (-.92, 3.98, .10), (0, 4.16, .10), (.80, 4.20, .10), (1.42, 4.30, .04), (1.36, 3.60, .10), (1.24, 3.0, .13), (.90, 2.50, .17), (.44, 2.14, .20), (0, 1.99, .22), (-.44, 2.14, .20), (-.88, 2.50, .17)]
n = len(out); inn = [(-.98, 3.20, .20), (-.70, 3.80, .19), (0, 3.95, .19), (.78, 3.92, .19), (1.06, 3.30, .20), (.70, 2.58, .25), (0, 2.20, .28), (-.70, 2.58, .25)]
M.append(plate(out, inn, back=.36, bevel=.018, tone=STONE, jitter=.16, seed=31, spread=.95, extra=[(n + i, n + (i + 1) % 8) for i in range(8)]))
bk = plate([(x * .95, 3.2 + (y - 3.2) * .95, 0) for x, y, z in out], [(0, 3.5, .16), (.8, 3.5, .08), (-.8, 3.5, .08), (0, 2.6, .10)], back=.05, bevel=.015, tone=STONE2, jitter=.12, seed=37); bk.v *= np.array([-1, 1, -1.]); bk.v[:, 2] -= .17; M.append(bk)
# the eave: one long fold of the same stone laid over the brow and swept out to a point on its left (the town's roof line)
ST = [(-1.40, 2.86, .10, .05, .10), (-1.42, 3.46, .17, .10, .30), (-1.02, 4.00, .20, .16, .46), (-.10, 4.24, .20, .20, .56), (.72, 4.30, .19, .20, .54), (1.38, 4.42, .15, .16, .40), (2.12, 4.86, .02, .02, .12)]
rails = []
for i, (x, y, wi, hi, zf) in enumerate(ST):
    p0, p1 = np.array(ST[max(i - 1, 0)][:2]), np.array(ST[min(i + 1, len(ST) - 1)][:2]); d = (p1 - p0) / np.linalg.norm(p1 - p0); nn = np.array([-d[1], d[0]]); c = np.array([x, y])
    if nn @ (c - np.array([0, 3.1])) < 0: nn = -nn
    prof = [(-.55 * wi, zf), (.30 * hi, zf * .62), (hi, .02), (.35 * hi, -.24), (-.6 * wi, -.26), (-.75 * wi, zf * .55)]
    rails.append([(*(c + nn * a_), z_) for a_, z_ in prof])
M.append(fold(rails, .014, [(STONE, .6), (STONE2, .22), (STONE3, .18)], 41))
cowl = build("GateCowl", M)

# ── what lives on it: a nest in the lap of its left brow, and red leaves spilling over the right shoulder ──
N, rn = [], random.Random(8); NC = np.array([.98, 4.53, .06])
for i in range(46):
    a, r, y = rn.uniform(0, 6.283), rn.uniform(.12, .19), rn.uniform(-.05, .05); pts = []
    for k in range(6):
        t = a + k * rn.uniform(.25, .4); q = r + rn.uniform(-.012, .012) + y * .4; pts.append(NC + np.array([math.cos(t) * q, y + rn.uniform(-.015, .015), math.sin(t) * q * .85]))
    N.append(tube(pts, [.004, .008, .009, .009, .007, .003], [srgb("#b98247"), srgb("#d9a866"), srgb("#8a5a34"), srgb("#e6c089")][i % 4], seg=4, smooth=False))
N.append(ball(NC + np.array([0, -.03, 0]), (.15, .05, .13), srgb("#6b4430"), 12, 8))
for q in [(-.05, .025, .03), (.05, .03, .01), (.0, .03, -.05)]: N.append(ball(NC + np.array(q), (.036, .044, .036), srgb("#8fd3cc"), 12, 8))
N += spray([(-.62, 4.36, .12), (-1.0, 4.20, .26), (-1.34, 3.86, .30), (-1.50, 3.44, .26), (-1.47, 3.02, .18), (-1.40, 2.66, .16)], 150, .115, .26, 4, .13)
N += spray([(-1.1, 4.1, .30), (-.75, 4.22, .36), (-.35, 4.28, .36)], 50, .10, .2, 5, .10)
N += spray([(.70, 4.50, .10), (.95, 4.47, .22), (1.24, 4.52, .16)], 34, .085, .45, 6, .07)
grown = build("GateGrown", N)

# ── the eyes ──
def cap(a0, a1, r, tone, seg=32, rows=3):
    v = []
    for i in range(rows):
        a = math.radians(a0 + (a1 - a0) * i / (rows - 1))
        for k in range(seg): t = 2 * math.pi * k / seg; v.append((r * math.sin(a) * math.cos(t), r * math.sin(a) * math.sin(t), r * math.cos(a)))
    f = grid_faces(rows, seg, loop=True, flip=True)
    if a0 == 0: f = [q for q in f if len({v[i] for i in q}) > 2]
    return Piece(v, f, tone, smooth=True)
eyes = []; lights = []
yy, xx = np.mgrid[0:256, 0:256]; ix, iy = (xx + .5) / 128 - 1, (yy + .5) / 128 - 1; rr = np.hypot(ix, iy); an = np.arctan2(iy, ix)
def col3(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
stops, cols = [0, .36, .44, .56, .74, .80, 1.], [col3(h) for h in ("#fff6dc", "#ffd27a", "#d8f0a0", "#6ff5e2", "#1fc9bd", "#128f98", "#1a9fa0")]
rw = rr + .035 * np.sin(an * 9 + 2 * np.sin(an * 3)) * (rr > .34) * (rr < .8); pic = np.stack([np.interp(rw, stops, [c[i] for c in cols]) for i in range(3)] + [np.ones_like(rr)], 2)
gimg = bpy.data.images.new("gate-iris", 256, 256); gimg.pixels.foreach_set(pic.astype(np.float32).ravel()); gimg.pack()
GL = flat_mat("GateGlow", color=srgb("#0e2a2e"), emit=(1, 1, 1), strength=1.15)
_nt = GL.node_tree; _t = _nt.nodes.new("ShaderNodeTexImage"); _t.image = gimg; _nt.links.new(_t.outputs[0], next(q for q in _nt.nodes if q.type == "BSDF_PRINCIPLED").inputs["Emission Color"])
for s, nm in ((-1, "L"), (1, "R")):
    c = LEAN((EYE * np.array([s, 1, 1])).reshape(1, 3))[0]
    B = ball((0, 0, 0), RB, srgb("#1b2440"), 32, 20); B.local = True; B.v = B.v + c
    e = build("GateEye" + nm, [B], pivot=c); eyes.append(e)
    G = [cap(15.5, 34, RB + .0025, (1, 1, 1))]
    g = cap(.01, 4.6, RB + .004, (1, 1, 1), seg=12); g.v = rot("Y", 9, (0, 0, 0))(rot("X", -9, (0, 0, 0))(g.v)); G.append(g)
    for q in G: q.v = q.v + c
    l = build("GateIris" + nm, G, pivot=c)
    uv = l.data.uv_layers.new(name="UVMap"); RI = 2 * RB * math.sin(math.radians(42))
    for lp_ in l.data.loops: q = l.data.vertices[lp_.vertex_index].co; uv.data[lp_.index].uv = (.5 + q.x / RI, .5 + q.z / RI)
    for pl in l.data.polygons[-24:]:
        for li in pl.loop_indices: uv.data[li].uv = (.5, .5)
    l.parent = e; l.location = (0, 0, 0); lights.append(l)

uv_all([face, cowl, grown] + eyes)
brass = paint_mat(scale=1.5, edge=.02, edge_tint="#fff0c2", patch="#ee9a4a", patch_k=.30, cool_k=.05, dab=.10, ao=.26, ao_k=.8, fleck=.18)
stone = paint_mat(scale=.85, edge=.03, edge_tint="#ffe9cd", patch="#f0a070", patch_k=.45, cool_k=.22, dab=.10, ao=.45, ao_k=.8, fleck=.55)
grow = paint_mat(scale=4, edge=0, patch_k=.12, dab=.2, ao=.12, ao_k=.6, fleck=0)
img = bake([([face], brass), ([cowl], stone), ([grown] + eyes, grow)], "gate-face-paint", 2048)
for o in [face]: settle(o)
dress([face], flat_mat("GateFaceBrass", img)); dress([cowl], flat_mat("GateFaceStone", img)); dress([grown], flat_mat("GateGrown", img)); dress(eyes, flat_mat("GateEyeInk", img)); dress(lights, GL)
export("gate-face.glb", draco=False, morphs=True)

if "arch" in argv:
    # the same arch, from its own script, less the blank plate, its frame and the finial that stood on it
    src = open(os.path.join(ROOT, "authoring", "props", "build_gate.py"), encoding="utf-8").read()
    a = src.index("# the crown: a stone frame"); z = src.index("def stone_paint(")
    g = {"OUT": os.path.join(OUT, "gate-arch-face.glb"), "__name__": "gate"}
    body = src[:a] + "\n\n" + src[z:]
    def sub(t, u):
        global body
        assert t in body, t; body = body.replace(t, u)
    sub("    key = i == n // 2\n", "    key = i == n // 2\n    if abs(i - n // 2) <= 2: continue\n")
    sub("    tube(brass, arc, .03, 6)\n", "    for side in (-1, 1): tube(brass, [q for q in arc if q[0] * side > 1.36], .03, 6)\n")
    sub("    tube(glow, line, .014, 5)\n", "    for side in (-1, 1): tube(glow, [q for q in line if q[0] * side > 1.10], .014, 5)\n")
    sub("        a = math.pi * i / n\n        r = bmesh", "        a = math.pi * i / n\n        if abs(math.cos(a)) * (R + .42) < 1.36: continue\n        r = bmesh")
    exec(compile(body, "build_gate.py (AS2 copy)", "exec"), g)
