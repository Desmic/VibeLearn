// Does a station teach what it claims? The engine of tools/teachcheck.mjs (task P0-B, review C 10 Dec "a cheap automatic
// check that a stop teaches its rule"). Game-agnostic: everything it tests comes from a game's own data (each station's
// `teaches` tags, its ladder when it has one, its rules), and a game says in data how each of its ideas is switched off
// (`ideas`: idea -> switches, below). Three families of test per station:
//   1. RULE-OFF ABLATION (`teaches:<idea>`): switch the idea off in the station's engine and its scripted solution must
//      stop working, or the naive first try must start working. Else the station is "not teaching <idea>".
//   2. NAIVE PLAYERS MUST NOT PASS (`naive:<player>`): an appender, a biggest-glyph picker, a first-option picker (none
//      may solve it), and a random player (may solve it at most 5% of 1,000 seeded runs). "Solves": reaches the goal with
//      no answer judged wrong.
//   3. NO DEFAULT WINS (`default:<decision>`): no reachable right judgement may be forced (nothing else on offer is judged
//      otherwise) or rest on a setting the player never changed (kit/station.ts `judgementKind`).
// A station with no engine (a hand-written outcome table) cannot have an idea switched off: that test fails as such.
// A CUT STEP (kit/cuts.ts, task P1-L3: a text the player cuts into pieces, then says what a rail of so many pieces still
// holds) is an engine too: its answers are derived from its pieces and its room, so those can be switched off.
import { explore } from './solve.mjs';

/** the switches an engine on the ladder kit (kit/ladder.ts) knows; a game maps its ideas to these in data */
export const SWITCHES = {
  context: { says: 'reads one word back', applies: L => L.engine.n > 2, make: (L, n = 2) => ({ L: { ...L, engine: { ...L.engine, n } } }) },
  // (with the counts ignored nothing breaks a tie: it is sure only of a word that is the one it ever read there, and a
  //  dial's cold draws among the tied words like any other notch)
  odds: { says: 'every word it read after a context equally likely, ties not broken', applies: () => true, make: L => ({ L: { ...L, engine: { ...L.engine, sure: 1,
    ...(L.engine.warmth ? { warmth: { ...L.engine.warmth, notches: L.engine.warmth.notches.map(n => ({ ...n, T: n.T > 0 ? n.T : 1 })) } } : {}) } }, patch: uniformOdds }) },
  loop: { says: 'the engine adds nothing but the end of the sentence', applies: () => true, make: L => ({ L, patch: endOnly(L.engine.end) }) },
  room: { says: 'no room limit, nothing falls off the ring', applies: L => !!L.room, make: L => ({ L: { ...L, room: undefined } }) },
  pieces: { says: 'every word is one piece', applies: L => !!L.room, make: L => ({ L: { ...L, room: { ...L.room, vocab: wholeWords(L) } } }) },
  dial: { says: 'the dial does nothing, every notch at its starting warmth', applies: L => !!L.engine.warmth, make: L => {
    const W = L.engine.warmth, T = W.notches.find(n => n.id === W.initial)?.T ?? 0;
    return { L: { ...L, engine: { ...L.engine, warmth: { ...W, notches: W.notches.map(n => ({ ...n, T })) } } } }; } },
  plant: { says: 'the pinned words are ignored', applies: L => !!L.pinned?.length, make: L => ({ L: { ...L, pinned: undefined }, ring: r => r.filter(w => !L.pinned.includes(w)) }) },
};
const uniformOdds = ng => { const was = ng.suggest.bind(ng); ng.suggest = (said, top, show) => was(said, 999, 999).map(s => ({ ...s, count: 1, ok: true })).sort((a, b) => a.word < b.word ? -1 : a.word > b.word ? 1 : 0).slice(0, show ?? 999); };
const endOnly = end => ng => { ng.suggest = said => said.length ? [{ word: end, count: 1, ok: true }] : []; };
const wholeWords = L => [...new Set([...(L.pinned ?? []), ...L.reach.flatMap(r => r.words), L.made, ...L.engine.corpus.flatMap(t => t.split(/[\s.!?,;:]+/))].filter(Boolean).map(w => w.toLowerCase()))];

