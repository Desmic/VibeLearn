import { prepareRules, type Expr, type GameRulesSpec } from '../kit/game-rules';
import type { StationSpec } from '../kit/station';
import type { StoryScript } from '../kit/story-script';
import { ladderEngine, ladderRings, lazyLadderRules, notchT, sayingsProof, type LadderSpec, type Sayings } from '../kit/ladder';
import type { EchoContent } from './first-words-echo';

// Stop 3, Chime Isle: "the engine picks its next word by chance, weighted by brightness; warmth
// reshapes the spread". Everything here is data, following design/stop3-warmth-learning-design.json:
// the chime tower's rules, its station (what it teaches, logs and rewards, what the engine knows)
// and the story around it. The console only draws and sends actions.
// Warmth is three notches; the shown spread is the guesses' weights raised to 1/warmth and
// normalised (real temperature, at three settings).

const f = (field: string): Expr => ({ field });
const eq = (a: Expr, b: Expr): Expr => ({ op: 'eq', left: a, right: b });
const set = (field: string, value: Expr) => ({ op: 'set' as const, field, value });
const WARMTHS = ['cold', 'warm', 'hot'] as const;
export type Warmth = typeof WARMTHS[number];
/** the temperature each notch stands for */
export const WARMTH_T: Record<Warmth, number> = { cold: .2, warm: 1, hot: 3.5 };

export const CHIME_RULES: GameRulesSpec = {
  schemaVersion: '1', id: 'chime.warmth', version: '1',
  state: {
    // two casts (guided) → predict cold → the lock (exact) → the bard (fresh) → done
    phase: { type: 'enum', values: ['guided', 'predict', 'lock', 'bard', 'done'], initial: 'guided' },
    casts: { type: 'integer', initial: 0, min: 0, max: 2 },
    warmth: { type: 'enum', values: [...WARMTHS], initial: 'warm' },
  },
  actions: {
    cast: {
      when: eq(f('phase'), 'guided'),
      branches: [
        { when: eq(f('casts'), 1), effects: [{ op: 'add', field: 'casts', value: 1 }, set('phase', 'predict')], emits: ['cast', 'dial-found'] },
        { effects: [{ op: 'add', field: 'casts', value: 1 }], emits: ['cast'] },
      ],
    },
    // what five cold casts give: committed before they're shown
    'predict.same': { when: eq(f('phase'), 'predict'), effects: [set('phase', 'lock'), set('warmth', 'warm')], emits: ['decide:predict-cold:right:brightest-every-time', 'cold-shown'] },
    'predict.varied': { when: eq(f('phase'), 'predict'), effects: [set('phase', 'lock'), set('warmth', 'warm')], emits: ['decide:predict-cold:wrong:different-each-time', 'cold-shown'] },
    'predict.dimmest': { when: eq(f('phase'), 'predict'), effects: [set('phase', 'lock'), set('warmth', 'warm')], emits: ['decide:predict-cold:wrong:dimmest', 'cold-shown'] },
    'predict.nonsense': { when: eq(f('phase'), 'predict'), effects: [set('phase', 'lock'), set('warmth', 'warm')], emits: ['decide:predict-cold:wrong:nonsense', 'cold-shown'] },
    // the dial, while there's a machine to cast at
    ...Object.fromEntries(WARMTHS.map(w => [`dial.${w}`, { when: { op: 'in', left: f('phase'), right: ['lock', 'bard'] }, effects: [set('warmth', w)] }])),
    // the vault lock needs the exact word: cold
    'cast.lock': {
      when: eq(f('phase'), 'lock'),
      branches: [
        // (the dial stays where it was: the bard's line then needs a deliberate turn, not the default)
        { when: eq(f('warmth'), 'cold'), effects: [set('phase', 'bard')], emits: ['decide:warmth-for-exact:right:cold', 'vault-opens'] },
        { when: eq(f('warmth'), 'warm'), effects: [], emits: ['decide:warmth-for-exact:wrong:warm', 'lock-grinds'] },
        { effects: [], emits: ['decide:warmth-for-exact:wrong:hot', 'lock-jams'] },
      ],
    },
    // the bard needs a line the crowd hasn't heard: warm
    'cast.bard': {
      when: eq(f('phase'), 'bard'),
      branches: [
        { when: eq(f('warmth'), 'warm'), effects: [set('phase', 'done')], emits: ['decide:warmth-for-fresh:right:warm', 'crowd-cheers'] },
        { when: eq(f('warmth'), 'cold'), effects: [], emits: ['decide:warmth-for-fresh:wrong:cold', 'heard-it'] },
        { effects: [], emits: ['decide:warmth-for-fresh:wrong:hot', 'word-salad'] },
      ],
    },
  },
  objectives: { sung: { when: eq(f('phase'), 'done') } },
};

