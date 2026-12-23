// Task BP1: a lost player, seen. A few people who do not know the answers are taken to each place of the first level and play it
// wrong with real keys and taps; for each wrong move this writes down what the game did first, after how many game seconds, and the
// longest stretch in which it did nothing. It is for seeing, not a pass mark: a silence may be right.
//   node tools/lock.mjs logic bp1 -- node tools/probes/bp1-wrong.mjs --root <build>/out --out <folder> --session morning|idle|hands|shell|empty|way|gap|pool|seal [--only a,b] [--stand 120]
//   node tools/probes/bp1-wrong.mjs --table <folder> [<folder> ...]      the runs' rows as one markdown table, the longest silences first
// What counts as "something": a line, a voice, a named sound, a word made or fallen, a change of the play, the lens taken (all from the
// recorder, trace=1), and what this probe samples itself (the shell's wall, his wheel, his say line, the words round him, him moved
// without the stick). NOT seen by either: light, a person turning, a mark drawn. So a silence here means "look at the still beside it".
// The right moves that only get to a place are lib/player.mjs's; the ones that reach into the game print REMOTE there and `reached` says so.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };

// ── THE TABLE: the places and the wrong moves. When the route or an answer changes, this and REACH below are what to bring up to date. ──
// who: guess (says things), wait (stands), wander (walks the other way, into things), touch (presses everything).
// secs: game seconds watched after the move. at: walk there first (court x, z).
const STAND = +arg('stand', 120);
const SHELL = { centre: [.3, 2.6], thin: [3.09, -.27] /* 3.9 m from the middle toward the opening */, far: [-3.4, 6.4] };
const PLACES = {
  morning: { query: { film: 0 }, moves: [
    ['wait', 'stands still from the first moment', { stand: 45 }],
    ['guess', 'says “hello”', { say: 'hello', secs: 12 }],
    ['guess', 'says “zzqx”', { say: 'zzqx', secs: 12 }],
    ['guess', 'sends an empty line', { say: '', secs: 10 }],
    ['guess', 'says “what do i do”', { say: 'what do i do', secs: 12 }],
    ['guess', 'says “rock” while the page blows about', { until: 'page', say: 'rock', secs: 14 }],
    ['touch', 'taps all over the picture', { tapAll: true, secs: 10 }],
    ['touch', 'holds Space, then Enter twice', { wheel: true, secs: 12 }],
    ['wander', 'walks away from everyone, 9 s', { push: 's', for: 9, secs: 12 }],
    ['wait', 'stands until somebody comes', { stand: STAND + 30, stop: 'scene' }],
  ] },
  // (R9) nobody says or touches anything from the first moment until the Warden comes
  idle: { query: { film: 0 }, moves: [['wait', 'morning: stands still until somebody comes', { stand: 300, stop: 'scene' }]] },
  hands: { query: { film: 0 }, moves: [
    ['touch', 'morning: clicks on Zip with the mouse, types “boat”, Enter', { mouse: true, type: 'boat', secs: 10 }],
    ['touch', 'morning: the same with a finger on Zip and a real keyboard', { finger: true, type: 'boat', secs: 10 }],
    ['guess', 'morning: Enter, types “boat”, Enter (the way that works, beside them)', { say: 'boat', secs: 10 }],
  ] },
  shell: { query: { film: 0, run: 'warden' }, reach: ['scene'], moves: [
    ['wait', 'stands still once he is shut in', { stand: STAND }],
    ['guess', 'says “open” where he stands', { say: 'open', secs: 14 }],
    ['guess', 'says “help”, the second word', { say: 'help', secs: 14 }],
    ['wander', 'walks into the wall on the far side, 5 s', { at: SHELL.far, push: 'on', for: 5, secs: 10 }],
    ['touch', 'taps all over the picture', { tapAll: true, secs: 10 }],
    ['touch', 'holds Space, takes the front piece, makes it', { wheel: true, secs: 16 }],
    ['guess', 'says “hammer” at the thin place', { at: SHELL.thin, say: 'hammer', secs: 14 }],
    ['wander', 'leans on the thin place, 5 s', { at: SHELL.thin, push: 'on', for: 5, secs: 10 }],
    ['wait', 'stands at the thin place', { stand: 60 }],
  ] },
  // shut in with no word of his yet: the hold opens a ring with nothing in it (found by this probe), so what follows it is the point
  empty: { query: { film: 0, run: 'warden' }, reach: ['scene'], moves: [
    ['touch', 'shell: holds Space with no word of his, then Enter twice', { wheel: true, secs: 10, leave: true }],
    ['guess', 'shell: then Enter, types “help”, Enter', { say: 'help', secs: 10 }],
    ['touch', 'shell: presses Escape', { keys: ['Escape'], secs: 6 }],
    ['guess', 'shell: then Enter, types “help”, Enter', { say: 'help', secs: 12 }],
    ['guess', 'shell: says “hammer” at the thin place', { at: SHELL.thin, say: 'hammer', secs: 14 }],
  ] },
  way: { query: { film: 0, run: 'warden' }, reach: ['scene', 'out', 'page'], moves: [
    ['touch', 'signs: goes to the bird on its perch and taps it', { at: [2.6, -2.0], tap: [3.4, 1.4, -2.4], secs: 10 }],
    ['guess', 'signs: says “hello” in the court', { say: 'hello', secs: 12 }],
    ['guess', 'dark way: says “lamp” (not his)', { at: [1.7, -2.6], say: 'lamp', secs: 14 }],
    ['guess', 'dark way: says “kite” (his, and wrong)', { say: 'kite', secs: 14 }],
    ['wander', 'dark way: walks into it, 5 s', { at: [1.7, -2.6], push: 'n', for: 5, secs: 10 }],
    ['touch', 'dark way: taps all over the picture', { tapAll: true, secs: 10 }],
    ['wait', 'dark way: stands before it', { at: [1.7, -2.6], stand: STAND }],
    ['guess', 'door: says “open the door”', { reach: 'dark', at: [2.5, -9.6], say: 'open the door', secs: 14 }],
    ['wander', 'door: pushes on it, 5 s', { at: [2.5, -9.6], push: 'n', for: 5, secs: 10 }],
    ['touch', 'door: taps it', { at: [2.5, -9.6], tap: [2.5, 1.2, -11.2], secs: 10 }],
    ['wait', 'door: stands before it', { at: [2.5, -9.6], stand: 60 }],
  ] },
  // the gap on its own: “kite” is one of its answers (he is carried over), so it comes last
  // `walk`: the way there counts, for his line about a place comes as he arrives (R13)
  gap: { query: { film: 0, run: 'warden' }, reach: ['scene', 'out', 'page', 'dark', 'door'], moves: [
    ['wander', 'gap: walks through the open door to the edge', { walk: true, at: [2.5, -11.4], secs: 12 }],
    ['wait', 'gap: stands before it', { at: [2.8, -10.6], stand: STAND }],
    ['wander', 'gap: walks at the edge, 5 s', { push: 'n', for: 5, secs: 10 }],
    ['guess', 'gap: says “jump”', { at: [2.8, -10.6], say: 'jump', secs: 16 }],
    ['touch', 'gap: taps all over the picture', { tapAll: true, secs: 10 }],
    ['guess', 'gap: says “kite” (his; one of the answers)', { at: [2.8, -10.6], say: 'kite', secs: 16 }],
  ] },
  pool: { query: { film: 0, run: 'warden' }, reach: ['scene', 'out', 'page', 'dark', 'door', 'gap', 'rim'], moves: [
    ['wait', 'stands at the rim', { stand: 60 }],
    ['guess', 'types “bridge” and Enter', { say: 'bridge', secs: 10 }],
    ['touch', 'presses 1, the first word offered', { keys: ['1'], secs: 10 }],
    ['touch', 'touches the lily (E), then presses 1, 1, 1', { at: [1.2, -28.2], keys: ['e', '1', '1', '1'], gap: 1800, secs: 12 }],
    ['touch', 'touches the heron, who has the wrong word (E)', { at: [4.4, -34.6], keys: ['e'], secs: 12 }],
    ['touch', 'taps all over the picture', { tapAll: true, secs: 10 }],
    ['wait', 'stands by the water', { stand: STAND }],
    ['wander', 'walks past the pool to the seal, unsolved', { via: [[3.6, -35.6], [2.5, -37.2]], at: [2.5, -41.4], secs: 40 }],
    ['guess', 'at the seal, unsolved: types “open” and Enter', { say: 'open', secs: 14 }],
  ] },
  seal: { query: { film: 0, run: 'warden' }, reach: ['scene', 'out', 'page', 'dark', 'door', 'gap', 'rim', 'pool', 'seal'], moves: [
    ['wait', 'stands before the seal and does nothing', { stand: STAND }],
    ['guess', 'presses 1 whenever a word is offered, 6 times', { at: [2.5, -41.4], keys: ['1', '1', '1', '1', '1', '1'], gap: 3000, secs: 16 }],
    ['guess', 'types “stop” and Enter', { say: 'stop', secs: 14 }],
    ['touch', 'taps all over the picture', { tapAll: true, secs: 14 }],
    ['wander', 'turns his back and walks away, 6 s', { push: 's', for: 6, secs: 14 }],
    ['wait', 'his voice is back: stands still', { reach: 'won', stand: 75, stop: 'gate' }],
  ] },
};

