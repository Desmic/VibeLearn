// Task RD1 (24 Dec, the supervisor's decision on JB1-D11 and the review's R1, R2, R4, R8, R9): nothing takes a player who does nothing; his word and his own feet do.
//   VL_CHIP=intel node tools/probes/rd1-still.mjs --root <build>/out --out <folder> [--only still,far,bridge]
// still: 40 s of nothing after the seal, the line at the first Enter, the word, 20 s of nothing, then to it by keys, the ride, set down, the Gate.
// far: "ride" said by the seal keeps him there. bridge: thirty things more and his bridge still lies there.
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, only = arg('only', 'still,far,bridge').split(','), back = await takeLock('rd1'); let g, bad = 0;
const st = () => g.ev(() => { const r = window.__vlRun, a = window.__arcade.snapshot(), p = window.__vlPlay; return { t: a.elapsed, frame: a.frames, phase: r.phase, holds: r.wall.holds, riding: r.wall.riding, quiet: r.quiet, log: r.wall.log.map(x => `${x.t} ${x.what}`), zip: a.position.map(v => +v.toFixed(2)), things: p.things.map(t => t.word + '@' + t.at.map(v => +v.toFixed(1))), line: window.__vlDream.line.isOpen, can: window.__vlDream.canSay }; });
const ok = (w, v) => { g.log(v ? 'OK   ' : 'WRONG', w); if (!v) bad++; return v; }, till = (w, max) => g.until(w, w => window.__vlRun.wall.log.some(x => x.what === w), max, w), far = (a, b) => Math.hypot(a.zip[0] - b.zip[0], a.zip[2] - b.zip[2]);
/** s of the GAME's clock with no hand on anything (at most four times as long by the wall) */
const still = async s => { const a = await st(); let b = a; for (const t0 = Date.now(); b.t - a.t < s && Date.now() - t0 < s * 4000;) { await g.wait(1000); b = await st(); } return [a, b]; };
/** ONE Enter, and is his line open */
const enter = async () => { const a = await st(); await g.page.keyboard.press('Enter'); await g.wait(700); const b = await st(); g.log('one Enter', { quietBefore: a.quiet, couldBefore: a.can, t: a.t, open: b.line }); return b.line; };
const open = async (name, q) => { g = await openGame({ root: arg('root'), out: `${arg('out')}/${name}`, size: '844x390', query: { film: 0, music: 0, voices: 0, zip: 'v5', ...q } }); };
const shut = async () => { await g?.close().catch(e => console.error(e)); g = null; };
try {
  if (only.includes('still')) { await open('still', { run: 'wall' }); await till('armed', 60000); g.log('the seal has given', await st());
    await g.until('his words are back', () => window.__vlPlay.regained, 9000); await g.until('the seal\'s own picture is over', () => window.__arcade.snapshot().elapsed - window.__vlRun.wall.log[0].t > 5.2, 20000);
    ok('his line opens at the first Enter after the seal\'s picture', await enter()); await g.page.keyboard.press('Escape'); await g.wait(400);
    let quiet = false; for (let i = 0; i < 40 && !quiet; i++) { quiet = (await st()).quiet; await g.wait(400); } if (ok('the quiet picture came', quiet)) ok('his line opens at the first Enter in the quiet picture', await enter()); await g.page.keyboard.press('Escape');
    const [a, b] = await still(40); g.log('after 40 s of nothing', b); ok('40 s of the game went by', b.t - a.t >= 40); ok('nothing took him', far(a, b) < .05 && !b.riding && b.phase === 'after' && b.log.length === 1); ok('the quiet picture did not come again', !b.quiet); await g.still('stood');
    ok('his line opens at the first Enter after it', await enter()); await g.page.keyboard.press('Escape'); await g.wait(400);
    await g.say('red kite'); ok('what he said goes out', await till('waits', 40000));
    const [c, d] = await still(20); g.log('after 20 s more of nothing', d); ok('it waits and nothing took him', d.t - c.t >= 20 && far(c, d) < .05 && !d.log.some(x => /comes|rides/.test(x))); await g.still('it-waits');
    ok('his line opens at the first Enter while it waits', await enter()); await g.page.keyboard.press('Escape'); await g.wait(400);
    g.log('by keys', await g.goTo(2.5, -52, 30000), await st()); for (let i = 0; i < 40 && !(await st()).log.some(x => /comes/.test(x)); i++) { await g.steer(6.4, -54); await g.wait(100); }
    ok('it takes him when he walks to it', await till('rides', 8000)); g.log('rides', await st()); ok('the water', await till('touch', 20000)); await g.page.keyboard.down('d'); await g.wait(1500); await g.page.keyboard.up('d');
    ok('rest', await till('rest', 120000)); ok('set down', await till('down', 40000)); g.log('down', await st()); ok('the Gate comes', await g.until('gate', () => window.__vlRun.phase === 'gate', 30000)); g.log('gate', await st()); await shut(); }
  if (only.includes('far')) { await open('far', { run: 'wall' }); await till('armed', 60000); await g.until('his words are back', () => window.__vlPlay.regained, 9000); await g.wait(6500); await g.say('dragon'); await g.wait(1500); const a = await st(); await g.say('ride'); let most = 0, rode = false, b = a;
    for (let i = 0; i < 40; i++) { await g.wait(500); b = await st(); most = Math.max(most, far(a, b)); rode ||= await g.ev(() => !!window.__vlPlay.riding); if (rode && !(await g.ev(() => !!window.__vlPlay.riding)) && !b.riding) break; }
    g.log('far', { rode, most: +most.toFixed(1), end: b }); ok('he rode by the seal', rode); ok('it did not throw him to the court', most < 9); ok('and it was over', !(await g.ev(() => !!window.__vlPlay.riding))); await shut(); }
  if (only.includes('bridge')) { await open('bridge', { pf3: 'gap' }); await g.until('words', () => window.__vlPlay.phase === 'words', 30000); g.log('REMOTE he is given the words', await g.ev(() => window.__vlPlay.know(['bridge', 'bird', 'stone']))); await g.goTo(2.5, -10.6); await g.say('bridge');
    ok('it lies open', await g.until('open', () => window.__vlPlay.rides.bridge?.state === 'open', 40000)); g.log('REMOTE thirty birds, sent straight to the play'); for (let i = 0; i < 30; i++) { await g.ev(() => window.__vlDream.line.send('bird')); await g.wait(500); }
    const s = await st(); g.log('after thirty', s.things.length, s.things.filter(x => /bridge/.test(x)), s.frame); ok('the bridge still lies there', await g.ev(() => window.__vlPlay.rides.bridge?.state === 'open' && !window.__vlPlay.rides.bridge.t.gone)); ok('and the limit was reached', s.things.length <= 28 && s.things.length > 20);
    for (let k = 0; k < 40 && (await st()).zip[2] > -17.4; k++) { const z = (await st()).zip[2]; await g.steer(2.5, z - 3); } const e = await st(); g.log('over', e); ok('he walked over it', e.zip[2] < -17.4); await shut(); }
} catch (e) { console.error(e); bad++; } finally { await shut(); back(); console.log(bad ? `WRONG: ${bad}` : 'ALL OK'); process.exitCode = bad ? 1 : 0; }
