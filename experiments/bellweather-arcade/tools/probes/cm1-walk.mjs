// Task CM1 (AV4-N01, N02): the level's own route (the parts of tools/wholerun.mjs, read from that file, not copied), with a still every --gap s and the
// lens written down on every frame (place, pitch, yaw, how near, what was said, whether a directed shot had it).
//   VL_LOOK=1 node tools/probes/cm1-walk.mjs <build label> <size> <out label> [--from scene|play|gate] [--to seal] [--gap .4] [--stills shell,words] [--query "a=b"]
// Then: node tools/probes/cm1-rows.mjs quality/cm1/<out label>-<width>/rows.json (the largest changes per 100 ms)
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [label, size = '844x390', name = label] = process.argv.slice(2), val = (f, d) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : d; };
const S0 = 'E:/Projects/VibeLearn/_scratch_review/cm1', out = `quality/cm1/${name}-${size.split('x')[0]}`, gap = +val('--gap', .4) * 1000; mkdirSync(out, { recursive: true });
process.env.TMP = process.env.TEMP = S0 + '/tmp';
const PARTS = ['film', 'play', 'scene', 'shell', 'words', 'way', 'pool', 'seal', 'gate'], from = val('--from', 'scene'), to = val('--to', 'seal'), pics = val('--stills', 'shell,words,way,pool,seal').split(',');
const query = { play: { film: 0 }, scene: { film: 0, run: 'warden' }, gate: { film: 0, run: 'gate' } }[from]; for (const [k, v] of new URLSearchParams(val('--query', ''))) query[k] = v;
const src = readFileSync('tools/wholerun.mjs', 'utf8').replace(/\r/g, ''), a = src.indexOf('\nconst P = {'), b = src.indexOf('\n};', a); if (a < 0 || b < 0) throw Error('tools/wholerun.mjs has no P = {...}');
const P = new Function('from', src.slice(a, b + 3) + '\nreturn P;')(from);
const back = await takeLock('cm1'); let g = null;
try {
  g = await openGame({ root: `${S0}/game-${label}/out`, out, size, query, stills: false });
  await g.ev(() => { const rows = window.__cm1 = [], d = new (window.__vlDebug.camera.position.constructor)(); let last = -1;
    const said = () => (window.__vlHudWorld?.air?.drawn ?? []).filter(x => x.alpha > .1).length;
    const tick = () => { requestAnimationFrame(tick); const s = window.__arcade.snapshot(); if (s.elapsed === last) return; last = s.elapsed; const c = window.__vlDebug.camera, k = window.__vlDebug.camState; c.getWorldDirection(d); const z = s.position;
      rows.push([+(performance.now() / 1000).toFixed(3), +s.elapsed.toFixed(3), +(Math.asin(d.y) * 57.2958).toFixed(2), +(Math.atan2(-d.x, -d.z) * 57.2958).toFixed(2), ...c.position.toArray().map(v => +v.toFixed(3)), ...z.map(v => +v.toFixed(3)), k.dist, k.over, k.duck, k.rise, s.shot ? 1 : 0, said(), k.shoulder, k.side, k.yaw]); }; tick(); });
  let part = '', on = true, n = 0; const list = [];
  const loop = (async () => { while (on) { const s0 = Date.now(); if (pics.includes(part)) { const t = await g.ev(() => window.__arcade.snapshot().elapsed), f = `e-${String(n++).padStart(4, '0')}-${part}-t${t.toFixed(1)}.jpg`; await g.page.screenshot({ path: `${out}/${f}`, type: 'jpeg', quality: 85 }).catch(() => {}); list.push([t, f]); } const rest = gap - (Date.now() - s0); await g.wait(Math.max(30, rest)); } })();
  const path = val('--path', ''), marks = []; if (path) { part = pics[0]; marks.push([0, part]); if (from === 'play') { await g.say('bird'); await g.until('caught', () => window.__vlRun.caught, 3000); await g.wait(1000); } for (const [x, z] of path.split(',').map(q => q.split(':').map(Number))) { await g.goTo(x, z, 14000); await g.wait(1200); } }   // (a walk of its own instead of the level's)
  else
  for (const p of PARTS.slice(PARTS.indexOf(from), PARTS.indexOf(to) + 1)) { part = p; marks.push([await g.ev(() => window.__arcade.snapshot().elapsed), p]); g.log('──', p); if (!(await P[p](g))) { g.log('STOPPED in', p); break; } }
  on = false; await loop;
  writeFileSync(out + '/rows.json', JSON.stringify({ label, size, marks, stills: list, cols: ['wall', 't', 'pitch', 'yaw', 'cx', 'cy', 'cz', 'zx', 'zy', 'zz', 'dist', 'over', 'duck', 'rise', 'shot', 'said', 'shoulder', 'side', 'viewYaw'], rows: await g.ev(() => window.__cm1) }));
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(e => console.error(e.message)); back(); }
