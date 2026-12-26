// The first area as one district of a floating city (task C1; docs/WORLD-BIBLE.md sections 2 and 5: "the town is larger
// than the court"). Data only, behind `?city=1` (src/city/city.ts builds it): the lower town's terraces stepping down 20-80 m
// below and around the outlook rail, the buildings on them, the spires, the ribbon bridges, the neighbour districts on their
// own rock, the court's own underside, and what moves in the air. Every model is a family from authoring/city/ (public/city/
// city-<family>.glb, nodes `city-<family>-<variant>`); a place is a family variant, a position, a turn, a scale and a district.
// A district is drawn as one draw per material, so the districts are also the units the camera culls.
//
// Coordinates: the game's (metres; y up; the court's walk at y 0.13, its outlook rail along z -11.9 looking north, -z;
// Blossom Isle south at 0, 48). Frame rules held by the layout (bible "feels like art"): the lower town is below the rail and
// to the sides, so the court and its arch keep the focal point; the bridges run from the court's drop toward the far
// districts (lines lead in, never across the arch); spires stand on the left horizon of the outlook (north-west), the moon's
// side kept clear; nothing new stands inside the court's walk or in the bench views' centres.

export type CityTier = 'low' | 'medium' | 'high';
export interface CityPlace {
  /** `city-<family>-<variant>` */
  piece: string;
  at: [number, number, number];
  /** turn about y (radians); a building's door faces +z at 0 */
  yaw?: number;
  scale?: number | [number, number, number];
  district: string;
  /** the lowest tier that draws it (default low: every tier) */
  from?: CityTier;
  /** (C1c) an isle seen only from far: drawn with its far copy (`-b`) on every tier */
  far?: boolean;
}

/** (task OA1, 20 Dec) what the opening area takes out of the city: the upper districts round the court (the winged halls of
 *  painting 34 stand on their rock instead, src/city/court-place.ts) and everything east of `east` m (x), where the wall of
 *  water rises: nothing in the middle depth hides it from the court's water side. Their rock stays (CITY_DISTRICT_ISLES). */
// (fourth pass, supervisor's decision) east 9: nothing of the old lower town stands over the lake between the court and the wall
// (the north, foundry, east and south steps, the north-mid dome, the north-far spire, their lots, bridges, moorings, kites and
// drones); the run's marks, the inward way (x 2.5), the Gate at Blossom (x 0) and the Warden's stage (x .6) need none of them
export const OA_CITY_OUT = { districts: ['upper-nw', 'upper-w', 'upper-n', 'upper-ne', 'upper-se', 'isle-near', 'isle-far'], east: 9 };
const keepCity = (p: { district?: string; at?: number[] }) => !OA_CITY_OUT.districts.includes(p.district ?? '') && !((p.at?.[0] ?? 0) > OA_CITY_OUT.east);
const eastOf = (p: { at: number[] }) => p.at[0] <= OA_CITY_OUT.east;

/** the model families (public/city/city-<family>.glb) */
export const CITY_FAMILIES = [
  // (C1c) the isle rock, one file per variant (authoring/city/build_isle.py; piece city-isle-<k>-a), replacing C1's terraces;
  // the court's and Blossom Isle's underside in the same rock
  'isle-s1', 'isle-s2', 'isle-m1', 'isle-m2', 'isle-l1', 'isle-l2', 'underside',
  'home', 'rowhouse', 'tower', 'foundry', 'signworks', 'market', 'garden', 'dome', 'spire', 'craft',
  // (C1b) the five hero buildings, one script each (authoring/city/build_hero_*.py)
  'hero-foundry', 'hero-signworks', 'hero-market', 'hero-courier', 'hero-homestack',
  // (C2c) the blossom trees that stand on the generated isles (authoring/city/build_blossom.py)
  'blossom',
  // (C4) stalls, hanging lines and lantern posts between the street buildings (authoring/city/build_street.py)
  'street'];

/** what holds a district up and walks on it (C1c): an isle of the rock family, its walking top at `at` y; the pieces are
 *  real metres (s: top radius about 11-12 m, m: 19-20 m, l: 30-32 m; authoring/city/build_isle.py), scaled [x, y, z] a little
 *  to fit each district's lot */
export const CITY_TERRACES: CityPlace[] = ([
  // north, below the outlook rail (the view out and down): three steps, then three, then the deep one
  { piece: 'city-isle-m1-a', at: [-4, -20, -40], yaw: .3, scale: [1.15, 1, .66], district: 'north' },
  { piece: 'city-isle-m2-a', at: [30, -27, -50], yaw: -.5, scale: [1.0, 1, .7], district: 'north' },
  { piece: 'city-isle-m1-a', at: [-36, -32, -62], yaw: 1.1, scale: [1.15, 1.1, .85], district: 'north' },
  { piece: 'city-isle-l1-a', at: [8, -42, -86], yaw: 2.2, scale: [1.0, 1, .6], district: 'north-mid' },
  { piece: 'city-isle-m2-a', at: [52, -50, -98], yaw: .9, scale: [1.1, 1, .8], district: 'north-mid' },
  { piece: 'city-isle-l2-a', at: [-46, -56, -108], yaw: -.4, scale: [.85, .9, .6], district: 'north-mid' },
  { piece: 'city-isle-l1-a', at: [2, -66, -138], yaw: 1.6, scale: [1.2, 1, .7], district: 'north-far', far: true },
  // the sides: east and west, stepping down from the court's flanks
  { piece: 'city-isle-m1-a', at: [36, -22, -8], yaw: 1.7, scale: [.85, 1, 1.05], district: 'east' },
  // (C1c, value design: fewer things round the court in the wide view) the second east and west steps are gone
  { piece: 'city-isle-m2-a', at: [-38, -24, -12], yaw: -1.4, scale: [.8, 1, 1.1], district: 'west' },
  // south, either side of the way to Blossom Isle (kept clear between x -14 and 14)
  { piece: 'city-isle-m2-a', at: [-34, -26, 36], yaw: .6, scale: [.9, 1, .7], district: 'south' },
  { piece: 'city-isle-m1-a', at: [36, -30, 42], yaw: -.8, scale: [.95, 1, .72], district: 'south' },
] as CityPlace[]).filter(eastOf);   // (OA1)

/** the neighbour districts, each on its own rock at three distances (two values at 200 m and beyond: bible rule 7) */
export const CITY_ISLES: CityPlace[] = ([
  { piece: 'city-isle-l2-a', at: [118, -34, -132], yaw: .5, scale: [1.25, 1.1, 1.0], district: 'isle-near', far: true },
  { piece: 'city-isle-l1-a', at: [-120, -40, -175], yaw: 2.0, scale: [1.7, 1.2, 1.4], district: 'spire-quarter', far: true },
  { piece: 'city-isle-l2-a', at: [150, -28, -380], yaw: 1.2, scale: [2.2, 1.4, 1.6], district: 'isle-far', far: true },
  // the court's own isle (C1c: wider than the court's slab, its planted rim 2.4 m below the court's floor: the wide view's focal point)
  { piece: 'city-underside-a', at: [0, -2.4, -1], yaw: Math.PI, district: 'court' },
  // (task FM1, V1-15, V1-17) city-underside-b stood here, at [0, -.6, 48]: an older rock inside the Gate isle's own body (oa-gate-body), its green lumps, plank and falls coming through it
  // (C1b) the upper town: terraces higher than the court, behind and beside it (never toward the arch reveal's Spire and
  // moon, south-south-west), so the city is also above and beside the court: south-east (the sign-works and the home-stack,
  // seen from the arrival under the blossom), north-east (the courier tower, over the coral chamber from the bell garden),
  // north-west (homes and towers over the Conservatory's shoulder), west (a high step beside the court)
  { piece: 'city-isle-l1-a', at: [32, -2, 82], yaw: .4, scale: [.87, .8, .67], district: 'upper-se' },
  { piece: 'city-isle-m2-a', at: [64, -4, -46], yaw: -.6, scale: [1.0, .9, .9], district: 'upper-ne' },
  // the foundry's own step, between the first and second steps below the rail
  { piece: 'city-isle-m1-a', at: [19, -21, -50], yaw: -.42 + Math.PI + 1.9, scale: [.8, 1, 1.05], district: 'north' },   // (C1c: turned so its planted rim lies beside the foundry, not before it)
  // the courier tower's own rock, north beyond the rail: from the bell garden it stands in the arch (concepts/22)
  { piece: 'city-isle-s2-a', at: [14, -10, -140], yaw: .8, scale: [1.1, 1, 1.0], district: 'upper-n' },
  { piece: 'city-isle-l2-a', at: [-66, 14, -40], yaw: .9, scale: [.75, .8, .62], district: 'upper-nw' },
  { piece: 'city-isle-m1-a', at: [-70, 22, -10], yaw: 2.3, scale: [.95, .8, .85], district: 'upper-w' },
] as CityPlace[]).filter(eastOf);   // (OA1)

/** buildings placed by hand: the districts' landmarks and the long pieces */
export const CITY_LANDMARKS: CityPlace[] = ([
  // north, first step: the market hall along the terrace and a sign-works, a stair-street down from the second step
  { piece: 'city-garden-b', at: [4, -20, -42], yaw: 1.3, district: 'north' },
  { piece: 'city-garden-a', at: [0, -20, -34], yaw: 0, district: 'north' },
  { piece: 'city-foundry-b', at: [-38, -32, -64], yaw: .5, district: 'north' },
  { piece: 'city-dome-a', at: [20, -42, -92], yaw: 0, district: 'north-mid' },
  { piece: 'city-market-b', at: [-6, -42, -82], yaw: .15, district: 'north-mid' },
  { piece: 'city-rowhouse-a', at: [-14, -42, -98], yaw: .3, district: 'north-mid' },
  { piece: 'city-market-a', at: [54, -50, -96], yaw: -.6, district: 'north-mid' },
  { piece: 'city-dome-b', at: [-44, -56, -104], yaw: .2, district: 'north-mid' },
  { piece: 'city-spire-c', at: [-30, -56, -116], yaw: .4, scale: .95, district: 'north-mid' },
  { piece: 'city-spire-b', at: [22, -66, -146], yaw: 1.1, scale: 1.0, district: 'north-far' },
  { piece: 'city-foundry-a', at: [-8, -66, -132], yaw: .1, district: 'north-far' },
  { piece: 'city-rowhouse-b', at: [40, -22, -6], yaw: -1.5, district: 'east' },
  { piece: 'city-signworks-b', at: [-36, -24, -4], yaw: 1.2, district: 'west' },
  { piece: 'city-rowhouse-a', at: [-34, -26, 38], yaw: -2.4, district: 'south' },
  { piece: 'city-dome-a', at: [36, -30, 44], yaw: 2.6, district: 'south' },
  // the spire quarter (north-west, the outlook's left horizon): six to ten spires 40-120 m, on their isle and the far step
  { piece: 'city-spire-a', at: [-120, -40, -175], yaw: 0, scale: 1.2, district: 'spire-quarter' },
  { piece: 'city-spire-b', at: [-88, -40, -157], yaw: .7, scale: 1.25, district: 'spire-quarter' },
  { piece: 'city-spire-a', at: [-154, -40, -193], yaw: 1.4, scale: .95, district: 'spire-quarter' },
  { piece: 'city-spire-c', at: [-102, -40, -205], yaw: 2.1, scale: 1.3, district: 'spire-quarter' },
  { piece: 'city-spire-b', at: [-140, -40, -147], yaw: 2.8, scale: 1.05, district: 'spire-quarter' },
  { piece: 'city-spire-c', at: [-74, -40, -187], yaw: .3, scale: 1.0, district: 'spire-quarter' },
  { piece: 'city-spire-a', at: [-176, -40, -167], yaw: 1.9, scale: .8, district: 'spire-quarter', from: 'medium' },
  // the near isle: a foundry and its bell tower
  { piece: 'city-foundry-b', at: [112, -34, -128], yaw: -.8, district: 'isle-near' },
  { piece: 'city-tower-c', at: [130, -34, -144], yaw: .3, scale: 1.2, district: 'isle-near' },
  { piece: 'city-spire-c', at: [100, -34, -146], yaw: 1.5, scale: 1.1, district: 'isle-near' },
  // the far isle: two spires against the haze
  { piece: 'city-spire-a', at: [140, -28, -386], yaw: .5, scale: 1.1, district: 'isle-far' },
  { piece: 'city-spire-b', at: [176, -28, -364], yaw: 1.5, scale: 1.0, district: 'isle-far' },
] as CityPlace[]).filter(keepCity);   // (OA1)

/** (C1b) the sign-works' panes: their slots on the rack in the building's own space (authoring/city/build_hero_signworks.py) */
const SIGN_PANES: [number, number, number][] = [2.3, 4.7, 9.3, 11.7, 14.1].map(y => [-3.1, y, 5.25] as [number, number, number]);
/** (C1b) the hero buildings: the landmarks within the first three minutes' look, each at the Conservatory's bar (its five
 *  lines are in its script and in TASK-C1b-NOTES.md). `focal`: its one focal feature in the piece's own space (game axes:
 *  y up, its front toward +z), for the views tool's close pair; `name` for --close. */
