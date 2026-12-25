// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import * as T from 'three';
import type { FlightText, FlightPractice } from '../kit/lane-flight';
import type { FanFlightSpec } from '../kit/fan-gates';
import { WARMTH_T } from './stop3-chime';

// The sky lanes of "The First Words": the flight out to Blossom Isle (kit/lane-flight.ts flies it),
// the Warden's drones along it, and what the flight says.

// out over the clouds, around the west side, and in to Blossom Isle. (Task P1-G: first a wide loop out west over open sky,
// the steering stretch below, before the forks; the lane grew from 169 m to 247 m, the forks about 23 m apart, were 25 m.
// A loop east first ran through the conservatory isle's trees and pillars: looked at along the lane every 20 m.)
export const BLOSSOM_LANE = [
  [2, 7, -35], [-12, 10, -52], [-30, 11, -70], [-56, 12, -74], [-74, 12, -52], [-70, 13, -26], [-54, 13, -10], [-40, 14, 8], [-26, 12, 30], [-12, 8, 44],
].map(p => new T.Vector3(...p));
/** a hop between two isles (from the mooring at `a` to the landing at `b`, the isles' heights `up0` and `up1`): a wide
 *  S over the sea, long enough for its forks (two swings of `swing` metres, rising from one isle's height to the next) */
export function hopLane(a: T.Vector3, b: T.Vector3, up0: number, up1: number, swing = 30) {
  const side = new T.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize();
  return [.1, .22, .34, .46, .58, .7, .82, .92].map(k => a.clone().lerp(b, k).addScaledVector(side, Math.sin(k * Math.PI * 2) * swing).setY(9 + up0 + (up1 - up0) * k + Math.sin(k * Math.PI) * 4));
}
/** the Warden's drones: x, y, z, and a phase so their lights don't sweep in step */
export const BLOSSOM_DRONES: [number, number, number, number][] = [[-8, 13, -58, 0], [-44, 16, -2, 1.6], [-20, 14, 38, 3]];

/** the first flight's steering stretch (task P1-G, blind run 48: "That flight was over before I figured out I could steer."):
 *  one prompt as the skiff lifts off, then three petal rings, each a real turn off the middle (left, right, left), flown
 *  slowly, before the wind words' forks and the drones; about 16 s of steering before the first fork, about 26 s in all */
export const BLOSSOM_PRACTICE: FlightPractice = {
  sides: [-5.5, 5.5, -5.5], lead: 30, gap: 30, after: 30, speed: 7.5, color: '#ff9ec8', r: 2.2,
  // (short: a longer one ran off an upright phone's edge)
  prompt: 'Steer with the stick through the petal rings!', promptKeys: 'A and D to steer through the petal rings!',
  hit: (n, of) => n >= of ? 'Got the hang of it!' : `Petal ring ${n} of ${of}!`, miss: 'Missed that one. Bank earlier!',
};

export const FLIGHT_TEXT: FlightText = {
  steerTouch: 'Steer with the stick', steerKeys: 'A and D to steer · W to speed up',
  steerFan: 'Steer through a word',
  goal: 'Fly to the Blossom Isle', arrive: 'Blossom Isle!',
  ring: (n, streak) => streak >= 3 ? `Ring ${n}! · ${streak} in a row` : `Ring ${n}!`,
  spotted: 'Spotted! Dodge the lights!',
  droneAhead: 'Drone ahead! Slide out of its light',
};

// Each flight is the skiff talking its way across the sky (task B2, "fly the fan"): every next word is a fork of wind
// gates, the skiff's guesses after the words said so far, each as wide and bright as its chance. The player picks
// the word by flying through it; hands off, the wind takes the likeliest. What each flight's engine has read is
// below (one word back, like the skiff's engine before its loop was mended); the likely line is the sentence most
// of it says, and each odd word has a side isle and a quip of Zip's. tools/flowcheck.mjs proves every path ends
// by the last fork and every odd word has its detour (kit/fan-gates.ts fanPaths).
// The run's arc: the first flight's forks have two gates and an obvious favourite; the hops have three, then four.
const SKY = { n: 2, end: '.', endLabel: '(end)' } as const;   // (a gate reading '·' was a riddle)
/** what the flights' stars say when the fan was read (story.ts picks the line) */
export const FAN_STARS = { likely: 'Flew the likely line', odd: (w: string) => `Found the odd one, “${w}”, and came back`, narrow: (w: string, p: number) => `Threaded “${w}”, a ${p}% gate`,
  /** (task P1-X, blind run 50: "one star?? i thought i went through the rings. says the wind picked the words") the result of the
   *  fan's star in plain words: how many forks the player steered through, and how many the wind chose */
  steered: (yours: number, forks: number) => yours === 0 ? `no, the wind chose all ${forks}` : `${yours} of ${forks}, the wind chose ${forks - yours}`,
  /** the drones' star: its result, and why a spotting did not count */
  drones: (spotted: number, fair: number) => spotted === 0 ? 'never spotted' : fair === 0 ? `spotted ${spotted}×, too soon to count` : `spotted ${spotted}×` };

