// Task PL4 round 2: which object is the great red-sailed ship in the pool and seal frames (east of the way, x 6..40,
// z -20..-70): every mesh with a world box centre there and a size over 4 m, with its parents and material colour.
export default async (h, page) => {
  await page.evaluate(() => window.__arcade.simulate(2));
  const out = await page.evaluate(() => { const sc = window.__vlDebug.scene, V = window.__vlDebug.camera.position.constructor, r = [];
    sc.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); o.updateWorldMatrix(true, false);
      const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld), c = b.getCenter(new V()), s = b.getSize(new V());
      if (c.x > 5 && c.x < 45 && c.z < -18 && c.z > -75 && Math.max(s.x, s.y, s.z) > 4) { const p = []; for (let q = o; q && p.length < 6; q = q.parent) p.push(q.name || q.type); const m = Array.isArray(o.material) ? o.material[0] : o.material; r.push([p.join(' < '), c.toArray().map(v => +v.toFixed(1)).join(','), s.toArray().map(v => +v.toFixed(1)).join(','), m?.name, m?.color?.getHexString?.()].join(' | ')); } });
    sc.traverse(o => { if (!o.isInstancedMesh) return; const M = o.matrixWorld.constructor, m = new M(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); const w = new V().setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); if (w.x > 5 && w.x < 45 && w.z < -18 && w.z > -75) r.push('INST ' + o.name + ' ' + i + ' ' + w.toArray().map(v => +v.toFixed(1)).join(',')); } });
    return r; });
  for (const l of out) console.log('SHIP', l);
};
