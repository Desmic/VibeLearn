// Task P1-L2 probe: the Gate's call card (five calls) and the relay's console on the ring, shot at the harness's viewport.
//   node tools/probes/p1l2shot.mjs --input touch --root <build> --out <dir> [--viewport 844x390]
import { harness } from '../harness.mjs';
const h = await harness({ title: 'P1-L2 shots', outDefault: '/tmp/p1l2shot', tool: 'p1l2shot', lane: 'flow' });
const { page } = h;
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const card = async t => { await h.press(page.locator('.story-card button', { hasText: t }), { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(400); };
await h.fresh('&title=0&beat=land'); await card('OK');
await h.pose(2.3, 52.6); await h.act('satchel'); await sim(.5);
await h.pose(-4.5, 52.2); await h.act('Take'); await sim(.5);
await h.pose(5.4, 53.4); await h.act('Take'); await sim(.5);
// the two new boards: each reads with its text over it
for (const [x, z, n] of [[-6.0, 49.8, 'ferry'], [2.6, 52.4, 'gossip']]) { await h.pose(x, z); await sim(.8); await h.shot('board-' + n);
  h.check(`the ${n} board stands on the isle and reads its note`, await page.evaluate(() => [...document.querySelectorAll('.world-label, .label')].some(e => /Ferry|Someone ran/.test(e.textContent ?? ''))), ''); }
await h.pose(0, 49.2); await h.act('Gate');
await page.locator('.story-card button', { hasText: 'Can\'t tell' }).waitFor({ timeout: 20000 }).catch(() => {});
const calls = await page.locator('.story-card:not([hidden]) button').allTextContents();
h.check('the Gate offers five calls', calls.length >= 5, calls.join(' | '));
await h.shot('gate-calls');
await card('Lotus'); await card('going'); await page.waitForTimeout(1500); await h.shot('gate-open-line');
// the relay
await h.seedSave('gate-open', ['wake-skiff', 'blossom-gate']); await h.open(''); await h.press(page.locator('.title-screen button', { hasText: 'Continue' })); await page.waitForTimeout(3500);
await h.pose(0, 43.4); await h.act('relay');
await h.press(page.locator('.relay-tick[data-ch="7"]')); await h.press(page.locator('.relay-console button', { hasText: 'Call' }));
await page.locator('.relay-console .chip', { hasText: 'Channel' }).waitFor({ timeout: 20000 });
await h.shot('relay-live');
for (const w of ['Channel', 'Mira', "it's"]) await h.press(page.locator('.relay-console .chip', { hasText: w }));
await h.shot('relay-line');
const box = await page.locator('.relay-console').boundingBox(), vs = page.viewportSize();
h.check('the relay console fits on screen', !!box && box.y >= 0 && box.y + box.height <= vs.height && box.x >= 0 && box.x + box.width <= vs.width, JSON.stringify(box));
await h.press(page.locator('.relay-console button', { hasText: 'Send' })); await page.waitForTimeout(800); await h.shot('relay-made');
await h.finish?.();
