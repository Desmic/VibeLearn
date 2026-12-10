// Framing probe (task K2): how the follow camera frames Zip, and how walking past props feels, on fixed routes played
// the way a thumb plays them: the stick held and re-aimed every quarter second at the next point of the route, through
// the game's own camera and movement. Every 0.25 s of game time it records:
//   - head: a tall, thin thing (a pole, a lamp post, a trunk) crossing Zip's head box on screen, in front of him. Rays
//     from the lens to six points of his head (0.2 m either side of its middle); a hit before him is "slender" when rays to 0.6 m and 1.1 m above it end
//     at the same depth and rays 0.45 m to either side of it do not;
//   - body: the same over his body (six points from the knee to the chest);
//   - behind: a slender thing standing within 2.5 m behind his head (a pole "growing out of his head");
//   - npc: a person's outline (anyone that fades as a figure) covering more than 15% of the frame;
//   - hid (K4): the share of him a person hides as drawn (rays to 15 points of him; a person in front counts by how much
//     of it is drawn: its fade at draw time, stepped as the frame loop steps it), and who;
//   - zipX: where his chest sits across the frame (-1 left edge, 0 centre, +1 right edge);
//   - stuck: the push moved him under 30% of a free step (seconds held on geometry); a stop is a run of stuck samples
//     after moving; stops are counted per 100 m walked.
// Segments: town (through town to the skiff court), court (round the skiff court), isle (Blossom Isle's path), planters
// (walks that graze the town's planters, hedges and rails). Frames in a directed shot or a frozen story are left out.
// (K5) every sample also carries the view's yaw on the ground, the walk's bearing (what a push's "forward" means in the
// world: __vlDebug.camState.bearing) and the camera's own turns by cause (snapshot.camTurn). Per segment: how fast the
// view turns while the player only pushes (swing, deg/s: mean, p95, max, and degrees per minute of pushing), flips (the
// view turned more than 30 deg within one second of a push: "left" changed meaning), mismatch (seconds the push's forward
// is more than 25 deg off the screen's), and the camera's own turns by cause. New segments: attack (the kidnapping film,
// every 0.1 s: the lens as drawn, __vlLens: share of a 7 x 5 grid of screen rays meeting a surface within 0.45 m (near)
// or 1 m (slab), the lens inside a closed thing), arch (through the garden arch in the spark beat: the reveal), goalturn
// (the "Turn toward the goal" arrow from views facing away: goal on screen, Zip's back to the lens, then forward 3 s:
// metres gained on the way to the goal), taps (Blossom Isle: a tap on each notice board and one on the sea past the rim:
// how far the view turns, where Zip ends), aim (the rise/sink pair round Zip: a short push toward one, which the
// one button then offers).
// --shots N: N stills per segment, plus the first bad frames (contact sheet <out>/sheet-<segment>.png, python3 + PIL).
//   bash tools/build.sh && node tools/framing.mjs --input touch --viewport 844x390 [--only town,court] [--out /tmp/framing]
import { harness, arg } from './harness.mjs';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const h = await harness({ title: 'Framing probe', outDefault: '/tmp/framing', tool: 'framing', lane: 'feel' });
const { page } = h;
const SHOTS = +arg('shots', '6'), BAD = +arg('bad', '3'), STEP = .25, SPEED = 3.15, RAY = arg('ray', '') === '1';   // --ray 1: each sample carries the camera's own rays (a build's __vlDebug.camRay, for debugging)
const nearWalk = (x, z) => page.evaluate(([x, z]) => { for (let r = 0; r < 4; r += .1) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (window.__arcade.walkable(px, pz)) return [px, pz]; } return [x, z]; }, [x, z]);

