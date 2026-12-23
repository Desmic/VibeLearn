// Lists every line that should be spoken aloud, with its speaker's voice, into
// public/voice/lines.json. tools/voice.mjs then makes one clip per line.
//   ./build.sh && node tools/voice-lines.mjs
//   node tools/voice-lines.mjs --root out --dest ./audit/lines.json --audit
// Sources: the story scripts (lines with a speaker; the Warden's thoughts, heard
// through the Stream), the townsfolk's lines, and lines still written in code
// (the Gate's, Mira's call over the relay), found by pattern. Narration and
// Zip's inner thoughts stay silent text. Reads the compiled game in out/.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

// Optional paths let a local audit inventory a module build without replacing the published list.
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const OUT = path.resolve(arg('--root', 'out'), 'src'), SRC = path.resolve('src');
const output = path.resolve(arg('--dest', 'public/voice/lines.json'));
const load = p => import(pathToFileURL(path.join(OUT, p)).href);
const { FIRST_WORDS_L1 } = await load('worlds/first-words-story.js');
const { STOP2_STORY } = await load('worlds/stop2-loom.js');
const { STOP3_STORY } = await load('worlds/stop3-chime.js');
const { PROLOGUE } = await load('worlds/first-words-prologue.js');
const { LAB_START } = await load('worlds/first-words-lab.js');
const { FIRST_WORDS_CAST: CAST, FIRST_WORDS_SPOKEN: SPOKEN, FIRST_WORDS_DIRECTION: DIRECTION } = await load('worlds/first-words-voice.js');
const { TOWN_LINES, TOWN_AFTER, TOWN_VOICES } = await load('worlds/bellweather-lines.js');
const { clipKey, directionFor, cleanText, noteFor } = await load('kit/voice.js');   // (task VZ1) noteFor: a template's direction for a line with its word in it

