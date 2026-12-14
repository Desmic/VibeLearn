"""City family `market`: the market hall (task C1): a long vaulted roof as a ribbon on flared posts, open sides, stalls
under coral and violet awnings, hanging lumens. a: 20 m; b: 28 m curving."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import flared_post, awning, lantern, seam
from mathutils import Vector


def hall(g, L, bend=0.):
    n = 6; W = 9.
    def ax(t): return Vector(((t - .5) * L, bend * math.sin(t * math.pi) * L * .25, 0))
    # paving deck
    g.ribbon([ax(i / 8) + Vector((0, 0, .15)) for i in range(9)], W + 1.5, .3, 'city_body', g.paint('stone_lit', z0=0, z1=.3, ao=0))
    for i in range(n + 1):
        c = ax(i / n)
        for s in (-1, 1): flared_post(g, c.x, c.y + s * W / 2, 5.2, r=.16)
    # the vault: ribbons arching from side to side, joined along the top by a long ribbon (the roof skin)
    for i in range(n + 1):
        c = ax(i / n); arc = [c + Vector((0, math.cos(a) * W / 2 * 1.05, 5.2 + math.sin(a) * 3.4)) for a in [k / 10 * math.pi for k in range(11)]]
        g.ribbon(arc, .5, .12, 'city_brass', g.paint('brass', z0=5, z1=9, ao=0))
    # the roof skin: one smooth vault along the hall (coral weft over the ribs), lifting at both ends
    g.new_part(); K = 12; J = 10
    def P(i, k):
        c = ax(i / J); a = k / K * math.pi; lift = .5 * (abs(i / J - .5) * 2) ** 3
        return c + Vector((0, math.cos(a) * W / 2 * 1.02, 5.3 + lift + math.sin(a) * 3.35))
    paint = g.paint('coral', top='#E8A27E', z0=5, z1=8.8, ao=0)
    for i in range(J):
        for k in range(K):
            g.face([P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1)], 'city_body', paint, smooth=True, away=ax((i + .5) / J) + Vector((0, 0, 5.3)))
    for i in range(n):
        c = ax((i + .5) / n)
        for s in (-1, 1):
            g.box((c.x, c.y + s * 2.6, .3), (2.2, 1.2, 1.0), 'city_body', g.paint('alloy', z0=0, z1=1.3))
            awning(g, c.x, c.y + s * 3.6, 2.6, 2.4, 1.3, 0 if s < 0 else math.pi, 'coral' if (i + (s > 0)) % 2 else 'violet')
            g.blob((c.x + .5, c.y + s * 2.6, 1.5), .35, 'city_leaf', g.paint('blossom' if i % 2 else 'gold', z0=1, z1=2, ao=0), 1)
        lantern(g, c.x, c.y, 6.6)
    seam(g, [ax(i / 8) + Vector((0, 0, 8.7)) for i in range(9)], .08)


def a(g): hall(g, 20)
def b(g): hall(g, 28, .35)


if __name__ == '__main__':
    run('market', {'a': a, 'b': b})
