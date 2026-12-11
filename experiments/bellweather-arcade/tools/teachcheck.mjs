// Teach check (task P0-B, review C 10 Dec): does every station teach what it claims, or can it be passed without the
// idea? From a game's data alone (its manifest's stations, their `teaches` tags, ladders and rules), for each station:
//   teaches:<idea>   switch the idea off in the station's engine (the game names how, per idea, in its teachcheck data);
//                    its scripted solution must stop working, or the naive first try start working;
//   naive:appender   adds each newest word at the end           \
//   naive:glyph      puts on the biggest glyph of the fan          > none of these may solve it (no ring: n/a)
//   naive:first      takes the first options on offer             /
//   naive:random     random lines and notches (random actions without a ring): at most 5% of 1,000 seeded runs solve it
//   naive:notch      (a dial, after another dial station) the appender, its dial left at the notch the station before was
//                    won at: may not solve it (task P1-L, review C 1: "set the bard's dial from the lock's last notch")
//   naive:caller     (a station that asks for calls) the appender, calling the first guess on show at every call (the
//                    game shows them the same size, in kit/ladder.ts callOrder): not every call it makes may be right
//   default:<d>      no right judgement of decision d is forced, or rests on a setting never changed (kit/station.ts)
// Known gaps are data (schema vibelearn.teachcheck.v1, per game id: `expected`, each with the date and why). The check
// passes when exactly those fail: a new gap fails it, and so does a known gap that stopped failing without being taken
// off the list (so a rebuilt stop shows as fixed). Engine: tools/lib/teach.mjs.
//   bash tools/build.sh && node tools/teachcheck.mjs [--root out] [--game fixtures/<g>/game.mjs] [--only <station>] [--runs 1000]
import { readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadGame, gameArg } from './lib/game.mjs';
import { createReport } from './lib/report.mjs';
import { ladderOf, teachesIdea, describeAblation, appender, biggestGlyph, firstOption, randomRate, defaultWins, showState, compareExpected, notchKeeper, biggestCaller, callSheet, ladderSolutions, cutsOf, cutTeaches, describeCutAblation } from './lib/teach.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(arg('root', 'out')), ONLY = arg('only', null), RUNS = +arg('runs', 1000), RANDOM_AT_MOST = .05;
const src = p => pathToFileURL(resolve(root, 'src', p)).href;
const kit = { ladder: await import(src('kit/ladder.js')), rules: await import(src('kit/game-rules.js')), station: await import(src('kit/station.js')), cuts: await import(src('kit/cuts.js')) };
const { GAME } = await loadGame(root), FIXTURE = !!gameArg();
const R = createReport({ tool: FIXTURE ? `teachcheck-fixture-${GAME.id}` : 'teachcheck', lane: FIXTURE ? 'system' : 'learning', root, game: GAME.id });

// the game's teachcheck data: in its manifest's module, or in the build's data modules, for this game's id
const data = [];
const scan = mod => { for (const v of Object.values(mod)) if (v?.schema === 'vibelearn.teachcheck.v1' && v.games?.[GAME.id] && !data.includes(v.games[GAME.id])) data.push(v.games[GAME.id]); };
if (gameArg()) scan(await import(pathToFileURL(resolve(gameArg())).href));
for (const f of existsSync(resolve(root, 'src/worlds')) ? readdirSync(resolve(root, 'src/worlds')).filter(f => f.endsWith('.js')) : []) scan(await import(src('worlds/' + f)));
const ideas = Object.assign({}, ...data.map(d => d.ideas ?? {})), expected = data.flatMap(d => d.expected ?? []);
if (!data.length) console.log(`(no teachcheck data for "${GAME.id}": every idea is unmapped and nothing is expected to fail)`);

const rulesOf = id => GAME.rules.find(r => r.id === id), q = r => '"' + r.join(' ') + '"';
const failing = [], known = new Set(), expKey = new Map(expected.map(e => [e.station + ' ' + e.test, e]));
const line = (st, test, ok, detail) => {
  const k = st.id + ' ' + test; known.add(k); if (!ok) failing.push({ station: st.id, test });
  const exp = expKey.get(k), mark = ok ? '✓' : exp ? '✗' : '✗ NEW';
  console.log(`  ${mark} ${test} — ${detail}${!ok && exp ? `  [expected since ${exp.since}]` : ''}`);
  R.add(ok ? 'pass' : exp ? 'warn' : 'fail', `${st.id}: ${test}`, { detail: detail + (!ok && exp ? ` (known gap since ${exp.since}: ${exp.why})` : '') });
};