export interface CityHero extends CityPlace { name: string }
export const CITY_HEROES: CityHero[] = ([
  // two from the outlook (V2): the foundry on the first step below the rail, the market hall on the second
  // (the outlook's target picture, concepts/23: the foundry and its bell under the curled canopy on the right third)
  { name: 'foundry', piece: 'city-hero-foundry-a', at: [19, -21, -50], yaw: -.42, district: 'north' },
  { name: 'market', piece: 'city-hero-market-a', at: [-20, -20, -48], yaw: .38, district: 'north' },
  // one from the bell garden (V3): the courier tower on the north-east upper terrace
  { name: 'courier', piece: 'city-hero-courier-a', at: [14, -10, -140], yaw: -.5, district: 'upper-n' },
  // two from the arrival (V1): the sign-works and the home-stack on the south-east upper terrace, facing the court
  { name: 'signworks', piece: 'city-hero-signworks-a', at: [22, -2, 80], yaw: Math.PI + .3, district: 'upper-se' },
  { name: 'homestack', piece: 'city-hero-homestack-a', at: [40, -2, 76], yaw: Math.PI + .5, district: 'upper-se' },
] as CityHero[]).filter(keepCity);   // (OA1)
/** each hero's piece and focal feature (the piece's own space, game axes), by name; `gen`: the same for its generated model
 *  (C2, CITY_GEN), used unless `cityhero=scripted` */
export const CITY_HERO_LOOK: Record<string, { piece: string; focal: [number, number, number]; parts?: { piece: string; slots: [number, number, number][] }; gen?: { piece: string; focal: [number, number, number] } }> = {
  foundry: { piece: 'city-hero-foundry-a', focal: [6.0, 4.5, 2.4], gen: { piece: 'city-gen-foundry', focal: [-.83, 3.66, -1.11] } },
  market: { piece: 'city-hero-market-a', focal: [3.6, 10.5, 0], gen: { piece: 'city-gen-market', focal: [0, 9, 6] } },
  courier: { piece: 'city-hero-courier-a', focal: [-6.7, 30.2, 0], gen: { piece: 'city-gen-courier', focal: [0, 30, 2] } },
  homestack: { piece: 'city-hero-homestack-a', focal: [-2.5, 13.5, 5.5], gen: { piece: 'city-gen-homestack', focal: [0, 13, 3] } },
  signworks: { piece: 'city-hero-signworks-a', focal: [-3.1, 9.3, 5.25], parts: { piece: 'city-hero-signworks-pane', slots: SIGN_PANES }, gen: { piece: 'city-gen-signworks', focal: [0, 10, 2.5] } },
};
/** (C2) the five heroes as generated models (Tencent HY 3D Studio from our concept cut-outs; authoring/city/import_generated.py
 *  writes public/city/city-gen-<name>.glb, -low.glb for the Low tier, and the albedo as city/tex/gen-<name>.jpg, -512 on Low).
 *  Each stands where its scripted hero stands (CITY_HEROES), as its own mesh, one material on the city's painted path:
 *  albedo (`tex`, when it has one, times `gain`: the generator's albedo is darker than the palette; with `metal`, its packed metallic-roughness too, metalness up to `metal`) x vertex colour (the stand-in's colour or near white, top-light and baked occlusion),
 *  graphicMineral at `mineral`, palette tone [saturation, value], the city's air. `accent`: its one warm focal point (lumen
 *  gold, a small glowing ball of radius `r` at `at`, the piece's own space; merged into its district's lumen draw). `sink`: m
 *  the foot goes into its terrace (no float on an uneven top). `cityhero=scripted` gives the scripted heroes back. */
export interface CityGenHero { tex?: string; gain?: number; metal?: number; mineral: number; tone: [number, number]; accent?: { at: [number, number, number]; r: number }[]; sink?: number;
  /** (C2c) its maps' sizes on High (px; CITY_GEN_TEX's high where not given) */
  hi?: Partial<CityGenMaps>;
  /** (C2c) its own numbers over CITY_GEN_LOOK's (shade, fill, lit...) */
  look?: Partial<Omit<typeof CITY_GEN_LOOK, 'windows' | 'probe' | 'normalScale'>>;
  /** (C2b) its own size and place: `scale` (uniform), `turn` (radians, on top of its scripted hero's yaw), `shift` (x, z m) */
  scale?: number; turn?: number; shift?: [number, number];
  /** (C4) its lit windows' strength (x CITY_GEN_LOOK.windows; default 1): the sign-works' large panes bloomed into one slab at dusk */
  emit?: number }
export const CITY_GEN: Record<string, CityGenHero> = {
  // (the accent: where its albedo glows, import_generated.py's `glow` report: the kiln's mouth)
  // (C2b: gain 1.5 -> 2.1, the sign-works' darker albedo 2.5; tone .85 -> .45: under the warm sun the generator's warm albedo
  // read orange, saturation .69 against its neutral render's .37; measured in TASK-C2b-NOTES.md). Size and place (C2b): the
  // foundry 1.45 (13.9 m wide against the scripted 34: its bell reads from the outlook, V2) set 5 m back so its canopy stays in
  // the frame; the market turned end-on to the outlook (its 31.5 m long side had filled V2's left half), .85, 4 m west; the
  // sign-works 1.7 (7.6 m wide against 14.4). (C2c) gains and tones again with the sky probe and the lit side (sweeps sw1, sw2:
  // the market's cream awnings blew out at 2.1, the sign-works' shade fell to .22 without its own fill). (C2c) the foundry 1.02: at 1.45 its canopy (28 m up) left the outlook's frame at
  // the top at every screen size (probed: the top's screen y -.16; 1.02 puts it at about .04, the whole canopy in frame). `metal` 1: metalness as the generator painted it (C2/C2b capped it at .15:
  // no environment to reflect; the sky probe gives one now)
  foundry: { tex: 'gen-foundry', gain: 1.8, metal: 1, mineral: .12, tone: [.4, 1], look: { lit: [1.45, 1.44, 1.48] }, scale: 1.02, shift: [2, -5], accent: [] },   // (task GC1: no kiln fire; it was accent [{ at: [-.83, 3.66, -1.11], r: .55 }])
  market: { tex: 'gen-market', gain: 1.5, metal: 1, mineral: .12, tone: [.4, 1], scale: .85, turn: 1.57, shift: [-4, 0], emit: .75 },
  courier: { tex: 'gen-courier', gain: 1.7, metal: 1, mineral: .12, tone: [.4, 1] },
  signworks: { tex: 'gen-signworks', gain: 2.2, metal: 1, mineral: .12, tone: [.4, 1], look: { fill: [.24, .22, .24] }, scale: 1.7, emit: .5 },
  homestack: { tex: 'gen-homestack', gain: 1.7, metal: 1, mineral: .12, tone: [.3, 1], look: { lit: [1.25, 1.24, 1.28] } },
};
/** (C2c) the generated models' maps (authoring/city/import_generated.py: public/city/tex/<tex>-<map><px>.jpg) per tier, px, 0 for
 *  none: albedo `a`, normal `n`, packed metallic-roughness `mr` (glTF's: green roughness, blue metalness), emission mask `e` (the
 *  window glass the generator painted teal, warm glass in the albedo; lit lumen gold, CITY_GEN_LOOK.windows). High: everything
 *  the generator gave, per model (`hi`) the smallest size above which no difference shows at 2560x1440 (TASK-C2c-NOTES.md);
 *  Medium and Low are scaled down from it. `gensize=a,n,mr,e` (look-dev) sets High's for every model. */
export interface CityGenMaps { a: number; n: number; mr: number; e: number }
export const CITY_GEN_TEX: Record<CityTier, CityGenMaps> = {
  high: { a: 4096, n: 4096, mr: 4096, e: 2048 },   // (the heroes; the isles 2048: `hi`)
  medium: { a: 1024, n: 1024, mr: 1024, e: 1024 },
  low: { a: 512, n: 0, mr: 0, e: 512 },
};
/** (C2b) how a generated hero's material is lit (src/city/gen-look.ts genSurface): its own shade family (the unlit part times
 *  `shade`, turning over the lit amount `shadeTurn`; the lit part times `lit`), the painted terminator's band widened to `band` on N.L, a warm `fill`
 *  in shade (a share of its diffuse colour), a weak wash (`mineral`), the strokes' grain at `grain`, and the import's
 *  occlusion floored at `aoFloor`. `genlook=` takes any part back to C2's path (look-dev; see gen-look.ts). */
export const CITY_GEN_LOOK = {
  // (C2c, with the sky probe: its sky lights the shade as well; measured, TASK-C2c-NOTES.md, sweeps sw1/sw2) no fill, the lit side
  // x1.3: the sun-to-shade ratio 1.5-1.9 (C2b's: 1.0-1.45), the shade at or above the Conservatory's
  shade: [.92, .9, 1] as [number, number, number], shadeTurn: [0, .5] as [number, number], lit: [1.3, 1.29, 1.33] as [number, number, number], band: [-.1, .5] as [number, number],
  // (C3) fill: a rose bounce in shade (was none: cast shadows on the streets read navy-black, q5)
  fill: [.2, .13, .13] as [number, number, number], mineral: .05, grain: .5, aoFloor: .8,
  /** (C2c) the lit windows (the emission mask, `e`): lumen gold, `day` by day, `dusk` at dusk (with the mood's lamps) */
  windows: { color: '#ffc861', day: .35, dusk: 3.2 },   // (C3: dusk 2.2 -> 6; C4: 3.2: C3's captures never ran the city's tick, so its dusk was drawn with the day's .35; with the tick and the wider mask 6 bloomed into solid slabs, q2)
  /** (C2c) the sky probe (src/city/gen-probe.ts): an environment made from the mood's own sky and sun, for the generated
   *  models only (brass reads as brass, glass as glass): its reflection's strength, the normal map's strength */
  probe: { intensity: 1 }, normalScale: 1,
};
/** (C2b) the generated rock isles (Tencent HY 3D Studio from concepts/26-city-isles; authoring/city/import_generated.py with
 *  --height: public/city/city-gen-isle-<k>.glb, -low.glb, tex/gen-isle-<k>.jpg): rock with strata, a brass parapet, hangings,
 *  vines and trees, a tapering underside. Their own material (src/city/gen-look.ts, as the heroes'), `gain` and `tone` as
 *  CITY_GEN's. `top`: the walking top's height over the underside's tip (m, at scale 1, measured: the most up-facing area);
 *  `scripted`: the rock family's piece that stands in for it with `cityisle=scripted` (at `scriptedScale`, its top at the same
 *  height); `falls`: thin falls of water from a spout (the model's own space, game axes: from `at`, `length` m down, `width`
 *  wide; the city's water). No buildings on them yet (task C2b). */
export interface CityGenIsle { tex: string; gain: number; tone: [number, number]; metal?: number; top: number; scripted: string; scriptedScale: number; hi?: Partial<CityGenMaps>;
  falls?: { at: [number, number, number]; length: number; width: number }[];
  /** (C2c) the game's blossom trees (city-blossom-a/b) where the generated canopies were cut at import: [x, z, height m] on the
   *  top (the model's own space; import_generated.py's `trees` report) */
  trees?: [number, number, number][] }
export const CITY_GEN_ISLES: Record<string, CityGenIsle> = {
  // (the spout: the farthest point from the axis in the upper band of the model, two of them, front and back; one fall)
  // (C2c) the falls stronger (wider, longer, both spouts) with mist at the spouts; the trees where the canopies were; gain 1.6 ->
  // 1.35 (with the sky probe their tops read chalk-white: isles1)
  'isle-l': { tex: 'gen-isle-l', gain: 1.35, metal: 1, tone: [.6, 1], hi: { a: 2048, n: 2048, mr: 2048 }, top: 34, scripted: 'city-isle-l2-a', scriptedScale: .66,
    trees: [[-10.09, -9.93, 10.9], [13.81, -8.5, 8.4], [-15.82, .77, 11], [-11.14, 1.98, 6.6]] },
  'isle-m': { tex: 'gen-isle-m', gain: 1.35, metal: 1, tone: [.6, 1], hi: { a: 2048, n: 2048, mr: 2048 }, top: 27, scripted: 'city-isle-m2-a', scriptedScale: .6,
    falls: [{ at: [-.93, 24.2, 12.2], length: 52, width: 2.4 }, { at: [-.93, 24.2, -12.2], length: 46, width: 2 }], trees: [[.02, -.38, 9]] },
  'isle-s': { tex: 'gen-isle-s', gain: 1.35, metal: 1, tone: [.6, 1], hi: { a: 2048, n: 2048, mr: 2048 }, top: 19, scripted: 'city-isle-s1-a', scriptedScale: .7, trees: [[1.08, -.38, 11]] },
  // (C3) the whole town isle of concept 24 as one generated model (the supervisor's, 14 Dec: a domed hall, towers, terraces, a
  // teal skyway, hangings round a shallow underside; 15,095 triangles, 33 x 80 m and 40 m high at import): it reads as a town
  // from the middle distance and beyond, its trees are blobs and its buildings soft close up, so it stands only far out (never
  // near a view). `top`: estimated from the model (its glow at 25.4 m; the town's floor about 26 m over the tip)
  'town-main': { tex: 'gen-town-main', gain: 1.35, metal: 1, tone: [.6, 1], hi: { a: 2048, n: 2048, mr: 2048 }, top: 26, scripted: 'city-isle-l2-a', scriptedScale: 1.4 },
};
/** (C2b) the free isles: rock with nothing built on it, in the air round the court and toward the far districts (V4's middle
 *  and far distance; none in the arch's reveal, south-south-west, or on the way to Blossom Isle). `at`: its walking top;
 *  `from`: the lowest tier that draws it. Drawn instanced, one draw per kind (and one for the falls). */
