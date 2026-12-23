# Zip v5 (task ZM1), step 2 of 4: the sculpt read plate by plate.   python seg_v5.py <work dir> [picture dir]
#  - every texel of the sculpt's atlas is a point in space with its paint; a graph joins near points (so the atlas's seams do not
#    matter); how much a point looks like a plate's edge (a dark line, a jump of brightness, a bend, a tilt in the normal map) is a
#    landscape, and a watershed over it finds the plates (a plate is kept if its rim stands `h` over its floor);
#  - the parts: the face's skin (the one large plate the nose is on), the hair's blades, the rest;
#  - the two human ears taken off: their points relaxed onto the surface that joins their edge (he has none: WORLD-BIBLE);
#  - where the sculpt has no plates (the finger ends, plain stretches of the dark), small ones are laid.
# Writes seg.npz (points, plates, parts, the mended surface).
import sys, os, numpy as np, scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.sparse.csgraph import minimum_spanning_tree, connected_components
from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter
from v5lib import *
W = sys.argv[1]; PIC = sys.argv[2] if len(sys.argv) > 2 else None
EAR = np.array([(-.014, 1.434), (.008, 1.434), (.022, 1.408), (.031, 1.362), (.008, 1.358), (-.012, 1.378), (-.022, 1.405)])      # (y, z) round an ear, from the side

d = np.load(os.path.join(W, 'src.npz')); V, F, U, N = d['V'], d['F'], d['U'], d['N']; c = picture(os.path.join(W, 'col.png')); nm = picture(os.path.join(W, 'nrm.png')) * 2 - 1
T, B = raster(U, 2048); m = T >= 0; Ft = F[T[m]]; b = B[m][:, :, None]; Pf = (V[Ft] * b).sum(1); Nf = (N[Ft] * b).sum(1); Nf /= np.linalg.norm(Nf, axis=1)[:, None]
idx = np.full(T.shape, -1, np.int64); idx[m] = np.arange(m.sum()); sub = idx[::2, ::2]; sub = sub[sub >= 0]; P, Np = Pf[sub], Nf[sub]; n = len(P)
col = np.stack([gaussian_filter(c[..., i], .8) for i in range(3)], -1)[m][sub]; tilt = np.hypot(gaussian_filter(nm[..., 0], .8), gaussian_filter(nm[..., 1], .8))[m][sub]; lum = col @ np.array([.3, .59, .11])
D, I = cKDTree(P).query(P, k=17, distance_upper_bound=.004, workers=-1); ii = np.repeat(np.arange(n), 16); jj = I[:, 1:].ravel(); dd = D[:, 1:].ravel()
for ok in (lambda: jj < n, lambda: (Np[ii] * Np[jj]).sum(1) > .1): k = ok(); ii, jj, dd = ii[k], jj[k], dd[k]
A = sp.csr_matrix((np.exp(-(dd / .001) ** 2 / 2), (ii, jj)), (n, n)); A = A + A.T + sp.eye(n); g = sp.diags(1 / np.asarray(A.sum(1)).ravel()) @ A


def blur(x, k):
    for _ in range(k): x = g @ x
    return x


l1 = blur(lum, 1); top = np.clip(blur(lum, 18) - l1, 0, 1); Nb = blur(Np, 2); Nb /= np.linalg.norm(Nb, axis=1)[:, None]
grad = np.zeros(n); np.maximum.at(grad, ii, np.abs(l1[ii] - l1[jj]) / np.maximum(dd, .0008) * .001); bend = np.zeros(n); np.maximum.at(bend, ii, 1 - (Nb[ii] * Nb[jj]).sum(1)); t1 = blur(tilt, 1)
cl = lambda x: np.clip(x, 0, 1); e = blur(cl(top / .10) + .7 * cl(grad / .06) + .6 * cl(bend / .25) + .6 * cl((t1 - .08) / .35), 1)
w = np.maximum(e[ii], e[jj]) + 1e-4 + dd * .5; M = minimum_spanning_tree(sp.csr_matrix((w, (ii, jj)), (n, n))).tocoo(); order = np.argsort(M.data); tree = (M.row[order].tolist(), M.col[order].tolist(), M.data[order].tolist())