const lines = new Map(), missingCast = new Set();
const add = (speaker, text, from, extra = {}) => {
  const c = CAST[speaker]; if (!c) { missingCast.add(speaker); return; }
  const shown = cleanText(text), spoken = cleanText(SPOKEN[shown] ?? shown), note = noteFor(DIRECTION, shown) ?? '';   // (task VZ1)
  const key = clipKey(c, spoken, note);
  if (lines.has(key) && speaker === 'Zip') Object.assign(lines.get(key), extra);   // (task VZ1) (the story's own list has the joke and the Gate's answer too)
  if (!lines.has(key)) lines.set(key, { key, speaker, voice: c.voice, ...(c.model ? { model: c.model } : {}), ...(c.tempo ? { tempo: c.tempo } : {}), ...(c.engine ? { engine: c.engine, desc: c.desc, note } : {}), style: directionFor(c, note), text: spoken, shown, from, ...extra });
};
for (const s of [FIRST_WORDS_L1, STOP2_STORY, STOP3_STORY]) {
  for (const [id, d] of Object.entries(s.dialogues)) for (const [lid, l] of Object.entries(d)) if (l.speaker) add(l.speaker, l.text, `${s.id}:${id}.${lid}`);
  for (const [id, t] of Object.entries(s.thoughts)) { const v = t.who && s.thoughtVoices?.[t.who]; if (v) for (const x of [t.text].flat()) add(v, x, `${s.id}:thought.${id}`); }
}
// Mira's reaction is selected at runtime from the player's delivery.
const { routeLines } = await load('city/word-duel.js');
for (const [route, text] of Object.entries(routeLines)) add('Mira', text, 'city:letter.' + route);
// the prologue: the lab's log and the narrator (cut 14 Nov: nothing of it plays, and it no longer exports its lines)
for (const l of [...(PROLOGUE?.narration ?? []), ...(PROLOGUE?.rewindLine ? [PROLOGUE.rewindLine] : [])]) add(l.speaker, l.text, 'prologue');
// the lab's operators over the title's glitch as a run starts (worlds/first-words-lab.ts)
for (const [who, text] of LAB_START) add(who, text, 'title:start');
// Mira's lanterns on the isles (worlds/first-words-marks.ts) and her faint voice in the demo's ending (first-words-demo.ts)
const { MIRA_MARKS } = await load('worlds/first-words-marks.js');
for (const m of MIRA_MARKS.marks) add('Mira', m.line, `marks:${m.id}`);
const { DEMO_END } = await load('worlds/first-words-demo.js');
if (DEMO_END.mira) add('Mira', DEMO_END.mira, 'ending');
// (task P1-S) the Warden from his window, the lab's cut-ins, Pim's voice in the vault's jar, and Zip's voiced thoughts
for (const l of [DEMO_END.hello, DEMO_END.read].filter(Boolean)) add('Warden', l, 'ending');
const { LAB_CUTINS } = await load('worlds/first-words-lab.js'); for (const c of LAB_CUTINS) for (const [who, text] of [...c.lines, ...(c.first ?? []).flatMap(f => f.lines)]) add(who, text, `lab:${c.id}`);
const { STORY_CLUES } = await load('worlds/first-words-story.js'); add(STORY_CLUES.jar.speaker, STORY_CLUES.jar.line, 'clue:jar');
// (task VZ1) Zip in the first level: what he says with his voice (before the Warden takes it, and at the Gate) is acted; what he can only
// think while it is taken is listed `unvoiced` (the silence is the point); the old game's lines of his are listed and not acted.
// `order`: 1 before the loss, 2 the Gate. A line with a word dropped in is listed whole for the starter words (ZIP_STARTER)
{ // (task VZ1)
  const { PLAY_LINES: PL, PLAY_PAGE, PLAY_PROBLEMS, PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS } = await load('worlds/first-words-play.js'), { PIECE_LINES, PIECE_TRAP } = await load('worlds/first-words-pieces.js');
  const { DREAM_WORDS } = await load('worlds/first-words-dream-words.js'), { INWARD_LINES, SEAL_ZIP } = await load('worlds/first-words-inward.js'), { ZIP_STARTER } = await load('worlds/first-words-voice.js');
  const { buildWordKind } = await load('kit/word-kind.js'), { spaceOf } = await load('kit/utter.js'), kinds = buildWordKind(spaceOf(DREAM_WORDS.dream), PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS);
  const list = x => [x ?? []].flat().filter(Boolean), fill = (t, k) => Object.entries(k).reduce((a, [x, y]) => a.split(`{${x}}`).join(y), t), whole = t => !/\{\w+\}/.test(t);
  const say = (ts, from, extra) => { for (const t of list(ts)) if (whole(t)) add('Zip', t, from, extra); };
  const before = { order: 1 }, taken = { unvoiced: true, why: 'his voice is taken' }, old = { unvoiced: true, why: 'the old game' };
  // before the loss
  for (const k of ['eaten', 'bigger', 'many', 'ride', 'smaller', 'page-loose', 'page-miss']) say(PL[k], 'play:' + k, before);
  for (const c of PLAY_PAGE.catches) say(c.line, 'play:page-' + c.how, before);
  for (const k of ['open', 'open-touch', 'mic', 'mic-none', 'mic-refused', 'blocked', 'empty']) say(DREAM_WORDS.lines[k], 'say-line:' + k, before);
  say(FIRST_WORDS_L1.dialogues.zip_joke.start.text, 'scene:zip_joke', before); for (const k of ['none', 'first']) say(PIECE_LINES[k], 'pieces:' + k, before);
  for (const w of ZIP_STARTER.makes) { if (DREAM_WORDS.lexicon[w]) { console.log(`  "${w}" is painted or a modifier: he makes it without this remark, so it is not listed`); continue; }
    const k = kinds.kindOf(w).kind; for (const t of list(PL['creature-' + k])) say(fill(t, { w, k }), `play:creature-${k}`, { ...before, starter: true }); }
  for (const [t, ms] of Object.entries(ZIP_STARTER.moves)) for (const m of ms) for (const l of list(PIECE_LINES[m])) say(fill(l, { t }), 'pieces:' + m, { ...before, starter: true });
  // with his voice back
  say(FIRST_WORDS_L1.dialogues.gate_ask.answer.text, 'scene:gate_ask', { order: 2 });
  // while it is taken
  for (const k of ['lost', 'loose', 'loose-2', 'stones', 'stones-short', 'two-words', 'dark-stop', 'door-stop', 'gap-stop']) say(PL[k], 'play:' + k, taken);
  for (const p of PLAY_PROBLEMS) for (const a of [...p.answers, ...(p.refuse ?? [])]) say(a.line, `play:${p.id}-${a.how}`, taken);
  for (const a of [...PIECE_TRAP.answers, ...PIECE_TRAP.refuse]) say(a.line, 'trap:' + a.how, taken);
  for (const [k, t] of Object.entries(INWARD_LINES)) say(t, 'pool:' + k, taken); for (const [k, t] of Object.entries(SEAL_ZIP)) say(t, 'seal:' + k, taken);
  // the old game
  const { ZIP_VOICED } = await load('worlds/first-words-voice.js'); say(ZIP_VOICED, 'zip:thought', old);
  for (const l of lines.values()) if (l.speaker === 'Zip' && !l.order && !l.unvoiced) Object.assign(l, old);
} // (task VZ1)
for (const [k, ls] of Object.entries(TOWN_LINES)) for (const l of ls) add(TOWN_VOICES[k] ?? 'folk0', l, `town:${k}`);
// after the attack, any townsperson may say any of these: one clip per townsfolk voice
const townVoices = [...new Set(Object.entries(TOWN_VOICES).filter(([k]) => k !== 'mira').map(([, v]) => v))];
for (const l of TOWN_AFTER) for (const v of townVoices) add(v, l, 'town:after');
// lines still in code: literal strings only (lines built from variables stay unvoiced)
const lit = String.raw`'((?:[^'\\]|\\.)*)'`, unq = s => s.replace(/\\'/g, "'");
const calls = /if \(letter\) g\.bark\('(Mira|Zip)', '((?:[^'\\]|\\.)*)'/g;
for (const m of readFileSync(path.join(SRC, 'story.ts'), 'utf8').matchAll(calls)) {
  add(m[1], unq(m[2]), 'city:letter.call', m[1] === 'Zip' ? { unvoiced: true, why: 'the old game' } : {});   // (task VZ1)
}
for (const m of readFileSync(path.join(SRC, 'island.ts'), 'utf8').matchAll(new RegExp(String.raw`gateSays\(` + lit, 'g'))) add('Gate', unq(m[1]), 'island.ts');
// (task P1-W) the Gate's lines after a miss, made from its engine and notes (worlds/first-words-gate.ts): every one it can say,
// listed unvoiced until their clips are made
{ const { gateFacts, gateMissLines } = await load('worlds/first-words-gate.js'), { station } = await load('worlds/first-words-stations.js'), gs = station('blossom-gate');
  for (const l of gateMissLines(gateFacts(gs.content.ladder, gs.content.notes), gs.content.notes)) add('Gate', l, 'island.ts:miss', { unvoiced: true }); }