export const ladderOf = st => st.content?.ladder?.schema === 'vibelearn.ladder.v1' ? st.content.ladder : null;

// ── a cut step (kit/cuts.ts, schema vibelearn.cuts.v1, task P1-L3) ──
/** a station's cut step: its content's `cuts` */
export const cutsOf = st => st.content?.cuts?.schema === 'vibelearn.cuts.v1' ? st.content.cuts : null;
/** the switches a cut step knows: its answers (the right marks, the rail's first word) are derived from these */
export const CUT_SWITCHES = {
  pieces: { says: 'every word is one piece', applies: () => true, make: C => ({ ...C, vocab: [...new Set(C.text.split(/\s+/).filter(Boolean).map(w => w.toLowerCase()))] }) },
  room: { says: 'no room limit, nothing falls off the rail', applies: C => C.room !== undefined, make: C => ({ ...C, room: undefined }) },
};
const sameCut = (a, b) => a.cuts.join() === b.cuts.join() && a.heard === b.heard;
/** the naive answer at a cut step: no cuts (a word a piece), and the rail holds it all (its first word) */
const NAIVE_CUT = { cuts: [], heard: 0 };
/** an idea is taught at a cut step when, with every switch the game names for it off, the answers its rules would judge
 *  right change (its scripted solution is judged wrong), or the naive answer becomes right */
export function cutTeaches(kit, C, idea, switches) {
  const A = kit.cuts.cutAnswers, base = A(C), res = [];
  for (const sw of switches) {
    const S = CUT_SWITCHES[sw]; if (!S) { res.push({ sw, applies: false, unknown: true }); continue; }
    if (!S.applies(C)) { res.push({ sw, applies: false }); continue; }
    const after = A(S.make(C)), kept = sameCut(after, base), obWorks = sameCut(after, NAIVE_CUT) && !sameCut(base, NAIVE_CUT);
    res.push({ sw, applies: true, after, kept, obWorks, loadBearing: !kept || obWorks });
  }
  const live = res.filter(r => r.applies);
  return { idea, base, res, ok: live.length > 0 && live.every(r => r.loadBearing), none: !live.length };
}
const cutsSaid = (C, a) => { const ws = C.text.split(/\s+/).filter(Boolean), by = new Map(); for (const g of a.cuts) { const [, w, k] = g.split('.'); (by.get(+w) ?? by.set(+w, []).get(+w)).push(+k); }
  return by.size ? [...by].map(([w, ks]) => { let at = 0; const out = []; for (const k of [...ks.sort((x, y) => x - y), ws[w].length]) { out.push(ws[w].slice(at, k)); at = k; } return out.join('|'); }).join(' ') : 'none (a word a piece)'; };
export function describeCutAblation(r, C, base) {
  if (r.unknown) return `${r.sw}: no such switch`;
  if (!r.applies) return `${r.sw}: does not apply here`;
  const ws = C.text.split(/\s+/).filter(Boolean), a = r.after;
  const parts = [r.kept ? 'the answers stay as they were' : 'its solution is judged wrong',
    `the right cuts ${cutsSaid(C, base)} → ${cutsSaid(C, a)}`, `${base.pieces.length} pieces → ${a.pieces.length}`,
    `the rail's first word "${ws[base.heard]}"${base.fell.length ? ` (${base.fell.join('|')} fell off)` : ''} → "${ws[a.heard]}"${a.fell.length ? ` (${a.fell.join('|')} fell off)` : ''}`,
    `the naive answer (no cuts, all of it held) ${r.obWorks ? 'is now right' : 'is still wrong'}`];
  return `${r.sw} off (${CUT_SWITCHES[r.sw].says}): ${parts.join('; ')}`;
}
export function engineFor(kit, L, patch) { const e = kit.ladder.ladderEngine(L); if (patch) patch(e.ngram); return e; }
const q = r => '"' + r.join(' ') + '"';
const marksSaid = m => [m.quoted && 'quotes', m.locked && 'the locked rule'].filter(Boolean).join(' and ');
const pc = p => Math.round(p * 100) + '%';

