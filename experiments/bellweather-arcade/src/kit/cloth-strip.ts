import * as T from 'three';

// A long strip of cloth tied to a body (a scarf's tail, a sash, a banner's end; task ZN1): a small grid of points with weight,
// held together along and across, pinned at one end to a bone, blown by the air that goes past it and kept out of a few spheres.
// It lives in the world, so a walk trails it, a run lays it out behind, a turn swings it, a stop brings it on past him, and it
// falls. Drawn as a double-sided strip whose mesh is a child of `root` (its points are brought into that frame each step).

export interface StripSpec { length: number; rows: number; cols: number;
  /** the width at the pin, at its widest and at the end (m); the end's slant (m) */
  width: [number, number, number]; slant: number;
  /** the pin in `bone`'s frame: the middle, and the way across */
  bone: T.Object3D; at: T.Vector3; across: T.Vector3; }
export interface StripNumbers { drag: number; air: number; gravity: number; flutter: number; flutterHz: number; iterations: number;
  /** (task ZM1) the air it feels is let grow only so far (m/s): in more it streams and dips, where it stood straight out like a board */
  most?: number;
  /** (task ZM1) the air comes in soft puffs that run down the strip, and less of it reaches the cloth by the pin (the body's lee): the same air on
   *  every point pulls a strip into one straight line. 0 = even air */
  wave?: number }
export const STRIP: StripNumbers = { drag: .9, air: 2.6, gravity: 5.2, flutter: 1.5, flutterHz: .9, iterations: 7, most: 2.3, wave: 2 };

