import type * as T from 'three';
import { buildRealPerson, realPeopleOn, preloadPeople, TOWN_WHO, type RealPerson, type TownWho, type PersonVariant } from './real-people';

// The town's crowd as real people (task PM2): the five townspeople Meshy made from the agreed concept sheet (the baker,
// the gardener, the tuner of bells, the weaver, the kite-rider) stand in for the body kit's toy figures wherever the level
// shows people. Five models must not read as five clones: each one made is set apart by their cloth's tint (a turn of the
// hue within the town's palette; the skin, hair and face keep their paint), a few per cent of height, and their own
// breath, stance and clip pace (people-acting.ts townLife, body-motion.ts). `people=kit` brings the toy figures back
// (Mira and the old man too); `crowd=kit` only the crowd's (Mira and the old man stay real: the level as before PM2).
// Who plays whom is data here: a seed (the level's people are named by seeds) to one of the five, or to the kit.

/** the cloth's tints a townsperson can wear: [hue turn (of the circle), saturation, value]. The first is the paint as made. */
export const TOWN_TINTS: [number, number, number][] = [
  // (the larger turns are also greyer and darker: a red coat turned green at full strength reads as neon, seen 20 Dec)
  [0, 1, 1], [.06, .9, 1], [-.07, 1, .95], [.5, .7, .9], [.3, .55, .85], [-.15, .8, .95], [.14, .65, 1.02], [.6, .7, .88],
];
/** how much taller or shorter than made (scale of the whole body) */
export const TOWN_SIZES = [.97, 1.02, 1, .955, 1.035, .985];

/** the people with a part to play: the seed's person, and how they look (tint index; null: by seed) */
export const TOWN_CAST: { bySeed: Record<number, { who: TownWho; tint?: number; size?: number }>; kit: number[] } = {
  bySeed: {
    // the morning: the baker in front of Zip as he wakes is the baker, in her own colours
    61: { who: 'baker', tint: 0, size: 1 },
    // the film: the woman who steps off the rim and walks out on what her word made
    320: { who: 'gardener', tint: 0, size: 1 },
  },
  // children stay the body kit's (no child among the five): the outlook's kid, the film's child who ties the scarf
  kit: [73, 207],
};

/** (court-scene.ts) the court's people by their part: who plays them and how they look (the old man, Mira and the child
 *  are not here: they keep their own) */
export const COURT_CAST: Record<string, { who: TownWho; tint: number; size: number }> = {
  rider: { who: 'kiter', tint: 0, size: 1 },          // back from the wall of water: the kite-rider, wing-sleeved
  woman: { who: 'weaver', tint: 0, size: 1 },         // the rider's listener, the child's sleeve
  friendA: { who: 'gardener', tint: 3, size: .985 },  // the held breath
  friendB: { who: 'baker', tint: 4, size: 1.01 },     // the late laugh at her own hands
  benchA: { who: 'tuner', tint: 0, size: 1 },         // stands by the bench and sits as Zip passes
  benchB: { who: 'weaver', tint: 5, size: 1.03 },     // sits and gets up
};

/** (painted-life.ts) the court's standing folk and strollers by their key (worlds/bellweather-folk.ts) */
export const FOLK_CAST: Record<string, { who: TownWho; tint: number; size: number }> = {
  chatA: { who: 'tuner', tint: 2, size: .98 }, chatB: { who: 'gardener', tint: 6, size: 1 },   // the pair talking by the rail
  view: { who: 'kiter', tint: 7, size: .97 }, canopy: { who: 'baker', tint: 1, size: 1.03 }, reader: { who: 'weaver', tint: 4, size: .985 },
  stroll1: { who: 'gardener', tint: 5, size: 1.02 }, stroll2: { who: 'tuner', tint: 3, size: 1.03 }, stroll3: { who: 'baker', tint: 6, size: .97 },
};

/** the crowd is the five unless `people=kit` or `crowd=kit` */
export const crowdOn = () => realPeopleOn() && new URLSearchParams(location.search).get('crowd') !== 'kit';

const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };

/** the person a seed names: one of the five (in turn: seeds next to each other are different people), a tint and a size */
export function townCastOf(seed: number): { who: TownWho; variant: PersonVariant } | null {
  if (TOWN_CAST.kit.includes(seed)) return null;
  const c = TOWN_CAST.bySeed[seed], h = hash(seed);
  const who = c?.who ?? TOWN_WHO[((seed % 5) + 5) % 5];
  const tint = TOWN_TINTS[c?.tint ?? (1 + h % (TOWN_TINTS.length - 1))];
  const scale = c?.size ?? TOWN_SIZES[(h >>> 8) % TOWN_SIZES.length];
  return { who, variant: { tint, scale } };
}

/** a townsperson by seed (null: this one stays the body kit's, or `people=kit`) */
export function buildTownPerson(seed: number, library: T.AnimationClip[], o: { shadow?: boolean } = {}): RealPerson | null {
  if (!crowdOn()) return null;
  const c = townCastOf(seed); if (!c) return null;
  return buildRealPerson(c.who, library, seed, { ...c.variant, shadow: o.shadow });
}

/** one of the folk by their key (null: none for it, or `people=kit`) */
export function buildFolkPerson(key: string, seed: number, library: T.AnimationClip[], o: { shadow?: boolean } = {}): RealPerson | null {
  if (!crowdOn()) return null;
  const c = FOLK_CAST[key]; if (!c) return buildTownPerson(seed, library, o);
  return buildRealPerson(c.who, library, seed, { tint: TOWN_TINTS[c.tint], scale: c.size, shadow: o.shadow });
}

/** a court actor by their part (null: not one of the five's) */
export function buildCourtPerson(id: string, seed: number, library: T.AnimationClip[]): RealPerson | null {
  if (!crowdOn()) return null;
  const c = COURT_CAST[id]; if (!c) return null;
  return buildRealPerson(c.who, library, seed, { tint: TOWN_TINTS[c.tint], scale: c.size });
}

/** start loading the five (they appear when their file is in) */
export function preloadTown() { if (crowdOn()) preloadPeople(TOWN_WHO); }
