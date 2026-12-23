// (task JN1) Prints the table of joins (src/worlds/first-words-joins.ts) as the game's own data and rules read it. No browser.
//   bash tools/probes/jn1-build.sh
//   node tools/probes/jn1-joins.mjs --root ../../_scratch_review/jn1/game-a/out [--out quality/jn1/joins.txt] [--looks <file.json>]
// For each pair: what is seen, what it does, how it differs from its last piece alone, which of the four places it answers, and
// the same two turned round. Then every other pair, the third piece, and what each place's own nearby pieces would tempt.
// It fails (exit 1) when a listed join has no look or no code named, when a pair reads as its last piece alone, or when a row that
// would have answered a place today no longer answers it.
//
// The rows are read by the play's own reader (src/city/joins/read-row.ts). Copied from src/city/play.ts, only for what a row answers TODAY, because they live inside the play and cannot be imported (23 December; find them by name):
//   isMod, isThing, modsOf      which words change a thing, and how
//   makePainted, makeCreature   a made thing's properties and facts
//   readRow                     what the earlier pieces lend the last (at least .5, at .85, never weight)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const arg = (k, d = null) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const root = resolve(arg('root', 'out')), src = p => import(pathToFileURL(resolve(root, 'src', p)).href);
const [{ rowReader, asked }, MP, THREE, { tellWay, layWay }, { buildWordKind, meets }, { spaceOf, readFree }, D, PL, PC, JN0] = await Promise.all(['city/joins/read-row.js', 'kit/merged-parts.js', null, 'kit/joins.js', 'kit/word-kind.js', 'kit/utter.js', 'worlds/first-words-dream-words.js', 'worlds/first-words-play.js', 'worlds/first-words-pieces.js', 'worlds/first-words-joins.js'].map(p => p ? src(p) : import('three')));
// --first: only the ten that land first, everything else by a general way
const FIRST = process.argv.includes('--first'), JN = FIRST ? { ...JN0, JOIN_TABLE: JN0.JOIN_TABLE_FIRST, JOINS: JN0.JOIN_TABLE_FIRST.joins, JOIN_LATER: [], VOICE_LINES: JN0.JOIN_TABLE_FIRST.joins.flatMap(j => j.line ? [j.line] : []) } : JN0;
const spec = D.DREAM_WORDS, T = JN.JOIN_TABLE, kinds = buildWordKind(spaceOf(spec.dream), PL.PLAY_KINDS, PL.PLAY_PROPS, PL.PLAY_KIND_PROPS);
const lines = [], say = (s = '') => lines.push(s), faults = [], known = new Set(Object.keys(spec.lexicon));