// the in-page measure (installed once per page)
const install = () => page.evaluate(() => {
  const D = window.__vlDebug, A = window.__arcade, T = D.THREE, cam = D.camera, scene = D.scene;
  const zip = D.zipRig?.root ?? null, rc = new T.Raycaster(); rc.camera = cam;
  const isZip = o => { for (let q = o; q; q = q.parent) if (q === zip) return true; return false; };
  const keyOf = m => m.customProgramCacheKey?.() ?? '';
  const solid = hh => { const m = hh.object; if (!m.isMesh || isZip(m)) return false; for (let q = m; q; q = q.parent) if (!q.visible) return false;
    const mat = m.material; if (Array.isArray(mat)) return true; if (!mat || mat.visible === false || mat.isShaderMaterial || mat.blending === T.AdditiveBlending) return false;
    if ((mat.opacity ?? 1) < .5 && (mat.transparent || /vl-fade-dither/.test(keyOf(mat)))) return false;
    const nf = /\|near([\d.]+)-/.exec(keyOf(mat)); if (nf && hh.distance < +nf[1]) return false;
    // posts and trunks dither out near the sight line to him (canopy.ts clearSight): as the build itself does it (the line to
    // his chest; with sightModel 'chest+head' also the line to his head); under half kept is not seen
    if (/vl-sight-dither/.test(keyOf(mat)) && sightKeep(hh.point) < .5) return false;
    return true; };
  const sm = D.sightModel ?? 'chest', vv = new T.Vector3(), fc = new T.Vector3(), fh = new T.Vector3(), ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lineKeep = (v, f, w = 0) => { const a = Math.max(0, Math.min(1, v.dot(f) / Math.max(f.lengthSq(), 1e-4))); return a > .95 ? 1 : ss(.25 + w, .8 + w * .75, v.distanceTo(f.clone().multiplyScalar(a))); };
  const sightKeep = pt => { const p = A.snapshot().position; fc.set(p[0], p[1] + .9, p[2]).applyMatrix4(cam.matrixWorldInverse); fh.set(p[0], p[1] + top - .3, p[2]).applyMatrix4(cam.matrixWorldInverse); vv.copy(pt).applyMatrix4(cam.matrixWorldInverse);
    return ss(.5, 1.5, vv.length()) * Math.min(lineKeep(vv, fc), sm === 'chest+head' ? lineKeep(vv, fh, .2) : 1); };
  const C = new T.Vector3(), dir = new T.Vector3(), right = new T.Vector3();
  const first = (to, extra = .5) => { dir.subVectors(to, C); const L = dir.length(); rc.set(C, dir.divideScalar(L)); rc.near = .05; rc.far = L + extra; const hit = rc.intersectObjects(scene.children, true).find(solid); return { L, hit }; };
  const same = (pt, tol) => { const { L, hit } = first(pt, .6); return !!hit && Math.abs(hit.distance - L) < tol; };
  const tmp = new T.Vector3();
  const slender = q => same(tmp.copy(q).setY(q.y + .6), .35) && same(tmp.copy(q).setY(q.y + 1.1), .35)
    && !same(tmp.copy(q).addScaledVector(right, .45), .5) && !same(tmp.copy(q).addScaledVector(right, -.45), .5);
  const name = o => { const p = []; for (let q = o; q && p.length < 2; q = q.parent) if (q.name) p.push(q.name); return p.join('<') || o.type; };
  var top = 1.7; if (zip) { const b = new T.Box3().setFromObject(zip); top = b.max.y - zip.position.y; }
  const people = []; scene.traverse(o => { if (o.userData.fade?.dither || o.name === 'Townsperson' || o.name === 'Mira') if (!isZip(o)) people.push(o); });
  // (K4) the people as they stand now (story folk are placed later than install), the person a mesh belongs to, and how
  // much of a person is drawn (1: opaque; a fader under 0.985: its opacity, the share of its pixels kept)
  const gatherPeople = () => { const s = new Set(); scene.traverse(o => { if ((o.userData.fade?.dither || o.name === 'Townsperson' || o.name === 'Mira') && !isZip(o)) s.add(o); }); return s; };
  const personOf = (o, pp) => { for (let q = o; q; q = q.parent) { if (pp.has(q)) { for (let r = q; r; r = r.parent) if (!r.visible) return null; return q; } } return null; };
  const drawnShare = p => { const fd = (D.faders ?? []).find(f => f.root === p); return fd && fd.o < .985 ? fd.o : 1; };
  const corner = new T.Vector3(), P = new T.Vector3();
  // (K3) the geometry as it stands, whatever the camera fades: opaque meshes, not Zip, not people or anything that fades
  // as a figure, not leaf cards or glows. Used only for "is he in the open" (the same answer for every build)
  const fadeRoot = o => { for (let q = o; q; q = q.parent) if (q.userData?.fade || q.name === 'Townsperson' || q.name === 'Mira') return true; return false; };
  const raw = hh => { const m = hh.object; if (!m.isMesh || isZip(m) || fadeRoot(m)) return false; for (let q = m; q; q = q.parent) if (!q.visible) return false;
    const mat = m.material; if (Array.isArray(mat)) return true; if (!mat || mat.visible === false || mat.isShaderMaterial || mat.blending === T.AdditiveBlending || mat.alphaTest > 0 || mat.isSpriteMaterial || m.isSprite) return false; return true; };
  const rr = new T.Raycaster(), oo = new T.Vector3(), od = new T.Vector3(); rr.camera = cam;
  // walled: a tall surface behind him, where the lens would stand: horizontal rays back along the view's yaw from 1.0, 2.0, 2.6
  // and 3.2 m above his feet, each at 0.4 m left, centre and right; a height counts when two of its three rays hit within
  // 2 m; walled when three of the four heights count (a building wall: yes; a planter, a sign, an arch, a post: no)
  // (K5) the lens as drawn: rays through a 7 x 5 grid of the frame (near 0.45 m, slab 1 m; the first surface drawn, people
  // faded under half not counted) and six rays out from the lens (inside: four or more meet a surface from behind)
  const lr = new T.Raycaster(), ln = new T.Vector2(), lo = new T.Vector3(), lnn = new T.Vector3(); lr.camera = cam;
  window.__vlLens = () => { cam.updateMatrixWorld(); const pp = gatherPeople(); let n = 0, near = 0, slab = 0, minD = 9, what = null;
    const ok = hh => { const m = hh.object; if (!m.isMesh || m.isSprite || isZip(m)) return false; for (let q = m; q; q = q.parent) if (!q.visible) return false;
      const mat = m.material; if (!Array.isArray(mat)) { if (!mat || mat.visible === false || mat.isShaderMaterial || mat.isSpriteMaterial || mat.blending === T.AdditiveBlending) return false;
        if ((mat.opacity ?? 1) < .5 && (mat.transparent || mat.alphaHash || /vl-fade-dither/.test(keyOf(mat)))) return false;
        const nf = /\|near([\d.]+)-/.exec(keyOf(mat)); if (nf && hh.distance < +nf[1]) return false; }
      const p = personOf(m, pp); return !p || drawnShare(p) >= .5; };
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { ln.set(-.9 + 1.8 * i / 6, -.85 + 1.7 * j / 4); lr.setFromCamera(ln, cam); lr.near = 0; lr.far = 1.05; const hh = lr.intersectObjects(scene.children, true).find(ok); n++;
      if (hh) { if (hh.distance < .45) near++; slab++; if (hh.distance < minD) { minD = hh.distance; what = name(hh.object); } } }
    let back = 0; for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { lo.set(...d); lr.set(cam.position, lo); lr.near = 0; lr.far = 6; const hh = lr.intersectObjects(scene.children, true).find(ok);
      if (hh?.face) { lnn.copy(hh.face.normal).transformDirection(hh.object.matrixWorld); if (lnn.dot(lo) > .05) back++; } }
    return { near: +(near / n).toFixed(2), slab: +(slab / n).toFixed(2), inside: back >= 4, minD: +minD.toFixed(2), what };
  };
  // (K5b) how much of the shot's subject (Zip: 3 across x 4 up, hips to head) is hidden from the lens, as drawn: any
  // surface before the point (low props, people not faded out, posts as drawn); null when he is not in the frame
  window.__vlHidden = () => { cam.updateMatrixWorld(); C.copy(cam.position); right.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize(); const feet = new T.Vector3(...A.snapshot().position);
    zp.copy(feet).setY(feet.y + .9); const v = zp.clone().project(cam); if (v.z >= 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return null;
    let n = 0, hid = 0, by = null; for (const x of [-.2, 0, .2]) for (const y of [.55, .9, 1.25, top - .15]) { zp.copy(feet).addScaledVector(right, x); zp.y += y; n++; const { L, hit } = first(zp, 0); if (hit && hit.distance < L - .15) { hid++; by ??= name(hit.object); } }
    return { hidden: +(hid / n).toFixed(2), by }; };
  // (K5) the view's yaw on the ground (the game's convention: it looks along -sin, -cos) and the camera's own turns so far
  const vf = new T.Vector3();
  window.__vlTurn = sn => { cam.getWorldDirection(vf); const tc = {}; for (const [k, v] of Object.entries(sn.camTurn ?? {})) tc[k] = +v.toFixed(4); return { view: +Math.atan2(-vf.x, -vf.z).toFixed(4), tc }; };
  const walled = (feet, yaw) => { od.set(Math.sin(yaw), 0, Math.cos(yaw)); const sx = od.z, sz = -od.x; let heights = 0;
    for (const y of [1, 2, 2.6, 3.2]) { let n = 0; for (const o of [-.4, 0, .4]) { oo.set(feet.x + sx * o, feet.y + y, feet.z + sz * o); rr.set(oo, od); rr.near = 0; rr.far = 2; if (rr.intersectObjects(scene.children, true).find(raw)) n++; } if (n >= 2) heights++; }
    return heights >= 3; };
  const zp = new T.Vector3();
  // (K3) anything drawn and opaque between his head and the lens (the lens in or behind a wall), whatever the build thinks
  window.__vlRawBehind = () => { const p = A.snapshot().position; oo.set(p[0], p[1] + 1.5, p[2]); od.subVectors(cam.position, oo); const L = od.length(); rr.set(oo, od.divideScalar(L)); rr.near = .05; rr.far = L; const h = rr.intersectObjects(scene.children, true).find(raw); return h ? +(L - h.distance).toFixed(2) : null; };
  window.__vlFraming = () => {
    cam.updateMatrixWorld(); C.copy(cam.position); right.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
    const s = A.snapshot(), feet = new T.Vector3(...s.position), out = { head: null, body: null, behind: null, npc: 0, npcName: null, zipX: 0, zipY: 0, top };
    // (K3) the lens: how far from his head (1.5 m up), how much of him it sees (five points in frame and not behind
    // anything solid as drawn; a ghosted Zip, faded for a lens at his head, counts as not seen), his share of the screen,
    // and whether a tall wall stands behind him (the camera may come in there)
    out.lens = +C.distanceTo(zp.copy(feet).setY(feet.y + 1.5)).toFixed(2);
    { let seen = 0; const pts = [[0, .3], [0, .9], [0, top - .2], [-.22, 1.1], [.22, 1.1]];
      for (const [x, y] of pts) { zp.copy(feet).addScaledVector(right, x); zp.y += y; const v = zp.clone().project(cam); if (v.z >= 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue; const { L, hit } = first(zp, 0); if (!hit || hit.distance >= L - .12) seen++; }
      out.seen = +((s.zipFade ?? 1) < .5 ? 0 : seen / pts.length).toFixed(2); }
    { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const sx of [-.3, .3]) for (const y of [0, top]) { zp.copy(feet).addScaledVector(right, sx); zp.y += y; zp.applyMatrix4(cam.matrixWorldInverse); if (zp.z > -.05) { x0 = y0 = -1; x1 = y1 = 1; continue; } zp.applyMatrix4(cam.projectionMatrix); x0 = Math.min(x0, zp.x); x1 = Math.max(x1, zp.x); y0 = Math.min(y0, zp.y); y1 = Math.max(y1, zp.y); }
      out.share = +(Math.max(0, Math.min(x1, 1) - Math.max(x0, -1)) * Math.max(0, Math.min(y1, 1) - Math.max(y0, -1)) / 4).toFixed(3); }
    out.walled = walled(feet, s.view.yaw);
    const chest = feet.clone(); chest.y += .9; const pj = chest.clone().project(cam); out.zipX = +pj.x.toFixed(3); out.zipY = +pj.y.toFixed(3);
    const probe = (ys, xs, key) => { for (const y of ys) for (const x of xs) { const pt = feet.clone().addScaledVector(right, x); pt.y += y; const { L, hit } = first(pt, 2.5);
      if (hit && hit.distance < L - .1) { if (!out[key] && slender(hit.point)) out[key] = name(hit.object) + '@' + hit.distance.toFixed(1); continue; }
      if (key === 'head' && !out.behind) { const beyond = rc.intersectObjects(scene.children, true).find(hh => solid(hh) && hh.distance > L + .25 && hh.distance < L + 2.5); if (beyond && slender(beyond.point)) out.behind = name(beyond.object) + '@+' + (beyond.distance - L).toFixed(1); } } };
    probe([top - .45, top - .2], [-.2, 0, .2], 'head'); probe([.55, 1.05], [-.28, 0, .28], 'body');
    // people: their fade outline (as occluders.ts draws it), clipped to the frame
    for (const o of people) { let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis) continue;
      const f = o.userData.fade ?? { halfW: .4, y0: 0, y1: 1.9 }; o.getWorldPosition(P); if (P.distanceTo(C) > 25) continue;
      // (points of the outline in front of the lens only: a figure beside or behind the lens is not on screen)
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = 0;
      for (let i = 0; i <= 2; i++) for (let j = 0; j <= 4; j++) { corner.copy(P).addScaledVector(right, (i - 1) * f.halfW); corner.y += f.y0 + (f.y1 - f.y0) * j / 4; corner.applyMatrix4(cam.matrixWorldInverse); if (corner.z > -.2) continue; corner.applyMatrix4(cam.projectionMatrix); n++; x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y); }
      const cover = n < 2 ? 0 : Math.max(0, Math.min(x1, 1) - Math.max(x0, -1)) * Math.max(0, Math.min(y1, 1) - Math.max(y0, -1)) / 4;
      if (cover > out.npc) { out.npc = +cover.toFixed(3); out.npcName = o.name || 'person'; }
      // (K3) as drawn: a person the game has faded (occluders.ts, under half kept) covers nothing
      const fd = (D.faders ?? []).find(f => f.root === o); if ((fd ? fd.o : 1) >= .5 && cover > (out.npcVis ?? 0)) out.npcVis = +cover.toFixed(3); }
    // (K4) what of HIM a person hides, as drawn: rays from the lens to 15 points of him (3 across, 5 up, those in the
    // frame); a point whose first drawn surface is a person counts as hidden by the share of that person drawn (a figure
    // the game fades keeps o of its pixels, dithered or blended; not faded, or never made a fader: all of them). Anything
    // else in front (a wall, a post as drawn) is not a person's doing. The fades are stepped first (__vlDebug.fadeStep)
    { const pp = gatherPeople(); let n = 0, hid = 0, by = null, byV = 0; const who = new Map();
      for (const x of [-.22, 0, .22]) for (const y of [.3, .65, 1, 1.3, top - .2]) { zp.copy(feet).addScaledVector(right, x); zp.y += y; const v = zp.clone().project(cam); if (v.z >= 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue; n++;
        dir.subVectors(zp, C); const L = dir.length(); rc.set(C, dir.divideScalar(L)); rc.near = .05; rc.far = L - .12;
        const hit = rc.intersectObjects(scene.children, true).find(hh => personOf(hh.object, pp) || solid(hh)); const p = hit && personOf(hit.object, pp);
        if (p) { const k = drawnShare(p); hid += k; who.set(p, (who.get(p) ?? 0) + k); } }
      for (const [p, k] of who) if (k > byV) { byV = k; p.getWorldPosition(P); by = (p.name || 'person') + ' ' + P.x.toFixed(1) + ',' + P.z.toFixed(1) + ' o' + drawnShare(p).toFixed(2); }
      out.hid = n ? +(hid / n).toFixed(3) : 0; out.hidBy = by; }
    return out;
  };
  return { top: +top.toFixed(2), people: people.length };
});

