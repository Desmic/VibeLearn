"""Hero building: the market hall (task C1b). One variant, `city-hero-market-a`.

Five lines (TASK-C1b-NOTES.md):
- For: the district's market, under one roof; the stalls open on all sides.
- Who: stall-keepers (the Baker's cousins), porters with handcarts, everyone.
- Silhouette: one long weft-and-brass ribbon roof like a wave lifting off the page, curled at both ends, on bell-flared
  alloy columns over a saidstone plinth, with a lantern cupola at its crest off-centre.
- Focal: the lantern cupola, a bell of lantern glass glowing gold at the roof's crest.
- Eye enters: along the roof's curl to the cupola, then down into the bright central bay.

Layout (Blender: Z up, front -Y, origin at the ground centre): the plinth 28 x 15 m, 0.9 m high, steps in the middle of
the front; 2 x 7 columns at y +-5.8, x -10.8..10.8; the roof a sheet along x from -14 to 14 (curling up at both ends),
its crest at x 3.6 (9.8 m) where the cupola stands; stalls under it along both long sides; the end screens at x +-12.6.
"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run, PAL, lin, srgb_mix, bell_profile
from mathutils import Vector as V
from hero_parts import (HERO_REMAP, WALL, great_column, rplan, offset, prism, slab, loft, cap, Facade, awning_bow, tube_line, column, pilaster, cornice,
                        rail, bell_vent, sign_board, lamp_bracket, coat, grime)
from city_parts import tree, lantern

PL_W, PL_D, PL_H = 28., 15., .9
COLS_X = [-10.8 + i * 3.6 for i in range(7)]
COLS_Y = (-5.8, 5.8)
CREST = 3.6
HALF_W = 7.6          # the roof's half width (y)
THICK = .32


def roof_line(x):
    """the roof's spine (its underside's height over the columns' line): a wave low at the left, a crest at CREST, easing
    down to the right"""
    a = 7.4 + 2.2 * math.exp(-((x - CREST) / 7.5) ** 2) - .5 * math.exp(-((x + 9) / 5) ** 2)
    return a


def spine():
    """the roof's path in (x, z): the wave from x -14 to 14, then a curl at each end (rising and rolling back inward)"""
    xs = [-14 + i * 28 / 28 for i in range(29)]
    main = [(x, roof_line(x)) for x in xs]
    # left curl: from the left end, rolling up and back toward +x
    lc = []
    x0, z0 = main[0]; r = 1.8   # (C1c) wider curls that roll further (1.65 of a half turn), tightening as they roll
    for k in range(8, 0, -1):
        a = -math.pi / 2 - k / 8 * math.pi * 1.65; rr = r * (1 - .25 * k / 8)
        lc.append((x0 + math.cos(a) * rr, z0 + r + math.sin(a) * rr))
    rc = []
    x1, z1 = main[-1]
    for k in range(1, 9):
        a = -math.pi / 2 + k / 8 * math.pi * 1.65; rr = r * (1 - .25 * k / 8)
        rc.append((x1 + math.cos(a) * rr, z1 + r + math.sin(a) * rr))
    return lc + main + rc, len(lc), len(lc) + len(main) - 1


