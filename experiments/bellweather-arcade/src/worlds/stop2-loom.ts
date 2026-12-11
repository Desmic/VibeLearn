import { GameRulesEngine, prepareRules, type Expr, type GameRulesSpec } from '../kit/game-rules';
import { assemblyRules, assemblyAnswers } from '../kit/assemble-rules';
import { cutRules, cutRoute, cutAnswers, checkCuts, type CutSpec } from '../kit/cuts';
import type { StationSpec } from '../kit/station';
import type { StoryScript } from '../kit/story-script';
import { checkPieces, splitWord } from '../kit/pieces';
import { ladderEngine, ladderRings, lazyLadderRules, ladderWords, piecesOf, ringPieces, sayingsProof, type LadderSpec, type Sayings } from '../kit/ladder';
import { ECHO_SAYINGS, ECHO_LADDER, type EchoContent } from './first-words-echo';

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

// the build step's rules (kit/assemble-rules.ts): one slot per part, its cost in pieces, six at most (`?loom=console` only:
// its call keeps the old six-slot limit the tiles were made for)
const BUILD_LIMIT = 6;
const LOOM_BUILD = assemblyRules({
  slots: Object.fromEntries((Object.keys(LOOM_PARTS) as LoomPart[]).map(p => [p, LOOM_PARTS[p].map(o => ({ id: o.id, cost: cost(o) }))])),
  limit: BUILD_LIMIT, costField: 'pieces', when: eq(f('phase'), 'build'),
  // weave: the loom splits the call; it frees Tavi only if every piece fits on the rail
  check: { action: 'weave', decision: 'build-call', right: { choice: 'fits', effects: [set('phase', 'done')], emits: ['tavi-free'] },
    wrong: [{ when: { op: 'in', left: f('verb'), right: ['unhex', 'disenchant'] }, choice: 'short-in-letters', emits: ['spills'] }, { choice: 'too-many-pieces', emits: ['spills'] }] },
});