const rows = {};
let cdp = null, held = false;
// (K3) a laptop player (--input keyboard) steers with WASD: the keys nearest the aim (eight ways), held
const KB = h.INPUT === 'keyboard'; let down = new Set();
const keysTo = async want => { for (const k of [...down]) if (!want.has(k)) { await page.keyboard.up(k); down.delete(k); } for (const k of want) if (!down.has(k)) { await page.keyboard.down(k); down.add(k); } };
const stickTo = async (sx, sy) => {   // hold the stick at (sx, sy) of its reach (screen terms: y down)
  if (KB) { const l = Math.hypot(sx, sy) || 1, w = new Set(); if (sy / l < -.38) w.add('KeyW'); if (sy / l > .38) w.add('KeyS'); if (sx / l > .38) w.add('KeyD'); if (sx / l < -.38) w.add('KeyA'); await keysTo(w); return; }
  cdp ??= await page.context().newCDPSession(page);
  const vs = page.viewportSize(), x0 = 92, y0 = vs.height - 118, pt = (x, y) => [{ x, y, id: 7, radiusX: 8, radiusY: 8, force: 1 }];
  if (!held) { await page.evaluate(() => { document.documentElement.dataset.input = 'touch'; }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) }); held = true; }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + sx * 70, y0 + sy * 70) });
};
const release = async () => { if (KB) { await keysTo(new Set()); return; } if (held) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); held = false; } };

// walk the points with the stick; every step measured
const walk = async (seg, pts, { leg = 30, step = STEP, clip = false } = {}) => {
  const R = rows[seg] ??= { samples: [], shots: [], gaveUp: 0 };
  let i = 0, stuckFor = 0, legT = 0, shotsTaken = R.shots.length, badShots = 0, first = true;
  while (i < pts.length) {
    // aim: the way to the point, turned into the thumb's terms (forward is away from the lens)
    const aim = await page.evaluate(([tx, tz]) => { const s = window.__arcade.snapshot(), p = s.position, c = s.camera, b = Math.atan2(c[0] - p[0], c[2] - p[2]);
      const wx = tx - p[0], wz = tz - p[2], l = Math.hypot(wx, wz) || 1, ux = wx / l, uz = wz / l;
      return { d: l, dx: ux * Math.cos(b) - uz * Math.sin(b), dz: ux * Math.sin(b) + uz * Math.cos(b) }; }, pts[i]);
    if (aim.d < .7) { i++; stuckFor = 0; legT = 0; continue; }
    await stickTo(aim.dx, aim.dz);
    const r = await page.evaluate(([s, ray, clip]) => { const a = window.__arcade.snapshot().position; window.__arcade.simulate(s); window.__vlDebug.fadeStep?.(s); const sn = window.__arcade.snapshot(), b = sn.position;
      return { live: document.documentElement.dataset.input !== 'touch' || !!document.querySelector('.stick-base.live'), moved: Math.hypot(b[0] - a[0], b[2] - a[2]), at: [+b[0].toFixed(2), +b[2].toFixed(2)], shot: sn.shot || !!window.__vlStory?.frozen, cam: window.__vlDebug.camState, f: { ...window.__vlFraming(), zipFade: sn.zipFade }, ray: ray ? window.__vlDebug.camRay?.() : undefined, ...window.__vlTurn(sn), lensClip: clip ? window.__vlLens() : undefined, hid: clip ? window.__vlHidden() : undefined }; }, [step, RAY, clip]);
    // (the thumb's touch can land on a prompt that opened over the stick: the push never reached the stick. Not a bump:
    //  touch again; such samples count as "lost", not stuck)
    if (!r.live) { await release(); R.lost = (R.lost ?? 0) + 1; legT += STEP; if (legT > leg) { R.gaveUp++; i++; legT = 0; } continue; }
    const stuck = r.moved < .3 * SPEED * step;
    R.samples.push({ ...r.f, moved: +r.moved.toFixed(3), stuck, shot: r.shot, at: r.at, dist: r.cam.dist, ...(r.ray ? { ray: r.ray } : {}), view: r.view, bearing: r.cam.bearing, tc: r.tc, dt: step, first, ...(r.lensClip ? { lensClip: r.lensClip, hidS: r.hid } : {}) });
    first = false; legT += step; stuckFor = stuck ? stuckFor + step : 0;
    const lc = r.lensClip, clipBad = !!lc && (lc.near >= .06 || lc.inside || lc.slab >= .25);
    const n = R.samples.length, close = !r.shot && !r.f.walled && r.f.lens < 2, hidBad = !r.shot && r.f.hid > .25, bad = clipBad || (!r.shot && (r.f.head || r.f.npc > .15 || close || hidBad));
    if ((n % (clip ? 25 : 12) === 6 && shotsTaken < SHOTS) || (bad && badShots < BAD)) { await release(); const f = await h.shot(`${seg}-${n}${r.f.head ? '-head' : ''}${r.f.npc > .15 ? '-npc' : ''}${close ? '-close' + r.f.lens : ''}${hidBad ? '-hid' + r.f.hid : ''}${clipBad ? '-clip' + lc.near + '-' + lc.slab : ''}`); R.shots.push({ f, n, x: r.f.zipX, head: r.f.head, npc: r.f.npc, at: lc ? `${r.at} near ${lc.near} slab ${lc.slab}${lc.inside ? ' INSIDE' : ''} ${lc.what ?? ''}` : r.at, lens: r.f.lens, seen: r.f.seen, walled: r.f.walled, hid: r.f.hid, hidBy: r.f.hidBy }); if (bad) badShots++; else shotsTaken++; }
    if (stuckFor >= 3 || legT > leg) { R.gaveUp++; i++; stuckFor = 0; legT = 0; }
  }
  await release();
};

