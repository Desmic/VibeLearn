import * as T from 'three';

// Where a made thing goes (task LN1): whole in the player's own picture, clear of him, of the people, of what is already
// made, of the ground that cannot be stood on and of what hangs over it (the great tree's canopy, given as balls). It is
// looked for round him, away from the lens, nearest first; the best place found is given even when none is perfect, with how
// much is wrong with it (`bad`), so the caller can make the thing smaller and ask again. The game's own words are not here.

/** a thing's size where its foot is 0: half its width, how far it reaches below and above */
export interface Size { r: number; lo: number; hi: number }
export type Box = [number, number, number, number];   // in the picture, 0..1: x0, y0, x1, y1
export interface Spot { x: number; y: number; z: number; bad: number }
export interface PlaceAsk {
  /** the player's own view, standing where it stands behind him */
  lens: T.PerspectiveCamera; zip: T.Vector3; ground: number;
  walkable: (x: number, z: number) => boolean;
  /** what is in the picture already, and who stands where */
  taken: Box[]; folk: T.Vector3[]; canopy: { at: T.Vector3; r: number }[];
  bounds: [number, number, number, number];
  /** the made things standing on the ground */
  stands: { x: number; z: number; r: number }[];
}
const v = new T.Vector3();
/** the picture's box of an upright thing at x, y (its foot), z; null: behind the lens */
export function boxIn(lens: T.PerspectiveCamera, x: number, y: number, z: number, s: Size): Box | null {
  const e = lens.matrixWorldInverse.elements, d = -(e[2] * x + e[6] * (y + (s.lo + s.hi) / 2) + e[10] * z + e[14]); if (d < .3) return null;
  v.set(x, y + s.lo, z).project(lens); const x0 = v.x * .5 + .5, a = .5 - v.y * .5; v.set(x, y + s.hi, z).project(lens); const x1 = v.x * .5 + .5, b = .5 - v.y * .5;
  const w = s.r / (d * Math.tan(lens.fov * Math.PI / 360) * lens.aspect) / 2;
  return [Math.min(x0, x1) - w, Math.min(a, b), Math.max(x0, x1) + w, Math.max(a, b)];
}
/** how much of `a` lies under `b`, 0..1 of the smaller one */
const over = (a: Box, b: Box) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (w <= 0 || h <= 0) return 0; return w * h / Math.max(1e-4, Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))); };
/** how much of `a` lies behind `b`, 0..1 */
const cover = (a: Box, b: Box) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w <= 0 || h <= 0 ? 0 : w * h / Math.max(1e-4, (a[2] - a[0]) * (a[3] - a[1])); };
const HIM: Size = { r: .4, lo: 0, hi: 1.9 }, WHO: Size = { r: .28, lo: 0, hi: 1.75 };

/** `air`: how high its lowest part should hang over the ground (undefined: it stands); `stir`: how far it moves about its place;
 *  `beside`: how far from him it may stand before it counts against the place (a picture of the two together);
 *  `wall`: what it costs to hang where nobody can walk; `keep`: what is read or used in the picture, and stays uncovered */
