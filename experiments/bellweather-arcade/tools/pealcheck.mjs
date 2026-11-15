// Peal check: proves, from data alone, that the Peal (kit/peal.ts, a rank for reading the engine; task G) is honest:
//   1. ITS DATA HOLDS: steps rise (one more bell each), points only add, every source is a decision its station's
//      rules can judge right (and a double is a right call that exists), something its rules emit settles it;
//   2. IT GATES NOTHING: no rules spec of the game has a field or reads a name that could be the peal;
//   3. IT CANNOT FALL: fed every wrong call and every outcome of the main path's stations, it never goes down, and a
//      wrong call between two right ones changes nothing;
//   4. IT IS NOT EVIDENCE: scoring writes nothing to the learning record (window.__vlLearning stays as it was);
//   5. EACH STEP IS REACHABLE ON THE MAIN PATH: a careful player, played through the real rules (GameRulesEngine) of
//      every station of the main path (the game's `vibelearn.peal-plays.v1` data), reaches the steps the data asks for
//      by the stops it names, and the top only at the last stop; and by the caps no player can reach it sooner.
//   bash tools/build.sh && node tools/pealcheck.mjs [--root out]
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createReport } from './lib/report.mjs';

const i = process.argv.indexOf('--root'), root = resolve(i > 0 ? process.argv[i + 1] : 'out');
const src = p => pathToFileURL(resolve(root, 'src', p)).href;
const { createPeal, pealIssues, stepAt } = await import(src('kit/peal.js'));
const { GameRulesEngine } = await import(src('kit/game-rules.js'));
const R = createReport({ tool: 'pealcheck', lane: 'learning', root });
let fails = 0;
const say = (ok, msg) => { if (!ok) fails++; console.log(`  ${ok ? '✓' : '✗'} ${msg}`); R.add(ok ? 'pass' : 'fail', msg); };

const peals = [], stations = [], rules = new Map();
for (const f of readdirSync(resolve(root, 'src/worlds')).filter(f => f.endsWith('.js'))) {
  const mod = await import(src('worlds/' + f));
  for (const v of Object.values(mod).flatMap(x => Array.isArray(x) ? x : [x])) {
    if (v?.schema === 'vibelearn.peal.v1') peals.push(v);
    if (v?.kind === 'station' && !stations.includes(v)) stations.push(v);
    if (v?.schemaVersion === '1' && v.actions) rules.set(v.id, v);
  }
}
if (!peals.length) { console.log('no peal in this build'); process.exit(0); }
const P = peals[0];
// each source's station: the one (of that id) whose rules judge the decision (a station id can have an older twin)
const judges = (r, d) => JSON.stringify(r?.actions ?? {}).includes(`decide:${d}:`);
const byStation = {};
for (const s of P.sources) { const st = stations.find(x => x.id === s.station && judges(rules.get(x.rules), s.decision)); if (st) byStation[s.station] = rules.get(st.rules); }
const stops = Math.max(...P.sources.map(s => s.stop));
console.log(`peal: ${P.steps.map(s => `${P.text.en.words[s.id]} ${s.at}`).join(' → ')}`);

// the players come with the game's data (a `vibelearn.peal-plays.v1` block next to the peal): a careful one, an
// imperfect one and one who calls everything wrong, each as [stop, station, actions] played through the real rules
const plays = [];
for (const f of readdirSync(resolve(root, 'src/worlds')).filter(f => f.endsWith('.js'))) for (const v of Object.values(await import(src('worlds/' + f)))) if (v?.schema === 'vibelearn.peal-plays.v1') plays.push(v);
if (!plays.length) { say(false, 'no peal-plays data: the reach on the main path is unproven'); process.exit(1); }
const { careful, imperfect, wrong } = plays[0];
const mustReach = plays[0].mustReach ?? {};
// 1, 2: data
const { issues, by } = pealIssues(P, Object.fromEntries([...Object.entries(byStation), ...[...rules.values()].map(r => [r.id, r])]), { stops, mustReach });
say(!issues.length, issues.length ? `data: ${issues.join('; ')}` : `data holds: ${P.steps.length} steps rise, ${P.sources.length} sources each judged right by their rules, nothing gates on it`);
console.log(`      the most any player can have: ${by.slice(1).map((n, k) => `stop ${k + 1}: ${n} (${P.text.en.words[P.steps[stepAt(P, n)]?.id] ?? '-'})`).join(', ')}`);