def roof(g):
    path, i0, i1 = spine()
    n = len(path)
    # normals of the path in xz (pointing up/out of the sheet)
    nrm = []
    for i in range(n):
        a = V((*path[max(0, i - 1)], 0)); b = V((*path[min(n - 1, i + 1)], 0))
        t = (b - a).normalized(); nrm.append((-t.y, t.x))
    ys = [-HALF_W + k * 2 * HALF_W / 9 for k in range(10)]   # (C1c: 9 across, for the arcade's budget)
    def crown_w(i):   # the crown fades out into the curls
        if i < i0: return max(0, 1 - (i0 - i) / 4)
        if i > i1: return max(0, 1 - (i - i1) / 4)
        return 1.
    def P(i, y, side):
        x, z = path[i]; w = crown_w(i)
        z = z + .9 * (1 - (y / HALF_W) ** 2) * w
        k = THICK if side > 0 else 0
        return V((x + nrm[i][0] * k, y, z + nrm[i][1] * k))
    top = coat(g, '#A57E52', 6, 11, ao=0, top='#DDB57E')   # (C1c) bronze weft, as the outlook's target
    under = lambda p: srgb_mix(lin('#2B3F58'), lin('#5B4A8E'), .35)
    edge = coat(g, 'brass', 6, 11, ao=0)
    g.new_part()
    for i in range(n - 1):
        for k in range(len(ys) - 1):
            g.face([P(i, ys[k], 1), P(i, ys[k + 1], 1), P(i + 1, ys[k + 1], 1), P(i + 1, ys[k], 1)][::-1], 'city_weft', top, smooth=True)
    g.new_part()
    for i in range(n - 1):
        for k in range(len(ys) - 1):
            g.face([P(i, ys[k], 0), P(i, ys[k + 1], 0), P(i + 1, ys[k + 1], 0), P(i + 1, ys[k], 0)], 'city_stone', under, smooth=True)
    g.new_part()
    for y, s in ((ys[0], 1), (ys[-1], -1)):
        for i in range(n - 1):
            q = [P(i, y, 0), P(i + 1, y, 0), P(i + 1, y, 1), P(i, y, 1)]
            g.face(q if s > 0 else q[::-1], 'city_stone', edge)
    # the ends of the curls
    for i, s in ((0, 1), (n - 1, -1)):
        q = [P(i, y, 0) for y in ys] + [P(i, y, 1) for y in reversed(ys)]
        g.face(q if s > 0 else q[::-1], 'city_stone', edge)
    # brass ribs across the roof's top over each column line, and a brass ridge band along the crown
    for x in COLS_X:
        i = min(range(n), key=lambda j: abs(path[j][0] - x) + (0 if i0 <= j <= i1 else 99))
        g.ribbon([P(i, y, 1) + V((0, 0, .03)) for y in ys], .22, .05, 'city_brass', g.paint('brass', z0=6, z1=11, ao=0), curl=.18)
    g.ribbon([P(i, 0, 1) + V((0, 0, .04)) for i in range(i0 - 4, i1 + 5)], .3, .05, 'city_brass', g.paint('brass_lit', z0=6, z1=11, ao=0))
    return P


def cupola(g):
    """the focal: a lantern of glass glowing gold at the crest, eight panes between brass mullions, a bell roof that
    flares at its eave, a held-note finial"""
    cx, cy = CREST, 0
    z0 = roof_line(CREST) + .9 + THICK - .15
    r = 2.0; seg = 8
    # the drum's base ring (brass) sitting on the roof
    g.lathe([(r * 1.15, z0 - .4), (r * 1.18, z0), (r * 1.05, z0 + .25)], 16, 'city_brass', g.paint('brass', z0=z0 - .4, z1=z0 + .3, ao=0), 1, 1, cx, cy, cap_top=False)
    # the glass panes: lit lantern glass, slightly bowed (one lathe, eight sides)
    g.lathe([(r * .98, z0 + .2), (r * 1.02, z0 + 1.1), (r * .96, z0 + 2.3)], seg, 'city_lumen', [.78, .64, .44], 1, 1, cx, cy, cap_top=False, a0=math.pi / 8, smooth=False)
    for k in range(seg):
        a = 2 * math.pi * k / seg
        p0 = V((cx + math.cos(a) * r * 1.03, cy + math.sin(a) * r * 1.03, z0 + .15))
        p1 = V((cx + math.cos(a) * r * 1.07, cy + math.sin(a) * r * 1.07, z0 + 1.1))
        p2 = V((cx + math.cos(a) * r * 1.01, cy + math.sin(a) * r * 1.01, z0 + 2.35))
        tube_line(g, [p0, p1, p2], .07, 'city_brass', g.flat('brass'))
    # the bell roof over it, flaring at the eave and curling, the held note on top
    zb = z0 + 2.3
    prof = [(r * 1.38, zb - .05), (r * 1.45, zb + .12), (r * 1.25, zb + .32), (r * .95, zb + .7), (r * .62, zb + 1.35), (r * .38, zb + 2.0),
            (r * .2, zb + 2.5), (r * .14, zb + 2.75), (r * .22, zb + 2.95), (r * .08, zb + 3.3), (.001, zb + 3.38)]
    g.lathe(prof, 16, 'city_brass', g.paint('brass', z0=zb, z1=zb + 3.4, ao=0), 1, 1, cx, cy)
    g.lathe([(r * 1.36, zb - .2), (r * 1.38, zb - .04)], 16, 'city_body', g.flat('ink', .9), 1, 1, cx, cy, cap_top=False)
    g.blob((cx, cy, zb + 3.55), .22, 'city_lumen', [1, .9, .7], 1)
    # the great lantern hanging under the cupola into the central bay
    zl = roof_line(CREST) - .2
    tube_line(g, [V((cx, cy, zl + .5)), V((cx, cy, zl - 1.6))], .03, 'city_brass', g.flat('brass'))
    lantern(g, cx, cy, zl - 2.1, .9)


