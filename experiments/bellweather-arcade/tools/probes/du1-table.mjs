// (task DU1) Prints the seal's made round on paper: the words he can have at the seal, every thing he can make of them, what each does to
// each tide, three players, and a count of all the ways through. No browser. Run in experiments/bellweather-arcade:
//   node --experimental-strip-types tools/probes/du1-table.mjs [--root ../../_scratch_review/jn1/game-a/out] [--out quality/du1/table.txt]
// The rules come from src/worlds/first-words-seal-contest.ts as it stands; the words and their cards from a BUILT copy (importing the word
// tables from source takes minutes). modsOf, isMod, isThing and the card are copied from src/city/play.ts (makePainted, makeCreature,
// readRow, makeRow: 23 December), by way of tools/probes/jn1-joins.mjs.
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(arg('root', '../../_scratch_review/jn1/game-a/out')), src = p => import(pathToFileURL(resolve(root, 'src', p)).href);
const S = await import('../../src/worlds/first-words-seal-contest.ts');
const [{ buildWordKind }, { spaceOf, readFree }, D, PL, PC, IN, JN, RR] = await Promise.all(['kit/word-kind.js', 'kit/utter.js', 'worlds/first-words-dream-words.js', 'worlds/first-words-play.js', 'worlds/first-words-pieces.js', 'worlds/first-words-inward.js', 'worlds/first-words-joins.js', 'city/joins/read-row.js'].map(src));
const spec = D.DREAM_WORDS, kinds = buildWordKind(spaceOf(spec.dream), PL.PLAY_KINDS, PL.PLAY_PROPS, PL.PLAY_KIND_PROPS), known = new Set(Object.keys(spec.lexicon));
const lines = [], say = (s = '') => lines.push(s), faults = [];
const wrap = (head, s, n = 12) => { const pad = ' '.repeat(n + 4); let l = '    ' + head.padEnd(n); for (const q of String(s).split(' ')) { if (l.length + q.length > 126) { say(l); l = pad; } l += (l.endsWith(' ') ? '' : ' ') + q; } say(l); };

// ── the play's few lines ──
const isMod = w => !!PL.PLAY_NUMBERS[w] || (!!spec.lexicon[w] && spec.lexicon[w].kind !== 'thing'), isThing = w => spec.lexicon[w]?.kind === 'thing';
function modsOf(words) { const m = { scale: 1, count: 1, glow: 0, float: false, long: words.includes('long'), tiny: false };
  for (const w of words) { const l = spec.lexicon[w]; if (PL.PLAY_NUMBERS[w]) m.count = Math.max(m.count, PL.PLAY_NUMBERS[w]); if (!l) continue;
    if (l.kind === 'size') { m.scale *= l.scale ?? 1; if (w === 'tiny' || (l.scale ?? 1) < .6) m.tiny = true; } else if (l.kind === 'number') m.count = Math.max(m.count, l.count ?? 1); else if (l.kind === 'glow') m.glow = Math.max(m.glow, l.glow ?? 1); else if (l.kind === 'float') m.float = true; }
  return m; }
function card(head, mods = []) {
  const m = modsOf(mods), alone = !head, r = alone ? readFree(spec, mods.join(' '), { known }) : isThing(head) ? readFree(spec, head, { known }) : null, name = r?.thing ?? head ?? mods.at(-1), t = r?.thing ? spec.things[r.thing] : null;
  let kind = (t ? (t.archetype === 'carry' ? PL.PLAY_MOVES_KIND[t.moves ?? 'roll'] : PL.PLAY_ARCHETYPE_KIND[t.archetype]) : null) ?? kinds.kindOf(name).kind;
  if (m.float && kind !== 'flies') kind = 'floats';
  const props = { ...kinds.propsOf(name, kind) }; if (t?.archetype === 'carry') props.carries = 1; if (t?.archetype === 'span') props.spans = 1;
  if (m.glow || (r?.glow ?? 0) > 0) props.lights = Math.max(props.lights ?? 0, .6); if (t && m.tiny) props.weight = Math.min(props.weight, .2);
  return { word: name, kind, painted: !!t, props, facts: { count: Math.max(1, r?.count ?? 1, m.count), long: m.long ? 1 : 0, tiny: m.tiny ? 1 : 0, big: Math.max(r?.scale ?? 1, m.scale) > 2 ? 1 : 0 } };
}
/** what the tide brings back */
const back = B => { const c = card(B.word); c.facts.count = B.count; return c; };
/** a row of the wheel as the play reads it today: the last thing is the body, the earlier ones lend what they are (at least .5, at .85, never weight) */
function row(ws) { const mods = ws.filter(w => isMod(w) && !isThing(w)), ths = ws.filter(w => !mods.includes(w)), c = card(ths.at(-1), mods);
  for (const w of ths.slice(0, -1)) for (const [k, x] of Object.entries(kinds.propsOf(w, kinds.kindOf(w).kind))) if (x >= .5 && k !== 'weight') c.props[k] = Math.max(c.props[k] ?? 0, x * .85);
  return c; }
