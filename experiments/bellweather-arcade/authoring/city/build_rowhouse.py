"""City family `rowhouse`: joined houses on one street, stepping in height (task C1, rebuilt in C1b part C from
street_house: each house its own height and roof colour, sharing a flared plinth line). a: three; b: four, one taller
with the held-note lantern (its rare word)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from hero_parts import street_house


def row(g, spec):
    for x, w, h, fl, roof, key, crown in spec:
        street_house(g, w, 6.6, h, fl, key=key, cx=x, roof=roof, crown=crown)


def a(g): row(g, [(-5.3, 5.2, 7.2, 2, 0, '#EFC6B2', False), (0, 5.4, 10.0, 3, 2, '#F3D2BE', False), (5.3, 5.2, 6.4, 2, 1, '#E9B4A0', False)])
def b(g): row(g, [(-7.8, 5.0, 6.6, 2, 1, '#F3D2BE', False), (-2.6, 5.4, 8.0, 2, 0, '#E9B4A0', False), (2.7, 5.4, 12.8, 4, 3, '#EFC6B2', True), (7.9, 5.0, 7.0, 2, 2, '#F3D2BE', False)])


if __name__ == '__main__':
    run('rowhouse', {'a': a, 'b': b})
