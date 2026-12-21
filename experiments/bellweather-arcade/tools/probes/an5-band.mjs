// Task AN5 r2: what lies across Mira's face in the `give` shot: the lens, her parts, the dome; pictures with each hidden in turn.
//   bash tools/probes/an5-run.sh tools/probes/an5-band.mjs --viewport 1920x1080 --input touch --out quality/an5/r2/band --root <build>
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'AN5 band', outDefault: 'quality/an5/r2/band', tool: 'an5-band', lane: 'art' });
const { page } = h;
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&music=0&run=warden' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlRun, null, { timeout: 120000 });
const AT = +arg('at', '39.2');
await page.waitForFunction(at => (window.__vlRun?.t ?? 0) >= at, AT, { timeout: 120000 });
const info = await page.evaluate(() => {
  const D = window.__vlDebug, T = D.THREE, cam = D.camera; let mira = null, dome = null;
  D.scene.traverse(o => { if (o.name === 'Mira') mira = o; if (o.isMesh && o.renderOrder === 9 && o.geometry?.parameters?.radius > 1.4 && o.geometry?.parameters?.radius < 1.5) dome = o; });
  const parts = []; mira?.traverse(o => { if (o.isMesh || o.isSkinnedMesh) { const m = [].concat(o.material); parts.push({ name: o.name, vis: o.visible, type: o.type, mats: m.map(x => ({ name: x.name, type: x.type, transparent: x.transparent, opacity: x.opacity, side: x.side, alphaTest: x.alphaTest, blending: x.blending, depthWrite: x.depthWrite })), parent: o.parent?.name }); } });
  const head = new T.Vector3(); let hb = null; mira?.traverse(o => { if (o.isBone && /head/i.test(o.name) && !hb) hb = o; }); hb?.getWorldPosition(head);
  const domeC = dome ? dome.position.clone() : null;
  window.__an5 = { mira, dome };
  return { cam: { pos: cam.position.toArray().map(v => +v.toFixed(3)), near: cam.near, fov: cam.fov }, head: head.toArray().map(v => +v.toFixed(3)), headDist: +cam.position.distanceTo(head).toFixed(3),
    dome: dome ? { vis: dome.visible, c: domeC.toArray().map(v => +v.toFixed(3)), camToC: +cam.position.distanceTo(domeC).toFixed(3) } : null, parts, t: window.__vlRun.t, step: window.__vlRun.step };
});
console.log(JSON.stringify(info, null, 1).slice(0, 6000));
await page.screenshot({ path: `${h.OUT}/a-as-is.png` });
await page.evaluate(() => { if (window.__an5.dome) window.__an5.dome.visible = false; }); await page.waitForTimeout(120);
await page.screenshot({ path: `${h.OUT}/b-no-dome.png` });
const names = info.parts.map(p => p.name);
let i = 0;
for (const n of names) {
  await page.evaluate(n => { window.__an5.mira.traverse(o => { if ((o.isMesh || o.isSkinnedMesh) && o.name === n) o.visible = false; }); }, n); await page.waitForTimeout(120);
  await page.screenshot({ path: `${h.OUT}/c-${String(++i).padStart(2, '0')}-${n.replace(/[^\w.-]/g, '_')}.png` });
  await page.evaluate(n => { window.__an5.mira.traverse(o => { if ((o.isMesh || o.isSkinnedMesh) && o.name === n) o.visible = true; }); }, n);
}
writeFileSync(h.OUT + '/info.json', JSON.stringify(info, null, 1));
await h.finish();
