import type { BannerSpec } from '../kit/banners';
import type { InteriorOpts } from '../kit/window-interior';

// Dressing for the conservatory (task H4), as data over the existing building: its windows show warm lit rooms
// (kit/window-interior.ts, on the glazing materials named here) and festival banners hang between the courtyard
// windows (kit/banners.ts), moving in the one wind. The building's own models are untouched (they are authored in
// Blender, which this work could not run).

/** glazing materials that get rooms behind them: by name prefix */
export const LIT_GLAZING = ['Atelier Glazing', 'Facade Glass'];
export const LIT_ROOMS: InteriorOpts = { cell: [2.2, 4.2, 4.4], offset: [0, 1.7, -6.3], light: '#ffc27a', wall: '#ecd0a6', floor: '#8f5f3e', show: .6,
  // (task K) rooms the wing's whole depth (a cell face just outside the long wing's courtyard glass at z -6.2,
  // so the room runs back to the far glazing at z -1.95; the upper floor's rooms stand on y 1.7 so a glance down meets
  // their floor), and a lamp, a
  // cabinet or a potted tree, and curtains at their own depths: rooms, not panels
  layers: { lamp: { depth: 1.1, at: .66, color: '#ffd59a' }, piece: { depth: 2.4, height: .36, color: '#4b3427' }, curtain: { depth: .12, width: .13, color: '#b5584a' } } };

const CORAL: [string, string] = ['#c8684f', '#f6e7c8'], TEAL: [string, string] = ['#2f7f80', '#f2cf72'], INDIGO: [string, string] = ['#4b5d98', '#f4e6c6'];
/** between the courtyard windows of the long wing (rear elevation, z -6.12, facing the outlook) and the coral wing */
export const CONSERVATORY_BANNERS: BannerSpec[] = [
  { at: [-8.95, 5.0, -6.42], yaw: Math.PI, w: .62, h: 2.3, colors: TEAL },
  { at: [-6.78, 5.0, -6.42], yaw: Math.PI, w: .7, h: 2.5, colors: CORAL },
  { at: [-4.52, 5.0, -6.42], yaw: Math.PI, w: .7, h: 2.5, colors: INDIGO },
  { at: [-2.3, 5.0, -6.42], yaw: Math.PI, w: .62, h: 2.3, colors: TEAL },
  { at: [4.72, 5.0, -6.45], yaw: Math.PI, w: .55, h: 2.2, colors: CORAL },
  { at: [7.72, 5.0, -6.45], yaw: Math.PI, w: .55, h: 2.2, colors: INDIGO },
];
