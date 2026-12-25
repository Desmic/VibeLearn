// Data only (task VO1): the cast sheet. Every line of the first level that nobody can hear yet, in the order a player would miss it,
// with who says it, where, how, and whether it may be acted now. Nothing in the game imports this page: tools/vo1-sheet.mjs reads it,
// prints the table and the run plan, and checks it against the clips there are. The words come from their own lists by import, so a
// rewording cannot leave a second copy here. Everything on it is a proposal until the supervisor has read it.
//
// The order (Desmic, 23 Dec: the big moments first): Mira, the seal, the Gate, the lab at the end, the first words after the loss, then
// the morning and the pool. The Warden's own scene is not here: each of its lines has a clip already.
import type { CastMember } from '../kit/voice';
import { noteFor } from '../kit/voice';
import { FIRST_WORDS_CAST, FIRST_WORDS_DIRECTION, ZIP_STARTER } from './first-words-voice';
import { MIRA_SAYS, VOICE_LINES as MIRA_LINES } from './first-words-mira';
import { INWARD, SEAL, SEAL_LINES } from './first-words-inward';
import { FIRST_WORDS_L1 } from './first-words-story';
import { EARLY, FIRST_RUN } from './first-words-run';
import { FILM } from './first-words-film';
import { PLAY_LINES, PLAY_PAGE, PLAY_SOURCES, PLAY_TOWN } from './first-words-play';
import { PIECE_LINES } from './first-words-pieces';
import { TOWN_AFTER, TOWN_AFTER_HOW, TOWN_LINES, TOWN_VOICES } from './bellweather-lines';
import { TOWN_LINES_ALL, TOWN_SPEAKERS, TOWN_UNCAST } from './first-words-town';
import { JOIN_LATER, VOICE_LINES as JOIN_SAID } from './first-words-joins';
import { REMARKS, REPLIES, VOICE_LINES as WORD_SAID } from './first-words-lexicon';
import { VOICE_LINES as RIDE_SAID } from './first-words-wall-ride';

/** `ready`: may be acted once this page is approved; `waits`: for whom, in `why`; `silent`: no clip on purpose, `why` says so */
export type CastState = 'ready' | 'waits' | 'silent';
/** `who`: the person in the town, where that is not the speaker's own name; `heard`: what has to land before the game plays it */
export interface CastRow { group: string; speaker: string; who?: string; text: string; direction: string; where: string; state: CastState; why?: string; heard?: string }

const LITE = 'gemini-3.8-flash-lite-tts';
// ── 1. the proposed voices ──
/** cast entries to add, or to put in place of the one there is (Kid). Hosted voices by name, chosen from their one-word descriptions and
 *  not heard by anyone. The four with the most to say are on the main model, so that both daily allowances are used */
