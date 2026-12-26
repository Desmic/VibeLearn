// Data only (task MI1): the morning's clock (docs/briefs/MORNING-CLOCK-20261223.md), read by src/run/morning-clock.ts. Seconds
// of play from the film's hand-over. These two blocks go into src/worlds/first-words-run.ts in place of its `come` (after the
// split: first-words-run-morning.ts) when that file is free; until then they live here.   (task MI1)

/** his own time, then Mira, then the Warden */
export const MORNING = {   // (task MI1)
  /** Mira leaves the rail: he says her name; or after `lull` s in which nothing stirred, once he stands still, never before
   *  `lullFrom`; or from `after`, `breath` s after the last making; or at `latest` whatever is happening */
  mira: { lull: 30, lullFrom: 45, after: 84, breath: 3, latest: 110 },   // (task MI1)
  /** in the middle of something: so long after a row of pieces, an ask or an answer */
  amid: 12,   // (task MI1)
  /** letters left untouched so long are not somebody typing */
  stale: 8,   // (task MI1)
  /** her page in the wind: the nearest thing has it `idle` s after his last try, or after `most` s */
  chase: { idle: 20, most: 45 },   // (task MI1)
  /** her last line waits: `rest` s after the page is given; until he has had `own` s with the power and `acts` makings or acts
   *  of his own while she did not have the floor; and while a want is live (answered at least once, or asked less than `want` s ago) */
  own: 45, acts: 4, rest: 20, want: 30,   // (task MI1)
};   // (task MI1)
/** (task FW1) with the child's asking before it (run/first-ask.ts): his own time after the first thing he made, and her latest moment later */
export const MORNING_ASKED = { ...MORNING, mira: { ...MORNING.mira, latest: 150, own: 40 } };   // (task FW1)
/** until the town's wants are wired (CT1): these stand in for `mira.after` and `mira.latest` */
export const MORNING_BEFORE_TOWN = { after: 50, latest: 75 };   // (task MI1)

/** he comes on her last line, and only in the middle of the player's own making: at the `typed`th letter of a new sentence, or
 *  `half` s into a thing's growing. From `free` s only her own scene keeps that line back. Nothing brings him to a player who does
 *  nothing (Desmic, 23 Dec): her line hangs and waits. `keys`: every letter that is also a key of the game (walk W A S D, touch E, his chest F,
 *  turn Q R, nearer and farther Z X: worlds/first-words-hands.ts, kit/leap-ask.ts); a new one goes in here too.
 *  Called while the player is off the paving, he comes `land` s after they stand on it again */
export const COME = { typed: 3, half: .3, free: 240, keys: 'wasdefqrzx', land: .5 };   // (task MI1)
