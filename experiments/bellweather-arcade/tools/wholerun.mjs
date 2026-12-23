// Plays the whole first level once, at true speed, as a player does, and writes down what the game did (task DX1; the route is
// task FX1's, tools/probes/fx1-wholerun23.mjs). The moves are tools/probes/lib/player.mjs. A TASK THAT CHANGES THE ROUTE OR THE
// TIMING OF THE LEVEL UPDATES THIS FILE IN THE SAME TASK, so it never calls a working level broken.
//   node tools/wholerun.mjs --root <build>/out --out quality/<task>/whole-844 [--size 844x390|1920x1080]
//        [--from film|play|scene|gate] [--to film|play|scene|shell|words|way|pool|seal|gate] [--query "mine=meshy&x=1"] [--who dx1] [--no-stills]
// It takes the game lock itself and gives it back. Beside the stills: log.txt, trace.json, timeline.txt (read them with
// tools/trace.mjs). It stops at the first part that cannot be passed, saying what held him, instead of walking at walls.
import { openGame, takeLock } from './probes/lib/player.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PARTS = ['film', 'play', 'scene', 'shell', 'words', 'way', 'pool', 'seal', 'gate'], from = arg('from', 'film'), to = arg('to', 'gate');
if (!PARTS.includes(from) || !PARTS.includes(to) || !['film', 'play', 'scene', 'gate'].includes(from)) { console.error('from film|play|scene|gate, to one of ' + PARTS.join(', ')); process.exit(2); }
const query = { film: { film: null }, play: { film: 0 }, scene: { film: 0, run: 'warden' }, gate: { film: 0, run: 'gate' } }[from];
for (const [k, v] of new URLSearchParams(arg('query', ''))) query[k] = v;

