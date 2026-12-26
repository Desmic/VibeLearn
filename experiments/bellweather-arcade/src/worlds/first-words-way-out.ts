// The way out stays a puzzle (task PB1): the dark way, the door and the gap, as data. Three characters, not three locks:
//   the dark is fussy (what it does not want it hands back, rolled out at his feet), and it shrinks from light;
//   the door is proud (it has to have the last knock), and there is air over it and under it;
//   the gap is only air, going up: what is light comes back on it, what is heavy is a long time falling.
// What worked once does something at the next place, and is not the whole way through it. src/city/way-out.ts plays it,
// src/city/gap-edge.ts draws the end of the ground. Positions are the court's (x, y over the ground, z).
type V3 = [number, number, number];
export type WayPlaceId = 'dark' | 'door' | 'gap';

export const WAY_OUT = {
  /** near enough to a place to be at it (m), and how long he stays there (s) before each thing the world does for him. Trying something
   *  sets the clock back to `tried`; once all three have come, the first two come round again every `round` s */
  near: { dark: 3.6, door: 3.1, gap: 3.4 } as Record<WayPlaceId, number>,
  stuck: { after: [10, 25, 60], tried: 4, round: 34 },
  /** he has found nothing new for `after` s and stands at no place: the wind goes past him toward the open one, every `every` s */
  wander: { after: 32, every: 24 },
  /** three places, three different thoughts (the lock-in board of 23 December, line 9): the thought behind each way through. One that has opened
   *  something is answered by half from then on, whatever word it comes in; no place gives in to it. From the second go the world's own help comes sooner */
  thought: { shell: 'sound', echo: 'sound', sing: 'sound', light: 'light', burn: 'light', guide: 'many', flock: 'many', latch: 'wings', slip: 'small', span: 'reach', kite: 'reach', carry: 'carry' } as Record<string, string>,

  dark: {
    /** a made thing: s until it goes in (it comes whole first), going in, in there, coming out, the huff after; `known`: in there when the dark has had one before */
    swallow: { wait: 1.5, in: .6, keep: 1.0, known: .3, out: .75, huff: .55 },
    /** its letters: s until the first goes in, between two, in there */
    letters: { wait: 1.3, step: .09, keep: .8 },
    inside: [1.7, .2, -5.1] as V3, mouth: [1.7, 0, -3.7] as V3,
    /** how far his own light, a made light and the small light that strays keep the smoke off (m) */
    /** (task ST2) the door's light seen through it: where it comes from, how wide and tall, how strong; the smoke leans further away from him too (`him` was .75) */
    glint: { at: [2.5, 1.35, -11] as V3, wide: 1.0, tall: 1.5, k: .8 },
    holes: { him: 1.15, made: 1.5, mote: 1.15, clear: 7.5 },
    /** where the dark is SEEN under the court's gate (TN1's court-gate.glb): it fills the clear way and ends inside the stone, front, back and sides. (The play's own block stops him; this only draws) */
    gate: { x: [-1.6, 3.8] as [number, number], z: [-5.2, -3.45] as [number, number], high: 6.1 },
    /** the curtain on both sides of the gate, over the beds, past the rails and out over the sky, as deep (z), as wide and as high (m) as JG1's LEAP_HOLDS turns a leap back.
     *  `walk`: what is shut to his feet, rail to rail; `sill`: the strip of the clear way beside the play's block (x0, x1, z0, z1). It breathes at him from `near` m */
    wings: { x: [[-16, -1.9], [3.9, 18]] as [number, number][], z: [-6.3, -4.6] as [number, number], high: 7.5, walk: [-9, 9] as [number, number], sill: [-1.3, -.55, -4.6, -3.4] as [number, number, number, number], near: .6 },
    /** the gate's roof (x0, x1; its underside at x 0, m, and what it rises for each metre east): the smoke stays under it, so nothing of it lies on the roof */
    roof: { x: [-2.3, 10.1] as [number, number], at0: 4.55, rise: .3 },
    /** a bell that has been heard: how long the walls stand open to the eye, the first time and the second (s) */
    walls: [1.3, 2.8],
    /** the small light's ways: up to the smoke and round, and right through to the other end */
    strays: [[3.9, 1.7, -1.5], [2.7, 1.3, -2.9], [1.5, 1.6, -3.5], [.7, 1.1, -3.3], [1.4, 1.9, -2.7], [3.4, 2.4, -1.7]] as V3[],
    through: [[3.9, 1.7, -1.5], [2.4, 1.3, -3.0], [1.8, 1.2, -4.4], [1.6, 1.4, -5.6], [2.1, 1.3, -6.7]] as V3[],
  },
  door: {
    /** a wrong thing: s until it goes up to the door, its knocks, the wait, the door's knocks (one more), its way back */
    knock: { wait: 1.4, up: .45, theirs: 2, pause: .75, gap: .2, back: .5 },
    /** the light that gets by over the leaf and under it (y over the ground), how wide, how long it shows (s) */
    slits: { over: 2.36, under: .06, wide: 2.0, secs: 5 },
    /** an old dent, a star, at the height of his head: on the leaf, from its hinge (m); its size */
    dent: { at: [1.02, 1.42] as [number, number], r: .15 },
    perch: [2.95, 2.72, -10.95] as V3,
    /** its two posts (x, z) and half their width: solid once it is open, so nobody walks through them (PL1-D2) */
    posts: [[1.4, -10.95], [3.6, -10.95]] as [number, number][], post: .1,
    /** the whole frame, for what flies over it (x, z, top over the ground) */
    frame: { x: [1.2, 3.8] as [number, number], z: [-11.2, -10.7] as [number, number], top: 2.68 },
  },
  gap: {
    /** THE ONE SWITCH (JG1): true until the leap is in: letters that reach carry him over by themselves. false: he walks them, or leaps */
    hop: false,   // (task ST2: false as soon as the walked crossing has been seen; ?hop=0 tries it)
    /** the ground a solved gap has: from the sill to the far side (z), a disc every `step` m, `r` wide (his own half width, .34 m, comes off it); he is over
     *  past `landed`, and past `past` the letters go behind him */
    walk: { x: 2.5, from: -11.7, to: -17.5, step: .4, r: .8, slim: .66 /* (task ST4) */, landed: -17.6, past: -20.2 },
    /** what goes over: s until it goes, its hop to the edge, out, how long it hangs there before it notices */
    over: { wait: 1.4, up: .5, out: .45, hang: .5 },
    /** what is light: how far it falls before the air has it (m), s down, up, back to him */
    lift: { fall: 3.4, down: .75, up: 1.2, back: .9 },
    /** what is heavy: s of falling in the picture, and s from the edge to the small sound at the bottom */
    drop: { secs: 2.4, sound: 4.1, line: 1.9 },
    /** a light sinks: s, how far (m) */
    sink: { secs: 4.2, to: 15 },
    /** a bell: s until the other side answers */
    echo: [1.35, 2.05],
    /** what carried him once pulls him this far out (m), this long (s), and sets him down again */
    tug: { out: 1.9, up: 1.0, secs: 2.6 },
    birds: 6,
  },
};

