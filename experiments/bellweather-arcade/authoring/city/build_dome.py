"""City family `dome`: civic halls whose dome is a held note (task C1). a: a reading hall, a drum of tall oval windows
under a brass dome; b: a belfry: an open bell in a frame of ribbons on a round house (the district's bell)."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import walls, dome_roof, flared_post, seam
from mathutils import Vector


def a(g):
    top = walls(g, 5.0, 6, 1, wins=8, seg=20, colour='stone_lit')
    for i in range(10):
        a = i / 10 * 2 * math.pi; g.oval_framed(Vector((math.cos(a) * 4.05, math.sin(a) * 4.05, top + 2.4)), (math.cos(a), math.sin(a), 0), 1.0, 2.4)
    g.lathe([(4.1, top), (4.0, top + 4.6)], 20, 'city_body', g.paint('cream', z0=top, z1=top + 4.6, ao=.3))
    dome_roof(g, 4.0, top + 4.6, seg=20)
    g.lathe([(.5, top + 8.6), (.3, top + 9.6), (.45, top + 10), (.001, top + 10.6)], 8, 'city_brass', g.paint('brass_lit', z0=top + 8, z1=top + 11, ao=0))


def b(g):
    top = walls(g, 3.4, 7, 2, wins=6, colour='stone')
    for s in (-1, 1): flared_post(g, s * 2.2, 0, 6.5, r=.25, z0=top)
    g.ribbon([Vector((-3.2, 0, top + 6.2)), Vector((0, 0, top + 6.9)), Vector((3.2, 0, top + 6.2))], .8, .12, 'city_brass', g.paint('brass', z0=top, z1=top + 7, ao=0), curl=.35)
    bt = top + 2.2
    g.lathe([(1.7, bt), (1.55, bt + .3), (1.1, bt + 1.4), (.95, bt + 2.6), (.6, bt + 3.4), (.001, bt + 3.6)], 14, 'city_brass', g.paint('brass', z0=bt, z1=bt + 3.6, ao=0))
    g.lathe([(1.5, bt + .05), (.001, bt + .3)], 14, 'city_window', [1, .9, .7], cap_top=False)
    seam(g, [Vector((0, 0, bt + 3.6)), Vector((0, 0, top + 6.6))], .05)


if __name__ == '__main__':
    run('dome', {'a': a, 'b': b})
