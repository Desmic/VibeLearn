"""(task AS3) The fisher's rod: grown, not turned; the grip bound in coral cord worn pale by a thumb.
Origin the grip, the tip toward +z; `Tip` holds `Line` and `Float`."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
OUT = sys.argv[sys.argv.index('--') + 1]
INK, PLUM, CORAL, PALE, GOLD, BRASS, TEAL, CREAM = [lin(x) for x in ('#33235a', '#6b3a72', '#ef5b42', '#ffc9a0', '#ffc04a', '#a8622a', '#4fe0cf', '#fff3de')]
clear(); M = Model(jitter=.06, tile=.25); W = {}; TIP = V((0, .062, 1.96))
gold = lambda p, n, u, a: mix(BRASS, GOLD, .5 + n.y * .45 + n.x * .1)
ln = [V(p) for p in ((0, -.030, -.36), (0, -.008, -.16), (0, 0, 0), (0, .012, .30), (0, .040, .80), (0, .078, 1.30), (0, .085, 1.68), TIP)]
M.loft([(p, r, r, W) for p, r in zip(ln, (.0165, .0135, .0130, .0115, .0088, .0060, .0038, .0018))], sides=7, sub=3, paint=lambda p, n, u, a: mix(mix(INK, PLUM, .5 + n.y * .5), CORAL, .25 * u + .2 * max(0, n.y)))
for i in range(17):   # the cord, turn on turn, paler where the thumb lies
    z = -.115 + i * .0145; r = .0178 + .0016 * math.sin(i * 1.9); y = -.0055 + .0065 * smooth(-.115, .06, z); worn = math.exp(-((z - .055) / .045) ** 2)
    M.loft([((0, y, z - .0072), r * .86, r * .86, W), ((0, y, z), r, r, W), ((0, y, z + .0072), r * .86, r * .86, W)], sides=8, sub=1, caps=False, turn=.25,
           paint=lambda p, n, u, a, k=worn, i=i: mix(mix(CORAL, lin('#b8323a'), .5 * (i % 2)), PALE, k * max(0, n.y * .7 + .3)))
for z, y, r in ((-.128, -.005, .0205), (.130, .004, .0195), (.52, .0235, .0135), (.98, .055, .0105), (1.42, .083, .0082)):
    M.loft([((0, y, z - .012), r * .75, r * .75, W), ((0, y, z - .004), r, r, W), ((0, y, z + .004), r, r, W), ((0, y, z + .012), r * .75, r * .75, W)], sides=8, sub=1, paint=gold)


def ring(c, r, t, axis, n=8, side=(0, 0, 1)):
    P = [c + (V((math.cos(a), math.sin(a), 0)) if axis == 'z' else V((0, math.sin(a), math.cos(a)))) * r for a in [i / n * math.tau + math.pi / 2 for i in range(n + 2)]]
    M.loft([(p, t, t, W) for p in P], sides=4, sub=1, paint=gold, caps=False, side=side)


for z, y in ((.52, .0235), (.98, .055), (1.42, .083), (1.72, .083)):   # the rings the line runs through, on little stalks under it
    c = V((0, y - .026, z)); ring(c, .0115, .0021, 'z'); M.loft([(c + V((0, .010, 0)), .0026, .0026, W), (c + V((0, .024, 0)), .0034, .0034, W)], sides=4, sub=1, paint=gold)
rc = V((0, -.052, .175))   # the reel: an open flower of brass with the line's light wound in it
for x in (-.017, .017):
    ring(rc + V((x, 0, 0)), .034, .0040, 'x', 12, (1, 0, 0))
    for i in range(5): a = i / 5 * math.tau; M.blade(rc + V((x, 0, 0)), (0, math.sin(a), math.cos(a)), (1 if x > 0 else -1, 0, 0), .033, .017, W, BRASS, GOLD, ridge=.15)
M.loft([(rc + V((-.016, 0, 0)), .021, .021, W), (rc, .024, .024, W), (rc + V((.016, 0, 0)), .021, .021, W)], sides=9, sub=1, side=(0, 1, 0), mat=1, paint=lambda *a: TEAL)
M.loft([(rc + V((0, .024, 0)), .0055, .008, W), (rc + V((0, .062, 0)), .0050, .010, W)], sides=5, sub=1, paint=gold)
M.loft([(rc + V((.019, 0, 0)), .003, .003, W), (rc + V((.030, -.010, .016)), .003, .003, W), (rc + V((.044, -.012, .018)), .0055, .0055, W)], sides=5, sub=1, side=(0, 1, 0), paint=lambda *a: CREAM)
for x, l, c in ((.35, .125, CORAL), (-.2, .105, TEAL), (.05, .09, GOLD)): M.blade((0, -.010, -.128), (x, -1, -.35), (0, .3, -1), l, .017, W, c, mix(c, CREAM, .4), ridge=.12, bend=.15)   # three small ribbons: whose rod it is
mats = [material('Rod'), material('RodLine', tex=False, glow=('#6fead9', .7))]
rod = mesh(M, 'Rod', mats); tip = empty('Tip', TIP, rod); LL = 1.30
G = Model(jitter=0); G.loft([((0, 0, 0), .0016, .0016, W), ((0, -LL / 2, 0), .0016, .0016, W), ((0, -LL, 0), .0016, .0016, W)], sides=3, sub=1, turn=0, paint=lambda *a: lin('#d6fff4'))
lo = mesh(G, 'Line', [mats[1]]); lo.parent = tip
Q = Model(jitter=.04, tile=.1)
Q.loft([((0, .062, 0), .0016, .0016, W), ((0, .030, 0), .0030, .0030, W), ((0, .022, 0), .012, .012, W), ((0, 0, 0), .0185, .0185, W), ((0, -.020, 0), .011, .011, W), ((0, -.034, 0), .002, .002, W)], sides=8, sub=1, paint=lambda p, n, u, a: CORAL if p.y > .002 else CREAM)
fl = mesh(Q, 'Float', [mats[0]]); fl.parent = tip; fl.location = B((0, -LL, 0))
export(OUT); print('NOTE rod tip', [round(x, 3) for x in TIP], 'line', LL)
