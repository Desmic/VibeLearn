// Task SW2: where the lens and the people stand when "moon" falls and while it is read (the N lay behind a woman at 1920x1080). Same launch as sw2-blocks.mjs.
export default async (h, page) => {
  await page.waitForFunction(() => window.__vlRun?.phase === 'after' && !!window.__vlPlay, null, { timeout: 240000 }); await page.waitForTimeout(4000);
  const at = n => page.evaluate(n => { const D = window.__vlDebug, V = D.THREE.Vector3, r = p => p.toArray().map(v => +v.toFixed(2)), P = [], B = [], z = window.__arcade.snapshot().position, d = new V(); D.camera.getWorldDirection(d);
    D.scene.traverse(o => { if (/^letter-block-/.test(o.name)) B.push(o); if (o.userData.person) { let v = o, on = true; while (v) { on = on && v.visible; v = v.parent; } const p = o.getWorldPosition(new V()); if (Math.hypot(p.x - z[0], p.z - z[2]) < 7) P.push([o.name, on, ...r(p)]); } });
    return { cam: r(D.camera.position), dir: r(d), fov: D.camera.fov, zip: z.map(v => +v.toFixed(2)), P, B: B.slice(-n).map(o => r(o.position)) }; }, n);
  const press = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); await page.waitForTimeout(2500); };
  const say = w => page.evaluate(w => window.__vlDream.send(w), w);
  await say('bridge'); await page.waitForTimeout(7500); await press('d', 450); await say('kite'); await page.waitForTimeout(4500);
  await press('a', 700); await say('lantern'); await page.waitForTimeout(5500); await press('w', 700);
  console.log('BEFORE', JSON.stringify(await at(0))); await say('moon');
  for (const s of [100, 600, 800, 1800]) { await page.waitForTimeout(s); console.log('AFTER', s, JSON.stringify(await at(4))); }
};
