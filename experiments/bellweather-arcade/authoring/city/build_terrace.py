"""City family `terrace`: the lower town's ground (task C1): a lobed walking top (z = 0, the origin) with a parapet walk,
a saidstone retaining wall with rooms dug into it (oval windows), a cream ledge, then isle rock tapering into the air with
glyph-veined strata (warm at the top, violet below), hanging roots and hanging gardens. Unit size: about 10 m across
the top radius; placed with a scale [x, y, z] per terrace. a: three lobes; b: a kidney; c: a crescent with a deep keel."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run, lin, srgb_mix, PAL
from mathutils import Vector

SEG = 36


def shell(g, rad, levels, colour, mat='city_body'):
    """faces between successive rings; levels [(radius factor, z, jitter)]; colour fn"""
    rings = []
    for k, (f, z, j) in enumerate(levels):
        ring = []
        for i in range(SEG):
            a = 2 * math.pi * i / SEG; r = rad(a) * f * (1 + (g.rnd.uniform(-j, j) if j else 0))
            ring.append(Vector((math.cos(a) * r, math.sin(a) * r, z + (g.rnd.uniform(-j, j) * 6 if j else 0))))
        rings.append(ring)
    g.new_part()
    for k in range(len(rings) - 1):
        for i in range(SEG):
            q = [rings[k][i], rings[k][(i + 1) % SEG], rings[k + 1][(i + 1) % SEG], rings[k + 1][i]]
            g.face(q, mat, colour, away=Vector((0, 0, (q[0].z + q[2].z) / 2)))
    return rings


def rock_colour(depth):
    warm, mid, cool, ink = lin(PAL['rock_warm']), lin(PAL['rock']), lin(PAL['rock_cool']), lin(PAL['ink'])
    def f(p):
        t = max(0, min(1, -p.z / depth))
        c = srgb_mix(warm, mid, t / .35) if t < .35 else srgb_mix(mid, cool, (t - .35) / .65)
        band = .5 + .5 * math.sin(p.z * 1.9 + math.sin(p.x * .3) * 1.4)   # glyph-veined strata
        c = srgb_mix(c, srgb_mix(c, [1, .9, .8], .25), band * .35)
        return c
    return f


def terrace(g, lobes, phase, wall=7., depth=26., keel=0.):
    rad = lambda a: 10 * (1 + .11 * math.sin(lobes * a + phase) + .05 * math.sin(5 * a + phase * 2))
    # the walking top: paving (lit saidstone), a fan from the centre
    g.new_part(); top = g.paint('stone_lit', z0=-1, z1=0, ao=0)
    c = Vector((0, 0, 0))
    for i in range(SEG):
        a0, a1 = 2 * math.pi * i / SEG, 2 * math.pi * (i + 1) / SEG
        g.face([c, Vector((math.cos(a0) * rad(a0), math.sin(a0) * rad(a0), 0)), Vector((math.cos(a1) * rad(a1), math.sin(a1) * rad(a1), 0))], 'city_body', top, away=(0, 0, -1))
    # the parapet walk: a cream ribbon round the edge
    shell(g, rad, [(1.0, 0, 0), (1.01, .55, 0), (.985, .6, 0), (.975, 0, 0)], g.paint('cream', z0=0, z1=.6, ao=0))
    # the retaining wall (saidstone with strata), battered a little, and its cream ledge
    shell(g, rad, [(1.0, 0, 0), (1.01, -wall * .5, 0), (1.04, -wall, 0)], g.paint('stone', z0=-wall, z1=0, ao=0))
    shell(g, rad, [(1.04, -wall, 0), (1.1, -wall - .2, 0), (1.09, -wall - .6, 0), (1.02, -wall - .7, 0)], g.paint('cream', z0=-wall - 1, z1=-wall, ao=0))
    # rooms dug into the wall: oval windows on a few bays
    for i in range(SEG):
        if g.rnd.random() < .28:
            a = 2 * math.pi * (i + .5) / SEG; r = rad(a) * 1.02; zc = -wall * g.rnd.uniform(.35, .6)
            k = g.rnd.choice([.15, .5, 1, 1])
            g.oval_framed(Vector((math.cos(a) * r, math.sin(a) * r, zc)), (math.cos(a), math.sin(a), 0), .9, 1.45, glass_col=[k, k * .96, k * .88])
    # the isle rock: strata tapering to a keel
    lv = [(1.02, -wall - .7, 0), (.96, -wall - depth * .18, .03), (.8, -wall - depth * .42, .05), (.55, -wall - depth * .68, .06), (.25, -wall - depth * .9, .05), (.04 + keel, -wall - depth, 0)]
    rings = shell(g, rad, lv, rock_colour(wall + depth))
    # hanging roots and hanging gardens from the rock's upper rim
    for i in range(14):
        a = g.rnd.uniform(0, 2 * math.pi); r = rad(a) * .98; z = -wall - 1
        L = g.rnd.uniform(4, 11); p0 = Vector((math.cos(a) * r, math.sin(a) * r, z))
        g.tube([p0, p0 + Vector((math.cos(a) * .6, math.sin(a) * .6, -L * .5)), p0 + Vector((math.cos(a) * .3, math.sin(a) * .3, -L))], .14, 'city_body', g.paint('#6B4A52', z0=z - L, z1=z, ao=0), 4)
        if i % 2 == 0:
            g.blob(p0 + Vector((math.cos(a) * .4, math.sin(a) * .4, -1.2)), g.rnd.uniform(.9, 1.6), 'city_leaf', g.paint('leaf' if i % 4 else 'blossom', z0=z - 3, z1=z, ao=0), 1, 1.4)


def a(g): terrace(g, 3, .4)
def b(g): terrace(g, 2, 1.3, wall=6., depth=22.)
def c(g): terrace(g, 4, 2.2, wall=8., depth=34., keel=.04)


if __name__ == '__main__':
    run('terrace', {'a': a, 'b': b, 'c': c})