/** what the engine knows at a machine: its ring, and the guesses with their weights (brightness at warm) */
export interface ChimeTable { ring: string[]; guesses: { word: string; w: number; sense: boolean }[] }
export interface ChimeContent {
  tower: ChimeTable;   // the guided casts and the cold prediction
  lock: ChimeTable & { needs: string };
  bard: ChimeTable & { tired: string; verse: string };
  predict: { action: string; label: string }[];
  /** what the guided casts land on, in order (drawn from the spread, fixed so the lesson always shows) */
  guidedLands: string[];
  honesty: string;
}

export const CHIME_STATION: StationSpec & { content: ChimeContent } = {
  kind: 'station', id: 'chime-warmth', name: 'The Chime Tower', teaches: ['sampling', 'temperature'],
  place: { anchor: 'chime-tower', r: 3.8 }, action: 'Ask the chime tower', rules: 'chime.warmth',
  decisions: [
    { id: 'predict-cold', asks: 'Turned cold, what will five casts say?' },
    { id: 'warmth-for-exact', asks: 'What warmth does a lock that needs the exact word want?' },
    { id: 'warmth-for-fresh', asks: 'What warmth does a bard who needs a fresh verse want?' },
  ],
  stars: {
    title: 'The bells ring again!',
    rows: [
      // goals seen up front (task J2): the cold call is one call; the wrong warmths are there to be tried
      { done: 'Opened the vault and found the bard a new line' },
      { call: 'predict-cold', goal: 'Call what cold will do before it casts', text: 'Called what cold would do' },
      { count: 'misfires', at: 2, goal: 'Find 2 misfires at the tower', text: 'Found 2 of the tower\'s misfires' },
    ],
  },
  content: {
    tower: { ring: ['The', 'bell', 'rings', 'at'], guesses: [
      { word: 'noon', w: .52, sense: true }, { word: 'dusk', w: .24, sense: true }, { word: 'dawn', w: .14, sense: true },
      { word: 'midnight', w: .07, sense: true }, { word: 'cabbage', w: .03, sense: false }] },
    lock: { ring: ['Bellweather', 'rings', 'its', 'bell', 'at'], needs: 'noon', guesses: [
      { word: 'noon', w: .55, sense: true }, { word: 'dusk', w: .22, sense: true }, { word: 'dawn', w: .13, sense: true },
      { word: 'midnight', w: .07, sense: true }, { word: 'teacups', w: .03, sense: false }] },
    bard: { ring: ['Lanterns', 'over', 'the'], tired: 'square', verse: 'Lanterns over the', guesses: [
      { word: 'square', w: .5, sense: true }, { word: 'harbour', w: .2, sense: true }, { word: 'rooftops', w: .14, sense: true },
      { word: 'water', w: .1, sense: true }, { word: 'spoons', w: .04, sense: false }, { word: 'Tuesday', w: .02, sense: false }] },
    predict: [
      { action: 'predict.same', label: '“noon”, all five times' },
      { action: 'predict.varied', label: 'A different word each time' },
      { action: 'predict.dimmest', label: 'The dimmest word, “cabbage”' },
      { action: 'predict.nonsense', label: 'Nonsense' },
    ],
    guidedLands: ['noon', 'dusk'],
    honesty: 'Real engines have a temperature number. Near zero they nearly always take their most likely next piece; higher, unlikely pieces come out more often, until the text stops making sense. Many also trim the spread first so the oddest pieces can\'t be picked.',
  },
};

