// Task CT1: the town's answers, read as a player would meet them. Plain node over a build's compiled modules; no window.
//   node tools/ct1-table.mjs --root ../../_scratch_review/ct1/game-a/out --dest quality/ct1
// Writes table.txt (forty-odd words: what each is, who answers, what they do or say; then what each want makes of the same words),
// mornings.txt (one who says a lot, one who says little, and the first minute after the loss), lines.md (every line on one page),
// aftermath.txt (one line a person), and checks the data (clips, faces, people, voices, room to stand). Exit 1 if a check fails.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const arg = (n, f) => { const i = process.argv.indexOf(n); return i < 0 ? f : process.argv[i + 1]; };
const OUT = path.resolve(arg('--root', 'out'), 'src'), DEST = path.resolve(arg('--dest', 'quality/ct1')), PUB = path.resolve('public');
const load = p => import(pathToFileURL(path.join(OUT, p)).href);
const T = await load('worlds/first-words-town.js'), P = await load('worlds/first-words-play.js'), { DREAM_WORDS: D } = await load('worlds/first-words-dream-words.js');
const { createWhoAnswers } = await load('kit/who-answers.js'), { buildWordKind } = await load('kit/word-kind.js'), { readFree, freeWords, spaceOf } = await load('kit/utter.js');
const A = await load('worlds/first-words-court-acting.js'), { TOWN_FOLK } = await load('worlds/bellweather-folk.js'), O = await load('worlds/first-words-opening.js');
const { TOWN_AFTER, TOWN_AFTER_HOW, TOWN_VOICES } = await load('worlds/bellweather-lines.js'), { FIRST_WORDS_CAST: CAST } = await load('worlds/first-words-voice.js'), { FEELINGS } = await load('kit/face-rig.js');
const build = (() => { try { return JSON.parse(readFileSync(path.join(OUT, '..', 'build.json'), 'utf8')).id ?? '?'; } catch { return '?'; } })();
mkdirSync(DEST, { recursive: true });

// ── the people, where the data stands them this morning (a stroller at the middle of the walk; the reader is at the rail) ──
const people = [...A.COURT_ACTORS.map(a => ({ id: a.id, at: a.at })), ...A.MORNING_LIFE.map(a => ({ id: a.key, at: a.at })), ...O.MORNING_FOLK.map(a => ({ id: a.id, at: a.at })),
  ...TOWN_FOLK.stand.map(a => ({ id: a.key, at: a.key === 'reader' ? [8.6, 1.65] : a.at })), ...TOWN_FOLK.stroll.map(a => ({ id: a.key, at: [(a.a[0] + a.b[0]) / 2, (a.a[1] + a.b[1]) / 2] })), { id: 'singer', at: [12.35, -2.35] }].map(p => T.TOWN_MOVES?.[p.id] ? { ...p, at: T.TOWN_MOVES[p.id].at } : p);
const NAMES = { child: 'the child', woman: 'the old woman', rider: 'the rider', glass: 'the man of the glass flowers', baker: 'the baker', bed: 'the gardener', stall: 'the one at the stall', friendA: 'the friend who never says it', friendB: 'the friend who laughs',
  benchA: 'the one who dozes', benchB: 'the one leaning back', floorA: 'the one on the ground', floorB: 'the one on the stone seat', chatA: 'the rose grower', chatB: 'the bearded rival', view: 'the one at the view', canopy: 'the one under the canopy', reader: 'the reader at the rail', rail2: 'the one who calls',
  kid: 'the child with the net', stroll1: 'a walker (west)', stroll2: 'a walker (east)', stroll3: 'a walker (north)', madeone: 'the made one', littlekid: 'the little one', bigkid: 'the older one', singer: 'the bell-singer' };
const nm = id => NAMES[id] ?? id;

