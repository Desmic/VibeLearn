// Task CS2 item 3: the first thing he makes (play.ts frameMaking, the run's face lens). The run starts at the pool
// (`&film=0`), the court's place models are waited for, then the player says "kite" (his first making); stills through the
// shot (it holds about 3.4 s), with the camera, Zip and the made thing's place logged at each.
//   CS2_OUT=quality/cs2/make-b0-844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir>
//     --extra "&film=0" --wait 3000 --script tools/probes/cs2-make.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.CS2_OUT || 'quality/cs2/make', log = []; mkdirSync(OUT, { recursive: true });
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlPlay && !!window.__vlDream, null, { timeout: 120000 });
  await page.waitForTimeout(26000);   // the court's place models arrive 15 to 30 s after the first picture
  await page.screenshot({ path: `${OUT}/00-before.png` });
  const word = process.env.CS2_WORD || 'kite';
  await page.evaluate(w => window.__vlDream.send(w), word);
  const t0 = Date.now();
  for (const s of [.3, .8, 1.4, 2.0, 2.7, 3.3, 4.2]) {
    const ms = s * 1000 - (Date.now() - t0); if (ms > 0) await page.waitForTimeout(ms);
    const f = `${OUT}/${String(s).replace('.', '_')}.png`; await page.screenshot({ path: f });
    const L = await page.evaluate(() => { const D = window.__vlDebug, p = window.__vlPlay, t = p.things[p.things.length - 1], m = t?.members?.[0]?.holder?.position;
      return { cam: D.camera.position.toArray().map(v => +v.toFixed(2)), fov: +D.camera.fov.toFixed(1), aspect: +D.camera.aspect.toFixed(2), zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)), thing: m ? m.toArray().map(v => +v.toFixed(2)) : null, shot: window.__arcade.snapshot().shot }; });
    log.push({ s, f, ...L }); console.log(s, JSON.stringify(L));
  }
  // item 6: his line opened again after the making: the ghost row (what may come next after "kite") in letters of light
  await page.waitForTimeout(1500); await page.evaluate(() => window.__vlPlay.openLine?.()); await page.waitForTimeout(1600);
  await page.screenshot({ path: `${OUT}/fan.png` }); const fan = await page.evaluate(() => window.__vlPlay.fan ?? null); console.log('fan', JSON.stringify(fan)); log.push({ fan });
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
};