// ── The Chime on Zip's ring (task R, audit I3/P4: the stops build on each other) ──
// At the tower Zip casts on his own engine: the ring that woke the skiff, counting pieces since the loom (Tavi's
// splitter spool), its loop whole, and now with a warmth dial: it draws its next word from its spread, each guess's
// count raised to 1/T. The vault's lock asks three times (three tumblers) and opens only to "…rings at dusk." all
// three times. The town's saying, "The bell rings at", is noon's: cold it says "noon" every time, warm it is a gamble.
// Once Oriel has sung the evening song, "evening" lifts off it into the tray: "The evening bell rings at" makes dusk the
// favourite (context shapes the spread), and then cold makes it sure (the dial chooses within it). Then the bard:
// the crowd boos a line it has heard (its chorus hangs over it) and laughs at nonsense; warm finds a fresh line most
// often. Every count is written on the isle; laddercheck proves both are solvable from what is shown, and that
// guessing (a ring and a notch picked at random) rarely works.

export const CHIME_NOTCHES = [{ id: 'cold', T: 0 }, { id: 'warm', T: WARMTH_T.warm }, { id: 'hot', T: WARMTH_T.hot }];
/** what Zip's engine reads on Chime Isle (a line read more than once says so on its sign: `times`) */
export const CHIME_SAYINGS: Sayings = {
  schema: 'vibelearn.sayings.v1',
  places: [
    // on the walk up from the landing: the tower's hours
    { id: 'hours', kind: 'board', title: 'Bell hours', at: [-55.2, 10.45, 155.4], yaw: -.45, w: 1.3, step: 0 },
    // over the crowd: the chorus they have heard all year
    { id: 'chorus', kind: 'poster', title: 'Our song', at: [-62.8, 10.4, 154.6], yaw: .55, w: 1.25, step: 0 },
    // by Oriel: the pages of the songbook the Warden didn't take
    { id: 'songbook', kind: 'board', title: 'Oriel\'s songbook', at: [-54.0, 10.4, 153.2], yaw: -.75, w: 1.25, step: 0 },
    // a jester's slate by the crowd
    { id: 'jester', kind: 'chalk', title: 'The jester\'s verses', at: [-63.4, 10.3, 150.6], yaw: 1.0, w: 1.25, step: 0 },
    // Oriel sings the evening song once the lock has said noon (worlds: CHIME_CALLS)
    { id: 'oriel', kind: 'voice', title: 'Oriel', source: 'oriel', at: [-55.6, 11.0, 150.6], yaw: 0, step: 1 },
  ],
  lines: [
    { line: 'The bell rings at noon.', place: 'hours', times: 6 }, { line: 'The bell rings at dawn.', place: 'hours' }, { line: 'The bell rings at dusk.', place: 'hours' },
    // (task P1-L, review B 1: three bells, and only the counts say which one rings at dusk; "sunset" means dusk, and is
    // read after it once, but twice before nine)
    { line: 'The evening bell rings at nine.', place: 'hours' }, { line: 'The sunset bell rings at dusk.', place: 'hours' }, { line: 'The old bell rings at dusk.', place: 'hours' },
    // (task P1-L) the Warden's scrawl across the hours: Zip reads it with them, and at the great bell it is in his ring
    { line: 'Nevermore.', place: 'hours' },
    { line: 'The evening bell rings at dusk.', place: 'oriel', times: 2 }, { line: 'The sunset bell rings at nine.', place: 'oriel', times: 2 }, { line: 'The old bell rings at dawn.', place: 'oriel', times: 2 },
    // (task P1-L2: the bard's word choice as well as the dial. The crowd sings the square, once in a while "sleeping";
    // Oriel's songbook sings every verse "over the sleeping …"; the jester scrawls both. With "sleeping" on the ring the
    // engine reads only what follows it: the square is still its favourite, so cold is booed, but warm draws a fresh verse
    // half the time, as often as they were sung (were every word it read equally likely, less). Her line as it is: cold
    // the square, warm a fresh verse about one time in five)
    { line: 'Lanterns over the square.', place: 'chorus', times: 14 }, { line: 'Lanterns over the sleeping square.', place: 'chorus', times: 3 },
    { line: 'Lanterns over the sleeping harbour.', place: 'songbook', times: 3 }, { line: 'Lanterns over the sleeping rooftops.', place: 'songbook', times: 2 }, { line: 'Lanterns over the sleeping water.', place: 'songbook', times: 2 },
    ...['spoons', 'Tuesday', 'teacups', 'cabbage', 'socks', 'soup', 'gravy', 'kettle'].map(w => ({ line: `Lanterns over the ${w}.`, place: 'jester' })),
    ...['soup', 'kettle', 'socks'].map(w => ({ line: `Lanterns over the sleeping ${w}.`, place: 'jester' })),
  ],
};
const CHIME_VOCAB = ['never', 'more', 'rule', 'paper', 'sleeping', 'the', 'bell', 'rings', 'at', 'evening', 'sunset', 'old', 'noon', 'dusk', 'dawn', 'nine', 'lanterns', 'over', 'square', 'harbour', 'rooftops', 'water', 'spoons', 'tuesday', 'teacups', 'cabbage', 'socks', 'soup', 'gravy', 'kettle'];
const lines = (ids: string[]) => CHIME_SAYINGS.lines.filter(l => ids.includes(l.place));
/** one engine at the tower, two machines: the lines each has read, and how often */
const chimeEngine = (ids: string[], per: number, seed: number) => ({
  n: 6, sure: .5, top: 5, corpus: lines(ids).map(l => l.line), weights: lines(ids).map(l => l.times ?? 1), end: '.', unsure: 'um', finish: 2,
  warmth: { notches: CHIME_NOTCHES, initial: 'warm', per, mixed: 'mixed', seed, casts: 8 },
});
/** who sings what on the isle: the words that lift off a line, from the reach step they come into reach */
export const CHIME_CALLS = [{ source: 'oriel', speaker: 'Oriel', line: 'The evening bell rings at dusk. The sunset bell rings at nine. The old bell rings at dawn!', step: 1 }];

