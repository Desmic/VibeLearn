"""Hero building: the bell-foundry (task C1b). One variant, `city-hero-foundry-a`.

Five lines (TASK-C1b-NOTES.md):
- For: casting the town's bells; a bell is said into brass here, and the pour is the moment the word sets.
- Who: the founders (bell-sayers in scale aprons) and a crane-keeper on the gantry.
- Silhouette: a long low saidstone hall (base), at its right end an open belfry of four great bell-footed columns
  (body) under a violet weft canopy whose two ends curl (crown); a lean-to bell yard on the left. Low and wide, then tall.
- Focal: the great bell being poured, seen through the 6 m casting arch under the belfry: a crucible tipped on a brass
  gantry, a stream of lumen gold falling into the mould in its pit; above it, last year's great bell hangs in the belfry.
- Eye enters: at the casting arch's glow, then up the columns to the hanging bell and the canopy's curl.
(Revised after the concept sheet of 14 Dec, concepts/25-city-hero-buildings: the kiln stack gave way to the belfry.)

Layout (Blender: Z up, front -Y, origin at the ground centre of the hall): the hall 22 x 11 m, its front a facade slab
(x -9.6..9.6, y -5.55) with the casting arch at x 2.9; behind the arch a bay (x 0.2..5.6, y -5.2..-0.6) open to the
street. The stack at x 10.6, y 2.4, 25 m. The bell yard x -16..-11.
"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run, PAL, lin, srgb_mix, bell_profile
from mathutils import Vector as V
from hero_parts import (HERO_REMAP, WALL, brass_foot, great_column, curl_roof, rplan, oplan, offset, prism, slab, loft, cap, Facade, awning_bow, tube_line, column, pilaster,
                        cornice, rail, balcony, bell_vent, sign_board, lamp_bracket, coat, grime)
from city_parts import tree

L, D, R = 22., 11., 1.4          # the hall's plan
H = 7.0                          # the facade's top
FY = -D / 2 - .35                # the facade's outer face (y)
BAY = (3.2, 8.8)                 # the casting bay between the blocks (x), under the belfry
BAY_BACK = -.6                   # the bay's back wall (y)
ARCH_X, ARCH_W, ARCH_H = 6.0, 4.6, 6.0
BELFRY = (.4, 11.6, -6.5, 5.9)   # the belfry's columns: x0, x1, y0, y1
CANOPY_Z = 15.4


def roof_z(x, y):
    """the hall's roof underside: low over the yard end, climbing toward the stack, a slight crown front to back"""
    t = (x + L / 2) / L
    return H + .15 + .5 * t + .3 * math.sin(t * math.pi) - .05 * abs(y)


def plinth_and_body(g):
    # a darker street storey band (shade saidstone) under the warm wall, a soft flare at the foot
    full = rplan(L, D, R, 5)
    prism(g, offset(full, .12), 0, 1.05, 'city_stone', coat(g, 'stone_shade', 0, 1.1, ao=.5), ch=.05, flare=.3)
    # the two blocks either side of the bay, and the bay's back block (its front face is the bay's back wall)
    wall = grime(g, WALL, 0, H + 2)
    prism(g, rplan(BAY[0] + L / 2, D, R, 5, (-L / 2 + BAY[0]) / 2, 0, radii=(0, 0, R, R)), 1.0, roof_z(BAY[0], 0) + .1, 'city_stone', wall, ch=0)
    prism(g, rplan(L / 2 - BAY[1], D, R, 5, (BAY[1] + L / 2) / 2, 0, radii=(R, R, 0, 0)), 1.0, roof_z(L / 2, 0) + .1, 'city_stone', wall, ch=0)
    prism(g, rplan(BAY[1] - BAY[0], D / 2 - BAY_BACK, .01, 1, sum(BAY) / 2, (BAY_BACK + D / 2) / 2), 0, roof_z(BAY[1], 0) + .1, 'city_stone',
          lambda p: srgb_mix(lin('#2C2238'), lin('#B8683E'), max(0, min(1, 1 - abs(p.z - 1.2) / 4.0)) * .9), ch=0)


