// Task GT1: from the seal opening to the last frame. The Warden's scene plays first (the run must be at 'after'), then he stands at the
// seal (?pf3=seal's place) and the three exchanges are won; then nothing is pressed but what a player who watches would press.
//   node tools/probes/gt1-end.mjs <build label> <size> <out label> [--gate]   (--gate: skip the scene and the seal: ?run=gate)
//   [--word kite]  say a word after the seal opens (else he says nothing and only the Gate's answer is his first word aloud)
//   [--walk]       walk on through the opened seal instead of waiting
// Stills every --gap s (0.5) from the seal opening on, each with the run's phase, the lens and where he is, in shots.json
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const [label, size = '844x390', name = label] = process.argv.slice(2), has = f => process.argv.includes(f), val = (f, d) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : d; };
const S0 = 'E:/Projects/VibeLearn/_scratch_review/gt1', out = `quality/gt1/${name}-${size.split('x')[0]}`, gap = +val('--gap', .5) * 1000, gate = has('--gate'); mkdirSync(out, { recursive: true });
process.env.TMP = process.env.TEMP = S0 + '/tmp';
const back = await takeLock('gt1'); let g = null;
try {
  g = await openGame({ root: `${S0}/game-${label}/out`, out, size, query: gate ? { film: 0, run: 'gate' } : { film: 0, run: 'warden', pf3: 'seal' } });
  const page = g.page, look = () => g.ev(() => { const r = window.__vlRun, c = window.__vlDebug.camera, a = window.__arcade.snapshot(), d = new c.position.constructor(); c.getWorldDirection(d); const f = v => +v.toFixed(2);
    const q = s => [...document.querySelectorAll(s)].filter(e => e.offsetParent && +getComputedStyle(e).opacity > .05).map(e => e.textContent.trim()).filter(Boolean).slice(0, 4);
    return { t: a.elapsed, phase: r.phase, cam: [c.position.x, c.position.y, c.position.z].map(f), dir: [d.x, d.y, d.z].map(f), fov: f(c.fov), zip: a.position.map(f), lab: window.__vlLab?.playing ? window.__vlLab.t : null, labDone: r.labDone, veil: r.veil ?? null }; });
  if (!gate) {
    await g.until('scene over', () => window.__vlRun.phase === 'after', 120000);
    g.log('REMOTE set before the seal'); await g.ev(() => { const v = window.__arcade.snapshot().view; window.__arcade.pose(2.5, -38, 0, v.pitch, v.zoom, 0); }); await g.wait(1500);
    const S = () => g.ev(() => { const s = window.__vlPlay.seal; return { state: s.state, ex: s.exchange, last: s.duel?.last ?? null, said: s.duel?.said ?? 0 }; }), till = async (f, max) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await g.wait(300); } return S(); };
    for (let i = 0; i < 10 && (await S()).state !== 'won'; i++) {
      if (['waiting', 'lost'].includes((await S()).state)) await g.goTo(2.5, -41.4, 6000);
      const s0 = await till(s => ['exchange', 'won'].includes(s.state), 20000); if (s0.state !== 'exchange') { if (s0.state !== 'won') await g.why(); continue; }
      if (s0.ex === 0) { await till(s => s.said >= 1 || s.state !== 'exchange', 12000); await g.goTo(.9, -44.4, 5000); await g.touchWord('door'); }
      else if (s0.ex === 1) { await g.goTo(4.6, -43.8, 5000); await g.touchWord('sleeper'); await till(s => s.last === 'will' || s.state !== 'exchange', 12000); await g.sayGhost('rest'); }
      else { await g.goTo(.9, -44.4, 5000); await g.touchWord('door'); const s = await till(s => s.last === 'stays' || s.state !== 'exchange', 25000); if (s.state === 'exchange') await g.sayGhost('open'); }
      g.log('exchange ends', await till(s => s.state !== 'exchange', 22000));
    }
    await g.until('seal open', () => window.__vlPlay.seal.state === 'won', 15000); await g.wait(6500);
  }
  const rows = []; let n = 0, doneAt = 0, said = false; const t0 = Date.now();
  while (Date.now() - t0 < 110000) {
    const s0 = Date.now(), r = await look(), f = `${out}/e-${String(n).padStart(3, '0')}-t${r.t.toFixed(1)}-${r.lab !== null ? 'lab' : r.phase}.jpg`;
    await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); rows.push({ n: n++, ...r, f: f.split('/').pop() });
    if (val('--word', '') && !said && r.phase === 'after' && Date.now() - t0 > 3500) { said = true; await g.say(val('--word')); }
    if (has('--walk') && r.phase === 'after' && !said && Date.now() - t0 > 3000) { said = true; g.goTo(2.5, -56.5, 9000).catch(() => {}); }
    if (r.labDone || (r.phase === 'over')) { doneAt ||= Date.now(); if (Date.now() - doneAt > +val('--after', 13) * 1000) break; }
    const rest = gap - (Date.now() - s0); if (rest > 0) await g.wait(rest);
  }
  writeFileSync(out + '/shots.json', '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]\n'); g.log('stills', String(n), 'labDone', String(!!doneAt)); g.log('near', JSON.stringify(await g.ev(() => window.__vlRun.face)));
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(e => console.error(e.message)); back(); }