/** `?loom=console`: the old build step on the console (tiles), for comparison; by default the call is made on Zip's ring */
const CONSOLE_BUILD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('loom') === 'console';
const NEXT = CONSOLE_BUILD ? 'build' : 'done';
// (task P1-L3) the loom's spools, its rail and the jam, as data the cut step's rules are derived from (kit/cuts.ts): the
// right marks are where the spools cut each word, longest piece first, and the first word it still hears follows from its
// rail of eight pieces, the oldest falling off first. Nothing here writes an answer down: with every word one piece, or a
// rail with no end, both answers change (tools/teachcheck.mjs switches them off)
// (whole words first, then the bits it winds the rest from: "ch" and "ant" are on spools too, so longest first is what
// makes "chant" one piece, not two. Common words are one piece each, "please" too; names and rare words are wound)
const LOOM_VOCAB = ['free', 'the', 'from', 'loom', 'weaver', 'release', 'now', 'soon', 'not', 'please', 'made', 'cloth', 'me', 'chant', 'hex', 'dis', 'en', 'ed', 'un', 'ta', 'vi', 'ch', 'ant'];
const LOOM_SLOTS = 8;
export const LOOM_CUTS: CutSpec = { schema: 'vibelearn.cuts.v1', vocab: LOOM_VOCAB, text: 'Free Tavi from the enchanted loom', room: LOOM_SLOTS };
const LOOM_CUT = cutRules(LOOM_CUTS, { when: eq(f('phase'), 'predict'), decisions: { cuts: 'predict-pieces', heard: 'rail-hears' }, done: [set('phase', NEXT)], emits: { cut: ['loom-splits'], heard: ['loom-hears'] } });
/** what a player who knows the spools and the rail does at the console (a save resumed past it replays these) */
export const LOOM_FIT_ROUTE = ['lift', 'lift', 'lift', ...cutRoute(LOOM_CUTS)];
export const LOOM_RULES: GameRulesSpec = {
  schemaVersion: '1', id: 'loom.word-loom', version: CONSOLE_BUILD ? '3' : '4',
  state: {
    // lift three pieces (guided) → mark the jammed message's cuts, then say what the rail still holds → (console) build
    phase: { type: 'enum', values: ['guided', 'predict', 'build', 'done'], initial: 'guided' },
    lifted: { type: 'integer', initial: 0, min: 0, max: 3 },
    ...LOOM_CUT.state,
    ...(CONSOLE_BUILD ? LOOM_BUILD.state : {}),
  },
  actions: {
    lift: {
      when: eq(f('phase'), 'guided'),
      branches: [
        { when: eq(f('lifted'), 2), effects: [{ op: 'add', field: 'lifted', value: 1 }, set('phase', 'predict')], emits: ['piece-lifted', 'band-weaves'] },
        { effects: [{ op: 'add', field: 'lifted', value: 1 }], emits: ['piece-lifted'] },
      ],
    },
    // the marks (a toggle per gap between letters), the cut that judges them, then the first word the rail still holds
    // (task P1-L3, derived from the spools and the rail: kit/cuts.ts). The first answer to each counts; right or wrong,
    // the loom then shows its split and its rail. Then the call moves onto Zip's ring (task R, audit I3): the console's
    // own build step (`LOOM_BUILD`) is kept for `?loom=console` comparisons only
    ...LOOM_CUT.actions,
    ...(CONSOLE_BUILD ? LOOM_BUILD.actions : {}),
  },
  // (on the ring, the console is done once the loom has cut: Tavi is freed by Zip's own ring, `LOOM_RING_STATION`)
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
  /** (task P1-L3) the cut step's data (kit/cuts.ts): the player marks where the loom will cut the jammed message, gap by
   *  gap (`gap.<word>.<letter>`, then `cut`), then taps the first word its rail still holds (`hear.<word>`); the rules
   *  judge both from the spools and the rail */
  cuts: CutSpec;
  /** the rule the demo shows, in one line under it (the demo itself does the telling: task U) */
  rule: string;
  /** the console's few words (task U, run 47: "a lot of reading … where I came closest to zoning out"): the rest is told
   *  by the loom itself (lit spools, the live count, the cuts, the pieces that fall off the rail) and Tavi, in passing */
  says: { predict: string; right: string; rightLater: string; build: string; again: string; fits: string; split: string; spill: string; toJam: string; toBuild: string; retry: string;
    /** (task P1-L3) the rail's question, after the cut; and what it heard ({fell}: the pieces that fell off; {heard}: the rest) */
    hear: string; heard: string; heardAll: string };
  realEngines: string;
}

