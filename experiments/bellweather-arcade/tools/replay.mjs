// Replays an AI play-test's actions (playlog.jsonl) in a fresh session and scores the
// camera after each one, so a reported bad moment can be reproduced and fixed.
//   node tools/replay.mjs <playlog.jsonl> [outDir] [lastStep] [--input touch --viewport 844x390]   (REPLAY_SHOTS=all: a frame after every action)
import { readFileSync } from 'node:fs';
import { harness } from './harness.mjs';
const [log, out = '/tmp/replay', last = '999'] = process.argv.slice(2);
const acts = readFileSync(log, 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(d => d.act && d.act.type !== 'note' && d.step <= +last);
const h = await harness({ title: 'replay', outDefault: out });
const { page } = h;
await h.fresh('');
for (const { step, act: a } of acts) {
  if (a.type === 'tap') { const b = page.locator('button:visible, .context-act:visible', { hasText: String(a.label) }).first(); if (await b.count()) { if (h.INPUT === 'touch') { const bb = await b.boundingBox(); if (bb) await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); } else await b.click({ timeout: 5000 }).catch(() => {}); } await page.waitForTimeout(/training run|Continue/.test(a.label) ? 3500 : 600); }
  else if (a.type === 'tapAt') { await page.touchscreen.tap(+a.x, +a.y); await page.waitForTimeout(400); await page.evaluate(() => window.__arcade?.simulate?.(2.5)); }
  else if (a.type === 'look') {   // a drag to turn the camera, as the play server does it (touch: a finger on the right of the screen)
    const vs = page.viewportSize(), x0 = vs.width * .65, y0 = vs.height * .4, dx = Math.max(-300, Math.min(300, +a.dx || 0)), dy = Math.max(-200, Math.min(200, +a.dy || 0));
    if (h.INPUT === 'touch') { const cdp = await page.context().newCDPSession(page), pt = (x, y) => [{ x, y, id: 3, radiusX: 8, radiusY: 8, force: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
      for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + dx * i / 8, y0 + dy * i / 8) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
    } else { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x0 + dx, y0 + dy, { steps: 8 }); await page.mouse.up(); }
    await page.waitForTimeout(500);
  }
  else if (a.type === 'move' && h.INPUT === 'touch') { await h.stick({ forward: [0, -1], back: [0, 1], left: [-1, 0], right: [1, 0] }[a.dir], Math.max(.2, Math.min(8, +a.seconds || 1))); await page.waitForTimeout(300); }
  else if (a.type === 'move') { const key = { forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD' }[a.dir]; await page.evaluate(([k, s]) => window.__arcade.simulate(s, { keys: [k] }), [key, Math.min(8, +a.seconds || 1)]); await page.waitForTimeout(300); }
  else if (a.type === 'wait') { await page.evaluate(s => window.__arcade?.simulate?.(s), Math.min(10, +a.seconds || 1)); await page.waitForTimeout(300); }
  const p = await page.evaluate(() => { const s = window.__arcade.snapshot(); return { ...window.__arcade.viewProbe(), pos: s.position.map(v => +v.toFixed(1)), story: window.__vlStory?.debug?.beat }; });
  const bad = p.dist < 1.8 || !p.zipOnScreen || !!p.blocked;
  console.log(`${step} ${a.type}${a.dir ? ':' + a.dir : ''} ${bad ? 'BAD' : 'ok '} ${JSON.stringify({ pos: p.pos, dist: p.dist, on: p.zipOnScreen, blocked: p.blocked, camHit: p.camHit, beat: p.story })}`);
  if (bad || process.env.REPLAY_SHOTS === 'all') await h.shot(`step-${step}${bad ? '-bad' : ''}`);
}
await h.browser.close(); process.exit(0);
