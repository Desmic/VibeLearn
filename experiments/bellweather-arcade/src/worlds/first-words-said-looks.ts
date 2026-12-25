// Data only (task ST1): what some everyday words look like when he says them, built from turned and bent shapes (kit/made-things.ts PartSpec `turn`, `path`).
// +x is the way a thing faces, its foot at 0 (the lantern: its skin's lowest point), metres. Spread over DREAM_LOOKS in first-words-dream-words.ts.
// Who keeps them, and why:
//   lantern   for company: a word somebody said, in a skin of colour, that comes along
//   umbrella  for the drumming of rain on it
//   chair     a shell that leans back with whoever sits in it
//   duck, goose, sheep   for themselves
import type { Way } from '../kit/company';
import type { MadeMoves, PartSpec, PartMove } from '../kit/made-things';

type V3 = [number, number, number];
const at = (s: PartSpec['s'], d: number[], c: string, p: V3, x: Partial<PartSpec> = {}): PartSpec => ({ s, d, c, at: p, ...x });
const turn = (t: [number, number][], c: string, x: Partial<PartSpec> = {}): PartSpec => ({ s: 'cyl', d: [], c, turn: t, ...x });
const rod = (path: V3[], r: number, c: string, x: Partial<PartSpec> = {}, end = r): PartSpec => ({ s: 'cyl', d: [r, end], c, path, ...x });
const both = (f: (s: 1 | -1) => PartSpec[]): PartSpec[] => [...f(1), ...f(-1)];

const GOLD = '#d99a45', INK = '#2c2140', SHELL = '#ffe9cf', CORAL = '#f0644f', BILL = '#ff8a3c';

// the umbrella: eight panels between eight ribs
const RIB = (i: number): V3[] => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return [[.03 * c, 1.93, .03 * s], [.42 * c, 1.865, .42 * s], [.7 * c, 1.73, .7 * s], [.885 * c, 1.555, .885 * s]]; };

// a bird of the water: a body, a neck so high, and its colours
const waterBird = (o: { neck: number; body: string; wing: string; head: string; k?: number }): PartSpec[] => { const h = o.neck, W = o.wing; return [
  at('ball', [.25], o.body, [0, .29, 0], { main: true, size: [1.42, .86, .98], part: 'Body', joint: [0, .16, 0] }),
  at('ball', [.17], o.body, [.17, .31, 0], { main: true, size: [1, 1.02, .98], part: 'Body' }),
  at('cone', [.15, .34, 12], o.body, [-.4, .4, 0], { main: true, rot: [0, 0, 1.02], size: [1, 1, .72], part: 'Tail', joint: [-.28, .34, 0] }),
  ...both(s => [at('ball', [.2], W, [-.07, .34, .2 * s], { size: [1.35, .66, .3], rot: [0, .1 * s, .12], part: s > 0 ? 'WingL' : 'WingR', joint: [.08, .4, .17 * s] }),
    at('ball', [.12], W, [-.26, .37, .185 * s], { size: [1.5, .45, .28], rot: [0, .16 * s, -.2], part: s > 0 ? 'WingL' : 'WingR' })]),
  rod([[.2, .33, 0], [.31, .42 + h * .25, 0], [.3, .47 + h * .7, 0], [.31, .52 + h, 0]], .125, o.head, { main: o.head === o.body, part: 'Neck', joint: [.24, .4, 0] }, .085),
  at('ball', [.125], o.head, [.33, .57 + h, 0], { main: o.head === o.body, size: [1.1, 1, .95], part: 'Neck' }),
  at('ball', [.075], BILL, [.475, .545 + h, 0], { keep: true, size: [1.35, .36, .92], part: 'Neck' }), at('ball', [.06], '#e0692c', [.455, .52 + h, 0], { keep: true, size: [1.3, .3, .85], part: 'Neck' }),
  ...both(s => [at('ball', [.021], INK, [.395, .605 + h, .082 * s], { keep: true, part: 'Neck' }), at('ball', [.007], '#ffffff', [.41, .614 + h, .093 * s], { keep: true, part: 'Neck' }),
    rod([[.02, .14, .09 * s], [.0, .07, .095 * s], [.02, .015, .1 * s]], .017, BILL, { keep: true, part: s > 0 ? 'FootL' : 'FootR', joint: [.02, .15, .09 * s] }),
    at('ball', [.065], BILL, [.055, .014, .1 * s], { keep: true, size: [1.2, .2, .95], part: s > 0 ? 'FootL' : 'FootR' })]),
]; };

// the sheep's wool: curls laid round a body, none quite where the last one was
const WOOL: PartSpec[] = Array.from({ length: 26 }, (_, i) => { const y = 1 - (i + .5) / 26 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return at('ball', [.135 + (i * 7 % 5) * .009], i % 3 ? '#fff4e0' : '#f6dfcb', [-.03 + r * Math.cos(a) * .35, .55 + y * .215, r * Math.sin(a) * .245], { main: true, part: 'Body', joint: [0, .4, 0] }); });
const FACE = '#54405e';

