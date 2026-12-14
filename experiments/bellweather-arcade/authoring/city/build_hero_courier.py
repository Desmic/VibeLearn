"""Hero building: the courier tower (task C1b). One variant, `city-hero-courier-a`.

Five lines (TASK-C1b-NOTES.md):
- For: keeping the couriers: berths where the courier skiffs dock, rest and are said back into shape (the court's berth
  plates, COURIER 15 and COURIER 14 · VACANT, come from here).
- Who: berth-keepers and the couriers themselves; a dock-hand on the top berth.
- Silhouette: a tall octagonal saidstone shaft in four drums that step in as they rise, on a flared podium, with three
  cantilevered berth cradles stepping round it (west, east, west) and a brass crown of listening horns at the top.
- Focal: the top berth with a courier skiff in its cradle, its plate lit, the crown above.
- Eye enters: at the crown and the docked skiff, then down the berths.

Layout (Blender: Z up, front -Y, origin at the ground centre): the podium 11 m across, 1.2 m; drums D1-D4 (radius 3.9,
3.55, 3.2, 2.9 to the faces) from 1.2 to 34 m; berths at 12 m (west), 20.6 m (east), 29 m (west, with the skiff); the
crown 34-41 m.
"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run, PAL, lin, srgb_mix, bell_profile
from mathutils import Vector as V
from hero_parts import (HERO_REMAP, WALL, brass_foot, great_column, curl_roof, rplan, oplan, offset, prism, slab, loft, cap, Facade, awning_bow, tube_line, column, pilaster,
                        cornice, rail, bell_vent, horn, sign_board, lamp_bracket, coat, grime)

DRUMS = [(1.2, 10.2, 3.9), (10.8, 19.2, 3.55), (19.8, 27.6, 3.2), (28.2, 34.0, 2.9)]
BERTHS = [(12.0, math.pi), (20.6, 0.0), (29.0, math.pi)]   # height, the side it leaves from (angle: 0 = east, pi = west)
N = 8
A0 = -math.pi / 2 - math.pi / N   # a face looks straight at the front (-y)


def octagon(r):
    """the octagon's corners for faces at apothem r, counter-clockwise, the first face toward -y"""
    R = r / math.cos(math.pi / N)
    return [(math.cos(A0 + 2 * math.pi * i / N) * R, math.sin(A0 + 2 * math.pi * i / N) * R) for i in range(N)]


def face_angle(i):
    return A0 + 2 * math.pi * (i + .5) / N


def drum(g, k, z0, z1, r):
    pts = octagon(r)
    # the core behind the faces (a plain octagon, set back by the slab's depth)
    prism(g, octagon(r - .3), z0, z1, 'city_stone', grime(g, WALL, z0 - 2, z1), ch=0, top=False)
    for i in range(N):
        a, b = pts[i], pts[(i + 1) % N]
        f = Facade(g, a, b, z0, z1, thick=.3, key=WALL if (i + k) % 2 else '#F3D0BE', mat='city_stone'); f.res = 6
        L = f.len; ang = face_angle(i)
        front = abs(math.sin(ang) + 1) < .05
        side_berth = any(abs(((ang - s + math.pi) % (2 * math.pi)) - math.pi) < .2 and z0 < h < z1 + 1.5 for h, s in BERTHS)
        h = z1 - z0
        if k == 0 and front:
            f.add(u=L / 2, v=0, w=1.6, h=3.1, kind='arch', fill='door', awning=True, awning_key='#2A766B', frame=.2)
            f.add(u=L / 2, v=5.0, w=.85, h=1.4, kind='oval', fill='window', lit=.9)
        elif k == 0:
            f.add(u=L / 2, v=1.6, w=.95, h=3.4, kind='arch', fill='glass' if i % 2 else 'window', lit=.45)
        elif side_berth:
            # the berth door: a tall arch onto the cradle
            f.add(u=L / 2, v=.4, w=1.3, h=3.0, kind='arch', fill='door', frame=.18)
        elif k == 1 or k == 2:
            # one tall glazed arch per face (the concept's long windows), brass-gridded
            f.add(u=L / 2, v=.9, w=1.1, h=h - 2.2, kind='arch', fill='glass' if (i + k) % 3 else 'window', lit=.5, grid=(1, 3), frame=.14)
        else:
            f.add(u=L / 2, v=1.6, w=.9, h=1.45, kind='oval', fill='window', lit=.7 if i % 2 == 0 else .3)
        f.build()
    # corner pilasters with bell flares (they also close the faces' joins)
    for x, y in pts:
        pilaster(g, x * 1.02, y * 1.02, z0, z1 - z0 - .2, .5, .5, key='cream', flare=0, foot=(k == 0))
    # the setback: a cornice ring (a ribbon round the drum, slightly proud) and the next drum's floor
    ring = octagon(r + .42)
    ring = ring + ring[:1]
    g.ribbon([V((x, y, z1 + .05)) for x, y in ring], .6, .14, 'city_stone', g.paint('cream', z0=z1 - .5, z1=z1 + .3, ao=0), closed=False)
    prism(g, octagon(r + .25), z1, z1 + .6, 'city_stone', coat(g, 'cream', z1, z1 + .6, ao=0), ch=.05)
    # a brass band at each storey line inside the drum (no straight run over 2 m without a band)
    for zz in [z0 + (z1 - z0) * t for t in (.5,)]:
        g.ribbon([V((x * 1.012, y * 1.012, zz)) for x, y in octagon(r + .02) + octagon(r + .02)[:1]], .1, .05, 'city_brass', g.flat('brass'))


