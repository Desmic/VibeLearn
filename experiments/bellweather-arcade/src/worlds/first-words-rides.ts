import type { MountFeel, MountLens } from '../kit/mount-ride';
import type { ClimbLook, DeckFeel } from '../kit/thing-body';

// (task RD1, the whole file) What the things he makes are like to ride, to climb and to cross (src/city/ride-place.ts). Data only.

const AIR: MountFeel = {
  cruise: 7.4, top: 17, hold: .4, fall: 0, push: 1, brake: .5, turn: 1.2, ease: .28, grip: 2.7, scrub: .1, lean: 1.05, gravity: 10, length: 2, over: 0, bob: [.05, .5],
  fly: { climb: 3.6, low: .4, high: 15 }, go: 1.35, stop: 1.7, loose: .6, aloft: .38, dive: 6, rise: 2.6, gather: .55,
};
const FOOT: MountFeel = {
  cruise: 5, top: 8.2, hold: .4, fall: 0, push: 1, brake: .4, turn: 2.1, ease: .14, grip: 5.5, scrub: .1, lean: .45, gravity: 10, length: 1, over: 0, bob: [.09, 2.6], go: 2.2, stop: 2.8, loose: 0, gather: .3,
};
export type MountKind = 'beast' | 'quick' | 'slow' | 'heavy' | 'runner' | 'trundle';
export const MOUNT_FEELS: Record<MountKind, MountFeel> = {
  // a dragon: it takes a breath to get going, leans far over into a turn, and falls like a stone when it is let
  beast: AIR,
  // a kite, a bird, a carpet: there before the thumb is, light, skids a little, never deep
  quick: { ...AIR, cruise: 8.8, top: 17, turn: 1.95, ease: .11, grip: 3.6, lean: 1.2, go: 2.9, stop: 3, aloft: .3, dive: 4.6, rise: 1.9, gather: .28, bob: [.07, 1.1], fly: { climb: 5, low: .35, high: 14 } },
  // a cloud, a balloon, the moon: it drifts on after the thumb has stopped, and hardly leans
  slow: { ...AIR, cruise: 4.3, top: 8, turn: .95, ease: .55, grip: 1.05, lean: .5, go: .85, stop: 1.2, loose: .5, aloft: .3, dive: 2.2, rise: 2.4, gather: .5, bob: [.16, .36], fly: { climb: 2.5, low: .4, high: 15 } },
  // a boat, a house, a whale: slow to start and slower to stop, wide turns, its stern swinging out
  heavy: { ...AIR, cruise: 5.8, top: 13, turn: .85, ease: .6, grip: 1.25, lean: .75, go: .62, stop: 1.05, loose: .65, aloft: .34, dive: 5.4, rise: 1.9, gather: .8, bob: [.12, .28], fly: { climb: 2.2, low: .4, high: 12 } },
  // a dog, a horse: on its feet, quick on the turn, and it stops when it is told
  runner: FOOT,
  // a cart, a chair, a loaf: whatever has no legs and goes all the same
  trundle: { ...FOOT, cruise: 3.6, top: 6.2, turn: 1.4, ease: .3, grip: 2.2, lean: .3, go: 1.1, stop: 1.5, gather: .4, bob: [.05, 4.2] },
};
/** what a word is, where its properties do not say it well enough */
export const MOUNT_OF: Record<string, MountKind> = {
  dragon: 'beast', kite: 'quick', bird: 'quick', carpet: 'quick', star: 'quick', leaf: 'quick', butterfly: 'quick', cloud: 'slow', balloon: 'slow', bubble: 'slow', moon: 'slow', boat: 'heavy', skiff: 'heavy', whale: 'heavy', ship: 'heavy',
  dog: 'runner', cat: 'runner', horse: 'runner', wolf: 'runner', cart: 'trundle',
};
/** flat things that fly face on: under him they lie down, their top to the front */
export const MOUNT_LIES = ['kite', 'star', 'umbrella', 'flag', 'butterfly', 'leaf'];
/** things sat in, not on: the seat is the lowest place inside them with room over it */
export const MOUNT_INSIDE = ['moon', 'boat', 'skiff', 'cart'];
/** how large a mount is under him: its longest side, least and most (m) */
export const MOUNT_SIZE: [number, number] = [1.7, 5.2];

export const MOUNT_LENS: MountLens = { tall: .46, wide: .6, high: .36, ahead: 4.2, follow: 2.5, place: 7.5, aim: 9, fov: 50, rush: 15, roll: .24, pitch: .62, swing: 1.1, near: 4.6, far: 10.5 };

