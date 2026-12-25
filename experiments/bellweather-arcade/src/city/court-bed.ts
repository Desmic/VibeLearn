import * as T from 'three';
import { buildPaintedMasses } from '../kit/painted-foliage';
import { WIND } from '../kit/wind';
import { quality } from '../quality';
import { COURT_BED, COURT_LOOSE_KITES, COURT_MARK, COURT_SEAT, COURT_SEAT_STONE } from '../worlds/first-words-court-bed';
import { PF_DETAIL, PF_WIND } from '../worlds/first-words-foliage';

// (task ST1) The court's round bed, planted (it was brown soil with a trowel in it), the leaves of the long stone seat, and two kites that
// hang over the seat by themselves. The bed's flowers open as things are said into being: `opened(n)`, or by watching what stands.

const CLOSED = -.12, OPEN = 1.2;   // (a petal's lean outward from upright, rad: folded over the heart, laid back)
/** one cupped petal, its foot at the origin, standing up, its face to +z */
function petal(len: number, wide: number) {
  const p: number[] = [], ix: number[] = [], n = 5;
  for (let i = 0; i <= n; i++) { const t = i / n, w = wide * Math.pow(Math.sin(Math.PI * (.12 + t * .84)), .8), z = Math.sin(t * 1.5) * len * .12; for (const s of [-1, 0, 1]) p.push(s * w, t * len, z + Math.abs(s) * w * .45); }
  for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) { const a = i * 3 + s; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

export function buildCourtBed(scene: T.Scene, round: (x: number, z: number, r: number) => void) {
  const root = new T.Group(); root.name = 'court-bed'; scene.add(root); const D = COURT_BED, detail = PF_DETAIL[quality().tier], bed = new T.Group(); bed.position.set(...D.at); root.add(bed);
  const lam = (c: string, x: object = {}) => new T.MeshLambertMaterial({ color: c, ...x });
  // ── its stone: one low round turned on a wheel, thick at the lip, worn in at the foot ──
  const ring = new T.Mesh(new T.LatheGeometry(([[.93, 0], [.9, .06], [.93, .14], [1, .2], [1.0, .25], [.94, .275], [.87, .25], [.85, .16], [0, .2]] as [number, number][]).map(([r, y]) => new T.Vector2(r * D.r, y)), 40), lam(D.stone)); ring.scale.z = D.deep; ring.castShadow = ring.receiveShadow = true; bed.add(ring);
  const moss = new T.Mesh(new T.SphereGeometry(D.r * .86, 24, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam(D.moss)); moss.scale.set(1, .16, D.deep); moss.position.y = .15; moss.receiveShadow = true; bed.add(moss);
  bed.add(buildPaintedMasses(D.masses, D.leaves, PF_WIND, { detail, name: 'court-bed-blades', seed: 12 }), buildPaintedMasses(D.skirt, D.low, PF_WIND, { detail, name: 'court-bed-low', seed: 15 }));
  // ── its flowers: a stem, six petals, a heart ──
  const N = D.flowers.length, P = 6, petals = new T.InstancedMesh(petal(.17, .062), lam('#ffffff', { side: T.DoubleSide, emissive: '#5a2418', emissiveIntensity: .35 }), N * P), hearts = new T.InstancedMesh(new T.SphereGeometry(.034, 10, 8), lam(D.heart, { emissive: D.heart, emissiveIntensity: .45 }), N);
  const C = new T.Color(); for (let f = 0; f < N; f++) for (let i = 0; i < P; i++) petals.setColorAt(f * P + i, C.set(D.petal[f % D.petal.length]).multiplyScalar(i % 2 ? .93 : 1.04));
  petals.castShadow = true; for (const m of [petals, hearts]) { m.frustumCulled = false; bed.add(m); }
  const bend = (f: number) => (f % 3 - 1) * .07, tops = D.flowers.map(([x, z, h], f) => new T.Vector3(x * 1.12 + bend(f), h, z * 1.1));
  for (let f = 0; f < N; f++) { const [x, z] = D.flowers[f], q = tops[f]; const s = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x, .15, z), new T.Vector3(x - bend(f) * .6, q.y * .62, z), q), 8, .011, 5), lam(D.stem)); s.castShadow = true; bed.add(s); }
  const open: number[] = D.flowers.map((_, i) => i < D.open ? 1 : 0), want = open.slice(), at = D.flowers.map(() => 0), O = new T.Object3D(), Q = new T.Object3D(); O.add(Q); let next = D.open, clock = 0, seen = -1, look = 0;
  const lay = (f: number) => {
    const s = D.flowers[f][3], e = open[f], q = tops[f], sway = Math.sin(WIND.value * 1.1 + f) * .06;
    for (let i = 0; i < P; i++) { const a = i / P * Math.PI * 2 + f; O.position.copy(q); O.rotation.set(.35 + sway, 0, sway, 'YXZ'); O.scale.setScalar(s * (.62 + .38 * e)); Q.position.set(Math.sin(a) * .024, 0, Math.cos(a) * .024); Q.rotation.set(0, a, 0); Q.rotateX(T.MathUtils.lerp(CLOSED, OPEN, e) + (i % 2) * .1 * e); O.updateMatrixWorld(true); petals.setMatrixAt(f * P + i, Q.matrixWorld); }
    O.scale.setScalar(s * (.4 + .6 * e)); O.updateMatrixWorld(true); hearts.setMatrixAt(f, O.matrixWorld);
  };
  // ── the long seat's leaves ──
  const seat = new T.Group(), lens = new T.Vector3(0, 99, 0); let low = 1; root.add(seat);   // (they bow down before a lens that comes right up behind them, so that he is seen)
  seat.add(buildPaintedMasses(COURT_SEAT.masses, COURT_SEAT.leaves, PF_WIND, { detail, name: 'court-seat-leaves', seed: 21 }), buildPaintedMasses(COURT_SEAT.blooms, COURT_SEAT.bloom, PF_WIND, { detail, name: 'court-seat-blooms', seed: 22 }));
  // ── the seat's stone, and the cloths left on it (V3-53) ──
  { const L = COURT_SEAT_STONE, [x0, x1] = L.x, path = new T.CatmullRomCurve3(L.line.map(([z, y]) => new T.Vector3(0, y, z))), end = L.line.length - 1;
    const sheet = (nx: number, nk: number, at: (u: number, k: number, out: T.Vector3) => void, tint?: (u: number, k: number) => string) => {
      const p: number[] = [], c: number[] = [], ix: number[] = [], q = new T.Vector3(), col = new T.Color();
      for (let i = 0; i <= nx; i++) for (let k = 0; k <= nk; k++) { at(i / nx, k / nk, q); p.push(q.x, q.y, q.z); if (tint) { col.set(tint(i / nx, k / nk)); c.push(col.r, col.g, col.b); } }
      for (let i = 0; i < nx; i++) for (let k = 0; k < nk; k++) { const a = i * (nk + 1) + k, b = a + nk + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (tint) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    // (the ends turn in to the wall in a quarter round, so there is no cut face)
    const stone = new T.Mesh(sheet(48, 30, (u, k, q) => { path.getPoint(k, q); const e = Math.min(1, Math.min(u, 1 - u) * (x1 - x0) / .2), r = Math.sqrt(1 - (1 - e) * (1 - e)); q.z = 5.3 + (q.z - 5.3) * r; q.y = .11 + (q.y - .11) * (.9 + .1 * r); q.x = x0 + (x1 - x0) * u; }), lam(L.stone, { side: T.DoubleSide }));
    stone.name = 'court-seat-stone'; stone.castShadow = stone.receiveShadow = true; root.add(stone);
    for (const [x, half, hang, ink, line] of L.cloths) {
      const m = new T.Mesh(sheet(24, 26, (u, k, q) => { const s = u * 2 - 1, t = (.4 + (hang - .4 + Math.sin(u * 9) * .12) * k) / end, n = path.getTangent(Math.min(1, t)); path.getPoint(Math.min(1, t), q); const lift = .014 + Math.max(0, k - .7) * .05 * (1 + Math.sin(u * 14)); q.z += n.y * -lift; q.y += n.z * lift; q.x = x + s * half * (1 + .04 * Math.sin(k * 7)); },
        (u, k) => Math.abs(k - .1) < .03 || Math.abs(k - .86) < .035 || Math.abs(k - .93) < .012 || Math.abs(Math.abs(u - .5) - .44) < .02 ? line : ink), lam('#ffffff', { vertexColors: true, side: T.DoubleSide }));
      m.name = 'court-seat-cloth'; m.castShadow = m.receiveShadow = true; root.add(m); } }
  // ── two folded kites, nobody holding them ──
  const kites = COURT_LOOSE_KITES.map((K, n) => {
    const p: number[] = [], c: number[] = [], v = (x: number, y: number, z: number) => new T.Vector3(x, y, z), nose = v(0, .22, .09), keel = v(0, -.34, .21);
    const panel = (a: T.Vector3, b: T.Vector3, d: T.Vector3, tint: string) => { p.push(...a.toArray(), ...b.toArray(), ...d.toArray()); const q = new T.Color(tint).toArray(); c.push(...q, ...q, ...q); };
    for (const s of [-1, 1]) { const tip = v(.85 * s, .37, -.12), joint = v(.39 * s, -.01, .07), heel = v(.17 * s, -.21, .025), welt = tip.clone().lerp(joint, .15);
      panel(nose, tip, welt, '#ffd875'); panel(nose, welt, joint, K.ink); panel(joint, heel, nose, K.fold); panel(heel, keel, nose, '#ffe4aa'); panel(heel, joint, tip, '#e99840'); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const k = new T.Group(), skin = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); skin.castShadow = true; k.add(skin); k.scale.setScalar(K.span); k.name = 'court-loose-kite'; root.add(k);
    const L = 9, tg = new T.BufferGeometry(), ta = new T.Float32BufferAttribute(new Float32Array((L + 1) * 6), 3), ti: number[] = []; for (let i = 0; i < L; i++) ti.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); tg.setAttribute('position', ta); tg.setIndex(ti);
    const tail = new T.Mesh(tg, new T.MeshBasicMaterial({ color: new T.Color(K.tail).multiplyScalar(.82), side: T.DoubleSide })); tail.frustumCulled = false; k.add(tail); if (!n) tail.onBeforeRender = (_r, s, c) => { if (s === scene && (c as T.PerspectiveCamera).isPerspectiveCamera) lens.setFromMatrixPosition(c.matrixWorld); };
    return { K, k, ta, L, ph: n * 2.3 };
  });
  { const [x, , z] = D.at; const r = D.r * D.deep, off = D.r - r; for (const k of [-1, 0, 1]) round(x + k * off, z, r); }   // (round to his feet too: it was two boxes, and a push straight at their flat side stopped him dead (JB1); round a small round thing he walks on)
  // ── a number somebody set in the floor at the rim, long ago, and feet have nearly taken away ──
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; x.translate(64, 64); x.rotate(-.06); x.fillStyle = '#fff'; x.font = '700 92px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('14', 0, 4);
    x.globalCompositeOperation = 'destination-out'; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { x.globalAlpha = .25 + r() * .5; x.beginPath(); x.ellipse((r() - .5) * 128, (r() - .5) * 110, 2 + r() * 9, 1 + r() * 2.4, .3, 0, 7); x.fill(); }
    const M = COURT_MARK, m = new T.Mesh(new T.PlaneGeometry(M.size, M.size), new T.MeshLambertMaterial({ color: M.color, alphaMap: new T.CanvasTexture(c), transparent: true, opacity: M.seen, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); (m.material as T.MeshLambertMaterial).alphaMap!.colorSpace = T.NoColorSpace;
    m.rotation.set(-Math.PI / 2, 0, M.turn); m.position.set(M.at[0], M.at[1], M.at[2]); m.receiveShadow = true; m.name = 'court-14'; root.add(m); }
  for (let f = 0; f < N; f++) lay(f);
  const api = {
    root, get open() { return want.filter(Boolean).length; },
    /** n more things were said into being */
    opened(n = 1) { for (let i = 0; i < n * 2 && next < N; i++, next++) { want[next] = 1; at[next] = clock + .5 + i * .35; } },
    tick(dt: number) {
      clock += dt; let any = false;
      { const B = COURT_SEAT.reach, d = Math.hypot(Math.max(B[0] - lens.x, 0, lens.x - B[1]), Math.max(1.1 - lens.y, 0, lens.y - 2.1), Math.max(B[2] - lens.z, 0, lens.z - B[3])); low += ((d < 1.7 ? .1 : 1) - low) * Math.min(1, dt * 7); seat.scale.y = low; seat.position.y = 1.14 * (1 - low); }
      if ((look -= dt) < 0) { look = .5; const old = scene.getObjectByName('bare-bed'); if (old && old.visible) old.visible = false; const n = ((window as unknown as { __vlPlay?: { things?: unknown[] } }).__vlPlay?.things?.length) ?? 0; if (seen >= 0 && n > seen) api.opened(n - seen); seen = n; }
      for (let f = 0; f < N; f++) { if (want[f] > open[f] && clock > at[f]) open[f] = Math.min(1, open[f] + dt * .75); lay(f); any = true; }
      if (any) petals.instanceMatrix.needsUpdate = hearts.instanceMatrix.needsUpdate = true;
      for (const { K, k, ta, L, ph } of kites) {
        const t = clock + ph, tug = Math.pow(Math.max(0, Math.sin(t * .9)), 6);   // (now and then it pulls at nothing and falls back)
        k.position.set(K.at[0] + Math.sin(t * .53) * .16, K.at[1] + Math.sin(t * .81) * .11 + tug * .24, K.at[2] + Math.cos(t * .47) * .12);
        k.rotation.set(-.12 - tug * .35 + Math.sin(t * 1.3) * .06, K.turn + Math.sin(t * .37) * .28, Math.sin(t * .81 + 1) * .16);
        for (let i = 0; i <= L; i++) { const u = i / L, y = -.3 - u * 1.05, x = Math.sin(t * 2.4 - u * 5) * .13 * u, z = .2 - u * .35 + Math.cos(t * 1.9 - u * 4) * .1 * u, w = .035 + .02 * Math.sin(u * 14); ta.setXYZ(i * 2, x - w, y, z); ta.setXYZ(i * 2 + 1, x + w, y, z + .02); } ta.needsUpdate = true;
      }
    },
  };
  return api;
}
