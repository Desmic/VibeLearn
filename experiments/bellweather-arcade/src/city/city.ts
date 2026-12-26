import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { loadProp } from '../kit/kit';
import { again } from '../kit/again';   // (task WL1)
import { specularBand } from '../kit/kit-pieces';
import {
  CITY_FAMILIES, CITY_TERRACES, CITY_ISLES, CITY_LANDMARKS, CITY_LOTS, CITY_FOOTPRINT, CITY_HEIGHT, CITY_BRIDGES, CITY_LANES, CITY_KITES, CITY_DRONES,
  CITY_RETIRE, CITY_LOOK, CITY_TIERS, CITY_HEROES, CITY_HERO_LOOK, CITY_MOVERS, CITY_SHIFT, CITY_MOORINGS, CITY_GEN, CITY_GEN_LOOK, CITY_GEN_ISLES, CITY_FREE_ISLES, CITY_GEN_TEX, CITY_MOODS, CITY_SHADOW, CITY_STREET_KIT, CITY_STREET_SWAP, CITY_STREET_LOOK, CITY_DISTRICT_ISLES, CITY_STREET_ROWS, CITY_LANTERNS, CITY_ISLE_TOP, CITY_COURT_ISLE, CITY_ROCK_RETIRE, CITY_HERO_ISLE, type CityGenMaps, type CityPlace, type CityTier, type CityFreeIsle,
} from '../worlds/first-words-city';
import { genSurface, genOff, smoothByPosition } from './gen-look';
import { loadPicture } from '../kit/picture';   // (task LD1)
import { skyProbe, type MoodLike } from './gen-probe';
import { cityShadow } from './city-shadow';
import { paintedTile, familyTile, pavingTile, streakTile, mistTile } from './paint';
import { graphicMineral } from '../graphic-material';
import { ATTACK_TRADE } from '../worlds/first-words-opening';
import { INWARD_WAY } from '../worlds/first-words-inward';
import { ribbonEdges, ribbonMaterial } from '../kit/ribbon-bridge';   // (task ST3)
import { pressFlat } from '../kit/press-flat';   // (task CM1)
import { buildCourtPlace } from './court-place';

// The first area as one district of a floating city (task C1), behind `?city=1`. Everything is data
// (worlds/first-words-city.ts) and models from authoring/city/ (public/city/). How it is drawn:
//   - each district's static pieces (terraces, buildings, spires, undersides) are merged into one mesh per material: five
//     materials (painted body, bellbrass, leaves, lit windows, hard light), so a district is at most five draws, whatever it
//     holds, and the camera culls a district at a time;
//   - the ribbon bridges are built here (a deck of light between cream edges), with people as far dots on them;
//   - what moves (craft on lanes, kites, lamp drones) is instanced and moved a little each frame;
//   - the old painted cards of the lower town and its far spires, and the vista's old far districts, are hidden (CITY_RETIRE).
// Nothing here touches the court's walk, colliders, story places or camera shots.

const sc3 = (s: number | [number, number, number]): [number, number, number] => typeof s === 'number' ? [s, s, s] : s;
const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const TIER_ORDER: CityTier[] = ['low', 'medium', 'high'];
const drawn = (p: { from?: CityTier }, tier: CityTier) => TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(p.from ?? 'low');

/** the lots expanded into places (deterministic): see CityLot */
export function expandLots(fixed: CityPlace[], keep: number, streets = false, clear: CityPlace[] = []): CityPlace[] {
  const out: CityPlace[] = [];
  // (C3) a placed generated street building's footprint: its kind's at its scale
  const footOf = (p: CityPlace) => { const g = /^city-gen-(\w+)$/.exec(p.piece)?.[1]; return g && CITY_STREET_KIT[g] ? CITY_STREET_KIT[g].foot * (typeof p.scale === 'number' ? p.scale : 1) : CITY_FOOTPRINT[p.piece] ?? 5; };
  for (const lot of CITY_LOTS) {
    const r = rand(lot.seed * 7919), taken: [number, number, number][] = [...fixed, ...clear].filter(p => p.district === lot.district).map(p => [p.at[0], p.at[2], footOf(p)]);
    // (C4) with the generated streets: rows along the lot's edge round an open square (streetRows)
    if (streets) { out.push(...streetRows(lot, keep, taken, r)); continue; }
    // (C3) with the generated streets the lot's mix is the kit's (its homes or tall weights), each kind at a scale drawn from its range
    const mix: [string, number][] = streets ? Object.entries(CITY_STREET_KIT).map(([k, g]) => ['city-gen-' + k, lot.mix.some(([p]) => p === 'city-tower-c') ? g.tall : g.homes] as [string, number])
      .filter(([p]) => { const g = CITY_STREET_KIT[p.slice(9)]; return lot.maxTop === undefined || lot.at[1] + g.height * g.scale[0] <= lot.maxTop; })
      : lot.mix.filter(([p]) => lot.maxTop === undefined || lot.at[1] + (CITY_HEIGHT[p] ?? 10) * 1.1 <= lot.maxTop);
    const total = mix.reduce((a, m) => a + m[1], 0), want = Math.round(lot.count * keep);
    let placed = 0;
    for (let tries = 0; placed < want && tries < 400; tries++) {
      if (!mix.length) break; let k = r() * total, piece = mix[0][0]; for (const [p, w] of mix) { if ((k -= w) <= 0) { piece = p; break; } }
      const kit = streets ? CITY_STREET_KIT[piece.slice(9)] : null;
      let gs = kit ? kit.scale[0] + r() * (kit.scale[1] - kit.scale[0]) : 1;
      if (kit && lot.maxTop !== undefined) gs = Math.min(gs, (lot.maxTop - lot.at[1]) / kit.height);
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * .86, foot = kit ? kit.foot * gs : CITY_FOOTPRINT[piece] ?? 5;
      const x = lot.at[0] + Math.cos(a) * lot.rx * d, z = lot.at[2] + Math.sin(a) * lot.rz * d;
      // inside the top with its footprint, and clear of the others
      if (((x - lot.at[0]) / Math.max(1, lot.rx - foot * .8)) ** 2 + ((z - lot.at[2]) / Math.max(1, lot.rz - foot * .8)) ** 2 > 1) continue;
      if (taken.some(([tx, tz, tr]) => Math.hypot(tx - x, tz - z) < (tr + foot) * .92)) continue;
      taken.push([x, z, foot]);
      // its door toward the court (the origin), give or take
      const yaw = Math.atan2(-x, -z) + (r() - .5) * (lot.turn ?? 1.2), s = kit ? gs : .9 + r() * .2;
      out.push({ piece, at: [x, lot.at[1], z], yaw, scale: s, district: lot.district });
      placed++;
    }
  }
  return out;
}

/** (C4) a lot's street buildings massed into a row along its edge (CITY_STREET_ROWS): side by side round the ellipse from one
 *  side of the square's mouth (toward the court) to the other, doors toward the lot's middle (the open square), heights
 *  stepping up away from the court, a lane every few buildings (a hanging line across it or a tree), at most one lone tall
 *  kind a lot (on its far half), market stalls in the square by its mouth; clear of what the lot already holds (`taken`) */
function streetRows(lot: (typeof CITY_LOTS)[number], keep: number, taken: [number, number, number][], r: () => number): CityPlace[] {
  const R = CITY_STREET_ROWS, out: CityPlace[] = [], [cx, cy, cz] = lot.at, tall = lot.mix.some(([p]) => p === 'city-tower-c');
  const kinds = Object.entries(CITY_STREET_KIT).filter(([, g]) => lot.maxTop === undefined || cy + g.height * g.scale[0] <= lot.maxTop);
  if (!kinds.length) return out;
  const dLot = Math.hypot(cx, cz), rMax = Math.max(lot.rx, lot.rz);
  // the ellipse's angle toward the court (the origin): the point (cx + cos a * rx, cz + sin a * rz) nearest it
  const toCourt = Math.atan2(-cz / lot.rz, -cx / lot.rx);
  // clear of what the lot held before (landmarks, trees: their footprints), and of the rows' own buildings at the rows' packing
  const rowMates: [number, number, number][] = [];
  const clearOf = (x: number, z: number, f: number) => !taken.some(([tx, tz, tr]) => Math.hypot(tx - x, tz - z) < (tr + f) * .9) && !rowMates.some(([tx, tz, tr]) => Math.hypot(tx - x, tz - z) < (tr + f) * R.pack * .95);
  // the arc's length per radian at angle a on the ellipse of radii ex, ez
  const speed = (ex: number, ez: number, t: number) => Math.max(.5, Math.hypot(ex * Math.sin(t), ez * Math.cos(t)));
  let towers = 0, laneN = 0;
  for (const row of R.rows) {
    let a = toCourt + row.mouth, inRow = 0; const end = toCourt + Math.PI * 2 - row.mouth;
    for (let guard = 0; a < end && guard < 600; guard++) {
      // how far from the court this spot of the lot is (0 its near edge, 1 its far edge): the heights step up with it
      const t = Math.min(1, Math.max(0, (Math.hypot(cx + Math.cos(a) * lot.rx, cz + Math.sin(a) * lot.rz) - (dLot - rMax)) / (2 * rMax)));
      if (t < row.from) { a += 1 / speed(lot.rx, lot.rz, a); continue; }
      // the kind: weighted by the lot's mix; a lone tall kind once a lot, and only on the far half of the outer row
      const mix = kinds.filter(([, g]) => !g.tower || (towers < 1 && t > .55 && row.lift > 0)).map(([k, g]) => [k, tall ? g.tall : g.homes] as [string, number]);
      let w = r() * mix.reduce((q, m) => q + m[1], 0), kind = mix[0][0]; for (const [k, wt] of mix) { if ((w -= wt) <= 0) { kind = k; break; } }
      const g = CITY_STREET_KIT[kind];
      let sc = g.scale[0] + (g.scale[1] - g.scale[0]) * Math.min(1, Math.max(0, t + row.lift + (r() - .5) * R.jitter));
      if (lot.maxTop !== undefined) sc = Math.min(sc, (lot.maxTop - cy) / g.height);
      const foot = g.foot * sc, ex = Math.max(1, lot.rx * row.ring - foot * .8), ez = Math.max(1, lot.rz * row.ring - foot * .8);
      const half = foot * R.pack / speed(ex, ez, a);
      if (a + 2 * half > end) break;
      const am = a + half, x = cx + Math.cos(am) * ex, z = cz + Math.sin(am) * ez;
      if (!clearOf(x, z, foot)) { a += 1 / speed(ex, ez, a); continue; }
      a = am + half + R.gap / speed(ex, ez, am);
      if (r() <= keep) {
        rowMates.push([x, z, foot]); if (g.tower) towers++;
        out.push({ piece: 'city-gen-' + kind, at: [x, cy, z], yaw: Math.atan2(cx - x, cz - z), scale: sc, district: lot.district });
      }
      // a lane: a hanging line across it (its posts on the row's line) or a tree in it, by turns
      if (++inRow >= R.laneEvery && a < end - .3) {
        inRow = 0; const sp = speed(ex, ez, a), lm = a + R.lane / 2 / sp, lx = cx + Math.cos(lm) * ex, lz = cz + Math.sin(lm) * ez;
        const piece = R.laneKit[laneN++ % R.laneKit.length], tx = -Math.sin(lm) * ex, tz = Math.cos(lm) * ez;
        if (clearOf(lx, lz, 1.5) && r() <= keep) { rowMates.push([lx, lz, 1.5]); out.push(piece === 'city-street-b'
          ? { piece, at: [lx, cy, lz], yaw: Math.atan2(-tz, tx), scale: [R.lane / 7.4 * 1.1, 1, 1], district: lot.district }
          : { piece, at: [lx, cy - .3, lz], yaw: lm * 3, scale: .8, district: lot.district }); }
        a += R.lane / sp;
      }
    }
  }
  // the square's stalls by its mouth, facing the court
  for (let k = 0; k < R.stalls; k++) {
    const side = k % 2 ? 1 : -1, ux = Math.cos(toCourt) * lot.rx * .45, uz = Math.sin(toCourt) * lot.rz * .45, d = Math.hypot(ux, uz) || 1;
    const x = cx + ux - uz / d * 4.5 * side, z = cz + uz + ux / d * 4.5 * side;
    if (clearOf(x, z, 2) && r() <= keep) { rowMates.push([x, z, 2]); out.push({ piece: R.stall, at: [x, cy, z], yaw: Math.atan2(-x, -z), district: lot.district }); }
  }
  for (const m of rowMates) taken.push(m);
  return out;
}

