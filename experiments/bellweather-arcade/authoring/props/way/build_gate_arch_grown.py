"""AS2, second round: a plain arch in the face's own stone (public/props/way/gate-arch-grown.glb), offered beside
gate-arch-face.glb (AS2-R17). Two folded legs that grow out of the paving and lean in under the stone eave: no cogwheels, no straps,
no square ivy. It stands on the old arch's own footprint and leaves the same way through. Nodes: Stone, Glow, Ivy.
usage: blender -b -t 4 --factory-startup --python build_gate_arch_grown.py -- [quick]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from way_lib import *
fresh("Prop_gate_arch")
STONE, STONE2, STONE3 = srgb("#ecc9b8"), srgb("#e0ae9f"), srgb("#cfa6b4")
S, G = [], []
# (middle x, y), half width across, half depth
LEG = {1: [(1.93, 0, .46, .46), (1.89, .42, .34, .37), (1.90, 1.0, .40, .35), (1.88, 1.55, .32, .33), (1.76, 2.02, .36, .32), (1.52, 2.44, .31, .29), (1.20, 2.80, .32, .25), (.82, 3.06, .22, .16)],
       -1: [(1.93, 0, .44, .46), (1.88, .55, .37, .36), (1.91, 1.2, .34, .35), (1.86, 1.75, .37, .32), (1.70, 2.18, .32, .31), (1.44, 2.55, .33, .28), (1.12, 2.86, .29, .25), (.78, 3.06, .22, .16)]}
for s, st in LEG.items():
    rails, line = [], []
    for i, (x, y, w, d) in enumerate(st):
        a, b = np.array(st[max(i - 1, 0)][:2]), np.array(st[min(i + 1, len(st) - 1)][:2]); t = (b - a) / np.linalg.norm(b - a); n = np.array([t[1], -t[0]]) if i else np.array([1., 0]); c = np.array([x, y]); k = .82 if i % 2 else 1.
        p = lambda o, z: (s * (c + n * o)[0], (c + n * o)[1], z)
        rails.append([p(-w, d * .35), p(-w * .45, d * k), p(w * .5, d * (1.82 - k)), p(w, d * .1), p(w * .5, -d * k), p(-w * .45, -d * (1.82 - k)), p(-w, -d * .35)])
        if 0 < i < 7: line.append(p(-w * .80, d * .35 + (d * k - d * .35) * .36 + .012))
    S.append(fold(rails, .018, [(STONE, .52), (STONE2, .28), (STONE3, .20)], 50 + s, jitter=.08)); G.append(tube(line, [.004] + [.014] * (len(line) - 2) + [.004], (1, 1, 1), seg=6))
stone = build("Stone", S); glow = build("Glow", G); ON = surface(S); I = []
I += spray([(2.30, .02, .30), (2.12, .40, .36), (2.05, .85, .36), (2.16, 1.35, .30), (2.10, 1.80, .30)], 105, .125, .25, 3, .11, on=ON)
I += spray([(-2.28, .02, .30), (-2.10, .32, .38), (-1.92, .62, .38)], 63, .13, .40, 4, .12, on=ON); I += spray([(1.52, .02, .40), (1.66, .24, .42)], 28, .12, .6, 5, .11, on=ON)
I += spray([(-1.98, 2.0, .30), (-2.10, 1.62, .30), (-2.12, 1.25, .30)], 42, .115, .2, 6, .10, on=ON)
ivy = build("Ivy", I); uv_all([stone, ivy])
ST_S = [("#ff8d62", .075, .80, 6, (.2, .9, .5), .11), ("#7568b4", .075, .65, 5, (.9, .2, 1.2), .10), ("#fff3da", .10, .85, 7, (.4, 1.3, .2), .10), ("#d24a58", .020, .80, 9, (1.2, .5, .8), .32)]
paint = paint_mat(scale=.95, edge=.034, edge_tint="#fff0d8", hot="#e0704a", patch="#f0a070", patch_k=.45, cool_k=.30, dab=.10, ao=.45, ao_k=.85, fleck=.6, strokes=ST_S, cracks=(2.6, .020, .5, "#8a5058"))
grow = paint_mat(scale=4, edge=0, patch_k=.12, dab=.2, ao=.12, ao_k=.6, fleck=0)
img = bake([([stone], paint), ([ivy], grow)], "gate-arch-grown-paint", 1024)
dress([stone], flat_mat("GateStone", img)); dress([ivy], flat_mat("GateIvy", img)); dress([glow], flat_mat("GateGlow", color=srgb("#0e2a2e"), emit=srgb("#8ff5e6"), strength=1.4))
export("gate-arch-grown.glb", draco=True)
