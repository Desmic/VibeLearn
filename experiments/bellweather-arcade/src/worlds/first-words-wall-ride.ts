import type { SeatFeel, SeatLens } from '../kit/steered-seat';
import { OA_LAKE } from './first-words-city';

// The wall of water, ridden (task LW1): the numbers and colours of src/city/wall-ride.ts. a = metres along the wall (+z of the
// world, 0 at the wall's middle, z -120), b = metres up the water from where the bend leaves the lake (the lake is b < 0; the
// far shore's waterline is near b 281). No rules here: nothing counts, nothing is asked, nothing can be lost.

export const WALL_RIDE = {
  water: OA_LAKE.y,
  /** where he may go (a from, a to, b from, b to) and how far inside the turning back begins */
  ends: [-66, 420, -72, 262] as [number, number, number, number], soft: 46,   // (past -110 or so a green hill of the town stands in the water: held toward it he is turned well before; task LW1, round 2)
  /** the still water where the ride comes to rest (a natural place for a shore, should there be one): its middle, how far the
   *  quiet reaches; the arch of lanterns stands `behind` metres past it on the town's side, so he rests before it; two rows of
   *  lamps on the water lead in to it from the foot of the wall, and a few rise over it: what can be read from high on the wall (task LW1, round 2) */
  calm: { at: [150, -34] as [number, number], r: 34, ring: 7.5, lanterns: 13, behind: 19, rows: { each: 9, from: 46, to: -16, wide: 7.5, open: 11 }, rising: 9, tall: 46, color: '#ffb45e', glow: '#ffd99a' },
  /** let go of the stick: after `after` s it rides by itself. A player who never steered has the long ride: bends between these heights
   *  and along the wall (`along`), and after `home` s it goes to the calm. One who has steered (`steered` s of a real push in all) is
   *  taken there at once, at a pace that brings him in after about `homeIn` s, never faster than `homeMost` (task LW1, round 2) */
  /** (task ST4) `coast`: one who has steered and lets go keeps his ride for so many s: it swings on by itself from where he is; only then does it turn for the lanterns */
  lazy: { coast: 12, after: 1.1, ease: 1.6, mid: 122, swing: 92, every: 34, home: 58, along: [-20, 310] as [number, number], steered: .5, homeIn: 5.5, homeMost: 46 },
  /** the way on to the water: s on the edge, s in the air, where it touches (metres out from the edge, metres along), how fast it then goes */
  leap: { gather: .9, fall: 3.1, out: 58, along: 34, speed: 32, lag: .5, lensHome: 1.5 },
  /** down: s at rest before it goes on, and s the lift back to the walk takes */
  rest: 6, ashore: 10 /* (task ST4: was 6.5, and nothing in his hands) */, back: 1.3,
  /** (task ST4) the way home is his too: a glide from the still water up to the town, a swing to either side of its line (`wide` m, `push` m/s², `back` how hard the line draws him in, `drag`),
   *  forward dives and quickens, back floats up and slows (`dive`, `float` m; `quick`, `slow`: shares of the pace); over the first and last part (`free`: shares of the way) the line has him; `skim`: how near the lake he may come (m) */
  glide: { wide: 17, push: 34, back: 1.5, drag: 1.5, dive: 13, float: 7, quick: .4, slow: .28, ease: 2.6, free: [.05, .2, .48, .78] /* (the line has him again before the islands round the court: a left swing held longer went into the town's rock; task ST4) */, skim: 1.1, bank: .045 },   // (`back`: s the lens takes from the rest to behind him again; task LW1, round 2)
};

/** the swell on the face, the same in the shader and under the rider: heading (a, b), length (m), speed (m/s), height (m) */
export const WALL_SWELL: { dir: [number, number]; long: number; speed: number; high: number }[] = [
  { dir: [.42, .91], long: 58, speed: 8, high: 2.5 },
  { dir: [.94, -.34], long: 37, speed: -6, high: 1.25 },
  { dir: [-.55, .83], long: 21, speed: 5, high: .5 },
  { dir: [.8, .6], long: 13, speed: -4, high: .2 },
];
/** the swell's share on the flat lake, and over the last metres under the shore */
export const WALL_SWELL_AT = { lake: .4, shore: .35 };

export const WALL_WATER = {
  size: 150, grid: 170, gridLow: 96, lift: .32, sink: 1.1,
  deep: '#033c48', body: '#067483', light: '#1fb3ac', /* (task ST4: were #04405a, #077c8a, #22b7b4: greener and darker below, as painting 35) */ thin: '#8ff0d6', foam: '#f6fffb', lake: '#0a86a0', coral: '#ff6b52', gold: '#ffcf7e',
  flow: 7,
};
export const WALL_WAKE = { samples: 230, every: .033, life: 7.5, wide: .55, open: 1.35, most: 9, foam: '#f7fffc', air: '#7fe9da' };
export const WALL_DROPS = { count: 1900, countLow: 700, foam: '#f4fffd', warm: '#ffe6bd', sheet: { on: false, rows: 46, every: .022, life: .85 } };   // (`sheet`: the thin torn sheet off the rail in a hard turn; task LW1, round 2)