export interface CityFreeIsle { isle: string; at: [number, number, number]; yaw: number;
  /** uniform, or (C3) [x, y, z] in the isle's own axes */
  scale: number | [number, number, number]; from?: CityTier;
  /** (C3) a district's isle: its district (the streets stand on it) and how many of the isle's trees it keeps (default all) */
  district?: string; trees?: number;
  /** (task FM1, V1-16) its trees are not drawn, their ground stays clear of streets: a landmark stands where they grew */ bare?: boolean }
export const CITY_FREE_ISLES: CityFreeIsle[] = ([
  // round the court, middle distance
  { isle: 'isle-m', at: [-100, -14, -24], yaw: .4, scale: 1 },   // (V4's left middle)
  { isle: 'isle-s', at: [70, -20, -120], yaw: 1.9, scale: 1.1 },   // (V2's upper right, V4's right)
  { isle: 'isle-s', at: [-84, -2, 52], yaw: -.7, scale: .9 },
  { isle: 'isle-l', at: [-104, -22, 6], yaw: 2.6, scale: .9 },
  { isle: 'isle-m', at: [96, -36, -66], yaw: -1.2, scale: 1.1 },
  { isle: 'isle-s', at: [-14, -30, -112], yaw: .9, scale: .85, from: 'medium' },
  // far, toward the neighbour districts and beyond
  { isle: 'isle-l', at: [-230, -20, -290], yaw: 1.1, scale: 1.6 },
  { isle: 'isle-l', at: [280, -14, -230], yaw: -2.2, scale: 1.4 },
  { isle: 'isle-m', at: [-250, 6, -70], yaw: .3, scale: 1.4, from: 'medium' },
  // (C3) the town isle twice, far: beyond the north districts (V2's upper middle, V4's top) and toward the spire quarter
  { isle: 'town-main', at: [70, -12, -300], yaw: 2.9, scale: 1.25 },
  { isle: 'town-main', at: [-60, -6, -262], yaw: -1.1, scale: 1 },
  { isle: 'isle-s', at: [-30, 10, -160], yaw: -.5, scale: 1.2, from: 'medium' },
] as CityFreeIsle[]).filter(eastOf);   // (OA1)
/** (C3) every district on generated rock: with the generated isles on (`cityrock=scripted` gives the scripted rock family
 *  back, an A/B; `cityisle=scripted` both), each terrace and district rock of CITY_TERRACES and CITY_ISLES (the court's own
 *  underside and Blossom Isle's stay) is a generated isle with its walking top at the same place and height, turned as it was,
 *  scaled to cover the same lot: the large isle (flat top about 41 m across at 1) for the terraces, the slender isle (its two
 *  falls) for the districts beside the court and to the south, the small isle under the courier tower. Their rim's parapet,
 *  hangings and vines are the district's edge; `trees`: how many of the isle's own trees stay among the streets. Drawn with
 *  the free isles (one instanced draw per kind). (The scale: the scripted piece's top radius over the generated top's, times
 *  its old [x, y, z], its depth x .85, no side under .75 of the other: TASK-C3-NOTES.md.) */
export const CITY_DISTRICT_ISLES: CityFreeIsle[] = ([
  { isle: 'isle-l', at: [-4, -20, -40], yaw: .3, scale: [1.09, .85, .82], district: 'north', trees: 1 },
  { isle: 'isle-l', at: [30, -27, -50], yaw: -.5, scale: [.95, .85, .71], district: 'north', trees: 1 },
  { isle: 'isle-l', at: [-36, -32, -62], yaw: 1.1, scale: [1.09, .94, .82], district: 'north', trees: 2 },
  { isle: 'isle-l', at: [19, -21, -50], yaw: 4.62, scale: [.8, .85, 1.05], district: 'north', trees: 0 },   // (the foundry's own step)
  { isle: 'isle-l', at: [8, -42, -86], yaw: 2.2, scale: [1.51, 1.2, 1.13], district: 'north-mid', trees: 2 },
  { isle: 'isle-l', at: [52, -50, -98], yaw: .9, scale: [1.04, .85, .78], district: 'north-mid', trees: 1 },
  { isle: 'isle-l', at: [-46, -56, -108], yaw: -.4, scale: [1.28, 1.1, .96], district: 'north-mid', trees: 1 },
  { isle: 'isle-l', at: [2, -66, -138], yaw: 1.6, scale: [1.81, 1.35, 1.36], district: 'north-far', trees: 2 },
  { isle: 'isle-m', at: [36, -22, -8], yaw: 1.7, scale: [1.9, 1.1, 1.75], district: 'east', trees: 1 },
  { isle: 'isle-m', at: [-38, -24, -12], yaw: -1.4, scale: [1.85, 1.1, 1.8], district: 'west', trees: 1 },
  { isle: 'isle-m', at: [-34, -26, 36], yaw: .6, scale: [1.9, 1.05, 1.5], district: 'south', trees: 1, bare: true },   // (task FM1, V1-16: the rowhouse's roofs went through its crown)
  { isle: 'isle-m', at: [36, -30, 42], yaw: -.8, scale: [1.9, 1.05, 1.5], district: 'south', trees: 1, bare: true },   // (task FM1, V1-16: the same, in the dome)
  { isle: 'isle-l', at: [118, -34, -132], yaw: .5, scale: [1.99, 1.49, 1.59], district: 'isle-near', trees: 2 },
  { isle: 'isle-l', at: [-120, -40, -175], yaw: 2, scale: [2.7, 1.62, 2.23], district: 'spire-quarter', trees: 2 },
  { isle: 'isle-l', at: [150, -28, -380], yaw: 1.2, scale: [3.32, 1.89, 2.49], district: 'isle-far', trees: 2 },
  { isle: 'isle-l', at: [32, -2, 82], yaw: .4, scale: [1.38, 1.08, 1.07], district: 'upper-se', trees: 1 },
  { isle: 'isle-l', at: [64, -4, -46], yaw: -.6, scale: [1, .8, .9], district: 'upper-ne', trees: 1 },
  { isle: 'isle-s', at: [14, -10, -140], yaw: .8, scale: [1.5, 1.3, 1.5], district: 'upper-n', trees: 0 },   // (the courier tower's rock)
  { isle: 'isle-l', at: [-66, 14, -40], yaw: .9, scale: [1.19, 1.0, .99], district: 'upper-nw', trees: 1 },
  { isle: 'isle-m', at: [-70, 22, -10], yaw: 2.3, scale: [2, 1, 1.8], district: 'upper-w', trees: 1 },
] as CityFreeIsle[]).filter(eastOf);   // (OA1)
/** the parts of the heroes that move: a piece instanced at `slots` (the building's own space, before its turn), each sliding
 *  `travel` m up and back over `period` s, out of step (city.ts movingParts); `hero`: whose part it is (C2: off while that
 *  hero is its generated model) */
export interface CityMover { piece: string; at: [number, number, number]; yaw?: number; slots: [number, number, number][]; travel: number; period: number; from?: CityTier; hero?: string }
export const CITY_MOVERS: CityMover[] = ([
  { piece: 'city-hero-signworks-pane', at: [22, -2, 80], yaw: Math.PI + .3, slots: SIGN_PANES, travel: .6, period: 14, hero: 'signworks' },
] as CityMover[]).filter(m => !m.hero || CITY_HEROES.some(h => h.name === m.hero));   // (OA1)

/** the rest of each terrace's top: houses, towers and gardens placed by rule (src/city/city.ts expandLots: each lot puts
 *  `count` pieces from `mix` inside the ellipse rx x rz around `at`, none closer than their footprints, every door turned
 *  toward the court within `turn` radians, scale 0.9-1.1; `seed` makes it the same every time). Pieces already placed by
 *  hand on the terrace are kept clear of. The expanded table is window.__vlCity.places. */
export interface CityLot { at: [number, number, number]; rx: number; rz: number; count: number; mix: [string, number][]; district: string; seed: number; turn?: number;
  /** no piece's top above this height (y): the steps beside the court stay under its rail, so the court keeps the frame */
  maxTop?: number }
const HOMES: [string, number][] = [['city-home-a', 3], ['city-home-b', 3], ['city-home-c', 2], ['city-tower-a', 1.5], ['city-tower-b', 1], ['city-garden-a', 1.2], ['city-signworks-a', .4], ['city-dome-b', .3]];
const TALL: [string, number][] = [['city-home-b', 2.5], ['city-tower-a', 1.2], ['city-tower-b', 1], ['city-tower-c', .6], ['city-home-a', 2], ['city-home-c', 1.5], ['city-dome-b', .6], ['city-garden-b', 1], ['city-garden-a', .8]];
// (C1c) every lot thinned by about a third (value design: at least 40% of each frame quiet; fewer, better things)
export const CITY_LOTS: CityLot[] = ([
  { at: [-4, -20, -40], rx: 20, rz: 11, count: 6, mix: HOMES, district: 'north', seed: 11, maxTop: -6 },
  { at: [30, -27, -50], rx: 17, rz: 12, count: 5, mix: HOMES, district: 'north', seed: 12, maxTop: -4 },
  { at: [-36, -32, -62], rx: 20, rz: 14, count: 6, mix: TALL, district: 'north', seed: 13 },
  { at: [8, -42, -86], rx: 27, rz: 16, count: 8, mix: TALL, district: 'north-mid', seed: 14 },
  { at: [52, -50, -98], rx: 20, rz: 14, count: 5, mix: HOMES, district: 'north-mid', seed: 15 },
  { at: [-46, -56, -108], rx: 23, rz: 16, count: 6, mix: TALL, district: 'north-mid', seed: 16 },
  { at: [2, -66, -138], rx: 32, rz: 18, count: 8, mix: TALL, district: 'north-far', seed: 17 },
  { at: [36, -22, -8], rx: 14, rz: 18, count: 4, mix: TALL, district: 'east', seed: 18, maxTop: 1 },
  { at: [-38, -24, -12], rx: 14, rz: 20, count: 4, mix: TALL, district: 'west', seed: 20, maxTop: 1 },
  { at: [-34, -26, 36], rx: 16, rz: 12, count: 3, mix: TALL, district: 'south', seed: 22, maxTop: 4 },
  { at: [36, -30, 42], rx: 16, rz: 12, count: 3, mix: TALL, district: 'south', seed: 23, maxTop: 4 },
  { at: [118, -34, -132], rx: 36, rz: 28, count: 7, mix: TALL, district: 'isle-near', seed: 24 },
  { at: [-120, -40, -175], rx: 46, rz: 38, count: 6, mix: TALL, district: 'spire-quarter', seed: 25 },
  { at: [150, -28, -380], rx: 62, rz: 44, count: 7, mix: TALL, district: 'isle-far', seed: 26 },
  // (C1b) the upper town's streets
  { at: [32, -2, 82], rx: 22, rz: 16, count: 4, mix: TALL, district: 'upper-se', seed: 31 },
  { at: [64, -4, -46], rx: 18, rz: 16, count: 4, mix: TALL, district: 'upper-ne', seed: 32 },
  { at: [-66, 14, -40], rx: 21, rz: 17, count: 5, mix: TALL, district: 'upper-nw', seed: 33 },
  { at: [-70, 22, -10], rx: 15, rz: 13, count: 3, mix: HOMES, district: 'upper-w', seed: 34 },
] as CityLot[]).filter(keepCity);   // (OA1)
/** (C3) the streets from the generated kit: with the generated heroes on (`citystreet=scripted` gives the scripted streets
 *  back, an A/B), every lot is filled from the five generated buildings instead of the scripted families, and the scripted
 *  landmarks of the families in CITY_STREET_SWAP stand as a generated building in the same place. The first look on the RTX
 *  (14 Dec) read every non-hero building as a scripted toy; retired here, worst first: the towers (the leaning block on V4's
 *  right), the homes (plain boxes), the rowhouses, the domes, the market, foundry and sign-works families. The spires (the
 *  spire quarter's skyline) and the gardens stay. Each kind: its footprint's radius and height at scale 1 (m, the import's
 *  size_m), the scales it takes in a street (`scale`, uniform; the lot's maxTop can lower it, never under the least), and
 *  its weight in the two mixes. Drawn instanced, one draw per kind, each copy a shade apart (CITY_STREET_LOOK). */
export interface CityStreetKind { foot: number; height: number; scale: [number, number]; homes: number; tall: number;
  /** (C4) a lone tall kind: at most one per lot, and only on the lot's far half (fewer lone towers) */
  tower?: boolean }
