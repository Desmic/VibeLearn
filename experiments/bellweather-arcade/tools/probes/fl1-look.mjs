// Task FL1: look-dev stills of the city level from fixed lenses (where things are, how the lake wall sits). Look-dev only.
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/fl1-look.mjs --viewport 844x390 --input touch --out quality/fl1/look
//     --views "name:px,py,pz,tx,ty,tz;name2:..." [--extra "&..."] [--eval "js run in the page before the shots"]
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'FL1 look', outDefault: 'quality/fl1/look', tool: 'fl1look', lane: 'art' });
const { page } = h;
page.on('console', m => { const t = m.text(); if (/fl1|FL1|error/i.test(t)) console.log('[page]', t.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&capture=1&simlife=1&adaptive=0&voices=0&music=0' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlCity, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(+arg('wait', '6000'));
const ev = arg('eval', '');
if (ev) console.log('eval', JSON.stringify(await page.evaluate(ev)).slice(0, 2000));
await page.evaluate(() => window.__arcade.simulate(.5));
for (const v of arg('views', '').split(';').filter(Boolean)) {
  const [name, nums] = v.split(':'); const n = nums.split(',').map(Number);
  await page.evaluate(([p, t]) => window.__arcade.frame(p, t), [n.slice(0, 3), n.slice(3, 6)]);
  await page.screenshot({ path: `${h.OUT}/${name}.png` }); console.log('shot', name);
}
const info = await page.evaluate(() => { const s = window.__vlDebug.scene, out = []; for (const c of s.children) { const b = new (window.__vlDebug.THREE.Box3)().setFromObject(c); out.push([c.name || c.type, c.visible, b.isEmpty() ? null : [b.min.toArray().map(v => Math.round(v)), b.max.toArray().map(v => Math.round(v))]]); } return out; });
writeFileSync(h.OUT + '/scene.json', JSON.stringify(info, null, 0).replace(/\],\[/g, '],\n['));
await h.finish();
