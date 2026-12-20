// Task PL4: what stands between the lens and the Warden's mask in the question shot (diagnosis; __vlRun.come is a test call)
export default async (h, page) => {
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  await sim(3);
  for (const s of ['a red kite', 'bigger', 'lantern', 'many']) { await page.evaluate(s => window.__vlPlay.say(s), s); await sim(2.5); }
  await page.evaluate(() => window.__vlRun.come());
  for (let i = 0; i < 16; i++) {
    await sim(.5);
    const r = await page.evaluate(() => {
      const R = window.__vlRun; if (R.step !== 'ask') return { step: R.step };
      const sc = window.__vlDebug.scene, cam = window.__vlCam ?? null;
      const shot = window.__arcade.snapshot(); const c = shot.camera;
      // ray from the camera toward the Warden's mask (court's Warden root by name)
      let w = null; sc.traverse(x => { if (!w && /warden/i.test(x.name) && x.visible) w = x; });
      const T = window.__THREE ?? null;
      const hits = [];
      const p0 = c, target = [0.6, 7.0, 17.5];
      sc.traverse(x => { if (!x.isMesh && !x.isSprite && !x.isPoints) return; let v = true; for (let q = x; q; q = q.parent) if (!q.visible) { v = false; break; } if (!v) return;
        x.updateWorldMatrix(true, false); const e = x.matrixWorld.elements; const px = e[12], py = e[13], pz = e[14];
        // distance of its origin from the camera->mask segment, within 3 m of the lens
        const dx = target[0] - p0[0], dy = target[1] - p0[1], dz = target[2] - p0[2], L = Math.hypot(dx, dy, dz);
        const t = ((px - p0[0]) * dx + (py - p0[1]) * dy + (pz - p0[2]) * dz) / L; if (t < .2 || t > 4) return;
        const qx = p0[0] + dx / L * t, qy = p0[1] + dy / L * t, qz = p0[2] + dz / L * t, d = Math.hypot(px - qx, py - qy, pz - qz);
        if (d < 1.6) { const path = []; for (let q = x; q && path.length < 5; q = q.parent) path.push(q.name || q.type); hits.push({ t: +t.toFixed(2), d: +d.toFixed(2), path: path.join('<') }); } });
      return { step: R.step, cam: c, hits: hits.slice(0, 25) };
    });
    console.log(JSON.stringify(r));
    if (r.hits) {
      await page.screenshot({ path: 'quality/pl4/him-diag.png' });
      for (const n of ['play', 'dream-made', 'limits', 'court-scene', 'warden-court', 'court-kit', 'city']) {
        const ok = await page.evaluate(n => { const sc = window.__vlDebug.scene; const os = []; sc.traverse(x => { if (x.name === n || x.name.startsWith(n)) os.push(x); }); os.forEach(o => { o.userData.__v = o.visible; }); os.forEach(o => { o.visible = false; }); window.__hid = os; return os.length; }, n);
        await sim(.05); await page.screenshot({ path: `quality/pl4/him-diag-no-${n}.png` }); console.log('hid', n, ok);
        await page.evaluate(() => { for (const o of window.__hid) o.visible = o.userData.__v; });
      }
      break; }
  }
};