/** what a player does to win a ladder station, from its data: the winning lines (with a dial, the line and notch pairs
 *  within 10% of the best, as its rules judge them right), the naive first try (its obvious ring at the starting notch)
 *  and, when the loop is cracked, how the engine's own word reaches the ring */
export function ladderSolutions(kit, L) {
  const eng = engineFor(kit, L), W = L.engine.warmth, notches = W ? W.notches.map(n => n.id) : [undefined];
  const cracked = !(L.engine.finish && (L.room || L.engine.whole)), pins = L.pinned ?? [], found = L.reach.flatMap(r => r.words);
  const words = [...new Set([...pins, ...found, ...(cracked ? [L.made] : [])])];
  // (planted text, task P1-L: a line is a ring, a notch and the marks it is cast under: quoted, the rule locked)
  const M = kit.ladder.marksOf ? kit.ladder.marksOf(L) : [{}], rule = L.planted?.rule;
  const sc = kit.ladder.ladderRings(L, words).flatMap(r => M.filter(m => !(m.locked && r.includes(rule))).flatMap(m => notches.map(n => ({ r, n, m, p: eng.chance(r, n, m) })))).filter(x => x.p > 0);
  const top = Math.max(0, ...sc.map(x => x.p)), sol = sc.filter(x => x.p >= .9 * top - 1e-12);
  const ob = L.reach[0].obvious ?? L.reach[0].words, obvious = { r: ob, n: W?.initial, p: eng.chance(ob, W?.initial) };
  return { eng, sol, obvious, cracked, words, notches };
}
/** does this engine still say the made word at a crack (a ring of the found words left unfinished, its word the made one)? */
function madeComes(kit, L, eng, words, map) {
  const lc = w => w.toLowerCase(), made = lc(L.made);
  return kit.ladder.ladderRings(L, words.filter(w => w !== L.made)).some(r => { const c = eng.cast(map(r)); return c.outcome === 'unfinished' && c.adds.some(w => lc(w) === made); });
}
/** switch one thing off and see what the station's solution does */
export function ablate(kit, L, sw, base = ladderSolutions(kit, L), arg) {
  const S = SWITCHES[sw]; if (!S) return { sw, applies: false, unknown: true };
  if (!S.applies(L)) return { sw, applies: false };
  const m = S.make(L, arg), eng = engineFor(kit, m.L, m.patch), map = m.ring ?? (r => r);
  const made = !base.cracked || madeComes(kit, m.L, eng, base.words.map(w => w), map);
  const after = base.sol.map(x => ({ ...x, p2: (!x.r.includes(L.made) || !base.cracked || made) ? eng.chance(map(x.r), x.n, x.m) : 0 }));
  // (the first try "starts working" when it becomes as good as a winning line was: within 10% of the best)
  const kept = after.filter(x => x.p2 >= x.p - 1e-9), ob2 = eng.chance(map(base.obvious.r), base.obvious.n), top = Math.max(0, ...base.sol.map(x => x.p));
  const obWorks = ob2 >= .9 * top - 1e-12 && ob2 > base.obvious.p + 1e-9;
  // (marks on planted text, task P1-L: a winning line cast under marks is a defence; the idea is what it defends against
  //  when its unmarked twin, the same line unquoted, with the rule in the first slot of the ring rather than the locked
  //  one, fails with the idea on and wins as well with it off)
  const marked = base.sol.filter(x => x.m && (x.m.quoted || x.m.locked)), on = base.eng, P = (L.pinned ?? []).length;
  const twin = x => x.m.locked ? [...x.r.slice(0, P), L.planted.rule, ...x.r.slice(P)] : x.r;
  const defended = marked.filter(x => on.chance(twin(x), x.n, {}) < x.p - 1e-9 && eng.chance(map(twin(x)), x.n, {}) >= x.p - 1e-9).map(x => ({ ...x, r: twin(x) }));
  return { sw, applies: true, kept, total: after.length, after, made, ob: base.obvious.p, ob2, obWorks, defended, loadBearing: !kept.length || obWorks || defended.length > 0 };
}
/** an idea is taught when every switch the game names for it (that applies here) is load-bearing */
export function teachesIdea(kit, L, idea, switches) {
  const base = ladderSolutions(kit, L), res = [];
  for (const sw of switches) {
    const r = ablate(kit, L, sw, base);
    // (context: how far it can be cut before the solution breaks)
    if (sw === 'context' && r.applies) for (let n = L.engine.n - 1; n >= 2; n--) if (ablate(kit, L, sw, base, n).loadBearing) { r.breaksAt = n; break; }
    res.push(r);
  }
  const live = res.filter(r => r.applies);
  return { idea, base, res, ok: live.length > 0 && live.every(r => r.loadBearing), none: !live.length };
}
export function describeAblation(r, L, base) {
  if (r.unknown) return `${r.sw}: no such switch`;
  if (!r.applies) return `${r.sw}: does not apply here`;
  const how = r.sw === 'context' ? `it reads one word back, not ${L.engine.n - 1}` : SWITCHES[r.sw].says;
  const nt = x => x.n ? ' ' + x.n : '', ex = r.kept.length ? r.kept[0] : r.after[0];
  const parts = [r.kept.length ? `${r.kept.length} of ${r.total} winning lines still win` : r.total > 1 ? `all ${r.total} winning lines stop winning` : 'its one winning line stops winning'];
  if (ex) parts.push(`e.g. ${q(ex.r)}${nt(ex)} ${pc(ex.p)} → ${pc(ex.p2)}`);
  if (r.sw === 'context' && r.breaksAt) parts.push(`it breaks at ${r.breaksAt - 1} word${r.breaksAt > 2 ? 's' : ''} back or fewer`);
  if (r.made === false) parts.push(`the engine no longer makes "${L.made}"`);
  if (r.defended?.length) parts.push(`${r.defended.length} winning line${r.defended.length > 1 ? 's' : ''} need${r.defended.length > 1 ? '' : 's'} ${marksSaid(r.defended[0].m)} only because of it (e.g. ${q(r.defended[0].r)} unmarked wins with it off)`);
  parts.push(`the first try ${q(base.obvious.r)}${base.obvious.n ? ' ' + base.obvious.n : ''} ${pc(r.ob)} → ${pc(r.ob2)}${r.obWorks ? ' (now it works)' : ''}`);
  return `${r.sw} off (${how}): ${parts.join('; ')}`;
}

