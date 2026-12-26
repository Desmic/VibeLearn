import type * as T from 'three';
import { buildRealPerson, realPeopleOn, preloadPeople, TOWN_WHO, YOUNG_WHO, CHILD_WHO, type RealPerson, type TownWho, type PersonVariant } from './real-people';
import { PEOPLE_PALETTE } from './people-acting';
import { COURT_ACTORS, MORNING_LIFE } from '../worlds/first-words-court-acting';
import { TOWN_FOLK } from '../worlds/bellweather-folk';
import { MORNING_FOLK } from '../worlds/first-words-opening';
import { FILM } from '../worlds/first-words-film';
import { TOWN_MOVES } from '../worlds/first-words-town';   // (task CT1)

// The town's crowd as real people (task PM2): the five townspeople Meshy made from the agreed concept sheet (the baker,
// the gardener, the tuner of bells, the weaver, the kite-rider) stand in for the body kit's toy figures wherever the level
// shows people; (task PM3) and the child of the scarf, the sixth, wherever a child stands. Six models must not read as six
// clones: each one made is set apart by their cloth's tint (a turn of the hue within painting 34's palette; the skin, hair
// and face keep their paint), their height, and their own breath, stance and pace (people-acting.ts townLife, body-motion.ts).
// `people=kit` brings the toy figures back (Mira and the old man too); `crowd=kit` only the crowd's (Mira and the old man
// stay real: the level as before PM2). Who plays whom is data here, and so are the rules the casting keeps (CASTING).
// (task PM3, the supervisor's addition) and six younger townspeople from sheet 57 (YOUNG_WHO): eleven grown models now. The
// younger six walk, talk in pairs and make most of the film's crowd; the baker, the weaver and the gardener keep their parts.

/** the cloth's tints a townsperson can wear: [hue turn (of the circle), saturation, value]. The first is the paint as made.
 *  (Referred to by index below; tintFits says which suit which model.) */
export const TOWN_TINTS: [number, number, number][] = [
  // (the larger turns are also greyer and darker: a red coat turned green at full strength reads as neon, seen 20 Dec)
  [0, 1, 1], [.06, .9, 1], [-.07, 1, .95], [.5, .7, .9], [.3, .55, .85], [-.15, .8, .95], [.14, .65, 1.02], [.6, .7, .88],
  // (task PM3) more that stay inside painting 34 for most of the six
  [-.3, .85, .95], [.65, .75, .92], [-.1, 1, 1], [.45, .8, .95], [-.22, .9, .93], [-.3, .58, .95], [.55, .62, .9],
];
/** how much taller or shorter than made (scale of the whole body), by seed where nobody chose */
export const TOWN_SIZES = [.97, 1.02, 1, .955, 1.035, .985];

/** (task PM3) the casting's rules. Two of one model nearer than `apart` m (in any scene they share), or side by side in a
 *  framed shot, must differ clearly in both tint (hue turns at least `differ.hue` of the circle apart) and height (sizes at
 *  least `differ.size` apart). At most `oldMenPerShot` of the white-haired old men (`oldMen`) in any composed shot besides
 *  the old man of the glass flowers (the elder, his own model). The film's crowd is drawn from `crowd` (no old men: the
 *  kite-rider of the court is in board 5's frame), sizes from `sizes` (children: `childSizes`), at most `crowdChildren`
 *  children; the tints from `crowdTints` that fit the model (tintFits). */
export const CASTING = {
  apart: 4, differ: { hue: .1, size: .05 },
  oldMen: ['tuner', 'kiter'] as TownWho[], oldMenPerShot: 1,
  /** (task PM3) any one face at most this many times in a composed shot (a board of the film, the court's scene) */
  perShot: 2,
  crowd: [...YOUNG_WHO, 'weaver', 'gardener', 'baker', 'child'] as TownWho[], crowdChildren: 3,
  /** the crowd leans on the younger six: one of these costs as much as this many more of the six already used */
  older: ['weaver', 'gardener', 'baker'] as TownWho[], olderCost: 1.5,
  sizes: [.9, .95, 1, 1.05, 1.1], childSizes: [.85, .95],
  /** the younger six are made at their own heights (1.58 to 1.85 m): kept nearer to them */
  youngSizes: [.95, 1, 1.05],
  crowdTints: [0, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 2, 1],
};

