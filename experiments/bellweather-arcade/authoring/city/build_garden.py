"""City family `garden`: roof gardens and planters of the terraces (task C1). a: an oval planter ring with a blossom tree
and shrubs; b: a pergola of oval arches (open vowels) with blossom over a bench ribbon."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import tree, flared_post
from mathutils import Vector


def a(g):
    g.lathe([(4.2, 0), (4.3, .7), (4.0, .8), (3.9, .5)], 18, 'city_body', g.paint('cream', z0=0, z1=.8, ao=.3), 1, .75, cap_top=False)
    g.lathe([(3.9, .5), (0.001, .55)], 18, 'city_leaf', g.flat('leaf', .8), 1, .75, cap_top=False)
    tree(g, .4, .2, .5, 5.5, pink=True)
    for i in range(7):
        a = i / 7 * math.pi * 2; g.blob((math.cos(a) * 2.9, math.sin(a) * 2.1, .8), .6 + .2 * (i % 2), 'city_leaf', g.paint('leaf_teal' if i % 3 == 0 else 'leaf', z0=.4, z1=1.6, ao=0), 1, .75)


def b(g):
    for i in range(4):
        y = (i - 1.5) * 2.2
        arch = [Vector((math.cos(t) * 1.8, y, 2.2 + math.sin(t) * 2.4 if t < math.pi else 0)) for t in [k / 10 * math.pi for k in range(11)]]
        g.ribbon(arch, .28, .08, 'city_brass', g.paint('brass', z0=0, z1=4.6, ao=0))
        for s in (-1, 1): flared_post(g, s * 1.8, y, 2.2, r=.08)
    for i in range(10):
        g.blob((g.rnd.uniform(-1.8, 1.8), g.rnd.uniform(-3.6, 3.6), 4.3 + g.rnd.uniform(-.3, .3)), g.rnd.uniform(.55, .9), 'city_leaf', g.paint('blossom', top='#FFC9DA', z0=3.6, z1=5, ao=0), 1, .7)
    g.ribbon([Vector((-1.1, -3.5, .55)), Vector((-1.15, 0, .5)), Vector((-1.1, 3.5, .55))], .6, .08, 'city_body', g.paint('alloy', z0=0, z1=.6, ao=0), curl=.18)


if __name__ == '__main__':
    run('garden', {'a': a, 'b': b})
