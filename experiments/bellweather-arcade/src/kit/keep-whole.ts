// (task ZP1, G-WORDS-4; the whole file, moved here from src/hand-signs.ts, where task SB3 made it) A mark drawn in the world, kept whole in the picture.
import * as T from 'three';
const v = new T.Vector3();
/** moves `at` (and returns it) so that a mark `hw` by `hh` px (half its size) round it lies whole inside a picture of W by H px, at the depth it had */
export function keepWhole(cam: T.Camera, at: T.Vector3, hw: number, hh: number, W: number, H: number, edge = 8): T.Vector3 {
  const q = v.copy(at).project(cam); if (q.z >= 1) return at; const x = (q.x * .5 + .5) * W, y = (.5 - q.y * .5) * H, x1 = T.MathUtils.clamp(x, hw + edge, W - hw - edge), y1 = T.MathUtils.clamp(y, hh + edge, H - hh - edge);
  return x1 === x && y1 === y ? at : at.set(x1 / W * 2 - 1, 1 - y1 / H * 2, q.z).unproject(cam);
}
