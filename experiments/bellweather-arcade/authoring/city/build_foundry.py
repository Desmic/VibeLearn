"""City family `foundry`: the bell-foundry (task C1): a wide low hall with a great brass kiln shaped like a bell and its
chimney (a held note), the casting door glowing. a: kiln at one end; b: two kilns and a yard of finished bells."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run, bell_profile
from city_parts import walls, bell_roof, dome_roof, seam, lantern
from mathutils import Vector


def kiln(g, x, y, s=1.):
    prof = [(3.2 * s, 0), (3.0 * s, .5 * s), (2.4 * s, 2 * s), (1.9 * s, 4 * s), (1.6 * s, 5.5 * s), (1.0 * s, 6.6 * s), (.5 * s, 7 * s), (.55 * s, 7.3 * s), (.001, 7.4 * s)]
    g.lathe(prof, 14, 'city_brass', g.paint('brass', z0=0, z1=7.4 * s), 1, 1, x, y)
    g.lathe([(p[0], p[1] + 6.8 * s) for p in bell_profile(.45 * s, 6 * s, top=.4 * s)], 8, 'city_body', g.paint('stone_shade', z0=6 * s, z1=13 * s, ao=0), 1, 1, x + .6 * s, y)
    g.oval(Vector((x, y - 2.65 * s, 1.4 * s)), (0, -1, -.3), 1.4 * s, 2.2 * s, 'city_window', [1, .85, .6], 12, .1)


def hall(g, L, W):
    top = walls(g, 1.0, 6.5, 1, sx=L / 2, sy=W / 2, wins=10, seg=20, colour='stone')
    bell_roof(g, 1.0, top, L / 2, W / 2, seg=20, mat='city_body', key='coral', tall=.7)
    g.oval(Vector((0, -W / 2 - .05, 2.0)), (0, -1, 0), 3.2, 3.8, 'city_window', [1, .8, .55], 14, .06)
    seam(g, [Vector((-L / 2 + .5, -W / 2 * .7, 6.2)), Vector((0, -W / 2 - .05, 6.4)), Vector((L / 2 - .5, -W / 2 * .7, 6.2))])


def a(g):
    hall(g, 16, 10); kiln(g, 10.5, 1.5)
    lantern(g, -3, -5.6, 4.4); lantern(g, 3, -5.6, 4.4)


def b(g):
    hall(g, 18, 11); kiln(g, -12.5, 0, .85); kiln(g, 12.5, 1, 1.05)
    for i in range(4):
        x = -4 + i * 2.6; s = .55 + .12 * i
        g.lathe([(.7 * s, .2), (.6 * s, .6 * s), (.42 * s, 1.2 * s), (.2 * s, 1.5 * s), (.001, 1.55 * s)], 10, 'city_brass', g.paint('brass_lit', z0=0, z1=1.6), 1, 1, x, -7.5)


if __name__ == '__main__':
    run('foundry', {'a': a, 'b': b})
