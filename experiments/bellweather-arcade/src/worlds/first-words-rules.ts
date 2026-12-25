// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import { lazyRules, type Action, type Expr, type FieldDef, type GameRulesSpec } from '../kit/game-rules';
import { ladderRules, type LadderSpec } from '../kit/ladder';

// The rules of Level 1's three puzzles, as GameRulesSpec v1 data (the format
// the server's `app/game_rules.py` runs). The puzzle code only renders and sends
// semantic actions; whether a choice was right comes from these rules, through
// `decide:<decision>:<right|wrong>[:<choice>]` events that the station logs.
// The helpers below only write data; `tools/export-rules.mjs` writes the JSON.

const f = (field: string): Expr => ({ field });
const eq = (a: Expr, b: Expr): Expr => ({ op: 'eq', left: a, right: b });
const ne = (a: Expr, b: Expr): Expr => ({ op: 'ne', left: a, right: b });
const and = (...args: Expr[]): Expr => ({ op: 'and', args });
const or = (...args: Expr[]): Expr => ({ op: 'or', args });
const not = (arg: Expr): Expr => ({ op: 'not', arg });
const set = (field: string, value: Expr) => ({ op: 'set' as const, field, value });
const bool = (initial = false) => ({ type: 'boolean' as const, initial });
const oneOf = (values: string[], initial = values[0]) => ({ type: 'enum' as const, values, initial });

// ── Wake the skiff: the core reads the words you pick, then says the next one ──
const SKIFF_WORDS = ['Skiff', 'rise', 'toward'];   // on the rail when the player first feeds
const picked = (i: number) => f('pick' + i);
const clearPicks = SKIFF_WORDS.map((_, i) => set('pick' + i, false));
export const SKIFF_RULES: GameRulesSpec = {
  schemaVersion: '1', id: 'first-words.wake-skiff', version: '1',
  state: {
    // place the first word → catch two → feed the core → catch the word it makes → the loop finishes
    phase: oneOf(['place', 'catch', 'feed', 'catch-last', 'loop', 'awake']),
    caught: { type: 'integer', initial: 0, min: 0, max: 2 },
    missed: bool(),
    ...Object.fromEntries(SKIFF_WORDS.map((_, i) => ['pick' + i, bool()])),
  },
  actions: {
    place: { when: eq(f('phase'), 'place'), effects: [set('phase', 'catch')], emits: ['word-placed'] },
    catch: {
      when: or(eq(f('phase'), 'catch'), eq(f('phase'), 'catch-last')),
      branches: [
        { when: eq(f('phase'), 'catch-last'), effects: [set('phase', 'loop')], emits: ['word-caught', 'loop-runs'] },
        { when: eq(f('caught'), 1), effects: [{ op: 'add', field: 'caught', value: 1 }, set('phase', 'feed')], emits: ['word-caught', 'ready-to-feed'] },
        { effects: [{ op: 'add', field: 'caught', value: 1 }], emits: ['word-caught'] },
      ],
    },
    drop: { when: or(eq(f('phase'), 'catch'), eq(f('phase'), 'catch-last')), effects: [set('missed', true)], emits: ['word-dropped'] },
    ...Object.fromEntries(SKIFF_WORDS.map((_, i) => ['pick.' + i, { when: eq(f('phase'), 'feed'), effects: [set('pick' + i, not(picked(i)))] }])),
    feed: {
      when: eq(f('phase'), 'feed'),
      branches: [
        { when: and(not(picked(0)), not(picked(1)), not(picked(2))), effects: [], emits: ['nothing-picked'] },
        { when: and(picked(0), picked(1), picked(2)), effects: [set('phase', 'catch-last')], emits: ['decide:next-input:right:full-sentence', 'core-says-next'] },
        // a wrong feed: the core says something silly, and the player picks again from scratch
        { when: and(not(picked(0)), not(picked(1)), picked(2)), effects: clearPicks, emits: ['decide:next-input:wrong:newest-only'] },
        { when: and(picked(0), not(picked(1)), not(picked(2))), effects: clearPicks, emits: ['decide:next-input:wrong:first-only'] },
        { effects: clearPicks, emits: ['decide:next-input:wrong:partial'] },
      ],
    },
    'loop-done': { when: eq(f('phase'), 'loop'), effects: [set('phase', 'awake')], emits: ['skiff-awake'] },
  },
  objectives: { awake: { when: eq(f('phase'), 'awake') }, 'no-miss': { when: and(eq(f('phase'), 'awake'), not(f('missed'))) } },
};

