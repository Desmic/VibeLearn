import type { Expr, GameRulesSpec } from '../kit/game-rules';
import { assemblyRules, assemblyAnswers } from '../kit/assemble-rules';
import type { StationSpec } from '../kit/station';
import type { StoryScript } from '../kit/story-script';
import { checkPieces, splitWord } from '../kit/pieces';

// Stop 2, Loom Isle: "an engine reads pieces, not words, and its room is
// counted in pieces". Everything here is data, following
// design/stop2-loom-learning-design.json: the Word Loom's rules, its station
// (what it teaches, logs and rewards, and what its messages say) and the story
// around it. `src/loom.ts` only draws the loom console and sends actions.
// Splits follow from the loom's spools (its vocabulary, kit/pieces.ts): a word on a
// spool is one piece; any other word is wound from spool pieces, the longest that
// fits first, the way a real tokenizer's vocabulary works (audit 27 Nov, I2: four
// testers reasoned right and answered 8 because the split could not be derived).

const f = (field: string): Expr => ({ field });
const eq = (a: Expr, b: Expr): Expr => ({ op: 'eq', left: a, right: b });
const set = (field: string, value: Expr) => ({ op: 'set' as const, field, value });

// the call the player builds (step 3): a verb, who, and from what; each choice costs its pieces
export const LOOM_PARTS = {
  verb: [
    { id: 'free', text: 'Free', pieces: [['Free']] },
    { id: 'release', text: 'Release', pieces: [['Release']] },
    { id: 'unhex', text: 'Unhex', pieces: [['Un', 'hex']] },
    { id: 'disenchant', text: 'Disenchant', pieces: [['Dis', 'en', 'chant']] },
  ],
  who: [
    { id: 'tavi', text: 'Tavi', pieces: [['Ta', 'vi']] },
    { id: 'weaver', text: 'the weaver', pieces: [['the'], ['weaver']] },
    { id: 'both', text: 'the weaver Tavi', pieces: [['the'], ['weaver'], ['Ta', 'vi']] },
  ],
  from: [
    { id: 'loom', text: 'from the loom', pieces: [['from'], ['the'], ['loom']] },
    { id: 'enchanted', text: 'from the enchanted loom', pieces: [['from'], ['the'], ['en', 'chant', 'ed'], ['loom']] },
  ],
} as const;
export type LoomPart = keyof typeof LOOM_PARTS;
const cost = (o: { pieces: readonly (readonly string[])[] }) => o.pieces.flat().length;

// the build step's rules (kit/assemble-rules.ts): one slot per part, its cost in pieces, six at most
const LOOM_BUILD = assemblyRules({
  slots: Object.fromEntries((Object.keys(LOOM_PARTS) as LoomPart[]).map(p => [p, LOOM_PARTS[p].map(o => ({ id: o.id, cost: cost(o) }))])),
  limit: 6, costField: 'pieces', when: eq(f('phase'), 'build'),
  // weave: the loom splits the call; it frees Tavi only if every piece fits on the rail
  check: { action: 'weave', decision: 'build-call', right: { choice: 'fits', effects: [set('phase', 'done')], emits: ['tavi-free'] },
    wrong: [{ when: { op: 'in', left: f('verb'), right: ['unhex', 'disenchant'] }, choice: 'short-in-letters', emits: ['spills'] }, { choice: 'too-many-pieces', emits: ['spills'] }] },
});

