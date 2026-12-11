# Zip's chest ring, found in the sculpt's normal map (task P1-Z4): writes src/zip/zip-sculpt-ring.ts
#   python3 tools/zip-sculpt-ring.py        (numpy, Pillow)
# The ring is embossed into the bell in the 1.5M sculpt and lives only in the baked normal map (the 5k-triangle bell is
# smooth there). Every texel of the bell's front (by its UVs) is put back on the mesh; the texels whose normal leans
# from flat (|n.xy| > 0.3) between 0.60 and 0.70 m are fitted with a circle, and the ring's band is where the lean is
# strongest along the radius. Run it again whenever the parts file is re-cut.
import json, struct, io, sys, numpy as np
from PIL import Image
GLB = 'public/characters/zip-sculpt-parts.glb'
b = open(GLB, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); bin0 = 20 + jl + 8
CT = {5126: np.float32, 5123: np.uint16, 5121: np.uint8, 5125: np.uint32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; off = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(b, CT[a['componentType']], a['count'] * NC[a['type']], off).reshape(a['count'], NC[a['type']]).astype(float)
bell = next(j['meshes'][n['mesh']] for n in j['nodes'] if n['name'] == 'bell')
prim = next(p for p in bell['primitives'] if j['materials'][p['material']]['name'] == 'zipShell')
P, UV, N, I = acc(prim['attributes']['POSITION']), acc(prim['attributes']['TEXCOORD_0']), acc(prim['attributes']['NORMAL']), acc(prim['indices']).astype(int).reshape(-1, 3)
img = j['images'][j['materials'][prim['material']]['normalTexture']['index']]; bv = j['bufferViews'][img['bufferView']]
nm = np.asarray(Image.open(io.BytesIO(b[bin0 + bv.get('byteOffset', 0):bin0 + bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')).astype(float) / 255 * 2 - 1
H, W = nm.shape[:2]; pts = []
for t in I:
    c = P[t].mean(0)
    if not (c[2] < -.03 and abs(c[0]) < .08 and .5 < c[1] < .74): continue
    uv = UV[t] * [W, H]; A = np.array([[uv[0, 0] - uv[2, 0], uv[1, 0] - uv[2, 0]], [uv[0, 1] - uv[2, 1], uv[1, 1] - uv[2, 1]]])
    if abs(np.linalg.det(A)) < 1e-9: continue
    Ai = np.linalg.inv(A); (x0, y0), (x1, y1) = np.floor(uv.min(0)).astype(int), np.ceil(uv.max(0)).astype(int)
    for yy in range(max(0, y0), min(H - 1, y1) + 1):
        for xx in range(max(0, x0), min(W - 1, x1) + 1):
            l = Ai @ (np.array([xx + .5, yy + .5]) - uv[2]); l3 = np.array([l[0], l[1], 1 - l.sum()])
            if (l3 < -1e-6).any(): continue
            n = nm[yy, xx]; pts.append([*(l3 @ P[t]), np.hypot(n[0], n[1])])
pts = np.array(pts); s = pts[(pts[:, 3] > .3) & (pts[:, 1] > .6) & (pts[:, 1] < .7)]
for _ in range(3):
    x, y = s[:, 0], s[:, 1]; c = np.linalg.lstsq(np.c_[2 * x, 2 * y, np.ones(len(x))], x * x + y * y, rcond=None)[0]; r = np.sqrt(c[2] + c[0] ** 2 + c[1] ** 2)
    s = s[abs(np.hypot(x - c[0], y - c[1]) - r) < .008]
d = np.hypot(pts[:, 0] - c[0], pts[:, 1] - c[1]); rr = np.arange(.004, .04, .001)
lean = np.array([pts[abs(d - q) < .0007, 3].mean() for q in rr]); band = rr[lean > lean.max() * .6]
near = np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]) < .03; near &= P[:, 2] < 0
z = P[near, 2].mean(); nrm = N[near].mean(0); nrm /= np.linalg.norm(nrm)
out = {'centre': [round(c[0], 4), round(c[1], 4), round(z, 4)], 'normal': [round(v, 3) for v in nrm], 'radius': round((band.min() + band.max()) / 2, 4), 'width': round(band.max() - band.min(), 4)}
print(out)
ts = ['// Zip\'s chest ring on the sculpted bell (metres, as drawn): found in the parts file\'s normal map by tools/zip-sculpt-ring.py',
      '// (generated: run it again when the parts file is re-cut). The bell\'s shell faces `normal` there.',
      'export const ZIP_SCULPT_RING = ' + json.dumps(out) + ' as const;', '']
open('src/zip/zip-sculpt-ring.ts', 'wb').write('\r\n'.join(ts).encode())
