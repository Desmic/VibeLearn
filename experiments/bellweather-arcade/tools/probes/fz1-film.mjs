// (task FZ1) The opening film with nothing captured but the recorder: node tools/probes/fz1-film.mjs <build folder> <out folder> <size> [query k=v&k=v] [--stills t1,t2,...]
// Prints the longest frames between 45 and 65 s, the gaps in the sound events there, and saves every program as it was built (programs.json).
import { openGame, takeLock } from './lib/player.mjs';
import { load } from '../trace.mjs';
import { writeFileSync } from 'node:fs';
const A = process.argv.slice(2), si = A.indexOf('--stills'), at = si >= 0 ? A.splice(si, 2)[1].split(',').map(Number) : [], [root, out, size, extra = ''] = A;
const back = await takeLock('fz1'); let g;
try {
  g = await openGame({ root: root + '/out', out, size, query: { film: null, ...Object.fromEntries(new URLSearchParams(extra)) }, stills: at.length > 0 });
  await g.ev(() => {
    const R = window.__vlDebug.renderer, seen = new Set(), log = window.__fz1 = [], scene = window.__vlDebug.scene;
    const each = () => { requestAnimationFrame(each); const fresh = (R.info.programs ?? []).filter(p => !seen.has(p.id)); if (!fresh.length) return;
      const who = new Map(); scene.traverse(o => { const ms = o.material; if (ms) for (const m of Array.isArray(ms) ? ms : [ms]) R.properties.get(m).programs?.forEach?.(p => { if (!who.has(p)) who.set(p, `${o.name || o.type} < ${o.parent?.name ?? ''} | mat ${m.id} v${m.version}`); }); });
      for (const p of fresh) { seen.add(p.id); log.push({ film: window.__vlFilm?.t, t: window.__arcade.snapshot().elapsed, id: p.id, name: p.name, who: who.get(p) ?? '', key: p.cacheKey }); } };
    each();
  });
  await g.until('film', () => window.__vlFilm.playing, 60000);
  for (const t of at) { await g.page.waitForFunction(t => window.__vlFilm.t >= t, t, { timeout: 150000, polling: 'raf' }); await g.still('film' + t); }
  await g.page.waitForFunction(() => !window.__vlFilm.playing, null, { timeout: 200000 }); await g.wait(2500);
  writeFileSync(out + '/programs.json', JSON.stringify(await g.ev(() => window.__fz1)));
} catch (e) { console.error(e); } finally { await g?.close(); back(); }
const all = load(out + '/trace.json'), film = all.find(e => e.kind === 'run' && e.what === 'film board') ?? null;
const F = all.filter(e => e.kind === 'frame' && e.t >= 45 && e.t <= 65.3);
console.log(`frames over 33.5 ms, 45 to 65.3 s: ${F.length}; over 50: ${F.filter(e => e.data.gap > 50).length}; over 100: ${F.filter(e => e.data.gap > 100).length}`);
for (const e of F.sort((a, b) => b.data.gap - a.data.gap).slice(0, 14)) console.log(`  ${e.t.toFixed(2)} s ${e.data.gap} ms, card ${e.data.gpuMs} ms, built ${e.data.built}`);
const S = all.filter(e => ['sound', 'source', 'music', 'voice'].includes(e.kind) && e.t >= 44 && e.t <= 66); let p = null, gaps = [];
for (const e of S) { if (p && e.wall - p.wall > 800) gaps.push(`${p.t.toFixed(1)}->${e.t.toFixed(1)}: ${((e.wall - p.wall) / 1000).toFixed(2)} s by the wall, ${(e.t - p.t).toFixed(2)} s of play`); p = e; }
console.log('sound events', S.length, 'gaps over 0.8 s:', gaps.join('; '));
