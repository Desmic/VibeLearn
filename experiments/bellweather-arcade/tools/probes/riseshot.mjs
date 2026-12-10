// Task D look: frames of each skiff outcome scene (rises-and-hangs, a word on the wind, the fan before the
// rung-3 cast, wrong-way, the loop break, awake), played through the UI at quality=low with capture=1.
//   node tools/probes/riseshot.mjs --input touch --out <dir>            (phone 393×760)
//   node tools/probes/riseshot.mjs --input mouse --size 1100x700 --out <dir>
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Rise shots', outDefault: 'riseshots', tool: 'riseshots' });
const { page, check, press, open } = h;
const size = arg('size', ''); if (size) { const [w, hh] = size.split('x').map(Number); await page.setViewportSize({ width: w, height: hh }); }
const OUT = arg('out', 'riseshots');
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const carried = () => page.evaluate(() => window.__vlStory.debug.carried);
const chip = w => page.locator('.holo-chip', { hasText: new RegExp('^' + w + '$') });
let overlaps = 0, riseSeen = 0;
const overlapNow = () => page.evaluate(() => { const r = window.__vlRise; if (!r) return null; const b = r.box(); if (!b) return { box: null }; const hit = r.ui().filter(q => q.right > b.left && q.left < b.right && q.bottom > b.top && q.top < b.bottom).map(q => [Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom)]); return { box: [b.left, b.top, b.right, b.bottom].map(Math.round), hit }; });
const snap = async name => { await sim(.02); const ov = await overlapNow(); if (ov?.box) { riseSeen++; if (ov.hit.length) overlaps++; } console.log('rise', name, JSON.stringify(ov)); await page.screenshot({ path: `${OUT}/${name}.png` }); console.log('shot', name, JSON.stringify(await page.evaluate(() => ({ peal: window.__vlPeal && [window.__vlPeal.points, window.__vlPeal.step], prompt: document.querySelector('.engine-prompt')?.textContent, act: document.querySelector('.context-act:not([hidden])')?.textContent, thought: [...document.querySelectorAll('.thought')].filter(t => !t.hidden).map(t => t.textContent).join(' | '), fan: window.__vlEngine?.fan, witnessing: window.__vlEngine?.witnessing })))); };
const castReady = () => page.evaluate(() => { const b = document.querySelector('.holo-cast'); return !!b && !b.disabled; });
const waitCast = async (max = 30) => { for (let s = 0; s < max; s += .25) { if (await castReady()) return true; await sim(.25); } return false; };
/** cast, then frames at these game seconds after the press */
const castFrames = async (tag, at) => { await press(page.locator('.holo-cast')); let t = 0; for (const s of at) { await sim(s - t); t = s; await snap(`${tag}-${s}`); } await waitCast(); };
const takeOffered = async (word) => {
  for (let s = 0; s < 14 && !(await carried()).includes(word); s += .5) {
    const a = page.locator('.context-act', { hasText: word });
    if (await a.isVisible()) { await snap(`offer-${word}`); await h.act(word); await sim(1.4); } else await sim(.5);
  }
  check(`took "${word}"`, (await carried()).includes(word), JSON.stringify(await carried()));
};
await h.segment('skiff', async () => {
  await open('&title=0&beat=skiff&capture=1'); await page.waitForTimeout(3000); await page.evaluate(() => { window.__vlToneLog = []; }); await sim(.2);
  await h.walkTo([-4.0, -10.1], { near: .6 }); await sim(5.5);
  for (let i = 0; i < 10; i++) { const c = await carried(); if (['rise', 'sink'].every(w => c.includes(w))) break; if (!(await page.locator('.context-act', { hasText: 'Catch' }).isVisible())) { await sim(.5); continue; } await h.act('Absorb'); await sim(1.4); }
  await h.walkTo([2.4, -10.3], { near: .5 });
  for (const yaw of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, 3.14]) { await page.evaluate(y => { const p = window.__arcade.snapshot().position; window.__arcade.pose(p[0], p[2], y, .2, 6, y); }, yaw); await sim(.3); if (await page.locator('.context-act', { hasText: '“Skiff”' }).isVisible()) break; }
  await h.act('“Skiff”'); await sim(1.2);
  await h.act('engine'); await sim(1.5);
  for (const w of ['Skiff', 'rise']) await press(chip(w));
  await sim(.6); await snap('a-ask');
  const tap = async w => { const f = (await page.evaluate(() => window.__vlEngine.fan)).find(x => x.word === w); if (f) { if (h.INPUT === 'touch') await page.touchscreen.tap(f.x, f.y); else await page.mouse.click(f.x, f.y); await sim(.4); } return !!f; };
  check('"um" can be called', await tap('um'));
  await snap('b-called');
  const t0 = await page.evaluate(() => window.__vlToneLog.length);
  await castFrames('c-cast', [3.0, 3.2, 3.4, 3.7, 4.0, 4.4, 4.9, 5.6, 6.6, 7.2, 8, 9, 10, 11.5]);
  console.log('tones after the cast', JSON.stringify(await page.evaluate(n => window.__vlToneLog.slice(n).map(x => [x.t, x.f, x.vol]), t0)));
  check('peal at 2 after the call', await page.evaluate(() => window.__vlPeal.points === 2));
  await takeOffered('toward');
  await press(chip('toward')); await sim(.6);
  check('"Bellweather" can be called', await tap('Bellweather'));
  await castFrames('d-ding', [3.2, 3.4, 3.7, 4.1, 4.6, 5.4, 7]);
  check('peal at 3 (Ding)', await page.evaluate(() => window.__vlPeal.points === 3 && window.__vlPeal.step === 2), JSON.stringify(await page.evaluate(() => window.__vlPeal.log)));
  console.log('peal', JSON.stringify(await page.evaluate(() => window.__vlPeal.log)));
});
check('the step-up was on screen', riseSeen > 0, String(riseSeen)); check('the step-up covers no prompt or bubble', overlaps === 0, String(overlaps));
await h.finish();
