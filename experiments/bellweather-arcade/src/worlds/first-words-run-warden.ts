// Data only (split from first-words-run.ts by task SP1; first owner: AF1): the Warden's scene, its stage, shots, steps and crowd, and the court's sound after it.
import { AFTERMATH } from './first-words-aftermath';   // (task AF1)
type V3 = [number, number, number];

/** (task SP1) joined into FIRST_RUN in first-words-run.ts */
export const RUN_WARDEN = {
  /** where he stands for the scene: his feet (he is WARDEN_COURT.height tall) out over the lake, facing the court */
  stage: { warden: [.6, -3.2, 17.5] as V3,
    /** Zip's mark if he is not already in the court's middle (`box`: x0, x1, z0, z1), facing him */
    zip: [.2, 6.4] as [number, number], box: [-2.6, 2.6, 2.6, 8.6] as [number, number, number, number],
    /** Mira beside Zip: to his side (m), a little toward him */
    mira: [1.05, .35] as [number, number],
    /** (task MF2) where she stands once she has stepped between them (as `mira`: to her side of him, toward the Warden, m) and how long the steps take (s) */
    between: { at: [.35, 1.15] as [number, number], secs: 1.15 },   // (task MF2, R6: .6 left a clear gap beside him; nearer the line between them, she is before his near shoulder)
    /** (task MF2, R1) how near the lake he may stand as the scene is staged (z): past it he is set back this far across the cut, so her step and her walk have ground */
    near: 6.4,   // (task MF2, R17: was 6.9, and the low wall by the lake hid their feet in `between`)
    /** (task MF2, R1, R2) her walk out: how far (m) at most, the paving's end (z), her pace (m/s) and how long she takes to set off and to stop (s); she is there
     *  `before` s before the light comes (step `gone`), whatever the way, and holds her hand out to him until the cut (R15) */
    walk: { far: 3.2, rim: 9.15, pace: 1, ease: .3, before: .7 /* (R15) */ },   // (task MF2)
    /** her dome: radius (m), how long it takes to rise and to fall (s), its colour. (task AN5 r2) 2.0, was 1.45: centred
     *  between them, a 1.45 m shell stood only 1.35 m where she stands and passed through her head (the dark band across her
     *  brow on her decision); 2.0 clears her crown by about .2 m */
    dome: { r: 2.0, rise: .9, fall: 1.4, color: '#bff4ec', rim: '#6ee0d4' } },
  /** those who follow him by choice: court actors, how far they walk toward him (m) and how slowly (m/s) */
  follow: { ids: ['glass', 'friendB'], walk: 1.6, speed: .45 },
  /** the glyphs that lift off people (per person, how far out they reach: m round the court's middle) */
  glyphs: { per: 3, near: 13, words: ['and', 'so', 'yes', 'oh', 'we', 'look', 'why', 'home', 'here', 'you', 'now', 'mine'] },
  /** the shots: fixed (`pos`, `look` in the world) or about Zip (`zip`: offsets from him, turned so +z points at the Warden) */
  shots: {
    low: { pos: [-.7, .62, 1.3] as V3, look: [.5, 7.0, 17.5] as V3, clear: 2.4, edge: 5 /* (task ST2) a cut face hung at its edge */, aside: .27 /* (task SB3, AP1-24) where he would stand on the Warden's pale robe the lens stands further to one side, until he is this far off it (tangent); its height and aim stay */ },
    him: { pos: [1.4, 1.0, 7.4] as V3, look: [.6, 6.6, 17.5] as V3 },
    faces: { pos: [3.15, 1.4, 6.9] as V3, look: [2.3, 1.3, 4.4] as V3, clear: 0 /* (task ST2) (they are the picture) */ },
    joke: { zip: [.2, 1.1, 3.1] as V3, pair: .85 },
    either: { zip: [-.75, 1.05, -1.7] as V3, toWarden: true },
    // (task ST2) was zip [-1.6, 1.45, -3.4], toWarden: Zip and Mira were two tufts of hair at its foot. Now from further back and tilted (`crown`), all three whole: the small two in her dome, and him over them
    wide: { over: [-1.3, 1.1, -4] as V3, crown: .8, lens: 60, push: .04, clear: 3.9 },
    /** (task ST2) the words are taken: from his side, the two in her dome and the street behind them, their words lifting off (it was `faces`, a fixed place without Zip or Mira in it) */
    take: { face: [.2, 1.5, 4.3] as V3, aim: [.4, 1.12, 0] as V3, lens: 38, push: .05, clear: 4.3, things: 5.6 /* (task ST2) a child stood before him */ },
    mira: { mira: [.15, 1.35, 1.7] as V3, at: [0, 1.32, 0] as V3 },
    goes: { zip: [.35, .7, -2.4] as V3, toWarden: true },
    /** (round 2) the reverse on her decision: over Zip's shoulder to her face; held while she steps out, the empty place in frame */
    /** (task AN5 r2) was rev [.3, 1.4, -.7], the game's lens: that put the lens between them, half a metre from her face (her face
     *  cropped, her sleeve across a third of the frame). Now from behind Zip (`back` away from her), to the Warden's side of
     *  him, a longer lens (`lens`: vertical degrees, the game's own back after the scene): his head soft at the frame's edge,
     *  her head and shoulders with air above, her reach in frame, and when she steps out her place left empty in the frame */
    reverse: { rev: [1.2, 1.35, 1.2] as V3, at: [0, 1.36, 0] as V3, lens: 26 },
    after: { zip: [2.1, 1.25, 2.7] as V3, at: [0, .6, 0] as V3 },
    /** (task MR1, AV4 W05, W12: her line was seen from behind Zip, cut away from half-way, her hand upright by her face, then a held
     *  picture of the place she had left) her line and the look after it, one shot: the lens before her, a little to Zip's side of
     *  the way she faces (`own`: toward Zip's side, up, toward the Warden, m from her), at her chest's height and a little under her
     *  eyes; from the crown to under the hand she holds low. `push` m/s nearer all through it */
    // (task MF2) she stands between them now, so the lens comes round nearly before her: her face as he sees it, and Zip small behind her, kept in the
    // picture (`beside`: the look this far, m, to Zip's side of her). Was own [1.25, 1.2, 1.5], at [.09, 1.23, 0]
    own: { own: [.62, 1.22, 1.9] as V3, at: [0, 1.27, 0] as V3, beside: .2 /* (R6) */, lens: 30, push: .03, things: 4.6 /* (task ST2) */ },   // (task MF2)
    /** (task MF2, D1222-46) she steps between them and stands: low, before the two of them, from the paving under her feet to over their heads (`face`, `aim`: m from
     *  Zip: to Mira's side, up, toward the Warden) */
    between: { face: [-.35, .5, 4.7] as V3, aim: [.36, .92, 0] as V3, lens: 34, push: .05, clear: 3.6, things: 6 /* (task ST2) */ },   // (task MF2)
    /** (task MF2) her look back at him, from where he stands: her face over her shoulder, the Warden over her (`pov`: m from his eyes' place toward her, up, aside; `at` m up on her) */
    // (task MF2, R21) from Zip's other side of the line to her: she looks to the left of the picture and he, in `seen`, to the right, so the look is answered; his open hand is over her on the right
    // (task ST2) from behind Zip and to his far side (`over`: to Mira's side, up, toward the Warden, m from him): her face turned back to him, from the waist up, he at the edge of the picture and the Warden
    // whole over her (`crown`: how high in the picture the top of his hood stands). It was so near that she was a head at the foot of the picture and he half out of it
    back: { over: [-1.6, .6, -1.0] as V3, crown: .8, lens: 58, push: .03, clear: 2.8 },   // (task MF2, R9, R21)
    /** (task MR1, W13) his face once it has been said to him: near, a little off the Warden's line, on Mira's side (as `seen`) */
    stung: { turn: .76, dist: 1.6, up: 1.28, eye: 1.36, lens: 24, push: .03 },
    /** (task MR1, W07) she goes: from behind where she stood (`behind`: away from Zip's side, up, back, m), fixed: she walks away into
     *  the picture, he over her; looking `ahead` [m, height] along her way */
    // (task MF2, R24, R28) further back, lower and wider: all of him from the mask down, she small before him, and Zip whole on a wide screen too (was behind [.75, 1.25, 2.5], ahead [9, 2.9], lens 46)
    // (task ST2) further back and lower, and tilted to him: she is whole from her first step to her last. `clear`: nobody else between the lens and them (m)
    walk: { behind: [.75, 1.0, 4.3] as V3, ahead: [9, 4.25] as [number, number], crown: .8, lens: 60, clear: 4.6 },   // (task MF2)
    /** (task MR1, W07) his face as the light takes her: near, from under it, since he bows (`face`: to the side, up, out, m; `at` m up) */
    loss: { ...AFTERMATH.reach.shot, clear: 2.4, things: 4 }, old: { lens: AFTERMATH.old.fov }, leaves: { lens: AFTERMATH.exits[AFTERMATH.exit].lens.fov, clear: 3.2 } /* (task ST2) */,   // (task AF1)
    /** (task ZF1) a cut to Zip's face, three-quarter, as he sees her give her words away (task MR1: after her line and her
     *  look, not across them). The lens stands `turn` of the way from her toward the
     *  Warden round him (0: from her side, 1: from the Warden's), so his face is seen turned to her; `dist` m out from
     *  him, the lens `up` m above his feet looking at `eye` m (his eyes), `lens` vertical degrees (head and shoulders) */
    // (task MF2, R6) she stands nearer the line between them now, and her head filled a third of this picture: the lens is on the Warden's other side of him (was turn .6, dist 1.65, up 1.42, eye 1.38)
    // (R22) nearer his front: the Gate's bells and their sign stand beside him, not on his hair (and the writing is not drawn here: first-run.ts)
    seen: { face: [-.3, 1.42, 1.65] as V3, aim: [0, 1.38, 0] as V3, lens: 24, clear: 3, things: 4 /* (task ST2) a bird flew at his eye, and a red dress stood out round his neck */ },   // (task MF2)   // (dist: past 1.45 m the game no longer dithers him out as a lens too near)
  },
  /** the scene, step by step: `at` (s from the interruption), what happens, the shot that starts there, a line */
  steps: [
    { at: 0, id: 'stop', shot: null },                   // the making stops half-formed; everything holds; the sound drops away
    { at: 1.4, id: 'come', shot: 'low' },               // low, behind the crowd, looking up at him: he is there, still
    { at: 5.2, id: 'ask', shot: 'him', line: ['warden', 'ask'], sec: 2.4 },
    { at: 8.6, id: 'hush', shot: 'faces' },              // nobody can answer: they go still one by one and look down
    { at: 12.2, id: 'offer', shot: 'low', line: ['warden', 'offer'], sec: 5.2 },
    // (task MR1, AV4 W02, W09) from here the times are the least: a step that cuts waits for the line before it to have been said, and
    // that line is gone (`clear` s) before the cut, so no line is carried into the next picture
    { at: 18.2, id: 'joke', shot: 'joke', line: ['zip_joke', 'start'], sec: 2.6 },
    { at: 22.4, id: 'either', shot: 'either', line: ['warden', 'either'], sec: 2.4 },
    { at: 25.2, id: 'stung', shot: 'stung' },            // (task MR1) his face, near, once it has been said (was 1.2 s in, under the line)
    { at: 27.0, id: 'dome', shot: 'wide' },              // Mira makes her dome over the two of them
    { at: 28.2, id: 'take', shot: 'take' /* (task ST2) */ },             // the words lift off them as pale glyphs; their faces ease and empty
    { at: 33.0, id: 'drain', shot: 'wide' },             // colour leaves; the thing she was making goes white; Zip's speech goes (not his words)
    { at: 36.8, id: 'refuse', shot: 'mira', line: ['mira_trade', 'start'], sec: 2.4 },
    // (task MR1) her line whole in one shot: her hand sets out, lands on `mine`, stays; it lands, and then she looks at him
    { at: 39.6, id: 'between', shot: 'between' },        // (task MF2, D1222-46) she steps in front of Zip and stands there; the times after it are 2.3 s later than MR1's
    { at: 41.7, id: 'give' },                            // (the hand is on its way before the cut, so it does not cross her face in the near shot) (task MF2)
    { at: 42.1, id: 'own', shot: 'own' },                // (task MF2)
    { at: 42.45, id: 'mine', line: ['mira_trade', 'give'], sec: 2.8 },   // (task MF2)
    { at: 45.9, id: 'look', shot: 'back' },              // to Zip, over her shoulder: held (task MF2: seen from where he stands)
    { at: 48.3, id: 'seen', shot: 'seen' },              // his face: he sees what she has done (task MF2)
    { at: 50.0, id: 'fall', shot: 'walk' },              // the dome falls; she walks out toward him; the voices go home (task MF2)
    { at: 53.6, id: 'gone' },                            // she is gone in his light, seen going (task MF2)
    { at: 55.8, id: 'loss', shot: 'loss' },              // his face as it takes her: his eyes shut (task MF2)
    { at: AFTERMATH.steps.old, id: 'old', shot: 'old' }, { at: AFTERMATH.steps.leaves, id: 'after', shot: 'leaves' },            // the court is quiet; the sound comes back thinly (task MF2)   // (task AF1)
    { at: AFTERMATH.steps.free, id: 'free', shot: null },                // the player again, part 3 of the play (task MF2)   // (task AF1)
  ] as { at: number; id: string; shot?: string | null; line?: [string, string]; sec?: number; /** (task MR1) waits for the line before it, without a cut */ wait?: boolean }[],
  /** (task MR1) a line is taken down this long (s) before the cut that follows it (it dries where it was read) */
  clear: 1.05,
  /** (task MR1) the faces of the street's people while he is there (not only the court's own): a feeling, or one of their own by who they are; `down`: she cannot
   *  look at him, her head stays bowed (the baker's smile is partly paint: a grave feeling alone leaves some of it) */
  // (task MF2, D1222-42: her smile is painted in, and pulled down hard enough to hide it her mouth's corners tore open) the baker's hand goes to her mouth and stays there
  crowd: { feel: 'graveSee', of: { baker: { feel: 'graveHer', motion: 'hush' } } as Record<string, { feel: string; down?: boolean; motion?: 'hush' }> },   // (task MF2)
  /** the court's sound afterwards: how quiet (0 … 1) at first and after `secs` */
  after: { quiet: .55, later: .3, secs: 90 },
};
