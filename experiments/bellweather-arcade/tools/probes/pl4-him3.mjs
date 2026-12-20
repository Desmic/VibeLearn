// Task PL4 round 2: what covers the Warden's mask in the question shot: raycast from the lens through the mask's spot on
// screen (ndc 0, .49 at 844x390, measured on the stills) and print every hit, nearest first, with its parents, whether it
// is drawn, and its material. (__vlRun.come is a test call: diagnosis only.)
export default async (h, page, arg) => {
  const sim = (s) => page.evaluate(s => window.__arcade.simulate(s), s);
  await sim(3);
  for (const s of ['a red kite', 'bigger', 'lantern', 'many']) { await page.evaluate(s => window.__vlPlay.say(s), s); await sim(2.5); }
  await page.evaluate(() => window.__vlRun.come());
  for (let i = 0; i < 40; i++) { await sim(.25); if (await page.evaluate(() => window.__vlRun.step === 'ask')) break; }
  await sim(.6);
  await page.screenshot({ path: 'quality/pl4/r2-him3-a.png' });
  const hits = await page.evaluate(() => {
    const sc = window.__vlDebug.scene, cam = window.__vlDebug.camera, V = cam.position.constructor; cam.updateMatrixWorld(); const out = [];
    const o0 = cam.position.clone(), dir = new V(0, .49, .5).unproject(cam).sub(o0).normalize();
    sc.traverse(o => {
      if (!(o.isMesh || o.isSprite || o.isPoints)) return; const g = o.geometry; if (!g) return;
      if (!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere; if (!bs) return;
      o.updateWorldMatrix(true, false); const c = bs.center.clone().applyMatrix4(o.matrixWorld), sx = new V().setFromMatrixScale(o.matrixWorld), r = bs.radius * Math.max(sx.x, sx.y, sx.z) * (o.isSprite ? .5 : 1);
      if (r > 400) return;
      const along = c.clone().sub(o0).dot(dir); if (along < 0 || along > 400) return;
      const off = c.clone().sub(o0).addScaledVector(dir, -along).length(); if (off > r) return;
      let shown = true; for (let q = o; q; q = q.parent) if (!q.visible) shown = false;
      const path = []; for (let q = o; q && path.length < 7; q = q.parent) path.push(q.name || q.type);
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      out.push([+along.toFixed(2), +r.toFixed(2), +off.toFixed(2), shown, o.type, path.join(' < '), m?.type, m?.name, m?.transparent, m?.opacity, m?.blending, m?.color?.getHexString?.(), o.renderOrder, m?.depthTest, m?.depthWrite, o.isInstancedMesh ? 'inst' : ''].join(' | '));
    });
    return out.sort((a, b) => parseFloat(a) - parseFloat(b));
  }).catch(e => ['EVAL ' + e.message]);
  for (const l of hits) if (/\| true \|/.test(l) && !/inst$/.test(l)) console.log('HIT', l);
  // instanced things: every instance whose spot on screen is near the mask's and nearer than him
  const inst = await page.evaluate(() => {
    const sc = window.__vlDebug.scene, cam = window.__vlDebug.camera, V = cam.position.constructor, M = cam.matrixWorld.constructor; const out = [];
    sc.traverse(o => { if (!o.isInstancedMesh) return; let shown = true; for (let q = o; q; q = q.parent) if (!q.visible) shown = false; if (!shown) return;
      o.updateWorldMatrix(true, false); const m = new M();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); const w = new V().setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); const d = cam.position.distanceTo(w); const p = w.clone().project(cam);
        if (p.z < 1 && Math.abs(p.x) < .35 && Math.abs(p.y - .49) < .35 && d < 60) out.push([o.name, i, +d.toFixed(1), +p.x.toFixed(2), +p.y.toFixed(2), w.toArray().map(v => +v.toFixed(1)).join(',')].join(' | ')); } });
    return out; });
  for (const l of inst) console.log('INST', l);
  await page.evaluate(() => window.__vlDebug.scene.traverse(o => { if (/festival canopy/.test(o.name)) o.visible = !o.visible; }));
  await sim(.05); await page.screenshot({ path: 'quality/pl4/r2-him3-nolife.png' });
};
