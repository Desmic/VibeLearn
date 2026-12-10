// Task P1-L2 probe: load and per-cast time in the browser. Three loads of the title: when the game's stations are all
// made (ms from navigation) and the longest main-thread task before then. Then, per ladder machine, the first time it is
// touched (lazy rules are made then) and a cast on its winning ring (median of 5, the station's own act).
//   node tools/probes/p1l2time.mjs --input touch --root <build> --out <dir>
import { harness } from '../harness.mjs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const h = await harness({ title: 'P1-L2 timing', outDefault: '/tmp/p1l2time', tool: 'p1l2time', lane: 'flow' });
const { page } = h;
const root = path.resolve(process.argv[process.argv.indexOf('--root') + 1] ?? 'out'), imp = p => import(pathToFileURL(path.join(root, 'src', p)).href);
const K = await imp('kit/ladder.js'), chime = await imp('worlds/stop3-chime.js'), loom = await imp('worlds/stop2-loom.js');
await page.addInitScript(() => {
  window.__lt = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { }
  const iv = setInterval(() => { if (window.__vlStations?.['chime-knot'] && window.__vlStations?.['relay-contact']) { window.__stReady = performance.now(); clearInterval(iv); } }, 5);
});
const loads = [];
for (let i = 0; i < 3; i++) {
  await h.open('');
  const r = await page.evaluate(() => { const ready = window.__stReady ?? null, before = window.__lt.filter(([s]) => ready === null || s < ready); return { ready: ready && Math.round(ready), longest: Math.max(0, ...before.map(x => x[1])), sum: before.reduce((a, x) => a + x[1], 0), made: (window.__vlRulesMade ?? null) && window.__vlRulesMade.map(m => m.id + ' ' + Math.round(m.ms)) }; });
  loads.push(r); console.log(`load ${i + 1}: stations made at ${r.ready} ms; longest task before then ${r.longest} ms; long tasks before then ${r.sum} ms; lazy rules made by the title: ${r.made ? r.made.join(', ') || 'none' : 'n/a (no lazy rules)'}`);
}
h.check('three loads timed', loads.every(l => l.ready), JSON.stringify(loads));
const med = xs => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const machines = [['loom-ring', loom.LOOM_RING_STATION], ['skiff-knot', loom.KNOT_STATION], ['chime-lock', chime.CHIME_LOCK_STATION, 'cold'], ['chime-bard', chime.CHIME_BARD_STATION, 'warm'], ['chime-knot', chime.CHIME_KNOT_STATION, 'cold']];
for (const [id, S, notch] of machines) {
  const route = K.ladderRoute(S.content.ladder, S.content.target.split(' '), notch), before = route.slice(0, route.lastIndexOf('cast'));
  const r = await page.evaluate(([id, before]) => {
    const st = window.__vlStations[id]; let t = performance.now(); st.allowed('cast'); const first = performance.now() - t; const casts = [];
    for (let i = 0; i < 5; i++) { st.restore(before); t = performance.now(); st.act('cast'); casts.push(performance.now() - t); }
    st.restore([]); return { first, casts };
  }, [id, before]);
  const made = await page.evaluate(id => (window.__vlRulesMade ?? []).filter(m => m.id === window.__vlStations[id].spec.rules).map(m => Math.round(m.ms)), id);
  console.log(`${id.padEnd(11)} rules made on first touch: ${made.length ? made[0] + ' ms' : 'no (made at load)'};`, ` first touch ${r.first.toFixed(1)} ms; a cast ${med(r.casts).toFixed(2)} ms (median of 5: ${r.casts.map(x => x.toFixed(2)).join(' ')})`);
  h.check(`${id}: timed`, true, JSON.stringify(r));
}
await h.finish();
