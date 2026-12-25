// Task FR1: the far shore drawn without any window. The game's own builder (src/city/far-shore.ts) on the game's own wall
// (src/kit/lake-wall.ts) runs here in node; a small painter below draws its triangles with the same light and air as its
// shader. Not the game: no post, no bloom, no tone curve, a plain water. Writes raw pictures for fr1-sheet.py.
//   node tools/probes/fr1-still.mjs <out dir> [view,view] [tier]
import { registerHooks } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
registerHooks({ resolve(s, c, next) { if (s.startsWith('.') && !/\.\w+$/.test(s) && c.parentURL) { const u = new URL(s + '.ts', c.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, shortCircuit: true }; } return next(s, c); } });
globalThis.location ??= { search: '' }; globalThis.window ??= globalThis;
const T = await import('three'), { buildLakeWall } = await import('../../src/kit/lake-wall.ts'), { buildFarShore, landIntoAir, waterlineAt } = await import('../../src/city/far-shore.ts');
const { FAR_SHORE: D } = await import('../../src/worlds/first-words-far-shore.ts'), { OA_WALL } = await import('../../src/worlds/first-words-city.ts');
const [out, want = 'court,courtwide,ride,crest,alone', tier = 'high'] = process.argv.slice(2); mkdirSync(out, { recursive: true });

const SUN = new T.Vector3(-.8144, .4581, .3563).normalize();   // the morning's, from WL1's look log
const HAZE = new T.Color('#78b0e8').lerp(new T.Color('#ffe0b4'), .35), scene = new T.Scene(), wall = buildLakeWall(scene, OA_WALL);
const patched = landIntoAir(wall, D), shore = buildFarShore(wall, scene, { data: D, tier, sun: { value: SUN } }); scene.updateMatrixWorld(true);
console.log('land patched', patched, JSON.stringify(shore.stats));
// (review FR1-R1) the same town on every tier: every thing Medium and Low keep must stand exactly where High has it
{ const spots = S => { const m = {}; S.root.traverse(o => { if (!o.isInstancedMesh) return; const kind = o.name.replace('treeFar', 'tree'), M = new T.Matrix4(); m[kind] ??= new Set(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); m[kind].add(M.elements.map(v => v.toFixed(3)).join()); } }); m.land = new Set([Array.from(S.root.getObjectByName('far-shore-land').geometry.attributes.position.array).reduce((a, v) => (a * 31 + Math.round(v * 100)) % 1000000007, 7)]); return m; };
  const all = Object.fromEntries(['high', 'medium', 'low'].map(t => { const s = buildFarShore(wall, new T.Group(), { data: D, tier: t }); return [t, { at: spots(s), stats: s.stats }]; }));
  for (const t of ['medium', 'low']) { let stray = 0; for (const [k, set] of Object.entries(all[t].at)) for (const m of set) if (!all.high.at[k]?.has(m)) stray++; console.log(t, JSON.stringify(all[t].stats), stray ? `${stray} THINGS STAND ELSEWHERE THAN ON HIGH` : 'every thing stands where High has it'); } }

// ── every triangle in the world, once ──
const soup = []; shore.root.traverse(o => { if (!o.isMesh) return; const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, k = g.attributes.aKind, N = o.isInstancedMesh ? o.count : 1, M = new T.Matrix4(), v = new T.Vector3(), tint = new T.Color(), e = p.count;
  const P = new Float32Array(N * e * 3), Q = new Float32Array(N * e * 3), C = new Float32Array(N * e * 3), K = new Float32Array(N * e);
  for (let i = 0; i < N; i++) { tint.set(1, 1, 1); if (o.isInstancedMesh) { o.getMatrixAt(i, M); o.getColorAt(i, tint); } else M.copy(o.matrixWorld); const m3 = new T.Matrix3().setFromMatrix4(M).invert().transpose();
    for (let j = 0; j < e; j++) { const q = i * e + j; v.fromBufferAttribute(p, j).applyMatrix4(M).toArray(P, q * 3); v.fromBufferAttribute(n, j).applyMatrix3(m3).normalize().toArray(Q, q * 3); const w = k.getX(j) > .5 && k.getX(j) < 2.5 ? 0 : 1; C[q * 3] = c.getX(j) * (w ? tint.r : 1); C[q * 3 + 1] = c.getY(j) * (w ? tint.g : 1); C[q * 3 + 2] = c.getZ(j) * (w ? tint.b : 1); K[q] = k.getX(j); } }
  soup.push({ P, Q, C, K, name: o.name }); });

