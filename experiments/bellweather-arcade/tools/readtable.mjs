// The reading table (task P1-H2b; blind runs 55-56: "I only caught half a line before it moved on"): a patient player plays
// from the title to the end of the first flight with the in-world interface on (`hud=world`), and for every painted line
// (speech, thought, the goal thought, the one action, the world's labels) the page records, in game seconds: its words, the
// time from its first pixel to fully drawn, the time it stayed fully drawn, why it left (expired, next speaker, goal changed,
// player acted) and the time a reader needs (the game's own data: HUD_WORLD.reading, 0.8 s plus 0.30 s a word). It reports
// how many lines got less full time than they need, the worst ten and the whole stretch's length.
// The player: the speedrun's route (manifest.tests.speedrunRoute) and its stations from their rules, but patient: it never
// skips the film (it acts when the film offers an act), a card's choice is taken once its line has been full for its reading
// time, a line that carries on by itself is left to do so, and the stars carry on by themselves. Lines it acts on (an action,
// a card it answers) leave as "player acted".
// Software renderer: layout and logic only; game time, not frame time.
//   node tools/readtable.mjs --root <build> --out <dir> --input touch --viewport 844x390 [--voices 0]
// (`--voices 0` adds `&voices=0`; the line timings then follow the unvoiced pace)
import { writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { harness, arg } from './harness.mjs';
import { perfectRun, explore, distances, goodMoves, safeMoves } from './lib/solve.mjs';

const ROOT = arg('root', 'out'), VOICES = arg('voices', '1') !== '0';
process.env.VL_EXTRA = (process.env.VL_EXTRA ?? '') + (/hud=world/.test(process.env.VL_EXTRA ?? '') ? '' : '&hud=world') + (VOICES ? '' : '&voices=0');
const h = await harness({ title: 'Reading table', outDefault: '/tmp/readtable', tool: 'readtable', lane: 'flow' });
const { page, save, beat, goal, segment, GAME } = h;
const check = (...a) => ended ? true : h.check(...a);   // (after the landing the route is only being stopped)
// the reader's need: the game's data (src/worlds/first-words-hud.ts HUD_WORLD.reading); a build from before it was data is
// measured against this tool's own build of the same file
let READ = null, readFrom = '';
for (const f of [resolve(ROOT, 'src/worlds/first-words-hud.js'), new URL('../out/src/worlds/first-words-hud.js', import.meta.url).pathname]) {
  if (!existsSync(f)) continue; const m = await import(pathToFileURL(f).href); if (m.HUD_WORLD?.reading) { READ = m.HUD_WORLD.reading; readFrom = f; break; } }
if (!READ) throw Error('no HUD_WORLD.reading in the build or beside this tool');
const { GameRulesEngine } = await import(pathToFileURL(resolve(ROOT, 'src/kit/game-rules.js')).href);
const rulesById = Object.fromEntries(GAME.rules.map(r => [r.id, r]));
// (the stretch ends when the first flight lands: the recorder marks it, and the next step of game time stops the route)
const STOP = Symbol('stop');
let ended = false;
const sim = async s => { if (ended || await page.evaluate(s => { window.__arcade.simulate(s); return window.__rt?.end != null; }, s)) { ended = true; throw STOP; } };
const visible = sel => page.evaluate(sel => { const e = document.querySelector(sel); return !!e && !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; }, sel);
const actLabel = () => page.evaluate(() => { const a = document.querySelector('.context-act'); return a && !a.hidden ? (a.dataset.label || a.textContent) : null; });
const beacon = () => page.evaluate(() => { const b = window.__vlGuide.beaconAt; return b ? [b.x, b.z] : null; });
const cardOpen = () => page.evaluate(() => window.__vlGuide.cardOpen);
const until = async (fn, max = 30) => { for (let s = 0; s < max; s += .5) { if (await fn()) return true; await sim(.5); } return !!(await fn()); };

// ── the recorder, in the page: every tick of the in-world layer ──
const install = () => page.evaluate(READ => {
  const hw = window.__vlHudWorld, air = hw?.air; if (!hw || window.__rt) return !!hw;
  const R = window.__rt = { gt: 0, lastInput: -9, start: null, end: null, lines: new Map(), live: new Map(), goalAt: -9, goal: '', heard: new Map(), beats: [], engine: false, engineAt: -9 };
  const words = s => s.split(/\s+/).filter(Boolean).length, need = s => +(READ.base + READ.perWord * words(s)).toFixed(2);
  for (const ev of ['pointerup', 'keydown']) window.addEventListener(ev, () => { R.lastInput = R.gt; }, true);
  const orig = hw.tick;
  hw.tick = (dt, sp) => { orig(dt, sp); R.gt += dt; sample(dt); };
  function sample(dt) {
    const t = R.gt, b = window.__vlStory?.debug?.beat ?? '';
    if (R.beats[R.beats.length - 1]?.beat !== b) R.beats.push({ beat: b, t: +t.toFixed(2) });
    { const en = !!document.querySelector('.engine-mode'); if (en !== !!R.engine) { R.engine = en; R.engineAt = t; } }
    if (R.start !== null && R.end === null && (b === 'isle' || b === 'land')) R.end = t;
    const g = window.__vlGuide?.goalText ?? ''; if (g.replace(/\d+/g, '#') !== R.goal.replace(/\d+/g, '#')) { R.goalAt = t; } R.goal = g;
    // what the guide has on screen to say (a line the layer never paints is lost: counted apart)
    for (const q of window.__vlGuide?.onScreen?.() ?? []) if (q.kind !== 'label') { const k = q.who + '|' + q.text; if (!R.heard.has(k)) R.heard.set(k, { who: q.who, text: q.text, kind: q.kind, at: +t.toFixed(2), painted: false }); }
    // painted lines: the kit's own account (paint: arrival, full, leaving), and the census for what is not paint (labels, bells)
    const ps = (air.paintState?.() ?? []), seen = new Set();
    const census = hw.census().lines;
    for (const p of ps) { seen.add(p.id); let r = R.lines.get(p.id);
      if (!r) { const c = census.find(x => x.key === p.key && x.text === p.text); const hk = [...R.heard.values()].find(k => k.text === p.text); r = { id: p.id, key: p.key, who: hk?.who ?? (p.key === 'act' || p.key === 'goal' ? 'Zip' : c?.who ?? ''), kind: p.key === 'act' ? 'action' : c?.kind ?? (['goal', 'thought', 'toast'].includes(p.key) ? 'thought' : 'line'), text: p.text, need: need(p.text), from: +(t - p.age).toFixed(2), beat: b, fullAt: null, full: 0, leaveAt: null, why: null, voice: p.voice ?? null }; R.lines.set(p.id, r); }
      if (!r.who) r.who = [...R.heard.values()].find(k => k.text === p.text)?.who ?? census.find(x => x.key === p.key && x.text === p.text)?.who ?? '';
      for (const k of R.heard.values()) if (!k.painted && k.text === p.text) k.painted = true;
      if (p.full && r.fullAt === null) r.fullAt = +t.toFixed(2);
      if (p.full) r.full += dt;
      if (p.leaving && r.leaveAt === null) { r.leaveAt = +t.toFixed(2); r.why = why(r, t); }
      r.last = t; }
    // labels and bells (no paint: present while lettered)
    for (const c of census) if (c.kind === 'label' || c.kind === 'bells') { const id = 'c|' + c.key + '|' + c.text; seen.add(id); let r = R.lines.get(id);
      if (!r) { r = { id, key: c.key, who: c.who, kind: c.kind, text: c.text, need: need(c.text), from: +t.toFixed(2), beat: b, fullAt: +t.toFixed(2), full: 0, leaveAt: null, why: null }; R.lines.set(id, r); }
      r.full += dt; r.last = t; }
    // gone without leaving (withdrawn at once: the goal changed, the action was taken or retired)
    for (const r of R.lines.values()) if (!seen.has(r.id) && r.leaveAt === null && !r.gone) { r.gone = true; r.leaveAt = +t.toFixed(2); r.why = why(r, t) + (r.kind === 'label' || r.kind === 'bells' ? '' : ' (withdrawn)'); }
  }
  function why(r, t) {
    if (t - R.lastInput < .6) return 'player acted';
    if (r.key === 'goal' && t - R.goalAt < .6) return 'goal changed';
    if (r.kind === 'action') return 'action retired';
    // what else took the screen: a loud callout or a lab cut-in, an open card, a directed shot, the engine opening
    const G = window.__vlGuide;
    if (G?.speaking?.('callout') || document.querySelector('.callout-room')) return 'callout took the floor';
    if (G?.speaking?.('cutin')) return 'cut-in took the floor';
    if (G?.speechCard) return 'card took the floor';
    if (window.__arcade?.snapshot?.().shot) return 'directed shot';
    if (t - R.engineAt < .6) return 'engine opened or closed';
    for (const o of R.lines.values()) if (o !== r && o.kind !== 'action' && o.kind !== 'label' && Math.abs(o.from - t) < .35) return o.who && o.who !== r.who ? 'next speaker' : 'next line';
    if (r.kind === 'label') for (const o of R.lines.values()) if (o !== r && o.kind !== 'action' && o.kind !== 'label' && o.leaveAt === null && o.from > r.from) return 'gave way to talk (rule 3)';
    if ((r.key === 'thought' || r.key === 'goal') && t - R.goalAt < .6) return 'goal changed';
    return 'expired';
  }
  return true;
}, READ);
const rt = () => page.evaluate(() => ({ gt: window.__rt.gt, start: window.__rt.start, end: window.__rt.end }));
const mark = what => page.evaluate(what => { const R = window.__rt; if (what === 'start' && R.start === null) R.start = R.gt; if (what === 'end' && R.end === null) R.end = R.gt; }, what);
/** wait in game time until the painted line under `key` (its newest) has been full for its need, or `max` s */
const readOut = async (key, max = 14) => { for (let s = 0; s < max; s += .1) {
  const ok = await page.evaluate(key => { const R = window.__rt, ps = window.__vlHudWorld.air.paintState().filter(p => p.key === key && !p.leaving); if (!ps.length) return false; const p = ps[ps.length - 1], r = R.lines.get(p.id); return !!r && r.full >= r.need; }, key);
  if (ok) return true; await sim(.1); } return false; };

const note = async () => { const b = await beat(); if (b === 'isle' || b === 'land') { await mark('end'); throw STOP; } };
const skipCutscene = async () => {   // the film plays out (a patient player watches it), acting when it offers an act
  for (let s = 0; s < 240 && (await beat()) === 'attack'; s += .25) {
    if (await visible('.context-act:not([hidden])')) { const l = await actLabel(); if (l) { await h.act(l.slice(0, 12), 3000).catch(() => {}); continue; } }
    if (await cardOpen()) { await answer([], 1); continue; }
    await sim(.25);
  }
};
/** answer the open cards: a choice once its line has been read (full for its need), a line that goes on by itself left to go */
const answer = async (prefs = [], max = 8) => {
  await until(cardOpen, 4); for (let k = 0; k < 8 && !(await cardOpen()); k++) await page.waitForTimeout(400);
  for (let i = 0; i < max && await cardOpen(); i++) {
    const labels = await page.locator('.story-card:not([hidden]) button').evaluateAll(bs => bs.map(b => (b.getAttribute('aria-label') || b.textContent).trim()));
    if (!labels.length) { await sim(.2); continue; }
    const advance = await page.locator('.story-card:not([hidden]) button.advance').count();
    await readOut('card');
    if (advance) { for (let s = 0; s < 4 && await cardOpen(); s += .1) await sim(.1); if (!(await cardOpen())) continue; }
    const hit = prefs.find(p => labels.some(l => p.test(l))), label = hit ? labels.find(l => hit.test(l)) : labels[0];
    await h.card(label.slice(0, 24)).catch(() => {});
  }
};
h.stars = async () => { for (let s = 0; s < 12 && await visible('.story-card.ribbon'); s += .25) await sim(.25); };
// (the speedrun's way of walking to the goal and playing a station from its rules: tools/speedrun.mjs, kept the same)
const follow = async (re, { maxSecs = 120, explore: exp = false } = {}) => {
  const want0 = typeof re === 'function' ? re : async () => re.test((await actLabel()) ?? '');
  const want = async () => { await seeWorld(); return want0(); };
  const start = (await rt()).gt;
  while ((await rt()).gt - start < maxSecs) {
    if (await want()) { const label = await actLabel(); await h.act(label.slice(0, 18)); await sim(1.2); return label; }
    const b = exp ? null : await beacon();
    if (!b) { await sim(.5); continue; }
    let r; for (const near of [1, 1.6, 2.5, 3.5, 5, 7]) { r = await h.walkTo(b, { until: want, near, maxSecs: 40 }); if (r.ok || !r.reason.startsWith('unreachable')) break; }
    if (!r.ok && r.reason.startsWith('unreachable')) return null;
    if (r.reason === 'arrived' && !(await want())) {
      const spots = await page.evaluate(([bx, bz]) => { const out = []; for (const rr of [1, 1.5, 2, 2.5, 3, 3.5]) for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = bx + Math.cos(a) * rr, z = bz + Math.sin(a) * rr; if (window.__arcade.walkable(x, z)) out.push([x, z]); } return out.slice(0, 40); }, b);
      let found = false; for (const sp of spots) { const w = await h.walkTo(sp, { until: want, near: .3, maxSecs: 6 }); if (w.reason !== 'until') await sim(.3); if (await want()) { found = true; break; } }
      if (!found) return null;
    } else if (r.reason === 'arrived') await sim(.5);
  }
  return null;
};
const worldKinds = new Set(), kind = a => a.split('.')[0];
const seeWorld = async () => { const a = await page.evaluate(() => document.querySelector('.context-act:not([hidden])')?.dataset.action ?? null); if (a) worldKinds.add(kind(a)); return a; };
const playStation = async (id) => {
  if ((await rt()).end !== null) { ended = true; throw STOP; }
  const rulesId = await page.evaluate(id => window.__vlStations?.[id]?.spec.rules, id), spec = rulesById[rulesId];
  if (!spec) { check(`station "${id}" found`, false, String(rulesId)); return; }
  const key = perfectRun(GameRulesEngine, spec), label = await page.evaluate(id => window.__vlStations[id].spec.action, id);
  const g = explore(GameRulesEngine, spec), dist = distances(g), live = () => page.evaluate(id => window.__vlStations[id].state, id);
  for (let step = 0; step < key.length * 8; step++) {
    const { at, left, moves } = goodMoves(g, dist, await live());
    if (at < 0 || left === 0) break;
    if (process.env.RT_V) console.log('  station', id, step, JSON.stringify(await live()), moves.join(','), await page.evaluate(() => [...document.querySelectorAll('[data-action]')].filter(e => e.offsetParent || e.getClientRects().length).map(e => e.dataset.action + (e.disabled ? '(d)' : '')).join(' ')));
    let pressed = false;
    for (const a of moves) {
      const any = page.locator(`[data-action="${a}"]:visible`).first(); if (!(await any.count())) continue;
      for (let k = 0; k < 40 && await any.isDisabled().catch(() => false); k++) { await sim(.1); await page.waitForTimeout(500); }
      const ctl = page.locator(`[data-action="${a}"]:visible:not([disabled])`).first(); if (!(await ctl.count())) continue;
      if (await ctl.evaluate(e => e.classList.contains('context-act'))) await h.act(); else await h.press(ctl);
      await sim(.6); pressed = true; break;
    }
    if (pressed) continue;
    // (a word taken off one slot is a tap on the ring in 3D, which has no tagged control: the ring's Clear, then re-plan)
    if (moves.some(m => /^unload\.\d/.test(m)) && await page.locator('.engine-tray [data-act="clear"]:visible:not([disabled])').count()) { await h.press(page.locator('.engine-tray [data-act="clear"]')); await sim(.6); continue; }
    if (await page.evaluate(ms => { const e = window.__vlEditor, a = e && ms.find(m => e.actions.includes(m)); return !!a && e.set(a); }, moves)) { await sim(.2); continue; }
    if (await cardOpen()) { await answer([], 1); continue; }
    if (await page.locator('[data-action]:visible:disabled').count()) { for (let k = 0; k < 40 && await page.locator('[data-action]:visible:disabled').count(); k++) { await sim(.1); await page.waitForTimeout(500); } continue; }
    if (await page.evaluate(() => !!document.querySelector('.puzzle-mode, .engine-mode'))) {
      let seen = false; for (let k = 0; k < 30 && !seen; k++) { await sim(.1); await page.waitForTimeout(300); seen = !!(await page.locator(moves.map(a => `[data-action="${a}"]:visible`).join(',')).count()) || (await cardOpen()); }
      if (seen) continue; }
    if (await until(async () => goodMoves(g, dist, await live()).left < left, 2)) continue;
    const openerOK = async () => { const m = await page.evaluate(() => document.querySelector('.context-act:not([hidden])')?.dataset.action ?? null), now = goodMoves(g, dist, await live()).moves; return (await actLabel()) === label && (m ? now.includes(m) : !now.some(x => worldKinds.has(kind(x)))); };
    if (await openerOK()) { await h.act(); await sim(.6); continue; }
    { const a = await page.evaluate(() => document.querySelector('.context-act:not([hidden])')?.dataset.action ?? null);
      if (a && worldKinds.has(kind(a)) && key.some(k => kind(k) === kind(a)) && !moves.includes(a) && safeMoves(g, dist, await live()).moves.includes(a)) { await h.act(); await sim(.8); continue; } }
    const inWorld = async () => { const a = await page.evaluate(() => document.querySelector('.context-act:not([hidden])')?.dataset.action ?? null); return !!a && goodMoves(g, dist, await live()).moves.includes(a); };
    if (await follow(async () => (await inWorld()) || (await openerOK()), { maxSecs: 60 }) !== null) continue;
    if (await follow(async () => { const m = await page.evaluate(() => document.querySelector('.context-act:not([hidden])')?.dataset.action ?? null); return (await actLabel()) === label && (!m || goodMoves(g, dist, await live()).moves.includes(m)); }, { maxSecs: 45 }) !== null) continue;
    check(`station "${id}": found a control for one of ${moves.join(', ')}`, false, `goal "${await goal()}", action "${await actLabel()}"`); return;
  }
  check(`station "${id}" played`, goodMoves(g, dist, await live()).left === 0);
};

