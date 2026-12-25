import type { KitLooks, KitPlace, KitSpan, RetireRule } from '../kit/kit-pieces';
import type { SayingsLook } from '../kit/sayings';

// The town court dressed with the year-4000 kit (task P1-K; docs/WORLD-BIBLE.md sections 2, 3 and 5; the kit sheet of
// 10 Dec). Data only: which kit pieces stand where in the court, what they replace, how the kit's materials are drawn,
// and the skyline beyond the outlook rail. `era=0` keeps the old court (none of this runs); `kit=0` keeps task W's era
// layer without the kit. The isles are not dressed here yet.
//
// Frame rules held by the placements (bible "feels like art"): the brightest accent stays Mira's page or the word in
// play, so the kit's light is small (thread-thin rails, a lamp's 30 cm drop, the signs' panes are dark fields with light
// text); no lamp or post stands within 15% of the centre of the bench views; the rails run toward the outlook, not across
// the arch.

export const COURT_KIT_FILE = 'kit/kit';   // public/props/kit/kit.glb (tools/assets/build_kit.py)
const TEX = '/props/kit/tex/';             // tools/assets/kit_textures.py

/** the specular allowlist (bible section 2, materials table; the look sheet: "materials on the specular allowlist skip
 *  Lambert and get one stepped specular band"): of the kit's materials, bellbrass (a clear band) and grown alloy (weak).
 *  Lantern glass and Zip's shell are on the list too and are drawn elsewhere. (task P1-K2) */
export const COURT_KIT_SPECULAR = {
  kit_bellbrass: { k: .08, at: .94, soft: .02, color: '#f2d49a' },
  kit_alloy: { k: .04, at: .95, soft: .02, color: '#f4ead6' },
};

/** the kit's materials (tools/assets/build_kit.py MATS) as the game draws them */
export const COURT_KIT_LOOKS: KitLooks = {
  kit_bellbrass: { color: '#c99a4e', map: TEX + 'bellbrass.jpg', mapLow: TEX + 'bellbrass-256.jpg', metres: 1, sheen: .05, band: COURT_KIT_SPECULAR.kit_bellbrass },
  kit_alloy: { color: '#c8ae8e', map: TEX + 'alloy.jpg', mapLow: TEX + 'alloy-256.jpg', metres: 1, sheen: .03, band: COURT_KIT_SPECULAR.kit_alloy },
  kit_saidstone: { color: '#f3cdba', map: TEX + 'saidstone.jpg', mapLow: TEX + 'saidstone-256.jpg', metres: 1 },
  kit_weft: { color: '#d98a6a', map: TEX + 'weft.jpg', mapLow: TEX + 'weft-256.jpg', metres: 1, doubleSide: true },
  kit_glass: { color: '#f4ead6', map: TEX + 'glass.jpg', mapLow: TEX + 'glass-256.jpg', metres: 1 },
  // live things: hard light (scan lines every 6 mm), a lamp's warm drop with a teal skin, a pane's dark field, the glyph edge
  kit_hardlight: { color: '#14c4b4', light: true, glow: 1.25, map: TEX + 'hardlight.jpg', mapLow: TEX + 'hardlight-256.jpg', metres: .25 },
  kit_lumen: { color: '#ffbf66', rim: '#14c4b4', glow: 1.5 },
  kit_signface: { color: '#0e2a2e', light: true, glow: 1 },
  kit_glyphline: { color: '#8ff0dc', light: true, glow: 1.3, map: TEX + 'glyphline.jpg', mapLow: TEX + 'glyphline-256.jpg', metres: 1, crawl: .05 },
  // (P1-K2) the light bridge's deck: a sheet of live light seen through, its scan lines faint; and where it frays, dim
  // lattice (never glowing) that comes and goes
  kit_lightdeck: { color: '#ffe3ae' /* (task ST1, V2-04) was '#14c4b4': flat teal glass; now the warm white of the bridge the woman says in the film */, light: true, glow: 1, opacity: .4, map: TEX + 'hardlight.jpg', mapLow: TEX + 'hardlight-256.jpg', metres: .25 },
  kit_lattice: { color: '#ffd59a' /* (task ST1) was '#5e9c96' */, light: true, glow: .9, flicker: .8 /* (task ST1) was 2.2: nothing frays now */ },
};