// (K5) the view's own turning while the player only pushes (no look input in this probe): rates between consecutive
// samples of one walk (not across a pose, not in a shot), flips (more than 30 deg within a second), the push's forward
// against the screen's, and the camera's own turns by cause (degrees)
const swingOf = seg => {
  const A = rows[seg].samples; if (A.every(s => s.view === undefined)) return {};
  const ang = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * 180 / Math.PI;
  const rates = []; let flips = 0, flagged = false, mis = 0, pushT = 0, turned = 0; const by = {};
  for (let i = 0; i < A.length; i++) { const s = A[i]; if (s.shot || s.view === undefined) { flagged = false; continue; }
    if (s.bearing !== undefined && ang(s.bearing, s.view) > 25) mis += s.dt;
    const link = i > 0 && !s.first && !A[i - 1].shot && A[i - 1].view !== undefined;
    if (link) { const d = ang(s.view, A[i - 1].view); rates.push(d / s.dt); turned += d; pushT += s.dt; for (const k in s.tc ?? {}) by[k] = (by[k] ?? 0) + Math.max(0, s.tc[k] - (A[i - 1].tc?.[k] ?? s.tc[k])) * 180 / Math.PI; }
    else flagged = false;
    let j = i, t = 0; while (j > 0 && !A[j].first && !A[j - 1].shot && A[j - 1].view !== undefined && t < 1 - 1e-6) { t += A[j].dt; j--; }
    const f = j < i && ang(s.view, A[j].view) > 30; if (f && !flagged) flips++; flagged = f; }
  const so = [...rates].sort((a, b) => a - b), q = k => so.length ? +so[Math.min(so.length - 1, Math.floor(k * so.length))].toFixed(1) : 0;
  return { swingMean: so.length ? +(turned / pushT).toFixed(2) : 0, swingP95: q(.95), swingMax: q(1), swingDegPerMin: pushT ? +(turned / pushT * 60).toFixed(0) : 0, pushSecs: +pushT.toFixed(1),
    flips, flipsPerMin: pushT ? +(flips / pushT * 60).toFixed(2) : 0, mismatchSecs: +mis.toFixed(2), turnBy: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, +v.toFixed(1)])) };
};
const summary = seg => {
  const bench = rows[seg].bench; const S = rows[seg].samples.filter(s => !s.shot), n = S.length || 1, pc = k => +(100 * S.filter(k).length / n).toFixed(1);
  let stops = 0, was = false, metres = 0; for (const s of S) { metres += s.moved; if (s.stuck && !was) stops++; was = s.stuck; }
  const ax = S.map(s => Math.abs(s.zipX)).sort((a, b) => a - b);
  return { frames: S.length, skipped: rows[seg].samples.length - S.length, headPct: pc(s => s.head), bodyPct: pc(s => s.body), behindPct: pc(s => s.behind), npc15Pct: pc(s => s.npc > .15), npcMax: Math.max(0, ...S.map(s => s.npc)), npcVis15Pct: pc(s => (s.npcVis ?? 0) > .15), npcVisMax: Math.max(0, ...S.map(s => s.npcVis ?? 0)),
    stuckSecs: +(S.filter(s => s.stuck).length * STEP).toFixed(2), stops, metres: +metres.toFixed(1), stopsPer100m: +(100 * stops / Math.max(1, metres)).toFixed(2), gaveUp: rows[seg].gaveUp, lost: rows[seg].lost ?? 0,
    // (K3) the lens: seconds closer than 2 m to his head with no tall wall behind him (open), the longest such run, the
    // shortest distance in the open, and in all; seconds he is mostly out of sight (under 2 of his 5 points seen)
    ...(S[0]?.lens !== undefined ? (() => { const O = S.filter(s => !s.walled); let run = 0, longest = 0; for (const s of S) { run = !s.walled && s.lens < 2 ? run + STEP : 0; longest = Math.max(longest, run); }
      const md = a => { const b = [...a].sort((p, q) => p - q); return b.length ? b[Math.floor(b.length / 2)] : null; };
      return { openPct: pc(s => !s.walled), close2Secs: +(O.filter(s => s.lens < 2).length * STEP).toFixed(2), closeRunSecs: +longest.toFixed(2), close1Secs: +(O.filter(s => s.lens < 1.2).length * STEP).toFixed(2),
        minLensOpen: O.length ? Math.min(...O.map(s => s.lens)) : null, minLens: Math.min(...S.map(s => s.lens)), lensMedian: md(S.map(s => s.lens)),
        lostSecs: +(S.filter(s => s.seen < .4).length * STEP).toFixed(2), lostOpenSecs: +(O.filter(s => s.seen < .4).length * STEP).toFixed(2), seenMean: +(S.reduce((a, s) => a + s.seen, 0) / n).toFixed(2), shareMedian: md(S.map(s => s.share)),
        wallClose2Secs: +(S.filter(s => s.walled && s.lens < 2).length * STEP).toFixed(2) }; })() : {}),
    // (K4) him hidden by people, as drawn: mean share, seconds with over a quarter / half of him behind a person, the
    // worst frame, who; and his own fade (seconds he is ghosted, and ghosted with the lens further than 1.5 m)
    ...(S[0]?.hid !== undefined ? { hidMean: +(S.reduce((a, s) => a + (s.hid ?? 0), 0) / n).toFixed(3), hid25Secs: +(S.filter(s => s.hid > .25).length * STEP).toFixed(2), hid50Secs: +(S.filter(s => s.hid > .5).length * STEP).toFixed(2),
      hidMax: Math.max(0, ...S.map(s => s.hid ?? 0)), hidBy: [...new Set(S.filter(s => s.hid > .25).map(s => s.hidBy + ' @' + s.at.join(',')))].slice(0, 8),
      zipGhostSecs: +(S.filter(s => (s.zipFade ?? 1) < .985).length * STEP).toFixed(2), zipGhostFarSecs: +(S.filter(s => (s.zipFade ?? 1) < .985 && s.lens > 1.5).length * STEP).toFixed(2) } : {}),
    ...swingOf(seg),
    zipXmedian: +ax[Math.floor(ax.length / 2)]?.toFixed(2), thirdPct: pc(s => Math.abs(s.zipX) > .2 && Math.abs(s.zipX) < .45), centrePct: pc(s => Math.abs(s.zipX) <= .1),
    ...(bench ? { bench: { head: bench.head, body: bench.body, behind: bench.behind, zipX: bench.zipX } } : {}),
    heads: [...new Set(S.filter(s => s.head).map(s => s.head.split('@')[0]))].slice(0, 6), npcs: [...new Set(S.filter(s => s.npc > .15).map(s => s.npcName + ' ' + s.at.join(',')))].slice(0, 6) };
};
const sheet = seg => {
  const R = rows[seg]; if (!R?.shots.length) return;
  const py = `from PIL import Image, ImageDraw\nimport json,sys\nS=json.loads(sys.argv[1]);out=sys.argv[2]\nims=[Image.open(s['f']).convert('RGB') for s in S]\nw,h=ims[0].size;sc=0.5;W,H=int(w*sc),int(h*sc);cols=3;rows=(len(ims)+cols-1)//cols\nC=Image.new('RGB',(W*cols,(H+16)*rows),(20,30,40));d=ImageDraw.Draw(C)\nfor i,(im,s) in enumerate(zip(ims,S)):\n  x,y=(i%cols)*W,(i//cols)*(H+16);C.paste(im.resize((W,H)),(x,y+16));d.text((x+4,y+2),f"#{s['n']} x={s['x']} at {s['at']} {('HEAD '+str(s['head'])) if s['head'] else ''} {('NPC %.2f'%s['npc']) if s['npc']>.15 else ''} {('lens %.2f seen %.1f%s'%(s['lens'],s['seen'],' wall' if s.get('walled') else '')) if s.get('lens') is not None else ''} {('HID %.2f %s'%(s['hid'],s.get('hidBy') or '')) if (s.get('hid') or 0)>0 else ''}",fill=(255,255,255))\n  d.line([(x+W/3,y+16),(x+W/3,y+16+H)],fill=(255,80,80));d.line([(x+2*W/3,y+16),(x+2*W/3,y+16+H)],fill=(255,80,80))\nC.save(out)\n`;
  try { execFileSync('python3', ['-I', '-c', py, JSON.stringify(R.shots), `${h.OUT}/sheet-${seg}.png`]); } catch (e) { console.log('no sheet:', String(e).slice(0, 200)); }
};
const report = (seg, ok = true) => {
  const s = summary(seg); console.log(`FRAMING ${seg} ${JSON.stringify(s)}`); writeFileSync(`${h.OUT}/framing-${seg}.json`, JSON.stringify({ summary: s, samples: rows[seg].samples, shots: rows[seg].shots }, null, 0)); sheet(seg);
  h.check(`${seg}: walked the route (${s.metres} m, ${s.frames} frames)`, ok && s.frames > 10 && s.metres > 5, JSON.stringify(s), 'warn');
};