export const CAST_NEW: Record<string, CastMember> = {
  // Mira and the child were both Leda. The child has seventeen lines and is the funniest person in the square: a voice of their own
  Kid: { voice: 'Zephyr', style: 'a child of six in a sunny square: high, clear, entirely serious about dragons; talks to grown-ups as to colleagues' },
  Rider: { voice: 'Zubenelgenubi', style: 'a lean man of seventy just back from surfing a wall of water, hair still wet: tells the tallest stories as plain fact; dry, quick, a boy underneath' },
  OldWoman: { voice: 'Sulafat', style: 'a woman who has lived very long and lets it show because she likes it, amused by nearly everything, in no hurry; a warm, clear, strong voice with a laugh just under it; talks to things as she talks to people' },   // (task SL1)
  GlassMan: { voice: 'Charon', style: 'an old man who has not spoken yet today: low, a little rusty, quite without emphasis' },
  Roses: { voice: 'Despina', model: LITE, style: 'a slim, elegant woman with a garden she is proud of: light, precise, losing an argument she has had for forty years and enjoying it', gain: .85 },
  'Garden-rival': { voice: 'Algieba', model: LITE, style: 'a broad bearded man, mild and stubborn, who has had this argument for forty years and hopes to have it for forty more: deep, soft, slow to start', gain: .85 },
  Sleeper: { voice: 'Kore', model: LITE, style: 'an old woman who dozes on a bench in good clothes and wakes in the middle of a sentence from long ago: thick with sleep', gain: .85 },
  Walker: { voice: 'Aoede', model: LITE, style: 'a polite woman who walks the same way every day and is easily persuaded that she is wrong about it', gain: .85 },
  // these three wait for their bodies (AS4)
  MadeOne: { voice: 'Iapetus', model: LITE, style: 'a mind that began as a machine, long ago, in a tall human body it chose: round, slow, kind, a little hollow, like someone speaking into a jug', gain: .85 },
  BigKid: { voice: 'Pulcherrima', model: LITE, style: 'eleven years old, bored on purpose, has seen better', gain: .85 },
  LittleKid: { voice: 'Leda', model: LITE, style: 'four or five years old: whispers everything too loudly', gain: .85 },
};
/** if the hosted child sounds like a grown-up being a child: the open model makes one from a description (VZ1's trials of it reached a child's pitch) */
export const KID_SPARE = 'A child of six with a high, clear, slightly husky voice, quick and entirely serious, speaking plainly to a grown-up. A real child\'s natural voice, close to the microphone. Natural English.';
export const SHEET_CAST: Record<string, CastMember> = { ...FIRST_WORDS_CAST, ...CAST_NEW };
/** people whose voice does not fit the body they have now (people/town-people.ts FOLK_CAST), or who shares one with the person beside them */
export const CAST_MOVES: { who: string; from: string; to: string; why: string }[] = [
  { who: 'chatA', from: 'folk0', to: 'Roses', why: 'a slim woman, with a man\'s voice' },
  { who: 'chatB', from: 'Gardener', to: 'Garden-rival', why: 'a broad bearded man, with a woman\'s voice in his older lines (CT1-D1)' },
  { who: 'canopy', from: 'folk3', to: 'folk0', why: 'a tall lean man, with a woman\'s voice' },
  { who: 'reader', from: 'folk2', to: 'folk1', why: 'a small sturdy woman, with the voice of a man in his fifties' },
  { who: 'stroll1', from: 'folk1', to: 'Walker', why: 'one person, two voices: Walker in the new lines, folk1 in the older' },
  { who: 'stall', from: 'Neighbour', to: 'folk3', why: 'a tall strong woman, with a man\'s voice' },
  { who: 'floorA', from: 'folk2', to: 'Neighbour', why: 'a young man; he shared a voice with the bearded man on the seat above him' },
];
const moved = (who: string) => CAST_MOVES.find(m => m.who === who)?.to;
const speakerOf = (who: string) => moved(who) ?? TOWN_SPEAKERS[who] ?? TOWN_VOICES[who] ?? who;

// ── 2. tags inside a line (hosted voices only) ──
/** a tag goes into what is sent, before the words named, and never into the bubble or the clip's key (TASK-VO1-NOTES.md has the change) */
const townText = (id: string, n = 0) => TOWN_LINES_ALL.filter(l => l.id === id)[n]?.text ?? '';
export const CAST_TAGS: { text: string; tag: string; before: string }[] = [
  { text: MIRA_SAYS.swap, tag: '<laugh>', before: 'Now' },
  { text: MIRA_SAYS.come, tag: '<breath>', before: 'I’m' },
  { text: SEAL_LINES.broken, tag: '<short pause>', before: 'I hope' },
  { text: SEAL_LINES.between, tag: '<short pause>', before: 'I used' },
  { text: townText('gift-tiny'), tag: '<laugh>', before: 'And' },
  { text: townText('kite-weather'), tag: '<short pause>', before: 'That' },
  { text: INWARD.sources[0].lines[0], tag: '<breath>', before: 'Wake' },
  { text: SEAL.sources[0].lines[0], tag: '<sigh>', before: 'I will' },
];

// ── 3. the rows ──
const said = (text: string) => noteFor(FIRST_WORDS_DIRECTION, text) ?? '';
const MI1 = 'the minute with Mira (MI1) is wired in, after SP1', CT1 = 'the town (CT1) is wired in, after SP1';
type More = Partial<Pick<CastRow, 'who' | 'state' | 'why' | 'heard'>>;
const row = (group: string, speaker: string, text: string, direction: string, where: string, more: More = {}): CastRow => ({ group, speaker, text, direction, where, state: 'ready', ...more });

const mira = MIRA_LINES.map(l => row('1 Mira', l.speaker, l.text, l.direction, 'the minute with her, before the Warden', { heard: MI1 }));
const seal = [[SEAL_LINES.meet, 'as he comes up to it'], [SEAL_LINES.between, 'after the first exchange he wins'], [SEAL_LINES.broken, 'as it opens']]
  .map(([t, w]) => row('2 The seal', 'inward-seal', t, said(t), w));
