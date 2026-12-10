// Task G3 probe: how much is on screen at once on Blossom Isle (run 38, landscape 844×390: "a lot on screen: speech
// bubbles, thought bubbles, the satchel bar and the goal"). Plays the gate and the relay (as flowcheck does) and, through
// each step, samples every 0.25 s of game time which overlays are visible: Zip's thought, speech bubbles (barks and
// bubble cards), the satchel bar (full or collapsed), the goal line, the one-button offer, toasts, world labels.
// Reports per beat: the most shown at once, the share of samples with a thought and a speech bubble together, and how
// often the satchel is full when its notes are not what the step is about.
//   bash tools/build.sh && node tools/probes/overlayprobe.mjs --input touch --viewport 844x390 [--root out] [--out dir]
import { harness } from '../harness.mjs';
const h = await harness({ title: 'Overlay probe', outDefault: '/tmp/overlayprobe', tool: 'overlayprobe', lane: 'feel' });
const { page, check, open, shot, pose } = h;
const soft = (name, f) => async (...a) => { try { return await f(...a); } catch (e) { console.log('step failed:', name, a[0], String(e).split('\n')[0].slice(0, 120)); } };
const card = soft('card', h.card), act = soft('act', h.act), press = soft('press', (l, o) => h.press(l, { timeout: 8000, ...(o ?? {}) }));
const sample = () => page.evaluate(() => {
  const vis = s => [...document.querySelectorAll(s)].filter(e => !e.hidden && e.offsetParent !== null && getComputedStyle(e).opacity !== '0' && getComputedStyle(e).visibility !== 'hidden');
  const bar = vis('.satchel-bar')[0];
  const r = {
    thought: vis('.thought').length, speech: vis('.speech.bark').length + vis('.story-card.bubble').length, card: vis('.story-card:not(.bubble)').length,
    satchel: bar ? (bar.classList.contains('mini') ? 'mini' : 'full') : null, goal: vis('.goal-line').length, act: vis('.context-act').length,
    toast: vis('.toast').length, labels: vis('.world-label').length, prompts: vis('.tap-prompt').length,
  };
  r.count = r.thought + r.speech + r.card + (r.satchel ? 1 : 0) + r.goal + r.act + r.toast + r.labels + r.prompts;
  // how much of the screen they cover (union of their boxes, sampled on a 20 px grid)
  const els = [...vis('.thought'), ...vis('.speech.bark'), ...vis('.story-card'), ...(bar ? [bar] : []), ...vis('.goal-line'), ...vis('.context-act'), ...vis('.toast'), ...vis('.world-label'), ...vis('.tap-prompt')].map(e => e.getBoundingClientRect());
  let hit = 0, all = 0; for (let x = 10; x < innerWidth; x += 20) for (let y = 10; y < innerHeight; y += 20) { all++; if (els.some(b => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom)) hit++; }
  r.cover = +(hit / all).toFixed(3);
  return r;
});
const rows = []; let tag = '';
const watch = async (secs, what) => { tag = what; for (let s = 0; s < secs; s += .25) { await page.evaluate(() => window.__arcade.simulate(.25)); rows.push({ tag, ...(await sample()) }); } };
const summary = list => {
  const n = list.length || 1, max = Math.max(0, ...list.map(r => r.count));
  return { samples: list.length, maxAtOnce: max, mean: +(list.reduce((a, r) => a + r.count, 0) / n).toFixed(2), thoughtWithSpeech: list.filter(r => r.thought && r.speech).length,
    satchelFull: list.filter(r => r.satchel === 'full').length, satchelMini: list.filter(r => r.satchel === 'mini').length, maxCover: Math.max(0, ...list.map(r => r.cover)) };
};
await h.segment('gate', async () => {
  await open('&title=0&beat=land'); await page.evaluate(() => window.__arcade.simulate(1));
  for (let i = 0; i < 60 && !(await page.locator('.story-card button', { hasText: 'OK' }).isVisible()); i++) await page.evaluate(() => window.__arcade.simulate(.5));
  await card('OK'); await watch(3, 'arrive');
  await pose(2.3, 52.6); await act('satchel'); await card('Got it'); await watch(3, 'satchel');
  const take = async (x, z) => { await pose(x, z); await watch(2, 'at-board'); await act('Take'); await watch(2, 'took'); };
  await take(-4.5, 52.2); await take(-2.4, 50.4);
  await pose(-1, 51); await watch(4, 'walking');
  await pose(0, 49.2); await act('Gate'); await watch(1, 'gate-reads');
  await card('Old Bridge'); await watch(2, 'gate-runs'); await card('going'); await watch(4, 'gate-stale');
  await card('Swap'); await watch(3, 'swap');
  await press(page.locator('.satchel-bar button[data-action="put.poster"]')).catch(() => {}); await watch(1, 'put-back');
  await take(5.4, 53.4); await pose(2, 51); await watch(4, 'walking');
  await pose(0, 49.2); await act('Gate'); await card('Lotus'); await watch(2, 'gate-runs'); await card('Yes'); await watch(5, 'gate-open');
  await page.evaluate(() => window.__arcade.simulate(4));
  if (await page.locator('.story-card button[data-action="orders.gardens"]').isVisible().catch(() => false)) {
    await watch(1, 'orders'); await press(page.locator('.story-card button[data-action="orders.gardens"]')); await watch(4, 'orders-run');
    await press(page.locator('.story-card button[data-action="orders.pull"]'), { timeout: 20000 }).catch(() => {}); await card('OK').catch(() => {}); await watch(2, 'after-orders');
    await h.stars().catch(() => {});
  }
  await watch(6, 'to-relay'); await shot('to-relay');
});
await h.segment('relay', async () => {
  await pose(0, 43.4); await watch(3, 'at-relay'); await shot('at-relay'); await act('relay'); await watch(2, 'relay-open'); await shot('relay-open');
  await press(page.locator('.relay-tick[data-ch="7"]')); await press(page.locator('.relay-console button', { hasText: 'Call' })); await watch(3, 'relay-call');
  for (const w of ['Channel', 'Mira', "it's"]) await press(page.locator('.relay-console .chip', { hasText: w }));
  await press(page.locator('.relay-console button', { hasText: 'Send' })); await watch(3, 'relay-sent'); await shot('relay-sent');
});
const by = {}; for (const r of rows) (by[r.tag] ??= []).push(r);
console.log('ALL', JSON.stringify(summary(rows)));
for (const [k, v] of Object.entries(by)) console.log(k.padEnd(14), JSON.stringify(summary(v)));
const worst = rows.slice().sort((a, b) => b.count - a.count).slice(0, 3); console.log('worst', JSON.stringify(worst));
check('a thought and a speech bubble never show at once', rows.every(r => !(r.thought && r.speech)), `${rows.filter(r => r.thought && r.speech).length} of ${rows.length} samples`, 'warn', 'feel');
await h.finish();
