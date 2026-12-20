// Task AN2: the film's board 5 sought (capture mode): what Zip's body is acting at each moment, with a picture.
//   bash tools/probes/an2-run.sh tools/probes/an2-filmzip.mjs --viewport 844x390 --input touch --out quality/an2/filmzip
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'AN2 film zip', outDefault: 'quality/an2/filmzip', tool: 'an2-filmzip', lane: 'art' });
const { page } = h;
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0&film=1&capture=1&simlife=1');
await page.waitForFunction(() => !!window.__vlFilm?.playing, null, { timeout: 120000 }).catch(() => console.log('NOT PLAYING'));
await page.waitForTimeout(3000); await page.evaluate(() => { window.__vlFilm.seek(50); window.__arcade.simulate(.05); });
for (let t = 50; t <= 69; t += .5) {
  await page.evaluate(() => window.__arcade.simulate(.5));
  const s = await page.evaluate(() => ({ t: +window.__vlFilm.t.toFixed(2), z: window.__vlZipV3?.state?.(), pos: window.__arcade.snapshot().position.map(v => +v.toFixed(2)) }));
  console.log(JSON.stringify({ t: s.t, acting: s.z?.acting, feel: s.z?.feeling, expr: s.z?.expression, pos: s.pos }));
  if (Math.abs(t - Math.round(t)) < .01) await page.screenshot({ path: `${h.OUT}/z${String(t).padStart(2, '0')}.png` });
}
await h.finish();
