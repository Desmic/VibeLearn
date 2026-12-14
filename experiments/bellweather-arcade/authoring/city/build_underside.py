"""City family `underside`: what holds up an isle whose ground is already built (the court, Blossom Isle), its top face at
z = 0 hidden under that ground. (C1c) The same rock as the city's isles (rock_common.isle: voxel-remeshed, noise-displaced,
stratified, decimated, real occlusion baked): hanging gardens at the lip, roots, cloth, falls where the bible has them.
a: the court's (an oval isle round the court's 18 x 22 m slab, its planted rim 2.4 m below the court's floor); b: Blossom Isle's (round, 10.5 m; the bible:
two waterfalls breaking into mist, underside depth about 1.5x its radius)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from rock_common import isle, ISLE_REMAP
from mathutils import Vector


def a(g):
    # (C1c, the wide view's focal point) the court's isle is the largest form near the court: its rock is wider than the
    # court's slab (an oval about 27 x 32 m round the slab's 18 x 22), with a bell-flared wall, a planted rim just below the
    # court's floor (place the piece 2.4 m down), hanging gardens, cloth and a deep keel of stratified rock.
    # R lobes phase wall depth keels trees gardens roots cloths falls voxel tris
    isle(g, 13.5, 2, .7, 6.0, 40, 3, 0, 12, 10, 3, 1, .55, 6400, sy=1.18, strata=2.8)
    print('[city] underside-a ao', round(g.bake_ao(dist=3.5, rays=16), 3))


def b(g):
    isle(g, 10.5, 3, 2.2, 0, 18, 2, 0, 12, 8, 1, 2, .5, 4200, has_top=False, strata=2.4, cloth_cols=('cloth_rose',))
    print('[city] underside-b ao', round(g.bake_ao(dist=3.5, rays=16), 3))


if __name__ == '__main__':
    run('underside', {'a': a, 'b': b}, remap=ISLE_REMAP)