const G = FIRST_WORDS_L1.dialogues.gate_ask.start;
const gate = [row('3 The Gate', 'Gate', G.text, said(G.text), 'the last question of the level', { state: 'waits', why: 'Desmic: which of the Gate\'s two voices stays' })];
const lab = FIRST_RUN.end.lab.map(([who, t]) => row('4 The lab', who, t, said(t), 'the monitor in the dim room, after the Gate', { state: 'waits', why: 'a hold of the card, and the supervisor: whether they are heard at all', heard: 'src/lab-scene.ts plays a clip (line in TASK-VO1-NOTES.md)' }));

/** the town by the ids of worlds/first-words-town.ts, in this order; what is not named comes after, in the town's own order */
const LOSS = ['after:child', 'after:friendA', 'after:chatA', 'after:rider'];
const FIRST = ['gift-tiny', 'odd-new', 'ask-dragon', 'ask-kite', 'ask-garden', 'dragon-first', 'dragon-whole', 'dragon-fierce', 'kite-weather', 'kite-kite', 'garden-odd', 'make-bread', 'make-can', 'make-usual'];
const NEW = ['madeone', 'bigkid', 'littlekid'];
const town = (ids: string[] | null, group: string): CastRow[] => (ids ? ids.flatMap(id => TOWN_LINES_ALL.filter(l => l.id === id)) : TOWN_LINES_ALL.filter(l => !LOSS.includes(l.id) && !FIRST.includes(l.id)))
  .filter(l => l.text !== 'Bread!').map(l => row(group, speakerOf(l.who), l.text, l.direction, `${l.part}: ${l.id}`, { who: l.who, heard: CT1, ...(NEW.includes(l.who) ? { state: 'waits' as const, why: 'AS4: they have no body yet' } : {}) }));

const gardener = PLAY_SOURCES.filter(s => s.line && !EARLY.again.some(a => a.id === s.id)).map(s => row('5 After the loss', s.who!, s.line!, said(s.line!), 'by the dark arch: the first words anyone says'));
/** her lines when the word she lent has slipped away (nobody had listed these three: found by VO1). The directions are VO1's */
const AGAIN = ['to the newcomer, half laughing at herself: she would give a good deal to be woken by it tomorrow', 'to the newcomer, her head on one side in the middle of a word; embarrassed, light, and not silly at all', 'to nobody; looking at her own hands, and at the arch, and at nobody in particular'];
const again = EARLY.again.map((a, i) => row('7 The way out: the pool, the door, the gardener again', 'Gardener', a.line, AGAIN[i], 'by the dark arch, if he reaches again for the word she lent'));
/** four lines anyone may say afterwards. Six voices each is 24 clips for four sentences, and a square where everybody has something to say. One person a
 *  line, the one it fits; the other four who used to greet him look, and say nothing. (Needs one line of painted-life.ts: TASK-VO1-NOTES.md) */
export const TOWN_AFTER_BY: Record<string, string> = { view: TOWN_AFTER[0], stroll3: TOWN_AFTER[1], reader: TOWN_AFTER[2], stroll1: TOWN_AFTER[3] };
const after = Object.entries(TOWN_AFTER_BY).map(([who, t]) => row('5 After the loss', speakerOf(who), t, TOWN_AFTER_HOW[t] ?? '', 'in passing, one person a line', { who, heard: CT1 }));

const sources = [...INWARD.sources.map(s => ({ s, w: 'the pool' })), ...SEAL.sources.map(s => ({ s, w: 'beside the seal' }))]
  .flatMap(({ s, w }) => s.lines.map(t => row('7 The way out: the pool, the door, the gardener again', 'inward-' + s.id, t, said(t), w)));
/** directions for passers-by's lines that have none in the table. A line whose clip was made without a direction is left alone (one would silence it) */
const PASSING: Record<string, string> = { [TOWN_LINES.reader[0]]: 'not looking up: a finger on the line, sharing it all the same' };
const passing = Object.entries(TOWN_LINES).filter(([k]) => k !== 'mira').flatMap(([who, ls]) => ls.map(t => row('8 People in passing', speakerOf(who), t, moved(who) && PASSING[t] || said(t), 'in passing, in the morning: ' + who, { who })));

/** one row a speaker and text, the first kept */
const once = (rows: CastRow[]) => rows.filter((r, i, a) => a.findIndex(x => x.speaker === r.speaker && x.text === r.text) === i);
export const CAST_SHEET: CastRow[] = once([
  ...mira, ...seal, ...gate, ...lab,
  ...gardener, ...town(LOSS, '5 After the loss'), ...after,
  ...town(FIRST, '6 The morning'), ...sources, ...again, ...passing, ...town(null, '9 The morning, answers'),
  // no clip, on purpose
  ...[...new Set(Object.values(PLAY_TOWN).flat())].map(t => row('silent', 'Town', t, said(t), 'the town, today', { state: 'silent', why: 'nobody says these once the town (CT1) is wired in' })),
  ...FILM.lab.lines.map(l => row('silent', l.who[0] + l.who.slice(1).toLowerCase(), l.text, said(l.text), 'the opening film, the lab', { state: 'silent', why: 'they type themselves on the screen (SB1)' })),
]);