for (const m of readFileSync(path.join(SRC, 'relay.ts'), 'utf8').matchAll(new RegExp(String.raw`g\.say\(` + lit + String.raw`[\s\S]{0,300}?speaker: '(\w+)'`, 'g'))) add(m[2], unq(m[1]), 'relay.ts');

const list = [...lines.values()].sort((a, b) => a.speaker.localeCompare(b.speaker) || a.text.localeCompare(b.text));
mkdirSync(path.dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify({
  _about: 'Lines to speak (written by tools/voice-lines.mjs; clips made by tools/voice.mjs). key = clipKey(cast member, text, direction) in src/kit/voice.ts.',
  lines: list,
}, null, 1) + '\n');
if (process.argv.includes('--audit')) {
  // Compare local bytes only. No synthesizer, browser or account is involved.
  const assets = path.resolve(OUT, '..', 'voice');
  const manifest = JSON.parse(readFileSync(path.join(assets, 'manifest.json'), 'utf8')).clips;
  const packed = JSON.parse(readFileSync(path.join(assets, 'clips.json'), 'utf8'));
  const pending = list.filter(l => !l.unvoiced && !packed[l.key]);
  const city = list.filter(l => l.from.startsWith('city:letter.'));
  if (city.length !== Object.keys(routeLines).length + 2) throw Error('Letter voices incomplete');
  const corrupt = Object.keys(packed).filter(k => !manifest[k]);
  for (const [k, record] of Object.entries(manifest)) {
    const raw = readFileSync(path.join(assets, record.file));
    if (!raw.length || !(record.dur > 0) || !packed[k] || !raw.equals(Buffer.from(packed[k], 'base64'))) corrupt.push(k);
  }
  if (corrupt.length) throw Error('Voice pack mismatch for ' + corrupt.join(', '));
  console.log('Verified ' + Object.keys(packed).length + ' clips. Pending recordings across the campaign: ' +
    pending.length + ', including ' + pending.filter(l => city.includes(l)).length + ' letter lines.');
}
const chars = list.reduce((n, l) => n + l.text.length, 0), by = {};
for (const l of list) by[l.speaker] = (by[l.speaker] ?? 0) + 1;
console.log(`${list.length} lines, ${chars} characters → ${output}`);
console.log(Object.entries(by).map(([k, n]) => `${k} ${n}`).join(' · '));
if (missingCast.size) console.log('Speakers with no voice in the cast (left silent):', [...missingCast].join(', '));