const P = {
  /** the opening film to its end: the player has control */
  async film(g) {
    if (!(await g.until('film starts', () => window.__vlFilm.playing, 20000))) return false;
    let k = 0; for (const t0 = Date.now(); Date.now() - t0 < 150000 && await g.ev(() => window.__vlFilm.playing);) { if (k < 9 && (Date.now() - t0) / 5000 >= k) await g.still('film' + k++); await g.wait(200); }
    await g.strip('handover', 3, 80); return g.until('film over', () => !window.__vlFilm.playing, 3000);
  },
  /** things made; Mira's page comes loose after 60 s of play (PLAY_PAGE.loose) and is caught; the Warden may come after 90 s (FIRST_RUN.come) */
  async play(g) {
    await g.wait(2500); await g.note('play');
    await g.say('a red kite'); await g.wait(1800); await g.still('first-kite'); await g.wait(1700); await g.say('bigger'); await g.wait(3000);
    await g.say('lantern'); await g.wait(2500); await g.say('many'); await g.wait(6000); await g.say('cloud'); await g.wait(8000); await g.say('boat'); await g.wait(8000); await g.still('made');
    if (!(await g.until('page loose', () => window.__vlPlay.page.state === 'loose', 90000))) return false;
    // (a thing made within 3.8 s of the page coming loose is asked once the page has been in the air that long)
    await g.say('bird'); if (!(await g.until('page caught', () => window.__vlRun.caught, 15000))) { await g.say('bird'); if (!(await g.until('page caught by a second bird', () => window.__vlRun.caught, 15000))) return false; }
    await g.still('page-caught'); await g.until('86 s of play', () => window.__vlRun.playT > 86, 60000);
    await g.page.keyboard.press('Enter'); await g.wait(400); await g.page.keyboard.type('a cl', { delay: 160 });
    return g.until('the Warden comes', () => window.__vlRun.phase === 'scene', 20000);
  },
  async scene(g) {
    if (!(await g.until('scene', () => window.__vlRun.phase === 'scene', 30000))) return false;
    for (const [n, at] of [['low', 3], ['him', 6.4], ['faces', 10], ['joke', 20.4], ['dome', 27.7], ['drain', 34.5], ['refuse', 38], ['between', 41.4], ['give', 44.1], ['look', 47.4], ['seen', 49.3], ['fall', 52.3], ['loss', 57.9], ['gone', 60.3]] /* (task MR1: the scene's new times; task MF2: 2.3 s later from `between` on) */) { const now = await g.ev(() => window.__vlRun.t); if (now >= 0 && now < at + .5) { await g.wait(Math.max(0, (at - now) * 1000)); await g.still('scene-' + n); } }
    const ok = await g.until('control back', () => window.__vlRun.phase === 'after', 90000); await g.wait(3000); await g.still('control-back'); return ok;
  },
  /** the shell round the court: the bells' picture seen, the bell set in the row at the thin place */
  async shell(g) {
    await g.say('bridge'); await g.wait(3500); await g.still('letters-fell');
    if (!(await g.until('shell closed', () => window.__vlPlay.trap.state === 'closed', 8000))) return false;
    await g.goTo(.4, .9, 9000); await g.face(1.25, -2.1); await g.wait(2500);
    if (!(await g.lookAt(1.25, -2.1, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell')))) return false;
    const s = await g.ev(() => window.__vlPlay.trap.seam.toArray()), dx = .3 - s[0], dz = 2.6 - s[2], l = Math.hypot(dx, dz);
    await g.goTo(s[0] + dx / l * 2.4, s[2] + dz / l * 2.4, 12000); await g.face(s[0], s[2]); await g.wait(800); await g.still('thin-place');
    if (!(await g.setRow('pic-bell'))) return false;
    if (!(await g.until('shell gives way', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 15000))) return false;
    await g.still('shell-opening'); return g.until('shell gone', () => window.__vlPlay.trap.state === 'open', 8000);
  },
  /** the page read, words met in the court, the dark way lit, the door, the gap crossed */
  async words(g) {
    const pg = await g.ev(() => window.__vlPlay.page.ground);
    if (pg) { await g.goTo(pg[0], pg[2], 8000); for (let i = 0; i < 40 && !(await g.ev(() => window.__vlPlay.page.state === 'read')); i++) { await g.steer(pg[0], pg[2]); await g.wait(150); } }
    if (!(await g.until('page read', () => window.__vlPlay.page.state === 'read', 6000))) return false; await g.wait(2500);
    await g.say('kite'); await g.wait(3500); await g.goTo(-2.6, 6.0); await g.wait(1500); await g.say('long kite'); await g.wait(3500);
    await g.goTo(3.6, 3.0); await g.wait(7500); await g.note('gardener');
    await g.goTo(1.7, -2.6); await g.wait(1200); await g.say('bell'); await g.wait(4500); await g.still('dark-way');
    await g.goTo(3.0, -3.0); await g.wait(1500); await g.goTo(2.3, -6.5); await g.goTo(1.55, -8.55); await g.goTo(2.5, -9.6); await g.wait(1200); await g.say('bird'); await g.wait(5500); await g.note('door'); await g.still('door');
    await g.goTo(2.5, -10.6); await g.wait(1200); await g.say('bridge'); const ok = await g.until('gap crossed', () => !!window.__vlPlay.inward.active, 26000); await g.wait(2500); await g.still('crossed'); return ok;
  },
  async way(g) { const ok = await g.goTo(2.5, -20.4) && await g.goTo(2.5, -26.4); await g.wait(2500); await g.still('rim'); return ok; },
  async pool(g) {
    await g.goTo(1.2, -28.2); await g.wait(1500); await g.touchWord('lily'); await g.wait(3500); await g.sayGhost('frog'); await g.wait(2500); await g.still('lock1');
    await g.goTo(-.6, -29.6); await g.goTo(-1.1, -31.8); await g.touchWord('boat'); await g.wait(3200); await g.goTo(-.5, -33.9); await g.touchWord('reed'); await g.wait(3200); await g.sayGhost('home'); await g.wait(2500);
    await g.goTo(1.6, -35.4); await g.goTo(4.4, -34.8); await g.goTo(5.9, -32.6); await g.goTo(5.9, -30.4); await g.touchWord('fisher'); await g.wait(3200); await g.goTo(4.4, -28.6); await g.touchWord('frog'); await g.wait(3200); await g.sayGhost('dawn');
    const ok = await g.until('pool solved', () => window.__vlPlay.inward.solved, 9000); await g.still('pool'); await g.wait(4000); return ok;
  },
  async seal(g) {
    await g.goTo(5.9, -30.4); await g.goTo(5.7, -33.6); await g.goTo(3.6, -35.6); await g.goTo(2.5, -37.2); await g.goTo(2.5, -41.4); await g.still('seal');
    const S = () => g.ev(() => { const s = window.__vlPlay.seal; return { state: s.state, ex: s.exchange, last: s.duel?.last ?? null, said: s.duel?.said ?? 0 }; }), till = async (f, max) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await g.wait(300); } return S(); };
    for (let i = 0; i < 14 && (await S()).state !== 'won'; i++) {
      if (['waiting', 'lost'].includes((await S()).state)) await g.goTo(2.5, -41.4, 6000);
      const s0 = await till(s => ['exchange', 'won'].includes(s.state), 20000); if (s0.state !== 'exchange') { if (s0.state !== 'won') await g.why(); continue; }
      g.log('exchange', String(s0.ex));
      if (s0.ex === 0) { await till(s => s.said >= 1 || s.state !== 'exchange', 12000); await g.goTo(.6, -44.6, 5000); await g.touchWord('door'); }
      else if (s0.ex === 1) { await g.goTo(4.6, -43.8, 5000); await g.touchWord('sleeper'); await till(s => s.last === 'will' || s.state !== 'exchange', 12000); await g.sayGhost('rest'); }
      else { await g.goTo(.6, -44.6, 5000); await g.touchWord('door'); const s = await till(s => s.last === 'stays' || s.state !== 'exchange', 25000); if (s.state === 'exchange') await g.sayGhost('open'); }
      g.log('exchange ends', await till(s => s.state !== 'exchange', 22000));
    }
    const ok = await g.until('seal open', () => window.__vlPlay.seal.state === 'won', 15000); await g.wait(7000); if (ok) { await g.say('kite'); await g.wait(900); await g.still('first-aloud'); await g.wait(2600); } return ok;
  },
  async gate(g) {
    // (the white takes him to the Gate's isle as he walks: stop walking when it comes)
    const white = () => ['gate', 'end'].includes(window.__vlRun.phase); let near = 99;
    if (from !== 'gate') for (const t0 = Date.now(); Date.now() - t0 < 30000 && near > .6 && !(await g.ev(white));) near = await g.steer(2.5, -56);
    if (!(await g.until('gate', white, 30000))) return false; await g.wait(2500); await g.still('gate');
    if (!(await g.until('the lab', () => window.__vlRun.phase === 'end', 45000))) return false; for (let i = 0; i < 4; i++) { await g.wait(3500); await g.still('lab' + i); } return g.until('lab done', () => window.__vlRun.labDone, 60000);
  },
};

const giveBack = await takeLock(arg('who', 'wholerun')); let g = null;
try {
  g = await openGame({ root: arg('root', 'out'), out: arg('out', 'quality/wholerun'), size: arg('size', '844x390'), query, stills: !process.argv.includes('--no-stills') });
  let passed = true;
  for (const p of PARTS.slice(PARTS.indexOf(from), PARTS.indexOf(to) + 1)) { g.log(`── ${p}`); if (!(await P[p](g))) { g.log(`STOPPED in "${p}": the reasons are above; the parts after it were not played`); passed = false; break; } }
  if (passed) g.log(`WHOLE: ${from} to ${to} played through`); else process.exitCode = 1;
} catch (e) { console.error(e); process.exitCode = 1; }
finally { if (g) await g.close().catch(e => console.error(e.message)); giveBack(); }