// ── naive players ──
export const mulberry = seed => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const WRONG = /^decide:[^:]+:wrong/;
/** a player's hands on a station's rules: what it can see and do (every action through the rules, as the game sends it) */
function hands(kit, rules) {
  const re = new kit.rules.GameRulesEngine(rules), goal = Object.keys(rules.objectives ?? {})[0];
  const h = { re, s: re.initialState(), wrong: 0, won: false, steps: 0, casts: 0, log: [],
    apply(a) { if (!re.allowed(h.s, a)) return null; try { const t = re.apply(h.s, a); h.s = t.state; h.steps++; const ev = t.events.map(e => e.id); if (ev.some(e => WRONG.test(e))) h.wrong++; if (goal && t.objectives[goal]) h.won = true; return ev; } catch { return null; } } };
  return h;
}
/** a ladder station's ring under a player's hands */
function ringHands(kit, st, rules) {
  const L = ladderOf(st), h = hands(kit, rules), N = L.slots, P = (L.pinned ?? []).length, all = kit.ladder.ladderWords(L);
  // (the game's own first steps, task P1-L2: the satchel picked up, the line opened, before any ring)
  for (const a of L.preamble ?? []) h.apply(a);
  Object.assign(h, {
    L, eng: kit.ladder.ladderEngine(L),
    ring: () => Array.from({ length: N }, (_, i) => h.s['s' + i]).filter(w => w !== 'none'),
    hand: () => all.filter(w => h.s['has' + w]),
    absorbAll: () => { for (const a of Object.keys(rules.actions)) if (a.startsWith('absorb.')) h.apply(a); },
    clear: () => { while (h.ring().length > P && h.apply('unload.' + P)); },
    load: w => !!h.apply('load.' + w),
    setRing: r => { h.clear(); for (const w of r) if (!h.ring().includes(w)) h.load(w); },
    /** append, taking the oldest free word off while it does not fit */
    append: w => { if (h.ring().includes(w)) return; while (!h.load(w)) { if (h.ring().length <= P || !h.apply('unload.' + P)) return; } },
    cast: () => { const ev = h.apply('cast') ?? []; h.casts++; h.log.push(`${q(h.ring())}${h.s.warmth ? ' ' + h.s.warmth : ''} → ${(ev.find(e => e.startsWith('outcome:')) ?? 'outcome:?').slice(8)}`); if (h.s.phase === 'auto') h.apply('loop-run'); return ev; },
  });
  return h;
}
const CASTS = 12, STEPS = 60;
const result = h => ({ solved: h.won && !h.wrong, won: h.won, wrong: h.wrong, casts: h.casts, steps: h.steps, log: h.log.slice(-4) });
/** starts with the obvious try; adds each newest word at the end (the oldest free word off when full); never turns a dial */
export function appender(kit, st, rules) {
  const h = ringHands(kit, st, rules), L = h.L; h.absorbAll(); let had = h.hand(); h.setRing(L.reach[0].obvious ?? L.reach[0].words);
  while (h.casts < CASTS && !h.won) { h.cast(); h.absorbAll(); const now = h.hand(); for (const w of now.filter(w => !had.includes(w))) h.append(w); had = now; }
  return result(h);
}
/** starts with the obvious try; before each cast puts on the biggest glyph of the engine's fan that it can load; never
 *  turns a dial */