def podium(g):
    plan = octagon(5.4)
    prism(g, plan, 0, 1.2, 'city_stone', coat(g, 'stone_shade', 0, 1.3, ao=.5), ch=.06, flare=.45)
    # the tower's bell foot: a great brass skirt flaring from the first drum down to the podium (1.8x)
    g.lathe([(6.6, 1.2), (5.9, 1.45), (5.0, 2.1), (4.45, 3.0), (4.2, 3.8), (4.28, 3.95), (4.15, 4.05)], N * 2, 'city_brass', g.paint('brass', top='#F2D49A', z0=1.2, z1=4.1, ao=.1), 1, 1, 0, 0, cap_top=False, a0=A0)
    # steps up to the door, and two lamps
    for k in range(3):
        prism(g, rplan(3.6, .5 * (3 - k), .12, 2, 0, -5.4 - .25 * (3 - k) + .1), 0, 1.2 * (k + 1) / 3, 'city_stone', coat(g, 'stone_lit', 0, 1.2, ao=.2), ch=.03)
    for x in (-2.3, 2.3):
        column(g, x, -5.6, 0, 3.4, .1, mat='city_brass', key='brass', seg=8, capital=False)
        g.lathe([(.26, 3.3), (.2, 3.55), (.08, 3.75), (.001, 3.8)], 8, 'city_brass', g.flat('brass_lit'), 1, 1, x, -5.6)
        g.blob((x, -5.6, 3.2), .17, 'city_window', [1, .95, .8], 1)
    sign_board(g, V((0, -3.95 - .32, 4.15)), V((1, 0, 0)), V((0, -1, 0)), 2.4, .6, rows=1)


