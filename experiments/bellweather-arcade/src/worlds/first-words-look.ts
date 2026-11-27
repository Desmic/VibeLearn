import type { Look } from '../kit/look';

// The First Words' finish (kit/look.ts). `before` is the look up to 27 Nov, kept for `look=0` comparisons.
// `now` (task G; the audit R-graphics: "clean, warm, readable, pretty, not yet beautiful": flat even light, a
// saturated toy grade, glow that never bleeds, hard stair-stepped shadows, far isles smeared): a gentler curve and
// grade, glow that bleeds warm into the air like painted-feature light, soft shadows, a long morning sun (in the
// moods), a band of air between the isles and the cloud sea (in the moods), far isles that keep their shapes.
const BEFORE: Look = {
  tone: 'aces', exposure: 1,
  grade: { split: 2.6, sat: 1.26, curve: .45 },
  bloom: { threshold: 1.35, nightThreshold: 1.35, strength: .26, night: .16, radius: .42, tint: [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]], cap: 64 },
  shadowSoft: 1, shadowEdge: [.30, .62], sunDistance: 0, paintMax: 4.2, heightFog: 0,
  heroFill: 0, smoothFade: false, quietPlace: false, lightPools: false, gatherPetals: false,
};

// Tone: Khronos PBR Neutral, picked by looking at ACES, AgX and Neutral on the same views (27 Nov, software GL):
// AgX greyed the world (mean saturation .20-.30 against .38-.55) and lifted its darks, and the sky, drawn as authored
// through AgX's inverse, came out bright enough to glow; Neutral keeps the palette's hues (peach stone, navy, blossom)
// without ACES's push, and its inverse is exact and cheap. Its exposure scale matches the old mid-greys.
const NOW: Look = {
  tone: 'neutral', exposure: 1.15,
  grade: { split: 2.2, sat: 1.15, curve: .26 },
  // glow from lower down (the lit world's brightest paving and cloud crowns stay under it by day), wider, and warm at
  // its edges: tight rings stay the light's own colour, the wide ones go red-orange (halation)
  // (dusk: the bright sky round the low sun sits near .85 in scene light; a night threshold under 1 blew it white)
  bloom: { threshold: .95, nightThreshold: 1.0, strength: .42, night: .22, radius: .7, tint: [[1, 1, 1], [1, .97, .92], [1, .9, .78], [1, .78, .6], [1, .66, .48]], cap: 4 },
  shadowSoft: 3, shadowEdge: [.2, .78], sunDistance: 60, paintMax: 2.2, heightFog: 1,
  // Zip is the hero: a little fill keeps his pearl white and his scarf's orange in shade and against the low sun
  heroFill: .16, smoothFade: true, quietPlace: true, lightPools: true, gatherPetals: true,
};

export const FIRST_WORDS_LOOK = { before: BEFORE, now: NOW };
