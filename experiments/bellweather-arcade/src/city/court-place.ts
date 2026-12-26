import * as T from 'three';
import { onArrivals } from '../kit/program-gate';   // (task LD1)
import { buildLakeWall, type LakeWall } from '../kit/lake-wall';
import { loaderFor } from '../kit/kit';
import { again } from '../kit/again';   // (task WL1)
import { cameraSolids } from '../facade';
import { buildHighPlace } from './high-place';   // (task HP1)
import { bellSound } from './living-sounds';   // (task SD1, HP1)
import { clearSight } from '../canopy';   // (task CM1)
import { buildPaintedTree, massMarks } from '../kit/painted-foliage';   // (task PT1)
import { GREAT_TREE, GREAT_TREE_LANDS, PF_DETAIL } from '../worlds/first-words-foliage';   // (task PT1)
import { quality } from '../quality';   // (task PT1)
import { paintBeds, reshadeTree, leafCards, buildShore, warmRock, buildLake, buildRail, buildLakeLife, restyle, restyleFoliage, vine, bench, buildCourtBody, restyleVeil, OA_PAVE_T } from './court-paint';
import { buildFarShore, landIntoAir } from './far-shore';   // (task FR1)
import { FAR_SHORE } from '../worlds/first-words-far-shore';   // (task FR1)
import { lakeWallAddOns } from '../kit/wall-spray';   // (task FR1)
import { waterLight } from '../kit/water';   // (task FR1)
const OLD_SHORE = new URLSearchParams(location.search).get('shore') === 'old';   // (task FR1) ?shore=old: the tiles and the town as they were
if (!OLD_SHORE) lakeWallAddOns.push(w => { landIntoAir(w, FAR_SHORE); });   // (task FR1)
import { buildGateIsle, buildArcade, restyleDoor, airLights, bedShadows, varyHall, hangingRock, repaintFlightSchool, courtLightPath, hideLooseBanners, hideRedPath /* (task LN1) */ } from './way-dress';
import { buildTownGate, whenTownGateStands } from './town-shapes';   // (task TN1)
import { buildGateIsle as buildNewGateIsle } from './gate-isle';   // (task OR1)
import { gateIsleIsNew } from '../worlds/first-words-gate-isle';   // (task OR1)
import { PLAY_PROBLEMS } from '../worlds/first-words-play';
import {
  OA_GATE_LOOK, OA_GATE_PLACE, OA_GATE_BODY, OA_HALL_VARY, OA_ISLE_BODY, OA_FLIGHT_LOOK, OA_LIGHT_PATH, OA_FAR, OA_WALL, OA_WALL_HAZE, OA_ISLE_ROCK, OA_PALETTE, OA_SHRUB_SPOTS, OA_RETIRE, OA_PLACE, OA_GALLERY, OA_GALLERY_PEOPLE, OA_BEDS, OA_BED_SOIL /* (task ST1) */, OA_BED_FLOWERS, OA_BED_LOOK, OA_TREE_BELLS,
  type PlaceKind, type CityTier,
} from '../worlds/first-words-city';

// The opening area remade around the wall of water (task OA1; paintings 39 and 34). Data: worlds/first-words-city.ts (OA_*).
//  - the wall of water (kit/lake-wall.ts) is in the level always, film or no film: `window.__vlLakeWall` (the film's board 2
//    uses this same wall);
//  - the court's old buildings retire: the atelier pair hidden, the arch, its roof, the reliefs and the trees between the court
//    and the water cut out of the court's merged meshes (OA_RETIRE), the camera's invisible solids there removed; every
//    collider and every mark stays;
//  - in their place painting 39's things: low folded-stone beds with flowers over the old footprints (OA_BEDS), the great red
//    tree with bells in its canopy, the kite-maker's stall, the nest wall beyond the west wall (OA_PLACE, the Meshy pieces);
//  - the town beyond in three depths: winged halls and folded-shell houses on the upper rock and the lower town's steps, warm
//    light in their galleries and tiny people walking them; isles hanging in the sky.
// Each frame: tick(dt) (the wall's water, riders and light; the galleries' people and lamps).

type V3 = [number, number, number];
import { buildGroundPaint } from './ground-paint'; import { COURT_GROUND } from '../worlds/first-words-ground';   // (task GP1)
const W = window as unknown as Record<string, any>;
const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

/** triangles wholly inside a box (world space) dropped from a mesh's index (its geometry copied first: nothing shared is touched) */
function cutMesh(m: T.Mesh, all: typeof OA_RETIRE.cut): number {
  // a box with a colour cuts only meshes of that colour (the arch's feet, not the paving round them)
  const mc = ((m.material as T.MeshLambertMaterial)?.color?.getHexString?.() ?? '');
  const boxes = all.filter(b => !b.color || b.color === mc); if (!boxes.length) return 0;
  const g = m.geometry as T.BufferGeometry, pos = g.attributes.position as T.BufferAttribute | undefined; if (!pos) return 0;
  m.updateMatrixWorld(true);
  // an instanced mesh (a tree's leaf cards) goes whole when its middle is in a box
  if ((m as T.InstancedMesh).isInstancedMesh) { const c = new T.Box3().setFromObject(m).getCenter(new T.Vector3());
    if (boxes.some(b => c.x > b.x[0] && c.x < b.x[1] && c.y > b.y[0] && c.y < b.y[1] && c.z > b.z[0] && c.z < b.z[1])) { m.visible = false; return 1; } return 0; }
  const wb = new T.Box3().setFromObject(m); if (!boxes.some(b => wb.max.x > b.x[0] && wb.min.x < b.x[1] && wb.max.y > b.y[0] && wb.min.y < b.y[1] && wb.max.z > b.z[0] && wb.min.z < b.z[1])) return 0;
  const n = pos.count, inside = new Uint8Array(n), v = new T.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); for (const b of boxes) if (v.x > b.x[0] && v.x < b.x[1] && v.y > b.y[0] && v.y < b.y[1] && v.z > b.z[0] && v.z < b.z[1]) { inside[i] = 1; break; } }
  const idx = g.index ? Array.from(g.index.array as ArrayLike<number>) : Array.from({ length: n }, (_, i) => i);
  const keep: number[] = []; let cut = 0;
  for (let t = 0; t + 2 < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; if (inside[a] && inside[b] && inside[c]) { cut++; continue; } keep.push(a, b, c); }
  if (!cut) return 0;
  const g2 = g.clone(); g2.setIndex(keep); g2.clearGroups(); if (g.groups.length <= 1) g2.addGroup(0, keep.length, 0);
  m.geometry = g2;
  if (!keep.length) m.visible = false;
  return cut;
}

