"""City family `home`: round-plan houses of the lower town (task C1). Run: python3 authoring/city/build_homes.py
a: two floors under a coral bell roof; b: three floors, oval plan, a violet dome with a small brass lantern (its rare word);
c: a squat house with a roof garden and an awning over its door."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import walls, bell_roof, dome_roof, flat_roof_garden, awning, seam
from mathutils import Vector


def a(g):
    top = walls(g, 3.0, 6.2, 2, wins=8)
    awning(g, 0, -3.3, 2.35, 2.2, .9, 0, 'violet')
    bell_roof(g, 3.0, top, mat='city_body', key='coral', tall=.85)
    seam(g, [Vector((3.05, -.3, .6)), Vector((3.1, -.3, 3)), Vector((3.0, -.3, top - .2))])


def b(g):
    top = walls(g, 3.2, 9.0, 3, sx=1.25, sy=.9, wins=9, colour='cream')
    dome_roof(g, 3.2, top, sx=1.25, sy=.9, mat='city_body', key='#7A6AA8')
    bell_roof(g, 1.0, top + 2.6, mat='city_brass', key='brass', tall=.5, rare=True)


def c(g):
    top = walls(g, 3.6, 4.4, 1, sx=1.1, wins=8, colour='coral')
    flat_roof_garden(g, 3.4, top, sx=1.1)
    awning(g, 0, -3.95, 2.55, 2.6, 1.1, 0, 'coral')


if __name__ == '__main__':
    run('home', {'a': a, 'b': b, 'c': c})