/** Zip's lines there. Each is said once; a place he goes on trying things at is mostly answered by what the place does */
export const WAY_LINES = {
  dark: { wrong: ['Not to its taste.', 'Fussy, for a hole.', 'I think it’s keeping a list.'], again: ['Hello, walls. …Goodbye, walls.', 'Longer that time.'], turned: ['It goes up as well.', 'And sideways.'] },
  door: { wrong: ['It has to have the last word.', 'I wasn’t knocking for me.'], light: '', again: { sing: 'It knows that one.', latch: 'It looked up this time.', slip: 'It’s put its foot down.' } as Record<string, string> },
  gap: { heavy: '…Still going.', light: 'One more for down there.', airy: ['It didn’t care for it.', 'Up is easy, then.'], echo: 'Somebody’s home.', again: 'My arms are longer now.', turned: ['The wind said no.', 'Wider than I can jump, then.'] },
};
/** what the dark says when he has called into it (its own voice: the end of his) */
export const DARK_ECHO = '…lo?';

/** somebody nearby, when a place is open (nobody lends a word here; they have their own day) */
export const WAY_ANSWERS: Record<WayPlaceId, { who: string; line: string; direction: string }> = {
  dark: { who: 'Passer-by', line: 'That’s where I left my hat.', direction: 'To themself, mildly pleased, having just seen it lying there after a long time.' },
  door: { who: 'Passer-by', line: 'It opens? Since when?', direction: 'A neighbour the door has politely refused all morning. Flat disbelief.' },
  gap: { who: 'Far side', line: 'Mind the… never mind.', direction: 'Called across, a warning that comes too late; trails off as he has already landed.' },
};

