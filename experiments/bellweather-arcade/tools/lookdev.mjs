// Look-dev captures: the same fixed views of every place in the demo, for before/after art
// comparisons (VL_QUALITY=high for the top tier). Not a check: it writes screenshots only.
//   VL_QUALITY=high node tools/lookdev.mjs --input keyboard --out /tmp/look/before
import { harness, arg } from './harness.mjs';

const h = await harness({ title: 'Look dev', outDefault: 'lookdev', tool: 'lookdev', lane: 'art' });
const { page, shot, pose, segment } = h;
const X = arg('extra', '');   // e.g. '&sea=0' for a before shot
const open = q => h.open(q + X);
const hide = () => page.evaluate(() => document.querySelectorAll('.story-card,.satchel-bar,.hud,.goal-line').forEach(e => e.style.visibility = 'hidden'));

await segment('title', async () => { await open(''); await page.waitForTimeout(6000); await shot('title'); });
await segment('opening', async () => {
  await open('&title=0'); await page.waitForTimeout(5000); await shot('cold-open-1');
  await page.waitForTimeout(5000); await shot('cold-open-2');
});
await segment('blossom', async () => {
  await open('&title=0'); await h.skipOpening(); await hide(); await page.waitForTimeout(4000);
  for (const [name, p] of [['hero-vista', [.4, -10.65, 0]], ['looking-back', [1, -8.5, Math.PI]], ['terrace', [4.4, -9.4, -Math.PI / 2]]]) { await pose(...p); await page.waitForTimeout(1500); await hide(); await shot(name); }
});
for (const [beat, names] of [['land', [['isle-gate', [0, 52.5, 0]], ['isle-relay', [0, 44, Math.PI]]]], ['loom', null], ['chime', null], ['fly', null]]) {
  await segment(beat, async () => {
    await open('&title=0&beat=' + beat); await page.waitForTimeout(6000); await hide();
    if (names) for (const [name, p] of names) { await pose(...p); await page.waitForTimeout(1500); await hide(); await shot(name); }
    else { await shot(beat + '-a'); await page.waitForTimeout(4000); await hide(); await shot(beat + '-b'); }
  });
}
await h.finish();
