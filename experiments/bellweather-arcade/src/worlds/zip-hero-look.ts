// How Zip looks (task ZN1, 22 Dec 2026): numbers and colours for src/zip/zip-body.ts, drawn by kit/cell-skin.ts, kit/cell-motes.ts
// and kit/cloth-strip.ts. Desmic: "make skin texture remind player that he is made up of millions of nanobots", "zip's color has to
// make sense in scenes also he can shape shift and change color". So: plates of warm pearl raised over plates of deep colour, the
// deep ones his darkest value and the pearl his lightest, so he holds against a pale floor and against a dark arch alike; the two
// colours are chosen for the place he is in, and a feeling repaints them. The scarf is the one thing on him that is not him.

/** a palette: raised plates, the warmer ones among them, the closed plates, the rim's light */
export interface ZipPaint { light: string; warm: string; deep: string; rim: string }
export interface ZipPlace { id: string; box?: [number, number, number, number]; paint: ZipPaint; fill: number; rimK: number; film: number; seam: number }
/** by place (x0, x1, z0, z1; the first that holds him; the last is everywhere else) */
export const ZIP_PLACES: ZipPlace[] = [
  // under the gate's arches: dark stone and violet shade. He carries his own soft light there
  { id: 'arches', box: [-3.5, 6.5, -9.6, -3.2], paint: { light: '#f6dcc0', warm: '#f2b878', deep: '#0f5868', rim: '#8ff5ec' }, fill: .2, rimK: .6, film: .7, seam: .42 },
  // by the water: coral stone and turquoise. The deep goes to ink violet, so the water does not swallow him
  { id: 'water', box: [-30, 40, -60, -18], paint: { light: '#f4d9c4', warm: '#f0b07c', deep: '#2a1f66', rim: '#bff7ff' }, fill: .06, rimK: .45, film: .75, seam: .26 },
  // the court's low sun on pale paving: petrol under pearl
  { id: 'court', paint: { light: '#efcfae', warm: '#e8a765', deep: '#0b3a50', rim: '#ffe2b8' }, fill: .18 /* (task ST1) was .03: one deep blue all over in the tree's shade */, rimK: .52 /* (task ST1) was .42 */, film: .7, seam: .24 },
];

/** what a feeling does to him, over the place's own paint (`mix`: how much of the place is left out) */
export interface ZipMoodSkin { paint?: Partial<ZipPaint>; mix: number;
  /** more plates raised (+) or closed (-); the flock's lean: strength and pace; plates parting; lines' and seams' strength */
  plates: number; shimmer: number; pace: number; gap: number; line: number; seam: number;
  /** motes: share out, how far (m), how they drift up (m), their light */
  loose: number; lift: number; rise: number; glow: number;
  /** his own light over the place's fill */ fill?: number }
