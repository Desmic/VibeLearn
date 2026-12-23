"""(task AS1) The kite Zip makes, from sheet 42: two swept skins on gold ribs and a pair of long ribbons. Flat to the viewer: it faces +z of the game
(PLAY_FACES turns a kite's z to the player), so here it is drawn in the x-z plane and looks along -y."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
SKIN = Mat('Skin', '#ffffff', sides=2, glow=.17, lift='#ff9468'); GOLD = Mat('Gold', '#ffd98a', keep=True); RIB = Mat('Ribbon', '#ffe9c0', sides=2)
coral, rose, gold, ice, turq, blue, lilac = (lin(c) for c in ('#e8261c', '#ff5c3a', '#ffb430', '#8ef0da', '#05a6b6', '#1a58d6', '#924ce4'))
# (task AS1) the light comes through the skins (their glow), and the paint is stronger, so that the side away from the sun stays bright; third round: deeper panes and less light, for the light whitened them
bone = lambda m, n: mix(lin('#c8843a'), lin('#ffe6a8'), n.z * .5 + .5)
N, K, A, B, C = V((.0, -.02, 1.18)), V((.05, .0, .62)), V((1.02, .1, 1.62)), V((.62, .06, 1.0)), V((-.72, .1, .74))
parts = {}
def part(name, pivot, parent='Kite'):
    parts[name] = Part(name, pivot, parent if name != 'Kite' else None); return parts[name]


k = part('Kite', (.05, 0, 1.05))
big = lambda u, v, m: mix(ramp(v * .75 + u * .3 + noise(m * 2.6) * .3, (0, gold), (.25, ice), (.5, lilac), (.72, turq), (1, blue)), ice, max(0, noise(m * 5)) * .25)   # (task AS1)
small = lambda u, v, m: ramp(u * .7 + v * .4 + noise(m * 3) * .3, (0, coral), (.45, rose), (.75, lilac), (1, gold))
fwd = (0, -1, 0)
paint_skin(k, skin([K, N], [B, A], 9, 7, .0, .13, fwd), SKIN, big, .13)
paint_skin(k, skin([K, N], [C + V((.2, 0, -.05)), C + V((0, 0, .02))], 7, 6, .0, .12, fwd), SKIN, small, .13)
arc = lambda a, b, h: [((V(a).lerp(V(b), t / 8) + V((0, -h * math.sin(math.pi * t / 8), 0))), .013 * (1 - t / 9) + .004) for t in range(9)]
for a, b, h in ((N, A, .015), (K, A.lerp(B, .5), .13), (K, B, .01), (N, C, .015), (K, C + V((.2, 0, -.05)), .01), (K, N, .02)):
    k.paint(tube(arc(a, b, h), 5), GOLD, bone)
k.paint(tube([(A, .006), (B, .006)], 4), GOLD, bone)
k.paint(tube([(K + V((0, -.03, .03)), .03), (K + V((0, 0, -.05)), .012)], 6), GOLD, bone)
# two ribbons, each a chain of links
for s, nm, cols in ((1, 'RibbonA', (coral, rose, gold, ice)), (-1, 'RibbonB', (turq, ice, lilac, gold))):
    par = 'Kite'; n = 7; at = lambda t: K + V((-.15 * t - s * .012 * t * t * .4, .02 * s * t, -.05 - .085 * t + .075 * math.sin(t * 1.25 + (0 if s > 0 else 2.2)) * min(1, t)))
    for i in range(n):
        p = part(f'{nm}{i + 1}', at(i), par); par = p.name; g = 4
        for j in range(g):
            t0, t1 = i + j / g, i + (j + 1) / g; a, b = at(t0), at(t1); w = lambda t: V((0, .012 * math.sin(t * 2), .034 * (1 - t / n * .75)))
            c = lambda m, k: ramp(t0 / n * 1.1, (0, cols[0]), (.35, cols[1]), (.7, cols[2]), (1, cols[3]))
            p.paint([(a - w(t0), b - w(t1), b + w(t1)), (a - w(t0), b + w(t1), a + w(t0))], RIB, c, shade=0, jitter=.08)
# (task AS1) no lights of its own left on it: the one mark of a thing made by a word is MW1's
export(list(parts.values()), OUT)