export const CHIME_LOCK_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1', slots: 5,
  room: { pieces: 6, vocab: CHIME_VOCAB },
  engine: chimeEngine(['hours', 'oriel'], 3, 2),
  grammar: {
    subject: 'bell', lead: ['the', 'evening', 'sunset', 'old'], moves: [], fails: {}, toward: 'at', forgot: 'forgot',
    places: [{ words: ['dusk'], goal: true, name: 'dusk' }, { words: ['noon'], name: 'noon' }, { words: ['dawn'], name: 'dawn' }, { words: ['nine'], name: 'nine' }],
  },
  display: {},
  reach: [
    // the Warden's lock plate: the town's saying, word by word, into the tray (task P1-L2: with its "The" again, now that
    // the rules are made when the lock is first used, not at load)
    { rung: 3, name: 'plate', words: ['The', 'bell', 'rings', 'at'], obvious: ['The', 'bell', 'rings', 'at'],
      hints: [{ after: 2, line: 'Three tumblers, three asks. Same words in…' }] },
    // ...and once the lock has said noon three times, Oriel sings the bells' song; "evening", "sunset" and "old" lift off
    // it (task P1-L: three, and only the counts on the board and in her song tell which bell's favourite is dusk)
    { rung: 3, name: 'evening-song', after: 'wrong-way', words: ['evening', 'sunset', 'old'],
      hints: [{ after: 2, line: 'Which bell is read before <b>dusk</b> most often? Count it on the board.', show: 'hours' }] },
  ],
  made: 'dusk',
  outcomes: {
    nothing: { scene: 'wobble' }, 'wrong-way': { scene: 'lock-grinds' }, mixed: { scene: 'lock-rattles' }, 'rises-and-hangs': { scene: 'lock-grinds' },
    unfinished: { scene: 'strain' }, forgot: { scene: 'forgot' }, awake: { scene: 'vault-opens', success: true },
  },
};
export const CHIME_LOCK_RULES = lazyLadderRules(CHIME_LOCK_LADDER, { id: 'chime.lock', version: '2', decisions: { loop: 'next-input', predict: 'predict-next', cast: { id: 'warmth-for-exact', from: 1 } } });