/** (C3) the moods with the city's air and light laid over them (CITY_MOODS), for `?city=1` (src/main.ts); a new object, the
 *  game's own moods untouched; off: the moods as they are */
export function cityMoods<M extends object>(moods: Record<string, M>, on: boolean): Record<string, M> {
  if (!on) return moods;
  const out = Object.fromEntries(Object.entries(moods).map(([k, m]) => [k, CITY_MOODS[k] ? { ...m, ...CITY_MOODS[k] } as M : m]));
  // (C4) the attack's drained mood (src/story.ts: the morning greyed, forced over the place) with the city's air: the city's
  // morning keys greyed the same way (ATTACK_TRADE.drain) laid over it, so the lower town keeps its own air while drained
  if (out.drained && CITY_MOODS.morning) out.drained = { ...out.drained, ...drainKeys(CITY_MOODS.morning, ATTACK_TRADE.drain.k, ATTACK_TRADE.drain.light) } as M;
  return out;
}
/** (C4) a mood's keys drained as src/story.ts drainedMood drains the morning: colours toward grey by `k` (lightness down 12% of
 *  k), the sun and the hemisphere's intensity times `light`; the rest as it is */
function drainKeys(m: Record<string, string | number | [number, number, number]>, k: number, light: number) {
  const grey = (hex: string) => { const c = new T.Color(hex), h = { h: 0, s: 0, l: 0 }; c.getHSL(h); return '#' + c.setHSL(h.h, h.s * (1 - k), h.l * (1 - .12 * k)).getHexString(); };
  return Object.fromEntries(Object.entries(m).map(([key, v]) => [key, typeof v === 'string' && v.startsWith('#') ? grey(v) : (key === 'sunIntensity' || key === 'hemiIntensity') && typeof v === 'number' ? v * light : v]));
}

export interface CityOpts {
  tier: CityTier;
  /** how far the day has gone toward dusk (the mood's lamps: 0 by day, about .85 at dusk) */
  dusk?: () => number;
  /** (C2c) the game's renderer: the generated models' sky probe is drawn with it (gen-probe.ts) */
  renderer?: T.WebGLRenderer;
}

