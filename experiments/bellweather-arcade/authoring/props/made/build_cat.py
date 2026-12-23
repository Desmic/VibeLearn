"""(task AS1) The cat Zip makes: long-legged, tail up in a hook, unimpressed. blender ... --python build_cat.py -- <out.glb>"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from made_kit import *

OUT = sys.argv[sys.argv.index('--') + 1]
FUR = Mat('Fur', '#b9a6e8')                       # dusk violet: the dog has the sun's colours, the cat the shade's
EYE = Mat('Eye', '#7ff5dc', keep=True, glow=.75)
DARK = Mat('Dark', '#2a1030', keep=True)
night, plum, dusk, lilac, milk = lin('#443080'), lin('#6a48a4'), lin('#9a78d2'), lin('#ccb0f0'), lin('#fdeee6')


def fur(m, n):
    k = n.z * .45 + .5 + noise(m * 8) * .22 + (.25 if math.sin(m.x * 46 + m.z * 30 + noise(m * 6) * 2) > .72 and n.z > -.2 else 0)
    return ramp(k, (.05, lilac), (.4, dusk), (.7, plum), (1, night))


milky = lambda m, n: mix(milk, lilac, .15 + noise(m * 9) * .5)
parts = {}
def part(name, pivot, parent='Body'):
    parts[name] = Part(name, pivot, parent if name != 'Body' else None); return parts[name]


kw = dict(fleck=.05, shade=.3, jitter=.09)
bib = lambda m, n: milky(m, n) if n.x > .35 and abs(m.y) < .075 and m.x > .13 else fur(m, n)
# standing, on four long legs: it goes after him at a walk and sits when he stops (first-words-made.ts holds the sitting)
body = part('Body', (-.17, 0, .3))
body.paint(clay([('ball', (.1, 0, .315), (.115, .08, .1), (0, -8, 0)), ('ball', (-.04, 0, .325), (.16, .07, .08)), ('ball', (-.17, 0, .315), (.1, .08, .09)), ('limb', [((.13, 0, .36), .07), ((.19, 0, .43), .058)]),
                 ('ball', (.11, .05, .31), (.06, .035, .085)), ('ball', (.11, -.05, .31), (.06, .035, .085))], voxel=.009, smooth=6, count=460), FUR, bib, **kw)
for x, y, z in ((.215, .028, .37), (.215, -.028, .37), (.215, 0, .33)):
    body.paint(blade((x - .035, y - .03, z + .03), (x - .035, y + .03, z + .03), (x + .008, y, z - .06), .012), FUR, milky, shade=.2)
for s, L in ((1, 'L'), (-1, 'R')):
    y = .048 * s; sock = lambda m, n: mix(milky(m, n), fur(m, n), (m.z - .055) * 14)
    a, b, c = V((.125, y, .29)), V((.105, y, .165)), V((.125, y, .035))
    p = part('Fore' + L, a); p.paint(clay([('limb', [(a, .04), (b, .027)])], voxel=.0085, smooth=2, count=80), FUR, fur, **kw)
    p = part('Fore' + L + '2', b, p.name); p.paint(clay([('limb', [(b, .027), (c, .021)]), ('ball', c + V((.015, 0, -.013)), (.036, .028, .023))], voxel=.0075, smooth=2, count=130), FUR, sock, shade=.25)
    a, b, c, d = V((-.175, y * 1.05, .3)), V((-.125, y * 1.15, .185)), V((-.215, y * 1.15, .1)), V((-.195, y * 1.15, .034))
    p = part('Hind' + L, a); p.paint(clay([('limb', [(a, .062), (b, .035)]), ('ball', a + V((0, .006 * s, -.035)), (.06, .032, .072))], voxel=.0085, smooth=3, count=110), FUR, fur, **kw)
    p = part('Hind' + L + '2', b, p.name); p.paint(clay([('limb', [(b, .032), (c, .021), (d, .02)]), ('ball', d + V((.018, 0, -.012)), (.037, .028, .022))], voxel=.0075, smooth=2, count=140), FUR, sock, shade=.25)

H = V((.2, 0, .45)); P = lambda x, y, z: H + V((x, y, z))
head = part('Head', H)
def face(m, n):
    q = m - H; return milky(m, n) if q.x > .085 and q.z < .062 and abs(q.y) < .06 else fur(m, n)
head.paint(clay([('ball', P(.03, 0, .06), (.1, .112, .092)), ('ball', P(.085, .03, .032), (.05, .042, .036)), ('ball', P(.085, -.03, .032), (.05, .042, .036)), ('ball', P(.055, .062, .04), (.055, .045, .045)), ('ball', P(.055, -.062, .04), (.055, .045, .045))],
                voxel=.008, smooth=4, count=420), FUR, face, fleck=.03, shade=.25, jitter=.07)
head.paint([(P(.139, .014, .054), P(.139, -.014, .054), P(.137, 0, .038)), (P(.139, -.014, .054), P(.139, .014, .054), P(.122, 0, .064))], DARK, lambda m, n: lin('#ff8fa0'), jitter=0, shade=0)
for s in (1, -1):
    Y = lambda x, y, z: P(x, y * s, z)
    f = (lambda T: T) if s < 0 else (lambda T: [(a, c, b) for a, b, c in T])
    e = [Y(.127, .024, .068), Y(.12, .046, .09), Y(.092, .079, .09), Y(.108, .055, .062)]   # half shut under a flat lid
    e = [p + V((.007, .003 * s, 0)) for p in e]
    head.paint(f([(e[0], e[1], e[3]), (e[1], e[2], e[3])]), EYE, lambda m, n: EYE.colour, jitter=0, shade=0)   # (task AS1)
    c = (e[0] + e[1] + e[2] + e[3]) / 4 + V((.004, .002 * s, .0)); head.paint(f([(c + V((0, 0, -.013)), c + V((.003, -.006 * s, .002)), c + V((-.003, .006 * s, .002))), (c + V((.003, -.006 * s, .002)), c + V((0, 0, .013)), c + V((-.003, .006 * s, .002)))]), DARK, lambda m, n: lin('#1a0c28'), jitter=0, shade=0)
    head.paint(blade(Y(.132, .018, .092), Y(.082, .086, .096), Y(.096, .052, .107), .007), FUR, lambda m, n: plum, shade=.1)
    ear = part('Ear' + ('L' if s > 0 else 'R'), Y(.03, .062, .125), 'Head')
    a, b, t, m = Y(.062, .03, .13), Y(.0, .108, .1), Y(.02, .1, .238), Y(.058, .075, .15); bk = Y(-.015, .055, .13)
    ear.paint(f([(a, t, m), (m, t, b), (a, m, b)]), FUR, lambda q, n: lin('#ff9fae'), shade=.2); ear.paint(f([(a, bk, t), (bk, b, t)]), FUR, lambda q, n: plum, shade=0)
    for i in range(3):
        q = Y(.1, .045, .035 - i * .01); d = V((-.01, .13 * s, .012 - i * .02)); head.paint(tube([(q, .0022), (q + d, .0006)], 3), DARK, lambda m, n: lin('#fff3e2'), shade=0)
    head.paint(blade(Y(.03, .09, .05), Y(.05, .095, .02), Y(.0, .145, .005), .01), FUR, milky, shade=.2)
DARK.colour = lin('#ffffff')

C = [V(p) for p in ((-.245, 0, .345), (-.31, 0, .368), (-.362, 0, .418), (-.386, 0, .486), (-.38, 0, .558), (-.346, 0, .62), (-.288, 0, .655))]; rad = [.03, .029, .029, .029, .029, .027, .013]; par = 'Body'   # (task AS1) six pieces, a rounder hook
for i in range(6):   # (task AS1)
    p = part(f'Tail{i + 1}', C[i], par); par = p.name; d = C[i + 1] - C[i]
    p.paint(clay([('limb', [(C[i] - d * .08, rad[i]), (C[i + 1] + d * .05, rad[i + 1])])], voxel=.0085, smooth=2, count=90), FUR, (lambda m, n: mix(fur(m, n), milky(m, n), (i - 3) / 2)) if i > 3 else fur, **kw)
motes(body, [t[:3] for t in body.tris if t[4] is FUR], 11, .0052, lambda m, k: k.z > -.1 and abs(k.y) > .3 and m.x < .1)
export(list(parts.values()), OUT)
