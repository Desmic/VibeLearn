// (task JB1) does the lens come back to its own field of view after the film? Four times over one window each: the film is jumped to its hand-over, then a key is held at once, late, or never; from the title or not.
//   VL_LOOK=1 node tools/probes/jb1-lens-stuck.mjs --root <build>/out --out <folder> [--cases w0,none,w0,w0-title]
import { openGame, takeLock } from './lib/player.mjs'; import { writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, give = await takeLock('jb1'), all = [];
const prep = page => page.addInitScript(() => { let done = false; addEventListener('keydown', e => { if (!done && e.key === 'Shift') { done = true; e.stopImmediatePropagation(); } }, true); });
for (const [i, c] of arg('cases', 'w0,none,w2,w0-title,none-title,w0').split(',').entries()) { let g; try {
  const title = c.endsWith('-title'); g = await openGame({ root: arg('root'), out: `${arg('out')}/${i}-${c}`, size: arg('size', '1920x1080'), trace: false, query: { film: null, ...(title ? { title: null } : {}) }, prep });
  if (title) { await g.wait(3000); await g.page.click('.title-menu [data-act=start]', { noWaitAfter: true }); } await g.until('film', () => window.__vlFilm.playing, 60000);
  await g.ev(() => { const L = window.__f = [], t0 = performance.now(); let was = 0; window.__f0 = t0; const f = () => { const c = window.__vlDebug.camera, v = +c.fov.toFixed(1), a = window.__arcade.snapshot(); if (v !== was) { was = v; L.push([Math.round(performance.now() - t0), v, !!window.__vlPlay?.glide?.active, window.__vlFilm.playing ? 'film' : 'his', +a.position[2].toFixed(1)]); } requestAnimationFrame(f); }; f(); });
  if (arg('whole')) { for (let k = 0; k < 6000 && await g.ev(() => window.__vlFilm.playing); k++) await g.wait(40); } else { await g.until('may be skipped', () => window.__vlFilm.t > 4, 60000); await g.ev(() => window.__vlFilm.skip()); if (c.startsWith('early')) await g.page.keyboard.down('w'); for (let k = 0; k < 600 && await g.ev(() => window.__vlFilm.playing); k++) await g.wait(30); }
  const [W, H] = arg('size', '1920x1080').split('x').map(Number);
  if (c.startsWith('early')) { await g.wait(1000); await g.page.keyboard.up('w'); }
  if (c.startsWith('drag')) { await g.page.mouse.move(W * .6, H * .5); await g.page.mouse.down(); await g.page.mouse.move(W * .8, H * .55, { steps: 20 }); await g.wait(200); await g.page.mouse.up(); }
  if (c.startsWith('stick')) { const cdp = await g.page.context().newCDPSession(g.page), X = W * .16, Y = H * .66, send = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: X, y }] }); await send('touchStart', Y); await send('touchMove', Y - 54); await g.wait(1000); await send('touchEnd'); }
  if (c.startsWith('w2')) await g.wait(5500); if (c.startsWith('w')) { await g.page.keyboard.down('w'); await g.wait(1000); await g.page.keyboard.up('w'); } await g.wait(9000);
  const r = await g.ev(() => ({ fov: +window.__vlDebug.camera.fov.toFixed(1), log: window.__f })); await g.still('after'); all.push({ case: c, fov: r.fov, log: r.log }); g.log('CASE', c, 'FIELD OF VIEW 10 s on', r.fov, r.fov > 50 ? 'ITS OWN' : 'STUCK', JSON.stringify(r.log.filter((x, i, a) => i < 6 || i > a.length - 6 || i % 12 === 0)));
} catch (e) { console.error('CASE', c, e); } finally { await g?.close().catch(e => console.error(e.message)); } }
writeFileSync(arg('out') + '/cases.json', JSON.stringify(all)); await give?.(); console.log('JB1 LENS ENDED');