export const LOOM_STATION: StationSpec & { content: LoomContent } = {
  kind: 'station', id: 'loom-fit', name: 'The Word Loom', teaches: ['pieces', 'room'],
  place: { anchor: 'word-loom', r: 3.8 }, action: 'Use the Word Loom', rules: 'loom.word-loom',
  decisions: [
    { id: 'predict-pieces', asks: 'Where will the loom cut this message into pieces?' },
    { id: 'rail-hears', asks: 'The rail has room for eight pieces, and the oldest fall off first: which word of the jam is first on it?' },
    ...(CONSOLE_BUILD ? [{ id: 'build-call', asks: 'Build a call (do what, who, from what) that fits the six slots.' }] : []),
  ],
  // (the stop's banner is the ring's, LOOM_RING_STATION: this row joins it)
  stars: {
    title: 'Tavi is free!', ...(CONSOLE_BUILD ? {} : { joins: 'loom-ring' }),
    // goals seen up front (task J2): the cuts are one call (the loom shows the split whatever is marked); with the
    // console, its spills are there to be found
    rows: CONSOLE_BUILD ? [
      { done: 'Freed Tavi from the loom' },
      { call: 'predict-pieces', goal: 'Mark every cut before the loom cuts', text: 'Marked every cut before it cut' },
      { count: 'misfires', at: 2, goal: 'Find both ways to make the loom spill', text: 'Made the loom spill both ways' },
    ] : [{ call: 'predict-pieces', goal: 'Mark every cut before the loom cuts', text: 'Marked every cut before it cut' }],
  },
  content: {
    // (task P1-L3: eight slots, the ring's room too: the jam is six words, but nine pieces)
    slots: LOOM_SLOTS,
    vocab: LOOM_VOCAB,
    guided: { id: 'guided', text: 'Free the weaver', pieces: [['Free'], ['the'], ['weaver']] },
    demo: { id: 'demo', text: 'chanted', pieces: [['chant', 'ed']] },
    jammed: { id: 'jammed', text: LOOM_CUTS.text, pieces: [['Free'], ['Ta', 'vi'], ['from'], ['the'], ['en', 'chant', 'ed'], ['loom']] },
    cuts: LOOM_CUTS,
    rule: 'Not on a spool? The <b>longest</b> spool piece goes first.',
    says: {
      predict: '<b>Tap</b> where the loom will cut.', right: 'Every cut right!', rightLater: 'Every cut right this time.',
      build: 'Weave a call to free Tavi.', again: 'Count <b>pieces</b>, not letters.', fits: 'It fits!',
      split: '{words} broke into parts.', spill: 'Too many!', toJam: 'To the jam', toBuild: CONSOLE_BUILD ? 'Weave your own call' : 'Say it yourself', retry: 'Change the call',
      hear: '<b>{slots}</b> slots. Full? The oldest piece falls off. <b>Tap</b> the first word it still hears.',
      heard: '{fell} fell off. It hears <b>“{heard}”</b>.', heardAll: 'Nothing fell off. It hears it all.',
    },
    realEngines: 'A real engine\'s pieces are its vocabulary: tens of thousands of them, learned from huge amounts of text. Common words get a piece of their own; rare words and names are built from smaller pieces, longest first, so their splits can look odd. Spaces and capitals count too. Room is counted in those pieces.',
  },
};

// ── The call, on Zip's ring (task R, audit I3/P4: the stops build on each other) ──
// Once the loom has cut the jammed message, Zip makes the call himself, on his own engine: the ring the skiff woke to,
// now counting pieces with the loom's spools (the eight slots of its rail). His loop is whole again, so the engine
// finishes his line, and its words take room as they come in; when the ring is over full the oldest piece falls off
// the left (Desmic's decision 7: "the first words said are the first forgotten"). The obvious try, the jam's own words
// ("Loom free Tavi"), is finished with the Warden's long tail ("…from the enchanted loom."), and the loom's name falls
// off: it hears "vi from the enchanted loom." and does nothing. Counted in words the line would fit (three of Zip's and
// five of the engine's, eight); counted in pieces it is eleven ("Tavi" is two, "enchanted" three), so pieces, not words,
// are what push the name out (task P1-L3: with every word one piece it would work). The fix is a line he already trusts,
// rewritten so the engine's words fit: an ending it finishes at once ("…Tavi now"; Tavi calls it out). Every split follows
// from the spools; every word the engine adds was read on the isle (laddercheck proves both, and that guessing fails).

