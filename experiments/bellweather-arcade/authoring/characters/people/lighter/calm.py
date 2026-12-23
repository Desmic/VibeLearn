# (task AS4, 24 Dec 2026; order line 20 of docs/reviews/AAA-BAR-20261223.md) the small sharp patches in the cloth's PAINT are taken into the plane they lie in.
# Run by ../mend_cloth_as4.py from inside Blender with the PC's own Python (it needs cv2 and scipy):
#   python calm.py <paint.png> <mesh.npz> <out.png> [cm] [strength]
# mesh.npz: P points (metres, z up) and U places in the picture per triangle corner, M the cloth mask per corner, chin (metres). Skin, face, leaves and the flowers among them,
# painted gold and light lines are left as they are.
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
src, mesh, out = sys.argv[1:4]; cm = float(sys.argv[4]) if len(sys.argv) > 4 else 5.; k_ = float(sys.argv[5]) if len(sys.argv) > 5 else .62
im = np.array(Image.open(src).convert('RGB')); S = im.shape[0]; d = np.load(mesh); P, U, M, chin, who = d['P'].reshape(-1, 3, 3), d['U'].reshape(-1, 3, 2) * S, d['M'].reshape(-1, 3), float(d['chin']), str(d['who'])
aw = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1); e, f = U[:, 1] - U[:, 0], U[:, 2] - U[:, 0]; au = np.abs(e[:, 0] * f[:, 1] - e[:, 1] * f[:, 0]); dens = np.sqrt(au / np.maximum(aw, 1e-12))
_, w = np.unique(np.round(U.reshape(-1, 2) * 8).astype(int), axis=0, return_inverse=True); w = w.ravel().reshape(-1, 3); par = np.arange(w.max() + 1)
def g(i):
    while par[i] != i: par[i] = par[par[i]]; i = par[i]
    return i
for a, b, c in w: par[g(a)] = g(b); par[g(b)] = g(c)
isl = np.zeros((S, S), 'i4'); cl = np.zeros((S, S), 'f'); y = np.zeros((S, S), 'f')
for k in range(len(P)):
    q = np.round(U[k] * 16).astype(np.int32)[None] - 8; cv2.fillPoly(isl, q, int(g(w[k, 0])) + 1, shift=4); cv2.fillPoly(cl, q, float(M[k].mean()), shift=4); cv2.fillPoly(y, q, float(P[k, :, 2].mean()), shift=4)
tpm = float(np.median(dens[(M.mean(1) > .5) & (au > 1e-6)])); R = max(2, int(round(cm / 200 * tpm)))
soft = cv2.medianBlur(im, 2 * max(1, R // 3) + 1).astype(int); r, gg, b = np.moveaxis(soft, -1, 0); on = (isl > 0) & (y > .07) & (y < chin - .02)
cloth = on & (cl > .5)
if who == 'baker': cloth = on & ((cl > .5) | ((r > 100) & (r - gg > 95) & (gg < 115)) | ((np.minimum(np.minimum(r, gg), b) > 140) & (r - b < 75)) | ((b > r + 8) & (b > gg + 8)))   # (her red coat is near her skin's colour: the mask misses parts)
px = lambda c: max(1, int(round(c / 100 * tpm)))
leaf = (gg > r + 4) & (gg > b + 4) & (gg > 40); broad = nd.binary_dilation(nd.binary_erosion(leaf, iterations=px(2.2)), iterations=px(2.4)); leaf &= ~broad   # (a green coat is cloth, a garland is not)
cyan = (gg > r + 25) & (b > r + 25) & (gg > 120)
r0, g0, b0 = np.moveaxis(im.astype(int), -1, 0); gold = (r0 > 140) & (r0 - b0 > 62) & (g0 > .62 * r0) & (g0 < .93 * r0); thin = gold & ~nd.binary_opening(gold, iterations=px(1.1))
hot = (soft.max(-1) > 165) & (soft.max(-1) - soft.min(-1) > 95) | (soft.min(-1) > 195)
flower = hot & nd.binary_dilation(nd.binary_opening(leaf, iterations=1), iterations=px(3)) & ~nd.binary_opening(hot, iterations=px(3.2)) if who != 'baker' else np.zeros_like(leaf)
guard = nd.binary_dilation(leaf | cyan | flower, iterations=1) | thin; cloth &= ~guard
if who == 'baker': big = cv2.medianBlur(im, 2 * R + 1).astype(int); br, bg, bb = np.moveaxis(big, -1, 0); cloth &= ~nd.binary_dilation((br > 150) & (bg > 105) & (br - bg > 38) & (bg - bb > 22), iterations=3)
cloth = nd.binary_opening(cloth, iterations=1); lab = cv2.cvtColor((im / 255.).astype('f'), cv2.COLOR_RGB2LAB); new = im.astype('f').copy(); did = np.zeros((S, S), 'f')
for n, s in enumerate(nd.find_objects(isl), 1):
    if s is None: continue
    a = tuple(slice(max(0, q.start - 2), min(S, q.stop + 2)) for q in s); v = (isl[a] == n) & cloth[a]
    if v.sum() < 60: continue
    ix = nd.distance_transform_edt(~v, return_distances=False, return_indices=True); q = im[a][ix[0], ix[1]]; q = cv2.copyMakeBorder(q, R, R, R, R, cv2.BORDER_REFLECT_101 if min(q.shape[:2]) > R + 1 else cv2.BORDER_REPLICATE); r1 = max(1, R // 2); q = cv2.medianBlur(q, 2 * r1 + 1)
    for _ in range(3): q = cv2.pyrMeanShiftFiltering(q, 2 * R, 30, maxLevel=1)   # like-coloured shards become one flat plane, its edge kept
    m = cv2.medianBlur(q, 2 * r1 + 1)[R:-R, R:-R]; dl = np.linalg.norm(cv2.cvtColor((m / 255.).astype('f'), cv2.COLOR_RGB2LAB) - lab[a], axis=2); t = np.clip((dl - 75) / 25, 0, 1); k = v * (1 - t * t * (3 - 2 * t)) * k_
    new[a] = new[a] * (1 - k[..., None]) + m * k[..., None]; did[a] = np.maximum(did[a], k)
dist, ix = nd.distance_transform_edt(isl == 0, return_indices=True); edge = (dist > 0) & (dist <= 6) & (did[ix[0], ix[1]] > 0); new[edge] = new[ix[0], ix[1]][edge]; new = np.clip(new + .5, 0, 255).astype('u1'); Image.fromarray(new).save(out)
hp = lambda q: (lambda l: np.abs(l - cv2.GaussianBlur(l, (0, 0), R)))(cv2.cvtColor(q, cv2.COLOR_RGB2GRAY).astype('f')); c = did > .3
print('[calm]', who, 'radius', R, 'texels; cloth', round(float(cloth.sum() / (isl > 0).sum()), 2), 'left alone among it', round(float((guard & on & (cl > .5)).sum() / max(1, (on & (cl > .5)).sum())), 2), '; small contrast', round(float(hp(im)[c].mean()), 1), '->', round(float(hp(new)[c].mean()), 1), 'mean', im[c].mean(0).round(), new[c].mean(0).round(), flush=True)
