// The pieces of the first level (task AG1; docs/THE-WHOLE-GAME.md 2.9 to 2.11). Data only: which things in the court give
// a picture (by looking at them), which happenings give a moment (by being there and holding) and for how long they can be
// held, each piece's word and what a moment adds to a thing. kit/gather-pieces.ts gathers them, kit/piece-wheel.ts shows
// them, src/city/pieces-place.ts plays them. A person's moment is read as plainly as a word (a person running makes a thing
// run): it never opens, scores or unlocks anything, and capturing it changes nothing in them (docs/DIRECTING.md rule 1).

/** things that give a picture: where to look (court x, y, z), how near he must stand */
export const PIECE_PICTURES: { id: string; word: string; at: [number, number, number]; near: number; fov?: number }[] = [
  { id: 'pic-bell', word: 'bell', at: [1.25, 2.0, -2.1], near: 4.5 },
  { id: 'pic-kite', word: 'kite', at: [-3.55, 1.6, -3.85], near: 4.5 },
  { id: 'pic-tree', word: 'tree', at: [-7.0, 4.2, -4.1], near: 7, fov: 44 },
  { id: 'pic-flower', word: 'flower', at: [-3.35, .45, 4.3], near: 3.6 },
  { id: 'pic-bird', word: 'bird', at: [-9.6, 2.4, -6.2], near: 7.5, fov: 40 },
  { id: 'pic-fountain', word: 'fountain', at: [-1.6, 1.0, 7.4], near: 4.5, fov: 40 },
];

/** happenings that give a moment. `who`: the court actor whose moment it is (the scene's `actor-<id>`), or `made`: a thing he
 *  made. `live`: when it is happening (a clip by name; a hand held above the head by `above` m; a made thing with a
 *  property at least so much). `grace`: seconds it can still be held after. `adds`: what it gives the thing a row makes. */
export interface MomentSpec {
  id: string; word: string; who: string[] | 'made'; near: number; grace: number;
  live: { clip?: string[]; handAbove?: number; made?: Record<string, number> };
  adds: { motion?: 'run' | 'lift' | 'ring' | 'clap'; props?: Record<string, number> };
}
export const PIECE_MOMENTS: MomentSpec[] = [
  // the child, unable to keep still while they wait for the next telling (ExcitedWalk): a person running
  { id: 'mo-running', word: 'running', who: ['child'], near: 6, grace: 1.5, live: { clip: ['ExcitedWalk', 'Jog'] }, adds: { motion: 'run', props: { alive: .6 } } },
  // the old man of the glass flowers, his hand left in the air too long
  { id: 'mo-raised', word: 'raised', who: ['glass'], near: 5, grace: 1.5, live: { handAbove: .95 }, adds: { motion: 'lift', props: { floats: .7, tall: .6 } } },
  // one on the bench stands, claps and sits again
  { id: 'mo-clapping', word: 'clapping', who: ['benchA', 'benchB'], near: 7, grace: 1.5, live: { clip: ['ClapSit', 'SitClap'] }, adds: { motion: 'clap', props: { rings: .6 } } },
  // something of his ringing
  { id: 'mo-ringing', word: 'ringing', who: 'made', near: 7, grace: 1.5, live: { made: { rings: .5 } }, adds: { motion: 'ring', props: { rings: 1 } } },
];

/** the kinds of piece on the wheel, in order round it, each kind's colour and form (task AG2: the kinds read apart by more
 *  than colour; WH1: things of light, no card or frame: a word is its letters of light on a stroke of its colour, a thing
 *  looked at is held in a pane of glass cut like a kite's sail (painting 34's iridescent kites), a moment in a round drop with
 *  a light running round its rim, time caught) */