const KEYS = ['weight', 'flies', 'floats', 'carries', 'alive', 'grows', 'sticks', 'spans', 'tall', 'lights', 'rings'];
const tell = c => KEYS.filter(k => (c.props[k] ?? 0) >= .3).map(k => `${k} ${c.props[k].toFixed(2).replace(/^0/, '')}`).join(', ') + (c.facts.count > 1 ? `; ${c.facts.count} of them` : '') + (c.facts.long ? '; long' : '') + (c.facts.tiny ? '; tiny' : '');

// ── the words ──
const POOL = IN.INWARD.sources.filter(s => s.word).map(s => s.word), FOUND = [...new Set(PL.PLAY_SOURCES.filter(s => s.kind !== 'voice').flatMap(s => s.words))], DOOR = IN.SEAL.sources.filter(s => s.word).map(s => s.word), KITE = PL.PLAY_PAGE.pageWord, PICS = PC.PIECE_PICTURES.map(p => p.word), VOICE = [...new Set(PL.PLAY_SOURCES.filter(s => s.kind === 'voice').flatMap(s => s.words))];
const floor = [KITE, ...POOL], all = [...new Set([...floor, ...FOUND, ...DOOR])];
const high = 2.1 + S.TIDE.over, TIDES = [['low', S.TIDE.low], ['high', high], ['pull', 0]];   // (the high one as it comes after a plain kite)
const mark = v => v.won ? 'HOME EMPTY' : v.rule.him ? 'takes it' : v.rule.it ? 'takes him' : 'takes both';

say('THE SEAL\'S MADE ROUND, ON PAPER (task DU1). Nothing here has been seen in the game.');
say(`words and cards: ${root.replace(/\\/g, '/')}   rules: src/worlds/first-words-seal-contest.ts   ${new Date().toISOString().slice(0, 16)}Z`);
say(); wrap('rule', 'The tide comes, and goes home. If it goes home with nothing (he is still there, and so is what he made) a band goes out. Two bands, then the duel\'s last exchange.');
wrap('tides', `low: a sheet ${S.TIDE.low} m deep, always first. high: a wave ${S.TIDE.over} m over whatever beat it last (after a plain kite ${high.toFixed(1)} m). pull: bare stone, everything slides to the seal; comes when he rode the last one.`);
say(); say('=== 1. WORDS HE CAN HAVE AT THE SEAL ===');
wrap('always', `${KITE} (Mira's page)`); wrap('the pool', `${POOL.join(', ')} (each if touched; the lock that wants "home" needs the boat's line: "${IN.INWARD.sources.find(s => s.id === 'boat').lines[0]}")`);
wrap('if found', FOUND.join(', ')); wrap('at the seal', DOOR.join(', ')); wrap('gone by then', `${VOICE.join(', ')} (heard from the gardener: gone after four more words, unless met)`);
wrap('on the wheel', `pictures kept through the loss: ${PICS.join(', ')} (each if she looked at it)`); wrap('fallen', 'any other word at all: it falls as letter blocks');
{ const homes = IN.INWARD.sources.filter(s => s.lines.some(l => /\bhome\b/i.test(l))).map(s => s.id); wrap('checked', `"home" is said only by: ${homes.join(', ')}`); if (homes.join() !== 'boat') faults.push('another source says home: the boat is no longer certain'); }

