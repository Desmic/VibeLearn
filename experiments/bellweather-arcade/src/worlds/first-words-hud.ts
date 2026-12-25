import type { AirFace, AirSpec } from '../kit/air-letters';

// The in-world interface's data (task P1-H1, behind `?hud=world`; docs/IN-WORLD-INTERFACE.md). Speech is lettering in the
// air beside the speaker in their own colour of light: teal is live speech (WORLD-BIBLE §1), each lead tinted within it.
// Three treatments (`&say=a|b|c`) for Desmic to choose from; faces, sizes, timings and tints are all here.

/** the faces tried (open licence, @fontsource, subset to the characters the game uses: public/fonts/README.md) */
export const HUD_FACES: Record<string, AirFace> = {
  alegreya: { family: 'Alegreya', url: '/fonts/alegreya-latin-700.woff2', weight: 700 },
  kalam: { family: 'Kalam', url: '/fonts/kalam-latin-700.woff2', weight: 700 },
  brush: { family: 'Caveat Brush', url: '/fonts/caveat-brush-latin-400.woff2', weight: 400 },
  fraunces: { family: 'Fraunces', url: '/fonts/fraunces-latin-600.woff2', weight: 600 },
};

/** (task P1-H2b) the time a reader needs for a line: `base` s plus `perWord` s a word (about 200 words a minute, slower than
 *  silent reading because the eye is also on the game). A painted line arrives within a third of that (never later than
 *  `arriveMax` s), then stays fully drawn at least that long and until its voice has ended; the speaker after it waits. `cap`: no
 *  line is held past this age (s) */
export const HUD_READING = { base: .8, perWord: .30, arriveMax: 1.2, cap: 14, shot: .7 };

const base = {
  read: HUD_READING,
  // (an x-height of 10 px on a phone held sideways: a phone's body text is about 9 px; the old cards' 15.5 px Trebuchet is 8 px)
  xHeight: 10, xHeightTall: 10, thoughtScale: .82, maxW: .4, maxWTall: .68, maxWpx: 330, gap: 16,
  // (unvoiced: about 22 characters a second, so a line is said before it is read; voiced: the words keep pace with the voice)
  perChar: .045, voicedShare: .8, thoughtOffMid: true,
  edge: 'rgba(10,30,36,.9)', ink: '#1f2540',
  keepOff: { topRight: [62, 58] as [number, number], bottomLeft: [150, 120] as [number, number] },
};
/** the three treatments: A said in light, B a stroke of paint, C strung words. Faces picked from the same line in all four
 *  (task P1-H1 report): A and C Fraunces (its heavy, soft strokes carry the light and read as solid things at 10 px), B Caveat
 *  Brush (brush letters on a brush stroke, one hand; narrow, so Mira's line takes two rows, not three) */
export const HUD_SAY: Record<'a' | 'b' | 'c', AirSpec> = {
  a: { ...base, kind: 'light', face: HUD_FACES.fraunces, out: .9 },
  // (P1-H2: B is the interface's language. Its rows run longer, so a line is one or two strokes, sized to the words; its x-height
  // stays above 10 px, Zip's thought too)
  b: { ...base, kind: 'paint', face: HUD_FACES.brush, out: 1.0, actionReveal: .16, xHeight: 10.4, xHeightTall: 10.4, thoughtScale: .97, maxW: .5, maxWpx: 430,
    // (the world's own lettering, labels and sign text: the display face, carved light of the bellbrass family on shadow ink)
    labelFace: HUD_FACES.fraunces, labelFill: '#f6e2b0', labelEdge: 'rgba(44,35,80,.92)' },
  c: { ...base, kind: 'strung', face: HUD_FACES.fraunces, out: 1.3, maxW: .44, maxWpx: 360 },
};