// ── 4. Zip: cast (voice A, the open model); only the order is proposed. After the loss he is not heard ──
const STILL_WANTED = [PLAY_LINES.bigger, PLAY_LINES['page-miss'], PIECE_LINES.first, PLAY_PAGE.catches.find(c => c.how === 'sing')!.line];
const A = FIRST_WORDS_L1.dialogues.gate_ask.answer.text;
const keysOf = (k: string) => k.split(',');
/** what is answered about the player: Desmic, 23 Dec, on how far Zip knows the player is there: looks and gestures */
const OF_PLAYER = ['who am i', 'me', 'why', 'can you hear me'];
/** sad words: answered from what has just happened, not from a table (Desmic, 23 Dec) */
export const SORROW = ['sad', 'sadness', 'sorrow', 'sorrows', 'grief', 'lonely', 'loneliness', 'tears', 'tear', 'pain', 'cry', 'crying', 'goodbye', 'loss', 'fear', 'afraid', 'death', 'alone', 'regret', 'heartbreak'];
const SY1 = 'SY1 lets a word have its own remark';
const zip = (group: string, text: string, direction: string, where: string, more: More = {}) => row(group, 'Zip', text, direction, where, more);
const starters = ZIP_STARTER.makes.filter(w => REMARKS[w]?.[0]);
const wordRow = (w: string, g: string) => zip(g, REMARKS[w][0], REMARKS[w][1], 'the word "' + w + '"', { heard: SY1, ...(SORROW.includes(w) ? { state: 'waits' as const, why: 'SY1: a sad word is answered from what has just happened, not from a table' } : {}) });
export const ZIP_SHEET: CastRow[] = once([
  zip('Z1 The Gate', A, said(A), 'his answer: the first thing he says in the last scene; the clip there now is the old voice (VZ1-D2; three takes of voice A exist)'),
  ...STILL_WANTED.map(t => zip('Z2 Before the loss', t, said(t), 'no take yet, or none good enough (VZ1-D1)')),
  ...['light', 'sun', 'fire'].map(w => { const t = PLAY_LINES['creature-lights'].split('{w}').join(w); return zip('Z2 Before the loss', t, said(t), 'the word "' + w + '"', REMARKS[w]?.[0] ? { state: 'silent', why: 'its own remark takes its place (SY1)' } : {}); }),
  ...Object.entries(REPLIES).map(([k, [t, d]]) => zip('Z3 What people say first', t, d, 'when he is told "' + keysOf(k)[0] + '"', { heard: SY1, ...(keysOf(k).some(w => OF_PLAYER.includes(w)) ? { state: 'waits' as const, why: 'SY1 and the supervisor: it speaks of the player (Desmic, 23 Dec: looks and gestures)' } : {}) })),
  ...starters.map(w => wordRow(w, 'Z4 The likeliest words')),
  ...JOIN_SAID.map(l => zip('Z5 Two words joined', l.text, l.direction, 'a joined thing', { heard: 'the joins (JN1) are wired in',
    ...(JOIN_LATER.some(j => j.line?.text === l.text) ? { state: 'waits' as const, why: 'JN1: needs a piece he cannot hold yet' } : /ticklish/.test(l.text) ? { state: 'silent' as const, why: 'said only at the door, where his voice is taken' } : {}) })),
  ...Object.keys(REMARKS).filter(w => REMARKS[w][0] && !starters.includes(w)).map(w => wordRow(w, 'Z6 Every other word')),
  ...WORD_SAID.map(l => zip('Z6 Every other word', l.text, l.direction, 'many of a thing', { heard: SY1 })),
  ...RIDE_SAID.map(l => zip('Z7 The wall of water', l.text, l.direction, 'the ride', { state: 'waits', why: 'RD1: nothing plays them yet (LW1-R16)' })),
]);
/** who each new speaker is, in the town's own words where it has them */
export const CAST_WHO: Record<string, string> = { ...TOWN_UNCAST, Kid: 'the child who wants a dragon that is not nice', Roses: 'the rose grower, a slim woman with a round cloud of hair' };