export const SAID_LOOKS: Record<string, { parts: PartSpec[] }> = {
  // a word in a skin: a round of light drawn over hoops, a cap and a foot of gold, a tail that trails after it
  lantern: { parts: [
    // a tall smooth skin with three thin hoops: ten lobes and a round belly made it a pumpkin (seen 25 Dec)
    turn([[.06, .0], [.115, .03], [.165, .1], [.188, .19], [.192, .27], [.18, .36], [.142, .44], [.09, .49], [.06, .505]], '#ffb765', { lit: true, main: true }),
    ...([[.1, .172], [.23, .196], [.36, .186]] as [number, number][]).map(([y, r]) => at('torus', [r, .005], GOLD, [0, y, 0], { keep: true, rot: [Math.PI / 2, 0, 0] })),
    turn([[.066, .495], [.058, .515], [.02, .522], [.008, .53]], GOLD, { keep: true }),
    turn([[.012, -.02], [.035, -.012], [.066, .006]], GOLD, { keep: true }),
    at('torus', [.036, .006], GOLD, [0, .562, 0], { keep: true }),
    at('ball', [.02], CORAL, [0, -.035, 0], { keep: true, part: 'Tail', joint: [0, -.015, 0] }),
    rod([[0, -.05, 0], [-.03, -.13, .01], [-.01, -.21, -.01], [-.05, -.3, 0]], .013, CORAL, { keep: true, part: 'Tail', size: [1, 1, .5] }, .034) ] },
  // eight panels, a pale stem, a hook to hang it by; `Top` opens
  umbrella: { parts: [
    turn([[.012, 1.955], [.2, 1.94], [.42, 1.88], [.62, 1.785], [.78, 1.665], [.9, 1.545]], CORAL, { main: true, lobes: [8, .13], stripe: '#ffdcae', part: 'Top', joint: [0, 1.86, 0] }),
    ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [rod(RIB(i), .009, GOLD, { keep: true, part: 'Top' }, .006), at('ball', [.017], GOLD, [.893 * Math.cos(i * Math.PI / 4), 1.55, .893 * Math.sin(i * Math.PI / 4)], { keep: true, part: 'Top' })]),
    turn([[.034, 1.93], [.028, 1.98], [.012, 2.03], [.006, 2.1]], GOLD, { keep: true }),
    rod([[0, .42, 0], [0, 1.2, 0], [0, 1.95, 0]], .017, SHELL, { keep: true }),
    rod([[0, .62, 0], [0, .4, 0], [.012, .27, 0], [.075, .205, 0], [.14, .245, 0], [.15, .33, 0]], .026, '#a4553f', { keep: true }, .021), at('ball', [.027], GOLD, [.15, .335, 0], { keep: true }), at('torus', [.02, .009], GOLD, [0, .62, 0], { keep: true, rot: [Math.PI / 2, 0, 0] }) ] },
  // one shell, thin at its lip, a cushion the colour of the inside of a fig, three legs set wide
  chair: { parts: [
    turn([[.1, .33], [.27, .345], [.36, .43], [.41, .6], [.445, .83], [.47, .985], [.452, 1.0], [.42, .84], [.38, .62], [.325, .47], [.24, .4], [.1, .385]], SHELL, { main: true, arc: [.29, .42], size: [1, 1, 1] }),
    turn([[.02, .32], [.27, .335], [.365, .42], [.35, .45], [.02, .44]], SHELL, { main: true }),
    at('ball', [.315], '#c8405e', [.02, .47, 0], { size: [1, .27, 1] }), at('ball', [.022], GOLD, [.02, .553, 0], { keep: true, size: [1, .5, 1] }),
    ...[0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 + Math.PI, c = Math.cos(a), s = Math.sin(a); return rod([[.16 * c, .36, .16 * s], [.27 * c, .19, .27 * s], [.33 * c, .0, .33 * s]], .034, '#a4553f', { keep: true }, .018); }) ] },
  duck: { parts: waterBird({ neck: .02, body: '#fff1d6', wing: '#f2b46a', head: '#fff1d6' }) },
  goose: { parts: waterBird({ neck: .3, body: '#fffaf0', wing: '#d9dcf0', head: '#fffaf0' }) },
  sheep: { parts: [ ...WOOL,
    at('ball', [.13], FACE, [.42, .66, 0], { keep: true, size: [1.35, 1, .86], rot: [0, 0, -.4], part: 'Head', joint: [.28, .66, 0] }), at('ball', [.062], '#6b5474', [.535, .605, 0], { keep: true, size: [1, .8, 1], part: 'Head' }),
    at('ball', [.12], '#fff4e0', [.33, .79, 0], { main: true, part: 'Head' }), at('ball', [.085], '#f6dfcb', [.41, .8, .045], { main: true, part: 'Head' }), at('ball', [.08], '#fff4e0', [.385, .8, -.06], { main: true, part: 'Head' }),
    ...both(s => [at('ball', [.075], FACE, [.35, .69, .155 * s], { keep: true, size: [.55, .42, 1.25], rot: [.35 * s, 0, 0], part: s > 0 ? 'EarL' : 'EarR', joint: [.35, .7, .09 * s] }),
      at('ball', [.024], '#fff8ea', [.475, .7, .094 * s], { keep: true, part: 'Head' }), at('ball', [.014], INK, [.49, .7, .108 * s], { keep: true, part: 'Head' }),
      ...([['Fore', .19], ['Hind', -.2]] as [string, number][]).map(([n, x]) => rod([[x, .36, .115 * s], [x + .012, .17, .12 * s], [x, .0, .12 * s]], .036, FACE, { keep: true, part: n + (s > 0 ? 'L' : 'R'), joint: [x, .36, .115 * s] }, .029))]),
    at('ball', [.08], '#fff4e0', [-.42, .57, 0], { main: true, part: 'Tail', joint: [-.34, .58, 0] }) ] },
};