/** kit materials that fade by the lens and between the lens and Zip (canopy.ts clearSight 'dither') */
export const COURT_KIT_FADE = ['kit_bellbrass', 'kit_alloy'];

/** the bell frame's place (story.ts BELL_FRAME: the frame's model is put there) */
const BELL: [number, number, number] = [1.25, .13, -2.1];

/** single pieces in the court. (P1-K2, part 1: nothing stands in a walking line. Checked against the walk lines of the
 *  flow test, the framing probe and the bench poses over the court's own walkable ground (P1-K2 notes): every free-standing
 *  piece stays 0.6 m clear of them and 1 m clear of the front of a sign, a door or a speaker's mark.) */
export const COURT_KIT_PLACES: KitPlace[] = [
  // street lights at the outlook's two corners: their drops sit on the frame's thirds in the hero vista, not its centre
  // Keep the east post clear of the ring and her walk to it.
  { piece: 'lamp', at: [-2.75, .13, -11.25], yaw: 0 },
  { piece: 'lamp', at: [8.32, .13, -11.35], yaw: Math.PI },
  // the courtyard's lamp at the paving's west edge, by the bench there (P1-K had it in the middle of the courtyard's
  // walking line, -2.5, 2.1)
  { piece: 'lamp', at: [-8.45, .13, 2.85], yaw: 0, optional: true },
  // two ribbon benches: one in front of the planter (in place of its stone seat), one at the courtyard's west edge with its
  // back to the drop (P1-K had both at the planter; the west one stood half a metre in front of a waiting townsperson)
  // (task ST1, V3-53) { piece: 'bench', at: [-5.35, .13, 5.72], yaw: 0 }: the grey slab with the square end; the planter has its own long seat again (city/court-bed.ts)
  { piece: 'bench', at: [-8.25, .13, 1.25], yaw: Math.PI / 2, optional: true },
  // the promenade's banners hang from shepherd's crooks of bellbrass in place of their navy poles (the crook only: no light)
  ...([[-8.2, 8.9, 0], [8.5, 9.1, Math.PI], [-8.2, -10.6, Math.PI], [8.2, -6.7, Math.PI]] as const).map(([x, z, yaw]) =>
    ({ piece: 'lamp', at: [x, .13, z] as [number, number, number], yaw, scale: 1.45, only: ['kit_bellbrass'] })),
  // the arrival canopy's supports (P1-K2, part 3): bell-flared bellbrass posts in place of the dark navy ones (bible "feels
  // like art" rule 6: no dark vertical through the frame); the canopy and the old posts' collision stay
  { piece: 'canopy_post', at: [-1.03, .13, -8.14] },
  { piece: 'canopy_post', at: [3.2, .13, -8.14] },
  // (P1-K2, part 4) a hard-light ribbon bridge from the court's south edge toward Blossom Isle (its gate at 0, 46): it is
  // not crossed, so 7 m out it frays to flickering lattice over the drop (the Old Bridge's stub; bible section 3 item 6)
  { piece: 'light_bridge', at: [.9, .36, 10.05], yaw: Math.PI },
  // (P1-K2, part 4) oval doors and windows on the court's plain walls (the atelier's two buildings, authoring/
  // build_atelier.py, and their rear elevations, facade.ts). The coral chamber (east of the arch): its north face is plain
  // only below the fluted panel's sill (2.2 m): a calm oval door there, 0.9 of full size, toward the outlook. (Its west face
  // stands behind the arch's leg; its east face sees no walk line.) The west building: its upper gallery's plain indigo
  // north face, above the three bays of the rear elevation: two calm windows and, between them, the building's one
  // rare-word piece (the window whose frame lifts off and curls like a held vowel).
  // (task OA1: the atelier retired, its door and windows with it) { piece: 'door', at: [6.22, .13, -6.125], yaw: Math.PI, scale: .9 },
  // (task OA1: the atelier retired, its door and windows with it) { piece: 'window', at: [-7.9, 5.9, -5.88], yaw: Math.PI, optional: true },
  // (task OA1: the atelier retired, its door and windows with it) { piece: 'window_rare', at: [-5.65, 5.9, -5.88], yaw: Math.PI },
  // (task OA1: the atelier retired, its door and windows with it) { piece: 'window', at: [-3.4, 5.9, -5.88], yaw: Math.PI, optional: true },
];