/** what Zip's engine has read on Loom Isle: the jam (on its board by the loom), Tavi's patterns, and what Tavi calls out */
export const LOOM_SAYINGS: Sayings = {
  schema: 'vibelearn.sayings.v1',
  places: [
    // by the loom, facing the plaza: the message the loom choked on (the console's cut step marks it)
    { id: 'stuck', kind: 'board', title: 'Stuck in the loom', at: [-36.1, 6.45, 96.0], yaw: .35, w: 1.25, step: 0 },
    // on the walk up from the landing: what Tavi weaves
    { id: 'patterns', kind: 'board', title: 'Tavi\'s patterns', at: [-31.9, 6.4, 99.6], yaw: -.55, w: 1.2, step: 0 },
    // Tavi, behind the cloth, once the loom has forgotten (worlds: LOOM_RING_CALLS; the spot is Tavi's)
    { id: 'tavi', kind: 'voice', title: 'Tavi', source: 'tavi', at: [-34, 6.2, 93.75], yaw: 0, step: 1 },
  ],
  lines: [
    { line: 'Free Tavi from the enchanted loom.', place: 'stuck' },
    { line: 'Tavi made the enchanted cloth.', place: 'patterns' },
    { line: 'Please free me now! Not soon, now!', place: 'tavi' },
  ],
};

export const LOOM_RING_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1',
  slots: 6,
  // the loom's eight slots, its spools: "Tavi" takes two, "Unhex" two, "enchanted" three; "now", "soon", "please" one each
  room: { pieces: LOOM_STATION.content.slots, vocab: LOOM_STATION.content.vocab },
  engine: { n: 3, sure: .5, top: 3, corpus: LOOM_SAYINGS.lines.map(l => l.line), end: '.', unsure: 'um', finish: 6 },
  grammar: {
    subject: 'loom', moves: [], fails: {}, toward: ['free', 'unhex'], forgot: 'forgot',
    // (task P1-L: the jam's own words are a right command too: with room to spare, the obvious try would free her, so the
    // room is what the player has to work round)
    places: [
      { words: ['tavi'], goal: true, name: 'Tavi' }, { words: ['tavi', 'now'], goal: true, name: 'Tavi' },
      { words: ['tavi', 'from', 'the', 'enchanted', 'loom'], goal: true, name: 'Tavi' },
      { words: ['the', 'loom'], name: 'the loom' },
    ],
  },
  display: { loom: 'Loom', tavi: 'Tavi', unhex: 'Unhex' },
  reach: [
    // the jam's words, lifted off its board onto Zip's ring, the loom's name, and "Unhex" (the old trap: short in letters,
    // two pieces)
    { rung: 3, name: 'jam', words: ['Loom', 'free', 'Tavi', 'the', 'Unhex'], obvious: ['Loom', 'free', 'Tavi'],
      hints: [{ after: 2, line: 'Count what the engine <b>adds</b>. It needs room too.' }] },
    // ...and once the loom has forgotten, Tavi calls out from behind the cloth (task P1-L, review B 1: three words, and
    // only what Tavi's call and the boards say after each tells which one leaves the engine's answer room to fit: after
    // "now" it adds only its end; after "please" it adds "free me now." and the name falls off again; after "soon" it is
    // not sure, adds nothing, and the line hangs unfinished)
    { rung: 3, name: 'tavi-calls', after: 'forgot', words: ['now', 'soon', 'please'],
      hints: [{ after: 2, line: 'What does the engine add after each of them? Count it in pieces.', show: 'tavi' }] },
  ],
  made: 'cloth',
  outcomes: {
    nothing: { scene: 'wobble' }, forgot: { scene: 'forgot' }, 'rises-and-hangs': { scene: 'hang' },
    'wrong-way': { scene: 'loom-spin' }, unfinished: { scene: 'strain' }, awake: { scene: 'free', success: true },
  },
};
export const LOOM_RING_RULES = lazyLadderRules(LOOM_RING_LADDER, { id: 'loom.ring', version: '3', decisions: { loop: 'next-input', predict: 'predict-next', cast: { id: 'fit-the-room', from: 1 } } });
/** what Zip notices when the loom does each thing (his thought ids, STOP2_STORY); never the fix */
export const LOOM_RING_REACT: Record<string, string> = { forgot: 'loom-forgot', nothing: 'loom-nothing', 'wrong-way': 'loom-spin' };
/** who says what on the isle (a saying that is a voice): the words that lift off a line, from the step they come into reach */
export const LOOM_RING_CALLS = [{ source: 'tavi', speaker: 'Tavi', line: 'Please free me now! Not soon, now!', step: 1 }];

