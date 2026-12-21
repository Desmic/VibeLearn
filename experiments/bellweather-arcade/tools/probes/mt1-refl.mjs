// Task MT1: can the old promenade's pool mirror be seen in the remade court? Stills with the mirror on and off at fixed spots
// (capture mode, 844x390), and where the pool's water stands against the court.
//   bash tools/probes/mt1-run.sh tools/probes/pf2look.mjs --viewport 844x390 --input touch --out <dir> --extra "&film=0" --script tools/probes/mt1-refl.mjs
export default async (h, page) => {
  await page.waitForTimeout(8000);
  const info = await page.evaluate(() => {
    const sc = window.__vlDebug.scene, T = window.__vlDebug.THREE; let water = null;
    sc.traverse(o => { if (o.isMesh && o.material?.uniforms?.uReflMatrix) water = o; });
    if (!water) return null;
    const path = []; let vis = true; for (let q = water; q; q = q.parent) { path.push((q.name || q.type) + (q.visible ? '' : '(hidden)')); if (!q.visible) vis = false; }
    window.__mt1Water = water;
    return { path, vis, at: water.getWorldPosition(new T.Vector3()).toArray().map(v => +v.toFixed(2)), hasRefl: water.material.uniforms.uHasRefl.value };
  });
  console.log('MT1 water', JSON.stringify(info));
  const snap = await page.evaluate(() => window.__arcade.snapshot()), P = snap.view.pitch, Z = snap.view.zoom;
  const spots = {
    first: () => page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, 0, p, z, 0), [P, Z]),
    e: () => page.evaluate(([p, z]) => window.__arcade.pose(0, -.5, -Math.PI / 2, p, z, -Math.PI / 2), [P, Z]),
    s: () => page.evaluate(([p, z]) => window.__arcade.pose(0, -.5, Math.PI, p, z, Math.PI), [P, Z]),
    lean: () => page.evaluate(() => window.__arcade.frame([6.0, 1.73, .8], [200, 22, -6])),
    water: () => page.evaluate(() => window.__arcade.frame([-6, 2.2, 1], [60, 14, -6])),
    high: () => page.evaluate(() => window.__arcade.frame([-14, 26, 30], [6, 4, -14])),
    pool: () => page.evaluate(() => window.__arcade.frame([2, 3, 4], [6.2, .4, 7.8])),
    poolhigh: () => page.evaluate(() => window.__arcade.frame([6.2, 12, 14], [6.2, .4, 7.8])),
  };
  for (const [n, f] of Object.entries(spots)) {
    await page.evaluate(() => window.__arcade.frame(null)); await f(); await page.waitForTimeout(300);
    const r = await page.evaluate(async () => {
      const R = window.__vlDebug.renderer, c = R.domElement, U = window.__mt1Water?.material.uniforms;
      const grab = () => { window.__arcade.draw(); window.__arcade.draw(); const x = document.createElement('canvas'); x.width = c.width; x.height = c.height; const g = x.getContext('2d'); g.drawImage(c, 0, 0); return g.getImageData(0, 0, x.width, x.height).data; };
      const a = grab(); const was = U.uHasRefl.value; U.uHasRefl.value = 0; const b = grab(); U.uHasRefl.value = was; const a2 = grab();
      let d = 0, dn = 0, n = 0; for (let i = 0; i < a.length; i += 4) { const q = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); if (q > 6) d++;
        const q2 = Math.abs(a[i] - a2[i]) + Math.abs(a[i + 1] - a2[i + 1]) + Math.abs(a[i + 2] - a2[i + 2]); if (q2 > 6) dn++; n++; }
      return { differ: d, noise: dn, of: n };
    });
    console.log('MT1 mirror', n, JSON.stringify(r));
    await page.screenshot({ path: `${h.OUT}/${n}.png` });
  }
};