def facade(g):
    f = Facade(g, (-L / 2 + R, FY), (L / 2 - R, FY), 0, H, thick=.35, key=WALL, mat='city_stone')
    u = lambda x: x - (-L / 2 + R)
    # left of the arch: tall arched windows below (the hall's working light), small ovals above, one balcony door
    for x in (-7.8, -5.0, -2.2):
        f.add(u=u(x), v=1.1, w=1.5, h=4.2, kind='arch', fill='glass' if x != -5.0 else 'window', lit=.6, grid=(2, 3))
    f.add(u=u(.8), v=0, w=1.25, h=2.55, kind='arch', fill='door', frame=.16)
    # the casting arch (open), its frame band in brass
    f.add(u=u(ARCH_X), v=0, w=ARCH_W, h=ARCH_H, kind='arch', fill='open', frame=.42, key='brass', sill=False)
    # right of the arch: the founders' door under an awning, a small window over it
    f.add(u=u(.8), v=3.6, w=.8, h=1.3, kind='oval', fill='window', lit=.8)
    f.build()
    # pilasters with bell flares between the bays (proud of the slab), a band at the floor line
    for x in (-9.3, -6.4, -3.6, -.6):
        pilaster(g, x, FY - .14, 0, H - .3, .5, .34, key='cream', flare=.0, foot=True)
    # the top cornice: a deep cream band whose ends curl past the corners, and a shade frieze under it
    prism(g, rplan(L - 2 * R + 1.0, .62, .2, 3, 0, FY - .24), H - .42, H - .05, 'city_stone', coat(g, 'cream', H - .5, H, ao=0), ch=.06)
    for s in (-1, 1):   # the cornice's ends curl up and back past the corners (a strip lifting off the page)
        x = s * (L / 2 - R + .5)
        g.ribbon([V((x, FY - .24, H - .23)), V((x + s * .35, FY - .24, H - .23)), V((x + s * .6, FY - .24, H)), V((x + s * .5, FY - .24, H + .3)), V((x + s * .25, FY - .24, H + .28))], .62, .12, 'city_stone', coat(g, 'cream', H - .5, H + .4, ao=0), up=V((0, -1, 0)))
    g.face([V((-L / 2 + R, FY - .01, H - .95)), V((L / 2 - R, FY - .01, H - .95)), V((L / 2 - R, FY - .01, H - .25)), V((-L / 2 + R, FY - .01, H - .25))], 'city_stone', coat(g, 'stone_shade', H - 1, H, ao=0))


def side_walls(g):
    # the yard end: two arched windows; the stack end is the stack
    f = Facade(g, (-L / 2 - .3, D / 2 - R), (-L / 2 - .3, -D / 2 + R), 1.0, H - .2, thick=.3, key=WALL, mat='city_stone')
    f.add(u=2.4, v=.9, w=1.1, h=2.8, kind='arch', fill='window', lit=.4)
    f.add(u=5.8, v=.9, w=1.1, h=2.8, kind='arch', fill='glass')
    f.build()
    # the back: a quiet wall with a row of high ovals (seen from the upper town)
    b = Facade(g, (L / 2 - R, D / 2 + .3), (-L / 2 + R, D / 2 + .3), 1.0, H - .2, thick=.3, key=WALL, mat='city_stone')
    for x in (-7, -3, 1, 5):
        b.add(u=(L / 2 - R) - x, v=4.2, w=.9, h=1.5, kind='oval', fill='glass')
    b.build()


