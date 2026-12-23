"""AS2: the small house by the seal (public/props/way/seal-lodge.glb).

One room under one folded roof of pale shell, its eave swept up to a point over the door like the town's bigger houses
(sheet 58), a tall amber window beside the door, swifts' holes in the wall toward the seal, a low wall of the same stone running
out both ways. Its door is the little sister of the door of the way: two pleated leaves, standing open. The room inside
is real, shallow and warm.
The doorway stands at the origin and faces +z; the middle of the house is 1.1 m behind it. L is on the left as you face it (-x).
It is written here with its point to the right and turned over at the end: beside the seal the roof must be low on the
seal's side (+x), so that it leaves the rings their sky, and sweep up away from it.
usage: blender -b -t 4 --factory-startup --python build_seal_lodge.py -- [quick]
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from way_lib import *

fresh("Prop_seal_lodge")
SHELL, SHELL2, SHELL3 = srgb("#fbe6cc"), srgb("#f3cbb0"), srgb("#d9b3cb")
STONE, STONE2, STONE3 = srgb("#f1cdb6"), srgb("#e2ab98"), srgb("#c9a3bd")
GOLD, GOLD_HI, BRONZE = srgb("#f0ae48"), srgb("#ffd683"), srgb("#8a4f38")
INK = srgb("#33213f")
L = []

# ── the roof: front eave, ridge and back eave at seven stations across the house ──
RS = [(-1.98, (1.98, .22), (2.22, -.65), (1.86, -1.55)), (-1.25, (2.42, .50), (3.22, -.80), (2.12, -2.25)), (-.35, (2.74, .60), (3.95, -.95), (2.30, -2.68)), (.55, (3.00, .74), (4.32, -.82), (2.34, -2.66)),
      (1.25, (3.22, .92), (4.22, -.42), (2.36, -2.22)), (1.72, (3.52, 1.06), (4.14, .10), (2.80, -1.35)), (2.20, (4.06, 1.14), (4.16, .86), (3.94, .62))]
rails = []
for x, (fy, fz), (ry, rz), (by, bz) in RS:
    t = .13 if x < 2 else .03
    rails.append([(x, fy, fz), (x, (fy + ry) / 2 + .13 * (x < 2) + .04 * math.sin(x * 3), (fz + rz) / 2), (x, ry, rz), (x, by, bz), (x, by - t * .9, bz + t * .8), (x, ry - t * 1.9, rz), (x, fy - t, fz - t * .5)])
roof = fold(rails, .018, [(SHELL, .62), (SHELL2, .24), (SHELL3, .14)], 15, jitter=.07, tone_fn=lambda c, b: tuple(np.array(b) * np.array(srgb("#ffc08a")) * 1.05) if False else b)
L.append(roof)
def under(x, z):
    """the height of the roof's underside over (x, z)"""
    X = [r[0] for r in RS]; g = lambda k, j: np.interp(x, X, [r[k][j] for r in RS]); fy, fz, ry, rz, by, bz = g(1, 0), g(1, 1), g(2, 0), g(2, 1), g(3, 0), g(3, 1)
    y = ry + (fy - ry) * (z - rz) / (fz - rz) if z > rz else ry + (by - ry) * (z - rz) / (bz - rz); return float(y) - .20

# ── the walls: one folded band round the room, from one side of the front to the other ──
RINGW = [(-.60, -.02), (-1.12, -.10), (-1.52, -.52), (-1.62, -1.10), (-1.36, -1.78), (-.70, -2.28), (.10, -2.42), (.88, -2.24), (1.38, -1.74), (1.56, -1.10), (1.50, -.52), (1.38, -.20)]
sec = []
for i, (x, z) in enumerate(RINGW):
    c = np.array([-.03, -1.1]); d = np.array([x, z]) - c; d /= np.linalg.norm(d); h = under(x, z) + .10; o = .10 if i % 2 else .02
    p = lambda k, y: (x + d[0] * k, y, z + d[1] * k)
    sec.append([p(.13, 0), p(.03 + o * .3, .42), p(-.02 + o, h * .62), p(-.05, h), p(-.17, h), p(-.17, 0)])
L.append(fold(sec, .016, [(STONE, .55), (STONE2, .25), (SHELL2, .12), (STONE3, .08)], 22, jitter=.08))
# the sill under the tall window
L.append(fold([[(x, 0, z + .13), (x, .50, z + .06), (x, .62, z + .10), (x, .62, z - .14), (x, 0, z - .14)] for x, z in ((.62, -.01), (.95, -.02), (1.28, -.12), (1.46, -.24))], .014, [(STONE, .6), (STONE2, .4)], 5))

