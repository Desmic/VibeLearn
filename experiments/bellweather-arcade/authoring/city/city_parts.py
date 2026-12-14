"""Building parts shared by the city's families (task C1): walls with floors and oval windows, bell roofs, doors, awnings,
said seams, sign panes, trees. All sizes in metres; everything stands on z = 0 at the origin unless placed."""
import math
from mathutils import Vector
from city_common import PAL, lin, bell_profile, FLARE


def walls(g, r, h, floors, sx=1., sy=1., cx=0., cy=0., seg=16, wins=8, colour='stone', win_h=1.3, door=True, z0=0., skip=None):
    """a round (elliptical) house body: a flared plinth, a gently swelling wall, a cream band at each floor, oval windows
    on each floor (lit unevenly), an oval door facing -y. Returns the top z."""
    prof = [(r * 1.22, z0), (r * 1.12, z0 + .35), (r * 1.02, z0 + .8), (r, z0 + 1.2), (r * 1.03, z0 + h * .55), (r * .97, z0 + h)]
    g.lathe(prof, seg, 'city_body', g.paint(colour, z0=z0, z1=z0 + h), sx, sy, cx, cy, cap_top=True)
    # the street storey: a warmer, darker plinth band to the first floor, so a house stands on a ground floor of shops
    if floors >= 2:
        fh0 = h / floors
        g.lathe([(r * 1.035, z0 + .8), (r * 1.045, z0 + 1.0), (r * 1.045, z0 + fh0 - .3), (r * 1.03, z0 + fh0 - .2)], seg, 'city_body', g.paint('#B97C74', z0=z0, z1=z0 + fh0, ao=.6), sx, sy, cx, cy, cap_top=False)
    fh = h / floors
    for f in range(1, floors + 1):
        zb = z0 + f * fh - .12
        band = [(r * 1.04, zb - .1), (r * 1.08, zb), (r * 1.06, zb + .16)]
        g.lathe(band, seg, 'city_body', g.paint('cream', z0=zb - 1, z1=zb + .2, ao=0), sx * 1.0, sy * 1.0, cx, cy, cap_top=False)
    for f in range(floors):
        zc = z0 + f * fh + fh * .52
        n = wins
        for i in range(n):
            a = 2 * math.pi * (i + .5 * (f % 2)) / n - math.pi / 2
            if skip and skip(a, f): continue
            if door and f == 0 and abs(math.sin(a) + 1) < .2: continue
            p = Vector((cx + math.cos(a) * r * sx * (1.05 if f == 0 and floors >= 2 else 1.0), cy + math.sin(a) * r * sy * (1.05 if f == 0 and floors >= 2 else 1.0), zc))
            nrm = Vector((math.cos(a) / sx, math.sin(a) / sy, 0)).normalized()
            lit = g.rnd.random()
            k = .12 if lit < .22 else (.45 if lit < .5 else 1.)
            ww = min(.62, fh * .2)
            g.oval_framed(p, nrm, ww, ww * 1.6, glass_col=[k, k * .97, k * .9])
    if door:
        a = -math.pi / 2; p = Vector((cx, cy - r * sy * 1.04, z0 + 1.15))
        g.oval(p, (0, -1, 0), 1.25, 2.1, 'city_body', g.paint('cream', z0=z0, z1=z0 + 2.4, ao=0), 14, .05)
        g.oval(p + Vector((0, -.02, -.02)), (0, -1, 0), .95, 1.75, 'city_body', g.flat('navy'), 14, .07)
        g.oval(p + Vector((0, -.04, .45)), (0, -1, 0), .5, .42, 'city_window', [1, .95, .85], 10, .08)
    return z0 + h


def bell_roof(g, r, z, sx=1., sy=1., cx=0., cy=0., seg=16, mat='city_brass', key='brass', tall=1., rare=False):
    """the bell roof: a concave flare whose eave lifts and curls (a lip), rising to a held-note finial"""
    k = tall
    prof = [(r * 1.18, z - .05), (r * 1.3, z + .12), (r * 1.24, z + .32), (r * 1.05, z + .5 * k), (r * .78, z + 1.1 * k), (r * .5, z + 1.9 * k),
            (r * .28, z + 2.7 * k), (r * .14, z + 3.2 * k), (r * .18, z + 3.45 * k), (r * .06, z + 3.8 * k), (0.001, z + 3.9 * k)]
    g.lathe(prof, seg, mat, g.paint(key, z0=z, z1=z + 3.9 * k, ao=0), sx, sy, cx, cy)
    g.lathe([(r * 1.2, z - .14), (r * 1.18, z - .02)], seg, 'city_body', g.flat('ink', .9), sx, sy, cx, cy, cap_top=False)
    if rare:
        # the building's one rare word: a held note (a slim bell-footed chimney with a round head)
        hx, hy = cx + r * .45 * sx, cy + r * .2 * sy
        prof2 = [(p[0], p[1] + z + .6) for p in bell_profile(.22, 2.4, top=.18)]
        g.lathe(prof2, 8, 'city_brass', g.paint('brass', z0=z, z1=z + 3, ao=0), 1, 1, hx, hy)
        g.blob((hx, hy, z + 3.3), .42, 'city_brass', g.paint('brass_lit', z0=z + 2.8, z1=z + 3.8, ao=0), 1)


def dome_roof(g, r, z, sx=1., sy=1., cx=0., cy=0., seg=16, mat='city_brass', key='brass'):
    prof = [(r * 1.12, z - .05), (r * 1.16, z + .15)] + [(r * 1.1 * math.cos(t), z + .15 + r * .9 * math.sin(t)) for t in [i / 7 * math.pi / 2 for i in range(1, 8)]]
    prof[-1] = (0.001, prof[-1][1])
    g.lathe(prof, seg, mat, g.paint(key, z0=z, z1=z + r, ao=0), sx, sy, cx, cy)