const fr = x => x - Math.floor(x), h1 = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mx = (a, b, t) => a + (b - a) * t;
const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mx(mx(h1(i, j), h1(i + 1, j), f), mx(h1(i, j + 1), h1(i + 1, j + 1), f), g); };
const lin = s => new T.Color(s).toArray(), A = D.air, L = D.light, airC = HAZE.toArray().map((v, i) => v * A.tint[i]);
const pk = Object.fromEntries(Object.entries({ a: D.paint.garden2, b: D.paint.garden, c: D.paint.riser, deep: OA_WALL.colors.deep, mid: OA_WALL.colors.mid, high: OA_WALL.colors.high, foam: OA_WALL.colors.foam }).map(([k, v]) => [k, lin(v)]));
const m3 = (a, b, t) => [mx(a[0], b[0], t), mx(a[1], b[1], t), mx(a[2], b[2], t)], along = OA_WALL.sweep * OA_WALL.radius;
const INSIDE = new T.Color(D.paint.under).multiplyScalar(.42).toArray(), LAMP = lin(D.paint.window);
const lake = new T.Vector3(-1, .55, 0).normalize();
const sky = y => { const s = [[-.2, '#f4dcb4'], [.03, '#f7e3bd'], [.16, '#d5dcec'], [.32, '#8dbcf2'], [.75, '#4a8ae6'], [1, '#3a78dc']]; for (let i = 0; i + 1 < s.length; i++) if (y <= s[i + 1][0]) return m3(lin(s[i][1]), lin(s[i + 1][1]), Math.max(0, (y - s[i][0]) / (s[i + 1][0] - s[i][0]))); return lin('#3a78dc'); };