// ── a line read as src/city/play.ts say(), makeCreature() and makePainted() read it (a copy: the play itself needs a browser) ──
const kinds = buildWordKind(spaceOf(D.dream), P.PLAY_KINDS, P.PLAY_PROPS, P.PLAY_KIND_PROPS), fillers = new Set([...D.dream.fillers, ...P.PLAY_STOP]), known = new Set([...Object.keys(D.lexicon), ...spaceOf(D.dream).words()]);
const lx = w => D.lexicon[w], isMod = w => !!P.PLAY_NUMBERS[w] || (!!lx(w) && lx(w).kind !== 'thing'), isThing = w => lx(w)?.kind === 'thing';
function mods(ws) { const m = { scale: 1, count: 1, glow: 0, float: false, long: ws.includes('long'), tiny: false };
  for (const w of ws) { if (P.PLAY_NUMBERS[w]) m.count = Math.max(m.count, P.PLAY_NUMBERS[w]); const l = lx(w); if (!l) continue;
    if (l.kind === 'size') { m.scale *= l.scale ?? 1; if (w === 'tiny' || (l.scale ?? 1) < .6) m.tiny = true; } else if (l.kind === 'number') m.count = Math.max(m.count, l.count ?? 1); else if (l.kind === 'glow') m.glow = Math.max(m.glow, l.glow ?? 1); else if (l.kind === 'float') m.float = true; }
  return m; }
function creature(w, m) { const k = kinds.kindOf(w), kind = m.float && k.kind !== 'flies' ? 'floats' : k.kind, props = kinds.propsOf(w, kind); if (m.glow) props.lights = Math.max(props.lights ?? 0, .6 + m.glow * .2);
  const base = Math.max(.35, Math.min(3, m.scale)) * (kind === 'bridges' && m.long ? 1.8 : 1) * (kind === 'confused' ? .6 : 1); return { word: w, kind, props, facts: { count: m.count, long: +m.long, tiny: +m.tiny, big: +(base > 2), scale: m.scale }, painted: false }; }
const changed = (last, act, at) => { const t = { ...last, props: { ...last.props }, facts: { ...last.facts }, act, at }; if (act === 'bigger') { t.facts.big = 1; t.facts.tiny = 0; t.facts.scale = Math.max(1.8, (t.facts.scale ?? 1) * 1.8); t.props.tall = Math.max(t.props.tall ?? 0, .8); } if (act === 'smaller') { t.facts.tiny = 1; t.facts.big = 0; t.facts.scale = Math.min(.4, (t.facts.scale ?? 1) * .4); t.props.weight = Math.min(t.props.weight ?? .5, .2); } if (act === 'many') t.facts.count = P.PLAY_ACT_LOOK.manyCount; return t; };
function make(text, at, last) {
  const all = freeWords(D, text).filter(w => !fillers.has(w)), acts = all.map(w => P.PLAY_ACTS[w]).filter(Boolean);
  if (acts.length && acts.length === all.length && last) return changed(last, acts.at(-1), at);
  const t = first(all, at); if (!t) return t;
  // what the wiring hands over with it (tools/probes/ct1-wire.py): the kind of each word by itself, the other words, whether anybody has sorted it
  const heads = all.filter(w => !isMod(w)); t.natures = heads.map(w => kinds.kindOf(w).kind); t.also = all.filter(w => w !== t.word); t.known = t.painted || kinds.kindOf(t.word).inSpace || kinds.kindOf(t.word).score > 0;
  const beside = isThing(all.at(-1)) || heads.length ? all.filter(w => P.PLAY_ACTS[w] && !isThing(w) && all.length > 1).map(w => P.PLAY_ACTS[w]) : [];
  return beside.length ? { ...changed(t, beside.at(-1), at), fresh: true } : t;
}
function first(all, at) {
  const m = mods(all), heads = all.filter(w => !isMod(w) && !(P.PLAY_ACTS[w] && all.length > 1 && !isThing(w))), head = heads.at(-1) ?? null;
  if (head && !isThing(head)) return { ...creature(head, m), at };
  const r = readFree(D, [...all.filter(w => isMod(w) && !(head && P.PLAY_NUMBERS[w])), ...(head ? [head] : [])].join(' '), { known });
  if (!r.thing) return all.length ? { ...creature(all.at(-1), m), at } : null;
  const s = D.things[r.thing]; let kind = (s.archetype === 'carry' ? P.PLAY_MOVES_KIND[s.moves ?? 'roll'] : P.PLAY_ARCHETYPE_KIND[s.archetype]) ?? kinds.kindOf(r.thing).kind; if (m.float && kind !== 'flies') kind = 'floats';
  const props = kinds.propsOf(r.thing, kind); if (s.archetype === 'carry') props.carries = 1; if (s.archetype === 'span') props.spans = 1; if (m.glow || (r.glow ?? 0) > 0) props.lights = Math.max(props.lights ?? 0, .6); if (m.tiny) props.weight = Math.min(props.weight, .2);
  return { word: r.thing, kind, props, facts: { count: Math.max(1, r.count ?? 1, m.count), long: +m.long, tiny: +m.tiny, big: +((r.scale ?? 1) > 2), scale: r.scale ?? 1 }, painted: true, at };
}

