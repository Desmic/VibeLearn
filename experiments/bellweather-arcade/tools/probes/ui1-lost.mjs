// Task UI1 (UI1-R11, FS1-R8): the browser takes the graphics away: in play, in play with the pause card open, in the film; and gives them back once. What stands on the page, and whether its button works.
//   VL_CHIP=intel | VL_LOOK=1   node tools/probes/ui1-lost.mjs <WxH> [scene ...]     stills: _scratch_review/ui1/lost-<w>[-logic]
import { takeLock, openGame, logicRun } from './lib/player.mjs'; import fs from 'node:fs'; import path from 'node:path';
const S = 'E:/Projects/VibeLearn/_scratch_review/ui1', root = path.resolve(S + '/game-a/out'), size = process.argv[2] ?? '844x390', w = size.split('x')[0], out = `${S}/lost-${w}${logicRun() ? '-logic' : ''}`; process.env.TMP = process.env.TEMP = S + '/tmp'; fs.mkdirSync(out, { recursive: true });
const want = process.argv.slice(3), scenes = want.length ? want : ['play', 'paused', 'film', 'back']; let bad = 0; const say = (ok, ...a) => { if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
const there = p => p.evaluate(() => { const l = document.getElementById('loading'), b = l.querySelector('button'), x = document.elementFromPoint(innerWidth / 2, innerHeight / 2), box = l.querySelector('.no-picture')?.getBoundingClientRect(); return { seen: !!box && l.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && l.contains(x), text: [...l.querySelectorAll('p')].map(e => e.textContent), button: b?.textContent ?? '', keys: document.activeElement === b, fits: !!box && box.top >= 0 && box.bottom <= innerHeight, card: !document.getElementById('menu').hidden, film: document.getElementById('app').classList.contains('vl-film') }; });
const back = await takeLock('ui1');
try { for (const sc of scenes) {
  const g = await openGame({ root, out: out + '/' + sc, size, query: { film: sc === 'film' ? 1 : 0 }, trace: false });
  try {
    const p = g.page, shot = n => p.screenshot({ path: `${out}/${sc}-${n}.jpg`, type: 'jpeg', quality: 88, timeout: 30000 });
    if (sc === 'film') { for (let i = 0; i < 240 && !(await p.evaluate(() => window.__vlFilm?.playing && window.__vlFilm.t > 3)); i++) await g.wait(500); g.log('film at', await p.evaluate(() => window.__vlFilm?.t)); } else await g.wait(9000);
    if (sc === 'paused') { for (let i = 0; i < 20 && await p.evaluate(() => document.getElementById('menu').hidden); i++) { await p.keyboard.press('Escape'); await g.wait(900); } await shot('0-card'); }
    await p.evaluate(() => { const gl = window.__vlDebug.renderer.getContext(); (window.__lose = gl.getExtension('WEBGL_lose_context')).loseContext(); }); await g.wait(1200);
    let a = await there(p); await shot('1-lost'); say(a.seen && a.fits && !a.button, sc, 'the message, at once', a);
    if (sc === 'back') { await p.evaluate(() => window.__lose.restoreContext()); await g.wait(4000); const r = await p.evaluate(() => ({ hidden: document.getElementById('loading').hidden, paused: window.__arcade.snapshot().paused, card: !document.getElementById('menu').hidden, inert: document.getElementById('menu').inert })); await shot('2-back'); say(r.hidden && !r.paused && !r.card && !r.inert, 'given back: the game goes on', r); continue; }
    await p.keyboard.press('Escape'); await g.wait(6500); a = await there(p); await shot('2-button'); say(a.seen && a.fits && a.button === 'Reload the game' && a.keys && !a.text.some(t => /saved/.test(t)), sc, 'the button, after 6 s; nothing said to be saved', a);
    await p.evaluate(() => { window.__same = 1; }); await p.keyboard.press('Enter'); let re = false; for (let i = 0; i < 60 && !re; i++) { await g.wait(500); re = await p.evaluate(() => !window.__same).catch(() => false); } say(re, sc, 'Enter opens the game again');
  } finally { await g.close(); }
} } catch (e) { console.error(e); bad++; } finally { back(); }
console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exitCode = bad ? 1 : 0;
