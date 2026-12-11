// Task P1-L3 probe: the pause at the chime tower. Opens Chime Isle (beat chime), lets the area sit as a player would walk
// up (6 s real time, the game running), then taps the engine at the tower and times: the tap to Zip's ring showing (the
// engine tray visible), the longest main-thread task in that window, and the longest from the isle's load to the ring.
// Three runs.   node tools/probes/p1l3tower.mjs --input touch --root <build> --out <dir> [--viewport 844x390]
import { harness } from '../harness.mjs';
const h = await harness({ title: 'P1-L3 tower timing', outDefault: '/tmp/p1l3tower', tool: 'p1l3tower', lane: 'flow' });
const { page } = h;
await page.addInitScript(() => {
  window.__lt = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch { }
  document.addEventListener('pointerdown', () => { window.__tap ??= performance.now(); }, true);
  document.addEventListener('touchstart', () => { window.__tap ??= performance.now(); }, true);
  const poll = () => { if (window.__tap && !window.__ring && document.querySelector('.engine-tray:not([hidden])')) window.__ring = performance.now(); requestAnimationFrame(poll); }; requestAnimationFrame(poll);
});
const runs = [];
for (let i = 0; i < 3; i++) {
  await h.open('&title=0&beat=chime');
  const t0 = await page.evaluate(() => performance.now());
  for (let k = 0; k < 40 && !(await page.evaluate(() => !!window.__vlGuide?.beaconAt)); k++) await page.evaluate(() => window.__arcade.simulate(.5));
  const tw = await page.evaluate(() => window.__vlGuide.beaconAt?.toArray());
  await h.pose(tw[0], tw[2] + 3.2);
  await page.waitForTimeout(6000);
  await page.evaluate(() => { window.__tap = null; window.__ring = null; });
  await h.act('engine');
  await page.waitForFunction(() => !!window.__ring, null, { timeout: 60000 }).catch(() => {});
  const r = await page.evaluate(t0 => { const tap = window.__tap, ring = window.__ring, inW = window.__lt.filter(([s, d]) => s + d > tap && s < ring), since = window.__lt.filter(([s]) => s >= t0 && s < ring);
    return { tapToRing: ring && tap ? Math.round(ring - tap) : null, longestInTap: Math.round(Math.max(0, ...inW.map(x => x[1]))), longestSinceLoad: Math.round(Math.max(0, ...since.map(x => x[1]))), made: (window.__vlRulesMade ?? []).map(m => `${m.id} ${Math.round(m.ms)}${m.sliced ? ' sliced' : ''}`) }; }, t0);
  runs.push(r); console.log(`run ${i + 1}: tap to ring ${r.tapToRing} ms; longest task tap..ring ${r.longestInTap} ms; longest since the isle loaded ${r.longestSinceLoad} ms; rules made: ${r.made.join(', ')}`);
  await h.shot('ring-' + (i + 1));
}
const med = k => [...runs.map(r => r[k])].sort((a, b) => a - b)[1];
console.log(`median: tap to ring ${med('tapToRing')} ms; longest task at the tap ${med('longestInTap')} ms; longest since load ${med('longestSinceLoad')} ms`);
h.check('three runs timed', runs.every(r => r.tapToRing !== null), JSON.stringify(runs));
await h.finish();