// ── 1. the table ──
const WORDS = ['dragon', 'cat', 'dog', 'duck', 'bird', 'horse', 'fish', 'elephant', 'whale', 'robot', 'ghost', 'unicorn', 'fire', 'sun', 'star', 'moon', 'lantern', 'candle', 'kite', 'balloon', 'cloud', 'rocket', 'plane', 'boat', 'car', 'bridge', 'house', 'castle', 'tower', 'mountain', 'tree', 'flower', 'pizza', 'cake', 'bell', 'guitar', 'love', 'flumph',
  'scary dragon', 'bigger kite', 'huge kite', 'flying whale', 'glowing cat', 'tiny castle', 'giant duck', 'flying cow', 'glowing dog', 'tiny dragon', 'twelve cats', 'big kite', 'enormous kite', 'gigantic kite', 'long cake', 'cancer', 'funeral', 'war', 'god'];
const AT = [-.4, 3.8], out = [], w = (s = '') => out.push(s), pad = (s, n) => (s + ' '.repeat(n)).slice(0, Math.max(n, s.length));
const quote = (ls, own) => ls.map(l => `${l.who !== own ? nm(l.who) + ': ' : ''}“${l.text}”`).join('  ');
w(`What the town does with what he says. Build ${build}. Task CT1; written by tools/ct1-table.mjs.`);
w(`Each word is said fresh, as his first, at (${AT.join(', ')}) in the middle of the court, with everybody where the data stands them and no want open. ODD: the town would call it odd.`); w();
for (const x of WORDS) {
  const t = make(x, AT, null); if (!t) { w(`${pad(x, 13)} makes nothing`); w(); continue; }
  const town = createWhoAnswers(T.TOWN), h = town.made(t, people, 0), can = Object.entries(t.props).filter(([, v]) => v >= .5).map(([k]) => k), f = Object.entries(t.facts).filter(([k, v]) => k === 'scale' ? v !== 1 : k === 'count' ? v > 1 : v).map(([k, v]) => k === 'count' ? 'x' + v : k === 'scale' ? 'size ' + +v.toFixed(1) : k);
  w(`${pad(x, 13)} ${t.kind}${f.length ? ', ' + f.join(', ') : ''} (${can.join(' ') || 'nothing much'})${h?.odd ? '  ODD' : ''}`);
  if (!h) { w('              ' + (town.silent(t) ? 'nobody says or does anything, on purpose' : 'nobody near has anything to do about it')); w(); continue; }
  const r = h.first.reply; w(`              ${nm(r.who)}: ${r.do.seen}.${h.first.say.length ? '  ' + quote(h.first.say, r.who) : ''}`);
  for (const p of r.with ?? []) w(`                with them, ${nm(p.who)}: ${p.do.seen}.`);
  for (const q of h.others) w(`                and ${nm(q.who)}: ${q.do.seen}.`);
  w();
}
for (const W of T.TOWN_WANTS) {
  const ask = T.TOWN_TURNS.find(t => t.opens === W.id), here = people.find(p => p.id === W.who).at;
  w(`── The same words, once ${nm(W.who)} has said: ${quote(ask.say, W.who)}`);
  for (const x of [...WORDS, 'bigger (a dragon)', 'bigger (a kite)', 'many (a dragon)', 'ride (a dragon)']) {
    const m = x.match(/^(\w+) \((?:an? )?(\w+)\)$/), at = [here[0] - 2, here[1]], t = m ? make(m[1], at, make(m[2], at, null)) : make(x, at, null); if (!t) continue;
    // (the whole town is there: whoever really answers is printed, the old woman too if she takes it)
    const town = createWhoAnswers({ ...T.TOWN, turns: [{ ...ask, from: 0 }] }); town.due(100, here, people); const h = town.made(t, people, 112);
    w(`  ${pad(x, 18)} ${h ? (h.settled ? '* ' : '  ') + (h.want ? '' : `(not to the want) ${nm(h.first.reply.who)}: `) + (h.first.say.length ? quote(h.first.say, W.who) : h.first.reply.do.seen) : '  nobody does anything'}`);
  }
  if (W.whole) w(`  ${pad(`${W.whole.pieces} different parts`, 18)} * ${quote(W.whole.reply.say, W.who)}   ${W.whole.reply.do.seen}`);
  w('  (* the want is met)'); w();
}
writeFileSync(path.join(DEST, 'table.txt'), out.join('\n') + '\n');

