"""(task AS1) The moon Zip makes: a small cut globe, lit on one side and dusk on the other, in a round of its own pale light, with a few motes fallen from it to the ground
(the look is fitted from the ground up, so the motes are what hold it in the air). No ring: this sky has a ringed planet already. It faces the game's +z, the player."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
GLOBE = Mat('Globe', '#fff4d8', glow=.1, lift='#ffe6b8'); HALO = Mat('Halo', '#fff0c8', glow=.7, sides=2, fade=True)   # (task AS1)
C = V((0, 0, 1.95)); rad = .52; sun = V((.62, -.62, .5)).normalized(); rr = random.Random(9)
seas = [(V((-.45, -.8, .35)).normalized(), .36), (V((.1, -.95, .02)).normalized(), .24), (V((-.2, -.85, -.5)).normalized(), .3), (V((.55, -.7, -.35)).normalized(), .17), (V((.3, .8, .3)).normalized(), .4), (V((-.7, .5, -.1)).normalized(), .3)]
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1)
for v in bm.verts:
    d = v.co.normalized(); r = 1 + noise(d * 3) * .02
    for s, w in seas:
        k = math.acos(max(-1, min(1, d.dot(s)))) / w; r += -.035 if k < .85 else (.02 if k < 1.12 else 0)
    v.co = C + d * r * rad
T = [tuple(v.co.copy() for v in f.verts) for f in bm.faces]; bm.free()
def skinc(m, n):
    d = (m - C).normalized(); k = d.dot(sun) * .5 + .5 + noise(d * 4) * .07
    c = ramp(k, (.1, lin('#6a5aa8')), (.34, lin('#a58ad0')), (.5, lin('#f2bfae')), (.66, lin('#ffeec2')), (1, lin('#fffaea')))
    return c * (.36 if any(math.acos(max(-1, min(1, d.dot(s)))) < w * .92 for s, w in seas) else 1)
p = Part('Globe', C); p.paint(T, GLOBE, skinc, fleck=.05, shade=0, jitter=.05, size=.7)
glow = Part('Halo', C, None); halo(glow, C + V((0, .1, 0)), .88, HALO, .6)   # (task AS1) behind the globe: a soft rim of light, nothing at its edge
drops = Part('Drops', C)
for i in range(9):   # (task AS1) a few, not a string of beads
    z = 1.3 * (1 - (i / 8) ** .8); s = .028 - i * .0016; o = V((math.sin(i * 2.4) * (.1 + i * .024), math.cos(i * 1.7) * .1, max(z, s)))
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=s); drops.paint([tuple(o + v.co for v in f.verts) for f in b.faces], PEARL, lambda m, n: PEARL.colour, jitter=0, shade=0); b.free()
export([p, drops, glow], OUT)
