"""(task AS1) The boat Zip makes: no planks and no water. A shell folded like a leaf, a keel of light, and one kite's sail (sheet 42)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
HULL = Mat('Hull', '#ff9a78', sides=2); INSIDE = Mat('Inside', '#ffe2bd', keep=True, sides=2); SAIL = Mat('Sail', '#ffffff', keep=True, sides=2); GOLD = Mat('Gold', '#ffd98a', keep=True); LIGHT = Mat('Light', '#8ff5e4', keep=True, glow=.9)
hull = Part('Hull', (0, 0, .4)); N, K = 14, 6; G = []
for i in range(N + 1):   # sections from heel to prow; the prow sweeps up and forward
    t = i / N; x = -1.0 + 2.15 * t; w = .46 * math.sin(math.pi * min(1, t * .93 + .07)) ** .7; keel = .2 + .1 * (1 - t) ** 2 + .75 * max(0, t - .5) ** 2 * 3.4; rim = .52 + .2 * (1 - t) ** 3 + 2.3 * max(0, t - .42) ** 2
    if i == N: w = .004
    G.append([V((x - .12 * abs(s) * (1 - t), w * math.copysign(abs(s) ** .75, s), keel + (rim - keel) * abs(s) ** 1.9)) for s in [(j - K) / K for j in range(2 * K + 1)]])
col = lambda m, n: ramp((m.z - .2) * 1.15 + noise(m * 3) * .45, (0, lin('#8a2448')), (.3, lin('#d8323c')), (.6, lin('#ff6a48')), (1, lin('#ffb487')))
out = []
for i in range(N):
    for j in range(2 * K):
        a, b, c, d = G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]; out += [(a, c, b), (a, d, c)] if (i + j) % 2 else [(a, d, b), (d, c, b)]
hull.paint(out, HULL, col, fleck=.2, shade=.25)
ins = lambda p: V((p.x * .97, p.y * .93, p.z + .035)); hull.paint([(ins(a), ins(c), ins(b)) for a, b, c in out], INSIDE, lambda m, n: mix(lin('#c88a6a'), lin('#ffe6c4'), (m.z - .22) * 1.6 + noise(m * 5) * .4), shade=0)
bone = lambda m, n: mix(lin('#a8622e'), lin('#ffe6a8'), n.z * .5 + .5)
for e in (0, -1): hull.paint(tube([(g[e] + V((0, 0, .015)), .022 if 0 < i < N else .01) for i, g in enumerate(G)], 5), GOLD, bone, shade=.2)
hull.paint(tube([(g[K] + V((0, 0, -.012)), .03 * math.sin(math.pi * min(1, i / N * .94 + .03)) + .003) for i, g in enumerate(G)], 5), LIGHT, lambda m, n: LIGHT.colour, jitter=.05, shade=0)   # the keel of light it rides on
for s in (1, -1):   # two fins, low at the heel
    a = V((-.55, .36 * s, .36)); T = skin([a, a + V((.4, .06 * s, -.02))], [a + V((-.42, .46 * s, .12)), a + V((-.12, .5 * s, .1))], 4, 4, .1, .03); paint_skin(hull, T, HULL, lambda u, v, m: ramp(u, (0, lin('#d8323c')), (1, lin('#ffb487'))))
q = [V((-.5, -.29, .47)), V((-.24, -.31, .47)), V((-.24, .31, .47)), V((-.5, .29, .47))]; dz = V((0, 0, -.035))   # the seat
hull.paint([(q[0], q[1], q[2]), (q[0], q[2], q[3])] + [t for i in range(4) for t in ((q[i], q[i] + dz, q[(i + 1) % 4] + dz), (q[i], q[(i + 1) % 4] + dz, q[(i + 1) % 4]))], INSIDE, lambda m, n: lin('#ffd2a0'), shade=0)
hull.paint([(G[0][K], G[0][j + 1], G[0][j]) for j in range(2 * K)] + [(G[0][K], G[0][0], G[0][2 * K])], HULL, col, shade=.2)   # the stern board
hull.paint(tube([(G[0][0], .02), (G[0][2 * K], .02)], 5), GOLD, lambda m, n: mix(lin('#a8622e'), lin('#ffe6a8'), n.z * .5 + .5), shade=.2)
M0, M1 = V((.2, 0, .24)), V((-.12, 0, 1.95)); mast = Part('Mast', M0, 'Hull'); at = lambda t: M0.lerp(M1, t) + V((.22 * math.sin(math.pi * t), 0, 0))
mast.paint(tube([(at(t / 9), .034 - t * .0028) for t in range(10)], 6), GOLD, bone)
sail = Part('Sail', at(.3), 'Mast'); boom = V((-1.0, .1, .86)); colr = lambda u, v, m: ramp(v * .8 + u * .25 + noise(m * 2.6) * .35, (0, lin('#ffdf90')), (.25, lin('#fff4dc')), (.5, lin('#8fe8e0')), (.78, lin('#2fc4cf')), (1, lin('#3a7fe0')))
paint_skin(sail, skin([at(.3), at(.5), at(.7), at(1)], [boom, boom.lerp(M1, .3) + V((-.1, 0, 0)), boom.lerp(M1, .65) + V((-.05, 0, 0)), M1], 9, 9, .05, .2, (0, 1, 0)), SAIL, colr)
for t0, e in ((.3, boom), (.52, boom.lerp(M1, .33) + V((-.08, 0, 0))), (.74, boom.lerp(M1, .66) + V((-.03, 0, 0)))): sail.paint(tube([(at(t0).lerp(e, k / 6) + V((0, .2 * math.sin(math.pi * k / 6) * math.sin(math.pi * (t0 - .3) / .7) + .012, 0)), .014 - k * .0015) for k in range(7)], 5), GOLD, bone)
jib = lambda u, v, m: ramp(u * .6 + v * .5 + noise(m * 3) * .3, (0, lin('#f04a3a')), (.5, lin('#ff8a6a')), (1, lin('#ffdf90')))
paint_skin(sail, skin([at(.42), at(.92)], [V((1.05, 0, 1.12)), at(.94)], 7, 5, .16, .12, (0, 1, 0)), SAIL, jib)
motes(hull, [t[:3] for t in hull.tris if t[4] is HULL], 16, .012, lambda m, k: True)
export([hull, mast, sail], OUT, [('Seat', (-.3, 0, .48), 'Hull')])
