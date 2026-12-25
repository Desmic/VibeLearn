// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import type { WordStyle } from '../kit/peal-bells';

// How loud progress looks and sounds in "The First Words" (task J2, src/loud.ts): the inks of the painted callouts (the
// Peal's gold hand, kit/peal-bells.ts), how big and how long each kind shows, where the goals are shown, and the stops
// whose runs are counted (each stop's flight there, then its machines).
export const FIRST_WORDS_LOUD = {
  styles: {
    /** a new misfire: rose ink, a dark plum rim */
    misfire: { fill: ['#fff1f5', '#ff9ec4', '#e2457e'], glow: 'rgba(255,112,166,.9)', rim: 'rgba(58,8,32,.92)' } as WordStyle,
    /** a goal star earned: the Peal's own gold, the star big and its reason under it */
    star: {} as WordStyle,
    /** a combo: sea-glass teal, a deep blue rim */
    combo: { fill: ['#f0fffb', '#7ff0d8', '#17a99a'], glow: 'rgba(90,240,214,.85)', rim: 'rgba(6,36,52,.92)' } as WordStyle,
  },
  scale: { misfire: .62, star: .5, combo: .55, /** big, but it must find a free band over a phone's dialogue card (a full-size one did not, on Loom Isle) */ rank: .62,
    /** the rank's letters alone, smaller, when the full one has no free place */ rankCompact: .42,
    /** (task P1-W) a misfire callout, smaller, when the full one finds no free place: held sideways the full one fits only the
     *  middle column, where the words on offer may stand; this one fits beside them */ misfireCompact: .42 },
  secs: { misfire: 1.7, star: 1.6, /** a goal star is called out this long after it is earned (the outcome shows first) */ starAfter: 2.8, combo: 1.5, rank: 2.8,
    /** the rank comes this long after the stop's last stars banner shows (with it: a card that comes after it can fill a
     *  landscape phone's middle, and a callout waits for a free place) */ rankAfter: 1.2,
    /** a callout with no free place waits this long (game seconds) for one, then is dropped, never forced on top */ wait: 120,
    /** what the story does after a stop's last banner waits at most this long for the stop's rank and Zip's line (task P1-V) */ rankHold: 12 },
  /** a machine's goals (task P1-G; blind run 48: "the objectives kept flickering … I wasn't sure which one was real"): never
   *  in the objective's place and never called out over it. Shown once, small, under the pause button, as optional stars,
   *  once the player has started on the machine (its first action: a word caught for it, the satchel for the Gate), Zip is within `near` m of
   *  it and the objective has stood `settle` s with no card up; a flight's once its steering beat is over. They show `secs` s,
   *  then stay in the pause menu's journal and on the stop's stars banner */
  goals: { near: 9, settle: 2.5, secs: 7 },
  /** which of the story script's star banners each flight gives (worlds/first-words-story.ts `stars`) */
  flightStars: { blossom: 'flight', loom: 'hop', chime: 'hop', warm: 'warm' },
  /** the stops whose runs are counted: the flight there, then its machines (station ids; one that joins another's
   *  banner is counted in that banner), and the banners that end the stop and call out its rank (`rankAt`: the ring's
   *  last machine, or the console's, whichever this build plays; task R) */
  stops: [
    { id: 'outlook', name: 'The outlook', flights: [] as string[], stations: ['wake-skiff'], rankAt: ['wake-skiff'] },
    { id: 'blossom', name: 'Blossom Isle', flights: ['blossom'], stations: ['blossom-gate', 'relay-contact'], rankAt: ['relay-contact'] },
    { id: 'loom', name: 'Loom Isle', flights: ['loom'], stations: ['loom-fit', 'loom-ring', 'skiff-knot'], rankAt: ['skiff-knot'] },
    { id: 'chime', name: 'Chime Isle', flights: ['chime'], stations: ['chime-warmth', 'chime-lock', 'chime-bard', 'chime-knot'], rankAt: ['chime-knot', 'chime-warmth'] },
    { id: 'sky', name: 'The sky again', flights: ['warm'], stations: [] as string[], rankAt: [] as string[] },
  ],
  text: { stars: 'Stars', optional: 'Optional stars', rank: 'Rank', rankTitle: '{title}  ·  Rank {rank}', words: 'Rare words', sayAt: 'say it at {place}', unfound: 'Nobody has said this one to Zip yet' },   // (task LX1)
  // ── loud progress, part 3: a rank for each stop's run (C → B → A → S → SSS), by kit/rank.ts. Decided 11 Dec
  // (docs/DECISIONS-20261210.md, "Ranks"): the goal stars set the letter (all of them S, two thirds A, a third B); style,
  // the misfires met there (at most `misfireCap`) and the combos (at most the stop's `comboCap`), lifts it one step at
  // half its most and never past S; SSS is every star with style at `sss`. So no amount of style stands in for a goal
  // (before: Chime Isle's S with 2 of its 4 stars) ──
  rankRule: {
    byStars: [{ id: 'S', at: 1 }, { id: 'A', at: .66 }, { id: 'B', at: .33 }, { id: 'C', at: 0 }],
    misfireCap: 3, lift: .5, sss: .8, top: 'SSS',
  },
  /** how many combos each stop has room for (its most) */
  comboCap: { outlook: 2, blossom: 3, loom: 2, chime: 3, sky: 2 } as Record<string, number>,
  // (10 Dec, review D 10: AI-native names, Stochastic Parrot up to "AGI (announced twice)", calling back to the title's AGI joke)
  ranks: [
    { id: 'C', word: 'Stochastic Parrot', style: { fill: ['#fff4e6', '#f2b27a', '#b9642c'], glow: 'rgba(240,160,90,.85)', rim: 'rgba(60,24,6,.92)' } as WordStyle, notes: 3 },
    { id: 'B', word: 'Autocomplete', style: { fill: ['#f6fbff', '#bcd9f2', '#6f98c4'], glow: 'rgba(170,210,255,.85)', rim: 'rgba(14,30,58,.92)' } as WordStyle, notes: 4 },
    { id: 'A', word: 'Few-Shot', style: { fill: ['#fff9e0', '#ffe07a', '#e0a21a'], glow: 'rgba(255,205,90,.9)', rim: 'rgba(70,40,4,.92)' } as WordStyle, notes: 5 },
    { id: 'S', word: 'Frontier', style: {} as WordStyle, notes: 6 },
    { id: 'SSS', word: 'AGI (announced twice)', style: { fill: ['#ffffff', '#ffe68a', '#ff9a1e'], glow: 'rgba(255,170,60,1)', rim: 'rgba(80,20,0,.95)' } as WordStyle, notes: 8 },
  ],
  /** Zip, once per rank reached (his voice; never at the player's expense) */
  rankLines: {
    C: 'C! Plenty of misfires still out there. The fun ones.',
    B: 'B! Bellweather-grade talking. Respectable.',
    A: 'A! I\'d put that on my fridge. If I had a fridge.',
    S: 'S rank. Smooth. Suspiciously smooth.',
    SSS: 'SSS! Somebody announce this. Twice.',
  } as Record<string, string>,
  /** the calls whose streaks are combos (station, decision judged): a right one adds to the streak, a wrong one ends it */
  // (on the ring, task R: each machine's cast is the call, judged at every cast; right twice running is right first time)
  calls: [['wake-skiff', 'predict-next'], ['blossom-gate', 'destination-prediction'], ['blossom-gate', 'literal-prediction'], ['loom-fit', 'predict-pieces'],
    ['loom-ring', 'fit-the-room'], ['skiff-knot', 'read-not-obeyed'],
    ['chime-warmth', 'predict-cold'], ['chime-warmth', 'warmth-for-exact'], ['chime-warmth', 'warmth-for-fresh'],
    ['chime-lock', 'warmth-for-exact'], ['chime-bard', 'warmth-for-fresh'], ['chime-knot', 'rule-holds']] as [string, string][],
  /** combos, each once per stop's run, called out in Zip's internet slang (never at the player: these are all praise) */
  combos: {
    'two-calls': { says: 'NO NOTES!', streak: 2 },
    'three-calls': { says: 'LOW PERPLEXITY!', streak: 3 },   // (the real term for "not surprised": you predicted the engine)
    // a right call that was not the engine's favourite (the skiff unsure: "um")
    'long-shot': { says: 'THAT\'S THE ONE!', station: 'wake-skiff', event: 'decide:predict-next:right:um' },
    // a flight: the likely gate at every fork, or an odd gate and back on course, or a gate under 15%
    'likely-line': { says: 'MAIN CHARACTER!', flight: 'likelyLine' },
    'side-quest': { says: 'SIDE QUEST!', flight: 'odd' },
    'thread-needle': { says: 'CHEF\'S KISS!', flight: 'narrow' },
  } as Record<string, { says: string; streak?: number; station?: string; event?: string; flight?: 'likelyLine' | 'odd' | 'narrow' }>,
};