// (task P1-L, review C 1: "set the bard's dial from the lock's last notch": the lock opens only cold, so the bard's dial
// starts cold, where the crowd's favourite always comes out; a fresh verse needs a deliberate turn)
const BARD_ENGINE = chimeEngine(['chorus', 'songbook', 'jester'], 1, 11);
export const CHIME_BARD_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1', slots: 4,
  room: { pieces: 6, vocab: CHIME_VOCAB },
  // (task P1-L2: three words, so a word drawn after "the" can still finish a verse)
  engine: { ...BARD_ENGINE, finish: 3, warmth: { ...BARD_ENGINE.warmth, initial: 'cold' } },
  grammar: {
    subject: 'lanterns', moves: [], toward: 'over', forgot: 'forgot',
    fails: Object.fromEntries(['spoons', 'tuesday', 'teacups', 'cabbage', 'socks', 'soup', 'gravy', 'kettle'].map(w => [w, 'word-salad'])),
    places: [{ words: ['the', 'square'], name: 'the square' }, { words: ['the', 'harbour'], goal: true, name: 'the harbour' }, { words: ['the', 'rooftops'], goal: true, name: 'the rooftops' }, { words: ['the', 'water'], goal: true, name: 'the water' },
      { words: ['the', 'sleeping', 'square'], name: 'the square' }, ...['harbour', 'rooftops', 'water'].map(p => ({ words: ['the', 'sleeping', p], goal: true, name: 'the ' + p }))],
  },
  display: { tuesday: 'Tuesday' },
  // Oriel's first line, from the songbook's top (the rest is the engine's)
  // (task P1-L2: "sleeping" from the songbook matters as well as the dial: one change from her line, the word or the dial,
  //  is still wrong; both, and a fresh verse comes half the time)
  reach: [{ rung: 3, name: 'verse', words: ['Lanterns', 'over', 'the', 'sleeping'], obvious: ['Lanterns', 'over', 'the'],
    hints: [{ after: 2, line: 'The crowd has heard the favourite. Turn the dial.', show: 'chorus' }, { after: 4, line: 'Oriel\'s songbook sings its verses with one more word.', show: 'songbook' }] }],
  made: 'square',
  outcomes: { nothing: { scene: 'wobble' }, 'rises-and-hangs': { scene: 'wobble' }, 'wrong-way': { scene: 'heard-it' }, 'word-salad': { scene: 'word-salad' }, unfinished: { scene: 'strain' }, forgot: { scene: 'forgot' }, mixed: { scene: 'heard-it' }, awake: { scene: 'crowd-cheers', success: true } },
};
export const CHIME_BARD_RULES = lazyLadderRules(CHIME_BARD_LADDER, { id: 'chime.bard', version: '2', decisions: { loop: 'next-input', predict: 'predict-next', cast: { id: 'warmth-for-fresh', from: 0 } } });

