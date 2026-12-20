// Task AN2: the film at true speed (live), polling what Zip's body acts and his speed through board 5 (no pictures).
import { harness } from '../harness.mjs';
const h = await harness({ title: 'AN2 film live', outDefault: 'quality/an2/filmlive', tool: 'an2-filmlive', lane: 'art' });
const { page } = h;
page.on('console', m => { const t = m.text(); if (/\[zip\]|error|Error/.test(t)) console.log('[page]', t.slice(0, 200)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0&film=1');
await page.waitForFunction(() => !!window.__vlFilm?.playing, null, { timeout: 120000 }).catch(() => console.log('NOT PLAYING'));
const T0 = Date.now();
for (;;) {
  const s = await page.evaluate(() => { const f = window.__vlFilm, a = window.__arcade.snapshot(); window.__an2k ??= (() => { const k = []; addEventListener('keydown', e => k.push(e.code)); return k; })(); return { t: +(f?.t ?? -1).toFixed(2), playing: f?.playing, z: window.__vlZipV3?.state?.(), speed: a.guided + ' ' + a.guideTargetT + ' ' + a.paused, pos: a.position.map(v => +v.toFixed(2)) }; });
  if (s.t > 54) console.log(JSON.stringify({ t: s.t, acting: s.z?.acting, expr: s.z?.expression, speed: s.speed, pos: s.pos }));
  if (!s.playing && Date.now() - T0 > 20000) break; if (Date.now() - T0 > 100000) break;
  await page.waitForTimeout(s.t > 55.9 && s.t < 57 ? 40 : s.t > 54 ? 250 : 1000);
}
await h.finish();