const stations = GAME.stations.filter(s => !ONLY || s.id === ONLY);
// (the notch each dial station is won at, in the manifest's order: the next dial station's naive:notch starts there)
let prevNotch = null;
for (const st0 of GAME.stations) { if (st0 === stations[0]) break; const L0 = ladderOf(st0); if (L0?.engine.warmth) prevNotch = ladderSolutions(kit, L0).sol[0]?.n ?? prevNotch; }
for (const st of stations) {
  const rules = rulesOf(st.rules), L = ladderOf(st), C = L ? null : cutsOf(st);
  console.log(`\n${st.id} (${st.name}) teaches ${st.teaches.join(', ') || 'nothing'}${L ? '' : C ? '  [a cut step: its answers derived from its pieces and its rail (kit/cuts.ts)]' : '  [no engine: a written outcome table]'}`);
  if (!rules) { line(st, 'rules', false, `no rules "${st.rules}" in the manifest`); continue; }
  // 1. rule-off ablation, per idea
  for (const idea of st.teaches) {
    const sws = ideas[idea];
    // (task P1-L3) a cut step: its pieces and its room switched off, the answers its rules judge right must change
    if (C && sws?.length) { const t = cutTeaches(kit, C, idea, sws); const said = t.res.filter(r => r.applies).map(r => describeCutAblation(r, C, t.base)).join(' | ');
      line(st, 'teaches:' + idea, t.ok, t.none ? `nothing in its cut step is ${sws.join('/')}` : (t.ok ? 'needed: ' : 'not needed: ') + said); continue; }
    if (!L) { line(st, 'teaches:' + idea, false, `can't be switched off: no engine models it (its rules are a written table)`); continue; }
    if (!sws?.length) { line(st, 'teaches:' + idea, false, `the game's teachcheck data names no switch for "${idea}"`); continue; }
    const t = teachesIdea(kit, L, idea, sws);
    const said = t.res.filter(r => r.applies).map(r => describeAblation(r, L, t.base)).join(' | ');
    line(st, 'teaches:' + idea, t.ok, t.none ? `nothing in its engine is ${sws.join('/')}` : (t.ok ? 'needed: ' : 'not needed: ') + said);
  }
  // 2. naive players
  const play = (name, fn) => { const r = fn(kit, st, rules); line(st, 'naive:' + name, !r.solved, r.solved ? `solves it in ${r.casts || r.steps} ${r.casts ? 'casts' : 'moves'}: ${r.log.join(' · ')}` : r.won ? `wins only after ${r.wrong} answer${r.wrong > 1 ? 's' : ''} judged wrong (${r.casts || r.steps} ${r.casts ? 'casts' : 'moves'})` : `stuck after ${r.casts || r.steps} ${r.casts ? 'casts' : 'moves'}: ${r.log.slice(-2).join(' · ')}`); };
  if (L) { play('appender', appender); play('glyph', biggestGlyph); }
  else { for (const n of ['appender', 'glyph']) console.log(`  · naive:${n} — n/a (no ring${C ? ': a cut step' : ''})`); }
  // (task P1-L) the dial left where the station before left it; the first guess on show called at every call
  if (L?.engine.warmth && prevNotch) { const r = notchKeeper(kit, st, rules, prevNotch); line(st, 'naive:notch', !r.solved, r.solved ? `with the dial left at ${prevNotch} it solves it in ${r.casts} casts: ${r.log.join(' · ')}` : r.won ? `with the dial left at ${prevNotch} it wins only after ${r.wrong} answer${r.wrong > 1 ? 's' : ''} judged wrong` : `with the dial left at ${prevNotch} it is stuck after ${r.casts} casts: ${r.log.slice(-2).join(' · ')}`); }
  else if (L?.engine.warmth) console.log('  · naive:notch — n/a (no dial station before it)');
  if (L && Object.keys(rules.actions).some(a => a.startsWith('predict.'))) {
    // (task P1-L2: the game shuffles the call row per visit: the caller plays 8 visits, and fails the station if it is
    //  right on every call in more than half of them)
    const runs = Array.from({ length: 8 }, (_, v) => biggestCaller(kit, st, rules, v)), allRight = x => x.calls.length && x.calls.every(c => c.right);
    const r = runs[0], sheet = callSheet(kit, L, 8, st.content?.calls ?? null), wins = runs.filter(allRight).length, all = wins > runs.length / 2;
    line(st, 'naive:caller', !all, `every call right in ${wins} of ${runs.length} visits; the first: ${r.calls.length} calls made, ${r.calls.filter(c => c.right).length} right (${r.calls.map(c => `${q(c.ring)} → ${c.word}${c.right ? ' ✓' : ' ✗'}`).join(', ') || 'none'}); over all ${sheet.length} rings it may be asked to call, the first guess on show is right on ${sheet.filter(x => x.right).length} in one visit, ${sheet.reduce((a, x) => a + x.share, 0).toFixed(1)} on average over 8 visits (the row is shuffled per visit; the likeliest, as the old sized fan showed it, on ${sheet.filter(x => x.top).length})`);
  }
  if (L?.engine.warmth) prevNotch = ladderSolutions(kit, L).sol[0]?.n ?? prevNotch;
  play('first', firstOption);
  { const r = randomRate(kit, st, rules, RUNS); line(st, 'naive:random', r.rate <= RANDOM_AT_MOST, `${(r.rate * 100).toFixed(1)}% of ${r.runs} seeded runs solve it (at most ${RANDOM_AT_MOST * 100}%)${r.ex ? `, e.g. ${r.ex.log.join(' · ')}` : ''}`); }
  // 3. no default wins
  const d = defaultWins(kit, st, rules);
  for (const x of d.decisions) {
    const bad = [x.forced && `forced at ${showState(st, rules, x.forced.state)} → ${x.forced.action}`, x.untouched && `right on a setting never changed (${x.untouched.fields.join(', ')}) at ${showState(st, rules, x.untouched.state)} → ${x.untouched.action}`].filter(Boolean);
    line(st, 'default:' + x.decision, !bad.length, bad.length ? bad.join('; ') : x.rights ? `every right answer (${x.rights} ways, ${d.states} states${d.capped ? ', capped' : ''}) was a choice` : 'never judged right (rulecheck says whether it can be)');
  }
}