// ── the play's few lines ──
const isMod = w => !!PL.PLAY_NUMBERS[w] || (!!spec.lexicon[w] && spec.lexicon[w].kind !== 'thing'), isThing = w => spec.lexicon[w]?.kind === 'thing';
function modsOf(words) {
  const m = { scale: 1, count: 1, glow: 0, float: false, long: false, tiny: false };
  for (const w of words) { const l = spec.lexicon[w]; if (PL.PLAY_NUMBERS[w]) m.count = Math.max(m.count, PL.PLAY_NUMBERS[w]); if (!l) continue;
    if (l.kind === 'size') { m.scale *= l.scale ?? 1; if (w === 'long') m.long = true; if (w === 'tiny' || (l.scale ?? 1) < .6) m.tiny = true; }
    else if (l.kind === 'number') m.count = Math.max(m.count, l.count ?? 1); else if (l.kind === 'glow') m.glow = Math.max(m.glow, l.glow ?? 1); else if (l.kind === 'float') m.float = true; }
  if (words.includes('long')) m.long = true;
  return m;
}
/** a word made alone: its body's kind, its properties, its facts */
function alone(word, m = modsOf([])) {
  const painted = isThing(word), r = painted ? readFree(spec, word, { known }) : null, name = r?.thing ?? word, t = r?.thing ? spec.things[r.thing] : null;
  let kind = (t ? (t.archetype === 'carry' ? PL.PLAY_MOVES_KIND[t.moves ?? 'roll'] : PL.PLAY_ARCHETYPE_KIND[t.archetype]) : null) ?? kinds.kindOf(name).kind;
  if (m.float && kind !== 'flies') kind = 'floats';
  const props = kinds.propsOf(name, kind);
  if (t?.archetype === 'carry') props.carries = 1; if (t?.archetype === 'span') props.spans = 1;
  if (m.glow) props.lights = Math.max(props.lights ?? 0, .6); if (t && m.tiny) props.weight = Math.min(props.weight, .2);
  return { kind, props, facts: { count: m.count, long: m.long ? 1 : 0, tiny: m.tiny ? 1 : 0, big: m.scale > 2 ? 1 : 0 }, painted: !!t };
}
const rows = rowReader(T, { spec, known, kinds, archetypeKind: PL.PLAY_ARCHETYPE_KIND, movesKind: PL.PLAY_MOVES_KIND, isMod, isThing, isAct: w => !!PL.PLAY_ACTS[w] });
const RUN = PC.PIECE_MOMENTS.reduce((o, m) => (o[m.word] = m, o), {});
/** a row as the play reads it today */
function today(row) {
  const ws = row.filter(p => p.kind !== 'moment').map(p => p.word), mods = modsOf(ws.filter(isMod)), ths = ws.filter(w => !isMod(w)), head = ths.at(-1); if (!head) return null;
  const a = alone(head, mods);
  for (const w of ths.slice(0, -1)) for (const [k, x] of Object.entries(alone0(w))) if (x >= .5 && k !== 'weight') a.props[k] = Math.max(a.props[k] ?? 0, x * .85);
  for (const p of row) { for (const [k, x] of Object.entries(p.adds?.props ?? {})) a.props[k] = Math.max(a.props[k] ?? 0, x); if (p.adds?.motion === 'run') a.facts.running = 1; }
  return a;
}
/** (the play lends by the word's own reading, without its archetype) */
const alone0 = w => kinds.propsOf(w, kinds.kindOf(w).kind);

