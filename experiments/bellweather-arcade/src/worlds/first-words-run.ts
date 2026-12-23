// Data only (task SC2): the first level's run from the first word to the Gate (src/first-run.ts). Where things stand, when
// the Warden comes, the scene's steps and shots, and the end. Positions are world metres on the city level's court; the
// court's south side looks out over the lake, where he stands.

type V3 = [number, number, number];

/** (task TS3) a right word said before anyone has lent it to him is heard. It still falls as letters (he has lost his words); what the place
 *  has of it answers: the one who can lend it does so now, from wherever they are. `at`: where he tries it (`shell`: anywhere in the
 *  closed shell; else by that open problem, within `near` m), `kinds` what the word does there (the play's kinds, city/play.ts kindOf) or
 *  `words` themselves; `from`: who answers, the first who has not spoken yet (ids of PLAY_SOURCES and of `again`); none: only the
 *  shell answers. `after` s from the letters' landing to the answer; `read` s more once Mira's page has given him its word */
export const EARLY = {   // (task TS3)
  near: 5, after: { shell: 1.3, read: 1.3, way: .5 }, gap: 6, hold: 11,   // (task TS3) `gap`: s before another try is answered; `hold`: s the view stays the player's own meanwhile
  /** (task TS4, TS2-D4) the word he reached for comes true once it has been lent: `after` s from the lending at the least, and her line said; its fallen letters
   *  loosen upward `rise` s before it stands. Only where it would do what he meant (`ahead` m before him within `near` m of the place), and not when he
   *  has said something else or `last` s have gone */
  owed: { after: 2.2, rise: .55, ahead: 2, near: 2.2, last: 16 },   // (task TS4)
  /** (task TS4) people keep out of the thin place's air while he is shut in: `r` m round a point `into` m inside it */
  room: { into: 1.6, r: 2.8, /** and for so long after it has lifted (s) */ after: 9, /** and how long he stands by one who could lend him a word before the unread page comes to him (s) */ wait: .8 },   // (task TS4)
  asks: [   // (task TS3)
    { at: 'shell', kinds: ['rings'], words: [], from: ['gardener', 'gardener-2', 'gardener-3', 'gardener-4'] },   // (task TS3)
    { at: 'shell', kinds: ['flies', 'floats'], words: [], from: [] },   // (task TS3) (many wings, a thing that rises: right too; the bird on its perch by the thin place lends its own word once the page is his)
    { at: 'dark', kinds: ['lights'], words: [], from: ['star-bud'] },   // (task TS3)
    { at: 'dark', kinds: ['rings'], words: [], from: ['chime'] },   // (task TS3)
    { at: 'door', kinds: ['rings'], words: [], from: ['chime'] },   // (task TS3)
    { at: 'door', kinds: [], words: ['tiny', 'small', 'little'], from: ['tiny-seed'] },   // (task TS3)
    { at: 'door', kinds: ['flies'], words: [], from: ['bird-perch'] },   // (task TS3)
  ] as { at: 'shell' | 'dark' | 'door'; kinds: string[]; words: string[]; from: string[] }[],   // (task TS3)
  /** the gardener, when what she lent has slipped away and he reaches for it again */   // (task TS3)
  again: [   // (task TS3)
    { id: 'gardener-2', line: 'That bell woke me every day of my life. I used to swear at it.' },   // (task TS3)
    { id: 'gardener-3', line: 'I keep stopping to listen for the bell. Isn’t that silly.' },   // (task TS3)
    { id: 'gardener-4', line: 'Somebody should ring that bell.' },   // (task TS3)
  ],   // (task TS3)
};   // (task TS3)

