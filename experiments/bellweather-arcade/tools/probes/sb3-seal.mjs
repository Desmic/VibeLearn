// Task SB3, the seal's picture (AS1226-01 to -04). The tide is placed by hand, so that before and after are the same moments.
//   look:  VL_LOOK=1 node tools/probes/sb3-seal.mjs --root <build>/out --out <folder> --size 1920x1080 [--only low,high]
//   time:  node tools/probes/sb3-seal.mjs --time 1 --root <build>/out --out <folder> --size 1920x1080      (the game alone)
import { execSync } from 'node:child_process'; import fs from 'node:fs'; import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, out = arg('out'), size = arg('size', '1920x1080'), time = !!arg('time'); let g = null;
if (time && process.env.VL_LOOK) throw new Error('a timing run has the game alone'); fs.mkdirSync(out, { recursive: true });
const back = await takeLock('SB3');
try {
  if (time) console.log('CARD BEFORE', execSync('nvidia-smi --query-gpu=memory.used,utilization.gpu,clocks.gr,power.draw --format=csv,noheader').toString().trim());
  g = await openGame({ root: arg('root'), out, size, query: { film: 0, music: 0, voices: 0, zip: 'v5', adaptive: 0, pf3: 'seal', ...Object.fromEntries(new URLSearchParams(arg('query', ''))) } });
  await g.wait(5000); await g.page.keyboard.press('Escape'); await g.wait(1500);
  // (with nothing to pass, Escape opens the pause menu: go on)
  if (await g.page.evaluate(() => { const r = document.getElementById('resume'), b = r?.getBoundingClientRect(); if (!b || !b.width || getComputedStyle(r).visibility === 'hidden') return false; r.click(); return true; })) console.log('MENU WAS OPEN, CONTINUED'); await g.wait(9000);
  if (await g.page.evaluate(() => { const b = document.getElementById('resume')?.getBoundingClientRect(); return !!b && b.width > 0 && getComputedStyle(document.getElementById('resume')).visibility !== 'hidden'; })) throw new Error('the menu is still open');
  const put = (id, part, k, height = 2.2) => g.page.evaluate(a => { const c = window.__vlPlay.contest; c.byHand = true; c.tide.set(a.id ? a : null); }, { id, part, k, height });
  const shot = n => g.page.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 86 });
  await put(null); await g.goTo(2.5, -41.6, 14000); await g.face(2.5, -46.4).catch(() => {}); await g.wait(3000);
  if (time) {
    const frames = () => g.page.evaluate(() => new Promise(res => { const ft = [], t0 = performance.now(); let last = t0; const f = n => { ft.push(n - last); last = n; if (n - t0 < 8000) requestAnimationFrame(f); else { const a = ft.slice(10).sort((p, q) => p - q), k = x => +a[Math.min(a.length - 1, Math.floor(a.length * x))].toFixed(1); res({ frames: a.length, median: k(.5), p90: k(.9), p99: k(.99) }); } }; requestAnimationFrame(f); }));
    const gpu = () => g.page.evaluate(async () => { const gl = window.__vlDebug.renderer.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext) return null; const ms = [];
      for (let j = 0; j < 34; j++) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); for (let i = 0; i < 200; i++) { await new Promise(s => requestAnimationFrame(s)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; } if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && j > 3) ms.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
      ms.sort((a, b) => a - b); return { median: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * .9)].toFixed(2) }; });
    if (arg('time') === '2') {   // none, low and high turn about, ten rounds: what the tide itself costs, whatever the machine's own drift
      const one = () => g.page.evaluate(async () => { const gl = window.__vlDebug.renderer.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), ms = [], ft = []; let last = performance.now();
        const t0 = last; while (performance.now() - t0 < 2500) { const n = await new Promise(s => requestAnimationFrame(s)); ft.push(n - last); last = n; }
        for (let j = 0; j < 14; j++) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); for (let i = 0; i < 200; i++) { await new Promise(s => requestAnimationFrame(s)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; } if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && j > 2) ms.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
        const f = ft.slice(5); return { ms, mean: f.reduce((a, b) => a + b, 0) / f.length }; });
      const R = { none: [], low: [], high: [] }, F = { none: [], low: [], high: [] }, med = a => { const b = [...a].sort((p, q) => p - q); return +b[b.length >> 1].toFixed(2); };
      for (let r = 0; r < 10; r++) for (const n of (r % 2 ? ['high', 'low', 'none'] : ['none', 'low', 'high'])) { if (n === 'none') await put(null); else await put(n, 'run', n === 'low' ? .8 : .55); await g.wait(500); const x = await one(); R[n].push(med(x.ms)); F[n].push(x.mean); }
      const d = n => med(R[n].map((v, i) => v - R.none[i])), e = n => med(F[n].map((v, i) => v - F.none[i]));
      console.log('TURNS', size, JSON.stringify({ gpu: { none: med(R.none), low: med(R.low), high: med(R.high) }, gpuAdds: { low: d('low'), high: d('high') }, frameMean: { none: med(F.none), low: med(F.low), high: med(F.high) }, frameAdds: { low: e('low'), high: e('high') } }));
    } else
    for (const [n, ...a] of [['none', null], ['low', 'low', 'run', .8], ['high', 'high', 'run', .55], ['none again', null], ['high again', 'high', 'run', .55]]) { await put(...a); await g.wait(1500); console.log('TIME', size, n, JSON.stringify({ f: await frames(), gpu: await gpu() })); }
    console.log('CARD AFTER', execSync('nvidia-smi --query-gpu=memory.used,utilization.gpu,clocks.gr,power.draw --format=csv,noheader').toString().trim());
  } else {
    const only = (arg('only', 'low,high,near') ?? '').split(',');
    const run = async (id, list, tag) => { for (const [part, k] of list) { await put(id, part, k); await g.wait(420); await shot(`${tag}-${part}-${Math.round(k * 100)}`); } };
    if (only.includes('low')) await run('low', [['gather', 1], ['run', .4], ['run', .95], ['home', .6]], 'low');
    if (only.includes('high')) { await run('high', [['gather', .3], ['gather', .65], ['gather', 1], ['run', .3], ['run', .6], ['run', .95], ['home', .15], ['home', .4], ['home', .8]], 'high'); await put(null); await g.wait(1500); await shot('high-gone'); }
    if (only.includes('duel')) {   // his choosing: the speakers' lines, his ring, what he can say (AS1226-03); and a line of speech as it goes (AS1226-01)
      await g.page.evaluate(() => { const c = window.__vlPlay.contest; c.byHand = false; c.skip(); }); await g.goTo(2.3, -43.2, 9000); await g.face(2.5, -46.4).catch(() => {});
      for (let i = 0; i < 34; i++) { await g.wait(900); if (i === 9) await g.page.evaluate(() => window.__vlPlay.inward.touch('door')); await shot('duel-' + String(i).padStart(2, '0')); }
      console.log('GHOSTS', JSON.stringify(await g.page.evaluate(() => ({ g: window.__vlPlay.inward.ghosts, w: window.__vlPlay.inward.words, s: window.__vlPlay.seal?.state }))));
    }
    if (only.includes('live')) {   // the round as it is played: the water comes by its own rules, then he argues it open, and the seal opens
      const st = () => g.page.evaluate(() => ({ s: window.__vlPlay.seal?.state, x: window.__vlPlay.seal?.exchange, l: window.__vlPlay.seal?.losses, g: window.__vlPlay.inward.ghosts.filter(q => q.usable).map(q => q.word), f: +window.__vlPlay.contest.tide.front.toFixed(2) }));
      await g.page.evaluate(() => { window.__vlPlay.contest.byHand = false; }); await g.goTo(2.3, -42.6, 9000); await g.face(2.5, -46.4).catch(() => {});
      if (!only.includes('quick')) for (let i = 0, n = 0; i < 90 && n < 14; i++) { const f = (await st()).f; if (f > .2) { await shot('live-' + String(n++).padStart(2, '0')); await g.wait(350); } else await g.wait(300); }
      await g.page.evaluate(() => window.__vlPlay.contest.skip()); await g.goTo(2.3, -43.2, 9000); await g.face(2.5, -46.4).catch(() => {});
      const until = async (f, sec) => { for (let i = 0; i < sec * 5; i++) { const q = await st(); if (f(q)) return q; await g.wait(200); } console.log('NEVER', String(f)); return st(); }, touch = id => g.page.evaluate(id => window.__vlPlay.inward.touch(id), id);
      for (let i = 0; i < 9; i++) { const q = await until(q => q.s === 'exchange' || q.s === 'won', 25); if (q.s === 'won') break; const x = q.x; if (x === 1) { await touch('sleeper'); await until(q => q.g.includes('rest') || q.s !== 'exchange', 12); await shot('say-1'); await g.sayGhost('rest').catch(() => {}); }
        else { await g.wait(900); await touch('door'); await g.wait(2600); await shot('say-' + x); if ((await st()).s === 'exchange' && x === 2) await touch('door'); } const e = await until(q => q.s !== 'exchange', 25); console.log('PLAYED', x, JSON.stringify(e)); }
      console.log('ENDED', JSON.stringify(await st())); const v0 = Date.now(); while (Date.now() - v0 < 16000) { await shot('open-' + String(Date.now() - v0).padStart(5, '0')); await g.wait(120); }
    }
    if (only.includes('near')) { await g.goTo(1.9, -43.4, 9000); await g.wait(1500); await run('high', [['gather', 1], ['run', .5], ['run', .8], ['home', .4]], 'near'); }
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); console.log('SB3 SEAL ENDED'); }