export const CITY_STREET_KIT: Record<string, CityStreetKind> = {
  homestack: { foot: 5.4, height: 25, scale: [.5, .9], homes: 3, tall: 2.4 },
  signworks: { foot: 4.2, height: 18.8, scale: [.6, 1], homes: 2.4, tall: 1.6 },
  foundry: { foot: 7.3, height: 19.5, scale: [.5, .85], homes: 1.3, tall: 1 },
  market: { foot: 12.5, height: 16.8, scale: [.45, .62], homes: .8, tall: .7 },
  courier: { foot: 6.6, height: 44.7, scale: [.45, .7], homes: .05, tall: .3, tower: true },   // (C4: .15/.6 -> .05/.3, one a lot)
};
/** (C4) the streets massed into rows (src/city/city.ts streetRows, with the generated streets): each lot's buildings stand side
 *  by side in rows round its edge, doors toward the lot's middle, which stays open paving (the square); the side toward the
 *  court is left open over `mouth` radians each way (the square's mouth: the court looks in, and no row stands between it and
 *  the square). Each row: on the ellipse at `ring` of the lot's radii (less each building's footprint), from `from` of the
 *  lot's depth away from the court (0 near edge, 1 far edge), its heights lifted by `lift` of the kind's scale range: the outer
 *  row on the edge, taller; an inner row on the far half, lower, so the heights step. Neighbours packed at `pack` of their
 *  footprints' radii (irregular buildings: their bounding circles overlap) and `gap` m; every `laneEvery` buildings a lane
 *  `lane` m wide, with a hanging line across it or a tree (`laneKit`, by turns). Heights step up away from the court (a
 *  building's scale from its kind's least near to its most far, give or take `jitter` of the range). In the square, `stalls`
 *  market stalls by its mouth. Medium and Low keep a share as before (CITY_TIERS lots). */
export const CITY_STREET_ROWS = { pack: .72, gap: .4, laneEvery: 4, lane: 5.5, jitter: .25, stalls: 0,   // (task GC1: no market stalls; nothing here is for sale)
  rows: [{ ring: 1, from: 0, lift: .15, mouth: .8 }, { ring: .58, from: .5, lift: -.3, mouth: 1.3 }],
  laneKit: ['city-street-b', 'city-blossom-a', 'city-street-b', 'city-blossom-b'], stall: 'city-street-a' };
/** (C3) a scripted landmark of these families (its piece's name without the variant) stands as this generated kind at this scale */
export const CITY_STREET_SWAP: Record<string, [string, number]> = {
  'city-home': ['homestack', .55], 'city-rowhouse': ['market', .5], 'city-tower': ['courier', .6], 'city-dome': ['foundry', .72],
  'city-market': ['market', .6], 'city-foundry': ['foundry', .8], 'city-signworks': ['signworks', .9],
};
/** (C3) each street copy's tint (linear rgb multipliers about white: rose, cream, lilac, warm, pale) and gain (the range a
 *  copy's gain is drawn from), so a street does not read as copies; the foot sunk `sink` m into an uneven top */
/** (C4) in the family of the heroes' lit stone: the copies read dark brown and navy on the RTX (14 Dec; measured V2 morning
 *  streets lum .314 against the heroes' .42, V4 .34 against .53): a rose-cream tint and a gain (`base` times each copy's own,
 *  drawn from `gain`), their own fill in shade and lit side (`fill`, `lit`, as CITY_GEN_LOOK's), the tone [saturation, value] of every copy, and
 *  their navy (the generator's dark blue roofs: hue `navy` [from, to] deg, value under `navyV`) turned toward dusk violet
 *  (`violet`) by `navyK` and lifted to at least `navyLift` of the violet's value. All per copy in the street material. */
export const CITY_STREET_LOOK = { tints: [[1.08, .97, .93], [1.06, 1.01, .92], [1.04, .97, 1.0], [1.08, 1, .9], [1.05, 1, .97]] as [number, number, number][],
  gain: [.92, 1.08] as [number, number], base: 1.35, fill: [.68, .55, .56] as [number, number, number], lit: [1.12, 1.11, 1.15] as [number, number, number], tone: [.23, 1] as [number, number],   // (q1-q3: V2, sun-side heavy, read .07 over the heroes, V4, half shade, .1 under: the sun side lower (lit, every kind's own), the shade side lifted; sat over at dusk)
  navy: [190, 250] as [number, number], navyV: .5, violet: '#7c6aa8', navyK: .85, navyLift: 1, sink: .3 };   // (q4: V4 looks down on the roofs: violet '#6a5896' x .85 kept it .08 under the heroes)
/** (C4) lanterns (the street kit's lantern post, city-street-c) along the bridges' edges and the terraces' rims, from data:
 *  every `bridgeEvery` m on both edges of each bridge; on each district's isle every `rimEvery` m round its rim (found from
 *  the isle's own model: the top's edge at the walking height), `rimIn` m inside it; and a halo of lamp light round each lit
 *  lantern (one draw of soft points, `halo`: size m, colour, by day and at dusk, with the mood's lamps). `from`: the tiers. */
export const CITY_LANTERNS = { piece: 'city-street-c', bridgeEvery: 9, rimEvery: 8, rimIn: 1.4, from: 'medium' as CityTier,
  halo: { size: 2.4, color: '#ffc46a', day: 0, dusk: 1, at: [.7, 3.0, 0] as [number, number, number] } };
/** (C4) the generated isles' tops keep their paving: the court's slabs (paint.ts pavingTile) multiplied into the up-facing
 *  surfaces near the walking top (`k` of it, on faces whose normal's y is over `up` [from, to]) at `metres` a repeat, with a
 *  warm stone `tint` (linear) and the top's value `topV` (the tops read chalk-white from the outlook: lum .62 against the
 *  heroes' .42, V2 morning) */
export const CITY_ISLE_TOP = { k: .8, up: [.72, .92] as [number, number], metres: 7, tint: [1.0, .9, .84] as [number, number, number], topV: .8 };
/** (C4) the court's own isle: with the generated rock on, the court stands on a generated large isle, scaled to it (its top
 *  an oval about 25 x 30 m, just round the court's 18 x 22 m slab's corners) and its walking top 4.2 m under the court's
 *  floor: from the outlook rail (V2) the top falls behind the slab's edge (q1: at 2.6 m under, 33 x 35 m, it showed as a flat
 *  plane over the lower town's near field); the court's floor, walls and colliders do not move; the scripted drum
 *  (city-underside-a) is not drawn. `cityrock=scripted` gives the drum back. */
export const CITY_COURT_ISLE: CityFreeIsle = { isle: 'isle-l', at: [0, -4.2, -1], yaw: 0, scale: [.62, .9, .74], district: 'court', trees: 0 };
/** (C4) the court's scenery's own last scripted rock in the wide view (V4): the painted landmarks' hero island (src/painted-
 *  landmarks.ts: one mesh of green-topped rock and its great tree at -26, 30, -150, x1.3, and its falls), hidden with the
 *  generated rock on (names, as CITY_RETIRE) and stood again as a generated large isle with its blossom trees (CITY_HERO_ISLE) */
export const CITY_ROCK_RETIRE: string[] = ['HeroIsland', 'HeroFalls', 'far-isle*' /* (task ST4, V7-22, V7-09) the painted landmarks' small far islands and their trees: plain cones and round green lumps beside the generated isles */];
export const CITY_HERO_ISLE: CityFreeIsle = { isle: 'isle-l', at: [-26, 31, -150], yaw: 2.4, scale: [1.6, 1.3, 1.6], district: 'hero-isle' };

/** each piece's height (m, at scale 1), for a lot's maxTop */
export const CITY_HEIGHT: Record<string, number> = {
  'city-home-a': 9.5, 'city-home-b': 13.5, 'city-home-c': 8.1, 'city-tower-a': 22, 'city-tower-b': 29.7, 'city-tower-c': 37.5, 'city-garden-a': 6.8,
  'city-garden-b': 5.2, 'city-signworks-a': 12.2, 'city-signworks-b': 13, 'city-dome-a': 16.6, 'city-dome-b': 14,
};
/** each piece's footprint radius (m), for the lots' spacing */
export const CITY_FOOTPRINT: Record<string, number> = {
  'city-home-a': 4.2, 'city-home-b': 5, 'city-home-c': 5, 'city-tower-a': 3.6, 'city-tower-b': 4.2, 'city-tower-c': 4.6, 'city-garden-a': 4.3,
  'city-garden-b': 4, 'city-signworks-a': 5.6, 'city-signworks-b': 5.2, 'city-dome-a': 6.2, 'city-dome-b': 4.3, 'city-rowhouse-a': 9, 'city-rowhouse-b': 11,
  'city-market-a': 11, 'city-market-b': 15, 'city-foundry-a': 12, 'city-foundry-b': 15, 'city-stairs-a': 8, 'city-stairs-b': 11, 'city-spire-a': 7.5,
  'city-spire-b': 6.5, 'city-spire-c': 5.5,
  // (C1b) the heroes
  'city-hero-foundry-a': 17, 'city-hero-market-a': 18, 'city-hero-courier-a': 9, 'city-hero-signworks-a': 8, 'city-hero-homestack-a': 7.5,
};

/** ribbon bridges of hard light (a deck of light between two cream edge ribbons, people as far dots on them): from, to,
 *  how high the ribbon bows (m, negative sags), width (m); the court's ones leave from below its drop, never from its walk */
export interface CityBridge { from: [number, number, number]; to: [number, number, number]; bow: number; width: number; district: string; people?: number }
export const CITY_BRIDGES: CityBridge[] = ([
  // (C1b, rule 5: fewer, wider bridges that lead toward each view's focal point) the lower town's spine: from under the
  // court's cradle down the steps toward the far district (the outlook's eye travels down it)
  { from: [-4, -20, -28], to: [-4, -3.2, -14.5], bow: 2, width: 3.2, district: 'north', people: 4 },
  { from: [-30, -32, -76], to: [-12, -42, -80], bow: -2, width: 3.2, district: 'north-mid', people: 3 },
  { from: [6, -42, -104], to: [4, -66, -120], bow: 6, width: 3.6, district: 'north-far', people: 4 },
  // toward Blossom Isle (its rock at 0, 48): from both south terraces to under its landing
  { from: [-18, -26, 38], to: [-8, -6, 46], bow: 4, width: 3.0, district: 'south', people: 3 },
  { from: [20, -30, 44], to: [8, -7, 50], bow: 4, width: 3.0, district: 'south', people: 3 },
  // out to the neighbour districts (they lead to the spire quarter on the outlook's left horizon)
  { from: [70, -50, -104], to: [92, -34, -124], bow: 8, width: 3.6, district: 'isle-near', people: 4 },
  { from: [-70, -56, -120], to: [-86, -40, -150], bow: 10, width: 4.0, district: 'spire-quarter', people: 4 },
  // the upper town, overhead: from the north-west terrace to the courier tower's rock (the bell garden's eye goes along it
  // to the tower in the arch), and from the west step high over the court's west side to the south-east terrace
  { from: [-58, 14, -50], to: [6, -9, -134], bow: 10, width: 3.6, district: 'upper-n', people: 4 },
  { from: [56, -4, -56], to: [22, -9, -134], bow: 12, width: 3.6, district: 'upper-n', people: 3 },
] as CityBridge[]).filter(b => b.from[0] <= OA_CITY_OUT.east && b.to[0] <= OA_CITY_OUT.east);   // (OA1)

/** (C1c) mooring lines of light from isle to isle (concepts/24): thin hard-light bands sagging between the isles' walls,
 *  `sag` m at their middle; drawn with the bridges' rims (no extra draw) */
export interface CityMooring { from: [number, number, number]; to: [number, number, number]; sag: number }
const moor = (a: [number, number, number], b: [number, number, number], ra: number, rb: number, sag: number, drop = 3): CityMooring => {
  const dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  return { from: [a[0] + ux * ra, a[1] - drop, a[2] + uz * ra], to: [b[0] - ux * rb, b[1] - drop, b[2] - uz * rb], sag };
};
export const CITY_MOORINGS: CityMooring[] = ([
  moor([-4, -20, -40], [-36, -32, -62], 18, 19, 4), moor([30, -27, -50], [52, -50, -98], 17, 18, 5), moor([8, -42, -86], [2, -66, -138], 22, 26, 6),
  moor([-36, -32, -62], [-46, -56, -108], 18, 20, 6), moor([52, -50, -98], [118, -34, -132], 18, 34, 9), moor([-46, -56, -108], [-120, -40, -175], 22, 40, 10),
] as CityMooring[]).filter(m => m.from[0] <= OA_CITY_OUT.east && m.to[0] <= OA_CITY_OUT.east);   // (OA1)

/** what moves in the air: lanes of small craft (closed loops through the points, `craft` of them, m/s), kites over the
 *  terraces (swaying on their lines of light), lamp drones drifting in small circles */