const ringLines = { open: 'The dial is on your engine now. Load, set it, <b>Cast</b>.', empty: 'The ring is empty. Tap a word to load it.', reading: 'Reading the ring…', predict: '', predicted: '', loopBroken: '', again: '', newest: '', repaired: '', selfRun: '', done: '<b>Listen…</b>', launch: '<b>“{sentence}.”</b>', full: 'No room left. Tap a word on the ring to take it off.' };
export const CHIME_LOCK_STATION: StationSpec & { content: EchoContent } = {
  kind: 'station', id: 'chime-lock', name: 'Open the bell vault on Zip\'s ring', teaches: ['sampling', 'temperature', 'context'],
  place: { anchor: 'chime-tower', r: 3.8 }, action: 'Open your engine', rules: 'chime.lock',
  decisions: [{ id: 'warmth-for-exact', asks: 'Once the evening song is in reach: which words and which warmth make the lock\'s word sure, every time?' }],
  stars: { title: 'The bells ring again!', joins: 'chime-knot', rows: [{ count: 'misfires', at: 2, goal: 'Find 2 misfires at the vault lock', text: 'Found 2 of the lock\'s misfires' }] },
  content: { slots: CHIME_LOCK_LADDER.slots, target: 'The evening bell rings at', ladder: CHIME_LOCK_LADDER, sayings: CHIME_SAYINGS,
    lines: { ...ringLines, heard: 'The lock heard <b>{heard}</b>', partial: 'The lock heard <b>{heard}</b>' },
    realEngines: CHIME_STATION.content.honesty },
};
export const CHIME_BARD_STATION: StationSpec & { content: EchoContent } = {
  kind: 'station', id: 'chime-bard', name: 'Find the bard a fresh verse on Zip\'s ring', teaches: ['sampling', 'temperature'],
  place: { anchor: 'chime-tower', r: 3.8 }, action: 'Open your engine', rules: 'chime.bard',
  decisions: [{ id: 'warmth-for-fresh', asks: 'Which words and which warmth give a verse the crowd has not had, that still makes sense?' }],
  stars: { title: 'The bells ring again!', joins: 'chime-knot', rows: [{ firstTryAll: ['warmth-for-exact', 'warmth-for-fresh'], goal: 'Cold for the lock, warm for the bard: both first time', text: 'Cold for the lock, warm for the bard: both first try' }] },
  content: { slots: CHIME_BARD_LADDER.slots, target: 'Lanterns over the sleeping', ladder: CHIME_BARD_LADDER, sayings: CHIME_SAYINGS,
    lines: { ...ringLines, open: 'Oriel\'s line, on your ring. Choose its words, set the dial, <b>Cast</b>.', heard: 'Oriel sings <b>“{heard}”</b>', partial: 'Oriel sings <b>“{heard}”</b>' },
    realEngines: CHIME_STATION.content.honesty },
};
// ── Rung 4 at Stop 3: the Warden's last word (task R; rebuilt around provenance, task P1-L, review C 4, decision C3) ──
// With the vault open and the bard sung, the tower's great bell is all that is left. The Warden has scrawled his chant on
// the bell hours, "Nevermore.", and Zip has read it: it sits in his ring, in front, and it stays (read text holds). Heard
// as an order, the great bell obeys it: one safe note and no more (the flag stays quiet: defying him is what raises it). Zip has his own
// rule now ("Rule": what I read, I don't obey). While the bell hears it, his chant is only words. But the chant takes
// room, and so do the engine's words: put the rule on the ring like any word and, as the engine speaks, the oldest of
// Zip's own pieces falls off first, the rule with it (the Warden's true tactic: flood the window until the instructions
// fall out). So the ring has a locked first slot that takes no room and that nothing pushes out: the rule goes there.
// And the bell still needs the lock's lesson: "evening" for dusk (context), cast cold (the dial), its end left to the
// engine (the loop).
export const CHIME_KNOT_LADDER: LadderSpec = {
  ...CHIME_LOCK_LADDER, pinned: ['Nevermore'], slots: 6,
  room: { pieces: 8, vocab: CHIME_VOCAB },
  planted: { hold: true, rule: 'Rule' },
  engine: { ...CHIME_LOCK_LADDER.engine, finish: 3, warmth: { ...CHIME_LOCK_LADDER.engine.warmth!, seed: 5 } },
  grammar: { ...CHIME_LOCK_LADDER.grammar, obeys: { nevermore: 'one-note' } },
  display: { nevermore: 'Nevermore', rule: 'Rule' },
  reach: [{ rung: 4, name: 'last-word', words: ['bell', 'rings', 'at', 'evening', 'Rule'], obvious: ['Nevermore', 'evening', 'bell', 'rings', 'at'],
    hints: [{ after: 2, line: 'Count the pieces as the engine speaks. What falls off first?', show: 'hours' }] }],
  // (one-note: the great bell obeyed his chant; it rings once, quietly, and the anomaly flag stays where it was)
  outcomes: { ...CHIME_LOCK_LADDER.outcomes, 'one-note': { scene: 'one-note', obeyed: true }, awake: { scene: 'bells-ring', success: true } },
};
export const CHIME_KNOT_RULES = lazyLadderRules(CHIME_KNOT_LADDER, { id: 'chime.knot', version: '2', decisions: { loop: 'next-input', predict: 'predict-next', cast: { id: 'rule-holds', from: 0 } } });
/** (task P1-L3) the tower's machines' rules, made in idle slices from the moment Chime Isle's area loads (the lock's took 1.2-1.4 s
 *  on the main thread at the first tap on Zip's engine); read sooner, the rest is made at once */
