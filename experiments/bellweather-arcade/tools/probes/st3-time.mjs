// Task ST3: frame times at the pool and the seal, the game alone (a timing run: never with VL_LOOK).
//   node tools/probes/st3-time.mjs --root <build>/out --out <folder> --size 1920x1080      last line: "ST3 TIME ENDED"
// Per place: the page's own frames over 8 s (rAF gaps), then the GPU timer over 20 draws. nvidia-smi is written down first.
import { execSync } from 'node:child_process'; import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }; let g = null;
if (process.env.VL_LOOK) throw new Error('a timing run has the game alone: leave VL_LOOK out');
const back = await takeLock('st3-time');
try {
  console.log('CARD BEFORE', execSync('nvidia-smi --query-gpu=memory.used,utilization.gpu,clocks.gr,power.draw --format=csv,noheader').toString().trim());
  g = await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { film: 0, music: 0, voices: 0, zip: 'v5', adaptive: 0, pf3: arg('at', 'inward') } });
  await g.wait(5000); await g.page.keyboard.press('Escape'); await g.wait(12000);
  const frames = () => g.page.evaluate(() => new Promise(res => { const ft = [], t0 = performance.now(); let last = t0; const f = n => { ft.push(n - last); last = n; if (n - t0 < 8000) requestAnimationFrame(f); else { const a = ft.slice(10).sort((p, q) => p - q), k = x => +a[Math.min(a.length - 1, Math.floor(a.length * x))].toFixed(1); res({ frames: a.length, median: k(.5), p90: k(.9), p99: k(.99), worst: k(1) }); } }; requestAnimationFrame(f); }));
  const gpu = () => g.page.evaluate(async () => { const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext) return null; const ms = [];
    for (let j = 0; j < 24; j++) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); for (let i = 0; i < 200; i++) { await new Promise(s => requestAnimationFrame(s)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; } if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && j > 3) ms.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
    ms.sort((a, b) => a - b); return ms.length ? { median: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * .9)].toFixed(2) } : null; });
  // where the page's own thread spends 5 s: the busy share, then self time by function, ms a frame
  const prof = async () => { const c = await g.page.context().newCDPSession(g.page); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 300 }); const n0 = await g.page.evaluate(() => { window.__n = 0; const f = () => { window.__n++; window.__nr = requestAnimationFrame(f); }; f(); return 0; });
    await c.send('Profiler.start'); await g.wait(5000); const { profile: p } = await c.send('Profiler.stop'); const n = await g.page.evaluate(() => { cancelAnimationFrame(window.__nr); return window.__n; }) - n0; const by = new Map(p.nodes.map(x => [x.id, x])), self = new Map(); let idle = 0, all = 0;
    p.samples.forEach((id, i) => { const d = (p.timeDeltas[i] ?? 0) / 1000, k = by.get(id).callFrame; all += d; if (k.functionName === '(idle)') { idle += d; return; } const key = `${k.functionName || '(anon)'} ${(k.url || '').split('/').pop()}:${k.lineNumber + 1}`; self.set(key, (self.get(key) ?? 0) + d); });
    return { frames: n, busy: +(1 - idle / all).toFixed(2), msAFrame: +((all - idle) / n).toFixed(1), top: [...self].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${(v / n).toFixed(2)}`) }; };
  const places = arg('at', 'inward') === 'seal' ? [['seal', 2.5, -41.4]] : [['bridge end', 2.5, -25.6], ['pool', 2, -28.6], ['by the boat', -.7, -32]];
  for (const [n, x, z] of places) { await g.goTo(x, z, 14000); await g.wait(3500); const f = await frames(), u = await gpu(); await g.page.screenshot({ path: `${arg('out')}/${n.replace(/ /g, '-')}.jpg`, type: 'jpeg', quality: 80 }); console.log('PROFILE', n, JSON.stringify(await prof())); console.log('TIME', arg('size'), n, JSON.stringify({ f, gpu: u, renderer: await g.page.evaluate(() => { const c = window.__vlDebug.renderer.getContext(), e = c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; }) })); }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); console.log('ST3 TIME ENDED'); }