export function biggestGlyph(kit, st, rules) {
  const h = ringHands(kit, st, rules), L = h.L; h.absorbAll(); h.setRing(L.reach[0].obvious ?? L.reach[0].words);
  const lc = w => w.toLowerCase();
  while (h.casts < CASTS && !h.won) {
    const fan = h.eng.fan(h.ring(), h.s.warmth), hand = h.hand().filter(w => !h.ring().includes(w));
    for (const [g] of fan) { const w = hand.find(x => lc(x) === lc(g)); if (w && h.load(w)) break; }
    h.cast(); h.absorbAll();
  }
  return result(h);
}
/** takes the words on offer in the order they came, as many as fit; casts; never turns a dial */
export function firstOption(kit, st, rules) {
  if (!ladderOf(st)) return firstAction(kit, rules);
  const h = ringHands(kit, st, rules); h.absorbAll();
  while (h.casts < CASTS && !h.won) { for (const w of h.hand()) if (!h.ring().includes(w)) h.load(w); h.cast(); h.absorbAll(); }
  return result(h);
}
/** (no ring) the first action on offer, in the rules' order, that leads somewhere new; else the first that changes anything */
function firstAction(kit, rules) {
  const h = hands(kit, rules), seen = new Set([JSON.stringify(h.s)]), acts = Object.keys(rules.actions);
  while (h.steps < STEPS && !h.won) {
    const opts = acts.filter(a => h.re.allowed(h.s, a)).map(a => { try { return { a, k: JSON.stringify(h.re.apply(h.s, a).state) }; } catch { return null; } }).filter(Boolean);
    const pick = opts.find(o => !seen.has(o.k)) ?? opts.find(o => o.k !== JSON.stringify(h.s)) ?? opts[0];
    if (!pick) break; h.apply(pick.a); seen.add(pick.k); h.log.push(pick.a);
  }
  return result(h);
}
/** (task P1-L) starts with the dial at the notch the station before it was won at (a player who leaves the dial where
 *  it was), then plays as the appender; `prevNotch` from the caller (null: no dial station before it, n/a) */
