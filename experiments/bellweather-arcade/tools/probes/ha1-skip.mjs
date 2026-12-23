// (task HA1) A tap that skips the film at moments of the arrival: is he whole, faced, scarfed and lit as he should be? VL_LOOK=1 node tools/probes/ha1-skip.mjs <build>/out <out> <size> t1,t2,...
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size, at, extra = ''] = process.argv.slice(2), back = await takeLock('ha1');
try { for (const t of at.split(',').map(Number)) { let g; try {
  g = await openGame({ root, out: `${out}/${t}`, size, query: { film: 1, ...Object.fromEntries(new URLSearchParams(extra)) }, prep: page => page.addInitScript(() => { setInterval(() => { const f = window.__vlFilm; if (f?.playing && !window.__ha1go && f.t > 28) f.seek(20); }, 200); }) });
  await g.until('film', () => window.__vlFilm.playing && window.__vlFilm.t > 5, 90000); g.page.on('console', m => { const t = m.text(); if (/^\[film\]/.test(t)) g.log(t.slice(0, 900)); });
  if (/reduced=1/.test(extra)) await g.ev(() => { const r = document.getElementById('reduced'); if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); } });   // (less motion, by the game's own switch)
  await g.wait(5000);
  await g.ev(t => { window.__ha1go = 1; window.__vlFilm.seek(t); }, Math.min(t - .6, t)); if (t > 50.4) { await g.ev(() => window.__vlFilm.seek(49.5)); }
  await g.page.waitForFunction(t => window.__vlFilm.t >= t, t, { timeout: 60000 }); const b = size.split('x').map(Number); g.log('film at', await g.ev(() => window.__vlFilm.t)); await g.page.mouse.click(b[0] / 2, b[1] / 2);
  await g.page.waitForFunction(() => !window.__vlFilm.playing, null, { timeout: 60000 }); await g.wait(300); await g.still('after'); await g.wait(2200); await g.still('later');
  g.log('zip', await g.ev(() => { const z = window.__vlZipV3, r = window.__vlDebug.zipRig.root, m = {}; r.traverse(o => { if (o.isMesh) m[o.name] = [o.visible, o.castShadow, o.material.clippingPlanes?.length ?? 0]; }); return { ...z.state(), form: z.body?.state().form, meshes: m, exposure: window.__vlDebug.renderer.toneMappingExposure }; }));
} catch (e) { console.error(e); } finally { await g?.close(); } } } finally { back(); }