export function buildCity(scene: T.Scene, o: CityOpts) {
  const root = new T.Group(); root.name = 'city'; root.userData.city = true; scene.add(root);
  const tier = o.tier, TT = CITY_TIERS[tier], L = CITY_LOOK;
  const stats: Record<string, unknown> = { tier };
  const api = { root, stats, places: [] as CityPlace[], ready: null as Promise<unknown> | null, tick: (dt: number) => { void dt; } };
  (window as any).__vlCity = api; (api as any).THREE = T;   // (C1c) the views tool's per-district triangle count needs three's Frustum

  // what the city replaces: hidden now and again once it is in (the court kit's skyline is built before the city)
  // (C1b) a name ending in '*' retires every object whose name starts with the rest
  const named = (n: string, name: string) => name.endsWith('*') ? n.startsWith(name.slice(0, -1)) : n === name;
  // (C4) with the generated rock, the painted landmarks' hero island too (CITY_ROCK_RETIRE; the same switches as rockOn below)
  const Q0 = new URLSearchParams(location.search), RETIRE = Q0.get('cityisle') !== 'scripted' && Q0.get('cityrock') !== 'scripted' ? [...CITY_RETIRE, ...CITY_ROCK_RETIRE] : CITY_RETIRE;
  const retire = () => { let n = 0; for (const name of RETIRE) scene.traverse(x => { if (named(x.name, name) && x.visible && !x.userData.city) { x.visible = false; n++; } }); return n; };
  // (C1b) what the lowered cloud sea leaves hanging: moved down by `dy` once it exists (the falls' mist sat at the old crowns)
  const shifted = new Set<T.Object3D>();
  const shift = () => { for (const s of CITY_SHIFT) scene.traverse(x => { if (x.name === s.name && !shifted.has(x)) { x.position.y += s.dy; x.updateMatrixWorld(true); shifted.add(x); } }); };
  stats.retired = retire();
  // (task OA1) the opening area remade round the wall of water (court-place.ts): in the level always, film or no film
  // ?oa=0: without it (A/B for timing; the city's own trims stay)
  const place = new URLSearchParams(location.search).get('oa') === '0' ? { tick: (_dt: number) => {} } : buildCourtPlace(scene, { tier, dusk: () => o.dusk?.() ?? 0 });
  api.tick = (dt: number) => place.tick(dt); (api as any).place = place;

  // (C3) the city's air as uniforms (airy), set each frame from the mood (CITY_MOODS' city keys) or, without them, CITY_LOOK.air
  // and the scene's fog colour as before
  const P0 = new URLSearchParams(location.search);
  const AIR = { cityAir: { value: new T.Color() }, cityAirSun: { value: new T.Color() }, cityAirP: { value: new T.Vector4(L.air.from, -Math.log(1 - L.air.per30) / 30, L.air.max, 4) }, cityAirOwn: { value: 0 } };
  // (C4) the cloud sea in the city's own light (CITY_MOODS citySeaSun, citySeaHorizon, citySeaMid: toward violet-rose at dusk):
  // laid over the sea's uniforms after each of its ticks (the sea is the game's, kit/cloud-sea.ts; nothing of it changes
  // without the city); citysea=0 leaves it as the game's
  const sea = (window as any).__vlSea as { tick: (t: number, light?: any, ex?: number) => void; uniforms: Record<string, T.IUniform> } | null;
  if (sea && P0.get('citysea') !== '0') { const t0 = sea.tick.bind(sea);
    sea.tick = (t, light, ex) => { t0(t, light, ex); const U = sea.uniforms;
      if (light?.citySeaSun) U.uSun.value.copy(light.citySeaSun).multiplyScalar(Math.min(1.6, light.sunIntensity * .45));
      if (light?.citySeaHorizon) U.uHorizon.value.copy(light.citySeaHorizon); if (light?.citySeaMid) U.uMid.value.copy(light.citySeaMid); }; }
  // the materials: one per material slot of the families
  const tile = paintedTile(L.tileSize[tier]); tile.repeat.setScalar(1 / L.tileMetres);
  // (C1c) every city piece on the game's painted material path, the Conservatory's (src/atelier.ts): a standard material lit
  // by the sun, the shade and the sky's reflection, with graphicMineral's world-space wash and grain (brush detail at two
  // scales, in metres) and its shade family; the occlusion is real, baked into the vertex colours by the Blender scripts; the
  // painted shading (painted.ts) adds the rims and the banded terminator to every lit material. Brass, alloy and glass keep
  // the stepped specular band. `citypaint=0` gives back C1b's Lambert materials (an A/B).
  const paintedPath = new URLSearchParams(location.search).get('citypaint') !== '0';
  const surf = (o: T.MeshStandardMaterialParameters, mineral?: number, std: Partial<T.MeshStandardMaterialParameters> = {}): T.MeshLambertMaterial => {
    if (!paintedPath) return new T.MeshLambertMaterial({ vertexColors: true, ...(o as T.MeshLambertMaterialParameters) });
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, ...o, ...std });
    return (mineral ? graphicMineral(m, mineral) : m) as unknown as T.MeshLambertMaterial;
  };
  const body = surf({ map: tile }, L.mineral.body); body.name = 'city_body';
  const brass = surf({}, undefined, { roughness: .42, metalness: .35 }); brass.name = 'city_brass'; specularBand(brass, L.band);
  const leaf = surf({}, undefined, { roughness: .95 }); leaf.name = 'city_leaf';
  const window_ = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(L.window).multiplyScalar(L.windowDay), toneMapped: false }); window_.name = 'city_window';
  const light = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(L.light).multiplyScalar(L.lightGlow), toneMapped: false }); light.name = 'city_light';
  const deck = new T.MeshBasicMaterial({ color: new T.Color(L.light).multiplyScalar(L.lightGlow * .9), transparent: true, opacity: L.bridgeDeck, side: T.DoubleSide, depthWrite: false, toneMapped: false }); deck.name = 'city_deck';
  // (C1b) the hero and street buildings' material families, each with its painted tileable (paint.ts familyTile; the maps
  // arrive with the models): saidstone, grown alloy (a weak band), weft (both sides), and lantern glass by day (a dark
  // pane with the glass band)
  const stone = surf({}, L.mineral.stone); stone.name = 'city_stone';
  const alloy = surf({}, L.mineral.alloy, { roughness: .55, metalness: .15 }); alloy.name = 'city_alloy'; specularBand(alloy, L.alloyBand);
  const weft = surf({ side: T.DoubleSide }, L.mineral.weft, { roughness: .9 }); weft.name = 'city_weft';
  const glass = surf({}, undefined, { roughness: .25, metalness: .1 }); glass.name = 'city_glass'; specularBand(glass, L.glassBand);
  // lumen gold (the inside of kept light: a pour of bell metal, a kiln's mouth): always bright, a little brighter at dusk; the
  // heroes use it for their one warm focal accent only
  const lumen = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(L.window).multiplyScalar(L.lumenDay), toneMapped: false }); lumen.name = 'city_lumen';
  // (C1c) the isles: rock and the tops' paving on the game's painted material path (the Conservatory's: a standard material
  // with graphicMineral's world-space wash and grain at two scales and its shade family; the occlusion is baked into the
  // vertex colours by the Blender scripts); rock carries the saidstone tile's glyph strata, the tops the court's slabs. Thin
  // falls of water (streaks scrolling down, the vertex colour's value as how much water is left) and their mist.
  const rock = graphicMineral(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, emissive: L.rockLift }), L.mineral.rock); rock.name = 'city_rock';   // (a warm lift in its shade: mauve, not navy)
  const pave = graphicMineral(new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, map: pavingTile(L.tileSize[tier] * 2) }), L.mineral.pave); pave.name = 'city_pave';
  pave.map!.repeat.setScalar(1 / L.paveMetres);
  const water = new T.MeshBasicMaterial({ vertexColors: true, map: streakTile(), transparent: true, opacity: L.water.opacity, depthWrite: false, side: T.DoubleSide, color: L.water.color }); water.name = 'city_water';
  water.map!.repeat.set(1 / 3, 1 / L.water.metres);
  const mist = new T.MeshBasicMaterial({ map: mistTile(), transparent: true, opacity: L.water.mist, depthWrite: false, side: T.DoubleSide, color: L.water.color }); mist.name = 'city_mist';
  const MATS: Record<string, T.Material> = { city_body: body, city_brass: brass, city_leaf: leaf, city_window: window_, city_light: light, city_stone: stone, city_alloy: alloy, city_weft: weft, city_glass: glass, city_lumen: lumen,
    city_rock: rock, city_pave: pave, city_water: water, city_mist: mist };
  const tiles = Promise.all(([['saidstone', stone], ['bellbrass', brass], ['alloy', alloy], ['weft', weft], ['saidstone', rock]] as const).map(([n, m]) =>
    familyTile(n, tier === 'low').then(t => { t.tex.repeat.setScalar(1 / (m === rock ? L.rockMetres : L.familyMetres[n])); m.map = t.tex; m.color.setScalar(t.gain); m.needsUpdate = true; })
      .catch(e => console.warn('[city] the painted tile', n, 'did not load', e))));
  // atmosphere separates the planes (bible rule 7): past `from` m every further 30 m takes about `per30` more of the air's
  // colour (the scene's fog colour, so it follows the hour), on top of the game's own fog and height band
  for (const [k, [sat, val]] of Object.entries(L.tone)) { const m = ({ city_weft: weft, city_body: body, city_stone: stone, city_alloy: alloy, city_lumen: lumen, city_window: window_ } as Record<string, T.Material>)[k]; if (m) toned(m, sat, val); }
  if (new URLSearchParams(location.search).get('cityair') !== '0') for (const m of [body, brass, leaf, window_, light, deck, stone, alloy, weft, glass, lumen, rock, pave, water, mist]) airy(m, AIR);   // (cityair=0: an A/B without it)
  // (C3) the city's own cast shadows (city-shadow.ts): every lit city material reads them; cityshadow=0 leaves them off
  const shadow = paintedPath && P0.get('cityshadow') !== '0' ? cityShadow({ ...CITY_SHADOW, size: CITY_SHADOW.size[tier], strength: 1 }) : null;
  if (shadow) for (const m of [body, brass, leaf, stone, alloy, weft, glass, rock, pave]) shadow.receive(m);
  // what each material's geometry needs to carry (the unlit ones need no normals or UVs)
  const KEEP: Record<string, string[]> = { city_body: ['position', 'normal', 'uv', 'color'], city_brass: ['position', 'normal', 'uv', 'color'], city_leaf: ['position', 'normal', 'color'], city_window: ['position', 'color'], city_light: ['position', 'color'],
    city_stone: ['position', 'normal', 'uv', 'color'], city_alloy: ['position', 'normal', 'uv', 'color'], city_weft: ['position', 'normal', 'uv', 'color'], city_glass: ['position', 'normal', 'color'], city_lumen: ['position', 'color'],
    city_rock: ['position', 'normal', 'uv', 'color'], city_pave: ['position', 'normal', 'uv', 'color'], city_water: ['position', 'uv', 'color'], city_mist: ['position', 'uv', 'color'] };

  // (C2) the five heroes as generated models (CITY_GEN): each its own mesh and its own material on the painted path above
  // (surf: a standard material lit by the sun, shade and sky, graphicMineral's wash and grain), its albedo (when it has one)
  // times its vertex colours (top-light and baked occlusion), the palette tone and the air as its neighbours'. `cityhero=
  // scripted` gives the scripted heroes (and the sign-works' panes) back, an A/B.
  const genOn = new URLSearchParams(location.search).get('cityhero') !== 'scripted';
  const gen = genOn ? Object.entries(CITY_GEN).filter(([n]) => CITY_HEROES.some(h => h.name === n)) : [];
  // (C3) the streets from the generated kit (CITY_STREET_KIT): with every hero generated; citystreet=scripted gives the scripted
  // streets back. Their own material per kind (the hero's look, a per-copy tint), its maps shared with the hero's
  const streetsOn = genOn && gen.length === Object.keys(CITY_STREET_KIT).length && new URLSearchParams(location.search).get('citystreet') !== 'scripted';
  const streetMats = new Map<string, T.MeshStandardMaterial>();
  // (gensrgb=0, gengain=: look-dev, the albedo read as linear; its gain)
  const genTex = (file: string, srgb = true) => again(() => loadPicture(`/city/tex/${file}.jpg`)) /* (task WL1) */.then(t => { if (srgb && new URLSearchParams(location.search).get('gensrgb') !== '0') t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = tier === 'high' ? 16 : 4; return t; });
  // (C2c) every map the generator gave, at the tier's sizes (CITY_GEN_TEX; High per model, `hi`); look-dev: gensize=a,n,mr,e (High's
  // sizes for every model), gennormal=0 (no normal map), genprobe=0 (no sky probe: the game's fixed environment), genmetal=k
  // (every model's metalness scale), genemit=0 (no lit windows)
  const P = new URLSearchParams(location.search), sizeArg = P.get('gensize')?.split(',').map(Number);
  const mapsFor = (hi?: Partial<CityGenMaps>): CityGenMaps => { const b = { ...CITY_GEN_TEX[tier], ...(tier === 'high' ? hi : {}) };
    if (tier === 'high' && sizeArg) { b.a = sizeArg[0] || b.a; b.n = sizeArg[1] ?? b.n; b.mr = sizeArg[2] ?? b.mr; b.e = sizeArg[3] ?? b.e; }
    if (P.get('gennormal') === '0') b.n = 0; if (P.get('genemit') === '0') b.e = 0; return b; };
  const genMaps = (ms: T.MeshStandardMaterial | T.MeshStandardMaterial[], file: string, metal: number | undefined, gain: number, hi?: Partial<CityGenMaps>, emit = true, emitK = 1) => { const z = mapsFor(hi); if (!emit) z.e = 0;
    return Promise.all([genTex(`${file}-a${z.a}`), z.n ? genTex(`${file}-n${z.n}`, false) : null, z.mr && metal !== undefined ? genTex(`${file}-mr${z.mr}`, false) : null, z.e ? genTex(`${file}-e${z.e}`, false) : null]).then(([t, n, mr, e]) => { for (const m of ([] as T.MeshStandardMaterial[]).concat(ms)) {
      m.map = t; m.color.setScalar(+(P.get('gengain') ?? gain));   // (gengain=: look-dev)
      // (the normal map as glTF stores it, +Y green, on UVs read with flipY false and no tangents: three's GLTFLoader turns the
      // green over for such a mesh, normalScale.y -1 (its derivative tangents); the same here. gennormaly=-1 (look-dev) turns it back)
      if (n) { m.normalMap = n; m.normalScale.set(CITY_GEN_LOOK.normalScale, -CITY_GEN_LOOK.normalScale * +(P.get('gennormaly') ?? 1)); }
      if (mr) { m.roughnessMap = mr; m.metalnessMap = mr; m.roughness = 1; m.metalness = metal! * +(P.get('genmetal') ?? 1); }
      if (e) { m.emissiveMap = e; m.emissive.set(CITY_GEN_LOOK.windows.color).multiplyScalar(CITY_GEN_LOOK.windows.day); genLit.push(m); m.userData.genEmit = emitK; }
      m.needsUpdate = true; } }); };
  const genLit: T.MeshStandardMaterial[] = [];
  const genMats = new Map<string, T.Material>(), genLookOff = genOff();
  // (C2b look-dev) genplace=market:scale,turn,dx,dz;...: a hero's size and place overridden
  const genAt = (n: string) => { const o = (new URLSearchParams(location.search).get('genplace') ?? '').split(';').map(x => x.split(':')).find(x => x[0] === n)?.[1]?.split(',').map(Number);
    return o ? { ...CITY_GEN[n], scale: o[0], turn: o[1] ?? 0, shift: [o[2] ?? 0, o[3] ?? 0] as [number, number] } : CITY_GEN[n]; };
  // (C2b look-dev) genset=fill:.5_.45_.5;mineral:.05: CITY_GEN_LOOK's numbers overridden; gentone=s,v: every hero's tone
  const genLookSet = { ...CITY_GEN_LOOK, ...Object.fromEntries((new URLSearchParams(location.search).get('genset') ?? '').split(';').filter(Boolean).map(kv => {
    const [k, v] = kv.split(':'), a = v.split('_').map(Number); return [k, a.length > 1 ? a : a[0]]; })) };
  const genTone = new URLSearchParams(location.search).get('gentone')?.split(',').map(Number) as [number, number] | undefined;
  for (const [n, g] of gen) {
    // (C2b) its own look (gen-look.ts): softer, warmer shade, a wider terminator, a floor in shade, a weak wash
    const m = paintedPath ? genSurface(new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, side: T.DoubleSide }), { ...genLookSet, ...g.look }, genTone ?? g.tone, genLookOff) as unknown as T.MeshLambertMaterial
      : surf({ side: T.DoubleSide }, g.mineral); m.name = 'city_gen_' + n;
    if (!paintedPath) toned(m, ...g.tone);
    if (new URLSearchParams(location.search).get('cityair') !== '0') airy(m, AIR);
    if (shadow) shadow.receive(m);
    genMats.set(n, m); MATS[m.name] = m; KEEP[m.name] = ['position', 'normal', 'uv', 'color'];
    if (streetsOn && paintedPath) {
      // (C4) in the heroes' lit-stone family (CITY_STREET_LOOK): their own fill in shade, the tone, the navy turned toward violet
      const SL = CITY_STREET_LOOK, vh = { h: 0, s: 0, l: 0 }; new T.Color(SL.violet).getHSL(vh);
      const sm = genSurface(new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, side: T.DoubleSide }), { ...genLookSet, ...g.look, fill: SL.fill, lit: SL.lit }, genTone ?? SL.tone, genLookOff,
        { tint: true, navy: { hue: SL.navy, v: SL.navyV, to: new T.Color(SL.violet), k: SL.navyK, lift: SL.navyLift } });
      sm.name = 'city_street_' + n; if (new URLSearchParams(location.search).get('cityair') !== '0') airy(sm, AIR); if (shadow) shadow.receive(sm);
      streetMats.set(n, sm);
    }
  }
  // (C2c) its maps (genMaps): albedo, normal, metallic-roughness (metalness up to `metal`: 1, as the generator painted it), the lit
  // windows' emission mask
  const genTexs = Promise.all(gen.filter(([, g]) => g.tex).map(([n, g]) => genMaps([genMats.get(n) as T.MeshStandardMaterial, ...(streetMats.has(n) ? [streetMats.get(n)!] : [])], g.tex!, g.metal, g.gain ?? 1, g.hi, true, g.emit ?? 1)
    .catch(e => console.warn('[city] the textures of', n, 'did not load', e))));
  // the models are meshopt-compressed (authoring/city/meshopt_pack.mjs): their own loader, with three's decoder
  const genLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const genModels = Promise.all(gen.map(([n]) => again(() => genLoader.loadAsync(`/city/city-gen-${n}${tier === 'low' ? '-low' : ''}.glb`)) /* (task WL1: one file failing once took the whole city) */.then(d => [n, d.scene as T.Object3D] as const)));
  // (C3) the streets' copies: the full mesh on High, the Low copy (40%) on Medium and Low (Medium's heroes keep their full mesh)
  const streetModels = streetsOn && tier === 'medium' ? Promise.all(gen.map(([n]) => again(() => genLoader.loadAsync(`/city/city-gen-${n}-low.glb`)) /* (task WL1) */.then(d => [n, d.scene as T.Object3D] as const))) : null;
  // (C2b) the generated rock isles (CITY_GEN_ISLES), free in the air (CITY_FREE_ISLES): their own material as the heroes', one
  // instanced draw per kind, (C2c) their full copy on High, the Low copy (40%) on Medium and Low; `cityisle=scripted` gives the rock family's pieces back in their places (an A/B)
  const isleOn = new URLSearchParams(location.search).get('cityisle') !== 'scripted';
  // (C3) the districts on generated rock too (CITY_DISTRICT_ISLES), in the same draws; cityrock=scripted keeps the rock family under them
  const rockOn = isleOn && new URLSearchParams(location.search).get('cityrock') !== 'scripted';
  // (task PL4) the way after the gap: the landing, the pool's isle and the seal's isle, at the court's height (no district: no rim lanterns; no trees)
  const freeIsles = [...CITY_FREE_ISLES, ...(rockOn ? [...CITY_DISTRICT_ISLES, CITY_COURT_ISLE, CITY_HERO_ISLE] : []), ...INWARD_WAY.isles.map((i): CityFreeIsle => ({ ...i, trees: 0 }))].filter(p => drawn(p, tier));
  const isleKinds = isleOn ? [...new Set(freeIsles.map(p => p.isle))].filter(k => CITY_GEN_ISLES[k]) : [];
  const isleMats = new Map<string, T.MeshStandardMaterial>();
  // (C4) the court's slabs on the isles' tops (CITY_ISLE_TOP)
  const topPave = pavingTile(L.tileSize[tier] * 2); topPave.anisotropy = tier === 'high' ? 16 : 4;
  for (const k of isleKinds) {
    const g = CITY_GEN_ISLES[k], m = genSurface(new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, side: T.DoubleSide }), genLookSet, genTone ?? g.tone, genLookOff,
      P.get('citytop') === '0' ? false : { top: { ...CITY_ISLE_TOP, map: topPave, y: g.top } });   // (C4: citytop=0, the tops as C3's)
    m.name = 'city_gen_' + k; if (new URLSearchParams(location.search).get('cityair') !== '0') airy(m, AIR);
    if (shadow) shadow.receive(m);
    isleMats.set(k, m); MATS[m.name] = m; KEEP[m.name] = ['position', 'normal', 'uv', 'color'];
  }
  const isleTexs = Promise.all(isleKinds.map(k => { const g = CITY_GEN_ISLES[k]; return genMaps(isleMats.get(k)!, g.tex, g.metal, g.gain, g.hi, false)
    .catch(e => console.warn('[city] the textures of', k, 'did not load', e)); }));
  const isleModels = Promise.all(isleKinds.map(k => again(() => genLoader.loadAsync(`/city/city-gen-${k}${tier === 'high' ? '' : '-low'}.glb`)) /* (task WL1) */.then(d => [k, d.scene as T.Object3D] as const)));
  // (C2c) the sky probe (gen-probe.ts) for the generated materials: built from the sky mood's state once the renderer is known
  // (the scene's first render), rebuilt when the light changes; genprobe=0 leaves them on the game's fixed environment
  const probe = P.get('genprobe') !== '0' && paintedPath ? skyProbe([...genMats.values(), ...isleMats.values()] as T.MeshStandardMaterial[], CITY_GEN_LOOK.probe.intensity, 1, o.renderer ?? null) : null;   // (task LD1: the renderer, so its programs are asked for now)
  // (the renderer is known from the generated meshes' own draws: the scene's hook does not reach the game's renderer here)
  let renderer: T.WebGLRenderer | null = o.renderer ?? null; const seeRenderer = (r: T.WebGLRenderer) => { renderer = r; };
  // its warm focal accent: a small ball of lumen gold (merged into its district's lumen draw)
  const accentGeo = new T.IcosahedronGeometry(1, 1); accentGeo.deleteAttribute('normal'); accentGeo.deleteAttribute('uv');
  accentGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(accentGeo.attributes.position.count * 3).fill(1), 3));

  // (C1b) the camera, for the views tool's projections (look-dev): the scene's last render camera
  let lampsAt: (() => void) | null = null;   // (C4) the lamps and the air before each render (set once the city is in)
  const prevBR = scene.onBeforeRender.bind(scene); scene.onBeforeRender = (r, s, c, ...rest) => { (api as any).camera = c; lampsAt?.(); prevBR(r, s, c, ...rest); };
  const airFrom = (st: Record<string, any> | undefined) => {
    const fog = (scene.fog as T.FogExp2 | null)?.color;
    if (st?.cityAir) { AIR.cityAir.value.copy(st.cityAir); AIR.cityAirSun.value.copy(st.cityAirSun ?? st.cityAir);
      AIR.cityAirP.value.set(st.cityAirFrom ?? L.air.from, -Math.log(1 - (st.cityAirPer30 ?? L.air.per30)) / 30, st.cityAirMax ?? L.air.max, st.cityAirSunPow ?? 4); AIR.cityAirOwn.value = 1; }
    else { if (fog) AIR.cityAir.value.copy(fog); AIR.cityAirOwn.value = 0; }
  };
  const ready = Promise.all([tiles, genTexs, genModels, isleTexs, isleModels, streetModels, ...CITY_FAMILIES.map(f => again(() => loadProp('city-' + f, '/city/')) /* (task WL1) */.then(m => [f, m] as const))]).then(([, , genLoaded, , isleLoaded, streetLoaded, ...models]) => {
    // the pieces: per piece, its primitives (geometry in the piece's own space, the material slot's name)
    const pieces = new Map<string, { geo: T.BufferGeometry; mat: string }[]>();
    for (const [, m] of models) {
      m.updateMatrixWorld(true);
      m.traverse(x => {
        const mesh = x as T.Mesh; if (!mesh.isMesh) return;
        let node: T.Object3D = mesh; while (node.parent && node.parent !== m && !(node.parent as any).isScene) node = node.parent;
        const name = node.name.replace(/\.\d+$/, ''), mat = (mesh.material as T.Material).name;
        // (C1c) the GLBs are quantized (authoring/city/quantize.py: byte normals and colours, interleaved): back to plain floats
        const g = new T.BufferGeometry(); if (mesh.geometry.index) g.setIndex(mesh.geometry.index.clone());
        for (const [k, at] of Object.entries(mesh.geometry.attributes)) { const n = at.count, sz = at.itemSize, f = new Float32Array(n * sz);
          for (let i = 0; i < n; i++) for (let j = 0; j < sz; j++) f[i * sz + j] = at.getComponent(i, j);
          g.setAttribute(k, new T.BufferAttribute(f, sz)); }
        g.applyMatrix4(mesh.matrixWorld);
        // colours as plain floats, three per vertex (the exporter's are normalised shorts with alpha)
        const c = g.attributes.color as T.BufferAttribute | undefined, n = g.attributes.position.count, cc = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { cc[i * 3] = c ? c.getX(i) : 1; cc[i * 3 + 1] = c ? c.getY(i) : 1; cc[i * 3 + 2] = c ? c.getZ(i) : 1; }
        if (mat === 'city_water') {   // (C1c) white water whose alpha is the colour's value (thinning toward its end)
          const ca = new Float32Array(n * 4); for (let i = 0; i < n; i++) ca.set([1, 1, 1, cc[i * 3]], i * 4); g.setAttribute('color', new T.BufferAttribute(ca, 4));
        } else g.setAttribute('color', new T.BufferAttribute(cc, 3));
        for (const k of Object.keys(g.attributes)) if (!KEEP[mat]?.includes(k)) g.deleteAttribute(k);
        if (!pieces.has(name)) pieces.set(name, []);
        pieces.get(name)!.push({ geo: g, mat });
      });
    }
    // (C1c) an isle far away, or on a lower tier outside its near districts, is drawn with the rock's far copy (`-b`)
    const farCopy = (p: CityPlace) => /^city-isle-.*-a$/.test(p.piece) && (p.far || (TT.nearIsles !== 'all' && !TT.nearIsles.includes(p.district))) ? { ...p, piece: p.piece.replace(/-a$/, '-b') } : p;
    // (C2b) cityisle=scripted: the free isles as the rock family's pieces (far ones with their far copy)
    const scriptedIsles: CityPlace[] = isleOn ? [] : freeIsles.map(p => ({ piece: CITY_GEN_ISLES[p.isle].scripted, at: p.at, yaw: p.yaw, scale: sc3(p.scale)[0] * CITY_GEN_ISLES[p.isle].scriptedScale, district: 'free-isles', far: Math.hypot(p.at[0], p.at[2]) > 200 }));
    // (C3) with the generated streets a scripted landmark of a swapped family stands as its generated kind (CITY_STREET_SWAP)
    const swap = (p: CityPlace): CityPlace => { const k = streetsOn ? CITY_STREET_SWAP[p.piece.replace(/-[a-z]$/, '')] : undefined; return k ? { ...p, piece: 'city-gen-' + k[0], scale: k[1] * (typeof p.scale === 'number' ? p.scale : 1) } : p; };
    const rockPiece = (p: CityPlace) => rockOn && (/^city-isle-/.test(p.piece) || p.piece === 'city-underside-a');   // (C3) a district's scripted rock, replaced by its generated isle; (C4) the court's drum too
    const fixed = [...CITY_TERRACES, ...CITY_ISLES, ...CITY_LANDMARKS.map(swap), ...CITY_HEROES, ...scriptedIsles].filter(p => drawn(p, tier) && !rockPiece(p)).map(farCopy);
    // (C2) a generated hero is drawn by itself (below), not merged: its scripted piece leaves the merge, but stays in the lots'
    // keep-clear list, so the streets round it are the same either way
    const genHero = new Map(gen.map(([n]) => [CITY_HEROES.find(h => h.name === n)!, n]));
    const genPlace = new Set<CityPlace>(fixed.filter(p => genHero.has(p as any)));
    const accents: CityPlace[] = [];
    for (const [h, n] of genHero) for (const a of CITY_GEN[n].accent ?? []) {
      const P = genSpot(h, genAt(n)), k = P.scale, c = Math.cos(P.yaw), s = Math.sin(P.yaw), [x, y, z] = a.at;
      accents.push({ piece: 'city-gen-accent', at: [P.at[0] + (c * x + s * z) * k, P.at[1] + y * k, P.at[2] + (-s * x + c * z) * k], scale: a.r * k, district: h.district });
    }
    if (accents.length) pieces.set('city-gen-accent', [{ geo: accentGeo, mat: 'city_lumen' }]);
    // (C2c) the game's blossom trees on the generated isles, where their generated canopies were cut (CITY_GEN_ISLES.trees)
    const isleTrees: CityPlace[] = [], undrawn = new Set<CityPlace>();   // (task FM1, V1-16)
    if (isleOn) freeIsles.forEach((p, i) => (CITY_GEN_ISLES[p.isle]?.trees ?? []).slice(0, p.trees ?? 99).forEach(([x, z, h], j) => {
      const c = Math.cos(p.yaw), s = Math.sin(p.yaw), [kx, ky, kz] = sc3(p.scale), k = (kx + kz) / 2;
      isleTrees.push({ piece: (i + j) % 3 === 2 ? 'city-blossom-b' : 'city-blossom-a', at: [p.at[0] + (c * x * kx + s * z * kz), p.at[1] - .3 * ky, p.at[2] + (-s * x * kx + c * z * kz)], yaw: p.yaw + i * 1.7 + j * 2.3, scale: k * h / 10.5, district: p.district ?? 'free-isles' }); if (p.bare) undrawn.add(isleTrees[isleTrees.length - 1]);   // (task FM1, V1-16)
    }));
    const all = [...fixed, ...expandLots(fixed.filter(p => !/isle|underside/.test(p.piece)), TT.lots, streetsOn, isleTrees.filter(t => t.district !== 'free-isles'))].filter(p => !genPlace.has(p)).concat(accents, isleTrees.filter(t => !undrawn.has(t)) /* (task FM1, V1-16) */);
    // (C3) the generated street buildings are drawn instanced (below), the rest merged per district as before
    const isStreet = (p: CityPlace) => /^city-gen-(\w+)$/.test(p.piece) && !!CITY_STREET_KIT[p.piece.slice(9)];
    const streetPlaces = all.filter(isStreet), places = all.filter(p => !isStreet(p));
    api.places = all;
    // merge per district and material; each placement's windows lit a little differently, its walls a shade apart
    const byDistrict = new Map<string, Map<string, T.BufferGeometry[]>>();
    const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), sc = new T.Vector3();
    let tris = 0; const missing = new Set<string>();
    places.forEach((p, i) => {
      const prims = pieces.get(p.piece); if (!prims) { missing.add(p.piece); return; }
      const s = p.scale ?? 1; sc.set(...(typeof s === 'number' ? [s, s, s] as [number, number, number] : s));
      m4.compose(v.set(...p.at), q.setFromAxisAngle(up, p.yaw ?? 0), sc);
      const r = rand(i * 131 + 7), lit = .55 + r() * .6, tint = .94 + r() * .1;
      if (!byDistrict.has(p.district)) byDistrict.set(p.district, new Map());
      const dm = byDistrict.get(p.district)!;
      for (const prim of prims) {
        const g = prim.geo.clone(); g.applyMatrix4(m4);
        if (prim.mat === 'city_window' || prim.mat === 'city_body') { const c = g.attributes.color as T.BufferAttribute, k = prim.mat === 'city_window' ? lit : tint; for (let j = 0; j < c.array.length; j++) (c.array as Float32Array)[j] *= k; }
        // (C1c, the draw budget) a far district folds its surfaces into fewer materials (CITY_LOOK.farFold): at 120 m and more,
        // under the air, saidstone, paving, cloth and brass read as one painted rock-and-stone surface, lit glass as one glow
        let mat = prim.mat; if (TT.foldDistricts.includes(p.district)) { const F = { ...L.farFold, ...TT.fold }; for (let i = 0; i < 3 && F[mat]; i++) mat = F[mat]; }
        if (mat !== prim.mat) {
          const n = g.attributes.position.count;
          if (KEEP[mat].includes('uv') && !g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
          if (KEEP[mat].includes('normal') && !g.attributes.normal) g.computeVertexNormals();
          for (const k of Object.keys(g.attributes)) if (!KEEP[mat].includes(k)) g.deleteAttribute(k);
        }
        if (!dm.has(mat)) dm.set(mat, []);
        dm.get(mat)!.push(g); tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
      }
    });
    let draws = 0; const districts: Record<string, number> = {};
    const groups = new Map<string, T.Group>();
    const byDistrictGroup = (d: string) => { let grp = groups.get(d); if (!grp) { grp = new T.Group(); grp.name = 'city-district:' + d; grp.userData.city = true; root.add(grp); groups.set(d, grp); } return grp; };
    for (const [d, dm] of byDistrict) {
      const grp = byDistrictGroup(d);
      for (const [mat, gs] of dm) {
        // (C4) a fold can bring an unindexed piece (the heroes' accent ball) among indexed ones: then all go unindexed
        const flat = gs.some(g => !g.index), merged = mergeGeometries(gs.map(g => flat && g.index ? g.toNonIndexed() : g), false); for (const g of gs) g.dispose();
        if (!merged) continue;
        merged.computeBoundingSphere();
        const mesh = new T.Mesh(merged, MATS[mat]); mesh.name = 'city:' + d + ':' + mat; mesh.userData.city = true; mesh.userData.noCameraBlock = true;
        mesh.matrixAutoUpdate = false; mesh.updateMatrix(); grp.add(mesh); draws++;
        districts[d] = (districts[d] ?? 0) + 1;
      }
    }
    // (C2) the generated heroes: one mesh each, at its scripted hero's place and turn
    const genStats: Record<string, number> = {};
    for (const [n, m] of genLoaded) {
      const h = CITY_HEROES.find(x => x.name === n)!, mat = genMats.get(n)!;
      const geo = genGeometry(m, KEEP[mat.name]); if (!geo) continue;
      if (genLookOff.has('normals')) smoothByPosition(geo);
      geo.computeBoundingSphere(); pieces.set(`city-gen-${n}`, [{ geo, mat: mat.name }]);
      const mesh = new T.Mesh(geo, mat); mesh.name = 'city:' + h.district + ':gen-' + n; mesh.userData.city = true; mesh.userData.noCameraBlock = true; mesh.onBeforeRender = seeRenderer;
      const P = genSpot(h, genAt(n)); mesh.position.set(...P.at); mesh.rotation.y = P.yaw; mesh.scale.setScalar(P.scale); mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      byDistrictGroup(h.district).add(mesh); draws++; districts[h.district] = (districts[h.district] ?? 0) + 1;
      const t = (geo.index ? geo.index.count : geo.attributes.position.count) / 3; tris += t; genStats[n] = Math.round(t);
    }
    // (C3) the streets: instanced, every copy at its place, turn and scale, a shade apart (genTint); (C4) one draw per kind and
    // district (`city:<district>:street-<kind>`), so the camera culls a district's copies and its shadow follows CITY_SHADOW's
    // noCast; the copies' geometry shared (one upload), each draw its own tint attribute
    const streetStats: Record<string, number> = {}, srcOf = new Map((streetLoaded ?? genLoaded) as (readonly [string, T.Object3D])[]);
    for (const [n, sm] of streetMats) {
      const all = streetPlaces.filter(p => p.piece === 'city-gen-' + n), src = srcOf.get(n); if (!all.length || !src) continue;
      const geo = genGeometry(src, KEEP['city_gen_' + n] ?? ['position', 'normal', 'uv', 'color']); if (!geo) continue;
      const dOf = (p: CityPlace) => TT.byDistrict ? p.district : 'streets';
      for (const d of [...new Set(all.map(dOf))]) {
        const ps = all.filter(p => dOf(p) === d), g2 = new T.BufferGeometry(); for (const [k, at] of Object.entries(geo.attributes)) g2.setAttribute(k, at); g2.setIndex(geo.index);
        const im = new T.InstancedMesh(g2, sm, ps.length), tintA = new Float32Array(ps.length * 3), SL = CITY_STREET_LOOK;
        im.name = `city:${d}:street-${n}`; im.userData.city = true; im.userData.noCameraBlock = true; im.onBeforeRender = seeRenderer;
        const mm = new T.Matrix4(), qq = new T.Quaternion(), up2 = new T.Vector3(0, 1, 0), sv = new T.Vector3();
        ps.forEach((p, i) => { const k = typeof p.scale === 'number' ? p.scale : 1, r = rand(Math.round(p.at[0] * 131 + p.at[2] * 71) + i);
          mm.compose(new T.Vector3(p.at[0], p.at[1] - SL.sink, p.at[2]), qq.setFromAxisAngle(up2, p.yaw ?? 0), sv.setScalar(k)); im.setMatrixAt(i, mm);
          const t = SL.tints[Math.floor(r() * SL.tints.length)], gn = SL.base * (SL.gain[0] + r() * (SL.gain[1] - SL.gain[0])); tintA.set([t[0] * gn, t[1] * gn, t[2] * gn], i * 3); });
        g2.setAttribute('genTint', new T.InstancedBufferAttribute(tintA, 3));
        im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); byDistrictGroup(d).add(im); draws++; districts[d] = (districts[d] ?? 0) + 1;
        tris += (geo.index ? geo.index.count : geo.attributes.position.count) / 3 * ps.length;
      }
      streetStats[n] = all.length;
    }
    if (streetMats.size) stats.streets = streetStats;
    // (C2b) the free isles: one instanced draw per kind (each at its walking top, turned and scaled), their falls in one draw
    const isleStats: Record<string, number> = {}, fallGeos: T.BufferGeometry[] = [], mistGeos: T.BufferGeometry[] = [];
    const isleRims = new Map<string, [number, number][]>(), rimIsles: { kind: string; m: T.Matrix4; scale: number }[] = [];
    const levelled = (geo: T.BufferGeometry, p: CityFreeIsle, top: number) => { const [kx, ky, kz] = sc3(p.scale), W = INWARD_WAY, m = new T.Matrix4().compose(new T.Vector3(p.at[0], p.at[1] - top * ky, p.at[2]), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), p.yaw), new T.Vector3(kx, ky, kz));   // (task CM1)
      return pressFlat(geo, m, { ...W.level, circles: [...W.path, ...W.path2, ...W.beyond, ...W.level.ends, [...W.seal.centre, W.seal.r], [...W.seal.at, 1.6], [...W.pool.at, W.pool.rim + .6 /* (task CM2, CM1-D5: long triangles that end past the rim still stood .15 m over it) */]], hollow: [[...W.pool.at, W.pool.r + .1]] }); };
    for (const [k, m] of isleLoaded) {
      const g = CITY_GEN_ISLES[k], mat = isleMats.get(k)!, geo = genGeometry(m, KEEP[mat.name]); if (!geo) continue;
      pieces.set(`city-gen-${k}`, [{ geo, mat: mat.name }]);
      // (C4) one draw per kind and district (a district's isle: `city:<district>:gen-<kind>`; the free ones together), so the
      // camera culls them and CITY_SHADOW's noCast holds for a district's rock
      const all = freeIsles.filter(p => p.isle === k); let t = 0;
      if (CITY_LANTERNS && k !== 'town-main') isleRims.set(k, rimOf(geo, g.top));
      const dOf = (p: typeof all[number]) => TT.byDistrict || CITY_SHADOW.noCast.includes(p.district ?? '') ? p.district ?? 'free-isles' : 'free-isles';   // (the rock that casts no city shadow keeps its own draw)
      // (task CM1: he stood to the shins in the dunes by the seal) an isle that is walked is a draw of its own, its top level under the walk
      const walked = (p: typeof all[number]) => INWARD_WAY.isles.some(i => i.isle === p.isle && i.at.every((v, j) => v === p.at[j]));
      for (const [d, own] of [...new Set(all.filter(p => !walked(p)).map(dOf))].map(d => [d, null] as const).concat(all.filter(walked).map(p => [dOf(p), p] as never))  as [string, typeof all[number] | null][]) {
        const ps = own ? [own] : all.filter(p => !walked(p) && dOf(p) === d), im = new T.InstancedMesh(own ? levelled(geo, own, g.top) : geo, mat, ps.length);
        im.receiveShadow = !!own;   // (task SB3, G-CONTACT-1) an isle he walks on takes his shadow, and what he makes there
        im.name = `city:${d}:gen-${k}`; im.userData.city = true; im.userData.noCameraBlock = true; im.onBeforeRender = seeRenderer;
        const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), sc = new T.Vector3();
        ps.forEach((p, i) => {
          const [kx, ky, kz] = sc3(p.scale); m4.compose(new T.Vector3(p.at[0], p.at[1] - g.top * ky, p.at[2]), q.setFromAxisAngle(up, p.yaw), sc.set(kx, ky, kz)); im.setMatrixAt(i, m4);
          for (const f of g.falls ?? []) { fallGeos.push(fall(f, m4)); mistGeos.push(spoutMist(f, m4)); }
          if (p.district && p.district !== 'court' && p.district !== 'hero-isle') rimIsles.push({ kind: k, m: m4.clone(), scale: (kx + kz) / 2 });
        });
        im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); byDistrictGroup(d).add(im); draws++; districts[d] = (districts[d] ?? 0) + 1;
        t += (geo.index ? geo.index.count : geo.attributes.position.count) / 3 * ps.length;
      }
      tris += t; isleStats[k] = Math.round(t);
    }
    if (fallGeos.length) { const fg = mergeGeometries(fallGeos, false); if (fg) { fg.computeBoundingSphere(); const fm = new T.Mesh(fg, water); fm.name = 'city:free-isles:falls'; fm.userData.city = true; byDistrictGroup('free-isles').add(fm); draws++; } }
    // (C2c) a little mist where each fall leaves its spout
    if (mistGeos.length) { const mg = mergeGeometries(mistGeos, false); if (mg) { mg.computeBoundingSphere(); const mm = new T.Mesh(mg, mist); mm.name = 'city:free-isles:mist'; mm.userData.city = true; mm.renderOrder = 2; byDistrictGroup('free-isles').add(mm); draws++; } }
    if (isleKinds.length) stats.isles = isleStats;
    if (gen.length) stats.gen = genStats;
    stats.places = places.length; stats.pieces = pieces.size; stats.tris = Math.round(tris); stats.draws = draws; stats.districts = districts;
    if (missing.size) stats.missing = [...missing];
    // (C1c) the town's cloth now hangs from the isles themselves (authoring/city/rock_common.py); the C1b banners are gone
    // the bridges, the people on them, and what moves
    const b = bridges(root, deck, body, light, TT.people, tier); stats.bridges = b;
    // (C4) lanterns along the bridges and the district isles' rims (CITY_LANTERNS), and their halos at dusk
    const lanterns = drawn(CITY_LANTERNS, tier) && P.get('citylamps') !== '0' ? lanternField(root, pieces, MATS, isleRims, rimIsles) : null; if (lanterns) stats.lanterns = lanterns.stats;
    const life = moving(root, pieces, MATS, tier, TT); stats.life = life.stats;
    const movers = movingParts(root, pieces, MATS, tier, new Set(genMats.keys())); stats.movers = movers.stats;
    // (C2) the views tool's close looks: a generated hero's own piece and focal point
    (api as any).heroes = Object.fromEntries(Object.entries(CITY_HERO_LOOK).map(([n, h]) => [n, genMats.has(n) && h.gen ? { piece: h.gen.piece, focal: h.gen.focal } : h]));
    // look-dev (the views tool's --close): one piece alone at a spot, the rest of the city hidden; null gives it back
    let alone: T.Group | null = null;
    (api as any).alone = (piece: string | null, at: [number, number, number] = [0, 0, 0], yaw = 0, hide = true, parts?: { piece: string; slots: [number, number, number][] }) => {
      if (alone) { root.remove(alone); alone = null; }
      for (const c of root.children) c.visible = !piece || !hide;
      if (!piece) return null;
      alone = new T.Group(); alone.name = 'city-alone'; alone.userData.city = true; root.add(alone);
      const prims = pieces.get(piece); if (!prims) return { missing: piece };
      for (const p of prims) { const m = new T.Mesh(p.geo, MATS[p.mat]); m.userData.city = true; alone.add(m); }
      for (const xyz of parts?.slots ?? []) for (const p of pieces.get(parts!.piece) ?? []) { const m = new T.Mesh(p.geo, MATS[p.mat]); m.position.set(...xyz); m.userData.city = true; alone.add(m); }
      // (C2b) a generated hero's accent with it (its one warm focal point)
      const gn = /^city-gen-(\w+)$/.exec(piece)?.[1];
      for (const a of (gn && CITY_GEN[gn]?.accent) || []) for (const p of pieces.get('city-gen-accent') ?? []) { const m = new T.Mesh(p.geo, MATS[p.mat]); m.position.set(...a.at); m.scale.setScalar(a.r); m.userData.city = true; alone.add(m); }
      alone.position.set(...at); alone.rotation.y = yaw; alone.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(alone); return { min: box.min.toArray(), max: box.max.toArray() };
    };
    let shiftT = 0;
    // the lamps with the mood (its `lamps`: 0 by day, about .85 at dusk): the windows, lumen gold, (C2c) the generated models'
    // lit windows, (C4) the lanterns' halos. (C4) Also before every render of the scene (lampsAt below): the game's captures
    // (tools/cityviews.mjs, its --gpu views on the RTX) draw without the frame loop, so the city's tick never ran there and its
    // dusk was drawn with the day's lamps
    const lamps = () => {
      const k = T.MathUtils.clamp((o.dusk?.() ?? 0) / .85, 0, 1);
      window_.color.set(L.window).multiplyScalar(L.windowDay + (L.windowDusk - L.windowDay) * k);
      lumen.color.set(L.window).multiplyScalar(L.lumenDay + (L.lumenDusk - L.lumenDay) * k);
      lanterns?.tick(k);
      const W = CITY_GEN_LOOK.windows; for (const m of genLit) m.emissive.set(W.color).multiplyScalar((W.day + (W.dusk - W.day) * k) * (m.userData.genEmit ?? 1));
    };
    lampsAt = () => { lamps(); airFrom((window as any).__vlMood?.state); };
    api.tick = (dt: number) => {
      place.tick(dt); life.tick(dt); movers.tick(dt); water.map!.offset.y += dt * L.water.speed / L.water.metres;
      if ((shiftT -= dt) < 0) { shiftT = 2; shift(); retire(); }   // the mist and the court kit's kites are built lazily
      lamps();
      probe?.tick(dt, renderer, ((window as any).__vlMood?.state ?? null) as MoodLike | null);
      if (probe) stats.probe = probe.stats;
      // (C3) the air from the mood's city keys; the city's shadow redrawn when the sun turns
      const st = (window as any).__vlMood?.state as Record<string, any> | undefined;
      airFrom(st); shadow?.tick(dt, renderer, root, st?.sunDir ?? null);
      if (shadow) { shadow.uniforms.cityShadowP.value.x = st?.cityShadow ?? 1; stats.shadow = shadow.stats; }
    };
    stats.retired = (stats.retired as number) + retire();
    // (C2c) the sky probe's first build before the first frame that shows the generated models
    probe?.tick(1, renderer, ((window as any).__vlMood?.state ?? null) as MoodLike | null); if (probe) stats.probe = probe.stats;
    { const st = (window as any).__vlMood?.state as Record<string, any> | undefined; airFrom(st); shadow?.tick(1, renderer, root, st?.sunDir ?? null); if (shadow) stats.shadow = shadow.stats; }
    console.info('[city] ready', JSON.stringify(stats));
    return stats;
  }).catch(e => { console.warn('[city] the city could not load; the court stays as it was', e); return null; });
  api.ready = ready;
  return api;
}

