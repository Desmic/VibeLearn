"""paintover_standin.py: a STAND-IN painter for the texture method. It is not art and not the look we ship.

No image model is reachable from the cloud workspace, so to prove tools/assets/paintproject.py end to end this script
repaints each rendered view with a deterministic brush-stroke filter (numpy + PIL only):
  - one layer per object, from the ID pass (<view>-id.npy); big parts first, small parts last, so small forms keep
    their edges and the strokes of big parts that run over them are painted over;
  - loose strokes whose colours are sampled from the render itself (from a softened copy, so small forms merge:
    the "abstraction" step), with colour varying inside each stroke (a gradient toward the colour at the stroke's far
    end, bristle streaks across it, and a small hue and value jitter);
  - strokes run across the light's gradient (along the forms; on evenly lit areas along the part's long axis), coarse
    to fine: a block-in pass, a body pass and a detail pass near edges, sized to the part (thin parts, short strokes),
    laid over an underpainting of the part's softened colours;
  - strokes may run past the silhouette by 1-2% of the object's height (--overshoot), never further.
The output is one RGBA image per view, the same size as the render (alpha = where paint is), which is exactly what a
person or an image model hands to paintproject.py. What this cannot tell us: whether a real paint-over (which moves
values, simplifies shapes and invents texture) survives projection; it only proves the plumbing.

Usage:
  python tools/assets/paintover_standin.py --views WORK/views --out WORK/paint [--seed 11] [--overshoot 0.015]
  (paints every <view>.png that has a <view>-id.npy beside it; writes <out>/<view>.png and <out>/sources.json)
"""
import argparse, glob, hashlib, json, math, os, time

import numpy as np
from PIL import Image, ImageFilter

VERSION = 'stand-in 1.0 (P1-T, 10 Dec 2026)'


def rgb_to_hsv(c):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    mx = c.max(-1); mn = c.min(-1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rc = np.where(m, (mx - r) / np.where(m, d, 1), 0); gc = np.where(m, (mx - g) / np.where(m, d, 1), 0)
    bc = np.where(m, (mx - b) / np.where(m, d, 1), 0)
    h = np.where(r == mx, bc - gc, np.where(g == mx, 2 + rc - bc, 4 + gc - rc))
    h = (h / 6) % 1
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    return np.stack([h, s, mx], -1)


def hsv_to_rgb(c):
    h, s, v = c[..., 0], c[..., 1], c[..., 2]
    i = np.floor(h * 6).astype(int) % 6; f = h * 6 - np.floor(h * 6)
    p = v * (1 - s); q = v * (1 - s * f); t = v * (1 - s * (1 - f))
    out = np.choose(i[..., None] * np.ones(3, int), [np.stack(x, -1) for x in
                    ((v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q))])
    return out


def grow(mask, r):
    m = mask.copy()
    for _ in range(r):
        m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m


def soften(rgb, mask, radius):
    """Blur inside a layer only (normalised by the layer's own coverage), so colours do not bleed across parts."""
    w = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius))
    w = np.asarray(w, np.float32) / 255
    chans = []
    for k in range(3):
        c = Image.fromarray(((rgb[..., k] * mask) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius))
        chans.append(np.asarray(c, np.float32) / 255)
    out = np.stack(chans, -1) / np.maximum(w, 1e-3)[..., None]
    return np.clip(np.where(w[..., None] > 1e-3, out, rgb), 0, 1)


