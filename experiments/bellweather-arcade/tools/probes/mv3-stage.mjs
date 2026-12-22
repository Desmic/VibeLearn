// Task MV3 (from an5-stage.mjs and an5-scene.mjs): Mira's "They're mine!" in the court scene, the library version against the
// motion made from words (`mine=meshy`), at true speed on the RTX. Stills are taken inside the page, in the same frame the
// game drew it, at set times from the `give` step; every frame's bones are written down for tools/probes/mv3-measure.py.
//   VL_RTX_OFFLINE=1 VL_QUALITY=high VL_DRAW=always node tools/probes/mv3-stage.mjs --root <build>/out --viewport 844x390
//     --input touch --out <dir> [--mine meshy] [--cam film|fixed] [--at 0,1,2 …] [--extra '&…']
//   --cam fixed: one camera for both versions, in front of her and to Zip's side; film: the scene's own shots
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'MV3 mine', outDefault: '../../_scratch_review/mv3/run', tool: 'mv3-stage', lane: 'art' });
const { page } = h, CAM = arg('cam', 'fixed'), MINE = arg('mine', '');
const AT = arg('at', '0,1,2,2.5,3,3.5,4,4.5,5.5,6.5,7.9').split(',').map(Number), T0 = 38.4;
page.on('console', m => { const t = m.text(); if (/error|Error|\[clips\]|\[people\]/.test(t)) console.log('[page]', t.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&music=0&run=warden' + (MINE ? '&mine=' + MINE : '') + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlRun, null, { timeout: 120000 });
await page.keyboard.press('Shift');
await page.waitForFunction(() => window.__vlRun.t > 33, null, { timeout: 120000 });
const setup = await page.evaluate(([cam, at, T0]) => {
  const D = window.__vlDebug, T = D.THREE; let mira = null; D.scene.traverse(o => { if (o.name === 'Mira' && o.userData.person) mira = o; });
  const p = mira.userData.person, sk = []; mira.traverse(o => { if (o.isSkinnedMesh) sk.push(o); });
  const M = mira.position.clone(), bones = Object.entries(p.bones), R = window.__mv3 = { rows: [], shots: [], done: false, sk, mira };
  if (cam === 'fixed') {
    const c = D.camera; c.fov = 34; c.updateProjectionMatrix(); Object.defineProperty(c, 'fov', { get: () => 34, set() {}, configurable: true });
    window.__arcade.frame([M.x - 3.6, M.y + 1.35, M.z + 4.6], [M.x - .15, M.y + .82, M.z + 1.45]);
  }
  const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  let k = 0, last = performance.now();
  const warden = new T.Vector3(); let W = null; D.scene.traverse(o => { if (o.name === 'warden-court' && o.userData.figure) W = o.userData.figure; });
  const zip = () => window.__arcade.snapshot().position;
  const f = now => {
    const t = window.__vlRun.t - T0;
    if (t >= -1.5 && t <= 9.6) {
      R.rows.push({ t: +t.toFixed(3), ms: +(now - last).toFixed(1), root: [...mira.position.toArray(), mira.rotation.y].map(x => +x.toFixed(4)), shown: mira.visible, clip: p.acting.name, ct: +p.acting.t.toFixed(3), motion: p.playing.name,
        w: W ? W.head.getWorldPosition(warden).toArray().map(x => +x.toFixed(3)) : null, z: zip(), m: Object.fromEntries(bones.map(([n, b]) => [n, b.matrixWorld.elements.map(x => +x.toFixed(4))])) });
      if (k < at.length && t >= at[k] - .004) { const c = document.createElement('canvas'); c.width = gl.width; c.height = gl.height; c.getContext('2d').drawImage(gl, 0, 0); R.shots.push({ want: at[k], t: +t.toFixed(3), c }); k++; }
    }
    last = now; if (t > 9.6) { R.done = true; return; } requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
  return { mira: M.toArray(), yaw: mira.rotation.y, zip: zip(), canvas: [gl.width, gl.height], sk: sk.map(s => [s.name, s.geometry.attributes.position.count, s.skeleton.bones.length]) };
}, [CAM, AT, T0]);
console.log('setup', JSON.stringify(setup));
await page.waitForFunction(() => window.__mv3.done, null, { timeout: 60000 });
const n = await page.evaluate(() => window.__mv3.shots.length);
for (let i = 0; i < n; i++) {
  const s = await page.evaluate(i => { const s = window.__mv3.shots[i]; return { want: s.want, t: s.t, d: s.c.toDataURL('image/jpeg', .95) }; }, i);
  writeFileSync(`${h.OUT}/s${String(s.want.toFixed(1)).replace('.', '_')}.jpg`, Buffer.from(s.d.split(',')[1], 'base64')); console.log('still', s.want, 'taken at', s.t);
}
const rows = await page.evaluate(() => window.__mv3.rows);
// the places a foot stood, on walkable paving?
const walk = await page.evaluate(ps => ps.map(([x, z]) => window.__arcade.walkable(x, z)), rows.map(r => [r.root[0], r.root[2]]));
rows.forEach((r, i) => { r.walk = walk[i]; });
const skin = await page.evaluate(() => window.__mv3.sk.map(s => { const g = s.geometry, V = new window.__vlDebug.THREE.Vector3(), P = [], I = [], S = []; for (let i = 0; i < g.attributes.position.count; i++) { V.fromBufferAttribute(g.attributes.position, i); P.push(+V.x.toFixed(5), +V.y.toFixed(5), +V.z.toFixed(5)); for (let k = 0; k < 4; k++) { I.push(g.attributes.skinIndex.getComponent(i, k)); S.push(+g.attributes.skinWeight.getComponent(i, k).toFixed(4)); } }
  return { name: s.name, P, I, S, tri: g.index ? [...g.index.array] : null, bones: s.skeleton.bones.map(b => b.name), inv: s.skeleton.boneInverses.map(m => m.elements), bind: s.bindMatrix.elements }; }));
writeFileSync(h.OUT + '/rows.json', JSON.stringify({ setup, mine: MINE, cam: CAM, rows })); writeFileSync(h.OUT + '/skin.json', JSON.stringify(skin));
const ms = rows.map(r => r.ms).sort((a, b) => a - b); console.log('frames', rows.length, 'median ms', ms[ms.length >> 1], 'p90', ms[Math.floor(ms.length * .9)]);
console.log('page errors', h.errors.length, JSON.stringify(h.errors.slice(0, 6).map(e => e.msg)));
await h.finish();
