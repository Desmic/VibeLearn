// (task JB1) How the level feels, in frames: the way of tools/wholerun.mjs, walked by a player's keys, with no recorder and no stills. At each place, in
// this order: is it loaded, frame times standing, key press to his first movement, and only then the GPU's time and the draws (the GPU timer asks
// for frames of its own and would spoil the frame times). Between the places every frame is written down too, with where he was.
//   NUMBERS ONLY FROM A TIMING RUN (the game alone on the card), and only when the supervisor has named it:
//   node tools/lock.mjs timing <who> -- node tools/probes/feel-frames.mjs --root <build>/out --out quality/<task>/<run>
//        [--size 1920x1080|844x390] [--from film|play|scene|gate|wall] [--to <part>] [--only place,place] [--query "rides=0&x=1"]
//        [--deep place,place | --deep auto] [--again <file.json to compare with>]
//   --only   measure at these places alone (the way there is still walked), for a change to one place
//   --deep   at these places also each __vlFx switch off and on again (GPU ms) and a 5 s processor profile. `auto`: where p90 is over 33 ms.
//            Run it as a run of its own after the plain one: what comes after a deep place is no longer an untouched browser. Its frame times are not reported.
// A look or logic run plays the same way and says whether the route holds; its numbers are withheld, not written down small.
// One call is one fresh browser: measure a second address, size or start in a second call. The other half of the machine: the lock prints how busy
// the processor was at both ends (NOT QUIET: run it again), and nvidia-smi is read before and after.
// lib/player.mjs can run the game's Chrome above normal priority (VL_GAME_PRIO=1), never while the timing lock is held: numbers from a run of any other
// kind are not what a player gets.
//   --look   no measuring at all: a still at every place and through the film and the scene, with the recorder on; a part that stops is written down and the
//            next start behind it is opened, so one hold sees the whole level (jb1-shots.sh)
// The game's own step is capped at 50 ms (`tick` in src/main.ts): past that the game runs slow as well as rough, so those are counted by themselves.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { openGame, takeLock, logicRun } from './lib/player.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PARTS = ['film', 'play', 'scene', 'shell', 'words', 'way', 'pool', 'seal', 'wall', 'gate', 'home'];   // (task JB1) `home`: the name, the credits, and the court again
const START = { film: { film: null }, play: { film: 0 }, scene: { film: 0, run: 'warden' }, wall: { film: 0, run: 'wall' }, gate: { film: 0, run: 'gate' } };
const from = arg('from', 'scene'), to = arg('to', from === 'scene' ? 'shell' : 'gate'), size = arg('size', '1920x1080'), out = arg('out', 'quality/jb1/feel');
const only = arg('only', '').split(',').filter(Boolean), deepAt = arg('deep', '').split(',').filter(Boolean);
if (!START[from] || !PARTS.includes(to) || PARTS.indexOf(to) < PARTS.indexOf(from)) { console.error('from ' + Object.keys(START).join('|') + ', to one of ' + PARTS.join(', ') + ' that is not before it'); process.exit(2); }
const query = { ...START[from] }; for (const [k, v] of new URLSearchParams(arg('query', ''))) query[k] = v;
// a timing hold is the plain lock folder with the pid of a living process; under lock.mjs the holder is our parent (its shell stands between us), so the folder is what is asked
const LOOK = process.argv.includes('--look');   // (stills instead of numbers)
const LOCK = process.env.VL_LOCK_BASE || 'E:/Projects/VibeLearn/_scratch_review/gamelock';
const timing = () => !logicRun() && process.env.VL_LOOK !== '1' && existsSync(LOCK) && lockHeldHere();
function lockHeldHere() {   // under lock.mjs timing: the hold's pid is one of our ancestors; else it is ourselves
  try { const pid = Number(readFileSync(LOCK + '/pid', 'utf8')); if (pid === process.pid) return true; if (process.env.VL_LOCK_HELD !== '1') return false;
    let p = process.ppid; for (let i = 0; i < 6 && p > 4; i++) { if (p === pid) return true; p = Number(String(execSync(`powershell -NoProfile -Command "(Get-CimInstance Win32_Process -Filter 'ProcessId=${p}').ParentProcessId"`, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 })).trim()); } } catch { /* cannot tell: not a timing run */ }
  return false;
}
const card = () => { try { return String(execSync('nvidia-smi --query-gpu=memory.used,utilization.gpu,clocks.gr,temperature.gpu --format=csv,noheader', { stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000 })).trim(); } catch (e) { return 'nvidia-smi gave nothing: ' + e.message.slice(0, 80); } };

const stops = [];
const giveBack = await takeLock(arg('who', 'jb1')), REAL = !LOOK && timing(); mkdirSync(out, { recursive: true });
const rows = [], deep = [], cardBefore = card(); let g = null, passed = false, spoiled = false;
const r1 = v => v === null || v === undefined ? null : +v.toFixed(1);
/** what a list of frame lengths says */
const stats = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), q = p => r1(s[Math.min(s.length - 1, Math.floor(p * s.length))]); return { frames: a.length, median: q(.5), p90: q(.9), p99: q(.99), worst: r1(s.at(-1)), over33: a.filter(x => x > 33.4).length, over50: a.filter(x => x > 50).length }; };

/** in the page: every frame's length, with where he stood; `label` is the stretch it belongs to, null while something of ours disturbs it */
const recorder = () => { const R = window.__ff = { label: null, F: [], on: true }; let l = performance.now();
  const f = n => { if (R.label !== null) R.F.push([R.label, +(n - l).toFixed(2), Math.round(n)]); if (n - l > 1000) (window.__ffLong ??= []).push({ s: +((n - l) / 1000).toFixed(1), label: R.label, game: +(window.__arcade?.snapshot?.().elapsed ?? 0).toFixed(1), page: +(n / 1000).toFixed(0), step: window.__vlRun?.step ?? null, run: window.__vlRun?.phase ?? null, still: !!window.__ffStill || (window.__ffStillAt ?? 0) > l }); l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); };
