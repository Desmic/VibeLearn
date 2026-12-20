// Task ZC5: a diagnosis of v4's look in the game: the face close, as built, without normal maps, without colour maps, and
// with every material both-sided.
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Zip v4 diag', outDefault: '/tmp/zc5d', tool: 'zc5-diag', lane: 'art' });
const { page } = h; const OUT = arg('pics', '/tmp/zc5d');
await h.open('&title=0&capture=1' + arg('extra', ''));
await page.waitForTimeout(3000);
const face = async (name, ang = .25, dist = .62, bone = 'Head', dy = .1) => {
  await page.evaluate(([dist, ang, bone, dy]) => {
    const D = window.__vlDebug, r = D.zipRig, cam = D.camera, V = cam.position.constructor;
    r.root.updateMatrixWorld(true); const h = new V(); r.bones[bone].getWorldPosition(h); h.y += dy;
    const q = r.root.getWorldQuaternion(cam.quaternion.clone()); const f = new V(0, 0, -1).applyQuaternion(q); f.y = 0; f.normalize();
    const side = new V(f.z, 0, -f.x); const dir = f.clone().multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang)).normalize();
    cam.position.copy(h).addScaledVector(dir, dist); const fov = cam.fov; cam.fov = 30; cam.updateProjectionMatrix(); cam.lookAt(h);
    D.renderer.render(D.scene, cam); cam.fov = fov; cam.updateProjectionMatrix();
  }, [dist, ang, bone, dy]);
  await page.screenshot({ path: `${OUT}/${name}.png`, clip: { x: 222, y: 0, width: 400, height: 390 } });
};
const info = await page.evaluate(() => { const r = window.__vlDebug.zipRig; const o = [];
  r.root.traverse(m => { if (!m.isSkinnedMesh) return; const mt = m.material; const g = m.geometry;
    o.push({ n: m.name, mat: mt.type, map: !!mt.map, nmap: !!mt.normalMap, side: mt.side, attrs: Object.keys(g.attributes), morph: Object.keys(g.morphAttributes), mt: Object.keys(m.morphTargetDictionary ?? {}).length,
      inf: (m.morphTargetInfluences ?? []).map(x => +x.toFixed(2)).join(','), bb: (g.computeBoundingBox(), [g.boundingBox.min, g.boundingBox.max].map(v => [v.x, v.y, v.z].map(x => +x.toFixed(3)))) }); });
  const b = {}; for (const n of ['Head', 'EyeL', 'LidL', 'LidR', 'Jaw', 'Lock01']) { const x = r.bones[n]; b[n] = x ? [x.quaternion.x, x.quaternion.y, x.quaternion.z, x.quaternion.w].map(v => +v.toFixed(3)) : null; }
  return { o, b }; });
console.log(JSON.stringify(info, null, 0));
const sun = await page.evaluate(() => { let L = null; window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight && !L) L = o; }); const d = L.position.clone().sub(L.target.position); return Math.atan2(-d.x, -d.z) + .5; });
const at = await page.evaluate(() => window.__arcade.snapshot().position);
await page.evaluate(([x, z, f]) => { window.__arcade.pose(x, z, f + Math.PI, .14, 3.2, f); window.__arcade.simulate(1); }, [at[0], at[2], sun]);
const set = (what) => page.evaluate(w => { window.__vlDebug.zipRig.root.traverse(m => { if (!m.isSkinnedMesh || m.name !== 'ZipHead') return; const M = m.material;
  if (w === 'nomap') { M.map = null; } if (w === 'nonormal') { M.normalMap = null; } if (w === 'basic') { m.material = new M.constructor({ color: '#d0b090' }); }
  if (w === 'still') { window.__vlZipV3.wind([0, 0, 0]); } m.material.needsUpdate = true; }); }, what);
await face('f-asis', .2, .35, 'Head', .17);
const geo = (what) => page.evaluate(w => { window.__vlDebug.zipRig.root.traverse(m => { if (!m.isSkinnedMesh || m.name !== 'ZipHead') return; const g = m.geometry;
  const A = g.getAttribute(w); if (!A) return; let mn = 1e9, mx = -1e9, nan = 0; for (let i = 0; i < A.count; i++) { for (let k = 0; k < A.itemSize; k++) { const v = A.array[i * A.itemSize + k]; if (Number.isNaN(v)) nan++; mn = Math.min(mn, v); mx = Math.max(mx, v); } }
  console.log(w, A.itemSize, A.array.constructor.name, A.normalized, mn, mx, nan); A.array.fill(0); A.needsUpdate = true; }); }, what);
page.on('console', m => { if (/^(crownTip|patternField|patternMask)/.test(m.text())) console.log('ATTR', m.text()); });
await geo('crownTip'); await face('f-notip', .2, .35, 'Head', .17);
await geo('patternField'); await face('f-nofield', .2, .35, 'Head', .17);
await geo('patternMask'); await face('f-nomask', .2, .35, 'Head', .17);
await h.finish?.();
