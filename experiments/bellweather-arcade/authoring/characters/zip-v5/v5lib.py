# Zip v5 (task ZM1): what the numpy steps share (system Python with numpy, scipy, Pillow)
import numpy as np
from PIL import Image


def raster(U, n):
    """each texel's triangle and barycentrics (UV triangles filled; row 0 is v 0)"""
    T = np.full((n, n), -1, np.int32); B = np.zeros((n, n, 3), np.float32); P = U * n - .5
    for t in range(len(U)):
        a, b, c = p = P[t]; x0, y0 = np.maximum(np.floor(p.min(0)).astype(int), 0); x1, y1 = np.minimum(np.ceil(p.max(0)).astype(int), n - 1)
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if x1 < x0 or y1 < y0 or abs(den) < 1e-12: continue
        X = np.arange(x0, x1 + 1)[None, :]; Y = np.arange(y0, y1 + 1)[:, None]
        l0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; l1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; l2 = 1 - l0 - l1
        m = (l0 >= -1e-4) & (l1 >= -1e-4) & (l2 >= -1e-4)
        if m.any(): T[y0:y1 + 1, x0:x1 + 1][m] = t; B[y0:y1 + 1, x0:x1 + 1][m] = np.stack([l0, l1, l2], -1)[m]
    return T, B


def picture(path): return np.asarray(Image.open(path).convert('RGB')).astype(np.float32)[::-1] / 255     # (row 0 is v 0)


def spread(A, m):
    """the covered texels' values carried out into the gaps (nearest in the picture)"""
    from scipy.ndimage import distance_transform_edt
    i = distance_transform_edt(~m, return_distances=False, return_indices=True); return A[i[0], i[1]]


def save(path, A, **k): Image.fromarray((np.clip(A[::-1], 0, 1) * 255 + .5).astype(np.uint8)).save(path, **k)


def inside(Q, p):
    x, y = Q[:, 0][:, None], Q[:, 1][:, None]; x0, y0 = p[:, 0], p[:, 1]; x1, y1 = np.roll(x0, -1), np.roll(y0, -1)
    return ((((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / np.where(y1 == y0, 1e-12, y1 - y0) + x0)).sum(1) % 2) == 1


def normals(V, F):
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for i in range(3): np.add.at(N, F[:, i], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]


def tangents(P, U):
    """each triangle's tangent and bitangent (P (t,3,3), U (t,3,2))"""
    e1, e2 = P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]; d1, d2 = U[:, 1] - U[:, 0], U[:, 2] - U[:, 0]; det = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; det = np.where(np.abs(det) < 1e-14, 1e-14, det)[:, None]
    return (e1 * d2[:, 1:] - e2 * d1[:, 1:]) / det, (e2 * d1[:, :1] - e1 * d2[:, :1]) / det


def splat(P, C, frm, centre, scale, res=900, N=None, r=1):
    """a quick picture of a cloud of points (for looking)"""
    d = np.array(frm, float); d /= np.linalg.norm(d); rt = np.cross(-d, (0, 0, 1.)); rt /= np.linalg.norm(rt); u2 = np.cross(rt, -d); q = P - np.array(centre); a, b, z = q @ rt, q @ u2, q @ d
    if N is not None: k = (N @ d) > 0; a, b, z, C = a[k], b[k], z[k], C[k]
    X = ((a / scale + .5) * res).astype(int); Y = ((.5 - b / scale) * res).astype(int); m = (X >= r) & (X < res - r) & (Y >= r) & (Y < res - r); X, Y, z, C = X[m], Y[m], z[m], C[m]
    o = np.argsort(z); im = np.full((res, res, 3), .42); zb = np.full((res, res), -9.)
    for dx in range(-r + 1, r + 1):
        for dy in range(-r + 1, r + 1):
            zz = np.full((res, res), -9.); zz[Y[o] + dy, X[o] + dx] = z[o]; ii = np.zeros((res, res, 3)); ii[Y[o] + dy, X[o] + dx] = C[o]; t = zz > zb; im[t] = ii[t]; zb[t] = zz[t]
    return (np.clip(im, 0, 1) * 255).astype(np.uint8)
