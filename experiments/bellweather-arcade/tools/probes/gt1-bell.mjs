// Task GT1 (AV4-N01, N02): the walk from where the play starts to the bell and on under it, as a player walks it; a still every --gap s with the lens (place, pitch) and what is said.
//   VL_LOOK=1 node tools/probes/gt1-bell.mjs <build label> <size> <out label> [--path "1.7:-2.6,..."]
//   --turn "-3.5:0,..." instead: he is put at each place (REMOTE) and the lens is turned round him in eight steps
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const [label, size = '844x390', name = label] = process.argv.slice(2), val = (f, d) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : d; };
const S0 = 'E:/Projects/VibeLearn/_scratch_review/gt1', out = `quality/gt1/bell-${name}-${size.split('x')[0]}`, gap = +val('--gap', .35) * 1000; mkdirSync(out, { recursive: true });
process.env.TMP = process.env.TEMP = S0 + '/tmp';
const back = await takeLock('gt1'); let g = null;
try {
  g = await openGame({ root: `${S0}/game-${label}/out`, out, size, query: { film: 0 } }); await g.wait(4000);
  const turn = val('--turn', ''); if (turn) { let k = 0; for (const [x, z] of turn.split(',').map(q => q.split(':').map(Number))) for (let i = 0; i < 8; i++) { await g.ev(([a, b, y]) => { const v = window.__arcade.snapshot().view; window.__arcade.pose(a, b, y, v.pitch, v.zoom, 0); }, [x, z, i * Math.PI / 4]); await g.wait(1600); await g.page.screenshot({ path: `${out}/e-${String(k++).padStart(3, '0')}-t${x}_${z}_${i * 45}.jpg`, type: 'jpeg', quality: 85 }); } }
  else { await g.say('bird'); await g.until('caught', () => window.__vlRun.caught, 3000).catch(e => g.log('not caught', e.message)); await g.wait(1000);
  const rows = []; let n = 0, on = true;
  const loop = (async () => { while (on) { const s0 = Date.now(), r = await g.ev(() => { const c = window.__vlDebug.camera, a = window.__arcade.snapshot(), d = new c.position.constructor(); c.getWorldDirection(d); const A = window.__vlHudWorld?.air; return { t: a.elapsed, zip: a.position.map(v => +v.toFixed(2)), cam: c.position.toArray().map(v => +v.toFixed(2)), pitch: +(Math.asin(d.y) * 57.3).toFixed(1), said: (A?.drawn ?? []).filter(x => x.alpha > .1).map(x => A.textOf(x.key)) }; });
    const f = `${out}/e-${String(n).padStart(3, '0')}-t${r.t.toFixed(1)}-p${Math.round(r.pitch)}.jpg`; await g.page.screenshot({ path: f, type: 'jpeg', quality: 85 }); rows.push({ n: n++, ...r }); const rest = gap - (Date.now() - s0); if (rest > 0) await g.wait(rest); } })();
  for (const [x, z] of val('--path', '1.7:-2.6,1.25:-1.2,1.25:-5,-3:-6,1.5:-9').split(',').map(s => s.split(':').map(Number))) { await g.goTo(x, z, 14000).catch(e => g.log('goTo', x, z, e.message)); await g.wait(1200); }
  on = false; await loop; writeFileSync(out + '/rows.json', '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]\n'); g.log('stills', n); }
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(e => console.error(e.message)); back(); }