def stroke(canvas, alpha, cx, cy, d, L, W, c0, c1, rng, limit):
    """Paint one stroke: a tapered capsule along d, colour running from c0 to c1, bristle streaks across it."""
    r = int(math.ceil(L / 2 + W)) + 1
    H, Wd = alpha.shape
    x0, x1 = max(int(cx) - r, 0), min(int(cx) + r + 1, Wd); y0, y1 = max(int(cy) - r, 0), min(int(cy) + r + 1, H)
    if x0 >= x1 or y0 >= y1: return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32) + 0.5
    px, py = xx - cx, yy - cy
    u = px * d[0] + py * d[1]; v = -px * d[1] + py * d[0]
    tt = np.clip(u / (L / 2), -1, 1)
    half = W / 2 * np.sqrt(np.maximum(1 - tt ** 6, 0.02)) * (1 + 0.15 * np.sin(u * 0.9 + rng.uniform(0, 6)))
    dist = np.maximum(np.abs(u) - L / 2, 0) + np.maximum(np.abs(v) - half, 0)
    a = np.clip(1 - dist / 0.8, 0, 1) * limit[y0:y1, x0:x1]
    # paint thins toward the tail: a dry-brush break-up in the last third
    a *= np.clip(1.25 - np.maximum(tt, 0) * 0.6 + 0.25 * np.sin(v * 2.1 + rng.uniform(0, 6)), 0.35, 1)
    if not a.any(): return
    g = ((tt + 1) / 2)[..., None]
    col = c0 * (1 - g) + c1 * g
    bristle = 1 + 0.03 * np.sin(v[..., None] * rng.uniform(1.6, 2.6) + rng.uniform(0, 6))
    col = np.clip(col * bristle, 0, 1)
    sub_a = alpha[y0:y1, x0:x1]; sub_c = canvas[y0:y1, x0:x1]
    a3 = a[..., None]
    sub_c[:] = sub_c * (1 - a3) + col * a3
    sub_a[:] = np.maximum(sub_a, a)


def part_axis(m):
    """The long axis of a part in the frame (its pixels' principal direction), for strokes on flat, evenly lit areas."""
    yy, xx = np.nonzero(m)
    if len(yy) < 3: return np.array([1.0, 0.0])
    c = np.cov(np.stack([xx, yy]).astype(np.float64))
    w, v = np.linalg.eigh(c); d = v[:, -1]
    return d / np.linalg.norm(d)


