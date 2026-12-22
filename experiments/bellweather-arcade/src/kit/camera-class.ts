// What the follow camera does about a solid, by its height and size alone (task K3; no names). A third-person camera in a
// good game never comes in for a planter or a sign: it looks over low things (and they thin out on the line to the hero
// when they would hide him), it passes under arches and beams, and it only comes in for real walls.
//   low:   a run of solid whose top is under the camera's sight line: the camera ignores it (its rays pass over it; a lens
//          that would sit inside one rises out of it). A piece that is low as a whole and stands above the knee (a sign,
//          a poster board) thins out on the line to the hero; a low run that is part of something taller (a building's
//          plinth) is ignored only up to the knee, since it cannot thin out.
//   over:  a run with headroom under it (an arch's top, a beam, a canopy): the camera ducks under it, its lens dropping
//          so the line from the hero to it passes beneath, instead of being pinned against its underside.
//   solid: everything else (walls, pillars, buildings): the camera comes in for it, as before.
//   thin:  a piece that already thins out on the line to the hero (posts, trunks, a frame: their material dithers there)
//          does not hold the camera either (only its overhead runs are ducked under): the lens passes it as it fades.
// Heights are metres above the ground the hero stands on.

export const CAMERA_CLASS = {
  /** a run whose top is at most this high is low (the lens rests ~2.5 m up; the line to his head starts at 1.5 m) */
  lowTop: 2.0,
  /** a run with at least this much clear space under it is overhead (he stands ~1.7 m) */
  overClear: 2.1,
  /** a stand-in box no wider than this is a post or a trunk: it thins out on the line to him (the drawn thing decides) */
  slender: .7,
  /** low runs of a piece that is not low as a whole are ignored only up to here (they cannot thin out) */
  knee: 1.2,
  /** the floor: cells up to this high stay solid whatever they belong to (the lens never goes into the ground) */
  floor: .4,
  /** the camera's line passes this far under an overhead thing */
  duckMargin: .3,
  /** a lens inside a low thing rises this far over its top */
  liftMargin: .15,
};
export type CameraClassOpts = typeof CAMERA_CLASS;

export const EMPTY = 0, LOW = 1, OVER = 2, SOLID = 3;
export type CameraClass = typeof EMPTY | typeof LOW | typeof OVER | typeof SOLID;

/** the class of a vertical run of a piece's surface (bottom..top, metres above the ground); `wholeLow`: the piece's top
 *  is low as a whole (it can thin out) */
export function runClass(bottom: number, top: number, wholeLow: boolean, o: CameraClassOpts = CAMERA_CLASS, fades = false): CameraClass {
  if (bottom >= o.overClear) return OVER;
  if (fades) return EMPTY;
  if (top <= o.lowTop && (wholeLow || top <= o.knee)) return LOW;
  return SOLID;
}

/** the class of a piece the camera knows only by its box (an invisible proxy): low as a whole, overhead, slender (a post,
 *  a trunk: nothing; the drawn thing thins out), or solid. `width`: the box's wider side across the ground */
export function boxClass(minY: number, maxY: number, o: CameraClassOpts = CAMERA_CLASS, width = Infinity): CameraClass {
  if (minY >= o.overClear) return OVER;
  if (width <= o.slender) return EMPTY;
  if (maxY <= o.lowTop) return LOW;
  return SOLID;
}

/** a piece that is low as a whole and stands above the knee: it would hide the hero from a lens that looks over it, so
 *  it thins out on the line to him */
export const thinsOut = (maxY: number, o: CameraClassOpts = CAMERA_CLASS) => maxY <= o.lowTop && maxY > o.knee;

/** the height the lens may have so that the line from `fromY` to it, `along` (0..1) of the way out, passes `margin`
 *  under an overhead thing whose underside is at `bottom`; Infinity when the line already passes under */
export function duckHeight(fromY: number, lensY: number, along: number, bottom: number, margin = CAMERA_CLASS.duckMargin): number {
  const lineY = fromY + (lensY - fromY) * along, room = bottom - margin;
  if (lineY <= room || along <= 1e-3) return Infinity;
  return Math.max(fromY, fromY + (room - fromY) / along);
}

/** a duck (metres the lens drops): at once when more is needed, back slowly (rate per second) when less; `into` (task CM1): the rate when more is
 *  needed, for a caller that has seen it coming */
export function easeDuck(was: number, want: number, dt: number, back = 2.5, into = Infinity): number {
  if (dt >= .5 || (want >= was && into === Infinity)) return want;
  if (want >= was) return was + (want - was) * (1 - Math.exp(-dt * into));
  return was + (want - was) * (1 - Math.exp(-dt * back));
}
