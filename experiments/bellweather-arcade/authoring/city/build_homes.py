"""City family `home`: the lower town's houses (task C1, rebuilt in C1b part C at half the heroes' detail: rounded rose
saidstone blocks with real arched openings, a cream band at each floor, brass bell feet, a door under an awning and a
violet weft roof that curls at both ends, instead of C1's round walls with dot windows under bell and dome roofs).
Footprints and heights as C1's, so the lots' tables hold. a: two floors; b: three floors with the held-note lantern
(its rare word); c: a squat one-floor shop-house with a wide hatch."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from hero_parts import street_house


def a(g): street_house(g, 7.2, 6.4, 7.6, 2, roof=0)
def b(g): street_house(g, 8.6, 6.4, 11.0, 3, key='#F3D2BE', roof=1, crown=True)
def c(g): street_house(g, 9.0, 7.6, 5.0, 1, key='#E9B4A0', roof=2)


if __name__ == '__main__':
    run('home', {'a': a, 'b': b, 'c': c})
