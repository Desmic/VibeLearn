// (task JB1) SK1226-02: from the film's last frame to the court being his. A TIMING run, the game alone on the card:  node tools/probes/jb1-film-end.mjs --root <build>/out --out <folder> --size 1920x1080
// The film is played whole. As soon as it hands over, the up arrow is held (his say line is open there and takes the letters), and the first frame with him 1 cm further on is the answer. Then 45 s stood and looked at.
import { mkdirSync, writeFileSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, out = arg('out'), look = process.env.VL_LOOK === '1'; mkdirSync(out, { recursive: true });
const give = await takeLock('jb1'); let g;
const prep = page => page.addInitScript(() => { let done = false; addEventListener('keydown', e => { if (!done && e.key === 'Shift') { done = true; e.stopImmediatePropagation(); } }, true); });   // (openGame's own first key would skip the film)
try {
  g = await openGame({ root: arg('root'), out, size: arg('size', '1920x1080'), trace: false, stills: false, query: { film: null }, prep });
  await g.until('film plays', () => window.__vlFilm.playing, 30000);
  await g.ev(() => { const M = window.__m = { frames: [], says: [], end: null, handed: null, key: null, moved: null, line: null }; let last = performance.now(), from = null, was = '';
    addEventListener('keydown', e => { if (e.key === 'ArrowUp' && M.key === null) { M.key = e.timeStamp; from = window.__arcade.snapshot().position; } }, true);
    const f = n => { const on = window.__vlFilm.playing, t = performance.now(); if (on) M.end = n; else { if (M.handed === null) M.handed = n; if (n - M.handed < 50000) M.frames.push([Math.round(n - M.end), +(n - last).toFixed(1)]); const p = window.__arcade.snapshot().position; if (from && M.moved === null && Math.hypot(p[0] - from[0], p[2] - from[2]) > .01) M.moved = n; if (M.line === null && window.__vlDream.line.isOpen) M.line = n;
        const h = window.__vlDebug.held(), s = JSON.stringify([!!h?.free, h?.says ?? null, window.__vlRun.phase, window.__vlRun.step ?? null]); if (s !== was) { was = s; M.says.push([Math.round(n - M.end), s]); } } last = n; void t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  for (const t0 = Date.now(); Date.now() - t0 < 300000 && await g.ev(() => window.__vlFilm.playing);) await g.wait(40);
  await g.page.keyboard.down('ArrowUp'); for (let i = 0; i < 600 && (await g.ev(() => window.__m.moved)) === null; i++) await g.wait(50); await g.wait(400); await g.page.keyboard.up('ArrowUp'); await g.wait(45000);
  const m = await g.ev(() => window.__m), d = v => v === null ? null : Math.round(v - m.end), F = m.frames.map(f => f[1]), R = { look, size: arg('size', '1920x1080'), msFromTheFilmsLastFrame: { nextFrame: d(m.handed), lineOpen: d(m.line), keyDown: d(m.key), heMoves: d(m.moved) }, held: m.says, longFrames: m.frames.filter(f => f[1] > 100), over50: F.filter(x => x > 50).length, frames: F.length, seconds: 50 };
  writeFileSync(out + '/film-end.json', JSON.stringify({ ...R, all: m.frames }, null, 1)); g.log('FILM END', look ? 'LOOK RUN: no number of it may be reported' : '', JSON.stringify(R));
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e.message)); await give?.(); console.log('JB1 FILM END ENDED'); }