def flat_roof_garden(g, r, z, sx=1., sy=1., cx=0., cy=0., seg=16):
    """a roof garden: a cream parapet ring and round shrubs and one blossom tree"""
    g.lathe([(r * 1.04, z), (r * 1.08, z + .5), (r * .98, z + .55), (r * .95, z + .2)], seg, 'city_body', g.paint('cream', z0=z, z1=z + .6, ao=0), sx, sy, cx, cy, cap_top=False)
    for i in range(5):
        a = g.rnd.uniform(0, 2 * math.pi); d = g.rnd.uniform(.2, .7) * r
        g.blob((cx + math.cos(a) * d * sx, cy + math.sin(a) * d * sy, z + .5), g.rnd.uniform(.5, .9), 'city_leaf', g.paint('leaf' if i % 3 else 'leaf_teal', z0=z, z1=z + 1.4, ao=.3), 1, .8)
    tree(g, cx + r * .3 * sx, cy - r * .2 * sy, z, 3.2, pink=True)


def tree(g, x, y, z, h, pink=False):
    """a round painted tree: a tapering trunk and a crown of lumps (blossom pink or leaf)"""
    g.tube([(x, y, z), (x + .1, y, z + h * .45), (x - .05, y + .05, z + h * .7)], h * .045, 'city_body', g.paint('#6B4A52', z0=z, z1=z + h, ao=0), 6)
    for i in range(6):
        a = i / 6 * math.pi * 2 + g.rnd.random(); d = h * .22
        c = (x + math.cos(a) * d, y + math.sin(a) * d, z + h * (.72 + .12 * g.rnd.random()))
        g.blob(c, h * (.2 + .06 * g.rnd.random()), 'city_leaf', g.paint('blossom' if pink else 'leaf', top='#FFC4D6' if pink else '#7FA36A', z0=z + h * .5, z1=z + h * 1.05, ao=0), 1, .85)
    g.blob((x, y, z + h * .95), h * .24, 'city_leaf', g.paint('blossom' if pink else 'leaf', top='#FFD2E0' if pink else '#8FB37A', z0=z + h * .6, z1=z + h * 1.2, ao=0), 1, .8)


def awning(g, x, y, z, w, depth, yaw, key='coral'):
    """a weft awning: a ribbon bowed down over a shop front, curling at its two ends"""
    c, s = math.cos(yaw), math.sin(yaw)
    pts = []
    for i in range(7):
        u = (i / 6 - .5) * w; sag = -.18 * math.sin(i / 6 * math.pi)
        pts.append(Vector((x + c * u, y + s * u, z + sag)))
    out = Vector((-s, c, 0)) * 0
    g.ribbon(pts, depth, .05, 'city_body', g.paint(key, z0=z - .5, z1=z + .3, ao=0), up=Vector((s, -c, .9)).normalized(), curl=.22)


def seam(g, pts, w=.06):
    """a said seam: a thin line of hard light where a compiled thing was joined"""
    g.ribbon(pts, w, w * .5, 'city_light', [1, 1, 1])


def sign_pane(g, x, y, z, w, h, yaw, rows=3):
    """a sign of the sign-works: a dark pane with a teal edge and rows of glyph strokes in hard light (the invented script:
    strokes of varied length with gaps; never Latin letters)"""
    c, s = math.cos(yaw), math.sin(yaw); nrm = Vector((s, -c, 0))
    side = Vector((c, s, 0)); up = Vector((0, 0, 1)); o = Vector((x, y, z))
    def P(u, v, d=0.): return o + side * u + up * v + nrm * d
    g.face([P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)], 'city_body', g.flat('#0E2A2E'), away=o - nrm)
    g.face([P(-w / 2, h / 2), P(w / 2, h / 2), P(w / 2, -h / 2), P(-w / 2, -h / 2)], 'city_body', g.flat('#0E2A2E'), away=o + nrm)
    for e in [(-w / 2, -h / 2, w / 2, -h / 2), (w / 2, -h / 2, w / 2, h / 2), (w / 2, h / 2, -w / 2, h / 2), (-w / 2, h / 2, -w / 2, -h / 2)]:
        g.ribbon([P(e[0], e[1], .02), P(e[2], e[3], .02)], .07, .04, 'city_light', [1, 1, 1])
    for r in range(rows):
        v = h / 2 - h * (r + 1) / (rows + 1); u = -w / 2 + w * .1
        while u < w / 2 - w * .12:
            L = g.rnd.uniform(.12, .42) * w / 2.4
            if u + L > w / 2 - w * .1: break
            g.face([P(u, v - .05, .03), P(u + L, v - .05, .03), P(u + L, v + .05, .03), P(u, v + .05, .03)], 'city_light', [1, 1, 1], away=o - nrm * 5)
            u += L + g.rnd.uniform(.06, .2) * w / 2.4


def flared_post(g, x, y, h, r=.09, key='brass', mat='city_brass', z0=0.):
    prof = [(p[0], p[1] + z0) for p in bell_profile(r, h)]
    g.lathe(prof, 8, mat, g.paint(key, z0=z0, z1=z0 + h, ao=.2), 1, 1, x, y)


def lantern(g, x, y, z, s=.35):
    """a hanging lumen: a gold core in a brass bell"""
    g.blob((x, y, z), s * .55, 'city_window', [1, .95, .8], 1)
    g.lathe([(s * .62, z + s * .15), (s * .5, z + s * .45), (s * .2, z + s * .7), (0.001, z + s * .75)], 8, 'city_brass', g.paint('brass', z0=z, z1=z + s, ao=0), 1, 1, x, y)
