// (task FM1) What passes the film and what does not: VL_CHIP=intel node tools/probes/fm1-pass.mjs <build>/out <out folder> [touch|key]
// A tap, a brush, a rest at the frame's edge, a short key, Escape: the film goes on. A hold: Zip whole, control given, and the finger or key still down is not the game's.
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, kinds = 'touch,key'] = process.argv.slice(2), back = await takeLock('fm1'); let bad = 0;
try { for (const kind of kinds.split(',')) { let g; try {
  g = await openGame({ root, out: `${out}/${kind}`, size: '844x390', query: { film: 1 }, prep: page => page.addInitScript(() => { setInterval(() => { const f = window.__vlFilm; if (f?.playing && !window.__fm1go && f.t > 28 && f.t < 40) f.seek(20); }, 200); }) });
  const ok = (name, v, more = '') => { if (!v) bad++; g.log(v ? 'ok  ' : 'FAIL', name, more); };
  await g.until('film', () => window.__vlFilm.playing && window.__vlFilm.t > 19, 300000); await g.wait(4000);
  const cdp = await g.page.context().newCDPSession(g.page), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] }), on = () => g.ev(() => [window.__vlFilm.playing, window.__vlFilm.t]);
  const runs = async name => { await g.wait(500); const [p, t] = await on(); ok(name + ' leaves the film running', p && t < 40, `film at ${t}`); };
  if (kind === 'touch') {
    await T('touchStart', 420, 200); await g.wait(90); await T('touchEnd'); await g.wait(250); await g.still('after-a-tap'); await runs('a tap');
    for (let i = 0; i < 4; i++) { await T('touchStart', 300 + i * 40, 150); await g.wait(60); await T('touchEnd'); await g.wait(80); } await runs('four taps in a row');
    await T('touchStart', 200, 200); for (let i = 1; i < 12; i++) { await T('touchMove', 200 + i * 30, 200 + i * 4); await g.wait(200); } await T('touchEnd'); await runs('a long brush across');
    await T('touchStart', 6, 300); await g.wait(2600); await T('touchEnd'); await runs('a hand resting on the edge');
  } else {
    await g.page.keyboard.press('Space', { delay: 90 }); await runs('a short key'); await g.page.keyboard.press('Escape', { delay: 90 }); await runs('Escape'); await g.page.keyboard.down('Shift'); await g.wait(2200); await g.page.keyboard.up('Shift'); await runs('Shift held');
  }
  const zipAt = () => g.ev(() => { const r = window.__vlDebug.zipRig.root.position; return [r.x, r.z]; }), said = () => g.ev(() => document.querySelector('.say-line input, #say input, input[type=text]')?.value ?? '');
  await g.ev(() => { window.__fm1heard = []; for (const e of ['pointerdown', 'pointerup', 'click', 'keydown', 'keyup']) window.addEventListener(e, x => window.__fm1heard.push([x.type, x.code ?? '', window.__vlFilm.playing])); });
  if (kind === 'touch') await T('touchStart', 420, 200); else await g.page.keyboard.down('KeyW');
  await g.wait(700); await g.still('half-held'); await g.until('it passed', () => window.__vlFilm.t > 60 || !window.__vlFilm.playing, 30000); g.log('film at', await on());
  if (kind === 'key') for (let i = 0; i < 10; i++) { await g.page.keyboard.down('KeyW'); await g.wait(100); }   // (a key held repeats)
  await g.until('control', () => !window.__vlFilm.playing, 60000); const a = await zipAt(); if (kind === 'key') for (let i = 0; i < 12; i++) { await g.page.keyboard.down('KeyW'); await g.wait(100); } else await g.wait(1200); const b = await zipAt();
  ok('still held, it is not the game\'s', Math.hypot(a[0] - b[0], a[1] - b[1]) < .05, JSON.stringify([a, b])); ok('the game heard none of it', (await g.ev(() => window.__fm1heard.length)) === 0, JSON.stringify(await g.ev(() => window.__fm1heard.slice(0, 6))));
  if (kind === 'touch') await T('touchEnd'); else await g.page.keyboard.up('KeyW'); await g.wait(1500); await g.still('after');
  const z = await g.ev(() => { const s = window.__vlZipV3?.state?.() ?? {}; let scarf = null; window.__vlDebug.zipRig.root.traverse(o => { if (o.name === 'ZipScarf') scarf = o.visible; }); return { ...s, seen: window.__vlDebug.zipRig.root.visible, scarf, layer: document.querySelector('.vl-film-layer')?.style.display, left: document.querySelectorAll('.vl-film-layer svg').length, film: document.getElementById('app').className }; });
  g.log('zip', z); ok('Zip is whole', z.seen && z.scarf && !z.acting); ok('nothing of the ring is left', z.left === 0); ok('the film is gone', z.layer === 'none' && !/vl-film\b(?!-)/.test(z.film));
  const c = await zipAt(); await g.page.keyboard.down('KeyW'); await g.wait(1500); await g.page.keyboard.up('KeyW'); const d = await zipAt(); ok('and a new press walks', Math.hypot(c[0] - d[0], c[1] - d[1]) > .15, JSON.stringify([c, d]));
} catch (e) { bad++; console.error(e); } finally { await g?.close(); } } } finally { back(); } console.log(bad ? `${bad} FAILED` : 'all as asked'); process.exitCode = bad ? 1 : 0;
