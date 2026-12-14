"""City family `stairs`: stair-streets between terraces (task C1): a ribbon of steps going down with ribbon rails curling
at the ends and flared lamp posts. Origin at the top step's centre; the street runs toward -y and down.
a: straight, 16 m long, 8 m down; b: a curving one, 22 m, 12 m down."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import flared_post, lantern
from mathutils import Vector


def street(g, L, D, bend):
    n = int(L / .9); W = 3.2
    def c(t): return Vector((bend * math.sin(t * math.pi * .5) * L * .4, -t * L, -t * D))
    for i in range(n):
        p, q = c(i / n), c((i + 1) / n)
        g.box(((p.x + q.x) / 2, (p.y + q.y) / 2, q.z - .35), (W, abs(q.y - p.y) + .05 + abs(q.x - p.x), p.z - q.z + .35), 'city_body', g.paint('stone_lit' if i % 2 else 'stone', z0=q.z - .4, z1=p.z, ao=0))
    for s in (-1, 1):
        rail = [c(i / 8) + Vector((s * (W / 2 + .1), 0, .95)) for i in range(9)]
        g.ribbon(rail, .22, .05, 'city_brass', g.paint('brass', z0=-D, z1=1, ao=0), curl=.25)
        wall = [c(i / 8) + Vector((s * (W / 2 + .1), 0, -.6)) for i in range(9)]
        g.ribbon(wall, .35, .9, 'city_body', g.paint('stone_shade', z0=-D - 2, z1=0, ao=0))
    for t in (.25, .75):
        p = c(t); s = 1 if t < .5 else -1
        flared_post(g, p.x + s * (W / 2 + .35), p.y, 3.4, z0=p.z); lantern(g, p.x + s * (W / 2 + .35), p.y, p.z + 3.5, .3)


def a(g): street(g, 16, 8, 0)
def b(g): street(g, 22, 12, .5)


if __name__ == '__main__':
    run('stairs', {'a': a, 'b': b})