/** (task PM3) each model's cloth as made: its main hues (share of the circle) and their saturation, measured on its colour
 *  map under the cloth mask (20 Dec). A tint fits a model when none of these lands in the palette's green (PEOPLE_PALETTE)
 *  still saturated. */
export const CLOTH_HUES: Record<TownWho, [number, number][]> = {
  baker: [[.958, .52], [.042, .48]], gardener: [[.208, .47], [.125, .42]], tuner: [[.042, .35], [.708, .24], [.958, .38]],
  weaver: [[.042, .4], [.125, .31], [.708, .29], [.625, .34]], kiter: [[.042, .37], [.708, .25], [.958, .3]],
  child: [[.125, .28], [.792, .25], [.042, .45]],
  twists: [[.125, .35], [.042, .32], [.792, .26], [.708, .26]], braid: [[.042, .49], [.125, .39], [.208, .35], [.958, .55]],
  topknot: [[.125, .34], [.208, .3], [.042, .3], [.792, .26]], cloud: [[.792, .28], [.125, .32], [.042, .31], [.208, .3]],
  seagreen: [[.042, .47], [.958, .55], [.125, .42]], tails: [[.042, .26], [.125, .32], [.958, .17], [.208, .37]],
};
export function tintFits(who: TownWho, t: [number, number, number]): boolean {
  if (t[0] === 0) return true;   // the paint as made (the gardener's leaves are leaves)
  const [g0, g1] = PEOPLE_PALETTE.green;
  return CLOTH_HUES[who].every(([h, s]) => { const h2 = (((h + t[0]) % 1) + 1) % 1; return !(h2 > g0 && h2 < g1 && s * t[1] > PEOPLE_PALETTE.greenSat); });
}

/** the people with a part to play: the seed's person, and how they look (tint index; null: by seed) */
export const TOWN_CAST: { bySeed: Record<number, { who: TownWho; tint?: number; size?: number }>; kit: number[] } = {
  bySeed: {
    // the morning: the baker in front of Zip as he wakes is the baker, in her own colours
    61: { who: 'baker', tint: 0, size: 1 },
    // the film: the woman who steps off the rim and walks out on what her word made
    320: { who: 'gardener', tint: 0, size: 1 },
  },
  // (task PM3: none; the children are the child of the scarf now, CHILD_CAST)
  kit: [],
};

/** (task PM3) the children, by seed: the one model, set apart by tint, height (of the model's 1.15 m) and pace. `under` is
 *  the scale the scene already puts on the child's root (sized for the body kit's grown figure: story.ts .66, the court and
 *  the film .64); the body is scaled to make up for it, so `size` is the child's own. */
export const CHILD_CAST: Record<number, { tint: number; size: number; pace: number; under: number }> = {
  207: { tint: 0, size: 1, pace: 1.04, under: .64 },     // the film's child who ties the scarf: the sheet's own colours
  115: typeof location !== 'undefined' && new URLSearchParams(location.search).get('ask') === '0' ? { tint: 10, size: .9, pace: 1.12, under: .64 } /* (task FW1: the old opening keeps the old child) */ : { tint: 0, size: 1, pace: 1.12, under: .64 },  // (task FW1) the court's child is the child who tied his scarf (207): the same colours and size (was tint 10, .9)
  73: { tint: 9, size: 1.05, pace: .95, under: .66 },    // the outlook's child by the neighbours: violet and teal, the tallest, slower
};

/** (court-scene.ts) the court's people by their part: who plays them and how they look (the old man, Mira and the child
 *  are not here: they keep their own). (task PM3) one old man in the court besides the elder: the rider; the tuner who
 *  sat on the bench is the weaver in teal now */
