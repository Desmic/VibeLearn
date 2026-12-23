# Zip v5 (task ZM1), step 4 of 4: the pictures the game reads.   python maps_v5.py <work dir> <out prefix, e.g. public/characters/zip-v5>
# The sculpt's paint is not shipped: the game chooses his colour. Shipped instead, for the body, neck and hair (the sculpt's atlas):
#   -plates.png  each plate's three random numbers (never filtered: a plate is one thing)
#   -form.webp   R raised (pearl) or closed (deep), G how far to the plate's edge (0 .. 6 mm), B the sculptor's shading inside a plate
#   -normal.webp the sculpt's normal map, with a bevel cut where small plates were laid
# and for the face (its own flat picture): -face.webp (rgb: his painting, cleaned; alpha: 0 where the brows and lashes are, which
# the game makes of his own dark plates) and -face-normal.webp. Each also at half size (-1k) for Medium and Low.
import sys, os, json, numpy as np
from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter, binary_opening, binary_dilation, label
from v5lib import *
W, OUT = sys.argv[1], sys.argv[2]; SHIFT = .0024; sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
d, s = np.load(os.path.join(W, 'src.npz')), np.load(os.path.join(W, 'seg.npz')); V, F, U = d['V'], d['F'], d['U']; T = s['T']; m = T >= 0; P, L, part = s['P'], s['L'], s['part']; Pf, Nf = s['Pf'], s['Nf']; paint = picture(os.path.join(W, 'col.png')); nrm = picture(os.path.join(W, 'nrm.png')) * 2 - 1
kd = cKDTree(P); ij = s['ij']; near = kd.query(Pf, workers=-1)[1]; pf = part[near]
def vote(tree, Pt, Nt, Lt, sig, k, extra=None):
    """(task ZM1, R10) for every texel: the plate with the most weight round it, the share that plate has, and a value of the points averaged:
    the points stand 1.6 mm apart, so a border taken from the nearest one was a stair and the distance to it a row of beads (his 'stitches')"""
    A, S_, X_ = np.empty(len(Pf), np.int64), np.empty(len(Pf), np.float32), np.empty(len(Pf), np.float32)
    for a in range(0, len(Pf), 150000):
        q_ = slice(a, a + 150000); D_, I_ = tree.query(Pf[q_], k=k, workers=-1); w_ = np.exp(-(D_ / sig) ** 2 / 2) * ((Nt[I_] * Nf[q_][:, None]).sum(2) > .2) + 1e-9; lab = Lt[I_]; o = np.argsort(lab, 1); lab = np.take_along_axis(lab, o, 1); w_ = np.take_along_axis(w_, o, 1)
        c_ = np.cumsum(w_, 1); end = np.c_[lab[:, 1:] != lab[:, :-1], np.ones(len(lab), bool)]; run = np.where(end, c_, 0); prev_ = np.maximum.accumulate(np.c_[np.zeros(len(lab)), run[:, :-1]], 1); run = np.where(end, run - prev_, 0); b_ = run.argmax(1); r_ = np.arange(len(lab)); A[q_] = lab[r_, b_]; S_[q_] = run[r_, b_] / c_[:, -1]
        if extra is not None: X_[q_] = (np.take_along_axis(extra[I_], o, 1) * w_).sum(1) / c_[:, -1]
    return A, S_, X_
# plates: raised or closed, by the paint's warmth; the edge's distance
n = L.max() + 1; q = np.maximum(np.bincount(L, minlength=n), 1); mc = np.stack([np.bincount(L, s['col'][:, i], n) / q for i in range(3)], 1); warm = mc[:, 0] / mc[:, 2]; up = sm(1.02, 1.17, warm); up[np.bincount(L, part == 1, n) / q > .5] = 1
for sg in (-1, 1):      # his hands: whole pale plates with seams between, from the wrist down, or they read as stained
    tip = P[np.argmax(P[:, 0] * sg - np.maximum(0, .6 - P[:, 2]) * 9)]; hd = np.bincount(L, np.linalg.norm(P - tip, axis=1), n) / q; print('[v5] hand tip', tip.round(3)); up = np.maximum(up, .84 * (1 - sm(.150, .185, hd)))