export interface CityLane { points: [number, number, number][]; craft: number; speed: number; from?: CityTier }
export const CITY_LANES: CityLane[] = [
  { points: [[-60, -12, -30], [0, -10, -24], [60, -14, -36], [80, -24, -90], [10, -28, -112], [-70, -22, -90]], craft: 6, speed: 9 },
  { points: [[-40, -34, 0], [-10, -32, 24], [40, -38, 30], [70, -44, -40], [20, -48, -60], [-50, -44, -50]], craft: 4, speed: 7 },
  { points: [[-70, 9, 60], [-20, 14, 34], [40, 10, 28], [90, 4, 70], [30, 2, 120], [-50, 6, 110]], craft: 3, speed: 8 },
  { points: [[-120, -20, -150], [-40, -16, -170], [60, -24, -170], [120, -14, -100], [40, -6, -60], [-60, -8, -80]], craft: 4, speed: 12, from: 'medium' },
  // (C1b) craft passing over the court at height, between the upper terraces
  { points: [[-70, 30, -14], [-20, 34, 10], [30, 30, 40], [60, 26, 0], [40, 30, -50], [-30, 34, -40]], craft: 3, speed: 10 },
];
export const CITY_KITES: { at: [number, number, number]; line: [number, number, number] }[] = ([
  { at: [-8, -6, -48], line: [-6, -20, -44] }, { at: [26, -10, -58], line: [30, -27, -54] }, { at: [-34, -16, -70], line: [-36, -32, -64] },
  { at: [10, -24, -94], line: [8, -42, -88] }, { at: [44, -8, -6], line: [38, -22, -8] }, { at: [-40, -8, -18], line: [-38, -24, -14] },
  { at: [-30, -12, 30], line: [-32, -26, 34] }, { at: [50, -32, -104], line: [52, -50, -98] },
  { at: [-16, 7, 34], line: [-30, -26, 38] }, { at: [24, 4, 38], line: [36, -30, 44] },
] as { at: [number, number, number]; line: [number, number, number] }[]).filter(eastOf);   // (OA1)
export const CITY_DRONES: { at: [number, number, number]; r: number }[] = ([
  { at: [-2, -14, -36], r: 6 }, { at: [24, -20, -48], r: 5 }, { at: [-30, -24, -58], r: 7 }, { at: [8, -34, -84], r: 8 }, { at: [36, -16, -6], r: 5 },
  { at: [-36, -18, -10], r: 5 }, { at: [-32, -20, 34], r: 5 }, { at: [34, -24, 40], r: 5 }, { at: [50, -44, -96], r: 6 }, { at: [-44, -48, -104], r: 6 },
] as { at: [number, number, number]; r: number }[]).filter(eastOf);   // (OA1)

/** the cloud sea under the city (kit/cloud-sea top and base): lowered so the lower town's 20-80 m stand above its crowns
 *  (the court's sea has its crowns at -10 m); the deepest step's feet stay in it */
export const CITY_SEA = { top: -60, base: -122 };

/** what the city replaces (hidden, not removed): the skyline's painted cards of the lower town and its far spires (court
 *  kit); the clouds and landmarks stay. (The vista's old far districts, vista.ts, are not built at all behind the switch.) */
export const CITY_RETIRE = ['skyline-terraces', 'skyline-spires', 'skyline-lights', 'skyline-words',
  // (C1b, the court's edge) the court kit's kites and their lines ran down to where the old painted terraces stood; the
  // city's own kites (CITY_KITES) fly over the real terraces instead
  'kit-kite-lines', 'kit:kite:*', 'kit:kite_lod1:*'];
/** (C1b) moved when the city is in: the falls' mist sat at the old cloud crowns (-9 m); it goes down to the city's sea */
export const CITY_SHIFT: { name: string; dy: number }[] = [{ name: 'water-mist', dy: -51 }];

/** (C3) the city's air and light per time of day: what `?city=1` lays over the game's moods (src/main.ts, the one hook outside
 *  src/city/: the moods with these merged in; the sky-mood kit blends them with the hour like any mood value, and the city
 *  reads its own keys from the blended state). The first look on the RTX (14 Dec) washed everything past the rail to pale
 *  lavender: the game's air was tuned for the court's sea (crowns at -10 m), and three layers of it (the scene's fog, the
 *  height band at -14 m and the city's own air from 45 m) stacked over the lower town at 20-80 m below. Here the scene's fog
 *  is thinner and warm, the height band sits on the city's own sea (CITY_SEA top -60 m), and the city's own air starts
 *  farther out and is warm: peach-gold toward the sun, rose-peach away from it (dusk: violet away, ember toward). The key is
 *  a little lower and warmer, the bounce in shade rose (dusk: violet), the hemisphere's ground warm.
 *  City keys (read by src/city/city.ts): (C4) `citySeaSun`, `citySeaHorizon`, `citySeaMid` (the cloud sea's own sun, horizon
 *  and sky in the city: every mood has them, as the sky-mood blends every key of the first mood); `cityAir` (the air away from the sun), `cityAirSun` (toward it; the share by
 *  pow(cos, `cityAirSunPow`)), `cityAirFrom` (m where it starts), `cityAirPer30` (the share each further 30 m takes),
 *  `cityAirMax`; `cityShadow` (the city's own cast shadows' strength, 0..1, city-shadow.ts). */
export const CITY_MOODS: Record<string, Record<string, string | number | [number, number, number]>> = {
  morning: {
    // (task OA1, 20 Dec: the sky and light of painting 34: a saturated blue sky, a warm low sun from the west, violet shadows,
    // coral and cream holding their colour; no sand haze over everything. Was: sun [-16, 12, 7] '#ffe0b8' 3.55, zenith
    // '#4f7fc4', mid '#a9c0e6', horizon '#ffd9b0', fog '#c1ceee' .0033, shade '#8179cc' .66, air '#b7bfea' max .72)
    sunDir: [-16, 9, 7], sunColor: '#ffd59e', sunIntensity: 3.7,
    zenith: '#1a56c0', mid: '#5c98e2', horizon: '#ffe0b0', below: '#cfc0e6',
    hemiSky: '#9cc0ff', hemiGround: '#ff8a72', hemiIntensity: .3,
    fog: '#9fbdea', fogDensity: .0022,
    shade: '#7462d2', shadeK: .62, inscatter: '#ffe2ae',
    band: '#b8c2ee', bandK: .005, bandY: -62,
    cityAir: '#9dbbeb', cityAirSun: '#ffe0aa', cityAirSunPow: 3, cityAirFrom: 90, cityAirPer30: .09, cityAirMax: .6, cityShadow: .6,
    citySeaSun: '#ffd8a6', citySeaHorizon: '#ffe4bc', citySeaMid: '#8fb6e8',
  },
  afternoon: {
    fog: '#eec0a0', fogDensity: .0026, shade: '#bb92c2', hemiGround: '#a07480',
    band: '#e8c4b4', bandK: .006, bandY: -62,
    cityAir: '#f2cdb4', cityAirSun: '#ffcf8e', cityAirSunPow: 3, cityAirFrom: 120, cityAirPer30: .09, cityAirMax: .72, cityShadow: .7,
    citySeaSun: '#ffb870', citySeaHorizon: '#ffcf96', citySeaMid: '#a3bfdc',   // (C4: the afternoon's own)
  },
  dusk: {
    below: '#7a5c98', fog: '#9a7aac', fogDensity: .0028,
    band: '#8c6cae', bandK: .006, bandY: -62,
    cityAir: '#8e6fa8', cityAirSun: '#ff9f72', cityAirSunPow: 3, cityAirFrom: 110, cityAirPer30: .1, cityAirMax: .75, cityShadow: .8,
    // (C4) the sea at dusk toward violet-rose cloud (the RTX read it rust-brown: the orange sun on its crowns and the orange
    // horizon in its distance): its own sun rose, its horizon and sky rose-violet
    citySeaSun: '#ffb4b4', citySeaHorizon: '#eaa6b6', citySeaMid: '#a07cb2',   // (q1: '#f2a0b6' / '#d494b8' / '#7a62aa' read magenta-violet; q2 lilac)
  },
};

/** (C3) the city's own sun shadow (src/city/city-shadow.ts): a depth map from the sun over the city, `half` m each way round
 *  `centre` (the lower town, the districts beside the court and the near isles), its size per tier (px), the soft edge's
 *  radius (m), the depth bias (m); redrawn only when the sun turns. Strength per mood: CITY_MOODS `cityShadow`. `noCast`: the
 *  court's own rock casts none (the low morning sun from the south laid it over the whole lower town below the outlook, q3: the
 *  middle band fell to lum .41 against the target's .47; the court's buildings, not in the city, cast none either), nor do the
 *  two high isles west of the court (q4: from the west at 19 degrees their shadows covered the same streets again). */
export const CITY_SHADOW = { centre: [0, -30, -70] as [number, number, number], half: 230, size: { high: 4096, medium: 2048, low: 1024 } as Record<CityTier, number>, soft: .7, bias: .5, noCast: ['court', 'upper-nw', 'upper-w'] };

/** how the city is drawn */
export const CITY_LOOK = {
  /** the windows' gold by day and at dusk (x the mood's lamps), and the hard light's teal */
  window: '#ffbf66', windowDay: .45, windowDusk: 1.6, light: '#14c4b4', lightGlow: 1.15,
  /** (C1b) lumen gold, the heroes' one warm focal accent (a bell's pour), by day and at dusk */
  lumenDay: 1.25, lumenDusk: 1.9,
  /** the brass's stepped specular band (the specular allowlist, as the court kit's) */
  band: { k: .08, at: .94, soft: .02, color: '#f2d49a' },
  /** the painted district-scale tileable over the vertex colours: metres per repeat, and its texture size per tier */
  tileMetres: 4,
  /** rule 7: the extra air past `from` m (each further 30 m takes `per30` of the air's colour, at most `max`) */
  air: { from: 45, per30: .15, max: .8 }, tileSize: { high: 512, medium: 256, low: 128 } as Record<CityTier, number>,   // (C1b: air stronger; C1c: stronger again, three planes: the isles at 200 m and beyond fall to two pale values)
  /** (C1b) the material families' painted tiles (the kit's): metres per repeat; grown alloy's and lantern glass's bands */
  /** (C1c) graphicMineral's strength (the Conservatory's wash and grain) per material; metres per repeat of the tops' paving
   *  and of the rock's strata tile; the thin falls: tint, opacity, streak metres per repeat, how fast they fall (m/s), mist */
  mineral: { rock: .16, pave: .13, stone: .12, body: .12, weft: .1, alloy: .08 } as Record<string, number>, paveMetres: 5, rockMetres: 3.5,
  /** (C1c) the rock's warm lift in shade (an emissive floor under the painted shade's blue bounce) */
  rockLift: '#5a3036',
  /** (C1c, the draw budget: 160 over switch-off) what a far district's materials fold into (CITY_TIERS foldDistricts) */
  farFold: { city_pave: 'city_rock', city_stone: 'city_rock', city_body: 'city_rock', city_alloy: 'city_rock', city_weft: 'city_rock', city_glass: 'city_rock',
    city_brass: 'city_rock', city_lumen: 'city_window', city_light: 'city_window' } as Record<string, string>,
  /** (C1c) palette discipline (the targets' saturation: dusty rose stone, cream, brass, dusk violet in shade; no loud purple or
   *  orange planes): each material's saturation (1 as authored) and value, applied in its shader */
  tone: { city_weft: [.55, 1.04], city_body: [.78, 1], city_stone: [.85, 1], city_alloy: [.85, 1], city_lumen: [.8, 1], city_window: [.85, 1] } as Record<string, [number, number]>,
  water: { color: '#eef4f6', opacity: .78, metres: 6, speed: 7, mist: .5 },
  familyMetres: { saidstone: 2, bellbrass: 1.5, alloy: 2, weft: 1 } as Record<string, number>,
  alloyBand: { k: .04, at: .95, soft: .02, color: '#f4ead6' }, glassBand: { k: .12, at: .9, soft: .03, color: '#cfe4ee' },
  /** the bridges: deck (hard light, seen through), edges (cream), people (shadow ink and cream dots) */
  bridgeDeck: .34, bridgeEdge: '#f4ead6', people: ['#2c2350', '#f4ead6', '#d98a6a', '#5b4a8e'],
};

/** per tier: the share of the lots' pieces kept, whether lanes, kites and drones move, how many craft (High is everything;
 *  Medium is High thinned; Low is the same city reduced, not the old cards) */
const FAR_DISTRICTS = ['isle-near', 'spire-quarter', 'isle-far', 'north-far'];
export const CITY_TIERS: Record<CityTier, { lots: number; craft: number; kites: boolean; drones: boolean; people: number; nearIsles: string[] | 'all'; foldDistricts: string[]; byDistrict: boolean; fold?: Record<string, string> }> = {
  // (C1c) foldDistricts: the districts drawn with the folded materials (CITY_LOOK.farFold)
  // (C1c) nearIsles: the districts whose isles keep their full rock (`-a`); every other isle is drawn with its far copy (`-b`)
  // (C4) byDistrict: the street copies and the generated isles drawn one instanced draw per kind and district (the camera culls
  // a district's copies), or one per kind on Low. Low folds every district (CITY_LOOK.farFold).
  // The fixed views record the cost of this choice for comparison across builds.
  high: { lots: 1, craft: 1, kites: true, drones: true, people: 1, nearIsles: 'all', foldDistricts: FAR_DISTRICTS, byDistrict: true },
  medium: { lots: .65, craft: .6, kites: true, drones: true, people: .6, nearIsles: ['north', 'court', 'upper-se', 'east', 'south'], foldDistricts: FAR_DISTRICTS, byDistrict: true },
  low: { lots: .35, craft: .34, kites: false, drones: false, people: 0, nearIsles: [], foldDistricts: [...FAR_DISTRICTS, 'north-mid', 'upper-ne', 'upper-nw', 'upper-w', 'north', 'east', 'west', 'south', 'upper-se', 'upper-n', 'court', 'hero-isle'], byDistrict: false,
    // (C4) on Low a folded district is one draw: its leaves and its scripted pieces' lit glass fold into the rock too (followed
    // through farFold: lumen and hard light go to the windows, the windows to the rock)
    fold: { city_leaf: 'city_rock', city_window: 'city_rock' } },
};