// play the main path through the real rules: a script of actions per station, fed to a peal
const run = (scripts, label) => {
  const rungs = [], seen = []; const peal = createPeal(P, { step: (k) => rungs.push(k), soft: () => {} });
  const before = JSON.stringify(globalThis.__vlLearning ?? null);
  let lo = 0, fell = false; const atStop = {};
  for (const [stop, station, actions] of scripts) {
    const spec = byStation[station] ?? [...rules.values()].find(r => r.id === station); if (!spec) { say(false, `${label}: no rules for ${station}`); return null; }
    const eng = new GameRulesEngine(spec); let state = eng.initialState();
    for (const a of actions) {
      let t; try { t = eng.apply(state, a); } catch (e) { say(false, `${label}: ${station} refused "${a}" (${e.message})`); return null; }
      peal.observe({ station, action: a, before: state, events: t.events.map(e => e.id) }); state = t.state;
      for (let k = 0; k < 40; k++) peal.tick(.25);   // the outcome plays
      if (peal.points < lo) fell = true; lo = peal.points;
    }
    atStop[stop] = peal.points;
  }
  seen.push(JSON.stringify(globalThis.__vlLearning ?? null) === before);
  return { peal, rungs, fell, atStop, quiet: seen.every(Boolean) };
};
const words = n => P.text.en.words[P.steps[stepAt(P, n)]?.id] ?? 'nothing';
const c = run(careful, 'careful');
if (c) {
  console.log(`      careful player: ${Object.entries(c.atStop).map(([s, n]) => `stop ${s}: ${n} (${words(n)})`).join(', ')}`);
  for (const [id, stop] of Object.entries(mustReach)) say(stepAt(P, c.atStop[stop] ?? 0) >= P.steps.findIndex(s => s.id === id), `a careful player reaches "${P.text.en.words[id]}" by stop ${stop} (${c.atStop[stop]} points, ${words(c.atStop[stop] ?? 0)})`);
  const topAt = P.steps[P.steps.length - 1].at, before = c.atStop[stops - 1] ?? 0;
  say(c.atStop[stops] >= topAt && before < topAt, `the top (${words(1e9)}) only at the last stop: ${before} after stop ${stops - 1}, ${c.atStop[stops]} after stop ${stops}`);
  say(c.rungs.every((k, j) => !j || k > c.rungs[j - 1]), `each step rings once, rising (${c.rungs.map(k => P.steps[k].id).join(' → ')})`);
  const missing = P.steps.map((_, k) => k).filter(k => k > Math.max(...c.rungs, -1));
  say(!missing.length, missing.length ? `steps not reached on the main path: ${missing.map(k => P.steps[k].id).join(', ')}` : 'every step is reached on the main path');
  say(c.quiet, 'scoring wrote nothing to the learning record');
}
const m = run(imperfect, 'imperfect');
if (m) console.log(`      imperfect player: ${Object.entries(m.atStop).map(([s, n]) => `stop ${s}: ${n} (${words(n)})`).join(', ')}`);
const w = run(wrong, 'wrong');
if (w) say(w.peal.points === 0 && !w.fell, `wrong calls and wrong casts hold it: ${w.peal.points} points after every wrong call of the main path`);
for (const r of [c, m, w]) if (r?.fell) say(false, 'the rank fell');
if (c && m && w && ![c, m, w].some(r => r.fell)) say(true, 'it never falls (three players, every cast)');
// a repeat of the same read is not a second read; a wrong call between two right ones changes nothing (on the first
// source that keys its states and has a double)
{
  const src0 = P.sources.find(x => x.keyBy && x.double?.length);
  if (src0) {
    const peal = createPeal(P, { step: () => {}, soft: () => {} }), st = src0.station, d = src0.decision, dbl = src0.double[0];
    const settle = (rules.get(byStation[st]?.id) ? JSON.stringify(byStation[st].actions) : '').match(new RegExp('"(' + src0.settle.replace(/^\^/, '').replace(/\$$/, '') + '[^"]*)"'))?.[1] ?? 'x';
    const k1 = Object.fromEntries(src0.keyBy.fields.slice(0, 2).map((f, j) => [f, 'a' + j])), k2 = { [src0.keyBy.fields[0]]: 'b' };
    const act = (events, before = k1) => { peal.observe({ station: st, action: 'x', before, events }); for (let k = 0; k < 20; k++) peal.tick(.25); };
    act([`decide:${d}:right:${dbl}`]); act([settle]); const one = peal.points;
    act([`decide:${d}:wrong:other`]); act([settle]); const two = peal.points;
    act([`decide:${d}:right:${dbl}`]); act([settle]); const three = peal.points;
    act([`decide:${d}:right:${dbl}`], k2); if (src0.drop?.length) act([src0.drop[0]], k2); act([settle], k2); const four = peal.points;
    const want = Math.min(src0.cap, 2 * src0.points);
    say(one === want && two === want && three === want && (!src0.drop?.length || four === want), `${st}: a call that was not the favourite counts double (${one}); a wrong call holds (${two}); the same state again adds nothing (${three}); a call taken back by changing the state adds nothing (${four})`);
  }
}
console.log(fails ? `${fails} failures` : '0 failures');
R.write(null);
process.exit(fails ? 1 : 0);
