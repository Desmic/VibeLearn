// Task SW2: what stands low on the court's ground without being ground a walker is kept off (named, with its box): meshes between .2 and
// 1.2 m high and under 4 m wide whose middle is walkable. Same launch as sw2-blocks.mjs.
export default async (h, page) => {
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlPlay && !!window.__vlDebug, null, { timeout: 120000 }); await page.waitForTimeout(25000);
  const L = await page.evaluate(() => { const D = window.__vlDebug, B = new D.THREE.Box3(), out = []; D.scene.traverse(o => { if (!o.isMesh || o.isSkinnedMesh) return; let v = o; while (v) { if (!v.visible) return; v = v.parent; } B.setFromObject(o); const s = B.max.clone().sub(B.min), c = B.max.clone().add(B.min).multiplyScalar(.5);
    if (Math.abs(c.x) > 9 || c.z < -6 || c.z > 8 || B.min.y > .6 || B.max.y < .3 || B.max.y > 1.6 || Math.max(s.x, s.z) > 4 || Math.max(s.x, s.z) < .3) return; const p = []; let q = o; while (q && p.length < 5) { p.push(q.name || q.type); q = q.parent; }
    out.push([p.join('<'), [c.x, c.z].map(v => +v.toFixed(2)), [s.x, s.y, s.z].map(v => +v.toFixed(2)), +B.max.y.toFixed(2), window.__arcade.walkable(c.x, c.z)]); }); return out; });
  for (const l of L) console.log(JSON.stringify(l));
};