// ── pieces ──
const piece = (w, kind = 'word') => { const m = RUN[w]; return m ? { word: w, kind: 'moment', adds: m.adds } : { word: w, kind }; };
const PLACES = [{ id: 'shell', at: [PC.PIECE_TRAP.centre[0] + Math.cos(PC.PIECE_TRAP.seam) * PC.PIECE_TRAP.radius, PC.PIECE_TRAP.centre[1] + Math.sin(PC.PIECE_TRAP.seam) * PC.PIECE_TRAP.radius], answers: PC.PIECE_TRAP.answers }, ...PL.PLAY_PROBLEMS.map(p => ({ id: p.id, at: [p.at[0], p.at[2]], answers: p.answers }))];
const answers = (props, facts) => PLACES.map(P => [P.id, P.answers.find(a => meets(props, a.when, facts))?.how]).filter(x => x[1]);
const page = (props, facts) => PL.PLAY_PAGE.catches.find(a => meets(props, a.when, facts))?.how;
/** where a body of these properties keeps itself (src/kit/thing-world.ts add) */
const body = (kind, p) => (p.flies ?? 0) >= .5 ? 'flies, slowly round its place' : (p.floats ?? 0) >= .5 ? 'hangs in the air' : kind === 'follows' ? 'follows him' : 'stands';
const tell = a => a.length ? a.map(([p, h]) => `${p} (${h})`).join(', ') : 'none';
function read(row) {
  const ps = row.map(w => typeof w === 'string' ? piece(w) : w), r = rows.read(ps), m = modsOf(r.mods), facts = { ...r.facts, count: Math.max(m.count, r.facts.count ?? 1), long: Math.max(m.long ? 1 : 0, r.facts.long ?? 0), tiny: Math.max(m.tiny ? 1 : 0, r.facts.tiny ?? 0), big: Math.max(m.scale > 2 ? 1 : 0, r.facts.big ?? 0) };
  if (m.glow) r.props.lights = Math.max(r.props.lights ?? 0, .6);
  if (ps.some(p => p.adds?.motion === 'run')) facts.running = 1;
  // (its answers: what a place is told once its deed is done, and its own way of answering there)
  const props = asked(r, facts), at = r.join && r.word === r.join.makes ? r.join.at ?? {} : {};
  return { r, facts: { ...facts, ...r.after.facts }, props: { ...r.props, ...r.after.props }, answers: answers(props, {}).map(([p, h]) => [p, at[p]?.how ?? h]), page: page(props, {}), was: today(ps) };
}
// the deeds that are written (src/city/join-place.ts DEEDS), and what everyone else does after a moment (its `others`)
const DONE = new Set([...(readFileSync(new URL('../../src/city/join-place.ts', import.meta.url), 'utf8').match(/const DEEDS[^{]*\{([^}]*)\}/)?.[1] ?? '').split(',').map(x => x.split(':')[0].trim()).filter(Boolean), 'tow', 'hoist', 'chorus']);
const tag = v => DONE.has(v) ? 'written' : 'not yet';
const DEEDS = ['flies', 'floats', 'lights', 'burns', 'rings', 'carries', 'spans', 'alive', 'grows', 'holds', 'tall'];
const deeds = (p, f) => [...DEEDS.filter(k => (p[k] ?? 0) >= .5), ...Object.entries(f).filter(([k, x]) => k === 'count' ? x > 1 : x).map(([k, x]) => k === 'count' ? `${x} of them` : k)];
/** how the thing a row makes differs from its last piece alone */
function differs(row, x) {
  const things = row.filter(w => !isMod(w) && !RUN[w]), last = alone(things.at(-1)), A = new Set(deeds(last.props, last.facts)), B = new Set(deeds(x.props, x.facts)), out = [];
  if (x.r.join) { const now = JSON.stringify(x.r.join.look), was = JSON.stringify(D.DREAM_LOOKS[things.at(-1)] ?? null); if (now !== was) out.push('its look'); } else if (x.r.ways.length) out.push(`its look (${x.r.ways.map(w => w.way.id).join(', ')})`);
  const more = [...B].filter(k => !A.has(k)), less = [...A].filter(k => !B.has(k)); if (more.length) out.push('now ' + more.join(', ')); if (less.length) out.push('no longer ' + less.join(', '));
  const news = x.r.join?.acts.filter(a => !a.now).map(a => a.verb) ?? []; if (news.length) out.push('and it can ' + news.join(', '));
  return out;
}
const wrap = (head, s) => { const w = 112, pad = ' '.repeat(12), words = String(s).split(' '); let l = '    ' + head.padEnd(8); for (const q of words) { if (l.length + q.length > w) { say(l); l = pad; } l += (l === pad || l.endsWith(' ') ? '' : ' ') + q; } say(l); };

// ── what she can hold ──
const PICS = PC.PIECE_PICTURES.map(p => p.word), MOVES = PC.PIECE_MOMENTS.map(m => m.word), MORNING = PC.PIECE_WORDS, AFTER = [...new Set([...PL.PLAY_SOURCES.flatMap(s => s.words), PL.PLAY_PAGE.pageWord])];
const morning = new Set([...MORNING, ...PICS]), after = new Set([...AFTER, ...PICS]), hold = [...new Set([...morning, ...after])], things = hold.filter(w => !isMod(w)), mods = hold.filter(isMod);
/** can the row be set out of what she holds then? (a word and its picture are two pieces) */
const has = (row, words) => row.every(w => RUN[w] || words.includes(w) || PICS.includes(w)) && things.every(w => row.filter(x => x === w).length <= (words.includes(w) ? 1 : 0) + (PICS.includes(w) ? 1 : 0));
const when = row => [has(row, MORNING) && 'morning', has(row, AFTER) && 'after the loss'].filter(Boolean).join(' and ') || 'not yet';

say('THE TABLE OF JOINS (task JN1). Printed from the built data; nothing here has been seen in the game or heard.');
say(`build: ${root.replace(/\\/g, '/')}   ${new Date().toISOString().slice(0, 16)}   words he knows: ${spaceOf(spec.dream).size}`);
say();
say('What she can hold: words in the morning: ' + MORNING.join(', ') + '. After the loss: ' + AFTER.join(', ') + '.');
say('Pictures (kept through the loss): ' + PICS.join(', ') + '. Moments (kept too): ' + MOVES.join(', ') + '.');
say('Words that only change a thing (never half of a pair; they act on whatever the pair makes): ' + mods.join(', ') + '.');
say('[can do] the play does it already. [written: x] a deed of its own, written, in the build copy. [not yet: x] the thing is made and answers, but that part of what it does is not written.');

