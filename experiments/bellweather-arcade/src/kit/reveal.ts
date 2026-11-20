// An earned reveal (design 13 Nov, FEEL-AND-OPENING-DESIGN 5.1; task H1): a place where one step through a frame (an
// arch, a gap) opens onto the world's far depths. Composition is placement (the far landmarks, the sky objects); the
// game adds at most a brief, gentle ease of the player's own camera toward the view the first time it is crossed the
// right way, which any look input cancels, and one soft chime. No cutscene, no caption. Reusable: a world lists its
// reveals as data.

export interface RevealSpec {
  id: string;
  /** the frame's middle on the ground (x, z), the way through it (unit-ish x, z: the side the view opens to) and its
   *  half width (metres, along the frame) */
  at: [number, number]; dir: [number, number]; halfWidth: number;
  /** story beats it may happen in (the first crossing in one of them counts; once per run) */
  beats: string[];
  /** the point the view is composed around (x, z): the camera eases its yaw toward it */
  look: [number, number];
  /** seconds of the ease, and how fast it closes the angle (per second) */
  secs: number; rate: number;
  /** what the view shows that may not have been drawn yet (object names), compiled ahead (kit/warm.ts) on entering any
   *  beat of `warmIn` or of `beats`, once (task J: 24 programs compiled on the first sight through the garden arch) */
  warm?: string[]; warmIn?: string[];
}

/** should entering beat `b` warm what this reveal shows? (the beat before it, or the reveal's own when play starts there) */
export const warmsIn = (r: RevealSpec, b: string) => !!r.warm?.length && [...(r.warmIn ?? []), ...r.beats].includes(b);

/** which side of the frame a point is on (positive: the side the view opens to) */
export const revealSide = (r: RevealSpec, x: number, z: number) => (x - r.at[0]) * r.dir[0] + (z - r.at[1]) * r.dir[1];
/** a crossing: from behind the frame to in front of it, within its width */
export function crossed(r: RevealSpec, from: { x: number; z: number }, to: { x: number; z: number }) {
  const a = revealSide(r, from.x, from.z), b = revealSide(r, to.x, to.z);
  if (!(a < 0 && b >= 0)) return false;
  const along = Math.abs((to.x - r.at[0]) * -r.dir[1] + (to.z - r.at[1]) * r.dir[0]);
  return along <= r.halfWidth;
}
/** the camera yaw that looks from (x, z) toward the reveal's point (the game's convention: it looks along -sin, -cos) */
export const revealYaw = (r: RevealSpec, x: number, z: number) => Math.atan2(-(r.look[0] - x), -(r.look[1] - z));
