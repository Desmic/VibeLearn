"""City family `craft`: what moves in the city's air (task C1). a: a small sky skiff (a grown-alloy hull, a coral wing
ribbon, a keel seam of hard light, a lumen at the stern); b: a lamp drone (a little brass bell carrying a gold core);
c: a kite of weft with a ribbon tail. Origin at the centre; a and c face +x (they fly along +x)."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from city_parts import seam, lantern
from mathutils import Vector


def a(g):
    prof = [(.001, -2.2), (.35, -1.9), (.62, -1.1), (.7, 0), (.6, 1.2), (.3, 2.0), (.001, 2.3)]
    g.lathe([(r, z) for r, z in prof], 10, 'city_body', g.paint('alloy', z0=-2, z1=2, ao=0))
    # the lathe runs along z: turn it to run along x by rebuilding as a lying hull (rotate points)
    for v in g.bm.verts:
        x, y, z = v.co; v.co = Vector((z, y, x * .5))
    g.ribbon([Vector((-.6, -2.4, .45)), Vector((-.3, 0, .62)), Vector((-.6, 2.4, .45))], .9, .05, 'city_body', g.paint('coral', z0=0, z1=1, ao=0), up=Vector((1, 0, .4)).normalized(), curl=.2)
    seam(g, [Vector((-2.1, 0, -.3)), Vector((0, 0, -.36)), Vector((2.1, 0, -.25))], .07)
    g.blob((-2.0, 0, .35), .2, 'city_window', [1, .92, .75], 1)


def b(g):
    lantern(g, 0, 0, 0, .7)
    g.ribbon([Vector((-.5, 0, .4)), Vector((0, 0, .55)), Vector((.5, 0, .4))], .1, .03, 'city_brass', g.paint('brass', z0=0, z1=1, ao=0), curl=.12)


def c(g):
    P = [Vector((0, 0, 1.0)), Vector((0, .55, 0)), Vector((0, 0, -.8)), Vector((0, -.55, 0))]
    g.face(P, 'city_body', g.paint('coral', z0=-1, z1=1, ao=0), away=(1, 0, 0)); g.face(list(reversed(P)), 'city_body', g.paint('coral', z0=-1, z1=1, ao=0), away=(-1, 0, 0))
    g.ribbon([Vector((.02, 0, 1.0)), Vector((.02, 0, -.8))], .05, .03, 'city_light', [1, 1, 1])
    g.ribbon([Vector((0, 0, -.8)), Vector((-.3, .2, -1.5)), Vector((-.2, -.2, -2.2)), Vector((-.5, .1, -3.0))], .16, .02, 'city_body', g.paint('violet', z0=-3, z1=0, ao=0), up=Vector((1, 0, 0)), curl=.1)


if __name__ == '__main__':
    run('craft', {'a': a, 'b': b, 'c': c})