function show(j, i) {
  const row = j.row, x = read(row), turned = [...row].reverse(), back = read(turned), before = x.was ? answers(x.was.props, x.was.facts) : [];
  say(); say(`${String(i).padStart(2)}. ${row.join(' + ').toUpperCase()}  =  ${j.called}`);
  if (x.r.join !== j) faults.push(`${row.join(' + ')}: reads as ${x.r.join?.makes ?? x.r.how}`);
  wrap('sees', j.sees); wrap('does', j.does);
  const can = j.acts.filter(a => a.now).map(a => a.verb), need = j.acts.filter(a => !a.now).map(a => a.verb);
  wrap('how', [can.length ? `[can do] ${can.join(', ')}` : '', ...['written', 'not yet'].map(k => { const q = need.filter(v => tag(v) === k); return q.length ? `[${k}: ${q.join(', ')}]` : ''; })].filter(Boolean).join('  '));
  if (j.line) wrap('Zip', `“${j.line.text}”`);
  const d = differs(row, x); wrap('differs', `from ${row.filter(w => !RUN[w]).at(-1)} alone: ${d.join('; ')}`); if (!d.length) faults.push(`${row.join(' + ')}: the same as its last piece alone`);
  if (j.later || has(row, AFTER)) wrap('answers', tell(x.answers)); else wrap('answers', 'nothing after the loss: the cloud is one of the words that are taken, until the seal gives them back');
  if (!j.later && has(row, MORNING)) { const p0 = x.was && page(x.was.props, x.was.facts); wrap('page', x.page ? `in the morning it catches Mira’s page (${x.page})` : 'does not catch Mira’s page'); if (p0 && !x.page) faults.push(`${row.join(' + ')}: caught the page today (${p0}) and not as a join`); }
  wrap('body', body(j.kind, j.props) + (j.after ? `; once its deed is done: ${deeds(j.after.props ?? {}, j.after.facts ?? {}).join(', ')}` : '')); wrap('turned', j.either ? 'the same: a moment has no order here' : back.r.join ? `${turned.join(' + ')} = ${back.r.join.called}` : row.length > 2 ? 'the same three' : `${turned.join(' + ')}: ${tellWay(back.r.ways[0].way, turned[0], turned[1]).sees}`);
  if (j.later) for (const [w, at] of Object.entries(j.later)) wrap('met', `${w}: ${at}`); else wrap('held', when(row));
  wrap('look', `stand-in of ${j.look.parts.reduce((n, p) => n + (p.n ?? 1), 0)} simple parts${j.model ? `; wants the model ${j.model.prop} (${j.model.height} m)` : '; made from what exists'}`);
  if (!j.look.parts?.length) faults.push(`${j.makes}: no look`);
  for (const a of need) if (!JN.JOIN_VERBS[a]) faults.push(`${j.makes}: no code named for ${a}`);
  if (!j.later) { if (when(row) === 'not yet') faults.push(`${row.join(' + ')}: she cannot hold these`); const lost = before.filter(([p]) => !x.answers.some(([q]) => q === p)); if (lost.length && has(row, AFTER)) { const where = has(row, AFTER) ? lost : lost.filter(([p]) => p === 'shell' && has(row, MORNING)); const s = `answered today and not as a join: ${tell(lost)}`; wrap('LOST', s); if (where.length) faults.push(`${row.join(' + ')}: ${s}`); } }
}
say(); say('=== 1. PAIRS THAT MAKE A THING OF THEIR OWN, from pieces she can hold (' + JN.JOINS.length + ') ===');
JN.JOINS.forEach((j, i) => show(j, i + 1));
say(); say('=== 2. PAIRS FOR LATER: pieces he cannot hold yet, and where each would be met (' + JN.JOIN_LATER.length + ') ===');
JN.JOIN_LATER.forEach((j, i) => show(j, i + 1));
{ const ws = [...new Set(JN.JOIN_LATER.flatMap(j => j.row))].filter(w => !hold.includes(w)); say(); wrap('today', 'what these words are if she says them now: ' + ws.map(w => `${w} (${isThing(w) ? 'a painted thing' : isMod(w) ? 'a changing word' : 'letters'}, ${kinds.kindOf(w).inSpace ? kinds.kindOf(w).kind : 'not known: ' + kinds.kindOf(w).kind})`).join(', ')); }