export function placeInView(A: PlaceAsk, s: Size, o: { air?: number; stir?: number; beside?: number; wall?: number; keep?: Box[] } = {}): Spot {
  const L = A.lens, z = A.zip, dx = z.x - L.position.x, dz = z.z - L.position.z, dl = Math.hypot(dx, dz) || 1; L.getWorldDirection(v);
  // (along the lens's own look: he may stand to one side of the picture)
  const fl = Math.hypot(v.x, v.z), fx = fl > .1 ? v.x / fl : dx / dl, fz = fl > .1 ? v.z / fl : dz / dl, stir = o.stir ?? 0, r = s.r + stir;
  const him = boxIn(L, z.x, z.y, z.z, HIM), dZip = dx * fx + dz * fz, near = Math.max(1.7, s.r + 1.1), [bx0, bx1, bz0, bz1] = A.bounds;
  const folk = A.folk.map(p => ({ p, b: boxIn(L, p.x, p.y, p.z, WHO), d: (p.x - L.position.x) * fx + (p.z - L.position.z) * fz }));
  const grow: Size = { r, lo: s.lo - stir * .15, hi: s.hi + stir * .15 };
  // the canopy as it stands in the picture: a thing beyond it is hidden by it
  const leaves = A.canopy.map(t => ({ b: boxIn(L, t.at.x, t.at.y - t.r * .8, t.at.z, { r: t.r * .9, lo: 0, hi: t.r * 1.6 }), d: (t.at.x - L.position.x) * fx + (t.at.z - L.position.z) * fz })).filter(t => t.b && t.b[2] > 0 && t.b[0] < 1 && t.b[3] > 0);
  let best: Spot = { x: z.x + fx * near, y: A.ground, z: z.z + fz * near, bad: 1e9 };
  for (let k = 0; k < 13; k++) for (let i = 0; i < 13; i++) {
    const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .2, rho = near + k * (k < 5 ? .7 : 1.3) - (k >= 5 ? 3 : 0), c = Math.cos(a), sn = Math.sin(a);
    const x = z.x + (fx * c - fz * sn) * rho, q = z.z + (fz * c + fx * sn) * rho, d = (x - L.position.x) * fx + (q - L.position.z) * fz;
    let bad = k * .22 + Math.abs(a) * .35 + Math.max(0, rho - (o.beside ?? 99)) * 4;
    if (x < bx0 || x > bx1 || q < bz0 || q > bz1) continue;
    let y = A.ground, b = null as Box | null;
    if (o.air === undefined) { if (!A.walkable(x, q)) continue; for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!A.walkable(x + e * Math.min(r, 1.6), q + f * Math.min(r, 1.6))) bad += .5; b = boxIn(L, x, y, q, grow); }
    else {
      if (!A.walkable(x, q)) bad += o.wall ?? .3;
      // as high as asked, or lower until its top is in the picture (never down among heads)
      for (let h = o.air; ; h -= .3) { y = A.ground + h - s.lo; b = boxIn(L, x, y, q, grow); if (!b || b[1] >= .05 || h - .3 < Math.min(1.2, o.air)) break; }
    }
    if (!b) continue;
    bad += Math.max(0, .03 - b[0]) * 30 + Math.max(0, b[2] - .97) * 30 + Math.max(0, .045 - b[1]) * 40 + Math.max(0, b[3] - .98) * 8;
    if (him) bad += over(b, him) * (d < dZip ? 9 : 4);
    for (const t of A.taken) bad += over(b, t) * 1.6;
    for (const t of o.keep ?? []) bad += over(b, t) * 5;
    for (const f of folk) { if (o.air === undefined && Math.hypot(f.p.x - x, f.p.z - q) < s.r + .45) bad += 4; if (f.b && f.d > d) bad += over(b, f.b) * 1.2; }
    if (o.air === undefined) for (const t of A.stands) { const gap = s.r + t.r + .15 - Math.hypot(t.x - x, t.z - q); if (gap > 0) bad += 2 + gap * 2; }
    for (const t of A.canopy) { const cy = Math.max(y + s.lo, Math.min(y + s.hi, t.at.y)); if (Math.hypot(t.at.x - x, t.at.y - cy, t.at.z - q) < t.r + r) bad += 12; }
    let hid = 0; for (const t of leaves) if (t.d < d) hid = Math.max(hid, cover(b, t.b!)); bad += hid * 8;
    if (bad < best.bad) best = { x, y, z: q, bad };
  }
  return best;
}
/** how much of the thing is out of the picture at a place (0: whole) */
export function outOf(lens: T.PerspectiveCamera, p: { x: number; y: number; z: number }, s: Size) { const b = boxIn(lens, p.x, p.y, p.z, s); return b ? Math.max(0, -b[0]) + Math.max(0, b[2] - 1) + Math.max(0, -b[1]) + Math.max(0, b[3] - 1.02) : 1; }
/** (task LN1, GI1-D1) is this thing in the way of the player's own view: nearer the lens than he is, and over him or large in the picture? */
export function inTheWay(lens: T.PerspectiveCamera, zip: T.Vector3, p: { x: number; y: number; z: number }, s: Size, most = .05): boolean {
  lens.getWorldDirection(v); const c = lens.position, y = p.y + (s.lo + s.hi) / 2, d = (p.x - c.x) * v.x + (y - c.y) * v.y + (p.z - c.z) * v.z, dz = (zip.x - c.x) * v.x + (zip.y + 1 - c.y) * v.y + (zip.z - c.z) * v.z;
  if (d > dz - .15 || d < -.2) return false;
  // (beside the lens or right at it there is no box to measure: near enough to touch it is in the way)
  if (d < .5) return Math.hypot(p.x - c.x, y - c.y, p.z - c.z) < Math.max(s.r, (s.hi - s.lo) / 2) + .5;
  const b = boxIn(lens, p.x, p.y, p.z, s), h = boxIn(lens, zip.x, zip.y, zip.z, HIM); if (!b) return false;
  const w = Math.min(1, b[2]) - Math.max(0, b[0]), k = Math.min(1, b[3]) - Math.max(0, b[1]); if (w <= 0 || k <= 0) return false;
  return w * k > most || (!!h && over(b, h) > .02);
}
