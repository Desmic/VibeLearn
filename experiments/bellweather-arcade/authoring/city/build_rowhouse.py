"""City family `rowhouse`: joined round houses on one plinth, stepping in height (task C1). a: three; b: four, one taller
with a dome (its rare word)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import walls, bell_roof, dome_roof


def row(g, spec):
    # a shared saidstone plinth under the row
    xs = [s[0] for s in spec]; L = max(xs) - min(xs) + 6
    g.lathe([(1.0, 0), (1.0, .7), (.96, .8)], 16, 'city_body', g.paint('stone_shade', z0=0, z1=.8), L / 2, 3.6, (max(xs) + min(xs)) / 2, 0)
    for x, r, h, fl, roof, col in spec:
        top = walls(g, r, h, fl, cx=x, cy=0, wins=6, colour=col, z0=.7, door=(fl < 3))
        if roof == 'dome': dome_roof(g, r, top, cx=x)
        elif roof == 'violet': dome_roof(g, r, top, cx=x, mat='city_body', key='#7A6AA8')
        else: bell_roof(g, r, top, cx=x, mat='city_brass' if roof == 'brass' else 'city_body', key='brass' if roof == 'brass' else 'coral', tall=.8 + .1 * fl)


def a(g): row(g, [(-5.2, 2.6, 5.4, 2, 'coral', 'stone'), (0, 2.8, 7.6, 3, 'violet', 'stone_lit'), (5.1, 2.5, 4.6, 2, 'coral', 'cream')])
def b(g): row(g, [(-7.6, 2.4, 4.8, 2, 'violet', 'stone_lit'), (-2.6, 2.6, 6.2, 2, 'coral', 'coral'), (2.6, 2.9, 10.5, 4, 'dome', 'stone_lit'), (7.7, 2.4, 5.2, 2, 'coral', 'stone')])


if __name__ == '__main__':
    run('rowhouse', {'a': a, 'b': b})