await segment('run', async () => {
  await h.fresh(); await page.waitForFunction(() => !!window.__vlHudWorld, null, { timeout: 30000 });
  check('the in-world interface is on', await install());
  // the title: Start, as a player does (its own lines are the lab's screen, not painted)
  await page.locator('.title-menu .primary').waitFor({ state: 'visible', timeout: 20000 }); await page.waitForTimeout(3000);
  await mark('start'); await h.press(page.locator('.title-menu .primary')); await page.waitForTimeout(800);
  try { await h.speedrunRoute({ follow, answer, until, sim, note, beacon, visible, playStation, skipCutscene, beat, goal, check, shot: h.shot }); }
  catch (e) { if (e !== STOP) throw e; }
  // the last lines of the landing still on screen: let them finish (they belong to the flight)
  await page.evaluate(() => window.__arcade.simulate(6));
  check('reached the end of the first flight (Blossom Isle)', ['isle', 'land'].includes(await beat()), await beat());
});

const R = await page.evaluate(() => { const R = window.__rt; return { gt: R.gt, start: R.start, end: R.end, beats: R.beats, lines: [...R.lines.values()], heard: [...R.heard.values()] }; });
const fmt = x => x === null || x === undefined ? '' : (+x).toFixed(2);
const inStretch = r => r.from >= (R.start ?? 0) && r.from <= (R.end ?? R.gt);
const rows = R.lines.filter(inStretch).map(r => ({ ...r, arrive: r.fullAt === null ? null : +(r.fullAt - r.from).toFixed(2), full: +r.full.toFixed(2), short: +(r.need - r.full).toFixed(2) }));
// (a line counts against its need unless the player dismissed it; an action never waits for reading)
// (a line put away by something above it that comes back later and is then read in full was read: it is marked, not judged)
for (const r of rows) if (r.full < r.need && rows.some(o => o !== r && o.text === r.text && o.from > r.from && o.full >= o.need)) r.why = (r.why ?? '') + ', came back and was read';
const judged = rows.filter(r => r.kind !== 'action' && r.why !== 'player acted' && r.leaveAt !== null && !/came back and was read/.test(r.why));
const short = judged.filter(r => r.full < r.need), worst = [...short].sort((a, b) => b.short - a.short).slice(0, 10);
const lost = R.heard.filter(k => !k.painted && k.at >= (R.start ?? 0) && k.at <= (R.end ?? R.gt));
const stretch = R.end !== null && R.start !== null ? +(R.end - R.start).toFixed(1) : null;
const vp = page.viewportSize(), build = await page.evaluate(() => fetch('build.json').then(r => r.json()).then(j => j.id).catch(() => '?'));
const sum = { build, viewport: `${vp.width}x${vp.height}`, voices: VOICES, stretch, lines: rows.length, judged: judged.length, short: short.length, neverFull: judged.filter(r => r.fullAt === null).length, lost: lost.length, reading: READ };
const md = [`# Reading table: ${sum.viewport}, voices ${VOICES ? 'on' : 'off'}, build ${build}`, '',
  `Game seconds from the title's Start to the end of the first flight: **${stretch} s**. Painted lines: ${rows.length}; judged (not an action, not dismissed by the player): ${judged.length}; **short of their reading time: ${short.length}** (never fully drawn: ${sum.neverFull}). Lines the guide put up that were never painted: ${lost.length}. Need = ${READ.base} s + ${READ.perWord} s a word (${readFrom.includes(ROOT) ? 'the build\'s data' : 'this tool\'s build\'s data'}). Software renderer.`, '',
  '## Worst ten', '', '| short by s | full s | need s | arrive s | why it left | who | text |', '|---|---|---|---|---|---|---|',
  ...worst.map(r => `| ${fmt(r.short)} | ${fmt(r.full)} | ${fmt(r.need)} | ${fmt(r.arrive)} | ${r.why} | ${r.who} | ${r.text.replace(/\|/g, '/').replace(/\n/g, ' / ')} |`), '',
  '## Every line', '', '| from s | beat | kind | who | text | arrive s | full s | need s | why it left |', '|---|---|---|---|---|---|---|---|---|',
  ...rows.map(r => `| ${fmt(r.from - (R.start ?? 0))} | ${r.beat} | ${r.kind}${r.key === 'goal' ? ' (goal)' : ''} | ${r.who} | ${r.text.replace(/\|/g, '/').replace(/\n/g, ' / ').slice(0, 120)} | ${fmt(r.arrive)} | ${fmt(r.full)} | ${fmt(r.need)}${judged.includes(r) && r.full < r.need ? ' **short**' : ''} | ${r.why ?? '(still up)'} |`), '',
  '## Never painted', '', ...lost.map(k => `- ${fmt(k.at - (R.start ?? 0))} s ${k.kind} ${k.who}: ${k.text}`), '',
  '## Beats', '', R.beats.map(b => `${b.beat || '(title)'} ${fmt(b.t - (R.start ?? 0))}`).join(' · ')].join('\n');
writeFileSync(`${h.OUT}/readtable.md`, md + '\n');
writeFileSync(`${h.OUT}/readtable.json`, JSON.stringify({ sum, rows, lost, beats: R.beats, start: R.start, end: R.end }, null, 1));
console.log('READTABLE ' + JSON.stringify(sum));
console.log(worst.map(r => `  short ${fmt(r.short)} full ${fmt(r.full)} need ${fmt(r.need)} ${r.why} ${r.who}: ${r.text.slice(0, 70)}`).join('\n'));
await h.finish();
