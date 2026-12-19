import * as T from 'three';
import { buildHalfGarden, type HalfGarden } from './kit/half-garden';
import { COURT_GARDEN } from './worlds/first-words-court-garden';
import { clearSight } from './canopy';
import { cameraSolids } from './facade';

// The town court's half garden (task GC1): the kit builds it from the world's data; here it joins the scene, the follow
// camera's solids, the walk's blockers (the beds and the bench) and the lens fade. `garden=0` leaves the court as it was.
export function buildCourtGarden(scene: T.Scene, o: { low: boolean; box: (minX: number, maxX: number, minZ: number, maxZ: number) => void }): HalfGarden {
  const g = buildHalfGarden({ ...COURT_GARDEN, low: o.low });
  for (const m of g.fadeable) clearSight(m, 'dither');
  for (const s of g.cameraSolids) cameraSolids.push(s);
  for (const [a, b, c, d] of g.footprints) o.box(a, b, c, d);
  scene.add(g.group);
  return g;
}