// ── the right moves, only to get to a place (from tools/wholerun.mjs, which every task that changes the route keeps) ──
const solved = (g, id) => g.ev(id => window.__vlPlay.problems.some(p => p.id === id && p.solved), id);
const REACH = {
  async scene(g) { return await g.until('the scene', () => window.__vlRun.phase === 'scene', 60000) && await g.until('control back', () => window.__vlRun.phase === 'after', 200000) && g.until('shut in', () => window.__vlPlay.trap.state === 'closed', 20000); },
  async out(g) {
    await g.say('bridge'); await g.wait(3500); await g.goTo(.4, .9, 12000); await g.face(1.25, -2.1); await g.wait(2500);
    await g.lookAt(1.25, -2.1, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell'));
    const s = await g.ev(() => window.__vlPlay.trap.seam.toArray()), dx = .3 - s[0], dz = 2.6 - s[2], l = Math.hypot(dx, dz);
    await g.goTo(s[0] + dx / l * 2.4, s[2] + dz / l * 2.4, 15000); await g.face(s[0], s[2]); await g.wait(800); await g.setRow('pic-bell');
    return g.until('shell gone', () => window.__vlPlay.trap.state === 'open', 30000);
  },
  async page(g) {
    const pg = await g.ev(() => window.__vlPlay.page.ground); if (pg) { await g.goTo(pg[0], pg[2], 12000); for (let i = 0; i < 60 && !(await g.ev(() => window.__vlPlay.page.state === 'read')); i++) { await g.steer(pg[0], pg[2]); await g.wait(150); } }
    return g.until('page read', () => window.__vlPlay.page.state === 'read', 12000);
  },
  async dark(g) { for (let i = 0; i < 3 && !(await solved(g, 'dark')); i++) { if (!(await g.ev(() => window.__vlPlay.met.includes('bell') || window.__vlPlay.borrowed.some(b => b[0] === 'bell')))) { await g.goTo(3.6, 3.0, 20000); await g.wait(7500); } await g.goTo(1.7, -2.6, 20000); await g.wait(1200); await g.say('bell'); await g.wait(5500); } return solved(g, 'dark'); },
  async door(g) { await g.goTo(3.0, -3.0, 12000); await g.wait(1500); await g.goTo(2.3, -6.5); await g.goTo(1.55, -8.55); await g.goTo(2.5, -9.6); await g.wait(1200); for (let i = 0; i < 3 && !(await solved(g, 'door')); i++) { await g.say('bird'); await g.wait(6500); } return solved(g, 'door'); },
  async gap(g) { await g.goTo(2.5, -10.6); await g.wait(1200); await g.say('bridge'); return g.until('gap crossed', () => !!window.__vlPlay.inward.active, 45000); },
  async rim(g) { return await g.goTo(2.5, -20.4, 25000) && g.goTo(2.5, -26.4, 20000); },
  async pool(g) {
    await g.goTo(1.2, -28.2); await g.wait(1500); await g.touchWord('lily'); await g.wait(3500); await g.sayGhost('frog'); await g.wait(2500);
    await g.goTo(-.6, -29.6); await g.goTo(-1.1, -31.8); await g.touchWord('boat'); await g.wait(3200); await g.goTo(-.5, -33.9); await g.touchWord('reed'); await g.wait(3200); await g.sayGhost('home'); await g.wait(2500);
    await g.goTo(1.6, -35.4); await g.goTo(4.4, -34.8); await g.goTo(5.9, -32.6); await g.goTo(5.9, -30.4); await g.touchWord('fisher'); await g.wait(3200); await g.goTo(4.4, -28.6); await g.touchWord('frog'); await g.wait(3200); await g.sayGhost('dawn');
    const ok = await g.until('pool solved', () => window.__vlPlay.inward.solved, 15000); await g.wait(4000); return ok;
  },
  async seal(g) { await g.goTo(5.9, -30.4); await g.goTo(5.7, -33.6); await g.goTo(3.6, -35.6); await g.goTo(2.5, -37.2); return g.goTo(2.5, -41.4); },
  async won(g) {
    const S = () => g.ev(() => { const s = window.__vlPlay.seal; return { state: s.state, ex: s.exchange, last: s.duel?.last ?? null, said: s.duel?.said ?? 0 }; }), till = async (f, max) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await g.wait(300); } return S(); };
    for (let i = 0; i < 14 && (await S()).state !== 'won'; i++) {
      if (['waiting', 'lost'].includes((await S()).state)) await g.goTo(2.5, -41.4, 9000);
      const s0 = await till(s => ['exchange', 'won'].includes(s.state), 20000); if (s0.state !== 'exchange') continue;
      if (s0.ex === 0) { await till(s => s.said >= 1 || s.state !== 'exchange', 12000); await g.goTo(.6, -44.6, 6000); await g.touchWord('door'); }
      else if (s0.ex === 1) { await g.goTo(4.6, -43.8, 6000); await g.touchWord('sleeper'); await till(s => s.last === 'will' || s.state !== 'exchange', 12000); await g.sayGhost('rest'); }
      else { await g.goTo(.6, -44.6, 6000); await g.touchWord('door'); const s = await till(s => s.last === 'stays' || s.state !== 'exchange', 25000); if (s.state === 'exchange') await g.sayGhost('open'); }
      await till(s => s.state !== 'exchange', 22000);
    }
    return (await S()).state === 'won' && g.until('every word his again', () => window.__vlPlay.regained, 30000);
  },
};

