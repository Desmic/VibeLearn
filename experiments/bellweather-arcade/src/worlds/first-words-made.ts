// (task AS1) The things Zip makes that have a model of their own: how each looks, what the new words do, and which of its
// parts move. Data only, and types only are imported: the word file (first-words-dream-words.ts, task WK1) imports this one,
// so anything more would go round in a circle. The models are public/props/made/ (authoring/props/made/ builds them).
//   MADE_LOOKS   word -> look, spread over DREAM_LOOKS. A word is listed once its model is there and good enough to show.
//   MADE_THINGS  word -> what it does, for words the game did not have. Never without its look: a thing with none is a crate.
//   MADE_MOVES   word -> its moving parts, for kit/made-things.ts stirMade.
import type { ThingSpec } from '../kit/utter';
import type { MadeMoves, PartMove } from '../kit/made-things';
import { SAID_MOVES } from './first-words-said-looks';   // (task ST1)

export const MADE_LOOKS: Record<string, { prop: string; height: number }> = {
  dragon: { prop: 'made/dragon', height: 1.75 }, dog: { prop: 'made/dog', height: .85 }, cat: { prop: 'made/cat', height: .68 }, bird: { prop: 'made/bird', height: .52 },   // (task AS1) the bird was .4: lost against the awnings on a phone; at .65 its wings were wider than a man is tall
  fish: { prop: 'made/fish', height: .6 }, kite: { prop: 'made/kite', height: 1.7 }, tree: { prop: 'made/tree', height: 2.7 }, house: { prop: 'made/house', height: 3.6 },   // (task AS1) its door is as tall as he is, 1.95
  moon: { prop: 'made/moon', height: 2.87 }, star: { prop: 'made/star', height: 2.45 }, /* (task AS1) the same size as before: the height now takes in their light */ boat: { prop: 'made/boat', height: 2.4 },   // (task AS1) this world's own craft: 4.3 long
};

export const MADE_THINGS: Record<string, ThingSpec> = {
  dragon: { archetype: 'carry', size: 14, moves: 'fly', look: 'dragon' }, dog: { archetype: 'prop', size: 1, look: 'dog' },
  goose: { archetype: 'prop', size: 1, look: 'goose' }, sheep: { archetype: 'prop', size: 1, look: 'sheep' },   // (task ST1) their looks: first-words-said-looks.ts
};

/** a wing's three pieces, the left side and its mirror: the far pieces a little behind the near one, as a real beat rolls outward */
const wing = (name: string, side: 'L' | 'R', rest: number, go: number, hz: number, goHz: number, at = 0, lean = 0, goLean = lean): PartMove => { const s = side === 'L' ? 1 : -1; return { part: name + side, axis: 'x', rest: rest * s, go: go * s, hz, goHz, at, lean: lean * s, goLean: goLean * s }; };
/** a chain (a tail, a neck): each link a little behind the last */
const chain = (names: string[], axis: PartMove['axis'], rest: number, go: number, hz: number, goHz: number, lag = -.09, grow = 1): PartMove[] => names.map((part, i) => ({ part, axis, rest: rest * grow ** i, go: go * grow ** i, hz, goHz, at: i * lag }));
const S = ['L', 'R'] as const;