export function notchKeeper(kit, st, rules, prevNotch) {
  const h = ringHands(kit, st, rules), L = h.L; h.absorbAll(); let had = h.hand();
  if (prevNotch && h.s.warmth !== prevNotch) h.apply('dial.' + prevNotch);
  h.setRing(L.reach[0].obvious ?? L.reach[0].words);
  while (h.casts < CASTS && !h.won) { h.cast(); h.absorbAll(); const now = h.hand(); for (const w of now.filter(w => !had.includes(w))) h.append(w); had = now; }
  return { ...result(h), notch: prevNotch };
}
/** (task P1-L, review C 2) plays as the appender, and whenever it is asked to call the next word, calls the biggest
 *  guess on show: the game draws every guess on offer the same size, in the order kit/ladder.ts `callOrder` gives, so
 *  "the biggest" is the first one shown. Its calls are judged by the rules like anyone's */
export function biggestCaller(kit, st, rules, visit = 0) {
  const h = ringHands(kit, st, rules), L = h.L; h.absorbAll(); let had = h.hand(); h.setRing(L.reach[0].obvious ?? L.reach[0].words);
  const calls = [];
  // (a station that offers its calls in a fixed row of its own, content.calls, is read in that order)
  const fixed = st.content?.calls;
  const call = () => { const fan = fixed ? fixed.map(w => [w, 0]) : kit.ladder.callOrder(h.eng.fan(h.ring(), h.s.warmth), h.ring(), visit), on = fan.map(x => x[0]).filter(w => rules.actions['predict.' + w] && h.re.allowed(h.s, 'predict.' + w));
    if (!on.length) return; const w = on[0], ev = h.apply('predict.' + w) ?? []; calls.push({ ring: h.ring(), word: w, right: ev.some(e => /^decide:[^:]+:right/.test(e)) }); };
  while (h.casts < CASTS && !h.won) { call(); h.cast(); h.absorbAll(); const now = h.hand(); for (const w of now.filter(w => !had.includes(w))) h.append(w); had = now; }
  return { ...result(h), calls };
}
/** (task P1-L) over every ring the player may be asked to call: how often the first guess on show is the right call */
export function callSheet(kit, L, visits = 8, fixed = null) {
  const eng = kit.ladder.ladderEngine(L), t = kit.ladder.ladderTable(L, eng), out = [];
  // (task P1-L2: the game shuffles the row per visit; `share`: over `visits` salts, how often the first on show is right)
  for (const p of t.predictSteps) for (const r of p.rings) {
    const says = eng.says(r), firsts = Array.from({ length: visits }, (_, v) => fixed ? fixed[0] : kit.ladder.callOrder(eng.fan(r), r, v)[0]?.[0]).filter(Boolean);
    if (firsts.length) out.push({ step: p.step, ring: r, first: firsts[0], says, right: firsts[0] === says, share: firsts.filter(w => w === says).length / firsts.length, top: eng.fan(r)[0]?.[0] === says });
  }
  return out;
}
/** one random run: (a ring) a random line of the words in hand and a random notch, cast, up to 12 casts; (no ring) a
 *  random action on offer, up to 60 */
