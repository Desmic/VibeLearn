// Framing probe (task K2): how the follow camera frames Zip, and how walking past props feels, on fixed routes played
// the way a thumb plays them: the stick held and re-aimed every quarter second at the next point of the route, through
// the game's own camera and movement. Every 0.25 s of game time it records:
//   - head: a tall, thin thing (a pole, a lamp post, a trunk) crossing Zip's head box on screen, in front of him. Rays
//     from the lens to six points of his head (0.2 m either side of its middle); a hit before him is "slender" when rays to 0.6 m and 1.1 m above it end
//     at the same depth and rays 0.45 m to either side of it do not;
//   - body: the same over his body (six points from the knee to the chest);
//   - behind: a slender thing standing within 2.5 m behind his head (a pole "growing out of his head");
//   - npc: a person's outline (anyone that fades as a figure) covering more than 15% of the frame;
//   - zipX: where his chest sits across the frame (-1 left edge, 0 centre, +1 right edge);
//   - stuck: the push moved him under 30% of a free step (seconds held on geometry); a stop is a run of stuck samples
//     after moving; stops are counted per 100 m walked.
// Segments: town (through town to the skiff court), court (round the skiff court), isle (Blossom Isle's path), planters
// (walks that graze the town's planters, hedges and rails). Frames in a directed shot or a frozen story are left out.
// --shots N: N stills per segment, plus the first bad frames (contact sheet <out>/sheet-<segment>.png, python3 + PIL).
//   bash tools/build.sh && node tools/framing.mjs --input touch --viewport 844x390 [--only town,court] [--out /tmp/framing]
import { harness, arg } from './harness.mjs';
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const h = await harness({ title: 'Framing probe', outDefault: '/tmp/framing', tool: 'framing', lane: 'feel' });
const { page } = h;
const SHOTS = +arg('shots', '6'), STEP = .25, SPEED = 3.15;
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
  const corner = new T.Vector3(), P = new T.Vector3();
  window.__vlFraming = () => {
    cam.updateMatrixWorld(); C.copy(cam.position); right.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
    const s = A.snapshot(), feet = new T.Vector3(...s.position), out = { head: null, body: null, behind: null, npc: 0, npcName: null, zipX: 0, zipY: 0, top };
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
      if (cover > out.npc) { out.npc = +cover.toFixed(3); out.npcName = o.name || 'person'; } }
    return out;
  };
  return { top: +top.toFixed(2), people: people.length };
});

const rows = {};
let cdp = null, held = false;
const stickTo = async (sx, sy) => {   // hold the stick at (sx, sy) of its reach (screen terms: y down)
  cdp ??= await page.context().newCDPSession(page);
  const vs = page.viewportSize(), x0 = 92, y0 = vs.height - 118, pt = (x, y) => [{ x, y, id: 7, radiusX: 8, radiusY: 8, force: 1 }];
  if (!held) { await page.evaluate(() => { document.documentElement.dataset.input = 'touch'; }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) }); held = true; }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + sx * 70, y0 + sy * 70) });
};
const release = async () => { if (held) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); held = false; } };

// walk the points with the stick; every step measured
const walk = async (seg, pts, { leg = 30 } = {}) => {
  const R = rows[seg] ??= { samples: [], shots: [], gaveUp: 0 };
  let i = 0, stuckFor = 0, legT = 0, shotsTaken = R.shots.length, badShots = 0;
  while (i < pts.length) {
    // aim: the way to the point, turned into the thumb's terms (forward is away from the lens)
    const aim = await page.evaluate(([tx, tz]) => { const s = window.__arcade.snapshot(), p = s.position, c = s.camera, b = Math.atan2(c[0] - p[0], c[2] - p[2]);
      const wx = tx - p[0], wz = tz - p[2], l = Math.hypot(wx, wz) || 1, ux = wx / l, uz = wz / l;
      return { d: l, dx: ux * Math.cos(b) - uz * Math.sin(b), dz: ux * Math.sin(b) + uz * Math.cos(b) }; }, pts[i]);
    if (aim.d < .7) { i++; stuckFor = 0; legT = 0; continue; }
    await stickTo(aim.dx, aim.dz);
    const r = await page.evaluate(s => { const a = window.__arcade.snapshot().position; window.__arcade.simulate(s); const sn = window.__arcade.snapshot(), b = sn.position;
      return { live: !!document.querySelector('.stick-base.live'), moved: Math.hypot(b[0] - a[0], b[2] - a[2]), at: [+b[0].toFixed(2), +b[2].toFixed(2)], shot: sn.shot || !!window.__vlStory?.frozen, cam: window.__vlDebug.camState, f: window.__vlFraming() }; }, STEP);
    // (the thumb's touch can land on a prompt that opened over the stick: the push never reached the stick. Not a bump:
    //  touch again; such samples count as "lost", not stuck)
    if (!r.live) { await release(); R.lost = (R.lost ?? 0) + 1; legT += STEP; if (legT > leg) { R.gaveUp++; i++; legT = 0; } continue; }
    const stuck = r.moved < .3 * SPEED * STEP;
    R.samples.push({ ...r.f, moved: +r.moved.toFixed(3), stuck, shot: r.shot, at: r.at, dist: r.cam.dist });
    legT += STEP; stuckFor = stuck ? stuckFor + STEP : 0;
    const n = R.samples.length, bad = !r.shot && (r.f.head || r.f.npc > .15);
    if ((n % 12 === 6 && shotsTaken < SHOTS) || (bad && badShots < 3)) { await release(); const f = await h.shot(`${seg}-${n}${r.f.head ? '-head' : ''}${r.f.npc > .15 ? '-npc' : ''}`); R.shots.push({ f, n, x: r.f.zipX, head: r.f.head, npc: r.f.npc, at: r.at }); if (bad) badShots++; else shotsTaken++; }
    if (stuckFor >= 3 || legT > leg) { R.gaveUp++; i++; stuckFor = 0; legT = 0; }
  }
  await release();
};