const S = ['L', 'R'] as const;
const waddle = (neck: number): MadeMoves => ({ full: 1.3, parts: [
  { part: 'Body', axis: 'x', rest: .015, go: .1, hz: .4, goHz: 2.1 }, { part: 'Neck', axis: 'x', rest: .02, go: .09, hz: .4, goHz: 2.1, at: .45 },
  { part: 'Neck', axis: 'z', rest: .05, go: neck, hz: .23, goHz: 4.2, at: .1 }, { part: 'Neck', axis: 'y', rest: .42, go: .05, hz: .13, goHz: .4 },
  { part: 'Tail', axis: 'y', rest: .14, go: .28, hz: 1.7, goHz: 4.2 }, ...S.flatMap((s, i): PartMove[] => [{ part: 'Wing' + s, axis: 'x', rest: .03 * (i ? -1 : 1), go: .09 * (i ? -1 : 1), hz: .5, goHz: 4.2 }, { part: 'Foot' + s, axis: 'z', rest: 0, go: .62, hz: 0, goHz: 2.1, at: i * .5 }]) ] });
export const SAID_MOVES: Record<string, MadeMoves> = {
  duck: waddle(.08), goose: waddle(.13),
  // it walks a little behind its own idea of where it is going
  sheep: { full: 1.2, parts: [ { part: 'Body', axis: 'z', rest: .008, go: .035, hz: .3, goHz: 3.2 }, { part: 'Head', axis: 'z', rest: .07, go: .07, hz: .21, goHz: 3.2, at: .2 }, { part: 'Head', axis: 'y', rest: .3, go: .06, hz: .11, goHz: .5 },
    ...S.flatMap((s, i): PartMove[] => [{ part: 'Ear' + s, axis: 'x', rest: .1 * (i ? -1 : 1), go: .16 * (i ? -1 : 1), hz: .37, goHz: 3.2, at: i * .2 }, { part: 'Fore' + s, axis: 'z', rest: 0, go: .5, hz: 0, goHz: 1.6, at: i * .5 }, { part: 'Hind' + s, axis: 'z', rest: 0, go: .46, hz: 0, goHz: 1.6, at: .5 + i * .5 }]),
    { part: 'Tail', axis: 'y', rest: .1, go: .5, hz: 1.1, goHz: 3.2 } ] },
  lantern: { full: 2, parts: [{ part: 'Tail', axis: 'z', rest: .16, go: .1, hz: .5, goHz: 1.1, goLean: -.28 }, { part: 'Tail', axis: 'x', rest: .16, go: .18, hz: .37, goHz: .9, at: .3 }] },
};

/** words whose direction points at no kind, or at the wrong one: a chair flew, a bed and a hat drifted off, a pencil grew. What stands, stands */
export const SAID_KINDS: [string, string, string][] = [
  ['blocks', 'thing:3 sit:3 wood:1 home:.6', 'chair,table,bench,stool,bed'],
  ['blocks', 'thing:3 wear:3 soft:.5 hard:.5', 'hat,crown'],
  ['blocks', 'thing:3 wood:1.4 long:1 magic:.6 hard:1', 'pen,pencil,paintbrush,brush,crayon'],
  ['blocks', 'thing:3 cold:3 round:1.5 play:1 hard:.6', 'snowman'], ['blocks', 'thing:3 round:3 play:2 hard:.4', 'ball'], ['blocks', 'thing:3 home:2 soft:1 tall:.6', 'tent'],
];

/** words whose things keep somebody company (kit/company.ts) */
export const SAID_WAYS: Record<string, Way> = {
  lantern: { way: 'tag', lift: .42, after: .9, side: .85, more: .44, pool: { color: '#ff9a3e', r: 1.25, k: .5 } },
  umbrella: { way: 'shelter', lift: .78, after: .5, reach: 2.3, lean: .2, beside: .42, opens: 'Top', opensAt: .75 },
};
