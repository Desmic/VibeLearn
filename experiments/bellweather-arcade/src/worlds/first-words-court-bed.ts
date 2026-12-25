// Data only (task ST1): the round bed by the channel, the leaves of the long stone seat, the two kites over it (src/city/court-bed.ts builds them).
// Who keeps them: everybody who passes the bed leaves it alone and stops to look: its flowers open when somebody nearby says a thing into being, so it is the
// court's own diary of a morning. The kites belong to nobody; they like this corner because the wind turns here.
import type { LeafLook, MassSpec } from '../kit/painted-foliage';
import { PF_BLADES, PF_FLOWERS, PF_GREEN } from './first-words-foliage';

/** the bed: where the old turned soil lay (x, floor, z), half its width and its depth against it */
export const COURT_BED = {
  /** (JB1's walks, 25 Dec: at (-.35, 1.2) it stood in the way from the middle to the thin place, and in the Warden's lens) west of the walk, by the pair under the tree */ at: [-3.25, .13, 1.35] as [number, number, number], r: .92, deep: .72,
  stone: '#f2dfc8', lip: '#ffeed6', moss: '#3d6f4c',
  leaves: PF_BLADES as LeafLook, low: PF_GREEN as LeafLook,
  masses: [
    { at: [0, .16, 0], r: [.5, .4, .36], way: 'rise', n: 46, size: [.4, .72], tone: .1 }, { at: [-.42, .15, .08], r: [.36, .3, .3], way: 'rise', n: 26, size: [.32, .52], tone: .16 }, { at: [.42, .15, -.06], r: [.36, .3, .3], way: 'rise', n: 26, size: [.32, .54], tone: .06 },
  ] as MassSpec[],
  skirt: [{ at: [0, .17, 0], r: [.82, .14, .58], way: 'drape', n: 80, size: [.13, .21], tone: .05 }] as MassSpec[],
  /** the flowers: [x, z, height, size], the first open already; the rest open one or two at a time */
  flowers: [[-.12, .2, .74, 1.1], [.3, .12, .6, .9], [-.46, .04, .58, .95], [.1, -.2, .86, 1.15], [.56, -.06, .5, .85], [-.28, -.22, .72, .9], [.02, .38, .5, .85], [-.62, -.1, .44, .8], [.42, -.28, .7, 1], [-.36, .32, .46, .8], [.66, .16, .42, .75], [.22, .34, .56, .85]] as [number, number, number, number][],
  open: 3, petal: ['#ff6f5e', '#ffb45c', '#ff8fa0', '#fff0d2'], heart: '#ffd76a', stem: '#2f6b45',
};

/** the long seat's planted top (facade.ts box(-6.45, .65, 4.82)): what grows out of it, over its edge toward the light */
export const COURT_SEAT = {
  /** x from, to, z from, to: a lens this side of 1.7 m from it makes the leaves bow */ reach: [-8.6, -4.3, 4.3, 5.3],
  leaves: PF_BLADES as LeafLook, bloom: PF_FLOWERS as LeafLook,
  masses: [[-8.3, 4.72, .5], [-7.55, 4.95, .62], [-6.85, 4.68, .48], [-6.1, 4.92, .6], [-5.35, 4.7, .46], [-4.7, 4.9, .38]].map(([x, z, h], i) => ({ at: [x, 1.18, z], r: [.46, h * .8, .36], way: 'rise', n: 34, size: [h * .8, h * 1.35], tone: i % 2 ? .02 : .12 })) as MassSpec[],
  blooms: [[-7.95, 4.9, .4], [-6.5, 4.75, .42], [-5.05, 4.85, .3]].map(([x, z, h]) => ({ at: [x, 1.22, z], r: [.4, h, .3], way: 'rise', n: 16, size: [.1, .16], tone: .1 })) as MassSpec[],
};

/** (task ST1, V3-53) the seat along the planter's front, a wave of stone with a rolled lip (it was a grey slab with a square end), and the cloths on it.
 *  Whoever sits here first in the morning lays a cloth down, and leaves it for whoever comes next. */
export const COURT_SEAT_STONE = {
  x: [-9.03, -3.87], stone: '#f4e2ca',
  /** its outline, [z, y], from the wall over the seat and the lip to the foot */ line: [[5.3, .82], [5.45, .8], [5.7, .79], [5.92, .815], [6.03, .85], [6.1, .83], [6.12, .76], [6.05, .68], [5.88, .58], [5.72, .42], [5.66, .26], [5.7, .11]] as [number, number][],
  /** [x, half its width, how far it hangs (outline steps), its colour, its stripes] */ cloths: [[-7.7, .52, 8.1, '#e8604a', '#ffd9a0'], [-5.15, .36, 7.3, '#2f8f96', '#fff0d2']] as [number, number, number, string, string][],
};

/** the two folded kites: where each hangs, its span, its skins, its turn */
export const COURT_LOOSE_KITES = [
  { at: [-9.7, 4.3, 6.6], span: 1.05, ink: '#fff0be', fold: '#e8503a', tail: '#e8503a', turn: .5 },
  { at: [-10.7, 3.6, 7.3], span: .8, ink: '#58c9cb', fold: '#2f79a8', tail: '#ffcf6a', turn: -.35 },
] as { at: [number, number, number]; span: number; ink: string; fold: string; tail: string; turn: number }[];

/** a 14, set in the floor at the rim where the one before him was to arrive; no one explains it */
export const COURT_MARK = { at: [1.15, .134, -11.45] as [number, number, number], turn: .25, size: .5, color: '#d9a35a', seen: .62 };

/** the light under whoever steps on the channel (src/city/water-steps.ts). Everybody here walks on the water; the children do it for the rounds */
export const COURT_WATER_STEPS = { half: .5, y: .162, color: '#ffd9a0', core: '#fff6df', secs: 1.9, wide: 1.15, k: .95, max: 40 };
