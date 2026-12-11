// Replays a blind play-test's path (its playlog.jsonl) and measures what a player meets along it (task P1-G):
//   objective: what stands in the objective's place (the goal line, or a star goal called out over it), how many texts a
//              minute, and how often it changes without the story moving on
//   flight:    the first flight's seconds, and its seconds under the player's control (the craft steers by the stick)
//   dead:      seconds of a forward push on open ground that moved Zip less than 0.2 m
//   camera:    turns of 30 degrees or more the player did not drag, by cause
//   notes:     on Blossom Isle, a fixed reader instead of the tester's own pushes (the boards may move between builds): walk
//              to the marker, stop where a board's prompt comes up, read it, take Mira's page and the keeper's notice;
//              how many actions, how often a board already read is offered, taps on read boards
// The same script before and after a change; what it cannot replay as the tester did (a prompt not where their push led)
// it reaches by walking to the marker, and says how often.
//   node tools/pathprobe.mjs <playlog.jsonl> --root <build> --out <dir> --input touch --viewport 844x390 [--last 119] [--notes 87-108]
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { harness, arg } from './harness.mjs';
import { hands } from './lib/hands.mjs';

/** what stood in the objective's place: texts by what they say (a count or a distance ticking on, "(1 of 2)", "· 113 m", is the
 *  same text and no change), changes between them, and the changes that were not the story moving on: to a star goal, or the
 *  same objective back after a blank */
function objective(P) {
  const kk = s => s.replace(/\d+/g, '#'), texts = new Set(P.map(x => kk(x.occ)).filter(Boolean)).size;
  let changes = 0, unearned = 0, unStar = 0, unBlank = 0, last = '', prev = '';
  for (const { occ } of P) { const b = kk(occ); if (!b) { prev = ''; continue; } if (b === prev) continue;
    changes++; const star = b.startsWith('★'), earned = !star && b !== last;
    if (!earned) { unearned++; if (star) unStar++; else unBlank++; }
    if (!star) last = b; prev = b; }
  return { texts, changes, unearned, unStar, unBlank };
}
// (--recount <pathprobe.json>: the objective's numbers again from a run's recorded sequence)
if (process.argv[2] === '--recount') { for (const f of process.argv.slice(3)) { const d = JSON.parse(readFileSync(f, 'utf8')), o = objective(d.objective.sequence.map(([t, occ]) => ({ t, occ: occ === '(empty)' ? '' : occ })));
  console.log(f, JSON.stringify({ ...o, perMinute: +(o.texts / (d.secs / 60)).toFixed(2) })); } process.exit(0); }
