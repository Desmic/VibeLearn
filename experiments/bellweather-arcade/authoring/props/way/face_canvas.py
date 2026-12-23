"""AS2, fourth round (R25, R26): the Gate's face painted on one canvas, seen from the front, in numpy.

The folded sheet and the skin round the mouth both take their colour from here, by where a point lies at rest, so the paint
runs across the join. Broad strokes follow the way each part of the face turns; the hue moves slowly (light gold on the
forehead, brass on the cheeks, amber on the jaw), violet lies only in the planes that turn away, and nothing lies on the
ridge of the nose or beside the mouth.
usage: canvas() -> (N, N, 3) linear colour, row 0 at the bottom; python face_canvas.py <file.png> for a look at it
"""
import numpy as np
X0, X1, Y0, Y1 = -1.05, 1.05, 2.05, 4.15          # metres of the face, before it leans


def lin(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def noise(n, cells, rng):
    g = rng.random((cells + 2, cells + 2)); t = np.linspace(0, cells, n, endpoint=False); i = t.astype(int); f = t - i; f = f * f * (3 - 2 * f)
    a = g[np.ix_(i, i)] * (1 - f) + g[np.ix_(i, i + 1)] * f; b = g[np.ix_(i + 1, i)] * (1 - f) + g[np.ix_(i + 1, i + 1)] * f
    return a * (1 - f[:, None]) + b * f[:, None]


def base(x, y):
    """the slow colour under the strokes"""
    ax = np.abs(x); c = np.broadcast_to(lin("#eba33e"), x.shape + (3,)).copy()
    def lay(h, k): nonlocal c; c = c + (lin(h) - c) * np.asarray(k)[..., None]
    lay("#f9c763", .85 * sm(3.42, 3.75, y) * (1 - sm(.15, .75, ax)))                               # forehead, lit
    lay("#f5b750", .7 * np.exp(-((ax - .42) / .22) ** 2 - ((y - 2.93) / .09) ** 2))                # tops of the cheeks
    lay("#d5802f", .75 * sm(2.75, 2.30, y))                                                        # jaw and chin
    lay("#cf7634", .65 * np.exp(-(((ax - .365) / .27) ** 2 + ((y - 3.19) / .19) ** 2) ** 2))       # round the eyes
    lay("#c4683a", .70 * sm(.58, .86, ax))                                                         # the sides
    lay("#93587e", .50 * sm(.60, .82, ax) * sm(3.06, 2.86, y))                                     # below the cheekbone, turned away
    lay("#93587e", .38 * sm(.70, .88, ax) * sm(3.45, 3.7, y))                                      # the temple's edge
    return c


def flow(x, y):
    """which way the brush goes: up and out on the forehead, round the eyes, down the cheeks round the mouth, along the jaw"""
    s = np.sign(x) or 1; ax = abs(x)
    if y > 3.40: return np.array([s * .55 * ax, 1.])
    if ax < .11 and y > 2.90: return np.array([s * .05, 1.])
    if y > 3.0: d = np.array([ax - .365, y - 3.165]); return np.array([-d[1] * s, d[0]])
    if y < 2.45: return np.array([1., s * .9 * ax])
    d = np.array([ax / 1.0, (y - 2.74) / .55]); return np.array([-d[1] * s * 1.6, d[0]]) + 1e-3


def canvas(N=1536, seed=37, five=False):
    rng = np.random.default_rng(seed); gx = X0 + (np.arange(N) + .5) / N * (X1 - X0); gy = Y0 + (np.arange(N) + .5) / N * (Y1 - Y0)
    XX, YY = np.meshgrid(gx, gy); C = base(XX, YY); bri = noise(N, 90, rng) * .5 + noise(N, 220, rng) * .5; px = N / (X1 - X0)
    def stroke(path, w, col, k, dry=.35, rough=.22):
        """one drag of a flat brush: hard at its sides, broken along its bristles, thinning where it is lifted"""
        p = np.array(path, float); lo, hi = p.min(0) - w, p.max(0) + w
        i0, i1 = (np.clip(((lo[1] - Y0) * px, (hi[1] - Y0) * px), 0, N)).astype(int); j0, j1 = (np.clip(((lo[0] - X0) * px, (hi[0] - X0) * px), 0, N)).astype(int)
        if i1 <= i0 or j1 <= j0: return
        x, y = XX[i0:i1, j0:j1], YY[i0:i1, j0:j1]; D = np.full(x.shape, 9.); T = np.zeros(x.shape); O = np.zeros(x.shape)
        seg = np.diff(p, axis=0); L = np.hypot(*seg.T); cum = np.concatenate([[0], np.cumsum(L)]); tot = cum[-1]
        for a, d, l, c0 in zip(p, seg, L, cum):
            t = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / l ** 2, 0, 1); ex, ey = x - a[0] - t * d[0], y - a[1] - t * d[1]; e = np.hypot(ex, ey); near = e < D
            D = np.where(near, e, D); T = np.where(near, (c0 + t * l) / tot, T); O = np.where(near, (ex * d[1] - ey * d[0]) / l, O)
        ph = rng.uniform(0, 9); br = .5 + .5 * np.sin(O / w * 13 + ph + 3 * np.sin(O / w * 5 + ph)); wid = w * .5 * (1 - .45 * T ** 3) * (1 + rough * (bri[i0:i1, j0:j1] - .5))
        m = sm(0, .006, wid - D) * (1 - dry * sm(.45, 1, T) * br) * (1 - .10 * br); C[i0:i1, j0:j1] += (col - C[i0:i1, j0:j1]) * (m * k)[..., None]
    def along(x, y, l, n=7):
        q = [np.array([x, y])]
        for _ in range(n): d = flow(*q[-1]); q.append(q[-1] + d / np.hypot(*d) * l / n)
        return q
    if five: return planes(N, rng, C, XX, YY, stroke)
    # the body of the paint: broad, close in tone to what lies under them
    pts = [(x, y) for x in np.arange(-1, 1.01, .105) for y in np.arange(2.10, 4.1, .105)]; rng.shuffle(pts)
    for x, y in pts:
        x += rng.uniform(-.05, .05); y += rng.uniform(-.05, .05); q = along(x, y, rng.uniform(.18, .34)); mid = q[3]
        ax = abs(mid[0]); calm = max(np.exp(-(ax / .07) ** 2) * (mid[1] > 2.88) * (mid[1] < 3.42), np.exp(-((ax / .60) ** 4 + ((mid[1] - 2.755) / .19) ** 4)))      # the nose's ridge and the mouth stay quiet
        g = (1 - .78 * calm) * (1.15 if mid[1] < 2.56 or (ax > .5 and mid[1] < 3.3) else 1); c = base(np.array([mid[0]]), np.array([mid[1]]))[0]; c = c * (1 + g * rng.uniform(-.24, .15)) * np.array([1, 1 + g * rng.uniform(-.10, .06), 1 + g * rng.uniform(-.3, .3)])
        if calm < .25 and rng.random() < .25:               # now and then the neighbour's colour: light where it is lit, coral on the turn, rose where it turns away
            lit = mid[1] > 3.45 and ax < .55; c = c + (lin("#ffe2a0" if lit else "#a8586a" if ax > .62 else ["#f58c48", "#ffcb70", "#c4582e"][rng.integers(3)]) - c) * (0 if abs(ax - .365) < .27 and 2.98 < mid[1] < 3.44 else .62)      # (not round the eyes: a lone red mark there looks like a bruise)
        stroke(q if rng.random() < .5 else q[::-1], rng.uniform(.06, .11), c, .80, dry=.5)
    # a few that are meant to be seen, each along a plane
    for s in (-1, 1):
        o = .02 * s
        for pth, w, h, k in [([(.10, 3.50), (.16, 3.72), (.20, 3.93)], .085, "#ffdf95", .60), ([(.36, 3.60), (.46, 3.74), (.56, 3.84)], .07, "#ffd27c", .45),
                             ([(.20, 2.965), (.40, 2.945), (.58, 3.00)], .045, "#ffdc92", .60), ([(.68, 3.24), (.74, 3.33), (.78, 3.42)], .06, "#f08a4c", .55),
                             ([(.80, 3.12), (.74, 2.90), (.64, 2.70)], .075, "#94587f", .30), ([(.62, 2.62), (.46, 2.45), (.28, 2.31)], .07, "#e2733c", .45), ([(.84, 3.52), (.80, 3.70), (.72, 3.82)], .06, "#94587f", .28),
                             ([(.06, 2.42), (.20, 2.44), (.32, 2.49)], .05, "#f3ac4b", .50)]:
            for _ in range(4):                    # a bundle of soft drags, not one mark
                j = rng.normal(0, w * .42, 2); g = rng.uniform(.75, 1.15); m0 = np.mean(pth, 0)
                stroke([(s * (m0[0] + (a - m0[0]) * g) + j[0] + o * .3, m0[1] + (b - m0[1]) * g + j[1]) for a, b in pth], w * rng.uniform(.9, 1.5), lin(h), k * rng.uniform(.6, .95), dry=.6)
    # and thin drawn lines, dark and broken, where a plane folds under the next
    for s in (-1, 1):
        for pth in ([(.16, 2.935), (.30, 2.905), (.46, 2.90), (.60, 2.945)], [(.66, 2.98), (.76, 3.10), (.82, 3.18)], [(.62, 2.66), (.52, 2.53), (.40, 2.42)], [(.13, 3.42), (.30, 3.47), (.52, 3.485), (.70, 3.44)], [(.34, 3.70), (.46, 3.60), (.52, 3.53)], [(.10, 3.30), (.115, 3.14), (.145, 3.00)]):
            j = rng.normal(0, .006, 2); stroke([(s * a + j[0], b + j[1]) for a, b in pth], rng.uniform(.014, .020), lin("#7a3a34"), .55, dry=.95)
    m = .55 * np.exp(-(XX / .22) ** 2 - ((YY - 2.640) / .035) ** 2)[..., None]; C += (lin("#a85a2a") - C) * m      # the shade under the lower lip
    return np.clip(C, 0, 1)