// the town: arrival, past the planters and the conservatory, to the skiff court (the camwalk legs, run as one walk)
await h.segment('town', async () => {
  await h.fresh('&title=0&capture=1&beat=skiff'); await page.evaluate(() => window.__arcade.simulate(3)); console.log('install', JSON.stringify(await install()));
  const legs = [[1, 7], [1, 4], [3.5, -6], [4.6, -9.6], [0, -9.5], [-4.5, -9.6], [-6.4, -9.8], [-6, -4], [-2, 1.5], [-6, 5], [1, 7], [6, 3], [6, -8], [6.2, -9.8], [2.4, -10.2]];
  const s = await nearWalk(...legs[0]); await h.pose(s[0], s[1], 0);
  for (const t0 of legs.slice(1)) { const t = await nearWalk(...t0); const plan = await page.evaluate(([x, z]) => window.__vlTestNav(x, z, .6), t); if (!plan.ok) { rows.town ??= { samples: [], shots: [], gaveUp: 0 }; rows.town.gaveUp++; continue; } await walk('town', plan.path); }
  report('town');
});
// (K3) the RTX walk: from the skiff beat's start, straight on through the bell frame (the town gate) into the skiff court,
// then forward-right, then forward-left, then on: held keys (W, W+D, W+A) on a laptop, the stick the same ways on a phone.
// The camera follows as the player leaves it (no re-aiming), so this is the walk as played, not a fixed line.
const holdWalk = async (seg, legs) => {
  const R = rows[seg] ??= { samples: [], shots: [], gaveUp: 0 }; let badShots = 0, shotsTaken = 0, first = true;
  for (const [dir, secs] of legs) {
    for (let t = 0; t < secs - 1e-6; t += STEP) {
      await stickTo(dir[0], dir[1]);
      const r = await page.evaluate(([s, ray]) => { const a = window.__arcade.snapshot().position; window.__arcade.simulate(s); window.__vlDebug.fadeStep?.(s); const sn = window.__arcade.snapshot(), b = sn.position;
        return { moved: Math.hypot(b[0] - a[0], b[2] - a[2]), at: [+b[0].toFixed(2), +b[2].toFixed(2)], shot: sn.shot || !!window.__vlStory?.frozen, cam: window.__vlDebug.camState, f: { ...window.__vlFraming(), zipFade: sn.zipFade }, ray: ray ? window.__vlDebug.camRay?.() : undefined, ...window.__vlTurn(sn) }; }, [STEP, RAY]);
      const stuck = r.moved < .3 * SPEED * STEP; R.samples.push({ ...r.f, moved: +r.moved.toFixed(3), stuck, shot: r.shot, at: r.at, dist: r.cam.dist, ...(r.ray ? { ray: r.ray } : {}), view: r.view, bearing: r.cam.bearing, tc: r.tc, dt: STEP, first }); first = false;
      const n = R.samples.length, close = !r.shot && !r.f.walled && r.f.lens < 2, hidBad = !r.shot && r.f.hid > .25, bad = !r.shot && (close || hidBad);
      if ((n % 6 === 3 && shotsTaken < SHOTS) || (bad && badShots < BAD)) { await release(); const f = await h.shot(`${seg}-${n}${close ? '-close' + r.f.lens : ''}${hidBad ? '-hid' + r.f.hid : ''}`); R.shots.push({ f, n, x: r.f.zipX, head: r.f.head, npc: r.f.npc, at: r.at, lens: r.f.lens, seen: r.f.seen, walled: r.f.walled, hid: r.f.hid, hidBy: r.f.hidBy }); if (bad) badShots++; else shotsTaken++; }
    }
  }
  await release();
};
const start = async () => { await h.fresh('&title=0&capture=1&beat=skiff'); await page.evaluate(() => window.__arcade.simulate(3)); console.log('install', JSON.stringify(await install())); };
await h.segment('gate', async () => {
  await start(); console.log('gate start', JSON.stringify(await page.evaluate(() => { const s = window.__arcade.snapshot(); return { at: s.position.map(v => +v.toFixed(2)), view: s.view }; })));
  await holdWalk('gate', [[[0, -1], 6], [[.7, -.7], 3], [[-.7, -.7], 3], [[0, -1], 3]]);
  report('gate');
});
// (K3) the same ground on fixed lines: under the bell frame, past the festival poster, round the court's planter and along
// the rail, across to the other planter (paths over the walk grid, so every build walks the same lines)
await h.segment('gatepath', async () => {
  await start();
  const pts = [[1.25, 4], [1.25, 1], [1.25, -2.1], [1.25, -5], [4, -6.1], [4.4, -7.6], [4.3, -9.3], [5.4, -10.95], [7.7, -10.6], [7.85, -9], [6.4, -7.3], [2, -7.6], [-3.8, -8.2], [-3.7, -9.8], [-5.6, -11.3], [-7.4, -9.6], [-6, -7.2], [1.25, -2.1], [1.25, 3]];
  const s = await nearWalk(...pts[0]); await h.pose(s[0], s[1], 0);
  for (const t of pts.slice(1)) { const p = await nearWalk(...t); const plan = await page.evaluate(([x, z]) => window.__vlTestNav(x, z, .5), p); if (plan.ok) await walk('gatepath', plan.path); else { rows.gatepath ??= { samples: [], shots: [], gaveUp: 0 }; rows.gatepath.gaveUp++; } }
  report('gatepath');
});
// (K4) walking past each bystander: for every person standing in the town's south half (z < 4: the gate and the skiff
// court; as the scene has them, whoever placed them), a walk southward (the way through town) that passes 0.8 m
// beside them, from 3 m before to 5 m past: the lens trails behind him across them, the case where a person comes
// between the lens and Zip. East of them where that is walkable, else west
await h.segment('folk', async () => {
  await start();
  const folk = await page.evaluate(() => { const D = window.__vlDebug, T = D.THREE, P = new T.Vector3(), out = [];
    D.scene.traverse(o => { if (!(o.userData.fade?.dither || o.name === 'Townsperson' || o.name === 'Mira')) return; for (let q = o; q; q = q.parent) if (!q.visible) return; o.getWorldPosition(P); if (P.z < 4 && Math.abs(P.x) < 9) out.push([+P.x.toFixed(2), +P.z.toFixed(2)]); });
    return out.sort((a, b) => b[1] - a[1] || a[0] - b[0]); });
  console.log('folk walks past', JSON.stringify(folk));
  for (const [x, z] of folk) {
    // (the walk's points are the nearest walkable to those lines, and the legs follow the walk grid: town folk stand by
    //  walls and rails, a straight line rarely clears)
    const side = await page.evaluate(([x, z]) => window.__arcade.walkable(x + .8, z) ? .8 : window.__arcade.walkable(x - .8, z) ? -.8 : .8, [x, z]);
    const a = await nearWalk(x + side, z + 3), m = await nearWalk(x + side, z), b = await nearWalk(x + side, z - 5);
    await h.pose(a[0], a[1], 0); await page.evaluate(() => window.__arcade.simulate(.5));
    for (const t of [m, b]) { const plan = await page.evaluate(([x, z]) => window.__vlTestNav(x, z, .5), t); if (plan.ok) await walk('folk', plan.path, { leg: 6 }); else { rows.folk ??= { samples: [], shots: [], gaveUp: 0 }; rows.folk.gaveUp++; } } }
  report('folk');
});
// the skiff court: round the pilot stone, the lamp, the planter and the rail
await h.segment('court', async () => {
  if (!rows.town) { await h.fresh('&title=0&capture=1&beat=skiff'); await page.evaluate(() => window.__arcade.simulate(3)); console.log('install', JSON.stringify(await install())); }
  // the bench view where a lamp pole ran through Zip's head on the RTX (27 Nov): the pilot mark, 0.6 m right, 3 m back
  { const f = await page.evaluate(() => { const m = window.__vlStory.bench.marks.pilot, x = m.x + .6, z = m.z + 3, y = Math.atan2(-(m.x - x), -(m.z - z)); window.__arcade.pose(x, z, y, .15, 6, y); window.__arcade.simulate(1.5); return window.__vlFraming(); });
    console.log('BENCH skiff-court', JSON.stringify(f)); rows.court ??= { samples: [], shots: [], gaveUp: 0 }; rows.court.bench = f; const sf = await h.shot('court-bench'); rows.court.shots.push({ f: sf, n: 0, x: f.zipX, head: f.head, npc: f.npc, at: ['bench'] }); }
  const ring = [[4.6, -8.6], [6.4, -9.6], [5.6, -11.2], [3.4, -11.4], [1.2, -10.8], [-.6, -9.6], [.8, -8.2], [3, -8.4], [4.6, -8.6], [2.4, -10.2]];
  const s = await nearWalk(...ring[0]); await h.pose(s[0], s[1], Math.PI);
  for (const t of ring.slice(1)) { const p = await nearWalk(...t); const plan = await page.evaluate(([x, z]) => window.__vlTestNav(x, z, .5), p); if (plan.ok) await walk('court', plan.path); else rows.court.gaveUp++; }
  report('court');
});
// grazing the planters, hedges and rails: straight pushes past each, as a thumb does (no path finding). The walks are
// made from the town's solids (round props: a line that overlaps Zip's reach by 0.15 m, and dead-on for small ones;
// long thin boxes: along the side, overlapping by 0.1 m) and kept in <out>/planter-walks.json; --walks <file> replays a
// saved set, so a before/after walks the same lines.
const makeWalks = () => page.evaluate(() => {
  const A = window.__arcade, D = window.__vlDebug, S = D.solidsNear(0, -1, 30), ZR = .34, ok = (x, z) => A.walkable(x, z), out = [];
  const inTown = (x, z) => x > -8.4 && x < 8.4 && z > -11.4 && z < 9.4;
  const add = (ax, az, bx, bz, why) => { if (inTown(ax, az) && inTown(bx, bz) && ok(ax, az) && ok(bx, bz)) out.push({ a: [+ax.toFixed(2), +az.toFixed(2)], b: [+bx.toFixed(2), +bz.toFixed(2)], why }); };
  const round = S.circles.filter(c => c.r >= .15 && c.r <= 1.6 && inTown(c.x, c.z)).sort((p, q) => p.z - q.z || p.x - q.x);
  for (const c of round) { const L = c.r + 2.4;
    for (const [ux, uz] of [[1, 0], [0, 1]]) { const off = c.r + ZR - .15, nx = -uz, nz = ux;
      for (const sd of [1, -1]) add(c.x + nx * off * sd - ux * L, c.z + nz * off * sd - uz * L, c.x + nx * off * sd + ux * L, c.z + nz * off * sd + uz * L, `graze r${c.r.toFixed(2)} at ${c.x.toFixed(1)},${c.z.toFixed(1)}`); }
    if (c.r <= .5) add(c.x + .1 - L, c.z, c.x + .1 + L, c.z, `dead-on r${c.r.toFixed(2)} at ${c.x.toFixed(1)},${c.z.toFixed(1)}`); }
  for (const b of S.boxes) { const w = b.maxX - b.minX, d = b.maxZ - b.minZ; if (Math.min(w, d) > 1.4 || Math.max(w, d) < 1.2) continue;
    if (w >= d) { for (const [z, sd] of [[b.minZ, -1], [b.maxZ, 1]]) add(b.minX - 1.5, z + sd * (ZR - .1), b.maxX + 1.5, z + sd * (ZR - .1), `along box ${b.minX.toFixed(1)}..${b.maxX.toFixed(1)} z ${z.toFixed(1)}`); }
    else { for (const [x, sd] of [[b.minX, -1], [b.maxX, 1]]) add(x + sd * (ZR - .1), b.minZ - 1.5, x + sd * (ZR - .1), b.maxZ + 1.5, `along box x ${x.toFixed(1)} ${b.minZ.toFixed(1)}..${b.maxZ.toFixed(1)}`); } }
  // a spread of at most 24, alternating directions
  const step = Math.max(1, out.length / 24), pick = []; for (let i = 0; i < out.length && pick.length < 24; i += step) { const w = out[Math.floor(i)]; pick.push(pick.length % 2 ? { ...w, a: w.b, b: w.a } : w); }
  return { all: out.length, walks: pick };
});
await h.segment('planters', async () => {
  if (!rows.town && !rows.court) { await h.fresh('&title=0&capture=1&beat=skiff'); await page.evaluate(() => window.__arcade.simulate(3)); console.log('install', JSON.stringify(await install())); }
  const file = arg('walks', ''); let W;
  if (file && existsSync(file)) W = JSON.parse(readFileSync(file, 'utf8')); else { W = await makeWalks(); writeFileSync(`${h.OUT}/planter-walks.json`, JSON.stringify(W, null, 1)); }
  console.log(`planter walks: ${W.walks.length} of ${W.all}`);
  for (const w of W.walks) { await h.pose(w.a[0], w.a[1], Math.atan2(-(w.b[0] - w.a[0]), -(w.b[1] - w.a[1]))); await walk('planters', [w.b], { leg: 8 }); }
  report('planters');
});
// (K3) real walls still bring the camera in: Zip faces away from a building wall with the lens toward it, then backs into
// it (the stick or S held 2.5 s, then 1 s at the wall). Every 0.1 s: the lens distance and whether the lens is behind a
// surface as seen from his head (lensBehind: the inside of a wall). Per spot: the lens at the start and at the wall, the
// largest change in one 0.1 s step (smooth: small), and the steps with the lens behind a surface (must be 0)
await h.segment('wall', async () => {
  if (!Object.keys(rows).length) await start();
  const spots = [[-3.4, -8.2], [-5.65, -7.4], [-1.2, -8.2], [1, -8.2], [6.9, -7.2], [-7.9, -7.6]], out = [];
  for (const sp of spots) { const p = await nearWalk(...sp); await h.pose(p[0], p[1], 0); await page.evaluate(() => window.__arcade.simulate(1));
    const L = [], behind = [], rawB = []; let wall = false;
    for (let t = 0; t < 3.5 - 1e-6; t += .1) { await stickTo(0, 1); const r = await page.evaluate(() => { window.__arcade.simulate(.1); const D = window.__vlDebug, p = window.__arcade.snapshot().position, c = D.camera.position; return { lens: +Math.hypot(c.x - p[0], c.y - p[1] - 1.5, c.z - p[2]).toFixed(2), behind: D.lensBehind(), raw: window.__vlRawBehind(), walled: window.__vlFraming().walled }; });
      L.push(r.lens); if (r.behind !== null) behind.push(+t.toFixed(1)); if (r.raw !== null) rawB.push(+t.toFixed(1)); wall ||= r.walled; }
    await release(); const f = await h.shot(`wall-${p.map(v => v.toFixed(1)).join(',')}`);
    let jump = 0; for (let i = 1; i < L.length; i++) jump = Math.max(jump, Math.abs(L[i] - L[i - 1]));
    const s = { at: p.map(v => +v.toFixed(2)), wall, start: L[0], end: L[L.length - 1], min: Math.min(...L), maxStep: +jump.toFixed(2), behind: behind.length, rawBehind: rawB.length, shot: f };
    console.log('WALL', JSON.stringify(s)); out.push(s); rows.wall ??= { samples: [], shots: [], gaveUp: 0 }; rows.wall.shots.push({ f, n: out.length, x: 0, head: null, npc: 0, at: s.at, lens: s.end, seen: 1, walled: wall }); }
  writeFileSync(`${h.OUT}/framing-wall.json`, JSON.stringify(out, null, 1)); sheet('wall');
  h.check('wall: the lens is never behind a surface', out.every(s => !s.behind && !s.rawBehind), JSON.stringify(out.map(s => [s.at, s.behind, s.rawBehind])), 'warn');
  delete rows.wall;
});
// Blossom Isle: from the landing along the path, past the boards and the gate, to the relay
await h.segment('isle', async () => {
  await h.fresh('&title=0&capture=1&beat=land'); await page.evaluate(() => window.__arcade.simulate(1));
  for (let i = 0; i < 60 && !(await page.locator('.story-card button', { hasText: 'OK' }).isVisible()); i++) await page.evaluate(() => window.__arcade.simulate(.5));
  await h.card('OK', 10000).catch(() => {}); await page.evaluate(() => window.__arcade.simulate(1)); console.log('install', JSON.stringify(await install()));
  const p0 = await h.player(); const path = [[2.3, 54.2], [-4.5, 51.8], [-2.4, 50.2], [4.6, 50.4], [5.4, 53], [0, 47.8], [0, 54]];   // the satchel, the four boards, the gate, back to the landing
  console.log('isle start', p0.map(v => +v.toFixed(1)));
  for (const t of path) { const p = await nearWalk(...t); const plan = await page.evaluate(([x, z]) => window.__vlTestNav(x, z, .6), p); if (plan.ok) await walk('isle', plan.path); else { rows.isle ??= { samples: [], shots: [], gaveUp: 0 }; rows.isle.gaveUp++; } }
  report('isle');
});
// ---- (K5) story shots, the goal arrow, taps, aim ----
const hidStats = L => { const H = L.filter(x => x.hid); return { hidFrames: H.length, hidden25: H.filter(x => x.hid.hidden > .25).length, hiddenMax: Math.max(0, ...H.map(x => x.hid.hidden)), hiddenMean: H.length ? +(H.reduce((a, x) => a + x.hid.hidden, 0) / H.length).toFixed(3) : 0, hidBy: [...new Set(H.filter(x => x.hid.hidden > .25).map(x => x.hid.by))].slice(0, 6) }; };
const lensStats = L => { const F = L.filter(x => x.lens), worst = k => F.reduce((a, x) => (x.lens[k] > (a?.lens[k] ?? -1) ? x : a), null);
  return { frames: F.length, clipFrames: F.filter(x => x.lens.near >= .06 || x.lens.inside).length, slabFrames: F.filter(x => x.lens.slab >= .25).length, insideFrames: F.filter(x => x.lens.inside).length,
    nearMax: worst('near')?.lens.near ?? 0, slabMax: worst('slab')?.lens.slab ?? 0, worstNear: worst('near') ? { t: worst('near').t, cut: worst('near').cut, ...worst('near').lens } : null, worstSlab: worst('slab') ? { t: worst('slab').t, cut: worst('slab').cut, ...worst('slab').lens } : null,
    bad: [...new Set(F.filter(x => x.lens.near >= .06 || x.lens.inside || x.lens.slab >= .25).map(x => `cut ${x.cut} ${x.lens.what}`))].slice(0, 8), ...hidStats(L) }; };
