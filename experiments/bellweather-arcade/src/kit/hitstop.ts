// A hit-stop: the game's clock holds for a moment (a big hit, a big say), then runs on. The main loop passes each
// frame's real dt through `take`; while holding it returns 0. Input is never blocked (only the clock), and a hold is
// capped at half a second so nothing feels stuck.
let left = 0, real = 0;
export const hitStop = {
  /** hold the game's clock for `sec` (at most .5 s; a longer one already running wins) */
  hold(sec: number) { left = Math.max(left, Math.min(.5, sec)); },
  get holding() { return left > 0; },
  /** this frame's real seconds (for what plays through a hold) */
  get real() { return real; },
  /** the game's dt for a frame of `dt` real seconds */
  take(dt: number) { real = dt; if (left <= 0) return dt; const used = Math.min(left, dt); left -= used; return dt - used; },
};