# ── the doorway: a gold lip in a folded stone ring, as on the way ──
A, C, HB = .50, .92, 1.16; TOP = C + HB; half = lambda y: A * math.sqrt(max(0, 1 - ((y - C) / HB) ** 2)); t0 = math.degrees(math.asin(-C / HB)); ring, lip = [], []
for i, th in enumerate(np.linspace(t0, 180 - t0, 14)):
    a = math.radians(th); n_ = np.array([math.cos(a) / A, math.sin(a) / HB]); n_ /= np.linalg.norm(n_); c = np.array([A * math.cos(a), C + HB * math.sin(a)]); o = .20 + .05 * (i % 2) + (.10 if i in (0, 13) else 0)
    q = lambda r_: c + n_ * r_ if i not in (0, 13) else np.array([c[0] + math.copysign(r_, c[0]), 0])
    ring.append([(*q(.04), .14), (*q(o * .5), .20), (*q(o), .10), (*q(o), -.14), (*q(.04), -.14)])
for th in np.linspace(t0, 180 - t0, 34):
    a = math.radians(th); n_ = np.array([math.cos(a) / A, math.sin(a) / HB]); n_ /= np.linalg.norm(n_); c = np.array([A * math.cos(a), C + HB * math.sin(a)]); lip.append([(*(c + n_ * r_), z) for r_, z in ((-.010, .13), (.022, .19), (.058, .16), (.058, -.15), (-.010, -.15))])
L += [fold(ring, .011, [(STONE, .6), (SHELL2, .4)], 9), fold(lip, .005, [(GOLD, .8), (GOLD_HI, .2)], 3, jitter=.05)]
# the wall between the ring and the roof
for x0, x1, seed in ((-.66, .60, 2),):
    ys = lambda x: C + HB * math.sqrt(max(0, 1 - (x / (A + .10)) ** 2)) if abs(x) < A + .10 else 1.0
    xs = np.linspace(x0, x1, 9); L.append(fold([[(x, ys(x) + .02, .03), (x, under(x, 0) + .12, .02), (x, under(x, 0) + .12, -.12), (x, ys(x) + .02, -.12)] for x in xs], .008, [(STONE, .7), (SHELL2, .3)], seed))

# ── the tall window: amber glass between bronze ribs, from the sill to the roof ──
G = []; AMB = [srgb(h) for h in ("#ffd277", "#ffbe58", "#ffe3a0", "#f7a548")]
wx = [(.63, .015), (.86, .01), (1.10, -.045), (1.30, -.115), (1.42, -.19)]; r_ = random.Random(3)
for (x, z), (x2, z2) in zip(wx, wx[1:]):
    h, h2 = under(x, z) + .10, under(x2, z2) + .10; ys = [.60, 1.18, 1.80, 2.34, 9]
    for y, y2 in zip(ys, ys[1:]):
        a = (x, min(y, h), z); b = (x2, min(y, h2), z2); c = (x2, min(y2, h2), z2); d = (x, min(y2, h), z)
        if d[1] - a[1] < .02 and c[1] - b[1] < .02: continue
        G.append(Piece([a, b, c, d], [(0, 1, 2, 3)], r_.choice(AMB)))
        if y2 < 9: L.append(tube([(x, y2, z + .012), (x2, y2, z2 + .012)], .012, BRONZE, seg=5))
for x, z in wx: h = under(x, z) + .10; L.append(tube([(x, .60, z + .015), (x + .015, (h + .6) / 2, z + .02), (x, h, z + .015)], [.026, .018, .022], BRONZE, seg=6))
# plants on the sill inside, dark against the light
for x, z, h in ((.74, .035, .42), (1.02, .0, .30), (1.24, -.06, .50)):
    for k in range(9): a = k * 2.4; G.append(leaf((x + math.cos(a) * .05, .66 + h * (k / 9), z + .004), .15, (math.cos(a), .75, .02), (0, .1, 1), srgb(("#7d6a2a", "#9a7a2c", "#5e6a34")[k % 3])))

