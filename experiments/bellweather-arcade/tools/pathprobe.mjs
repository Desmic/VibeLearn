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
import { isleWatch, isleAct, isleSum, bearing } from './lib/isle-watch.mjs';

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
await h.fresh(arg('start', ''));   // (task P1-Y3: a run that started later, e.g. --start '&title=0&beat=isle')
const { ZIP_FORM } = await built('src/zip-rig.js'); await page.evaluate(k => { window.__ppHead = k; }, ZIP_FORM.headTop);

// ── the recorder, in the page: every game tick (the guide's tick runs on both the frame loop and simulate) ──
await page.evaluate(() => {
  const G = window.__vlGuide, A = window.__arcade, D = window.__vlDebug, R = window.__pp = { t: 0, place: [], cur: null, moves: [], push: null, turns: [], ep: null, lastDrag: -99, flight: null, chips: [], calls: 0, samples: 0, shotRun: 0, frames: {}, follow: [], gate: [], gateLast: '' };
  const vis = el => { if (!el || el.hidden) return false; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  const goalEl = document.querySelector('.goal-line');
  let calloutUntil = -1, callout = '';
  const bearing = () => { const C = D.camera, v = new C.position.constructor(); C.getWorldDirection(v); return Math.atan2(v.x, v.z) * 180 / Math.PI; };
  let prevB = null, shotWas = false, preShot = null, shotEnd = -99, shotWas2 = false;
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
    // (task P1-Y3, blind run 53: "twice I ended up facing my own character") while a push is held on foot: samples with Zip's front to the lens
    if (window.__ppInput && !frozen && !card && !flying && !s.shot) { const C = D.camera, zy = s.zipYaw ?? 0, lx = C.position.x - p[0], lz = C.position.z - p[2], ll = Math.hypot(lx, lz) || 1; R.pushN = (R.pushN ?? 0) + 1; if ((-Math.sin(zy) * lx - Math.cos(zy) * lz) / ll > Math.cos(Math.PI / 3)) { R.faceN = (R.faceN ?? 0) + 1; R.faceSteps ??= []; if (!R.faceSteps.includes(window.__ppStep)) R.faceSteps.push(window.__ppStep); } }
    // camera turns the player did not drag: a turn is a run of ticks turning faster than 12 deg/s; its net change counts
    if (window.__ppDrag) R.lastDrag = t;
    const bb = bearing();
    // a directed shot: the view before it, so the turn back after it can be told apart (back to the player's view, or a new one)
    if (s.shot && !shotWas) preShot = prevB ?? bb; if (!s.shot && shotWas) shotEnd = t; shotWas = s.shot;
    if (prevB !== null) {
      const d = ((bb - prevB + 540) % 360) - 180, fast = Math.abs(d) > 12 * Math.max(dt, .016);
      if (fast) { if (!R.ep) R.ep = { t0: t, b0: prevB, net: 0, quiet: 0, drag: t - R.lastDrag < 2, run: R.shotRun, shot: false, card: false, why0: { ...s.camTurn }, fly: flying, after: t - shotEnd < 1.5 && !s.shot }; R.ep.net += d; R.ep.quiet = 0; R.ep.shot ||= s.shot; R.ep.card ||= card; R.ep.drag ||= t - R.lastDrag < 2; }
      else if (R.ep && (R.ep.quiet += dt) > .4) { const e = R.ep; R.ep = null;
        if (Math.abs(e.net) >= 30) { const w = Object.entries(s.camTurn).map(([k, v]) => [k, v - (e.why0[k] ?? 0)]).sort((a, b) => b[1] - a[1])[0];
          const back = preShot !== null && Math.abs(((bb - preShot + 540) % 360) - 180) < 25;
          const arrow = window.__ppArrow !== undefined && e.t0 - window.__ppArrow < 3 && e.t0 >= window.__ppArrow - 1.5;
          const cause = e.drag ? 'drag' : arrow ? 'goal arrow' : e.fly ? 'flight' : e.after && !e.shot ? (back ? 'shot back to the view before' : 'shot back to a new view') : e.shot ? 'shot' : e.card ? 'dialogue' : w && w[1] > .3 ? w[0] : 'other';
          // (task P1-Y3) where it left the player: Zip facing the lens (his front within 60 degrees of the line to it), the goal on screen
          const C = D.camera, zy = s.zipYaw ?? 0, fx = -Math.sin(zy), fz = -Math.cos(zy), lx = C.position.x - p[0], lz = C.position.z - p[2], ll = Math.hypot(lx, lz) || 1;
          const facingLens = (fx * lx + fz * lz) / ll > Math.cos(Math.PI / 3), b = G.beaconAt; let goalIn = null; if (b) { const v = b.clone(); v.y += 1.2; v.project(C); goalIn = v.z < 1 && Math.abs(v.x) < .92 && Math.abs(v.y) < .92; }
          R.turns.push({ t: +e.t0.toFixed(2), deg: Math.round(Math.abs(e.net)), cause, run: e.run, beat: window.__vlStory?.debug?.beat ?? '', step: window.__ppStep ?? null, facingLens, goalIn, goal: (G.goalText ?? '').trim(), card: e.card, shot: e.shot }); } }
    }
    prevB = bb;
    // (task P1-W) the Gate's lines: every one shown, and its lines after a miss (the card with "Swap my notes" or "Find a better note")
    { const c = document.querySelector('.story-card:not([hidden])'), who = c?.querySelector('.who')?.textContent ?? '';
      if (c && /^Gate/.test(who)) { const txt = (c.querySelector('p')?.textContent ?? '').replace(/^Gate:?\s*/, '').trim(), miss = [...c.querySelectorAll('button')].some(b => /Swap my notes|Find a better note/.test(b.textContent ?? ''));
        if (txt && txt !== R.gateLast) { R.gateLast = txt; R.gate.push({ t: +t.toFixed(2), txt, miss }); } else if (miss && R.gate.length && !R.gate[R.gate.length - 1].miss) R.gate[R.gate.length - 1].miss = true; } }
    // (task P1-W) Zip in the frame: his share of the frame's height (feet to head top) and the room over his head, in every
    // directed shot (by shot and cut) and in the follow view (not in a flight, a card or a film); and which shot a turn was in
    if (s.shot && !shotWas2) R.shotRun++; shotWas2 = s.shot;
    { const C = D.camera, H = innerHeight, W = innerWidth, pr = y => { const v = new C.position.constructor(p[0], y, p[2]).project(C); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };
      const f = pr(p[1]), hd = pr(p[1] + window.__ppHead), share = (f[1] - hd[1]) / H, inF = f[2] < 1 && hd[2] < 1 && hd[1] >= 0 && f[1] <= H && hd[0] >= 0 && hd[0] <= W;
      // (his head in the frame with room over it: in front of the lens, across the view, at least 4% of the height under its top)
      const headIn = hd[2] < 1 && hd[0] >= 0 && hd[0] <= W && hd[1] >= .04 * H && hd[1] <= H;
      const rec = { share, room: hd[1], inF, headIn };
      if (s.shot) { const sh = window.__vlStory?.shot, key = R.shotRun + ':' + (sh?.cut ?? '-') + ':' + (window.__vlStory?.debug?.beat ?? ''); (R.frames[key] ??= []).push(rec); }
      else if (!flying && !card && !frozen) R.follow.push(rec); }
    // (task P1-X) the words that came to Zip, while on offer (landed beside him), ten times a second: each one's distance from
    // Zip on screen, its drawn height, whether any part of it is off screen or under a UI box, the degrees the view would turn
    // to bring it on screen, and whether it was off screen while the player stood still
    R.wT = (R.wT ?? 0) + dt;
    if (R.wT >= .1) { R.wT = 0; const W = innerWidth, H = innerHeight, C = D.camera, V = C.position.constructor, dbg = window.__vlStory?.debug, ws = (dbg?.wordsAt ?? []).filter(w => w.landed);
      const still = !window.__ppInput && !window.__ppDrag && R.wLast && Math.hypot(p[0] - R.wLast[0], p[2] - R.wLast[1]) < .02; R.wLast = [p[0], p[2]];
      if (ws.length) {
        const ui = [...document.querySelectorAll('.relay-console, .loom-console, .chime-console, .thought, .story-card, .speech, .engine-prompt, .engine-tray, .goal-line, .toast, .satchel-bar, .holo-chip, .holo-cast, .world-label, .context-act, .beacon-edge, .stick-base')].filter(e => !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05).map(e => [e.className.split(' ')[0], e.getBoundingClientRect()]);
        const zc = new V(p[0], p[1] + window.__ppHead / 2, p[2]).project(C), zx = (zc.x + 1) / 2 * W, zy = (1 - zc.y) / 2 * H;
        const f = new V(); C.getWorldDirection(f); const hf = Math.atan(Math.tan(C.fov * Math.PI / 360) * C.aspect) * 180 / Math.PI;
        for (const w of ws) { const q = new V(...w.at).project(C), b = w.box, cx = b ? (b[0] + b[2]) / 2 : (q.x + 1) / 2 * W, cy = b ? (b[1] + b[3]) / 2 : (1 - q.y) / 2 * H;
          const off = !b || q.z > 1 || b[0] < 0 || b[2] > W || b[1] < 0 || b[3] > H, under = b ? ui.filter(([, r]) => r.right > b[0] && r.left < b[2] && r.bottom > b[1] && r.top < b[3]).map(([n]) => n) : [];
          const a = Math.abs(((Math.atan2(w.at[0] - C.position.x, w.at[2] - C.position.z) - Math.atan2(f.x, f.z)) * 180 / Math.PI + 540) % 360 - 180), turn = off ? Math.max(0, a - hf + 4) : 0;
          (R.words ??= []).push({ t: +t.toFixed(2), beat: dbg.beat, word: w.word, dist: Math.round(Math.hypot(cx - zx, cy - zy)), h: b ? Math.round(b[3] - b[1]) : null, off, under, turn: Math.round(turn), still: !!still, tappable: w.tappable, box: b, zip: [Math.round(zx), Math.round(zy)] }); } } }
    // (task P1-X) the goal arrow on every tick: where it points, and each change of its target with the goal it came with
    { const b = G.beaconAt, goal = (G.goalText ?? '').trim(), beat = window.__vlStory?.debug?.beat ?? '';
      const at = b ? [+b.x.toFixed(2), +b.z.toFixed(2)] : null, prev = R.arrow;
      if (!prev || (!!at !== !!prev.at) || (at && prev.at && Math.hypot(at[0] - prev.at[0], at[1] - prev.at[1]) > .5)) {
        const seen = (R.goalsSeen ??= new Set()), fresh = goal !== (prev?.goal ?? '') && !seen.has(goal);
        const name = at ? ((window.__ppBoards ?? []).find(x => Math.hypot(x.at[0] - at[0], x.at[1] - at[1]) < 1.6)?.id ?? `${at[0]},${at[1]}`) : null;
        (R.arrows ??= []).push({ t: +t.toFixed(2), beat, to: name, at, goal, was: prev?.name ?? null, wasGoal: prev?.goal ?? '', earned: !prev || fresh, zip: [+p[0].toFixed(2), +p[2].toFixed(2)] });
        R.arrow = { at, goal, name }; }
      R.goalsSeen ??= new Set(); if (goal) R.goalsSeen.add(goal); if (R.arrow) R.arrow.goal = goal; }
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
const fallbacks = [], log = [], arrowTaps = [];
await page.evaluate(([b, c, r]) => { window.__ppBoards = b; window.__ppIsle = { c, r, walkR: 9.4 }; }, [BOARDS.map(b => ({ id: b.id, at: b.at })), BLOSSOM_ISLE.center, BLOSSOM_ISLE.radius]);   // (walkR: island.ts's walk region round the isle, 9.4 m: past it, less Zip's radius, is the drop)
await isleWatch(page, BOARDS.map(b => ({ id: b.id, at: b.at, reach: b.reach })), entityAt(BLOSSOM_ISLE, 'gate'));   // (task P1-Y: the isle's boards as the player meets them, tools/lib/isle-watch.mjs)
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
  // (task P1-X) a word the button does not offer here is caught as a player would: a tap on the word itself, when it is on screen
  { const w = /^Catch “(.+)”$/.exec(label)?.[1]; if (w && !(await visible(label))) { const at = await page.evaluate(w => { const x = (window.__vlStory?.debug?.wordsAt ?? []).find(y => y.word === w && y.box && y.tappable); return x ? [(x.box[0] + x.box[2]) / 2, (x.box[1] + x.box[3]) / 2] : null; }, w);
    if (at) { fallbacks.push({ step, label, how: 'tapped the word' }); const n = (await page.evaluate(() => window.__vlStory?.debug?.carried ?? [])).length; await page.touchscreen.tap(at[0], at[1]); await page.waitForTimeout(1500); if ((await page.evaluate(() => window.__vlStory?.debug?.carried ?? [])).length > n) return; } } }
  if (!(await visible(label)) && /^(Catch|Say|Take|Talk|Open|Use|Finish|Board|Call)/.test(label)) { fallbacks.push({ step, label, how: 'walked to the marker' }); await walkMarker(() => visible(label), 30); }
  for (let i = 0; i < 60 && !(await visible(label)); i++) await page.waitForTimeout(500);
  const b0 = /toward the goal/i.test(label) ? await bearing(page) : null;
  if (/toward the goal/i.test(label)) await page.evaluate(() => { window.__ppArrow = window.__pp.t; });
  const r = await hand({ ...a, label });
  if (b0 !== null) { for (let i = 0; i < 40 && await page.evaluate(() => !!window.__vlCamBusy?.()); i++) await page.waitForTimeout(200); const b1 = await bearing(page); lastTurn = Math.round(Math.abs(((b1 - b0) * 180 / Math.PI + 540) % 360 - 180)); }
  if (/toward the goal/i.test(label)) await page.evaluate(() => { window.__ppArrow = window.__pp.t; });   // (the turn starts on the tap; the wait before it may be long)
  // (task P1-X) where the arrow's turn left the view: a drop (ground that cannot be stood on) within 3 m ahead of the view?
  if (/toward the goal/i.test(label)) { await page.waitForTimeout(500); arrowTaps.push({ step, ...(await page.evaluate(() => { const A = window.__arcade, D = window.__vlDebug, C = D.camera, f = new C.position.constructor(); C.getWorldDirection(f); f.y = 0; f.normalize();
    const p = A.snapshot().position, b = window.__vlGuide.beaconAt; let drop = null, edge = null; const I = window.__ppIsle; for (let d = .5; d <= 3.01; d += .25) { const x = p[0] + f.x * d, z = p[2] + f.z * d; if (!A.walkable(x, z)) { drop ??= +d.toFixed(2); if (I && Math.hypot(x - I.c[0], z - I.c[1]) > I.walkR - .45) { edge = +d.toFixed(2); break; } } }
    // (task P1-Y3) the next 2 m of the walkable way: the share of it on screen; Zip's back or side to the lens (not his front)
    const way = window.__vlWayAhead?.(2) ?? [], V = C.position.constructor, wayIn = way.length ? way.filter(([x, z]) => { const v = new V(x, .3, z).project(C); return v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .95; }).length / way.length : null;
    const zy = A.snapshot().zipYaw ?? 0, lx = C.position.x - p[0], lz = C.position.z - p[2], ll = Math.hypot(lx, lz) || 1, front = (-Math.sin(zy) * lx - Math.cos(zy) * lz) / ll;
    return { wayIn: wayIn === null ? null : +wayIn.toFixed(2), facingLens: front > Math.cos(Math.PI / 3), at: [+p[0].toFixed(2), +p[2].toFixed(2)], yaw: +(Math.atan2(f.x, f.z) * 180 / Math.PI).toFixed(0), dropWithin3m: drop, edgeWithin3m: edge, goalAt: b ? [+b.x.toFixed(2), +b.z.toFixed(2)] : null, beat: window.__vlStory?.debug?.beat ?? '' }; })) }); }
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
let lastTurn = null;
for (const { step, act: a } of acts) {
  await hold(false); await page.evaluate(x => { window.__ppStep = x; }, step);
  if (step >= N0 && step <= N1) { if (!inNotes) { inNotes = true; await noteReader(); } continue; }
  if (a.type === 'tap') await tapLabel(a, step);
  else {
    if (a.type === 'look') await page.evaluate(() => { window.__ppDrag = 1; });
    if (a.type === 'move') await page.evaluate(d => { window.__ppInput = d; }, a.dir);
    await hand(a);
    await page.evaluate(() => { window.__ppDrag = 0; window.__ppInput = null; });
  }
  await hold(true);
  { const k = a.type === 'tap' && /toward the goal/i.test(a.label ?? '') ? 'arrow' : a.type; await isleAct(page, k, k === 'arrow' ? { turnDeg: lastTurn, step } : { step }); lastTurn = null; }
  const p = await h.player(); log.push({ step, act: a.type + (a.dir ? ':' + a.dir : a.label ? ':' + String(a.label).split('\n')[0] : ''), at: [+p[0].toFixed(2), +p[2].toFixed(2)], goal: await h.goal(), arrow: await page.evaluate(() => window.__pp.arrow?.name ?? null) });
  if ([10, 20, 40, 45, 56, 77, 80, 84, 90, 107, 111, 118].includes(step)) await h.shot(`step-${step}`);
}
await hold(false);
// (task P1-W, --follow gate) after the tester's path, a player who follows the game: at the Gate's card, the tester's own call
// (--call) or the card's way on; else "Talk to the Gate" when offered; else the note the arrow points at (taken, or swapped in);
// else a walk to the arrow's marker. Until the Gate stands open or --cap actions
const follow = { on: arg('follow', '') === 'gate', actions: 0, tries: 0, open: false, log: [] };
if (follow.on) {
  const CALL = arg('call', 'Lotus Terraces stairs'), CAP = +arg('cap', '40');
  const btn = async re => { const L = page.locator('button:visible:not([disabled]), .context-act:visible'), n = await L.count(); for (let i = 0; i < n; i++) { const t = (await L.nth(i).innerText().catch(() => '')).replace(/\s+/g, ' ').trim(), l = (await L.nth(i).getAttribute('aria-label').catch(() => '')) ?? ''; if (re.test(t) || re.test(l)) return { el: L.nth(i), t: t || l }; } return null; };
  const press = async b => { const bb = await b.el.boundingBox(); if (bb) await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.waitForTimeout(600); await sim(.8); follow.actions++; follow.log.push(b.t); };
  for (let guard = 0; follow.actions < CAP && guard < 200; guard++) {
    if (/Call Mira/.test(await h.goal() ?? '') || await page.evaluate(() => [...document.querySelectorAll('.story-card button')].some(b => /Yes!/.test(b.textContent)))) { follow.open = true; break; }
    let b = await btn(new RegExp('^' + CALL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')); if (b) { follow.tries++; await press(b); await sim(5); continue; }
    b = await btn(/^Where she's going/); if (b) { await press(b); await sim(5); continue; }
    b = await btn(/^(Swap my notes|Find a better note|OK)$/); if (b) { await press(b); await sim(1.5); continue; }
    // (a line that only reads on: a tap on it, as a player does when it waits)
    if (await page.locator('.story-card:not([hidden])').isVisible()) { await sim(1); const c = page.locator('.story-card:not([hidden])'); if (await c.isVisible()) { const adv = c.locator('button.advance'); if (await adv.count()) { const al = await adv.first().getAttribute('aria-label'); await adv.first().click({ force: true }).catch(() => {}); follow.actions++; follow.log.push(al ?? 'read on'); await sim(1.5); } } continue; }
    b = await btn(/Talk to the Gate/); const full = await page.evaluate(() => document.querySelectorAll('.satchel-bar .chip.rail').length);
    if (b && full >= 2 && !(await page.evaluate(() => /lit board|Change your notes/.test(document.querySelector('.goal-line')?.textContent ?? '')))) { await press(b); await sim(1.5); continue; }
    // at the arrow's board: take it (or swap it in) once read
    const bk = await beacon(), p = await h.player(), atB = bk && Math.hypot(p[0] - bk[0], p[2] - bk[1]) < 1.8;
    b = await btn(/^(Take the note|Swap for)/); if (b && atB) { await sim(1.6); b = await btn(/^(Take the note|Swap for)/); if (b) { await press(b); continue; } }
    if (full >= 2 && !(await page.evaluate(() => /lit board|Change your notes|Read the notes/.test(document.querySelector('.goal-line')?.textContent ?? '')))) { follow.actions++; follow.log.push('walk to the Gate'); await walkMarker(async () => !!(await btn(/Talk to the Gate/)), 20); continue; }
    follow.actions++; follow.log.push('walk to the marker'); const before = await h.goal(); await walkMarker(async () => !!(await btn(/^(Take the note|Swap for)/)) || (await h.goal()) !== before, 20); await sim(1.6);
  }
}
await sim(3); await h.shot('end');
const R = await page.evaluate(() => window.__pp);
const ISLE = await isleSum(page);

// (task P1-X) the words that came to Zip, summed: per word and over all, samples while on offer
function wordsOut(S) { const med = a => { const b = a.filter(x => x !== null).sort((m, n) => m - n); return b.length ? b[Math.floor(b.length / 2)] : null; };
  const sum = a => ({ n: a.length, distMedianPx: med(a.map(x => x.dist)), distMaxPx: a.length ? Math.max(...a.map(x => x.dist)) : null, hMedianPx: med(a.map(x => x.h)), hMinPx: a.some(x => x.h !== null) ? Math.min(...a.filter(x => x.h !== null).map(x => x.h)) : null,
    offShare: a.length ? +(a.filter(x => x.off).length / a.length).toFixed(3) : null, underUiShare: a.length ? +(a.filter(x => x.under.length).length / a.length).toFixed(3) : null, offOrUnderShare: a.length ? +(a.filter(x => x.off || x.under.length).length / a.length).toFixed(3) : null,
    under: [...new Set(a.flatMap(x => x.under))], turnMaxDeg: a.length ? Math.max(...a.map(x => x.turn)) : null, turnMedianWhenOffDeg: med(a.filter(x => x.off).map(x => x.turn)), offWhileStill: a.filter(x => x.off && x.still).length, stillSamples: a.filter(x => x.still).length });
  const by = {}; for (const x of S) (by[x.word] ??= []).push(x);
  return { all: sum(S), byWord: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, sum(v)])), samples: S }; }
// ── the numbers ──
const mins = R.t / 60, P = R.place;
const { texts, changes, unearned, unStar, unBlank } = objective(P);
const stars = P.filter(x => x.occ.startsWith('★')).length;
const dead = R.moves.filter(m => m.open >= .8 && m.d < .2);
const byCause = {}; for (const x of R.turns) byCause[x.cause] = (byCause[x.cause] ?? 0) + 1;
// asked: a drag, a tap on the goal arrow; the flight's chase camera follows the craft the player steers. The rest turned by itself
const unasked = R.turns.filter(x => !['drag', 'goal arrow', 'flight'].includes(x.cause));
// (task P1-W) the same turns counted as the brief asks: a directed shot once however many cuts it turns through (one run of
// shot frames), its return to the view before never; a return to a new view, a glance or any other turn as it comes
const runs = new Set(); const unaskedW = unasked.filter(x => x.cause === 'shot back to the view before' ? false : x.cause === 'shot' ? (runs.has(x.run) ? false : (runs.add(x.run), true)) : true);
const q = (a, k) => { const b = a.map(x => x[k]).sort((m, n) => m - n); return b.length ? +b[Math.floor(b.length / 2)].toFixed(3) : null; };
const frac = (a, k) => a.length ? +(a.filter(x => x[k]).length / a.length).toFixed(2) : null;
const framing = { follow: { n: R.follow.length, share: q(R.follow, 'share'), roomPx: q(R.follow, 'room'), inFrame: frac(R.follow, 'inF'), headIn: frac(R.follow, 'headIn') },
  shots: Object.entries(R.frames).map(([key, a]) => ({ key, n: a.length, share: q(a, 'share'), roomPx: q(a, 'room'), minRoomPx: Math.round(Math.min(...a.map(x => x.room))), inFrame: frac(a, 'inF'), headIn: frac(a, 'headIn') })) };
const out = {
  build: await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null)), viewport: page.viewportSize(), secs: +R.t.toFixed(1), samples: R.samples, err: R.err ?? null,
  objective: { perMinute: +(texts / mins).toFixed(2), texts, changes, unearned, unearnedToStarGoal: unStar, unearnedSameGoalBackAfterBlank: unBlank, starGoalsInPlace: stars, sequence: P.map(x => [x.t, x.occ || '(empty)']) },
  chips: R.chips,
  flight: R.flight,
  dead: { pushes: R.moves.length, deadOnOpen: dead.length, list: dead, all: R.moves },
  camera: { unasked: unasked.length, unaskedShotOnce: unaskedW.length, byCause, turns: R.turns },
  framing,
  notes: { ...notes, shape: boardsShape }, fallbacks, log,
  words: wordsOut((R.words ?? []).filter(x => x.beat === 'skiff')),   // (the walk to the skiff's words: the engine's own beat lays them beside the engine)
  arrow: (() => { const A = R.arrows ?? [], isle = A.filter(x => x.beat === 'isle'); return { changes: A.length, unearned: A.filter(x => !x.earned).length, isleChanges: isle.length, isleUnearned: isle.filter(x => !x.earned).length, list: A, taps: arrowTaps, tapsFacingBlockedWithin3m: arrowTaps.filter(x => x.dropWithin3m !== null).length, tapsFacingEdgeWithin3m: arrowTaps.filter(x => x.edgeWithin3m !== null).length,
    turns30: R.turns.filter(x => x.cause === 'goal arrow').length, isleTurns30: R.turns.filter(x => x.cause === 'goal arrow' && x.beat === 'isle').length, glanceIsle: R.turns.filter(x => x.cause === 'glance' && x.beat === 'isle').length }; })(),
  isle: ISLE,
  gate: (() => { const miss = R.gate.filter(x => x.miss), rep = miss.filter((x, i) => i && x.txt === miss[i - 1].txt).length, inRow = R.gate.filter((x, i) => i && x.txt === R.gate[i - 1].txt).length;
    const counts = R.place.map(x => /\((\d+) of 6/.exec(x.occ)).filter(Boolean).map(m => +m[1]);
    const s0 = acts.find(x => /Take the satchel/.test(x.act.label ?? ''))?.step ?? 1e9, mine = acts.filter(x => x.step >= s0).length;
    return { testerActionsFromSatchel: mine, followerActions: follow.actions, actionsSatchelToOpen: follow.open ? mine + follow.actions : null, lines: R.gate, missLines: miss.map(x => x.txt), sameMissLineInRow: rep, sameLineInRow: inRow, boardsRead: counts.length ? 6 - Math.min(...counts) : 0, follow }; })(),
};
writeFileSync(`${OUT}/pathprobe.json`, JSON.stringify(out, null, 1));
console.log(`PATHPROBE ${out.build?.id} ${out.viewport.width}x${out.viewport.height} ${out.secs}s`);
console.log(`objective: ${texts} texts, ${out.objective.perMinute}/min; ${changes} changes, ${unearned} without the story moving on (${unStar} to a star goal, ${unBlank} the same goal back after a blank); star goals in its place ${stars}`);
console.log(`flight: ${JSON.stringify(R.flight)}`);
console.log(`dead forward: ${dead.length} of ${R.moves.length} one-second pushes on open ground moved < 0.2 m`);
{ const free = R.turns.filter(x => !['drag', 'goal arrow', 'flight', 'shot', 'shot back to the view before', 'shot back to a new view', 'dialogue'].includes(x.cause) && !x.shot && !x.card);
  console.log(`P1-Y3 pushes with Zip facing the lens: ${R.faceN ?? 0} of ${R.pushN ?? 0} samples; steps ${JSON.stringify(R.faceSteps ?? [])}`);
  console.log(`P1-Y3 unasked turns 30+ outside shots and dialogue: ${free.length} ${JSON.stringify(free.map(x => [x.step, x.deg, x.cause]))}`);
  const taps = arrowTaps.filter(x => x.wayIn !== undefined); console.log(`P1-Y3 arrow presses: ${taps.length}; way's next 2 m fully in frame ${taps.filter(x => x.wayIn === 1).length}, half or more ${taps.filter(x => x.wayIn >= .5).length}; Zip facing the lens ${taps.filter(x => x.facingLens).length}`);
  for (const x of R.turns) console.log(`  turn ${JSON.stringify(x)}`); }
console.log(`camera: ${unasked.length} turns of 30+ deg by itself (not a drag, the goal arrow or the flight's chase); by cause ${JSON.stringify(byCause)}`);
console.log(`boards: ${JSON.stringify(boardsShape)}`);
console.log(`camera (a shot once, its return to the view before never): ${unaskedW.length}`);
console.log(`framing: follow ${JSON.stringify(framing.follow)}`); for (const x of framing.shots) console.log(`  shot ${JSON.stringify(x)}`);
console.log(`notes: ${notes.actions} actions, ${notes.offeredRead} times a read board offered; ${notes.seq.join(' > ')}`);
console.log(`words (landed, on offer): ${JSON.stringify(out.words.all)}`); for (const [k, v] of Object.entries(out.words.byWord)) console.log(`  ${k} ${JSON.stringify(v)}`);
console.log(`arrow: ${JSON.stringify({ ...out.arrow, list: undefined, taps: undefined })}`); for (const x of out.arrow.list.filter(x => x.beat === 'isle')) console.log(`  ${x.t} ${x.earned ? 'story' : 'UNEARNED'} ${x.was} -> ${x.to} | ${x.wasGoal} -> ${x.goal} | zip ${x.zip}`); for (const x of out.arrow.taps) console.log(`  tap step ${x.step} ${JSON.stringify(x)}`);
console.log(`isle: ${JSON.stringify({ ...ISLE, acts: undefined })}`); for (const x of ISLE?.acts ?? []) console.log(`  isle act ${JSON.stringify(x)}`);
console.log(`fallbacks: ${fallbacks.length} ${JSON.stringify(fallbacks)}`);
console.log(`gate: ${JSON.stringify({ satchelToOpen: out.gate.actionsSatchelToOpen, tester: out.gate.testerActionsFromSatchel, misses: out.gate.missLines, sameMissLineInRow: out.gate.sameMissLineInRow, sameLineInRow: out.gate.sameLineInRow, boardsRead: out.gate.boardsRead, follow: { ...follow, log: follow.log.join(' > ') } })}`);
await h.browser.close(); process.exit(0);
