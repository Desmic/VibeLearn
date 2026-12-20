// Task PL4 round 2: what covers the Warden's mask in the question shot. In the frame of the 'ask' step, every visible mesh,
// sprite or points whose projected bounds cover the mask's screen spot and which is nearer the lens than the mask is listed;
// then each is hidden in turn (in a live frame) and the frame captured. (__vlRun.come is a test call: diagnosis only.)
export default async (h, page, arg) => {
  const live = !!arg('live', '');
  const sim = (s, o) => live ? page.waitForTimeout(s * 1000) : page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  await sim(3);
  for (const s of ['a red kite', 'bigger', 'lantern', 'many']) { await page.evaluate(s => window.__vlPlay.say(s), s); await sim(2.5); }
  await page.evaluate(() => window.__vlRun.come());
  for (let i = 0; i < 60; i++) { await sim(.25); if (await page.evaluate(() => window.__vlRun.step === 'ask')) break; }
  await sim(.3);
  await page.screenshot({ path: 'quality/pl4/r2-him-a.png' });
  console.log('DM', JSON.stringify(await page.evaluate(() => { const sc = window.__vlDebug.scene, cam = window.__vlDebug.camera; let d = null; sc.traverse(x => { if (!d && x.name === 'dream-made') d = x; });
    const V = cam.position.constructor; return { cam: cam.position.toArray().map(v => +v.toFixed(2)), kids: d ? d.children.map(c => { const w = new V(); c.getWorldPosition(w); const p = w.clone().project(cam); return [c.name || c.type, c.visible, w.toArray().map(v => +v.toFixed(2)), +p.x.toFixed(2), +p.y.toFixed(2)]; }) : null }; })));
  console.log('TOP', JSON.stringify(await page.evaluate(() => window.__vlDebug.scene.children.map((c, i) => i + ':' + (c.name || c.type) + ':' + c.visible + ':' + c.children.length))));
  // live: hide whole groups one at a time and capture (the scene runs on meanwhile)
  const groups = arg('groups', 'city,court-kit,court-scene,warden-court,play,dream-made,court-skyline').split(',');
  for (const n of groups) {
    const k = await page.evaluate(n => { const sc = window.__vlDebug.scene; const os = []; sc.traverse(x => { if (x.name === n) os.push(x); });
      if (n.startsWith('top:')) { const i = +n.slice(4); const c = sc.children[i]; if (c) os.push(c); }
      if (n.startsWith('wc:')) { let w = null; sc.traverse(x => { if (!w && x.name === 'warden-court') w = x; }); const i = +n.slice(3); if (w && w.children[i]) os.push(w.children[i]); }
      window.__hid = os.filter(o => o.visible); window.__hid.forEach(o => { o.visible = false; }); return window.__hid.map(o => o.name + ':' + o.type + ':' + o.children.length); }, n);
    await sim(.12); await page.screenshot({ path: `quality/pl4/r2-him-no-${n.replace(':', '')}.png` }); console.log('hid', n, JSON.stringify(k));
    await page.evaluate(() => { window.__hid.forEach(o => { o.visible = true; }); });
  }
  console.log('WC', JSON.stringify(await page.evaluate(() => { let w = null; window.__vlDebug.scene.traverse(x => { if (!w && x.name === 'warden-court') w = x; }); return w ? w.children.map((c, i) => i + ':' + (c.name || c.type) + ':' + c.children.map(d => d.name || d.type).join('/')) : null; })));
};
