// (task HA1, HA1-R13) How long the film's frames are round the moment the paving's picture is taken (50.1 s). A TIMING run: the game alone, no VL_LOOK.
//   node tools/probes/ha1-low.mjs <build>/out <out> <size> <loads> [query k=v&k=v]      (each load is a fresh page: a program is made once a page)
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', loads = '3', extra = 'quality=low'] = process.argv.slice(2), back = await takeLock('ha1');
try { for (let n = 1; n <= +loads; n++) { let g; try {
  g = await openGame({ root, out: `${out}/${n}`, size, query: { film: 1, ...Object.fromEntries(new URLSearchParams(extra)) }, trace: false, prep: page => page.addInitScript(() => { setInterval(() => { const f = window.__vlFilm; if (f?.playing && !window.__ha1go && f.t > 28) f.seek(20); }, 200); }) });
  await g.until('film', () => window.__vlFilm.playing && window.__vlFilm.t > 5, 90000); await g.wait(8000);
  await g.ev(() => { const L = window.__f = []; let was = performance.now(); const f = now => { requestAnimationFrame(f); L.push([window.__vlFilm.t, now - was, window.__vlDebug.renderer.info.programs.length]); was = now; }; requestAnimationFrame(f); window.__ha1go = 1; window.__vlFilm.seek(46); });
  await g.page.waitForFunction(() => window.__vlFilm.t >= 51.4, null, { timeout: 60000 });
  const r = await g.ev(() => { const L = window.__f.filter(x => x[0] > 48 && x[0] < 51.4), ms = L.map(x => x[1]).sort((a, b) => a - b), at = (a, b) => L.filter(x => x[0] >= a && x[0] <= b), top = l => l.reduce((m, x) => x[1] > m[1] ? x : m, [0, 0, 0]);
    return { frames: L.length, median: +ms[ms.length >> 1].toFixed(1), p95: +ms[ms.length * .95 | 0].toFixed(1), longest_50_0_to_50_35: top(at(50, 50.35)).map(x => +x.toFixed(2)), longest_elsewhere: top(L.filter(x => x[0] < 50 || x[0] > 50.35)).map(x => +x.toFixed(2)), programs: [L[0]?.[2], L.at(-1)?.[2]], tier: document.documentElement.dataset.tier ?? null }; });
  g.log('LOW load ' + n, r);
} catch (e) { console.error(e); } finally { await g?.close(); } } } finally { back(); }
