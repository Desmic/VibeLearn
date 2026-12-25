// The way on to the wall of water (task RD1; the ride itself is LW1's, first-words-wall-ride.ts). Data only: when what he has said since his voice
// came back goes out over the edge and waits there, where, and how near he must come to it. It is his word and his own feet that begin it, never the
// clock (supervisor, 24 Dec, JB1-D11; RD1-R1): one who does nothing stays where he is.
import { WALL_RIDE_TRY } from './first-words-wall-ride';

export const WALL_WAY = {
  /** the edge he goes from, and where he is set down again, the thing beside him: LW1's own numbers. (The walk's stone ends near z -53.5: LW1-D8) */
  edge: WALL_RIDE_TRY.from, yaw: WALL_RIDE_TRY.yaw, ashore: WALL_RIDE_TRY.ashore,
  /** s after the word was made before it goes (the lens stands at a new thing for 5.8 s) */
  settled: 6.2,
  /** where it waits (from the edge: out toward the wall, up), how much it rises and falls, s it takes to go there, how large its radius may be (m) */
  waits: { out: 2.9, up: .75, bob: .16, secs: 2.8, arc: 1.5, most: 1.5 },
  /** he goes when he is this near it (m; from z -52 on the way) and the stick is pushed (this far) toward it (at least this much of the push) */
  near: 4.3, push: .3, toward: .15,
  /** while it waits it is alive: every so many s it tugs toward the wall, so far (m), for so long (s); it sways (m); its front comes round to him (a share a second) */
  alive: { every: 6.5, tug: .55, secs: 1.5, sway: .22, turn: 1.6 },
  /** he has done nothing for so many s: every so many s it comes a little way in toward him (m) and goes back, and he wonders at it (s) */
  restless: { after: 60, every: 15, reach: 1.3, secs: 3.4, wonder: 1.6 },
  /** it comes in under him (s) */
  comes: .75,
  /** the picture as it goes out: him, it and the wall (behind him, up, to the side; how far toward it he looks); left at his first steps (m) */
  shot: { secs: 4.6, back: 3.5, up: 1.75, side: .95, toward: .62, lookUp: 1.25, drift: .5, leave: .8 },
  /** down again: s before the Gate's light */
  after: 1.1,
};