/** the player's own first key (openGame presses Shift so the page may sound) would skip the film, which has run past its 2.5 s by then: that one press is kept from the page */
const prep = page => page.addInitScript(() => { let done = false; addEventListener('keydown', e => { if (!done && e.key === 'Shift') { done = true; e.stopImmediatePropagation(); } }, true); });
/** what the joined build asks of the player's hands: his say line opens by itself and takes the walk's letters, so it is shut before he walks; F held is his chest where Space is the leap (task JG1) */
/** (task JB1, step 8) `--keys`: no word or touch sent by script where a player has a key: E touches, a digit says an offered word, the mouse taps a picture on the wheel. Also a still every `--every` ms
 *  and every picture stop of over 1 s kept, page by page, with the game's time; `still`: one of our own stills was being taken then, so it may be ours */
const KEYS = process.argv.includes('--keys'), pages = []; let nPage = 0, stillOn = 0;
const byKeys = g => { nPage++; const name = `${nPage}`;
  const st = g.still; g.still = async n => { stillOn++; await g.ev(() => { window.__ffStill = 1; }).catch(() => {}); try { return await st(n); } finally { if (--stillOn === 0) await g.ev(() => { window.__ffStill = 0; window.__ffStillAt = performance.now(); }).catch(() => {}); } };
  const tw = g.touchWord, sg = g.sayGhost, near = () => g.ev(() => { const I = window.__vlPlay.inward, z = window.__arcade.snapshot().position; let b = null, bd = 1; for (const S of I.srcs) { const d = Math.hypot(z[0] - S.at.x, z[2] - S.at.z) / Math.max(2.6, S.s.reach ?? 0); if (d < bd) { bd = d; b = S.s.id; } } return b; });
  g.touchWord = async id => { const n = await near(); if (n === id) { g.log('KEY e, near', id); await g.page.keyboard.press('e'); return true; } g.log('KEY e would touch', n, 'not', id); return tw(id); };
  g.sayGhost = async w => { const i = await g.ev(w => window.__vlPlay.inward.open ? window.__vlPlay.inward.ghosts.findIndex(x => x.word === w) : -1, w); if (i >= 0 && i < 4) { g.log('KEY', i + 1, 'for the offered word', w); await g.page.keyboard.press(String(i + 1)); return true; } g.log('no key for', w, i); return sg(w); };
  const set = g.setRow; g.setRow = async (...ids) => { const open = () => g.ev(() => window.__vlPlay.pieces.wheel.isOpen); for (let i = 0; i < 4 && !(await open()); i++) { await g.page.keyboard.down('KeyF'); await g.wait(560); await g.page.keyboard.up('KeyF'); await g.wait(900); }
    for (const id of ids) { let at = null; for (let t = 0; t < 14 && !at; t++) { at = await g.ev(id => { const w = window.__vlPlay.pieces.wheel; if (!w.pick) return null; let sx = 0, sy = 0, n = 0; for (let y = 6; y < innerHeight; y += 8) for (let x = 6; x < innerWidth; x += 8) { const h = w.pick(x, y); if (h?.what === 'piece' && h.piece.id === id) { sx += x; sy += y; n++; } } return n > 2 ? [sx / n, sy / n] : null; }, id); if (!at) { await g.page.mouse.wheel(0, 120); await g.wait(350); } }
      if (!at) { g.log('the picture is not under the mouse anywhere:', id); return set(...ids); } g.log('MOUSE taps the picture', id, at.map(Math.round)); await g.page.mouse.click(at[0], at[1]); await g.wait(700); }
    await g.page.keyboard.press('Enter'); return true; };
  const every = +arg('every', 0); if (every) { let busy = false; const tick = setInterval(async () => { if (busy || stillOn || g.closed) return; busy = true; try { await g.still('tick'); } catch { /* the page is going */ } busy = false; }, every), cl = g.close; g.close = async () => { clearInterval(tick); g.closed = true; for (let i = 0; i < 20 && busy; i++) await new Promise(r => setTimeout(r, 200)); const l = await g.ev(() => window.__ffLong ?? []).catch(() => []); pages.push({ page: name, long: l }); return cl(); }; } return g; };
/** (task JB1) `--thumb`, for a touch window: he is walked by a thumb on the stick (left of the picture), never by keys */
async function thumbs(g) { const cdp = await g.page.context().newCDPSession(g.page), [vw, vh] = size.split('x').map(Number), X = vw * .16, Y = vh * .66, R = 54, send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  g.steer = async (x, z) => { const s = await g.ev(() => { const a = window.__arcade.snapshot(); return { p: a.position, c: a.camera }; }); let fx = s.p[0] - s.c[0], fz = s.p[2] - s.c[2]; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl; let dx = x - s.p[0], dz = z - s.p[2]; const d = Math.hypot(dx, dz); if (d < .5) return d; dx /= d; dz /= d;
    await send('touchStart', X, Y); await send('touchMove', X + (dx * -fz + dz * fx) * R, Y - (dx * fx + dz * fz) * R); await g.wait(d > 2 ? 420 : 170); await send('touchEnd'); return d; }; g.log('HE IS WALKED BY A THUMB'); }
const hands = g0 => { const g = KEYS ? byKeys(g0) : g0, go = g.goTo; g.goTo = async (...a) => { for (let i = 0; i < 3; i++) { if (await g.ev(() => !!window.__vlDream.line.isOpen)) { await g.page.keyboard.press('Escape'); await g.wait(300); } if (await go(...a)) return true; if (!(await g.ev(() => !!window.__vlDream.line.isOpen))) return false; g.log('NOTE his say line opened under the walk; again'); } return false; };
  const set = g.setRow, open = () => g.ev(() => window.__vlPlay.pieces.wheel.isOpen); g.setRow = async (...ids) => { if (KEYS || !(await g.ev(() => !!window.__vlLeap))) return set(...ids); for (let i = 0; i < 4 && !(await open()); i++) { await g.page.keyboard.down('KeyF'); await g.wait(560); await g.page.keyboard.up('KeyF'); await g.wait(900); } return set(...ids); }; return g; };
