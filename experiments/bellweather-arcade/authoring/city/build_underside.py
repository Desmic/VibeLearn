"""City family `underside`: what holds an isle up (task C1): rock under a ground already built (the court, a neighbour
district), its top face at z = 0 hidden under that ground. Strata rock tapering to a keel, hanging roots and gardens,
the town's cloth and words falling toward the cloud sea (ribbons of weft, and of hard light carrying glyphs), mooring
posts of bellbrass with lines of light. a: the court's (a rounded oblong 22 x 26 m); b: a round one (10 m radius, scaled)."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from build_terrace import shell, rock_colour
from city_parts import flared_post
from mathutils import Vector


def oblong(hx, hy, n=4.):
    def r(a):
        c, s = abs(math.cos(a)), abs(math.sin(a))
        return 1 / ((c / hx) ** n + (s / hy) ** n) ** (1 / n)
    return r


def underside(g, rad, depth, falls=6):
    lv = [(1.0, 0, 0), (1.0, -1.2, 0), (.94, -depth * .16, .025), (.78, -depth * .38, .045), (.52, -depth * .62, .06), (.26, -depth * .84, .05), (.05, -depth, 0)]
    shell(g, rad, lv, rock_colour(depth))
    for i in range(18):
        a = g.rnd.uniform(0, 2 * math.pi); r = rad(a) * .97; z = -1.6
        L = g.rnd.uniform(4, 12); p0 = Vector((math.cos(a) * r, math.sin(a) * r, z))
        g.tube([p0, p0 + Vector((math.cos(a) * .5, math.sin(a) * .5, -L * .5)), p0 + Vector((math.cos(a) * .2, math.sin(a) * .2, -L))], .16, 'city_body', g.paint('#6B4A52', z0=z - L, z1=z, ao=0), 4)
        if i % 2: g.blob(p0 + Vector((math.cos(a) * .5, math.sin(a) * .5, -1.4)), g.rnd.uniform(1, 1.8), 'city_leaf', g.paint('leaf' if i % 3 else 'blossom', z0=z - 3, z1=z, ao=0), 1, 1.5)
    # the town's cloth and words falling toward the cloud sea: long ribbons hanging from the rim, swaying out
    for i in range(falls):
        a = (i + .3) / falls * 2 * math.pi + g.rnd.uniform(-.2, .2); r = rad(a) * .99
        p0 = Vector((math.cos(a) * r, math.sin(a) * r, -.8)); out = Vector((math.cos(a), math.sin(a), 0))
        L = g.rnd.uniform(14, 26)
        pts = [p0 + out * (1.2 * math.sin(k / 8 * math.pi * .8)) + Vector((0, 0, -L * k / 8)) + Vector((-out.y, out.x, 0)) * math.sin(k * .9) * .6 for k in range(9)]
        if i % 2: g.ribbon(pts, .5, .04, 'city_light', [1, 1, 1], up=out)
        else: g.ribbon(pts, 1.2, .05, 'city_body', g.paint('coral' if i % 4 == 0 else 'violet', z0=-L, z1=0, ao=0), up=out, curl=.3)


def a(g):
    rad = oblong(11, 13)
    underside(g, rad, 30)
    # mooring gear under the skiff cradle's edge (north side): bellbrass bollards hanging their light lines downward
    for x in (-4, 0, 4):
        p = Vector((x, -12.6, -1.5)); flared_post(g, x, -12.6, 1.2, r=.18, z0=-2.7)
        g.ribbon([p, p + Vector((0, -.6, -3)), p + Vector((0, -.4, -7))], .08, .04, 'city_light', [1, 1, 1], up=Vector((0, -1, 0)))


def b(g): underside(g, lambda a: 10 * (1 + .1 * math.sin(3 * a + .5)), 24, falls=5)


if __name__ == '__main__':
    run('underside', {'a': a, 'b': b})