# ── round windows: one to the east, one at the back, so no side is blind ──
WALL = surface([L[1]])
def seat(cx, y, cz, out, r, ky=1.):
    """where a round thing sits on the folded wall: flat to the stone behind it and just proud of all of it (AS2-R10)"""
    o = Vector(out).normalized(); sd = Vector((0, 1, 0)).cross(o); hits, nn = [], Vector()
    for k in range(25):
        q = 0 if k == 0 else (.55 if k < 9 else 1.05); t = k * 2 * math.pi / (8 if k < 9 else 16); p = Vector((cx, y, cz)) + sd * math.cos(t) * r * q + Vector((0, math.sin(t) * r * q * ky, 0))
        co, n, _, _ = WALL.ray_cast(p + o * .7, -o, 1.6)
        if co is not None: hits.append(co); nn += n
    n = nn.normalized(); c0 = WALL.ray_cast(Vector((cx, y, cz)) + o * .7, -o, 1.6)[0]; h = [(q - c0).dot(n) for q in hits]; top = max(h) + .015
    x = Vector((0, 1, 0)).cross(n).normalized(); m = np.array([x, n.cross(x), n]).T; at = np.array(c0 + n * top); print("NOTE seat", [round(q, 2) for q in at], "wall under it varies by", round(max(h) - min(h), 3))
    return (lambda v: np.asarray(v, float) @ m.T + at), max(h) - min(h) + .06
def ringpts(r, ky=1., z=0., n=18): return [(math.cos(2 * math.pi * k / n) * r, math.sin(2 * math.pi * k / n) * r * ky, z) for k in range(n)]
def collar(w, deep, r, ky, tone):
    v = np.array(ringpts(r, ky, .012) + ringpts(r * 1.04, ky, -deep)); L.append(Piece(w(v), [tuple(reversed(q)) for q in grid_faces(2, 18, loop=True)], tone)); q = L[-1]
    c = q.v.mean(0); f0 = q.f[0]; nrm = np.cross(q.v[f0[1]] - q.v[f0[0]], q.v[f0[2]] - q.v[f0[0]])
    if nrm @ (q.v[list(f0)].mean(0) - c) < 0: q.f = [tuple(reversed(k)) for k in q.f]
def eye(cx, y, cz, r, out):
    w, deep = seat(cx, y, cz, out, r + .05, 1.15); n = 18
    G.append(Piece(w([(0, 0, 0)] + ringpts(r, 1.15)), [(0, k + 1, (k + 1) % n + 1) for k in range(n)], [AMB[k % 3] for k in range(n)]))
    t = tube(ringpts(r + .02, 1.15) + ringpts(r + .02, 1.15)[:1], .038, GOLD, seg=6, cap=False); t.v = w(t.v); L.append(t); collar(w, deep, r + .045, 1.12, STONE2)
    for v0, v1 in (((-r, 0, .01), (r, 0, .01)), ((0, -r * 1.15, .01), (0, r * 1.15, .01))): t = tube([v0, v1], .012, BRONZE, seg=5); t.v = w(t.v); L.append(t)
eye(1.615, 1.55, -.92, .24, (1, 0, .1)); eye(.42, 1.50, -2.445, .24, (.13, 0, -1)); eye(-.86, 1.52, .035, .13, (-.15, 0, 1))

# ── the swifts' holes in the wall toward the seal, each with its nest ──
for y, z, r, seed in ((1.52, -.82, .145, 1), (1.18, -1.30, .13, 2), (1.72, -1.36, .11, 3)):
    w, deep = seat(-1.6, y, z, (-1, 0, .05 if z > -1 else -.12), r + .04); n = 18
    L.append(Piece(w([(0, 0, .004)] + ringpts(r, 1, .006)), [(0, k + 1, (k + 1) % n + 1) for k in range(n)], INK, local=True))
    t = tube(ringpts(r + .012) + ringpts(r + .012)[:1], .032, SHELL2, seg=6, cap=False, smooth=False); t.v = w(t.v); L.append(t); collar(w, deep, r + .035, 1, STONE2); rr = random.Random(seed)
    for k in range(12):
        a = rr.uniform(3.5, 5.9); q = [(math.cos(a + d) * r * rr.uniform(.72, .9), math.sin(a + d) * r * rr.uniform(.62, .88), .02 + rr.uniform(0, .03)) for d in (-.35, 0, .35)]; t = tube(q, [.004, .008, .004], (srgb("#b98247"), srgb("#d9a866"), srgb("#8a5a34"))[k % 3], seg=4, smooth=False); t.v = w(t.v); L.append(t)

