"""City family `spire`: the tall slender spires of the skyline (task C1; bible section 5: 40-120 m, bell flares). Real
size, foot at the origin. Each: a bell flare 1.7x over the bottom 12%, a shaft with swells (balconies of ribbon, rings of
lit oval windows), said seams of hard light running up it, a crown that is an open bell of ribbons with a brass bell
hanging inside and a needle. a: 100 m; b: 72 m, twin swells; c: 48 m, a squat crown."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run, bell_profile
from city_parts import seam
from mathutils import Vector


def spire(g, H, r, swells):
    prof = bell_profile(r, H * .86, flare=1.7, swells=swells, top=r * .55)
    g.lathe(prof, 14, 'city_body', g.paint('stone_lit', z0=0, z1=H * .9, ao=1.5), smooth=True)
    for at, k in swells:
        z = H * .86 * at
        for i in range(10):
            a = i / 10 * 2 * math.pi; rr = r * k * 1.0
            g.oval_framed(Vector((math.cos(a) * rr, math.sin(a) * rr, z)), (math.cos(a), math.sin(a), 0), r * .28, r * .45)
        pts = [Vector((math.cos(a) * r * k * 1.35, math.sin(a) * r * k * 1.35, z - r * .4)) for a in [i / 24 * 5.4 for i in range(25)]]
        g.ribbon(pts, r * .5, r * .06, 'city_brass', g.paint('brass', z0=z - 1, z1=z, ao=0), curl=r * .12)
    for zb in [H * .86 * f for f in (.2, .28, .34, .5, .58, .66, .84, .9)]:
        g.lathe([(r * 1.0, zb - .25), (r * 1.06, zb), (r * 1.0, zb + .3)], 14, 'city_body', g.paint('cream', z0=zb - 1, z1=zb + .3, ao=0), cap_top=False)
    for k in range(4):
        a = k / 4 * 2 * math.pi + .7
        for f in (.24, .31, .54, .62, .87):
            z = H * .86 * f
            g.oval(Vector((math.cos(a) * r * 1.0, math.sin(a) * r * 1.0, z)), (math.cos(a), math.sin(a), 0), r * .16, r * .5, 'city_window', [.8, .78, .72], 8, .06)
    for k in range(3):
        a = k / 3 * 2 * math.pi + .3
        seam(g, [Vector((math.cos(a) * r * 1.03, math.sin(a) * r * 1.03, H * .86 * f)) for f in (.13, .3, .6, .98)], r * .045)
    zc = H * .86
    for i in range(6):
        a = i / 6 * 2 * math.pi
        arc = [Vector((math.cos(a) * r * (.55 + .9 * math.sin(t * math.pi * .55)), math.sin(a) * r * (.55 + .9 * math.sin(t * math.pi * .55)), zc + t * H * .1)) for t in [q / 6 for q in range(7)]]
        g.ribbon(arc, r * .22, r * .05, 'city_brass', g.paint('brass', z0=zc, z1=zc + H * .1, ao=0), up=Vector((-math.sin(a), math.cos(a), 0)), curl=r * .15)
    bz = zc + H * .035
    g.lathe([(r * .7, bz), (r * .62, bz + r * .2), (r * .42, bz + r * .8), (r * .36, bz + r * 1.3), (r * .2, bz + r * 1.6), (.001, bz + r * 1.7)], 12, 'city_brass', g.paint('brass_lit', z0=bz, z1=bz + r * 2, ao=0))
    g.lathe([(r * .62, bz + .05), (.001, bz + .3)], 12, 'city_window', [1, .9, .7], cap_top=False)
    g.lathe([(r * .14, zc + H * .1), (r * .05, H * .99), (.001, H)], 6, 'city_brass', g.paint('brass', z0=zc, z1=H, ao=0))


def a(g): spire(g, 100, 3.6, [(.42, 1.3), (.74, 1.18)])
def b(g): spire(g, 72, 3.0, [(.36, 1.32), (.52, 1.2), (.78, 1.15)])
def c(g): spire(g, 48, 2.6, [(.55, 1.35)])


if __name__ == '__main__':
    run('spire', {'a': a, 'b': b, 'c': c})
