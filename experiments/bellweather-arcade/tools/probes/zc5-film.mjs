// Task ZC5 r4: Zip's face in the opening film's close-up (FL2's board 5, seek 55.6-59.6, and 62 standing), at the
// film's own camera, as the film plays it and with chosen faces held (delight open, wonder, the mouth's shapes, closed).
//   bash tools/probes/zc5-run.sh tools/probes/zc5-film.mjs --viewport 1920x1080 --input touch --out quality/zc5/r4/<dir> [--at 58,62] [--faces 1]
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'ZC5 film face', outDefault: 'quality/zc5/r4/film', tool: 'zc5-film', lane: 'art' });
const { page } = h; const OUT = h.OUT;
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0&film=1&capture=1&simlife=1' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlFilm?.playing || !!window.__vlFilm?.handed, null, { timeout: 120000 }).catch(() => console.log('NOT PLAYING'));
if (arg('nonormal', '')) await page.evaluate(() => window.__vlDebug.zipRig.root.traverse(m => { if (m.isSkinnedMesh && m.name === 'ZipHead') { m.material.normalMap = null; m.material.needsUpdate = true; } }));
if (arg('nopat', '')) await page.evaluate(() => window.__vlDebug.zipRig.root.traverse(m => { if (m.isSkinnedMesh && m.name === 'ZipHead') { const a = m.geometry.attributes.patternField; for (let i = 0; i < a.count; i++) a.array[i * 2] += 50; a.needsUpdate = true; } }));
const seek = t => page.evaluate(t => { window.__vlFilm.seek(t); window.__arcade.simulate(.05); }, t);
for (const t of arg('at', '58,62').split(',').map(Number)) {
  await seek(t); await page.screenshot({ path: `${OUT}/t${String(t).replace('.', '_')}.png` });
}
if (arg('faces', '')) {
  const T0 = +arg('faceat', '58');
  const faces = [['delight-open', 'delight', { open: .7, wide: 0, round: 0, closed: 0, teeth: .2 }], ['delight', 'delight', null], ['wonder', 'wonder', null],
    ['open', 'neutral', { open: 1, wide: 0, round: 0, closed: 0, teeth: 0 }], ['ee', 'neutral', { open: .2, wide: 1, round: 0, closed: 0, teeth: .3 }], ['closed', 'closed', null]];
  for (const [n, x, m] of faces) {
    await seek(T0);
    // (r5) FL2's film turns 'closed' to wonder once its eyes are open: while a face is held, the film is told another name
    await page.evaluate(([x, m]) => { const z = window.__vlZipV3; if (!z.__st) { z.__st = z.state; z.state = () => ({ ...z.__st(), expression: 'held' }); } z.express(x, .05); z.mouth(m); for (let i = 0; i < 12; i++) window.__arcade.simulate(.05); window.__vlFilm.seek(window.__vlFilm.t); window.__arcade.simulate(.02); }, [x, m]).catch(e => console.log('face', n, e.message));
    await page.screenshot({ path: `${OUT}/f-${n}.png` });
    await page.evaluate(() => { window.__vlZipV3.mouth(null); window.__vlZipV3.express(null, .05); });
  }
}
await page.evaluate(() => { const z = window.__vlZipV3; if (z?.__st) { z.state = z.__st; delete z.__st; } }).catch(() => {});
await h.finish();