// ── every other pair ──
say(); say('=== 3. EVERY OTHER PAIR: the way it joins, by what the two are ===');
say('The later piece is always the body; what the earlier one is, is done to it. It also lends its numbers, as today.');
for (const w of T.ways) { const t = tellWay(w, '(A)', '(B)'), c = [w.same && 'the same thing twice', w.firstIs && 'A is ' + w.firstIs.join(', '), w.lastIs && 'B is ' + w.lastIs.join(', '), w.first && 'A: ' + Object.entries(w.first).map(([k, x]) => `${k} ${x}+`).join(', '), w.last && 'B: ' + Object.entries(w.last).map(([k, x]) => `${k} ${x}+`).join(', ')].filter(Boolean).join('; '); wrap(w.id, `${t.sees} ${t.does} [${c || 'anything else'}]`); }
const COL = 13, cell = s => s.padEnd(COL); let general = 0, listed = 0; const lost = [], byWay = {};
say(); say('    ' + cell('then ->') + things.map(cell).join(''));
for (const a of things) { let l = '    ' + cell(a);
  for (const b of things) { const twice = a === b && !(PICS.includes(a) && (MORNING.includes(a) || AFTER.includes(a))); if (twice) { l += cell('.'); continue; }
    const x = read([a, b]); if (x.r.join) { listed++; l += cell(x.r.join.makes.toUpperCase()); } else { general++; const w = x.r.ways[0].way.id; byWay[w] = (byWay[w] ?? 0) + 1; l += cell(w); if (!differs([a, b], x).length) faults.push(`${a} + ${b}: the same as its last piece alone`); }
    if (x.was && !x.r.join) { const gone = answers(x.was.props, x.was.facts).filter(([p]) => !x.answers.some(([q]) => q === p)); if (gone.length) lost.push(`${a} + ${b}: ${tell(gone)}`); } }
  say(l); }
say(`    CAPITALS: a thing of its own (${listed}). The rest (${general}): ${Object.entries(byWay).map(([w, n]) => `${w} ${n}`).join(', ')}. A dot: she has only one of it.`);
if (lost.length) faults.push(...lost.map(s => 'answered today and not joined: ' + s));
// ── every row of three she can hold, against what the same row answers today ──
let threes = 0, less = 0; { const all = [...things, ...mods, ...MOVES];
  for (const a of all) for (const b of all) for (const c of all) { const row = [a, b, c], held = has(row, AFTER) || has(row, MORNING); if (!held || row.every(w => isMod(w) || RUN[w]) || new Set(row.filter(w => RUN[w] || isMod(w))).size < row.filter(w => RUN[w] || isMod(w)).length) continue;
    const x = read(row); threes++; if (!x.was) continue; const gone = answers(x.was.props, x.was.facts).filter(([p]) => !x.answers.some(([q]) => q === p)), pg = has(row, MORNING) && page(x.was.props, x.was.facts) && !x.page; if (gone.length || pg) { less++; if (less <= 20) faults.push(`${row.join(' + ')}: answered today and not as a join: ${tell(gone)}${pg ? ' and the page' : ''}`); } } }
say(); say('    A few of them, said out:');
for (const [a, b] of [['bird', 'tree'], ['tree', 'bird'], ['kite', 'fountain'], ['fountain', 'kite'], ['bell', 'tree'], ['flower', 'fountain'], ['leaf', 'star'], ['dark', 'bell'], ['tree', 'fountain']]) { const x = read([a, b]); if (!x.r.join) { const t = tellWay(x.r.ways[0].way, a, b); wrap('', `${a} + ${b}: ${t.sees} ${t.does} Answers: ${tell(x.answers)}.`); } }
say(); say('    A sign or a sketch, when they come, is read by its word like the rest. A word and a picture of the same thing read alike; holding both is how she sets a thing beside itself.');

