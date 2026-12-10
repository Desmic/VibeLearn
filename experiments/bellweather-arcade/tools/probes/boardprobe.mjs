// Task G3 probe: Blossom Isle's notice boards (runs 36–38: "hunting for the last notice board").
//   F. the flow bot: from the satchel, follows the goal's marker to each unread note and stands to read it;
//   N. a naive walker: looks around from where it stands (8 headings, the camera only) and walks to the nearest unread
//      board it can SEE (on screen, nothing in the way, under 18 m); if it sees none, it walks 4 m toward the most open
//      heading and looks again. Each look-around costs 2 s (a player turning the camera).
// For each: seconds (game time) and metres walked to read all four notes, and how many boards are in sight from the
// landing. Also: from the landing, which boards are visible at all.
//   bash tools/build.sh && node tools/probes/boardprobe.mjs --input touch [--root out] [--only flow,naive] [--out dir]
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Board probe', outDefault: '/tmp/boardprobe', tool: 'boardprobe', lane: 'feel' });
const { page, check } = h;
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const FORGET = arg('forget', '') === '1';   // a walker who does not remember which boards it read: it goes to a lit board if it sees one, else the nearest
const ONLY = arg('only', '') ? new Set(arg('only', '').split(',')) : null;
const goalNow = () => page.evaluate(() => { const b = window.__vlGuide.beaconAt; return { text: window.__vlGuide.goalText, at: b ? [+b.x.toFixed(2), +b.z.toFixed(2)] : null }; });
const NOTES = { mira: [-4.5, 51], poster: [-2.4, 49.2], warden: [4.6, 49.6], keeper: [5.4, 52.2] };   // (the isle's entities, world space)
const unread = async () => { const t = (await goalNow()).text ?? ''; const m = /\((\d) of 4/.exec(t); return m ? +m[1] : /Read the notes/.test(t) ? 4 : 0; };
const setup = async () => {
  await h.fresh('&title=0&capture=1&beat=land'); await sim(1);
  for (let i = 0; i < 60 && !(await page.locator('.story-card button', { hasText: 'OK' }).isVisible()); i++) await sim(.5);
  await h.card('OK', 10000).catch(() => {}); await sim(1);
  await page.evaluate(() => window.__arcade.pose(2.3, 52.6, 0, .2, 6, 0)); await sim(.3); await h.act('satchel').catch(() => {}); await sim(.5); await h.card('Got it', 8000).catch(() => {}); await sim(.5);
};
// which unread boards are in sight from here, looking each of 8 ways (the camera turns; Zip stays)
const sight = async (only = null) => page.evaluate(async ([NOTES, only]) => {
  const T = await import('three'); const d = window.__vlDebug, cam = d.camera, scene = d.scene, ray = new T.Raycaster();
  const p = window.__arcade.snapshot().position, seen = new Map();
  const shown = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  for (let k = 0; k < 8; k++) {
    const yaw = k / 8 * Math.PI * 2; window.__arcade.pose(p[0], p[2], yaw, .2, 6, yaw); window.__arcade.simulate(.8); cam.updateMatrixWorld();
    for (const [id, [x, z]] of Object.entries(NOTES)) {
      if (only && !only.includes(id)) continue;
      // a board is made out up to 8 m away on a phone; a lit board (a shaft of light over it) from 25 m, by the shaft
      let lit = false; const wp = new T.Vector3(); scene.traverse(o => { if (lit || !o.isMesh || o.geometry?.type !== 'CylinderGeometry' || !shown(o)) return; o.getWorldPosition(wp); if (Math.hypot(wp.x - x, wp.z - z) < .3 && Math.abs(wp.y - 1.85) < .3) lit = true; });
      for (const [y, far] of lit ? [[1.2, 8], [3.6, 25]] : [[1.2, 8]]) {
      const at = new T.Vector3(x, y, z), q = at.clone().project(cam); if (q.z > 1 || Math.abs(q.x) > .95 || Math.abs(q.y) > .95) continue;
      const dist = cam.position.distanceTo(at), fromZip = Math.hypot(x - p[0], z - p[2]); if (fromZip > far) continue;
      ray.set(cam.position, at.clone().sub(cam.position).normalize()); ray.far = dist; ray.camera = cam;
      const hit = ray.intersectObject(scene, true).find(h => shown(h.object) && h.distance > .3 && !h.object.isSprite && !(h.object.material?.transparent && h.object.material.opacity < .5));
      if (!hit || hit.distance > dist - .7) { const was = seen.get(id); if (!was || fromZip < was.dist) seen.set(id, { id, dist: +fromZip.toFixed(1), yaw: +yaw.toFixed(2), by: y > 2 ? 'light' : 'board', lit }); }
      }
    }
  }
  window.__bpLit = [];
  return [...seen.values()];
}, [NOTES, only]);
const readHere = async () => { for (let s = 0; s < 3; s += .25) await sim(.25); };
const results = {};
if (!ONLY || ONLY.has('flow')) {
  h.state.current = 'flow'; await setup();
  await page.evaluate(() => window.__arcade.pose(2.3, 52.6, 0, .15, 6, 0)); await sim(.3); await h.shot('from-satchel');
  const fromLanding = await sight(); console.log('in sight from the satchel:', JSON.stringify(fromLanding));
  results.sightFromSatchel = fromLanding.length;
  let secs = 0, metres = 0; const order = [];
  for (let i = 0; i < 6 && (await unread()) > 0; i++) {
    const g = await goalNow(); if (!g.at) break;
    const r = await h.walkTo(g.at, { near: 1.3 }); secs += r.secs ?? 0; metres += r.dist ?? 0;
    await readHere(); secs += 3; order.push(g.at.join(',')); await sim(.6); await h.shot('read-' + i);
  }
  results.flow = { secs: +secs.toFixed(1), metres: +metres.toFixed(1), left: await unread(), order };
  console.log('FLOW', JSON.stringify(results.flow));
  check('flow bot reads all four notes', results.flow.left === 0, JSON.stringify(results.flow));
}
if (!ONLY || ONLY.has('naive')) {
  h.state.current = 'naive'; await setup();
  let secs = 0, metres = 0, looks = 0, wander = 0; const trail = [];
  const read = new Set(); let lastId = null;
  for (let i = 0; i < 20 && (await unread()) > 0; i++) {
    const left = Object.keys(NOTES).filter(id => !read.has(id));
    let vis = (await sight(FORGET ? null : left)).sort((a, b) => a.dist - b.dist); looks++; secs += 2;
    if (FORGET) { const lit = vis.filter(v => v.lit); vis = lit.length ? lit : vis.filter(v => v.id !== lastId); }
    if (vis.length) {
      const b = vis[0]; lastId = b.id; trail.push('see ' + b.id + ' ' + b.dist + 'm' + (b.lit ? ' (lit)' : ''));
      const r = await h.walkTo(NOTES[b.id], { near: 1.3 }); secs += r.secs ?? 0; metres += r.dist ?? 0; await readHere(); secs += 3; read.add(b.id);
    } else {
      // nothing in sight: 4 m toward the most open heading (the walkable cell farthest along it)
      const p = await page.evaluate(() => window.__arcade.snapshot().position);
      const to = await page.evaluate(([x, z, k]) => { let best = null; for (let j = 0; j < 8; j++) { const a = (j + k) / 8 * Math.PI * 2, tx = x + Math.sin(a) * 4, tz = z + Math.cos(a) * 4; if (window.__arcade.walkable(tx, tz)) { best = [tx, tz]; break; } } return best; }, [p[0], p[2], wander++ * 3]);
      trail.push('none in sight: wander'); if (!to) break;
      const r = await h.walkTo(to, { near: .8 }); secs += r.secs ?? 0; metres += r.dist ?? 0;
    }
  }
  results.naive = { secs: +secs.toFixed(1), metres: +metres.toFixed(1), looks, left: await unread(), trail };
  console.log('NAIVE', JSON.stringify(results.naive));
  check('naive walker reads all four notes', results.naive.left === 0, JSON.stringify(results.naive));
}
console.log('RESULTS', JSON.stringify(results));
await h.finish();