# ── the garden wall, low, running on both ways, its top a seat ──
def low(pts, hs, seed):
    return fold([[(x, 0, z + .20), (x, h * .8, z + .13), (x, h, z + .21), (x, h + .05, z), (x, h, z - .21), (x, h * .8, z - .13), (x, 0, z - .20)] for (x, z), h in zip(pts, hs)], .016, [(STONE, .5), (SHELL, .3), (STONE3, .2)], seed)
L += [low([(-1.42, -.75), (-1.80, -.80), (-2.14, -.94), (-2.40, -1.14)], (.74, .66, .50, .22), 41), low([(1.42, -.80), (1.85, -.80), (2.25, -.92), (2.60, -1.14), (2.82, -1.36)], (.72, .68, .62, .50, .24), 42)]
L.append(fold([[(-.72, 0, z), (-.62, h, z), (.62, h, z), (.74, 0, z)] for z, h in ((-.10, .035), (.30, .035), (.52, .02))], .008, [(STONE2, 1)], 4))
# what grows
ON = surface(L)
L += spray([(-1.95, 2.20, .10), (-1.62, 2.36, .36), (-1.25, 2.44, .50), (-1.02, 2.30, .56)], 70, .11, .25, 5, .12, on=ON)
# down the wall by the seal: it starts up in the shade of the eave, thickest there (AS2-R18)
L += spray([(-1.60, under(-1.60, -.44) + .10, -.44), (-1.62, 1.92, -.40), (-1.62, 1.60, -.34), (-1.66, 1.22, -.42), (-1.70, .86, -.36)], 91, .11, .3, 6, .11, on=WALL, taper=True)
L += spray([(-1.58, 2.06, -.60), (-1.62, 1.98, -.42), (-1.58, 1.88, -.24)], 63, .115, .22, 12, .10, on=WALL, taper=True)
L += spray([(-2.3, .30, -1.0), (-2.05, .58, -.82), (-1.70, .72, -.68)], 46, .13, .45, 7, .14, on=ON); L += spray([(2.7, .30, -1.16), (2.3, .66, -.86), (1.75, .74, -.70)], 62, .13, .45, 8, .13, on=ON)
L += spray([(1.56, .02, -.02), (1.34, .28, .10), (1.0, .34, .12)], 44, .13, .7, 9, .13, on=ON); L += spray([(-1.18, .02, .16), (-.98, .30, .14)], 26, .13, .75, 10, .12, on=ON)
L += spray([(1.2, 2.40, -2.3), (.6, 2.44, -2.62), (-.1, 2.40, -2.72), (-.4, 2.0, -2.66)], 60, .11, .3, 11, .12, fwd=-1., on=ON)

# ── the lamp by the door, a drop of light hung from the eave ──
LX = -.98; LY = 2.17
L.append(tube([(LX, 2.60, .44), (LX, 2.46, .46), (LX, LY + .16, .46)], [.016, .008, .007], BRONZE, seg=6))
G.append(Piece(*(lambda b: (np.stack([b.v[:, 0], np.where(b.v[:, 1] > LY, LY + (b.v[:, 1] - LY) * 1.9, b.v[:, 1]), b.v[:, 2]], 1), b.f, b.tone))(ball((LX, LY, .46), .078, srgb("#fff0c0"), 14, 10)), smooth=True))

# ── the room: shallow, warm, lived in ──
W = [srgb(h) for h in ("#d9763a", "#eb9448", "#c25f3a")]
def quad(a, b, c, d, t): G.append(Piece([a, b, c, d], [(0, 1, 2, 3)], t))
rx, zb, ht = .92, -1.55, 2.25
for i in range(5):                               # the back wall in painted bands, brightest at the lamp's height
    y0, y1 = ht * i / 5, ht * (i + 1) / 5; t = [srgb(h) for h in ("#8f4030", "#c8683a", "#f0a04c", "#ffc56a", "#e88f48")][i]
    for k in range(4): x0, x1 = -rx + 2 * rx * k / 4, -rx + 2 * rx * (k + 1) / 4; e = 1 + .10 * math.sin(k * 2.1 + i); quad((x0, y0, zb), (x1, y0, zb), (x1, y1, zb), (x0, y1, zb), tuple(c * e for c in t))
