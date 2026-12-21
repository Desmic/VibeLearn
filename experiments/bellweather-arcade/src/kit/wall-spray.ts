import * as T from 'three';
import { buildMist } from './water';
import type { LakeWall } from './lake-wall';

// Spray at a lake wall's foot (task WT1): where the great sheet of water rises out of the lake, a band of white mist billows
// up along the waterline and catches a rainbow when the sun is behind the viewer. Built on the game's own mist (kit/water.ts
// buildMist and puff: soft drops that rise and thin, lit from the sun's side, the rainbow in every drop), as a mist of its
// own (it does not take the falls' billows), puffed at intervals along the foot. Static after build: one draw, no per-frame
// work but its view size. Game-agnostic: the game says where along the wall, how often and how big (WallSprayOpts).
// (three.quarks was looked at for this and not used: its package needs `quarks.core`, a second package not on disk.)

export interface WallSprayOpts {
  /** the level of the water the wall rises out of (world y): the spray stands where the sheet crosses it */
  waterY: number;
  /** metres along the wall from its middle: from, to, and a puff every `every` m */
  from: number; to: number; every: number;
  /** how far in front of the sheet (toward the viewer, m) the puffs stand */
  front?: number;
  /** each puff: its radius (m), its drops, the drops' size and how high they rise (water.ts puff) */
  radius: number; drops: number; size: number; rise: number;
  /** the mist's strength and its rainbow (water.ts buildMist) */
  strength?: number; bow?: number;
}

/** add-ons a game hangs on every lake wall as it is built (kit/lake-wall.ts runs them, one hook) */
export const lakeWallAddOns: ((wall: LakeWall) => void)[] = [];
export function runLakeWallAddOns(wall: LakeWall) { for (const f of lakeWallAddOns) f(wall); }

export function buildWallSpray(wall: LakeWall, o: WallSprayOpts) {
  const W = wall.opts, n = Math.max(1, Math.floor((o.to - o.from) / o.every) + 1);
  const mist = buildMist(wall.root, { max: n * o.drops, strength: o.strength ?? .32, bow: o.bow ?? 1, falls: false });
  mist.points.name = 'lake-wall-spray';
  // where the bend crosses the water: foot.y + R (1 - cos th) = waterY
  const th = Math.acos(Math.min(1, Math.max(-1, 1 - (o.waterY - W.foot[1]) / W.radius))), v = th / W.sweep;
  const toward = new T.Vector3(W.toward[0], 0, W.toward[1]).normalize(), p = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const m = o.from + i * o.every + (Math.random() - .5) * o.every * .5;
    wall.at(.5 + m / W.width, v, 0, p).addScaledVector(toward, -(o.front ?? 0)); p.y = o.waterY;
    mist.puff(p, o.radius * (.7 + Math.random() * .6), o.drops, o.size, o.rise);
  }
  // its view size each draw (the game's own mist is told in the main loop; this one tells itself)
  const size = new T.Vector2(), before = mist.points.onBeforeRender;
  mist.points.onBeforeRender = (r, s, cam, g, mat, grp) => { r.getDrawingBufferSize(size); mist.view(size.y, (cam as T.PerspectiveCamera).fov ?? 50, size.x); before.call(mist.points, r, s, cam, g, mat, grp); };
  return mist;
}