const putSheet = (seg, extra) => { const s = { ...extra }; console.log(`FRAMING ${seg} ${JSON.stringify(s)}`); writeFileSync(`${h.OUT}/framing-${seg}.json`, JSON.stringify({ summary: s, rows: rows[seg].lensRows ?? rows[seg].turns ?? rows[seg].trials ?? rows[seg].taps ?? [] }, null, 0)); sheet(seg); return s; };
// the kidnapping: the attack film from its start, 0.1 s steps on a held clock (the shield cast taken when offered)
await h.segment('attack', async () => {
  await h.fresh('&title=0&capture=1&beat=attack'); await page.evaluate(() => window.__arcade.simulate(.2)); console.log('install', JSON.stringify(await install()));
  const R = rows.attack = { samples: [], shots: [], gaveUp: 0, lensRows: [] }; let started = false, after = 0, bad = 0;
  await page.evaluate(() => window.__arcade.hold(true));
  for (let t = 0; t < 60 && after < 1.5; t += .1) {
    const r = await page.evaluate(() => { if (document.querySelector('.context-act:not([hidden])')) window.__vlGuide.actNow?.(); window.__arcade.simulate(.1); window.__vlDebug.fadeStep?.(.1); const sn = window.__arcade.snapshot(), d = window.__vlStory.debug;
      return { shot: sn.shot, cut: d.cut, beat: d.beat, lens: sn.shot ? window.__vlLens() : null, hid: sn.shot ? window.__vlHidden() : null, cam: sn.camera.map(v => +v.toFixed(2)) }; });
    if (r.shot) started = true; else if (started) after += .1;
    R.lensRows.push({ t: +t.toFixed(1), ...r });
    const isBad = r.lens && (r.lens.near >= .06 || r.lens.inside || r.lens.slab >= .25 || (r.hid?.hidden ?? 0) > .25), n = R.lensRows.length;
    if (r.shot && (n % 15 === 5 || (isBad && bad < 8))) { const f = await h.shot(`attack-${n}${isBad ? '-clip' : ''}`); if (isBad) bad++; R.shots.push({ f, n, x: 0, head: null, npc: 0, at: `t ${t.toFixed(1)} cut ${(+r.cut).toFixed(1)} near ${r.lens.near} slab ${r.lens.slab}${r.lens.inside ? ' INSIDE' : ''} hidden ${r.hid?.hidden ?? '-'} ${r.hid?.by ?? ''}` }); }
  }
  await page.evaluate(() => window.__arcade.hold(false));
  putSheet('attack', lensStats(R.lensRows.filter(x => x.shot)));
});
// the attack's last shot ("Zip, alone", from beside him) with Zip where a blind critic stood when its top third was a
// beige slab (29 Nov, after the shield's knockback: 1.83, -9.87) and round it: the film run to its last shot, then Zip
// placed at each spot (the shot frames from him), the lens measured and shot
await h.segment('attack6', async () => {
  await h.fresh('&title=0&capture=1&beat=attack'); await page.evaluate(() => window.__arcade.simulate(.2)); console.log('install', JSON.stringify(await install()));
  const R = rows.attack6 = { samples: [], shots: [], gaveUp: 0, lensRows: [] };
  await page.evaluate(() => window.__arcade.hold(true));
  for (let t = 0; t < 60; t += .25) { const c = await page.evaluate(() => { if (document.querySelector('.context-act:not([hidden])')) window.__vlGuide.actNow?.(); window.__arcade.simulate(.25); return window.__vlStory.debug.cut; }); if (c >= 11.3 || c < 0) break; }
  for (const [x, z] of [[1.83, -9.87], [2.4, -10.05], [1.2, -9.6], [3.0, -10.4], [1.5, -10.6], [2.2, -9.2]]) {
    const r = await page.evaluate(([x, z]) => { const y = window.__vlDebug.zipRig.root.rotation.y; window.__arcade.pose(x, z, window.__arcade.snapshot().view.yaw, .2, 6, y); window.__arcade.simulate(.4); window.__vlDebug.fadeStep?.(.4); const sn = window.__arcade.snapshot();
      return { shot: sn.shot, cut: window.__vlStory.debug.cut, lens: sn.shot ? window.__vlLens() : null, hid: sn.shot ? window.__vlHidden() : null, cam: sn.camera.map(v => +v.toFixed(2)) }; }, [x, z]);
    R.lensRows.push({ t: `${x},${z}`, ...r }); console.log('ATTACK6', JSON.stringify(R.lensRows[R.lensRows.length - 1]));
    const f = await h.shot(`attack6-${x},${z}`); R.shots.push({ f, n: R.lensRows.length, x: 0, head: null, npc: 0, at: `zip ${x},${z} cut ${r.cut} ${r.lens ? `near ${r.lens.near} slab ${r.lens.slab} HIDDEN ${r.hid?.hidden ?? '-'} ${r.hid?.by ?? ''}` : 'no shot'}` });
  }
  await page.evaluate(() => window.__arcade.hold(false));
  putSheet('attack6', lensStats(R.lensRows.filter(x => x.shot)));
});
// (K5b) a directed run of shots sampled every 0.25 s on a held clock while it is a shot: lens and hidden share, stills
const shotRun = async (seg, secs, label) => { const R = rows[seg] ??= { samples: [], shots: [], gaveUp: 0, lensRows: [] }; let started = false, after = 0, bad = 0;
  await page.evaluate(() => window.__arcade.hold(true));
  for (let t = 0; t < secs && after < 1.5; t += .25) {
    const r = await page.evaluate(() => { window.__arcade.simulate(.25); window.__vlDebug.fadeStep?.(.25); const sn = window.__arcade.snapshot(); return { shot: sn.shot, cut: window.__vlStory.debug.cut, lens: sn.shot ? window.__vlLens() : null, hid: sn.shot ? window.__vlHidden() : null, cam: sn.camera.map(v => +v.toFixed(2)) }; });
    if (r.shot) started = true; else if (started) after += .25;
    R.lensRows.push({ t: +t.toFixed(2), ...r }); const n = R.lensRows.length, isBad = (r.hid?.hidden ?? 0) > .25;
    if (r.shot && (n % 12 === 3 || (isBad && bad < 6))) { if (isBad) bad++; const f = await h.shot(`${seg}-${n}${isBad ? '-hid' : ''}`); R.shots.push({ f, n, x: 0, head: null, npc: 0, at: `${label} t ${t.toFixed(2)} near ${r.lens?.near} slab ${r.lens?.slab} HIDDEN ${r.hid?.hidden ?? '- (off frame)'} ${r.hid?.by ?? ''}` }); }
  }
  await page.evaluate(() => window.__arcade.hold(false)); };