export function createClothStrip(root: T.Object3D, mat: T.Material, S: StripSpec, balls: { bone: T.Object3D; offset: T.Vector3; r: number }[], N: StripNumbers = STRIP) {
  const { rows: R, cols: C } = S, n = R * C, p = Array.from({ length: n }, () => new T.Vector3()), q = Array.from({ length: n }, () => new T.Vector3()), seg = S.length / (R - 1);
  const wid = (r: number) => { const u = r / (R - 1); return u < .55 ? T.MathUtils.lerp(S.width[0], S.width[1], T.MathUtils.smoothstep(u, 0, .55)) : T.MathUtils.lerp(S.width[1], S.width[2], T.MathUtils.smoothstep(u, .55, 1)); };
  const geo = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage), uv = new Float32Array(n * 2), ix: number[] = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { uv[(r * C + c) * 2] = c / (C - 1); uv[(r * C + c) * 2 + 1] = r / (R - 1); if (r < R - 1 && c < C - 1) { const a = r * C + c; ix.push(a, a + 1, a + C, a + 1, a + C + 1, a + C); } }
  geo.setIndex(ix); geo.setAttribute('position', pos); geo.setAttribute('stripUv', new T.BufferAttribute(uv, 2)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
  const mesh = new T.Mesh(geo, mat); mesh.name = 'cloth-strip'; mesh.frustumCulled = false; mesh.castShadow = true; root.add(mesh);
  const pin = new T.Vector3(), way = new T.Vector3(), last = new T.Vector3(), v = new T.Vector3(), w = new T.Vector3(), nn = new T.Vector3(), e2 = new T.Vector3(), inv = new T.Matrix4(), bq = new T.Quaternion(), bc = balls.map(() => new T.Vector3());
  let limbs: { a: T.Vector3; b: T.Vector3; r: number }[] | null = null, nLimbs = 0; const ab = new T.Vector3(), cl = new T.Vector3();   // (task ZM1, D1)
  let started = false, t = 0, left = 0, ground = -1e9;
  // the pinned row: gathered into the knot, spread a little
  const pinRow = () => { S.bone.updateWorldMatrix(true, false); pin.copy(S.at).applyMatrix4(S.bone.matrixWorld); way.copy(S.across).applyQuaternion(S.bone.getWorldQuaternion(bq)).normalize(); };
  const place = () => { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c; p[i].copy(pin).addScaledVector(way, (c / (C - 1) - .5) * wid(r)); p[i].y -= r * seg; q[i].copy(p[i]); } };
  const tie = (a: number, b: number, d: number, fixA: boolean) => { v.subVectors(p[b], p[a]); const l = v.length() || 1e-5, e = (l - d) / l; if (fixA) p[b].addScaledVector(v, -e); else { p[a].addScaledVector(v, e * .5); p[b].addScaledVector(v, -e * .5); } };
  function step(h: number, wind: T.Vector3) {
    t += h;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c; if (r === 0) { p[i].copy(pin).addScaledVector(way, (c / (C - 1) - .5) * wid(0)); q[i].copy(p[i]); continue; }
      // the air past the cloth pushes on its face; it ripples from the pin down
      const u = r / (R - 1), side = c < C - 1 ? 1 : -1; v.subVectors(p[i], q[i]); w.copy(wind).addScaledVector(v, -1 / h); if (N.most) { const s = w.length(); if (s > 1e-4) w.multiplyScalar(N.most * Math.tanh(s / N.most) / s); }   // (task ZM1)
      if (N.wave) w.multiplyScalar(1 + N.wave * (u * 1.15 - .62 + .62 * Math.sin(t * 3.3 - u * 4.6) + .24 * Math.sin(t * 7.1 - u * 8.5 + 1)));   // (task ZM1)
      nn.subVectors(p[i], p[i - C]).cross(e2.subVectors(p[i + side], p[i])).multiplyScalar(side).normalize();
      const face = nn.dot(w), sp = w.length(), fl = Math.sin(t * N.flutterHz * 6.283 * (1 + sp * .12) - u * 7 + c * .5) * N.flutter * u * Math.min(1.6, .25 + sp * .32);
      q[i].copy(p[i]); p[i].addScaledVector(v, Math.exp(-h * N.drag)).addScaledVector(nn, (face * N.air * 1.5 + fl * 6) * h * h).addScaledVector(w, N.air * h * h); p[i].y -= N.gravity * h * h;
    }
    for (let k = 0; k < N.iterations; k++) {
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c;
        if (r < R - 1) tie(i, i + C, seg + (r === R - 2 ? (c / (C - 1) - .5) * S.slant : 0), r === 0);
        if (r > 0 && c < C - 1) tie(i, i + 1, wid(r) / (C - 1), false);
        if (r < R - 1 && c < C - 1) tie(i, i + C + 1, Math.hypot(seg, wid(r) / (C - 1)), r === 0);
        if (r < R - 2 && p[i].distanceTo(p[i + 2 * C]) < seg * 1.55) tie(i, i + 2 * C, seg * 1.55, r === 0); }
      for (let i = C; i < n; i++) for (let b = 0; b < balls.length; b++) { v.subVectors(p[i], bc[b]); const d = v.length(); if (d < balls[b].r && d > 1e-5) p[i].addScaledVector(v, (balls[b].r - d) / d); }
      // (task ZM1, D1) and out of whoever stands beside: thick lines from joint to joint
      for (let b = 0; b < nLimbs; b++) { const L = limbs![b]; if (p[0].distanceToSquared(L.a) > (S.length + 1) ** 2) continue; ab.subVectors(L.b, L.a); const ll = ab.lengthSq() || 1e-6;   // (task ZM1, D1)
        for (let i = C; i < n; i++) { cl.copy(L.a).addScaledVector(ab, T.MathUtils.clamp(v.subVectors(p[i], L.a).dot(ab) / ll, 0, 1)); v.subVectors(p[i], cl); const d = v.length(); if (d < L.r && d > 1e-5) p[i].addScaledVector(v, (L.r - d) / d); } }   // (task ZM1, D1)
      for (let i = C; i < n; i++) if (p[i].y < ground) { p[i].y = ground; q[i].lerp(p[i], .4); }
    }
  }
  return {
    mesh,
    /** after the pose is set; `wind`: the air (world, m/s); `floor`: nothing of it goes below this height (world) */
    /** `near`: thick lines (world) it also keeps out of, the first `count` of them (task ZM1, D1) */
    update(dt: number, wind: T.Vector3, floor = -1e9, near: { a: T.Vector3; b: T.Vector3; r: number }[] | null = null, count = near?.length ?? 0) {   // (task ZM1, D1)
      ground = floor; limbs = near; nLimbs = near ? count : 0;   // (task ZM1, D1)
      pinRow(); for (let b = 0; b < balls.length; b++) { balls[b].bone.updateWorldMatrix(true, false); bc[b].copy(balls[b].offset).applyMatrix4(balls[b].bone.matrixWorld); }
      if (!started) { started = true; last.copy(pin); place(); }
      if (last.distanceToSquared(pin) > .7) { v.subVectors(pin, last); for (let i = 0; i < n; i++) { p[i].add(v); q[i].add(v); } }   // (a cut or a teleport takes it along)
      last.copy(pin); left = Math.min(left + dt, .1); const H = 1 / 90; while (left >= H) { step(H, wind); left -= H; }
      root.updateWorldMatrix(true, false); inv.copy(root.matrixWorld).invert(); for (let i = 0; i < n; i++) { v.copy(p[i]).applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); }
      pos.needsUpdate = true; geo.computeVertexNormals();
    },
    /** a push (world m/s) on all of it: a burst of air from a body's own doing */
    gust(d: T.Vector3) { for (let r = 1; r < R; r++) for (let c = 0; c < C; c++) q[r * C + c].addScaledVector(d, -(r / (R - 1)) / 90); },
    points: p,
  };
}
export type ClothStrip = ReturnType<typeof createClothStrip>;
