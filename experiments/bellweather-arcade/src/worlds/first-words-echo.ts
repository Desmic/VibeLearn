// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import { GameRulesEngine } from '../kit/game-rules';
import type { StationSpec } from '../kit/station';
import { allRings, ladderEngine, lazyLadderRules, ladderTable, ladderWords, sayingsProof, type LadderSpec, type Sayings } from '../kit/ladder';

// Level 1's skiff scene with the Echo & Engine mechanics (docs/GAME-REDESIGN-ECHO.md), on the
// next-word engine and the ladder (design 13 Nov, "Progression: from trivial to engaging").
// Zip absorbs words from the world, loads them into his holographic speech engine and casts.
// The skiff hears the ring and the one word his engine adds (its loop is cracked: one word per
// cast), and does what it heard. What it does comes from the engine's table and one grammar
// (kit/ladder.ts), never from a line per ring:
//   rung 2, the obvious try: "Skiff rise" rises and hangs (nothing strong after "rise": "um").
//           Only then does "toward" come, on the wind across the court.
//   rung 3, the twist: left to finish after "toward", the engine's favourite is "Bellweather"
//           (it has read the town's sayings): the skiff heads home, where it already is. The
//           player may call the word first. Then three words come at once, "to", "over" and "for"
//           (task P1-L, review B 1: the twist brings several plausible words, and only the counts
//           written on the town tell them apart): the festival poster says "rise to Blossom" twice,
//           the chant "rise over the falls" once. "Skiff rise to" makes the engine say "Blossom"
//           by itself. Its own word can't get back in: the cracked loop (the assessed moment,
//           decision `next-input`); with "Blossom" fed back it says its end, and the skiff goes.
// All data: word sources, what the engine has read, the grammar, the reach steps, the rules.

export interface WordSource {
  id: string; word: string; line: string; kind: 'npc' | 'sign' | 'object';
  at: [number, number]; y: number; reach: number;
  /** follow a named scene object instead of a fixed spot (e.g. the moored skiff) */
  on?: string;
  /** words on the wind (docs/WORD-ROAD-DESIGN-20261110.md): when Zip comes near, the word lifts off its speaker
   *  and drifts to circle him, so a stop's words come to him instead of being hunted round the square */
  drift?: boolean;
  /** not in reach until the station's reach step this high (the ladder: the fix is never in reach before the try) */
  step?: number;
  /** a word on the morning wind (the opening): it rises from `at` after `delay` s and rides the wind to `to` over `secs`;
   *  whoever waits there catches it (Echo's onCaught), and after `again` s it rises from `at` once more */
  wind?: { to: [number, number]; secs: number; delay: number; again?: number };
  /** how big the word reads (1: the usual), and its touch target with it */
  size?: number;
}

/** what the skiff's engine has read, written on the town where Zip walks to the outlook (task C, audit I1: the calls
 *  felt random, "the Bellweather one felt random", because none of this was anywhere in the world). Most of the town's
 *  sentences that go "toward" somewhere go toward Bellweather; the harbour log on the pilot stone says three different
 *  things after "Skiff rise". Places are drawn by kit/sayings.ts; two lines are said by the townsfolk who say them. */