# (task ZM1) which points are raised, drawn: R13 the hollows at his collarbones closed and the neck's pearl ended on one line; D3 the shins and feet his
# deep skin, with one pearl leaf down the front of each shin and a small one behind; R14 no stray islets; and every edge between the two one smooth line
from scipy.sparse import csr_matrix, diags; from scipy.sparse.csgraph import connected_components
pr = up[L] > .5; px_, py_, pz_ = P[:, 0] + SHIFT, P[:, 1], P[:, 2]; pax = np.abs(px_); body = part == 0
neck = body & (pz_ > 1.222) & (pax < .12); vee = np.interp(pz_, (1.222, 1.25, 1.275, 1.295, 1.312, 1.325), (.0, .017, .031, .045, .068, .13)); pr[neck & (py_ > -.035)] = (pax > vee)[neck & (py_ > -.035)]; pr[neck & (pz_ > 1.312)] = False
for sg in (-1, 1):
    q_ = body & (px_ * sg > 0) & (pz_ < .43) & (pax < .3); zb_ = np.clip((pz_ / .43 * 40).astype(int), 0, 39); c0 = np.array([np.median(P[q_ & (zb_ == i)], 0) if (q_ & (zb_ == i)).any() else [0, 0, 0] for i in range(40)]); c0 = np.stack([gaussian_filter(c0[:, i], 2, mode='nearest') for i in range(3)], 1)
    dx = (P[:, 0] - c0[zb_, 0]) * sg; front = py_ > c0[zb_, 1]; leaf = lambda z0, z1, w: w * np.clip((pz_ - z0) / (z1 - z0), 0, 1) ** .8 * np.clip((.415 - pz_) / .035, 0, 1) ** .6
    calf = q_ & (pz_ < .43 - .055 * np.exp(-(dx / .03) ** 2)); pr[calf] = np.where(front, np.abs(dx - .004) < leaf(.13, .36, .021), np.abs(dx) < leaf(.20, .34, .015))[calf]
    # (task ZM1, the choice of v5) the thighs too: all pearl, they were the colour of sunlit stone and his legs were lost on it. Deep skin, with one long leaf down the outside of the front and a thin one behind
    th = body & (px_ * sg > 0) & (pz_ > .36) & (pz_ < .84) & (pax < .3) & ~calf; zt_ = np.clip(((pz_ - .36) / .48 * 40).astype(int), 0, 39); c1 = np.array([np.median(P[th & (zt_ == i)], 0) if (th & (zt_ == i)).any() else [np.nan] * 3 for i in range(40)]); ok_ = ~np.isnan(c1[:, 0]); c1 = np.stack([gaussian_filter(np.interp(np.arange(40), np.nonzero(ok_)[0], c1[ok_, i]), 2, mode='nearest') for i in range(3)], 1)
    ang = np.degrees(np.arctan2(P[:, 1] - c1[zt_, 1], (P[:, 0] - c1[zt_, 0]) * sg)); blade = lambda mid, w, z0, z1: np.abs((ang - mid + 180) % 360 - 180) < w * np.clip((pz_ - z0) / (z1 - z0), 0, 1) ** .75
    seam_ = pz_ < .775 + .045 * np.cos(np.radians(ang - 40)); pr[th & seam_] = (blade(42, 40, .475, .74) | blade(-118, 24, .55, .76))[th & seam_]