export interface CourtPlace { root: T.Group; wall: LakeWall; tick(dt: number): void; stats: Record<string, unknown> }

export function buildCourtPlace(scene: T.Scene, o: { tier: CityTier; dusk: () => number }): CourtPlace {
  const root = new T.Group(); root.name = 'court-place'; root.userData.city = true; scene.add(root);
  const stats: Record<string, unknown> = {};
  const low = o.tier === 'low';

  // ── the wall of water ──
  const wall: LakeWall = W.__vlLakeWall ?? buildLakeWall(scene, OA_WALL);
  W.__vlLakeWall = wall;
  const haze = new T.Color();
  let time = 0;
  // (third pass) the lake the wall rises out of, and the rail on the water side
  const lake = buildLake(wall, root);
  const lakeLife = low ? null : buildLakeLife(wall, root);
  stats.rail = buildRail(root);
  // (seventh pass) the court isle's body under the rim, seen from the way north; the play's dark veil redrawn as a covered passage
  const body = buildCourtBody(root);
  let veilLook = 0;
  // (eighth pass) the Gate isle as a place, the dark way's arcade round the play's dark box, the play's two doors (way-dress.ts)
  const gateIsle = gateIsleIsNew() ? buildNewGateIsle(root) : buildGateIsle(root); W.__vlGateIsle = gateIsle;   // (task OR1)
  const ground = buildGroundPaint(COURT_GROUND, o.tier); root.add(ground.group); W.__vlGround = ground;   // (task GP1) one painted surface in place of the old floor's layers
  let courtLights: { tick(t: number): void } | null = null, courtPath: { mesh: T.Mesh; tick(t: number): void } | null = null;
  const gateBody = buildCourtBody(root, OA_GATE_BODY, 'oa-gate-body');
  const darkBlock = PLAY_PROBLEMS.find(p => p.id === 'dark')?.block;
  // (task TN1) the town's gate over the way north; the old arcade stands only until the gate's stone is there, or if it never comes
  const arcade = darkBlock ? buildArcade(root, darkBlock) : null; const townGate = darkBlock ? buildTownGate(root, darkBlock, { low, stands: () => { if (arcade) arcade.group.visible = false; } }) : null; W.__vlTownGate = { gate: townGate, old: arcade };
  let veilMat: T.ShaderMaterial | null = null; const doorTicks: (() => void)[] = [];
  const tickWall = () => {
    const st = W.__vlMood?.state as { mid?: T.Color; horizon?: T.Color; sunColor?: T.Color; sunIntensity?: number } | undefined;
    if (st?.mid && st.horizon) haze.copy(st.mid).lerp(st.horizon, OA_WALL_HAZE.horizon);
    const light = st?.sunIntensity !== undefined ? st.sunIntensity / OA_WALL_HAZE.sun * ((st as { wallLight?: number }).wallLight ?? 1) : undefined;   // (task LT1) the wall can be quieter than the sun
    wall.tick(time, { sunColor: st?.sunColor, haze: st?.mid ? haze : undefined, light });
    lake.tick(time, light); lakeLife?.tick(time); body.tick(time); gateBody.tick(time); courtLights?.tick(time); OA_PAVE_T.value = time; courtPath?.tick(time);
    if ((veilLook++ % 30) === 0) {
      if (!stats.veil) scene.getObjectByName('play')?.traverse(x => { const me = x as T.Mesh;
        if (me.isMesh && (me.material as T.ShaderMaterial)?.uniforms?.uClear && (me.geometry as T.BoxGeometry).type === 'BoxGeometry' && restyleVeil(me)) { stats.veil = 1; veilMat = me.material as T.ShaderMaterial; } });
      for (const [name, kind] of [['warden-door', 'warden'], ['inward-door', 'inward']] as const) { const d = scene.getObjectByName(name);
        if (d && !d.userData.oaDoorTried) { d.userData.oaDoorTried = 1; const target = kind === 'inward' ? (d.children.find(c => (c as T.Group).isGroup) ?? d) : d;
          const t = restyleDoor(target, kind); if (t) { doorTicks.push(t); stats.doors = ((stats.doors as number) ?? 0) + 1; } } } }
    { const dark = veilMat ? 1 - (veilMat.uniforms.uClear.value as number) : 1; arcade?.tick(dark, time); townGate?.tick(dark, time); /* (task TN1) */ } for (const t of doorTicks) t();
  };

  // ── what retires ──
  const hidden = new Set<T.Object3D>();
  const retire = () => {
    let hid = 0, cut = 0, solids = 0;
    const roots: T.Object3D[] = [];
    for (const n of OA_RETIRE.roots) { if (n === '') { const r0 = scene.children.find(c => c.type === 'Group' && !c.name && c.children.length > 50); if (r0) roots.push(r0); } else scene.traverse(c => { if (c.name === n && !c.userData.city) roots.push(c); }); }
    scene.traverse(c => {
      const m = c as T.Mesh; if (!m.isMesh || hidden.has(m)) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      if (mats.some(mt => OA_RETIRE.hide.some(h => (mt?.name ?? '').startsWith(h)))) { m.visible = false; hidden.add(m); hid++; }
    });
    for (const r of roots) r.traverse(c => { const m = c as T.Mesh; if (m.isMesh && m.visible && !m.userData.oaCut) { const k = cutMesh(m, OA_RETIRE.cut); if (k) { cut += k; } m.userData.oaCut = true; } });
    // the camera's invisible solids in the retired boxes (the atelier's proxy, the merged pieces' boxes, the arch)
    const bb = new T.Box3(), c = new T.Vector3();
    for (let i = cameraSolids.length - 1; i >= 0; i--) {
      const s = cameraSolids[i]; bb.setFromObject(s); if (bb.isEmpty()) continue; bb.getCenter(c);
      const inBox = OA_RETIRE.cut.some(b => !b.color && c.x > b.x[0] && c.x < b.x[1] && c.y > b.y[0] && c.y < b.y[1] && c.z > b.z[0] && c.z < b.z[1]);
      const retired = hidden.has(s) || inBox;
      if (retired) { cameraSolids.splice(i, 1); solids++; }
    }
    if (solids) W.__arcade?.invalidateCameraGeometry?.();
    stats.retired = { hid: (stats.retired as any)?.hid + hid || hid, cut: ((stats.retired as any)?.cut ?? 0) + cut, solids: ((stats.retired as any)?.solids ?? 0) + solids };
  };
  // ── (fourth pass) the near palette: other files' things restyled after they load (court-paint.ts restyle; nothing moves) ──
  //  - the paving: the main court group's flat floor meshes (and the promenade's) that carry a map: stone to warm cream;
  //  - the banners: painted-promenade's BannerCloth and the 'banners' group: navy to teal, red to coral, marks to cream;
  //  - court-kit's kit_bellbrass material paler; its sign posts and canopy posts slimmer (scale across only); vines up the
  //    bell frame's two posts
  let greatTree = false;   // (task WL1) the great tree stands: until then the old one keeps its leaves (it was stripped first and stood bare)
  const styled = { paving: 0, banners: 0, brass: 0, slim: 0, vines: 0, shrubs: 0, oldLeaves: 0, hidden: 0, toy: 0, way: 0, gate: 0, lamps: 0, path: 0, flight: 0 };
  const bb2 = new T.Box3(), sz2 = new T.Vector3(), m4a = new T.Matrix4(), pa = new T.Vector3(), qa = new T.Quaternion(), sa = new T.Vector3();
  const restyleAll = () => {
    const r0 = scene.children.find(c => c.type === 'Group' && !c.name && c.children.length > 50);
    const promenade = scene.getObjectByName('painted-promenade');
    // (each tidy: a mesh's material can be swapped after it loads, so the flat test is kept and the material checked again)
    for (const g of [r0, promenade]) g?.traverse(c => { const m = c as T.Mesh; if (!m.isMesh || !m.visible) return;
      if (m.userData.oaPave === undefined) { bb2.setFromObject(m); bb2.getSize(sz2); const flat = bb2.min.y > -.8 && bb2.max.y < 1.3 && sz2.x * sz2.z > 4;
        m.userData.oaPave = flat ? [+bb2.min.y.toFixed(2), +bb2.max.y.toFixed(2), Math.round(sz2.x * sz2.z)] : false; }
      // (tenth pass) a floor drawn with several materials (its painted red path is one of them) has each restyled
      if (m.userData.oaPave) for (const mt of (Array.isArray(m.material) ? m.material : [m.material]) as T.MeshLambertMaterial[]) if (mt?.map && restyle(mt, 'paving')) styled.paving++; });
    scene.traverse(c => { const m = c as T.Mesh; if (!m.isMesh) return; const mt = m.material as T.MeshLambertMaterial; if (!mt || Array.isArray(m.material)) return;
      if ((m.name === 'BannerCloth' || m.parent?.name === 'banners') && mt.map && restyle(mt, 'banner')) styled.banners++;
      if (mt.name === 'kit_bellbrass' && restyle(mt, 'brass')) styled.brass++;
      const piece = /^kit:([a-z_]+):/.exec(m.name)?.[1];
      // slimmer across, each instance about its own foot (the posts stay where they stand)
      if (piece && OA_PALETTE.slimPieces.includes(piece) && !m.userData.oaSlim) { m.userData.oaSlim = true; const im = m as T.InstancedMesh;
        if (im.isInstancedMesh) { for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4a); m4a.decompose(pa, qa, sa); sa.x *= OA_PALETTE.slim; sa.z *= OA_PALETTE.slim; im.setMatrixAt(i, m4a.compose(pa, qa, sa)); }
          im.instanceMatrix.needsUpdate = true; } else { m.scale.x *= OA_PALETTE.slim; m.scale.z *= OA_PALETTE.slim; }
        styled.slim++; } });
    // the promenade's old shrubs (its only instanced icosahedra: leaf lobes and bloom balls) hidden; bushes of ours stand there
    promenade?.traverse(c => { const im = c as T.InstancedMesh; if (im.isInstancedMesh && im.visible && im.geometry.type === 'IcosahedronGeometry') { im.visible = false; styled.shrubs++; } });
    // the old court tree's leaf cards where the great tree stands (its spiky magenta and navy cards in the new canopy)
    const tp = OA_PLACE.find(p => p.kind === 'tree' && Math.hypot(p.at[0], p.at[2]) < 30);
    if (tp && greatTree) scene.traverse(c => { if (c.name !== 'leaf-cards' || !c.visible || root.getObjectById(c.id)) return; bb2.setFromObject(c); bb2.getCenter(sz2);
      if (Math.hypot(sz2.x - tp.at[0], sz2.z - tp.at[2]) < 9) { c.visible = false; styled.oldLeaves++; } });
    // (fifth pass) old toy-style things in view: hidden, or restyled to the place (OA_PALETTE.hide / banner / foliage*)
    for (const c of scene.children) c.traverse(o => {
      if (o.visible && (OA_PALETTE.hide.some(h => o.name.startsWith(h)) || ((o as T.LineSegments).isLineSegments && OA_PALETTE.hideLinesIn.includes(o.parent?.name ?? '')))) { o.visible = false; styled.hidden++; }
      // the garden's swallows: dark strokes against the bright wall; cream, like the paintings' birds over the water
      if (OA_PALETTE.birds.names.includes(o.name)) { const bm = (o as T.Mesh).material as T.MeshBasicMaterial; if (bm?.color && !bm.userData.oaBird) { bm.userData.oaBird = 1; bm.color.set(OA_PALETTE.birds.color); styled.toy++; } }
      const inBanner = OA_PALETTE.banner.includes(o.name), inFol = OA_PALETTE.foliageGroups.includes(o.name);
      if (inBanner || inFol) o.traverse(x => { const mm = (x as T.Mesh).material as T.MeshLambertMaterial; if (!(x as T.Mesh).isMesh || !mm || Array.isArray(mm)) return;
        if (inBanner && mm.map && restyle(mm, 'banner')) styled.toy++;
        if (inFol && restyleFoliage(mm)) styled.toy++; });
    });
    // the pinwheel kite on the west planter: a vertex-coloured mesh of the court's own group, found by where it stands
    r0?.traverse(o => { const me = o as T.Mesh; if (!me.isMesh || !me.visible || !(me.material as T.Material)?.vertexColors) return; bb2.setFromObject(me); bb2.getCenter(sz2);
      if (OA_PALETTE.hideAt.some(p => sz2.distanceTo(new T.Vector3(...p)) < .6)) { me.visible = false; styled.hidden++; } });
    // (seventh pass) the Gate isle in the court's language: the lawn paved, the old trees coral and cream, the face board hidden
    { const G = OA_GATE_LOOK, dr = scene.getObjectByName(G.dressing), gr = scene.getObjectByName(G.grey), fa = new T.Vector3(...G.faceAt);
      dr?.traverse(o => { const mm = (o as T.Mesh).material as T.MeshLambertMaterial; if (!(o as T.Mesh).isMesh || !mm || Array.isArray(mm)) return;
        if (G.lawn.includes(o.name) && restyle(mm, 'paving', G.lawnKeepSat)) styled.gate++;
        if (mm.name?.startsWith(G.leaves) && restyleFoliage(mm)) styled.gate++;
        if (o.visible && OA_GATE_PLACE.hideDressing.some(h => o.name.startsWith(h))) { o.visible = false; styled.gate++; } });
      // (eighth pass) the old hedges (boxes 8 m long) give way to beds on their footprint (their colliders stay)
      gr?.children.forEach(c => { const me = c as T.Mesh; if (me.isMesh && me.visible && (me.geometry as T.BoxGeometry).parameters?.width === 8 && (me.geometry as T.BoxGeometry).parameters?.depth === .6) { me.visible = false; styled.gate++; } });
      gr?.traverse(o => { if (!(o as T.Mesh).isMesh || !o.visible) return; let inArch = false; for (let q: T.Object3D | null = o; q; q = q.parent) if (q.name === G.arch) inArch = true;
        if (inArch) return; bb2.setFromObject(o); bb2.getCenter(sz2); if (sz2.distanceTo(fa) < G.faceR) { o.visible = false; styled.gate++; } }); }
    // (tenth pass) the court's runner strip (the old floor's narrow painted strip, red in its vertex colours) laid again as the Gate's
    // inlaid light path; found by its box (OA_LIGHT_PATH.runnerBox), hidden, its geometry reused
    if (!courtPath) { const B = OA_LIGHT_PATH.runnerBox; r0?.traverse(o => { const me = o as T.Mesh; if (courtPath || !me.isMesh || !me.visible || !(me.material as T.Material)?.vertexColors) return;
      bb2.setFromObject(me); if (Math.abs(bb2.min.x - B[0]) < .3 && Math.abs(bb2.min.z - B[1]) < .3 && Math.abs(bb2.max.x - B[2]) < .3 && Math.abs(bb2.max.z - B[3]) < .3 && bb2.max.y - bb2.min.y < .2) {
        courtPath = courtLightPath(me); root.add(courtPath.mesh); me.visible = false; styled.path++; } }); }
    ground.cover(r0); if (courtPath) courtPath.mesh.visible = false;   // (task GP1) (its light runs in the ground's sweep)
    // (tenth pass) the old floor is a stack of coplanar painted layers; the one that still showed the red path beside the strip (found by
    // hiding each in turn on the RTX: with it hidden the stone below shows) is hidden, by its tint (OA_LIGHT_PATH.redLayer)
    r0?.traverse(o => { const me = o as T.Mesh; if (!me.isMesh || !me.visible || Array.isArray(me.material)) return;
      const mc = (me.material as T.MeshLambertMaterial).color; if (mc && OA_LIGHT_PATH.redLayer.includes(mc.getHexString()) && me.userData.oaPave) { me.visible = false; styled.path++; } });
    styled.hidden += hideLooseBanners(scene) + hideRedPath(scene);   // (task LN1, AV4-P02)
    // (tenth pass) the flight school's red catchers and yellow glazing varied (it is not one of our halls: city/flight-school.ts)
    { const fs = scene.getObjectByName('Flight school'); if (fs) styled.flight = repaintFlightSchool(fs, OA_FLIGHT_LOOK) || styled.flight; }
    // (ninth pass) the court's lamp posts give way to lights held in the air at the same places; its painted red path to a band of
    // inlaid light (way-dress.ts airLights, runnerInlay)
    { const spots: [number, number, number][] = [], m4 = new T.Matrix4(), v = new T.Vector3(), I4 = new T.Matrix4();
      scene.traverse(o => { const im = o as T.InstancedMesh; if (!im.isInstancedMesh || !im.visible || !o.name.startsWith('kit:lamp:')) return; im.updateMatrixWorld(true);
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); if (m4.equals(I4) || Math.abs(m4.determinant()) < 1e-6) continue; v.setFromMatrixPosition(m4.premultiply(im.matrixWorld));
          if (!spots.some(s => Math.hypot(s[0] - v.x, s[2] - v.z) < .8)) spots.push([v.x, .13, v.z]); }
        im.visible = false; styled.lamps++; });
      if (spots.length && !courtLights) { courtLights = airLights(spots, root, 'oa-court-air'); stats.airLights = spots.map(s => s.map(x => +x.toFixed(1))); } }
    // (sixth pass) the old court group's far sky pieces (the ring of dark strokes over the lake)
    if (r0) for (const o of r0.children) if (o.visible && (o as T.Group).isGroup) { bb2.setFromObject(o); if (bb2.isEmpty()) continue; bb2.getCenter(sz2);
      if (sz2.y > OA_PALETTE.hideSky.y && Math.hypot(sz2.x, sz2.z) > OA_PALETTE.hideSky.dist) { o.visible = false; styled.hidden++; o.userData.oaSky = 1; } }
    // (sixth pass) the old trees left bare: an old tree (world.ts tree(): a group of bark tubes and 'leaf-cards') whose cards are
    // hidden or gone shows only its dark branches, which read as the ring of dark strokes over the lake; the whole tree goes
    r0?.traverse(o => { if (!(o as T.Group).isGroup || !o.visible || o === r0) return; const lc = o.children.find(c => c.name === 'leaf-cards');
      const bark = o.children.some(c => (c as T.Mesh).isMesh && c.name !== 'leaf-cards');
      if (lc && !lc.visible && bark) { o.visible = false; styled.hidden++; o.userData.oaBare = 1; } });
    // ...and the old court's loose bark meshes in the blossom-bark colour (child 187 at about (6,3,4): the strokes themselves)
    if (r0) for (const o of r0.children) { const mm = (o as T.Mesh).material as T.MeshLambertMaterial;
      if ((o as T.Mesh).isMesh && o.visible && mm?.color && !Array.isArray(mm) && OA_PALETTE.bareBark.includes(mm.color.getHexString())) { o.visible = false; styled.hidden++; o.userData.oaBare = 1; } }
    // (sixth pass) the way on from the court: the free isles under the path in warm rock; the old navy edge box recoloured
    scene.getObjectByName('city')?.traverse(o => { const sm = (o as T.Mesh).material as T.MeshStandardMaterial;
      if ((o as T.Mesh).isMesh && sm && !Array.isArray(sm) && OA_PALETTE.wayRock.includes(sm.name) && !sm.userData.oaRock) { warmRock(sm, OA_PALETTE.wayRockLook); sm.needsUpdate = true; styled.way++; } });
    r0?.traverse(o => { const mm = (o as T.Mesh).material as T.MeshLambertMaterial; const to = (o as T.Mesh).isMesh && mm?.color && !Array.isArray(mm) ? OA_PALETTE.recolor[mm.color.getHexString()] : undefined;
      if (to) { mm.color.set(to); styled.way++; } });
    r0?.traverse(o => { const mm = (o as T.Mesh).material as T.MeshLambertMaterial; if ((o as T.Mesh).isMesh && mm?.color && !Array.isArray(mm) && OA_PALETTE.foliageColors.includes(mm.color.getHexString()) && restyleFoliage(mm)) styled.toy++; });
    const frame = scene.getObjectByName('kit-bell-frame');
    if (frame && !frame.userData.oaVines) { frame.userData.oaVines = true; let k = 0; const bellVines = new T.Group(); bellVines.name = 'oa-bell-vines'; root.add(bellVines); whenTownGateStands(() => { bellVines.visible = false; });   // (task TN1)
      frame.updateMatrixWorld(true);
      frame.traverse(c => { const im = c as T.InstancedMesh; if (!/^kit:sign_post:/.test(c.name) || !im.isInstancedMesh || frame.userData.oaVines === 2) return; frame.userData.oaVines = 2;
        im.geometry.computeBoundingBox(); const gb = im.geometry.boundingBox!;
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4a); m4a.premultiply(im.matrixWorld); m4a.decompose(pa, qa, sa);
          const foot = new T.Vector3(0, gb.min.y, 0).applyMatrix4(m4a); vine(foot, (gb.max.y - gb.min.y) * sa.y, bellVines, 70 + k++); styled.vines++; } }); }
    stats.palette = { ...styled };
  };
  /** (task WL1, WL1-D1) the old tree the great one took the place of: its leaves were hidden and its bare trunk and boughs stood on, before the
   *  great tree, seen from the pool and behind the banners. They go, with the camera's solids of them, once the great tree stands */
  function fellOldTree() {
    const box = OA_RETIRE.oldTree, r0 = scene.children.find(c => c.type === 'Group' && !c.name && c.children.length > 50), at = new T.Vector3(); let cut = 0, solids = 0;
    r0?.traverse(c => { const m = c as T.Mesh; if (m.isMesh && m.visible) cut += cutMesh(m, [box]); });
    for (let i = cameraSolids.length - 1; i >= 0; i--) { const s = cameraSolids[i]; if (s.visible) continue; s.getWorldPosition(at); if (at.x > box.x[0] && at.x < box.x[1] && at.y > box.y[0] && at.y < box.y[1] && at.z > box.z[0] && at.z < box.z[1]) { cameraSolids.splice(i, 1); solids++; } }
    if (solids) W.__arcade?.invalidateCameraGeometry?.(); stats.oldTree = { cut, solids };
  }
  const tidy = () => { retire(); restyleAll(); };
  tidy();
  // (task LD1) again when something these rules are about arrives, once for all that came together, before it is drawn: what they paint
  // has its programs built as painted, held off the picture until then (kit/program-gate.ts). It ran on timers (five times in the first
  // 20 s, then every 30 s): each could repaint a thing already on screen, and the picture stopped while its new programs were built.
  const under = new Set(['painted-promenade', 'banners', 'half-garden', 'Flight school', OA_GATE_LOOK.dressing, OA_GATE_LOOK.grey, ...OA_RETIRE.roots.filter(Boolean)]);
  const byName = [...OA_PALETTE.hide, ...OA_PALETTE.birds.names, ...OA_PALETTE.banner, ...OA_PALETTE.foliageGroups, 'BannerCloth', 'leaf-cards', 'kit:lamp:', 'kit-bell-frame', ...OA_PALETTE.slimPieces.map(x => `kit:${x}:`)];
  const byMaterial = ['kit_bellbrass', ...OA_PALETTE.wayRock, ...OA_RETIRE.hide];
  const concerns = (o: T.Object3D) => {
    const old = scene.children.find(c => c.type === 'Group' && !c.name && c.children.length > 50);
    for (let q: T.Object3D | null = o; q; q = q.parent) { if (q === root) return false; if (q === old || under.has(q.name)) return true; }
    let yes = false; o.traverse(x => { if (yes) return; const m = (x as T.Mesh).material as T.Material | T.Material[] | undefined;
      yes = under.has(x.name) || (!!x.name && byName.some(n => x.name.startsWith(n))) || (!!m && (Array.isArray(m) ? m : [m]).some(y => !!y?.name && byMaterial.some(n => y.name.startsWith(n)))); });
    return yes;
  };
  const arrivals = (stats.repaints = { n: 0, ms: 0 }) as { n: number; ms: number };
  onArrivals(scene, came => {
    // (the play's doors and veil get their look from tickWall, which otherwise meets them in the first picture)
    if (!stats.veil || ((stats.doors as number) ?? 0) < 2) { veilLook = 0; tickWall(); }
    if (!came.some(concerns)) return; const t0 = performance.now(); tidy(); arrivals.n++; arrivals.ms = +(arrivals.ms + performance.now() - t0).toFixed(1);
  });

  // ── the beds: low folded-stone planters with flowers ──
  {
    const L = OA_BED_LOOK, r = rand(77);
    const stoneG: T.BufferGeometry[] = [];
    // a faceted planter: an octagonal ring of slanted planes (the folded stone), its top a little inset, soil inside
    const stone = new T.MeshStandardMaterial({ color: L.stone, roughness: .85, flatShading: true }); stone.name = 'oa-bed-stone';
    const soil = new T.MeshStandardMaterial({ color: L.soil, roughness: 1 }); soil.name = 'oa-bed-soil';
    const soilG: T.BufferGeometry[] = [];
    for (const b of OA_BEDS) {
      const w = b.x[1] - b.x[0], d = b.z[1] - b.z[0], cx = (b.x[0] + b.x[1]) / 2, cz = (b.z[0] + b.z[1]) / 2, h = b.h;
      const sh = new T.Shape(), ch = Math.min(.45, Math.min(w, d) * .2);
      sh.moveTo(-w / 2 + ch, -d / 2); sh.lineTo(w / 2 - ch, -d / 2); sh.lineTo(w / 2, -d / 2 + ch); sh.lineTo(w / 2, d / 2 - ch); sh.lineTo(w / 2 - ch, d / 2); sh.lineTo(-w / 2 + ch, d / 2); sh.lineTo(-w / 2, d / 2 - ch); sh.lineTo(-w / 2, -d / 2 + ch);
      const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: .06, bevelSize: .08, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(cx, .13, cz);
      stoneG.push(g);
      const sg = new T.PlaneGeometry(Math.max(.2, w - .3), Math.max(.2, d - .3)); sg.rotateX(-Math.PI / 2); sg.translate(cx, .13 + h + OA_BED_SOIL /* (task ST1) */, cz); soilG.push(sg);
    }
    const merge = (gs: T.BufferGeometry[]) => { const out = gs.map(g => g.index ? g.toNonIndexed() : g); const all = new T.BufferGeometry(); let n = 0; for (const g of out) n += g.attributes.position.count;
      const p = new Float32Array(n * 3), nr = new Float32Array(n * 3); let k = 0; for (const g of out) { if (!g.attributes.normal) g.computeVertexNormals(); p.set(g.attributes.position.array as Float32Array, k * 3); nr.set(g.attributes.normal.array as Float32Array, k * 3); k += g.attributes.position.count; }
      all.setAttribute('position', new T.BufferAttribute(p, 3)); all.setAttribute('normal', new T.BufferAttribute(nr, 3)); return all; };
    const sm = new T.Mesh(merge(stoneG), stone); sm.name = 'oa-beds'; sm.castShadow = sm.receiveShadow = true; root.add(sm);
    const so = new T.Mesh(merge(soilG), soil); so.name = 'oa-beds-soil'; so.receiveShadow = true; root.add(so);
    // (second pass) painted flower masses in place of the gem-and-cone flowers (court-paint.ts)
    stats.beds = paintBeds(OA_BEDS, OA_BED_FLOWERS, root); bedShadows(OA_BEDS, .13, root, 'oa-bed-shade');
    stats.shrubs = paintBeds([], OA_SHRUB_SPOTS, root);
    bench(root);
  }

  // (task HP1) the stone over the rail; its bell is heard by the ear (SD1's bellSound) and by the court's people (CT1's rang)
  const high = buildHighPlace(root, { him: () => W.__vlPlay?.rides?.rider ?? W.__vlLeap?.pose ?? null /* (task RD1, C-06) from a mount's back too */, onRing: (hard, at) => { bellSound(hard, at); W.__vlTown?.rang?.(); } }); W.__vlHigh = high;

  // ── the pieces ──
  const galleryK = { value: OA_GALLERY.day };
  const placeMat = (m: T.MeshStandardMaterial, kind: PlaceKind) => {
    m.roughness = .85; m.metalness = 0; m.side = T.DoubleSide; m.fog = true;
    if (kind === 'tree') return reshadeTree(m);
    if (kind === 'hall' || kind === 'shell' || kind === 'isle' || kind === 'stall') {
      // the warm lit glass of the galleries glows (warm, bright texels of the albedo), more at dusk
      const [wr, wg, wb] = OA_GALLERY.warm;
      m.onBeforeCompile = sh => {
        sh.uniforms.uGallery = galleryK;
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGallery;')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { vec3 a = diffuseColor.rgb; float warm = smoothstep(${wr.toFixed(2)}, ${(wr + .2).toFixed(2)}, a.r) * smoothstep(${wg.toFixed(2)}, ${(wg + .2).toFixed(2)}, a.g) * (1. - smoothstep(${wb.toFixed(2)}, ${(wb + .2).toFixed(2)}, a.b));
    totalEmissiveRadiance += a * warm * uGallery; }`);
      };
      m.customProgramCacheKey = () => 'oa-place-gallery';
      if (kind === 'stall') clearSight(m, 'dither', { near: [1.3, 3.2], side: [.35, 1.1] });   // (task CM1, AV4-N02) its awning filled the picture as the lens went under it
    }
    return m;
  };
  const files: Partial<Record<PlaceKind, { near: () => Promise<T.Object3D>; far: Promise<T.Object3D> }>> = {};
  const loadOne = (url: string, kind: PlaceKind) => again(() => loaderFor().loadAsync(url)).then(d => {   // (task WL1: asked again if it fails)
    d.scene.traverse(c => { const m = c as T.Mesh; if (m.isMesh) { m.material = placeMat(m.material as T.MeshStandardMaterial, kind); m.castShadow = false; m.receiveShadow = true; } }); return d.scene; });
  const nearOf: Partial<Record<PlaceKind, Promise<T.Object3D>>> = {};
  // the near copy only when a piece wants it (the isle ships only its far copy)
  const fileOf = (kind: PlaceKind) => files[kind] ??= { near: () => nearOf[kind] ??= loadOne(`/props/place/place-${kind}.glb`, kind), far: loadOne(`/props/place/place-${kind}-far.glb`, kind) };
  const sizeOf = again(() => fetch('/props/place/place.json').then(r => r.json())) /* (task WL1) */ as Promise<Record<string, { size: V3 }>>;
  const halls: { obj: T.Object3D; scale: number }[] = [];
  let treeFx: { tick(dt: number): void } | null = null;
  // (task WL1, ZN1-D5) every piece asked for at once: they came one after another, each waiting for the one before, so on a busy machine
  // the great tree and the isles were still missing long after the first picture; and one that fails no longer takes the rest with it
  const wantsNear = (p: typeof OA_PLACE[number]) => !low && ((p.lod ?? 0) > 0 || p.kind === 'nestwall' || p.kind === 'stall');
  for (const p of OA_PLACE) { const f = fileOf(p.kind); f.far.catch(() => undefined); if (wantsNear(p)) f.near().catch(() => undefined); }
  const minis: Promise<T.Object3D[]> = !OLD_SHORE ? Promise.resolve([]) : Promise.all((['shell', 'hall', 'tree'] as PlaceKind[]).map(k => loadOne(`/props/place/place-${k}-mini.glb`, k))); minis.catch(() => undefined);   // (task FR1)
  if (!OLD_SHORE) try { stats.shore = buildFarShore(wall, root, { data: FAR_SHORE, tier: o.tier, sun: waterLight.uSunDir }).stats as any; } catch (e) { console.warn('[city] far shore', e); }   // (task FR1)
  const missing = (what: string) => (e: unknown) => { console.warn('[oa1] did not load:', what, e); return null; };
  const ready = (async () => {
    const sizes = await sizeOf;
    // isles: instanced far copies (one draw), the rest as LOD objects
    const isleSpots = OA_PLACE.filter(p => p.kind === 'isle');
    if (isleSpots.length) {
      const far = await fileOf('isle').far.catch(missing('isles')) ?? new T.Group(); /* (task WL1) */ let src: T.Mesh | null = null; far.traverse(c => { if ((c as T.Mesh).isMesh && !src) src = c as T.Mesh; });
      if (src) {
        const sm = src as T.Mesh; sm.updateWorldMatrix(true, false); const g = sm.geometry.clone().applyMatrix4(sm.matrixWorld);
        // (their own colour held against the fog: high and far, the city's fog would grey them out)
        // (second pass) their painted rock lit by itself a little (from the court one sees their undersides) and hazed with
        // distance like the wall's far things, so the depths separate
        // (third pass) and their rock warm and pale: cream to rose in light, violet in shade (court-paint.ts warmRock)
        const im2 = wall.farPatch(warmRock((sm.material as T.MeshStandardMaterial).clone(), OA_ISLE_ROCK), { value: .06 }); im2.color.set('#ffffff');
        const im = new T.InstancedMesh(g, im2, isleSpots.length); im.name = 'oa-isles'; im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false;
        const m4 = new T.Matrix4(), q = new T.Quaternion(), sz = sizes.isle.size;
        // (third pass) a flipped isle hangs upside down: its tree tips are its lowest point (the at), its rock rises above
        const qf = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI);
        isleSpots.forEach((p, i) => { const k = p.size / sz[0]; q.setFromAxisAngle(new T.Vector3(0, 1, 0), p.yaw); if (p.flip) q.multiply(qf);
          m4.compose(new T.Vector3(p.at[0], p.flip ? p.at[1] + sz[1] * k : p.at[1] - sz[1] * k, p.at[2]), q, new T.Vector3(k, k, k)); im.setMatrixAt(i, m4); });
        root.add(im);
        // (ninth pass) a rock body under each (their models end flat): one more draw for all
        { const IB = OA_ISLE_BODY; g.computeBoundingBox(); const bb = g.boundingBox!, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
          const rad = Math.min(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 * IB.r, local = new T.Matrix4().compose(new T.Vector3(cx, bb.min.y + (bb.max.y - bb.min.y) * IB.sink, cz), new T.Quaternion(), new T.Vector3(rad, rad, rad));
          const bm = wall.farPatch(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: new T.Color('#3a2232'), emissiveIntensity: .35 }) as unknown as T.MeshStandardMaterial, { value: .06 });
          const body = new T.InstancedMesh(hangingRock(IB), bm, isleSpots.length); body.name = 'oa-isle-bodies'; body.frustumCulled = false; body.castShadow = body.receiveShadow = false;
          const mm = new T.Matrix4(); for (let i = 0; i < isleSpots.length; i++) { im.getMatrixAt(i, mm); body.setMatrixAt(i, mm.multiply(local)); } root.add(body); }
      }
    }
    for (const p of OA_PLACE) {
      if (p.kind === 'isle') continue;
      const f = fileOf(p.kind), k = p.size / sizes[p.kind].size[0];
      // (task WL1) either copy stands in for the other when one is missing
      const far0 = await f.far.catch(missing(p.kind + ' far')), near0 = wantsNear(p) ? await f.near().catch(missing(p.kind)) : null;
      if (!far0 && !near0) continue; const far = (far0 ?? near0!).clone();
      let obj: T.Object3D;
      if (near0) {
        const near = near0.clone();
        if ((p.lod ?? 0) > 0) { const lod = new T.LOD(); lod.addLevel(near, 0); lod.addLevel(far, p.lod!); obj = lod; } else obj = near;
      } else obj = far;
      obj.position.set(...p.at); obj.rotation.y = p.yaw; obj.scale.setScalar(k); obj.name = 'oa-' + p.kind;
      // the court's own pieces are scenery: the lens fades nothing here and the camera does not collide with them
      obj.userData.noCameraBlock = true;
      // only the court's own pieces cast into the sun's shadow map (the town's far pieces would widen it for nothing)
      if (Math.hypot(p.at[0], p.at[2]) < 30) obj.traverse(c => { if ((c as T.Mesh).isMesh) c.castShadow = true; });
      root.add(obj);
      if (p.kind === 'hall') { varyHall(obj, OA_HALL_VARY[halls.length % OA_HALL_VARY.length]); halls.push({ obj, scale: k }); }
      if (p.kind === 'tree' && Math.hypot(p.at[0], p.at[2]) < 30) { buildBells(root); { const see = { leaf: (m: T.Material) => { clearSight(m, 'shrink', { near: [1.6, 3.2], side: [.7, 1.5] }); }, wood: (m: T.Material) => { clearSight(m, 'dither'); } }, t = buildPaintedTree(GREAT_TREE, { detail: PF_DETAIL[quality().tier], name: 'oa-great-tree', patch: see, lands: GREAT_TREE_LANDS });
        t.root.userData.noCameraBlock = true; root.add(t.root, massMarks(t.root, t.masses, 'oa-canopy-body')); obj.visible = false; treeFx = t; }   // (task PT1) grown from data on every tier; the old model waits unseen
      greatTree = true; fellOldTree(); tidy(); /* (task WL1) the old tree goes now that the great one stands */ }
    }
    buildGalleryPeople();
    stats.pieces = OA_PLACE.length;
    // (second pass) the far shore's town on the wall of water, from the pieces' small copies
    const mini = await minis;   // (task WL1)
    const one = (o: T.Object3D) => { let m: T.Mesh | null = null; o.traverse(c => { if (!m && (c as T.Mesh).isMesh) m = c as T.Mesh; }); return m!; };
    if (OLD_SHORE) stats.shore = buildShore(wall, { house: one(mini[0]), hall: one(mini[1]), tree: one(mini[2]) }, sizes as any, root);   // (task FR1)
  })().catch(e => { console.warn('[oa1] place pieces', e); });

  // bells hung in the great tree on ribbons (decor)
  function buildBells(parent: T.Object3D) {
    const pts: T.Vector2[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new T.Vector2(.18 + .82 * Math.pow(t, 1.6) * (1 + .12 * Math.sin(t * 3)), 1 - t)); }
    const bellG = new T.LatheGeometry(pts, 18); bellG.translate(0, -1, 0);
    // (task ST1) old bronze: dark at the crown, worn bright at the lip where it is struck; one flat yellow all over before
    { const p = bellG.attributes.position, col = new Float32Array(p.count * 3), a = new T.Color('#6e3a24'), b = new T.Color('#b06f38'), c = new T.Color('#f0b768'), k = new T.Color(); for (let i = 0; i < p.count; i++) { const d = -p.getY(i); k.copy(a).lerp(b, Math.min(1, d / .7)); if (d > .84) k.lerp(c, Math.min(1, (d - .84) / .1)); col.set([k.r, k.g, k.b], i * 3); } bellG.setAttribute('color', new T.BufferAttribute(col, 3)); }
    // (second pass) brass that catches the light without an environment map: less metal, a warm sheen of its own
    const brass = new T.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, metalness: .3, roughness: .34, emissive: '#4a2210', emissiveIntensity: .3, side: T.DoubleSide }) /* (task ST1) */; brass.name = 'oa-bell';
    const ribbon = new T.MeshStandardMaterial({ color: '#e2443c', roughness: .8, side: T.DoubleSide });
    for (const b of OA_TREE_BELLS) {
      const g = new T.Group(); g.position.set(...b.at); g.name = 'oa-bell';
      const bell = new T.Mesh(bellG, brass); bell.scale.setScalar(b.r); bell.position.y = -b.rope; bell.castShadow = true; g.add(bell);
      const rib = new T.Mesh(new T.PlaneGeometry(.08, b.rope), ribbon); rib.position.y = -b.rope / 2; g.add(rib);
      const rib2 = rib.clone(); rib2.rotation.y = Math.PI / 2; g.add(rib2);
      g.userData.noCameraBlock = true; parent.add(g);
    }
  }

  // tiny people walking the halls' galleries (one instanced draw)
  let walkers: T.InstancedMesh | null = null; const walk: { hall: number; line: number; t: number; dir: number }[] = [];
  function buildGalleryPeople() {
    if (low || !halls.length) return;
    const G = OA_GALLERY_PEOPLE, r = rand(5);
    const g = new T.CapsuleGeometry(.22, 1.1, 2, 6); g.translate(0, .77, 0);
    const n = halls.length * G.lines.length * G.count;
    walkers = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: '#ffffff' }), n); walkers.name = 'oa-gallery-people'; walkers.frustumCulled = false;
    const c = new T.Color(); let i = 0;
    for (let h = 0; h < halls.length; h++) for (let l = 0; l < G.lines.length; l++) for (let k = 0; k < G.count; k++) { walk.push({ hall: h, line: l, t: r(), dir: r() < .5 ? 1 : -1 }); walkers.setColorAt(i++, c.set(G.colors[Math.floor(r() * G.colors.length)])); }
    root.add(walkers);
    // (second pass) placed now: a capture draws without the frame loop, and unplaced they all stood at the court's middle
    // (the "orange post" in the first pass's first view was this: 108 little people at the origin)
    tickWalkers(0);
  }
  const box = new T.Box3(), hv = new T.Vector3(), m4 = new T.Matrix4(), one = new T.Vector3(1, 1, 1), qI = new T.Quaternion();
  const sizesNow: { hall?: V3 } = {}; sizeOf.then(s => { sizesNow.hall = s.hall.size; });
  function tickWalkers(dt: number) {
    if (!walkers || !sizesNow.hall) return;
    const G = OA_GALLERY_PEOPLE, [sw, shh, sd] = sizesNow.hall;
    walk.forEach((w, i) => {
      const H = halls[w.hall], L = G.lines[w.line], len = Math.hypot((L[3] - L[0]) * sw, (L[5] - L[2]) * sd) * H.scale;
      w.t += w.dir * dt * G.speed / Math.max(1, len); if (w.t > 1) { w.t = 1; w.dir = -1; } if (w.t < 0) { w.t = 0; w.dir = 1; }
      hv.set((L[0] + (L[3] - L[0]) * w.t) * sw, (L[1] + (L[4] - L[1]) * w.t) * shh, (L[2] + (L[5] - L[2]) * w.t) * sd);
      H.obj.localToWorld(hv);
      m4.compose(hv, qI, one); walkers!.setMatrixAt(i, m4);
    });
    walkers.instanceMatrix.needsUpdate = true;
    void box;
  }

  const api: CourtPlace = {
    root, wall, stats,
    tick(dt: number) {
      time += dt; tickWall(); ground.tick(time, dt, W.__vlZipAt as T.Vector3 | undefined);   // (task GP1) (GP1-R4: his speed is worked out in there)
      galleryK.value = OA_GALLERY.day + (OA_GALLERY.dusk - OA_GALLERY.day) * Math.min(1, o.dusk());
      tickWalkers(dt); treeFx?.tick(dt); high.tick(dt); /* (task HP1) */
    },
  };
  // captures draw without the frame loop: the wall's light follows the mood before each draw too
  const prevBR = scene.onBeforeRender.bind(scene);
  // (seventh pass) far from the court its small things are not drawn (OA_FAR)
  let farNow = false;
  let looked = false;   // (task LD1) once as the first picture is drawn: a material swapped since the last arrival
  scene.onBeforeRender = (r, s, c, ...rest) => { if (!looked) { looked = true; tidy(); } tickWall(); gateIsle.tick(time, c.position);
    const far = Math.hypot(c.position.x - OA_FAR.centre[0], c.position.z - OA_FAR.centre[1]) > OA_FAR.dist;
    if (far !== farNow) { farNow = far; for (const ch of root.children.filter(x => OA_FAR.hide.some(h => x.name.startsWith(h)))) { if (far) { ch.userData.oaFarWas = ch.visible; ch.visible = false; } else ch.visible = ch.userData.oaFarWas ?? true; } }
    prevBR(r, s, c, ...rest); };
  (api as any).ready = ready;
  W.__vlCourtPlace = api;
  return api;
}
