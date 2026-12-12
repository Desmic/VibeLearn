# Take the old fins' leftovers off the sculpted Zip's head part and close the head over them: a frame on his right (it
# read as a third ear) and an open socket on his left. His ears are the game's own now (zip-rig.ts).
#   python3 fix_head.py in.glb out.glb
# The head is a shell around a smooth egg. Radius against direction, fitted on the outward-facing faces, gives the
# surface they sit on; what stands off it on either side goes, and the hole is closed with new faces on that
# surface, which take the atlas's flat-normal texel. Other parts, the atlas and the rest of the head are left as they are.
import json, struct, sys, io, numpy as np
from scipy.spatial import cKDTree
src, dst = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); bl = struct.unpack_from('<I', b, 20 + jl)[0]; bin_ = b[28 + jl:28 + jl + bl]
views = j['bufferViews']; data = [bytes(bin_[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in views]
def acc(i):
    a = j['accessors'][i]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; dt = {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']]
    x = np.frombuffer(data[a['bufferView']], dt, a['count'] * n, a.get('byteOffset', 0)); return x.reshape(-1, n).copy() if n > 1 else x.copy()
prim = j['meshes'][next(n['mesh'] for n in j['nodes'] if n.get('name') == 'head')]['primitives'][0]
aP, aN, aT, aI = prim['attributes']['POSITION'], prim['attributes']['NORMAL'], prim['attributes']['TEXCOORD_0'], prim['indices']
P, N, T, I = acc(aP).astype(np.float64), acc(aN).astype(np.float64), acc(aT).astype(np.float64), acc(aI).reshape(-1, 3).astype(np.int64)
NEUTRAL = np.array([.008, 1 - .008])            # the atlas's flat texel (Blender's (.008,.008); V is flipped in glTF)
try:
    from PIL import Image
    im = Image.open(io.BytesIO(data[j['images'][0]['bufferView']])); px = im.getpixel((int(NEUTRAL[0] * im.width), int(NEUTRAL[1] * im.height))); print('flat texel reads', px); assert abs(px[0] - 128) < 6 and abs(px[1] - 128) < 6 and px[2] > 245
except ImportError: pass
key = np.round(P / 2e-5).astype(np.int64); _, first, wid = np.unique(key, axis=0, return_index=True, return_inverse=True); wid = wid.ravel()
W = P[first]; F = wid[I]; nW = len(W)
# ---- the egg: the head is a shell (an outer egg, an inner wall behind the visor, a neck). Its outer faces look away
# from the head's centre; radius against direction, fitted on those alone, is the surface the fin sits on.
from scipy.special import sph_harm_y
c = np.array([0.0, np.median(W[:, 1]), np.median(W[:, 2])]); D = W - c; R = np.linalg.norm(D, axis=1); U = D / R[:, None]
fc = W[F].mean(1); fnw = np.cross(W[F[:, 1]] - W[F[:, 0]], W[F[:, 2]] - W[F[:, 0]]); fnw /= np.maximum(np.linalg.norm(fnw, axis=1), 1e-12)[:, None]
fu = fc - c; fu /= np.linalg.norm(fu, axis=1)[:, None]; fdot = (fnw * fu).sum(1)
vmin = np.full(nW, 1.0); np.minimum.at(vmin, F.ravel(), np.repeat(fdot, 3))            # a vertex's least outward face
def basis(u, L=8):
    th = np.arccos(np.clip(u[:, 1], -1, 1)); ph = np.arctan2(u[:, 2], u[:, 0]); cols = []
    for l in range(L + 1):
        for m in range(-l, l + 1):
            y = sph_harm_y(l, abs(m), th, ph); cols.append(y.real if m >= 0 else y.imag)
    return np.array(cols).T
B = basis(U); ok = vmin > 0.9
for _ in range(6):
    co = np.linalg.lstsq(B[ok], R[ok], rcond=1e-6)[0]; res = R - B @ co; ok = (vmin > 0.9) & (np.abs(res) < 0.004)
print('fit: outer-egg verts used', int(ok.sum()), 'of', nW, 'rms on them', round(float(np.sqrt((res[ok] ** 2).mean())) * 1000, 2), 'mm')
def egg(u): return basis(u) @ co
# ---- the fin: on Zip's right, above the neck, standing off the egg; grown over the faces that turn away from the egg
adj = [[] for _ in range(nW)]
for a_, b_, c_ in F: adj[a_] += [b_, c_]; adj[b_] += [a_, c_]; adj[c_] += [a_, b_]
if not ((res > .004) & (np.abs(W[:, 0]) > 0.02) & (W[:, 1] > 0.80)).any(): print('nothing stands off the head: already done'); sys.exit(0)
keep = np.ones(len(F), bool)
for name, sgn, seed in (('the fin\'s frame, his right', 1, .006), ('the old fin\'s socket, his left', -1, .004)):
    side = (sgn * W[:, 0] > 0.0) & (W[:, 1] > 0.80)
    fin = (res > seed) & side & (sgn * W[:, 0] > 0.02); n0 = int(fin.sum())
    front = list(np.flatnonzero(fin))
    while front:
        nx = []
        for v in front:
            for w_ in adj[v]:
                if not fin[w_] and side[w_] and res[w_] > 0.002: fin[w_] = True; nx.append(w_)
        front = nx
    k = ~fin[F].any(1)
    # the cut must run through faces of the egg: a face left beside the cut that turns away from the egg goes too
    for _ in range(6):
        cutv = np.zeros(nW, bool); cutv[F[~k].ravel()] = True
        bad = k & cutv[F].any(1) & (fdot < 0.8) & (sgn * fc[:, 0] > 0) & (np.linalg.norm(fc - c, axis=1) > egg(fu) - 0.004)
        if not bad.any(): break
        k[bad] = False
    print(name + ': seed verts', n0, 'faces removed', int((~k).sum()), 'box', W[F[~k].ravel()].min(0).round(3), W[F[~k].ravel()].max(0).round(3))
    keep &= k
par = np.arange(nW)
def find(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
for a_, b_, c_ in F[keep]: ra = find(a_); par[find(b_)] = ra; par[find(c_)] = ra
roots = np.array([find(x) for x in F[keep][:, 0]]); vals, cnt = np.unique(roots, return_counts=True); main = vals[cnt.argmax()]
kidx = np.flatnonzero(keep); keep[kidx[roots != main]] = False
gone = np.zeros(nW, bool); gone[F[~keep].ravel()] = True; stay = np.zeros(nW, bool); stay[F[keep].ravel()] = True
print('faces removed', int((~keep).sum()), 'island pieces dropped', len(vals) - 1, 'verts gone', int((gone & ~stay).sum()), 'box', W[gone].min(0).round(3), W[gone].max(0).round(3))
def loops_of(faces):
    e = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]); s = np.sort(e, 1)
    u, cnt = np.unique(s, axis=0, return_counts=True); bset = set(map(tuple, u[cnt == 1])); nxt = {}
    for a_, b_ in e:
        if (min(a_, b_), max(a_, b_)) in bset: nxt[a_] = b_
    out = []; seen = set()
    for s0 in list(nxt):
        if s0 in seen: continue
        lp = [s0]; seen.add(s0); c_ = nxt[s0]
        while c_ != s0 and c_ in nxt and c_ not in seen: lp.append(c_); seen.add(c_); c_ = nxt[c_]
        out.append(lp)
    return out
before = {frozenset(l) for l in loops_of(F)}
I2 = I[keep]; F2 = F[keep]
new_loops = [l for l in loops_of(F2) if frozenset(l) not in before]
print('open edges before', sorted(len(l) for l in before), 'new loops', [len(l) for l in new_loops])
assert 2 <= len(new_loops) <= 4, 'expected a hole in the outer and the inner wall on each side'
def bridge(a_ids, b_ids):        # triangles between two closed rings, walking both by arc position
    na, nb = len(a_ids), len(b_ids); ia = ib = 0; out = []
    while ia < na or ib < nb:
        if ib >= nb or (ia < na and (ia + 1) / na <= (ib + 1) / nb): out.append([a_ids[ia % na], b_ids[ib % nb], a_ids[(ia + 1) % na]]); ia += 1
        else: out.append([a_ids[ia % na], b_ids[ib % nb], b_ids[(ib + 1) % nb]]); ib += 1
    return out
base = len(P); newP = []; newI = []; nring = []
for lp in new_loops:
    # the cut edge stays where it is; the new surface is the egg plus the edge's own offset, settling to its mean in the middle
    n = len(lp); ring0 = W[lp].copy(); cen = ring0.mean(0)
    r0 = np.linalg.norm(ring0 - c, axis=1); u0 = (ring0 - c) / r0[:, None]; off0 = r0 - egg(u0)
    span = np.linalg.norm(ring0 - cen, axis=1).mean(); seg = np.linalg.norm(ring0 - np.roll(ring0, -1, 0), axis=1).mean(); K = max(2, int(round(span / seg)))
    print('hole: edge verts', n, 'across mm', round(span * 2000), 'edge offset from the egg mm', np.percentile(off0 * 1000, [0, 50, 100]).round(1), 'rings', K)
    ids = [np.arange(base + len(newP), base + len(newP) + n)]; newP.extend(ring0)      # the patch's own copies of the edge points, so its flat texel holds right up to the cut
    for k in range(1, K):
        m = max(5, int(round(n * (1 - k / K)))); t = np.linspace(0, n, m, endpoint=False); i0 = np.floor(t).astype(int); f = (t - i0)[:, None]
        edge = ring0[i0 % n] * (1 - f) + ring0[(i0 + 1) % n] * f; eo = off0[i0 % n] * (1 - f[:, 0]) + off0[(i0 + 1) % n] * f[:, 0]
        q = edge * (1 - k / K) + cen * (k / K) - c; q /= np.linalg.norm(q, axis=1)[:, None]
        ids.append(np.arange(base + len(newP), base + len(newP) + m)); w_ = (1 - k / K) ** 2; newP.extend(c + q * (egg(q) + eo * w_ + off0.mean() * (1 - w_))[:, None])
    qc = (cen - c) / np.linalg.norm(cen - c); cid = base + len(newP); newP.append(c + qc * (egg(qc[None])[0] + off0.mean()))
    for k in range(len(ids) - 1): newI += bridge(ids[k], ids[k + 1])
    last = ids[-1]; newI += [[last[i], cid, last[(i + 1) % len(last)]] for i in range(len(last))]
newP = np.array(newP); newI = np.array(newI, dtype=np.int64)
allP = np.concatenate([P, newP])
# winding follows the cut edge (the loop runs with the kept faces, the new faces run against it), so a hole in the
# shell's inner wall is closed facing inward like the wall around it
fn = np.cross(allP[newI[:, 1]] - allP[newI[:, 0]], allP[newI[:, 2]] - allP[newI[:, 0]]); outw = ((allP[newI].mean(1) - c) * fn).sum(1)
print('patch: verts', len(newP), 'faces', len(newI), 'facing out', int((outw > 0).sum()), 'facing in', int((outw < 0).sum()))
allI = np.concatenate([I2, newI])
# normals: the egg's own for the new faces and for the two rings of old head beside the cut; the baked ones elsewhere
key2 = np.round(allP / 2e-5).astype(np.int64); _, _, wid2 = np.unique(key2, axis=0, return_index=True, return_inverse=True); wid2 = wid2.ravel()
fnrm = np.cross(allP[allI[:, 1]] - allP[allI[:, 0]], allP[allI[:, 2]] - allP[allI[:, 0]])
acc_n = np.zeros((wid2.max() + 1, 3)); np.add.at(acc_n, wid2[allI].ravel(), np.repeat(fnrm, 3, axis=0))
vn = acc_n[wid2]; vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-12)[:, None]
near = np.zeros(len(allP), bool); near[len(P):] = True; ew = np.zeros(wid2.max() + 1, bool); ew[wid2[len(P):]] = True
for _ in range(2):
    near |= ew[wid2]; t_ = ew[wid2[allI]].any(1); ew[wid2[allI[t_]].ravel()] = True
allN = np.concatenate([N, np.zeros((len(newP), 3))]); allN[near] = vn[near]
allT = np.concatenate([T, np.tile(NEUTRAL, (len(newP), 1))])
used = np.zeros(len(allP), bool); used[allI.ravel()] = True; remap = np.cumsum(used) - 1
allP, allN, allT, allI = allP[used], allN[used], allT[used], remap[allI]
after = loops_of(np.unique(np.round(allP / 2e-5).astype(np.int64), axis=0, return_inverse=True)[1].ravel()[allI])
print('head verts', len(P), '->', len(allP), 'tris', len(I), '->', len(allI), 'top', round(float(P[:, 1].max()), 3), '->', round(float(allP[:, 1].max()), 3), 'open edges after', sorted(len(l) for l in after))
def put(ai, arr, dt): a = j['accessors'][ai]; data[a['bufferView']] = arr.astype(dt).tobytes(); a['count'] = len(arr); a.pop('byteOffset', None)
put(aP, allP, '<f4'); j['accessors'][aP]['min'] = [float(x) for x in allP.astype('<f4').min(0)]; j['accessors'][aP]['max'] = [float(x) for x in allP.astype('<f4').max(0)]
put(aN, allN, '<f4'); put(aT, allT, '<f4')
ct = j['accessors'][aI]['componentType']; flat = allI.ravel(); j['accessors'][aI]['count'] = len(flat); data[j['accessors'][aI]['bufferView']] = flat.astype({5123: '<u2', 5125: '<u4'}[ct]).tobytes()
assert ct != 5123 or len(allP) < 65536
out = b''
for v, dd in zip(views, data):
    v['byteOffset'] = len(out); v['byteLength'] = len(dd); out += dd + b'\0' * (-len(dd) % 4)
j['buffers'][0]['byteLength'] = len(out)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + out)
print(dst, len(b), '->', 12 + 8 + len(js) + 8 + len(out))
