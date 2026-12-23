// Task CM2 (from cm1-walk.mjs): the level's own route (the parts of tools/wholerun.mjs, read from that file) with stills every --gap s, the lens written down
// on every frame, and every person the fader takes out of the picture or puts back (who, where on the screen, how near the lens).
//   VL_LOOK=1 node tools/probes/cm2-walk.mjs <size> <out label> [--from hand|play|scene] [--to seal] [--gap .5] [--stills play,words] [--path "x:z,x:z"] [--query "a=b"]
// `hand`: the film skipped near its start, the hand-over to the player and 6 s after it. `--path`: a walk of its own in the court before (or instead of, --to walk) the parts.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [size = '844x390', name = 'b0'] = process.argv.slice(2), val = (f, d) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : d; };
const S0 = 'E:/Projects/VibeLearn/_scratch_review/cm2', out = `${S0}/runs/${name}-${size.split('x')[0]}`, gap = +val('--gap', .5) * 1000; mkdirSync(out, { recursive: true }); mkdirSync(S0 + '/tmp', { recursive: true });
process.env.TMP = process.env.TEMP = S0 + '/tmp';
const PARTS = ['hand', 'walk', 'play', 'scene', 'shell', 'words', 'way', 'pool', 'seal'], from = val('--from', 'play'), to = val('--to', 'seal'), pics = val('--stills', PARTS.join()).split(','), path = val('--path', '');
const query = { hand: {}, play: { film: 0 }, walk: { film: 0 }, scene: { film: 0, run: 'warden' } }[from]; for (const [k, v] of new URLSearchParams(val('--query', ''))) query[k] = v;
const src = readFileSync('tools/wholerun.mjs', 'utf8').replace(/\r/g, ''), a = src.indexOf('\nconst P = {'), b = src.indexOf('\n};', a); if (a < 0 || b < 0) throw Error('tools/wholerun.mjs has no P = {...}');
const P = new Function('from', src.slice(a, b + 3) + '\nreturn P;')(from);
P.hand = async g => { await g.until('film', () => window.__vlFilm.playing, 60000); await g.wait(+val('--film', 9) * 1000); await g.page.keyboard.press('Shift'); await g.ev(() => window.__vlFilm.skip()); await g.page.waitForFunction(() => !window.__vlFilm.playing, null, { timeout: 170000 }); await g.wait(6000); return true; };
P.walk = async g => { if (from === 'walk' || val('--say')) { await g.wait(2500); if (val('--say')) { await g.say(val('--say')); await g.wait(+val('--after', 6) * 1000); } } for (const p of path.split(',').filter(Boolean)) { const [x, z, w] = p.split(':').map(Number); await g.goTo(x, z, 14000); await g.wait((w || .6) * 1000); } return true; };
const back = await takeLock('cm2'); let g = null;
try {
  g = await openGame({ root: `${S0}/game-a/out`, out, size, query, stills: false });
  await g.ev(() => { const rows = window.__cm2 = [], evs = window.__cm2e = [], D = window.__vlDebug, V = D.camera.position.constructor, d = new V(), p = new V(), q = new V(); let last = -1; const was = new Map();
    const said = () => (window.__vlHudWorld?.air?.drawn ?? []).filter(x => x.alpha > .1).length;
    const tick = () => { requestAnimationFrame(tick); const s = window.__arcade.snapshot(); if (s.elapsed === last) return; last = s.elapsed; const c = D.camera, k = D.camState; c.getWorldDirection(d); const z = s.position; let gone = 0, there = 0;
      for (const f of (typeof D.faders === "function" ? D.faders() : D.faders) ?? []) { if (!f.dither) continue; f.root.getWorldPosition(p); let vis = true; for (let o = f.root; o; o = o.parent) if (!o.visible) { vis = false; break; } if (!vis) continue;
        q.copy(p); q.y += 1; q.project(c); const dist = p.distanceTo(c.position), inPic = q.z < 1 && Math.abs(q.x) < 1.1 && Math.abs(q.y) < 1.6; if (inPic) f.out ? gone++ : there++;
        const w = was.get(f.root); if (w !== undefined && w !== !!f.out) evs.push([+s.elapsed.toFixed(2), f.out ? 'goes' : 'comes', f.root.name || f.root.parent?.name || f.root.type, +dist.toFixed(2), +q.x.toFixed(2), +q.y.toFixed(2), inPic ? 1 : 0, ...p.toArray().map(v => +v.toFixed(1)), f.out ? f.rule ?? '' : '']); was.set(f.root, !!f.out); }
      rows.push([+(performance.now() / 1000).toFixed(3), +s.elapsed.toFixed(3), +(Math.asin(d.y) * 57.2958).toFixed(2), +(Math.atan2(-d.x, -d.z) * 57.2958).toFixed(2), ...c.position.toArray().map(v => +v.toFixed(3)), ...z.map(v => +v.toFixed(3)), k.dist, k.over, k.duck, k.rise, s.shot ? 1 : 0, said(), k.shoulder, k.side, k.yaw, gone, there, s.camGuard, s.camThin ?? 0, +(window.__vlCourtScene?.k ?? 0).toFixed(3), window.__vlCourtScene?.pos ? +c.position.distanceTo(window.__vlCourtScene.pos).toFixed(3) : -1]); }; tick(); });
  let part = '', on = true, n = 0; const list = [], marks = [];
  const loop = (async () => { while (on) { const s0 = Date.now(); if (pics.includes(part)) { const t = await g.ev(() => window.__arcade.snapshot().elapsed).catch(() => 0), f = `e-${String(n++).padStart(4, '0')}-${part}-t${t.toFixed(1)}.jpg`; await g.page.screenshot({ path: `${out}/${f}`, type: 'jpeg', quality: 85 }).catch(() => {}); list.push([t, f]); } await g.wait(Math.max(30, gap - (Date.now() - s0))); } })();
  for (const p of PARTS.slice(PARTS.indexOf(from), PARTS.indexOf(to) + 1)) { if (p === 'walk' && !path && from !== 'walk') continue; part = p; marks.push([await g.ev(() => window.__arcade.snapshot().elapsed), p]); g.log('--', p); if (!(await P[p](g))) { g.log('STOPPED in', p); break; } }
  on = false; await loop; const [rows, evs] = await g.ev(() => [window.__cm2, window.__cm2e]);
  writeFileSync(out + '/rows.json', JSON.stringify({ label: name, size, marks, stills: list, cols: ['wall', 't', 'pitch', 'yaw', 'cx', 'cy', 'cz', 'zx', 'zy', 'zz', 'dist', 'over', 'duck', 'rise', 'shot', 'said', 'shoulder', 'side', 'viewYaw', 'gone', 'there', 'guard', 'thin', 'talkK', 'talkOff'], rows, evs }));
  writeFileSync(out + '/people.txt', evs.map(e => e.join('  ')).join('\n') + '\n');
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(e => console.error(e.message)); back(); }
