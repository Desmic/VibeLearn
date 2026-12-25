import type { DreamLook } from './first-words-dream-words';

// (task ST2, the whole file) Data only: the bridge he says. One long sheet, folded: Zip makes it in one breath, as a child makes a paper bridge. It arches from his feet, its
// long edges are folded up into rails, and a seam of light runs down the crease. Along +x from the speaker's side, deck at the ground (as every span is).
// How it lies down and springs under him: src/city/ride-place.ts (its deck is measured from this shape).
type Part = Extract<DreamLook, { parts: unknown }>['parts'][number];
const LONG = 4.1, N = 14, RISE = .4, SHEET = '#fff0d8', FOLD = '#ffab78' /* (task ST1) was '#ffd2ae': plain grey in shade */, LIP = '#f2a184', SEAM = '#ffd57e';
const parts: Part[] = [];
for (let i = 0; i < N; i++) {
  const u = (i + .5) / N, x = u * LONG, y = 4 * RISE * u * (1 - u), s = Math.atan(4 * RISE * (1 - 2 * u) / LONG), l = LONG / N / Math.cos(s) + .012;
  const lay = (side: 1 | -1, tilt: number, up: number, out: number, d: [number, number], c: string, more: Partial<Part> = {}) => { const t = side * tilt, h = y + up;
    parts.push({ s: 'box', d: [l, d[0], d[1]], c, at: [x, h * Math.cos(t), side * out + h * Math.sin(t)], rot: [t, 0, s], ...more }); };
  for (const side of [1, -1] as const) {
    lay(side, .05, -.02, .275, [.035, .52], i % 2 ? SHEET : '#fbe8cc', { main: true });   // the sheet, a shade apart at each fold
    lay(side, .3, .16, .54, [.36, .03], FOLD, { main: true });                                      // its edge folded up: the rail
    lay(side, .3, .13 + (i % 2) * .05, .56, [.03, .012], SEAM, { keep: true });   // (task ST1) a stitch of light along the outside
    lay(side, .3, .35, .575, [.03, .11], LIP);                                                      // and over
  }
  parts.push({ s: 'box', d: [l, .02, .035], c: SEAM, at: [x, y + .008, 0], rot: [0, 0, s], keep: true });
}
export const SAID_BRIDGE: DreamLook = { parts };
