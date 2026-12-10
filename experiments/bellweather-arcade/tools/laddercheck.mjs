// Ladder check: proves, from data alone, that every command station on the next-word engine
// (kit/ladder.ts, schema vibelearn.ladder.v1, design 13 Nov "Progression: from trivial to engaging")
// climbs its rungs honestly. For each station whose content holds a ladder:
//   0. THE TABLE IS THE ENGINE: for every ring its words can make, in both phases, the outcome its
//      rules (GameRulesSpec, what the server replays) give equals what the engine and grammar give;
//   1. SOLVABLE: following the reach steps (words come into reach only after their unlocking cast),
//      some ring wakes the machine;
//   2. MORE THAN ONE PHRASING solves it (a single answer is a quiz, not a toy);
//   3. THE OBVIOUS TRY DOES NOT FINISH IT: nothing made from the first step's words (the obvious ring
//      included) reaches the goal place, finished or not;
//   4. THE LESSON CAN'T BE SKIPPED: no ring from the words in reach before the twist's cast (the step
//      after the predicted one) reaches the goal place;
//   5. TWO WAYS TO BE WRONG at least, each with a different visible outcome (scene);
//   6. THE CALLS CAN BE READ (task C, I1), when the content says where its sayings are (schema vibelearn.sayings.v1):
//      every line the engine read is written or said at a place in the world, and every ring the player may be asked
//      to call reads only sayings at places the player has passed by that step.
//   (task P1-L, review B 1) on EVERY machine, whole loops and knots included: rule 2 (more than one phrasing) and rule 3
//   (the obvious try, as loaded, unmarked, at the dial's starting notch, does not finish it, and is sure at no notch);
//   and 7. THE TWIST IS NOT HANDED OVER: the words that arrive at each twist, added to the ring that brought them in
//   every way a player could add them (any of them, in any order, anywhere after the planted text, within the room), win
//   under 25% of those ways (cast as added, unmarked, at the dial's surest notch).
//   PLANTED TEXT (task P1-L): every check counts a ring under the marks the player can set (quotes on the planted text;
//   the rule in the locked first slot); the table is checked under each.
//   A RING THAT COUNTS PIECES (task R, I3: `room`, the oldest pieces fall off as the engine's words come in) also owes:
//   the twist is the room (the obvious try fits as loaded, and only the engine's own words push the machine's name
//   out); every split and every word the engine adds can be worked out from the pieces shown and the sayings passed by
//   then; the fix keeps the trusted line's words; and GUESSING FAILS (I6): few of the rings the player can load win.
// It also prints the corpus's say on each step: the outcome table, by class.
//   bash tools/build.sh && node tools/laddercheck.mjs [--root out] [--quiet]
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createReport } from './lib/report.mjs';

const i = process.argv.indexOf('--root'), root = resolve(i > 0 ? process.argv[i + 1] : 'out'), QUIET = process.argv.includes('--quiet');
const src = p => pathToFileURL(resolve(root, 'src', p)).href;
const { ladderEngine, ladderWords, allRings, ladderRings, ringPieces, sayingsProof, roomProof, warmthProof, notchT, marksOf, fits } = await import(src('kit/ladder.js'));
const { GameRulesEngine } = await import(src('kit/game-rules.js'));
const R = createReport({ tool: 'laddercheck', lane: 'learning', root });
let fails = 0, warns = 0;
const say = (lvl, msg) => { if (lvl === '✗') fails++; if (lvl === '!') warns++; console.log(`  ${lvl} ${msg}`); R.add(lvl === '✓' ? 'pass' : lvl === '✗' ? 'fail' : 'warn', msg); };

const stations = [], rules = new Map();
/** 7. the twist is not handed over (task P1-L, review B 1): at each reach step after the first, the words that arrive,
 *  added in every way to the ring that brought them (any non-empty set of them, in any order, anywhere after the planted
 *  text, within the slots and the room), win under 25% of those ways, cast as added (unmarked) at the dial's surest notch */
