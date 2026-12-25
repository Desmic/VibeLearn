// (task ST4: this whole file) A taste of his bare isle: two small stones in the still water where the ride rests, there only once the city is
// his. Data only; src/city/bare-isle.ts builds them. Nobody mentions either; the second is there and is nobody's yet.
export const BARE_ISLE = {
  /** along the wall and up it, from the middle of the lantern ring (first-words-wall-ride.ts `calm`), m; `r` to the waterline; `top` over the water */
  isles: [{ at: [-2, -28] as [number, number], r: 5.6, top: .76, seed: 11 }, { at: [13.5, -32] as [number, number], r: 4.2, top: .66, seed: 29 }],
  /** he walks this much less than the waterline; he lands this far in; what he rode waits this far out */
  walk: .75, land: 1.7, moor: .7,
  /** what flew ahead of him waits this far round the edge from where he came on, clear of the lens */
  aside: 3.3,
  /** s through the air on to it, and back on; how high; how near and how hard he must push toward the thing to be off again */
  hop: 1.05, back: .5, high: 1.0, near: 4.2, push: .35, toward: .55,
  /** he stops at a stone when he is headed at it (the share of his way toward its middle) or slow (m/s); a glancing touch slides round it */
  headed: .5, slow: 9,
  /** the lens as he comes down: behind him, over him, m; ahead of him it looks */
  lens: { back: 4.6, up: 2.0, ahead: 3.5 },
  /** pale stone, worn: slabs side by side, their joints, the edge the light catches, wet at the water, the torn foam round it */
  stone: { slabs: ['#f3e2cc', '#ead2bd', '#e3cbc6', '#f7ead6', '#d9c3cb'], joint: '#a98ba6', rim: '#fff3dc', side: '#b99aae', wet: '#4a4a78', foam: '#e9fbf4' },
  slab: 1.25,
} as const;
