// Task O2: look at the kite's say marker (wind ribbons off the outlook rail) from where the player is when "kite" is
// caught, turned toward the outlook, and from part way there.
//   flock /tmp/claude-0/game.lock node tools/probes/O2kiteview.mjs --out DIR --viewport 844x390 --input touch
import { harness } from '../harness.mjs';
const h = await harness({ title: 'O2 kite view', outDefault: '/tmp/claude-0/O2/kiteview', tool: 'O2kiteview', lane: 'flow' });
const { page } = h;
await h.fresh('&title=0&capture=1');
await page.waitForFunction(() => window.__vlStory?.debug, null, { timeout: 120000 });
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const d = () => page.evaluate(() => window.__vlStory.debug.morning);
for (let i = 0; i < 200 && !(await d()).carried.includes('kite'); i++) {
  const a = await page.locator('.context-act').first().textContent({ timeout: 300 }).catch(() => null);
  if (a && /Absorb|Say/.test(a)) { await h.press(page.locator('.context-act')).catch(() => {}); await sim(1.2); continue; }
  const b = await page.evaluate(() => { const b = window.__vlGuide.beaconAt; return b && !window.__vlStory.frozen ? [b.x, b.z] : null; });
  if (b) await h.walkTo(b, { near: 1.4, maxSecs: 2 }); else await sim(.4);
}
await sim(1);
console.log('markers', JSON.stringify((await page.evaluate(() => window.__vlStory.debug.markers))));
await h.shot('caught');
console.log('dump', JSON.stringify(await page.evaluate(() => { let r = null; window.__vlDebug.scene.traverse(o => { if (o.name === 'say-marker-kite') r = o; }); if (!r) return null;
  const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  return { kids: r.children.map(c => ({ type: c.type, name: c.name, vis: vis(c), order: c.renderOrder, op: c.material?.opacity, blend: c.material?.blending, n: c.geometry?.attributes?.position?.count, p0: c.geometry ? [0, 10, 20, 33].map(i => [...Array(3)].map((_, k) => +c.geometry.attributes.position.array[i * 3 + k]?.toFixed?.(2))) : null, idx: c.geometry?.index?.count })) }; })));
const z = await page.evaluate(() => window.__arcade.snapshot().position);
// turned toward the outlook rail (3.75, -12.35): camYaw so the camera looks along that heading
const face = (x, zz) => Math.atan2(-(3.75 - x), -(-12.35 - zz));
for (const [x, zz, n] of [[z[0], z[2], 'turned'], [1.2, -3.5, 'arch'], [3.0, -7.5, 'near']]) {
  await page.evaluate(([x, zz, y]) => window.__arcade.pose(x, zz, y, .15, 6, y), [x, zz, face(x, zz)]); await sim(.6); await h.shot(n);
}
await h.browser.close(); process.exit(0);
