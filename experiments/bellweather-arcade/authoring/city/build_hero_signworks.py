"""Hero building: the sign-works (task C1b). Variants: `city-hero-signworks-a` (the house and its rack) and
`city-hero-signworks-pane` (one pane of the rack, which the game slides up and down: CITY_MOVERS).

Five lines (TASK-C1b-NOTES.md):
- For: making and re-reading the town's signs; new panes are tested on the rack before they go up in the streets.
- Who: sign-keepers and glyph-cutters; a reader on the rack's walkway (people are not in this task: the walkway waits).
- Silhouette: a narrow, tall workshop of three stepped bays whose curved roofs climb left to right, each roof lifting at
  its end like a page, with the open grown-alloy sign rack standing proud of the facade like a tall easel, taller than
  the house.
- Focal: the moving panes: five dark panes with live glyph lines sliding slowly up and down the rack, out of step.
- Eye enters: at the rack's top pane, then down the panes to the shop's arched door and its awning.

Layout (Blender: Z up, front -Y, origin at the ground centre): bays A (x -6.4..-2.2, 9.5 m), B (x -2.2..2.4, 12.5 m),
C (x 2.4..6.4, 15.5 m), 8 m deep; the rack's masts at x -6.0 and -0.2, y -5.4, 18 m; its walkway at 7 m; the panes'
slots at x -3.1, y -5.25, z 2.3, 4.7 (below the walk) and 9.3, 11.7, 14.1 (above).
"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run, PAL, lin, srgb_mix, bell_profile
from mathutils import Vector as V
from hero_parts import (HERO_REMAP, WALL, brass_foot, rplan, offset, prism, slab, loft, Facade, awning_bow, tube_line, column, pilaster, cornice, rail,
                        balcony, bell_vent, horn, sign_board, lamp_bracket, coat, grime)
from city_parts import tree

DEPTH = 8.0
BAYS = [(-6.4, -2.2, 9.5, '#EFC6B2'), (-2.2, 2.4, 12.5, '#F3D2BE'), (2.4, 6.4, 15.5, '#EFC6B2')]
FY = -DEPTH / 2 - .32
RACK_Y = -5.4
MASTS = (-6.0, -.2)
WALK = 7.0
PANE_X, PANE_Y, PANE_W, PANE_H = -3.1, -5.25, 4.6, 1.6
SLOTS = [2.3, 4.7, 9.3, 11.7, 14.1]


def roof_curve(x0, x1, top):
    """a bay's roof underside: rising toward the right and lifting at its right end (a page lifting off)"""
    def z(x, y):
        t = (x - x0) / (x1 - x0)
        return top + .25 + .9 * t * t + .6 * max(0, t - .78) ** 1.5 * 6 - .04 * abs(y)
    return z


def bays(g):
    prism(g, offset(rplan(12.8, DEPTH, 1.0, 4), .12), 0, .9, 'city_stone', coat(g, 'stone_shade', 0, 1, ao=.5), ch=.05, flare=.28)
    for i, (x0, x1, top, key) in enumerate(BAYS):
        radii = (1.0 if i == 2 else 0, 1.0 if i == 2 else 0, 1.0 if i == 0 else 0, 1.0 if i == 0 else 0)
        prism(g, rplan(x1 - x0, DEPTH, 1.0, 4, (x0 + x1) / 2, 0, radii=radii), .85, top + .3, 'city_stone', grime(g, key, 0, top), ch=0)
        # the bay's own swept roof: cream edge, coral top, a brass lip that curls at the lifting end
        zf = roof_curve(x0, x1, top)
        plan = rplan(x1 - x0 + .9, DEPTH + 1.1, .5, 3, (x0 + x1) / 2, 0)
        slab(g, plan, zf, .32, 'city_weft', coat(g, '#7E6AA6', top, top + 3, ao=0, top='#B29CCB'), edge=coat(g, 'brass', top, top + 3, ao=0))
        g.ribbon([V((x0 - .45 + k * (x1 - x0 + .9) / 8, FY - .62, zf(x0 - .45 + k * (x1 - x0 + .9) / 8, -DEPTH / 2) + .33)) for k in range(9)], .14, .04,
                 'city_brass', g.paint('brass_lit', z0=top, z1=top + 3, ao=0), curl=.3)
        # a cornice band under each roof's edge
        cornice(g, [(x0 + .05, FY - .18), (x1 - .05, FY - .18)], top - .2, .34, .06, key='cream', curl=.2 if i == 2 else 0)