// ──────────────────────────────── (task OA1, 20 Dec) the opening area remade around the wall of water ────────────────────────
// Paintings 39 (this court) and 34 (the town): the court open to the east, a low rail, and beyond it the lake rising as a wall
// of deep turquoise water that bends over the top of the sky with the far shore's white terraces and red trees hanging in the
// sun; three depths of town (the great red tree's canopy and the kite-maker's stall; winged coral halls stepping up on
// terraces; the water and the shore). Built by src/city/court-place.ts, in the level with or without the film.

/** the wall of water (kit/lake-wall.ts): it rises EAST of the court (from the first view, looking north, it fills the right of
 *  the frame and bends over the top right, as in both paintings; the film's board 2, north of the city looking south, sees it
 *  on its left beside the city). Its foot comes out of the cloud sea 100 m east of the court, its bend's radius 230 m: at
 *  the court's eye level it is about 260 m off, its crest (where the far shore begins) about 25 degrees up from the first
 *  view, overhead 400 m up at the end of its sweep; it runs 4 km along. */
export const OA_WALL = {
  foot: [66, -60, -120] as [number, number, number], toward: [1, 0] as [number, number], radius: 215, sweep: 3.0, width: 4200, ends: .16,
  // (third pass) its depth written: the cloud sea stops at it (the lake, OA_LAKE, runs to where it rises)
  depthWrite: true,
  // (second pass) the land painted in three related tones (cream terraces, gardens, ochre paths) with violet shade under each
  // riser; pale shallows, a foam rim and the town's warm reflection under the waterline. No boxes or balls on it: the town
  // itself is the Meshy pieces' small copies, placed in rows along the curve by court-place.ts (OA_SHORE)
  colors: { deep: '#06627e', mid: '#109fb4', high: '#5fd8d2', foam: '#f4fcff', haze: '#a9cdee', sunlit: '#fff0cf',
    land: '#9fb27e', landLit: '#f2e6cd', garden: '#a3b682', path: '#e4c99e', shade: '#a090c8', shallow: '#bff1e5', reflect: '#ffdcbc' },
  shore: { from: .5, buildings: 0, trees: 0, cypresses: 0, seed: 4000, spread: .3, haze: .12 },
  riders: 4, rider: { size: 4, wake: 220 }, haze: .3,
};
/** (second pass) the far shore's town on the wall: rows along the curve, one per terrace (`row` m apart up the land), each a
 *  string of houses `gap` m apart where the town noise says there is town (thinning up the land over `thin` m), with red
 *  tree masses and cypresses between, and now and then a hall; the Meshy pieces' -mini copies, instanced (one draw each).
 *  Sizes in metres (a house reads as a house from the court, 300-400 m off) */
export const OA_SHORE = {
  row: 17, rows: 22, gap: 30, thin: 120, seed: 4100, towns: .55, jitter: 11,
  house: { size: [22, 32] as [number, number], colors: ['#ffffff', '#fff6ea', '#fbeee4', '#f2ecf4'], glow: .5 },
  hall: { every: 34, size: [34, 48] as [number, number] },
  tree: { per: .8, size: [13, 30] as [number, number], colors: ['#ffffff', '#ffd8d0', '#f0c0c8'] },
  cypress: { per: .55, height: [12, 20] as [number, number], colors: ['#2f5a3c', '#284d36', '#3b6644'] },
  max: { house: 520, hall: 30, tree: 520, cypress: 380 },
  // (third pass) most houses are a painted facade (court-paint.ts facadeGeometry: a folded cream front, a coral roof edge, warm
  // lit windows; made in code, no download) facing the viewer; in terraces of 3-7 with gardens of trees between
  facade: { share: 1, tall: [.62, .78] as [number, number], roofs: ['#f07a5c', '#e8604e', '#f59a6e', '#e2566a', '#f2876e'],
    wallGlow: .38, winGlow: 1.7 },
  terrace: [3, 7] as [number, number], garden: [28, 70] as [number, number],
};
/** (third pass) the hanging isles' rock (court-paint.ts warmRock): cream to rose in light, violet in shade */
export const OA_ISLE_ROCK = { lit: '#fff0dc', mid: '#f4c2b2', shade: '#b483ac', glow: .55 };   // (fourth pass: shade rose-violet)
/** (third pass) the lake between the court's edge and the wall's foot (painting 39: the wall rises out of a lake): a calm painted
 *  sheet 4 m above the cloud sea's crowns (CITY_SEA.top -60; nearer, its skip test lets the sea through) reaching under the
 *  wall's foot to where the wall's bend crosses it (x ~107; the wall writes its depth, OA_WALL.depthWrite, so the sea stops there); the cloud sea stays on the other
 *  sides. x: from under the court's east edge to past the foot (the wall rises out of it there); z: its length along the wall */
export const OA_LAKE = { x: [9, 108] as [number, number], z: [-600, 600] as [number, number], y: -56,
  near: '#2a9fb4', far: '#108fa8', foot: '#0a6f88', light: '#8fe6e0', glint: '#fff6e0', town: '#ffd9c0' };
/** (fourth pass) a low curved stone bench under the great tree for the one who watches the bells (AN4's floorB): an arc round
 *  the trunk (`centre`, radius `r` to the seat's middle, from angle `at` (atan2 of z, x) over `span` rad), the seat `depth`
 *  deep, its top `top` m over the paving; the sitter faces out from the trunk (seat (-5.92, .88), face .21 in court-acting's
 *  convention). No collider (Zip and the camera pass) */
export const OA_BENCH = { centre: [-7.0, -4.1] as [number, number], r: 5.1, at: 1.36, span: .38, depth: .46, top: .45, stone: '#f1dfc4' };
/** (fourth pass) the promenade's old round shrubs (green lobes, magenta balls) are hidden whole (court-place.ts: its instanced
 *  icosahedra) and flowering bushes of the beds' kind stand at their spots instead (x, z, radius, blossoms; paintBeds' rounds);
 *  the one in the rail's lean stretch stays gone */
export const OA_SHRUB_SPOTS: [number, number, number, number][] = [
  [-8.25, 1.0, .75, 40], [-8.25, -.4, .6, 32], [8.2, 6.2, .6, 32], [-8.25, -7.2, .7, 36], [8.25, -10.7, .7, 36], [-3.3, -10.6, .55, 28],
];
/** (fourth pass) the court's near palette toward paintings 39 and 34, restyled after the things load (court-paint.ts
 *  restylePaving, restyleBanners, restyleBrass; nothing moves): the paving's grey stone to warm cream with a soft violet shade
 *  (its saturated paint, the red brushed path, kept); the banners' navy to deep teal, their reds to coral, their light marks to
 *  cream; the bellbrass posts paler, the bell frame's and the arrival canopy's posts slimmer (`slim`, across only), and
 *  climbing flowers up the bell frame's two posts */
export const OA_PALETTE = {
  paving: { cream: '#fbe4c2', cream2: '#f6d9b6', sand: '#eec9a0', selfLight: .14, shade: '#b996b6', shadeWarm: ['1.14', '.97', '.95'], keepSat: [.12, .3] as [number, number] },
  banners: { teal: '#22808a', tealLit: '#4fb8b0', coral: '#ef6a50', cream: '#fbf0dc' },
  brass: { toward: '#f4e2bc', k: .42 }, slim: .7, slimPieces: ['sign_post', 'canopy_post'],
  // (fifth pass) the old planting's teal leaves and magenta blooms (court-paint.ts restyleFoliage)
  foliage: { green: '#3f6f3a', green2: '#8fb35e', bloom: '#e8604e', bloom2: '#ffd9c8' },
  // (fifth pass) old toy-style things in view of the court: `hide` by name (prefix) in the new court; `banner` restyled with the
  // banners' palette; `foliage` groups restyled as planting (names of the groups, or a material colour in the court's own group)
  hide: ['kit:canopy_post' /* (task ST1, asked by ST2) two posts that hold nothing, in the way out's picture */, 'city:south:city_glass', 'city-life:city-craft', 'city-kite-lines', 'garden-envelopes', 'First loaf · festival canopy', 'city-district:west', 'skiff'], hideLinesIn: ['half-garden'], birds: { names: ['garden-birds'], color: '#fff3e4' }, hideAt: [[-4.2, 1.8, 5.6]] as [number, number, number][],
  // (sixth pass) the way on: the city's free isles under the path (and their kin) in the hanging isles' warm rock, the court's old
  // navy edge box (seen from the way, looking back) in warm stone
  // (sixth pass) the old court group's far sky pieces (the ring of dark strokes over the lake: an unnamed group of five meshes about
  // 230 m out and 85 m up): its groups farther than `dist` and higher than `y` are hidden in the new court
  hideSky: { dist: 150, y: 40 }, bareBark: ['806069'],
  wayRock: ['city_gen_isle-s', 'city_gen_isle-m', 'city_body', 'city_rock', 'city_stone'], wayRockLook: { lit: '#fbe7cc', mid: '#efc9a8', shade: '#c9a094', glow: .22, shadeWarm: ['1.12', '.98', '.90'], fogWarm: ['1.16', '1.0', '.84'] }, recolor: { '203448': '#dcb9a4' } as Record<string, string>, banner: [] as string[], foliageGroups: ['half-garden'], foliageColors: ['2a766b'],
  vine: { per: 26, turns: 2.4, r: .16, size: [.32, .52] as [number, number] },
};
/** (fourth pass) life on the water (court-paint.ts buildLakeLife): from the court the flat lake lies too far below to see past
 *  the parapet, and what reads as the lake is the wall's own lower water, rising; so the boats sail on the wall (u across its
 *  width, v up its bend: wall.frameAt; u .473 is straight out from the rail, z = -120 - (u - .5) * 4200), drifting slowly (`du`, `dv` a second, swaying back and forth), each with a soft wake and
 *  a person aboard; low garden isles ride the water lower down, red trees and people on them. Sizes in metres: a person against
 *  the wall is how big the wall is */
export const OA_LAKE_LIFE = {
  boat: { len: 20, beam: 6, depth: 2, mast: 22, hull: '#f6ead8', person: 1.8 },
  boats: [{ u: .478, v: .21, du: .00018, dv: .0022, ph: .4, sail: '#f26b4f' }, { u: .462, v: .25, du: -.00014, dv: -.0018, ph: 2.2, sail: '#fff3e2' },
    { u: .492, v: .185, du: .0001, dv: .0016, ph: 4.1, sail: '#f59a6e' }] as { u: number; v: number; du: number; dv: number; ph: number; sail: string }[],
  wake: { len: 80, width: 26 },
  // (sixth pass) the two garden isles are off: on the wall's curve their mounds and crowns did not show and their trunks and people
  // stood out sideways as the ring of dark strokes over the lake; were [{ u: .468, v: .17, r: 26, h: 5, people: 6, trees: 4 }, { u: .487, v: .135, r: 16, h: 3.5, people: 3, trees: 2 }]
  isles: [] as { u: number; v: number; r: number; h: number; people: number; trees: number }[],
  garden: '#8bb067', stone: '#f0e2cc', trees: ['#e2443c', '#f45d46', '#d8304a'], people: ['#f4ead6', '#d9604a', '#3e6db0', '#2c2350', '#f2b84b'],
};
/** (third pass) the low rail along the court's water side (painting 39: a warm wooden rail people lean on), top .95 m above the
 *  floor; posts every `bay` m; it runs the east edge where the kit's rail of light does not */
export const OA_RAIL = { x: 8.95, z: [-3.5, 6.4] as [number, number], floor: .13, top: .95, mid: .5, bay: 1.65,
  post: .07, rail: .055, wood: '#9a6644', woodLit: '#d9a273',
  /** the clear stretch where a person can stand and lean, looking out at the wall (no bed, no post in the way of the elbows) */
  lean: { at: [8.5, .13, .4] as [number, number, number], yaw: Math.PI / 2, length: 4.2 } };
/** the colour the wall's top fades into (x the sky's own haze, by the mood): the sky's mid mixed toward its horizon */
export const OA_WALL_HAZE = { horizon: .35, sun: 3.4 };   // (sun: the mood's sun intensity at which the wall is fully lit)