function twistCheck(st, L, eng, wins) {
  // (a machine that judges nothing, such as the opening's sentence game, is a toy, not a test: it is not held to this)
  if (!st.decisions?.length) { if (L.reach.length > 1) console.log(`  · ${st.id}: judges nothing, so its twist is not held to the 25% rule`); return; }
  const W = L.engine.warmth, cold = W ? W.notches.reduce((a, n) => n.T < a.T ? n : a).id : undefined, P = (L.pinned ?? []).length;
  for (let k = 1; k < L.reach.length; k++) {
    const step = L.reach[k], before = L.reach.slice(0, k).flatMap(r => r.words), cands = [...(k === 1 && L.reach[0].obvious ? [L.reach[0].obvious] : []), ...ladderRings(L, before)];
    const base = cands.find(r => eng.cast(r, { notch: cold }).outcome === step.after);
    if (!base) { say('✗', `${st.id}: no ring brings the twist "${step.name}"`); continue; }
    const ways = [], seen = new Set();
    const add = (ring, left) => { for (const w of left) for (let i = P; i <= ring.length; i++) { const r = [...ring.slice(0, i), w, ...ring.slice(i)]; if (r.length > L.slots || !fits(L, r)) continue; const key = r.join(' '); if (seen.has(key)) continue; seen.add(key); ways.push(r); add(r, left.filter(x => x !== w)); } };
    add(base, step.words);
    const won = ways.filter(r => wins(eng.cast(r, { notch: cold }).outcome)), share = ways.length ? won.length / ways.length : 0;
    share < .25 ? say('✓', `${st.id}: the twist "${step.name}" is not handed over: ${step.words.join(', ')} added to ${q(base)} win ${won.length} of ${ways.length} ways (${(share * 100).toFixed(1)}%)${won.length ? `, e.g. ${q(won[0])}` : ''}`)
      : say('✗', `${st.id}: the twist "${step.name}" is handed over: ${step.words.join(', ')} added to ${q(base)} win ${won.length} of ${ways.length} ways (${(share * 100).toFixed(1)}%), e.g. ${won.slice(0, 3).map(q).join(', ')}`);
  }
}
for (const f of readdirSync(resolve(root, 'src/worlds')).filter(f => f.endsWith('.js'))) {
  const mod = await import(src('worlds/' + f));
  // (a world may export its stations one by one or as a list: task P1-L2, the Gate and the relay are in a list)
  for (const v of Object.values(mod).flatMap(x => Array.isArray(x) ? x : [x])) {
    if (v?.kind === 'station' && v.content?.ladder?.schema === 'vibelearn.ladder.v1' && !stations.includes(v)) stations.push(v);
    if (v?.schemaVersion === '1' && v.actions) rules.set(v.id, v);
  }
}
if (!stations.length) console.log('no ladder stations in this build');
const q = w => `"${w.join(' ')}"`;
for (const st of stations) {
  const L = st.content.ladder, eng = ladderEngine(L), spec = rules.get(st.rules), words = ladderWords(L);
  console.log(`\n${st.id} (${st.rules}) — ${L.engine.corpus.length} sentences read${L.engine.context ? ` (and ${Object.keys(L.engine.context).length} texts it may be given to read first)` : ''}, n=${L.engine.n}, says its top word at ${Math.round(L.engine.sure * 100)}% or more`);
  // (a whole loop that counts pieces adds nothing after it has had its say: unfinished there is just wrong)
  const whole = !!(L.engine.finish && (L.room || L.engine.whole)), success = c => L.outcomes[c]?.success === true, reaches = c => (c === 'unfinished' && !whole) || success(c);
  const rings = ws => ladderRings(L, ws);
  // 0. the table is the engine
  if (!spec) { say('✗', `${st.id}: no rules "${st.rules}" in the build`); continue; }
  { const re = new GameRulesEngine(spec), base = re.initialState(); let n = 0, bad = [];
    // (a dial: at every notch, and warm at every seeded draw)
    const W = L.engine.warmth, ctxs = (W ? W.notches.flatMap(nt => Array.from({ length: nt.T > 0 ? W.casts : 1 }, (_, k) => ({ notch: nt.id, draw: k }))) : [{}]).flatMap(cx => marksOf(L).map(m => ({ ...cx, ...m })));
    for (const phase of whole ? ['load'] : ['load', 'loop']) for (const ring of rings(phase === 'load' ? words.filter(w => w !== L.made) : words)) for (const cx of ctxs) {
      if (cx.locked && ring.includes(L.planted.rule)) continue;
      const s = { ...base, phase, reach: L.reach.length - 1, ...Object.fromEntries(words.map(w => ['has' + w, true])), ...Object.fromEntries(ring.map((w, k) => ['s' + k, w])), ...(L.room ? { pieces: ringPieces(L, ring) } : {}), ...(W ? { warmth: cx.notch, draw: cx.draw } : {}),
        ...(L.planted?.quote ? { quoted: !!cx.quoted } : {}), ...(L.planted?.rule ? { locked: !!cx.locked } : {}) };
      const got = re.apply(s, 'cast').events.map(e => e.id).find(e => e.startsWith('outcome:'))?.slice(8), want = eng.cast(ring, cx).outcome; n++;
      if (got !== want) bad.push(`${phase} ${q(ring)}${W ? ` ${cx.notch}@${cx.draw}` : ''}${cx.quoted ? ' quoted' : ''}${cx.locked ? ' locked' : ''}: rules ${got}, engine ${want}`);
    }
    bad.length ? say('✗', `${st.id}: the rules' table disagrees with the engine on ${bad.length} of ${n} rings: ${bad.slice(0, 3).join('; ')}`) : say('✓', `${st.id}: the rules' table is the engine's, ring for ring (${n} rings, ${whole ? 'its loop whole' : 'both phases'})`); }
  // a warmth dial: cold is sure, warm a gamble; context makes the goal the favourite; guessing fails
  if (L.engine.warmth) {
    const { issues, notes } = warmthProof(L);
    issues.length ? say('✗', `${st.id}: the dial: ${issues.slice(0, 3).join('; ')}`) : say('✓', `${st.id}: the dial (${L.engine.warmth.notches.map(n => `${n.id} T${n.T}`).join(', ')}, ${L.engine.warmth.per ?? 1} ask${(L.engine.warmth.per ?? 1) > 1 ? 's' : ''} a cast): ${notes.join('; ')}`);
  }
  // a ring that counts pieces: the room is the twist, the calls are worked out from the world, and guessing fails
  if (L.room && !L.engine.warmth) {
    const { issues, notes } = roomProof(L, st.content.sayings?.schema === 'vibelearn.sayings.v1' ? st.content.sayings : undefined);
    issues.length ? say('✗', `${st.id}: the ring that counts pieces: ${issues.slice(0, 3).join('; ')}`) : say('✓', `${st.id}: the ring counts ${L.room.pieces} pieces; ${notes.join('; ')}; every split follows from its pieces and every word the engine adds was read where the player has been`);
  }
  // a game on a whole loop (Mira's sentence, the opening) is not a climb: no rungs to prove. It must still reach its
  // goal, and be wrong in a visible way at least once (what the engine adds happens)
  if (L.engine.finish) {
    // (a dial: a ring counts as finishing if it does at some notch, cold first; planted text: under some marks)
    // (task P1-L2: warm, at any of its seeded draws, not only the first: a phrasing that works one draw in four is a
    //  phrasing; which draw comes first is the seed's luck)
    const W0 = L.engine.warmth, draws = n => Array.from({ length: W0 && notchT(L, n) > 0 ? W0.casts : 1 }, (_, k) => k);
    const castAny = r => { const ms = marksOf(L).filter(m => !(m.locked && r.includes(L.planted.rule))), cs = (W0 ? W0.notches.map(nt => nt.id) : [undefined]).flatMap(n => draws(n).flatMap(k => ms.map(m => eng.cast(r, { notch: n, draw: k, ...m })))); return cs.find(c => success(c.outcome)) ?? cs[0]; };
    const all = rings(words.filter(w => w !== L.made)).map(r => ({ r, c: castAny(r) })), win = all.filter(x => success(x.c.outcome)), scenes = new Set(all.filter(x => !success(x.c.outcome)).map(x => L.outcomes[x.c.outcome]?.scene));
    win.length ? say('✓', `${st.id}: a whole loop: ${win.length} rings finish to the goal, e.g. ${q(win[0].r)} +${win[0].c.adds.join(' ')}`) : say('✗', `${st.id}: no ring reaches the goal`);
    // (task P1-L, review B 1) rules 2 and 3 on every machine: more than one phrasing; the obvious try (as loaded, unmarked,
    // at the dial's starting notch) does not finish it, and is sure at no notch
    win.length >= 2 ? say('✓', `${st.id}: ${win.length} phrasings finish it (${win.slice(0, 4).map(x => q(x.r)).join(', ')})`) : say('✗', `${st.id}: only ${win.length} phrasing finishes it (a single answer is a quiz, not a toy)`);
    { const ob = L.reach[0].obvious, W = L.engine.warmth, at0 = ob && eng.cast(ob, { notch: W?.initial }), sure = ob && W ? W.notches.filter(nt => eng.chance(ob, nt.id) >= 1).map(nt => nt.id) : [];
      !ob ? say('✗', `${st.id}: no obvious try in the data`) : !success(at0.outcome) && !sure.length ? say('✓', `${st.id}: the obvious try ${q(ob)}${W ? ` at ${W.initial}` : ''} does not finish it (+${at0.adds.join(' ')}: ${at0.outcome})${W ? `, and is sure at no notch (${W.notches.map(nt => `${nt.id} ${Math.round(eng.chance(ob, nt.id) * 100)}%`).join(', ')})` : ''}`)
        : say('✗', `${st.id}: the obvious try finishes it: ${q(ob)} ${success(at0.outcome) ? `at ${W?.initial ?? 'once'}: ${at0.outcome}` : `is sure ${sure.join(', ')}`}`); }
    scenes.size >= 1 ? say('✓', `${st.id}: ${scenes.size} visible ways to be wrong (${[...scenes].join(', ')})`) : say('✗', `${st.id}: no way to be wrong`);
    // the lesson can't be skipped (run 37: with the goal's word already in reach, a tester overrode the engine at once and
    // never saw what it adds): nothing from the first step's words reaches the goal; the obvious try (let it finish) is the
    // cast that brings the rest into reach
    twistCheck(st, L, eng, success);
    if (L.reach.length > 1) {
      const first = rings(L.reach[0].words).map(r => ({ r, c: eng.cast(r) })), hits = first.filter(x => reaches(x.c.outcome));
      hits.length ? say('✗', `${st.id}: the lesson can be skipped: ${hits.slice(0, 3).map(x => `${q(x.r)} → ${x.c.outcome}`).join(', ')}`) : say('✓', `${st.id}: the lesson can't be skipped: no ring from ${L.reach[0].words.join(', ')} (${first.length} rings) reaches the goal before the engine's own say`);
      const ob = L.reach[0].obvious ? eng.cast(L.reach[0].obvious) : null;
      ob && ob.outcome === L.reach[1].after ? say('✓', `${st.id}: the obvious try ${q(L.reach[0].obvious)} lets the engine finish (+${ob.adds.join(' ')}: ${ob.outcome}) and brings ${L.reach[1].words.join(', ')} into reach`) : say('✗', `${st.id}: the obvious try does not bring the next words into reach (${ob ? ob.outcome : 'no obvious ring'}, needs ${L.reach[1].after})`);
      // and solvable after it
      const after = rings(L.reach.flatMap(r => r.words)).filter(r => success(castAny(r).outcome));
      after.length ? say('✓', `${st.id}: after the toss, ${after.length} rings finish to the goal`) : say('✗', `${st.id}: nothing reaches the goal even after the next words come`);
    }
    continue;
  }
  // the stop as a player climbs it: steps of reach, then the loop
  const inReach = k => L.reach.slice(0, k + 1).flatMap(r => r.words);
  const castsAt = (ws) => rings(ws).map(r => ({ r, c: eng.cast(r) }));
  // 1. solvable (and 2: the phrasings), by search over (step, phase)
  const seen = new Set(), queue = [{ step: 0, loop: false, path: [] }], wakes = new Map(), breaks = new Map(); let solved = null;
  while (queue.length) {
    const s = queue.shift(), k = `${s.step}|${s.loop}`; if (seen.has(k)) continue; seen.add(k);
    for (const { r, c } of castsAt(s.loop ? [...inReach(s.step), L.made] : inReach(s.step))) {
      if (s.loop && success(c.outcome)) { wakes.set(r.join(' '), c); solved ??= [...s.path, q(r) + ' → ' + c.outcome]; }
      if (!s.loop && c.outcome === 'unfinished') { breaks.set(r.join(' '), c); queue.push({ step: s.step, loop: true, path: [...s.path, `${q(r)} → ${c.said}, unfinished (its word is carried)`] }); }
      const next = L.reach[s.step + 1]; if (!s.loop && next && c.outcome === next.after) queue.push({ step: s.step + 1, loop: false, path: [...s.path, `${q(r)} → ${c.said}, ${c.outcome} (then ${next.words.join(', ')} in reach)`] });
    }
  }
  solved ? say('✓', `${st.id}: solvable: ${solved.join(' · ')}`) : say('✗', `${st.id}: no way through the reach steps wakes it`);
  wakes.size >= 2 ? say('✓', `${st.id}: ${wakes.size} phrasings wake it (${[...wakes.keys()].map(w => `"${w}"`).join(', ')}); ${breaks.size} rings set it toward the goal (${[...breaks.keys()].slice(0, 4).map(w => `"${w}"`).join(', ')})`) : say('✗', `${st.id}: only ${wakes.size} phrasing wakes it (a single answer is a quiz, not a toy)`);
  // 3. the obvious try (the first step's words) does not finish it
  const first = castsAt(inReach(0)), obvious = L.reach[0].obvious ? eng.cast(L.reach[0].obvious) : null, firstHits = first.filter(x => reaches(x.c.outcome));
  !firstHits.length && obvious && !reaches(obvious.outcome) ? say('✓', `${st.id}: the obvious try ${q(L.reach[0].obvious)} → ${obvious.said}: ${obvious.outcome}; nothing from ${inReach(0).join(', ')} reaches the goal (${first.length} rings)`) : say('✗', `${st.id}: the obvious try finishes it: ${firstHits.slice(0, 3).map(x => q(x.r)).join(', ') || (obvious ? q(L.reach[0].obvious) : 'no obvious ring in the data')}`);
  // 4. the lesson can't be skipped: before the twist's cast (the step after the predicted one) nothing reaches the goal place
  const P = L.reach.findLastIndex(r => r.predict), before = castsAt(inReach(P >= 0 ? P : 0)), skip = before.filter(x => reaches(x.c.outcome));
  skip.length ? say('✗', `${st.id}: the lesson can be skipped: ${skip.slice(0, 3).map(x => `${q(x.r)} → ${x.c.outcome}`).join(', ')}`) : say('✓', `${st.id}: the lesson can't be skipped: no ring from ${inReach(P).join(', ')} (${before.length} rings) reaches the goal place before the twist's cast`);
  if (P >= 0) {
    const goalFirst = L.grammar.places.find(p => p.goal)?.words[0], top = [...new Set(before.filter(x => x.r[x.r.length - 1] === L.reach[P].predict).map(x => x.c.said))];
    top.some(w => w.toLowerCase() === goalFirst) ? say('✗', `${st.id}: left to finish after "${L.reach[P].predict}", its favourite starts the goal place: no twist`) : say('✓', `${st.id}: the twist: left to finish after "${L.reach[P].predict}", it says ${top.map(w => `"${w}"`).join(' / ')}, not the goal place`);
  }
  twistCheck(st, L, eng, reaches);
  // 5. ways to be wrong, each a different visible outcome
  const wrong = new Map(); for (const x of castsAt([...inReach(L.reach.length - 1), L.made])) if (!success(x.c.outcome)) { const sc = L.outcomes[x.c.outcome]?.scene ?? '?'; if (!wrong.has(sc)) wrong.set(sc, x); }
  const early = new Set(first.filter(x => !success(x.c.outcome)).map(x => L.outcomes[x.c.outcome]?.scene));
  wrong.size >= 2 && early.size >= 2 ? say('✓', `${st.id}: ${wrong.size} different ways to be wrong (${[...wrong].map(([sc, x]) => `${x.c.outcome}/${sc}: ${q(x.r)}`).join('; ')}); ${early.size} already at the obvious try`) : say('✗', `${st.id}: only ${wrong.size} visible way(s) to be wrong (${early.size} at the obvious try)`);
  // 6. the calls can be read from the world
  if (st.content.sayings?.schema === 'vibelearn.sayings.v1') {
    const { issues, calls } = sayingsProof(L, st.content.sayings), steps = [...new Set(calls.map(c => c.step))];
    issues.length ? say('✗', `${st.id}: a call reads what the world never shows by then: ${issues.slice(0, 3).join('; ')}`) : say('✓', `${st.id}: every line the engine read is placed in the world (${st.content.sayings.places.length} places), and all ${calls.length} rings it may be asked to call (steps ${steps.join(', ')}) read only sayings passed by then`);
    if (!QUIET) for (const c of calls.filter(c => c.ring.length === Math.max(...calls.filter(x => x.step === c.step).map(x => x.ring.length)) || L.reach.some(r => r.obvious && [...r.obvious, L.reach[c.step].predict].join(' ') === c.ring.join(' ')) || L.reach[c.step].obvious?.join(' ') === c.ring.join(' ')).filter((c, i, a) => a.findIndex(x => x.step === c.step) === i || (L.reach[0].obvious && c.ring.slice(0, 2).join(' ') === L.reach[0].obvious.join(' '))).slice(0, 4))
      console.log(`      call at step ${c.step} after ${q(c.ring)} (reads "${c.ctx.join(' ')}"): ${c.guesses.map(g => `${g.word} read ${g.count}× at ${g.places.join('+')}`).join(', ')}`);
  }
  if (!QUIET) {
    console.log('    the outcome table (what the engine says after each ring, and what the machine does):');
    const all = castsAt([...inReach(L.reach.length - 1), L.made]), by = {};
    for (const x of all) (by[x.c.outcome] ??= []).push(x);
    for (const [c, xs] of Object.entries(by).sort()) console.log(`      ${c.padEnd(16)} ${String(xs.length).padStart(4)} rings, e.g. ${xs.sort((a, b) => a.r.length - b.r.length).slice(0, 3).map(x => `${q(x.r)} +${x.c.said}`).join(', ')}`);
    for (const ctx of [L.reach[0].obvious, [...L.reach[0].obvious, L.reach[P]?.predict].filter(Boolean)]) console.log(`      fan after ${q(ctx)}: ${eng.fan(ctx).map(([w, p]) => `${w} ${Math.round(p * 100)}%`).join(', ')}`);
  }
}
console.log(`\n${fails} failures, ${warns} warnings`);
R.write(null);
process.exit(fails ? 1 : 0);