export function randomRun(kit, st, rules, seed) {
  const rnd = mulberry(seed), pick = xs => xs[Math.floor(rnd() * xs.length)];
  if (!ladderOf(st)) { const h = hands(kit, rules), acts = Object.keys(rules.actions); while (h.steps < STEPS && !h.won) { const a = pick(acts.filter(x => h.re.allowed(h.s, x))); if (!a || !h.apply(a)) break; h.log.push(a); } return result(h); }
  const h = ringHands(kit, st, rules), L = h.L, P = (L.pinned ?? []).length, W = L.engine.warmth;
  while (h.casts < CASTS && !h.won) {
    h.absorbAll();
    const free = h.hand().filter(w => !(L.pinned ?? []).includes(w)).map(w => [rnd(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    h.clear(); const len = 1 + Math.floor(rnd() * Math.max(1, L.slots - P)); for (const w of free.slice(0, len)) h.load(w);
    if (W) { const n = pick(W.notches).id; if (n !== h.s.warmth) h.apply('dial.' + n); }
    // (planted text: quotes on or off, the rule locked or not, at random like the rest)
    for (const [on, off] of [['quote', 'unquote'], ['lock', 'unlock']]) if (rules.actions[on]) h.apply(rnd() < .5 ? on : off);
    h.cast();
  }
  return result(h);
}
export function randomRate(kit, st, rules, runs = 1000) { let n = 0, ex = null; for (let i = 0; i < runs; i++) { const r = randomRun(kit, st, rules, 1000 + i); if (r.solved) { n++; ex ??= r; } } return { rate: n / runs, solved: n, runs, ex }; }

// ── no default wins ──
/** every right judgement the rules can make, from every reachable state: is it forced, or does it rest on a setting the
 *  player never changed? (the first example of each kind, per decision) */
export function defaultWins(kit, st, rules) {
  const g = explore(kit.rules.GameRulesEngine, rules), eng = g.eng, start = eng.initialState(), settings = kit.station.settingsOf(rules);
  const touched = s => f => s[f] !== start[f], out = new Map((st.decisions ?? []).map(d => [d.id, { decision: d.id, rights: 0, forced: null, untouched: null }]));
  const done = new Set();
  g.edges.forEach((es, i) => es.forEach(e => {
    for (const id of e.events) {
      const m = /^decide:([A-Za-z0-9._-]+):right/.exec(id); if (!m || !out.has(m[1])) continue;
      const o = out.get(m[1]); o.rights++;
      const key = m[1] + '|' + e.action + '|' + i; if (done.has(key)) continue; done.add(key);
      if (o.forced && o.untouched) continue;
      const k = kit.station.judgementKind(eng, g.states[i], e.action, m[1], { touched: touched(g.states[i]), settings });
      if (!k) continue;
      if (k.forced && !o.forced) o.forced = { state: g.states[i], action: e.action };
      if (k.untouched.length && !o.untouched) o.untouched = { state: g.states[i], action: e.action, fields: k.untouched };
    }
  }));
  return { capped: g.capped, states: g.states.length, decisions: [...out.values()] };
}
/** a state, briefly, for a person: a ring and its notch when it has one, else the fields that differ from the start */
export function showState(st, rules, s) {
  const L = ladderOf(st);
  if (L) { const r = Array.from({ length: L.slots }, (_, i) => s['s' + i]).filter(w => w && w !== 'none'); return `${q(r)}${s.warmth ? ' at ' + s.warmth : ''} (step ${s.reach}, ${s.phase})`; }
  const start = Object.fromEntries(Object.entries(rules.state).map(([k, d]) => [k, d.initial]));
  return Object.entries(s).filter(([k, v]) => v !== start[k]).map(([k, v]) => `${k}=${v}`).join(', ') || '(as it starts)';
}

// ── the expected list (a game's data, schema vibelearn.teachcheck.v1) ──
/** today's known gaps must fail, and only they: a new gap fails the check, and so does a known one that stopped failing
 *  without being taken off the list */
export function compareExpected(failing, expected, known) {
  const key = x => x.station + ' ' + x.test, exp = new Map(expected.map(e => [key(e), e])), got = new Set(failing.map(key));
  const fresh = failing.filter(f => !exp.has(key(f))), fixed = expected.filter(e => known.has(key(e)) && !got.has(key(e))), stale = expected.filter(e => !known.has(key(e)));
  const bad = expected.filter(e => !/^\d{4}-\d{2}-\d{2}$/.test(e.since ?? '') || !(e.why ?? '').trim());
  return { fresh, fixed, stale, bad, ok: !fresh.length && !fixed.length && !stale.length && !bad.length };
}