const label = s => g.ev(s => { window.__ff.label = s; }, s);
/** nothing new has come in or been built for 3 s (files, programs, geometries, textures); at most `max` ms. true: it settled */
const settled = max => g.ev(max => new Promise(done => { const r = window.__vlDebug.renderer, sum = () => [performance.getEntriesByType('resource').length, r.info.programs?.length ?? 0, r.info.memory.geometries, r.info.memory.textures].join(); let was = sum(), since = performance.now(); const t0 = since;
  const i = setInterval(() => { const s = sum(), n = performance.now(); if (s !== was) { was = s; since = n; } if (n - since > 3000 || n - t0 > max) { clearInterval(i); done(n - since > 3000); } }, 250); }), max);
/** frame lengths while he stands: 300 of them, or 12 s */
const standing = () => g.ev(() => new Promise(done => { const a = [], t0 = performance.now(); let l = t0; const f = n => { a.push(n - l); l = n; if (a.length < 305 && n - t0 < 12000) requestAnimationFrame(f); else done(a.slice(5)); }; requestAnimationFrame(f); }));
/** ms (and frames) from the key's own time stamp to the first frame that begins with him 1 cm from where he stood; it reads him as the next frame begins, so
 *  it is up to one frame late, never early. null with the reason when he is not free to walk */