export const LOOM_RULES: GameRulesSpec = {
  schemaVersion: '1', id: 'loom.word-loom', version: '2',
  state: {
    // lift three pieces (guided) → predict the jammed message's pieces → build a call that fits
    phase: { type: 'enum', values: ['guided', 'predict', 'build', 'done'], initial: 'guided' },
    lifted: { type: 'integer', initial: 0, min: 0, max: 3 },
    ...LOOM_BUILD.state,
  },
  actions: {
    lift: {
      when: eq(f('phase'), 'guided'),
      branches: [
        { when: eq(f('lifted'), 2), effects: [{ op: 'add', field: 'lifted', value: 1 }, set('phase', 'predict')], emits: ['piece-lifted', 'band-weaves'] },
        { effects: [{ op: 'add', field: 'lifted', value: 1 }], emits: ['piece-lifted'] },
      ],
    },
    // the first prediction counts; right or wrong, the loom then shows the split
    'predict.words': { when: eq(f('phase'), 'predict'), effects: [set('phase', 'build')], emits: ['decide:predict-pieces:wrong:one-per-word', 'loom-splits'] },
    'predict.pieces': { when: eq(f('phase'), 'predict'), effects: [set('phase', 'build')], emits: ['decide:predict-pieces:right:pieces', 'loom-splits'] },
    'predict.near': { when: eq(f('phase'), 'predict'), effects: [set('phase', 'build')], emits: ['decide:predict-pieces:wrong:other-cuts', 'loom-splits'] },
    'predict.letters': { when: eq(f('phase'), 'predict'), effects: [set('phase', 'build')], emits: ['decide:predict-pieces:wrong:one-per-letter', 'loom-splits'] },
    ...LOOM_BUILD.actions,
  },
  objectives: { free: { when: eq(f('phase'), 'done') } },
};

/** a message as the loom sees it: each word's pieces */
export interface LoomMessage { id: string; text: string; pieces: string[][] }
export interface LoomContent {
  slots: number;
  /** the pieces the loom knows, one per spool, in the order they hang (kit/pieces.ts): every split follows from these */
  vocab: string[];
  guided: LoomMessage;
  /** a word the loom winds from its spools while the player watches, before the jammed message (longest piece first) */
  demo: LoomMessage;
  jammed: LoomMessage;
  /** the player marks where the loom will cut the jammed message, letter by letter; the marks are judged as one of
   *  these rules actions: every cut right · no cuts (one piece a word) · a cut between every letter · any other cuts */
  marks: { right: string; words: string; letters: string; other: string };
  /** the rule the demo shows, in one line under it (the demo itself does the telling: task U) */
  rule: string;
  /** the console's few words (task U, run 47: "a lot of reading … where I came closest to zoning out"): the rest is told
   *  by the loom itself (lit spools, the live count, the cuts, the pieces that fall off the rail) and Tavi, in passing */
  says: { predict: string; right: string; rightLater: string; build: string; again: string; fits: string; split: string; spill: string; toJam: string; toBuild: string; retry: string };
  realEngines: string;
}

export const LOOM_STATION: StationSpec & { content: LoomContent } = {
  kind: 'station', id: 'loom-fit', name: 'The Word Loom', teaches: ['pieces', 'room'],
  place: { anchor: 'word-loom', r: 3.8 }, action: 'Use the Word Loom', rules: 'loom.word-loom',
  decisions: [
    { id: 'predict-pieces', asks: 'Where will the loom cut this message into pieces?' },
    { id: 'build-call', asks: 'Build a call (do what, who, from what) that fits the six slots.' },
  ],
  stars: {
    title: 'Tavi is free!',
    rows: [
      { done: 'Freed Tavi from the loom' },
      { firstTry: 'predict-pieces', text: 'Marked every cut right, first try' },
      { firstTry: 'build-call', text: 'Wove a call that fits, first try' },
    ],
  },
  content: {
    slots: 6,
    // whole words first, then the bits it winds the rest from ("ch" and "ant" are on spools too: longest first is
    // what makes "chant" one piece, not two)
    vocab: ['free', 'the', 'from', 'loom', 'weaver', 'release', 'chant', 'hex', 'dis', 'en', 'ed', 'un', 'ta', 'vi', 'ch', 'ant'],
    guided: { id: 'guided', text: 'Free the weaver', pieces: [['Free'], ['the'], ['weaver']] },
    demo: { id: 'demo', text: 'chanted', pieces: [['chant', 'ed']] },
    jammed: { id: 'jammed', text: 'Free Tavi from the enchanted loom', pieces: [['Free'], ['Ta', 'vi'], ['from'], ['the'], ['en', 'chant', 'ed'], ['loom']] },
    marks: { right: 'predict.pieces', words: 'predict.words', letters: 'predict.letters', other: 'predict.near' },
    rule: 'Not on a spool? The <b>longest</b> spool piece goes first.',
    says: {
      predict: '<b>Tap</b> where the loom will cut.', right: 'Every cut right!', rightLater: 'Every cut right this time.',
      build: 'Weave a call to free Tavi.', again: 'Count <b>pieces</b>, not letters.', fits: 'It fits!',
      split: '{words} broke into parts.', spill: 'Too many!', toJam: 'To the jam', toBuild: 'Weave your own call', retry: 'Change the call',
    },
    realEngines: 'A real engine\'s pieces are its vocabulary: tens of thousands of them, learned from huge amounts of text. Common words get a piece of their own; rare words and names are built from smaller pieces, longest first, so their splits can look odd. Spaces and capitals count too. Room is counted in those pieces.',
  },
};
export const STOP2_STATIONS: StationSpec[] = [LOOM_STATION];