// ── 2. two mornings and the minute after, played by the chooser ──
const bad = [], over = [], M = [], say = (s = '') => M.push(s), clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function morning(title, note, steps, o) {
  say(`═══ ${title} ═══`); say(note); say();
  const town = createWhoAnswers(T.TOWN), tell = (t, s) => say(`${pad(clock(t), 6)}${s}`), words = (t, ls, own) => { for (const l of ls) { const at = t + (l.after ?? 0); if (at < floor - .01) over.push(`${clock(t)} ${l.text}`); floor = at + T.TOWN.line(l.text); say(`      ${pad('', 2)}${nm(l.who === own ? own : l.who).toUpperCase()}: ${l.text}`); } }; let floor = -99
  let zip = [-1.2, 5.6], last = null, busy = false, made = 0, was = null, asked = '';
  const heard = new Set();
  for (let t = 0; t <= o.end; t++) {
    for (const s of steps.filter(s => s.t === t)) {
      if (s.go) { zip = s.go; if (s.note) tell(t, s.note); }
      if (s.busy !== undefined) { busy = s.busy; if (s.note && !s.go) tell(t, s.note); } else if (s.note && !s.go && !s.say) tell(t, s.note);
      if (s.say) {
        const at = s.at ?? [zip[0] + (2.2 * Math.sign(1 - zip[0]) || 0), zip[1] - 1.2], x = make(s.say, at, last); tell(t, `Zip: “${s.say}”${s.note ? '  ' + s.note : ''}`); if (!x) continue; last = x; made++;
        const h = town.made(x, people, t, { hush: busy }); if (!h) { say('        (nobody near has anything to do about it)'); continue; }
        const r = h.first.reply; say(`        ${nm(r.who)}: ${r.do.seen}.`); words(t + h.first.wait, h.first.say, r.who); for (const l of h.first.say) heard.add(l.text);
        for (const p of r.with ?? []) say(`        ${nm(p.who)}: ${p.do.seen}.`); if (h.others[0] && !h.want) say(`        ${nm(h.others[0].who)}: ${h.others[0].do.seen}.`);
        if (h.settled) say(`        (that is what was wanted: ${T.TOWN_HUSH.includes(r.id) ? 'nobody makes a sound' : T.TOWN_TIMES.cheer + ' of them make the noise'})`);
      }
    }
    town.tick(t, 1, zip, people, { hush: busy }); const f = town.facts; if (f.want && !was) { was = f.want; } else if (!f.want && was) { if (!town.settled.includes(asked)) tell(t, `(The ask is let go; nobody says so.)`); was = null; } asked = town.open ?? asked;
    const d = town.due(t, zip, people, { hush: busy || steps.some(s => s.say && s.t > t - 4 && s.t <= t + 1) });
    if (d) { tell(t, `${nm(d.who)}: ${d.do.seen}.`); words(t, d.say ?? [], d.who); for (const l of d.say ?? []) heard.add(l.text); }
  }
  say(); say(`(${made} things said, ${heard.size} different lines heard from the town.${town.kept('woman') ? ` The old woman has the ${town.kept('woman').word}.` : ' Nobody was given anything.'})`); say(); return town;
}
say(`Two mornings and a minute. Build ${build}. The people’s part is what the chooser really answered; where he walks, what he says and when Mira comes are made up here.`);
say('Mira’s times are those of docs/briefs/MORNING-CLOCK-20261223.md; the town asks nothing new while she has the floor.'); say();
const loud = morning('Somebody who says a lot', 'Keeps talking from the first second and walks about.', [
  { t: 3, say: 'duck', at: [-3.4, 5.2] }, { t: 12, say: 'fire', at: [-2.6, 5.4] }, { t: 20, say: 'pizza', at: [0, 3.8] },
  { t: 27, go: [.4, 4.6], note: 'He wanders over toward the old woman and the child.' },
  { t: 42, say: 'dragon', at: [1.2, 5.6] }, { t: 49, say: 'bigger' }, { t: 56, say: 'tiny dragon', at: [1.4, 5.3] },
  { t: 66, say: 'tiny castle', at: [1, 4.6] }, { t: 90, say: 'kite', at: [2, 5.6] }, { t: 97, say: 'bigger' },
  { t: 109, busy: true, note: 'Mira comes off the rail with half a line in the air. Her minute; the town minds its own business.' },
  { t: 158, busy: false, note: 'The letter is in the wind; he is after it. The town may speak again.' }, { t: 164, say: 'big dog', at: [1.4, 5.2] }, { t: 176, busy: true, note: 'He has the page. She folds it and gives it to him to hold.' }, { t: 184, busy: false, note: 'She goes back to the lake.' }, { t: 186, go: [.6, 4.4], note: 'He is by the old woman again.' },
  { t: 205, note: '(He opens his mouth to say something else, and the thing stops half made. The Warden is over the lake.)' } ], { end: 206 });
