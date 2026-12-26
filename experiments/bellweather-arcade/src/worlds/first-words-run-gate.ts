// Data only (split from first-words-run.ts by task SP1; first owner: GT2): the crossing to the Gate, the arrival, the lab's two lines, the last picture.
type V3 = [number, number, number];

/** (task SP1) joined into FIRST_RUN in first-words-run.ts */
export const RUN_GATE = {
  /** the end: the Gate at Blossom (after the third open problem is crossed: `wait` s), the walk, the lab over a dark screen */
  /** (task PL4) after the seal opens: the veil comes when he walks onto the way on (`onto`: z), or `wait` s later */
  end: { white: .9, near: 3.6, ask: 14, dark: 2.2,
    lab: [['Gus', 'He\'s still learning. Once training ends, that stops.'], ['Pim', 'Don\'t tell him.']] as [string, string][], each: 3.4 },   // (task RP1)
  /** (task GT1, AV4-G01, G03) the crossing to the Gate, the arrival and the last picture: one sequence, the player held in it. Seconds and metres.
   *  `cross`: he walks on over the way into the light (`to`: x, z), the lens after him (`glide` s from the player's own view), and the white comes
   *  up over `white` s, `at` s in. `walk`: on the isle he comes up the path from `from` to `to` (x, z) at `speed` m/s (`pace`: the walking clip's
   *  rate for a metre a second). `light`: the white goes down over `down` s, `at` s after he is there. The shots start at `at` s: `pos` is from
   *  him (`by: 'zip'`) or in the world, `end` the same at the shot's end, `look` in the world or from him; `lens` vertical degrees. `ask`: when
   *  the Gate speaks; after the near shot of his answer the lens goes back (over `out` s) to the wide of the two, held until `dark` s after the answer began */ // (task GT1)
  gate: {   // (task GT1)
    cross: { to: [2.5, -63] as [number, number], speed: 1.35, glide: 1.6, at: .9, white: 1.5, back: 2.3, side: .6, up: 1.4, lookUp: 1.75, lens: 46 },   // (task GT1)
    walk: { from: [-.3, 57.2] as [number, number], to: [-.3, 50.3] as [number, number], speed: 1.02, pace: .8 },   // (task GT1)
    /** (task ST4) put away while the Gate has the picture (by name): seen from the isle, the blossoms hanging off the court's rim stood in a row of balls under the arch, a second small arch behind it */
    quiet: ['oa-court-lip', 'oa-court-lip-blooms', 'garden-arch', 'garden-arch-leaf', 'garden-ridges'] as string[],
    light: { at: .2, down: 2.2 }, ask: 11.1, out: 2.2, dark: 13.6,   // (task GT1)
    shots: [   // (task GT1)
      { id: 'behind', at: 0, by: 'zip', pos: [1.0, .7, 3.4] as V3, end: [.75, 1.25, 2.6] as V3, look: [0, 2.0, 46] as V3, lookEnd: [0, 2.3, 46] as V3, lens: 46, secs: 3.6 },   // (task GT1)
      /* (task GT2) near, at its own height: asleep in the stone, and its eyes open */
      { id: 'wake', at: 3.6, by: 'world', pos: [.62, 2.75, 50.0] as V3, end: [.42, 2.86, 49.55] as V3, look: [0, 3.22, 46.4] as V3, lookEnd: [0, 3.2, 46.4] as V3, lens: 40, secs: 4 },
      { id: 'face', at: 7.6, by: 'zip', pos: [-.95, 1.2, -2.5] as V3, end: [-.7, 1.28, -1.9] as V3, lookZip: [.12, 1.3, 0] as V3, lens: 32, secs: 2.3 },   // (task GT1)
      { id: 'two', at: 9.9, by: 'zip', pos: [.4, .95, 2.5] as V3, end: [.35, 1.05, 2.1] as V3, /* (task ST4, OR1's wish: x was 1.25 to 1.05; the town's great tree stood dead centre under the face) */ look: [.1, 2.4, 46.3] as V3, lens: 48, secs: 5 },   // (task GT1)
    ] as { id: string; at: number; by: 'zip' | 'world'; pos: V3; end: V3; look?: V3; lookEnd?: V3; lookZip?: V3; lens: number; secs: number }[],   // (task GT1)
    /** (task ST4) his answer, from the Gate's side: his face, the wave behind him; metres from him */
    says: { pos: [-.92, 1.22, -2.35] as V3, end: [-.8, 1.28, -2.05] as V3, look: [.16, 1.3, 0] as V3, lookEnd: [.14, 1.32, 0] as V3, lens: 34, secs: 2.5 },
    /** (task GT2) over his shoulder, the Gate alone with an answer it has nothing written for (acted: worlds/first-words-gate-face.ts `answered`) */
    /* (task ST4) from the other side and further back: he stands whole before the water, and what he says does not lie over its mouth (was [1, 1.3, 1.85], look [-.15, 2.95], lens 37) */
    reply: { pos: [-1.15, 1.2, 2.6] as V3, end: [-1.05, 1.24, 2.4] as V3, look: [.75, 2.45, 46.5] as V3, lookEnd: [.75, 2.5, 46.5] as V3, lens: 40, secs: 6.6 },
    wide: { pos: [0, 1.7, 55.2] as V3, end: [0, 1.85, 55.8] as V3, look: [0, 2.3, 46] as V3, lens: 36, secs: 6, speed: 1.0 },   // (task GT1)
    /** the last picture, after the lab: he has gone through the Gate and goes on; the lens rises behind him in its arch; then the game's name */ // (task GT1)
    last: { up: .9, from: [0, 46.4] as [number, number], to: [0, 43.7] as [number, number], speed: .75, pos: [.1, 2.25, 51.7] as V3, end: [.1, 1.75, 55.6] as V3, look: [0, 3.3, 46] as V3, /* (task ST4, OR1's wish: from [.85, 1.85], [.3, 1.75], look 2.9: sky over the roof, the great tree off the middle) */ lookEnd: [0, 2.0, 46] as V3, lens: 40, secs: 14,   // (task GT1)
      name: ['Bellweather', 'The First Words'] as [string, string], nameAt: 5.4, nameIn: 1.8,
      /** (task ST4) the name stands alone `stands` s, then the credits, one at a time in its place, `each` s; any key or touch ends them; then white, and the court is his in the evening he rode home in */
      stands: 6.2, each: 4.6, fade: .7, home: { at: [-1.1, .9] as [number, number], yaw: Math.PI /* (task ST4, W1226-ST4-13) his face to the court and its people, the lens behind him by the gate: the other way round they stood between it and him; and to this side, clear of the bells that hang there */, white: 1.1, down: 2.4 },
      credits: ['Made by Desmic and one very patient AI. No robots were harmed. A few were rebooted.', 'Desmic, creator', 'Claude and GPT, the agents who made this possible'],
      thanks: 'Movement: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu<br>Water after boona13, threejs-grass-water-shaders (MIT)<br>Nature and movement: Quaternius' },   // (task GT1)
  },   // (task GT1)
};
