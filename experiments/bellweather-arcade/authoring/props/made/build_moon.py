"""(task AS1) The moon Zip makes: a small cut globe, lit on one side and dusk on the other, in a thin gold ring, with a thread of motes let down to the ground
(the look is fitted from the ground up, so the thread is what holds it in the air). It faces the game's +z, the player."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
GLOBE = Mat('Globe', '#fff4d8', glow=.12); GOLD = Mat('Gold', '#ffd98a', keep=True, glow=.25)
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
    return c * (.5 if any(math.acos(max(-1, min(1, d.dot(s)))) < w * .92 for s, w in seas) else 1)
p = Part('Globe', C); p.paint(T, GLOBE, skinc, fleck=.05, shade=0, jitter=.05, size=.7)
ring = Part('Ring', C, 'Globe'); q = Matrix.Rotation(math.radians(24), 3, 'Y') @ Matrix.Rotation(math.radians(14), 3, 'X')
P = [C + q @ V((math.cos(i / 48 * math.tau), math.sin(i / 48 * math.tau), 0)) * .74 for i in range(49)]
ring.paint([t for a, b in zip(P, P[1:]) for t in tube([(a, (.03, .006)), (b, (.03, .006))], 4, False)], GOLD, lambda m, n: mix(lin('#e09a4a'), lin('#fff0c0'), .5 + noise(m * 5)), shade=.1)
drops = Part('Drops', C)
for i in range(16):
    z = 1.36 - i * .0895; s = (.02 if i % 3 else .032) * (1 if i < 15 else .8); o = V((math.sin(i * 1.1) * .05, math.cos(i * .8) * .04, max(z, s)))
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=s); drops.paint([tuple(o + v.co for v in f.verts) for f in b.faces], PEARL, lambda m, n: PEARL.colour, jitter=0, shade=0); b.free()
export([p, ring, drops], OUT)