print("[v5] raised drawn", flush=True); E_ = pr[ij[:, 0]] == pr[ij[:, 1]]; cc = connected_components(csr_matrix((np.ones(E_.sum()), (ij[E_, 0], ij[E_, 1])), (len(P),) * 2), directed=False)[1]; size = np.bincount(cc); stray = (size[cc] < 520) & (part != 2); print('[v5] stray patches turned:', len(np.unique(cc[stray]))); pr[stray] = ~pr[stray]
wg = csr_matrix((np.exp(-(np.linalg.norm(P[ij[:, 0]] - P[ij[:, 1]], axis=1) / .0016) ** 2 / 2), (ij[:, 0], ij[:, 1])), (len(P),) * 2); wg = wg + wg.T + diags(np.ones(len(P))); wg = diags(1 / np.asarray(wg.sum(1)).ravel()) @ wg; rs = pr.astype(np.float64)
for _ in range(15): rs = wg @ rs
Lf, _, rf = vote(kd, P, s['N'], L, .0016, 28, rs); rf = np.clip((rf - .5) * 3.2 + .5, 0, 1); kf = cKDTree(Pf); nbD, nbI = kf.query(Pf, k=5, workers=-1); PE = []
for j in range(1, 5): cut = (Lf[nbI[:, j]] != Lf) & (nbD[:, j] < .0016); PE.append((Pf[cut] + Pf[nbI[cut, j]]) / 2)
PE = np.concatenate(PE); _, share, _ = vote(kf, Pf, Nf, Lf, .0009, 28)
from scipy.special import erfinv
De, Ie = cKDTree(PE).query(Pf, workers=-1); De = np.where(share < .955, De + (.0009 * 1.4142 * np.maximum(erfinv(np.clip(2 * share - 1, 0, .999)), 0) - De) * sm(.0022, .0012, De), De); wide = np.full(n, 1e-4); np.maximum.at(wide, Lf, De); G = np.clip(De * np.clip(.0042 / wide[Lf], 1, 4.5) / .006, 0, 1); G = np.maximum(G, .30 * (1 - sm(.0016, .0034, wide[Lf])))      # (a small plate has a seam to its own measure, or a finger is all seam)
lum = paint[m] @ np.array([.3, .59, .11]); ml = np.bincount(Lf, lum, n) / np.maximum(np.bincount(Lf, minlength=n), 1); shade = np.clip(lum / np.maximum(ml[Lf], .05), .4, 1.5); laid = s['laid'][near]
palm = np.abs(Pf[:, 0]) > .562; shade = np.where(laid, np.where(palm, .90, .72) + np.where(palm, .10, .28) * sm(0, .0009, De), shade)      # (task ZM1, R15: a hand's seams light)
form = np.zeros(T.shape + (3,), np.float32); form[m] = np.c_[rf, G, shade / 1.5]; form = spread(form, m)
pal = np.random.default_rng(11).random((256, 3)); rnd = pal[np.random.default_rng(12).integers(0, 256, n)];      # (task ZM1, R4: one of 256 triples, so the picture is a palette one)
ids = np.zeros(T.shape + (3,), np.float32); ids[m] = rnd[Lf]; ids = spread(ids, m)
tb, bb = tangents(V[F], U); t_ = tb[T[m]]; b_ = bb[T[m]]; t_ -= Nf * (t_ * Nf).sum(1)[:, None]; t_ /= np.maximum(np.linalg.norm(t_, axis=1), 1e-9)[:, None]; bs = np.cross(Nf, t_); bs *= np.sign((bs * b_).sum(1))[:, None]
nn = nrm[m].copy(); away = PE[Ie] - Pf; away /= np.maximum(np.linalg.norm(away, axis=1), 1e-6)[:, None]; k = (laid * (1 - sm(.0002, .0013, De)) * np.where(np.abs(Pf[:, 0]) > .562, .34, .55)); nn[:, 0] += (away * t_).sum(1) * k; nn[:, 1] += (away * bs).sum(1) * k; nn /= np.linalg.norm(nn, axis=1)[:, None]
N2 = np.zeros(T.shape + (3,), np.float32); N2[m] = nn; N2 = spread(N2, m)
Nw = t_ * nn[:, :1] + bs * nn[:, 1:2] + Nf * nn[:, 2:]                     # (the sculpt's fine surface, in space)