def roof(g):
    plan = offset(rplan(L, D, R, 6), .85)
    slab(g, plan, lambda x, y: roof_z(x, y), .42, 'city_weft', coat(g, '#9C7A5A', H, H + 3, ao=0, top='#CFAA7C'), edge=coat(g, 'brass', H, H + 3, ao=0))
    # standing seams of brass across the roof every 1.8 m (a rhythm, and the roof reads as made)
    for k in range(13):
        x = -L / 2 + .2 + k * 1.8
        if x > BELFRY[0] - .5: break
        g.ribbon([V((x, y, roof_z(x, y) + .45)) for y in [-D / 2 - .7 + j * (D + 1.4) / 8 for j in range(9)]], .09, .07, 'city_brass', g.paint('brass_shade', z0=H, z1=H + 3, ao=0))
    # the underside's shadow reveal (navy) and a brass lip, as the Conservatory's gallery edge
    g.ribbon([V((x, -D / 2 - .85 + .03, roof_z(x, -D / 2) + .43)) for x in [-L / 2 + .6 + i * (L - 1.2) / 12 for i in range(13)]], .14, .05, 'city_brass', g.paint('brass_lit', z0=H, z1=H + 3, ao=0), curl=.3)
    # a raised clerestory monitor along the ridge with lit ovals (the hall's top light), and vents
    mon = rplan(11, 2.6, 1.1, 4, -3.5, 1.0)
    zt = lambda x, y: roof_z(x, y) + .3
    prism(g, mon, roof_z(-3.5, 1) - .2, roof_z(-3.5, 1) + 1.6, 'city_stone', coat(g, 'cream', H + 1, H + 4, ao=.3), ch=.05)
    for i in range(6):
        x = -8.0 + i * 1.8
        g.oval((x, 1.0 - 1.31, roof_z(-3.5, 1) + .75), (0, -1, 0), .55, .9, 'city_window', [.75, .72, .62], 10, .02)
    mz = roof_z(-3.5, 1) + 1.6
    slab(g, offset(mon, .35), lambda x, y: mz + .25 * math.cos((x + 3.5) / 6), .22, 'city_brass', g.paint('brass', z0=mz, z1=mz + 1, ao=0))
    for x, y in ((-9.5, 3.4), (-1.0, 3.6)):
        bell_vent(g, x, y, roof_z(x, y) + .3, 1.5, .2)