// the demo's ending (beat chime-done: walk to the lantern; it plays by itself)
await h.segment('ending', async () => {
  await h.fresh('&title=0&capture=1&beat=chime-done'); await page.evaluate(() => window.__arcade.simulate(3)); console.log('install', JSON.stringify(await install()));
  // (as flowcheck's chime segment: the lantern calls, then Zip is placed by it, which starts the ending)
  for (let i = 0; i < 60 && !(await page.evaluate(() => !!window.__vlEnding?.calling)); i++) { for (const b of await page.locator('.story-card button').all()) await b.click().catch(() => {}); await page.evaluate(() => window.__arcade.simulate(.5)); }
  const lant = await page.evaluate(() => window.__vlEnding.lantern); await page.evaluate(([x, z]) => window.__arcade.pose(x, z, 0, .2, 6, 0), [lant[0] + 1.2, lant[2] + .6]);
  for (let i = 0; i < 40 && (await page.evaluate(() => window.__vlEnding?.t ?? -1)) < 0; i++) await page.evaluate(() => window.__arcade.simulate(.25));
  console.log('ending started', await page.evaluate(() => window.__vlEnding?.t));
  await shotRun('ending', 40, 'ending'); putSheet('ending', lensStats(rows.ending.lensRows.filter(x => x.shot)));
});
// boarding the skiff for the flight to Blossom Isle (beat isle: the flight starts at once), its first seconds
await h.segment('board', async () => {
  await h.fresh('&title=0&capture=1&beat=isle'); await page.evaluate(() => window.__arcade.simulate(.2)); console.log('install', JSON.stringify(await install()));
  await shotRun('board', 8, 'flight'); putSheet('board', lensStats(rows.board.lensRows.filter(x => x.shot)));
});
// (K5b) the keyboard town stuck spot (4.25,-3.31): one key (or a pair) held 2 s from beside it, the view looking north
// (-z) as the walker had it: where Zip goes, how far, and whether he stops dead
await h.segment('wallhold', async () => {
  await start(); const out = [];
  for (const keys of [['KeyW'], ['KeyD'], ['KeyW', 'KeyD'], ['KeyA'], ['KeyW', 'KeyA']]) {
    const p = await nearWalk(3.7, -3.0); await h.pose(p[0], p[1], 0); await page.evaluate(() => window.__arcade.simulate(.3));
    const a = await h.player(); for (const k of keys) await page.keyboard.down(k);
    const path = []; for (let t = 0; t < 2; t += .25) path.push(await page.evaluate(() => { window.__arcade.simulate(.25); const p = window.__arcade.snapshot().position; return [+p[0].toFixed(2), +p[2].toFixed(2)]; }));
    for (const k of keys) await page.keyboard.up(k);
    const moved = Math.hypot(path[path.length - 1][0] - a[0], path[path.length - 1][1] - a[2]), last = Math.hypot(path[7][0] - path[5][0], path[7][1] - path[5][1]);
    const row = { keys: keys.join('+'), from: [+a[0].toFixed(2), +a[2].toFixed(2)], to: path[path.length - 1], moved: +moved.toFixed(2), lastHalfSec: +last.toFixed(2), path }; console.log('WALLHOLD', JSON.stringify(row)); out.push(row);
  }
  writeFileSync(`${h.OUT}/framing-wallhold.json`, JSON.stringify(out, null, 1));
});
// the garden arch in the spark beat (the reveal), walked north through it with the stick, every 0.1 s
await h.segment('arch', async () => {
  await h.fresh('&title=0&capture=1&beat=spark'); await page.evaluate(() => window.__arcade.simulate(1)); console.log('install', JSON.stringify(await install()));
  const s0 = await nearWalk(1.25, -7.4); await h.pose(s0[0], s0[1], Math.PI);
  await walk('arch', [[1.25, -3.2], [1.25, -.5], [1.25, 2.5]], { step: .1, clip: true });
  const R = rows.arch; R.lensRows = R.samples.map((x, i) => ({ t: +(i * .1).toFixed(1), cut: 'follow', lens: x.lensClip, hid: x.hidS }));
  const rev = await page.evaluate(() => window.__vlReveal?.log ?? null);
  putSheet('arch', { reveal: rev, ...lensStats(R.lensRows), ...swingOf('arch'), minLens: Math.min(...R.samples.map(x => x.lens)) });
});
// the goal arrow: at each spot the view faces away from the goal (or has it off to the right) with Zip facing the lens;
// the arrow is tapped; 1.5 s later: is the goal on screen, how far off the view's middle, Zip's back to the lens? Then
// the stick held forward 3 s: metres gained on the walking way to the goal, and stuck at the end
const navLen = (x, z) => page.evaluate(([x, z]) => { const r = window.__vlTestNav(x, z, .8); if (!r?.ok) return null; const p = window.__arcade.snapshot().position; let L = 0, a = [p[0], p[2]]; for (const q of r.path) { L += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; } return +L.toFixed(2); }, [x, z]);
const goalTurns = async (seg, spots) => {
  const R = rows[seg] ??= { samples: [], shots: [], gaveUp: 0, turns: [] }; R.turns ??= [];
  for (const [x0, z0, side] of spots) {
    const p = await nearWalk(x0, z0);
    const g = await page.evaluate(() => { const b = window.__vlGuide.beaconAt; return b ? [b.x, b.z] : null; }); if (!g) { R.turns.push({ at: p, side, noGoal: true }); continue; }
    const dx = g[0] - p[0], dz = g[1] - p[1], yaw = side ? Math.atan2(-dz, dx) : Math.atan2(dx, dz);
    await page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .2, 6, y + Math.PI), [p[0], p[1], yaw]); await page.waitForTimeout(800); await page.evaluate(() => window.__arcade.simulate(.6));
    const edge = page.locator('.beacon-edge'); const shown = await edge.isVisible().catch(() => false);
    if (shown) { if (h.INPUT === 'touch') await edge.tap().catch(() => {}); else await edge.click().catch(() => {}); }
    await page.evaluate(() => window.__arcade.simulate(1.5));
    const m = await page.evaluate(() => { const D = window.__vlDebug, T = D.THREE, cam = D.camera, b = window.__vlGuide.beaconAt, z = window.__arcade.snapshot(), zr = D.zipRig?.root;
      if (!b) return null; const v = b.clone(); v.y = 1.2; v.project(cam); const fw = new T.Vector3(); cam.getWorldDirection(fw); const p = z.position;
      const view = Math.atan2(-fw.x, -fw.z), toGoal = Math.atan2(-(b.x - p[0]), -(b.z - p[2])), face = zr ? zr.rotation.y : NaN, ang = (a, c) => Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))) * 180 / Math.PI;
      return { on: v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .95, sx: +v.x.toFixed(2), sy: +v.y.toFixed(2), goalOff: +ang(view, toGoal).toFixed(0), zipBack: +ang(face, view).toFixed(0), goal: [+b.x.toFixed(1), +b.z.toFixed(1)] }; });
    const f = await h.shot(`${seg}-turn-${R.turns.length}`);
    const L0 = await navLen(g[0], g[1]), path = [];
    for (let t = 0; t < 3 - 1e-6; t += .25) { await stickTo(0, -1); path.push(await page.evaluate(() => { window.__arcade.simulate(.25); const p = window.__arcade.snapshot().position; return [+p[0].toFixed(2), +p[2].toFixed(2)]; })); }
    await release(); const L1 = await navLen(g[0], g[1]);
    const last = path[path.length - 1], back = path[path.length - 5] ?? path[0];
    const row = { at: p.map(v => +v.toFixed(2)), side, arrow: shown, ...m, gained: L0 !== null && L1 !== null ? +(L0 - L1).toFixed(2) : null, stuckEnd: Math.hypot(last[0] - back[0], last[1] - back[1]) < .4, end: last };
    console.log('TURN', JSON.stringify(row)); R.turns.push(row);
    R.shots.push({ f, n: R.turns.length, x: m?.sx ?? 0, head: null, npc: 0, at: `${row.at} side ${side} on ${m?.on} off ${m?.goalOff} back ${m?.zipBack} gained ${row.gained}` });
  }
};
await h.segment('goalturn', async () => {
  await h.fresh('&title=0&capture=1&beat=skiff'); await page.evaluate(() => window.__arcade.simulate(3)); console.log('install', JSON.stringify(await install()));
  await goalTurns('goalturn', [[2.5, -9.5, 0], [2.5, -9.5, 1], [4.2, -6.5, 0], [1.25, -1, 0], [-1, 4, 1]]);
  await h.fresh('&title=0&capture=1&beat=spark'); await page.evaluate(() => window.__arcade.simulate(2));
  await goalTurns('goalturn', [[1.8, -9.9, 0], [1.8, -9.9, 1], [4.5, -7.6, 0]]);
  await h.fresh('&title=0&capture=1&beat=gate-open'); await page.evaluate(() => window.__arcade.simulate(2));
  for (let i = 0; i < 8 && await page.locator('.story-card button').first().isVisible().catch(() => false); i++) { await page.locator('.story-card button').first().click().catch(() => {}); await page.evaluate(() => window.__arcade.simulate(.5)); }
  await goalTurns('goalturn', [[0, 45.2, 0], [0, 45.2, 1], [2.5, 49, 0]]);
  const T = rows.goalturn.turns.filter(x => !x.noGoal && x.on !== undefined);
  putSheet('goalturn', { turns: T.length, arrowShown: T.filter(x => x.arrow).length, goalOn: T.filter(x => x.on).length, zipBack60: T.filter(x => x.zipBack <= 60).length, goalOffMedian: T.map(x => x.goalOff).sort((a, b) => a - b)[Math.floor(T.length / 2)],
    gainedMean: +(T.reduce((a, x) => a + (x.gained ?? 0), 0) / Math.max(1, T.length)).toFixed(2), lostGround: T.filter(x => (x.gained ?? 0) < .5).length, stuckEnd: T.filter(x => x.stuckEnd).length });
});
// Blossom Isle: a tap on each notice board from 4.5 m (the view toward it), then one on the sea past the rim
await h.segment('taps', async () => {
  await h.fresh('&title=0&capture=1&beat=land'); await page.evaluate(() => window.__arcade.simulate(1));
  for (let i = 0; i < 60 && !(await page.locator('.story-card button', { hasText: 'OK' }).isVisible()); i++) await page.evaluate(() => window.__arcade.simulate(.5));
  await h.card('OK', 10000).catch(() => {}); await page.evaluate(() => window.__arcade.simulate(1)); console.log('install', JSON.stringify(await install()));
  const R = rows.taps = { samples: [], shots: [], gaveUp: 0, taps: [] };
  const boards = await page.evaluate(() => { const D = window.__vlDebug, out = []; D.scene.traverse(o => { const f = o.userData.fade; if (f && f.halfW === .5 && f.y1 === 1.7 && o.userData.noCameraBlock) { const p = o.getWorldPosition(new D.THREE.Vector3()); out.push([+p.x.toFixed(2), +p.z.toFixed(2)]); } }); return out; });
  console.log('boards', JSON.stringify(boards));
  const tapOne = async (label, from, yaw, target) => {
    await page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .2, 6, y), [from[0], from[1], yaw]); await page.waitForTimeout(800); await page.evaluate(() => window.__arcade.simulate(.5));
    const px = await page.evaluate(([x, y, z]) => { const D = window.__vlDebug, v = new D.THREE.Vector3(x, y, z).project(D.camera); return [Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight)]; }, target);
    const v0 = await page.evaluate(() => window.__vlTurn(window.__arcade.snapshot()).view);
    if (h.INPUT === 'touch') await page.touchscreen.tap(px[0], px[1]); else await page.mouse.click(px[0], px[1]);
    let turned = 0, prev = v0; const pts = [];
    for (let t = 0; t < 6 - 1e-6; t += .25) { const r = await page.evaluate(() => { window.__arcade.simulate(.25); const sn = window.__arcade.snapshot(); return { v: window.__vlTurn(sn).view, p: sn.position }; }); turned += Math.abs(Math.atan2(Math.sin(r.v - prev), Math.cos(r.v - prev))); prev = r.v; pts.push([+r.p[0].toFixed(2), +r.p[2].toFixed(2)]); }
    const end = pts[pts.length - 1], moved = Math.hypot(end[0] - from[0], end[1] - from[1]);
    const edgeNear = await page.evaluate(([x, z]) => { let n = 0; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; if (!window.__arcade.walkable(x + Math.sin(a) * .6, z + Math.cos(a) * .6)) n++; } return n; }, end);
    const f = await h.shot(`taps-${label}`);
    const row = { label, from, px, turnDeg: +(turned * 180 / Math.PI).toFixed(1), moved: +moved.toFixed(2), end, endToTarget: +Math.hypot(end[0] - target[0], end[1] - target[2]).toFixed(2), edgeNear };
    console.log('TAP', JSON.stringify(row)); R.taps.push(row); R.shots.push({ f, n: R.taps.length, x: 0, head: null, npc: 0, at: `${label} turned ${row.turnDeg} moved ${row.moved} to target ${row.endToTarget} edge ${edgeNear}/8` });
    return row; };
  for (const b of boards) { const cx = 0, cz = 50, L = Math.hypot(cx - b[0], cz - b[1]) || 1; const from = await nearWalk(b[0] + (cx - b[0]) / L * 4.5, b[1] + (cz - b[1]) / L * 4.5); await tapOne(`board ${b}`, from, Math.atan2(-(b[0] - from[0]), -(b[1] - from[1])), [b[0], 1.1, b[1]]); }
  { const from = await nearWalk(7.2, 50); await tapOne('sea', from, -Math.PI / 2, [from[0] + 14, -1.5, from[1]]); }
  const B = R.taps.filter(x => x.label.startsWith('board')), sea = R.taps.find(x => x.label === 'sea');
  putSheet('taps', { boards: B.length, turnMaxDeg: Math.max(0, ...B.map(x => x.turnDeg)), turnMeanDeg: +(B.reduce((a, x) => a + x.turnDeg, 0) / Math.max(1, B.length)).toFixed(1), atBoard: B.filter(x => x.endToTarget < 1.6).length, atEdge: B.filter(x => x.edgeNear >= 2 && x.endToTarget >= 1.6).length, seaMoved: sea?.moved, seaTurn: sea?.turnDeg, seaEdge: sea?.edgeNear });
});
// the rise/sink pair (beat skiff): both words gathered round Zip; from three spots and two camera turns, a short push
// (0.3 s) toward one of them: which word does the one button offer? (want: the one pushed toward; faced: the one nearer
// his facing)
await h.segment('aim', async () => {
  await start(); const R = rows.aim = { samples: [], shots: [], gaveUp: 0, trials: [] }, words = ['rise', 'sink'];
  const p0 = await nearWalk(-4.4, -8.9); await h.pose(p0[0], p0[1], 0);
  for (let i = 0; i < 40; i++) { const w = await page.evaluate(() => window.__vlStory.debug.wordsAt); if (words.every(x => w.some(y => y.word === x && y.landed))) break; await page.evaluate(() => window.__arcade.simulate(.5)); }
  await page.evaluate(() => window.__arcade.hold(true));
  for (const sp of [[-4.4, -8.9], [-2, -7.6], [.6, -9.4]]) for (const cy of [0, .7]) for (const want of words) {
    const p = await nearWalk(...sp); await page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .2, 6, y), [p[0], p[1], cy]); await page.evaluate(() => window.__arcade.simulate(2.5));
    const aim = await page.evaluate(w => { const s = window.__arcade.snapshot(), p = s.position, c = s.camera, b = Math.atan2(c[0] - p[0], c[2] - p[2]), q = window.__vlStory.debug.wordsAt.find(x => x.word === w); if (!q) return null;
      const wx = q.at[0] - p[0], wz = q.at[2] - p[2], l = Math.hypot(wx, wz) || 1, ux = wx / l, uz = wz / l; return { dx: ux * Math.cos(b) - uz * Math.sin(b), dz: ux * Math.sin(b) + uz * Math.cos(b) }; }, want);
    if (!aim) { R.trials.push({ sp, cy, want, missing: true }); continue; }
    await stickTo(aim.dx, aim.dz); await page.evaluate(() => window.__arcade.simulate(.3)); await release(); await page.evaluate(() => window.__arcade.simulate(.4));
    const r = await page.evaluate(() => { const D = window.__vlDebug, z = window.__arcade.snapshot().position, face = D.zipRig.root.rotation.y, el = document.querySelector('.context-act'), W = window.__vlStory.debug.wordsAt;
      const ang = q => { const a = Math.atan2(-(q.at[0] - z[0]), -(q.at[2] - z[2])); return Math.abs(Math.atan2(Math.sin(a - face), Math.cos(a - face))) * 180 / Math.PI; };
      const fs = W.filter(q => ['rise', 'sink'].includes(q.word)).map(q => ({ w: q.word, a: ang(q) })).sort((a, b) => a.a - b.a);
      return { got: el && !el.hidden ? (/“(.*?)”/.exec(el.textContent ?? '') ?? [])[1] ?? el.textContent : null, faced: fs[0]?.w, facedBy: fs.length > 1 ? +(fs[1].a - fs[0].a).toFixed(0) : null }; });
    const row = { sp, cy, want, ...r, ok: r.got === want, faceOk: r.got === r.faced }; console.log('AIM', JSON.stringify(row)); R.trials.push(row);
    const f = await h.shot(`aim-${R.trials.length}-${want}-got-${r.got}`); R.shots.push({ f, n: R.trials.length, x: 0, head: null, npc: 0, at: `want ${want} got ${r.got} faced ${r.faced} (${r.facedBy}) cam ${cy}` });
  }
  await page.evaluate(() => window.__arcade.hold(false));
  const T = R.trials.filter(x => !x.missing);
  putSheet('aim', { trials: T.length, wantOk: T.filter(x => x.ok).length, facedOk: T.filter(x => x.faceOk).length, offered: Object.fromEntries(words.map(w => [w, T.filter(x => x.got === w).length])), missing: R.trials.length - T.length });
});
const all = Object.fromEntries(Object.keys(rows).map(k => [k, summary(k)]));
writeFileSync(`${h.OUT}/framing.json`, JSON.stringify(all, null, 1));
await h.finish();