def plinth(g):
    prism(g, rplan(PL_W, PL_D, 2.2, 5), 0, PL_H, 'city_stone', coat(g, '#E9B8A6', 0, PL_H, ao=.5), ch=.06, flare=.35)
    prism(g, rplan(PL_W - 1.2, PL_D - 1.2, 1.7, 5), PL_H, PL_H + .06, 'city_stone', coat(g, '#E9C2B0', 0, 1, ao=0), ch=.03)
    # steps in the middle of the front and the back: three treads, flared cheeks
    for sy in (-1, 1):
        for k in range(3):
            d = .45 * (3 - k)
            y = sy * (PL_D / 2 + d / 2 - .02)
            prism(g, rplan(6.0, d, .12, 2, CREST - 2.2, y), 0, PL_H * (k + 1) / 3, 'city_stone', coat(g, 'stone_lit', 0, 1, ao=.2), ch=.03)
        for x in (CREST - 2.2 - 3.2, CREST - 2.2 + 3.2):
            prism(g, rplan(.5, 1.5, .2, 2, x, sy * (PL_D / 2 + .7)), 0, PL_H + .45, 'city_stone', coat(g, 'cream', 0, 1.4, ao=.2), ch=.05, flare=.1)


def columns(g):
    for x in COLS_X:
        for y in COLS_Y:
            h = roof_line(x) + .9 * (1 - (y / HALF_W) ** 2) - PL_H - .05
            great_column(g, x, y, PL_H, h, .26, seg=8, heavy=y < 0)   # (C1c) the heavy bell feet on the front row, the one the town sees
            # a brass bracket flaring into the roof from each capital, toward the outside
            top = PL_H + h
            s = 1 if y > 0 else -1
            tube_line(g, [V((x, y, top - .9)), V((x, y + s * .7, top - .35)), V((x, y + s * 1.4, top + .05))], .06, 'city_brass', g.flat('brass'))
    # a beam along each side over the columns (a ribbon that curls past the end columns)
    for y in COLS_Y:
        pts = [V((x, y, roof_line(x) + .9 * (1 - (y / HALF_W) ** 2) - .25)) for x in [COLS_X[0] - 1.6] + COLS_X + [COLS_X[-1] + 1.6]]
        g.ribbon(pts, .26, .18, 'city_alloy', g.paint('alloy', z0=6, z1=10, ao=0), up=V((0, 1, 0)), curl=.4)


def stall(g, x, y, s, k):
    """a stall: a counter of saidstone with a weft awning bowed over it, goods on it, a hanging lumen"""
    yo = -s * .2
    prism(g, rplan(2.6, .8, .2, 2, x, y + yo), PL_H, PL_H + 1.0, 'city_stone', coat(g, ('cream', '#E2B8A0', '#D9C7A8')[k % 3], PL_H, PL_H + 1, ao=.4), ch=.05)
    g.box((x, y + yo, PL_H + 1.0), (2.8, .95, .08), 'city_alloy', coat(g, '#8A6A50', PL_H + 1, PL_H + 1.1, ao=0))
    # goods: round fruit (coral, leaf, cream), a crate, or little bells
    r = g.rnd
    if k % 3 == 2:
        for j in range(0, 4, 2):   # (C1c: two bells, not four, for the arcade's budget)
            bx = x - .9 + j * .6
            g.lathe([(p[0] * .22, PL_H + 1.08 + .3 - p[1] * .22) for p in [(.001, -.1), (.35, 0), (.6, .5), (.75, 1.0), (1.0, 1.35)]][::-1], 8, 'city_brass', g.flat('brass_lit'), 1, 1, bx, y + yo, cap_top=False)
    else:
        for j in range(0, 7, 3):   # (C1c: fewer, for the arcade's budget)
            g.blob((x - 1.0 + j * .33 + r.uniform(-.05, .05), y + yo + r.uniform(-.2, .2), PL_H + 1.2), .16, 'city_leaf', g.flat(('coral', 'leaf', '#F2C46A', 'blossom')[(j + k) % 4]), 1)
    g.box((x + .9, y + yo + s * .7, PL_H), (.7, .6, .55), 'city_alloy', coat(g, '#9A7A5A', PL_H, PL_H + .6, ao=.2))
    # the awning, facing out of the hall
    awning_bow(g, V((x, y + s * .25, PL_H + 2.55)), V((1, 0, 0)), V((0, s, 0)), 2.9, 1.15, key=('#C98872', '#B9798A', 'cream')[k % 3])   # (C1c) dusty, in the palette
    lantern(g, x - .9, y + yo, PL_H + 2.2, .32)


def stalls(g):
    k = 0
    for i, x in enumerate([-9.0, -5.4, 5.4, 9.0, -1.8]):
        for y, s in ((-4.6, -1), (4.6, 1)):
            if x == -1.8 and s < 0: continue
            stall(g, x, y, s, k); k += 1
    # porters' handcart and a bench in the central bay
    g.box((CREST - 1.0, 1.2, PL_H), (1.4, .8, .5), 'city_alloy', coat(g, '#8A6A50', PL_H, PL_H + .6, ao=.2))