function draw(name, W, H, from, to, fov, up = [0, 1, 0]) {
  const SS = 2, w = W * SS, h = H * SS, cam = new T.PerspectiveCamera(fov, W / H, .5, 6000); cam.up.set(...up); cam.position.set(...from); cam.lookAt(...to); cam.updateMatrixWorld(true);
  const VP = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, [cx, cy, cz] = from;
  const Z = new Float32Array(w * h).fill(1e9), RGB = new Float32Array(w * h * 3), ID = new Uint8Array(w * h);
  const ray = new T.Vector3(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { ray.set((x + .5) / w * 2 - 1, 1 - (y + .5) / h * 2, .5).unproject(cam).sub(cam.position).normalize(); const c = sky(ray.y), i = y * w + x; RGB.set(c, i * 3); }
  // one triangle: clip-space corners, attributes interpolated in perspective; `shade(b0, b1, b2)` gives [r, g, b, alpha, id]
  const clip = (x, y, z) => [VP[0] * x + VP[4] * y + VP[8] * z + VP[12], VP[1] * x + VP[5] * y + VP[9] * z + VP[13], VP[3] * x + VP[7] * y + VP[11] * z + VP[15]];
  const tri = (a, b, c, shade) => { if (a[2] < .6 || b[2] < .6 || c[2] < .6) return; const s = q => [(q[0] / q[2] * .5 + .5) * w, (.5 - q[1] / q[2] * .5) * h], A = s(a), B = s(b), C = s(c), x0 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - .5)), x1 = Math.min(w - 1, Math.floor(Math.max(A[0], B[0], C[0]) - .5)), y0 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - .5)), y1 = Math.min(h - 1, Math.floor(Math.max(A[1], B[1], C[1]) - .5));
    const ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(ar) < 1e-9) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5, py = y + .5, u = ((B[0] - px) * (C[1] - py) - (B[1] - py) * (C[0] - px)) / ar, v = ((C[0] - px) * (A[1] - py) - (C[1] - py) * (A[0] - px)) / ar, t = 1 - u - v; if (u < 0 || v < 0 || t < 0) continue;
      const iw = u / a[2] + v / b[2] + t / c[2], d = 1 / iw, i = y * w + x; if (d >= Z[i]) continue; const q = shade(u / a[2] * d, v / b[2] * d, t / c[2] * d); if (!q) continue; if (q[4] !== 1 || q[3] > .5) Z[i] = d; const e = i * 3; for (let k = 0; k < 3; k++) RGB[e + k] = mx(RGB[e + k], q[k], q[3]); ID[i] = q[4]; } };
  // the sheet: a plain water, and the land as the patched shader paints it
  const nu = 420, nv = 150, pt = new T.Vector3(), G = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { wall.at(i / nu, j / nv, 0, pt); G.push([...pt.toArray(), i / nu, j / nv]); }
  const sheet = (g, a, b, c) => { const u = g[0][3] * a + g[1][3] * b + g[2][3] * c, v = g[0][4] * a + g[1][4] * b + g[2][4] * c, x = (u - .5) * OA_WALL.width, lv = (v - .5) * along - waterlineAt(D, x), ends = 1 - sm(.5 - OA_WALL.ends, .5, Math.abs(u - .5));
    if (lv < 0) { const l = Math.min(1, v / .5); let q = m3(pk.deep, pk.mid, sm(0, .55, l)); q = m3(q, pk.high, sm(.5, .9, l)); const f = n2(x * .045, v * 1.8) * .6 + n2(x * .13, v * 3) * .4; q = q.map(k => k * (.8 + .35 * f)); q = m3(q, pk.foam, sm(-7, 0, lv) * .6 + sm(.62, .85, f) * .35); return [...q, ends, 1]; }
    const lx = x * .017 + lv * .012, ly = lv * .034, o = n2(lx * 2.3, ly * 2.3) * .8, lb = n2(lx + o, ly + o), lk = n2(x * .06 - lv * .03, lv * .11); let q = m3(m3(pk.a, pk.b, sm(.3, .7, lb)), pk.c, sm(.5, .85, lk) * .5); q = m3(q, airC, sm(A.up[0] - 20, A.up[1] - 18, lv + (lb - .5) * 34));
    const X = g[0][0] * a + g[1][0] * b + g[2][0] * c, Y = g[0][1] * a + g[1][1] * b + g[2][1] * c, ZZ = g[0][2] * a + g[1][2] * b + g[2][2] * c, dist = Math.hypot(X - cx, Y - cy, ZZ - cz), far = 1 - Math.exp(-Math.max(0, dist - A.from) / A.over); q = m3(q, HAZE.toArray(), far * .5);
    const al = ends * (1 - sm(D.sheet.thin[0], D.sheet.thin[1], lv + (n2(x * .011 + v * 9, v * 14) - .5) * 46 + (n2(x * .04, v * 60) - .5) * 18)); return [...q, al, 3]; };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [G[j * (nu + 1) + i], G[j * (nu + 1) + i + 1], G[(j + 1) * (nu + 1) + i + 1], G[(j + 1) * (nu + 1) + i]], c = q.map(p => clip(p[0], p[1], p[2])); tri(c[0], c[1], c[2], (a, b, t) => sheet([q[0], q[1], q[2]], a, b, t)); tri(c[0], c[2], c[3], (a, b, t) => sheet([q[0], q[2], q[3]], a, b, t)); }
  // the shore, as its shader has it
  for (const { P, Q, C, K } of soup) for (let i = 0; i < P.length / 9; i++) { const o = i * 9, f = i * 3, c = [0, 3, 6].map(k => clip(P[o + k], P[o + k + 1], P[o + k + 2])); if (c[0][2] < .6) continue; const mid = [0, 1, 2].map(k => (P[o + k] + P[o + 3 + k] + P[o + 6 + k]) / 3);
    const ox = mid[0] - 66, lv = Math.max(0, (Math.atan2(ox, 215 - (mid[1] + 60)) - .5 * OA_WALL.sweep) * 215), x = -(mid[2] + 120), d = Math.hypot(mid[0] - cx, mid[1] - cy, mid[2] - cz); const e = Math.max(sm(D.along[0] + D.ends, D.along[0], x), sm(D.along[1] - D.ends, D.along[1], x)); const bb = sm(A.up[0], A.up[1], lv), air = 1 - Math.exp(-Math.max(0, d - A.from) / A.over) * (1 - bb * .9), solid = (1 - sm(.45, .95, bb)) * (1 - e); if (solid < .02) continue;
    const kind = K[f], front = kind < -.5 || (cx - mid[0]) * (Q[o] + Q[o + 3] + Q[o + 6]) + (cy - mid[1]) * (Q[o + 1] + Q[o + 4] + Q[o + 7]) + (cz - mid[2]) * (Q[o + 2] + Q[o + 5] + Q[o + 8]) > 0 ? 1 : -1;
    tri(c[0], c[1], c[2], (a, b, t) => { let n = [0, 1, 2].map(k => (Q[o + k] * a + Q[o + 3 + k] * b + Q[o + 6 + k] * t) * front); const l = Math.hypot(...n) || 1; n = n.map(k => k / l); const s = mx(n[0] * SUN.x + n[1] * SUN.y + n[2] * SUN.z, n[0] * lake.x + n[1] * lake.y, L.fromLake), li = sm(-.12, .5, s), wx = P[o] * a + P[o + 3] * b + P[o + 6] * t, wy = P[o + 1] * a + P[o + 4] * b + P[o + 7] * t, wz = P[o + 2] * a + P[o + 5] * b + P[o + 8] * t; const br = .9 + .2 * n2(wz * .16 + wy * .05, wy * .5 + wx * .11);
      let q = [0, 1, 2].map(k => C[o + k] * a + C[o + 3 + k] * b + C[o + 6 + k] * t), ar = air; if (kind > 1.5 && kind < 2.5) { const g = .72 + .38 * n2(wz * 1.3, wy * .16); q = q.map(k => k * g); } else if (kind > .5 && kind < 1.5) { q = q.map(k => k * L.glow); ar *= .82; } else { const f = sm(.36, .64, n2(wz * .55 - wy * .3, wy * 1.7 + wx * .4)), nr = kind > -.5 ? .8 * (1 - sm(60, 320, d)) : 0; q = q.map((k, i) => k * mx(L.shade[i], L.sun[i], li) * (br * 1.2 - .2) * mx(1, mx([.84, .84, 1.08][i], [1.14, 1.03, .9][i], f), nr));
        if (kind > 2.5) { const dl = (1 - (K[f] * a + K[f + 1] * b + K[f + 2] * t - 3) / .98) * 18, X = -(wz + 120), wn = 1 - sm(140, 420, d), aa = .02 + d * .0012, cy = dl + (n2(X * .21, dl * .3) - .5) * 1.1, line = 1 - sm(.05, .05 + aa, Math.abs(fr(cy / 2.6 + .5) - .5) * 2.6), cop = 1 - sm(.9, .9 + aa, dl), cell = Math.floor(X / 12), fx = (fr(X / 12) - .5) * 12, wide = 2.7 + 1.1 * h1(cell, 3), hd = dl - 2.6 - wide, rr = hd < 0 ? Math.hypot(fx, hd) : Math.abs(fx), there = (n2(cell * .31, 7) >= .47 ? 1 : 0) * wn, inn = (1 - sm(wide, wide + aa, rr)) * there, ring = (1 - sm(wide + .8, wide + .8 + aa, rr)) * there - inn;
          q = q.map(v => v * (1 - .17 * line * wn) * mx(1, mx(1 - .3 * (1 - sm(.9, 2.6, dl)), 1.12, cop), wn) * (1 + .13 * ring)); const lamp = (h1(cell, 9) >= .72 ? 1 : 0) * sm(-wide * .4, 5, hd) * .7, rv = sm(wide - 1.1, wide - 1.1 + aa, fx); q = q.map((v, i) => mx(v, mx(mx(INSIDE[i], v * .62, rv), LAMP[i] * .8, lamp), inn)); } } return [...m3(q, airC, ar), solid, 2]; }); }
  const px = Buffer.alloc(W * H * 4), enc = v => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let r = 0, g = 0, b = 0, id = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const k = (y * SS + j) * w + x * SS + i; r += Math.min(1, RGB[k * 3]); g += Math.min(1, RGB[k * 3 + 1]); b += Math.min(1, RGB[k * 3 + 2]); id = Math.max(id, [0, 1, 3, 2][ID[k]]); } const n = SS * SS, o = (y * W + x) * 4; px[o] = enc(r / n); px[o + 1] = enc(g / n); px[o + 2] = enc(b / n); px[o + 3] = [0, 1, 2, 3][id] * 80; }
  writeFileSync(`${out}/${name}.${W}x${H}.raw`, px); console.log('drew', name, W, H);
}
// lenses. court: the play's own at the hand-over (WL1's `court` still: he faces north, pitch .2; turned until the old waterline
// lies on that still's); courtwide: WL1's fixed one; ride and crest from LW1's table (his place, the lens 5 m behind, leaning)
const lens = (yaw, pitch, from) => [from, [from[0] - Math.sin(yaw) * Math.cos(pitch), from[1] + Math.sin(pitch), from[2] - Math.cos(yaw) * Math.cos(pitch)]];
const [cf, ct] = lens(...(process.env.FR1_COURT ?? '0,-.02').split(',').map(Number), [-.6, 2.2, 9]);
const VIEWS = {
  court: [[1920, 1080], cf, ct, 52], court844: [[844, 390], cf, ct, 52], courtwide: [[1920, 1080], [-3.5, 4.2, 12.5], [2.5, 1.6, -8], 52], courtwide844: [[844, 390], [-3.5, 4.2, 12.5], [2.5, 1.6, -8], 52],
  alone: [[1920, 1080], [-1.2, 2.2, 9], [240, 175, -330], 40], alone844: [[844, 390], [-1.2, 2.2, 9], [240, 175, -330], 40],
  ride: [[1280, 720], [240, 34, 60], [262, 105, -140], 56, [-.75, .66, 0]], crest: [[1280, 720], [268, 112, 20], [268, 150, -60], 56, [-.85, .5, 0]],
};
for (const v of want.split(',')) { const [s, f, t, fov, up] = VIEWS[v]; draw(v, ...s, f, t, fov, up); }
