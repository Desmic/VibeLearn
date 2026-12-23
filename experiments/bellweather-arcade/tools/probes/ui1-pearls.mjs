// Task UI1 (from ps1-look.mjs): his ring at the pool, then the seal's first exchange: are the old pearls still large enough to see?
//   VL_LOOK=1 node tools/probes/ui1-pearls.mjs <WxH>     build: _scratch_review/ui1/game-a
import { openGame, takeLock } from './lib/player.mjs';
const size = process.argv[2] ?? '844x390', S0 = 'E:/Projects/VibeLearn/_scratch_review/ui1', out = `${S0}/pearls-${size.split('x')[0]}`; process.env.TMP = process.env.TEMP = S0 + '/tmp';
const back = await takeLock('ui1'); let g = null;
try {
  g = await openGame({ root: `${S0}/game-a/out`, out, size, query: { film: 0, pf3: 'seal' }, trace: false }); await g.wait(3500);
  let n = 0, on = true; const shot = tag => g.page.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${tag}.jpg`, type: 'jpeg', quality: 88 }).catch(() => {});
  const every = (async () => { while (on) { await shot('seal'); await g.wait(1500); } })();
  const S = () => g.ev(() => { const s = window.__vlPlay.seal; return { state: s.state, ex: s.exchange, last: s.duel?.last ?? null, said: s.duel?.said ?? 0 }; }), till = async (f, max) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await g.wait(300); } return S(); };
  await g.goTo(2.5, -41.4, 8000);
  for (let i = 0; i < 3; i++) { const s = await till(s => ['exchange', 'won'].includes(s.state), 20000); g.log('exchange', s); if (s.state !== 'exchange') break;
    if (s.ex === 0) { await till(s => s.said >= 1 || s.state !== 'exchange', 12000); await g.goTo(.9, -44.4, 5000); await g.touchWord('door'); }
    else if (s.ex === 1) { await g.goTo(4.6, -43.8, 5000); await g.touchWord('sleeper'); await till(s => s.last === 'will' || s.state !== 'exchange', 12000); await g.sayGhost('rest'); }
    else { await g.goTo(.9, -44.4, 5000); await g.touchWord('door'); const s = await till(s => s.last === 'stays' || s.state !== 'exchange', 25000); if (s.state === 'exchange') await g.sayGhost('open'); }
    g.log('ends', await till(s => s.state !== 'exchange', 22000)); }
  await g.wait(2500); on = false; await every;
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close(); back(); }
