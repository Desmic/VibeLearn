// Task PF2: look around the city level's court (map, walkable grid) on the RTX. Look-dev only.
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/pf2look.mjs --viewport 844x390 --input touch --out quality/pf2/look [--extra "&..."] [--script file.mjs]
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'PF2 look', outDefault: 'quality/pf2/look', tool: 'pf2look', lane: 'art' });
const { page } = h;
page.on('console', m => { const t = m.text(); if (/pf2|PF2|error/i.test(t)) console.log('[page]', t.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0' + (arg('live', '') ? '' : '&capture=1') + '&simlife=1&adaptive=0&voices=0&music=0' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlCity, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(+arg('wait', '6000'));
const script = arg('script', '');
if (script) { const m = await import('file:///' + process.cwd().replace(/\\/g, '/') + '/' + script); await m.default(h, page, arg); }
else {
  const grid = await page.evaluate(() => { const W = window.__arcade.walkable, rows = []; for (let z = -40; z <= 30; z += 1) { let r = ''; for (let x = -40; x <= 40; x += 1) r += W(x, z) ? '#' : '.'; rows.push(String(z).padStart(4) + ' ' + r); } return rows.join('\n') + '\nzip ' + JSON.stringify(window.__arcade.snapshot().position); });
  writeFileSync(h.OUT + '/walk.txt', grid); console.log(grid.split('\n').slice(-1)[0]);
  await page.evaluate(() => window.__arcade.frame([0, 45, 4], [0, 0, -2]));
  await page.screenshot({ path: h.OUT + '/map.png' });
  await page.evaluate(() => window.__arcade.simulate(.2));
  await page.screenshot({ path: h.OUT + '/play.png' });
}
await h.finish();
