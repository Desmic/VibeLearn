"""(task AS1) The star Zip makes: a cut jewel of light with small ones round it, and a thread of motes to the ground (see build_moon.py)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
# (task AS1) it gives light: a white-hot heart, warm planes, a round of light behind
STAR = Mat('Star', '#ffe08a', glow=.62, lift='#ffb84a'); HEART = Mat('Heart', '#fff6d0', glow=1.5, lift='#ffd890'); HALO = Mat('Halo', '#ffd27a', glow=1, sides=2, fade=True); rr = random.Random(4); C = V((0, 0, 1.72))
def star(p, c, R1, R0, th, rot=0):
    P = [c + V((math.sin(rot + i * math.pi / 5) * (R1 if i % 2 == 0 else R0), 0, math.cos(rot + i * math.pi / 5) * (R1 if i % 2 == 0 else R0))) for i in range(10)]
    for s in (-1, 1):
        o = c + V((0, th * s, 0))
        for i in range(10):
            a, b = P[i], P[(i + 1) % 10]; t = (o, a, b) if s > 0 else (o, b, a); k = [.2, 1, .45, .9, .3, .75, .2, 1, .5, .85][i]
            m = [(x + y) / 2 for x, y in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))]
            for q, f in (((t[0], m[0], m[2]), 1.15), ((m[0], t[1], m[1]), .95), ((m[0], m[1], m[2]), .8), ((m[2], m[1], t[2]), 1)): p.paint([q], STAR, lambda m0, n: mix(lin('#e0662e'), lin('#fff2b8'), k * f), shade=0, jitter=.04)
s = Part('Star', C); star(s, C, .5, .235, .17)
for sg in (1, -1):   # (task AS1) the heart: a small bright star laid on each face, and a line of light down each arm
    for i in range(5):
        a = i * math.tau / 5; d = V((math.sin(a), 0, math.cos(a))); w = V((d.z, 0, -d.x)); o = C + V((0, -.178 * sg, 0)); f = lambda r: C + d * r + V((0, -.178 * sg * (1 - r / .5) - .006 * sg, 0))
        q = [(o, f(.11) + w * .03, f(.4)), (o, f(.4), f(.11) - w * .03)]; e = [f(.11) + w * .03, f(.11) - w * .03]; q = q if sg > 0 else [(x, z, y) for x, y, z in q]
        s.paint(q, HEART, lambda m, n: HEART.colour, shade=0, jitter=0)
glow = Part('Halo', C, None); halo(glow, C + V((0, .2, 0)), .56, HALO, .6, [(i * math.tau / 5, .4) for i in range(5)] + [((i + .5) * math.tau / 5, .22) for i in range(5)], 60)   # (task AS1)
sm = Part('Small', C, 'Star')
for x, z, r, a in ((.52, .42, .1, .3), (-.56, .3, .075, .1), (-.46, -.44, .09, .5), (.5, -.36, .06, .2)): star(sm, C + V((x, rr.uniform(-.1, .1), z)), r, r * .45, r * .35, a)
drops = Part('Drops', C)
for i in range(9):   # (task AS1) a few sparks fallen from it, not a string of beads
    z = 1.12 * (1 - (i / 8) ** .8); k = .024 - i * .0014; o = V((math.sin(i * 2.4) * (.1 + i * .022), math.cos(i * 1.7) * .1, max(z, k))); b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=k); drops.paint([tuple(o + v.co for v in f.verts) for f in b.faces], PEARL, lambda m, n: PEARL.colour, jitter=0, shade=0); b.free()
export([s, sm, drops, glow], OUT)
