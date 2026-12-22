// Task SB1 (ps1-look.mjs, reading its build from _scratch_review/sb1 and keeping every spoken line's places: sb1-watch.mjs).
// Task PS1: the pool and the seal, watched. The run is at 'after' (the Warden's scene has played), then he is set on the way to the
// water (?pf3=inward's place) and the rest is played: the three locks, the three exchanges, the door shot, the first word aloud.
//   node tools/probes/ps1-look.mjs <build label> <size> [--lose] (first exchange left to run out) [--pool | --seal] (that part alone,
//   --pool cannot walk: without the Warden's scene his say line is open and the walking keys are typed into it. Use the whole run.
//   It also counts every quarter second which writing lies over which (`OVER`), from play.inward.laid().
//   without the Warden's scene: the door shot and the first word aloud then do not come)
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
import { watchSpeech } from './sb1-watch.mjs';
const [label, size = '844x390'] = process.argv.slice(2), S0 = 'E:/Projects/VibeLearn/_scratch_review/sb1', lose = process.argv.includes('--lose'), only = process.argv.includes('--pool') ? 'pool' : process.argv.includes('--seal') ? 'seal' : null;
const out = `quality/sb1/pool-${label}-${size.split('x')[0]}${lose ? '-lose' : ''}${only ? '-' + only : ''}`; mkdirSync(out, { recursive: true });
process.env.TMP = process.env.TEMP = S0 + '/tmp'; mkdirSync(S0 + '/tmp', { recursive: true });
const back = await takeLock('sb1'); let g = null, sp = null;
try {
  g = await openGame({ root: `${S0}/game-${label}/out`, out, size, query: only ? { film: 0, pf3: only === 'seal' ? 'seal' : 'inward' } : { film: 0, run: 'warden', pf3: 'inward' } });
  sp = await watchSpeech(g);
  if (only) await g.wait(3500); else {
  await g.until('scene over', () => window.__vlRun.phase === 'after', 120000);
  g.log('REMOTE set on the way to the water'); await g.ev(() => { const v = window.__arcade.snapshot().view; window.__arcade.pose(2.5, -21.8, 0, v.pitch, v.zoom, 0); }); await g.wait(2500); await g.still('approach'); }
  // stills on a clock beside the play, so what shows between the moves is seen too
  let on = true, tag = 'pool'; const every = (async () => { while (on) { await g.still(tag).catch(() => {}); await g.wait(size.startsWith('844') ? 1100 : 1700); } })();
  const over = {}, seen = { n: 0 }; const watch = (async () => { while (on) { const r = await g.ev(() => { const L = window.__vlPlay.inward.laid(), W = innerWidth, H = innerHeight, k = ['words', 'locks', 'lines', 'speech'], out = [];
    for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) { if (i === j && (i === 0 || i === 3)) continue; L[k[i]].forEach((a, m) => L[k[j]].forEach((b, n) => { if (i === j && n <= m) return; const w = (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * W, h = (Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)) * H; if (w > 3 && h > 3) out.push([k[i] + '/' + k[j], Math.round(w) + 'x' + Math.round(h)]); })); } window.__ps1Away = (window.__ps1Away ?? [0, 0]); if (window.__vlPlay.inward.open && !window.__vlPlay.inward.solved && L.inFrame) { window.__ps1Away[1]++; if (L.wanted < .3) window.__ps1Away[0]++; } return out; }).catch(() => []);
    seen.n++; for (const [p, s] of r) { (over[p] ??= []).push(s); if (over[p].length < 60) g.log('OVER', p, s); } await g.wait(250); } })();
  if (only !== 'seal') {
  await g.goTo(2.5, -24.6); await g.goTo(2.3, -26.4); await g.wait(1800);
  await g.goTo(1.2, -28.2); await g.wait(1500); await g.touchWord('lily'); await g.wait(3500); await g.sayGhost('frog'); await g.wait(2500);
  await g.goTo(-.6, -29.6); await g.goTo(-1.1, -31.8); await g.touchWord('boat'); await g.wait(3200); await g.goTo(-.5, -33.9); await g.touchWord('reed'); await g.wait(3200); await g.sayGhost('home'); await g.wait(2500);
  await g.goTo(1.6, -35.4); await g.goTo(4.4, -34.8); await g.goTo(5.9, -32.6); await g.goTo(5.9, -30.4); await g.touchWord('fisher'); await g.wait(3200); await g.goTo(4.4, -28.6); await g.touchWord('frog'); await g.wait(3200); await g.sayGhost('dawn');
  await g.until('pool solved', () => window.__vlPlay.inward.solved, 9000); await g.wait(5000);
  }
  if (only !== 'pool') {
  tag = 'seal';
  if (!only) { await g.goTo(5.9, -30.4); await g.goTo(5.7, -33.6); await g.goTo(3.6, -35.6); } await g.goTo(2.5, -37.2); await g.goTo(2.5, -41.4);
  const S = () => g.ev(() => { const s = window.__vlPlay.seal; return { state: s.state, ex: s.exchange, last: s.duel?.last ?? null, said: s.duel?.said ?? 0, losses: s.losses }; }), till = async (f, max) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await g.wait(300); } return S(); };
  let let1 = lose;
  for (let i = 0; i < 14 && (await S()).state !== 'won'; i++) {
    if (['waiting', 'lost'].includes((await S()).state)) await g.goTo(2.5, -41.4, 6000);
    const s0 = await till(s => ['exchange', 'won'].includes(s.state), 20000); if (s0.state !== 'exchange') { if (s0.state !== 'won') await g.why(); continue; }
    g.log('exchange', String(s0.ex));
    if (let1) { let1 = false; await till(s => s.state !== 'exchange', 40000); await g.wait(1000); continue; }
    if (s0.ex === 0) { await till(s => s.said >= 1 || s.state !== 'exchange', 12000); await g.goTo(.9, -44.4, 5000); await g.touchWord('door'); }
    else if (s0.ex === 1) { await g.goTo(4.6, -43.8, 5000); await g.touchWord('sleeper'); await till(s => s.last === 'will' || s.state !== 'exchange', 12000); await g.sayGhost('rest'); }
    else { await g.goTo(.9, -44.4, 5000); await g.touchWord('door'); const s = await till(s => s.last === 'stays' || s.state !== 'exchange', 25000); if (s.state === 'exchange') await g.sayGhost('open'); }
    g.log('exchange ends', await till(s => s.state !== 'exchange', 22000));
  }
  tag = 'open'; await g.until('seal open', () => window.__vlPlay.seal.state === 'won', 15000); await g.wait(4500); await g.goTo(2.5, -45.5, 5000); await g.wait(5000); tag = 'aloud'; await g.say('kite'); await g.wait(7000);
  }
  on = false; await every; await watch; g.log('WANTED LOCK away in', await g.ev(() => (window.__ps1Away ?? [0, 0]).join(' of ')), 'looks'); g.log('OVER in all', `${seen.n} looks`, JSON.stringify(Object.fromEntries(Object.entries(over).map(([k, v]) => [k, v.length]))));
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (sp) await sp.stop().catch(e => console.error(e.message)); if (g) await g.close().catch(e => console.error(e.message)); back(); }