# ── the fifth round: three groups of value, each plane of the face laid in with a few broad drags that stop at its folds ──
LIGHT, LIGHT2, MID, MID2 = "#ffe2a4", "#fccb74", "#eb9a3c", "#dc8230"
HOT, CRIM, VIOL = "#c94f2d", "#a2344a", "#74406f"
BRN, BRN2, BRN3 = "#7e4e5a", "#6a4260", "#87544f"      # the shade above the eyes: a deep violet-brown (the supervisor's mend, 23 Dec)
# one half of the face: (outline, which way the brush goes there, colours from the middle of the face outward, width of a drag)
PLANES = [
    ([(.29, 3.47), (.53, 3.49), (.74, 3.40), (.80, 3.60), (.72, 3.95), (.29, 4.0)], (.35, 1), [LIGHT2, MID, MID2], .15),                      # the forehead, outer
    ([(.75, 3.40), (1.0, 3.3), (1.0, 3.7), (.76, 3.95), (.70, 3.92), (.77, 3.62)], (-.15, 1), [HOT, CRIM], .13),                               # and its edge
    ([(.72, 3.45), (1.0, 3.40), (1.0, 3.12), (.755, 3.11), (.665, 3.07), (.635, 3.2)], (.3, 1), [MID2, HOT, CRIM], .12),                       # the temple
    ([(.10, 3.44), (.30, 3.52), (.53, 3.54), (.75, 3.45), (.64, 3.19), (.54, 3.32), (.37, 3.36), (.21, 3.29), (.12, 3.12)], (1, .18), [BRN, BRN2, BRN3], .10),      # under the brow
    ([(.05, 3.44), (.125, 3.42), (.125, 3.13), (.20, 3.03), (.17, 2.94), (.06, 2.93)], (.12, -1), [HOT, HOT], .101),                            # the nose's side
    ([(.63, 2.94), (.76, 3.11), (1.0, 3.18), (.95, 2.85), (.75, 2.55), (.47, 2.30), (.44, 2.455), (.555, 2.62), (.625, 2.79)], (.42, 1), [HOT, CRIM, VIOL], .17),  # below the cheekbone, down the jaw's side
    ([(-.04, 2.43), (.19, 2.445), (.45, 2.46), (.48, 2.30), (.18, 2.05), (-.04, 2.05)], (1, .55), [HOT, HOT, CRIM, HOT], .10),                       # under the chin
    ([(.21, 2.56), (.42, 2.60), (.55, 2.61), (.44, 2.445), (.20, 2.455)], (1, .45), [MID2, MID2], .10),                                        # beside the chin
    ([(.17, 3.03), (.37, 2.975), (.54, 3.02), (.66, 3.05), (.70, 3.04), (.62, 2.945), (.42, 2.895), (.17, 2.925)], (1, .12), [LIGHT2, LIGHT, LIGHT2], .06),      # the cheek's upper plane
    ([(-.04, 3.43), (.10, 3.42), (.30, 3.49), (.34, 3.72), (.27, 4.1), (-.04, 4.1)], (.12, 1), [LIGHT, LIGHT, LIGHT2], .16),                    # the middle of the forehead
]


