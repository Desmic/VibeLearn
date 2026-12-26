// The way on to the wall of water (task RD1; the ride itself is LW1's, first-words-wall-ride.ts). Data only: when what he has said since his voice
// came back goes out over the edge and waits there, where, and how near he must come to it. It is his word and his own feet that begin it, never the
// clock (supervisor, 24 Dec, JB1-D11; RD1-R1): one who does nothing stays where he is.
import { WALL_RIDE_TRY } from './first-words-wall-ride';

export const WALL_WAY = {
  /** the edge he goes from, and where he is set down again, the thing beside him: LW1's own numbers. (The walk's stone ends near z -53.5: LW1-D8) */
  edge: WALL_RIDE_TRY.from, yaw: WALL_RIDE_TRY.yaw, ashore: WALL_RIDE_TRY.ashore,
  /** s after the word was made before it goes (the lens stands at a new thing for 5.8 s) */
  settled: 6.2,
  /** (task ST4, W1226-ST4-06) he has said "ride" before that: s after it was made at the least (it has grown and stands), and then it goes at once and comes for him */
  asked: 1.6,
  /** where it waits (from the edge: out toward the wall, up), how much it rises and falls, s it takes to go there, how large its radius may be (m) */
  /** (task ST4) it waits level with him, a step further on, within these z: from there to the east is open water. (It hung before the brown hall at the end of the stone) */
  beside: { on: 1.2, z: [-52.6, -49.6] as [number, number] },
  waits: { out: 2.9, up: 2 /* (task ST4: 1.2) over the heads on the bench */, z: -47.2 /* (task ST4) never further along than this: there it hangs before the water, further on the red ship stood behind it, red on red */, bob: .16, secs: 2.8, arc: 1.5, most: 1.9,
    /** (task ST4, W1226-JB1-11) beside him this far to the north, up to there: from behind him it hangs before the open water, clear of the red roofs. One smaller than `least` (radius, m) is drawn up to `grow` times larger while it waits */ on: .8, east: -45, least: 1.45, grow: 1.7 },
  /** (task ST4) the ring on it, the court's own sign for getting on: how large (a share of the picture's height; never under so many m), how far off the thing toward him, how near a touch must be (px), from how far it can be asked (m) */
  mark: { size: .1, least: .24, toward: .1, tap: 52, far: 15, /** and only from the seal's own platform on (z): E at the pool is the pool's */ past: -41 },
  /** (task ST4, W1226-ST4-12) called from farther off than that it flies back to him: m/s, at least and at most so many s, how high its bow, and where it stops: this far from him, this high (m) */
  back: { speed: 15, least: 1.1, most: 2.6, arc: 5, aside: 1.7, up: 1 },
  /** he goes when he is this near it (m; from z -52 on the way) and the stick is pushed (this far) toward it (at least this much of the push) */
  near: 5.7, push: .3, toward: .5, /** (task ST4, W1226-ST4-15) once the city is his: only when the stone ends under him (he moves no faster than `still`, m/s) and he still goes straight at it, for so many s. It hangs by the way back to the court, his view is left on it, and it took him who was only walking home */ again: { still: 1, straight: .7, hold: .3 },   // (task ST4) it hangs over the water beside him: from where he stood when he said it, one push toward it is enough (4.3, .15)
  /** while it waits it is alive: every so many s it tugs toward the wall, so far (m), for so long (s); it sways (m); its front comes round to him (a share a second) */
  alive: { every: 6.5, tug: .55, secs: 1.5, sway: .22, turn: 1.6, /** (task ST4) radians past facing him that it stands: its broad side shows (edge-on it was a thin line among the flight school's sails) */ show: 1.05 },
  /** he has done nothing for so many s: every so many s it comes a little way in toward him (m) and goes back, and he wonders at it (s) */
  restless: { after: 9 /* (task ST4: 60) */, every: 13, reach: 1.3, secs: 3.4, wonder: 1.6 },
  /** it comes in under him (s) */
  comes: .95 /* (task ST4: .75) */, lift: .45 /* (task ST4) and lifts him as it does (m) */,
  /** the picture as it goes out: him, it and the wall (behind him, up, to the side; how far toward it he looks); left at his first steps (m) */
  shot: { secs: 4.6, back: 2.7, up: 1.5, side: -1.25, /** (task ST4) where he stands is his own affair, and there is a house and a bench by the way: the first of these [back, up, side] is taken that sees him, the thing and the ground beside him */ or: [/* from the north side first: there it hangs before the water; from the south the red ship stands behind it */ [4.1, 1.8, -4.8], [3.4, 1.7, -3.4], [3, 1.6, -2.4], [2.7, 1.5, -1.25], [2.7, 1.5, 1.35], [2.2, 1.9, .9], [2.2, 1.9, -.9], [3, 2.6, 1.8], [3, 2.6, -1.8], [2, 1.7, 0], [2.6, 3, 0], [1.6, 1.7, .8], [1.6, 1.7, -.8]] as [number, number, number][], /** what stands round the end of the way is gathered `after` s from the seal's giving: its middle, how far round it (m), and what is about to be gone */ room: { after: 2.4, at: [1.5, 1, -47.5] as [number, number, number], reach: 11, ignore: ['seal', 'seal-folds'] }, toward: .62, lookUp: 1.3, drift: .5, leave: .8, /** (task ST4) how far the lens's line is turned from "him to it" toward straight out over the water (0 … 1) */ out: .75 },
  /** down again: s before the Gate's light */
  after: 1.1,
};
