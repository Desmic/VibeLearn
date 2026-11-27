// Framing the player like a third-person game (task K2; blind testers: "Zip dead centre with a pole through his head",
// "the camera behind trees", "hedges / bumping into things"). Three pieces, all pure (the game measures the world and
// keeps the state):
//   - the shoulder: while walking the camera looks a little past the player, so they stand a third of the way across the
//     frame and the frame's middle shows where they are going (the goal's side, or the side they turn to). It eases in
//     and out, swaps sides only after the reason has held a moment, and is centred in close spaces and directed shots;
//   - the slide: when something tall and thin (a post, a lamp, a trunk) or a person would stand over the player on
//     screen, the lens steps sideways a little to see past it, rather than the world fading;
//   - people near the line of sight: a figure is a standing cylinder; how much it covers the player from a lens spot.
// Game-agnostic.

export interface ShoulderSpec {
  /** where the player stands across the frame, as a share of half its width from the middle (1/3 of the frame from an
   *  edge is 1/3 of the way across: 1/3 of half-width x 2 = .333) */
  across: number;
  /** how fast (1/s) the offset eases toward where it wants to be (a side swap passes through the middle) */
  rate: number;
  /** a new side is taken only after its reason has held this long (s) */
  hold: number;
  /** a goal this far (radians) or less off the line of sight to the player picks no side */
  deadband: number;
  /** a goal further round than this (radians) is behind: it picks no side */
  behind: number;
  /** the walk's sideways share (of the push) that counts as a turn */
  turn: number;
}
export const SHOULDER: ShoulderSpec = { across: 1 / 3, rate: 1.4, hold: .6, deadband: .12, behind: 1.75, turn: .35 };

export interface ShoulderState { k: number; side: number; want: number; wantFor: number }
export const shoulderState = (side = 1): ShoulderState => ({ k: 0, side, want: side, wantFor: 0 });

/**
 * One frame of the shoulder. k > 0: the player stands left of the middle (the view looks right of them).
 * open: 0..1, how much room there is for the offset (0 in close spaces, shots, talk); goal: the goal's bearing off the
 * line from the lens to the player (radians, + = to the right on screen; null: none); sideways: the player's walk across
 * the view (-1..1, + = toward the right of the screen); dt >= .5 snaps (a posed frame).
 */
export function stepShoulder(s: ShoulderState, dt: number, open: number, goal: number | null, sideways: number, spec: ShoulderSpec = SHOULDER): number {
  // the reason for a side, strongest first: a turn (lead room ahead of the walk), then the goal's side
  let want = 0;
  if (Math.abs(sideways) > spec.turn) want = Math.sign(sideways);
  else if (goal !== null && Math.abs(goal) > spec.deadband && Math.abs(goal) < spec.behind) want = Math.sign(goal);
  if (want !== 0 && want !== s.side) { if (want === s.want) s.wantFor += dt; else { s.want = want; s.wantFor = dt; } if (s.wantFor >= spec.hold || dt >= .5) { s.side = want; s.wantFor = 0; } }
  else { s.want = s.side; s.wantFor = 0; }
  const target = s.side * Math.max(0, Math.min(1, open));
  s.k = dt >= .5 ? target : s.k + (target - s.k) * (1 - Math.exp(-dt * spec.rate));
  return s.k;
}

/** the turn of the view (radians, + = to the right) that puts the player `k` x `across` of half the frame's width from
 *  its middle; tanHalfX: tan of half the horizontal field of view */
export const shoulderTurn = (k: number, tanHalfX: number, spec: ShoulderSpec = SHOULDER) => Math.atan(k * spec.across * tanHalfX);

export interface SlideSpec {
  /** the sideways steps tried (m, either way) */
  steps: number[];
  /** metres of slide one unit of cover is worth (big: any clear view beats a covered one) */
  coverCost: number;
  /** cost per metre of slide (small slides first) */
  slideCost: number;
  /** cost per metre moved from the slide already taken (no hunting) */
  moveCost: number;
  /** how fast (1/s) the lens eases to the chosen slide */
  rate: number;
}
export const SLIDE: SlideSpec = { steps: [.3, .6, .9, 1.2], coverCost: 4, slideCost: .35, moveCost: .5, rate: 2.5 };

/**
 * The sideways slide (m, + = to the lens's right) that sees the player past what covers them. cover(s): 0..1, how much
 * of the player is covered from the lens slid by s; NaN when the lens can't go there (a wall). prev: the slide now.
 * Only a spot that is clearer is taken; a clear view at the current slide is kept.
 */
export function pickSlide(cover: (s: number) => number, prev: number, spec: SlideSpec = SLIDE): number {
  const score = (s: number, c: number) => c * spec.coverCost + Math.abs(s) * spec.slideCost + Math.abs(s - prev) * spec.moveCost;
  const c0 = cover(prev);
  if (c0 === 0 && prev === 0) return 0;
  let best = prev, bestScore = Number.isNaN(c0) ? Infinity : score(prev, c0);
  const tried = new Set<number>([prev]);
  for (const st of [0, ...spec.steps]) for (const sd of [1, -1]) {
    const s = Math.round(sd * st * 100) / 100; if (tried.has(s)) continue; tried.add(s);
    const c = cover(s); if (Number.isNaN(c)) continue;
    const sc = score(s, c); if (sc < bestScore - 1e-6) { best = s; bestScore = sc; }
  }
  return best;
}

/** one frame of easing toward a slide; dt >= .5 snaps */
export const stepSlide = (now: number, target: number, dt: number, spec: SlideSpec = SLIDE) => dt >= .5 ? target : now + (target - now) * (1 - Math.exp(-dt * spec.rate));

/**
 * How close (m) the segment from the lens (ax, ay, az) to a point on the player (bx, by, bz) passes to a standing
 * figure (a vertical cylinder at (cx, cz) from y0 to y1), measured only where the figure stands between them
 * (along-share t in (lo, hi)); Infinity when it doesn't stand between them or the line passes over/under it.
 */
export function figureGap(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cz: number, y0: number, y1: number, lo = .02, hi = .9): number {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; if (l2 < 1e-6) return Infinity;
  const t = ((cx - ax) * dx + (cz - az) * dz) / l2; if (t <= lo || t >= hi) return Infinity;
  const y = ay + (by - ay) * t; if (y < y0 || y > y1) return Infinity;
  return Math.hypot(ax + dx * t - cx, az + dz * t - cz);
}