export const HUD_WORLD = {
  /** (task P1-H2b) the reader's pace (HUD_READING) */
  reading: HUD_READING,
  /** each speaker's colour of light (teal is live speech; the leads tinted within it); `town` for any townsperson's voice */
  // (task SB3, JB1-D9) the Warden's was '#e6ecf4': all but white, so its bristles and wet rim could not show and the stroke read as a card. A cold slate, the grey of
  // his robe in shadow: the brush shows in it as in the others' teal, and the ink still reads (5.4 to 1 at its darkest, 9 to 11 along the words)
  tints: { Mira: '#2fe0c0', Zip: '#7fe8f4', Gate: '#9fe9b8', Warden: '#9aa6c8' /* (task SB3) */, town: '#5fd6c4', default: '#5fd6c4' } as Record<string, string>,
  /** voices that are townsfolk (worlds/bellweather-lines.ts TOWN_VOICES) */
  town: /^(folk\d|Gardener|Neighbour|Townsperson)$/,
  /** Zip's thought carries the goal: the short thought for a goal (first match), else the goal itself, lower case, counts dropped */
  // (task P1-H2b, run 55: "I did not know what get your voice back meant in practice": each thought names an act and a thing)
  goalThoughts: [
    [/Mira’s page/i, 'Catch her page, or tap my chest to make something.'],
    [/find your voice/i, 'My voice! Catch the spark in the bell garden.'],
    [/skiff's words/i, 'find two words for the skiff'],
    [/wake the skiff/i, 'now wake the skiff'],
    [/hang the lantern/i, 'hang the lantern on the skiff'],
    [/take the clasp/i, 'take that clasp by the landing'],
    [/notes|boards/i, 'read the notes on the boards'],
    [/gate/i, 'bring my notes to the gate'],
    [/board the skiff/i, 'board the skiff again'],
  ] as [RegExp, string][],
  /** (task P1-H2b) a lost player gets the goal back: while Zip's goal thought is not up and he has come no nearer the goal's
   *  beacon by `headway` m for `secs` s (walking away or standing), his thought returns and the way's motes show, once a spell */
  lost: { secs: 10, headway: 1.5 },
  /** (task P1-H2b) a sign's words or a greeting put away under talk before it was read comes back after it, within this many s */
  keepBack: 6,
  /** (task SB3, V4-23) what a spoken line never lies over, because the talk is about it: the row of bells by the thin place (its middle, half its width and height, m) */
  keepClear: [{ at: [1.25, 1.98, -2.1], half: [.95, .5] }] as { at: [number, number, number]; half: [number, number] }[],
  /** Zip writes it on a new goal, and when the player has stood still this long (s); it shows this long, and not again for `again` s */
  stillSecs: 4, thoughtSecs: 3.4, again: 14,
  /** a new goal's thought waits this long after the goal arrives (s), and for the floor */
  goalDelay: .6,
  /** the thumb's ghost the first time a thing is offered: how long it shows (s), its size (px), its key in the save */
  ghost: { secs: 1.8, size: 46, key: 'bellweather.hud.ghost.2' /* (task SB3, CR3b-02: the first key was written while the thumb was not drawn) */ },
  /** the place names itself: on arrival the camera's first second favours its own sign or arch (a mark the story names), if in
   *  view within `withinDeg` degrees and `withinM` metres. Places with no sign show nothing. */
  places: { 'Blossom Isle': 'gate', 'Loom Isle': 'loomAt', 'Chime Isle': 'chimeAt', 'Sky lanes': null, 'Inner courtyard': null, 'Conservatory entrance': null, 'Sunward approach': null } as Record<string, string | null>,
  placeTurn: { withinDeg: 55, withinM: 30, secs: 1.0 },
  /** (task P1-H2) a toast is said by someone or shown by the thing itself: first match. 'Zip': his thought (the reaction is his);
   *  'cut': the thing shows it already (the skiff rising, the vault opening), so nothing is lettered */
  toasts: [
    [/wakes up|vault opens|crowd cheers/i, 'cut'],
    [/./, 'Zip'],
  ] as [RegExp, 'Zip' | 'cut'][],
  /** counts on the things counted: while the goal matches, `of` lamps by the mark (lit: the count got); `secs` they stay lit after */
  counts: [
    { goal: /skiff's words \((\d+) of (\d+)\)/i, mark: 'skiffHook', offset: [0, -.15, 0] as [number, number, number], spread: .42, color: '#ffd36b', secs: 3 },
  ],
  /** a tap on Zip turns him toward the way (the goal arrow's act): within this many metres of his middle */
  zipTap: { r: .45, core: .20, mid: .7, ground: 2.2 },
};
