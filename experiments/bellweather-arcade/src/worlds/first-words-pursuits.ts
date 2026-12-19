import { face, type Look, type LookPart } from '../kit/body-kit';
import type { Extra } from '../kit/body-extras';

// The town's people dressed by what they love to do (task GC1; painting 40, the world bible's pursuits): Makers, Tenders,
// Sound-chasers, Askers and Players, and one Made One. Nobody wears an apron or a uniform; each pursuit has its own cut and
// colours, and everyone the same one thin teal seam of light down the front and a small sign of light at the collarbone.
// A shade-ring is worn by few (two of eleven). Keyed by the seed the town already gives each person (bellweather-folk.ts
// TOWN_FOLK, first-words-opening.ts MORNING_FOLK), so where they stand, what they say and how they move are unchanged.

const TEAL = '#14c4b4', BRASS = '#d9a748', CREAM = '#f1e6d4';
const light = (): Extra[] => [{ kind: 'seam', color: TEAL, glow: 2.2 }, { kind: 'glyph', color: TEAL, glow: 2.6 }];

export type Pursuit = 'maker' | 'tender' | 'sound' | 'asker' | 'player' | 'made';

/** each pursuit's cut: the parts it wears and its colours (main, second, accent), and its own extras */
const CUT: Record<Pursuit, (c: [string, string, string]) => { parts: LookPart[]; extras: Extra[] }> = {
  // short double coat over trousers, rolled sleeves (coral, cream, brass)
  maker: ([a, b, c]) => ({ parts: [{ part: 'top.tunic', main: a, accent: c }, { part: 'arms.sleeve', main: b, accent: a }, { part: 'legs.trousers', main: b }, { part: 'shoes.boot', main: '#6a4630' }], extras: [{ kind: 'sash', color: c }] }),
  // a long tunic to the shins with a living trim (meadow green, cream, rose)
  tender: ([a, b, c]) => ({ parts: [{ part: 'top.tunic', main: a, accent: c }, { part: 'arms.sleeve', main: b, accent: a }, { part: 'lower.coat', main: a }, { part: 'shoes.boot', main: '#5a4632' }], extras: [] }),
  // a long coat with a high collar (dusk violet, ink navy, cream) and a cord of light on the left wrist
  sound: ([a, b, c]) => ({ parts: [{ part: 'top.tunic', main: a, accent: b }, { part: 'shawl.wrap', main: b }, { part: 'arms.sleeve', main: a, accent: c }, { part: 'lower.coat', main: b }, { part: 'shoes.boot', main: '#2a2a3a' }], extras: [{ kind: 'cord', color: TEAL }] }),
  // a wrapped robe-coat with a sash, feet bare (cream, dusk violet, coral)
  asker: ([a, b, c]) => ({ parts: [{ part: 'top.tunic', main: a, accent: b }, { part: 'shawl.wrap', main: b }, { part: 'arms.sleeve', main: a, accent: b }, { part: 'lower.coat', main: a }], extras: [{ kind: 'sash', color: c }] }),
  // a short wrapped jacket, wide trousers gathered at the calf, a scarf (coral, sky blue, cream)
  player: ([a, b, c]) => ({ parts: [{ part: 'top.vest', main: b, accent: a }, { part: 'arms.sleeve', main: c, accent: b }, { part: 'legs.trousers', main: c }, { part: 'shoes.boot', main: '#3a4a6a' }], extras: [{ kind: 'scarf', color: a, accent: b }] }),
  // grown alloy with moss on it, round brass lenses (no clothes: its body is its own)
  made: ([a, b]) => ({ parts: [{ part: 'top.tunic', main: a, accent: b }, { part: 'arms.sleeve', main: a, accent: b }, { part: 'legs.trousers', main: a }, { part: 'shoes.boot', main: a }], extras: [{ kind: 'moss', color: b, accent: '#9ccf6a', n: 11 }, { kind: 'lenses', color: BRASS }] }),
};
const COLOURS: Record<Pursuit, [string, string, string]> = {
  maker: ['#e46f55', CREAM, BRASS], tender: ['#6f9d50', CREAM, '#e48aa0'], sound: ['#6b58ab', '#29335c', CREAM],
  asker: [CREAM, '#7a64a8', '#e46f55'], player: ['#e46f55', '#6db6e2', CREAM], made: ['#9aa49c', '#5f8a46', BRASS],
};

interface Person { pursuit: Pursuit; skin: string; hair: string | null; hairPart?: string; height: number; width?: number; colours?: Partial<[string, string, string]>; extras?: Extra[]; kite?: Look['kite'] }

/** who each seeded person is (seed: TOWN_FOLK / MORNING_FOLK); their spots and doings are the world bible's town six where
 *  they fit the spots the town already has */