// ── the third piece ──
say(); say('=== 4. THE THIRD PIECE ===');
wrap('changes', `${mods.join(', ')}: steps out of the row wherever it stands and acts on what the other two make.`);
wrap('moment', 'before the thing, the thing does it; after it, everyone else does. What it adds goes to the thing either way.');
for (const [w, d] of Object.entries(T.doings)) wrap('', `${w} first: ${d.it} ${w} last: ${d.others} [${tag(d.verb)}: ${d.verb}]`);
wrap('thing', 'the listed pair is made first (the front one if both are), and the third is joined to it by a general way, in its order.');
wrap('listed', 'a few threes are things of their own: ' + JN.JOINS.filter(j => j.row.length > 2).map(j => `${j.row.join(' + ')} = ${j.called}`).join('; ') + '.');
say();
for (const row of [['many', 'star', 'flower'], ['star', 'many', 'dark'], ['tiny', 'kite', 'star'], ['running', 'bell', 'cloud'], ['bell', 'cloud', 'running'], ['clapping', 'star', 'tree'], ['tree', 'bell', 'bird'], ['bell', 'bird', 'tree'], ['bird', 'kite', 'star'], ['long', 'running', 'fountain'], ['bird', 'bird', 'bird']]) { const x = read(row), r = x.r;
  wrap('', `${row.join(' + ')}: ${r.join ? r.join.called : r.called}${r.ways.length ? '; ' + r.ways.map(w => { const f = q => q === r.join?.makes ? r.join.called : q; return tellWay(w.way, f(w.first), f(w.last)).sees; }).join(' ') : ''}${r.mods.length ? `; then ${r.mods.join(', ')}` : ''}${r.doings.length ? '; ' + r.doings.map(d => d.does).join(' ') : ''} Answers: ${tell(x.answers)}.`); }

// ── the places ──
say(); say('=== 5. THE FOUR PLACES: what lies near each, and what that would tempt ===');
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), inShell = at => far(at, PC.PIECE_TRAP.centre) < PC.PIECE_TRAP.radius;
for (const P of PLACES) {
  const src = PL.PLAY_SOURCES.filter(s => P.id === 'shell' ? inShell(s.at) : far(s.at, P.at) < 7.6 && (s.at[1] > P.at[1])), near = [...new Set(src.flatMap(s => s.words))], pic = PC.PIECE_PICTURES.filter(p => far([p.at[0], p.at[2]], P.at) < 6).map(p => p.word), close = new Set([...near, ...pic]);
  // (on the way: what she can have met by here, the pictures and Mira's word from before)
  const met = P.id === 'shell' ? near : [...new Set([...PL.PLAY_SOURCES.filter(s => s.at[1] > P.at[1]).flatMap(s => s.words), PL.PLAY_PAGE.pageWord])];
  say(); say(`  ${P.id.toUpperCase()}  at ${P.at.map(v => v.toFixed(1)).join(', ')}. Words close by: ${near.join(', ') || 'none'}. A thing to look at: ${pic.join(', ') || 'none'}. In hand by here: ${met.join(', ')}; pictures and moments.`);
  wrap('one word', 'answers alone: ' + ([...new Set([...met, ...PICS])].filter(w => !isMod(w) && answers(alone(w).props, alone(w).facts).some(([p]) => p === P.id)).join(', ') || 'none'));
  const fit = JN.JOINS.filter(j => has(j.row, met)).map(j => ({ j, x: read(j.row), k: j.row.filter(w => close.has(w)).length })).filter(q => q.x.answers.some(([p]) => p === P.id)).sort((a, b) => b.k - a.k);
  wrap('tempts', 'both pieces close by: ' + (fit.filter(q => q.k >= q.j.row.length).map(q => `${q.j.row.join(' + ')} (${q.j.called})`).join('; ') || 'none'));
  wrap('', 'one close by: ' + (fit.filter(q => q.k > 0 && q.k < q.j.row.length).map(q => `${q.j.row.join(' + ')} (${q.j.called})`).join('; ') || 'none'));
  const all = fit.filter(q => !q.k).length; if (all) wrap('', `and ${all} more from what she carries`);
  for (const C of JN.JOIN_PLACES.filter(c => c.place === P.id)) { const x = read(C.row), ok = x.answers.some(([p]) => p === P.id); wrap('CHOSEN', `${C.row.join(' + ')} (${x.r.join.called}): ${C.why}.`); if (!ok || !has(C.row, met)) faults.push(`${P.id}: the chosen row ${C.row.join(' + ')} ${ok ? 'cannot be held here' : 'does not answer'}`); }
}