/** Bellweather to Blossom Isle: two gates a fork, the favourite plain */
export const BLOSSOM_FAN: FanFlightSpec = {
  ...SKY, prompt: ['Skiff'], gates: 2, forks: 5,
  corpus: [
    ['Skiff flies over the clouds toward Blossom Isle.', 4],
    'Skiff naps under the sea.',
    'A kite flies under the clouds.',
    'Bees buzz toward Blossom trees.',
  ],
  display: { skiff: 'Skiff', blossom: 'Blossom', isle: 'Isle' },
  detours: {
    naps: { isle: 'Snooze Rock', quip: 'No napping! Not with me on board!' },
    under: { isle: 'Underneath', quip: 'Under? It\'s damp under there.' },
    sea: { isle: 'Sea Stack', quip: 'The sea? That\'s just very flat cloud.' },
    '.': { isle: 'Full Stop', quip: 'Full stop! And… it starts again.' },
    trees: { isle: 'Blossom Trees', quip: 'Trees! Close enough. Very pink.' },
  },
};
/** Blossom Isle to Loom Isle: three gates a fork */
export const LOOM_FAN: FanFlightSpec = {
  ...SKY, prompt: ['Skiff'], gates: 3, forks: 5,
  corpus: [
    ['Skiff sails past the lanterns to Loom Isle.', 5],
    ['Skiff wobbles round the sheep.', 2],
    'Skiff sings through the moon.',
    ['Mira sails round the lanterns.', 2],
    'Tavi sails through the clouds.',
    'Moths dance past the lanterns at night.',
    'Wool goes to Loom fair.',
  ],
  display: { skiff: 'Skiff', loom: 'Loom', isle: 'Isle', fair: 'fair' },
  detours: {
    wobbles: { isle: 'Wobble Rock', quip: 'Wobbling is still flying. Technically.' },
    sings: { isle: 'Echo Rock', quip: 'It sings! Badly. But it sings!' },
    round: { isle: 'Roundabout', quip: '' },   // (quip '': none; review D 3 cut it as filler)
    through: { isle: 'Keyhole Rock', quip: '' },
    sheep: { isle: 'Sheep Rock', quip: 'Sheep. On a rock. In the sky. Sure.' },
    moon: { isle: 'Moon Rock', quip: 'Not the moon again!' },
    '.': { isle: 'Full Stop', quip: 'Stopped mid-trip. And off it goes again.' },
    at: { isle: 'Night Rock', quip: 'At night? It\'s the middle of the day!' },
    fair: { isle: 'Loom Fair', quip: 'A fair! No time. Maybe on the way back.' },
  },
};
/** Loom Isle to Chime Isle: four gates a fork */
export const CHIME_FAN: FanFlightSpec = {
  ...SKY, prompt: ['Skiff'], gates: 4, forks: 5,
  corpus: [
    ['Skiff hums softly with the bells to Chime Isle.', 6],
    ['Skiff hiccups loudly with the gulls.', 2],
    'Skiff rings backwards with the moon.',
    'Skiff sneezes softly.',
    'Oriel hums loudly with the crowd.',
    'Oriel hums backwards.',
    'A bell rings softly with the wind.',
    'Songs drift to Chime Bay.',
  ],
  display: { skiff: 'Skiff', chime: 'Chime', isle: 'Isle', bay: 'Bay' },
  detours: {
    hiccups: { isle: 'Hiccup Rock', quip: 'Hic! Sorry. That was the skiff.' },
    rings: { isle: 'Bell Rock', quip: 'A skiff that rings. Now I\'ve seen it all.' },
    sneezes: { isle: 'Sneeze Rock', quip: 'Bless you, skiff.' },
    loudly: { isle: 'Loud Rock', quip: 'LOUDLY! Sorry. Loudly.' },
    softly: { isle: 'Hush Rock', quip: 'Softly, softly. Shh.' },
    backwards: { isle: 'Backwards Rock', quip: 'Backwards! Everything looks so… sdrawkcab.' },
    gulls: { isle: 'Gull Rock', quip: 'The gulls are judging us.' },
    moon: { isle: 'Moon Rock', quip: 'The moon. Of course it\'s the moon.' },
    crowd: { isle: 'Crowd Rock', quip: 'A crowd? Up here? Hello, crowd!' },
    wind: { isle: 'Windy Rock', quip: '' },
    '.': { isle: 'Full Stop', quip: 'Done talking? Oh. Not done.' },
    bay: { isle: 'Chime Bay', quip: 'A bay! Lovely. Wrong, but lovely.' },
  },
};

// After Stop 3 the skiff can fly again from Chime Isle, round the isle and back (task B2): the same prompt as the hop, and
// its first fork is the warmth dial in the sky, three even gates. The gates after it follow the warmth flown through:
// hot widens the odd ones, cold narrows them (WARMTH_T: the Chime tower's own three settings).
export const WARM_SKY = {
  board: 'Fly the sky again', goal: 'Fly round Chime Isle', arrive: 'Back on Chime Isle!',
  /** the dial's notches as gates; the first is where the dial was left (hands off, the wind keeps it) */
  gates: (left: keyof typeof WARMTH_T) => [left, ...(['cold', 'warm', 'hot'] as const).filter(w => w !== left)].map(w => ({ label: w[0].toUpperCase() + w.slice(1), heat: WARMTH_T[w] })),
  fan: CHIME_FAN,
};
/** a loop round an isle (its centre, the landing it starts and ends at, how far out, how high over it) */
export function loopLane(center: T.Vector3, landing: T.Vector3, radius = 42, up = 10) {
  const a0 = Math.atan2(landing.z - center.z, landing.x - center.x);
  return Array.from({ length: 9 }, (_, i) => { const a = a0 + .5 + i * (2 * Math.PI - 1) / 8; return new T.Vector3(center.x + Math.cos(a) * radius, landing.y + up + Math.sin(i / 8 * Math.PI) * 4, center.z + Math.sin(a) * radius); });
}