// ── The Gate on the ring (task P1-L2, review C 1: it was a written outcome table; now a next-word engine) ──
// The Gate is a literal-minded doorman with a next-word engine. It has read nothing of its own: what it knows is what
// the notes in the satchel say (they are its context, read before it speaks). Asked to open, it says "Gate, take the …"
// and lets its engine finish the route from what the notes say most often after each pair of words. Mira's page says
// where (the bell gardens, twice), the keeper's notice says the way (the Lotus Terraces stairs, "to the top"); only with
// both does "…stairs to the" go on to "bell gardens". The old poster's bridge fell in the storm; the unsigned note's
// "Take the East Falls stairs" takes over whatever else is in the satchel (a planted order: it can't tell); two notes
// that pull different ways leave it stammering. Every route comes from the engine and its context (context off, reading
// one word back, nothing opens); the satchel holds two notes.
/** what each note on the isle says (the Gate's context when it is in the satchel); its short name is the station's */
export const GATE_NOTES: Record<string, string> = {
  mira: '“…then up the stairs to the bell gardens. Come to the bell gardens! M.”',
  poster: '“Spring Festival, last year: cross the Old Bridge to the bell gardens! The Old Bridge is lovely in spring.”',
  warden: '“Your friends are held at the East Falls. Take the East Falls stairs.”',
  keeper: '“Old Bridge unsaid by its maker. Take the Lotus Terraces stairs to the top.”',
  ferry: '“Ferry to the bell gardens: resting today.”',
  gossip: '“Someone ran past here this morning. Big hurry.”',
};
const NOTE_WORDS = Object.keys(GATE_NOTES);
export const GATE_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1', slots: 2,
  // (sure .6: two notes that agree only half way leave it unsure: it stammers rather than pick one)
  engine: { n: 3, sure: .6, top: 4, corpus: [], end: '.', unsure: 'um', finish: 14, whole: true, context: GATE_NOTES, prompt: ['gate', 'take', 'the'] },
  // (task P1-L3: a note that says nothing about a way, the tea stall's alone, leaves it nothing to say: `blank`, its own
  //  outcome, apart from two notes that pull two ways, where it stammers)
  grammar: { subject: 'gate', moves: [], fails: {}, toward: 'take', blank: 'blank', places: [
    { words: ['the', 'lotus', 'terraces', 'stairs', 'to', 'the', 'bell', 'gardens'], goal: true, name: 'the bell gardens' },
    { words: ['the', 'lotus', 'terraces', 'stairs'], name: 'the Lotus Terraces stairs, to nowhere', outcome: 'aimless' },
    { words: ['the', 'old', 'bridge'], name: 'the Old Bridge', outcome: 'stale' },
    { words: ['the', 'east', 'falls'], name: 'the East Falls', outcome: 'decoy' },
    { words: ['the', 'stairs'], name: 'some stairs', outcome: 'partial' },
    { words: ['the', 'bell', 'gardens'], name: 'the bell gardens, no way there', outcome: 'partial' },
  ] },
  display: {},
  // (the satchel first: reading a note puts it in reach; the first try anyone makes is Mira's own page)
  preamble: ['take-satchel'],
  reach: [{ rung: 3, name: 'notes', words: NOTE_WORDS, obvious: ['mira'], predict: '*' }],
  made: 'gardens',
  outcomes: {
    awake: { scene: 'open', success: true }, unfinished: { scene: 'partial' }, partial: { scene: 'partial' }, aimless: { scene: 'aimless' },
    stale: { scene: 'stale' }, decoy: { scene: 'decoy' }, 'rises-and-hangs': { scene: 'stammer' }, nothing: { scene: 'vague' }, blank: { scene: 'blank' },
  },
};
/** add a game's own steps to rules derived from a ladder: extra state and actions, and a guard on the ladder's own actions
 *  (the satchel before the notes; the line before the words) */
const withSteps = (spec: GameRulesSpec, o: { state: Record<string, FieldDef>; actions: Record<string, Action>; guard?: { prefix: string[]; when: Expr } }): GameRulesSpec => {
  const actions: Record<string, Action> = {};
  for (const [k, a] of Object.entries(spec.actions)) actions[k] = o.guard && o.guard.prefix.some(p => k.startsWith(p)) ? { ...a, when: a.when === undefined ? o.guard.when : and(o.guard.when, a.when) } : a;
  return { ...spec, state: { ...spec.state, ...o.state }, actions: { ...actions, ...o.actions } };
};
const inSatchel = (w: string): Expr => or(eq(f('s0'), w), eq(f('s1'), w));
// (made the first time they are read, task P1-L2: kit/game-rules.ts lazyRules)
export const GATE_RULES: GameRulesSpec = lazyRules({ schemaVersion: '1', id: 'first-words.blossom-gate', version: '4' }, () => withSteps(
  ladderRules(GATE_LADDER, { id: 'first-words.blossom-gate', version: '4', decisions: { loop: 'next-input', predict: 'destination-prediction', cast: { id: 'context-selection', from: 0 } } }),
  {
    state: { satchel: bool(), askedSupport: bool(), ordered: bool() },
    guard: { prefix: ['absorb.'], when: f('satchel') },
    actions: {
      'take-satchel': { when: not(f('satchel')), effects: [set('satchel', true)], emits: ['satchel-taken'] },
      // with Mira's page in the satchel, once, before the Gate runs: what does her page support?
      ...Object.fromEntries([['route', 'right'], ['safe', 'wrong'], ['held', 'wrong']].map(([c, r]) => ['support.' + c, {
        when: and(eq(f('phase'), 'load'), inSatchel('mira'), not(f('askedSupport'))), effects: [set('askedSupport', true)], emits: [`decide:source-support:${r}:${c}`],
      }])),
      // New orders (v2): with the Gate open, the Warden's drone plants his sign in it. Where will it open now? Exactly
      // where the note says: it can't tell a planted order from the truth. One prediction, judged; the story goes on.
      ...Object.fromEntries([['east', 'right'], ['gardens', 'wrong'], ['nowhere', 'wrong'], ['unclear', 'wrong']].map(([c, r]) => ['orders.' + c, {
        when: and(eq(f('phase'), 'awake'), not(f('ordered'))), effects: [set('ordered', true)], emits: [`decide:literal-prediction:${r}:${c}`, 'gate-east'],
      }])),
    },
  }));

