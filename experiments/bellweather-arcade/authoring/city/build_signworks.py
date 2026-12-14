"""City family `signworks`: the sign-works (task C1), where signs are said and tested: a two-floor workshop with panes of
hard light on its roof and front, glyph rows in the town's invented script. a: three panes on posts over a coral dome; b: a tall
pane tower beside the shop."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import walls, bell_roof, dome_roof, sign_pane, flared_post, awning, seam
from mathutils import Vector


def a(g):
    top = walls(g, 3.4, 7, 2, sx=1.2, wins=7)
    dome_roof(g, 3.4, top, sx=1.2, mat='city_body', key='coral')
    for i, (x, w, h) in enumerate([(-3, 2.4, 1.4), (0, 3.0, 1.8), (3, 2.2, 1.2)]):
        flared_post(g, x, .5, 5.2, z0=top + .3); sign_pane(g, x, .48, top + 5.0 + h / 2, w, h, 0, rows=2 + (i == 1))
    sign_pane(g, 0, -3.25, 4.6, 3.4, 1.1, 0, rows=2)
    awning(g, 0, -3.9, 2.5, 3.2, 1.2, 0, 'coral')


def b(g):
    top = walls(g, 3.0, 6.0, 2, wins=6)
    bell_roof(g, 3.0, top, tall=.9, mat='city_body', key='coral')
    flared_post(g, 4.6, -1, 13, r=.22)
    for k in range(4):
        sign_pane(g, 4.6, -1.3, 5 + k * 2.2, 2.6 - .3 * (k % 2), 1.5, math.pi * .12 * (k % 2 * 2 - 1), rows=2)
    seam(g, [Vector((4.85, -1, .5)), Vector((4.85, -1, 12.5))], .05)


if __name__ == '__main__':
    run('signworks', {'a': a, 'b': b})
