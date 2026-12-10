// Task G2 look: frames of the Big Say in Mira's game ("Skiff fly to" → the engine says "the moon ." by itself:
// "Runaway Sentence!"; then "Skiff fly to Blossom" on its first cast: "Skywrite!"), phone portrait or landscape.
// Logs where the sky words land against the top prompt (no overlap allowed) and how long input is held.
//   node tools/probes/bigsayshot.mjs --input touch [--viewport 844x390] --out dir
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Big Say shots', outDefault: 'bigsayshots', tool: 'bigsayshots' });
const { page, check, press } = h;
const OUT = arg('out', 'bigsayshots');
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const ready = () => page.evaluate(() => { const b = document.querySelector('.holo-cast'); return !!b && !b.disabled && !window.__vlEngine.busy; });
const settle = async () => { for (let s = 0; s < 30 && !(await ready()); s += .5) await sim(.5); };
const geom = () => page.evaluate(() => {
  const C = window.__vlDebug.camera, out = []; const g = window.__vlDebug.scene.getObjectByName('big-say');
  g?.children.forEach(m => { if (!m.material || m.material.opacity < .05) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, pts = [[b.min.x, b.min.y], [b.max.x, b.max.y], [b.min.x, b.max.y], [b.max.x, b.min.y]].map(([x, y]) => { const v = m.localToWorld(new C.position.constructor(x, y, 0)).project(C); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
    out.push({ top: Math.round(Math.min(...pts.map(p => p[1]))), bottom: Math.round(Math.max(...pts.map(p => p[1]))), left: Math.round(Math.min(...pts.map(p => p[0]))), right: Math.round(Math.max(...pts.map(p => p[0]))) }); });
  const pr = document.querySelector('.engine-prompt:not([hidden])')?.getBoundingClientRect(), th = document.querySelector('.thought:not([hidden])')?.getBoundingClientRect();
  const sp = [...document.querySelectorAll('.speech.bark')].filter(e => !e.hidden).map(e => e.getBoundingClientRect()).map(r => ({ top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) }));
  return { words: out, prompt: pr ? { top: Math.round(pr.top), bottom: Math.round(pr.bottom), left: Math.round(pr.left), right: Math.round(pr.right) } : null, speech: sp, log: window.__vlBigSay.log };
});
const overl = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
let overlaps = 0;
const frames = async (tag, at) => { let t = 0; for (const s of at) { await sim(s - t); t = s; await page.screenshot({ path: `${OUT}/${tag}-${s}.png` }); const gm = await geom(); const o = gm.words.filter(w => overl(w, gm.prompt) || gm.speech.some(sp => overl(w, sp))).length; overlaps += o; console.log('shot', tag, s, JSON.stringify({ words: gm.words.length, overlapsPromptOrSpeech: o, prompt: gm.prompt, firstWord: gm.words[0] })); } };
await h.segment('mira', async () => {
  await h.fresh('&title=0&capture=1'); await page.evaluate(() => localStorage.clear()); await h.skipOpening();
  await h.catchMorning(); await h.hangLantern();
  await h.walkTo([2.4, -10.2], { near: .6, maxSecs: 20, until: () => page.locator('.context-act', { hasText: 'Finish' }).isVisible() });
  await h.act('Finish', 20000); await page.waitForTimeout(600); await settle();
  // input held: how long the clock stops (game seconds lost while real frames run)
  await press(page.locator('.holo-cast'));
  await frames('runaway', [1.0, 1.4, 1.8, 2.2, 2.6, 3.0, 3.6, 4.4]);
  await sim(3); await settle();
  const chip = w => page.locator(`.holo-chip[data-w="${w}"]`);
  for (let s = 0; s < 12 && !(await chip('Blossom').count()); s++) await sim(.5);
  await settle(); await press(page.locator('.engine-tray button[data-act="clear"]'));
  for (const w of ['Skiff', 'fly', 'to', 'Blossom']) await press(chip(w));
  await press(page.locator('.holo-cast'));
  await frames('skywrite', [3.0, 4.6, 5.2, 5.8, 6.6, 7.4]);
  const log = await page.evaluate(() => window.__vlBigSay.log); console.log('log', JSON.stringify(log));
  check('both Big Says fired', log.length === 2, JSON.stringify(log));
  check('the sky words never cover the prompt or a speech bubble', overlaps === 0, String(overlaps));
});
await h.finish();