for s in (-1, 1):
    for i in range(4): y0, y1 = ht * i / 4, ht * (i + 1) / 4; t = tuple(c * (.62 + .10 * i) for c in W[1]); q = [(s * rx, y0, zb), (s * rx, y0, -.13), (s * rx, y1, -.13), (s * rx, y1, zb)]; quad(*(q[::-1] if s < 0 else q), t)
quad((-rx, .012, -.10), (rx, .012, -.10), (rx, .012, zb), (-rx, .012, zb), srgb("#a8553a")); quad((-rx, ht, zb), (rx, ht, zb), (rx, ht, -.13), (-rx, ht, -.13), srgb("#8a4436"))
G.append(Piece([(math.cos(2 * math.pi * k / 16) * .52 - .05, .02, -.72 + math.sin(2 * math.pi * k / 16) * .40) for k in range(16)], [tuple(reversed(range(16)))], srgb("#e0523f")))
def block(c, s, t, yaw=0):
    q = plate([(-s[0] / 2, -s[1] / 2, s[2] / 2), (s[0] / 2, -s[1] / 2, s[2] / 2), (s[0] / 2, s[1] / 2, s[2] / 2), (-s[0] / 2, s[1] / 2, s[2] / 2)], [], back=s[2], bevel=.004, segs=1, tone=t, jitter=.04); q.v = rot("Y", yaw, (0, 0, 0))(q.v) + np.array(c); G.append(q)
rb = random.Random(12)
for y in (1.02, 1.46):                           # shelves of books and pots
    block((.10, y, zb + .10), (1.30, .035, .20), srgb("#6e3428")); x = -.50
    while x < .68:
        if rb.random() < .16: r0 = rb.uniform(.05, .07); G.append(ball((x + r0, y + .017 + r0, zb + .11), (r0, r0 * 1.1, r0), srgb(rb.choice(("#ffe2b0", "#5f9c94", "#d9634a"))), 12, 8)); x += r0 * 2 + .03; continue
        w_, h_ = rb.uniform(.028, .055), rb.uniform(.17, .27); block((x + w_ / 2, y + .018 + h_ / 2, zb + .10), (w_, h_, .13), srgb(rb.choice(("#b63a3e", "#e9a34a", "#3f7f86", "#7a4a78", "#f2d9a8", "#d9683c", "#456a4a"))) , rb.uniform(-6, 6)); x += w_ + .004
# a low table with a cup and an open book, a round seat drawn up to it
block((.30, .46, -1.0), (.62, .04, .40), srgb("#8a4630")); [G.append(tube([(.30 + a, .44, -1.0 + b), (.30 + a * 1.15, 0.01, -1.0 + b * 1.15)], .018, srgb("#6e3428"), seg=5)) for a in (-.25, .25) for b in (-.14, .14)]
for s in (-1, 1): q = plate([(0, -.08, .0), (.12, -.08, .022), (.12, .08, .022), (0, .08, .0)], [], back=.008, bevel=0, tone=srgb("#fff3d0"), jitter=.02); q.v = np.stack([q.v[:, 0] * s + .22, .49 + q.v[:, 2], -.98 - q.v[:, 1]], 1); q.f = q.f if s > 0 else [tuple(reversed(f)) for f in q.f]; G.append(q)
G.append(tube([(.46, .48, -.95), (.46, .56, -.95)], [.030, .040], srgb("#d9634a"), seg=10)); G.append(ball((-.34, .24, -.95), (.24, .20, .22), srgb("#c0404a"), 16, 10)); G.append(ball((-.34, .40, -.95), (.21, .07, .19), srgb("#e8805a"), 16, 8))
# the lamp that lights it: a drop hung from the roof
G.append(tube([(-.10, ht, -.95), (-.10, 1.98, -.95)], .008, srgb("#6e3428"), seg=4)); G.append(ball((-.10, 1.84, -.95), (.13, .15, .13), srgb("#fff4cf"), 18, 12))

lodge = build("Lodge", [q.mirrored() for q in L]); glow = build("Glow", [q.mirrored() for q in G])