# the face
f = np.load(os.path.join(W, 'face.npz')); FV, FU, FF, FP, FN = f['V'], f['U'], f['F'], f['part'], f['N']; n1 = 2048; skin = FP == 0
def one(sel): t, b = raster(FU[sel], n1); return t, b, np.nonzero(sel)[0]
t0, b0, i0 = one(skin); mk = t0 >= 0; tri = i0[t0[mk]]; b = b0[mk][:, :, None]; X = (FV[FF[tri]] * b).sum(1); Xn = (FN[FF[tri]] * b).sum(1); Xn /= np.linalg.norm(Xn, axis=1)[:, None]
use = pf == 2; Pu = Pf[use] + np.array([SHIFT, 0, 0]); cu = paint[m][use]; nu = (Nw - Nf)[use]; Dn, In = cKDTree(np.c_[Pu, Nf[use] * .004]).query(np.c_[X, Xn * .004], k=4, workers=-1); w = 1 / np.maximum(Dn, 2e-5); w /= w.sum(1)[:, None]; C = (cu[In] * w[:, :, None]).sum(1); dn = (nu[In] * w[:, :, None]).sum(1)
img = np.zeros((n1, n1, 3), np.float32); img[mk] = C; img = spread(img, mk); pos = np.zeros((n1, n1, 3), np.float32); pos[mk] = X; pos = spread(pos, mk); x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]; ax = np.abs(x)
l = img @ np.array([.3, .59, .11])
# the brows and the lash lines: dark in his paint. The brow's thin upper line (the sculpt's ridge, painted twice) is let go
dark = l < .42; browz = dark & (z > np.interp(ax, (.05, .070), (1.4395, 1.4330))) & (z < 1.4745) & (ax < .078) & (y > .02); core = binary_opening(browz, np.ones((11, 11))); core = binary_dilation(core, np.ones((13, 13))) & browz
eye = np.load(os.path.join(W, 'eyes.npy')); zt, zb = np.interp(ax, eye[0], eye[1]), np.interp(ax, eye[0], eye[2]); in_eye = (ax > .0175) & (ax < .0665) & (y > .03); mid = (zt + zb) / 2
wing = in_eye & (z > mid) & (z < zt + .0012 + .0042 * sm(.020, .050, ax) * (1 - .55 * sm(.056, .066, ax))); lash = in_eye & (z > mid) & (z < zt + .0095) & ((dark & (ax < .05)) | wing); brow_a = gaussian_filter(core.astype(np.float32), 1.6); lash_a = gaussian_filter(lash.astype(np.float32), 1.3); mask = np.clip(np.maximum(brow_a, lash_a), 0, 1)
# everything to be painted out: the dark marks, the painted eye, the ear's hollow, hair's shadow at the edge; and the skin carried across
earpos = (pos[..., 1] < .034) & (np.abs(z - 1.396) < .046) & (ax > .045); out = (dark & (y > .0) & (z > 1.40)) | core | lash | (in_eye & (z < zt + .001) & (z > zb - .0012)) | (in_eye & (ax > .046) & (z > mid) & (z < zt + .0105)) | earpos | (l < .5) & (z > 1.40); out = binary_dilation(out, np.ones((9, 9))) & ~((z < 1.375) & (y > .05))
clean = img.copy(); w0 = (~out & mk).astype(np.float32); lev = [(clean * w0[..., None], w0)]
while lev[-1][1].shape[0] > 4: a, q = lev[-1]; h = a.shape[0] // 2; lev.append((a.reshape(h, 2, h, 2, 3).sum((1, 3)), q.reshape(h, 2, h, 2).sum((1, 3))))
fill = lev[-1][0] / np.maximum(lev[-1][1], 1e-6)[..., None]
for a, q in lev[-2::-1]:
    fill = np.repeat(np.repeat(fill, 2, 0), 2, 1); sg = 1.2; fill = np.stack([gaussian_filter(fill[..., i], sg) for i in range(3)], -1); ww = np.clip(q / (q.max() * .5), 0, 1)[..., None]; fill = fill * (1 - ww) + a / np.maximum(q, 1e-6)[..., None] * ww
soft = gaussian_filter(out.astype(np.float32), 3)[..., None]; clean = clean * (1 - soft) + fill * soft
# his lips a little warmer than the skin round them, so a mouth reads at the play camera
mz = lambda v: np.interp(np.abs(v), (0, .010, .018, .022, .026, .028), (1.3613, 1.3614, 1.3609, 1.3608, 1.3615, 1.3621)); dz = z - mz(x); lipk = np.clip(1 - (ax / .0265) ** 2, 0, 1) ** .5; lip = np.where(dz > 0, 1 - sm(.0018, .0060 * lipk + .0012, dz), 1 - sm(.0022, .0078 * lipk + .0012, -dz)) * sm(.0275, .021, ax) * (y > .06); lip = gaussian_filter(lip.astype(np.float32), 2)[..., None]; clean = clean * (1 - lip * np.array([.10, .26, .24]))
# the strip of skin that comes down as a lid (from the lash to the crease) one plain colour: painted, it stretched into brown streaks (task ZM1, R1)
lidz = (sm(.0175, .0215, ax) * sm(.0690, .0590, ax) * sm(.0040, .0062, z - zt) * sm(.0215, .0130, z - zt) * (y > .03)).astype(np.float32); clean = clean * (1 - lidz[..., None]) + np.median(clean[mk & (z > 1.40) & (z < 1.425) & (ax < .012) & (y > .03)], 0) * np.array([.97, .905, .885]) * (1 - .10 * sm(.006, .015, z - zt) - .06 * sm(.045, .064, ax))[..., None] * lidz[..., None]
line = np.exp(-(dz / .0007) ** 2) * sm(.0285, .024, ax) * (y > .06); clean *= 1 - .45 * line[..., None]
# the eyes' and the mouth's insides
for want, col in ((lambda p: np.isin(p, (1, 2)), (.86, .62, .54)), (lambda p: np.isin(p, (11, 12)), (.35, .28, .26))):
    sel = want(FP)
    if sel.any(): t, bb_ = raster(FU[sel], n1); r = binary_dilation(t >= 0, np.ones((3, 3))) & ~mk; clean[r] = col; mask[r] = 0 if col[0] > .5 else 1