async function keyDelay(key) {
  const held = await g.ev(() => window.__vlDream?.line.isOpen ? 'his say line is open' : window.__vlDebug.held && !window.__vlDebug.held()?.free ? (window.__vlDebug.held()?.says ?? []).join('; ') || 'held' : null); if (held) return { why: held };
  const got = g.ev(() => new Promise(done => { const at = () => window.__arcade.snapshot().position, p = at(); let t = null, n = 0; const end = r => { removeEventListener('keydown', k, true); done(r); }, k = e => { if (t === null) t = e.timeStamp; }; addEventListener('keydown', k, true); const t0 = performance.now();
    const f = now => { if (t !== null) { n++; const q = at(); if (Math.hypot(q[0] - p[0], q[2] - p[2]) > .01) return end({ ms: Math.round(now - t), frames: n }); } if (now - t0 > 4000) return end({ why: t === null ? 'the key never came' : 'he did not move (a wall?)' }); requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  await g.wait(200); await g.page.keyboard.down(key); const r = await got; await g.page.keyboard.up(key); await g.wait(500); return r;
}
/** GPU ms of the game's own picture, CPU ms to ask for it, and its draws */
const gpu = (warm = 8, n = 50) => g.ev(async ([warm, n]) => { const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), G = [], C = []; if (!ext) return { why: 'no GPU timer' };
  let lost = 0; for (let i = 0; i < warm + n; i++) { const q = gl.createQuery(), c0 = performance.now(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); const c = performance.now() - c0; let ok = false;
    for (let k = 0; k < 200 && !ok; k++) { await new Promise(x => requestAnimationFrame(x)); ok = gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE); } const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = ok ? gl.getQueryParameter(q, gl.QUERY_RESULT) : 0; gl.deleteQuery(q); if (i >= warm) { if (ok && !bad) { G.push(ns / 1e6); C.push(c); } else lost++; } }
  const m = (a, p) => a.length ? +[...a].sort((x, y) => x - y)[Math.floor(p * (a.length - 1))].toFixed(2) : null, i = r.info.render; return { median: m(G, .5), p90: m(G, .9), ask: m(C, .5), draws: i.calls, tris: i.triangles, lost }; }, [warm, n]);

const shot = name => LOOK ? g.still(name.replace(/[^\w]+/g, '-')) : null;
/** stills every `every` ms until f holds; false when it does not come */
async function snaps(name, f, max, every) { if (!LOOK) return until(name + ' over', f, max); let i = 0, last = 0; for (const t0 = Date.now(); Date.now() - t0 < max;) { if (await g.ev(f)) return true; if (Date.now() - last > every) { last = Date.now(); await g.still(`${name}-${String(i++).padStart(2, '0')}`); } await g.wait(150); } g.log('TIMEOUT', name); await g.why(); return false; }
/** one place of the way. `walk`: may he be pushed a step for the key delay */
async function place(name, { walk = true, load = 20000 } = {}) {
  if (only.length && !only.includes(name)) return; if (LOOK) { await settled(4000); await shot(name); rows.push({ place: name, loaded: true }); return; } await label(null); const loaded = await settled(load), state = await g.ev(() => ({ run: window.__vlRun.phase, step: window.__vlRun.step, things: window.__vlPlay.things.length, zip: window.__arcade.snapshot().position.map(v => +v.toFixed(1)) }));
  const f = stats(await standing()), slow = f && f.p90 > 33;   // first: nothing of ours has touched the page yet
  const key = !walk ? { why: 'not asked here' } : await (async () => { const a = []; for (const k of ['w', 's', 'w', 's']) { const d = await keyDelay(k); if (d.why) return a.length ? a : d; a.push(d); } return a; })();
  const G = await gpu(); rows.push({ place: name, size, loaded, afterDeep: spoiled, ...state, frame: f, key, gpu: G }); g.log('PLACE', name, loaded ? '' : '(STILL LOADING)', REAL ? rows.at(-1) : 'reached; not a timing run, its numbers are withheld');
  if (REAL && (deepAt.includes(name) || (deepAt[0] === 'auto' && slow))) await goDeep(name);
  await label('after ' + name);
}
/** each switch off and on again, twice, on the picture as it stands; then what the main thread does */
async function goDeep(name) {
  const cdp = await g.page.context().newCDPSession(g.page), N = () => g.ev(() => window.__arcade.snapshot().frames); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  const n0 = await N(); await cdp.send('Profiler.start'); await g.wait(5000); const { profile } = await cdp.send('Profiler.stop'), n = Math.max(1, await N() - n0); await cdp.detach(); writeFileSync(`${out}/${name}.cpuprofile`, JSON.stringify(profile));   // before the switches: they rebuild shaders
  const by = new Map(profile.nodes.map(x => [x.id, x.callFrame])), fn = new Map(), file = new Map(); let busy = 0; profile.samples.forEach((id, i) => { const c = by.get(id), us = profile.timeDeltas[i] ?? 0; if (c.functionName === '(idle)') return; busy += us; const u = c.url.split('/').slice(-2).join('/') || '(the browser itself)', k = `${c.functionName || '(no name)'} ${u}:${c.lineNumber + 1}`; fn.set(k, (fn.get(k) ?? 0) + us); file.set(u, (file.get(u) ?? 0) + us); });
  const top = (m, k) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k).map(([a, us]) => [a, +(us / 1000 / n).toFixed(2)]), sw = [];
  for (const s of await g.ev(() => window.__vlFx?.names ?? [])) { const m = { true: [], false: [] }, d = {}; for (const on of [true, false, true, false]) { await g.ev(([s, on]) => window.__vlFx.set(s, on), [s, on]); await g.wait(400); const x = await gpu(6, 14); m[on].push(x.median); d[on] = x.draws; } await g.ev(s => window.__vlFx.set(s, true), s);
    if (![...m.true, ...m.false].includes(null)) sw.push({ switch: s, saves: +((m.true[0] + m.true[1] - m.false[0] - m.false[1]) / 2).toFixed(2), wobble: +Math.max(Math.abs(m.true[0] - m.true[1]), Math.abs(m.false[0] - m.false[1])).toFixed(2), draws: d.true - d.false }); }
  sw.sort((a, b) => b.saves - a.saves); deep.push({ place: name, frames: n, busy: +(busy / 1000 / n).toFixed(2), files: top(file, 14), functions: top(fn, 25), switches: sw }); spoiled = true; g.log('DEEP', name, deep.at(-1));
}

// ── the way (tools/wholerun.mjs, task RD1's; a task that changes the route changes both). What the joined build adds is asked of the build itself.
const has = f => g.ev(f), until = (n, f, ms) => g.until(n, f, ms);
const WAY = {
  async film() { if (!(await until('film starts', () => window.__vlFilm.playing, 20000))) return false; await label('film'); return snaps('film', () => !window.__vlFilm.playing, 240000, 5000); },
  async play() {
    await g.wait(2500); await place('morning');
    if (process.argv.includes('--mira')) {   // (task JB1, step 4) her part as a player answers it; `--mira name`: he calls her, else she comes by the clock
      const calls = arg('mira') === 'name', stage = (s, max = 120000) => g.until('stage ' + s, a => a.split('|').includes(window.__vlMira.state.stage), max, s), seen = n => g.ev(n => { const M = window.__vlMira, L = M.state, c = window.__vlDebug.camera, q = M.lineAt.clone().set(L.at[0], 1.55, L.at[1]).project(c); return { n, stage: L.stage, shot: L.shot, near: L.near, headInPicture: [+q.x.toFixed(2), +q.y.toFixed(2), q.z < 1] }; }, n), look = async n => { await shot(n); g.log('MIRA', await seen(n)); };
      await g.say('a red kite'); await g.wait(3500); await shot('made-first'); await g.wait(6000); await shot('court-a'); if (calls) await g.say('Mira');
      if (!(await stage('comes|gap'))) return false; await g.wait(1500); await look('mira-comes'); if (!(await stage('gap'))) return false; await g.wait(3500); await look('mira-asks'); await g.say('lamp'); await stage('mine'); await g.wait(1500); await look('mira-mine-0'); await g.wait(1800); await look('mira-mine-1');
      if (!(await stage('start'))) return false; await g.wait(2200); await look('mira-start'); await g.say('goose'); await stage('mother'); await g.wait(2200); await look('mira-mother'); await stage('chase'); await g.wait(1500); await look('mira-chase'); await g.wait(2500); if (await has(() => window.__vlPlay.page.state !== 'caught')) await g.say('bird');
      if (!(await stage('back|reads', 90000))) return false; await look('mira-back'); if (!(await stage('reads'))) return false; for (let i = 0; i < 6; i++) { await look('mira-reads-' + i); await g.wait(1500); } await stage('quiet'); await g.wait(2500); await look('mira-quiet'); if (!(await stage('hold'))) return false; await g.wait(1800); await look('mira-gives'); await stage('near'); await g.wait(3500); await look('mira-near');
      for (const [w, x, z] of [['bell', 3.2, 3.2], ['cloud', -2.6, 6]]) { await g.goTo(x, z, 9000); await g.wait(1500); await shot('court-by-' + w); await g.say(w); await g.wait(3000); } /* (task JB1, step 8) his hanging kite took him for a ride of 38 s here: it is waited out */ if (await has(() => window.__vlPlay.riding)) { g.log('A RIDE TOOK HIM'); await until('the ride has set him down', () => !window.__vlPlay.riding, 90000); await g.wait(1500); } await look('mira-after-a-walk');
      if (!(await until('her last line', () => window.__vlMira.state.last === 'whole', 240000))) return false; await g.wait(1200); await look('mira-last-line'); await g.wait(4000); await look('mira-last-line-later');
      if (await has(() => window.__vlPlay.riding)) await until('the ride has set him down', () => !window.__vlPlay.riding, 90000); for (let i = 0; i < 5 && !(await has(() => !!window.__vlDream.line.isOpen)); i++) { await g.page.keyboard.press('Enter'); await g.wait(900); } await g.wait(400); await g.page.keyboard.type('a cl', { delay: 160 }); return until('the Warden comes', () => window.__vlRun.phase === 'scene', 60000);
    }
    for (const [w, ms] of [['a red kite', 3500], ['bigger', 3000], ['lantern', 2500], ['many', 6000], ['cloud', 8000], ['boat', 8000]]) { await g.say(w); await g.wait(ms); await shot('made-' + w); } await place('morning, six things made');
    if (!(await until('page loose', () => window.__vlPlay.page.state === 'loose', 200000))) return false; await label('the page flies'); await g.say('bird');
    if (!(await until('page caught', () => window.__vlRun.caught || ['caught', 'read'].includes(window.__vlPlay.page.state), 25000))) { await g.say('bird'); if (!(await until('page caught by a second bird', () => window.__vlRun.caught, 25000))) return false; }
    if (await has(() => !!window.__vlRun.clock)) { if (!(await snaps('mira', () => window.__vlMira?.state?.last === 'whole', 240000, 6000))) return false; await shot('her line hangs'); } else await until('86 s of play', () => window.__vlRun.playT > 86, 90000);   // MI1's clock, or the old one
    await g.page.keyboard.press('Enter'); await g.wait(400); await g.page.keyboard.type('a cl', { delay: 160 }); return until('the Warden comes', () => window.__vlRun.phase === 'scene', 40000);
  },
  async scene() {
    if (!(await until('scene', () => window.__vlRun.phase === 'scene', 40000))) return false; await label('the scene'); await g.wait(5000); await place('the Warden stands there', { walk: false, load: 4000 });
    if (!(await snaps('warden', () => window.__vlRun.phase === 'after', 150000, 3000))) return false; /* (task JB1, step 4) the first seconds after the loss; --after s|w|none is the key held */ if (LOOK) { for (let i = 0; i < 6; i++) { await shot('after-' + i); g.log('AFTER', await g.ev(() => { const R = window.__vlRun; return { t: +R.t?.toFixed?.(1), step: R.step, held: window.__vlDebug.held() }; })); const k = arg('after', 's'); if (k !== 'none') await g.page.keyboard.down(k); await g.wait(500); if (k !== 'none') await g.page.keyboard.up(k); await g.wait(700); } g.log('he answers the keys', await g.ev(() => window.__arcade.snapshot().position.map(v => +v.toFixed(1)))); }
    await g.wait(3000); await place('the court after the loss'); return true;
  },
  async shell() {
    await g.say('bridge'); await g.wait(3500); if (!(await until('shell closed', () => window.__vlPlay.trap.state === 'closed', 12000))) return false; await shot('shell-closed');
    await g.goTo(1.5, 3.2, 9000); await g.goTo(1.4, .9, 9000); /* (task JB1) round the planted bed at (-.35, 1.2): straight on, he stands against it */ await g.face(1.25, -2.1); await g.wait(2500); if (!(await g.lookAt(1.25, -2.1, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell')))) return false;
    const s = await g.ev(() => window.__vlPlay.trap.seam.toArray()), dx = .3 - s[0], dz = 2.6 - s[2], l = Math.hypot(dx, dz); await g.goTo(s[0] + dx / l * 2.4, s[2] + dz / l * 2.4, 12000); await g.face(s[0], s[2]); await place('inside the shell');
    return await g.setRow('pic-bell') && await until('shell gone', () => window.__vlPlay.trap.state === 'open', 25000);
  },
  async words() {
    const pg = await g.ev(() => window.__vlPlay.page.ground); if (pg) { await g.goTo(pg[0], pg[2], 8000); for (let i = 0; i < 40 && !(await has(() => window.__vlPlay.page.state === 'read')); i++) { await g.steer(pg[0], pg[2]); await g.wait(150); } }
    if (!(await until('page read', () => window.__vlPlay.page.state === 'read', 8000))) return false; await g.wait(2500); await g.say('kite'); await g.wait(3500); await g.goTo(-2.6, 6.0); await g.wait(1500); await g.say('long kite'); await g.wait(3500);
    await g.goTo(3.6, 3.0); await g.wait(7500); await place('the gardener'); await g.goTo(1.7, -2.6); await g.wait(1200); await place('before the dark'); const back = async n => { await g.lookAt(-1, 6, null); await g.wait(3500); await shot('back-at-the-court-' + n); g.log('LOOKED BACK AT THE COURT', n, await g.ev(() => { const s = window.__arcade.snapshot(); return { at: s.position.map(v => +v.toFixed(1)), lens: s.camera.map(v => +v.toFixed(1)) }; })); }; await back('from before the dark');   /* (task JB1) the court went black from here once */ await g.say('bell'); await g.wait(4500);
    const lit = () => window.__vlPlay.problems.some(p => (p.id ?? p.p?.id) === 'dark' && p.solved);
    if (!(await has(lit))) { await g.goTo(-3.6, 2.2); await g.wait(1500); await g.goTo(1.7, -2.6); await g.say('star'); await g.wait(4500); } await shot('the dark lit');   // (PB1: a bell no longer opens the dark)
    await g.goTo(3.0, -3.0); await g.wait(1500); await g.goTo(2.3, -6.5); await back('from before the door'); await g.goTo(1.55, -8.55); await g.goTo(2.5, -9.6); await g.wait(1200); await shot('the door'); await g.say('bird'); await g.wait(5500); await shot('the door after a bird'); await g.goTo(2.5, -10.6); await place('at the gap'); await g.say(arg('gap', 'bridge')); /* (task JB1, step 5) --gap <word>: what he says there */
    if (await has(() => !!window.__vlPlay.rides)) { await g.wait(3000); /* (task JB1) he walks over what was said: first there is ground out there, then W along it, and once more if he was held */ await until('ground over the gap, or he is over already', () => window.__arcade.walkable(2.5, -14.5) || window.__arcade.snapshot().position[2] < -17.6, 20000); await shot('the ground over the gap'); for (let i = 0; i < 3 && (await g.ev(() => window.__arcade.snapshot().position[2])) > -17.6; i++) await g.goTo(2.5, -18.4, 20000); g.log('OVER THE GAP AT', await g.ev(() => window.__arcade.snapshot().position.map(v => +v.toFixed(1)))); await g.goTo(2.5, -20, 12000); }   // (RD1: he crosses his bridge on his own feet)
    const ok = await until('gap crossed', () => !!window.__vlPlay.inward.active, 26000); await g.wait(2500); await shot('across'); return ok;
  },
  async way() { const W = n => g.ev(n => ({ n, line: !!window.__vlDream.line.isOpen, text: window.__vlDream.line.text, at: window.__arcade.snapshot().position.map(v => +v.toFixed(2)) }), n), wTest = async n => { if (!KEYS) return; g.log('W TEST', await W(n + ', before')); await g.page.keyboard.down('w'); await g.wait(900); await g.page.keyboard.up('w'); await g.wait(250); g.log('W TEST', await W(n + ', after 0.9 s of W')); await shot('w-test'); };   /* (task JB1, step 8: ST3's question) does W walk or type as he comes to the pool? */ await wTest('across the gap'); const first = await g.goTo(2.5, -20.4); await wTest('halfway to the pool'); const ok = first && await g.goTo(2.5, -26.4); await wTest('at the pool'); await g.wait(2500); await place('the rim of the pool'); return ok; },
  async pool() {
    const T = async (id, ms = 3200) => { await g.touchWord(id); await g.wait(ms); }, W = async (...P) => { for (const p of P) await g.goTo(...p); };
    await W([1.2, -28.2]); await g.wait(1500); await T('lily', 3500); await place('his ring open', { walk: false }); await g.sayGhost('frog'); await g.wait(2500); await W([-.6, -29.6], [-1.1, -31.8]); await T('boat'); await W([-.5, -33.9]); await T('reed'); await g.sayGhost('home'); await g.wait(2500);
    await W([1.6, -35.4], [4.4, -34.8], [5.9, -32.6], [5.9, -30.4]); await T('fisher'); await W([4.4, -28.6]); await T('frog'); /* (task JB1, step 5: IN1-R1) dawn said on the tie, once */ const G = () => g.ev(() => window.__vlPlay.inward.ghosts.map(x => `${x.word} ${x.count ?? ''} rank ${x.rank}`)); g.log('offered at the last lock, first time', await G()); await shot('the last lock'); await g.sayGhost('dawn'); await g.wait(2500); g.log('dawn on the first asking', await has(() => window.__vlPlay.inward.solved) ? 'OPENED it' : 'did not open it');
    // (IN1: a word opens its lock only when it is the likeliest. "night" leads until the fisher and the frog are heard once more)
    for (let i = 0; i < 3 && !(await has(() => window.__vlPlay.inward.solved)); i++) { await W([5.6, -30.4]); await T('fisher', 3600); await W([4.4, -28.6]); await T('frog', 3600); g.log('offered', await g.ev(() => window.__vlPlay.inward.ghosts.map(x => `${x.word} ${x.rank}`))); await g.sayGhost('dawn'); await g.wait(2500); }
    const ok = await until('pool solved', () => window.__vlPlay.inward.solved, 12000); await shot('the pool answered'); await g.wait(4000); return ok;
  },
  async seal() {
    for (const p of [[5.9, -30.4], [5.7, -33.6], [3.6, -35.6], [2.5, -37.2], [2.5, -41.4]].filter(p => p[1] < -36 || !g.atSeal)) await g.goTo(...p); await shot('the seal'); await label('the duel');
    const S = () => g.ev(() => { const s = window.__vlPlay.seal; return { state: s.state, ex: s.exchange, last: s.duel?.last ?? null, said: s.duel?.said ?? 0 }; }), till = async (f, max) => { for (const t0 = Date.now(); Date.now() - t0 < max;) { const s = await S(); if (f(s)) return s; await g.wait(300); } return S(); };
    for (let i = 0; i < 14 && (await S()).state !== 'won'; i++) {
      if (['waiting', 'lost'].includes((await S()).state)) await g.goTo(2.5, -41.4, 6000); const s0 = await till(s => ['exchange', 'won'].includes(s.state), 20000); if (s0.state !== 'exchange') continue; await g.wait(1200); await shot('exchange ' + s0.ex);
      if (KEYS) g.log('HE HOLDS at exchange', s0.ex, await g.ev(() => [...window.__vlPlay.met]));   /* (task JB1: ST3's question) */ if (s0.ex === 0) { await till(s => s.said >= 1 || s.state !== 'exchange', 12000); await g.goTo(.6, -44.6, 5000); await g.touchWord('door'); }
      else if (s0.ex === 1) { await g.goTo(4.6, -43.8, 5000); await g.touchWord('sleeper'); await till(s => s.last === 'will' || s.state !== 'exchange', 12000); await g.sayGhost('rest'); }
      else { await g.goTo(.6, -44.6, 5000); await g.touchWord('door'); const s = await till(s => s.last === 'stays' || s.state !== 'exchange', 25000); if (s.state === 'exchange') await g.sayGhost('open'); }
      await till(s => s.state !== 'exchange', 22000);
    }
    if (!(await until('seal open', () => window.__vlPlay.seal.state === 'won', 15000))) return false;
    if (LOOK) {   // (RD1-D1) when may he speak again after the seal gives? Enter once a second until his line opens
      const T0 = await g.ev(() => window.__arcade.snapshot().elapsed), open = () => has(() => !!window.__vlDream.line.isOpen); let n = 0; for (; n < 40 && !(await open()); n++) { await g.page.keyboard.press('Enter'); await g.wait(350); if (await open()) break; g.log('Enter refused', { afterTheSeal: +(await g.ev(() => window.__arcade.snapshot().elapsed) - T0).toFixed(1), held: await g.ev(() => window.__vlDebug.held()?.says ?? null) }); await g.wait(650); }
      g.log(await open() ? 'HIS LINE OPENS' : 'HIS LINE NEVER OPENED', { presses: n + 1, afterTheSeal: +(await g.ev(() => window.__arcade.snapshot().elapsed) - T0).toFixed(1) }); await shot('the seal open'); if (await open()) { await g.page.keyboard.type('red kite', { delay: 110 }); await g.page.keyboard.press('Enter'); } await g.wait(3500); await shot('the red kite said'); return true;
    }
    await g.wait(7000); await place('the seal open'); await g.say('kite'); await g.wait(3500); return true;
  },
  async wall() {   // RD1's wall of water: only where the build has it. It carries him by itself once he is on
    if (!(await has(() => !!window.__vlRun.wall))) { g.log('this build has no wall of water: passed over'); return from !== 'wall'; }
    if (!(await has(() => window.__vlRun.phase === 'after'))) { g.log('begun at the seal by itself: the story has not reached the wall there, so it is opened from its own start'); return false; }
    if (from === 'wall' || g.atWall) { await g.wait(6000); await g.say('kite'); }
    if (!(await until('his thing waits over the edge', () => window.__vlRun.wall.riding || window.__vlRun.wall.log.some(x => x.what === 'waits'), 45000))) { g.log('the way on to the wall so far', await g.ev(() => window.__vlRun.wall.log)); return false; }
    // he has to go to it himself (its lens first: 4.6 s). By keys, as a player would; if he is left standing his own feet should take him after 15 s
    await shot('his thing waits over the edge'); await g.wait(3000);
    if (process.argv.includes('--idle')) { for (let i = 0; i < 5; i++) { await g.wait(9000); await shot('standing-still-' + i); g.log('STANDS STILL', (i + 1) * 9 + 3, 's', await g.ev(() => ({ at: window.__arcade.snapshot().position.map(v => +v.toFixed(1)), riding: window.__vlRun.wall.riding, last: window.__vlRun.wall.log.slice(-2), held: window.__vlDebug.held() }))); if (await has(() => window.__vlRun.wall.riding)) break; } }   // (JB1-D11: a player who does nothing after the seal)
    if (!(await has(() => window.__vlRun.wall.riding))) for (const [x, z] of [[2.5, -46.4], [2.5, -49.5], [3, -53.4]]) { const ok = await g.goTo(x, z, 9000); g.log('toward the edge', x, z, ok); if (await has(() => window.__vlRun.wall.riding)) break; }
    if (!(await until('on the wall', () => window.__vlRun.wall.riding, 30000))) { g.log('the way on to the wall so far', await g.ev(() => window.__vlRun.wall.log)); return false; } await label('the wall of water'); if (process.argv.includes('--ridestart')) { await g.wait(1500); await shot('the ride has begun'); return true; } return snaps('wall', () => !window.__vlRun.wall.riding, 180000, 2500);
  },
  async gate() {
    const white = () => ['gate', 'end'].includes(window.__vlRun.phase); let near = 99; if (from !== 'gate') for (const t0 = Date.now(); Date.now() - t0 < 40000 && near > .6 && !(await has(white));) near = await g.steer(2.5, -56);
    if (!(await until('gate', white, 40000))) return false; await g.wait(2500); await place('the Gate', { walk: false }); if (LOOK) { g.log('its face', await g.ev(() => window.__vlGateFace ? { heard: window.__vlGateFace.heard, now: window.__vlGateFace.now } : null)); await snaps('gate', () => window.__vlRun.phase === 'end', 60000, 2500); } if (!(await until('the lab', () => window.__vlRun.phase === 'end', 60000))) return false; await label('the lab'); return snaps('lab', () => window.__vlRun.labDone, 90000, 3500);
  },
  async home() {   // (task JB1) after the lab: the name and the credits, nothing pressed; then the court is his: one new word, and a look toward the Gate
    let was = ''; for (const t0 = Date.now(); Date.now() - t0 < 120000 && !(await has(() => window.__vlRun.phase === 'after'));) { const t = await g.ev(() => [...document.querySelectorAll('div')].filter(d => /^(clamp|\d)/.test(d.style.fontSize) && d.parentElement?.children.length === 3 && +getComputedStyle(d).opacity > .9 && d.innerText).map(d => d.innerText).join(' / ')); if (t !== was) { was = t; g.log('ON THE LAST PICTURE', t); if (LOOK) await shot('last-' + t.slice(0, 20)); } await g.wait(400); }
    const S = () => g.ev(() => { const s = window.__arcade.snapshot(); return { phase: window.__vlRun.phase, at: s.position.map(v => +v.toFixed(1)), lens: s.camera.map(v => +v.toFixed(1)), things: window.__vlPlay.things.map(t => t.word), face: window.__vlGateFace?.now?.state, held: window.__vlDebug.held() }; });
    if (!(await until('home in the court', () => window.__vlRun.phase === 'after', 5000))) return false; await g.wait(3500); g.log('HOME', await S()); await shot('home'); const n = await g.ev(() => window.__vlPlay.things.length), w = arg('last', 'watermelon');
    await g.say(w); await g.wait(5000); await shot('home-said'); g.log('SAID AT HOME', w, await S()); const made = await g.ev(([w, n]) => window.__vlPlay.things.length > n || window.__vlPlay.things.some(t => t.word?.includes(w)), [w, n]); if (!made) g.log('NOTHING CAME of', w);
    await g.lookAt(0, 46, null); await g.wait(3500); await shot('home-toward-the-gate'); g.log('LOOKS TOWARD THE GATE', await S()); await g.goTo(0, 4.5, 9000); await g.wait(2500); await g.lookAt(-1, -6, null); await g.wait(3000); await shot('home-the-court'); g.log('THE END OF THE WALK', await S()); return made;
  },
};

try {
  g = await openGame({ root: arg('root', 'out'), out: LOOK ? out + '/' + from : out, size, query, trace: LOOK, stills: LOOK, prep }); hands(g); if (process.argv.includes('--thumb')) await thumbs(g); if (!REAL) g.log('NOT A TIMING RUN: this says whether the way holds. Every number is withheld.');
  await g.ev(recorder); await label('the start');
  // (--look) where to go on when a part stops: the next part that has a start of its own
  const NEXT = { film: ['play', { film: 0 }], play: ['scene', { film: 0, run: 'warden' }], scene: ['pool', { film: 0, pf3: 'inward' }], shell: ['pool', { film: 0, pf3: 'inward' }], words: ['pool', { film: 0, pf3: 'inward' }], way: ['pool', { film: 0, pf3: 'inward' }], pool: ['seal', { film: 0, pf3: 'seal' }], seal: ['wall', { film: 0, run: 'wall' }], wall: ['gate', { film: 0, run: 'gate' }] };
  passed = true; const L = PARTS.slice(PARTS.indexOf(from), PARTS.indexOf(to) + 1); for (let i = 0; i < L.length; i++) { const p = L[i]; g.log(`── ${p}`); let ok = false; try { ok = await WAY[p](); } catch (e) { if (!LOOK) throw e; g.log('BROKE', p, String(e).slice(0, 300)); }
    if (LOOK && !ok) { await shot('stopped-in-' + p).catch(() => {}); const n = p === 'wall' && from !== 'wall' && !g.atWall ? ['wall', { film: 0, run: 'wall' }] : NEXT[p]; stops.push(p + (n ? `, went on from ${n[0]}` : '')); passed = false; await g.close().catch(() => {}); g = null; console.log('STOPPED in', stops.at(-1)); if (!n || !L.includes(n[0])) break; i = L.indexOf(n[0]) - 1; g = await openGame({ root: arg('root', 'out'), out: `${out}/${n[0]}`, size, query: { ...n[1], ...Object.fromEntries(new URLSearchParams(arg('query', ''))) }, prep }); hands(g); await g.ev(recorder); g.atSeal = n[0] === 'seal'; g.atWall = n[0] === 'wall'; await g.wait(5000); continue; }
    if (!ok) { g.log(`STOPPED in "${p}"; the parts after it were not measured`); passed = false; break; } }
} catch (e) { console.error(e); passed = false; stops.push('it did not start, or broke: ' + String(e).slice(0, 200)); }
finally {
  if (!passed) process.exitCode = 1; const F = g ? await g.ev(() => window.__ff?.F ?? []).catch(() => []) : [];
  if (LOOK) { const w = F.filter(f => f[1] > 1500); console.log('STILL PICTURE (no frame for over 1.5 s):', w.length ? w.map(f => `${(f[1] / 1000).toFixed(1)} s in "${f[0]}" at page second ${(f[2] / 1000).toFixed(0)}`).join('; ') : 'never', `(of ${F.length} frames, the last page only)`); }
  if (LOOK) writeFileSync(out + '/STOPS.txt', passed ? 'played through\n' : 'it did not play through in one go:\n' + stops.join('\n') + '\n'); if (g) await g.close().catch(e => console.error(e.message)); const cardAfter = card(); if (KEYS) { writeFileSync(out + '/long-stops.json', JSON.stringify(pages, null, 1)); for (const p of pages) for (const l of p.long) console.log('PICTURE STOPPED', JSON.stringify({ window: p.page, ...l })); }
  const stretch = [...new Set(F.map(f => f[0]))].map(s => ({ stretch: s, ...stats(F.filter(f => f[0] === s).map(f => f[1])) })), build = (() => { try { return readFileSync(arg('root', 'out') + '/build.json', 'utf8').trim(); } catch { return '?'; } })();
  const key = k => Array.isArray(k) ? k.map(d => `${d.ms} (${d.frames})`).join(', ') : k.why, fr = f => f ? `${f.median} | ${f.p90} | ${f.p99} | ${f.worst} | ${f.over33} | ${f.over50} of ${f.frames}` : '| | | | |', L = [`feel-frames, ${new Date().toISOString()}, ${build}, ${size}, from ${from} to ${to}, address ${new URLSearchParams(Object.entries(query).filter(([, v]) => v !== null))}`, `way: ${passed ? 'played through' : 'STOPPED, see log.txt'}`, `card before: ${cardBefore}`, `card after:  ${cardAfter}`, 'processor: the two lines the lock prints (start and end) belong to this table'];
  if (REAL) {
    L.push('', 'place | loaded | median ms | p90 | p99 | worst | over 33 | over 50 (the game runs slow) | key to movement, ms (frames) | GPU ms median, p90 | ms to ask for a picture | draws', ...rows.map(r => `${r.place}${r.afterDeep ? ' (after a deep place: do not use)' : ''} | ${r.loaded ? 'yes' : 'NO'} | ${fr(r.frame)} | ${key(r.key)} | ${r.gpu.why ?? `${r.gpu.median}, ${r.gpu.p90}`} | ${r.gpu.ask ?? ''} | ${r.gpu.draws ?? ''}`));
    L.push('', 'on the way (walking, speaking, scenes)  median | p90 | p99 | worst | over 33 | over 50', ...stretch.map(s => `${s.stretch} | ${fr(s)}`), '', 'the ten longest frames on the way', ...[...F].sort((a, b) => b[1] - a[1]).slice(0, 10).map(f => `${f[1]} ms  ${f[0]}  at page second ${(f[2] / 1000).toFixed(1)}`));
    for (const d of deep) L.push('', `deep: ${d.place}: ${d.busy} ms of the main thread a frame over ${d.frames} frames`, ...d.files.map(([k, v]) => `  ${v}  ${k}`), '  by function', ...d.functions.slice(0, 15).map(([k, v]) => `  ${v}  ${k}`), '  switched off, GPU ms saved (wobble between two readings of the same), draws', ...d.switches.map(s => `  ${s.saves} (${s.wobble})  ${s.draws}  ${s.switch}${s.wobble >= Math.abs(s.saves) ? '  no difference to be told' : ''}`));
    const old = arg('again', ''); if (old) { const O = JSON.parse(readFileSync(old, 'utf8')); L.push('', `against ${old} (${O.build}, ${O.size})${O.size !== size ? '  ANOTHER SIZE: not comparable' : ''}`, ...rows.filter(r => r.frame).map(r => { const o = O.rows.find(x => x.place === r.place); return o?.frame ? `${r.place}: median ${o.frame.median} -> ${r.frame.median}, p99 ${o.frame.p99} -> ${r.frame.p99}, over 50 ${o.frame.over50} -> ${r.frame.over50}, GPU ${o.gpu.median} -> ${r.gpu.median}` : `${r.place}: not in the other`; })); }
    writeFileSync(out + '/feel.json', JSON.stringify({ build, size, from, to, query, passed, cardBefore, cardAfter, rows, stretch, deep }, null, 1));
  } else L.push('', 'NOT A TIMING RUN. No numbers. Places reached: ' + (rows.map(r => r.place + (r.loaded ? '' : ' (still loading)')).join(', ') || 'none'));
  writeFileSync(out + '/feel.txt', L.join('\n') + '\n'); console.log(L.join('\n')); giveBack();
}
