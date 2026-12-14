"""Hero building: the home-stack (task C1b). One variant, `city-hero-homestack-a`.

Five lines (TASK-C1b-NOTES.md):
- For: homes stacked high where ground is short; five dwellings, each its own shape, sharing one stair.
- Who: families; a gardener on the roof.
- Silhouette: a tall stack of offset dwellings (wide, narrow, wide, narrow, small), each a little turned, with ribbon
  balconies and a spiral stair up one side, crowned by a roof garden and a blossom tree.
- Focal: the rare-word balcony near the top that curls out like a spoken vowel, with the tree above it.
- Eye enters: at the curling balcony and the blossom, then down the lit windows of the stack.

Layout (Blender: Z up, front -Y, origin at the ground centre): dwellings L1-L5 from 0 to 19 m, each a rounded block turned
a little about its own centre; floor plates between them stand out 0.4 m (shadow lines); the spiral stair at x 6.2,
y 1.0; the vowel balcony off L4's front-left at 15 m; the roof garden on L5.
"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run, PAL, lin, srgb_mix, bell_profile
from mathutils import Vector as V
from hero_parts import (HERO_REMAP, rplan, offset, prism, slab, loft, cap, Facade, awning_bow, tube_line, column, pilaster, cornice,
                        rail, balcony, bell_vent, sign_board, lamp_bracket, coat, grime)
from city_parts import tree

# each dwelling: width, depth, corner radius, bottom, top, turn (rad), centre offset (x, y), wall colour
LEVELS = [
    (9.6, 7.4, 1.6, 0.0, 4.4, 0.00, (0.0, 0.0), '#E8B4A2'),
    (7.6, 6.6, 1.3, 4.8, 8.2, 0.10, (.7, .35), '#F0C9B4'),
    (8.8, 6.2, 1.8, 8.6, 12.0, -0.09, (-.55, -.2), '#D9A090'),
    (6.6, 6.4, 1.2, 12.4, 15.6, 0.17, (.45, .45), '#F3D2BE'),
    (6.8, 5.4, 1.9, 16.0, 19.0, -0.05, (-.2, .1), '#E7B3A2'),
]
STAIR = (6.4, 1.2)


def T(yaw, ox, oy):
    c, s = math.cos(yaw), math.sin(yaw)
    return lambda x, y: (ox + c * x - s * y, oy + s * x + c * y)


def dwelling(g, k):
    w, d, r, z0, z1, yaw, (ox, oy), key = LEVELS[k]
    R = T(yaw, ox, oy)
    plan = [R(x, y) for x, y in rplan(w, d, r, 4)]
    prism(g, [R(x, y) for x, y in rplan(w - .5, d - .5, r * .8, 4)], z0, z1, 'city_stone', grime(g, key, z0 - 1, z1), ch=0, top=k == 4)
    # the front: a facade slab on the straight of the front face; the right side gets one too
    fr = Facade(g, R(-w / 2 + r, -d / 2), R(w / 2 - r, -d / 2), z0, z1, thick=.3, key=key, mat='city_stone')
    L = w - 2 * r
    if k == 0:
        fr.add(u=L * .3, v=0, w=1.25, h=2.6, kind='arch', fill='door', awning=True, awning_key='violet', frame=.16)
        fr.add(u=L * .76, v=.75, w=2.1, h=2.0, kind='hatch', fill='window', lit=.85)
    else:
        n = 2 if L > 3.2 else 1
        for i in range(n):
            u = L * (i + 1) / (n + 1)
            fr.add(u=u, v=.75, w=.95 if k != 3 else .8, h=2.0, kind='arch' if (k + i) % 2 == 0 else 'oval', fill='window' if (k + i) % 3 else 'glass', lit=.35 + .3 * ((k * 3 + i) % 3))
    fr.build()
    sd = Facade(g, R(w / 2, -d / 2 + r), R(w / 2, d / 2 - r), z0, z1, thick=.3, key=key, mat='city_stone')
    sd.add(u=(d - 2 * r) / 2, v=.9, w=.75, h=1.6, kind='arch', fill='window' if k % 2 else 'glass', lit=.5)
    sd.build()
    ld = Facade(g, R(-w / 2, d / 2 - r), R(-w / 2, -d / 2 + r), z0, z1, thick=.3, key=key, mat='city_stone')
    if k in (1, 3):
        ld.add(u=(d - 2 * r) / 2, v=1.0, w=.6, h=1.0, kind='oval', fill='window', lit=.6)
    ld.build()
    # the back (toward the upper town's walks): one window a floor
    bk = Facade(g, R(w / 2 - r, d / 2), R(-w / 2 + r, d / 2), z0, z1, thick=.3, key=key, mat='city_stone')
    bk.add(u=L * .5, v=1.0, w=.8, h=1.5, kind='arch', fill='glass')
    bk.build()
    # the floor plate over it: a cream slab standing out 0.4 m, a shadow line under it, its front edge a ribbon
    if k < 4:
        nz = LEVELS[k + 1][3]
        slab(g, offset(plan, .4), lambda x, y: z1, nz - z1, 'city_stone', coat(g, 'cream', z1, nz, ao=0), edge=coat(g, 'cream', z1 - .5, nz + .2, ao=0))
        g.ribbon([V((*R(x, -d / 2 - .45), z1 + .02)) for x in [-w / 2 - .2 + i * (w + .4) / 6 for i in range(7)]], .12, .05, 'city_brass', g.flat('brass'), curl=.25)
    # (C1c, the concept sheet) every floor its own awning (weft, bowed, dusty rose or dusk violet in turn) over the front's
    # first window, and plants spilling from the floor plate's front edge and its corner
    if k > 0:
        u = L / (2 if L > 3.2 else 1) / (1.5 if L > 3.2 else 2)
        c = V((*R(-w / 2 + r + u, -d / 2 - .25), z0 + 2.75))
        ax = V((*R(1, 0), 0)) - V((*R(0, 0), 0)); out = V((*R(0, -1), 0)) - V((*R(0, 0), 0))
        awning_bow(g, c, ax.normalized(), out.normalized(), 1.7, .9, key=('#B9798A', '#86749A')[k % 2])
    for j, (x, dz) in enumerate(((-w / 2 + .2, 0), (-w / 2 + 1.0, -.25), (w / 2 - .3, 0))):
        if (k + j) % 3 == 2: continue
        p = V((*R(x, -d / 2 - .35), z1 + .3 + dz))
        g.blob(p, .55, 'city_leaf', g.flat(('leaf', 'leaf_teal')[(k + j) % 2]), 1, 1.1)
        g.blob(p + V((0, 0, -.7)), .38, 'city_leaf', g.flat('leaf'), 1, 1.4)
    return R


def roof_garden(g):
    w, d, r, z0, z1, yaw, (ox, oy), key = LEVELS[4]
    R = T(yaw, ox, oy)
    plan = [R(x, y) for x, y in rplan(w, d, r, 4)]
    slab(g, offset(plan, .45), lambda x, y: z1, .35, 'city_stone', coat(g, 'cream', z1, z1 + .4, ao=0))
    # a planting bed, round shrubs, the blossom tree, a rail round the edge, a little bell-roofed stair hood
    prism(g, [R(x, y) for x, y in rplan(w - 2.2, d - 2.0, r * .6, 3, .4, .6)], z1 + .35, z1 + .75, 'city_stone', coat(g, 'stone_shade', z1, z1 + .8, ao=0), ch=.04)
    for i, (x, y, s) in enumerate(((-1.6, 1.0, .7), (1.8, 1.4, .6), (.8, -.2, .5), (-2.2, -.6, .55))):
        p = R(x, y); g.blob((p[0], p[1], z1 + .85), s, 'city_leaf', g.paint('leaf' if i % 2 else 'leaf_teal', z0=z1, z1=z1 + 1.6, ao=.2), 1, .8)
    p = R(-.4, .9); tree(g, p[0], p[1], z1 + .7, 4.6, pink=True)
    ring = [R(x, y) for x, y in rplan(w + .5, d + .5, r + .2, 3)]
    rail(g, ring + ring[:1], z1 + .35, .95, 1.3, curl=0)
    hp = R(2.3, 1.6)
    prism(g, [(hp[0] + x, hp[1] + y) for x, y in rplan(1.6, 1.6, .5, 3)], z1 + .35, z1 + 2.6, 'city_stone', coat(g, 'stone', z1, z1 + 2.6, ao=.3), ch=.05)
    g.lathe([(1.15, z1 + 2.55), (1.2, z1 + 2.7), (.9, z1 + 3.0), (.4, z1 + 3.6), (.12, z1 + 4.0), (.001, z1 + 4.1)], 12, 'city_brass', g.paint('brass', z0=z1 + 2.5, z1=z1 + 4.1, ao=0), 1, 1, hp[0], hp[1])
    bell_vent(g, *R(-2.6, 1.8), z1 + .35, 1.4, .18)


def vowel_balcony(g):
    """the focal: off L4's front-left corner, a band of cream saidstone comes out of the wall, runs along the front as a
    walkable balcony, then lifts and rolls up and back into a great curl, like a spoken vowel (an open O leaving a mouth);
    a brass rail rides its inner edge; a teal said seam along its rim where it was compiled (the building's one rare word)"""
    w, d, r, z0, z1, yaw, (ox, oy), key = LEVELS[3]
    R = T(yaw, ox, oy); z = z0 + .1
    path = []
    # out of the wall, along the front (2.5 m out)
    for i in range(7):
        t = i / 6
        x = -w / 2 + .6 - t * 2.6; y = -d / 2 - .2 - t * 1.6
        path.append(V((*R(x, y), z)))
    for i in range(1, 7):
        t = i / 6
        x = -w / 2 - 2.0 + t * 4.2; y = -d / 2 - 2.3 - .35 * math.sin(t * math.pi)
        path.append(V((*R(x, y), z)))
    # the curl: rising forward and rolling up and back over itself (a spiral in the plane across the front)
    end = path[-1]; ax = V((*R(1, 0), 0)) - V((*R(0, 0), 0)); ax.normalize()
    out = V((*R(0, -1), 0)) - V((*R(0, 0), 0)); out.normalize()
    for i in range(1, 15):
        a = i / 14 * math.pi * 1.7; rr = 1.5 * (1 - i / 26)
        path.append(end + ax * (math.sin(a) * rr) + out * (.2 * i / 14) + V((0, 0, (1 - math.cos(a)) * rr)))
    g.ribbon(path, 1.25, .2, 'city_stone', g.paint('cream', z0=z - 1, z1=z + 3, ao=0), up=V((0, 0, 1)))
    # its underside's shade, a seam of hard light along the outer rim
    g.ribbon([p + out * .62 + V((0, 0, .11)) for p in path[:13]], .05, .03, 'city_light', [.7, .7, .7])
    # brackets under the walkable part
    for p in path[2:12:3]:
        tube_line(g, [p - out * .4 + V((0, 0, -1.3)), p + V((0, 0, -.5)), p + out * .4 + V((0, 0, -.12))], .05, 'city_brass', g.flat('brass'))
    rail(g, [(p + out * .5).to_2d() for p in path[1:13]], z + .1, .95, 1.1, curl=.25)
    # a door out onto it from L4
    return path


def stair(g):
    """the shared spiral stair: a flared brass post, treads round it, a helical rail of brass that curls at the top"""
    sx, sy = STAIR; top = 16.0
    column(g, sx, sy, 0, top + 1.2, .16, mat='city_brass', key='brass', seg=8, capital=False)
    n = 48; rail_pts = []
    for i in range(n):
        a = i / n * math.pi * 2 * 4.0 + 1.2
        z = .2 + i / n * top
        c = V((sx + math.cos(a) * .8, sy + math.sin(a) * .8, z))
        g.box((c.x, c.y, c.z), (.9 if abs(math.cos(a)) > .7 else .45, .45 if abs(math.cos(a)) > .7 else .9, .08), 'city_alloy', coat(g, 'alloy', z, z + .1, ao=0))
        rail_pts.append(V((sx + math.cos(a) * 1.25, sy + math.sin(a) * 1.25, z + .95)))
    tube_line(g, rail_pts, .035, 'city_brass', g.flat('brass_lit'))
    # a thin outer cage of alloy ribs so the stair reads as one tall shape (bands every 2 m)
    for k in range(5):
        a = k / 5 * math.pi * 2
        column(g, sx + math.cos(a) * 1.35, sy + math.sin(a) * 1.35, 0, top + .4, .05, mat='city_alloy', key='alloy', seg=6, capital=False)
    for z in [2.0 * i for i in range(1, 9)]:
        g.lathe([(1.36, z - .03), (1.4, z), (1.36, z + .03)], 12, 'city_alloy', g.flat('alloy'), 1, 1, sx, sy, cap_top=False)


def street(g):
    # the stack's foot: a flared plinth, a shop sign, lamps, a bench and a little garden bed
    w, d, r, z0, z1, yaw, (ox, oy), key = LEVELS[0]
    prism(g, rplan(w + .9, d + .9, r + .4, 4), -.1, .35, 'city_stone', coat(g, 'stone_shade', 0, .4, ao=.4), ch=.04, flare=.25)
    sign_board(g, V((-w / 2 + r + (w - 2 * r) * .76, -d / 2 - .34, 3.2)), V((1, 0, 0)), V((0, -1, 0)), 1.8, .5, rows=1)
    for x in (-w / 2 + .3, w / 2 - .3):
        lamp_bracket(g, V((x, -d / 2 - .3, 2.9)), V((0, -1, 0)), 2.9, .55)
    prism(g, rplan(2.4, .9, .35, 3, 2.4, -d / 2 - 1.3), 0, .5, 'city_stone', coat(g, 'stone_shade', 0, .5, ao=.3), ch=.05)
    for i in range(3):
        g.blob((1.6 + i * .8, -d / 2 - 1.3, .75), .45, 'city_leaf', g.paint('leaf', z0=.4, z1=1.3, ao=.2), 1, .8)
    # balconies on L2 and L3 (ribbon slabs with rails), facing the street
    for k, x in ((1, -1.4), (2, 2.3)):
        w2, d2, r2, z0b, z1b, yaw2, (ox2, oy2), _ = LEVELS[k]
        R = T(yaw2, ox2, oy2); p = R(x, -d2 / 2 - .3)
        balcony(g, p[0], p[1], z0b + .55, 2.4, 1.1, yaw2, key='cream')


def build(g):
    for k in range(len(LEVELS)):
        dwelling(g, k)
    roof_garden(g); vowel_balcony(g); stair(g); street(g)


if __name__ == '__main__':
    run('hero-homestack', {'a': build}, remap=HERO_REMAP)