export const PURSUIT_FOLK: Record<number, Person> = {
  // the baker in front of Zip as he wakes: a Maker, big and cheerful, about fifty, a coral coat, bread in her hands in 39
  61: { pursuit: 'maker', skin: '#6a4232', hair: '#2b2220', hairPart: 'hair.bun', height: 1.0, width: 1.22 },
  // the child at the outlook: a Player, a small scarf
  73: { pursuit: 'player', skin: '#c99576', hair: '#3a2a4a', hairPart: 'hair.short', height: 1.0, colours: ['#f0a03c', '#6db6e2', CREAM] },
  // the two talking by the outlook rail: the wind-player (lean, about seventy, white moustache, a woven scarf) flying a kite
  // over the rail, and an asker (stocky, grey-streaked black coils, a shade-ring)
  3: { pursuit: 'player', skin: '#a8714f', hair: '#e8e2d8', hairPart: 'hair.short', height: 1.02, width: .9, extras: [{ kind: 'moustache', color: '#f2ede4' }],
    kite: { sail: ['#e46f55', '#6db6e2', '#f6d36a', '#f1e6d4'], line: '#f1e6d4', at: [.6, 4.6, -4.2] } },
  8: { pursuit: 'asker', skin: '#5e3b2e', hair: '#3a3436', hairPart: 'hair.bob', height: .96, width: 1.14, extras: [{ kind: 'ring', color: BRASS, glow: 1.4 }] },
  // taking in the view by the east wall: a sound-chaser with a speaking-fork, listening to the wind over the edge
  14: { pursuit: 'sound', skin: '#c99576', hair: '#2b2220', hairPart: 'hair.long', height: 1.04, extras: [{ kind: 'fork', color: BRASS }] },
  // under the canopy by the breath bed: the moss-tender (tall, young, shaved head, brass ring earrings, a flower at her cuff)
  21: { pursuit: 'tender', skin: '#8a5a44', hair: null, height: 1.08, extras: [{ kind: 'earrings', color: BRASS }, { kind: 'flower', color: '#ff8fb0', accent: '#4c9b5a' }] },
  // by the blossom tree and the nest wall: a maker resting from her making
  27: { pursuit: 'maker', skin: '#e0b08c', hair: '#7a3424', hairPart: 'hair.bob', height: .98, colours: ['#d9733a', CREAM, BRASS] },
  // walking the west side: a young player in a wing-cape, a shade-ring
  33: { pursuit: 'player', skin: '#f1c9a5', hair: '#c9a26a', hairPart: 'hair.short', height: .97, extras: [{ kind: 'cape', color: '#f6f1ff', accent: '#9fd8ee' }, { kind: 'ring', color: TEAL, glow: 1.8 }] },
  // past the bell: the bell-singer (wiry, about sixty, a long white braided beard)
  38: { pursuit: 'sound', skin: '#8a5a44', hair: '#f2ede4', hairPart: 'hair.short', height: 1.0, width: .86, extras: [{ kind: 'beard', color: '#f2ede4' }] },
  // walking the north strip: the Made One, a neighbour (grown alloy and moss, round brass-rimmed lenses)
  41: { pursuit: 'made', skin: '#a3ad9f', hair: null, height: 1.05, width: .94 },
  // (task SC1: the court's morning, worlds/first-words-court-acting.ts) the man who makes glass flowers: a Maker, about
  // sixty, grey beard, a deep green coat
  111: { pursuit: 'maker', skin: '#b07a5a', hair: '#9a948c', hairPart: 'hair.short', height: 1.03, width: 1.02, colours: ['#3f7a62', CREAM, BRASS], extras: [{ kind: 'beard', color: '#bdb6ac' }] },
  // the two friends by the bench: a tender and a sound-chaser, both young
  112: { pursuit: 'tender', skin: '#d8a27c', hair: '#4a2a1c', hairPart: 'hair.bob', height: .98, colours: ['#c9784a', CREAM, '#e48aa0'] },
  113: { pursuit: 'sound', skin: '#6a4232', hair: '#1f1a1a', hairPart: 'hair.long', height: 1.02, colours: ['#4f6fb0', '#29335c', CREAM] },
  // back from the wall of water: a Player in a wing-cape, still damp with the sky
  114: { pursuit: 'player', skin: '#9a6a4e', hair: '#2b2220', hairPart: 'hair.short', height: 1.04, colours: ['#e46f55', '#6db6e2', CREAM], extras: [{ kind: 'cape', color: '#eaf6ff', accent: '#6db6e2' }] },
  // the child: a Player, small, a yellow scarf
  115: { pursuit: 'player', skin: '#e0b08c', hair: '#5a3424', hairPart: 'hair.short', height: 1.0, colours: ['#f6c544', '#e46f55', CREAM] },
  // the old woman: an Asker, white hair up, a shade of rose
  116: { pursuit: 'asker', skin: '#c99576', hair: '#efe9e2', hairPart: 'hair.bun', height: .94, width: .96, colours: [CREAM, '#b06a86', '#6db6e2'] },
};

/** the look for a seeded person, or null when the seed is not one of the town's people */
export function pursuitLook(seed: number): Look | null {
  const p = PURSUIT_FOLK[seed]; if (!p) return null;
  const c = COLOURS[p.pursuit].map((x, i) => p.colours?.[i] ?? x) as [string, string, string];
  const cut = CUT[p.pursuit](c);
  const parts: LookPart[] = [...face(p.skin, p.hair ?? '#2b2220')];
  if (p.hair && p.hairPart) parts.push({ part: p.hairPart, main: p.hair });
  parts.push(...cut.parts);
  return { parts, height: p.height, width: p.width, extras: [...light(), ...cut.extras, ...(p.extras ?? [])], kite: p.kite };
}
