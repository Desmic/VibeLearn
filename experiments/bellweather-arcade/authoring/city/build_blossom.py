"""City family `blossom` (task C2c): the blossom trees that stand on the generated isles where their generated canopies were cut
(authoring/city/import_generated.py --top; the generator's canopies read as blobs and mushrooms). A tree is 10 m tall at scale
1 (the game scales it to the cut canopy's height): a trunk that leans and splits into three boughs, and a broad, layered crown
of blossom lumps (pink, lighter on top, the court's great tree's family), wider than tall, with gaps the sky shows through.
a: the broad tree; b: a taller, narrower one."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from mathutils import Vector

BARK = '#6B4A52'


def crown(g, base, spread, h, lumps, tall):
    """a trunk from `base` (z 0), three boughs, and the crown's lumps over them"""
    trunk = [(0, 0, 0), (.15, .05, h * .22), (-.1, .1, h * .42)]
    g.tube(trunk, h * .055, 'city_body', g.paint(BARK, z0=0, z1=h, ao=.4), 7)
    tips = []
    for i in range(3):
        a = i / 3 * math.pi * 2 + .4; r = spread * (.42 if tall else .55)
        tip = (math.cos(a) * r, math.sin(a) * r, h * (.66 + .06 * i))
        mid = (tip[0] * .45 - .1, tip[1] * .45 + .1, h * .52)
        g.tube([trunk[-1], mid, tip], h * .03, 'city_body', g.paint(BARK, z0=0, z1=h, ao=0), 6); tips.append(tip)
    pink = lambda lo: g.paint('blossom', top='#FFD2E0', z0=h * lo, z1=h * 1.05, ao=0)
    # the crown: lumps round each bough's tip, a ring under them (the crown's lip, darker), a few on top
    for tx, ty, tz in tips:
        for k in range(lumps):
            a = g.rnd.random() * math.pi * 2; d = g.rnd.uniform(.2, .7) * spread * .45
            g.blob((tx + math.cos(a) * d, ty + math.sin(a) * d, tz + g.rnd.uniform(-.4, .9)), h * g.rnd.uniform(.11, .16), 'city_leaf', pink(.5), 2, .78)
    for k in range(9):
        a = k / 9 * math.pi * 2 + g.rnd.random() * .3; r = spread * g.rnd.uniform(.72, .9)
        g.blob((math.cos(a) * r, math.sin(a) * r, h * g.rnd.uniform(.6, .68)), h * g.rnd.uniform(.1, .13), 'city_leaf', g.paint('blossom', top='#FFC4D6', z0=h * .4, z1=h * 1.1, ao=0), 2, .7)
    for k in range(4):
        a = g.rnd.random() * math.pi * 2; r = spread * g.rnd.uniform(0, .35)
        g.blob((math.cos(a) * r, math.sin(a) * r, h * g.rnd.uniform(.86, .95)), h * g.rnd.uniform(.12, .15), 'city_leaf', pink(.6), 2, .8)


def a(g):
    crown(g, (0, 0, 0), 5.2, 10, 5, False)


def b(g):
    crown(g, (0, 0, 0), 3.6, 10, 4, True)


if __name__ == '__main__':
    run('blossom', {'a': a, 'b': b})
