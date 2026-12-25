// Data only (split from first-words-run.ts by task SP1; first owner: LW1): the wide as the seal gives, his voice back, and when he goes on to the Gate.

/** (task SP1) joined into FIRST_RUN in first-words-run.ts */
export const RUN_RETURN = {
  /** (task PS1) the wide as the seal gives: `back` m behind him and `right` of the line to the way on (`to`: x, z), `up` m; looking `ahead` m past him, `aim` to the right, `lookUp` high; it drifts in `drift` m over `secs` s and is left when he has gone `leave` m */
  opened: { to: [2.5, -54] as [number, number], /* (task ST4) from his left, looking past him to the wall of water: straight on (right 1.5, aim .2) what stood behind the opened seal was the brown hall */ back: 4.2, right: -.6, up: 1.75, ahead: 4, aim: 4.2, lookUp: 1.7, drift: .7, secs: 5, leave: 1.1 },
  /** the end: the Gate at Blossom (after the third open problem is crossed: `wait` s), the walk, the lab over a dark screen */
  /** (task PL4) after the seal opens: the veil comes when he walks onto the way on (`onto`: z), or `wait` s later */
  end: { wait: 9, onto: -55.2 },
  /** (task WO1) his speech comes back as the seal opens, and the first thing he says aloud afterwards is felt. `back` s after
   *  the seal gives, his voice and all his words return (his patterns and ring wake; his face: `wonder`, then his own after
   *  `settle` s); the place holds its breath (the court's quiet goes to `hush` over `hushIn` s) and stays so until the first
   *  thing he says aloud: his own line, or, if he says nothing first, his answer to the Gate. Then, `beat` s after the hush is
   *  complete, the lens comes near his face for `face` s, `wonder` at his own voice and `delight` `delight` s in, back to his
   *  own face at `rest`; the world's sound returns with his voice over `release` s; at the Gate the dark waits `breathe` s
   *  longer after his answer. No card, no count, nothing that explains it. */
  aloud: { back: .5 /* (task ST4: was 1.2) */, /** (task ST4) he pressed for his line while the seal was still giving, at most this long ago (s): it opens as his voice comes back */ asked: 8, settle: 2.6, hush: .82, hushIn: 2.2, beat: .6, face: 3.0, delight: 1.0, rest: 3.6, release: 2.8, breathe: 2.2,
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