/** (C4) an isle's rim in its own space: per sector of `N` round its axis, the farthest point of the top's edge (its vertices
 *  within 1.2 m of the walking top `top`), as [x, z]; a sector with none takes its neighbours' */
function rimOf(geo: T.BufferGeometry, top: number, N = 72): [number, number][] {
  const p = geo.attributes.position, best = new Array<number>(N).fill(0);
  for (let i = 0; i < p.count; i++) { if (Math.abs(p.getY(i) - top) > 1.2) continue; const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), k = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI * 2) * N) % N; if (r > best[k]) best[k] = r; }
  for (let k = 0; k < N; k++) if (!best[k]) best[k] = Math.max(best[(k + N - 1) % N], best[(k + 1) % N]);
  return best.map((r, k) => { const a = (k + .5) / N * Math.PI * 2 - Math.PI; return [Math.cos(a) * r, Math.sin(a) * r] as [number, number]; });
}

/** (C4) the lanterns (CITY_LANTERNS): the street kit's lantern post instanced along both edges of every bridge and round every
 *  district isle's rim (`rims`: each kind's rim in its own space; `isles`: each district isle's matrix and mean scale), its arm
 *  toward the deck or the isle's middle; one draw per material of the post, and the halos (soft additive points at the
 *  lumens, with the lamps: `tick(k)`, k 0 by day to 1 at dusk). They cast no city shadow (named city-life:). */