def belfry(g):
    """the belfry (body and crown): four great columns of rose saidstone on brass bell feet rising from the street past the
    hall's roof, a brass gallery round them at the roof line, a beam and a yoke under the canopy, the great bell hung from
    it, and the violet weft canopy whose two ends curl"""
    x0, x1, y0, y1 = BELFRY
    for x in (x0, x1):
        for y in (y0, y1):
            great_column(g, x, y, 0, CANOPY_Z - .2, .78)
    # the gallery: a brass-edged deck round the belfry at the hall's roof line, a rail on its outer edge, brackets
    gz = roof_z(x1, 0) + .55
    plan = rplan(x1 - x0 + 1.8, y1 - y0 + 1.8, 1.2, 4, (x0 + x1) / 2, (y0 + y1) / 2)
    slab(g, plan, lambda x, y: gz - .25, .25, 'city_alloy', coat(g, 'cream', gz - 1, gz, ao=0), edge=g.paint('brass', top='#F2D49A', z0=gz - 1, z1=gz, ao=0))
    ring = rplan(x1 - x0 + 1.5, y1 - y0 + 1.5, 1.0, 4, (x0 + x1) / 2, (y0 + y1) / 2)
    rail(g, ring + ring[:1], gz, 1.0, 1.4, curl=0)
    for x in [x0 + (x1 - x0) * k / 4 for k in range(1, 4)]:
        tube_line(g, [V((x, y0 + .3, gz - 1.6)), V((x, y0 - .4, gz - .6)), V((x, y0 - .85, gz - .28))], .07, 'city_brass', g.flat('brass'))
    # the beam (a ribbon whose ends curl) across the columns' heads, a yoke, and the great bell under it
    bz = CANOPY_Z - 1.0; cy = (y0 + y1) / 2
    g.ribbon([V((x0 - .6, cy, bz)), V(((x0 + x1) / 2, cy, bz + .25)), V((x1 + .6, cy, bz))], .7, .28, 'city_brass', g.paint('brass', top='#F2D49A', z0=bz - .5, z1=bz + .5, ao=0), curl=.45)
    for y in (y0, y1):
        g.ribbon([V((x0 - .2, y, bz - .2)), V(((x0 + x1) / 2, y, bz)), V((x1 + .2, y, bz - .2))], .5, .2, 'city_brass', g.flat('brass'), curl=.3)
    bx = (x0 + x1) / 2
    g.box((bx, cy, bz - 1.0), (1.8, .7, .9), 'city_brass', g.paint('brass', z0=bz - 1, z1=bz, ao=0))
    top = bz - 1.0
    prof = [(.001, top), (.55, top - .05), (.95, top - .5), (1.2, top - 1.3), (1.35, top - 2.3), (1.62, top - 3.1), (2.05, top - 3.6), (2.15, top - 3.75), (2.0, top - 3.8), (1.7, top - 3.6)]
    g.lathe([(r, z) for r, z in prof][::-1], 22, 'city_brass', g.paint('brass', top='#F2D49A', z0=top - 3.8, z1=top, ao=0), 1, 1, bx, cy, cap_top=False)
    g.lathe([(1.7, top - 3.6), (.001, top - 3.3)], 22, 'city_body', g.flat('ink', .8), 1, 1, bx, cy, cap_top=False)
    g.blob((bx, cy, top - 3.5), .32, 'city_brass', g.flat('brass_shade'), 1)
    # a ring of glyphs engraved round the bell's waist: a band of darker brass
    g.lathe([(1.37, top - 2.0), (1.4, top - 2.15), (1.42, top - 2.35), (1.39, top - 2.5)], 22, 'city_brass', g.flat('brass_shade'), 1, 1, bx, cy, cap_top=False)
    # the crane's chain and hook beside it, down toward the casting arch
    tube_line(g, [V((x1 - 1.4, cy - 2.6, bz - .1)), V((x1 - 1.4, cy - 2.6, gz + 1.0))], .04, 'city_alloy', g.flat('#5A4A48'))
    # the canopy: violet weft over brass ribs, both ends curling, a brass bell finial at its crest
    # (C1c) bronze weft (the outlook's target: the foundry's roof is gold-bronze, not violet)
    curl_roof(g, x0 - 1.6, x1 + 1.6, (y1 - y0) / 2 + 1.5, lambda x: CANOPY_Z + .9 * ((x - bx) / ((x1 - x0) / 2 + 1.6)) ** 2, thick=.32, r=1.3, crown=1.1, ribs=6, y0=cy, top_key='#A57E52', top_lit='#DDB57E')
    fz = CANOPY_Z + 1.1 + .35
    g.lathe([(.7, fz - .2), (.55, fz + .1), (.32, fz + .5), (.2, fz + .9), (.26, fz + 1.1), (.08, fz + 1.5), (.001, fz + 1.6)], 12, 'city_brass', g.paint('brass', top='#F2D49A', z0=fz, z1=fz + 1.6, ao=0), 1, 1, bx, cy)