/** what the opening area retires from the court and the old scenery (hidden or cut, never removed: every collider and every
 *  mark stays). `hide`: meshes whose material's name starts with one of these (the atelier, the dark-blue building pair);
 *  `cut`: triangles wholly inside a box (world x, y, z ranges) are dropped from the court's merged meshes and the old
 *  scenery's (the arch, its roof, the rear reliefs, the pink tree east of the pool, the north-east corner tree, the orbital
 *  sky and the painted isles east of the court, where the water rises); the camera's invisible solids inside those boxes go. */
export const OA_RETIRE = {
  hide: ['Atelier '],
  cut: [
    { x: [-9.3, 8.6], y: [.75, 14], z: [-7.0, -1.35], why: 'the atelier, the arch, the reliefs' },
    { x: [-1.6, 3.8], y: [5.4, 7.4], z: [-8.9, -4.7], why: 'the arch\'s roof and its glow' },
    { x: [3.0, 9.3], y: [.75, 14], z: [.3, 7.0], why: 'the pink tree between the pool and the water' },
    { x: [4.0, 9.3], y: [.75, 12], z: [-11.8, -6.9], why: 'the north-east corner tree' },
    { x: [45, 3000], y: [-45, 3000], z: [-3000, 3000], why: 'east of the court: the water' },
    // (second pass) the arch's feet below the first box (they read as a tan ramp by the well); its cream only
    { x: [-2.6, 4.8], y: [-.2, .8], z: [-5.6, -3.2], color: 'eedcc0', why: 'the arch\'s feet' },
    // (task ST1) the lower ends of its ring, left as two thin curved slivers at the gate's feet
    // (no colour asked: its paint is changed after this runs; from just over the paving, so the paving stays)
    { x: [-2.2, -.1], y: [.14, 1.7], z: [-4.6, -3.2], why: 'the arch\'s ring, its west end' }, { x: [1.8, 4.1], y: [.14, 1.7], z: [-4.6, -3.2], why: 'its east end' },
    // (task CM1) the old arch's jambs: faces from the floor to its top, so not wholly in the first box, still stood inside the arcade's front
    // piers: the camera's grid held them solid and threw the lens in to his head. Only what is inside the piers' own footprint
    { x: [-2.0, -.9], y: [-.2, 14], z: [-4.15, -3.05], why: 'the old arch\'s west jamb, in the arcade\'s pier' },
    { x: [3.2, 5.4], y: [-.2, 14], z: [-4.15, -3.05], why: 'its east jamb' },
    // (third pass) the promenade's round green shrub in the rail's clear stretch (the lean spot: OA_RAIL.lean)
    { x: [6.9, 8.5], y: [.15, 1.7], z: [-1.9, -.1], why: 'the shrub at the lean spot' },
  ] as { x: [number, number]; y: [number, number]; z: [number, number]; why: string; color?: string }[],
  /** (task WL1, WL1-D1) the old green tree of the north-west bed (facade.ts bed(-5.8, -9.2)): its bark only, by its colour; cut when the great tree stands */
  oldTree: { x: [-9.8, -1.8], y: [.4, 9], z: [-13.2, -5.2], color: '685c66', why: 'the old tree the great one replaces' } as { x: [number, number]; y: [number, number]; z: [number, number]; why: string; color?: string },
  /** the groups whose meshes are cut (by name; '' is the court's own root, the scene's first unnamed group) */
  roots: ['', 'painted-landmarks', 'painted-promenade'],
};

/** the six pieces (authoring/place/build_place.py from the Meshy generations; public/props/place/place-<k>.glb and -far.glb):
 *  `size` the piece's width in metres (its x extent; the model scales evenly), `yaw` its front (+z in the file) turned to face
 *  the court; `lod` the distance (m) past which its far copy is drawn (0: always far); `y` the foot's height */
export type PlaceKind = 'hall' | 'shell' | 'tree' | 'nestwall' | 'isle' | 'stall';
export interface PlacePiece { kind: PlaceKind; at: [number, number, number]; yaw: number; size: number; lod?: number; flip?: boolean }
const face = (x: number, z: number) => Math.atan2(-x, -z);   // the yaw that turns a piece's front (+z) toward the court
export const OA_PLACE: PlacePiece[] = [
  // the court's own: the great red tree in the west bed (where the atelier stood), its canopy over the bell frame; the
  // kite-maker's stall beside it; the nest wall beyond the west wall, its alcoves to the court
  { kind: 'tree', at: [-7.0, .43, -4.1], yaw: -.4, size: 15, lod: 0 },
  { kind: 'stall', at: [-3.55, .43, -3.85], yaw: .15, size: 3.0, lod: 60 },
  { kind: 'nestwall', at: [-10.3, -.5, -6.4], yaw: Math.PI / 2, size: 12, lod: 80 },
  // the middle depth: winged halls on the upper rock round the court (north-west, west, north) and on the lower town's
  // steps, stepping up and away, 30-60 m tall from the court; folded-shell houses beside them, their backs away
  // (second pass) two halls brought closer and larger, so their galleries and the people on them read at 844x390 (were
  // [-66, 14, -40] size 60 and [8, -42, -88] size 66)
  { kind: 'hall', at: [-56, 14, -42], yaw: face(-56, -42), size: 84, lod: 260 },
  { kind: 'hall', at: [-70, 22, -10], yaw: face(-70, -10) + .25, size: 46, lod: 220 },
  { kind: 'hall', at: [14, -10, -140], yaw: face(14, -140) - .2, size: 76, lod: 260 },
  { kind: 'hall', at: [6, -26, -72], yaw: face(6, -72) + .3, size: 80, lod: 260 },
  { kind: 'hall', at: [-46, -56, -108], yaw: face(-46, -108) - .3, size: 70, lod: 220 },
  { kind: 'hall', at: [-120, -40, -175], yaw: face(-120, -175), size: 90, lod: 0 },
  { kind: 'shell', at: [-52, 14, -54], yaw: face(-52, -54), size: 20, lod: 160 },
  { kind: 'shell', at: [-58, 22, 2], yaw: face(-58, 2), size: 17, lod: 160 },
  { kind: 'shell', at: [-36, -32, -62], yaw: face(-36, -62), size: 22, lod: 160 },
  { kind: 'shell', at: [26, -27, -56], yaw: face(26, -56), size: 18, lod: 160 },
  { kind: 'tree', at: [-80, 14, -30], yaw: 1.2, size: 16, lod: 0 },
  { kind: 'tree', at: [-6, -20, -46], yaw: 2.1, size: 14, lod: 0 },
  // the isles hanging in the sky: stepping up and away to the north and west, and high over the court toward the water
  { kind: 'isle', at: [-105, 40, -150], yaw: .6, size: 70, lod: 0 },
  { kind: 'isle', at: [-30, 68, -250], yaw: 2.2, size: 95, lod: 0 },
  { kind: 'isle', at: [-190, 58, -70], yaw: 4.1, size: 85, lod: 0 },
  { kind: 'isle', at: [10, 105, -420], yaw: 1.1, size: 120, lod: 0 },
  { kind: 'isle', at: [-250, 95, -250], yaw: .2, size: 130, lod: 0 },
  { kind: 'isle', at: [20, 170, -120], yaw: 3.0, size: 90, lod: 0 },
  { kind: 'isle', at: [-60, 230, 40], yaw: 5.0, size: 110, lod: 0 },
  { kind: 'isle', at: [-140, 150, 120], yaw: 1.7, size: 100, lod: 0 },
  // (second pass) isles hanging from the top of the frame over the north-east, between the court and the water, at three
  // sizes (the at is each isle's top; its rock point hangs below)
  // (third pass) four hung upside down from the top of the frame in the first and the north views, their red trees hanging
  // (flip: the at is then the lowest point, the tree tips; the rock rises out of the frame), at three depths: ~70, ~100-150, ~220 m
  { kind: 'isle', at: [-12, 22, -58], yaw: .9, size: 20, lod: 0, flip: true },
  { kind: 'isle', at: [6, 32, -82], yaw: 2.1, size: 34, lod: 0, flip: true },
  { kind: 'isle', at: [50, 49, -114], yaw: 2.6, size: 48, lod: 0, flip: true },
  { kind: 'isle', at: [-38, 70, -188], yaw: 4.0, size: 84, lod: 0, flip: true },
  { kind: 'isle', at: [30, 76, -40], yaw: 4.4, size: 26, lod: 0 },
  { kind: 'isle', at: [84, 112, -116], yaw: 1.4, size: 52, lod: 0 },
  { kind: 'isle', at: [48, 120, -10], yaw: 5.5, size: 60, lod: 0 },
];
/** (the court's tree) its trunk and lower canopy as the camera's and the walk's: the walk keeps the atelier's colliders (no
 *  mark moves), so nothing is added; the camera does not collide with the canopy (it stands over the play) */
/** the warm light in the halls' galleries (the albedo's lit glass: warm, bright texels lit from inside), by day and at dusk */
export const OA_GALLERY = { day: .35, dusk: 1.6, warm: [.62, .5, .42] as [number, number, number] };
/** tiny people on the halls' galleries (in the hall's own space, x of its width, y of its height, z of its depth): each
 *  gallery a line they walk along at `speed` m/s; `count` each */
export const OA_GALLERY_PEOPLE = { lines: [[-.3, .2, .26, .25, .2, .26], [-.25, .42, .2, .2, .42, .2], [-.2, .62, .14, .15, .62, .14]] as number[][], count: 6, speed: .7, colors: ['#2c2350', '#f4ead6', '#d9604a', '#3e6db0'] };

/** the court's flowering beds (painting 39): low folded-stone planters over the atelier's and the edges' collider footprints
 *  (the colliders stay as they were, so no mark moves and no wall is invisible): x, z ranges and height (m) */
export const OA_BEDS: { x: [number, number]; z: [number, number]; h: number; flowers?: number }[] = [
  { x: [-9.25, -2.05], z: [-6.1, -1.69], h: .3, flowers: 120 },       // the atelier's west footprint: a low dais for the tree and the stall
  { x: [4.6, 7.85], z: [-6.13, -2.31], h: .55, flowers: 110 },        // its east footprint
  { x: [7.9, 8.72], z: [-6.5, -1.8], h: .5, flowers: 40 },
  { x: [7.9, 8.72], z: [2.6, 4.6], h: .5, flowers: 30 },
  { x: [5.2, 8.72], z: [4.4, 6.2], h: .5, flowers: 60 },
  { x: [7.6, 8.72], z: [-11.7, -8.45], h: .5, flowers: 40 },
  { x: [-8.6, -3.6], z: [-11.7, -10.9], h: .5, flowers: 60 },
  { x: [-8.6, -6.6], z: [-10.9, -7.6], h: .5, flowers: 40 },
];
/** (task ST1, G-CONTACT-4) the soil lies this far over a bed's `h`, inside its stone's bevel: drawn there (city/court-place.ts), stood on there (city/leap-place.ts) */
export const OA_BED_SOIL = .065;
/** the old beds whose crowns were cut (the pink tree, the corner tree): flowers on their soil (x, z, radius, count) */
export const OA_BED_FLOWERS: [number, number, number, number][] = [[6.13, 3.55, 1.45, 70], [6.17, -9.1, 1.25, 50]];
export const OA_BED_LOOK = { stone: '#efe2d2', stoneShade: '#c9b3b8', soil: '#5b3f52', flowers: ['#ff5c86', '#ff9ab2', '#fff4f0', '#ffcf5c', '#f07ab8', '#e2443c'], leaf: ['#4c9b5a', '#79bd57', '#2d806c'] };
/** bells hung in the great tree's canopy (decor: the story's bells are the bell frame's): where, the rope's length, size */
export const OA_TREE_BELLS: { at: [number, number, number]; rope: number; r: number }[] = [
  { at: [-2.6, 6.6, -3.2], rope: 1.4, r: .55 }, { at: [-4.4, 7.4, -1.6], rope: 1.8, r: .42 }, { at: [-1.4, 6.4, -5.0], rope: 1.2, r: .38 },
];

/** (second pass) the great tree repainted (court-paint.ts reshadeTree, leafCards): painting 39's soft layered leaf masses in
 *  three reds over dusk-violet shade, an indigo trunk; model units (the tree file is 1.9 wide, 1.12 tall): the canopy's
 *  middle height, how flat its round is, where red begins, how fast it lightens upward; the card layer and the petals */
export const OA_TREE_LOOK = {
  deep: '#a8203e', coral: '#f45d46', tip: '#ffab80', petal: '#ffc2c8', trunk: '#8e5a52',
  centreY: .74, flat: 2.2, canopyFrom: .38, lift: 2.2, soften: .6, rise: .32, glow: .22,
  cards: 190, cardSize: [1.4, 2.4] as [number, number], petals: 40, petalEvery: 7,
  // (third pass) a skirt of cards along the canopy's lower edge and rim (no shard silhouette left), the underside a deep
  // crimson-violet shade with a few sunlit leaves hanging through
  under: '#c4343a', skirt: 140, skirtSize: [1.6, 2.8] as [number, number], hang: 0,
  // (fourth pass) the painted canopy (court-paint.ts leafCards): `ring` soft masses round a broad middle and three on top, with
  // `canopyCards` leaf-cluster cards over them (the cards and skirt counts above are the third pass's, no longer used); the
  // morning sun's direction for their light; the model's canopy hidden except its limbs within `limbR` (model units) of the trunk
  ring: 7, canopyCards: 2400,
  // (fifth pass) the bodies drawn smaller, deep under the card shells; the crown's light: base self-light, light through the
  // cards toward the sun, at the rim and from below; the flower dots lifted to this share of white
  rootR: .3, bodyK: .72, glowBase: .24, glowThrough: .9, glowRim: .35, glowBelow: .3, dotLift: .72, sun: [-16, 9, 7] as [number, number, number], limbR: .14, hideFrom: .25,
};
/** (second pass) the beds as painted flower masses (painting 39's foreground): low leaf mounds, fern and broad leaves, blossom
 *  in drifts of three colours (pink, white, coral), a few tall spikes; sizes in metres */
