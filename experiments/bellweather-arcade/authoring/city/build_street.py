"""City family `street` (task C4): what stands between the street buildings, from the kit's own parts (city_parts.py):
a: a market stall (a cream counter, two flared brass posts, a weft awning bowed over it, a hanging lumen under it);
b: a hanging line across a lane (two flared posts 7 m apart, a sagging brass ribbon and five weft pennants on it, a lumen
   at each post's top);
c: a lantern post (a flared brass post 3.4 m tall, a curled arm, a lumen in a brass bell: its core city_lumen, always lit,
   brighter at dusk), for the streets, the bridges and the terraces' rims.
Origin at the ground centre; a's front (its counter) faces -Y (the game's +z)."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import awning, flared_post
from mathutils import Vector


def lumen(g, x, y, z, s=.32):
    """a lumen in a brass bell (city_parts.lantern's shape, its core on city_lumen: the lamps that read at dusk)"""
    g.blob((x, y, z), s * .55, 'city_lumen', [1, .95, .8], 1)
    g.lathe([(s * .62, z + s * .15), (s * .5, z + s * .45), (s * .2, z + s * .7), (0.001, z + s * .75)], 8, 'city_brass', g.paint('brass', z0=z, z1=z + s, ao=0), 1, 1, x, y)


def a(g):
    g.box((0, 0, 0), (2.8, 1.0, 1.0), 'city_body', g.paint('cream', z0=0, z1=1, ao=0))
    g.ribbon([Vector((-1.5, -.55, 1.02)), Vector((0, -.6, 1.05)), Vector((1.5, -.55, 1.02))], .26, .06, 'city_brass', g.paint('brass', z0=0, z1=1.2, ao=0), curl=.1)
    for s in (-1, 1): flared_post(g, s * 1.35, .45, 2.5, r=.07)
    awning(g, 0, -.2, 2.45, 3.2, 1.9, 0, 'coral' if g.rnd.random() < .5 else 'violet')
    lumen(g, 0, -.4, 1.85, .28)


def b(g):
    for s in (-1, 1):
        flared_post(g, s * 3.5, 0, 4.6, r=.09)
        lumen(g, s * 3.5, 0, 4.7, .3)
    line = [Vector((x, 0, 4.4 - .9 * math.sin((x + 3.5) / 7 * math.pi))) for x in [-3.5 + 7 * k / 10 for k in range(11)]]
    g.tube(line, .035, 'city_brass', g.paint('brass', z0=3, z1=4.6, ao=0), sides=4)
    keys = ['coral', 'cloth_rose', 'violet', 'cream', 'cloth_coral']
    for i in range(5):
        x = -2.4 + i * 1.2; z = 4.4 - .9 * math.sin((x + 3.5) / 7 * math.pi)
        P = [Vector((x - .32, 0, z)), Vector((x + .32, 0, z)), Vector((x, 0, z - 1.0))]
        g.face(P, 'city_weft', g.paint(keys[i], z0=z - 1, z1=z, ao=0), away=(x, -1, z - .4))
        g.face(list(reversed(P)), 'city_weft', g.paint(keys[i], z0=z - 1, z1=z, ao=0), away=(x, 1, z - .4))


def c(g):
    flared_post(g, 0, 0, 3.4, r=.08)
    g.ribbon([Vector((0, 0, 3.3)), Vector((.35, 0, 3.55)), Vector((.7, 0, 3.45))], .07, .05, 'city_brass', g.paint('brass', z0=3, z1=3.6, ao=0), up=Vector((0, 1, 0)), curl=.08)
    lumen(g, .7, 0, 3.0, .36)


if __name__ == '__main__':
    run('street', {'a': a, 'b': b, 'c': c})
