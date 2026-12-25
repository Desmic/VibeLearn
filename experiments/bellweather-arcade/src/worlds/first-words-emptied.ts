// (task ST2, the whole file) Data only: the court after the Warden has gone. He has taken its colour and its voices (nothing here fades for want of being said), but for the thin place, Zip, her page and whatever is said into being;
// each place Zip and the player open gives some of it back, and a sound with it. What it does: src/city/court-emptied.ts; how it is drawn: src/kit/place-drain.ts. Metres (the court's x, z) and seconds.
type P = 'shell' | 'dark' | 'door' | 'gap';
export const EMPTIED = {
  /** it is left empty from this step of the scene on (the picture's own drain lets go as this comes), over `secs` */
  from: 'fall', secs: 3,
  /** how much colour is gone: shut in, and once each place has opened */
  gone: { start: .94, shell: .84, dark: .74, door: .62, gap: .42 } as Record<'start' | P, number>,
  /** the colour that comes back goes out from where he opened something, this far, over `secs` */
  waves: { shell: { at: [4.6, -1.8], r: 4.4 }, dark: { at: [1.7, -5.0], r: 5 }, door: { at: [2.5, -11], r: 6 }, gap: { at: [2.5, -17.5], r: 8 } } as Record<P, { at: [number, number]; r: number }>, waveSecs: 3.4, waveSoft: 3.6,
  /** the thin place while it is shut: the one warm thing (r, soft) */
  thin: { r: 1.5, soft: 2.6 },
  /** the far side of the gap never lost it */
  far: { at: [2.5, 1, -31] as [number, number, number], r: 12.5, soft: 5 },
  zip: { up: 1.2, r: .95, soft: .12 }, mira: { up: 1.05, r: 1.0, soft: .3 }, page: { r: .5, soft: .35 }, thing: { r: .55, soft: .3 },
  /** how quiet it is (0: the morning, 1: nothing). kit/soundscape.ts takes the wind over .62, the water over .5, the bells .38, leaves .32, talk .26, splashes .14, birds .02: they come back in that order */
  quiet: { start: .6, shell: .56, dark: .44, door: .3, gap: .12 } as Record<'start' | P, number>,
  /** while he is shut in, the wind too is only this much of itself (over .6 the soundscape holds a note of its own, which would stand against the hum) */
  air: .3,
  /** the hum at the thin place: its notes (Hz), how loud beside it, how loud from across the court, how near is beside it and how far is far (m) */
  hum: { hz: [196, 293.66, 392], level: .042, afar: .0065, near: 1.4, far: 9, breath: 5.2 },
};