function lanternField(root: T.Group, pieces: Map<string, { geo: T.BufferGeometry; mat: string }[]>, MATS: Record<string, T.Material>, rims: Map<string, [number, number][]>, isles: { kind: string; m: T.Matrix4; scale: number }[]) {
  const C = CITY_LANTERNS, ms: T.Matrix4[] = [], q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1);
  const put = (p: T.Vector3, dir: T.Vector3) => ms.push(new T.Matrix4().compose(p, q.setFromAxisAngle(up, Math.atan2(-dir.z, dir.x)), one));
  for (const b of CITY_BRIDGES) {
    const A = new T.Vector3(...b.from), B = new T.Vector3(...b.to), M = A.clone().lerp(B, .5).add(new T.Vector3(0, b.bow, 0)), curve = new T.QuadraticBezierCurve3(A, M, B);
    const n = Math.max(2, Math.round(curve.getLength() / C.bridgeEvery));
    for (let i = 1; i < n; i++) { const t = i / n, p = curve.getPointAt(t), tg = curve.getTangentAt(t), side = new T.Vector3().crossVectors(up, tg).normalize();
      for (const s of [-1, 1]) put(p.clone().addScaledVector(side, s * (b.width / 2 - .12)).setY(p.y - .1), side.clone().multiplyScalar(-s)); }
  }
  const v = new T.Vector3(), c = new T.Vector3();
  for (const it of isles) {
    const rim = rims.get(it.kind); if (!rim) continue;
    const top = CITY_GEN_ISLES[it.kind].top; c.set(0, top, 0).applyMatrix4(it.m);
    const pts = rim.map(([x, z]) => { const r = Math.hypot(x, z) || 1, k = Math.max(.2, 1 - C.rimIn / it.scale / r); return v.set(x * k, top, z * k).applyMatrix4(it.m).clone(); });
    let acc = C.rimEvery / 2;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; acc += a.distanceTo(b);
      if (acc >= C.rimEvery) { acc = 0; put(a.clone().setY(c.y - .2), c.clone().sub(a).setY(0).normalize()); } }
  }
  const ims: T.InstancedMesh[] = [];
  for (const p of pieces.get(C.piece) ?? []) { const im = new T.InstancedMesh(p.geo, MATS[p.mat], ms.length); im.name = 'city-life:lantern:' + p.mat; im.userData.city = true; im.userData.noCameraBlock = true;
    ms.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); root.add(im); ims.push(im); }
  // the halos: one draw of soft points at the lumens
  const H = C.halo, hp = ms.map(m => new T.Vector3(...H.at).applyMatrix4(m));
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(.6, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const hm = new T.PointsMaterial({ map: new T.CanvasTexture(cv), size: H.size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: H.color, opacity: 0, fog: false, toneMapped: false });
  const halos = new T.Points(new T.BufferGeometry().setFromPoints(hp), hm); halos.name = 'city-life:halos'; halos.userData.city = true; halos.renderOrder = 8; halos.visible = false; root.add(halos);
  return { stats: { lanterns: ms.length, draws: ims.length + 1 }, tick(k: number) { hm.opacity = H.day + (H.dusk - H.day) * k; halos.visible = hm.opacity > .01; } };
}