SW = {40: (.03, .03, (.30, .13, .15)), 41: (.97, .03, (.97, .95, .92)), 43: (.03, .97, (.78, .40, .42)), 44: (.97, .97, (.72, .42, .40))}; k = n1 // 24
for u, v, c in SW.values(): clean[int(max(v * n1 - k, 0)):int(v * n1 + k), int(max(u * n1 - k, 0)):int(u * n1 + k)] = c; mask[int(max(v * n1 - k, 0)):int(v * n1 + k), int(max(u * n1 - k, 0)):int(u * n1 + k)] = 0
skin_c = np.median(clean[mk & (l > .6)], 0); print('[v5] skin', skin_c.round(3), 'brow', int(core.sum()), 'lash', int(lash.sum()))
tb, bb = tangents(FV[FF[tri]], FU[tri]); t_ = tb - Xn * (tb * Xn).sum(1)[:, None]; t_ /= np.maximum(np.linalg.norm(t_, axis=1), 1e-9)[:, None]; bs = np.cross(Xn, t_); bs *= np.sign((bs * bb).sum(1))[:, None]
calm = (np.maximum(gaussian_filter((out & ~core).astype(np.float32), 5), 0))[mk]; dn *= ((1 - np.clip(calm * 1.3, 0, 1)) * (1 - lidz[mk]))[:, None]; fn = np.c_[(dn * t_).sum(1), (dn * bs).sum(1), np.ones(len(dn))]; fn[:, :2] = np.clip(fn[:, :2], -.9, .9); fn /= np.linalg.norm(fn, axis=1)[:, None]
FNm = np.zeros((n1, n1, 3), np.float32); FNm[..., 2] = 1; FNm[mk] = fn; FNm = spread(FNm, mk); alpha = 1 - mask

def put(name, A, half=True, alpha=None, exact=False, q=90):      # (task ZM1, R4: the plates' picture a palette one, the half sizes at a lower quality)
    A8 = (np.clip(A[::-1], 0, 1) * 255 + .5).astype(np.uint8)
    if alpha is not None: A8 = np.dstack([A8, (np.clip(alpha[::-1], 0, 1) * 255 + .5).astype(np.uint8)])
    im = Image.fromarray(A8); r = []
    for tag, i in (('', im), ('-1k', im.resize((im.width // 2, im.height // 2), Image.NEAREST if exact else Image.BOX))):
        p = OUT + '-' + name + tag + ('.png' if exact else '.webp'); i.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(p, optimize=True) if exact else i.save(p, quality=q - (6 if tag else 0), method=6, exact=True); r.append(os.path.getsize(p))
    print('[v5]', name, r)
put('plates', ids, exact=True); put('form', form, q=88); put('normal', N2 * .5 + .5, q=92); put('face', clean, alpha=alpha, q=92); put('face-normal', FNm * .5 + .5, q=92)
json.dump({'skin': [round(float(v), 4) for v in skin_c]}, open(os.path.join(W, 'maps.json'), 'w'))
prev = clean * (.25 + .75 * alpha[..., None]); Image.fromarray((np.clip(np.hstack([prev[::-2, ::2], (FNm * .5 + .5)[::-2, ::2], form[::-2, ::2]]), 0, 1) * 255).astype(np.uint8)).save(os.path.join(W, '..', 'an', 'maps.jpg'), quality=88)