def watershed(h, least):
    par = list(range(n)); size = [1] * n; low = e.tolist()
    def f(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for x, y, q in zip(*tree):
        x = f(x); y = f(y)
        if x != y and (size[x] < least or size[y] < least or q - max(low[x], low[y]) < h):
            if size[x] < size[y]: x, y = y, x
            par[y] = x; size[x] += size[y]; low[x] = min(low[x], low[y])
    return np.unique([f(x) for x in range(n)], return_inverse=True)[1]


def means(L, X): k = L.max() + 1; q = np.maximum(np.bincount(L, minlength=k), 1); return np.stack([np.bincount(L, X[:, i], k) / q for i in range(X.shape[1])], 1)


big, fine = watershed(.2, 20), watershed(.12, 14); mean, mc = means(big, P), means(big, col); rb = mc[:, 0] / mc[:, 2]
part = np.zeros(len(mean), int)                                          # 0 neck and body, 1 hair, 2 face
part[(mean[:, 2] > 1.36) | ((mean[:, 2] > 1.31) & (mean[:, 1] < -.05))] = 1; part[(rb < 1.13) & (mean[:, 2] < 1.40)] = 0
nose = big[np.argmax(np.where((np.abs(P[:, 0]) < .02) & (P[:, 2] > 1.36) & (P[:, 2] < 1.41), P[:, 1], -9))]; part[nose] = 2
part[(mean[:, 1] > .045) & (np.abs(mean[:, 0] + .002) < .066) & (mean[:, 2] > 1.33) & (mean[:, 2] < 1.47)] = 2
near = cKDTree(P).query(V, k=5)[1]; vk = np.array([np.bincount(part[big[q]], minlength=3).argmax() for q in near]); vl = big[near[:, 0]]

# the ears
G = sp.csr_matrix((np.ones(F.size), (F.ravel(), np.roll(F, 1, 1).ravel())), (len(V),) * 2); G = ((G + G.T) > 0).astype(float); ear = inside(V[:, 1:], EAR) & (np.abs(V[:, 0]) > .04) & (mean[vl][:, 2] < 1.436)
_, lab = connected_components(G[ear][:, ear]); q = np.zeros(len(V), bool); q[np.nonzero(ear)[0][np.bincount(lab)[lab] > 60]] = 1; ear = q
_, lab = connected_components(G[~ear][:, ~ear]); ear[np.nonzero(~ear)[0][lab != np.bincount(lab).argmax()]] = 1
deg = np.asarray(G.sum(1)).ravel(); Lp = sp.diags(deg) - G; ei = np.nonzero(ear)[0]; V3 = V.copy(); flat = sl.spsolve(Lp[ei][:, ei].tocsc(), -Lp[ei][:, ~ear] @ V[~ear])
Ln = sp.diags(1 / deg) @ Lp; B2 = (Ln.T @ Ln).tocsr(); V3[ei] = .35 * flat + .65 * sl.spsolve(B2[ei][:, ei].tocsc(), -B2[ei][:, ~ear] @ V[~ear]); vk[ear] = 2; ft = ear[Ft]
earT = (ft * b[..., 0]).sum(1)[sub] > .5; part2 = part[big]; part2[earT] = 2

# the plates: fine on the body, whole blades in the hair; the face's own are drawn by the game. Small ones laid where there are none
L = np.where(part2 == 1, big + fine.max() + 1, fine); L[part2 == 2] = L.max() + 1; L = np.unique(L, return_inverse=True)[1]; cnt = np.bincount(L); mn = means(L, P); r = np.sqrt(means(L, ((P - mn[L]) ** 2).sum(1)[:, None]))[:, 0]; rbL = means(L, col); rbL = rbL[:, 0] / rbL[:, 2]
hand = np.abs(P[:, 0]) > .562; plain = (part2 == 0) & (hand | ((rbL[L] < 1.02) & (r[L] > .017)))      # (task ZM1, R15: the whole hand, or the sculpt's own pits stay between the laid plates)
rng = np.random.default_rng(7); q = np.nonzero(plain)[0]; seeds = []; left = q.copy(); rng.shuffle(left); taken = np.zeros(n, bool); kd = cKDTree(P)
for i in left:
    if not taken[i]: seeds.append(i); taken[kd.query_ball_point(P[i], np.interp(abs(P[i, 0]), (.562, .62, .70), (.0150, .0135, .0105)) if hand[i] else .0085)] = 1      # (task ZM1, R15: large at the wrist, as his forearm's, smaller by degrees to the finger ends)
ss = np.array(seeds); near = cKDTree(np.c_[P[ss], Np[ss] * .006]).query(np.c_[P[q], Np[q] * .006])[1]; L[q] = L.max() + 1 + near; L = np.unique(L, return_inverse=True)[1]
print('[v5] points', n, 'plates', L.max() + 1, 'laid', len(ss), 'ears', ear.sum(), 'parts', np.bincount(vk))
np.savez(os.path.join(W, 'seg.npz'), T=T, B=B, Pf=Pf.astype(np.float32), Nf=Nf.astype(np.float32), sub=sub, P=P, N=Np, L=L, big=big, part=part2, laid=plain, col=col, lum=lum, vk=vk, ear=ear, V=V3, ij=np.c_[ii, jj].astype(np.int32), blade=np.where(vk == 1, vl, -1))
if PIC:
    C = (np.random.default_rng(1).random((L.max() + 1, 3)) * .8 + .2)[L]; Image.fromarray(np.hstack([splat(P, C, f, ce, s, 800, Np, 2) for f, ce, s in [((.3, 1, 0), (0, 0, 1.05), .5), ((0, .3, 1), (.68, 0, 1.2), .22), ((0, .3, -1), (.45, 0, 1.2), .5), ((0, -1, 0), (0, 0, .5), .9)]])).save(os.path.join(PIC, 'plates.jpg'))