/** Checks that the loom's content agrees with its rules' answers (a generator could get these wrong), and that every
 *  split the loom shows follows from its spools, longest piece first (so the count can be worked out from what is shown). */
export function checkLoomContent(c: LoomContent) {
  const issues: string[] = [];
  const count = (m: LoomMessage) => m.pieces.flat().length;
  for (const m of [c.guided, c.demo, c.jammed]) {
    if (m.pieces.map(p => p.join('')).join(' ').toLowerCase() !== m.text.toLowerCase()) issues.push(`"${m.text}": pieces don't spell the text`);
  }
  if (count(c.guided) > c.slots) issues.push('the guided message does not fit');
  if (count(c.jammed) <= c.slots) issues.push('the jammed message fits, so nothing is jammed');
  // the marks: the four judgements are the rules' four predict actions, and they can't be confused
  const acts = Object.values(c.marks);
  for (const a of acts) if (!LOOM_RULES.actions[a]) issues.push(`the marks name "${a}", which the rules don't have`);
  if (new Set(acts).size !== acts.length) issues.push('two kinds of marks are judged as the same action');
  const right = LOOM_RULES.actions[c.marks.right] as { emits?: string[] } | undefined;
  if (!right?.emits?.some(e => e.startsWith('decide:predict-pieces:right'))) issues.push('the right marks are not judged right by the rules');
  if (c.jammed.pieces.every(w => w.length === 1)) issues.push('no word of the jammed message is cut, so there is nothing to mark');
  if (c.jammed.pieces.some(w => w.length > 1 && w.join('').length === w.length)) issues.push('a word is cut between every letter, so the right marks are the "every letter" marks');
  if (c.jammed.pieces.flat().some(p => p.replace(/[^A-Za-z]/g, '').length < 2)) issues.push(`"${c.jammed.text}" has a one-letter piece (it would teach that odd words break into letters)`);
  // every split follows from the spools: the messages, the demo and every tile of the call the player builds
  const all = [...LOOM_PARTS.verb, ...LOOM_PARTS.who, ...LOOM_PARTS.from];
  issues.push(...checkPieces(c.vocab, [c.guided, c.demo, c.jammed, ...all], { minPiece: 2 }));
  for (const o of all) {
    if (o.pieces.map(p => p.join('')).join(' ').toLowerCase() !== o.text.toLowerCase()) issues.push(`"${o.text}": pieces don't spell the text`);
    if (o.pieces.flat().some(p => p.replace(/[^A-Za-z]/g, '').length < 2)) issues.push(`"${o.text}" has a one-letter piece`);
  }
  // the demo shows the rule that decides the jammed message: longest first gives fewer pieces than shortest first would
  const shortest = (w: string) => { const v = c.vocab.map(x => x.toLowerCase()), out: string[] = []; for (let i = 0; i < w.length;) { const n = [2, 3, 4, 5, 6, 7].find(n => v.includes(w.slice(i, i + n).toLowerCase())); if (!n) return null; out.push(w.slice(i, i + n)); i += n; } return out; };
  const d = c.demo.pieces[0], sd = shortest(c.demo.text);
  if (c.demo.pieces.length !== 1 || !sd || sd.length <= d.length) issues.push(`the demo "${c.demo.text}" does not show "longest first" (wound shortest first it would be ${sd?.join('|') ?? 'unspellable'})`);
  if (c.jammed.pieces.some(w => w.length === 1 && splitWord(w[0], c.vocab)?.length !== 1)) issues.push('a whole word of the jammed message is not on a spool');
  // the call the player builds: some call fits, and the tempting short-in-letters verb is the one that doesn't
  const fits = assemblyAnswers({ slots: Object.fromEntries((Object.keys(LOOM_PARTS) as LoomPart[]).map(p => [p, LOOM_PARTS[p].map(o => ({ id: o.id, cost: cost(o) }))])), limit: c.slots }).length;
  if (!fits) issues.push('no call the player can build fits the rail');
  const cheapest = (xs: readonly { pieces: readonly (readonly string[])[] }[]) => Math.min(...xs.map(cost));
  const fitVerbs = LOOM_PARTS.verb.filter(v => cost(v) + cheapest(LOOM_PARTS.who) + cheapest(LOOM_PARTS.from) <= c.slots), badVerbs = LOOM_PARTS.verb.filter(v => !fitVerbs.includes(v));
  if (!badVerbs.some(b => fitVerbs.some(g => b.text.length < g.text.length))) issues.push('no verb is short in letters but too long in pieces (the trap the step is about)');
  return issues;
}

