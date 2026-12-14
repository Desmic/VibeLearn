"""City family `tower`: slender houses of many floors (task C1, rebuilt in C1b part C: a narrow rose block of stacked
floors with real openings, cream floor bands, brass feet, a curled violet roof; c carries the held-note lantern).
Heights as C1's. a: 18 m; b: 26 m; c: 32 m."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from hero_parts import street_house


def a(g): street_house(g, 5.6, 5.4, 18.0, 5, key='#F3D2BE', roof=3, hatch=False)
def b(g): street_house(g, 6.4, 6.0, 26.0, 7, roof=0, hatch=False)
def c(g): street_house(g, 6.6, 5.6, 32.0, 9, key='#E9B4A0', roof=1, crown=True, hatch=False)


if __name__ == '__main__':
    run('tower', {'a': a, 'b': b, 'c': c})
