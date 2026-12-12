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

const base = {
  // (an x-height of 10 px on a phone held sideways: a phone's body text is about 9 px; the old cards' 15.5 px Trebuchet is 8 px)
  xHeight: 10, xHeightTall: 10, thoughtScale: .82, maxW: .4, maxWTall: .68, maxWpx: 330, gap: 16,
  // (unvoiced: about 22 characters a second, so a line is said before it is read; voiced: the words keep pace with the voice)
  perChar: .045, voicedShare: .8,
  edge: 'rgba(10,30,36,.9)', ink: '#1f2540',
  keepOff: { topRight: [62, 58] as [number, number], bottomLeft: [150, 120] as [number, number] },
};
/** the three treatments: A said in light, B a stroke of paint, C strung words. Faces picked from the same line in all four
 *  (task P1-H1 report): A and C Fraunces (its heavy, soft strokes carry the light and read as solid things at 10 px), B Caveat
 *  Brush (brush letters on a brush stroke, one hand; narrow, so Mira's line takes two rows, not three) */
export const HUD_SAY: Record<'a' | 'b' | 'c', AirSpec> = {
  a: { ...base, kind: 'light', face: HUD_FACES.fraunces, out: .9 },
  b: { ...base, kind: 'paint', face: HUD_FACES.brush, out: 1.1, xHeight: 10.5, xHeightTall: 10.5 },
  c: { ...base, kind: 'strung', face: HUD_FACES.fraunces, out: 1.3, maxW: .44, maxWpx: 360 },
};

export const HUD_WORLD = {
  /** each speaker's colour of light (teal is live speech; the leads tinted within it); `town` for any townsperson's voice */
  tints: { Mira: '#2fe0c0', Zip: '#7fe8f4', Gate: '#9fe9b8', Warden: '#e6ecf4', town: '#5fd6c4', default: '#5fd6c4' } as Record<string, string>,
  /** voices that are townsfolk (worlds/bellweather-lines.ts TOWN_VOICES) */
  town: /^(folk\d|Gardener|Neighbour|Townsperson)$/,
  /** Zip's thought carries the goal: the short thought for a goal (first match), else the goal itself, lower case, counts dropped */
  goalThoughts: [
    [/skiff's words/i, 'the skiff needs two words'],
    [/wake the skiff/i, 'now wake the skiff'],
    [/hang the lantern/i, 'the lantern goes on the skiff'],
    [/take the satchel/i, 'that satchel, by the landing'],
    [/notes|boards/i, 'the boards have notes for me'],
    [/gate/i, 'the gate wants my notes'],
    [/board the skiff/i, 'back aboard the skiff'],
  ] as [RegExp, string][],
  /** Zip writes it on a new goal, and when the player has stood still this long (s); it shows this long, and not again for `again` s */
  stillSecs: 4, thoughtSecs: 3.4, again: 14,
  /** a new goal's thought waits this long after the goal arrives (s), and for the floor */
  goalDelay: .6,
  /** the thumb's ghost the first time a thing is offered: how long it shows (s), its size (px), its key in the save */
  ghost: { secs: 1.8, size: 46, key: 'bellweather.hud.ghost' },
  /** the place names itself: on arrival the camera's first second favours its own sign or arch (a mark the story names), if in
   *  view within `withinDeg` degrees and `withinM` metres. Places with no sign show nothing. */
  places: { 'Blossom Isle': 'gate', 'Loom Isle': 'loomAt', 'Chime Isle': 'chimeAt', 'Sky lanes': null, 'Inner courtyard': null, 'Conservatory entrance': null, 'Sunward approach': null } as Record<string, string | null>,
  placeTurn: { withinDeg: 55, withinM: 30, secs: 1.0 },
};
