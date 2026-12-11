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
      expected: [],
    },
    // the fixture game (fixtures/night-market) has no engine: its one idea cannot be switched off
    'night-market': { ideas: {}, expected: [
        { station: 'fair-shares', test: 'teaches:equal-parts', since: '2026-12-10', why: 'The fixture has no engine: its rules are a written table, so its idea cannot be switched off.' },
        { station: 'fair-shares', test: 'naive:first', since: '2026-12-10', why: 'Trying each cut in turn ends on sixths, which is right, and the second share button is then right too.' },
        { station: 'fair-shares', test: 'naive:random', since: '2026-12-10', why: 'Two small multiple choices: random play solves it about 20% of the time.' },
    ] },
  },
};
