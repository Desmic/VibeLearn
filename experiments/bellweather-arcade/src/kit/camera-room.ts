// Room for the follow camera (task L; blind runs 40 and 41). When the way behind the player is blocked close by (a
// drag turned the view into the wall of a doorway, a planter right behind them), a camera that keeps the player's
// exact angle has only bad choices: press into their back (they fill the screen), rise over them and look down at
// their head (run 40: "looking straight down at my head and I couldn't see anything"), or look past them with them
// faded out (run 41: "I can't see my robot. Camera is stuck in a wall"). Third-person games slip the camera round
// instead, a little, to the nearest side with room, and a drag that keeps pushing into the wall stops there.
//
// Pure: the caller measures the room (how far back the camera could sit along an angle) and keeps the state.

export interface CameraRoomSpec {
  /** a view with this much room behind the player (m) is fine as it is */
  want: number;
  /** how far round (radians) the camera may slip from the angle the player chose, either way */
  maxSlip: number;
  /** ...while the player walks (smaller: wide swings mid-walk read as "the camera keeps spinning" and bend the walk, run 14) */
  walkSlip: number;
  /** the search step (radians) */
  step: number;
  /** metres of room one radian of slip is worth giving up (small: any side with room beats a squeeze) */
  costPerRad: number;
  /** a slip is only taken for at least this much more room (m): no turning for nothing */
  gain: number;
  /** staying on the side already slipped to is worth this much (m): the camera never hunts between two sides */
  stay: number;
  /** a drag that pushes on into the wall stops this far (radians) past where the camera could go: the excess is
   *  dropped, so dragging back turns the view at once instead of first unwinding what could not be shown */
  hold: number;
  /** how fast (1/s) the camera eases round to the side with room */
  rate: number;
}

export const CAMERA_ROOM: CameraRoomSpec = { want: 2.4, maxSlip: .9, walkSlip: .45, step: .15, costPerRad: 1.1, gain: .5, stay: .25, hold: .2, rate: 5 };

/** the slip (radians, added to the player's angle `yaw`) that gives the camera room; 0 when the chosen view has room.
 *  room(angle) is how far back the camera could sit along that orbit angle (absolute radians). prev: the slip now. */
export function roomySlip(yaw: number, room: (angle: number) => number, spec: CameraRoomSpec = CAMERA_ROOM, prev = 0, walking = false): number {
  const here = room(yaw), max = walking ? spec.walkSlip : spec.maxSlip;
  if (here >= spec.want) return 0;
  const score = (s: number, r: number) => Math.min(r, spec.want) - spec.costPerRad * Math.abs(s) + (prev !== 0 && s !== 0 && Math.sign(s) === Math.sign(prev) ? spec.stay : 0);
  let best = 0, bestScore = score(0, here);
  const n = Math.round(max / spec.step);
  for (let i = 1; i <= n; i++) for (const sd of [-1, 1]) {
    const s = sd * i * spec.step, r = room(yaw + s), sc = score(s, r);
    if (sc > bestScore + 1e-6) { best = s; bestScore = sc; }
  }
  // only for a real gain in room (measured against keeping the chosen angle)
  return best !== 0 && Math.min(room(yaw + best), spec.want) - Math.min(here, spec.want) >= spec.gain ? best : 0;
}

/** one frame of the slip: eases `slip` toward `target`; while the player drags, a target past `hold` pulls the player's
 *  angle back toward the wall (returns the new yaw and slip). dt >= .5 (a posed or first frame) snaps. */
export function stepSlip(yaw: number, slip: number, target: number, dt: number, dragging: boolean, spec: CameraRoomSpec = CAMERA_ROOM): { yaw: number; slip: number } {
  if (dragging && Math.abs(target) > spec.hold) { const back = target - Math.sign(target) * spec.hold; yaw += back; slip -= back; target -= back; }
  slip = dt >= .5 ? target : slip + (target - slip) * (1 - Math.exp(-dt * spec.rate));
  return { yaw, slip };
}
