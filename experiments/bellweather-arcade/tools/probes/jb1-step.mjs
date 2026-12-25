// (task JB1) one look at the checkout's own build after a joining step: the film through, the court's first view, a short walk across it, the first word.
//   VL_LOOK=1 node tools/probes/jb1-step.mjs <build>/out <out folder> <size> [query]      (a look run: no numbers of speed)
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size, q = ''] = process.argv.slice(2), back = await takeLock('jb1');
// the page's first key (openGame's own, for the sound) would skip the film
const prep = page => { page.on('pageerror', e => console.log('STACK', e.stack)); return page.addInitScript(() => { let d = false; addEventListener('keydown', e => { if (!d && e.key === 'Shift') { d = true; e.stopImmediatePropagation(); } }, true); }); };
let g; try {
  g = await openGame({ root, out, size, query: { film: null, ...Object.fromEntries(new URLSearchParams(q)) }, prep });
  const st = n => g.still(n), at = () => g.ev(() => window.__arcade.snapshot().position.map(v => +v.toFixed(1)));
  g.log('FILM STARTS', await g.until('film starts', () => window.__vlFilm.playing, 25000)); await g.wait(2000);
  for (let i = 0; i < 16 && await g.ev(() => window.__vlFilm.playing); i++) { await st('film-' + String(i).padStart(2, '0')); await g.wait(6500); }
  g.log('FILM ENDS', await g.until('film over', () => !window.__vlFilm.playing, 60000)); await st('first-view-0s'); await g.wait(2500); await st('first-view'); await g.wait(5000); await st('first-view-8s');
  g.log('pieces', await g.ev(() => { const W = window; return { light: W.__vlLight ? Object.keys(W.__vlLight) : null, ground: !!W.__vlGround, gate: W.__vlTownGate ? { gate: !!W.__vlTownGate.gate, oldShown: W.__vlTownGate.old?.group?.visible ?? null } : null, figures: W.__vlFigureLight ? { live: !!W.__vlFigureLight.live } : null }; }));
  await g.say('a red kite'); await g.wait(3500); await st('first-word'); g.log('THINGS', await g.ev(() => window.__vlPlay.things.length));
  for (const [n, x, z, fx, fz] of [['walk-gardener', 3.2, 3.2, 5, 6], ['walk-middle', 0, 1.5, 0, -6], ['walk-north', 1.7, -2.6, 2.4, -9], ['walk-west', -3, 3.4, -7, 3], ['walk-back', -2.6, 6, 1.7, -4]]) {
    if (await g.ev(() => !!window.__vlDream.line.isOpen)) { await g.page.keyboard.press('Escape'); await g.wait(300); }
    const go = g.goTo(x, z, 9000); await g.wait(700); await st(n + '-moving'); const ok = await go; await g.face(fx, fz); await g.wait(2200); await st(n); await g.wait(250); await st(n + '-again'); g.log(n, ok, await at());
  }
  await g.say('lantern'); await g.wait(3000); await st('lantern'); g.log('THINGS', await g.ev(() => window.__vlPlay.things.length)); g.log('gl error', await g.ev(() => window.__vlDebug.renderer.getContext().getError()));
} catch (e) { console.log('BROKE', String(e.stack ?? e).slice(0, 600)); process.exitCode = 1; } finally { await g?.close().catch(() => {}); back(); }