export const PIECE_KINDS: { kind: 'word' | 'picture' | 'moment'; colour: string; shape: 'letters' | 'pane' | 'drop' }[] = [
  { kind: 'word', colour: '#ffc85a', shape: 'letters' }, { kind: 'picture', colour: '#7fe3d8', shape: 'pane' }, { kind: 'moment', colour: '#ff9ad0', shape: 'drop' },
];
/** (WH1) the wheel's look: the letters' light (warm, as the court's lamps), the air's dark round them (the paint's indigo ink,
 *  their contrast on a bright sky), the ring's light (his chest ring), the threads'; how far the chosen piece comes toward the
 *  eye and the rest stand back (m), and how much of the air's haze the rest take. (SW1) The wheel with many words was a crescent
 *  of labels: only the arc over him is in view (`arc` rad each side of the top; the rest go round the back out of sight), the
 *  kinds keep apart along it (`kindGap` piece sizes between words, pictures and moments), the far ones in view barely shrink
 *  (`farShrink`), and each takes a thumb's touch at least (`thumb` px round its middle, a 52 px target on a phone) */
export const PIECE_WHEEL_LOOK = { letter: '#fff4d8', halo: '#1f2540', ring: '#ffe7a8', thread: '#fff0c0', near: .35, back: .7, hazeK: .22,
  arc: 1.55, kindGap: 1.2, farShrink: .06, thumb: 26 };
/** the words he has on the wheel in the morning (he has all his words: the ones the court's things are) beside what he said */
export const PIECE_WORDS = ['kite', 'bell', 'bird', 'many', 'big', 'long', 'cloud', 'star'];

/** the Warden's trap (docs/THE-WHOLE-GAME.md 2.11): the pale shell closes over the court (`centre`, `radius`, court x, z),
 *  the way north shut by its wall. His opening: Mira's page lies against the shell at `seam` (an angle round the centre,
 *  0 = +x, toward -z is north) and there the shell is thin, and breathes. It gives way to a thing near it (`reach` m) that
 *  meets one of `answers` (the play's problem rules, by properties and facts); `refuse` is a joke. Nobody says so. */
export const PIECE_TRAP = {
  centre: [.3, 2.6] as [number, number], radius: 6.2, seam: -.8,   // (AG2: north-east on open ground, ag1-seam.mjs's walk test; AG1's -PI/2+.12 sat behind the bell arch,
  // hard to see)
  reach: 2.4, close: 3.2,
  /** (task TS1) the wall answers: `wall` how far outside the drawn shell its solid ring stands (m; he stops with his hands on it),
   *  `bow` how far it gives under a push (m), `hold` how long he can lean on it before it wins (s), `back` how far it sets him
   *  back (m); the same four for the thin place, which gives */
  wall: .25, push: { bow: .34, hold: 1.5, back: .45 }, give: { bow: .95, hold: 2.1, back: .3, deeper: .55 },
  /** the thin place: an opening like a doorway the web was drawn aside from (half its width, where its round top begins, m) */
  door: { half: 1.0, top: 1.45 },
  /** a ring goes out from a bell at `speed` m/s and is seen where it meets the shell; while he is shut in the bells strike one at a
   *  time, `strike` s apart, and a line of his is not said again within `again` s */
  ring: { speed: 5.5, stir: 4.5 }, strike: 10, again: 120,
  answers: [
    { how: 'sound', when: { rings: .5 }, line: 'It rang, and the thin place rang back. Sound gets through there.' },
    { how: 'run', when: { running: 1 }, line: 'It ran right at it. The thin place gave.' },
    { how: 'flock', when: { flies: .5, count: 3 }, line: 'Many wings at once. It could not hold them all out.' },
    { how: 'lift', when: { floats: .6, tall: .55 }, line: 'It rose against it and lifted the whole thing.' },
  ] as { how: string; when: Record<string, number>; line: string }[],
  refuse: [{ how: 'push', when: { weight: .7 }, line: 'It gives a little where the page is. Then it holds.' }] as { how: string; when: Record<string, number>; line: string }[],
  lines: { closed: '…It closed. Round all of us.', near: '', open: 'Open. Mira’s page was right there, all along.' },
};

/** Zip's lines when a row is made ({t} the thing, {m} the motion's word) */
export const PIECE_LINES: Record<string, string> = {
  run: 'A {t} that runs. Look at it go.',
  lift: 'A {t}, raised. Up it goes.',
  ring: 'A {t} that rings. Of course it does.',
  clap: 'A {t} that claps. For itself, mostly.',
  lend: 'A {a} {t}. The {a} came first, so it is a {t} that thinks it is a {a}.',
  none: 'Nothing to put it on. Make a thing first.',
  first: 'Oh. I can put them together.',
};