def ends(g):
    """the two end screens: a saidstone wall under each curl with one great open arch (the open vowel) and a sign over
    the left one"""
    for x0, s in ((-12.9, -1), (12.9, 1)):
        a = (x0, -4.6) if s < 0 else (x0, 4.6)
        b = (x0, 4.6) if s < 0 else (x0, -4.6)
        f = Facade(g, a, b, PL_H, 6.4 if s < 0 else 6.9, thick=.4, key=WALL, mat='city_stone')
        f.add(u=4.6, v=0, w=3.6, h=4.9, kind='arch', fill='open', frame=.3, key='cream', sill=False)
        f.build()
        for y in (-4.6, 4.6):
            pilaster(g, x0 + s * .15, y, PL_H, (6.4 if s < 0 else 6.9) - PL_H, .55, .55, key='cream', flare=.16)
    sign_board(g, V((-13.35, 0, 6.0)), V((0, 1, 0)), V((-1, 0, 0)), 3.4, .7, rows=1)
    sign_board(g, V((CREST - 2.2, -6.2, roof_line(CREST - 2.2) - .85)), V((1, 0, 0)), V((0, -1, 0)), 4.2, .75, rows=1)
    for x in (CREST - 2.2 - 2.6, CREST - 2.2 + 2.6):
        tube_line(g, [V((x, -6.2, roof_line(CREST - 2.2) - .45)), V((x, -6.0, roof_line(x) + .5))], .03, 'city_brass', g.flat('brass'))


def arcade(g):
    """(C1c, the concept sheet's market) an arcade along both long sides: between each pair of columns a tall oval arch
    (a brass ribbon, its head an ellipse 1:1.6 rising into the roof's edge), and a draped awning of cream weft swagging from column to column under it"""
    for y, s in ((COLS_Y[0], -1), (COLS_Y[1], 1)):
        for i in range(len(COLS_X) - 1):
            xa, xb = COLS_X[i], COLS_X[i + 1]; xm = (xa + xb) / 2; hw = (xb - xa) / 2 - .3
            top = min(roof_line(xa), roof_line(xb)) + .9 * (1 - (y / HALF_W) ** 2) - .45
            spring = top - hw * 1.6 * .75
            pts = [V((xm - math.cos(math.pi * k / 12) * hw, y + s * .05, spring + math.sin(math.pi * k / 12) * hw * 1.6 * .75)) for k in range(13)]
            pts = [V((xa + .25, y + s * .05, spring - 2.2))] + pts + [V((xb - .25, y + s * .05, spring - 2.2))]
            g.ribbon(pts, .4, .24, 'city_brass', g.paint('brass', top='#F2D49A', z0=spring - 2.2, z1=top, ao=0), up=V((0, 1, 0)))
            # the drape: a swag of cream weft from column to column, hanging 1.3 m at its middle, standing out a little
            n = 10; zt = spring - 1.6; rows = []
            for r_ in range(3):
                row = []
                for k in range(n + 1):
                    t = k / n; x = xa + .3 + (xb - xa - .6) * t; sag = 1.3 * math.sin(math.pi * t) * (.35 + .65 * r_ / 2)
                    row.append(V((x, y + s * (.25 + .35 * math.sin(math.pi * t) * r_ / 2), zt - sag - .25 * r_)))
                rows.append(row)
            col = lambda p: srgb_mix(lin(PAL['cream']), lin('#D9B9A6'), .5 * max(0., min(1., (zt - p.z) / 1.8)))
            g.new_part()
            for r_ in range(2):
                for k in range(n):
                    g.face([rows[r_][k], rows[r_][k + 1], rows[r_ + 1][k + 1], rows[r_ + 1][k]], 'city_weft', col, smooth=True)


def rails(g):
    for y in (-PL_D / 2 + .35, PL_D / 2 - .35):
        for xa, xb in ((-13.2, CREST - 2.2 - 3.4), (CREST - 2.2 + 3.4, 13.2)):
            rail(g, [(xa, y), (xb, y)], PL_H + .05, .85, 1.8, curl=.15)


def build(g):
    plinth(g); columns(g); roof(g); cupola(g); stalls(g); ends(g); arcade(g); rails(g)
    tree(g, -15.6, -6.0, 0, 4.6, pink=True)
    tree(g, 15.8, 5.6, 0, 4.0, pink=False)


if __name__ == '__main__':
    run('hero-market', {'a': build}, remap=HERO_REMAP)