export const ECHO_SAYINGS: Sayings = {
  schema: 'vibelearn.sayings.v1',
  places: [
    // over the passage from the bell garden: every player walks under it on the way to the outlook
    { id: 'bell-frame', kind: 'plaque', at: [1.25, 2.62, -2.0], yaw: 0, w: 1.3, step: 0 },
    // the children's chant, chalked on a slate by the kite flyers in the court
    { id: 'chant', kind: 'chalk', title: 'Our chant', at: [-3.9, 1.25, -7.3], yaw: 1.2, w: 1.25, step: 0 },
    // the festival poster on the east side of the court, toward the rail where the Blossom Isle can be seen
    { id: 'festival', kind: 'poster', title: 'Spring Festival', at: [6.8, 1.35, -5.8], yaw: -1.3, w: 1.2, step: 0 },
    // the harbour log, on its board by the pilot stone, turned to whoever comes up to the stone (and in view of the engine)
    { id: 'harbour-log', kind: 'board', title: 'Harbour log', at: [-1.55, 1.3, -11.25], yaw: .55, w: 1.25, step: 0 },
    // said by the townsfolk (worlds: ECHO_SOURCES; their spot and step come from there)
    { id: 'crosswind', kind: 'voice', title: 'Overheard', source: 'crosswind', at: [0, 0, 0], yaw: 0, step: 0 },
    { id: 'wind', kind: 'voice', title: 'Overheard', source: 'wind', at: [0, 0, 0], yaw: 0, step: 0 },
  ],
  lines: [
    { line: 'Skiff rise slowly.', place: 'harbour-log' }, { line: 'Skiff rise and wait.', place: 'harbour-log' }, { line: 'Skiff rise toward Bellweather.', place: 'harbour-log' },
    { line: 'The skiff sleeps at the outlook.', place: 'harbour-log' }, { line: 'A skiff needs a lantern.', place: 'harbour-log' },
    { line: 'Kites rise toward Bellweather.', place: 'chant' }, { line: 'Songs rise toward Bellweather.', place: 'chant' }, { line: 'Lanterns rise to the moon.', place: 'chant' },
    { line: 'Kites rise over the falls.', place: 'chant' },
    { line: 'All roads lead toward Bellweather.', place: 'bell-frame' }, { line: 'Every bell rings toward Bellweather.', place: 'bell-frame' }, { line: 'Come home toward Bellweather.', place: 'chant' },
    { line: 'Bells ring for the festival.', place: 'bell-frame' },
    { line: 'Petals rise toward Blossom Isle.', place: 'festival' }, { line: 'The wind blows toward Blossom Isle today.', place: 'wind' },
    { line: 'Kites rise to Blossom.', place: 'festival' }, { line: 'Boats rise to Blossom.', place: 'festival' },
    { line: 'Sail toward Blossom Isle.', place: 'festival' }, { line: 'Fly toward Blossom Isle.', place: 'festival' }, { line: 'Wander toward Blossom trees.', place: 'festival' }, { line: 'Welcome to Blossom Isle.', place: 'festival' },
    { line: 'Boats sink in a crosswind.', place: 'crosswind' },
  ],
};
const CORPUS = ECHO_SAYINGS.lines.map(l => l.line);

export const ECHO_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1',
  slots: 5,
  engine: { n: 3, sure: .5, top: 3, corpus: CORPUS, end: '.', unsure: 'um' },
  grammar: {
    subject: 'skiff', moves: ['rise'], fails: { sink: 'sinks' }, toward: ['toward', 'to'],
    // (task P1-L: the town calls the isle "Blossom"; the engine says the name itself, from "rise to")
    places: [{ words: ['bellweather'], name: 'Bellweather' }, { words: ['blossom'], goal: true, name: 'Blossom Isle' }, { words: ['the', 'moon'], name: 'the moon' }],
  },
  display: { skiff: 'Skiff', bellweather: 'Bellweather', blossom: 'Blossom', isle: 'Isle' },
  // rung 1 (touch) is the errand ("lantern"); rung 4 (combine) is the Gate; rung 5 (master) the stars
  reach: [
    // (task G, 15 Nov: the first cast has a fan too, so it may be called: after "Skiff rise" nothing it read is strong
    // enough, and calling that it won't be sure ("um") is the sharpest read of the whole stop)
    { rung: 2, name: 'obvious-try', words: ['Skiff', 'rise', 'sink'], obvious: ['Skiff', 'rise'], predict: 'rise',
      hints: [{ after: 2, line: 'Try: the skiff\'s <b>name</b>, then what it should <b>do</b>.' }] },
    { rung: 3, name: 'toward', after: 'rises-and-hangs', words: ['toward'], predict: 'toward',
      hints: [{ after: 2, line: 'Put <b>“toward”</b> last, and let the engine finish.' }] },
    // (task P1-L) three words at once; the town's counts say which one the engine finishes into the isle. The hint shows
    // where the counts are written (the threads light the poster), never which word
    { rung: 3, name: 'blossom', after: 'wrong-way', words: ['to', 'over', 'for'],
      hints: [{ after: 2, line: 'Which of them does the town say before <b>Blossom</b>? Its signs keep count.', show: 'festival' }] },
  ],
  made: 'Blossom',
  outcomes: {
    nothing: { scene: 'wobble' }, sinks: { scene: 'sink' }, 'rises-and-hangs': { scene: 'hang' },
    'wrong-way': { scene: 'home' }, unfinished: { scene: 'strain' }, awake: { scene: 'wake', success: true },
  },
};