def casting_bay(g):
    """the focal: the bay's floor and pit, the great bell's mould, the gantry, the tipped crucible and the pour"""
    x0, x1 = BAY; yf = -D / 2; cx = ARCH_X; cy = -2.4
    # floor (warm, darkened toward the pit), and the pit's glowing ring
    g.face([V((x0, yf - .4, .02)), V((x1, yf - .4, .02)), V((x1, BAY_BACK, .02)), V((x0, BAY_BACK, .02))], 'city_stone',
           lambda p: srgb_mix(lin('#3A2430'), lin('#C87A4A'), max(0, 1 - V((p.x - cx, p.y - cy, 0)).length / 2.8) * .85))
    # the pit's glow on the floor (lumen, dim) round the mould's foot
    g.lathe([(2.9, .035), (2.25, .04)], 24, 'city_lumen', [.34, .16, .06], 1, 1, cx, cy, cap_top=False)
    g.lathe([(2.2, .03), (2.05, .07), (1.8, .07)], 24, 'city_lumen', [1, .62, .3], 1, 1, cx, cy, cap_top=False)
    # the mould: a great bell shape (3.4 m across) in dark fired clay, banded with iron, its sprue glowing
    prof = [(1.75, 0), (1.72, .25), (1.45, .7), (1.22, 1.4), (1.12, 2.1), (1.0, 2.6), (.7, 2.95), (.32, 3.1), (.3, 3.3)]
    g.lathe(prof, 20, 'city_stone', lambda p: srgb_mix(lin('#4A2C30'), lin('#B0624A'), max(0, min(1, (3.3 - p.z) / 3.3)) * .6), 1, 1, cx, cy, cap_top=False)
    for z in (.9, 1.9):
        r = 1.33 if z < 1 else 1.08
        g.lathe([(r + .02, z - .06), (r + .06, z), (r + .02, z + .06)], 20, 'city_alloy', g.flat('#4A3A3A'), 1, 1, cx, cy, cap_top=False)
    g.lathe([(.3, 3.3), (.24, 3.28)], 10, 'city_lumen', [1, .9, .55], 1, 1, cx, cy, cap_top=True)
    # the gantry: two flared alloy legs, a ribbon beam across the bay, a trolley and two hangers
    for x in (x0 + .5, x1 - .5):
        column(g, x, BAY_BACK - .5, 0, 6.2, .16, mat='city_alloy', key='alloy', seg=8)
    beam = [V((x0 + .3, BAY_BACK - .5, 6.35)), V((x1 - .3, BAY_BACK - .5, 6.35))]
    g.ribbon(beam, .4, .16, 'city_alloy', g.paint('alloy', z0=5, z1=7, ao=0), curl=.18)
    tx, ty = cx + 1.25, cy + .2
    g.box((tx, BAY_BACK - .5, 6.0), (.7, .5, .3), 'city_brass', g.flat('brass'))
    for dx in (-.25, .25):
        tube_line(g, [V((tx + dx, BAY_BACK - .5, 6.0)), V((tx + dx, ty, 4.7))], .03, 'city_alloy', g.flat('#5A4A48'))
    # the crucible: a brass bowl tipped toward the mould, its rim glowing, the pour falling from its lip
    tilt = .62; c = V((tx, ty, 4.25))
    bowl = [(.62, -.45), (.7, -.1), (.68, .3), (.74, .42), (.66, .44)]
    g.new_part()
    rings = []
    for r, z in [(.001, -.62)] + bowl:
        ring = []
        for k in range(16):
            a = 2 * math.pi * k / 16
            px, py, pz = math.cos(a) * r, math.sin(a) * r, z
            # tip about the y axis toward -x (the mould)
            qx = px * math.cos(tilt) - pz * math.sin(tilt); qz = px * math.sin(tilt) + pz * math.cos(tilt)
            ring.append(c + V((qx, py, qz)))
        rings.append(ring)
    loft(g, rings, 'city_brass', g.paint('brass', z0=3.6, z1=4.9, ao=0), cap_top=False)
    g.face(list(rings[-1]), 'city_lumen', [1, .78, .42])
    lip = c + V((-.74 * math.cos(tilt) - .42 * math.sin(tilt), 0, -.74 * math.sin(tilt) + .42 * math.cos(tilt)))
    # the pour: a stream of lumen gold, narrowing as it falls, from the lip into the sprue, a splash ring at the sprue
    sprue = V((cx, cy, 3.32))
    pts = [lip + V((-.05, 0, .02)), lip.lerp(sprue, .3) + V((-.06, 0, .12)), lip.lerp(sprue, .65) + V((0, 0, .05)), sprue + V((0, 0, .05))]
    g.new_part()
    rings = []
    for i, p in enumerate(pts):
        r = .16 - .07 * i / 3
        rings.append([p + V((math.cos(2 * math.pi * k / 8) * r, math.sin(2 * math.pi * k / 8) * r, 0)) for k in range(8)])
    loft(g, rings, 'city_lumen', [1, .86, .5], cap_top=False)
    g.lathe([(.5, 3.34), (.36, 3.42), (.2, 3.36)], 12, 'city_lumen', [1, .8, .45], 1, 1, cx, cy, cap_top=False)
    # finished bells hung along the bay's back wall, catching the glow
    for i, (x, s) in enumerate(((x0 + .9, .45), (x1 - .9, .6))):
        z = 4.8
        g.lathe([(p[0] * s, z - p[1] * s) for p in [(.001, -.1), (.3, 0), (.55, .5), (.7, 1.0), (.95, 1.35), (1.0, 1.42)]][::-1], 12, 'city_brass', g.paint('brass_lit', z0=z - 1, z1=z, ao=0), 1, 1, x, BAY_BACK - .35, cap_top=False)