export const MADE_MOVES: Record<string, MadeMoves> = {
  ...SAID_MOVES,   // (task ST1)
  // heavy: slow deep beats, the body rising on each downstroke and the head held level against it, the tail a long lazy wave behind
  dragon: { full: 2.2, parts: [
    ...S.flatMap(s => [wing('Wing1', s, .4, .52, .8, 1.25, 0, -.12, -.1), wing('Wing2', s, .26, .32, .8, 1.25, -.12, -.06), wing('Wing3', s, .32, .4, .8, 1.25, -.22, -.04)]),
    { part: 'Body', axis: 'y', slide: true, rest: .09, go: .11, hz: .8, goHz: 1.25, at: .25 }, { part: 'Body', axis: 'z', rest: .035, go: .04, hz: .8, goHz: 1.25, at: .1 },
    ...chain(['Neck1', 'Neck2', 'Neck3'], 'z', .05, .06, .8, 1.25, -.06), { part: 'Head', axis: 'z', rest: .1, go: .12, hz: .8, goHz: 1.25, at: .42 },
    { part: 'Neck2', axis: 'y', rest: .1, go: .04, hz: .13, goHz: .2 }, { part: 'Head', axis: 'y', rest: .2, go: .06, hz: .13, goHz: .2, at: -.08 },
    { part: 'Jaw', axis: 'z', rest: .09, go: .05, hz: .31, goHz: .4, lean: .03 },
    ...chain(['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6'], 'y', .07, .06, .33, .6, -.1, 1.16), ...chain(['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6'], 'z', .035, .05, .8, 1.25, -.1, 1.1),
    ...S.flatMap((s, i): PartMove[] => [{ part: 'Fore' + s, axis: 'z', rest: .1, go: .06, hz: .8, goHz: 1.25, at: .2 + i * .1 }, { part: 'Hind' + s, axis: 'z', rest: .08, go: .05, hz: .8, goHz: 1.25, at: .3 + i * .1, goLean: -.12 }]),
  ] },
  // it trots, and when he stops it sits down, looks about, and beats its tail on the ground
  dog: { full: 1.4, parts: [
    { part: 'Body', axis: 'y', slide: true, rest: .004, go: .028, hz: .5, goHz: 4.6, lean: -.31, goLean: 0 }, /* (task AS1) its rump on the ground, its hind legs folded under it */ { part: 'Body', axis: 'z', rest: .012, go: .05, hz: .5, goHz: 2.3, lean: .72, goLean: 0 },
    ...S.flatMap((s, i): PartMove[] => [
      { part: 'Fore' + s, axis: 'z', rest: 0, go: .62, hz: 0, goHz: 2.3, at: i * .5, lean: -.64, goLean: .05 }, { part: 'Fore' + s + '2', axis: 'z', rest: 0, go: .5, hz: 0, goHz: 2.3, at: i * .5 - .25, lean: -.1, goLean: -.4 },
      { part: 'Hind' + s, axis: 'z', rest: 0, go: .58, hz: 0, goHz: 2.3, at: .5 + i * .5, lean: 1.25, goLean: 0 }, { part: 'Hind' + s + '2', axis: 'z', rest: 0, go: .42, hz: 0, goHz: 2.3, at: .25 + i * .5, lean: -1.97, goLean: .1 },
      { part: 'Ear' + s, axis: 'x', rest: .05 * (i ? -1 : 1), go: .3 * (i ? -1 : 1), hz: .5, goHz: 4.6, at: -.2 }]),
    { part: 'Head', axis: 'z', rest: .05, go: .06, hz: .21, goHz: 4.6, lean: -.5, goLean: 0 }, { part: 'Head', axis: 'x', rest: .2, go: .05, hz: .17, goHz: 2.3 }, { part: 'Head', axis: 'y', rest: .28, go: .04, hz: .11, goHz: 2.3, at: .3 },
    { part: 'Tail1', axis: 'y', rest: .5, go: .32, hz: 2.6, goHz: 3.4 }, { part: 'Tail2', axis: 'y', rest: .3, go: .22, hz: 2.6, goHz: 3.4, at: -.12 }, { part: 'Tail3', axis: 'y', rest: .3, go: .2, hz: 2.6, goHz: 3.4, at: -.24 }, { part: 'Tail1', axis: 'z', rest: 0, go: 0, hz: 0, goHz: 0, lean: -.35, goLean: 0 },
  ] },
  // a walk, not a trot; still, it sits up very straight and one ear turns
  cat: { full: 1.2, parts: [
    { part: 'Body', axis: 'y', slide: true, rest: .002, go: .01, hz: .4, goHz: 3.2, lean: -.185, goLean: 0 }, { part: 'Body', axis: 'z', rest: .008, go: .03, hz: .4, goHz: 1.6, lean: .78, goLean: 0 }, { part: 'Body', axis: 'y', rest: 0, go: .05, hz: 0, goHz: 1.6 },
    ...S.flatMap((s, i): PartMove[] => [
      { part: 'Fore' + s, axis: 'z', rest: 0, go: .5, hz: 0, goHz: 1.6, at: i * .5, lean: -.7, goLean: .03 }, { part: 'Fore' + s + '2', axis: 'z', rest: 0, go: .4, hz: 0, goHz: 1.6, at: i * .5 - .25, lean: -.08, goLean: -.3 },
      { part: 'Hind' + s, axis: 'z', rest: 0, go: .48, hz: 0, goHz: 1.6, at: .25 + i * .5, lean: .8, goLean: 0 }, { part: 'Hind' + s + '2', axis: 'z', rest: 0, go: .36, hz: 0, goHz: 1.6, at: i * .5, lean: -1.5, goLean: .08 }]),
    { part: 'EarL', axis: 'y', rest: .32, go: .05, hz: .23, goHz: .5 }, { part: 'Head', axis: 'z', rest: .03, go: .03, hz: .19, goHz: 3.2, lean: -.72, goLean: 0 }, { part: 'Head', axis: 'y', rest: .34, go: .1, hz: .09, goHz: .3 },
    ...chain(['Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6'], 'x', .13, .08, .34, .8, -.09, 1.1), /* (task AS1) six pieces now */ { part: 'Tail1', axis: 'z', rest: 0, go: 0, hz: 0, goHz: 0, lean: -.55, goLean: 0 },
  ] },
  bird: { full: 2.4, parts: [wing('Wing', 'L', .62, .7, 2.6, 4), wing('Wing', 'R', .62, .7, 2.6, 4),
    { part: 'Body', axis: 'y', slide: true, rest: .025, go: .03, hz: 2.6, goHz: 4, at: .25 }, { part: 'Tail', axis: 'z', rest: .14, go: .1, hz: 2.6, goHz: 4, at: .4 }, { part: 'Head', axis: 'y', rest: .3, go: .08, hz: .4, goHz: .5 }] },
  fish: { full: 1.6, parts: [
    { part: 'Body', axis: 'y', slide: true, rest: .035, go: .02, hz: .31, goHz: .5 }, { part: 'Body', axis: 'y', rest: .05, go: .12, hz: .7, goHz: 1.9, at: .5 }, ...chain(['Tail1', 'Tail2'], 'y', .16, .3, .7, 1.9, -.14, 1.35),
    { part: 'Dorsal', axis: 'x', rest: .1, go: .06, hz: .5, goHz: 1.9 }, ...S.flatMap((s, i): PartMove[] => [{ part: 'Fin' + s, axis: 'x', rest: .34 * (i ? 1 : -1), go: .16 * (i ? 1 : -1), hz: .8, goHz: 1.4 }, { part: 'Belly' + s, axis: 'x', rest: .16, go: .1, hz: .5, goHz: 1.2, at: i * .3 }]),
  ] },
  // the skins hold still in the wind and the ribbons run
  kite: { full: 2.5, parts: [...['RibbonA', 'RibbonB'].flatMap((r, k) => [...chain([1, 2, 3, 4, 5, 6, 7].map(i => r + i), 'z', .1, .15, .8, 1.5, -.13, 1.07).map(m => ({ ...m, at: m.at! + k * .4 })), ...chain([1, 2, 3, 4, 5, 6, 7].map(i => r + i), 'y', .1, .14, .55, 1.1, -.11).map(m => ({ ...m, at: m.at! + k * .3 }))])] },
  boat: { full: 1.6, parts: [{ part: 'Hull', axis: 'x', rest: .035, go: .05, hz: .2, goHz: .3 }, { part: 'Hull', axis: 'z', rest: .025, go: .04, hz: .27, goHz: .4, goLean: .05 },
    ...S.map(s => wing('Wing', s, .05, .07, .2, .5, 0, 0, -.1))] },   // (task AS1) two wings where the sail was: they breathe while it rests and open a little when it goes
  moon: { full: 1, parts: [{ part: 'Globe', axis: 'y', rest: .3, go: .3, hz: .05, goHz: .05 }, { part: 'Globe', axis: 'z', rest: .06, go: .06, hz: .07, goHz: .07 }] },   // (task AS1) its ring is gone; the globe sways
  star: { full: 1, parts: [{ part: 'Small', axis: 'z', rest: .5, go: .5, hz: .06, goHz: .06 }, { part: 'Star', axis: 'y', rest: .35, go: .35, hz: .11, goHz: .11 }] },
  tree: { full: 1, parts: [1, 2, 3, 4, 5, 6].flatMap((i): PartMove[] => [{ part: 'Crown' + i, axis: 'x', rest: .03, go: .03, hz: .19 + i * .013, goHz: .19, at: i * .17 }, { part: 'Crown' + i, axis: 'z', rest: .035, go: .035, hz: .23, goHz: .23, at: i * .29 }]) },
};
