"""(task AS1) The fish Zip makes: it swims in air, in long veils of fin."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
SCALE = Mat('Scale', '#ffc08a'); VEIL = Mat('Veil', '#ffd2a0', sides=2); DARK = Mat('Dark', '#2a1030', keep=True); GOLD = Mat('Gold', '#ffe6a0', keep=True)
wine, coral, hot, peach, pearl = lin('#a02846'), lin('#ee4a34'), lin('#ff8038'), lin('#ffc07a'), lin('#fff2d8')


def scale(m, n):
    k = (m.z - .36) * 3.4 + .5 + noise(m * 8) * .22 + (.16 if math.sin(m.x * 60 + abs(m.z - .36) * 40) > .5 else 0)
    return ramp(k, (0, pearl), (.25, peach), (.45, hot), (.7, coral), (1, wine))


veil = lambda u, v, m: ramp(u + noise(m * 7) * .2, (0, coral), (.35, hot), (.7, peach), (1, pearl))
parts = {}
def part(name, pivot, parent='Body'):
    parts[name] = Part(name, pivot, parent if name != 'Body' else None); return parts[name]


body = part('Body', (.08, 0, .36))
body.paint(clay([('ball', (.1, 0, .36), (.19, .085, .125)), ('ball', (.0, 0, .365), (.16, .07, .115)), ('limb', [((.24, 0, .35), .058), ((.3, 0, .345), .036)])], voxel=.01, smooth=5, count=420), SCALE, scale, fleck=.1, shade=.15)
t1 = part('Tail1', (-.12, 0, .365))
t1.paint(clay([('limb', [((-.07, 0, .365), .078), ((-.21, 0, .37), .044)])], voxel=.009, smooth=3, count=130), SCALE, scale, fleck=.08, shade=.15)
t2 = part('Tail2', (-.21, 0, .37), 'Tail1'); O = V((-.2, 0, .37))
for z, a, b in ((1, V((-.42, 0, .66)), V((-.62, .02, .47))), (-1, V((-.42, 0, .08)), V((-.64, -.02, .25)))):
    paint_skin(t2, skin([O + V((0, 0, .02 * z)), O + V((0, 0, .02 * z))], [a, b], 6, 4, .12, .035, (0, 1, 0)), VEIL, veil)
paint_skin(t2, skin([O, O], [V((-.62, .02, .47)), V((-.64, -.02, .25))], 6, 3, .3, -.03, (0, 1, 0)), VEIL, veil)
d = part('Dorsal', (.06, 0, .47)); paint_skin(d, skin([(.17, 0, .465), (.05, 0, .48), (-.08, 0, .44)], [(.06, 0, .64), (-.1, .01, .66), (-.27, .02, .56)], 4, 7, .1, .03, (0, 1, 0)), VEIL, veil)
for s, L in ((1, 'L'), (-1, 'R')):
    p = part('Fin' + L, (.12, .075 * s, .32)); paint_skin(p, skin([(.14, .07 * s, .335), (.09, .075 * s, .29)], [(.03, .27 * s, .3), (-.08, .2 * s, .17)], 5, 4, .16, .03), VEIL, veil)
    p = part('Belly' + L, (.06, .03 * s, .25)); paint_skin(p, skin([(.09, .03 * s, .25), (.0, .03 * s, .255)], [(.0, .1 * s, .09), (-.12, .08 * s, .12)], 4, 3, .16, .02), VEIL, veil)
    for r, c, m, x in ((.03, '#fff6dc', GOLD, .0), (.021, '#1c0d28', DARK, .012), (.0065, '#ffffff', PEARL, .031)):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2 if r > .01 else 1, radius=r); o = V((.225 + (.008 if r < .01 else 0), (.052 + x) * s, .385 + (.008 if r < .01 else 0)))
        body.paint([tuple(o + v.co for v in f.verts) for f in bm.faces], m, lambda q, n: lin(c), jitter=0, shade=0); bm.free()
body.paint([((.327, .016, .34), (.327, -.016, .34), (.336, 0, .35)), ((.327, -.016, .335), (.327, .016, .335), (.334, 0, .327))], DARK, lambda m, n: lin('#8a2440'), shade=0)
motes(body, [t[:3] for t in body.tris if t[4] is SCALE], 10, .0055, lambda m, k: abs(k.y) > .5 and m.x < .17)
export(list(parts.values()), OUT)