/** the kit's street lights as the world's lamps (P1-K2, part 6): where the light hangs (from the post's foot, along the
 *  crook: build_kit.py lamp), the colour its halo and pool take at dusk, and how much it brightens (bible section 3: "it
 *  brightens 20% when someone speaks within 4 m"), how fast, and how often speech is read (s) */
export const COURT_KIT_LAMP = { drop: [.6, 2.53, 0] as [number, number, number], color: '#ffbf66', brighten: .2, reach: 4, ease: .35, every: .2 };

/** kites over the lower town (P1-K2, part 4; bible section 3 item 8), with their lines of light down to a terrace below */
export const COURT_KITES: { at: [number, number, number]; yaw: number; scale?: number; line: [number, number, number] }[] = [
  { at: [11, 3.2, -30], yaw: -.3, line: [20, -3, -108] },
  { at: [-15, 5.5, -38], yaw: .35, line: [-34, -1, -96] },
  { at: [24, 1.2, -46], yaw: -.5, line: [50, -6, -130] },
];

/** what each free-standing piece stands on, at scale 1 (m): a round foot (its flare's radius, authoring/props/kit/kit.json)
 *  or a rectangle (length along the piece's x, depth): Zip walks round it (P1-K2, part 1: P1-K gave only the lamps a foot) */
export const COURT_KIT_FEET: Record<string, { r?: number; box?: [number, number] }> = {
  lamp: { r: .11 }, sign_post: { r: .075 }, canopy_post: { r: .115 }, bench: { box: [2.21, .73] },
};

/** the bell frame (placed once its model is in the scene): a ribbon beam on two flared posts in place of the wooden frame;
 *  its bells stay (the story rings them) and hang on threads of light */
export const BELL_FRAME_PLACES: KitPlace[] = [
  { piece: 'beam', at: [BELL[0], BELL[1] + 3.13, BELL[2]], yaw: 0 },
  { piece: 'sign_post', at: [BELL[0] - 1.5, BELL[1], BELL[2]], scale: [1.25, 1.327, 1.25] },
  { piece: 'sign_post', at: [BELL[0] + 1.5, BELL[1], BELL[2]], scale: [1.25, 1.327, 1.25] },
];

/** the outlook's railing (facade.ts's balustrade spans, on its plinth): bays of 1.5 m, posts with bell feet, threads of light */
export const COURT_KIT_SPANS: KitSpan[] = [
  { piece: 'rail', end: 'rail_end', from: [-3, -11.86], to: [1.2, -11.86], y: .235, bay: 1.4 }, { piece: 'rail', end: 'rail_end', from: [3.8, -11.86], to: [8.72, -11.86], y: .235, bay: 1.6 },   // (task PB1)
  { piece: 'rail', end: 'rail_end', from: [8.86, -11.72], to: [8.86, -3.5], y: .235, bay: 1.5 },
];

/** what the kit replaces (hidden, not removed: their collision and camera solids stay as they were) */
export const COURT_KIT_RETIRE: RetireRule[] = [
  { under: 'balustrade', instanced: true, hide: true },          // the turned balusters
  { under: 'balustrade', above: .8, hide: true },                 // its top rail (the plinth stays: a saidstone curb)
  { near: [-6.45, .69, 5.67], r: .1, hide: true },                // the planter's stone seat
  { near: [-6.45, .39, 5.40], r: .1, hide: true },                // and the navy block under it
  { name: '^BannerCloth$', siblings: true, move: [.87, 4.1, 0] }, // banners: pole and arm hidden; the cloth hangs from the crook
  { near: [-1.03, 3.13, -8.14], r: .1, hide: true },             // (P1-K2) the arrival canopy's navy posts (their collision stays)
  { near: [3.2, 3.13, -8.14], r: .1, hide: true },
];
/** the bell frame's retirements, once its model has loaded (it loads in the story's time) */
export const BELL_FRAME_NAME = 'bell-frame';
export const BELL_FRAME_RETIRE: RetireRule[] = [
  { under: 'bell-frame', name: '^Frame', hide: true },            // the wooden frame
  { under: 'bell-frame', name: '^Pennants', hide: true },         // the rope-and-cloth bunting
  { under: 'bell-frame', name: '^Rope', material: 'kit_hardlight' }, // the bells hang on threads of light
];

