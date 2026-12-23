"""(task AS1) The bird Zip makes. Its meshes keep the order the game beats by today (PLAY_FLAPS: the third and fourth meshes are its wings)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
F = Mat('Feather', '#f2f8ff', sides=2, glow=.1, lift='#9fd0ff')   # (task AS1) pale, so the paint holds the hue: it has to be found against a violet awning
WING = Mat('WingFeather', '#fff8ea', sides=2, glow=.17, lift='#ffdfa8')   # (task AS1) the wings are the part that is seen from afar: pale and warm, with a light of their own
CREAM = Mat('Breast', '#fff0d2', keep=True); GOLD = Mat('Gold', '#ffc04a', keep=True); DARK = Mat('Dark', '#2a1030', keep=True)
deep, blue, sky, ice, cream = lin('#2a55c8'), lin('#3f94f4'), lin('#74d0ff'), lin('#e4fbff'), lin('#fff0d2')
sun = lin('#ffc95e')   # (task AS1)


def coat(m, n):
    k = n.z * .5 + .5 + noise(m * 9) * .2
    return ramp(k, (0, cream), (.3, cream), (.42, sky), (.7, blue), (1, deep))


# one material a mesh, so that each part is one mesh in the game and the order holds: body, head, wings, tail, then what keeps its colour
P0 = V((0, 0, .3)); parts = []
def part(name, pivot, parent='Body'):
    p = Part(name, pivot, None if name == 'Body' else parent); parts.append(p); return p


body = part('Body', P0)
B = clay([('ball', (.02, 0, .3), (.15, .088, .092), (0, -10, 0)), ('ball', (.075, 0, .315), (.085, .078, .08)), ('limb', [((-.08, 0, .29), .055), ((-.2, 0, .285), .02)])], voxel=.009, smooth=4, count=300)
under = lambda t: ((t[1] - t[0]).cross(t[2] - t[0]).normalized().z < -.22) and (t[0].x + t[1].x + t[2].x) / 3 > -.12
body.paint([t for t in B if not under(t)], F, coat, fleck=.08, shade=.1)
breast = part('Breast', P0); breast.paint([t for t in B if under(t)], CREAM, lambda m, n: mix(lin('#ffb67a'), cream, .5 + (m.x + .02) * 2.5 + noise(m * 12) * .5), shade=.15)   # its own mesh: the feathers' blue would swallow a warm breast
head = part('Head', (.1, 0, .37))
head.paint(clay([('ball', (.13, 0, .405), (.075, .066, .066)), ('limb', [((.09, 0, .35), .062), ((.12, 0, .39), .06)])], voxel=.0075, smooth=3, count=170), F, coat, fleck=.04, shade=.15)
for i in range(3):   # a crest, blown back
    head.paint(blade((.13 - i * .025, 0, .462 - i * .004), (.09 - i * .025, 0, .462 - i * .012), (.045 - i * .045, 0, .52 - i * .024), .007), F, lambda m, n: mix(deep, sky, i / 2), shade=0)


def wing(s, L):
    """seven long feathers fanned from the wrist over a short arm; the pivot at the shoulder"""
    S = V((.04, .055 * s, .335)); w = part('Wing' + L, S)
    f = (lambda T: T) if s > 0 else (lambda T: [(a, c, b) for a, b, c in T])
    Y = lambda x, y, z: V((x, y * s, z)); W = Y(.075, .19, .385)
    # (task AS1)
    w.paint(f([(Y(.09, .05, .345), Y(-.08, .05, .33), Y(-.035, .17, .37)), (Y(.09, .05, .345), Y(-.035, .17, .37), W), (Y(.09, .05, .35), W, Y(.03, .12, .378))]), WING, lambda m, n: sky, shade=0)
    for i in range(7):
        t = i / 6; a = math.radians(8 + t * 82); r = .3 - t * .12; d = V((-math.sin(a), math.cos(a) * s, .22 * (1 - t))); o = W.lerp(Y(-.06, .06, .335), t * .82)
        q = V((-d.y * s, d.x * s, 0)).normalized() * .034 * s; tip = o + d * r; m = o + d * r * .62; ridge = m + V((0, 0, .008))
        c = lambda m0, n, t=t: ramp((m0 - o).length / r, (0, blue), (.18, sky), (.36, ice), (.58, cream), (.76, sun), (.83, blue), (1, deep))   # (task AS1) dark blue at the tips, or they vanish against a yellow haze
        a1, b1, r1 = (m + q).lerp(tip, .3), (m - q).lerp(tip, .3), ridge.lerp(tip, .3)   # (task AS1) the tip is a piece of its own, dark blue on both sides
        w.paint(f([(o, m + q, ridge), (m + q, a1, ridge), (a1, r1, ridge), (r1, b1, ridge), (b1, m - q, ridge), (m - q, o, ridge)]), WING, c, shade=0, jitter=.14)   # (task AS1)
        w.paint(f([(a1, tip, r1), (tip, b1, r1)]), F, lambda m0, n, t=t: mix(deep, lin('#1a2f90'), t), shade=0)   # (task AS1)
    return w


wing(1, 'L'); wing(-1, 'R')
tail = part('Tail', (-.17, 0, .29))
for i in (-2, -1, 0, 1, 2):
    o = V((-.16, i * .008, .29)); d = V((-1, i * .2, -.06 + abs(i) * .02)).normalized(); r = .22 - (.05 if i == 0 else 0); q = V((0, .02, 0)); m = o + d * r * .7
    # (task AS1)
    tail.paint([(o, m - q, m + V((0, 0, .006))), (m - q, o + d * r, m + V((0, 0, .006))), (o + d * r, m + q, m + V((0, 0, .006))), (m + q, o, m + V((0, 0, .006)))], F, lambda m0, n: ramp((m0 - o).length / r, (0, blue), (.45, sky), (.75, ice), (1, sun)), shade=0)
beak = part('Beak', (.19, 0, .4), 'Head')
beak.paint(tube([((.19, 0, .402), (.022, .02)), ((.255, 0, .388), .002)], 5), GOLD, lambda m, n: mix(lin('#d9742a'), lin('#ffc04a'), n.z * .5 + .6), shade=.2)
eyes = part('Eyes', (.16, 0, .42), 'Head')
for s in (1, -1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.0145); eyes.paint([tuple(V((.166, .05 * s, .424)) + v.co for v in f.verts) for f in bm.faces], DARK, lambda m, n: lin('#1c0d28'), jitter=0, shade=0); bm.free()
# (task AS1) no lights of its own left on it: the one mark of a thing made by a word is MW1's
# the game finds the wings as the third and fourth meshes, so what hangs from the head comes after them
by = {p.name: p for p in parts}
export([by[n] for n in ('Body', 'Tail', 'WingL', 'WingR', 'Head', 'Beak', 'Eyes', 'Breast')], OUT)
