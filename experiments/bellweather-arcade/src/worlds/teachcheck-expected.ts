// What tools/teachcheck.mjs needs from the games, as data (schema vibelearn.teachcheck.v1), per game id:
//   ideas     how each idea a station `teaches` is switched off in its engine (switches of tools/lib/teach.mjs: context,
//             odds, loop, room, pieces, dial, plant). An idea is taught when every switch named for it that applies
//             at the station breaks the station's solution (or makes the naive first try work).
//   expected  the gaps known today, each with the date it was recorded and why, in plain words: the work list for
//             rebuilding the stops (the repo's docs/TEACHCHECK-BASELINE-20261210.md). The check passes when exactly these fail.
//             Take an entry off when its stop is rebuilt: the check fails until you do.
export interface TeachExpected { station: string; test: string; since: string; why: string }
export interface TeachcheckData { schema: 'vibelearn.teachcheck.v1'; games: Record<string, { ideas: Record<string, string[]>; expected: TeachExpected[] }> }

export const TEACHCHECK: TeachcheckData = {
  schema: 'vibelearn.teachcheck.v1',
  games: {
    'first-words': {
      ideas: {
        sequence: ['loop'],             // autoregression: the engine's own words carry the line
        context: ['context', 'plant'],  // what is in front of it decides: fewer words back; text planted in the window
        pieces: ['pieces'],             // words wound from pieces
        room: ['room'],                 // the ring holds so many pieces, the oldest fall off
        sampling: ['odds'],             // it draws by how often it read each word
        temperature: ['dial'],          // the warmth dial
      },
      expected: [
        { station: 'wake-skiff', test: 'naive:appender', since: '2026-12-10', why: "Adding each newest word at the end wakes it in 4 casts, with only the designed misses: the judged step is 'load the one new chip' (review C finding 1)." },
        { station: 'wake-skiff', test: 'naive:glyph', since: '2026-12-10', why: "Putting on the biggest word of the engine's fan wakes it too: the fan shows the next fix ('toward', then 'Blossom', then 'Isle')." },
        { station: 'blossom-gate', test: 'teaches:context', since: '2026-12-10', why: "A written outcome table, not the engine: no idea can be switched off to show the notes' context decides where it opens (review C finding 1: rebuild on the ring)." },
        { station: 'relay-contact', test: 'teaches:context', since: '2026-12-10', why: 'A written outcome table (pick channel 7, leave out the planted word), not the engine: nothing to switch off.' },
        { station: 'relay-contact', test: 'teaches:sequence', since: '2026-12-10', why: 'A written outcome table: no engine adds words, so the loop cannot be switched off.' },
        { station: 'loom-fit', test: 'teaches:pieces', since: '2026-12-10', why: 'The cut-marking is judged by a written table (the right marks are fixed in its rules), not derived from the spools, so the split rule cannot be switched off to show it decides.' },
        { station: 'loom-fit', test: 'teaches:room', since: '2026-12-10', why: "Since the call moved to Zip's ring the console only marks cuts: room is not in its rules at all." },
        { station: 'loom-fit', test: 'naive:random', since: '2026-12-10', why: 'Four ways to mark the cuts, one right: a random tap is right about 1 time in 4 (24%).' },
        { station: 'loom-ring', test: 'teaches:pieces', since: '2026-12-10', why: "With every word one piece, 5 of its 9 winning lines (e.g. 'Loom free Tavi now') still win: the fix is ending where the engine stops, not counting pieces." },
        { station: 'loom-ring', test: 'teaches:room', since: '2026-12-10', why: 'With no room limit 5 of 9 winning lines still win and the first try still fails (unfinished, not forgot): the room only changes which failure plays (review C finding 1).' },
        { station: 'skiff-knot', test: 'teaches:pieces', since: '2026-12-10', why: 'Every word at the knot is one piece already: switching pieces off changes nothing.' },
        { station: 'skiff-knot', test: 'teaches:context', since: '2026-12-10', why: "Reading one word back, or with the pinned 'Sink' ignored, its one winning line still wins and the first try still fails: neither context length nor the plant is what the player works out." },
        { station: 'skiff-knot', test: 'naive:appender', since: '2026-12-10', why: "The trusted line plus the one new word ('Chime') wins at the second cast: the only winning ring of 65 is the obvious one plus the new word (review B finding 1)." },
        { station: 'skiff-knot', test: 'naive:first', since: '2026-12-10', why: 'Loading the words in the order they are offered gives the same winning line at the second cast.' },
        { station: 'chime-bard', test: 'teaches:temperature', since: '2026-12-10', why: "Its one winning line wins at the dial's starting notch (warm): with the dial doing nothing it wins just as often (43%)." },
        { station: 'chime-bard', test: 'naive:appender', since: '2026-12-10', why: 'The first cast of the given line at the starting dial wins (the seeded first draw is fresh): no dial turn needed (review C bard.txt).' },
        { station: 'chime-bard', test: 'naive:glyph', since: '2026-12-10', why: 'Same as the appender: the given line, cast at the starting dial, wins first time.' },
        { station: 'chime-bard', test: 'naive:first', since: '2026-12-10', why: 'Same as the appender: the given line, cast at the starting dial, wins first time.' },
        { station: 'chime-bard', test: 'default:warmth-for-fresh', since: '2026-12-10', why: "Its right answer is the dial left where the station put it (warm), so 'warm for the bard' is judged right without a turn (since P0-B part 2 such a move is no longer logged as evidence)." },
        { station: 'chime-knot', test: 'teaches:context', since: '2026-12-10', why: "Context length is needed (it breaks at 3 words back), but the pinned 'Nevermore' is not: with it ignored all 4 winning lines still win, and the first try already wins cold (review C finding 1)." },
        { station: 'chime-knot', test: 'teaches:pieces', since: '2026-12-10', why: "'Nevermore' being two pieces changes nothing: with every word one piece all 4 winning lines still win." },
      ],
    },
    // the fixture game (fixtures/night-market) has no engine: its one idea cannot be switched off
    'night-market': { ideas: {}, expected: [
        { station: 'fair-shares', test: 'teaches:equal-parts', since: '2026-12-10', why: 'The fixture has no engine: its rules are a written table, so its idea cannot be switched off.' },
        { station: 'fair-shares', test: 'naive:first', since: '2026-12-10', why: 'Trying each cut in turn ends on sixths, which is right, and the second share button is then right too.' },
        { station: 'fair-shares', test: 'naive:random', since: '2026-12-10', why: 'Two small multiple choices: random play solves it about 20% of the time.' },
    ] },
  },
};