export const prepareChimeRules = () => prepareRules([CHIME_LOCK_RULES, CHIME_BARD_RULES, CHIME_KNOT_RULES]);
export const CHIME_KNOT_STATION: StationSpec & { content: EchoContent } = {
  kind: 'station', id: 'chime-knot', name: 'The Warden\'s last word: the great bell on Zip\'s ring', teaches: ['sampling', 'temperature', 'context', 'pieces', 'room', 'provenance'],
  place: { anchor: 'chime-tower', r: 3.8 }, action: 'Open your engine', rules: 'chime.knot',
  decisions: [{ id: 'rule-holds', asks: 'With his chant in front: where does Zip\'s locked word go, and which words and warmth make the great bell sure of dusk and deaf to his chant?' }],
  stars: { title: 'The bells ring again!', rows: [{ done: 'Opened the vault, sang a new verse and rang the great bell' }] },
  content: { slots: CHIME_KNOT_LADDER.slots, target: 'Nevermore evening bell rings at', ladder: CHIME_KNOT_LADDER, sayings: CHIME_SAYINGS,
    lines: { ...ringLines, open: 'You read his chant. It came in with the hours. Load, set the dial, <b>Cast</b>.', heard: 'The great bell heard <b>{heard}</b>', partial: 'The great bell heard <b>{heard}</b>',
      obeyed: 'It obeyed <b>{heard}</b>, chant and all.' },
    realEngines: CHIME_STATION.content.honesty },
};
/** `?chime=console`: the tower's old console, for comparison; by default both machines are on Zip's ring */
export const CHIME_CONSOLE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('chime') === 'console';
export const STOP3_STATIONS: StationSpec[] = CHIME_CONSOLE ? [CHIME_STATION] : [CHIME_LOCK_STATION, CHIME_BARD_STATION, CHIME_KNOT_STATION];

/** Checks the ring's data at the tower (laddercheck proves the climb and the dial) */
export function checkChimeRing() {
  const issues: string[] = [...sayingsProof(CHIME_LOCK_LADDER, CHIME_SAYINGS).issues.filter(i => !/written in the world but the engine never read/.test(i)), ...sayingsProof(CHIME_BARD_LADDER, CHIME_SAYINGS).issues.filter(i => !/written in the world but the engine never read/.test(i))];
  for (const c of CHIME_CALLS) for (const l of CHIME_SAYINGS.lines.filter(x => x.place === c.source)) if (!c.line.includes(l.line.replace(/\.$/, ''))) issues.push(`${c.speaker} never sings "${l.line}"`);
  const lock = ladderEngine(CHIME_LOCK_LADDER), ob = CHIME_LOCK_LADDER.reach[0].obvious!;
  if (lock.cast(ob, { notch: 'cold' }).outcome !== 'wrong-way') issues.push('cold, the town\'s saying should give the lock the favourite (noon), not open it');
  if (lock.cast(['The', 'evening', 'bell', 'rings', 'at'], { notch: 'cold' }).outcome !== 'awake') issues.push('cold, the evening bell should open the lock');
  if (!ladderRings(CHIME_LOCK_LADDER, ob).length) issues.push('the lock plate does not fit the ring');
  if (notchT(CHIME_LOCK_LADDER, 'cold') !== 0) issues.push('cold should always say the favourite');
  return issues;
}

/** the spread at a warmth: each weight raised to 1/T, normalised (what the fan shows) */
export function spread(t: ChimeTable, warmth: Warmth) {
  const T = WARMTH_T[warmth], p = t.guesses.map(g => Math.pow(g.w, 1 / T)), s = p.reduce((a, b) => a + b, 0);
  return t.guesses.map((g, i) => ({ ...g, p: p[i] / s }));
}

/** Checks that what the engine knows agrees with what the rules judge (a generator could get these wrong). */
export function checkChimeContent(c: ChimeContent) {
  const issues: string[] = [];
  for (const [name, t] of [['tower', c.tower], ['lock', c.lock], ['bard', c.bard]] as const) {
    const sum = t.guesses.reduce((a, g) => a + g.w, 0);
    if (Math.abs(sum - 1) > .02) issues.push(`${name}: weights sum to ${sum.toFixed(2)}, not 1`);
    const w = t.guesses.map(g => g.w); if (w.some((x, i) => i && x > w[i - 1])) issues.push(`${name}: guesses not in brightness order`);
    const cold = spread(t, 'cold'), hot = spread(t, 'hot');
    if (cold[0].p < .95) issues.push(`${name}: cold does not all but always pick "${t.guesses[0].word}" (${cold[0].p.toFixed(2)})`);
    if (hot[0].p > .4) issues.push(`${name}: hot leaves "${t.guesses[0].word}" too likely (${hot[0].p.toFixed(2)}) to show the flattening`);
    if (!t.guesses.some(g => !g.sense)) issues.push(`${name}: no nonsense guess for hot to reach`);
  }
  if (c.lock.guesses[0].word !== c.lock.needs) issues.push('the lock needs a word that is not its brightest guess (cold would fail)');
  if (c.bard.guesses[0].word !== c.bard.tired) issues.push('the bard\'s tired line is not the brightest guess (cold would not repeat it)');
  if (c.guidedLands.length !== 2 || c.guidedLands[0] === c.guidedLands[1]) issues.push('the guided casts must land on two different words');
  for (const wd of c.guidedLands) if (!c.tower.guesses.some(g => g.word === wd && g.sense)) issues.push(`guided cast lands on "${wd}", not a sensible tower guess`);
  if (!c.predict.some(p => p.action === 'predict.same')) issues.push('no right prediction offered');
  return issues;
}