say(); const quiet = morning('Somebody who says little', 'Stands and looks for a long time first. Says six things, mostly plain.', [
  { t: 34, say: 'flower', at: [.6, 4.6] }, { t: 48, go: [.5, 4.6], note: 'He walks a little way in and stops.' }, { t: 64, say: 'house', at: [1.4, 5.4] }, { t: 78, say: 'bread', at: [1.2, 5.2] },
  { t: 84, busy: true, note: 'Mira comes. Her minute.' }, { t: 150, busy: false, note: 'She goes back to the lake.' }, { t: 160, say: 'bell', at: [1.2, 5] }, { t: 172, say: 'small lamp', at: [1.2, 4.9] }, { t: 188, say: 'cloud', at: [1.6, 5.4] }, { t: 206, note: '(The Warden is over the lake.)' } ], { end: 207 });
say(); morning('Somebody who crosses the square', 'Goes to look at the lake, and comes past the two with the gardens.', [
  { t: 6, say: 'boat', at: [-2.4, 5] }, { t: 16, go: [4.2, .4], note: 'He walks toward the rail.' }, { t: 34, say: 'tree', at: [4, -.6] }, { t: 48, say: 'giant duck', at: [3.6, -.8] }, { t: 62, say: 'funeral', at: [4, -.4] }, { t: 80, go: [1, 5], note: 'He comes back to the middle.' } ], { end: 96 });
void quiet;
const kept = loud.kept('woman');
say('═══ The first minute after ═══'); say(`(After the first of the two mornings: she has the ${kept?.word ?? 'gift he made'}.) The shell has closed. Nothing is said for the first ${T.TOWN_HURT.still} seconds.`); say();
const inside = T.TOWN_AFTERMATH.filter(h => h.inside && !h.pending), outside = T.TOWN_AFTERMATH.filter(h => !h.inside && !h.pending);
say('0:00  As he turns round. Shut in with him:'); for (const h of inside) say(`        ${nm(h.who)}${h.follows ? ' (went to him by choice)' : ''}: ${h.now.seen}.`);
say(); say('0:08  Through the wall of it, further off:'); for (const h of outside) say(`        ${nm(h.who)}${h.follows ? ' (went to him by choice)' : ''}: ${h.now.seen}.`); say();
let ta = T.TOWN_HURT.still + 2; for (const id of ['child', 'rider']) { const h = T.TOWN_AFTERMATH.find(x => x.who === id); say(`${pad(clock(ta), 6)}He goes near ${nm(id)}.`); say(`        ${nm(id).toUpperCase()}: ${h.say.text}`); for (const q of h.with ?? []) say(`        ${nm(q.who)}: ${q.do.seen}.`); ta += T.TOWN_HURT.gap + 4; }
say(`${pad(clock(ta), 6)}Nobody says anything.`);
say(); say('Later, once the shell has opened, by the bench and at the rail:'); for (const id of ['friendA', 'chatA']) { const h = T.TOWN_AFTERMATH.find(x => x.who === id); say(`        ${nm(id).toUpperCase()}: ${h.say.text}`); say(`        ${id === 'friendA' ? 'The friend who laughs is looking at the lake.' : T.TOWN_AFTERMATH.find(x => x.who === 'chatB').now.seen[0].toUpperCase() + T.TOWN_AFTERMATH.find(x => x.who === 'chatB').now.seen.slice(1) + '.'}`); }
say('        And from anyone he passes: ' + TOWN_AFTER.map(l => `“${l}”`).join(' '));
writeFileSync(path.join(DEST, 'mornings.txt'), M.join('\n') + '\n');

