// Task AG1: the same frame measure with the pieces off (&pieces=0), on with the wheel shut, and on with the wheel open.
// One fixed view by the pool, 4 s of rAF intervals each, plus the main thread's busy time a frame (CDP Performance metrics).
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.AG1_OUT || 'quality/ag1/frames'; mkdirSync(OUT, { recursive: true });
  const wait = ms => page.waitForTimeout(ms), out = [];
  await page.waitForFunction(() => !!window.__vlPlay && !!window.__vlRun, null, { timeout: 60000 });
  await wait(4000); await page.evaluate(() => window.__vlPlay.closeLine?.());
  const v = await page.evaluate(() => window.__arcade.snapshot().view);
  await page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, -.35, p, z, -.35), [v.pitch, v.zoom]); await wait(6000);
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  const metric = async () => { const m = (await cdp.send('Performance.getMetrics')).metrics; const g = k => m.find(x => x.name === k)?.value ?? 0; return { task: g('TaskDuration'), script: g('ScriptDuration') }; };
  const measure = async label => {
    const a = await metric();
    const ft = await page.evaluate(ms => new Promise(res => { const a = []; let l = performance.now(); const t0 = l; const f = now => { a.push(now - l); l = now; if (now - t0 < ms) requestAnimationFrame(f); else res(a); }; requestAnimationFrame(f); }), 4000);
    const b = await metric(); const s = ft.slice(3).sort((x, y) => x - y), q = p => +s[Math.floor(p * (s.length - 1))].toFixed(2);
    const r = { label, n: s.length, median: q(.5), p90: q(.9), p99: q(.99), taskMsPerFrame: +((b.task - a.task) * 1000 / ft.length).toFixed(2), scriptMsPerFrame: +((b.script - a.script) * 1000 / ft.length).toFixed(2),
      pieces: await page.evaluate(() => window.__vlPlay.pieces?.cost ?? null) };
    out.push(r); console.log(JSON.stringify(r));
  };
  const has = await page.evaluate(() => !!window.__vlPlay.pieces && new URLSearchParams(location.search).get('pieces') !== '0');
  await page.evaluate(() => window.__vlPlay.pieces?.resetCost?.());
  await measure(has ? 'pieces on, wheel shut' : 'pieces off (before)');
  if (has) {
    await page.evaluate(() => window.__vlPlay.pieces.hold()); await wait(1500);
    await page.evaluate(() => window.__vlPlay.pieces.resetCost());
    await measure('pieces on, wheel open (' + (await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen)) + ')');
    await page.screenshot({ path: OUT + '/wheel-open.png' });
  }
  writeFileSync(OUT + '/frames' + (has ? '' : '-off') + '.json', JSON.stringify(out, null, 1));
};
