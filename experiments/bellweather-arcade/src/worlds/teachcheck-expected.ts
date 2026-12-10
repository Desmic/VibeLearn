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
        provenance: ['plant'],          // (task P1-L) text read is not text to obey: the Warden's word read into the ring
      },
      expected: [
        { station: 'blossom-gate', test: 'teaches:context', since: '2026-12-10', why: "A written outcome table, not the engine: no idea can be switched off to show the notes' context decides where it opens (review C finding 1: rebuild on the ring)." },
        { station: 'relay-contact', test: 'teaches:context', since: '2026-12-10', why: 'A written outcome table (pick channel 7, leave out the planted word), not the engine: nothing to switch off.' },
        { station: 'relay-contact', test: 'teaches:sequence', since: '2026-12-10', why: 'A written outcome table: no engine adds words, so the loop cannot be switched off.' },
        { station: 'loom-fit', test: 'teaches:pieces', since: '2026-12-10', why: 'The cut-marking is judged by a written table (the right marks are fixed in its rules), not derived from the spools, so the split rule cannot be switched off to show it decides.' },
        { station: 'loom-fit', test: 'teaches:room', since: '2026-12-10', why: "Since the call moved to Zip's ring the console only marks cuts: room is not in its rules at all." },
        { station: 'loom-fit', test: 'naive:random', since: '2026-12-10', why: 'Four ways to mark the cuts, one right: a random tap is right about 1 time in 4 (24%).' },
        { station: 'loom-ring', test: 'teaches:pieces', since: '2026-12-10', why: "Rebuilt 10 Dec (P1-L) for the room, not for pieces: with every word one piece, 'Loom free Tavi now' still wins and the first try still overflows (the jam's tail is five words). Pieces are taught at the loom's console (loom-fit) and at the great bell (chime-knot)." },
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
