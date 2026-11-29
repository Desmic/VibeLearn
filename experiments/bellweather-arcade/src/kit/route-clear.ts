// Keeping bystanders out of the way the player walks (task K4). A game names the walks its player takes (polylines of
// [x, z] on the ground: from the gate to the boat, to each place a thing is said) and how much room to leave; these say
// how near a spot or a stroll comes to them. A person idling on a walk stands between the follow camera and the hero
// sooner or later (the camera trails behind him), so a game's content check keeps every idle spot and stroll clear.
export type XZ = [number, number];

/** the ground distance from p to the segment a-b */
export function segGap(p: XZ, a: XZ, b: XZ): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
  const t = L2 > 1e-9 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}

/** the ground distance from p to the nearest of the walks */
export function walkGap(p: XZ, walks: XZ[][]): number {
  let best = Infinity;
  for (const w of walks) for (let i = 0; i < w.length; i++) best = Math.min(best, w.length === 1 ? Math.hypot(p[0] - w[0][0], p[1] - w[0][1]) : i ? segGap(p, w[i - 1], w[i]) : Infinity);
  return best;
}

/** the least ground distance between the stroll a-b and the walks (0 where it crosses one) */
export function strollGap(a: XZ, b: XZ, walks: XZ[][]): number {
  let best = Math.min(walkGap(a, walks), walkGap(b, walks));
  for (const w of walks) for (let i = 1; i < w.length; i++) {
    const c = w[i - 1], d = w[i];
    // proper crossing: the two segments' ends lie on opposite sides of each other
    const side = (p: XZ, q: XZ, r: XZ) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return 0;
    best = Math.min(best, segGap(c, a, b), segGap(d, a, b));
  }
  return best;
}

export interface Bystander { id: string; at?: XZ; stroll?: [XZ, XZ]; /** the person's own reach (m) */ r?: number }
/** the bystanders nearer the walks than `clear` metres (plus their own reach): what a content check reports */
export function crowded(folk: Bystander[], walks: XZ[][], clear: number): { id: string; gap: number }[] {
  const out: { id: string; gap: number }[] = [];
  for (const f of folk) {
    const gap = f.stroll ? strollGap(f.stroll[0], f.stroll[1], walks) : f.at ? walkGap(f.at, walks) : Infinity;
    if (gap < clear + (f.r ?? 0)) out.push({ id: f.id, gap: +gap.toFixed(2) });
  }
  return out;
}