def skiff(g, c, yaw):
    """a courier skiff (as the court's berth holds): a long cream porcelain hull with a brass rim, a teal said seam along
    its side, a low glass canopy, two small flared fins"""
    c = V(c); ca, sa = math.cos(yaw), math.sin(yaw)
    def W(x, y, z): return c + V((ca * x - sa * y, sa * x + ca * y, z))
    prof = [(.001, -2.2), (.35, -1.9), (.6, -1.2), (.7, 0), (.62, 1.2), (.4, 1.9), (.001, 2.2)]
    g.new_part()
    rings = []
    for r, x in prof:
        ring = []
        for k in range(12):
            a = 2 * math.pi * k / 12
            ring.append(W(x, math.cos(a) * r, math.sin(a) * r * .55))
        rings.append(ring)
    for j in range(len(rings) - 1):
        for k in range(12):
            k2 = (k + 1) % 12
            g.face([rings[j][k], rings[j][k2], rings[j + 1][k2], rings[j + 1][k]], 'city_stone', coat(g, 'cream', c.z - .5, c.z + .5, ao=0), smooth=True, away=c)
    g.ribbon([W(x, .66 * (1 - (x / 2.1) ** 2) ** .5 + .01, .02) for x in [-1.9 + i * .38 for i in range(11)]], .05, .02, 'city_light', [.7, .7, .7])
    g.ribbon([W(x, -.66 * (1 - (x / 2.1) ** 2) ** .5 - .01, .02) for x in [-1.9 + i * .38 for i in range(11)]], .05, .02, 'city_light', [.7, .7, .7])
    g.blob(tuple(W(.2, 0, .32)), .5, 'city_glass', g.flat('#4A6A86'), 1, .55)
    for s in (-1, 1):
        g.ribbon([W(-1.6, s * .4, .05), W(-2.0, s * .75, .3)], .3, .04, 'city_brass', g.flat('brass'), curl=.08)


def berth(g, h, side, with_skiff):
    """a berth: a ring gallery all round the tower (a brass-edged deck on curved brass brackets, a rail on its rim), and on
    the berth's side a cradle reaching out from it with two alloy arms that hold a skiff; the berth plate by the door"""
    r = DRUMS[[i for i, d in enumerate(DRUMS) if d[0] - .6 <= h <= d[1] + .6][0]][2]
    R = r / math.cos(math.pi / N) + .3
    ring = oplan(R + 1.9, R + 1.9, 16)
    slab(g, ring, lambda x, y: h - .3, .3, 'city_alloy', coat(g, 'cream', h - 1, h, ao=0), edge=g.paint('brass', top='#F2D49A', z0=h - 1, z1=h, ao=0))
    for k in range(10):
        a = 2 * math.pi * k / 10
        tube_line(g, [V((math.cos(a) * (R - .3), math.sin(a) * (R - .3), h - 2.4)), V((math.cos(a) * (R + .6), math.sin(a) * (R + .6), h - 1.0)), V((math.cos(a) * (R + 1.6), math.sin(a) * (R + 1.6), h - .32))], .08, 'city_brass', g.flat('brass'))
    rr = oplan(R + 1.7, R + 1.7, 16)
    ca, sa = math.cos(side), math.sin(side)
    def W(x, y, z=0.): return V((ca * x - sa * y, sa * x + ca * y, z))     # x out from the face, y along it
    # the rail, open where the cradle leaves
    pts = [p for p in rr if (V((*p, 0)).normalized().dot(V((ca, sa, 0)))) < .9]
    k0 = max(range(len(rr)), key=lambda i: (V((*rr[i], 0)).normalized().dot(V((ca, sa, 0)))))
    order = [rr[(k0 + j) % len(rr)] for j in range(len(rr))]
    run_pts = [p for p in order if V((*p, 0)).normalized().dot(V((ca, sa, 0))) < .92]
    rail(g, run_pts, h, 1.0, 2.4, curl=.22)
    # the cradle
    out = 5.0; wide = 3.2
    plan = [(p.x, p.y) for p in [W(x, y) for x, y in rplan(out, wide, 1.2, 4, R + 1.4 + out / 2, 0)]]
    slab(g, plan, lambda x, y: h - .28, .28, 'city_alloy', coat(g, 'alloy', h - 1, h, ao=0), edge=g.paint('brass', z0=h - 1, z1=h, ao=0))
    for y in (-wide * .32, wide * .32):
        tube_line(g, [W(R - .2, y, h - 2.8), W(R + 2.0, y, h - 1.6), W(R + 1.4 + out - .6, y, h - .3)], .09, 'city_brass', g.flat('brass'))
    for x in (R + 2.4, R + 5.0):
        pts2 = [W(x, y, h + .15 + .6 * (y / 1.1) ** 2) for y in [-1.1 + i * .275 for i in range(9)]]
        g.ribbon(pts2, .22, .1, 'city_alloy', g.flat('alloy'), up=W(1, 0, 0).normalized(), curl=.12)
    if with_skiff:
        skiff(g, W(R + 3.7, 0, h + .85), side)
    pa = W(r + .34, 1.25, h + 2.0)
    sign_board(g, pa, W(0, 1, 0).normalized(), W(1, 0, 0).normalized(), .9, .32, rows=1)