// ── the runs' rows as one table ──
const cell = s => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ');
if (process.argv.includes('--table')) {
  const rows = process.argv.slice(process.argv.indexOf('--table') + 1).flatMap(d => readFileSync(d + '/rows.jsonl', 'utf8').trim().split('\n').filter(Boolean).map(l => ({ ...JSON.parse(l), dir: d })));
  const line = r => `| ${r.place} | ${r.who}: ${cell(r.what)} | ${cell(r.first?.what ?? 'nothing')} | ${r.first ? r.first.after.toFixed(1) : '—'} | ${r.silence.secs.toFixed(0)} of ${r.watched.toFixed(0)} (from ${r.silence.from.toFixed(0)}) | ${r.reached} |`;
  const head = ['| Place | What the player did | What the game did first | After (game s) | Longest silence (s of the s watched) | Got there by |', '|---|---|---|---|---|---|'];
  console.log(`Builds: ${[...new Set(rows.map(r => r.build))].join(', ')}\n\n**The three longest silences**\n\n${[...head, ...[...rows].sort((a, b) => b.silence.secs - a.silence.secs).slice(0, 3).map(line)].join('\n')}\n\n**Every move, in the order of the level**\n\n${[...head, ...rows.map(line)].join('\n')}`);
  process.exit(0);
}

