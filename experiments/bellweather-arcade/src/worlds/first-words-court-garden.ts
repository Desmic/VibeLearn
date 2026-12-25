import type { HalfGardenSpec } from '../kit/half-garden';
import { CHANNEL_WATER } from './first-words-water';

// The town court as a half garden (task GC1; paintings 39 and 42, the world bible's town court): water out of the pool runs
// in an open channel across the court's south end to a reed bed by the west wall, with stepping stones where the walks cross
// it; a nest wall stands beyond the east wall with swifts coming and going; a breath bed by the south wall breathes slow mist
// beside a grown bench; grown arches over the bridge landing and the west wall's bench; a living bridge from the west wall
// to a floating garden rock held up by lift envelopes; more envelopes under the court's rim and the lower town; a ring gate
// standing closed on a small rock in view of the outlook; wild forested ridges far off beyond the cloud sea.
// Metres, y up, the court's paving at .13; north is -z (the outlook rail), the light bridge lands at x .9 on the south wall.

const WATER_Y = .15;

export const COURT_GARDEN: Omit<HalfGardenSpec, 'low'> = {
  look: {
    stone: '#f6eef0', stoneDark: '#a3868f', stoneWarm: '#efe0d4', moss: '#4f7f46', bark: '#7a4f68', straw: '#c8a25e',
    leaf: ['#4c9b5a', '#79bd57', '#2d806c', '#9ccf6a'], flower: ['#ff5c86', '#ff9ab2', '#fff4f0', '#ffcf5c', '#f07ab8'],
    light: '#14c4b4', bird: '#2b2d4d', mist: '#f6f1ff',
    water: { deep: '#167ea6', shallow: '#62d8da', foam: '#f2fbff' },
    envelope: '#cfe6ff', envelopeRim: '#fff1e2', rib: '#e8b65c', film: ['#5d4fd0', '#2bb8c6'],
    ridge: { low: '#8fa7b0', mid: '#a3b8ae', high: '#c9cfc0', rock: '#f1e8ee' },   // (far land seen through haze: blue-green, not a flat field green)
  },
  // (no stone map: the saidstone tileable pulled the nest wall to peach under the evening light; painted cream reads as 39)
  stream: {
    // from the pool's west rim, north-west past the wake spot (it opens the first view), under the walks, west along the
    // north side of the long planter to the reed bed by the west wall
    path: [[4.75, 7.35], /* (task ST1) it comes out from under the pool's rim: it ended before it, cut square (V2-39) */ [3.72, 6.95], [2.7, 5.55], [1.1, 4.25], [-.6, 4.15], [-2.3, 3.75], [-3.9, 3.35], [-5.4, 3.2], [-6.5, 3.05]],
    y: WATER_Y, width: .95, curb: .16, curbH: .07, speed: .55,
    // where the walks cross it: the bridge's walk north (x 1) and the wake spot's walk to the bare bed (x -.6)
    stones: [[.95, 3.92, .34], [1.3, 4.58, .32], [-.75, 3.86, .33], [-.45, 4.46, .3]],
    spill: { from: [4.02, .47, 6.95], to: [3.66, WATER_Y + .01, 6.95], width: .7 },
    styled: CHANNEL_WATER,   // (task WT1: kit/styled-water.ts; `?water=old` the plain stream shader)
  },
  reeds: [{ at: [-7.25, 2.95], rx: .9, rz: .9, count: 46, height: 1.25, y: .13 }],
  // (task OA1) the nest wall beyond the east wall is gone: the east side faces the wall of water, open over a low rail; the
  // nest wall stands beyond the west wall now (worlds/first-words-city.ts OA_PLACE, the Meshy piece). Was:
  // nestWall: { from: [9.45, -1.2], to: [9.45, 6.8], bow: .9, y: -.4, height: 4.6, ends: 1.9, thick: .9, rows: 4, hole: .36, nests: 7, birds: 9, seed: 4 },
  breath: { at: [-4.6, 9.05], yaw: 0, length: 3.2, depth: .95, height: .34, y: .13, bench: 1.9, mist: 46, seed: 11 },
  arches: [
    { at: [.95, .32, 9.86], yaw: 0, span: 6.8, height: 4.8, seed: 2 },        // (task ST1: was 2.9 by 3.2, a leg of it stood across the first view) over the light bridge's landing
    { at: [-8.86, .96, .7], yaw: Math.PI / 2, span: 2.6, height: 2.5, seed: 9 }, // on the west wall, over the bench beneath it
  ],
  bridges: [{ from: [-9.0, .9, 6.9], to: [-11.4, -.32, 7.3], width: 1.1, rise: .45, seed: 3 }],
  rocks: [
    { at: [-13.3, -.35, 7.5], r: 2.2, depth: 4.2, seed: 21, tree: 2.6 },     // the floating garden at the bridge's end
    // (task ST4, V7-12: the old game's closed ring gate, a cone with a blue disc beside the ship, and its rock) { at: [36, -9, -62], r: 3.4, depth: 6, seed: 33 },                        // the closed gate's rock
  ],
  // (task ST4, V7-12: the old game's closed ring gate, a cone with a blue disc beside the ship, and its rock) gate: { at: [36, -9, -62], yaw: -.52, radius: 2.6 },
  envelopes: [
    { at: [-13.3, -6.4, 7.5], r: 2.0, h: 1.7, tether: [-13.3, -4.4, 7.5] },
    { at: [-11.2, -4.2, 11.6], r: 1.2, h: 1.0 },
    { at: [3, -6.5, -15.5], r: 3.0, h: 2.4, tether: [2, -2.5, -12.6] },
    { at: [-4.5, -9.5, -17], r: 2.4, h: 2.0, tether: [-4, -3.5, -12.8] },
    { at: [11, -11, -20], r: 3.6, h: 2.8 },
    { at: [36, -15.5, -62], r: 2.6, h: 2.1, tether: [36, -13.5, -62] },
    { at: [13.5, -5.5, 4], r: 2.2, h: 1.8, tether: [10.5, -2.5, 3] },
    { at: [-6, -16, -28], r: 4.2, h: 3.2 },
    { at: [26, -18, -14], r: 3.4, h: 2.6 },
    { at: [4, -7.5, 15], r: 2.6, h: 2.0, tether: [2, -2.4, 12] },
  ],
  // (task ST1, asked by ST4) put away for the whole level: from the ride one stood bare and olive in the lake. Kept here
  /* ridges: [
    { at: [30, -70, -230], yaw: 0, width: 420, depth: 110, height: 60, seed: 5 },
    { at: [235, -70, -40], yaw: -Math.PI / 2, width: 360, depth: 110, height: 52, seed: 8 },
    { at: [-200, -70, -190], yaw: Math.PI / 4, width: 300, depth: 100, height: 46, seed: 13 },
  ], */
};
