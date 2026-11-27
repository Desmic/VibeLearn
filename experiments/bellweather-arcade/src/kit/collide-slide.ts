// Collide and slide (task K2; blind testers: "hedges / bumping into things"). A push into a solid keeps the part of the
// push that runs along its surface, the way third-person games move a capsule: a glancing push along a hedge or a rail
// goes on at nearly full speed, a push square into a wall stops. Small round things (a post, a lamp, a planter's rim)
// are generous: even a push straight at one rolls the walker round it, to the side they were already leaning, at no
// less than `roll` of their speed, so a thumb never stops dead on a prop it meant to pass.
// Pure: the game says what is solid (`contact`: the outward normal of what a spot presses into) and what is free.

export interface Contact { nx: number; nz: number; depth: number; /** radius of a round solid; 0 for a wall */ r: number }
export interface SlideSpec2 {
  /** round solids up to this radius (m) count as small props */
  small: number;
  /** a push into a small prop keeps at least this share of its speed, going round it */
  roll: number;
  /** below this share of the push left along the surface, a push into a small prop is "head-on" and rolls */
  headOn: number;
}
export const COLLIDE_SLIDE: SlideSpec2 = { small: .7, roll: .7, headOn: .55 };

/**
 * One blocked step of (dx, dz) (unit) by `step` metres from (x, z): where the walker ends up sliding, or null when no
 * slide works (the caller's older fallbacks then try). side: the side (+1/-1) the last roll went (kept: no jitter).
 */
export function slideAlong(x: number, z: number, dx: number, dz: number, step: number, contact: (x: number, z: number) => Contact | null, free: (x: number, z: number) => boolean, side: number, spec: SlideSpec2 = COLLIDE_SLIDE): { x: number; z: number; side: number; roll: boolean } | null {
  const c = contact(x + dx * step, z + dz * step);
  if (!c) return null;
  const vn = Math.min(0, dx * c.nx + dz * c.nz);   // (>= 0: grazing a curve it isn't pressing into: on along the push, eased out)
  let tx = dx - vn * c.nx, tz = dz - vn * c.nz, tl = Math.hypot(tx, tz), roll = false;
  if (c.r > 0 && c.r <= spec.small && tl < spec.headOn) {
    // round a small prop: along its tangent, to the side the push leans (or the last side when dead on)
    const px = -c.nz, pz = c.nx, lean = tx * px + tz * pz, sd = Math.abs(lean) > .05 ? Math.sign(lean) : side;
    const k = Math.max(tl, spec.roll); tx = px * sd * k; tz = pz * sd * k; tl = k; side = sd; roll = true;
  }
  if (tl < .05) return null;
  // along the surface, nudged out of it by what the step would sink in
  for (const f of [1, .5]) {
    const out = Math.min(c.depth + .005, step), nxp = x + tx * step * f + c.nx * out, nzp = z + tz * step * f + c.nz * out;
    if (free(nxp, nzp)) return { x: nxp, z: nzp, side: Math.sign(tx * -c.nz + tz * c.nx) || side, roll };
    const ax = x + tx * step * f, az = z + tz * step * f;
    if (free(ax, az)) return { x: ax, z: az, side: Math.sign(tx * -c.nz + tz * c.nx) || side, roll };
  }
  return null;
}