/** the court's signs (kit/sayings.ts places) as panes of light: a dark field, light text in the display face */
export const COURT_SIGN_LOOK: SayingsLook = {
  paper: '#0e2a2e', ink: '#f4ead6', rule: '#ffbf66', frame: '#14c4b4',
  // the display and text faces of the look sheet (Fraunces, Manrope; SIL OFL) when the game loads them; until then the
  // nearest the machine has
  font: '600 42px Manrope, "DejaVu Sans", Arial, sans-serif', title: '600 46px Fraunces, "DejaVu Serif", serif',
};
/** sign kinds that stand free (on a sign post); the rest hang from what is above them */
export const COURT_SIGN_POSTED = ['board', 'poster', 'chalk'];
/** free-standing signs that hang from the wall beside them instead of standing on a post (P1-K2, part 1: their posts
 *  stood in the walking lines of the two strips beside the outlook, 0.0-0.1 m from them): `wall` a point on the wall's
 *  face (x, z) and the yaw of its outward normal; a wall arm runs along the pane's top from its far end to that face */
export const COURT_SIGN_HOLD: Record<string, { wall: { at: [number, number]; yaw: number } }> = {
  // (task OA1: the atelier's walls are gone; these two stand on their own posts again) Were:
  // chant: { wall: { at: [-4.1, -6.12], yaw: Math.PI } }, festival: { wall: { at: [4.88, -6.05], yaw: Math.PI } },
};

/** the banners' cloth: its words become the invented script (decor), the emblem stays */
export const COURT_BANNER = { cloth: '^BannerCloth$', field: '#1d3f73', trim: '#c99a55', ink: '#f3e6cc', rows: 3, seed: 4 };

// ---------------------------------------------------------------- the skyline (bible section 5)
/** far spires on the left horizon of the hero vista (south-west, beyond the outlook rail): x, z, height (m), base width */
export const SKYLINE_SPIRES: [number, number, number, number][] = [
  [-150, -250, 118, 7], [-118, -205, 84, 5.5], [-188, -300, 102, 6.5], [-92, -262, 64, 4.5], [-205, -218, 72, 5],
  [-135, -330, 92, 6], [-70, -215, 46, 3.6], [-240, -270, 88, 6],
];
/** the lower town's terraces below the rail, as far cards: centre x, z, top y (below the court at 0), width, height */
export const SKYLINE_TERRACES: [number, number, number, number, number][] = [
  // (their feet are in the cloud sea, whose tops are at -10 m: only the upper steps show, as the lower town would)
  [-34, -96, -1, 44, 18], [20, -108, -3, 50, 20], [-60, -122, -5, 56, 22], [50, -130, -6, 52, 22], [-10, -150, -8, 70, 26],
];
export const SKYLINE_LOOK = {
  spire: '#d9b9b0', spireShade: '#8d7a9e', window: '#ffbf66', word: '#14c4b4',
  terrace: '#e2a89a', terraceShade: '#a86e78', terraceWindow: '#ffbf66', bridge: '#8ff0dc', haze: '#d8cde0',
  // (P1-K2) the lower town's lit planes, its painted occlusion, its roofs' brass and its ribbon bridges' stone
  terraceLit: '#f3cdba', ink: '#2c2350', roof: '#c99a4e', cream: '#f4ead6',
};
/** the lower town's windows, by day and at dusk (x the lights' colour; the lamps' level of the mood runs between); the
 *  painted town itself (unlit paint) darkens toward `duskTint` at dusk, a silhouette under its lit windows (rule 2) */
export const SKYLINE_WINDOWS = { day: .5, dusk: 1.45, duskTint: '#6e5d8c' };
/** the spires print a faint line of their word at dusk (P1-K2, part 6): a column of glyphs up each spire's court side,
 *  fading in as the mood's lamps come up (from .. to), at most `strength`, crawling up `crawl` repeats a second;
 *  `low`: drawn on Low too (one draw, only at dusk) */
export const SKYLINE_WORDS = { from: .2, to: .7, strength: .7, crawl: .035, low: true };