// ── what it asks for ──
say(); say('=== 6. THE DEEDS: what the listed things do that a plain thing does not ===');
for (const [v, s] of Object.entries(JN.JOIN_VERBS)) { const by = JN.JOIN_TABLE.joins.filter(j => j.acts.some(a => a.verb === v && !a.now)), mo = Object.entries(T.doings).filter(([, d]) => d.verb === v).map(([w]) => `a thing + ${w}`); if (!by.length && !mo.length && FIRST) continue; if (!by.length && !mo.length) faults.push(`${v}: nothing uses it`); wrap(v, `[${tag(v)}] ${s}. For: ${[...by.map(j => j.called + (j.later ? ' (later)' : '')), ...mo].join(', ')}`); }
const ready = JN.JOINS.filter(j => j.acts.every(a => a.now || DONE.has(a.verb))); say(); say(`    Whole now (all that the table says it does is written): ${ready.length} of ${JN.JOINS.length}: ${ready.map(j => j.called).join(', ')}.`);
say(); say('=== 7. ZIP’S LINES (' + JN.VOICE_LINES.length + ') ==='); for (const l of JN.VOICE_LINES) wrap('', `“${l.text}”  (${l.direction})`);
say(); say(faults.length ? `FAULTS (${faults.length})` : 'No faults: every listed pair has a look and a named deed, none reads as its last piece alone, and every row that answers a place (or Mira’s page) today still does: all pairs, and all ' + threes + ' rows of three she can hold.'); for (const f of faults) say('  ✗ ' + f);

const out = arg('out'); if (out) { mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(resolve(out), lines.join('\n') + '\n'); }
// (for the sheet) every look's parts, and one general way of each kind laid out over the looks that are parts
if (arg('looks')) {
  const solid = ps => MP.mergeParts(ps, {}), size = o => { o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); return { r: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2, h: b.max.y - b.min.y, mid: (b.max.y + b.min.y) / 2 }; };
  const ways = [['bell', 'tree'], ['bird', 'tree'], ['tree', 'bird'], ['kite', 'fountain'], ['star', 'bell'], ['flower', 'fountain'], ['dark', 'tree'], ['bird', 'dark'], ['fountain', 'kite'], ['leaf', 'star']].map(([a, b]) => { const A = JN.JOIN_STANDINS[a], B = JN.JOIN_BODIES[b]?.parts ?? JN.JOIN_STANDINS[b], w = read([a, b]).r.ways[0]?.way; if (!A || !B || !w) return null;
    const oa = solid(A), ob = solid(B), sa = size(oa), n = w.lay.at === 'instead' ? w.lay.n : w.lay.at === 'over' ? w.lay.n * 3 : 0; return { name: `${a} + ${b}`, way: w.id, a: A, b: w.id === 'shadow' ? B.map(p => ({ ...p, c: '#05040c', lit: true })) : B, mid: sa.mid, laid: layWay(w, sa, size(ob), n ? MP.pointsOn(ob, n) : undefined) }; }).filter(Boolean);
  writeFileSync(resolve(arg('looks')), JSON.stringify({ zip: 1.05, joins: T.joins.map(j => ({ row: j.row, makes: j.makes, called: j.called, later: !!j.later, parts: j.look.parts, pose: JN.JOIN_POSE[j.makes] ?? null })), ways })); }
console.log(out ? `${out}: ${JN.JOINS.length} listed, ${JN.JOIN_LATER.length} later, ${general} by a general way, ${faults.length} faults` : lines.join('\n'));
for (const f of faults) console.log('  ✗ ' + f);
process.exit(faults.length ? 1 : 0);