def front(g):
    # the street storey: two wide shop hatches (lantern glass, signs inside), the arched door under an awning in bay B
    f = Facade(g, (-6.4 + .9, FY), (6.4 - .9, FY), 0, 3.6, thick=.32, key='#B97C74', mat='city_stone')
    u = lambda x: x - (-6.4 + .9)
    f.add(u=u(-3.7), v=.7, w=2.6, h=2.2, kind='hatch', fill='window', lit=.75, sill=True)
    f.add(u=u(.1), v=0, w=1.3, h=2.6, kind='arch', fill='door', awning=True, awning_key='#5B4A8E', frame=.18)
    f.add(u=u(3.9), v=.7, w=2.2, h=2.2, kind='hatch', fill='window', lit=.95, sill=True)
    f.build()
    # the floors above, bay by bay: arched windows, an oval at each bay's top, a balcony door on bay C
    for i, (x0, x1, top, key) in enumerate(BAYS):
        fa = Facade(g, (x0 + (1.0 if i == 0 else .15), FY), (x1 - (1.0 if i == 2 else .15), FY), 3.6, top, thick=.32, key=key, mat='city_stone')
        uu = lambda x, x0=x0, i=i: x - (x0 + (1.0 if i == 0 else .15))
        cx = (x0 + x1) / 2
        floors = int((top - 4.2) // 3.0)
        for k in range(floors):
            v = .8 + k * 3.0
            if i == 2 and k == floors - 1:
                fa.add(u=uu(cx), v=v, w=1.2, h=2.4, kind='arch', fill='door', frame=.14)
                continue
            for dx in ((-.95, .95) if x1 - x0 > 4.2 else (-.85, .85)):
                fa.add(u=uu(cx + dx), v=v + .2, w=.8, h=1.75, kind='arch', fill='window' if (k + i + (dx > 0)) % 3 else 'glass', lit=.4 + .2 * ((k + i) % 3))
        fa.add(u=uu(cx), v=top - 3.6 - 1.75, w=.7, h=1.1, kind='oval', fill='window', lit=.9 if i == 1 else .45)
        fa.build()
        # pilasters at the bay's joints, bell flares at their feet
        for x in (x0 + (1.0 if i == 0 else .15), x1 - (1.0 if i == 2 else .15)):
            pilaster(g, x, FY - .12, 3.6, top - 3.9, .36, .26, key='cream', flare=0)
    cornice(g, [(-6.6, FY - .22), (6.6, FY - .22)], 3.62, .42, .07, key='cream', curl=.35)
    # the sign of the works over the door: a long pane in a brass frame, the house's name in the town's glyphs
    sign_board(g, V((.1, FY - .3, 3.05)), V((1, 0, 0)), V((0, -1, 0)), 3.4, .62, rows=1)
    # the bay C balcony (the reader's porch) and lamps by the door
    balcony(g, 4.4, FY - .02, 3.6 + .8 + (int((15.5 - 4.2) // 3.0) - 1) * 3.0, 2.8, 1.2, 0, key='cream')
    for x in (-1.0, 1.2):
        lamp_bracket(g, V((x, FY - .05, 2.9)), V((0, -1, 0)), 2.9, .55)


def sides(g):
    # the left end: a stair of small windows following an inner stair; the right end: a quiet wall with one tall slot
    f = Facade(g, (-6.7, DEPTH / 2 - 1.0), (-6.7, -DEPTH / 2 + 1.0), .9, 9.3, thick=.28, key=WALL, mat='city_stone')
    for k, (u, v) in enumerate(((1.6, .6), (3.0, 2.4), (4.4, 4.2), (3.0, 6.0))):
        f.add(u=u, v=v, w=.6, h=1.0, kind='oval', fill='window' if k % 2 else 'glass', lit=.5)
    f.build()
    r = Facade(g, (6.7, -DEPTH / 2 + 1.0), (6.7, DEPTH / 2 - 1.0), .9, 15.2, thick=.28, key='stone', mat='city_stone')
    r.add(u=3.0, v=3.2, w=.9, h=7.5, kind='arch', fill='glass', frame=.14)
    r.build()
    b = Facade(g, (6.4 - 1.0, DEPTH / 2 + .28), (-6.4 + 1.0, DEPTH / 2 + .28), .9, 9.3, thick=.28, key='stone', mat='city_stone')
    for u in (2.0, 5.2, 8.4):
        b.add(u=u, v=3.4, w=.8, h=1.6, kind='arch', fill='glass')
    b.build()


def rack(g):
    """the sign rack: two grown-alloy masts standing on the street in front of bays A and B (bell flares, a band every 2 m,
    a guide rail of brass on their inner faces), braced back to the house; a walkway at 7 m with a rail; at the top a
    ribbon crossbar whose ends curl, and a little hood of hard light over the top pane"""
    for x in MASTS:
        column(g, x, RACK_Y, 0, 18.0, .22, mat='city_alloy', key='alloy', seg=10, capital=False, flare=1.0)
        brass_foot(g, x, RACK_Y, 0, .3, 1.8)
        # a curling finial: a ribbon spiral off the top
        pts = []
        for k in range(14):
            a = k / 13 * math.pi * 1.6; r = .55 * (1 - k / 16)
            pts.append(V((x + (math.sin(a) * r) * (1 if x < -3 else -1), RACK_Y, 18.0 + .2 + (1 - math.cos(a)) * r)))
        g.ribbon(pts, .16, .05, 'city_brass', g.paint('brass_lit', z0=17, z1=19, ao=0))
        # the guide rail
        side = 1 if x < PANE_X else -1
        tube_line(g, [V((x + side * .24, RACK_Y, 1.0)), V((x + side * .24, RACK_Y, 17.4))], .045, 'city_brass', g.flat('brass'))
        # braces back to the house at three heights
        for z in (5.0, 10.5, 15.0):
            tube_line(g, [V((x, RACK_Y + .1, z)), V((x, RACK_Y + .7, z + .35)), V((x, FY + .02, z + .6))], .07, 'city_alloy', g.flat('alloy'))
    top = [V((MASTS[0] - .9, RACK_Y, 16.9)), V((PANE_X, RACK_Y, 17.3)), V((MASTS[1] + .9, RACK_Y, 16.9))]
    g.ribbon(top, .5, .1, 'city_alloy', g.paint('alloy', z0=16, z1=18, ao=0), up=V((0, -1, 0)), curl=.35)
    # the walkway: a slab between the masts and back to the house, its rail on the street side
    plan = rplan(MASTS[1] - MASTS[0] + 1.2, abs(FY - RACK_Y) + .9, .35, 3, PANE_X, (FY + RACK_Y) / 2 - .25)
    slab(g, plan, lambda x, y: WALK - .2, .2, 'city_alloy', coat(g, 'alloy', WALK - 1, WALK, ao=0))
    rail(g, [(MASTS[0] - .4, RACK_Y - .55), (MASTS[1] + .4, RACK_Y - .55)], WALK, 1.0, 1.15, curl=.25)


def pane(g):
    """one pane of the rack (the mover): a dark field in a brass frame with three rows of live glyph lines, two brass
    carriage clamps either side that ride the guide rails. Its origin is its centre (it is placed at its slot)"""
    sign_board(g, V((0, 0, 0)), V((1, 0, 0)), V((0, -1, 0)), PANE_W, PANE_H, rows=3)
    # the back (seen from the walkway side): plain dark
    g.face([V((PANE_W / 2, .0, -PANE_H / 2)), V((-PANE_W / 2, .0, -PANE_H / 2)), V((-PANE_W / 2, .0, PANE_H / 2)), V((PANE_W / 2, .0, PANE_H / 2))], 'city_body', g.flat('#16262C'))
    for sx in (-1, 1):
        x = sx * (PANE_W / 2 + .32)
        g.box((x, 0, -.35), (.34, .22, .7), 'city_brass', g.paint('brass', z0=-.4, z1=.4, ao=0))
        tube_line(g, [V((sx * PANE_W / 2, 0, 0)), V((x, 0, 0))], .05, 'city_brass', g.flat('brass'))


def roof_gear(g):
    x0, x1, top, _ = BAYS[2]; zf = roof_curve(x0, x1, top)
    # a reading horn on bay C's roof, turned to the street (the works listen for signs read aloud)
    horn(g, (4.0, .8, zf(4.0, .8) + .3), (-.25, -1, .55), 3.2, 1.5)
    column(g, 4.0, .8, zf(4.0, .8) + .2, 1.0, .12, mat='city_brass', key='brass', seg=8)
    bx0, bx1, btop, _ = BAYS[1]; zb = roof_curve(bx0, bx1, btop)
    for x, y in ((-1.2, 2.0), (1.0, 2.4)):
        bell_vent(g, x, y, zb(x, y) + .25, 1.3, .18)
    ax0, ax1, atop, _ = BAYS[0]; za = roof_curve(ax0, ax1, atop)
    # a roof garden on bay A: a parapet rail and a small blossom tree
    rail(g, [(-6.0, -3.2), (-6.0, 3.2), (-2.8, 3.2)], za(-4.3, 0) + .35, .8, 1.4, curl=.2)
    tree(g, -4.6, 1.6, za(-4.6, 1.6) + .3, 3.2, pink=True)


def build(g):
    bays(g); front(g); sides(g); rack(g); roof_gear(g)


if __name__ == '__main__':
    run('hero-signworks', {'a': build, 'pane': pane}, remap=HERO_REMAP)