export const COURT_CAST: Record<string, { who: TownWho; tint: number; size: number }> = {
  rider: { who: 'kiter', tint: 0, size: 1 },          // back from the wall of water: the kite-rider, wing-sleeved
  woman: { who: 'weaver', tint: 0, size: 1 },         // the rider's listener, the child's sleeve
  friendA: { who: 'gardener', tint: 3, size: .95 },   // the held breath (leaves turned violet)
  friendB: { who: 'baker', tint: 7, size: 1.05 },     // the late laugh at her own hands (coat indigo-blue)
  benchA: { who: 'weaver', tint: 5, size: .95 },      // stands by the bench and sits as Zip passes (indigo turned teal)
  benchB: { who: 'gardener', tint: 5, size: .95 /* (task ST1, G-OLDNUMBERS-2: was 1.05) the longest legs of the town on a low bench: their feet went under the paving */ },   // sits and gets up (autumn leaves)
};

/** (painted-life.ts) the court's standing folk and strollers by their key (worlds/bellweather-folk.ts). (task PM3) no old
 *  men among them (the rider is the court's; the outlook has none); the younger six, two of them twice (far apart, and
 *  clearly different in tint and height) */
/** (task PM3) `walk`: a stroller's own walk, acted over the stroll while they walk (meshy-feel.json ThoughtWalk: a hand to
 *  the chin, slow), at `walkPace` of the clip and at their own speed (m/s) in TOWN_FOLK */
/** (task AN3) `idle`: a standing folk's own recorded loop (cmu-*.json, the CMU library: real performers), played whenever
 *  they stand and nothing else is acted (real-people.ts idle), at `idlePace`, from `idleFrom` (0 … 1 of it). The pair by
 *  the rail are the two halves of one recorded conversation (CMU 18_08 and 19_08, one take): started together, the one
 *  answers the other. No two neighbours stand in the same pose. */
/** (task AN4) `rep`: a repertoire by name (first-words-court-acting.ts REPERTOIRES) in place of the one idle; `at`, `face`: where
 *  they stand in the remade court (OA1, 20 Dec) when it is not bellweather-folk.ts's spot (the reader now leans on the rail) */
export const FOLK_CAST: Record<string, { who: TownWho; tint: number; size: number; walk?: string; walkPace?: number; idle?: string; idlePace?: number; idleFrom?: number; rep?: string; at?: [number, number]; face?: number }> = {
  chatA: { who: 'cloud', tint: 0, size: 1, idle: 'ConvA', ...TOWN_MOVES.chatA /* (task CT1) */ }, chatB: { who: 'topknot', tint: 0, size: 1, idle: 'ConvB', ...TOWN_MOVES.chatB /* (task CT1) */ },   // the pair talking by the rail
  // looking out over the court's edge, arms folded and weight shifting (the one at the outlook); waiting under the canopy,
  // hands on the hips; the reader stands shifting, now and then a look at the wrist
  view: { who: 'seagreen', tint: 0, size: 1, idle: 'Waiting', idlePace: .9, rep: 'view' }, canopy: { who: 'twists', tint: 0, size: 1, idle: 'HandsOnHips', idlePace: .95, rep: 'canopy' },
  // (task AN4) the reader leans on OA1's rail now, looking out at the water overhead (OA_RAIL.lean)
  reader: { who: 'braid', tint: 0, size: 1.05, idle: 'WaitIdle', idleFrom: .4, rep: 'rail', at: [8.6, 1.65], face: -Math.PI / 2 },
  // (task AN4) the morning's new people (MORNING_LIFE): two on the ground under the tree, the gardener in the flowers, one at
  // the stall, a second at the rail
  floorA: { who: 'seagreen', tint: 9, size: .95 }, floorB: { who: 'topknot', tint: 3, size: 1.05 },   // (task FW1, AS1226-13: at tint 12 his waistcoat was chatB's green, and the two read as twins across the court)
  bed: { who: 'gardener', tint: 0, size: 1 }, stall: { who: 'tails', tint: 3, size: 1 }, rail2: { who: 'twists', tint: 5, size: 1.05 },
  waterkid: { who: 'child', tint: 9, size: .92 },   // (task ST1)
  stroll1: { who: 'braid', tint: 7, size: .95 }, stroll2: { who: 'tails', tint: 0, size: 1, walk: 'ThoughtWalk', walkPace: 1 }, stroll3: { who: 'twists', tint: 3, size: .95 },
};

const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };

// ── (task PM3) the cast placed, for the rules: every real person of the city level and where they stand (each scene's
// places; a stroller's walk as points along it) ──
type V2 = [number, number];
export interface Placed { id: string; who: TownWho | 'elder' | 'mira'; tint: number; size: number; at: V2[]; scene: string }
const along = (a: V2, b: V2, n = 4): V2[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
function placedLevel(): Placed[] {
  const out: Placed[] = [];
  for (const d of COURT_ACTORS) {
    const c = COURT_CAST[d.id], ch = CHILD_CAST[d.seed];
    out.push({ id: 'court:' + d.id, who: c?.who ?? (ch ? CHILD_WHO : 'elder'), tint: c?.tint ?? ch?.tint ?? 0, size: c?.size ?? ch?.size ?? 1, at: [d.at], scene: 'court' });
  }
  for (const f of TOWN_FOLK.stand) { const c = FOLK_CAST[f.key]; if (c) out.push({ id: 'folk:' + f.key, who: c.who, tint: c.tint, size: c.size, at: [c.at ?? f.at], scene: 'court' }); }
  for (const f of MORNING_LIFE) { const c = FOLK_CAST[f.key]; if (c) out.push({ id: 'life:' + f.key, who: c.who, tint: c.tint, size: c.size, at: [f.at], scene: 'court' }); }
  for (const f of TOWN_FOLK.stroll) { const c = FOLK_CAST[f.key]; if (c) out.push({ id: 'folk:' + f.key, who: c.who, tint: c.tint, size: c.size, at: along(f.a, f.b), scene: 'court' }); }
  for (const f of MORNING_FOLK) { const c = TOWN_CAST.bySeed[f.seed], ch = CHILD_CAST[f.seed]; if (c || ch) out.push({ id: 'morning:' + f.id, who: c?.who ?? CHILD_WHO, tint: c?.tint ?? ch!.tint, size: c?.size ?? ch!.size, at: [f.at], scene: 'court' }); }
  out.push({ id: 'mira', who: 'mira', tint: 0, size: 1, at: [[5.3, -10.95]], scene: 'court' });
  return out;
}
/** the film's own people beside its crowd: the stepper (board 3), the glass man (4), the child of the scarf (5) */
function placedFilm(): Placed[] {
  const C = FILM.cast, S = C.city.stepper, B = C.birth, s = TOWN_CAST.bySeed[S.seed], ch = CHILD_CAST[B.child.seed];
  return [
    { id: 'film:stepper', who: s.who, tint: s.tint ?? 0, size: s.size ?? 1, at: [S.from, [S.rim[0], S.rim[2]]], scene: 'film3' },
    { id: 'film:man', who: 'elder', tint: 0, size: 1, at: [C.glass.at], scene: 'film4' },
    { id: 'film:child', who: CHILD_WHO, tint: ch.tint, size: ch.size, at: B.child.path, scene: 'film5' },
  ];
}
/** each film crowd member's places, board by board */
function crowdSpots(i: number): Record<string, V2[]> {
  const C = FILM.cast, B = C.birth, o: Record<string, V2[]> = {};
  const st = C.city.strollers.find(s => s[0] === i); if (st) o.film3 = along(st[1], st[2]);
  const r = C.glass.round.find(s => s[0] === i); if (r) o.film4 = [[r[1], r[2]], [r[1] + r[3] * 1.5, r[2] + r[4] * 1.5]];
  const g = B.ring.find(s => s[0] === i); if (g) o.film5 = [[B.at[0] + Math.sin(g[1]) * g[2], B.at[1] - Math.cos(g[1]) * g[2]]];
  return o;
}
const near = (a: V2[], b: V2[], d: number) => a.some(p => b.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < d));
const hueGap = (a: number, b: number) => { const d = Math.abs(TOWN_TINTS[a][0] - TOWN_TINTS[b][0]) % 1; return Math.min(d, 1 - d); };
/** do two of one model differ clearly (tint and height both)? */
export const differ = (a: { tint: number; size: number }, b: { tint: number; size: number }) =>
  hueGap(a.tint, b.tint) >= CASTING.differ.hue - 1e-6 && Math.abs(a.size - b.size) >= CASTING.differ.size - 1e-6;