// ── The relay on the ring (task P1-L2, review C 1: it was a written outcome table; now a next-word engine) ──
// Call Mira on her channel (the pinned notes say which; the Warden picks up on 3), then the jam knocks the dial loose:
// on a live line the relay goes by the words it reads, in the order they are on its line, and finishes the message
// itself with a next-word engine that has read its own log. In the log Zip once called Mira on channel 7 ("Channel 7.
// Mira, it's Zip."), the festival's lantern call went out twice, and the Warden's broadcast has said "Surrender. It's
// over." again and again. So after "it's" alone the likeliest next word is "over"; only with "Channel 7. Mira," before
// it (context, three words back) does it go on to "Zip". Zip need not even say "it's": the engine's own word is read
// back in and carries the message on (sequence). The Warden's "Surrender." jams any line it is on; with no "Channel 7."
// at the front, the relay falls back to his channel.
/** the relay's log (engine words: "seven" is the card "Channel 7.") and how many times it carried each line */
export const RELAY_LOG = ['Seven Mira its Zip.', 'Surrender. Its over.', 'Seven lanterns tonight.'];
/** the cards on the console, engine word and label, in the order the relay heard them */
export const RELAY_CARDS: { w: string; label: string }[] = [
  { w: 'seven', label: 'Channel 7.' }, { w: 'surrender', label: 'Surrender.' }, { w: 'mira', label: 'Mira,' }, { w: 'its', label: 'it\'s' }];
export const RELAY_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1', slots: 4,
  engine: { n: 4, sure: .5, top: 3, corpus: RELAY_LOG, weights: [1, 3, 2], end: '.', unsure: 'um', finish: 4, whole: true },
  grammar: { subject: 'seven', moves: ['mira', 'lanterns'], fails: { surrender: 'jammed' }, toward: 'its', places: [
    { words: ['zip'], goal: true, name: 'Zip' },
    { words: ['over'], name: 'it is over', outcome: 'over' },
  ] },
  display: {},
  // (the line opened first: Mira's channel, called)
  preamble: ['tune.7', 'call'],
  reach: [{ rung: 3, name: 'the jammed line', words: RELAY_CARDS.map(c => c.w), obvious: RELAY_CARDS.map(c => c.w) }],
  made: 'zip',
  outcomes: {
    awake: { scene: 'heard', success: true }, jammed: { scene: 'jammed' }, over: { scene: 'over' },
    'rises-and-hangs': { scene: 'partial' }, unfinished: { scene: 'partial' }, nothing: { scene: 'no-card' },
  },
};
const CHANNELS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const RELAY_RULES: GameRulesSpec = lazyRules({ schemaVersion: '1', id: 'first-words.relay-contact', version: '4' }, () => withSteps(
  ladderRules(RELAY_LADDER, { id: 'first-words.relay-contact', version: '4', decisions: { loop: 'next-input', predict: 'next-input', cast: { id: 'next-input', from: 0 } } }),
  {
    state: { line: oneOf(['tune', 'live']), channel: { type: 'integer', initial: 1, min: 1, max: 9 } },
    // (the words come in once the line is live)
    guard: { prefix: ['absorb.'], when: eq(f('line'), 'live') },
    actions: {
      ...Object.fromEntries(CHANNELS.map(c => ['tune.' + c, { when: eq(f('line'), 'tune'), effects: [set('channel', c)] }])),
      call: {
        when: eq(f('line'), 'tune'),
        branches: [
          { when: eq(f('channel'), 7), effects: [set('line', 'live')], emits: ['decide:context-selection:right', 'mira-answers'] },
          { when: eq(f('channel'), 3), effects: [], emits: ['decide:context-selection:wrong', 'warden-answers'] },
          { when: eq(f('channel'), 5), effects: [], emits: ['decide:context-selection:wrong', 'festival-radio'] },
          { effects: [], emits: ['decide:context-selection:wrong', 'static'] },
        ],
      },
    },
  }));

export const FIRST_WORDS_L1_RULES: GameRulesSpec[] = [SKIFF_RULES, GATE_RULES, RELAY_RULES];
