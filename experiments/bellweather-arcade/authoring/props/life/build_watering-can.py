"""(task AS3) The gardener's can: a seed pod with a long neck and a flower for a rose.
Origin the grip (the hoop runs along z, the can hangs under the hand); it pours toward +z; empty `Spout`."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
OUT = sys.argv[sys.argv.index('--') + 1]
TEAL, SEA, DEEP, GOLD, BRASS, CORAL, PALE, INK = [lin(x) for x in ('#46cfc2', '#1f8f9c', '#1c4478', '#ffc04a', '#a8602a', '#f0604a', '#d5fff0', '#22184a')]
clear(); M = Model(jitter=.06, tile=.22); W = {}
gold = lambda p, n, u, a: mix(BRASS, GOLD, .5 + n.y * .45 + n.z * .15)


def pod(p, n, u, a): return mix(mix(DEEP, SEA, u * 2.2), TEAL, (n.y * .5 + .5) * .9) if n.y < .7 else mix(TEAL, PALE, .3)


prof = [(-.292, .050), (-.284, .078), (-.245, .104), (-.195, .110), (-.145, .092), (-.112, .060), (-.098, .050)]
POD = M.loft([((0, y, -.012), r, r, W) for y, r in prof], sides=12, sub=2, paint=pod, wob=.0008)
for i in range(12):   # its petals, closed round it from below: every other one longer, laid on the pod's own curve
    a0 = (i + .5) / 12 * math.tau; top = .80 if i % 2 else .60; wide = .30 if i % 2 else .27; lift = .0012 if i % 2 else .0030; prev = None
    for j in range(8):
        t = j / 7; half = wide * (.55 + .45 * smooth(0, .4, t)) * (1 - max(0, (t - .4) / .6) ** 1.8); q = [POD.on(.06 + (top - .06) * t, a0 + half * k) for k in (-1, 0, 1)]
        cur = [M.vert(p + n * (lift + (.0035 if k == 1 else 0))) for k, (p, n, w) in enumerate(q)]; col = mix(DEEP, SEA if i % 2 else TEAL, .15 + t * 1.1); col = mix(col, PALE, .35 * smooth(.72, 1, t))
        if prev:
            for k in (0, 1):
                c0, c1 = pc * (1 if k else .8), col * (1 if k else .8); M.tri(prev[k], prev[k + 1], cur[k + 1], (c0, c0, c1), [(t, .1 * k), (t, .1 * k + .1), (t + .2, .1 * k + .1)]); M.tri(prev[k], cur[k + 1], cur[k], (c0, c1, c1), [(t, .1 * k), (t + .2, .1 * k + .1), (t + .2, .1 * k)])
        prev, pc = cur, col
for y, r, t in ((-.291, .056, .006), (-.099, .055, .0065), (-.143, .0945, .0035)):
    M.loft([(V((math.cos(a) * r, y, math.sin(a) * r - .012)), t, t, W) for a in [i / 16 * math.tau for i in range(18)]], sides=5, sub=1, side=(0, 1, 0), caps=False, paint=gold)
M.flake([(0, -.0955, -.012)] + [(math.cos(i / 12 * math.tau) * .052, -.0950, math.sin(i / 12 * math.tau) * .052 - .012) for i in range(13)], W, INK)   # the dark of the water inside
hd = [V(p) for p in ((0, -.150, -.098), (0, -.070, -.128), (0, -.008, -.085), (0, 0, -.030), (0, 0, .030), (0, -.014, .078), (0, -.062, .070), (0, -.104, .040))]   # the hoop over the top: the hand closes round its middle
M.loft([(p, r, r, W) for p, r in zip(hd, (.0065, .0085, .0096, .0098, .0098, .0092, .0080, .0060))], sides=7, sub=3, paint=gold)
for i in range(9):
    z = -.042 + i * .0105; M.loft([((0, 0, z - .005), .0106, .0106, W), ((0, 0, z), .0122, .0122, W), ((0, 0, z + .005), .0106, .0106, W)], sides=7, sub=1, caps=False, turn=.25, paint=lambda p, n, u, a, i=i: mix(CORAL, lin('#a92c3c'), .5 * (i % 2) - n.y * .2))
sp = [V(p) for p in ((0, -.245, .070), (0, -.235, .130), (0, -.185, .185), (0, -.110, .222), (0, -.052, .262), (0, -.028, .312))]
M.loft([(p, r, r, W) for p, r in zip(sp, (.026, .021, .0145, .0115, .0100, .0110))], sides=7, sub=3, paint=lambda p, n, u, a: mix(mix(SEA, TEAL, .5 + n.y * .5), GOLD, smooth(.72, .98, u)))
M.loft([((0, -.120, .062), .0045, .0045, W), ((0, -.105, .130), .0040, .0040, W), ((0, -.112, .214), .0045, .0045, W)], sides=5, sub=3, paint=gold)   # a stay between the neck and the pod
e = sp[-1]; f = (sp[-1] - sp[-2]).normalized(); s1 = V((1, 0, 0)); s2 = f.cross(s1)
for i in range(7):
    a = i / 7 * math.tau; d = s1 * math.cos(a) + s2 * math.sin(a); M.blade(e - f * .006 + d * .006, f * 1.0 + d * .85, d - f * .8, .050, .032, W, mix(CORAL, INK, .2), mix(CORAL, PALE, .35), ridge=.16, bend=.18, at=.5)
M.loft([(e, .0150, .0150, W), (e + f * .016, .0165, .0165, W), (e + f * .020, .010, .010, W)], sides=7, sub=1, paint=lambda p, n, u, a: GOLD if u > .5 else BRASS)
ob = mesh(M, 'WateringCan', [material('WateringCan')]); empty('Spout', e + f * .021, ob); export(OUT); print('NOTE spout', [round(x, 3) for x in e + f * .021], 'foot of the can at y', prof[0][0])