/** the film's court (board 5) is the level's court, so the level's people stand in the film's scenes too */
const shares = (a: string, b: string) => a === b || a === 'court' || b === 'court';

/** (task PM3) the film's crowd cast by the rules, once, seed by seed: of every model (no old men), tint that fits it and
 *  height, the one that breaks the rules least against everybody of its model near it (in any board, or among the level's
 *  people), then the model used least so far (at most CASTING.crowdChildren children), then the tint and height the seed
 *  turns up first (so the crowd is not sorted by colour) */
export const FILM_CROWD: Record<number, { who: TownWho; tint: number; size: number }> = (() => {
  const fixed = [...placedLevel(), ...placedFilm()], done: (Placed & { spots: Record<string, V2[]> })[] = [], out: Record<number, { who: TownWho; tint: number; size: number }> = {};
  const used: Record<string, number> = {}; let kids = 0;
  FILM.cast.crowd.forEach((seed, i) => {
    const spots = crowdSpots(i), all = Object.values(spots).flat();
    const others = [...fixed.filter(f => Object.keys(spots).some(sc => shares(sc, f.scene)) && near(all, f.at, CASTING.apart)),
      ...done.filter(d => Object.keys(spots).some(sc => d.spots[sc] && near(spots[sc], d.spots[sc], CASTING.apart)))];
    let best: { who: TownWho; tint: number; size: number } | null = null, bestCost = Infinity;
    const h = hash(seed);
    // (task PM3) how many of each face are in each board this one stands in already (the board's own and the level's people:
    // the film is played in the city, every board sees some of them)
    const inShot = (who: TownWho) => Math.max(0, ...Object.keys(spots).map(sc => done.filter(d => d.who === who && d.spots[sc]).length
      + fixed.filter(f => f.who === who && shares(sc, f.scene)).length));
    for (const who of CASTING.crowd) {
      if (who === CHILD_WHO && kids >= CASTING.crowdChildren) continue;
      const sizes = who === CHILD_WHO ? CASTING.childSizes : (YOUNG_WHO as TownWho[]).includes(who) ? CASTING.youngSizes : CASTING.sizes, same = others.filter(o => o.who === who);
      const over = Math.max(0, inShot(who) + 1 - CASTING.perShot) * 500, older = CASTING.older.includes(who) ? CASTING.olderCost * 40 : 0;
      CASTING.crowdTints.forEach((tint, ti) => {
        if (!tintFits(who, TOWN_TINTS[tint])) return;
        sizes.forEach((size, si) => {
          const faults = same.filter(o => !differ({ tint, size }, o)).length;
          const cost = faults * 1000 + over + older + (used[who] ?? 0) * 40 + ((ti + (h >>> 4)) % CASTING.crowdTints.length) + ((si + (h >>> 9)) % sizes.length) * .5;
          if (cost < bestCost) { bestCost = cost; best = { who, tint, size }; }
        });
      });
    }
    const pick = best ?? { who: 'weaver' as TownWho, tint: 0, size: 1 };
    used[pick.who] = (used[pick.who] ?? 0) + 1; if (pick.who === CHILD_WHO) kids++;
    out[seed] = pick; done.push({ id: 'crowd:' + seed, ...pick, at: all, scene: 'film', spots });
  });
  return out;
})();

/** (task PM3) the rules checked on the data: pairs of one model too near and too alike, the old men in each scene (the
 *  probes check the framed shots themselves: tools/probes/pm3-cast.mjs) */
