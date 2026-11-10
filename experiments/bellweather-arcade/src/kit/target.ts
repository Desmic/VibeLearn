// What the action prompt is about: of the things in reach, the one the player is looking at
// wins (the smallest angle within a cone of the camera's look direction), then the nearest.
// Things that line up with it (within `tie`) defer to the higher `priority`.
// As in BotW: turn the camera to pick. "Nearest wins" made a decoy one step closer the only
// thing the action button could take (quality/escapes.json: qe-nearest-not-aimed).
// Game-agnostic and pure: every prompt (words, notes, people, stations) uses it.

export interface Candidate<T> { item: T; x: number; z: number; /** reach in metres */ r: number;
  /** when two aimed things line up (angles within `tie`), the higher priority wins, then the nearer
   *  (e.g. a word on a hull just behind the stone that opens the engine) */
  priority?: number }

/** the picked candidate, or null when nothing is in reach.
 *  `from`: the player's position; `look`: the camera's look direction on the ground (x, z;
 *  need not be normalised); `cone`: half-angle in radians that counts as "aimed at" (default .6, ~35°). */
export function pickTarget<T>(cands: Iterable<Candidate<T>>, from: { x: number; z: number }, look: { x: number; z: number } | null, cone = .6, tie = .15): { item: T; d: number; aimed: boolean } | null {
  const ll = look ? Math.hypot(look.x, look.z) : 0, lx = ll ? look!.x / ll : 0, lz = ll ? look!.z / ll : 0;
  const inReach: { c: Candidate<T>; d: number; ang: number; aimed: boolean }[] = [];
  for (const c of cands) {
    const dx = c.x - from.x, dz = c.z - from.z, d = Math.hypot(dx, dz); if (d >= c.r) continue;
    const ang = ll && d > .01 ? Math.acos(Math.max(-1, Math.min(1, (dx * lx + dz * lz) / d))) : 0;
    inReach.push({ c, d, ang, aimed: !!ll && (d <= .01 || ang < cone) });
  }
  if (!inReach.length) return null;
  const aimed = inReach.filter(x => x.aimed);
  let best;
  if (aimed.length) {
    // any aimed thing beats any merely near one; among aimed, the most centred, unless others line up with it
    const top = Math.min(...aimed.map(x => x.ang));
    best = aimed.filter(x => x.ang <= top + tie).sort((a, b) => (b.c.priority ?? 0) - (a.c.priority ?? 0) || a.ang - b.ang)[0];
  } else best = inReach.reduce((p, x) => x.d < p.d ? x : p);
  return { item: best.c.item, d: best.d, aimed: best.aimed };
}

/** A target that holds still while the player reaches for it (blind run 34: "it offers me rise… tapped…
 *  it was toward"). The current pick stays while it is in reach, unless another has been clearly better
 *  aimed at (by `margin` radians, or the current one has left the cone) for `hold` seconds. Something
 *  new in reach when nothing is picked, or the pick leaving reach, switches at once. */
export function stickyTarget<T>(o: { hold?: number; margin?: number; cone?: number; tie?: number } = {}) {
  const hold = o.hold ?? .6, margin = o.margin ?? .2, cone = o.cone ?? .6;
  let cur: T | null = null, rival: T | null = null, since = 0;
  return {
    get current() { return cur; },
    reset() { cur = rival = null; },
    /** `now`: a clock in seconds (game time) */
    pick(cands: Candidate<T>[], from: { x: number; z: number }, look: { x: number; z: number } | null, now: number): { item: T; d: number; aimed: boolean } | null {
      const best = pickTarget(cands, from, look, cone, o.tie);
      if (!best) { cur = rival = null; return null; }
      const c = cands.find(x => x.item === cur);
      const dc = c ? Math.hypot(c.x - from.x, c.z - from.z) : Infinity;
      if (!c || dc >= c.r || best.item === cur) { cur = best.item; rival = null; return best; }
      // a challenger: is it clearly better aimed at than the current one?
      const ll = look ? Math.hypot(look.x, look.z) : 0;
      const angOf = (x: Candidate<T>, d: number) => ll && d > .01 ? Math.acos(Math.max(-1, Math.min(1, ((x.x - from.x) * look!.x + (x.z - from.z) * look!.z) / (d * ll)))) : 0;
      const b = cands.find(x => x.item === best.item)!, ac = angOf(c, dc), ab = angOf(b, best.d);
      const clearly = best.aimed && (ac >= cone || ac - ab > margin);
      if (!clearly) { rival = null; return { item: cur!, d: dc, aimed: !!ll && ac < cone }; }
      if (rival !== best.item) { rival = best.item; since = now; }
      if (now - since >= hold) { cur = best.item; rival = null; return best; }
      return { item: cur!, d: dc, aimed: !!ll && ac < cone };
    },
  };
}