/** getting on, getting off (s, m) */
export const MOUNT_STEPS = {
  /** a mount that is not beside him comes: m/s, least and most s, and how far beside him it stands */ come: 8, comeSecs: [.3, 1.1] as [number, number], beside: .9,
  /** his leap on to it and off it: s, how high over the straight line */ on: .52, onHigh: .55, off: .46, offHigh: .45,
  /** he walks toward one that hangs in the air: from this far it comes down and waits for him (m), and goes up again when he is this far (m) */ calls: 2.6, leaves: 4.2, kneel: .75,
  /** nobody steers for this long: it brings him home and sets him down (s); on a way across, it goes across by itself */ alone: 13, across: 1.5,
  /** the lens: s to go to the ride and to come back to him */ lensIn: .9, lensOut: 1.15,
};
/** where a flying mount may go (x from, x to, z from, z to) and how far inside it begins to turn back; while it is his way over the gap */
export const MOUNT_SKY = { ends: [-21, 30, -30, 21] as [number, number, number, number], soft: 9, gap: [-9, 15, -27, -4] as [number, number, number, number], gapSoft: 4 };
/** (task RD1, D8) here a ride may come close: the high bell, which he rings by going into it. Within `reach` (m) of `at` (x, z) only the rider's own width (`body`, m, half of it) has to clear
 *  what stands there, not his mount's (its wings may brush it), and nothing turns him off by itself; from `draw` (m) on, between the heights `y` (world), one who heads for it is drawn to its middle */
export const MOUNT_NEAR = [{ at: [12.8, -1.3] as [number, number], y: [4.6, 8.6] as [number, number], reach: 2.2, body: .3, draw: 8 }];
/** how a ride meets the high stone: what is less than `step` (m) over its feet it lifts over, what is less than `head` over them is a wall */
export const MOUNT_STONE = { step: .7, head: 1.45 };
/** where it may set him down (the court) */
export const MOUNT_LAND: [number, number, number, number] = [-8.4, 8.4, -11, 9.4];
/** (task RD1, 26 Dec) open ground in the middle of it (x, z): he is set down only where he can walk to this from, never in a pocket behind the planters */
export const MOUNT_OPEN: [number, number] = [-1.2, 5.6];

/** (task RD1, 26 Dec) the way off a ride is shown by the sign he got on by, beside him on what he rides. s: how long it shows as a ride begins; how long the stick has rested before it shows again; how long after a key or a
 *  tap that does nothing up there; for one who steers on and on, how often, and for how long. `out`, `low`: how far to his right (m, and of the mount's width) and how far under his seat (m) */
export const RIDE_SIGN = { first: 7, rests: 2.5, asked: 5, every: 22, again: 5, out: .55, wide: .24, low: .3 };

/** climbing */
export const CLIMB_LOOK: ClimbLook = { speed: 1.75, step: .46, hug: .34, over: .5, fall: 15 };
/** seconds he pushes at a thing before he takes hold of it: what is made to be climbed at once; a wall stops him first */
export const CLIMB_HOLD = { climbs: .14, wall: .75, else: .45 };
/** walked straight up, no side of them stops him */
export const CLIMB_STEPS = ['steps', 'stairs', 'staircase', 'hill', 'ramp'];
/** what is smaller than this (m high, m across) or lighter is nothing to walk into: his feet push it along */
export const BODY_LEAST = { high: .5, wide: .22, weight: .26, shove: 2.6 };

/** what a span is made of: how it carries him */
export const DECKS: Record<string, DeckFeel> = {
  firm: { dip: .035, spring: 11, loose: .4, gives: 2, last: 0 },
  wood: { dip: .13, spring: 8, loose: .62, gives: 2, last: 0 },
  rope: { dip: .42, spring: 4.6, loose: .8, gives: 2, last: 0 },
  weak: { dip: .3, spring: 6, loose: .55, gives: .47, last: 1.05 },
};
export const DECK_OF: Record<string, keyof typeof DECKS> = { stone: 'firm', metal: 'firm', gold: 'firm', glass: 'firm', ice: 'firm', crystal: 'firm', rope: 'rope', jelly: 'rope', wooden: 'wood', wood: 'wood', paper: 'weak', candy: 'weak', noodle: 'weak', rainbow: 'firm' };
/** the gap: where a deck begins and ends (m), s it takes to lie down, and the half width he may walk at least and most */
export const DECK_LAY = { near: [2.5, -11.45] as [number, number], far: [2.5, -17.5] as [number, number], secs: 1.15, half: [.3, .85] as [number, number] /* (task RD1, 26 Dec, W1226-ST4) .42 */, back: [2.5, -10.2] as [number, number], drop: .42, fling: .85 };

export const RIDE_LINES = { gave: 'It was a very good bridge until I was on it.', top: 'Nobody told me about up here.', bark: 2.8 };
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [
  { speaker: 'Zip', text: RIDE_LINES.gave, direction: 'Sat down hard on safe ground, looking back at the folded paper. Fond of the bridge. Dry, no complaint.' },
  { speaker: 'Zip', text: RIDE_LINES.top, direction: 'Just over the edge on to the top of a tower he made. Out of breath, quiet, the whole city in front of him.' },
];