export function castingFaults(): string[] {
  const list: (Placed & { spots?: Record<string, V2[]> })[] = [...placedLevel(), ...placedFilm()];
  FILM.cast.crowd.forEach((seed, i) => { const c = FILM_CROWD[seed], spots = crowdSpots(i); list.push({ id: 'crowd:' + seed, ...c, at: Object.values(spots).flat(), scene: 'film', spots }); });
  const faults: string[] = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j]; if (a.who !== b.who || a.who === 'elder' || a.who === 'mira') continue;
    const close = a.spots && b.spots ? Object.keys(a.spots).some(s => b.spots![s] && near(a.spots![s], b.spots![s], CASTING.apart))
      : (a.spots ?? b.spots) ? Object.entries((a.spots ?? b.spots)!).some(([s, p]) => shares(s, (a.spots ? b : a).scene) && near(p, (a.spots ? b : a).at, CASTING.apart))
      : shares(a.scene, b.scene) && near(a.at, b.at, CASTING.apart);
    if (close && !differ(a, b)) faults.push(`${a.id} and ${b.id}: both ${a.who}, within ${CASTING.apart} m, tint ${a.tint}/${b.tint}, size ${a.size}/${b.size}`);
  }
  for (const p of list) if (p.who !== 'elder' && p.who !== 'mira' && !tintFits(p.who, TOWN_TINTS[p.tint])) faults.push(`${p.id}: tint ${p.tint} leaves painting 34 on the ${p.who}`);
  const old = (sc: string) => list.filter(p => CASTING.oldMen.includes(p.who as TownWho) && (p.scene === sc || (p.spots && p.spots[sc]))).map(p => p.id);
  // (task PM3) a face more than CASTING.perShot times in one scene's crowd (the court's own scene counts its whole cast: a
  // wide shot sees them all; the probe counts the frames themselves)
  for (const sc of ['film3', 'film4', 'film5']) { const n: Record<string, string[]> = {};
    for (const p of list) if (p.who !== 'elder' && p.who !== 'mira' && p.who !== CHILD_WHO && (p.scene === sc || p.spots?.[sc] || (sc === 'film5' && p.scene === 'court' && false))) (n[p.who] ??= []).push(p.id);
    for (const [w, ids] of Object.entries(n)) if (ids.length > CASTING.perShot) faults.push(`${sc}: ${w} ${ids.length} times (${ids.join(', ')})`); }
  for (const sc of ['court', 'film3', 'film4', 'film5']) { const o = old(sc).concat(sc.startsWith('film') && sc !== 'film4' ? old('court') : []); if (new Set(o).size > CASTING.oldMenPerShot) faults.push(`${sc}: ${new Set(o).size} old men (${[...new Set(o)].join(', ')})`); }
  return faults;
}
(window as unknown as Record<string, unknown>).__vlCasting = { faults: castingFaults, film: FILM_CROWD, rules: CASTING };

/** the crowd is the six unless `people=kit` or `crowd=kit` */
export const crowdOn = () => realPeopleOn() && new URLSearchParams(location.search).get('crowd') !== 'kit';


/** the person a seed names: a child (CHILD_CAST), the film's crowd (FILM_CROWD), a part (TOWN_CAST), or one of the five in
 *  turn (seeds next to each other are different people), a tint and a size */
export function townCastOf(seed: number): { who: TownWho; variant: PersonVariant } | null {
  if (TOWN_CAST.kit.includes(seed)) return null;
  const k = CHILD_CAST[seed];
  if (k) return { who: CHILD_WHO, variant: { tint: TOWN_TINTS[k.tint], scale: k.size / k.under, pace: k.pace } };
  const f = FILM_CROWD[seed];
  if (f) return { who: f.who, variant: { tint: TOWN_TINTS[f.tint], scale: f.size, pace: f.who === CHILD_WHO ? 1.08 : undefined } };
  const c = TOWN_CAST.bySeed[seed], h = hash(seed);
  const who = c?.who ?? YOUNG_WHO[((seed % 6) + 6) % 6];   // (task PM3) anyone unnamed: one of the younger six (no old men)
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

/** a court actor by their part (null: not one of the town's: the old man of the glass flowers) */
export function buildCourtPerson(id: string, seed: number, library: T.AnimationClip[]): RealPerson | null {
  if (!crowdOn()) return null;
  const c = COURT_CAST[id];
  if (!c) return CHILD_CAST[seed] ? buildTownPerson(seed, library) : null;   // (task PM3) the court's child
  return buildRealPerson(c.who, library, seed, { tint: TOWN_TINTS[c.tint], scale: c.size });
}

/** start loading the six (they appear when their file is in) */
export function preloadTown() { if (crowdOn()) preloadPeople([...TOWN_WHO, CHILD_WHO, ...YOUNG_WHO]); }