export const RIDE_LENS: SeatLens = { back: 4.9, high: 1.55, side: 1.1, ahead: 14, aim: 1.05, tilt: .66, follow: 2.2, fov: 52, rush: 16, swing: 2.2, keep: .82, tall: 1.9, rise: 1.4 };   // (`keep`, `tall`, `rise`: up the great crest; task LW1, round 2)

// (task ST4) a drop pays and what it paid is kept for the next climb: 21 to 47 m/s where it was 21 to 29; a crest taken fast throws him (`fling`)
const BASE: SeatFeel = { cruise: 21, top: 50, gain: 10.5, keep: .16, fling: .95, hold: .42, fall: 5.4, push: 1.32, brake: .5, turn: 1.15, ease: .16, grip: 3.1, scrub: .16, lean: .7, gravity: 10.5, length: 2.6, over: 0, bob: [.03, .5] };
/** what a thing is like to ride, by what it is: the first that fits (see `feelFor` in city/wall-ride.ts). `on`: laid flat like a
 *  board under him, stood on, or flying ahead and towing him by a thread */
export const RIDE_FEELS: Record<'board' | 'afloat' | 'towed' | 'heavy' | 'odd', SeatFeel> = {
  // a flat thing (a kite, a star, a page): quick, slides, comes off a crest easily
  board: { ...BASE, turn: 1.4, ease: .12, grip: 2.7, gravity: 11, cruise: 22, length: 2.2, over: .1 },
  // a thing that floats (a moon, a balloon, a cloud): slow to come round, hangs long in the air, rolls gently
  afloat: { ...BASE, cruise: 19, turn: 1.0, ease: .34, grip: 1.7, gravity: 6.4, fall: 3.6, bob: [.2, .42], over: .3, lean: .6 },
  // a thing with wings flies ahead and pulls: he skims on his own feet, light, fastest on the climb
  towed: { ...BASE, cruise: 24, fall: 2.6, turn: 1.25, ease: .22, grip: 2.4, gravity: 9.5, length: 1.4, over: .04, lean: 1.0 },
  // a boat, a whale, a piano: deep in the water, broad turns, keeps what a drop gave it, throws the most
  heavy: { ...BASE, cruise: 20, top: 54, gain: 12, keep: .11, hold: .24, fall: 5.6, turn: .82, ease: .42, grip: 3.6, gravity: 13, length: 5, over: -.12, bob: [.09, .3], lean: .5, scrub: .16 },
  // anything else (a teapot, a chair): it was never meant for this; it wobbles, spins a little on landing, and goes
  odd: { ...BASE, turn: 1.3, ease: .2, grip: 2.0, gravity: 8, bob: [.12, 1.3], length: 1.8, lean: .8 },
};
/** how big the thing is under him (m): its radius is brought between these */
export const RIDE_SIZE = { least: .95, most: 1.7, tall: 2, board: 1.6, towed: 1.15, heavy: 2.1 };

export const RIDE_COMPANY = {
  riders: [ { side: -26, ahead: 34, board: '#ff8a4c', cloth: '#e2443c', skin: '#8a5a44', suit: '#f3e6cf' }, { side: 34, ahead: 62, board: '#ffd06a', cloth: '#3f6fd0', skin: '#c98f6c', suit: '#e9573f' }, { side: 58, ahead: 12, board: '#f6efe0', cloth: '#ffb23e', skin: '#5a3a30', suit: '#24788a' } ],
  herons: { count: 7, high: [1.6, 4.4] as [number, number], ahead: 24, side: -11, color: '#fffaf0', beak: '#f2a53c', dark: '#3c4460' },
  fish: 7,
};

/** the one great breaking crest: a wave that runs along the wall and curls (a from it comes, m/s, its height and depth) */
export const RIDE_CREST = { long: 130, high: 12, wide: 26, speed: 5, ahead: 170, above: 82, every: 6,
  /** (task ST4) the one thing to aim for: turn down (or up) the wall in front of it and it comes to him and folds over him, and he rides through under it while it lasts. `gap`: from how far it comes (m), `chase` how fast (m/s), `steep`: how much of his way must go up or down; he rides `off` m before its ridge; it peels along with him at `peel` of his pace; `high` (m); `pull`: m/s² it gives him; `least`: s in it before coming out of it is an event */
  tube: { gap: 105, chase: 74, steep: .62, off: 7.2, peel: .62, high: 14, front: .15, pull: 7, least: 1.1 } };

/** new spoken lines (for VZ1): none are needed to ride; two he may say, once each, if the run wants them */
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [
  { speaker: 'Zip', text: 'It goes all the way up!', direction: 'Out of breath with joy, shouted over water and wind, his voice only just his again.' },
  { speaker: 'Zip', text: 'Look how small we were.', direction: 'Quiet, at rest on still water, looking back at the town. Wonder, not sadness.' },
];

/** the workbench (`?wallride=1`): where he goes from (the way past the seal) and where he is set down again */
export const WALL_RIDE_TRY = { from: [3.6, .13, -54] as [number, number, number], yaw: -Math.PI / 2, ashore: { at: [2.5, .13, -53.2] as [number, number, number], yaw: 0 /* (task ST4: turned to the water, -.4, a push ahead held him against the rim and the Gate never came) */, aside: 2.6, /* (task ST4, V7-14, V7-16) from his left: the wave and the open side behind him, not the school's wall */ seen: -.75 } };
