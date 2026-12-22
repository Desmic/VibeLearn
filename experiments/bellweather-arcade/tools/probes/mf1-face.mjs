// Task MF1: Mira's face in her close-up ("He wants the new words." / "They're mine! Take me, and leave theirs."), live on the
// RTX. At each time of the run (--at, s) the clock is held for a moment: the scene's own shot is kept, then the same instant
// from a lens in front of her face, three-quarter on both sides and from the side (fov 13 at 2 m, clear of the near fade).
//   node tools/probes/mf1-face.mjs --root <build>/out --viewport 844x390 --input touch --live 1 --out <dir> [--at …]
//     [--views film,front,q,q2,side] [--run warden|''] [--mouth .8] (a forced jaw for the lens views) [--extra '&…']
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'MF1 face', outDefault: '../../_scratch_review/mf1/run', tool: 'mf1-face', lane: 'art' });
const { page } = h, AT = arg('at', '35.9,36.3,36.7,37.1,37.5,38.1,38.6,38.8,39.0,39.2,41.2,41.6').split(',').map(Number);
const VIEWS = arg('views', 'film,front,q,side').split(','), RUN = arg('run', 'warden');
page.on('console', m => { const t = m.text(); if (/error|Error|\[people\]/.test(t)) console.log('[page]', t.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&music=0' + (RUN === 'warden' ? '&run=warden' : '&film=0') + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlRun, null, { timeout: 120000 });
await page.keyboard.press('Shift');
await page.evaluate(async () => { try { await window.__vlAudio?.()?.ctx.resume(); } catch {} });
// --clock wall: --at in real seconds from here (the morning, where the run's clock stands)
const WALL = arg('clock', '') === 'wall'; if (WALL) await page.waitForTimeout(6000);
if (!WALL) await page.waitForFunction(at => window.__vlRun.t > at - 1.5, AT[0], { timeout: 180000, polling: 50 });
await page.evaluate(([at, views, wall]) => {
  const D = window.__vlDebug, T = D.THREE, A = window.__arcade; let mira = null; D.scene.traverse(o => { if (o.name === 'Mira' && o.userData.person) mira = o; });
  const p = mira.userData.person, R = window.__mf1 = { shots: [], rows: [], done: false }; const mesh = []; mira.traverse(o => { if (o.isSkinnedMesh && o.morphTargetInfluences) mesh.push(o); });
  const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const grab = (name) => { const c = document.createElement('canvas'); c.width = gl.width; c.height = gl.height; c.getContext('2d').drawImage(gl, 0, 0); R.shots.push({ name, c }); };
  const V = { front: 0, q: .75, q2: -.75, side: 1.5 };
  let k = 0; const w0 = performance.now(), clock = () => wall ? (performance.now() - w0) / 1000 : window.__vlRun.t;
  const f = () => {
    const t = clock(), m = mesh[0], inf = Object.fromEntries(Object.entries(m.morphTargetDictionary).map(([n, i]) => [n, +m.morphTargetInfluences[i].toFixed(3)]));
    R.rows.push({ t: +t.toFixed(3), step: window.__vlRun.step, inf });
    if (k < at.length && t >= at[k]) {
      const id = String(at[k].toFixed(1)).replace('.', '_'); A.hold(true);
      const cam = D.camera, was = cam.fov;
      for (const v of views) {
        if (v === 'film') { A.frame(null); grab('t' + id + '-film'); continue; }
        const e = p.eyesAt(new T.Vector3()), d = new T.Vector3(0, 0, -1).applyQuaternion(p.bones.Head.getWorldQuaternion(new T.Quaternion())); d.y *= .5; d.normalize().applyAxisAngle(new T.Vector3(0, 1, 0), V[v]);
        Object.defineProperty(cam, 'fov', { get: () => 13, set() {}, configurable: true }); cam.updateProjectionMatrix();
        const c = e.clone(); c.y -= .03; A.frame([c.x + d.x * 2, c.y + d.y * 2 + .03, c.z + d.z * 2], [c.x, c.y, c.z]); grab('t' + id + '-' + v);
        Object.defineProperty(cam, 'fov', { value: was, writable: true, configurable: true, enumerable: true }); cam.updateProjectionMatrix();
      }
      A.frame(null); A.hold(false); k++;
    }
    if (k >= at.length) { R.done = true; return; } requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}, [AT, VIEWS, WALL]);
await page.waitForFunction(() => window.__mf1.done, null, { timeout: 90000 });
const n = await page.evaluate(() => window.__mf1.shots.length);
for (let i = 0; i < n; i++) { const s = await page.evaluate(i => { const s = window.__mf1.shots[i]; return { n: s.name, d: s.c.toDataURL('image/jpeg', .95) }; }, i); writeFileSync(`${h.OUT}/${s.n}.jpg`, Buffer.from(s.d.split(',')[1], 'base64')); }
const rows = await page.evaluate(() => window.__mf1.rows); writeFileSync(h.OUT + '/rows.json', JSON.stringify(rows));
console.log('stills', n, 'frames', rows.length, 'page errors', h.errors.length, JSON.stringify(h.errors.slice(0, 6).map(e => e.msg)));
await h.finish();