/** (C2) a generated model's meshes as one plain-float geometry: quantized (normalized shorts and bytes; authoring/city/
 *  import_generated.py), back to floats through the node's scale and translation, which give the metres back; colours as
 *  three floats; only the attributes in `keep` */
function genGeometry(m: T.Object3D, keep: string[]) {
  const gs: T.BufferGeometry[] = [];
  m.updateMatrixWorld(true);
  m.traverse(x => {
    const mesh = x as T.Mesh; if (!mesh.isMesh) return;
    const g = new T.BufferGeometry(); if (mesh.geometry.index) g.setIndex(mesh.geometry.index.clone());
    for (const [k, at] of Object.entries(mesh.geometry.attributes)) { const c = at.count, sz = at.itemSize, f = new Float32Array(c * sz);
      for (let i = 0; i < c; i++) for (let j = 0; j < sz; j++) f[i * sz + j] = at.getComponent(i, j);
      g.setAttribute(k, new T.BufferAttribute(f, sz)); }
    g.applyMatrix4(mesh.matrixWorld);
    const c = g.attributes.color as T.BufferAttribute | undefined, cn = g.attributes.position.count, cc = new Float32Array(cn * 3);
    for (let i = 0; i < cn; i++) { cc[i * 3] = c ? c.getX(i) : 1; cc[i * 3 + 1] = c ? c.getY(i) : 1; cc[i * 3 + 2] = c ? c.getZ(i) : 1; }
    g.setAttribute('color', new T.BufferAttribute(cc, 3));
    for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k);
    gs.push(g);
  });
  const geo = gs.length === 1 ? gs[0] : mergeGeometries(gs, false);
  geo?.computeBoundingSphere();
  return geo;
}

