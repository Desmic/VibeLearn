"""(task AS3) One plain figure for the galleries, seen a hundred at once. No bones: the mesh stands; four shapes are its stride
(ContactL, PassL, ContactR, PassR; their weights add up to 1). Pale, so an instance's colour is its coat."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from life_lib import *
OUT = sys.argv[sys.argv.index('--') + 1]
COAT, TRIM, SKIN, HAIR, LEG = lin('#ffffff'), lin('#e6dfee'), lin('#b98a6c'), lin('#3a2b48'), lin('#8a7fa0'); W = {}


def pt(a, l, th): return a + V((0, -math.cos(math.radians(th)) * l, math.sin(math.radians(th)) * l))   # th: degrees forward of straight down


def figure(legs, arms, bob=0, lean=0, sway=0):
    """legs/arms: ((upper, lower), (upper, lower)) left then right, degrees forward of straight down"""
    R.seed(4); M = Model(jitter=0); O = V((0, bob, 0)); flat = lambda c, d=.2: (lambda p, n, u, a: c * (1 - d * (.5 - n.y * .5)))
    up = lambda y, z=0: V((0, y, z + (y - .9) * math.tan(math.radians(lean)))) + O
    M.loft([(up(.62, -sway * .02), .20, .165, W), (up(.96), .150, .115, W), (up(1.26), .185, .115, W), (up(1.43, -.01), .115, .075, W), (up(1.51, 0), .050, .050, W)], sides=6, sub=1, turn=0, paint=lambda p, n, u, a: (COAT if u > .25 else TRIM) * (1 - .25 * (.5 - n.y * .5)))
    M.ball(up(1.585, .015), (.082, .112, .095), W, SKIN, n=6, m=4); M.ball(up(1.635, -.028), (.098, .098, .100), W, HAIR, n=6, m=3)
    for s, (a, b), (c, d) in ((1, legs[0], arms[0]), (-1, legs[1], arms[1])):
        h = V((s * .085, .88, 0)) + O; k = pt(h, .43, a); f = pt(k, .43, b); t = f + V((0, -.02, .13)) if b > -25 else pt(f, .14, b + 62)
        M.loft([(h, .070, .075, W), (k, .052, .058, W), (f, .036, .042, W)], sides=4, sub=1, turn=0, paint=flat(LEG)); M.loft([(f + V((0, 0, -.04)), .038, .030, W), (t, .030, .016, W)], sides=4, sub=1, turn=0, paint=flat(HAIR))
        q = up(1.38) + V((s * .185, 0, 0)); e = pt(q, .27, c) + V((s * .03, 0, 0)); w = pt(e, .27, d); M.loft([(q, .046, .050, W), (e, .040, .044, W), (w, .028, .030, W)], sides=4, sub=1, turn=0, paint=flat(COAT)); M.ball(pt(w, .04, d), .038, W, SKIN, n=4, m=2)
    return M


clear()
# the heel comes down ahead of a straight leg; the other pushes off behind; then one stands while the other swings through, knee first
A1, A2, fw, bk = (25, 19), (-19, -38), (30, 48), (-32, -12)
stand = figure(((0, 0), (0, 0)), ((2, 8), (2, 8)))
shapes = {'ContactL': figure((A1, A2), (bk, fw), -.045, 3, 1), 'PassL': figure(((-2, -3), (28, -42)), ((-4, 8), (4, 18)), .0, 3), 'ContactR': figure((A2, A1), (fw, bk), -.045, 3, 1), 'PassR': figure(((28, -42), (-2, -3)), ((4, 18), (-4, 8)), .0, 3)}
low = min(p.y for p in stand.v)
for p in stand.v: p.y -= low
ob = mesh(stand, 'FarWalker', [material('FarWalker', tex=False)])
for n, f in shapes.items():
    assert len(f.v) == len(stand.v); d = min(p.y for p in f.v); keyshape(ob, n, [p - V((0, d, 0)) for p in f.v])
export(OUT, morph=True); print('NOTE height', round(max(p.y for p in stand.v), 3), 'step', round(.43 * (math.sin(math.radians(25)) + math.sin(math.radians(19)) * 2 + math.sin(math.radians(38))), 2))
