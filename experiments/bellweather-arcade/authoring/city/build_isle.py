"""City family `isle` (task C1c): the rock the lower and upper town stand on, replacing C1's banded drums (`terrace`).
Three sizes, two variants each, built by rock_common.isle (voxel-remeshed, noise-displaced, decimated stratified rock under
a bell-flared retaining wall, a paved top with beds and trees, hanging gardens, roots, cloth, thin falls with mist) and given
real ambient occlusion baked into the vertex colours. Sizes are real metres (place them at scale about 1):
    s: top radius about 11-12 m   m: about 19-20 m   l: about 30-32 m
The walking top is the origin (z = 0)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from city_common import run
from rock_common import isle, ISLE_REMAP

V = {
    #      R   lobes phase  wall depth keels trees gardens roots cloths falls voxel tris(rock)
    's1': (11, 2, .4, 6.0, 24, 2, 2, 6, 6, 2, 1, .45, 3200),
    's2': (12, 3, 1.9, 5.5, 20, 2, 2, 7, 6, 2, 1, .45, 3200),
    'm1': (19, 3, .9, 8.5, 34, 3, 3, 8, 8, 3, 1, .6, 5200),
    'm2': (20, 4, 2.6, 8.0, 30, 3, 3, 8, 8, 2, 2, .6, 5200),
    'l1': (30, 3, 1.3, 11.0, 48, 4, 4, 10, 10, 3, 2, .8, 8000),
    'l2': (32, 2, 3.4, 12.0, 56, 5, 4, 11, 11, 3, 2, .8, 8400),
}


def make(key, lod=False):
    R, lobes, phase, W, depth, keels, trees, gardens, roots, cloths, falls, voxel, tris = V[key]
    def f(g):
        isle(g, R, lobes, phase, W, depth, keels, trees, gardens, roots, cloths, falls, voxel, tris, strata=1.6 + R * .08, lod=lod)
        print(f'[city] isle-{key}{"-b" if lod else ""} ao', round(g.bake_ao(dist=3.5, rays=16), 3))
    return f


if __name__ == '__main__':
    # one file per variant (`city-isle-<k>.glb`, pieces `city-isle-<k>-a` and its far copy `-b`), each inside the phone budget (assetcheck: 20k tris,
    # 8 materials, 1.5 MB); `python3 build_isle.py [-- OUT] [s1,m2,...]`
    only = [a for a in sys.argv[1:] if a in V] or list(V)
    import bpy
    for k in only:
        run('isle-' + k, {'a': make(k), 'b': make(k, True)}, remap=ISLE_REMAP)   # b: the far / lower-tier copy
