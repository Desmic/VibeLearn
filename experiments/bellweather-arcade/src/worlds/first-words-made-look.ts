// (task MW1) The one mark on everything Zip makes and how a thing lands, as data: colours and widths, where the stroke runs on the things whose shape needs a word of its own.
import type { Landing, MarkLook, MarkPlace } from '../kit/made-look';
import type { Material } from '../sfx';
/** (task MW1) the brush stroke his words are painted on when he speaks: pale lumen heart, live teal edge, shadow ink round it */
export const MADE_MARK: MarkLook = { heart: '#fff0cc', edge: '#0fb3a4', rim: '#2c2350', wide: .07, least: .0085, most: .17, glow: 1.35, rest: { full: 4, pale: 3, strength: .62, width: .7, near: .86, reach: 3 } };
export const MADE_MARK_PLACES: Record<string, Partial<MarkPlace>> = {
  bridge: { along: 'x', up: 'z', at: 0, slope: 0, bow: 0, from: -.96, to: .96, flick: 0, wide: .45 },   // (task ST2) the mark is the seam of light down the said bridge's crease   // (task MW1) (from over to: painted from the head back, so the tail is the last of it to be light)
  dragon: { along: 'x', up: 'y', at: -.12, slope: .2, bow: .12, from: .34, to: -.84, flick: .1, wide: .6 }, star: { along: 'x', up: 'y', at: .12, slope: .3, bow: -.95, from: -.62, to: .66, flick: .3 },
  kite: { along: 'y', up: 'x', slope: .5, bow: .5, at: -.08, from: .86, to: -.2, flick: -.16, wide: .66 }, duck: { along: 'x', up: 'y', at: -.02, slope: .3, bow: -.5, from: -.66, to: .5, flick: .22 },
  sheep: { along: 'x', up: 'y', at: .22, slope: .12, bow: -.42, from: -.66, to: .36, flick: .18, wide: .7 },   // (task MW1) on the fleece, over the legs
  boat: { along: 'x', up: 'y', at: -.41, slope: .02, bow: .32, from: -.62, to: .6, flick: .1, wide: .55 },   // (task MW1) along the plain side AS1 left for it
};
/** (task MW1) how each material lands: how far it gives, how fast that rings out, its dust and how much of it */
export const MADE_LANDINGS: Record<Material, Landing> = {
  cloth: { give: .22, ring: 6, dust: '#f3e3c4', puff: .35 }, glass: { give: .03, ring: 16, dust: '#dff6f0', puff: .3 }, wood: { give: .07, ring: 11, dust: '#ead2a8', puff: 1 }, wings: { give: .2, ring: 7, dust: '#f3e3c4', puff: .5 },
  water: { give: .3, ring: 5, dust: '#a9ece4', puff: .8 }, stone: { give: .02, ring: 18, dust: '#dcc9a6', puff: 1 }, light: { give: .16, ring: 8, dust: '#fff0cc', puff: .4 }, thing: { give: .16, ring: 8, dust: '#ead2a8', puff: .7 },
};
