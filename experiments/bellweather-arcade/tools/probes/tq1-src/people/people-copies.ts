import type * as T from 'three';
import type { CopyRule, Looker } from '../kit/copy-by-size';

// Which of a person's three copies is drawn at which size (task TQ1): `full` (<who>.glb), `low` (<who>-low.glb: every face shape, half-size
// pictures) and `far` (<who>-far.glb: no face shapes, one small picture), made by AS4 (public/characters/lighter.json). In pixels tall in the
// drawn picture, the same on every tier and every screen. AS4's sheets gave metres; both its columns were turned into pixels with the
// sheets' 56 degree lens and the smaller figure of the two taken, so that both agree.

/** under this many pixels tall the far copy cannot be told from the full one */
export const FAR_UNDER = 48;
/** those whose far copy shows sooner: a dark hem, a big hat, a smile that goes (AS4-R4, R5, R8) */
const FAR_SOONER: Record<string, number> = { baker: 34, child: 34, topknot: 34, gardener: 34, cloud: 40, seagreen: 40, tails: 40 };
/** under this many the low one cannot: its pictures are 512 px, so a person this tall still has more picture than screen */
export const LOW_UNDER = 300;
/** a lighter copy is put on only this much below its size: wider than the steps the resolution takes by itself while playing */
export const COPY_MARGIN = 1.25;
/** who has copies (Mira's are to come with MF2's face) */
export const HAS_COPIES = new Set(['elder', 'baker', 'gardener', 'tuner', 'weaver', 'kiter', 'child', 'twists', 'braid', 'topknot', 'cloud', 'seagreen', 'tails']);

export const copyRule = (who: string): CopyRule => ({ steps: [{ copy: 'far', under: FAR_SOONER[who] ?? FAR_UNDER }, { copy: 'low', under: LOW_UNDER }, { copy: 'full', under: Infinity }], margin: COPY_MARGIN });

/** the game's camera and picture, given once by whoever makes them; until then everyone wears the full copy */
export const LOOKER: Looker = { camera: null, high: () => 0 };
export function peopleSeenBy(camera: T.Camera, high: () => number) { LOOKER.camera = camera; LOOKER.high = high; }
