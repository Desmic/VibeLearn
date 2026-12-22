// Task HT1: how long one named function holds the page at a stretch, in the running game (Chrome's sampling profiler, 200 us). From the page's
// first ready moment through the taking and a few made things (each a solid put down: the ground is asked again).
//   node tools/probes/ht1-fn.mjs --root <build>/out --out quality/ht1/<label> --size 844x390 --fn prewarm,tickWarm,sealPockets     (takes the game lock itself)
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, size = arg('size', '844x390'), fns = arg('fn', 'prewarm,tickWarm,sealPockets').split(',');
const back = await takeLock('ht1'); let g;
try {
  g = await openGame({ root: arg('root'), out: `${arg('out')}-fn-${size.split('x')[0]}`, size, query: { film: 0, run: 'warden', music: 0, voices: 0 } });
  const cdp = await g.page.context().newCDPSession(g.page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  await g.until('control back', () => window.__vlRun.phase === 'after', 90000);
  for (const w of ['bridge', 'kite', 'lantern', 'garden']) { await g.ev(w => window.__vlDream.send(w), w); await g.wait(1500); await g.goTo(1.25, .6, 3000); await g.goTo(0, 2.5, 3000); }
  const { profile: P } = await cdp.send('Profiler.stop'), N = new Map(P.nodes.map(n => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const c of n.children ?? []) up.set(c, n.id);
  const inFn = (id, f) => { for (let q = id; q !== undefined; q = up.get(q)) if (N.get(q).callFrame.functionName === f) return true; return false; };
  for (const f of fns) { const memo = new Map(), runs = []; let run = 0, at = 0, t = P.startTime; P.samples.forEach((id, i) => { t += P.timeDeltas[i]; const d = (P.timeDeltas[i + 1] ?? 0) / 1000; let y = memo.get(id); if (y === undefined) memo.set(id, y = inFn(id, f)); if (y) { if (!run) at = t; run += d; } else if (run) { runs.push([+run.toFixed(1), +((at - P.startTime) / 1e6).toFixed(1)]); run = 0; } });
    runs.sort((a, b) => b[0] - a[0]); g.log(f, 'stretches', String(runs.length), 'all ms', runs.reduce((s, r) => s + r[0], 0).toFixed(1), 'longest [ms, at s]', JSON.stringify(runs.slice(0, 6))); }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close(); back(); }