def crown(g):
    z0 = DRUMS[-1][1] + .6
    r = DRUMS[-1][2]
    # a brass ring platform wider than the drum, a rail round it, a central mast, six listening horns turned out and up
    plan = oplan(r + 1.6, r + 1.6, 16)
    slab(g, plan, lambda x, y: z0, .3, 'city_brass', g.paint('brass', z0=z0, z1=z0 + .4, ao=0), edge=g.paint('brass_lit', z0=z0, z1=z0 + .4, ao=0))
    for k in range(10):
        a = 2 * math.pi * k / 10
        tube_line(g, [V((math.cos(a) * (r - .2), math.sin(a) * (r - .2), z0 - 2.2)), V((math.cos(a) * (r + 1.3), math.sin(a) * (r + 1.3), z0 - .02))], .07, 'city_brass', g.flat('brass'))
    ring = oplan(r + 1.35, r + 1.35, 20)
    rail(g, ring + ring[:1], z0 + .3, .95, 2.4, curl=0)
    # the drum of the crown: a little lantern room with round windows
    prism(g, octagon(1.62), z0 + .3, z0 + 3.4, 'city_stone', coat(g, 'cream', z0, z0 + 3.4, ao=.3), ch=.08, flare=.25)
    for i, (a, b) in enumerate(zip(octagon(1.9), octagon(1.9)[1:] + octagon(1.9)[:1])):
        f = Facade(g, a, b, z0 + .3, z0 + 3.4, thick=.22, key='cream', mat='city_stone'); f.res = 5
        f.add(u=f.len / 2, v=.35, w=.7, h=2.4, kind='arch', fill='glass', grid=(1, 2), frame=.08)
        f.build()
    zb = z0 + 3.4
    # a flared brass eave (a bell's lip), then a golden onion dome rising to the mast
    g.lathe([(3.4, zb - .1), (3.5, zb + .05), (3.0, zb + .25), (2.3, zb + .4), (2.1, zb + .55)], 24, 'city_brass', g.paint('brass', top='#F2D49A', z0=zb, z1=zb + .6, ao=0), 1, 1, 0, 0, cap_top=False)
    g.lathe([(2.1, zb + .5), (2.25, zb + 1.1), (2.0, zb + 1.8), (1.4, zb + 2.4), (.7, zb + 2.8), (.3, zb + 3.0)], 20, 'city_brass', g.paint('brass', top='#F2D49A', z0=zb, z1=zb + 3, ao=0), 1, 1, 0, 0, cap_top=False)
    for k in range(6):
        a = 2 * math.pi * k / 6 + .3
        base = (math.cos(a) * .4, math.sin(a) * .4, zb + 2.3)
        horn(g, (math.cos(a) * 1.6, math.sin(a) * 1.6, zb + 1.4), (math.cos(a), math.sin(a), .5 + .25 * (k % 2)), 1.7 + .3 * (k % 3), .8)
    # the mast, a beacon ring of hard light (small), and a held-note finial
    column(g, 0, 0, zb + 2.9, 3.4, .12, mat='city_brass', key='brass', seg=8, capital=False)
    g.lathe([(.45, zb + 4.6), (.5, zb + 4.7), (.45, zb + 4.8)], 16, 'city_light', [.8, .8, .8], 1, 1, 0, 0, cap_top=False)
    g.blob((0, 0, zb + 6.4), .26, 'city_brass', g.flat('brass_lit'), 1)


def build(g):
    podium(g)
    for k, (z0, z1, r) in enumerate(DRUMS):
        drum(g, k, z0, z1, r)
    for i, (h, side) in enumerate(BERTHS):
        berth(g, h, side, with_skiff=(i == 2))
    crown(g)


if __name__ == '__main__':
    run('hero-courier', {'a': build}, remap=HERO_REMAP)
