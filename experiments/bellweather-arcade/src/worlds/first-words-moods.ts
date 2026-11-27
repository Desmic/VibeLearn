import type { Mood, MoodAnchor } from '../kit/sky-mood';

// The First Words is one day: morning in the garden and on Blossom Isle, a long golden afternoon
// at the Loom, dusk and lanterns at the Chime festival. The Warden's engine glows brighter as the
// light goes, so by dusk it is the brightest thing on the horizon (where Mira was taken).
// `morning` began as the painted daylight look of the 30 Sep look-dev. 7 Nov (Desmic: a world like a painted
// feature film, "beautiful, awe inspiring"; inspire, don't copy): deeper and more coloured light everywhere: a
// stronger sun, less flat fill, cool shade, warm rims, air that glows toward the sun (`shade`…`hue`), lower exposure.
export const FIRST_WORDS_MOODS: Record<string, Mood> = {
  morning: {
    zenith: '#1a62bc', mid: '#78b0e8', horizon: '#ffe0b4', below: '#c9b8dc',
    // (task G: the sun lowered from y 18, about 45°, to 9, about 27°: long shadows across the courts and the blossom
    // lit from behind; the old sun is FIRST_WORDS_MOODS_BEFORE, for look=0)
    sunDir: [-16, 9, 7], sunColor: '#ffdcaa', sunIntensity: 3.7,
    glow: '#fff1d6', glowStrength: .5,
    hemiSky: '#c9d6ff', hemiGround: '#7a6aa0', hemiIntensity: .2,
    fog: '#a6bdea', fogDensity: .0046, exposure: .9,
    clouds: '#ffffff', stars: 0, lamps: 0, farGlow: 1, farHaze: .3, towers: .45,   // (towers: lower heaps of a fair morning)
    // (task H1: .38 read as nothing against the morning blue; the reveal needs the moon visible by day, still pale)
    moon: .7, aurora: 0, air: '#fff3dc', fireflies: 0, streams: .35,
    shade: '#8fa6ea', shadeK: .45, rim: '#ffe0a8', rimK: 2.4, inscatter: '#fff0c8', inscatterK: .7, hue: .8,
    // (task G) the air between the isles and the cloud sea: thickest at the sea's crowns, thinning upward
    // (RTX review 27 Nov: .02 at y -10 near-white turned mid isles milky: half the density, lower, and cool like the sky's
    // far haze, so distance shifts blue-violet instead of going white)
    band: '#a9b8e4', bandK: .01, bandY: -14, bandFall: .2,
  },
  afternoon: {
    zenith: '#2a62b0', mid: '#a3bfdc', horizon: '#ffcf96', below: '#dcb8b8',
    sunDir: [-17, 9, 9], sunColor: '#ffb870', sunIntensity: 3.8,
    glow: '#ffd59a', glowStrength: .9,
    hemiSky: '#d4cdf6', hemiGround: '#8a6c86', hemiIntensity: .21,
    fog: '#e6b48e', fogDensity: .0048, exposure: .9,
    clouds: '#fff0dd', stars: 0, lamps: .15, farGlow: 1.25, farHaze: .28, towers: .9,   // (the afternoon's towers built tall)
    moon: .75, aurora: 0, air: '#ffe2b0', fireflies: .1, streams: .5,
    shade: '#9a9ae6', shadeK: .45, rim: '#ffb46e', rimK: 2.8, inscatter: '#ffc480', inscatterK: .85, hue: .85,
    band: '#c4b2d8', bandK: .01, bandY: -14, bandFall: .2,
  },
  dusk: {
    zenith: '#17184a', mid: '#6b4f98', horizon: '#ff9b5e', below: '#8a5a86',
    // low in the west, a little left of the engine as seen from the festival
    sunDir: [-11, 3.4, 15], sunColor: '#ff9a5e', sunIntensity: 1.95,
    glow: '#ffa060', glowStrength: 1.6,
    hemiSky: '#8a80d8', hemiGround: '#4f3758', hemiIntensity: .36,
    fog: '#a98ab0', fogDensity: .005, exposure: .86,
    clouds: '#e9a6b8', stars: .9, lamps: .85, farGlow: 2.4, farHaze: .12, towers: .6,   // (settling at dusk)
    moon: 1, aurora: .9, air: '#ffd27a', fireflies: 1, streams: 1,
    shade: '#7a5ed8', shadeK: .6, rim: '#ff8a62', rimK: 3.2, inscatter: '#ff9a62', inscatterK: 1, hue: .9,
    band: '#8a76b4', bandK: .009, bandY: -14, bandFall: .2,
  },
};
/** what `look=0` (the look before task G) changes back in the moods (the band is off there: kit/look.ts heightFog) */
export const FIRST_WORDS_MOODS_BEFORE: Record<string, Partial<Mood>> = {
  morning: { sunDir: [-16, 18, 7] },
};

// Where each mood holds (island centres from the island specs; r: how far it holds fully).
// The dream's moon: ringed, in the sky all day (pale by day, bright at dusk). Task H1: it hangs over the way the isles
// go, a little right of the Warden's engine, so the garden arch frames both (it was on the far side from the engine,
// over the open sea, where the main path never looks): low beside the engine's waist as the arch frames it (6° off the
// arch's axis, 15° up), in the window of sky between the blossom tree and the conservatory (high frames put it in the tree).
/** the horizon's cloud shapes (kit/horizon-clouds.ts): which towers and banks stand where, seeded here (task K) */
export const FIRST_WORDS_HORIZON = { seed: 23 };
export const FIRST_WORDS_MOON = { dir: [-.382, .342, .858] as [number, number, number], size: .09, color: '#fff1df', ring: true, tilt: .38 };

export const FIRST_WORDS_MOOD_ANCHORS: MoodAnchor[] = [
  { at: [0, 0], mood: 'morning', r: 30 },       // the garden
  { at: [0, 48], mood: 'morning', r: 16 },      // Blossom Isle
  { at: [-34, 96], mood: 'afternoon', r: 16 },  // Loom Isle
  { at: [-58, 150], mood: 'dusk', r: 18 },      // Chime Isle
];