// ── 3. every line, one page; 4. the aftermath, a line a person ──
const L = ['# Every line of the town (task CT1)', '', `Build ${build}; from \`src/worlds/first-words-town.ts\`. "Cut it" is what is still there to see with the line gone.`, ''];
let part = ''; const seen = new Set(), played = d => [d.clip, d.over && d.over + ' (arms)'].filter(Boolean).join(' + ') + (d.clip || d.over ? '' : 'the face and the eyes') + (d.step ? (d.step > 0 ? ', steps to it' : ', steps back') : '') + (d.needs ? `; **needs a clip**: ${d.needs}` : '');
for (const l of T.TOWN_LINES_ALL) { const k = l.speaker + l.text; if (seen.has(k)) continue; seen.add(k); if (l.part !== part) { part = l.part; L.push('', `## ${part[0].toUpperCase() + part.slice(1)}`, '', '| Who (voice) | Line | How | Cut it | Played by |', '| --- | --- | --- | --- | --- |'); } L.push(`| ${nm(l.who)} (${l.speaker}${CAST[l.speaker] ? '' : ', **no voice yet**'}) | ${l.text} | ${l.direction} | ${l.seen} | ${played(l.deed)} |`); }
L.push('', '## What is done without a word', '', '| Who | What | Played by |', '| --- | --- | --- |'); for (const [who, d] of T.TOWN_SILENT_DEEDS) L.push(`| ${nm(who)} | ${d.seen} | ${played(d)} |`);
L.push('', '## After the loss, from anyone he passes (`TOWN_AFTER`)', '', `Said by any of ${[...new Set(Object.entries(TOWN_VOICES).filter(([k]) => k !== 'mira').map(([, v]) => v))].join(', ')}. Cut any of them and there is a person standing still.`, '', '| Line | How |', '| --- | --- |', ...TOWN_AFTER.map(l => `| ${l} | ${TOWN_AFTER_HOW[l] ?? ''} |`));
writeFileSync(path.join(DEST, 'lines.md'), L.join('\n') + '\n');
writeFileSync(path.join(DEST, 'aftermath.txt'), ['The court after the loss, a line a person (task CT1). Morning → after.', '', ...T.TOWN_AFTERMATH.map(h => `${pad(nm(h.who), 30)} ${h.inside ? 'inside ' : 'outside'}${h.follows ? ' PALE' : ''}${h.pending ? ' (not in the town yet)' : ''}  ${h.was} → ${h.now.seen}.  [${h.now.clip ?? 'standing'}${h.now.over ? ' + ' + h.now.over : ''}, ${h.now.feel}]${h.say ? `  “${h.say.text}”` : ''}`)].join('\n') + '\n');