const LOG = process.argv[2], LAST = +arg('last', '999'), [N0, N1] = arg('notes', '87-108').split('-').map(Number);
const acts = readFileSync(LOG, 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(d => d.act && d.act.type !== 'note' && d.act.type !== 'think' && d.step <= LAST);
const h = await harness({ title: 'Path probe', outDefault: '/tmp/pathprobe', tool: 'pathprobe' });
const { page, OUT } = h;
const built = rel => import(pathToFileURL(path.resolve(arg('root', 'out'), rel)).href);
const { entityAt } = await built('src/kit/dress.js'), { BLOSSOM_ISLE } = await built('src/worlds/blossom-isle.js');
const BOARDS = BLOSSOM_ISLE.entities.filter(e => e.kind === 'note-board').map(e => ({ id: e.params.note, at: entityAt(BLOSSOM_ISLE, e.id) }));
// the boards' prompts (task P1-G): where on the isle two boards' prompts are both in reach (square metres, 0.1 m grid), and
// the nearest two boards' prompt spots (a board's reach: its data's, else the 2.2 m the island used before)
const REACH = b => b.reach ?? 2.2;
for (const b of BOARDS) { const e = BLOSSOM_ISLE.entities.find(x => x.params?.note === b.id); b.reach = e.params.reach; b.spot = e.params.spot ? [BLOSSOM_ISLE.center[0] + e.params.spot[0], BLOSSOM_ISLE.center[1] + e.params.spot[1]] : b.at; }
const boardsShape = (() => { let both = 0, minD = 1e9; const [cx, cz] = BLOSSOM_ISLE.center;
  for (let x = -12; x <= 12; x += .1) for (let z = -12; z <= 12; z += .1) { let n = 0; for (const b of BOARDS) if (Math.hypot(cx + x - b.spot[0], cz + z - b.spot[1]) < REACH(b)) n++; if (n > 1) both += .01; }
  for (const a of BOARDS) for (const b of BOARDS) if (a !== b) minD = Math.min(minD, Math.hypot(a.spot[0] - b.spot[0], a.spot[1] - b.spot[1]));
  return { sharedReachM2: +both.toFixed(1), nearestSpotsM: +minD.toFixed(2), reach: BOARDS.map(REACH) }; })();
await h.fresh('');

// ── the recorder, in the page: every game tick (the guide's tick runs on both the frame loop and simulate) ──
await page.evaluate(() => {
  const G = window.__vlGuide, A = window.__arcade, D = window.__vlDebug, R = window.__pp = { t: 0, place: [], cur: null, moves: [], push: null, turns: [], ep: null, lastDrag: -99, flight: null, chips: [], calls: 0, samples: 0 };
  const vis = el => { if (!el || el.hidden) return false; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  const goalEl = document.querySelector('.goal-line');
  let calloutUntil = -1, callout = '';
  const bearing = () => { const C = D.camera, v = new C.position.constructor(); C.getWorldDirection(v); return Math.atan2(v.x, v.z) * 180 / Math.PI; };
  let prevB = null, shotWas = false, preShot = null, shotEnd = -99;
  const tick = G.tick.bind(G);
  G.tick = (dt, ...a) => { const r = tick(dt, ...a); try { sample(dt); } catch (e) { R.err = String(e); } return r; };
  function sample(dt) {
    R.t += dt; R.samples++; const t = R.t, s = A.snapshot(), frozen = !!window.__vlStory?.frozen, card = vis(document.querySelector('.story-card:not([hidden])'));
    // what stands in the objective's place: a star goal called out (the loud layer's gold callout) over the goal line, or the line
    const L = window.__vlLoud?.calls ?? [];
    if (L.length > R.calls) { for (const c of L.slice(R.calls)) if (/^goals:/.test(c.tag)) { callout = '★ ' + c.sub; calloutUntil = t + 2.4; } R.calls = L.length; }
    const goal = goalEl && vis(goalEl) ? goalEl.textContent.trim() : '';
    const occ = t < calloutUntil ? callout : goal;
    if (occ !== R.cur) { R.place.push({ t: +t.toFixed(2), occ, goal: (window.__vlGuide.goalText ?? '').trim(), beat: window.__vlStory?.debug?.beat ?? '' }); R.cur = occ; }
    // optional stars shown in their own place (this task's chip), when a build has one
    const chip = document.querySelector('.star-goals'); const ct = chip && vis(chip) ? chip.textContent.trim() : '';
    if (ct && R.chips[R.chips.length - 1]?.text !== ct) R.chips.push({ t: +t.toFixed(2), text: ct, goal });
    if (!ct && R.chips.length && !R.chips[R.chips.length - 1].end) R.chips[R.chips.length - 1].end = +t.toFixed(2);
    // a forward push on open ground: each second of it, how far Zip went
    const p = s.position, F = window.__vlFlight, flying = !!F?.active;
    if (window.__ppInput === 'forward' && !frozen && !card && !flying) {
      const b = D.camState?.bearing ?? s.view.yaw, fx = -Math.sin(b), fz = -Math.cos(b), open = A.walkable(p[0] + fx * .7, p[2] + fz * .7) && A.walkable(p[0] + fx * .35, p[2] + fz * .35);
      if (!R.push) R.push = { t0: t, x: p[0], z: p[2], open: open ? 1 : 0, n: 1, steer: !!D.steer?.path };
      else { R.push.open += open ? 1 : 0; R.push.n++; }
      if (t - R.push.t0 >= 1) { const d = Math.hypot(p[0] - R.push.x, p[2] - R.push.z); R.moves.push({ t: +R.push.t0.toFixed(2), d: +d.toFixed(2), open: R.push.open / R.push.n, steer: R.push.steer, hold: D.steer?.hold ?? null, at: [+p[0].toFixed(2), +p[2].toFixed(2)] }); R.push = null; }
    } else R.push = null;
    // camera turns the player did not drag: a turn is a run of ticks turning faster than 12 deg/s; its net change counts
    if (window.__ppDrag) R.lastDrag = t;
    const bb = bearing();
    // a directed shot: the view before it, so the turn back after it can be told apart (back to the player's view, or a new one)
    if (s.shot && !shotWas) preShot = prevB ?? bb; if (!s.shot && shotWas) shotEnd = t; shotWas = s.shot;
    if (prevB !== null) {
      const d = ((bb - prevB + 540) % 360) - 180, fast = Math.abs(d) > 12 * Math.max(dt, .016);
      if (fast) { if (!R.ep) R.ep = { t0: t, b0: prevB, net: 0, quiet: 0, drag: t - R.lastDrag < 2, shot: false, card: false, why0: { ...s.camTurn }, fly: flying, after: t - shotEnd < 1.5 && !s.shot }; R.ep.net += d; R.ep.quiet = 0; R.ep.shot ||= s.shot; R.ep.card ||= card; R.ep.drag ||= t - R.lastDrag < 2; }
      else if (R.ep && (R.ep.quiet += dt) > .4) { const e = R.ep; R.ep = null;
        if (Math.abs(e.net) >= 30) { const w = Object.entries(s.camTurn).map(([k, v]) => [k, v - (e.why0[k] ?? 0)]).sort((a, b) => b[1] - a[1])[0];
          const back = preShot !== null && Math.abs(((bb - preShot + 540) % 360) - 180) < 25;
          const arrow = window.__ppArrow !== undefined && e.t0 - window.__ppArrow < 3 && e.t0 >= window.__ppArrow - 1.5;
          const cause = e.drag ? 'drag' : arrow ? 'goal arrow' : e.fly ? 'flight' : e.after && !e.shot ? (back ? 'shot back to the view before' : 'shot back to a new view') : e.shot ? 'shot' : e.card ? 'dialogue' : w && w[1] > .3 ? w[0] : 'other';
          R.turns.push({ t: +e.t0.toFixed(2), deg: Math.round(Math.abs(e.net)), cause, beat: window.__vlStory?.debug?.beat ?? '' }); } }
    }
    prevB = bb;
    // the first flight: its seconds, and its seconds with the craft under the player's stick
    if (flying && !R.flight) R.flight = { t0: t, control: 0, steered: 0, land: null, end: null };
    if (R.flight && !R.flight.end) { if (flying) { const st = F.state; if (st.landing && R.flight.land === null) R.flight.land = +(t - R.flight.t0).toFixed(2), R.flight.control = st.control; if (!st.landing && /left|right/.test(window.__ppInput ?? '')) R.flight.steered += dt; }
      else if (t > R.flight.t0 + .5) { R.flight.end = +(t - R.flight.t0).toFixed(2); } }
  }
});

const sim = s => page.evaluate(x => window.__arcade.simulate(x), s);
const hold = on => page.evaluate(o => window.__arcade?.hold?.(o), on).catch(() => {});
// the tester's own hands (tools/lib/hands.mjs: the play server's taps, drags and pushes, in the game's real time)
const hand = hands(h);
const beacon = () => page.evaluate(() => { const b = window.__vlGuide.beaconAt; return b ? [b.x, b.z] : null; });
const fallbacks = [], log = [];
const visible = label => page.evaluate(l => { const n = x => String(x).replace(/\s+/g, ' ').trim().toLowerCase(), w = n(l);
  return [...document.querySelectorAll('button, .context-act')].some(e => !e.hidden && !e.disabled && e.offsetParent !== null && (n(e.innerText).includes(w) || n(e.getAttribute('aria-label') ?? '').includes(w))); }, label);
/** walk to the goal's marker (a tap on the ground by it) until `stop` holds or it is reached */
const walkMarker = async (stop, secs = 20) => {
  for (let s = 0; s < secs; s += .5) { if (await stop()) return true; const b = await beacon(); if (!b) { await sim(.5); continue; }
    const p = await h.player(); if (Math.hypot(p[0] - b[0], p[2] - b[1]) < .9) { await sim(.5); continue; }
    await page.evaluate(w => window.__arcade.simulate(.5, { walkTo: w }), b); }
  return stop();
};
/** a tap as the tester made it; a label not there yet is waited for (the game's time running), and a prompt their push no
 *  longer reaches is walked to by the marker (counted) */
const tapLabel = async (a, step) => {
  const label = String(a.label).split('\n')[0];
  for (let i = 0; i < 12 && !(await visible(label)); i++) await page.waitForTimeout(500);
  if (!(await visible(label)) && /^(Catch|Say|Take|Talk|Open|Use|Finish|Board|Call)/.test(label)) { fallbacks.push({ step, label, how: 'walked to the marker' }); await walkMarker(() => visible(label), 30); }
  for (let i = 0; i < 60 && !(await visible(label)); i++) await page.waitForTimeout(500);
  if (/toward the goal/i.test(label)) await page.evaluate(() => { window.__ppArrow = window.__pp.t; });
  const r = await hand({ ...a, label });
  if (/toward the goal/i.test(label)) await page.evaluate(() => { window.__ppArrow = window.__pp.t; });   // (the turn starts on the tap; the wait before it may be long)
  if (r && !r.ok) fallbacks.push({ step, label, how: 'not there: ' + r.why });
};

// ── the notes, by a fixed reader ──
const notes = { actions: 0, offeredRead: 0, tapsRead: 0, seq: [] };
const noteLabel = () => page.evaluate(() => { const l = [...document.querySelectorAll('.world-label')].find(e => !e.hidden && e.offsetParent !== null && /: “/.test(e.textContent)); return l ? l.textContent : null; });
const left = async () => { const m = /\((\d+) of \d+ (?:left|unread)\)/.exec(await h.goal() ?? ''); return m ? +m[1] : 0; };
const boardOf = txt => txt ? BOARDS.find(b => txt.startsWith({ mira: 'Mira', poster: 'Old festival', warden: 'Unsigned', keeper: 'Keeper', ferry: 'Ferry', gossip: 'Tea-stall' }[b.id])) ?? null : null;
const read = new Set();
async function noteReader() {
  const want = ['mira', 'keeper'], took = new Set();
  for (let guard = 0; guard < 40; guard++) {
    const g = await h.goal() ?? '';
    if (/Take your notes to the gate|Take up to two notes/.test(g) && took.size >= 2) break;
    // walk toward the marker; stop as soon as a board's writing comes up (as a player stops at a prompt)
    const startB = boardOf(await noteLabel());
    notes.actions++; await walkMarker(async () => { const b = boardOf(await noteLabel()); return !!b && b !== startB; }, 14);
    const b = boardOf(await noteLabel()); if (!b) { notes.seq.push('walked, no board'); continue; }
    if (read.has(b.id)) { notes.offeredRead++; notes.seq.push(`offered ${b.id} (read)`); }
    const before = await left(); notes.actions++; await sim(1.8); if ((await left()) < before || /gate|two notes/i.test(await h.goal() ?? '')) read.add(b.id);
    notes.seq.push(`read ${b.id}`);
    if (notes.seq.filter(x => x.startsWith('read')).length === 3) await h.shot('notes-three-read');
    if (want.includes(b.id) && !took.has(b.id)) { const a = page.locator('.context-act:visible').first(); if (await a.count() && /Take|Swap/.test(await a.textContent())) { notes.actions++; const bb = await a.boundingBox(); if (bb) await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await sim(.6); took.add(b.id); notes.seq.push(`took ${b.id}`); } }
    // a board already read that the tester tapped again (their trace's complaint) is counted where a player taps it: here never, by design of the reader
  }
  notes.took = [...took];
}

let inNotes = false;
for (const { step, act: a } of acts) {
  await hold(false);
  if (step >= N0 && step <= N1) { if (!inNotes) { inNotes = true; await noteReader(); } continue; }
  if (a.type === 'tap') await tapLabel(a, step);
  else {
    if (a.type === 'look') await page.evaluate(() => { window.__ppDrag = 1; });
    if (a.type === 'move') await page.evaluate(d => { window.__ppInput = d; }, a.dir);
    await hand(a);
    await page.evaluate(() => { window.__ppDrag = 0; window.__ppInput = null; });
  }
  await hold(true);
  const p = await h.player(); log.push({ step, act: a.type + (a.dir ? ':' + a.dir : a.label ? ':' + String(a.label).split('\n')[0] : ''), at: [+p[0].toFixed(2), +p[2].toFixed(2)], goal: await h.goal() });
  if ([10, 20, 40, 45, 56, 77, 80, 84, 90, 107, 111, 118].includes(step)) await h.shot(`step-${step}`);
}
await hold(false);
await sim(3); await h.shot('end');
const R = await page.evaluate(() => window.__pp);

// ── the numbers ──
const mins = R.t / 60, P = R.place;
const { texts, changes, unearned, unStar, unBlank } = objective(P);
const stars = P.filter(x => x.occ.startsWith('★')).length;
const dead = R.moves.filter(m => m.open >= .8 && m.d < .2);
const byCause = {}; for (const x of R.turns) byCause[x.cause] = (byCause[x.cause] ?? 0) + 1;
// asked: a drag, a tap on the goal arrow; the flight's chase camera follows the craft the player steers. The rest turned by itself
const unasked = R.turns.filter(x => !['drag', 'goal arrow', 'flight'].includes(x.cause));
const out = {
  build: await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null)), viewport: page.viewportSize(), secs: +R.t.toFixed(1), samples: R.samples, err: R.err ?? null,
  objective: { perMinute: +(texts / mins).toFixed(2), texts, changes, unearned, unearnedToStarGoal: unStar, unearnedSameGoalBackAfterBlank: unBlank, starGoalsInPlace: stars, sequence: P.map(x => [x.t, x.occ || '(empty)']) },
  chips: R.chips,
  flight: R.flight,
  dead: { pushes: R.moves.length, deadOnOpen: dead.length, list: dead, all: R.moves },
  camera: { unasked: unasked.length, byCause, turns: R.turns },
  notes: { ...notes, shape: boardsShape }, fallbacks, log,
};
writeFileSync(`${OUT}/pathprobe.json`, JSON.stringify(out, null, 1));
console.log(`PATHPROBE ${out.build?.id} ${out.viewport.width}x${out.viewport.height} ${out.secs}s`);
console.log(`objective: ${texts} texts, ${out.objective.perMinute}/min; ${changes} changes, ${unearned} without the story moving on (${unStar} to a star goal, ${unBlank} the same goal back after a blank); star goals in its place ${stars}`);
console.log(`flight: ${JSON.stringify(R.flight)}`);
console.log(`dead forward: ${dead.length} of ${R.moves.length} one-second pushes on open ground moved < 0.2 m`);
console.log(`camera: ${unasked.length} turns of 30+ deg by itself (not a drag, the goal arrow or the flight's chase); by cause ${JSON.stringify(byCause)}`);
console.log(`boards: ${JSON.stringify(boardsShape)}`);
console.log(`notes: ${notes.actions} actions, ${notes.offeredRead} times a read board offered; ${notes.seq.join(' > ')}`);
console.log(`fallbacks: ${fallbacks.length} ${JSON.stringify(fallbacks)}`);
await h.browser.close(); process.exit(0);