/** (C2b) a thin fall of water from a spout (the model's own space, placed by `m4`): two crossed ribbons `width` wide, `length`
 *  m down, streak UVs in metres (the city's water material scrolls them), the colour's value (its alpha) thinning to nothing */
function fall(f: { at: [number, number, number]; length: number; width: number }, m4: T.Matrix4) {
  const N = 8, pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  for (const [ax, az] of [[1, 0], [0, 1]]) {
    const b = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = f.at[1] - t * f.length, w = f.width * (1 + t * .8) / 2, out = t * t * 1.5, a = Math.min(1, (1 - t) * 1.6);
      for (const sgn of [-1, 1]) { pos.push(f.at[0] + ax * w * sgn, y, f.at[2] + az * w * sgn + out); uv.push((sgn + 1) / 2 * f.width, t * f.length); col.push(1, 1, 1, a); }
      if (i < N) { const r = b + i * 2; idx.push(r, r + 1, r + 2, r + 1, r + 3, r + 2); }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.applyMatrix4(m4); return g;
}

/** (C2c) a little mist at a fall's spout: three crossed soft quads (the city's mist material: its tile fades them round),
 *  `width` x 2.2 across, a little below the spout and out from it */
function spoutMist(f: { at: [number, number, number]; width: number }, m4: T.Matrix4) {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [], r = f.width * 1.1, [x, y, z] = f.at, cy = y - r * .5, cz = z + Math.sign(z || 1) * r * .3;
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI, c = Math.cos(a) * r, s = Math.sin(a) * r, b = pos.length / 3;
    pos.push(x - c, cy - r * .7, cz - s, x + c, cy - r * .7, cz + s, x + c, cy + r * .7, cz + s, x - c, cy + r * .7, cz - s);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1); col.push(1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.applyMatrix4(m4); return g;
}

/** (C2b) where a generated hero stands: its scripted hero's place, moved by `shift` (x, z m), turned by `turn` (radians) more,
 *  at `scale`, its foot `sink` m into its terrace */
function genSpot(h: { at: [number, number, number]; yaw?: number }, g: { shift?: [number, number]; turn?: number; scale?: number; sink?: number }) {
  return { at: [h.at[0] + (g.shift?.[0] ?? 0), h.at[1] - (g.sink ?? 0), h.at[2] + (g.shift?.[1] ?? 0)] as [number, number, number], yaw: (h.yaw ?? 0) + (g.turn ?? 0), scale: g.scale ?? 1 };
}

/** (C1c) palette discipline: a material's colour pulled toward its own grey by 1 - `sat`, its value scaled by `val` (after its
 *  maps and vertex colours, before light) */
function toned(m: T.Material, sat: number, val: number) {
  const prev = m.onBeforeCompile.bind(m), had = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (had) prev(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.2126, .7152, .0722))), diffuseColor.rgb, ${sat.toFixed(3)}) * ${val.toFixed(3)};`);
  };
  const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + `|vl-city-tone-${sat}-${val}`;
}

/** the city's extra air: before the fog is applied, mix toward the air's colour by distance (rule 7). (C3) Its numbers are
 *  uniforms (`U`, shared by every city material, set each frame from the mood): with the mood's own city air (`cityAirOwn` 1)
 *  its colour is `cityAir` away from the sun and `cityAirSun` toward it; without, the scene's fog colour toward the painted
 *  glow, as before */
function airy(m: T.Material, U: Record<string, T.IUniform>) {
  const prev = m.onBeforeCompile.bind(m), had = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (had) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform vec3 cityAir; uniform vec3 cityAirSun; uniform vec4 cityAirP; uniform float cityAirOwn;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `#ifdef USE_FOG
      { float vlCityD = max(vFogDepth - cityAirP.x, 0.); vec3 vlAir = cityAirOwn > .5 ? cityAir : fogColor;
        #ifdef VL_WORLD
        { vec4 vlS = vlStyle(2.); float vlToSun = pow(max(dot(normalize(vlWorldPos - cameraPosition), vlS.xyz), 0.0), cityAirP.w);
          vlAir = cityAirOwn > .5 ? mix(cityAir, cityAirSun, vlToSun) : mix(vlAir, vlStyle(3.).rgb, vlToSun * vlS.a); }
        #endif
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vlAir, min(cityAirP.z, 1. - exp(-vlCityD * cityAirP.y))); }
      #endif
      #include <fog_fragment>`);
  };
  const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + '|vl-city-air2';
}

/** (task ST1, V6-19) somebody far off, 1.72 m: the instance's colour is their cloth; hair, skin and the sash are painted in */
function farFigure() {
  const paint = (g: T.BufferGeometry, at: (y: number) => [number, number, number]) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set(at(q.attributes.position.getY(i)), i * 3); q.setAttribute('color', new T.BufferAttribute(c, 3)); q.deleteAttribute('uv'); return q; };
  const robe = new T.LatheGeometry(([[.27, 0], [.25, .12], [.17, .62], [.125, .98], [.15, 1.12], [.195, 1.34], [.17, 1.42], [.06, 1.47], [.05, 1.53]] as [number, number][]).map(([r, y]) => new T.Vector2(r, y)), 9); robe.scale(1, 1, .72);
  const head = new T.SphereGeometry(.1, 8, 6); head.scale(.9, 1.15, 1); head.translate(0, 1.6, .01); const hair = new T.SphereGeometry(.115, 8, 6); hair.scale(1, 1, 1.05); hair.translate(0, 1.65, -.035);
  const arm = (s: number, x: number, y: number, z: number) => { const a = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(.17 * s, 1.37, 0), new T.Vector3(.27 * s, 1.14, .02), new T.Vector3(x, y, z)), 4, .042, 5); return a; };
  return mergeGeometries([paint(robe, y => y > 1.44 ? [.5, .3, .22] : y > .93 && y < 1.06 ? [1.5, 1.05, .6] : y < .2 ? [.7, .7, .75] : [1, 1, 1]), paint(head, () => [.55, .33, .24]), paint(hair, () => [.16, .1, .14]), paint(arm(-1, -.2, .86, .1), y => y < .92 ? [.5, .3, .22] : [.92, .92, .95]), paint(arm(1, .3, 1.12, .3), y => y < 1.14 ? [.5, .3, .22] : [.92, .92, .95])]);
}

/** the ribbon bridges: a deck of hard light (seen through) between two cream edge ribbons that curl at both ends, and people
 *  as far dots standing on the decks (one instanced draw) */
