import type { CompileLook } from '../kit/compile';
import type { LumenLook } from '../kit/lumen';
import { eraIsNew } from '../kit/era';

// Bellweather in the year 4000 (decided 29 Nov: keep the warm festival town and make its technology visible
// everywhere, a place where speech compiles into matter). Warm brass, rose and dusk violet stay; one accent is added:
// teal hard light for the town and Mira (cold white and red for the Warden). The words stay; what they look like
// changes. `era=0` in the address: the town as it was (kit/era.ts). Every tier draws the same things; lower tiers fewer
// points (never another look, never another full-screen pass).

export const ERA_NEW = eraIsNew();
// (main's RTX review, 29 Nov: '#5ff2dc' at 1.3 read as pale mint frosted glass against the peach sky: a deeper,
// saturated teal, near #19c8b8 on screen in the body, with a brighter thinner front)
export const ERA_TEAL = '#14c4b4';

type Tier = 'low' | 'medium' | 'high';
/** a made thing compiles when its word is said (kit/compile.ts): ~1.6 s from lattice to its own materials */
export const ERA_COMPILE: Record<Tier, CompileLook> = {
  high: { color: ERA_TEAL, secs: 1.6, edges: 4200, points: 1800, runners: 3, hard: .95, front: 3.4 },
  medium: { color: ERA_TEAL, secs: 1.6, edges: 2200, points: 900, runners: 2, hard: .95, front: 3.4 },
  low: { color: ERA_TEAL, secs: 1.6, edges: 1200, points: 500, runners: 1, hard: .95, front: 3.4 },
};

/** the town's lanterns are hard light (kit/lumen.ts): brass emitters, shapes of teal-to-gold light (hanging lanterns,
 *  string lights, the skiff's lantern); the same places, sizes and pools of light as the paper ones */
export const ERA_LUMEN: LumenLook = { teal: ERA_TEAL, warm: '#ffbf66', brass: '#c99a4e', glow: 1.45 };
/** what is faint on a town lantern's inside wall, and on the skiff's (its word) */
export const ERA_LUMEN_TEXT = { town: '✦  ✧', skiff: 'LANTERN' };
/** Mira's: all her teal (her hat's ribbon), the knot kept */
export const ERA_LUMEN_MIRA: LumenLook & { text: string } = { teal: ERA_TEAL, warm: '#8ff0dc', brass: '#c99a4e', glow: 1.5, text: 'MIRA' };
/** the town's bells are signal bells (kit/signal-bells.ts): a seam of teal light round each lip, gold in the mouth; a
 *  ring pulses rings of light out across the sky with the bell's word faint round them */
export const ERA_SIGNAL = { color: ERA_TEAL, inner: '#ffc46b', text: 'BELL · RING · BELL · RING · ', reach: 5, secs: 1.7, seamAt: .14, seamWidth: .035 };
/** the town's saying signs read as live displays (kit/sayings.ts): the read-count a teal readout, a slow scan line */
export const ERA_SIGNS = { accent: ERA_TEAL, readoutInk: '#0e2a2e', scan: .12, scanSecs: 5 };
/** banners have a fibre-optic thread (kit/fibre.ts): faint lines of light down the cloth, a glint running down them */
export const ERA_FIBRE = { color: ERA_TEAL, threads: [.08, .5, .92], width: .02, every: 4.5, glint: 1.6, base: .18 };