export const STOP2_STORY: StoryScript & { needs: { handlers: string[]; anchors: string[] } } = {
  id: 'first-words.stop2', title: 'The First Words — Stop 2: Loom Isle',
  protagonist: 'Zip', thoughtVoices: { warden: 'Warden' },
  needs: { handlers: ['endStop'], anchors: ['skiffMoor', 'word-loom'] },
  beats: [
    { id: 'to-loom', goal: { text: 'Board the skiff to Loom Isle', at: 'skiffMoor' }, thoughts: [{ id: 'loom-next', delay: .8 }] },
    { id: 'loom', goal: { text: 'Find out why the loom is jammed', at: 'word-loom' }, place: 'Loom Isle', checkpoint: 'loom', thoughts: [{ id: 'loom-arrive', delay: 1 }] },
    { id: 'loom-puzzle', goal: null },
    { id: 'loom-done', goal: { text: 'Tavi is free. Mira\'s marks lead on.' }, checkpoint: 'loom-done' },
  ],
  dialogues: {
    // (task U: said in passing, not on cards: the first as Zip comes up to the loom, the second as it opens)
    tavi: {
      start: { speaker: 'Tavi', text: 'Who\'s there? The Warden jammed my loom. I\'m stuck behind the cloth!' },
      how: { speaker: 'Tavi', text: 'The loom reads pieces, not words. Six slots on the rail, that\'s all.' },
    },
    thanks: {
      start: { speaker: 'Tavi', text: 'Free! Your friend\'s lantern fell past my loom. This was tied to it.', choices: [{ label: 'What is it?', kind: 'primary', next: 'gift' }] },
      gift: { speaker: 'Tavi', text: 'A splitter spool. Now you can break words into pieces too.', choices: [{ label: 'Thanks, Tavi', kind: 'primary', on: 'endStop' }] },
    },
  },
  thoughts: {
    'loom-next': { text: 'Loom Isle. Mira said they went past it.' },
    // (task U: boarding was a card with one button, "Onward"; now the skiff just goes, and Zip says where)
    hop: { text: 'Mira\'s marks lead across the sky lanes. Onward!' },
    'loom-arrive': { text: ['A loom that counts pieces. Like me, but with more thread.', 'Hm. Somebody\'s humming inside it. Only one way to find out.'] },
    'loom-warden': { who: 'warden', text: 'Six slots, little courier. Spend them wisely.' },
    'loom-pieces': { text: 'Pieces, not letters. Short isn\'t the same as small.' },
  },
  toasts: { lifted: 'Piece on the rail', overflow: 'Too many pieces!', fits: 'It fits!' },
  labels: { board: 'Board the skiff' },
  stars: {},
};

/** run by tools/storycheck.mjs */
export const STOP2_CONTENT_CHECK = () => checkLoomContent(LOOM_STATION.content);
