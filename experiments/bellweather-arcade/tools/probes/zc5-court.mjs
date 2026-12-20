// Task ZC5 r2: Zip v4 on the morning court (pf2look script): the morning still at the play camera, then the seven
// expressions close with his face toward the sun (wonder also at three moments), the eyes, and the voice taken.
//   bash tools/probes/zc5-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --out quality/zc5/r2 --extra "&film=0" --script tools/probes/zc5-court.mjs
export default async (h, page, arg) => {
  const OUT = h.OUT, P = arg('prefix', 'v4'), wait = ms => page.waitForTimeout(ms);
  await page.waitForFunction(() => !!window.__vlCourtScene && !!window.__vlZipV3, null, { timeout: 90000 });
  await wait(12000);
  await page.addStyleTag({ content: '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.speech,.bark,.bubble,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}' });
  await page.evaluate(() => window.__arcade.pose(-1.0, 2.6, 0, .2, 4, 0)); await wait(2500);
  await page.screenshot({ path: `${OUT}/${P}-morning-play.png` });
  await page.evaluate(() => window.__arcade.pose(-1.0, 2.6, 2.6, .18, 3.4, 2.6 + Math.PI - .6)); await wait(1500);
  await page.screenshot({ path: `${OUT}/${P}-morning-3q.png` });
  const sun = await page.evaluate(() => { let L = null; window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight && !L) L = o; }); const a = L.getWorldPosition(L.position.clone()), b = L.target.getWorldPosition(L.position.clone()); const d = a.sub(b); return Math.atan2(-d.x, -d.z) + .5; });
  const face = async (name, dist = .62, ang = .25, bone = 'Head', dy = .1, full = false) => {
    await page.evaluate(([dist, ang, bone, dy]) => {
      const D = window.__vlDebug, r = D.zipRig, cam = D.camera, V = cam.position.constructor;
      r.root.updateMatrixWorld(true); const h = new V(); r.bones[bone].getWorldPosition(h); h.y += dy;
      const q = r.root.getWorldQuaternion(cam.quaternion.clone()); const f = new V(0, 0, -1).applyQuaternion(q); f.y = 0; f.normalize();
      const side = new V(f.z, 0, -f.x); const dir = f.clone().multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang)).normalize();
      cam.position.copy(h).addScaledVector(dir, dist); const fov = cam.fov; cam.fov = 30; cam.updateProjectionMatrix(); cam.lookAt(h);
      D.renderer.render(D.scene, cam); cam.fov = fov; cam.updateProjectionMatrix();
    }, [dist, ang, bone, dy]);
    await page.screenshot({ path: `${OUT}/${P}-${name}.png`, ...(full ? {} : { clip: { x: 272, y: 0, width: 300, height: 390 } }) });
  };
  await page.evaluate(f => { window.__arcade.pose(-1.0, 2.6, f + Math.PI, .14, 3.2, f); }, sun); await wait(1500);
  for (const n of ['neutral', 'delight', 'wonder', 'joke', 'effort', 'loss', 'resolve']) {
    await page.evaluate(n => { const z = window.__vlZipV3; z.act(null); z.look(null); z.express(n, .3); }, n);
    await wait(1300); await face('x-' + n);
    if (n === 'wonder') for (const t of [300, 700]) { await wait(t); await face('x-wonder-' + t); }
  }
  await page.evaluate(() => window.__vlZipV3.express(null, .3));
  await face('side', .8, -1.57); await face('side-r', .8, 1.57); await face('back', .9, 3.14);
  // the mouth on its own: open, ee, pucker, press, fv (held through the lip map's own weights)
  for (const [n, w] of [['open', { open: 1, wide: 0, round: 0, closed: 0, teeth: 0 }], ['ee', { open: .2, wide: 1, round: 0, closed: 0, teeth: .3 }], ['pucker', { open: .1, wide: 0, round: 1, closed: 0, teeth: 0 }], ['fv', { open: 0, wide: 0, round: 0, closed: 0, teeth: 1 }], ['press', { open: 0, wide: 0, round: 0, closed: 1, teeth: 0 }]]) {
    await page.evaluate(w => { const z = window.__vlZipV3; z.express('neutral', .1); z.mouth(w); }, w); await wait(700); await face('m-' + n, .45, .15, 'Head', .06);
  }
  await page.evaluate(() => window.__vlZipV3.mouth(null));
};