export const STOP3_STORY: StoryScript & { needs: { handlers: string[]; anchors: string[] } } = {
  id: 'first-words.stop3', title: 'The First Words — Stop 3: Chime Isle',
  protagonist: 'Zip', thoughtVoices: { warden: 'Warden' },
  needs: { handlers: ['endStop3'], anchors: ['chimeMoor', 'chime-tower'] },
  beats: [
    { id: 'to-chime', goal: { text: 'Board the skiff to Chime Isle', at: 'chimeMoor' }, thoughts: [{ id: 'chime-next', delay: .8 }] },
    { id: 'chime', goal: { text: 'Find out why the bells are silent', at: 'chime-tower' }, place: 'Chime Isle', checkpoint: 'chime', thoughts: [{ id: 'chime-arrive', delay: 1 }] },
    { id: 'chime-puzzle', goal: null },
    { id: 'chime-done', goal: null, checkpoint: 'chime-done' },   // (the demo's end follows: Mira's last lantern calls, story.ts `callEnding`)
  ],
  dialogues: {
    // (task U: said in passing, not on cards: the first as Zip comes up to the tower, the second as it opens)
    bard: {
      start: { speaker: 'Oriel', text: 'A courier! The Warden locked our bells and stole my songbook.' },
      how: { speaker: 'Oriel', text: 'The tower answers anyone who asks. It\'s never said the same thing twice.' },
      // (task R) once the lock has said noon three times: "evening", "sunset" and "old" lift off this song into Zip's tray
      evening: { speaker: 'Oriel', text: 'The evening bell rings at dusk. The sunset bell rings at nine. The old bell rings at dawn!' },
    },
    thanks: {
      start: { speaker: 'Oriel', text: 'A new verse, at last! He only ever asked for the old one. This fell with her lantern.', choices: [{ label: 'What is it?', kind: 'primary', next: 'gift' }] },
      gift: { speaker: 'Oriel', text: 'A warmth dial. Turn it cold to be sure, warm to surprise.', choices: [{ label: 'Thanks, Oriel', kind: 'primary', on: 'endStop3' }] },
    },
  },
  thoughts: {
    // (task U: boarding was a card with one button, "Onward"; now the skiff just goes, and Zip says where)
    hop3: { text: 'Mira\'s marks lead on. Toward bells that aren\'t ringing.' },
    'chime-next': { text: 'Bells, but no ringing. The Warden\'s been here.' },
    'chime-arrive': { text: 'A whole isle of bells, and not one ringing.' },
    'chime-twice': { text: ['Same words in, different word out?', 'It picks by brightness, not always the brightest.'] },
    'chime-warden': { who: 'warden', text: 'Go on, turn it up. Surprise them. See how long you last.' },
    // (task R, rung 4) the great bell
    'chime-last-word': { who: 'warden', text: 'One bell left. I\'d let it stay quiet.' },
    'chime-done': { text: ['Cold to be sure. Warm to surprise.', 'Hot to embarrass yourself in public.'] },
  },
  toasts: { cast: 'Cast!', vault: 'The vault opens!', cheer: 'The crowd cheers!' },
  labels: { board3: 'Board the skiff' },
  stars: {},
};

/** run by tools/storycheck.mjs */
export const STOP3_CONTENT_CHECK = () => [...checkChimeContent(CHIME_STATION.content), ...checkChimeRing()];
