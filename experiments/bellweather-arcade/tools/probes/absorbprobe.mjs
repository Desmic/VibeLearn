// Task G3 probe: run 38, "Absorb lantern" pressed and the count stayed "0 of 3" until walking forward. Opens the
// morning, stands where the lantern's word comes on offer, presses the one button and then does NOT move: logs every
// 0.25 s whether a word is flying, what Zip carries and what the goal says. Tries several moments to press: as soon as
// the offer shows, and after waiting (the word hovering), from near and from the edge of reach.
//   bash tools/build.sh && node tools/probes/absorbprobe.mjs --input touch [--root out]
import { harness } from '../harness.mjs';
const h = await harness({ title: 'Absorb probe', outDefault: '/tmp/absorbprobe', tool: 'absorbprobe', lane: 'flow' });
const { page, check } = h;
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const state = () => page.evaluate(() => { const d = window.__vlStory.debug.morning, a = document.querySelector('.context-act'); return { carried: d.carried, zip: d.zip, offer: d.offer, goal: document.querySelector('.goal-line')?.textContent, act: a && !a.hidden ? a.textContent : null, pos: window.__arcade.snapshot().position.map(v => +v.toFixed(2)) }; });
const trial = async (name, wait, standOff) => {
  await h.fresh('&title=0&capture=1'); await h.skipOpening(); await sim(.5);
  // the lantern's word rises at [-1.6, 2.6]; stand off from it along +x by `standOff` m, facing it
  const at = [-1.6 + standOff, 2.6];
  await page.evaluate(([x, z]) => window.__arcade.pose(x, z, Math.PI / 2, .2, 6, Math.PI / 2), at);
  let shown = false;
  for (let s = 0; s < 12; s += .25) { await sim(.25); const st = await state(); if (st.act && /lantern/.test(st.act)) { shown = true; break; } }
  if (!shown) { console.log(name, 'no lantern offer', JSON.stringify(await state())); return null; }
  await sim(wait);
  const before = await state();
  await h.act('lantern', 4000).catch(e => console.log('act failed', String(e).slice(0, 80)));
  const log = [];
  for (let s = .25; s <= 3; s += .25) { await sim(.25); const st = await state(); log.push([s, st.carried.join('+'), (st.goal ?? '').replace(/Catch the morning's words /, '')]); }
  const after = await state();
  const ok = after.carried.includes('lantern') && /\(1 of 3\)|\(2 of 3\)/.test(after.goal ?? '');
  console.log(name, JSON.stringify({ before: { act: before.act, goal: before.goal, pos: before.pos }, log, after: { carried: after.carried, goal: after.goal, pos: after.pos } }));
  check(`${name}: pressed, standing still: lantern carried and counted within 3 s`, ok, JSON.stringify(after), 'fail');
  return ok;
};
await h.segment('absorb', async () => {
  for (const [name, wait, off] of [['at-once-near', 0, 1.2], ['hover-2s-near', 2, 1.2], ['at-once-edge', 0, 3.3], ['hover-4s-edge', 4, 3.3]]) await trial(name, wait, off);
});
await h.finish();