def inside(x, y, poly):
    m = np.zeros(x.shape, bool)
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        if y0 != y1: m ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    return m


def planes(N, rng, C, XX, YY, stroke):
    C[:] = lin(MID)
    tint = lambda h, a: lin(h) * (1 + rng.uniform(-a, a)) * np.array([1, 1 + rng.uniform(-a, a) * .7, 1 + rng.uniform(-a, a)])
    # the middle group: quiet drags, and quieter still beside the mouth
    for y in np.arange(2.14, 4.1, .14):
        for x in np.arange(-.9, .91, .30):
            q = [np.array([x, y]) + rng.uniform(-.04, .04, 2)]
            for _ in range(6): d = flow(*q[-1]); q.append(q[-1] + d / np.hypot(*d) * .065)
            m = q[3]; calm = np.exp(-((m[0] / .60) ** 4 + ((m[1] - 2.74) / .20) ** 4)); stroke(q, rng.uniform(.14, .19), tint(MID if calm > .3 or rng.random() < .6 else MID2, .10 - .07 * calm), .75, dry=.4, rough=.1)
    wob = [(noise(N, 22, rng) - .5) * .032 + (noise(N, 110, rng) - .5) * .005 for _ in (0, 1)]          # a fold is followed by hand, not by a ruler
    for poly, way, cols, w in PLANES:
        p = np.array(poly); way = np.array(way, float) / np.hypot(*way); acr = np.array([way[1], -way[0]]); acr = acr * (1 if acr[0] >= 0 else -1)
        a = p @ acr; b = p @ way; n = max(2, int(np.ceil((a.max() - a.min()) / (w * .74)))); ln = b.max() - b.min()
        for s in (-1, 1):
            cols = [MID2 if s < 0 else "#c4722e"] * 2 if w == .101 else cols                                     # the nose is lit from one side, and its shaded side is amber: red there was a spot beside the nostril
            keep = C.copy(); jobs = []
            for i in range(n):
                t = (i + .5) / n; o = acr * (a.min() + t * (a.max() - a.min()))
                m_ = max(1, int(round(ln / .42)))
                for k in range(m_):                  # a long plane takes two or three drags end to end
                    u0, u1 = b.min() + ln * k / m_ - .05, b.min() + ln * (k + 1) / m_ + .05; bend = rng.uniform(-.03, .03)
                    q = [o + way * (u0 + (u1 - u0) * f) + acr * bend * np.sin(np.pi * f) for f in np.linspace(0, 1, 7)]
                    c = cols[int(np.clip(t * len(cols) + rng.uniform(-.8, .8), 0, len(cols) - 1e-6))]; jobs.append((q if rng.random() < .5 else q[::-1], c))
            C[inside(s * XX + wob[0], YY + wob[1], poly)] = lin(cols[len(cols) // 2])
            rng.shuffle(jobs)
            for q, c in jobs: stroke([(s * x, y) for x, y in q], w * rng.uniform(.95, 1.35), tint(c, .13), .92, dry=.45, rough=.1)
            C[:] = np.where(inside(s * XX + wob[0], YY + wob[1], poly)[..., None], C, keep)
    stroke([(-.006, 3.46), (-.008, 3.20), (-.004, 2.90)], .150, lin(LIGHT2), .95, dry=0, rough=.1)            # the ridge of the nose, one drag
    stroke([(-.20, 2.470), (-.02, 2.492), (.18, 2.480)], .120, lin("#f6b75c"), .85, dry=.5, rough=.1)   # the chin's top
    m = .55 * np.exp(-(XX / .22) ** 2 - ((YY - 2.640) / .035) ** 2)[..., None]; C += (lin("#a85a2a") - C) * m
    return np.clip(C, 0, 1)


if __name__ == "__main__":
    import sys
    from PIL import Image
    c = canvas(1024); e = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055); Image.fromarray((e[::-1] * 255).astype("uint8")).save(sys.argv[1])