/** the last thing the world does for somebody who stays: a person busy with their own life lets a word fall (it can be borrowed) */
export const WAY_LENDS: Record<WayPlaceId, { who: string; words: string[]; line: string; direction: string }> = {
  dark: { who: 'Passer-by', words: ['lamp'], line: 'Old Teo used to walk his lamp through there. It was afraid of the dark.', direction: 'Telling a friend, fond, eyes somewhere else. Not to Zip.' },
  door: { who: 'Passer-by', words: ['tiny', 'leaf'], line: 'There’s a tiny gap under that door. Every leaf in the city has found it.', direction: 'Watching one more leaf go under. A fond complaint about a door they have known for years.' },
  gap: { who: 'Passer-by', words: ['long', 'string'], line: 'I had a kite with a long string, once. You should have seen where it went.', direction: 'Looking out over the drop, half a smile. An old good memory.' },
};
/** the gardener, each time he comes back to her: said another way, with what can be borrowed from it */
export const GARDENER_AGAIN: { words: string[]; line: string; direction: string }[] = [
  { words: ['bell'], line: 'Forty years I’ve had my plum by that bell. I’m still holding the plum.', direction: 'Dry, a little lost, hands still busy in the bed.' },
  { words: ['dark', 'lamp'], line: 'I don’t mind the dark. My mother left a lamp in the window, that’s all. For whoever.', direction: 'Quiet. The second sentence surprises her.' },
  { words: ['star', 'dark'], line: 'My father had me choose a star once. I said, the one over the leeks.', direction: 'Amused, fond of the two of them, her and her father.' },
];
/** temptation, never asked for (JN1's pair: a star that drinks the dark): one more of the star's buds, where the gardener says "dark" */
export const STAR_BY_GARDENER = { id: 'star-bud-2', kind: 'touch' as const, at: [3.3, 4.1] as [number, number], words: ['star'], reach: 1.3, look: 'bud' };

export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [
  ...[...WAY_LINES.dark.wrong, ...WAY_LINES.dark.again, ...WAY_LINES.dark.turned, ...WAY_LINES.gap.turned, ...WAY_LINES.door.wrong, ...Object.values(WAY_LINES.door.again),
    WAY_LINES.gap.heavy, WAY_LINES.gap.light, ...WAY_LINES.gap.airy, WAY_LINES.gap.echo, WAY_LINES.gap.again].map(text => ({ speaker: 'Zip', text, direction: 'Half to himself, looking at the place. Light, dry, never a lesson.' })),
  { speaker: 'Dark', text: DARK_ECHO, direction: 'The very end of Zip’s own "Hello?", come back smaller from inside. Not a creature.' },
  ...[...Object.values(WAY_ANSWERS), ...Object.values(WAY_LENDS)].map(({ who, line, direction }) => ({ speaker: who, text: line, direction })),
  ...GARDENER_AGAIN.map(({ line, direction }) => ({ speaker: 'Gardener', text: line, direction })),
];

/** the end of the ground, in the doorway */
export const GAP_EDGE = {
  /** the doorway (x0, x1), where the paving ends, the far side's near rim, the middle of the way over */
  x: [1.2, 3.8] as [number, number], edge: -12, far: -17.25, mid: 2.5,
  /** (task ST2) the two grown tips, one a side: living branches somebody trained toward each other over the air, asleep now. `half`: how far apart its rails stand from the middle;
   *  `out`: how far it reaches over the air, `high` its rails; `wake`: s to curl over what lies across and hold it */
  tips: { half: .98, out: 1.25, high: 1.05, wake: 1.6, after: .9, leaves: 46, leaf: ['#f3a98f', '#e8604e', '#ffd9c8', '#7fb69a', '#5f9a86'], bark: '#8a6258', barkLight: '#c79a80' },
  colours: { stone: ['#d9c2a6', '#cdb296', '#e4d1b6', '#bfa28c'], under: '#6b5468', gull: '#fff4e4', mist: '#dff1ff' },
  gulls: { n: 6, y: [-5, -10] as [number, number], r: [2.2, 5] as [number, number] },
  mist: 26,
  /** the lens when he stops there: `still` s of standing, within `at` m of the edge; behind him, aside, over him (m); what it looks at; s in and out. It is his again with his first step */
  lens: { still: .45, at: 1.05, back: 1.0, side: .5, up: 2.44, look: [2.5, -1.9, -15.6] as V3 /* (task ST2: nearer the lip and steeper, so the air under the way is the middle of the picture) */, in: 1.5, out: .7, walk: .5 },
  /** the wind there: s between two breaths of it, how near he hears it (m) */
  wind: { every: [4.5, 7.5] as [number, number], near: 5 },
};