export const OA_BED_PAINT = {
  moundsPerM2: 1.0, mound: [.35, .62] as [number, number], moundFlat: .55, fernPerMound: 1.1, fern: [.55, .95] as [number, number],
  blossom: [.58, .98] as [number, number], blossomLift: .3, spill: .5, spikesPerM2: .1, spike: [.9, 1.4] as [number, number],
  // (third pass) the mounds are only a dark leafy base now, smaller, under a coat of leaf-cluster cards (leafPerMound)
  leafPerMound: 7, moundShade: .55,
  leaf: ['#4f8a52', '#3f7a55', '#6a9a4e'], fernColors: ['#5f9a58', '#4a8a5a', '#7aac5e'], blossomColors: ['#ff9ab8', '#fff2ec', '#ff8466'],
};

/** (seventh pass) the court isle's body, seen from the way north: warm rock falling away under the court's rim, roots of the great
 *  tree coming through on the west side, water spilling off the east rim where the canal runs out, planting hanging off the lip.
 *  `rx`/`rz` the rim's half-widths about `centre` (x, z), `top` just under the floor's edge, `depth` to the point */
export const OA_COURT_BODY = {
  /** (task ST2) the rock stands back here, under the way out (x, half as wide, and no further north than z) */ notch: { x: 2.5, half: 4.2, z: -11.7 } as { x: number; half: number; z: number } | undefined,
  centre: [0, -1] as [number, number], rx: 11.6, rz: 13.4, top: -.42, depth: 40, rings: 16, seg: 64,
  lit: '#f6dcc0', mid: '#dca592', shade: '#8a6584', deep: '#6a4f72', glow: .18, sun: [-16, 9, 7] as [number, number, number],
  roots: { n: 6, from: [-10.2, -2.6] as [number, number], spread: 7, len: [7, 13] as [number, number], r: [.18, .42] as [number, number], color: '#8e5a52' },
  falls: [{ x: 9.6, z: 5.8, w: 1.6, drop: 26 }, { x: 9.9, z: 2.6, w: .9, drop: 18 }],
  lip: { n: 150, leaf: ['#4f7a3e', '#7fa457', '#3e6a3a'], bloom: ['#ef6a50', '#ffd9c8', '#e8604e', '#f6b0a0'], hang: [.6, 2.2] as [number, number], clear: [-1.2, 6.2, -9] as [number, number, number] /* (task ST2) x0, x1, and north of z: the drop at the way out */ },
};
/** (seventh pass) the play's dark (the way's veil until a bell is made, src/city/play.ts darkVeil) drawn as a covered passage in deep
 *  shade: a vine-hung stone arcade, dark within, the far end just visible; its fading when the dark is solved is the play's own */
export const OA_VEIL_LOOK = { stone: [.60, .43, .40], stoneShade: [.34, .22, .26], inside: [.06, .03, .05], far: [.62, .40, .34], leaf: [.2, .34, .2], bloom: [.93, .42, .33], arch: 1.5, spring: 1.6 };
/** (seventh pass) the Gate isle at Blossom, where the level ends, in the court's language (its gate, arch and function are the play's
 *  and stay): the old lawn paved in the court's cream stone (nothing of it kept as grass: `keepSat` past any colour), the purple
 *  lollipop trees and shrubs in coral and cream (restyleFoliage), the old face board on the arch's top hidden (within `faceR` of
 *  `faceAt`, not the arch's own Prop_gate_arch) */
export const OA_GATE_LOOK = { dressing: 'island-dressing:blossom-isle', grey: 'blossom-isle-greybox', lawn: ['island-top'], leaves: 'Leaves_',
  lawnKeepSat: [.25, .45] as [number, number], faceAt: [0, 3, 46] as [number, number, number], faceR: 1.6, arch: 'Prop_gate_arch' };
/** (seventh pass) far from the court (the camera past `dist` m from `centre`, as at the Gate isle, 50 m off) its small things are not
 *  drawn: measured at the Gate on the RTX they cost 3.7 ms for nothing one can make out (court-place children named with these) */
export const OA_FAR = { centre: [0, -1] as [number, number], dist: 32, hide: ['oa-bed', 'oa-petals', 'oa-vine', 'oa-gallery-people', 'oa-bell', 'oa-stall', 'oa-bench', 'oa-rail', 'oa-nestwall', 'oa-lake'] };
/** (eighth pass) the Gate isle made a place (way-dress.ts buildGateIsle). Isle-local metres (+z toward the landing, the arch at z -2;
 *  the isle's centre `centre` in the world). A path of the court's cream setts with the red runner from the landing to the arch;
 *  folded-stone beds along it and in place of the old hedges (`hedgeBeds`, on the hedges' own footprint: their colliders stay);
 *  round beds about the rim; lamp posts along the path and two banners at the arch. Drawn only within `near` m of the isle. */
export const OA_GATE_PLACE = {
  centre: [0, 48] as [number, number], y: .13, near: 42,
  path: { from: 6.4, to: -1.7, w: 2.8, fore: { from: .75, w: 5.8 }, sett: [.56, .38] as [number, number], gap: .05, colors: ['#f4e6d2', '#ead7c2', '#f8eedf', '#e4cdb8', '#efdcc6'] },
  runner: { w: 1.05, color: '#c23a3e', edge: '#e8b04a' },
  beds: [{ x: [-3.7, -1.9], z: [.9, 5.6], h: .42, flowers: 64 }, { x: [1.9, 3.7], z: [.9, 5.6], h: .42, flowers: 64 },
    { x: [-9.5, -2.1], z: [-2.38, -1.62], h: .55, flowers: 56 }, { x: [2.1, 9.5], z: [-2.38, -1.62], h: .55, flowers: 56 }] as { x: [number, number]; z: [number, number]; h: number; flowers?: number }[],
  rounds: [[-4.7, 2.4, .95, 26], [4.7, 2.4, .95, 26], [-3.3, -4.9, .9, 20], [3.3, -4.9, .9, 20], [-8.6, -1.0, .8, 16], [8.6, -1.0, .8, 16], [-6.2, 5.4, 1.0, 24], [6.2, 5.4, 1.0, 24]] as [number, number, number, number][],
  bedStone: '#efe2d2', bedSoil: '#5b3f52',
  lamps: [[-1.65, 3.6], [1.65, 3.6], [-1.65, .6], [1.65, .6]] as [number, number][], lampH: 3.1, lampPost: '#e3d6c6', lampGlow: '#ffd68a',
  banners: [[-2.6, -1.0], [2.6, -1.0]] as [number, number][], bannerH: 3.6, bannerColors: ['#b83a3a', '#1f5f74'], bannerMotif: '#f4e6d2',
  hideDressing: ['shrub.'],
  // (ninth pass) the isle's floor in rings of setts round the arch's forecourt (in place of the sand), kept off the path, the beds
  // and the pool (`keep`: x, z, r)
  plaza: { at: [0, 1.5] as [number, number], r: 10.1, ring: .44, sett: .62, colors: ['#e8d4bf', '#e0c9b3', '#eddcc8', '#d9c0aa', '#e4cfba'],
    keep: [[-8, 4, 2.3], [8, 1, .9]] as [number, number, number][] },
};
/** (eighth pass) the dark way as a real arcade round the play's dark box (way-dress.ts buildArcade): walls with `bays` arches a side
 *  and one on each end, a roof with a leaf canopy and hanging vines; deep shade within (`inside`) while the play's uClear is 0, a
 *  lit passage after. `ext`: how far it runs past the box north and south; `near`: the camera fades the stone within this. */
export const OA_ARCADE = { pad: .3, ext: [.9, .3] as [number, number], thick: .42, H: 3.9, bays: 3, pier: .46, spring: 2.35, endSpring: 2.45, endRise: 1.05,
  y: .13, stone: '#f3dcc4', glow: '#5a3226', shadeWarm: ['1.16', '.98', '.88'], inside: .32, lit: .82, roofLeaves: 80, vines: 16, near: [1.0, 1.5] as [number, number], warm: '#ffcf8a',
  course: .42, block: .86, rose: ['1.04', '.93', '.92'] };
/** (eighth pass) the play's two doors restyled (way-dress.ts restyleDoor): oak planks in a cream stone frame with brass straps, a
 *  ring pull and a latch bar (the warden's door's latch lifts as the door begins to open) */
export const OA_DOOR_LOOK = { wood: '#94583a', woodDark: '#5e3426', stone: '#efe2d2', stoneShade: '#d6c2b0', brass: '#d4a04a', old: { wood: '7d6a8a', pale: 'e6ecf4', knob: '9a9a9a' } };
/** (ninth pass, Desmic 21 Dec: "does it make sense in our 4000 year world?") lights held in the air in place of lamp posts: a core
 *  `core` m, a halo of the town's glyphs `halo` m turning `spin` rad/s, tilted `tilt`; `height` m over the ground, bobbing
 *  (rate, metres); a faint ring of light `ground` m on the ground under each. `court`: extra spots in the court (x, z). */
export const OA_AIR_LIGHT = { color: '#ffd68a', core: .11, coreBright: 1.5, halo: .36, haloBright: .9, spin: .35, tilt: 1.15, height: 2.55,
  bob: [.7, .09] as [number, number], ground: 1.15, groundBright: .55 };
/** (ninth pass) the inlaid band of light that leads the way, in place of the red runner: `lo` at its start, `hi` where it leads */
export const OA_LIGHT_PATH = { w: 1.0, color: '#ffcf7a', lo: .25, hi: 1.0, stone: '#f2dcc2',
  // the court's own painted red path (court-paint.ts restyle 'paving'): dim at z `court[0]`, bright at z `court[1]`
  court: [10, -12] as [number, number],
  // (tenth pass) the court's runner strip, found by its box (x min, z min, x max, z max) and laid again as the Gate's path
  runnerBox: [-2.4, -12.1, 4.2, 10.3] as [number, number, number, number],
  // (tenth pass) the old floor's layer that carried the rest of the red path, by its tint
  redLayer: ['d6c1a1'] };
/** (ninth pass) the Gate isle's own body, in the court's (buildCourtBody): rock falling away under the rim, lip planting; the isle's
 *  own fall stays the isle's */
export const OA_GATE_BODY = { ...OA_COURT_BODY, notch: undefined /* (task ST2) */, centre: [0, 48] as [number, number], rx: 10.9, rz: 10.9, top: -.2, depth: 26, rings: 14,
  roots: { ...OA_COURT_BODY.roots, n: 0 }, falls: [] as { x: number; z: number; w: number; drop: number }[], lip: { ...OA_COURT_BODY.lip, n: 90 } };
/** (ninth pass) the six winged halls each their own (way-dress.ts varyHall, in OA_PLACE's order): blade tint (x the painted red),
 *  glazing tint (x the warm glass), stretch across and up. Not six copies of one red-bladed hall all the way to the seal. */
export const OA_HALL_VARY = [
  { blade: '#f0c4b0', glaze: '#d4ecf6', sx: .78, sy: .86 },
  { blade: '#f4c8b4', glaze: '#d8eef8', sx: .86, sy: 1.12 },
  { blade: '#9c3550', glaze: '#ffd6b0', sx: 1.1, sy: .82 },
  { blade: '#e08a58', glaze: '#cfe6f4', sx: .8, sy: .9 },
  { blade: '#f2d2a0', glaze: '#ffc8b4', sx: 1.05, sy: 1.08 },
  { blade: '#d86a6a', glaze: '#eef2e0', sx: .92, sy: .95 },
]
/** (ninth pass) under each hanging isle a rock body falling away (way-dress.ts hangingRock): `r` x the isle's half width, `depth` x
 *  its top radius, set `sink` x its height up into the model so the join is buried */
export const OA_ISLE_BODY = { lit: '#f4d2bc', mid: '#d9a094', shade: '#a07894', deep: '#7a5a80', depth: 1.5, r: .62, sink: .12, seed: 99 };
/** (tenth pass) the flight school's catchers and glazing varied (way-dress.ts repaintFlightSchool): each catcher one of these reds
 *  (crimson, rose, coral, wine), each run of glazing pulled `glazeMix` toward a pale tone (cream, sky, blush) */
export const OA_FLIGHT_LOOK = { blades: ['#d6463a', '#b8344f', '#e0705a', '#9e2f45', '#cf5a4a'], glaze: ['#f6e2bc', '#d8e8ee', '#f4cdb8'], cell: 6, glazeMix: .55 };