const summary = seg => {
  const bench = rows[seg].bench; const S = rows[seg].samples.filter(s => !s.shot), n = S.length || 1, pc = k => +(100 * S.filter(k).length / n).toFixed(1);
  let stops = 0, was = false, metres = 0; for (const s of S) { metres += s.moved; if (s.stuck && !was) stops++; was = s.stuck; }
  const ax = S.map(s => Math.abs(s.zipX)).sort((a, b) => a - b);
  return { frames: S.length, skipped: rows[seg].samples.length - S.length, headPct: pc(s => s.head), bodyPct: pc(s => s.body), behindPct: pc(s => s.behind), npc15Pct: pc(s => s.npc > .15), npcMax: Math.max(0, ...S.map(s => s.npc)),
    stuckSecs: +(S.filter(s => s.stuck).length * STEP).toFixed(2), stops, metres: +metres.toFixed(1), stopsPer100m: +(100 * stops / Math.max(1, metres)).toFixed(2), gaveUp: rows[seg].gaveUp, lost: rows[seg].lost ?? 0,
    zipXmedian: +ax[Math.floor(ax.length / 2)]?.toFixed(2), thirdPct: pc(s => Math.abs(s.zipX) > .2 && Math.abs(s.zipX) < .45), centrePct: pc(s => Math.abs(s.zipX) <= .1),
    ...(bench ? { bench: { head: bench.head, body: bench.body, behind: bench.behind, zipX: bench.zipX } } : {}),
    heads: [...new Set(S.filter(s => s.head).map(s => s.head.split('@')[0]))].slice(0, 6), npcs: [...new Set(S.filter(s => s.npc > .15).map(s => s.npcName + ' ' + s.at.join(',')))].slice(0, 6) };
};
const sheet = seg => {
  const R = rows[seg]; if (!R?.shots.length) return;
  const py = `from PIL import Image, ImageDraw\nimport json,sys\nS=json.loads(sys.argv[1]);out=sys.argv[2]\nims=[Image.open(s['f']).convert('RGB') for s in S]\nw,h=ims[0].size;sc=0.5;W,H=int(w*sc),int(h*sc);cols=3;rows=(len(ims)+cols-1)//cols\nC=Image.new('RGB',(W*cols,(H+16)*rows),(20,30,40));d=ImageDraw.Draw(C)\nfor i,(im,s) in enumerate(zip(ims,S)):\n  x,y=(i%cols)*W,(i//cols)*(H+16);C.paste(im.resize((W,H)),(x,y+16));d.text((x+4,y+2),f"#{s['n']} x={s['x']} at {s['at']} {('HEAD '+str(s['head'])) if s['head'] else ''} {('NPC %.2f'%s['npc']) if s['npc']>.15 else ''}",fill=(255,255,255))\n  d.line([(x+W/3,y+16),(x+W/3,y+16+H)],fill=(255,80,80));d.line([(x+2*W/3,y+16),(x+2*W/3,y+16+H)],fill=(255,80,80))\nC.save(out)\n`;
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
const all = Object.fromEntries(Object.keys(rows).map(k => [k, summary(k)]));
writeFileSync(`${h.OUT}/framing.json`, JSON.stringify(all, null, 1));
await h.finish();
