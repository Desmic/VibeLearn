import type { KitLooks, KitPlace, KitSpan, RetireRule } from '../kit/kit-pieces';
import type { SayingsLook } from '../kit/sayings';

// The town court dressed with the year-4000 kit (task P1-K; docs/WORLD-BIBLE.md sections 2, 3 and 5; the kit sheet of
// 10 Dec). Data only: which kit pieces stand where in the court, what they replace, how the kit's materials are drawn,
// and the skyline beyond the outlook rail. `era=0` keeps the old court (none of this runs); `kit=0` keeps task W's era
// layer without the kit. The isles are not dressed here yet.
//
// Frame rules held by the placements (bible "feels like art"): the brightest accent stays Mira's lantern or the word in
// play, so the kit's light is small (thread-thin rails, a lamp's 30 cm drop, the signs' panes are dark fields with light
// text); no lamp or post stands within 15% of the centre of the bench views; the rails run toward the outlook, not across
// the arch.

export const COURT_KIT_FILE = 'kit/kit';   // public/props/kit/kit.glb (tools/assets/build_kit.py)
const TEX = '/props/kit/tex/';             // tools/assets/kit_textures.py

/** the kit's materials (tools/assets/build_kit.py MATS) as the game draws them */
export const COURT_KIT_LOOKS: KitLooks = {
  kit_bellbrass: { color: '#c99a4e', map: TEX + 'bellbrass.jpg', mapLow: TEX + 'bellbrass-256.jpg', metres: 1, sheen: .1 },
  kit_alloy: { color: '#c8ae8e', map: TEX + 'alloy.jpg', mapLow: TEX + 'alloy-256.jpg', metres: 1, sheen: .06 },
  kit_saidstone: { color: '#f3cdba', map: TEX + 'saidstone.jpg', mapLow: TEX + 'saidstone-256.jpg', metres: 1 },
  kit_weft: { color: '#d98a6a', map: TEX + 'weft.jpg', mapLow: TEX + 'weft-256.jpg', metres: 1, doubleSide: true },
  kit_glass: { color: '#f4ead6', map: TEX + 'glass.jpg', mapLow: TEX + 'glass-256.jpg', metres: 1 },
  // live things: hard light (scan lines every 6 mm), a lamp's warm drop with a teal skin, a pane's dark field, the glyph edge
  kit_hardlight: { color: '#14c4b4', light: true, glow: 1.25, map: TEX + 'hardlight.jpg', mapLow: TEX + 'hardlight-256.jpg', metres: .25 },
  kit_lumen: { color: '#ffbf66', rim: '#14c4b4', glow: 1.5 },
  kit_signface: { color: '#0e2a2e', light: true, glow: 1 },
  kit_glyphline: { color: '#8ff0dc', light: true, glow: 1.3, map: TEX + 'glyphline.jpg', mapLow: TEX + 'glyphline-256.jpg', metres: 1, crawl: .05 },
};

/** kit materials that fade by the lens and between the lens and Zip (canopy.ts clearSight 'dither') */
export const COURT_KIT_FADE = ['kit_bellbrass', 'kit_alloy'];

/** the bell frame's place (story.ts BELL_FRAME: the frame's model is put there) */
const BELL: [number, number, number] = [1.25, .13, -2.1];

/** single pieces in the court */
export const COURT_KIT_PLACES: KitPlace[] = [
  // street lights at the outlook's two corners: their drops sit on the frame's thirds in the hero vista, not its centre
  { piece: 'lamp', at: [-2.75, .13, -11.25], yaw: 0 },
  { piece: 'lamp', at: [6.3, .13, -11.3], yaw: Math.PI },
  { piece: 'lamp', at: [-2.5, .13, 2.1], yaw: Math.PI / 2, optional: true },
  // two ribbon benches in front of the planter on the west side (they replace its stone seat)
  { piece: 'bench', at: [-7.55, .13, 5.72], yaw: 0 },
  { piece: 'bench', at: [-5.35, .13, 5.72], yaw: 0, optional: true },
  // the promenade's banners hang from shepherd's crooks of bellbrass in place of their navy poles (the crook only: no light)
  ...([[-8.2, 8.9, 0], [8.5, 9.1, Math.PI], [-8.2, -10.6, Math.PI], [8.2, -6.7, Math.PI]] as const).map(([x, z, yaw]) =>
    ({ piece: 'lamp', at: [x, .13, z] as [number, number, number], yaw, scale: 1.45, only: ['kit_bellbrass'] })),
];

/** the bell frame (placed once its model is in the scene): a ribbon beam on two flared posts in place of the wooden frame;
 *  its bells stay (the story rings them) and hang on threads of light */
export const BELL_FRAME_PLACES: KitPlace[] = [
  { piece: 'beam', at: [BELL[0], BELL[1] + 3.13, BELL[2]], yaw: 0 },
  { piece: 'sign_post', at: [BELL[0] - 1.5, BELL[1], BELL[2]], scale: [1.25, 1.327, 1.25] },
  { piece: 'sign_post', at: [BELL[0] + 1.5, BELL[1], BELL[2]], scale: [1.25, 1.327, 1.25] },
];

/** the outlook's railing (facade.ts's balustrade spans, on its plinth): bays of 1.5 m, posts with bell feet, threads of light */
export const COURT_KIT_SPANS: KitSpan[] = [
  { piece: 'rail', end: 'rail_end', from: [-3, -11.86], to: [8.72, -11.86], y: .235, bay: 1.5 },
  { piece: 'rail', end: 'rail_end', from: [8.86, -11.72], to: [8.86, -3.5], y: .235, bay: 1.5 },
];

/** what the kit replaces (hidden, not removed: their collision and camera solids stay as they were) */
export const COURT_KIT_RETIRE: RetireRule[] = [
  { under: 'balustrade', instanced: true, hide: true },          // the turned balusters
  { under: 'balustrade', above: .8, hide: true },                 // its top rail (the plinth stays: a saidstone curb)
  { near: [-6.45, .69, 5.67], r: .1, hide: true },                // the planter's stone seat
  { near: [-6.45, .39, 5.40], r: .1, hide: true },                // and the navy block under it
  { name: '^BannerCloth$', siblings: true, move: [.87, 4.1, 0] }, // banners: pole and arm hidden; the cloth hangs from the crook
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
};