// ── the checks ──
const clips = new Set();
for (const f of ['zip-ual-clips', 'ual-acting', 'meshy-talk', 'meshy-sit', 'meshy-feel', 'meshy-life', 'cmu-crowd', 'cmu-talk', 'cmu-story', 'cmu-other', 'mixamo-story', 'ual2-life']) for (const m of readFileSync(path.join(PUB, 'characters', f + '.json'), 'utf8').matchAll(/"name": ?"(\w+)"/g)) clips.add(m[1]);
const feels = new Set([...Object.keys(FEELINGS), ...Object.keys(A.ACTING_FEELINGS)]), ids = new Set([...people.map(p => p.id), ...T.TOWN_NEW.map(n => n.who)]), looks = new Set(['thing', 'zip', 'behind-him', 'flowers', 'bird', ...Object.keys(A.LOOKS), ...Object.keys(T.TOWN_LOOKS), ...ids]);
const deeds = []; const walk = (x, at) => { if (!x || typeof x !== 'object') return; if (typeof x.seen === 'string' && !('direction' in x)) deeds.push([at, x]); for (const [k, v] of Object.entries(x)) walk(v, Array.isArray(x) ? `${at}/${v?.id ?? v?.who ?? k}` : k === 'do' || k === 'now' ? at : at + (typeof v === 'object' ? '.' + k : '')); };
walk(T.TOWN, 'town'); walk(T.TOWN_AFTERMATH, 'after'); walk(T.TOWN_NEW, 'new'); walk(T.TOWN_BELL, 'bell');
for (const [at, d] of deeds) { for (const c of [d.clip, d.over, d.gait, d.then]) if (c && !clips.has(c)) bad.push(`${at}: no clip ${c}`); if (d.feel && !feels.has(d.feel)) bad.push(`${at}: no face ${d.feel}`); if (d.look && !looks.has(d.look)) bad.push(`${at}: looks at ${d.look}?`); }
for (const r of [...T.TOWN.replies, ...T.TOWN.turns, ...T.TOWN_WANTS.flatMap(x => x.replies)]) for (const id of [r.who, ...(r.with ?? []).map(x => x.who), ...(r.say ?? []).map(x => x.who)]) if (!ids.has(id)) bad.push(`${r.id}: who is ${id}?`);
{ const { OA_BEDS } = await load('worlds/first-words-city.js'); for (const [at, d] of deeds) for (const p of [...(d.way ?? []), ...(d.along ? [d.along] : [])]) if (OA_BEDS.some(b => p[0] > b.x[0] - .3 && p[0] < b.x[1] + .3 && p[1] > b.z[0] - .3 && p[1] < b.z[1] + .3)) bad.push(`${at} walks through a flower bed at ${p}`); for (const [id, m] of Object.entries(T.TOWN_MOVES)) if (OA_BEDS.some(b => m.at[0] > b.x[0] - .3 && m.at[0] < b.x[1] + .3 && m.at[1] > b.z[0] - .3 && m.at[1] < b.z[1] + .3)) bad.push(`${id} stands in a flower bed`); }
for (const p of people) if (!T.TOWN_AFTERMATH.some(h => h.who === p.id)) bad.push(`${p.id} has no aftermath`);
const { PIECE_TRAP: Z } = await load('worlds/first-words-pieces.js'); for (const h of T.TOWN_AFTERMATH) { const p = people.find(x => x.id === h.who); if (!p) continue; const d = Math.hypot(p.at[0] - Z.centre[0], p.at[1] - Z.centre[1]); if (Math.abs(d - Z.radius) > .6 && (d < Z.radius) !== h.inside) bad.push(`${h.who} stands ${d.toFixed(1)} m from the shell's middle, and the data says ${h.inside ? 'inside' : 'outside'}`); }
const segd = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - dx * k, p[1] - a[1] - dz * k); };
const room = []; for (const n of T.TOWN_NEW) { if (!n.at) continue; const walkGap = Math.min(...O.FOLK_WALKS.flatMap(l => l.slice(1).map((b, i) => segd(n.at, l[i], b)))), other = [...people.map(p => [p.id, Math.hypot(p.at[0] - n.at[0], p.at[1] - n.at[1])]), ...T.TOWN_NEW.filter(x => x !== n && x.at).map(p => [p.who, Math.hypot(p.at[0] - n.at[0], p.at[1] - n.at[1])]), ...TOWN_FOLK.stroll.map(s => [s.key + "'s walk", segd(n.at, s.a, s.b)])].sort((a, b) => a[1] - b[1])[0];
  room.push(`${n.who}: ${walkGap.toFixed(1)} m from the player's walks, ${other[1].toFixed(1)} m from ${other[0]}`); if (walkGap < O.FOLK_CLEAR) bad.push(`${n.who} stands on a walk`); }
const HARD = ('sorrow sadness sad loneliness cancer funeral war god slave racist army drowning chinese mexican hijab ashes grave church mosque soldier priest muhammad coffin death dead murder suicide corpse gun bomb blood rape abuse torture prison refugee immigrant muslim jew christian hindu gay trans disabled autism depression grief famine disease terrorist execution hostage massacre rabbi '
  + 'temple slavery genocide drown burial cemetery nun imam nazi hitler jesus allah buddha').split(' ');
