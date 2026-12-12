// What a press shows (task P1-Y2, blind run 52: "I keep hitting hold the shield and nothing changes", "Did I catch it? Nothing
// popped up"): the game's clock held, a frame; the press (a finger on the button, as on a phone); the clock run 0.2 s; a frame.
// The same 0.2 s without a press just before is the control. Both pairs are saved; tools/pressdiff.py counts the pixels that
// changed (the button's own box and the speech boxes masked out), so press minus control is what the press itself showed.
//   --mode attack: every act the Warden's scene offers (the first press of each)
//   --mode catch:  the first word caught ("bloom") and the first word said (at the bare bed): the say also records, every 0.1 s
//                  until its thing has grown, whether the bed is in the frame
//   node tools/pressprobe.mjs --root <build> --out <dir> --input touch [--viewport 844x390] [--mode attack|catch]
import { writeFileSync } from 'node:fs';
import { harness, arg } from './harness.mjs';
const h = await harness({ title: 'Press probe', outDefault: '/tmp/pressprobe', tool: 'pressprobe' });
const { page, OUT } = h, MODE = arg('mode', 'attack');
const sim = s => page.evaluate(x => window.__arcade.simulate(x), s);
const hold = on => page.evaluate(o => window.__arcade.hold(o), on);
const masks = () => page.evaluate(() => [...document.querySelectorAll('.context-act, .speech, .story-card, .thought, .toast, .goal-line, .target-brackets, .tap-prompt, .control-hint')].filter(e => !e.hidden && e.offsetParent !== null).map(e => { const r = e.getBoundingClientRect(); return [Math.floor(r.left) - 4, Math.floor(r.top) - 4, Math.ceil(r.right) + 4, Math.ceil(r.bottom) + 4]; }));
const presses = [];
const measure = async (name, press) => {
  const i = presses.length, f = k => `${OUT}/press-${String(i).padStart(2, '0')}-${name}-${k}.png`;
  await hold(true); const m0 = await masks();
  await page.screenshot({ path: f('c0') }); await sim(.2); await page.screenshot({ path: f('c1') });
  const m1 = await masks(); const ok = await press(); await sim(.2); await page.screenshot({ path: f('p1') }); const m2 = await masks();
  presses.push({ name, ok, files: { c0: f('c0'), c1: f('c1'), p0: f('c1'), p1: f('p1') }, masks: [...m0, ...m1, ...m2] });
};
const tapAct = async action => { let bb = await page.locator(`.context-act[data-action="${action}"]`).first().boundingBox().catch(() => null); bb ??= await page.locator('.context-act:not([hidden])').first().boundingBox().catch(() => null); if (!bb) return page.evaluate(() => window.__vlGuide.actNow());   /* (no box to put a finger on: the button's own act, as a tap would) */ await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); return true; };
const visAct = () => page.evaluate(() => { const a = document.querySelector('.context-act'); return a && !a.hidden && a.offsetParent !== null ? a.dataset.action ?? '' : ''; });
const extra = {};
if (MODE === 'attack') {
  await h.fresh('&title=0&beat=attack'); await hold(true);
  const done = new Set();
  for (let i = 0; i < 400; i++) {
    const a = await visAct(), beat = await page.evaluate(() => window.__vlStory?.debug?.beat);
    if (beat && beat !== 'attack') break;
    if (a && !done.has(a)) { done.add(a); await measure(a, () => tapAct(a)); continue; }
    await sim(.25);
  }
  extra.acts = [...done];
} else {
  await h.fresh('&title=0'); await hold(true);
  // the first catch: the first word's button
  for (let i = 0; i < 200 && !/^catch|absorb/.test(await visAct()); i++) await sim(.25);
  const a1 = await visAct(); if (a1) await measure('first-catch', () => tapAct(a1));
  await sim(1.5);
  // walk to the bed and say it
  const sayAt = await page.evaluate(() => { const b = window.__vlGuide.beaconAt; return b ? [b.x, b.z] : null; });
  for (let i = 0; i < 60 && !/^say\./.test(await visAct()); i++) await page.evaluate(w => window.__arcade.simulate(.5, w ? { walkTo: w } : undefined), sayAt);
  const a2 = await visAct();
  if (a2) { await measure('first-say', () => tapAct(a2));
    // the bed in the frame while its thing grows: every 0.1 s for 6 s
    const frames = []; for (let k = 0; k < 60; k++) { await sim(.1); frames.push(await page.evaluate(() => { const C = window.__vlDebug.camera, V = C.position.constructor, p = new V(-.35, .55, 1.2).project(C); return { t: 0, in: p.z < 1 && Math.abs(p.x) < .92 && Math.abs(p.y) < .92, shot: !!window.__arcade.snapshot().shot }; })); if (k % 10 === 9) await page.screenshot({ path: `${OUT}/say-${k + 1}.png` }); }
    const B = await page.evaluate(() => (window.__vlStory?.debug?.says ?? null));
    frames.forEach((x, k) => { x.t = +((k + 1) * .1).toFixed(1); });
    extra.sayFrames = frames; extra.bedInFrame = `${frames.filter(x => x.in).length}/${frames.length}`; extra.bedOutAt = frames.filter(x => !x.in).map(x => x.t); extra.sayLog = B;
    extra.made = await page.evaluate(() => window.__vlStory?.debug?.made ?? null); }
}
await hold(false);
writeFileSync(`${OUT}/pressprobe.json`, JSON.stringify({ build: await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null)), viewport: page.viewportSize(), mode: MODE, presses, ...extra }, null, 1));
console.log(`PRESSPROBE ${MODE} ${JSON.stringify({ presses: presses.map(p => p.name + (p.ok ? '' : ' (not pressed)')), ...extra, sayFrames: undefined })}`);
await h.browser.close(); process.exit(0);