# ── its door: two pleated leaves standing open against the wall, hinged on the lip ──
def leafmesh(s):
    NV, NU = 15, 7; v = np.linspace(0, 1, NV); u = np.linspace(0, 1, NU); g = np.zeros((NV, NU, 3)); r_ = random.Random(3 + s); STOPS = [srgb(h) for h in ("#c22f45", "#ea5b48", "#f39a78", "#c99bd0", "#6fc3cf")]
    for i in range(NV):
        yr = .04 + (TOP - .055) * v[i] ** 1.5; ys = .10 + (TOP - .115) * v[i] ** .82
        for j in range(NU): y = min(yr + (ys - yr) * u[j] + .10 * math.sin(math.pi * u[j]) * v[i] * (1 - v[i]) * 2.2, TOP - .01); g[i, j] = ((half(y) + .008) * (1 - u[j]) + .006, y, .02 + .035 * math.sin(math.pi * u[j]) + (1 if i % 2 else -1) * .015 * math.sin(math.pi * min(1, .12 + u[j] * .95)) ** .7)
    n = NV * NU; fr = g.reshape(-1, 3); V = np.concatenate([fr, fr - np.array([0, 0, .035])]); f, t = [], []
    for i in range(NV - 1):
        for j in range(NU - 1):
            y = min(max(g[i, j, 1] / TOP * .85 + .2 * u[j], 0), .999) * 4; k = int(y); c = (np.array(STOPS[k]) * (1 - y + k) + np.array(STOPS[k + 1]) * (y - k)) * r_.uniform(.92, 1.08) * (1.08 if i % 2 else .92)
            q = (i * NU + j, i * NU + j + 1, (i + 1) * NU + j + 1, (i + 1) * NU + j); f += [tuple(reversed(q)), tuple(a + n for a in q)]; t += [tuple(c), tuple(c * .95)]
    ring = [i * NU for i in range(NV)] + [(NV - 1) * NU + j for j in range(1, NU)] + [i * NU + NU - 1 for i in range(NV - 2, -1, -1)] + [j for j in range(NU - 2, 0, -1)]
    for a, b in zip(ring, ring[1:] + ring[:1]): f.append((b, a, a + n, b + n)); t.append(GOLD)
    P = [Piece(V, f, t)] + [tube(g[i] + np.array([0, 0, .002]), np.interp(u, [0, 1], [.013, .007]), GOLD_HI, seg=5) for i in range(1, NV - 1, 2)] + [tube(g[i] - np.array([0, 0, .040]), np.interp(u, [0, 1], [.013, .007]), GOLD, seg=5) for i in range(0, NV - 1, 2)] + [tube(g[:, -1] - np.array([0, 0, .017]), .016, GOLD_HI, seg=6)]
    opened = rot("Y", 128, (A, 0, 0))            # hinged on the lip, swung out to the front and back against the wall
    for p in P: p.v = opened(p.v) + np.array([.03, 0, .17])
    return P if s > 0 else [p.mirrored() for p in P]
H = (A + .03, 0, .17); leaves = [build("LeafL", leafmesh(-1), pivot=(-H[0], 0, H[2])), build("LeafR", leafmesh(1), pivot=H)]

uv_all([lodge] + leaves, margin=.0025); uv_all([glow], margin=.004)
stone = paint_mat(scale=1.25, edge=.026, edge_tint="#fff0d6", patch="#f3ac7c", patch_k=.24, cool_k=.12, dab=.075, ao=.45, ao_k=.8, fleck=.5)
shell = paint_mat(scale=2.0, edge=.008, edge_tint="#fff0c8", patch="#ffc890", patch_k=.22, cool_k=.05, dab=.09, ao=.12, ao_k=.6, fleck=.12)
room = paint_mat(scale=2.4, edge=.006, edge_tint="#ffe9b0", cool="#c25f3a", dark="#4a1c28", patch="#ffcf80", patch_k=.22, cool_k=.10, dab=.10, ao=.30, ao_k=.85, fleck=.0)
img = bake([([lodge], stone), (leaves, shell)], "seal-lodge-paint", 2048); img2 = bake([([glow], room)], "seal-lodge-glow", 1024)
dress([lodge], flat_mat("LodgeStone", img)); dress(leaves, flat_mat("LodgeLeaf", img))
GM = flat_mat("LodgeGlow", color=(.02, .012, .01), emit=(1, 1, 1), strength=1.0); nt = GM.node_tree; t = nt.nodes.new("ShaderNodeTexImage"); t.image = img2; nt.links.new(t.outputs[0], next(q for q in nt.nodes if q.type == "BSDF_PRINCIPLED").inputs["Emission Color"]); dress([glow], GM)
e = bpy.data.objects.new("Speak", None); e.empty_display_size = .1; bpy.context.scene.collection.objects.link(e); e.location = to_b((0, 2.62, .95))[0]
export("seal-lodge.glb", draco=True)