export const ECHO_SOURCES: WordSource[] = [
  { id: 'plaque', word: 'Skiff', line: 'A brass plaque on the hull: “SKIFF”.', kind: 'object', at: [2.6, -15.2], y: 4.5, reach: 5.4, on: 'skiff' },
  // out from behind the big tree (25 Oct): once the town's pockets were sealed it could only be taken by
  // aiming past the decoy, "sink", which was nearer from every spot a player could stand on
  { id: 'kites', word: 'rise', line: '“Look at those kites rise over the falls!”', kind: 'npc', at: [-5.6, -7.0], y: 2.75, reach: 2.8, drift: true },
  { id: 'crosswind', word: 'sink', line: '“Careful. Boats sink in a crosswind.”', kind: 'npc', at: [-4.3, -11.0], y: 2.2, reach: 2.8, drift: true },
  // rung 3: on the wind across the court, only after the skiff has risen and hung
  { id: 'wind', word: 'toward', line: '“The wind blows toward Blossom Isle today.”', kind: 'npc', at: [7.3, -7.0], y: 2.45, reach: 2.8, drift: true, step: 1 },
  // ...and after it has headed home, three at once (task P1-L): the ribbon on Mira's hat, left where she was taken, and
  // two voices across the court
  { id: 'hat', word: 'to', line: 'A ribbon on Mira\'s hat: “Welcome to the Spring Festival”.', kind: 'object', at: [6.0, -10.7], y: 1.0, reach: 2.8, drift: true, step: 2 },
  { id: 'gulls', word: 'over', line: '“See the gulls go over the falls?”', kind: 'npc', at: [5.0, -8.3], y: 2.3, reach: 2.8, drift: true, step: 2 },
  { id: 'bells', word: 'for', line: '“Ring the bells for Mira!”', kind: 'npc', at: [7.6, -9.4], y: 2.3, reach: 2.8, drift: true, step: 2 },
];
// each source's step comes from the ladder (a source and its reach step can't disagree)
for (const s of ECHO_SOURCES) { const i = ECHO_LADDER.reach.findIndex(r => r.words.includes(s.word)); if (i > 0) s.step = i; }
// a saying that is said is where its speaker stands, from the step it comes into reach (a voice and its source can't disagree)
for (const p of ECHO_SAYINGS.places) { const src = ECHO_SOURCES.find(x => x.id === p.source); if (src) { p.at = [src.at[0], src.y, src.at[1]]; p.step = src.step ?? 0; } }
/** the words the gather goal counts: the obvious try's (the rest come later, by rung) */
export const ECHO_NEEDED = ECHO_LADDER.reach[0].obvious!;

export const ECHO_SKIFF_RULES = lazyLadderRules(ECHO_LADDER, { id: 'first-words.wake-skiff.echo', version: '4', decisions: { loop: 'next-input', predict: 'predict-next' } });

/** what Zip notices when the skiff does each thing (his thought ids, worlds/first-words-story.ts); never the fix */
export const ECHO_REACT: Record<string, string> = { 'rises-and-hangs': 'skiff-hangs', 'wrong-way': 'skiff-home', sinks: 'engine-sink' };

export interface EchoContent {
  slots: number; target: string; ladder: LadderSpec; realEngines: string;
  /** where what the engine read is written in the world (the engine's threads lead there) */
  sayings?: Sayings;
  lines: Record<string, string>;
}