def bell_yard(g):
    """the lean-to yard at the low end: a weft roof on flared posts, a rack with three finished bells, a crate"""
    x0, x1 = -L / 2 - 5.4, -L / 2 - .2
    for x in (x0 + .4, (x0 + x1) / 2):
        for y in (-3.6, 2.6):
            column(g, x, y, 0, 3.5, .12, mat='city_alloy', key='alloy', seg=8)
    plan = rplan(x1 - x0 + .8, 7.6, .6, 3, (x0 + x1) / 2, -.5)
    slab(g, plan, lambda x, y: 3.6 + .35 * (x - x0) / (x1 - x0), .14, 'city_weft', coat(g, '#86749A', 3, 4.3, ao=0, top='#B4A2C2'), edge=g.flat('brass'))
    beam = [V((x0 + .4, -1.8, 2.6)), V((x1 - .6, -1.8, 2.6))]
    g.ribbon(beam, .22, .1, 'city_alloy', g.paint('alloy', z0=2, z1=3, ao=0), curl=.12)
    for i, s in enumerate((.55, .75, .62)):
        x = x0 + 1.1 + i * 1.4; z = 2.5
        g.lathe([(p[0] * s, z - p[1] * s) for p in [(.001, -.08), (.3, 0), (.55, .5), (.7, 1.0), (.95, 1.35), (1.0, 1.42)]][::-1], 12, 'city_brass', g.paint('brass_lit', z0=z - 1.2, z1=z, ao=0), 1, 1, x, -1.8, cap_top=False)
    g.box((x0 + 1.4, 1.2, 0), (1.2, 1.0, .8), 'city_alloy', coat(g, '#8A6A50', 0, .8, ao=.2))
    g.box((x0 + 2.8, 1.6, 0), (.9, .9, .6), 'city_alloy', coat(g, '#7A5E48', 0, .6, ao=.2))


def details(g):
    # the sign over the casting arch; lamps either side of it; the founders' rail along the monitor's walk
    sign_board(g, V((-5.0, FY - .1, 5.95)), V((1, 0, 0)), V((0, -1, 0)), 2.4, .6, rows=1)
    for x in (ARCH_X - ARCH_W / 2 - .75, ARCH_X + ARCH_W / 2 + .75):
        lamp_bracket(g, V((x, FY - .05, 4.4)), V((0, -1, 0)), 4.4, .7)
    rail(g, [(-9.2, -.6), (.0, -.6)], roof_z(-3.5, -.6) + .25, .9, 1.6)
    # a small blossom tree by the yard, so the foundry belongs to the street
    tree(g, -L / 2 - 6.4, -4.6, 0, 4.2, pink=True)


def build(g):
    plinth_and_body(g); facade(g); side_walls(g); roof(g); belfry(g); casting_bay(g); bell_yard(g); details(g)


if __name__ == '__main__':
    run('hero-foundry', {'a': build}, remap=HERO_REMAP)