const show = (label, c) => { say(); say(`  ${label.toUpperCase()}${c.word !== label ? `  (makes: ${c.word})` : ''}   ${tell(c)}`); for (const [t, h] of TIDES) { const v = S.judge(t, c, h); wrap(t, `${mark(v)} [${v.rule.how}${v.topped ? ', topped' : ''}] ${v.rule.seen} Why: ${v.rule.why}. ${v.rule.again ? `Again: ${v.rule.again} ` : ''}Face: "${v.wrote}"`, 6); } };
const singles = all.map(w => [w, isMod(w) && !isThing(w) ? card(null, [w]) : card(w)]);
say(); say('=== 2. ONE WORD ==='); say('    ' + 'word'.padEnd(12) + TIDES.map(([t]) => t.padEnd(24)).join(''));
const brief = c => TIDES.map(([t, h]) => { const v = S.judge(t, c, h); return `${mark(v)} (${v.rule.how})`.padEnd(24); }).join('');
for (const [w, c] of singles) say('    ' + w.padEnd(12) + brief(c));
say(); say('  ("many" and "tiny" alone act on the last thing he made; with nothing made, he makes the guess above.)');
for (const [w, c] of singles) show(w, c);
say(); say('=== 3. WHAT THE TIDE BRINGS BACK AS ANOTHER WORD ==='); for (const [a, B] of Object.entries(S.TIDE.turns)) { const b = B.word, c = back(B); show(b, c); wrap('was', a, 6); if ([...a].sort().join() !== [...b].sort().join()) faults.push(`${a} does not spell ${b}`); }
say(); say('=== 4. A CHANGING WORD AND A THING ===');
const mods = all.filter(w => isMod(w) && !isThing(w)), things = all.filter(w => !mods.includes(w));
for (const m of mods) for (const t of things) { const c = card(t, [m]), a = card(t); const x = brief(c), y = brief(a); say('    ' + `${m} ${t}`.padEnd(14) + x + (x === y ? '' : '  <- changed')); }
say(); say('=== 5. TWO THINGS IN A ROW ON THE WHEEL, from the floor (the first lends the last what it is) ==='); const fthings = floor.filter(w => !isMod(w) || isThing(w)); for (const a of fthings) for (const b of fthings) if (a !== b) say('    ' + `${a} + ${b}`.padEnd(16) + brief(row([a, b])));
say(); say('    pictures alone:'); for (const w of PICS) say('    ' + w.padEnd(16) + brief(card(w)));
say(); say('=== 6. JN1\'S TEN, for later (the first round is judged with single things) ==='); { const rd = RR.rowReader(JN.JOIN_TABLE_FIRST, { spec, known, kinds, archetypeKind: PL.PLAY_ARCHETYPE_KIND, movesKind: PL.PLAY_MOVES_KIND, isMod, isThing, isAct: w => !!PL.PLAY_ACTS[w] });
  say('    (asked as JN1 has every place ask: with what its deed leaves it, and what its pieces have between them)');
  for (const j of JN.JOIN_TABLE_FIRST.joins) { const r = rd.read(j.row.map(w => ({ word: w, kind: 'word' }))), f = { count: 1, ...r.facts, ...r.after.facts }; say('    ' + j.row.join(' + ').padEnd(16) + brief({ word: j.called, props: RR.asked(r, f), facts: f }) + '  ' + j.called); } }
say(); say('=== 7. A FALLEN WORD ==='); for (const w of ['on', 'bridge']) for (const on of [true, false]) for (const [t] of TIDES) { const v = S.judgeLetters(t, w, on); wrap(`${w}, ${on ? 'on it' : 'beside'}`, `${t}: ${mark(v)}. ${v.rule.seen} Face: "${v.wrote}"`, 16); }