export const ECHO_SKIFF_STATION: StationSpec & { content: EchoContent } = {
  kind: 'station', id: 'wake-skiff', name: 'Wake the skiff (Echo)', teaches: ['sequence'],
  place: { anchor: 'pilotStone', r: 2.4 }, action: 'Open your engine', rules: 'first-words.wake-skiff.echo',
  decisions: [
    { id: 'next-input', asks: 'The loop is cracked. What should the engine read to make the next word?' },
    // predict, then cast (13 Nov): optional, never gates; logged as evidence
    { id: 'predict-next', asks: 'Before it finishes after “rise” or “toward”, which word will the engine say (or will it be unsure)?' },
  ],
  stars: {
    title: 'The skiff is awake!',
    rows: [
      // goals the player sees before playing and chooses to go for (task J2: the first-try star punished experimenting)
      { done: 'Woke the skiff' },
      { call: 'predict-next', goal: 'Call its next word before it speaks', text: 'Called its word before it spoke' },
      { count: 'misfires', at: 3, goal: 'Find 3 misfires at the outlook', text: 'Found 3 misfires at the outlook' },
    ],
  },
  content: {
    slots: ECHO_LADDER.slots,
    target: 'Skiff rise to Blossom',
    ladder: ECHO_LADDER,
    sayings: ECHO_SAYINGS,
    // what the engine's hologram says to the player (HTML allowed: <b>). Never what they just saw:
    // after a cast it shows only what the skiff heard ({heard}); Zip notices the rest.
    lines: {
      open: 'Your engine! Tap words to load its <b>ring</b>, then <b>Cast</b>.',
      empty: 'The ring is empty. Tap a word to load it.',
      reading: 'Reading the ring…',
      heard: 'The skiff heard <b>“{heard}”</b>',
      predict: 'Which word will it say? <b>Tap your guess</b>, or just cast.',
      predicted: 'Your guess: <b>“{word}”</b>. Cast to see.',
      loopBroken: 'It said <b>“Blossom”</b>, and the word can\'t get back in. The loop is cracked. Load the next words yourself.',
      again: '<b>“Blossom”</b> again! Same words in, same guess out.',
      newest: 'Just <b>“Blossom.”</b> The skiff waits for its name.',
      partial: 'Something\'s missing. The skiff heard <b>“{heard}”</b>',
      repaired: 'It said <b>END</b>! Loop mended. <b>Watch</b>: its own word flows back in…',
      // run 30: "'feeds itself' was something I was told rather than something I watched happen"
      selfRun: '…and it reads the <b>whole line</b> again, <b>by itself</b>:',
      done: 'The sentence is complete. <b>Listen…</b>',
      launch: '<b>“{sentence}.”</b> It listened!',
    },
    realEngines: 'Real models guess pieces of words, learned from huge amounts of text. The loop is the same: each new piece joins the input. Whether anything like a Stream sits behind the words is still an open question.',
  },
};
export const ECHO_STATIONS: StationSpec[] = [ECHO_SKIFF_STATION];

/** Does the rules' outcome table agree with the engine, ring by ring? (run by storycheck; laddercheck proves more) */
export const ECHO_CONTENT_CHECK = () => {
  const issues: string[] = [], L = ECHO_LADDER, eng = ladderEngine(L), rules = new GameRulesEngine(ECHO_SKIFF_RULES);
  const words = ladderWords(L), base = rules.initialState();
  for (const phase of ['load', 'loop'] as const) for (const ring of allRings(phase === 'load' ? words.filter(w => w !== L.made) : words, L.slots)) {
    const s = { ...base, phase, reach: L.reach.length - 1, ...Object.fromEntries(words.map(w => ['has' + w, true])), ...Object.fromEntries(ring.map((w, i) => ['s' + i, w])) };
    const got = rules.apply(s, 'cast').events.map(e => e.id).find(e => e.startsWith('outcome:'))?.slice(8), want = eng.cast(ring).outcome;
    if (got !== want) { issues.push(`${phase} "${ring.join(' ')}": the rules say ${got}, the engine ${want}`); if (issues.length > 5) return issues; }
  }
  if (eng.cast(L.reach[0].obvious!).outcome === 'awake') issues.push('the obvious try finishes the stop');
  const t = ladderTable(L, eng); if (!t.byOutcome.awake?.length) issues.push('no ring wakes the skiff');
  if (ECHO_SKIFF_STATION.content.target.split(' ').length > L.slots) issues.push('the finished command does not fit the ring');
  for (const w of words.filter(w => w !== L.made)) if (!ECHO_SOURCES.some(s => s.word === w)) issues.push(`no source in the world for "${w}"`);
  // what it read is in the world before it is asked to call (laddercheck prints the calls; this keeps the data honest)
  issues.push(...sayingsProof(L, ECHO_SAYINGS).issues);
  const norm = (t: string) => t.toLowerCase().replace(/[^a-z ]/g, '');
  for (const p of ECHO_SAYINGS.places.filter(p => p.kind === 'voice')) {
    const src = ECHO_SOURCES.find(x => x.id === p.source);
    if (!src) { issues.push(`saying place "${p.id}" is said by "${p.source}", who is not a word source`); continue; }
    for (const l of ECHO_SAYINGS.lines.filter(l => l.place === p.id)) if (!norm(src.line).includes(norm(l.line))) issues.push(`"${src.id}" never says "${l.line}"`);
  }
  return issues;
};
