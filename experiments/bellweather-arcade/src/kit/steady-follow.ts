// The steady follow camera's one turn of its own (task K5; blind critics, 29 Nov: "it swings on its own as you walk, so
// 'left' changes meaning mid-step"; "a fixed-follow or player-controlled camera, no auto-swing"). The view turns only by
// the player's look input, an explicit turn, or this: once the player has pushed the same way (on screen) for a while,
// the camera eases round behind the way the player walks, slowly (as BotW's camera drifts in behind Link), never in the
// first moments of a push, never round to face a player walking toward the lens or sideways. Pure: the game keeps the
// state and applies the turn.
// Game-agnostic.

export interface LazyFollowSpec {
  /** seconds the push must have held its direction on screen before the camera starts to follow */
  after: number;
  /** a push whose direction on screen moves more than this (radians) starts the count again */
  hold: number;
  /** the follow eases toward behind the walk at this share of the angle per second... */
  gain: number;
  /** ...and never faster than this (radians per second) */
  maxRate: number;
  /** a walk further round from the view than this (radians; sideways is pi/2) is not followed */
  within: number;
  /** under this (radians) the camera is behind enough: no turn */
  deadband: number;
}
export const LAZY_FOLLOW: LazyFollowSpec = { after: 1.2, hold: .3, gain: .8, maxRate: .3, within: 1.0, deadband: .04 };

export interface LazyFollowState { sx: number; sz: number; held: number; target: number | null; done: boolean }
export const lazyFollowState = (): LazyFollowState => ({ sx: 0, sz: 0, held: 0, target: null, done: false });

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * One frame. `push`: the player's push on screen (x right, z down; null or zero: none) and whether Zip moved; `walkYaw`:
 * the yaw of a camera straight behind the way Zip walks (the game's convention); `yaw`: the camera's yaw now. Returns
 * the turn to add to the yaw this frame (radians). Once per push: when the push has held its way on screen for `after`
 * seconds, the yaw behind the walk then is the target; the camera eases there and stops (a push held at an angle would
 * otherwise walk Zip round in circles, the view turning all the while). A new push (or a changed one) may follow again.
 */
export function stepLazyFollow(s: LazyFollowState, dt: number, push: { x: number; z: number } | null, moved: boolean, walkYaw: number, yaw: number, spec: LazyFollowSpec = LAZY_FOLLOW): number {
  const l = push ? Math.hypot(push.x, push.z) : 0;
  if (!push || l < .2 || !moved) { s.held = 0; s.target = null; s.done = false; return 0; }
  const sx = push.x / l, sz = push.z / l;
  if (s.held > 0 && Math.acos(Math.max(-1, Math.min(1, sx * s.sx + sz * s.sz))) > spec.hold) { s.held = 0; s.target = null; s.done = false; }
  if (s.held === 0) { s.sx = sx; s.sz = sz; }
  s.held += dt;
  if (s.held < spec.after || s.done) return 0;
  if (s.target === null) { const d0 = wrap(walkYaw - yaw); if (Math.abs(d0) > spec.within || Math.abs(d0) < spec.deadband) { s.done = true; return 0; } s.target = walkYaw; }
  const d = wrap(s.target - yaw);
  if (Math.abs(d) < spec.deadband) { s.target = null; s.done = true; return 0; }
  // (eased in over the first half second of following, so it never starts with a jolt)
  const ramp = Math.min(1, (s.held - spec.after) / .5);
  return Math.sign(d) * Math.min(Math.abs(d) * spec.gain, spec.maxRate) * ramp * dt;
}

/** the sideways lens offset (m, + = the view's right) that puts the player `k` x `across` of half the frame's width from
 *  its middle, the view kept parallel: tanHalfX, tan of half the horizontal field of view; dist, the lens's distance to
 *  the player along the view (m) */
export const shoulderOffset = (k: number, across: number, tanHalfX: number, dist: number) => k * across * tanHalfX * dist;
