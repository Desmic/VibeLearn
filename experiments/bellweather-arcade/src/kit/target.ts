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

/** Aim follows where the player faces (task K5; a blind critic, 29 Nov: "on the rise/sink pair the reticle stuck to
 *  'sink' no matter where I stood, so I had to take the decoy"): of the things in reach, the one in front of both the
 *  player and the camera, nearest the screen's middle, wins; turning the player toward another picks it at once (no
 *  hold). The score of a thing is its angle off the player's facing plus half its angle off the view's middle as seen
 *  from the lens (`eye`; the player's spot when not given); things off both by more than their cones are not "in front"
 *  (then the nearest wins). `prev`, the pick so far, keeps it only against a rival within `margin` radians of its score
 *  (no flicker between two equal ones), never against one clearly better faced. Lined-up things (within `tie`) defer to
 *  the higher priority, as pickTarget. */
export function pickFacing<T>(cands: Iterable<Candidate<T>>, from: { x: number; z: number }, o: { face?: { x: number; z: number } | null; look?: { x: number; z: number } | null; eye?: { x: number; z: number } | null;
  faceCone?: number; cone?: number; tie?: number; margin?: number; prev?: T | null } = {}): { item: T; d: number; aimed: boolean } | null {
  const unit = (v?: { x: number; z: number } | null) => { const l = v ? Math.hypot(v.x, v.z) : 0; return l > 1e-6 ? { x: v!.x / l, z: v!.z / l } : null; };
  const F = unit(o.face), L = unit(o.look), E = o.eye ?? from, faceCone = o.faceCone ?? 1.6, cone = o.cone ?? 1.4, tie = o.tie ?? .1, margin = o.margin ?? .08;
  const angle = (u: { x: number; z: number } | null, dx: number, dz: number) => { const d = Math.hypot(dx, dz); return u && d > .01 ? Math.acos(Math.max(-1, Math.min(1, (dx * u.x + dz * u.z) / d))) : 0; };
  const inReach: { c: Candidate<T>; d: number; score: number; front: boolean }[] = [];
  for (const c of cands) {
    const dx = c.x - from.x, dz = c.z - from.z, d = Math.hypot(dx, dz); if (d >= c.r) continue;
    const af = angle(F, dx, dz), al = angle(L, c.x - E.x, c.z - E.z);
    inReach.push({ c, d, score: (F ? af : 0) + (L ? al * (F ? .5 : 1) : 0), front: d <= .01 || ((!F || af < faceCone) && (!L || al < cone) && !!(F || L)) });
  }
  if (!inReach.length) return null;
  const front = inReach.filter(x => x.front);
  if (!front.length) { const n = inReach.reduce((p, x) => x.d < p.d ? x : p); return { item: n.c.item, d: n.d, aimed: false }; }
  const top = Math.min(...front.map(x => x.score));
  let best = front.filter(x => x.score <= top + tie).sort((a, b) => (b.c.priority ?? 0) - (a.c.priority ?? 0) || a.score - b.score)[0];
  const kept = o.prev != null ? front.find(x => x.c.item === o.prev) : undefined;
  if (kept && kept !== best && (kept.c.priority ?? 0) >= (best.c.priority ?? 0) && kept.score <= best.score + margin) best = kept;
  return { item: best.c.item, d: best.d, aimed: true };
}