export const ZIP_MOOD_SKIN: Record<string, ZipMoodSkin> = {
  calm: { mix: 0, plates: 0, shimmer: .8, pace: .9, gap: 0, line: 1.2, seam: 1, loose: .16, lift: .05, rise: .02, glow: .5 },
  // gold thrown outward, nearly every plate up and lit
  joy: { paint: { light: '#ffd27a', warm: '#ff9f1c', deep: '#064c50', rim: '#ffe08a' }, mix: .72, plates: .12, shimmer: 1.6, pace: 3.2, gap: .1, line: 2.2, seam: 2.2, loose: .62, lift: .16, rise: .16, glow: 1.45, fill: .10 }, // (task AP2) gold thrown outward over Zip's teal, scarf stays apart
  // sea-green climbing him in curls
  curiosity: { paint: { light: '#bfeed6', warm: '#6fdcb4', deep: '#055458', rim: '#7dfff0' }, mix: .68, /* (task ZM1) */ plates: .04, shimmer: 1.2, pace: 1.7, gap: 0, line: 2.2, seam: 1.8, loose: .34, lift: .1, rise: .1, glow: 1.3, fill: .06 },
  // slate, and light running down it like rain on glass; what comes loose falls
  sorrow: { paint: { light: '#8d92b4', warm: '#7b7fa6', deep: '#1c2350', rim: '#7f9bff' }, mix: .96, plates: -.12, shimmer: .25, pace: .3, gap: 0, line: 2.6, seam: .6, loose: .22, lift: .035, rise: -.34, glow: .9 },
  // ember: straight and hot, the plates locked
  courage: { paint: { light: '#f2a878', warm: '#ef6a32', deep: '#6d0f1c', rim: '#ff8a4a' }, mix: .9, plates: .08, shimmer: 1.1, pace: 2.4, gap: 0, line: 2.4, seam: 2.4, loose: .3, lift: .07, rise: .12, glow: 1.6, fill: .08 },
  // pale violet, drawn in: the plates shut from the edges and shiver
  fear: { paint: { light: '#c9bfee', warm: '#a294dc', deep: '#33246b', rim: '#cdbdff' }, mix: .88, plates: -.2, shimmer: 1.3, pace: 6.5, gap: .12, line: 2, seam: 1.4, loose: .4, lift: .05, rise: 0, glow: .9 },
  surprise: { paint: { light: '#e2f6f2', warm: '#a8efe2', deep: '#075c6c', rim: '#e6ffff' }, mix: .72, plates: .10, shimmer: 1.3, pace: 2.8, gap: .08, /* (task ZM1: with a fifth of his plates away and the rest near white he looked see-through in talks) */ line: 2.2, seam: 2, loose: .7, lift: .18, rise: .08, glow: 1.5, fill: .03 },
  doubt: { paint: { light: '#b5b1b2', warm: '#968f9c', deep: '#3a4257', rim: '#a9b8c8' }, mix: .75, plates: -.1, shimmer: .4, pace: .6, gap: .06, line: 1.6, seam: .7, loose: .14, lift: .04, rise: 0, glow: .4 },
};

/** the voice taken: what has no colour yet is this grey; the plates hold still; nothing leaves him */
export const ZIP_GREY = { colour: '#8f929c', still: .12, loose: .02, secs: .9, home: 2.2,
  /** colour come back per word met and per way opened, and the most before the voice itself is home */
  word: .13, way: .16, most: .86 };

export const ZIP_FIGURE = { motes: 2600, motesLow: 900, size: .0062,
  /** a moving body's air: metres of trail per m/s, and how many more flakes a run shakes loose */
  trail: .13, trailMax: .62, run: .75,
  /** a stop: one ripple as they settle (from this speed, m/s) */
  settle: { from: 1.7, speed: 1.9, k: 1.15 } };

/** a making comes out of him: the wave down the arm, the flakes that go into the thing, how much thinner he is until they are back */
export const ZIP_MAKING = { bigKinds: ['blocks', 'bridges', 'carries'], bigSize: 1.5, secs: 2.1, big: 3.2, share: .6, bigShare: 1, arm: 1.9, gap: .75, thin: .005, colour: '#ffd98a', aim: .9, hold: .6, bigHold: .7, gust: 3.2 };

/** the side of him that faces someone takes up their clothes' two main colours */
export const ZIP_EMPATHY = { from: 3, full: 1.15, k: .74, bonds: { mira: 1 } as Record<string, number>, rate: 1.8, beat: [3.2, 6.5] as [number, number] };
/** before the Warden the side that faces him goes pale and shuts, and what is loose streams away from him */
export const ZIP_COLD = { name: 'warden-court', from: 17, full: 8, away: .3 };

/** the scarf's long tails, from the knot at the back of his neck (metres, body space) */
export const ZIP_SCARF = { colour: '#f0601a', fill: .2,
  tails: [
    { length: .84, rows: 15, cols: 4, width: [.05, .15, .11] as [number, number, number], slant: .05, at: [-.045, 1.262, .062] as [number, number, number], across: [.8, .12, .35] as [number, number, number] },
    { length: .58, rows: 11, cols: 3, width: [.045, .115, .085] as [number, number, number], slant: -.04, at: [.0, 1.258, .07] as [number, number, number], across: [.9, -.1, .2] as [number, number, number] },
  ] };