def paint_view(rgba, ids, seed, overshoot):
    H, W = ids.shape
    rgb = rgba[..., :3]; cover = ids > 0
    ys = np.nonzero(cover.any(1))[0]
    obj_h = (ys[-1] - ys[0] + 1) if len(ys) else H
    over = max(1, int(round(overshoot * obj_h)))
    unit = float(obj_h) / 100.0              # stroke sizes scale with how big the object is in the frame
    rng = np.random.default_rng(seed)
    # the light's direction in the frame: strokes run across its gradient (along the forms)
    lum = rgb @ np.array([.2126, .7152, .0722], np.float32)
    lum_s = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2 * unit)), np.float32) / 255
    gy, gx = np.gradient(lum_s)
    parts = [p for p in np.unique(ids) if p > 0]
    parts.sort(key=lambda p: -(ids == p).sum())
    # underpainting: each part's softened colours (the abstraction step: small forms merge into their part's colour);
    # strokes are laid over it, so a stroke's soft edge mixes with paint, never with an empty canvas
    def part_unit(m):   # a part's typical thickness in the frame (2 x area / perimeter): its strokes stay shorter
        perim = int((m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1))).sum())
        return float(min(unit, max(2.0 * m.sum() / max(perim, 1) / 2.2, 0.6)))
    units = {int(p): part_unit(ids == p) for p in parts}
    soft = {int(p): soften(rgb, ids == p, 1.2 * units[int(p)]) for p in parts}
    canvas = np.zeros((H, W, 3), np.float32)
    for p in parts: canvas[ids == p] = soft[int(p)][ids == p]
    alpha = np.zeros((H, W), np.float32)
    layers = {}
    for p in parts:
        m = ids == p; sp = soft[int(p)]
        n_px = int(m.sum())
        u = units[int(p)]
        axis = part_axis(m)
        limit = grow(m, over).astype(np.float32)               # a stroke may leave its part by `over` pixels, no more
        passes = ((4.0, 1.6, 1.4), (2.2, 0.9, 1.4), (1.1, 0.5, 0.8))   # (length, width in units, coverage multiple)
        yy, xx = np.nonzero(m)
        for pi, (Lu, Wu, cov) in enumerate(passes):
            L = max(3.0, Lu * u); Wd = max(1.5, Wu * u)
            n = int(cov * n_px / (L * Wd))
            if pi == 2:   # detail pass: favour edges of the part and strong light changes
                e = grow(m, 1) & ~grow(~m, 2)
                edge = np.hypot(gx, gy)[yy, xx] * 40 + e[yy, xx] * 0.6 + 0.05
                pick = rng.choice(len(yy), size=min(n, len(yy)), p=edge / edge.sum())
            else:
                pick = rng.choice(len(yy), size=min(n, len(yy)))
            for k in pick:
                y, x = yy[k], xx[k]
                g = np.array([gx[y, x], gy[y, x]]); gn = np.linalg.norm(g)
                d = np.array([-g[1], g[0]]) / gn if gn > 0.004 else axis
                ang = rng.normal(0, 0.22); ca, sa = math.cos(ang), math.sin(ang)
                d = np.array([d[0] * ca - d[1] * sa, d[0] * sa + d[1] * ca])
                Ls = L * rng.uniform(0.7, 1.3); Ws = Wd * rng.uniform(0.75, 1.25)
                ex = int(np.clip(x + d[0] * Ls / 2, 0, W - 1)); ey = int(np.clip(y + d[1] * Ls / 2, 0, H - 1))
                c0 = sp[y, x]; c1 = sp[ey, ex] if m[ey, ex] else c0
                hsv = rgb_to_hsv(np.stack([c0, c1]))
                hsv[:, 0] = (hsv[:, 0] + rng.normal(0, 0.008)) % 1           # about +-3% hue
                hsv[:, 1] = np.clip(hsv[:, 1] * rng.uniform(0.95, 1.06), 0, 1)
                hsv[:, 2] = np.clip(hsv[:, 2] * rng.uniform(0.96, 1.04), 0, 1)
                c0, c1 = hsv_to_rgb(hsv)
                stroke(canvas, alpha, x + 0.5, y + 0.5, d, Ls, Ws, c0, c1, rng, limit)
        layers[int(p)] = {'px': n_px, 'stroke_unit_px': round(u, 2)}
    # no holes: anything inside the object the strokes left thin keeps the underpainting at full opacity
    alpha = np.where(cover, 1.0, alpha)
    return np.concatenate([canvas, alpha[..., None]], -1), {'object_height_px': int(obj_h), 'overshoot_px': over,
                                                            'layers': layers}


def main():
    ap = argparse.ArgumentParser(description='stand-in brush-stroke painter (proves the pipeline; not the look)')
    ap.add_argument('--views', required=True, help='folder with <view>.png and <view>-id.npy (paintproject.py render)')
    ap.add_argument('--out', required=True)
    ap.add_argument('--seed', type=int, default=11)
    ap.add_argument('--overshoot', type=float, default=0.015, help='how far strokes may pass the silhouette, as a share of the object height')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    sources = {}
    for idf in sorted(glob.glob(os.path.join(a.views, '*-id.npy'))):
        name = os.path.basename(idf)[:-len('-id.npy')]
        src = os.path.join(a.views, name + '.png')
        t = time.time()
        rgba = np.asarray(Image.open(src).convert('RGBA'), np.float32) / 255
        ids = np.load(idf)
        seed = a.seed + int(hashlib.md5(name.encode()).hexdigest()[:6], 16) % 1000
        out, info = paint_view(rgba, ids, seed, a.overshoot)
        dst = os.path.join(a.out, name + '.png')
        Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8), 'RGBA').save(dst)
        sources[name] = {'tool': 'tools/assets/paintover_standin.py', 'version': VERSION, 'by': 'deterministic filter (stand-in)',
                         'prompt': None, 'date': time.strftime('%Y-%m-%d'), 'seed': seed, 'overshoot': a.overshoot,
                         'painted_over': os.path.abspath(src), 'painted_over_sha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
                         **info, 'seconds': round(time.time() - t, 1)}
        print(f'[standin] {name}: {sources[name]["seconds"]} s, overshoot {info["overshoot_px"]} px')
    json.dump(sources, open(os.path.join(a.out, 'sources.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