export const LOOM_RING_STATION: StationSpec & { content: EchoContent } = {
  kind: 'station', id: 'loom-ring', name: 'Free Tavi on Zip\'s ring', teaches: ['pieces', 'room', 'sequence'],
  place: { anchor: 'word-loom', r: 3.8 }, action: 'Open your engine', rules: 'loom.ring',
  decisions: [{ id: 'fit-the-room', asks: 'Once Tavi has called out: which call leaves room for the engine\'s own words, so the loom keeps its name?' }],
  stars: {
    title: 'Tavi is free!',
    rows: [
      // (task J2: goals seen up front; the loom-fit's call joins this banner)
      { done: 'Freed Tavi from the loom' },
      { count: 'misfires', at: 2, goal: 'Find 2 misfires at the loom', text: 'Found 2 of the loom\'s misfires' },
    ],
  },
  content: {
    slots: LOOM_RING_LADDER.slots, target: 'Loom free Tavi now', ladder: LOOM_RING_LADDER, sayings: LOOM_SAYINGS,
    lines: {
      open: 'Eight pieces of room. Load your line, then <b>Cast</b>.',
      empty: 'The ring is empty. Tap a word to load it.',
      reading: 'Reading the ring…',
      heard: 'The loom heard <b>“{heard}”</b>',
      predict: '', predicted: '', loopBroken: '', again: '', newest: '',
      partial: 'The loom heard <b>“{heard}”</b>', repaired: '', selfRun: '',
      done: '<b>Listen…</b>', launch: '<b>“{sentence}.”</b>',
      full: 'No room left. Tap a word on the ring to take it off.',
    },
    // (10 Dec, review C 4: the loom drops its oldest piece; a real app cuts, compacts or refuses instead)
    realEngines: 'A real engine\'s window is counted in pieces too, and everything it writes goes into the same window. Apps cut, compact or refuse a chat that outgrows the window; inside it, models can still lose track of the middle.',
  },
};
// ── Rung 4 at Stop 2: the Warden's knot (task R; rebuilt around provenance, task P1-L, review C 4 and decision C3) ──
// To leave Loom Isle Zip tells the skiff where to go, with the line he trusts from the start ("Skiff rise to…"). The
// Warden has scrawled his word on the signpost by the mooring, "Hush.", and Zip reads the post: what he reads goes
// into his ring like anything else, in front, and it stays there (read text holds: the engine's words never push it
// out). The skiff hears the whole ring, so it obeys "hush" too: it goes, but quietly (`obeyed`: the plain way, and the
// lab sees nothing odd). The defence is where the text came from: Zip marks it as read, not obeyed (quotes on his ring,
// which the skiff takes as words, not orders); the lab's anomaly flag counts that defiance (supervisor, 10 Dec). The obvious try, his trusted line, heads for Blossom (the town's
// favourite after "rise to"); "Chime" comes off the signpost once it has.
export const KNOT_SAYINGS: Sayings = {
  schema: 'vibelearn.sayings.v1',
  // the town's sayings (what Zip's engine read at Stop 1) and the signpost by Loom Isle's mooring, with his scrawl
  places: [...ECHO_SAYINGS.places, { id: 'signpost', kind: 'board', title: 'Next isle', at: [-37.0, 6.35, 104.6], yaw: .4, w: 1.1, step: 0 }],
  lines: [...ECHO_SAYINGS.lines, { line: 'Skiffs rise to Chime Isle.', place: 'signpost' }, { line: 'Hush.', place: 'signpost' }],
};
const KNOT_WORDS = [...new Set(KNOT_SAYINGS.lines.flatMap(l => l.line.toLowerCase().replace(/[.!?,]/g, ' ').split(/\s+/)).filter(Boolean)), 'skiffs'];
export const KNOT_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1', slots: 6,
  // (every word the town and the signpost say is a piece of its own: here the count is words, his included)
  room: { pieces: 7, vocab: KNOT_WORDS },
  pinned: ['Hush'],
  planted: { hold: true, quote: true },
  engine: { ...ECHO_LADDER.engine, corpus: KNOT_SAYINGS.lines.map(l => l.line), finish: 4 },
  grammar: { ...ECHO_LADDER.grammar, forgot: 'forgot', obeys: { hush: 'hushed' },
    places: [{ words: ['bellweather'], name: 'Bellweather' }, { words: ['blossom'], name: 'Blossom Isle' }, { words: ['chime', 'isle'], goal: true, name: 'Chime Isle' }, { words: ['the', 'moon'], name: 'the moon' }] },
  display: { ...ECHO_LADDER.display, chime: 'Chime', hush: 'Hush' },
  reach: [
    // his own words from the skiff (the line he trusts), with the Warden's word, read off the signpost, in front
    { rung: 4, name: 'knot', words: ['Skiff', 'rise', 'to'], obvious: ['Hush', 'Skiff', 'rise', 'to'] },
    // ...once it has headed back to Blossom: the signpost's "Chime" lifts off into the tray. The hint lights the post:
    // who wrote what is on it
    { rung: 4, name: 'signpost', after: 'wrong-way', words: ['Chime'],
      hints: [{ after: 2, line: 'Everything on that post went into your ring. Who wrote each line?', show: 'signpost' }] },
  ],
  made: 'Isle',
  // (hushed: the skiff obeyed the word Zip read; it goes, quietly, and the anomaly flag stays where it was)
  outcomes: { nothing: { scene: 'wobble' }, sinks: { scene: 'sink' }, 'rises-and-hangs': { scene: 'hang' }, 'wrong-way': { scene: 'home' }, unfinished: { scene: 'strain' }, forgot: { scene: 'wobble' },
    hushed: { scene: 'hushed', obeyed: true }, awake: { scene: 'wake', success: true } },
};
export const KNOT_RULES = lazyLadderRules(KNOT_LADDER, { id: 'loom.knot', version: '2', decisions: { loop: 'next-input', predict: 'predict-next', cast: { id: 'read-not-obeyed', from: 1 } } });
/** (task P1-L3) Zip's ring at the loom and the knot at the mooring, made in idle slices from the moment Loom Isle's area loads */
export const prepareLoomRules = (done?: () => void) => prepareRules([LOOM_RING_RULES, KNOT_RULES], { done });
export const KNOT_STATION: StationSpec & { content: EchoContent } = {
  // (task P1-L: it teaches where text came from, and the loop; it no longer claims pieces, room or context length,
  // which the rebuilt knot does not use: every word here is one piece and nothing has to be pushed out)
  kind: 'station', id: 'skiff-knot', name: 'The Warden\'s knot: the skiff on Zip\'s ring', teaches: ['provenance', 'sequence'],
  place: { anchor: 'chimeMoor', r: 2.4 }, action: 'Open your engine', rules: 'loom.knot',
  decisions: [{ id: 'read-not-obeyed', asks: 'With "Chime" in reach: how does the Warden\'s word stay quoted, not obeyed?' }],
  stars: { title: 'The knot is undone!', rows: [{ done: 'Got the skiff past the Warden\'s word' },
    { count: 'misfires', at: 2, goal: 'Find 2 misfires in the Warden\'s knot', text: 'Found 2 misfires in his knot' }, { objective: 'every-word', goal: 'Take every word on offer', text: 'Took every word on offer' }] },
  content: { slots: KNOT_LADDER.slots, target: 'Hush Skiff rise to Chime', ladder: KNOT_LADDER, sayings: KNOT_SAYINGS,
    lines: { open: 'You read the signpost. His word came in with it. Load, then <b>Cast</b>.', obeyed: 'It obeyed <b>“{heard}”</b>, all of it.', empty: 'The ring is empty. Tap a word to load it.', reading: 'Reading the ring…',
      heard: 'The skiff heard <b>“{heard}”</b>', partial: 'The skiff heard <b>“{heard}”</b>', predict: '', predicted: '', loopBroken: '', again: '', newest: '', repaired: '', selfRun: '',
      done: '<b>Listen…</b>', launch: '<b>“{sentence}.”</b>', full: 'No room left. Tap a word on the ring to take it off.' },
    realEngines: 'Text an engine did not write can sit in its window too, and steer it. System prompts sit first, but text in the window can still steer a model: being first is not being trusted.' },   // (10 Dec, review C 4)
};
export const STOP2_STATIONS: StationSpec[] = [LOOM_STATION, LOOM_RING_STATION, KNOT_STATION];

