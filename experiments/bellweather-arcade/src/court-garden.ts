import { buildCourtBed } from './city/court-bed'; import { buildWaterSteps } from './city/water-steps'; import { COURT_WATER_STEPS } from './worlds/first-words-court-bed';   // (task ST1)
import * as T from 'three';
import { buildHalfGarden, type HalfGarden } from './kit/half-garden';
import { COURT_GARDEN } from './worlds/first-words-court-garden';
import { clearSight } from './canopy';
import { addSolidCircle, cameraSolids } from './facade';   // (task ST1: addSolidCircle)
import { quality } from './quality';
import { lakeWallAddOns, buildWallSpray } from './kit/wall-spray';
import { WALL_SPRAY } from './worlds/first-words-water';

// (task WT1) the spray at the wall of water's foot, hung on the wall as it is built (`spray=0`: none)
// (the same spray drawn cheaper below High: fewer drops per puff)
if (new URLSearchParams(location.search).get('spray') !== '0') lakeWallAddOns.push(w => {
  const k = { high: 1, medium: .75, low: .5 }[quality().tier] ?? 1; buildWallSpray(w, { ...WALL_SPRAY, drops: Math.round(WALL_SPRAY.drops * k), droplets: WALL_SPRAY.droplets && { ...WALL_SPRAY.droplets, perMetre: WALL_SPRAY.droplets.perMetre * k } }); });

// The town court's half garden (task GC1): the kit builds it from the world's data; here it joins the scene, the follow
// camera's solids, the walk's blockers (the beds and the bench) and the lens fade. `garden=0` leaves the court as it was.
// (task WT1) the channel's water is the styled water at the game's tier (`water=old`: as before WT1); what wades through it
// (Zip, made things) leaves ripples.
/** (task ST1: and the round bed, planted) */
export function buildCourtGarden(scene: T.Scene, o: { low: boolean; box: (minX: number, maxX: number, minZ: number, maxZ: number) => void }): HalfGarden {
  const oldWater = new URLSearchParams(location.search).get('water') === 'old';
  const g = buildHalfGarden({ ...COURT_GARDEN, low: o.low, waterTier: quality().tier, oldWater });
  for (const m of g.fadeable) clearSight(m, 'dither');
  for (const m of g.passUnder) clearSight(m, 'dither', { near: [2.2, 2.6] });   // (task CM2, SM1-D2, D1222-13) a trunk of the arch 1.6 m from the lens, beside it, filled the picture's right sixth: it is gone sooner than a wall
  for (const s of g.cameraSolids) cameraSolids.push(s);
  for (const [a, b, c, d] of g.footprints) o.box(a, b, c, d);
  scene.add(g.group);
  const bed = buildCourtBed(scene, addSolidCircle); (window as any).__vlBed = bed; const steps = COURT_GARDEN.stream ? buildWaterSteps(scene, { ...COURT_WATER_STEPS, line: COURT_GARDEN.stream.path }) : null; (window as any).__vlSteps = steps; { const was = g.tick.bind(g); g.tick = (dt, screen) => { was(dt, screen); if (dt > 0) { bed.tick(dt); steps?.tick(dt); } }; }   // (task ST1)
  if (!g.waters.length) return g;
  const feelers = waterFeelers(scene), p = new T.Vector3(), tick = g.tick.bind(g);
  g.tick = (dt, screen) => { tick(dt, screen); if (dt > 0) for (const f of feelers(dt)) { f.getWorldPosition(p); for (const w of g.waters) w.feel(f, p, dt); } };
  return g;
}

/** (task WT1) what can wade through the court's water: Zip and the things the player makes (looked up now and then, by name) */
export function waterFeelers(scene: T.Scene) {
  let zip: T.Object3D | null = null, groups: T.Object3D[] = [], wait = 0;
  const list: T.Object3D[] = [];
  return (dt: number) => {
    wait -= dt;
    if (wait <= 0) { wait = 3; if (!zip) zip = scene.getObjectByName('Zip') ?? null; groups = scene.children.filter(c => c.name === 'made-things' || c.name === 'dream-made'); }
    list.length = 0; if (zip) list.push(zip);
    for (const gr of groups) if (gr.visible) for (const c of gr.children) if (c.visible) list.push(c);
    return list;
  };
}