// ── the round, played ──
const cardOf = w => { const ws = w.split(' '), m = ws.filter(x => isMod(x) && !isThing(x)), h = ws.filter(x => !m.includes(x)).at(-1); return card(h ?? null, m); };
const start = () => ({ home: [], tide: S.TIDE.first, height: S.TIDE.low, bands: 0, stand: [] });
/** one making: what stands on the paving afterwards, and the tide that follows. (`fresh`: judged with what already stands there) */
function turn(st, w) {
  const letters = w.startsWith('*'), c = letters ? null : cardOf(w), stand = [...st.home, ...st.stand, ...(c ? [c] : [])];
  const got = letters ? { c: { word: w.slice(1) }, v: S.judgeLetters(st.tide, w.slice(1), true) } : S.judgeAll(st.tide, stand, st.height), v = got.v;
  let left = stand.filter(x => S.judge(st.tide, x, st.height).rule.it).map(x => S.judge(st.tide, x, st.height).rule.leaves === 'grown' ? { ...x, facts: { ...x.facts, grown: 1 } } : x); if (left.length > 3) left = left.slice(-3);
  const n = v.won ? S.nextTide(v.rule) : { tide: st.tide, height: st.height }; return { got, st: { ...n, bands: st.bands + (v.won ? 1 : 0), stand: left, home: !v.won && c && !S.judge(st.tide, c, st.height).rule.it && S.TIDE.turns[c.word] ? [back(S.TIDE.turns[c.word])] : [] } };
}
say(); say('=== 8. THREE PLAYERS ===');
const PLAYS = [['only the kite and the pool: kite first', ['kite', 'kite', 'boat']], ['only the kite and the pool: boat first', ['boat', 'boat', 'lily']], ['everything found', ['bell', 'many bird']], ['the wrong thing twice', ['reed', 'frog', 'lily', 'kite', 'lily']], ['a word he has not got, standing on it', ['*bridge', 'boat']], ['a star, and another star', ['star', 'star', 'boat']]];
for (const [who, ws] of PLAYS) { let st = start(); say(); say(`  ${who}`); for (const w of ws) { if (st.bands >= S.TIDE.bands) break; const before = st, r = turn(st, w); wrap(`${before.tide}${before.tide === 'high' ? ' ' + before.height.toFixed(1) : ''}`, `makes ${w.replace('*', 'letters: ')}. ${mark(r.got.v)}${r.got.c.word !== w.replace('*', '').split(' ').at(-1) ? ` (saved by the ${r.got.c.word})` : ''}. ${r.got.v.rule.seen} Face: "${r.got.v.wrote}"`, 10); st = r.st; } const ok = st.bands >= S.TIDE.bands; say(`    -> ${ok ? 'the last round begins' : 'NOT through: ' + st.bands + ' band(s) out, tide ' + st.tide}`); if (!ok) faults.push(`${who}: not through`); }

// ── every way through ──
say(); say('=== 9. ALL THE WAYS THROUGH, single words, by how many things he makes ===');
function ways(words, most) { let front = [{ st: start(), path: [] }]; const won = {}; let tried = 0; for (let n = 1; n <= most; n++) { const next = []; for (const f of front) for (const w of words) { const r = turn(f.st, w); tried++; const path = [...f.path, w]; if (r.st.bands >= S.TIDE.bands) (won[n] ??= []).push(path); else next.push({ st: r.st, path }); } front = next; } return { won, left: front.length }; }
for (const [who, ws] of [['the kite alone', [KITE]], ['the kite and the boat', [KITE, 'boat']], ['the floor', floor], ['everything', things]]) { const r = ways(ws, ws.length > 8 ? 2 : 3); wrap(who, Object.entries(r.won).map(([n, p]) => `${n} things: ${p.length} of ${ws.length ** n}${p.length <= 14 ? ' (' + p.map(x => x.join(', ')).join('; ') + ')' : ''}`).join('. ') || 'none', 22); if (who !== 'the kite alone' && !Object.keys(r.won).length) faults.push(`${who}: no way through`); }
{ const twice = things.filter(w => { let st = start(); for (let i = 0; i < 2; i++) st = turn(st, w).st; return st.bands >= 2; }); wrap('same thing twice wins', twice.join(', ') || 'nothing', 22); }
{ const c = {}; for (const w of things) for (const [t, h] of TIDES) { const v = S.judge(t, cardOf(w), h); (c[t] ??= { won: [], lost: [] })[v.won ? 'won' : 'lost'].push(w); } for (const [t, x] of Object.entries(c)) { wrap(t, `sent home empty by ${x.won.join(', ') || 'nothing'}; not by ${x.lost.join(', ') || 'nothing'}`, 22); const f = floor.filter(w => x.won.includes(w)); wrap('', `of the floor: ${f.join(', ')}`, 22); if (f.length < 2 || f.length === floor.length) faults.push(`${t}: ${f.length} of the floor's words win`); } }
say(); say(faults.length ? `FAULTS (${faults.length})` : 'No faults: every tide has at least two answers from the floor and at least one thing that fails, and each player above comes through.'); for (const f of faults) say('  x ' + f);
const out = resolve(arg('out', 'quality/du1/table.txt')); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, lines.join('\n') + '\n'); console.log(out, lines.length + ' lines', faults.length + ' faults'); for (const f of faults) console.log('  x ' + f);
