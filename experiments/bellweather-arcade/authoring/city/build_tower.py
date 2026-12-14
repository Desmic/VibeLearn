"""City family `tower`: slender houses of many floors with a bell flare, two swells and balcony ribbons (task C1).
a: 18 m under a cream dome; b: 26 m with a roof garden; c: 32 m, oval plan, the held-note crown."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import walls, bell_roof, dome_roof, flat_roof_garden, seam
from mathutils import Vector


def tower(g, r, h, floors, sx=1., sy=1., roof='bell', colour='stone'):
    top = walls(g, r, h, floors, sx=sx, sy=sy, wins=7, seg=14, colour=colour)
    # balcony ribbons: a ring every other floor, a flat band curling where it ends (not closed: it lifts off at one side)
    for f in range(2, floors, 2):
        z = h / floors * f - .1; pts = [Vector((math.cos(a) * r * 1.22 * sx, math.sin(a) * r * 1.22 * sy, z)) for a in [i / 20 * 4.6 - 2.3 - math.pi / 2 for i in range(21)]]
        g.ribbon(pts, .7, .09, 'city_body', g.paint('cream', z0=z - 1, z1=z + .2, ao=0), curl=.3)
    seam(g, [Vector((r * sx * 1.01, 0, .8)), Vector((r * sx * 1.02, 0, h * .5)), Vector((r * sx * .98, 0, h - .3))])
    if roof == 'garden': flat_roof_garden(g, r, top, sx, sy)
    elif roof == 'dome': dome_roof(g, r, top, sx, sy, seg=14, mat='city_body', key='cream')
    else: bell_roof(g, r, top, sx, sy, seg=14, tall=1.4, rare=(roof == 'rare'))


def a(g): tower(g, 2.6, 18, 5, roof='dome', colour='stone_lit')
def b(g): tower(g, 3.0, 26, 7, roof='garden', colour='cream')
def c(g): tower(g, 2.8, 32, 9, sx=1.2, sy=.9, roof='rare')


if __name__ == '__main__':
    run('tower', {'a': a, 'b': b, 'c': c})