function bridges(root: T.Group, deck: T.Material, body: T.Material, light: T.Material, people: number, tier: CityTier) {
  const decks: T.BufferGeometry[] = [], edges: T.BufferGeometry[] = [], rims: T.BufferGeometry[] = [], spots: T.Vector3[] = [], low: T.BufferGeometry[] = [];   // (task ST3: low)
  const up = new T.Vector3(0, 1, 0);
  const edgeCol = new T.Color(CITY_LOOK.bridgeEdge).convertSRGBToLinear();
  for (const b of [...CITY_BRIDGES, ...INWARD_WAY.bridges] as { from: [number, number, number]; to: [number, number, number]; bow: number; width: number; people?: number }[]) {   // (task PL4: and the way after the gap's)
    const A = new T.Vector3(...b.from), B = new T.Vector3(...b.to), M = A.clone().lerp(B, .5).add(new T.Vector3(0, b.bow, 0));
    const curve = new T.QuadraticBezierCurve3(A, M, B), N = 24;
    const pts = curve.getPoints(N), side = new T.Vector3();
    const strip = (off0: number, off1: number, y0: number, y1: number) => {
      const pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= N; i++) {
        const t = curve.getTangent(i / N); side.crossVectors(up, t).normalize();
        for (const [o, y] of [[off0, y0], [off1, y1]] as const) pos.push(pts[i].x + side.x * o, pts[i].y + y, pts[i].z + side.z * o);
        if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
    };
    const w = b.width / 2;
    decks.push(strip(-w, w, 0, 0));
    if ((INWARD_WAY.bridges as unknown[]).includes(b)) { low.push(ribbonEdges(curve, b.width)); continue; }   // (task ST3) the two he walks to the pool and the seal: a hand-high ribbon, so the water is seen over it
    for (const s of [-1, 1]) {
      // the edge ribbon: a band standing on the deck's edge (1/8 as thick as tall), a seam of light along its top
      const e = strip(s * w, s * (w + .12), .45, .45), e2 = strip(s * w, s * w, -.15, .5); const g = mergeGeometries([e.toNonIndexed(), e2.toNonIndexed()]);
      g.computeVertexNormals(); const n = g.attributes.position.count, c = new Float32Array(n * 3), uv = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) c.set([edgeCol.r, edgeCol.g, edgeCol.b], i * 3);
      g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); edges.push(g);
      const rim = strip(s * (w + .02), s * (w + .1), .5, .5).toNonIndexed(), rc = new Float32Array(rim.attributes.position.count * 3).fill(1); rim.setAttribute('color', new T.BufferAttribute(rc, 3)); rims.push(rim);
    }
    for (let k = 0; k < (b.people ?? 0) * people; k++) { const t = .15 + .7 * ((k * .618 + b.from[0] * .01) % 1); const p = curve.getPoint(t); const tt = curve.getTangent(t); side.crossVectors(up, tt).normalize(); spots.push(p.add(side.multiplyScalar((k % 2 ? 1 : -1) * w * .45))); }
  }
  // (C1c) mooring lines of light from isle to isle: thin hard-light bands sagging between their posts (with the rims: no draw)
  for (const m of tier === 'low' ? [] : CITY_MOORINGS) {
    const A = new T.Vector3(...m.from), B = new T.Vector3(...m.to), M = A.clone().lerp(B, .5).add(new T.Vector3(0, -m.sag, 0));
    const c = new T.QuadraticBezierCurve3(A, M, B), N = 20, pts = c.getPoints(N), pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) { pos.push(pts[i].x, pts[i].y - .06, pts[i].z, pts[i].x, pts[i].y + .06, pts[i].z); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const ng = g.toNonIndexed(); ng.setAttribute('color', new T.BufferAttribute(new Float32Array(ng.attributes.position.count * 3).fill(.8), 3)); rims.push(ng);
  }
  const add = (gs: T.BufferGeometry[], m: T.Material, name: string) => { const g = mergeGeometries(gs.map(x => x.index ? x.toNonIndexed() : x)); g.computeBoundingSphere(); const mesh = new T.Mesh(g, m); mesh.name = name; mesh.userData.city = true; mesh.userData.noCameraBlock = true; mesh.renderOrder = 4; root.add(mesh); return mesh; };
  add(decks, deck, 'city-bridge-decks'); add(edges, body, 'city-bridge-edges'); add(rims, light, 'city-bridge-rims');
  if (low.length) add(low, ribbonMaterial(), 'inward-bridge-ribbons').renderOrder = 0;   // (task ST3)
  let dots = 0;
  if (spots.length) {
    // (task ST1, V6-19) a far person is a figure: a robe that widens to the feet, shoulders, a head, one arm out along the way they look (they were capsules, and read as pills from the pool)
    const g = farFigure();
    const im = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: '#ffffff', vertexColors: true, side: T.DoubleSide }), spots.length); im.name = 'city-people'; im.userData.city = true;
    const m = new T.Matrix4(), cols = CITY_LOOK.people.map(c => new T.Color(c));
    const turn = new T.Quaternion(), tall = new T.Vector3(); /* (task ST1) */
    spots.forEach((p, i) => { m.compose(p, turn.setFromAxisAngle(up, i * 2.4), tall.setScalar(.92 + (i * .37 % 1) * .2)); im.setMatrixAt(i, m); im.setColorAt(i, cols[i % cols.length]); });
    im.computeBoundingSphere(); root.add(im); dots = spots.length;
  }
  return { count: CITY_BRIDGES.length, people: dots, draws: 3 + (dots ? 1 : 0) };
}

/** craft on their lanes, kites on their lines, lamp drones in small circles: instanced (one draw per piece material) */
function moving(root: T.Group, pieces: Map<string, { geo: T.BufferGeometry; mat: string }[]>, MATS: Record<string, T.Material>, tier: CityTier, TT: { craft: number; kites: boolean; drones: boolean }) {
  const lanes = CITY_LANES.filter(l => drawn(l, tier)).map(l => ({ curve: new T.CatmullRomCurve3(l.points.map(p => new T.Vector3(...p)), true, 'centripetal'), n: Math.max(1, Math.round(l.craft * TT.craft)), speed: l.speed }));
  const groups: { mesh: T.InstancedMesh[]; count: number }[] = [];
  const inst = (piece: string, count: number) => {
    const out: T.InstancedMesh[] = [];
    for (const p of pieces.get(piece) ?? []) { const im = new T.InstancedMesh(p.geo, MATS[p.mat], count); im.name = 'city-life:' + piece + ':' + p.mat; im.userData.city = true; im.frustumCulled = false; root.add(im); out.push(im); }
    return out;
  };
  const craftN = lanes.reduce((a, l) => a + l.n, 0);
  const craft = inst('city-craft-a', craftN), kites = TT.kites ? inst('city-craft-c', CITY_KITES.length) : [], drones = TT.drones ? inst('city-craft-b', CITY_DRONES.length) : [];
  groups.push({ mesh: craft, count: craftN });
  // the kites' lines of light down to their terraces (one draw)
  let line: T.LineSegments | null = null;
  if (kites.length) {
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(CITY_KITES.length * 6), 3));
    line = new T.LineSegments(lg, new T.LineBasicMaterial({ color: new T.Color(CITY_LOOK.light).multiplyScalar(.7), transparent: true, opacity: .5, toneMapped: false })); line.frustumCulled = false; line.name = 'city-kite-lines'; root.add(line);
  }
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), t = new T.Vector3(), one = new T.Vector3(1, 1, 1), s3 = new T.Vector3();
  let time = 0;
  const tick = (dt: number) => {
    time += dt; let i = 0;
    for (const l of lanes) {
      const len = l.curve.getLength();
      for (let k = 0; k < l.n; k++, i++) {
        const u = ((time * l.speed / len) + k / l.n) % 1; l.curve.getPointAt(u, p); l.curve.getTangentAt(u, t);
        // a craft flies along +x: turn it to the lane's heading, banked a little into the turn
        e.set(0, Math.atan2(-t.z, t.x), .1 * Math.sin(time * .7 + k)); q.setFromEuler(e); p.y += .4 * Math.sin(time * 1.3 + k);
        m.compose(p, q, s3.setScalar(1.3)); for (const im of craft) im.setMatrixAt(i, m);
      }
    }
    for (const im of craft) im.instanceMatrix.needsUpdate = true;
    if (kites.length && line) {
      const pos = line.geometry.attributes.position as T.BufferAttribute;
      CITY_KITES.forEach((k, j) => {
        e.set(.15 * Math.sin(time * .9 + j), .4 * Math.sin(time * .33 + j * 2), .2 * Math.sin(time * .6 + j)); q.setFromEuler(e);
        p.set(k.at[0] + .6 * Math.sin(time * .25 + j), k.at[1] + .5 * Math.sin(time * .5 + j), k.at[2]);
        m.compose(p, q, s3.setScalar(2.2)); for (const im of kites) im.setMatrixAt(j, m);
        t.set(0, -.8 * 2.2, 0).applyMatrix4(m); pos.setXYZ(j * 2, t.x, t.y, t.z); pos.setXYZ(j * 2 + 1, ...k.line);
      });
      for (const im of kites) im.instanceMatrix.needsUpdate = true; pos.needsUpdate = true;
    }
    if (drones.length) {
      CITY_DRONES.forEach((d, j) => {
        const a = time * .25 + j * 1.7; p.set(d.at[0] + Math.cos(a) * d.r, d.at[1] + .6 * Math.sin(time * .8 + j), d.at[2] + Math.sin(a) * d.r);
        m.compose(p, q.identity(), one); for (const im of drones) im.setMatrixAt(j, m);
      });
      for (const im of drones) im.instanceMatrix.needsUpdate = true;
    }
  };
  tick(0);
  return { tick, stats: { craft: craftN, kites: kites.length ? CITY_KITES.length : 0, drones: drones.length ? CITY_DRONES.length : 0, draws: craft.length + kites.length + drones.length + (line ? 1 : 0) } };
}

/** (C1b) the parts of the hero buildings that move (CITY_MOVERS: the sign-works' panes sliding on their rack): each mover is
 *  one piece instanced along a line in its building's space, each instance sliding up and down out of step (one draw per
 *  material of the piece) */
function movingParts(root: T.Group, pieces: Map<string, { geo: T.BufferGeometry; mat: string }[]>, MATS: Record<string, T.Material>, tier: CityTier, generated: Set<string>) {
  const all: { ims: T.InstancedMesh[]; base: T.Matrix4; m: typeof CITY_MOVERS[number] }[] = [];
  for (const m of CITY_MOVERS) {
    if (!drawn(m, tier) || (m.hero && generated.has(m.hero))) continue;   // (C2) a generated hero's parts do not move
    const base = new T.Matrix4().compose(new T.Vector3(...m.at), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), m.yaw ?? 0), new T.Vector3(1, 1, 1));
    const ims: T.InstancedMesh[] = [];
    for (const p of pieces.get(m.piece) ?? []) { const im = new T.InstancedMesh(p.geo, MATS[p.mat], m.slots.length); im.name = 'city-mover:' + m.piece + ':' + p.mat; im.userData.city = true; im.userData.noCameraBlock = true; root.add(im); ims.push(im); }
    all.push({ ims, base, m });
  }
  const mm = new T.Matrix4(), off = new T.Matrix4();
  let time = 0;
  const tick = (dt: number) => {
    time += dt;
    for (const { ims, base, m } of all) {
      m.slots.forEach(([x, y, z], i) => {
        // a slow ease up and down (a pane being raised to be read, held, lowered), each out of step
        const ph = (time / m.period + i * .37) % 1, k = .5 - .5 * Math.cos(Math.PI * 2 * ph);
        off.makeTranslation(x, y + m.travel * k, z); mm.multiplyMatrices(base, off);
        for (const im of ims) im.setMatrixAt(i, mm);
      });
      for (const im of ims) { im.instanceMatrix.needsUpdate = true; if (!im.boundingSphere) im.computeBoundingSphere(); }
    }
  };
  tick(0);
  for (const { ims } of all) for (const im of ims) im.computeBoundingSphere();
  return { tick, stats: { movers: all.length, draws: all.reduce((a, x) => a + x.ims.length, 0) } };
}