export const FIRST_RUN = {
  /** (task PL4) the camera while his ring is open: how far behind him (m), to his side, how high; its look: how far toward what
   *  the ring is about (0 … 1), how high */
  /** (task PS1) the wide as the seal gives: `back` m behind him and `right` of the line to the way on (`to`: x, z), `up` m; looking `ahead` m past him, `aim` to the right, `lookUp` high; it drifts in `drift` m over `secs` s and is left when he has gone `leave` m */
  opened: { to: [2.5, -54] as [number, number], back: 4.2, right: 1.5, up: 1.75, ahead: 4, aim: .2, lookUp: 1.7, drift: .7, secs: 5, leave: 1.1 },
  lean: { back: 2.8, side: 2.6, up: 2.3, toward: .06, lookUp: 1.45, /* (task PS1: he stands mid-frame, what follows his last word has the right of it; was up 2.1, toward .3, lookUp 1.55) */ west: 1, walk: .6, still: .7,
    /** (task PS1, AV4 S01) at the seal the lens stands straight behind him down the way, so the door, the disc and the sleeper are all in the picture from where each is spoken to; from his side it looked past the door, or through it */
    seal: { back: 4, up: 2.35, toward: .1, lookUp: 1.6 } },
  /** the hand-over: Zip at the court pool, facing into the court; the say line opens `line` s after the start */
  start: { zip: [-1.2, 5.6] as [number, number], yaw: -.35 /* (21 Dec, from FL2's four trials) the wall of water in the right third of the first view, the great tree's crown top left */, line: 1.2,
    /** (task HT1, AV4-F09) after the film: the film's last lens goes round him into the player's view in one move of `arrive` s; his first line waits until it has settled */
    arrive: 3.4 /* (task CM2, AV5 P 81: 2.6, a sweep past the people) */, settled: .25, /* m the lens rises on the way, over the heads round him */ over: .9 /* (task CM2: .6) */ },
  /** far over the lake during the morning: a pale still figure (from `after` s), small, where (m) and how much of him */
  far: { after: 50, at: [14, -4, 120] as V3, show: .55 },
  /** he comes when Mira's page has been caught and the player starts the next making, or at `latest` s */
  come: { earliest: 90, latest: 270, typed: 1 },   // (21 Dec) never before `earliest` s of play: time to enjoy the power first
  /** where he stands for the scene: his feet (he is WARDEN_COURT.height tall) out over the lake, facing the court */
  stage: { warden: [.6, -3.2, 17.5] as V3,
    /** Zip's mark if he is not already in the court's middle (`box`: x0, x1, z0, z1), facing him */
    zip: [.2, 6.4] as [number, number], box: [-2.6, 2.6, 2.6, 8.6] as [number, number, number, number],
    /** Mira beside Zip: to his side (m), a little toward him */
    mira: [1.05, .35] as [number, number],
    /** (task MF2) where she stands once she has stepped between them (as `mira`: to her side of him, toward the Warden, m) and how long the steps take (s) */
    between: { at: [.35, 1.15] as [number, number], secs: 1.15 },   // (task MF2, R6: .6 left a clear gap beside him; nearer the line between them, she is before his near shoulder)
    /** (task MF2, R1) how near the lake he may stand as the scene is staged (z): past it he is set back this far across the cut, so her step and her walk have ground */
    near: 6.9,
    /** (task MF2, R1, R2) her walk out: how far (m) at most, the paving's end (z), her pace (m/s) and how long she takes to set off and to stop (s) */
    walk: { far: 3.2, rim: 9.15, pace: 1, ease: .3 },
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
    low: { pos: [-.7, .62, 1.3] as V3, look: [.5, 7.0, 17.5] as V3 },
    him: { pos: [1.4, 1.0, 7.4] as V3, look: [.6, 6.6, 17.5] as V3 },
    faces: { pos: [3.15, 1.4, 6.9] as V3, look: [2.3, 1.3, 4.4] as V3 },
    joke: { zip: [.2, 1.1, 3.1] as V3, pair: .85 },
    either: { zip: [-.75, 1.05, -1.7] as V3, toWarden: true },
    wide: { zip: [-1.6, 1.45, -3.4] as V3, toWarden: true },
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
    own: { own: [.62, 1.22, 1.9] as V3, at: [0, 1.27, 0] as V3, beside: .2 /* (R6) */, lens: 30, push: .03 },   // (task MF2)
    /** (task MF2, D1222-46) she steps between them and stands: low, before the two of them, from the paving under her feet to over their heads (`face`, `aim`: m from
     *  Zip: to Mira's side, up, toward the Warden) */
    between: { face: [-.35, .5, 4.7] as V3, aim: [.36, .92, 0] as V3, lens: 34, push: .05 },   // (task MF2)
    /** (task MF2) her look back at him, from where he stands: her face over her shoulder, the Warden over her (`pov`: m from his eyes' place toward her, up, aside; `at` m up on her) */
    back: { pov: [0, 1.4, .49] as V3, at: [.11, 1.54, 0] as V3, lens: 33, push: .03 },   // (task MF2, R9: her face to one side, his open hand over her on the other, nothing between)
    /** (task MR1, W13) his face once it has been said to him: near, a little off the Warden's line, on Mira's side (as `seen`) */
    stung: { turn: .76, dist: 1.6, up: 1.28, eye: 1.36, lens: 24, push: .03 },
    /** (task MR1, W07) she goes: from behind where she stood (`behind`: away from Zip's side, up, back, m), fixed: she walks away into
     *  the picture, he over her; looking `ahead` [m, height] along her way */
    walk: { behind: [.75, 1.25, 2.5] as V3, ahead: [9, 2.9] as [number, number], lens: 46 },
    /** (task MR1, W07) his face as the light takes her: near, from under it, since he bows (`face`: to the side, up, out, m; `at` m up) */
    loss: { face: [.38, 1.05, 1.6] as V3, at: [0, 1.31, 0] as V3, lens: 23, push: .04 },
    /** (task ZF1) a cut to Zip's face, three-quarter, as he sees her give her words away (task MR1: after her line and her
     *  look, not across them). The lens stands `turn` of the way from her toward the
     *  Warden round him (0: from her side, 1: from the Warden's), so his face is seen turned to her; `dist` m out from
     *  him, the lens `up` m above his feet looking at `eye` m (his eyes), `lens` vertical degrees (head and shoulders) */
    // (task MF2, R6) she stands nearer the line between them now, and her head filled a third of this picture: the lens is on the Warden's other side of him (was turn .6, dist 1.65, up 1.42, eye 1.38)
    seen: { face: [-.75, 1.42, 1.5] as V3, aim: [0, 1.38, 0] as V3, lens: 24 },   // (task MF2)   // (dist: past 1.45 m the game no longer dithers him out as a lens too near)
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
    { at: 28.2, id: 'take', shot: 'faces' },             // the words lift off them as pale glyphs; their faces ease and empty
    { at: 33.0, id: 'drain', shot: 'wide' },             // colour leaves; the thing she was making goes white; Zip's words go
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
    { at: 58.6, id: 'after', shot: 'after' },            // the court is quiet; the sound comes back thinly (task MF2)
    { at: 62.6, id: 'free', shot: null },                // the player again, part 3 of the play (task MF2)
  ] as { at: number; id: string; shot?: string | null; line?: [string, string]; sec?: number; /** (task MR1) waits for the line before it, without a cut */ wait?: boolean }[],
  /** (task MR1) a line is taken down this long (s) before the cut that follows it (it dries where it was read) */
  clear: 1.05,
  /** (task MR1) the faces of the street's people while he is there (not only the court's own): a feeling, or one of their own by who they are; `down`: she cannot
   *  look at him, her head stays bowed (the baker's smile is partly paint: a grave feeling alone leaves some of it) */
  // (task MF2, D1222-42: her smile is painted in, and pulled down hard enough to hide it her mouth's corners tore open) the baker's hand goes to her mouth and stays there
  crowd: { feel: 'graveSee', of: { baker: { feel: 'graveHer', motion: 'hush' } } as Record<string, { feel: string; down?: boolean; motion?: 'hush' }> },   // (task MF2)
  /** the court's sound afterwards: how quiet (0 … 1) at first and after `secs` */
  after: { quiet: .55, later: .3, secs: 90 },
  /** the end: the Gate at Blossom (after the third open problem is crossed: `wait` s), the walk, the lab over a dark screen */
  /** (task PL4) after the seal opens: the veil comes when he walks onto the way on (`onto`: z), or `wait` s later */
  end: { wait: 9, onto: -55.2, white: .9, near: 3.6, ask: 14, dark: 2.2,
    lab: [['Gus', 'He\'s still learning. Once training ends, that stops.'], ['Pim', 'Don\'t tell him.']] as [string, string][], each: 3.4 },   // (task RP1)
  /** (task GT1, AV4-G01, G03) the crossing to the Gate, the arrival and the last picture: one sequence, the player held in it. Seconds and metres.
   *  `cross`: he walks on over the way into the light (`to`: x, z), the lens after him (`glide` s from the player's own view), and the white comes
   *  up over `white` s, `at` s in. `walk`: on the isle he comes up the path from `from` to `to` (x, z) at `speed` m/s (`pace`: the walking clip's
   *  rate for a metre a second). `light`: the white goes down over `down` s, `at` s after he is there. The shots start at `at` s: `pos` is from
   *  him (`by: 'zip'`) or in the world, `end` the same at the shot's end, `look` in the world or from him; `lens` vertical degrees. `ask`: when
   *  the Gate speaks; after the near shot of his answer the lens goes back (over `out` s) to the wide of the two, held until `dark` s after the answer began */ // (task GT1)
  gate: {   // (task GT1)
    cross: { to: [2.5, -63] as [number, number], speed: 1.35, glide: 1.6, at: .9, white: 1.5, back: 2.3, side: .6, up: 1.4, lookUp: 1.75, lens: 46 },   // (task GT1)
    walk: { from: [-.3, 57.2] as [number, number], to: [-.3, 49.7] as [number, number], speed: 1.25, pace: .8 },   // (task GT1)
    light: { at: .2, down: 2.6 }, ask: 7.2, out: 2.2, dark: 7.4,   // (task GT1)
    shots: [   // (task GT1)
      { id: 'behind', at: 0, by: 'zip', pos: [1.0, .7, 3.4] as V3, end: [.75, 1.25, 2.6] as V3, look: [0, 2.0, 46] as V3, lookEnd: [0, 2.3, 46] as V3, lens: 46, secs: 3.4 },   // (task GT1)
      { id: 'face', at: 3.4, by: 'zip', pos: [-.95, 1.2, -2.5] as V3, end: [-.7, 1.28, -1.9] as V3, lookZip: [.12, 1.3, 0] as V3, lens: 32, secs: 2.9 },   // (task GT1)
      { id: 'two', at: 6.3, by: 'zip', pos: [1.25, .95, 2.5] as V3, end: [1.05, 1.05, 2.1] as V3, look: [.1, 2.15, 46.3] as V3, lens: 48, secs: 5 },   // (task GT1)
    ] as { id: string; at: number; by: 'zip' | 'world'; pos: V3; end: V3; look?: V3; lookEnd?: V3; lookZip?: V3; lens: number; secs: number }[],   // (task GT1)
    wide: { pos: [0, 1.7, 55.2] as V3, end: [0, 1.85, 55.8] as V3, look: [0, 1.9, 46] as V3, lens: 36, secs: 6 },   // (task GT1)
    /** the last picture, after the lab: he has gone through the Gate and goes on; the lens rises behind him in its arch; then the game's name */ // (task GT1)
    last: { up: .9, from: [0, 46.4] as [number, number], to: [0, 43.7] as [number, number], speed: .75, pos: [.75, .85, 50.6] as V3, end: [.3, 1.35, 51.4] as V3, look: [0, 1.75, 43] as V3, lookEnd: [0, 1.95, 43] as V3, lens: 40, secs: 14,   // (task GT1)
      name: ['Bellweather', 'The First Words'] as [string, string], nameAt: 4.2, nameIn: 1.8 },   // (task GT1)
  },   // (task GT1)
  /** (task WO1) his speech comes back as the seal opens, and the first thing he says aloud afterwards is felt. `back` s after
   *  the seal gives, his voice and all his words return (his patterns and ring wake; his face: `wonder`, then his own after
   *  `settle` s); the place holds its breath (the court's quiet goes to `hush` over `hushIn` s) and stays so until the first
   *  thing he says aloud: his own line, or, if he says nothing first, his answer to the Gate. Then, `beat` s after the hush is
   *  complete, the lens comes near his face for `face` s, `wonder` at his own voice and `delight` `delight` s in, back to his
   *  own face at `rest`; the world's sound returns with his voice over `release` s; at the Gate the dark waits `breathe` s
   *  longer after his answer. No card, no count, nothing that explains it. */
  aloud: { back: 1.2, settle: 2.6, hush: .82, hushIn: 2.2, beat: .6, face: 3.0, delight: 1.0, rest: 3.6, release: 2.8, breathe: 2.2,
    /** (task CS2) after his first word and the near shot, the white waits this long at least unless he walks on: the wide with what he said in it (b13: 1 s) */
    linger: 4,
    /** (task CS2) the near shot on his face (first-run.ts chooseNear): the lens `dist` m out, `up` m above his feet, `lens`
     *  vertical degrees; his body turned `turn` rad off the lens (a three-quarter); his face `third` of the frame's width off
     *  its middle and the frame's middle `high` of its height below his eyes (eyes on the upper third); `turnCost` per rad he
     *  must turn against a lens's clear view; `eye` m if his form has not said; `back` m behind him kept as empty as can be; `light` the mark against a face turned right away from the sun. At the Gate (behind him) `gateDist`, `gateLens`,
     *  and the lens `gateOff` rad off the line from the Gate through him. `pulse`: the ring's pulse in the shot (WO1's was 1) */
    near: { dist: 1.9, up: 1.32, lens: 30, turn: .62, third: .15, high: .14, turnCost: .9, eye: 1.38, back: 3.4, light: 1, gateDist: 2.3, gateLens: 34, gateOff: [.3, .45], pulse: .35, /** (task CM2) what a lens is worth that has him and what he has just said in one picture, in the marks of the choice */ both: 1.8 },
    /** (task CS2) a player who says nothing once his voice is back: the white waits `silent` s after the seal gives (not
     *  F.end.wait), and at `stir` s after his voice returns it stirs in him: a pulse through the ring (`stirPulse`), wonder */
    silent: 26, stir: [6, 12.5, 19], stirPulse: .6,
    /** (task CS2) in that silence, from just before the first stir, once he has stood `still` s: his face from the clearest side,
     *  `dist` m off at `lens` degrees, closing to `push` of that by the white (a step leaves it); none is taken when the clearest
     *  side has more than `maxHits` marks against it */
    drift: { dist: 2.7, lens: 32, still: 2.5, push: .7, maxHits: 6 } },
};
