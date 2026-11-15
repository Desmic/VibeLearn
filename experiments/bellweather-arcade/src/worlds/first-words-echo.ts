import { GameRulesEngine } from '../kit/game-rules';
import type { StationSpec } from '../kit/station';
import { allRings, ladderEngine, ladderRules, ladderTable, ladderWords, type LadderSpec } from '../kit/ladder';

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
//           player may call the word first. Then "Blossom" comes (Mira's festival ribbon), and
//           "Skiff rise toward Blossom" makes it say "Isle", strongly. Its own word can't get back
//           in: the cracked loop (the assessed moment, decision `next-input`) is as before.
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

/** what the skiff's engine has read: the harbour log, and what Bellweather says at the outlook.
 *  Most of the town's sentences that go "toward" somewhere go toward Bellweather. */
const CORPUS = [
  // the harbour log
  'Skiff rise slowly.', 'Skiff rise and wait.', 'Skiff rise toward Bellweather.',
  'The skiff sleeps at the outlook.', 'A skiff needs a lantern.',
  // the town
  'Kites rise toward Bellweather.', 'Songs rise toward Bellweather.', 'Lanterns rise toward the moon.',
  'All roads lead toward Bellweather.', 'Every bell rings toward Bellweather.', 'Come home toward Bellweather.',
  'Petals rise toward Blossom Isle.', 'The wind blows toward Blossom Isle today.',
  'Sail toward Blossom Isle.', 'Fly toward Blossom Isle.', 'Wander toward Blossom trees.', 'Welcome to Blossom Isle.',
  'Boats sink in a crosswind.',
];

export const ECHO_LADDER: LadderSpec = {
  schema: 'vibelearn.ladder.v1',
  slots: 5,
  engine: { n: 3, sure: .5, top: 3, corpus: CORPUS, end: '.', unsure: 'um' },
  grammar: {
    subject: 'skiff', moves: ['rise'], fails: { sink: 'sinks' }, toward: 'toward',
    places: [{ words: ['bellweather'], name: 'Bellweather' }, { words: ['blossom', 'isle'], goal: true, name: 'Blossom Isle' }, { words: ['the', 'moon'], name: 'the moon' }],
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
    { rung: 3, name: 'blossom', after: 'wrong-way', words: ['Blossom'],
      hints: [{ after: 2, line: 'Start the place yourself. The engine can finish it.' }] },
  ],
  made: 'Isle',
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
  // ...and after it has headed home: the ribbon on Mira's hat, left where she was taken
  { id: 'hat', word: 'Blossom', line: 'A ribbon on Mira\'s hat: “Blossom Isle Spring Festival”.', kind: 'object', at: [6.0, -10.7], y: 1.0, reach: 2.8, drift: true, step: 2 },
];
// each source's step comes from the ladder (a source and its reach step can't disagree)
for (const s of ECHO_SOURCES) { const i = ECHO_LADDER.reach.findIndex(r => r.words.includes(s.word)); if (i > 0) s.step = i; }
/** the words the gather goal counts: the obvious try's (the rest come later, by rung) */
export const ECHO_NEEDED = ECHO_LADDER.reach[0].obvious!;

export const ECHO_SKIFF_RULES = ladderRules(ECHO_LADDER, { id: 'first-words.wake-skiff.echo', version: '3', decisions: { loop: 'next-input', predict: 'predict-next' } });

/** what Zip notices when the skiff does each thing (his thought ids, worlds/first-words-story.ts); never the fix */
export const ECHO_REACT: Record<string, string> = { 'rises-and-hangs': 'skiff-hangs', 'wrong-way': 'skiff-home', sinks: 'engine-sink' };

export interface EchoContent {
  slots: number; target: string; ladder: LadderSpec; realEngines: string;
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
      { done: 'Woke the skiff' },
      { firstTry: 'next-input', text: 'Fixed the loop on your first try' },
      { objective: 'every-word', text: 'Found every word around the outlook' },
    ],
  },
  content: {
    slots: ECHO_LADDER.slots,
    target: 'Skiff rise toward Blossom Isle',
    ladder: ECHO_LADDER,
    // what the engine's hologram says to the player (HTML allowed: <b>). Never what they just saw:
    // after a cast it shows only what the skiff heard ({heard}); Zip notices the rest.
    lines: {
      open: 'Your engine! Tap words to load its <b>ring</b>, then <b>Cast</b>.',
      empty: 'The ring is empty. Tap a word to load it.',
      reading: 'Reading the ring…',
      heard: 'The skiff heard <b>“{heard}”</b>',
      predict: 'Which word will it say? <b>Tap your guess</b>, or just cast.',
      predicted: 'Your guess: <b>“{word}”</b>. Cast to see.',
      loopBroken: 'It said <b>“Isle”</b>, and the word can\'t get back in. The loop is cracked. Load the next words yourself.',
      again: '<b>“Isle”</b> again! Same words in, same guess out.',
      newest: 'Just <b>“Isle.”</b> The skiff waits for its name.',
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
  if (ECHO_SKIFF_STATION.content.target.split(' ').length !== L.slots) issues.push('the finished command does not fill the ring exactly');
  for (const w of words.filter(w => w !== L.made)) if (!ECHO_SOURCES.some(s => s.word === w)) issues.push(`no source in the world for "${w}"`);
  return issues;
};