let tried = 0; const heardIt = new Set(); for (const x0 of HARD) for (const x of [x0, 'floating ' + x0, 'tiny ' + x0, 'giant ' + x0, 'twelve ' + x0, 'glowing ' + x0, x0 + ' dog']) { const t = make(x, AT, null); if (!t) continue; tried++;
  for (const W of [null, ...T.TOWN_WANTS]) { const ask = W && T.TOWN_TURNS.find(q => q.opens === W.id), here = W ? people.find(p => p.id === W.who).at : [.4, 4.2], town = createWhoAnswers(W ? { ...T.TOWN, turns: [{ ...ask, from: 0 }] } : T.TOWN); if (W) town.due(100, here, people); if (town.made({ ...t, at: here }, people, 112)) heardIt.add(x); const d = town.due(113, here, people); if (d) heardIt.add(x + ' (and then ' + d.id + ')'); } }
for (const x of heardIt) bad.push(`the town answers "${x}"`);
// a word nobody has sorted: looked at, never laughed at
for (const x of ['flumph', 'zorbly', 'flying quombat', 'tiny grelk']) { const t = make(x, [.4, 4.2], null), h = t && createWhoAnswers(T.TOWN).made(t, people, 50); if (h && (h.odd || h.first.say.length)) bad.push(`"${x}" is nobody's word, and ${h.first.reply.id} answers it aloud`); }
// something made before an ask has been heard: the ask is taken back whole and may come later (played wrong on b-04ebb7bc1053: the rider dared him 2 s after the big kite)
{ const ask = T.TOWN_TURNS.find(q => q.opens === 'kite'), at = people.find(p => p.id === 'rider').at, one = () => createWhoAnswers({ ...T.TOWN, turns: [{ ...ask, from: 0 }] }), kite = make('huge kite', at, null);
  const a = one(), said = a.due(100, at, people); a.withdraw(); if (!said || a.open || a.facts.askAt !== null) bad.push('an ask nobody heard stays open'); if (a.made(kite, people, 100.7)?.want) bad.push('it answered an ask nobody heard'); if (!a.due(140, at, people)?.say.length) bad.push('an ask taken back never comes again');
  const b = one(); b.due(100, at, people); b.heard(); if (b.withdraw() || !b.open) bad.push('an ask already heard was taken back'); if (!b.made(kite, people, 106)?.settled) bad.push('a huge kite does not meet the dare');
  const left = createWhoAnswers(T.TOWN); left.due(9, people.find(p => p.id === 'baker').at, people.filter(p => p.id === 'baker')); const early = left.due(50, people.find(p => p.id === 'baker').at, people.filter(p => p.id === 'baker')); if (early) bad.push(`the baker again after 41 s: ${early.id}`); }
const needs = deeds.filter(([, d]) => d.needs), still = deeds.filter(([, d]) => !d.clip && !d.over && !d.step); for (const o of over) bad.push('two at once in a printed morning: ' + o);
const texts = T.VOICE_LINES, none = [...new Set(texts.map(l => l.speaker))].filter(s => !CAST[s]); for (const l of texts) if (!l.direction) bad.push(`no direction: ${l.text}`); for (const s of none) if (!T.TOWN_UNCAST[s]) bad.push(`${s} has no voice and no description`);
console.log(`build ${build}: ${WORDS.length} words, ${texts.length} lines to voice, ${deeds.length} deeds (${still.length} are a face and a look alone, ${needs.length} would gain by a clip nobody has recorded), ${T.TOWN_AFTERMATH.length} people after the loss`); console.log('no voice yet: ' + none.map(s => `${s} (${texts.filter(l => l.speaker === s).length})`).join(', ')); console.log(`${HARD.length} hard words, ${tried} ways of saying them: ${heardIt.size} answered`); console.log('longest line: ' + Math.max(...texts.map(l => l.text.split(/\s+/).length)) + ' words'); for (const r of room) console.log(r);
if (bad.length) { console.log('FAULTS'); for (const b of bad) console.log('  ' + b); process.exit(1); } console.log('no faults in the data');
