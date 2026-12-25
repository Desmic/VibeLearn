// (task FM1, from ha1-film.mjs) One look run with everything in it: node tools/probes/fm1-film.mjs <build>/out <out folder> <size> <from:to:step>[,<from:to:step>…]
// The film is held between 20 and 28 s until its programs are linked; then each stretch is played from a seek and every picture Chrome shows is taken; the
// ones nearest the film times asked for are kept (f-<time>.jpg). VL_LOOK=1. Stills only: nothing about speed or sound may be read from it.
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
// `<out folder>.json` { parts, pick, views: [[name, [x,y,z], [x,y,z]], …] }, read when the turn comes, stands before the arguments (a queued run can be told more)
import { existsSync, readFileSync } from 'node:fs';
const [root, out, size, parts0] = process.argv.slice(2), back = await takeLock('fm1'); let g;
const more = existsSync(out + '.json') ? JSON.parse(readFileSync(out + '.json', 'utf8')) : {}, parts = more.parts ?? parts0;
try {
  g = await openGame({ root, out, size, query: { film: 1 }, prep: page => page.addInitScript(() => { setInterval(() => { const f = window.__vlFilm; if (f?.playing && !window.__fm1go && f.t > 28) f.seek(20); }, 200); }) });
  await g.until('film', () => window.__vlFilm.playing && window.__vlFilm.t > 19, 240000); g.page.on('console', m => { const t = m.text(); if (/^\[film\]/.test(t)) g.log(t.slice(0, 700)); });
  await g.until('the saying is made', () => window.__vlFilm.saying?.()?.sound !== false, 60000).catch(() => {}); await g.wait(6000); g.log('saying', await g.ev(() => window.__vlFilm.saying?.() ?? null));
  const cdp = await g.page.context().newCDPSession(g.page);
  await g.ev(() => { const L = window.__fm1 = []; const f = () => { requestAnimationFrame(f); L.push([Date.now() / 1000, window.__vlFilm.t]); }; f(); window.__fm1go = 1; });
  // FM1_PICK=t:x:y,... what solid thing stands at a point of the picture (shares of the frame), by the game's own pick
  for (const pk of (more.pick ?? process.env.FM1_PICK ?? '').split(',').filter(Boolean)) { const [t, x, y] = pk.split(':').map(Number); await g.ev(t => window.__vlFilm.seek(t), t); await g.page.waitForFunction(t => window.__vlFilm.t > t, t, { timeout: 60000 }); g.log('pick', pk, await g.ev(([x, y]) => (window.__arcade?.pick ?? window.__vlDebug?.pick)?.(x * 2 - 1, 1 - y * 2) ?? 'nothing solid', [x, y])); }
  for (const part of parts.split(',')) { const [from, to, step] = part.split(':').map(Number), frames = [], take = f => { frames.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); };
    await g.ev(t => { window.__fm1.length = 0; window.__vlFilm.seek(t); }, from); cdp.on('Page.screencastFrame', take); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, everyNthFrame: 1 });
    await g.page.waitForFunction(t => window.__vlFilm.t >= t || !window.__vlFilm.playing, to + .15, { timeout: 200000 }); await cdp.send('Page.stopScreencast'); cdp.off('Page.screencastFrame', take);
    const L = await g.ev(() => window.__fm1.slice()), T = frames.map(([s, d]) => { let i = 0; while (i < L.length - 1 && L[i + 1][0] <= s) i++; return [L[i][1], d]; }).filter(x => x[0] >= from - .2); g.log('pictures', T.length, 'film', T[0]?.[0], T.at(-1)?.[0]);
    for (let w = from; w <= to + 1e-6; w += step) { let b = T[0]; for (const x of T) if (Math.abs(x[0] - w) < Math.abs(b[0] - w)) b = x; if (!b) break; writeFileSync(`${out}/f-${w.toFixed(2).padStart(5, '0')}.jpg`, Buffer.from(b[1], 'base64')); if (Math.abs(b[0] - w) > .2) g.log('far off', w, b[0]); }
    await g.ev(() => window.__vlFilm.seek(20)); }
  if (more.views) { await g.ev(() => window.__vlFilm.seek(60)); await g.until('the film is over', () => !window.__vlFilm.playing, 60000); await g.wait(4000); await g.still('first-view');   // the player's own view, then the lens held where asked
    for (const [n, p, l, at] of more.views) { await g.ev(([p, l]) => window.__arcade.frame(p, l), [p, l]); await g.wait(2500); await g.still(n); for (const [x, y] of at ?? []) g.log('pick in', n, x, y, await g.ev(([x, y]) => window.__arcade.pick(x * 2 - 1, 1 - y * 2), [x, y])); } await g.ev(() => window.__arcade.frame(null)); }
  g.log('done');
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close(); back(); }