// ── what this probe samples itself, in the page, twice a second of the page's clock ──
const sampler = () => {
  const log = window.__bpLog = []; let was = {};
  const put = what => log.push({ t: window.__arcade.snapshot().elapsed, kind: 'seen', what });
  setInterval(() => { try {
    const P = window.__vlPlay, s = window.__arcade.snapshot(), now = {};
    now.wall = P.trap?.pushes?.n; now.stir = (P.trap?.pushes?.stir ?? 0) > .3; now.wheel = !!P.pieces?.wheel?.isOpen; now.row = P.pieces?.wheel?.row?.length ?? 0; now.line = !!window.__vlDream?.line?.isOpen;
    now.fan = P.fan.join(' '); now.offered = (P.inward?.open ? P.inward.ghosts : []).map(g => g.word + (g.usable ? '' : ' (dark)')).join(' '); now.ring = !!P.inward?.open; now.at = s.position;
    if (was.at) {
      if (now.wall !== was.wall) put('the wall bows under his hands'); if (now.stir && !was.stir) put('the thin place stirs');
      if (now.wheel !== was.wheel) put(now.wheel ? 'his wheel of pictures opens' : 'his wheel closes'); if (now.row > was.row) put('a picture goes into the row');
      if (now.line !== was.line) put(now.line ? 'his say line opens' : 'his say line closes'); if (now.fan !== was.fan && now.fan) put('words round him: ' + now.fan.replace(/\b[gw]:|\bb:\d+:/g, '').slice(0, 80));
      if (now.offered !== was.offered && now.offered) put('offered on his ring: ' + now.offered);
      if (!window.__bpWalk && Math.hypot(now.at[0] - was.at[0], now.at[2] - was.at[2]) > .35) { if (!was.moved) put('he is moved (no key held)'); now.moved = true; }
    }
    was = now; } catch { /* the page is between two states */ } }, 400);
};
const OWN = /^(tap|tick|step|key|type|speak)/, OWN_AIR = /openLine|fireHold|wheel|pieces/i;   // sounds of his own hand and mouth: they say the press was taken, not that the place answered
const events = (g, t0) => g.ev(t0 => [...(window.__vlTrace?.since(t0) ?? []), ...window.__bpLog.filter(e => e.t >= t0)].sort((a, b) => a.t - b.t).map(e => ({ t: e.t, kind: e.kind, what: e.what, data: e.data ?? null })), t0);
const told = (e, typed) => { const d = e.data ?? {}, by = d.who ? d.who + ' ' : '';
  if (e.kind === 'seen') return e.what === 'his say line closes' || (typed && /^his say line/.test(e.what)) ? null : e.what;   // (his own hand)
  if (e.kind === 'line' && e.what === 'shown') return `${d.where === 'greeting' ? 'a passer-by, ' : ''}${by}“${d.text}”`;
  if (e.kind === 'voice' && e.what === 'plays') return `voice, ${by}“${d.text}”`;
  if (e.kind === 'sound' && /^whoosh/.test(e.what)) return OWN_AIR.test(JSON.stringify(d.by ?? '')) ? null : `air: ${/onGust/.test(JSON.stringify(d.by)) ? 'a gust' : /carryPage/.test(JSON.stringify(d.by)) ? 'a page carried to him' : /WayPages/.test(JSON.stringify(d.by)) ? 'pages point the way' : 'moves (' + (d.by?.[0] ?? '?') + ')'}`;   // (R7: the wind and the pages are the game's; only his line's and his ring's own rush is his hand)
  if (e.kind === 'sound' && !OWN.test(e.what) && d.silent !== 'no audio yet') return `sound ${e.what.split(' > ')[0]}`;
  if (e.kind === 'word' && e.what === 'made') return `“${d.word}” stands there`; if (e.kind === 'word' && e.what === 'letters fell') return `its letters fall (${d.letters})`; if (e.kind === 'word' && e.what === 'gone') return `“${d.word}” is gone`;
  if (e.kind === 'word' && /^words/.test(e.what)) return `${e.what}: ${JSON.stringify(d.to)}`;
  if (e.kind === 'play' && !/say line|wheel/.test(e.what)) return `${e.what}: ${JSON.stringify(d.to)}`;
  if (e.kind === 'run') return `${e.what}: ${JSON.stringify(d.to)}`; if (e.kind === 'shot' && e.what === 'taken') return `the lens is taken (${d.who})`; if (e.kind === 'control' && /taken/.test(e.what)) return `control is taken (${d.by})`;
  return null; };

