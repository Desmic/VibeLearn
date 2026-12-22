// Task SN2: a scene played, its sound recorded (tools/probes/sn2-tap.js in the build, tools/probes/sn2-unpack.py after).
//   VL_LOOK=1 node tools/probes/sn2-record.mjs <build label> title|play|rest|gate|letters [size]     -> quality/sn2/<scene>-<label>/
// title: the title, Start, the film, the first seconds of play. play: the morning, a bird, a kite, letters that fall. rest: the Warden's
// scene, the seal (lost twice: --lose 2, then won), the kite said aloud, the Gate, the lab, the last picture. gate: from the Gate on. letters: words that fall after the loss.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [label, scene, size = '844x390'] = process.argv.slice(2), S0 = 'E:/Projects/VibeLearn/_scratch_review/sn2', out = `quality/sn2/${scene}-${label}${size.startsWith('844') ? '' : '-' + size.split('x')[0]}`; mkdirSync(out, { recursive: true });
const val = (f, d) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : d; };
process.env.TMP = process.env.TEMP = S0 + '/tmp'; mkdirSync(S0 + '/tmp', { recursive: true });
const Q = { title: { title: 1 }, play: { film: 0 }, rest: { film: 0, run: 'warden', pf3: 'seal' }, gate: { film: 0, run: 'gate' }, letters: { film: 0, run: 'warden' } }[scene];
const back = await takeLock('sn2'); let g = null;
try {
  g = await openGame({ root: `${S0}/game-${label}/out`, out, size, query: Q, trace: false });
  const mark = n => g.ev(n => window.__sn2.mark(n), n);
  if (scene === 'title') {
    await g.wait(9000); await g.still('title'); const b = g.page.locator('.title-screen [data-act=start]'); await mark('start pressed'); if (await b.count()) await b.click(); else g.log('NO START BUTTON');
    await g.until('film plays', () => window.__vlFilm?.playing, 90000);
    for (const t of [8, 14, 24, 37.3, 42, 52, 60, 64]) { await g.until('film ' + t, t => window.__vlFilm.t >= t || !window.__vlFilm.playing, 60000, t); await mark('film ' + t); await g.still('film' + t); }
    await g.until('film over', () => !window.__vlFilm.playing, 60000); await g.wait(14000);
  }
  if (scene === 'play') {
    await mark('morning'); await g.wait(20000); await g.say('bird'); await mark('said bird'); await g.wait(9000); await g.still('bird'); await g.say('kite'); await mark('said kite'); await g.wait(9000); await g.still('kite');
    await g.say('zorble'); await mark('said zorble'); await g.wait(6000); await g.still('letters'); await g.say('blum pring'); await mark('said two'); await g.wait(6000);
    await g.goTo(1.7, -2.6); await mark('walked'); await g.wait(8000);
  }
  if (scene === 'letters') { await g.until('scene over', () => window.__vlRun.phase === 'after', 120000); await g.wait(6000); for (const w of ['bridge', 'kite', 'lantern']) { await mark('falls ' + w); g.log('REMOTE say', w); await g.ev(w => window.__vlDream.send(w), w); await g.wait(1200); await g.still(w); await g.wait(6000); } }
  if (scene === 'rest') {
    await g.until('scene over', () => window.__vlRun.phase === 'after', 120000); await g.wait(9000);
    g.log('REMOTE set before the seal'); await g.ev(() => { const v = window.__arcade.snapshot().view; window.__arcade.pose(2.5, -38, 0, v.pitch, v.zoom, 0); }); await mark('before the seal'); await g.wait(2500);
    const S = () => g.ev(() => { const s = window.__vlPlay.seal; return { state: s.state, ex: s.exchange, last: s.duel?.last ?? null, said: s.duel?.said ?? 0, losses: s.losses }; }), till = async (f, max) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await g.wait(300); } return S(); };
    let lose = +val('--lose', 2);
    for (let i = 0; i < 14 && (await S()).state !== 'won'; i++) {
      if (['waiting', 'lost'].includes((await S()).state)) { await g.wait(2500); await g.goTo(2.5, -41.4, 9000); }
      const s0 = await till(s => ['exchange', 'won'].includes(s.state), 20000); if (s0.state !== 'exchange') { if (s0.state !== 'won') await g.why(); continue; }
      if (lose > 0) { lose--; await till(s => s.state !== 'exchange', 60000); await g.still('lost'); g.log('let one run out', await S()); await g.wait(1000); continue; }
      if (s0.ex === 0) { await till(s => s.said >= 1 || s.state !== 'exchange', 12000); await g.goTo(.9, -44.4, 5000); await g.touchWord('door'); }
      else if (s0.ex === 1) { await g.goTo(4.6, -43.8, 5000); await g.touchWord('sleeper'); await till(s => s.last === 'will' || s.state !== 'exchange', 12000); await g.sayGhost('rest'); }
      else { await g.goTo(.9, -44.4, 5000); await g.touchWord('door'); const s = await till(s => s.last === 'stays' || s.state !== 'exchange', 25000); if (s.state === 'exchange') await g.sayGhost('open'); }
      g.log('exchange ends', await till(s => s.state !== 'exchange', 22000));
    }
    await g.until('seal open', () => window.__vlPlay.seal.state === 'won', 15000); await g.wait(4500); await g.goTo(2.5, -45.5, 5000); await g.wait(3000); await mark('says kite'); await g.say('kite'); await g.wait(9000); await g.still('aloud');
    g.goTo(2.5, -56.5, 9000).catch(() => {});
  }
  if (scene === 'rest' || scene === 'gate') { await g.until('the gate', () => window.__vlRun.phase === 'gate', 90000); await g.until('the lab', () => window.__vlRun.phase === 'end', 60000); await g.until('lab done', () => window.__vlRun.labDone, 60000); await g.wait(5000); await g.still('last'); await g.wait(9000); }
  const E = await g.ev(() => window.__sn2.stop()); g.log('recorded', String(E.size), 'bytes'); const parts = []; for (let a = 0; a < E.size; a += 6e6) parts.push(Buffer.from(await g.ev(([a, n]) => window.__sn2.piece(a, n), [a, 6e6]), 'base64'));
  writeFileSync(S0 + `/${scene}-${label}.webm`, Buffer.concat(parts)); writeFileSync(out + '/events.json', JSON.stringify(E));
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(e => console.error(e.message)); back(); }
if (!process.exitCode) console.log(execFileSync('python', ['tools/probes/sn2-unpack.py', S0 + `/${scene}-${label}.webm`, out], { encoding: 'utf8' }));
