// The minute after Mira is taken (task AF1): data only. What the parts do with it: src/run/warden-leaves.ts (the old man's choice,
// the Warden's going and the shell closing behind his hand), src/city/page-kept.ts (her page, kept), src/city/shell-says-no.ts
// (a wrong thing at the thin place). Metres and seconds; x, y, z as the court's; `about`: measured from where Zip stands
// (x east, z toward the lake), so the pictures hold wherever he was when it came.
type V3 = [number, number, number];

/** a line said in this minute, if there ever is one (none is needed: it is acted) */
export const VOICE_LINES: { speaker: string; text: string; direction: string }[] = [];

export interface WardenExit {
  /** the lens: from, looking at, and what it looks at when the shot ends (about Zip), its vertical field */
  lens: { from: V3; look: V3; lookEnd: V3; fov: number };
  /** his feet: when (s into the shot), where (the court's x, y, z) */
  way: { at: number; to: V3 }[];
  /** he keeps his face to the court as he goes (he draws back), or turns to his way */
  faces: 'way' | 'court';
  /** the hand that closes it, when it comes up and when it sinks (s) */
  hand: { side: 'L' | 'R'; up: number; down: number };
  /** the shell: when it starts to rise and when it is shut; `from`: the angle round the court where it begins (both sides come round
   *  from there and meet at the thin place) */
  shell: { from: number; start: number; shut: number };
  /** her page: when the air of him lifts it from Zip's feet, when it has come to rest at the thin place, how high it goes */
  page: { lift: number; rest: number; high: number };
  /** when his light begins to go */
  fade: number;
}

export const AFTERMATH = {
  /** WHICH WAY HE GOES. One value; the lake by the supervisor's word of 23 December, 23:47: 'north' (over the court's edge, the way he and Mira went, past the thin place) or
   *  'lake' (back over the water he came from). The address may say it for a look: &exit=lake */
  exit: 'lake' as 'north' | 'lake',

  /** the scene's end, on its own clock (s): the old man; the Warden's going; the player again. Before this: 58.6 and 62.6 */
  steps: { old: 58.2, leaves: 61.2, free: 69.2 },

  /** Zip reaches for her: `late` s after the light has begun to take her; the clip, from where in it; his face with the mouth open on nothing
   *  for `call` s into his near shot, then the loss; the hand sinks at `sinks` s of that shot */
  reach: { late: .75, clip: 'ReachOut', from: .22, pace: 1.5, call: .12, loss: 1.35, sinks: 1.25,
    shot: { face: [.5, 1.02, 1.95] as V3, at: [0, 1.22, 0] as V3, lens: 30, push: .04 } },

  /** the old man: his hand has hung in the air all morning. The town's words come home round him; his do not. He sets out toward the rest he
   *  was offered, and the hand comes down. `lens` and `look` are from him (x east, z toward the lake); the hand is up until `hold` s and
   *  down over `secs`; `arm`: the turns of the raised arm (over the walk) */
  old: { id: 'glass', lens: [1.55, 1.28, 3.5] as V3, look: [.6, 1.18, .5] as V3 /* (task ST2) was -.12: a bare planter's wall took the left half of his picture */, fov: 28, push: .05, hold: .95, secs: 1.7,
    arm: { UpperArmR: [1.0, 0, -.18] as V3, LowerArmR: [.3, 0, 0] as V3 } },

  /** as his ring stands behind Zip's own: how much light goes through both, once, at `at` s, for `secs` */
  rings: { at: 3.6, secs: 2.4, zip: .75, his: 1 },
  /** the air of him as he passes: on Zip's scarf (m/s2), from … to s */
  wind: { from: 1.2, to: 5, pull: [2.6, .5, -4.2] as V3 },

  exits: {
    north: {
      lens: { from: [1.5, .92, 3.15], look: [2.3, 2.5, -3.5], lookEnd: [2.3, 2.85, -3.5], fov: 50 },
      way: [{ at: 0, to: [12.6, -2.6, -4.2] }, { at: 2.2, to: [10.6, -2.1, -7] }, { at: 4.4, to: [9.2, -1.7, -9] }, { at: 5.9, to: [8.9, -1.6, -9.6] }, { at: 8, to: [8.2, -.9, -19] }],
      faces: 'court', hand: { side: 'R', up: .1, down: 5.7 },
      shell: { from: 1.45, start: .5, shut: 4.9 }, page: { lift: 1.9, rest: 5.1, high: 1.35 }, fade: 6.1,
    },
    lake: {
      lens: { from: [-1.7, 1.25, -3.3], look: [.5, 3.2, 4], lookEnd: [.4, 3, 4], fov: 54 }, // (task ST2) his hood was cut off as he stood (was 2.7, 2.9, 50)
      /** (task ST2) first he stands, quite still, and looks at Zip's face as one reads a page; nothing in him answers, and he goes */ way: [{ at: 0, to: [.9, -3.2, 17] }, { at: 1.8, to: [.9, -3.2, 17.04] }, { at: 4.7, to: [1.6, -3.4, 21.8] }, { at: 5.9, to: [1.7, -3.4, 22.6] }, { at: 8, to: [2.4, -3.6, 36] }],
      faces: 'court', hand: { side: 'R', up: .1, down: 5.7 },
      shell: { from: 2.34, start: .5, shut: 4.9 }, page: { lift: 1.9, rest: 5.1, high: 1.35 }, fade: 6.1,
    },
  } as Record<'north' | 'lake', WardenExit>,

  /** her page, once he has read it. `down`: standing, he goes down on a knee to it, reads, and gets up with it (each clip's pace; how long he
   *  reads); one who walks on has it in his hand in `stride` s. `back`: where it is tucked (from his chest: x his left −, y up, z behind),
   *  its turn, its size. `look`: stopped for `still` s (a range) he takes it out, `secs` long, not again for `rest` (a range);
   *  `after`: how far he turns after a loose page that lifts (s) */
  page: { size: [.27, .335] as [number, number],
    down: { kneel: 1.7, takes: 1.25, reads: 1.7, up: 1.6 }, stride: .45,
    back: { at: [-.075, -.035, .155] as V3, turn: [-.1, 0, .2] as V3 },
    hand: { at: [0, -.07, -.06] as V3 },
    look: { still: [9, 14] as [number, number], secs: 4.2, rest: [38, 60] as [number, number] },
    after: 3.4 },

  /** the thin place's answer to a wrong thing: which mark, by the first rule its properties fit (marks.ts names), `size` m, for `secs`;
   *  the thing is pressed to the web and given back `back` m over `over` s; the web bows `bow` m; not asked again of the same thing within `again` s */
  says: { size: 1.05, secs: 3.2, back: .85, over: .9, bow: .5, high: 3.05, colour: '#ffe2ae', again: 6,
    why: [
      { when: { flies: .5 }, mark: 'few' },      // one that flies: it would take more than one
      { when: { floats: .6 }, mark: 'short' },   // it rises, and does not reach
      { when: {}, mark: 'silent' },              // nothing in it carries through a wall: it makes no sound
    ] as { when: Record<string, number>; mark: string }[] },
};