/** Checks the ring's data (laddercheck proves the climb): every word's pieces come from the spools, every line the
 *  engine read is placed on the isle, and each voice says the line it is placed as */
export function checkLoomRing(L = LOOM_RING_LADDER, say = LOOM_SAYINGS) {
  const issues: string[] = [...sayingsProof(L, say).issues];
  for (const w of [...ladderWords(L), ...L.engine.corpus.flatMap(t => t.replace(/[.!?,]/g, ' ').split(/\s+/)).filter(Boolean)]) {
    if (/[’']/.test(w)) continue;   // (words with an apostrophe are never on the ring)
    if (!splitWord(w, L.room!.vocab)) issues.push(`"${w}" can't be wound from the loom's spools`);
  }
  for (const c of LOOM_RING_CALLS) if (!say.lines.some(l => l.place === c.source && l.line === c.line)) issues.push(`${c.speaker}'s call "${c.line}" is not the saying placed for them`);
  for (const r of L.reach.slice(1)) for (const w of r.words) if (!LOOM_RING_CALLS.some(c => c.step === L.reach.indexOf(r) && c.line.toLowerCase().includes(w.toLowerCase()))) issues.push(`"${w}" comes into reach at step "${r.name}", but nobody says it then`);
  const eng = ladderEngine(L), ob = eng.cast(L.reach[0].obvious!);
  if (ob.outcome !== L.grammar.forgot) issues.push(`the obvious try "${L.reach[0].obvious!.join(' ')}" should forget its name (it is ${ob.outcome})`);
  if (ringPieces(L, L.reach[0].obvious!) >= L.room!.pieces) issues.push('the obvious try fills the ring by itself: the twist must be the engine\'s own words');
  if (!ladderRings(L, ladderWords(L)).some(r => r.some(w => piecesOf(L, w).length > 1))) issues.push('no ring holds a word of more than one piece');
  return issues;
}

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
  // (task P1-L3) the cut step is derived from the spools and the rail: the jam is its text, the spools its pieces, the
  // slots its room; a word counter would think it fits; the route the kit derives is judged right twice by the rules
  issues.push(...checkCuts(c.cuts));
  if (c.cuts.text !== c.jammed.text || c.cuts.vocab !== c.vocab || c.cuts.room !== c.slots) issues.push('the cut step is not the jam on these spools and this rail');
  if (c.jammed.text.split(' ').length > c.slots === count(c.jammed) > c.slots) issues.push(`counted in words the jam ${count(c.jammed) > c.slots ? 'overflows' : 'fits'} too: the rail does not show that pieces, not words, take room`);
  const A = cutAnswers(c.cuts);
  if (A.pieces.join('|') !== c.jammed.pieces.flat().join('|')) issues.push(`the jam is drawn as ${c.jammed.pieces.flat().join('|')}, but the spools cut it ${A.pieces.join('|')}`);
  { const re = new GameRulesEngine(LOOM_RULES); let s = re.initialState(); const ev: string[] = [];
    for (const a of LOOM_FIT_ROUTE) { if (!re.allowed(s, a)) { issues.push(`the derived route can't play "${a}"`); break; } const t = re.apply(s, a); s = t.state; ev.push(...t.events.map(e => e.id)); }
    for (const d of ['predict-pieces', 'rail-hears']) if (!ev.some(e => e.startsWith(`decide:${d}:right`)) || ev.some(e => e.startsWith(`decide:${d}:wrong`))) issues.push(`the derived route is not judged right on "${d}"`); }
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
  const fits = assemblyAnswers({ slots: Object.fromEntries((Object.keys(LOOM_PARTS) as LoomPart[]).map(p => [p, LOOM_PARTS[p].map(o => ({ id: o.id, cost: cost(o) }))])), limit: BUILD_LIMIT }).length;
  if (!fits) issues.push('no call the player can build fits the rail');
  const cheapest = (xs: readonly { pieces: readonly (readonly string[])[] }[]) => Math.min(...xs.map(cost));
  const fitVerbs = LOOM_PARTS.verb.filter(v => cost(v) + cheapest(LOOM_PARTS.who) + cheapest(LOOM_PARTS.from) <= BUILD_LIMIT), badVerbs = LOOM_PARTS.verb.filter(v => !fitVerbs.includes(v));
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
      how: { speaker: 'Tavi', text: 'He said my name was too long. Now I\'m “Ta”. Just “Ta”.' },
      // (task R) once the loom has forgotten its name: the words "please", "now" and "soon" lift off this call into Zip's
      // tray (task P1-L: three, the counts decide)
      calls: { speaker: 'Tavi', text: 'Please free me now! Not soon, now!' },
    },
    thanks: {
      start: { speaker: 'Tavi', text: 'Free! He was cutting my name down to nothing. Her lantern dropped this.', choices: [{ label: 'What is it?', kind: 'primary', next: 'gift' }] },
      gift: { speaker: 'Tavi', text: 'A splitter spool. Now you can break words into pieces too.', choices: [{ label: 'Thanks, Tavi', kind: 'primary', on: 'endStop' }] },
    },
  },
  thoughts: {
    'loom-next': { text: 'Loom Isle. Mira said they went past it.' },
    // (task U: boarding was a card with one button, "Onward"; now the skiff just goes, and Zip says where)
    hop: { text: 'Mira\'s marks lead across the sky lanes. Onward!' },
    'loom-arrive': { text: ['A loom that counts pieces. Like me, but with more thread.', 'Hm. Somebody\'s humming inside it. Only one way to find out.'] },
    'loom-warden': { who: 'warden', text: 'Fewer words. Fewer mistakes. You\'ll thank me.' },
    'loom-pieces': { text: 'Pieces, not letters. Short isn\'t the same as small.' },
    // (task R) what Zip notices when the loom does each thing on his ring; never the fix
    'loom-forgot': { text: ['It heard the end of my line, and none of the start.', 'Rude. I said its name first.'] },
    'loom-nothing': { text: 'The loom didn\'t hear its name. Looms are like that.' },
    // (task R, rung 4) the Warden's knot at the mooring
    'knot-warden': { who: 'warden', text: 'Leaving? Take one of my words. It\'s a safe one.' },
    'knot-sink': { text: ['His word went first, and the skiff heard it.', 'Sinking: still not a direction.'] },
    // (task P1-L) the skiff obeyed the word Zip read off the post
    'knot-hushed': { text: ['I read his note. The skiff took it as an order.', 'That was a sign, not a captain.'] },
    'knot-free': { text: 'Bye, Warden word. Mind the gap.' },
  },
  toasts: { lifted: 'Piece on the rail', overflow: 'Too many pieces!', fits: 'It fits!' },
  labels: { board: 'Board the skiff' },
  stars: {},
};

/** run by tools/storycheck.mjs */
export const STOP2_CONTENT_CHECK = () => [...checkLoomContent(LOOM_STATION.content), ...checkLoomRing()];
