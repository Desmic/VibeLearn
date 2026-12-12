// Presses while the engine reads out a cast (task P1-Y2, blind run 52: "some word buttons went grey and wouldn't take taps for a
// moment after a cast"; the server counted 7 presses that did nothing): at the skiff, the words caught and the engine open, a cast;
// then, as soon as it is under way, a finger on "Clear" and on a word (as she did), twice; when the engine is ready again, was each
// press acted on (the ring cleared, the word on the ring), or did it do nothing? Then the same once more with the clock running.
//   node tools/castprobe.mjs --root <build> --out <dir> --input touch [--viewport 844x390]
import { writeFileSync } from 'node:fs';
import { harness } from './harness.mjs';
const h = await harness({ title: 'Cast probe', outDefault: '/tmp/castprobe', tool: 'castprobe' });
const { page, OUT } = h;
const sim = s => page.evaluate(x => window.__arcade.simulate(x), s);
await h.fresh('&title=0&beat=skiff'); await page.waitForTimeout(1500);
await page.evaluate(() => { window.__arcade.pose(-4.0, -10.1, 0, .2, 6, 0); }); await sim(4.5);
const actLabel = () => page.evaluate(() => { const a = document.querySelector('.context-act'); return a && !a.hidden && a.offsetParent !== null ? (a.dataset.label ?? a.textContent ?? '').trim() : ''; });
const tapSel = async sel => { const l = page.locator(sel).first(); const bb = await l.boundingBox().catch(() => null); if (!bb) return false; await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); return true; };
for (let i = 0; i < 12 && /^Catch/.test(await actLabel()); i++) { await tapSel('.context-act'); await sim(1.2); }
const carried = await page.evaluate(() => window.__vlStory.debug.carried);
await page.evaluate(() => { window.__arcade.pose(2.4, -10.3, 0, .2, 6, 0); }); await sim(1.5);
for (let i = 0; i < 16 && !/engine/i.test(await actLabel()); i++) { if (/^Catch/.test(await actLabel())) { await tapSel('.context-act'); await sim(1.4); continue; } await page.evaluate(k => window.__arcade.pose(2.4, -10.3, .8 * k, .2, 6, 0), i + 1); await sim(.8); }
const opened = { label: await actLabel() }; await tapSel('.context-act'); await sim(2.5); opened.tray = await page.locator('.engine-tray').isVisible(); opened.ring = await page.evaluate(() => window.__vlEngine?.ring ?? []);
if (!opened.tray) { console.log('CASTPROBE engine did not open', JSON.stringify(opened)); await h.shot('not-open'); await h.browser.close(); process.exit(1); }
const ring = () => page.evaluate(() => window.__vlEngine?.ring ?? []), busy = () => page.evaluate(() => !!window.__vlEngine?.busy);
const ready = async () => { for (let s = 0; s < 30; s += .25) { if (!(await busy())) return true; await sim(.25); } return false; };
const presses = [];
for (const round of [0, 1, 2]) {
  await ready();
  const words = await page.evaluate(() => [...document.querySelectorAll('.holo-chip')].map(b => b.dataset.w));
  for (let k = 0; k < 3 && !(await ring()).length && words[k]; k++) { await tapSel(`.holo-chip[data-w="${words[k]}"]`); await sim(.4); }
  await tapSel('.holo-cast'); await page.waitForTimeout(250);
  const during = await busy(), r0 = await ring();
  // the presses she made while it read: Clear, then a word not on the ring
  const pClear = { what: 'Clear', busy: await busy(), disabled: await page.evaluate(() => !!document.querySelector('.holo-quiet[data-act="clear"]')?.disabled) };
  pClear.tapped = await tapSel('.holo-quiet[data-act="clear"]'); await page.waitForTimeout(250);
  const w = (await page.evaluate(() => [...document.querySelectorAll('.holo-chip')].map(b => b.dataset.w))).find(x => !r0.includes(x));
  const pWord = { what: 'word ' + w, busy: await busy(), disabled: await page.evaluate(w => !!document.querySelector(`.holo-chip[data-w="${w}"]`)?.disabled, w) };
  pWord.tapped = w ? await tapSel(`.holo-chip[data-w="${w}"]`) : false;
  await ready(); await sim(.5); const r1 = await ring();
  pClear.applied = r0.length > 0 && !r0.some(x => x !== w && r1.includes(x)); pWord.applied = !!w && r1.includes(w);
  presses.push({ round, during, ringBefore: r0, ringAfter: r1, ...{ clear: pClear, word: pWord } });
  if (round === 0) await h.shot('after-round-0');
}
const all = presses.flatMap(p => [p.clear, p.word]), duringBusy = all.filter(p => p.busy), nothing = duringBusy.filter(p => !p.applied);
const out = { build: await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null)), viewport: page.viewportSize(), carried, opened, pressesDuringRead: duringBusy.length, didNothing: nothing.length, presses };
writeFileSync(`${OUT}/castprobe.json`, JSON.stringify(out, null, 1));
console.log(`CASTPROBE ${JSON.stringify({ ...out, presses: undefined })}`); for (const p of presses) console.log('  ', JSON.stringify(p));
await h.browser.close(); process.exit(0);