// self-test: a made-up station whose answer is where it starts (the first thing on offer, and a setting left alone) must
// be caught by the first-option player, the random player and the default test
{
  const not = arg => ({ op: 'not', arg }), x = { field: 'x' }, set = (field, value) => ({ op: 'set', field, value }), open = not({ field: 'done' });
  const rules = { schemaVersion: '1', id: 'selftest.left-on-the-answer', version: '1',
    state: { x: { type: 'enum', values: ['a', 'b', 'c'], initial: 'a' }, done: { type: 'boolean', initial: false } },
    actions: { go: { when: open, branches: [{ when: { op: 'eq', left: x, right: 'a' }, effects: [set('done', true)], emits: ['decide:pick:right'] }, { effects: [], emits: ['decide:pick:wrong'] }] },
      ...Object.fromEntries(['a', 'b', 'c'].map(v => ['set.' + v, { when: open, effects: [set('x', v)] }])) },
    objectives: { done: { when: { field: 'done' } } } };
  const st = { kind: 'station', id: 'selftest', name: 'left on the answer', teaches: [], decisions: [{ id: 'pick', asks: '?' }], rules: rules.id };
  const caught = [firstOption(kit, st, rules).solved, randomRate(kit, st, rules, 200).rate > RANDOM_AT_MOST, (d => !!(d.forced || d.untouched))(defaultWins(kit, st, rules).decisions[0])];
  const ok = caught.every(Boolean);
  console.log(`\n${ok ? '✓' : '✗'} self-test: a station whose answer is where it starts is caught by the first-option player, random play and the default test (${caught.join(', ')})`);
  R.add(ok ? 'pass' : 'fail', 'self-test: a station whose answer is where it starts is caught', { lane: 'system' });
  if (!ok) process.exitCode = 1;
}

// the expected list: exactly today's known gaps fail
const ex = ONLY ? { ...compareExpected(failing, expected.filter(e => e.station === ONLY), known), stale: [] } : compareExpected(failing, expected, known);
console.log('');
for (const f of ex.fresh) console.log(`✗ NEW GAP: ${f.station} ${f.test} (not on the expected list)`);
for (const f of ex.fixed) console.log(`✗ FIXED, take it off the expected list: ${f.station} ${f.test} (since ${f.since})`);
for (const f of ex.stale) console.log(`✗ the expected list names a test that does not exist: ${f.station} ${f.test}`);
for (const f of ex.bad) console.log(`✗ an expected gap needs a date (YYYY-MM-DD) and a reason: ${f.station} ${f.test}`);
R.add(ex.ok ? 'pass' : 'fail', `exactly the known gaps fail (${failing.length} failing, ${expected.length} expected)`, { lane: 'learning', detail: [...ex.fresh.map(f => 'new: ' + f.station + ' ' + f.test), ...ex.fixed.map(f => 'fixed: ' + f.station + ' ' + f.test), ...ex.stale.map(f => 'stale: ' + f.station + ' ' + f.test)].join('; ') });
R.write(null);
console.log(`${known.size} tests on ${stations.length} stations · ${failing.length} failing, ${failing.filter(f => expKey.has(f.station + ' ' + f.test)).length} of them known · ${ex.ok ? 'exactly the known gaps fail' : `${ex.fresh.length} new, ${ex.fixed.length} fixed, ${ex.stale.length + ex.bad.length} list errors`}`);
process.exit(ex.ok && !process.exitCode ? 0 : 1);