async function main() {
  const session = arg('session', 'morning'), P = PLACES[session], only = arg('only', '') ? new Set(arg('only').split(',').map(Number)) : null;
  if (!P) { console.error('--session one of ' + Object.keys(PLACES).join(', ')); process.exit(2); }
  const root = arg('root', 'out'), out = arg('out', `quality/bp1/${session}`), back = await takeLock('bp1'); mkdirSync(out, { recursive: true }); writeFileSync(out + '/rows.jsonl', '');
  const build = JSON.parse(readFileSync(root + '/build.json', 'utf8')).id; let g = null, n = 0;
  try {
    g = await openGame({ root, out, size: '844x390', query: P.query, stills: false }); const { page, ev, wait } = g;
    await ev(sampler);
    const T = () => ev(() => window.__arcade.snapshot().elapsed), W = on => ev(on => { window.__bpWalk = on; }, on);
    const shoot = async (name, t) => { const f = `${String(n).padStart(2, '0')}-${name}-t${t.toFixed(0)}.jpg`; await page.screenshot({ path: `${out}/${f}`, type: 'jpeg', quality: 72 }); return f; };
    const size = page.viewportSize(), tap = async (x, y) => { if (x < 2 || y < 2 || x > size.width - 2 || y > size.height - 2) return false; await page.touchscreen.tap(x, y); return true; };
    const zipAt = () => ev(() => { const s = window.__arcade.snapshot().position, c = window.__vlDebug.camera, v = c.position.clone().set(s[0], s[1] + 1.1, s[2]).project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });   // his chest in the picture
    const go = async (x, z) => { await W(true); const ok = await g.goTo(x, z, 20000); await W(false); return ok; };
    const REMOTE = { out: 'typed and walked; the bell picked by REMOTE call', pool: 'pool solved by REMOTE calls', won: 'seal won by REMOTE calls' }; let reached = Object.keys(P.query).includes('run') ? 'the run=warden start' : 'the start';
    const get = async id => { g.log('── to', id); await W(true); const ok = await REACH[id](g); await W(false); if (REMOTE[id]) reached += '; ' + REMOTE[id]; else if (id !== 'scene') reached = reached.replace(/; walked and typed$/, '') + '; walked and typed'; if (!ok) g.log('NOT REACHED', id); return ok; };
    for (const id of P.reach ?? []) if (!(await get(id))) throw Error('could not reach ' + id);
    // from here on: real keys and taps only
    for (const [i, [who, what, m]] of P.moves.entries()) {
      if (m.reach && !(await get(m.reach))) throw Error('could not reach ' + m.reach);
      if (only && !only.has(i + 1)) continue; n++;
      for (const v of m.via ?? []) await go(...v);
      const setOff = await T(), there = m.at ? await go(...m.at) : true; if (m.at) await wait(900);
      if (m.until === 'page') await g.until('the page is loose', () => window.__vlPlay.page.state === 'loose' || window.__vlRun.phase !== 'play', 90000);
      const pics = [], notes = there ? [] : ['did not get to the spot']; let t0 = await T(); pics.push([await shoot('before', t0), 0]);
      if (m.say !== undefined) {   // his line, by the keyboard alone: whatever Enter does here is what the player gets
        const open = () => ev(() => !!window.__vlDream.line.isOpen); if (!(await open())) { await page.keyboard.press('Enter'); await wait(350); }
        const was = await open(); if (!was) notes.push('Enter did not open his line'); else for (let k = await ev(() => window.__vlDream.line.text.length); k > 0; k--) await page.keyboard.press('Backspace');
        await W(true); await page.keyboard.type(m.say, { delay: 70 }); await W(false); t0 = await T(); await page.keyboard.press('Enter');
        if (!m.say) { await wait(500); if (await open()) notes.push('the empty line stays open'); }
      } else if (m.keys) { for (const [k, key] of m.keys.entries()) { if (k) await wait(m.gap ?? 1500); else t0 = await T(); await page.keyboard.press(key); } }
      else if (m.tapAll) { t0 = await T(); let c = 0; for (const y of [.3, .52, .74]) for (const x of [.18, .34, .5, .66, .82]) { await tap(size.width * x, size.height * y); c++; await wait(260); } notes.push(c + ' taps'); if (await ev(() => window.__arcade.snapshot().paused)) { notes.push('a tap paused the game'); await page.keyboard.press('Escape'); } }
      else if (m.tap) { const q = await ev(([x, y, z]) => { const c = window.__vlDebug.camera, v = c.position.clone().set(x, y, z).project(c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z]; }, m.tap); t0 = await T(); if (q[2] > 1 || !(await tap(q[0], q[1]))) { notes.push('it was not in the picture: tapped the middle'); await tap(size.width * .5, size.height * .45); } }
      else if (m.mouse || m.finger) {   // on Zip himself, then the keys: the way in that a phone has, on a machine with a keyboard
        const q = await zipAt(), line = () => ev(() => ({ open: !!window.__vlDream.line.isOpen, text: window.__vlDream.line.text, keysGoTo: document.activeElement?.tagName }));
        if ((await line()).open) { await page.keyboard.press('Escape'); await wait(400); } if (m.mouse) await page.mouse.click(q[0], q[1]); else await tap(q[0], q[1]); await wait(500);
        const a = await line(); await page.keyboard.type(m.type, { delay: 70 }); await wait(300); const b = await line(); pics.push([await shoot('typed', await T()), 0]); t0 = await T(); await page.keyboard.press('Enter'); await wait(500); const c = await line();
        notes.push(`at ${q.map(Math.round)}: line open ${a.open}, keys go to ${a.keysGoTo}; after typing it holds "${b.text}"; after Enter open ${c.open}, holds "${c.text}"`);
      }
      else if (m.wheel) { t0 = await T(); await page.keyboard.down('Space'); await wait(900); await page.keyboard.up('Space'); await wait(1200); pics.push([await shoot('wheel', await T()), 1]); notes.push(await ev(() => window.__vlPlay.pieces.wheel.isOpen) ? 'the wheel opened' : 'the wheel did not open'); await page.keyboard.press('Enter'); await wait(900); await page.keyboard.press('Enter'); }
      else if (m.push) { const key = { n: 'KeyW', s: 'KeyS', on: 'KeyW' }[m.push]; if (m.push === 'on') { const a = await g.at(), dx = a[0] - SHELL.centre[0], dz = a[2] - SHELL.centre[1]; await W(true); await g.lookAt(a[0] + dx * 3, a[2] + dz * 3) /* (R2: without it he walked back across the court) */; await g.face(a[0] + dx * 3, a[2] + dz * 3); await W(false); } else if (m.push === 'n') { const a = await g.at(); await W(true); await g.lookAt(a[0], a[2] - 6); await g.face(a[0], a[2] - 6); await W(false); }   // (W goes where the picture looks: turn the view first)
        t0 = await T(); await W(true); await page.keyboard.down(key); for (let k = 0; k < m.for; k++) { await wait(1000); if (k === 2) pics.push([await shoot('pushing', await T()), (await T()) - t0]); } await page.keyboard.up(key); await W(false); }
      if (m.walk) t0 = setOff;
      const secs = (m.stand ?? m.secs) + (m.walk ? (await T()) - t0 : 0), marks = m.stand ? [m.stand * .25, m.stand * .5, m.stand * .75] : [1.5, 4, 8]; let t = await T(), ended = '';
      while (t - t0 < secs) { if (marks.length && t - t0 >= marks[0]) { marks.shift(); pics.push([await shoot('after', t), t - t0]); } if (m.stop && await ev(s => window.__vlRun.phase === s, m.stop)) { ended = m.stop; break; } await wait(300); const t2 = await T(); if (t2 === t && await ev(() => window.__arcade.snapshot().paused)) { notes.push('the game is paused'); await page.keyboard.press('Escape'); } t = t2; }
      pics.push([await shoot('end', t), t - t0]); if (ended) notes.push('ended by: ' + ended);
      const evs = (await events(g, t0)).filter(e => e.t <= t + .01), town = evs.filter(e => e.kind === 'music' && /^life-/.test(e.what)).map(e => ({ after: +(e.t - t0).toFixed(1), what: e.what.slice(5) }));   // (R7: the town's faint life, apart)
      const all = evs.map(e => ({ after: +(e.t - t0).toFixed(2), what: told(e, m.say !== undefined) })).filter(e => e.what);
      let silence = { secs: 0, from: 0 }, last = 0; for (const e of [...all, { after: t - t0 }]) { if (e.after - last > silence.secs) silence = { secs: +(e.after - last).toFixed(1), from: +last.toFixed(1) }; last = e.after; }
      const row = { build, session, place: /^[a-z ]+: /.test(what) ? what.split(':')[0] : session, who, what: what.replace(/^[a-z ]+: /, ''), first: all[0] ?? null, silence, watched: +(t - t0).toFixed(1), reached, notes, all, town, pics, at: (await g.at()).map(v => +v.toFixed(1)) };
      appendFileSync(out + '/rows.jsonl', JSON.stringify(row) + '\n');
      g.log(`${String(i + 1).padStart(2)} ${row.place} / ${who}: ${row.what}  →  ${row.first ? `${row.first.after.toFixed(1)} s: ${row.first.what}` : 'NOTHING'}  | silence ${silence.secs} s from ${silence.from}, of ${row.watched} ${notes.length ? '| ' + notes.join('; ') : ''}${town.length ? ` | the town behind it: ${town.map(e => `${e.what} ${e.after.toFixed(0)}`).join(', ')}` : ''}`);
      for (const e of all.slice(0, 14)) g.log('      ', e.after.toFixed(1), e.what.slice(0, 150));
      if (ended) break;
      // each move starts from the same place: a say line that a tap left open would swallow the next one's keys (the first shell run did that)
      if (!m.leave && P !== PLACES.empty && await ev(() => !!window.__vlPlay.pieces?.wheel?.isOpen)) { await page.keyboard.press('Escape'); await wait(400); g.log('       his ring of pictures was left open; Escape', await ev(() => !!window.__vlPlay.pieces.wheel.isOpen) ? 'did NOT close it' : 'closed it'); }
      if (await ev(() => !!window.__vlDream.line.isOpen)) { await page.keyboard.press('Escape'); await wait(400); g.log('       his say line was left open; Escape', await ev(() => !!window.__vlDream.line.isOpen) ? 'did NOT close it' : 'closed it'); if (await ev(() => window.__arcade.snapshot().paused)) await page.keyboard.press('Escape');
        for (let k = 0; k < 3 && await ev(() => !!window.__vlDream.line.isOpen); k++) { const q = await zipAt(); await tap(q[0], q[1]); await wait(500); }
        if (await ev(() => !!window.__vlDream.line.isOpen)) { await ev(() => window.__vlDream.line.close(false)); g.log('       closed by a REMOTE call'); } else g.log('       closed (a tap on Zip, if Escape did not)'); }
    }
  } catch (e) { console.error(e); process.exitCode = 1; if (g) await g.page.screenshot({ path: out + '/stopped.jpg', type: 'jpeg', quality: 72 }).catch(() => {}); } finally { if (g) await g.close().catch(e => console.error(e.message)); back(); }
}
await main(); process.exit(process.exitCode ?? 0);
