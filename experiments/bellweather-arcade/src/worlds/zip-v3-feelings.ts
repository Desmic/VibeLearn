import type { PatternLook, PatternMark } from '../kit/living-patterns';

// Zip v3's feelings, as data (task ZC1, part 2; drawn by kit/living-patterns.ts, worn by src/zip/zip-v3.ts).
// The patterns are his Stream showing (docs/THE-STORY.md section 3: thought beneath words, made visible): thin lines
// of light growing outward from the chest ring along his body, cells lighting on shoulders, forearms and thighs,
// colour and movement changing with what he feels (sheets 45 and 48; supervisor, 20 Dec): joy warm gold and
// outward-bursting, curiosity teal curls up the neck to the eyes, sorrow ink blue and falling like rain on glass,
// courage red-orange and straight along arms and jaw. Calm, fear, surprise and doubt are Claude's, in the same
// language: calm is the ring and a few slow teal threads; fear is pale violet drawn inward to the ring, flickering;
// surprise one bright white-teal burst that fades to curiosity's colours; doubt grey-teal threads that start and stop.
// Each feeling also names what the crown does (lift: + raised and fanned, - laid flat; bright: its tips' light) and
// the face's shape mix (the face file's own names; kept stable for the head that will replace this one).

export interface ZipFeeling {
  pattern: PatternLook;
  crown: { lift: number; bright: number };
  /** face shapes (names from the model's JSON `shapes`), 0..1 */
  face: Record<string, number>;
  /** the chest ring's brightness (1 as modelled) */
  ring: number;
}

const R = (trunk: number, arms: number, hands: number, head: number, face: number): [number, number, number, number, number] => [trunk, arms, hands, head, face];

export const ZIP_V3_FEELINGS: Record<string, ZipFeeling> = {
  calm: {
    // (task SC1: quieter at calm, the ZC1 review "too busy": fewer, slower, dimmer threads, so a feeling reads against it)
    pattern: { colour: '#5fe0d2', colour2: '#a8f3ea', travel: { out: 1 }, speed: .14, lanes: .15, width: .11, reach: .85, cells: .05, glow: 1.5, flicker: 0, regions: R(1, .7, .4, .3, 0) },
    crown: { lift: 0, bright: .12 }, face: {}, ring: 1,
  },
  joy: {
    pattern: { colour: '#ffc65a', colour2: '#4fe3d0', travel: { out: 1 }, speed: .95, lanes: .55, width: .16, reach: 1.35, cells: .75, glow: 2.2, flicker: 0, regions: R(1, 1, 1, .8, .1), burst: 2.2 },
    crown: { lift: .55, bright: .8 }, face: { smile: 1, squint: .4, browUp: .35, open: .12 }, ring: 1.8,
  },
  curiosity: {
    pattern: { colour: '#2fe6e0', colour2: '#8af7ff', travel: { curl: 1, out: .45 }, speed: .5, lanes: .42, width: .14, reach: 1.05, cells: .35, glow: 1.7, flicker: 0, regions: R(.35, .25, .15, 1, .5) },
    crown: { lift: .25, bright: .4 }, face: { browUp: .8, wide: .4, smile: .15, open: .08 }, ring: 1.3,
  },
  sorrow: {
    pattern: { colour: '#3b5bd6', colour2: '#22358f', travel: { fall: 1 }, speed: .35, lanes: .38, width: .15, reach: 1.45, cells: .2, glow: 1.5, flicker: 0, regions: R(1, .85, .6, .75, .2) },
    crown: { lift: -.6, bright: .05 }, face: { frown: 1, browSad: 1, blink: .3, press: .3 }, ring: .55,
  },
  courage: {
    pattern: { colour: '#ff5a2e', colour2: '#ffa040', travel: { straight: 1 }, speed: 1.25, lanes: .46, width: .13, reach: 1.35, cells: .5, glow: 2, flicker: 0, regions: R(.6, 1, .9, .85, .35), burst: .9 },
    crown: { lift: .35, bright: .6 }, face: { browAngry: .45, press: .35, smile: .12, squint: .15 }, ring: 1.6,
  },
  fear: {
    pattern: { colour: '#cdbdff', colour2: '#6f5cc9', travel: { inward: 1 }, speed: .85, lanes: .5, width: .1, reach: .75, cells: .6, glow: 1.5, flicker: .8, regions: R(1, .8, .9, .7, .1) },
    crown: { lift: -.3, bright: .2 }, face: { wide: .75, browSad: .6, browUp: .55, open: .2, frown: .35 }, ring: .8,
  },
  surprise: {
    pattern: { colour: '#eafcff', colour2: '#5fe9dc', travel: { out: 1, curl: .3 }, speed: 1.1, lanes: .3, width: .14, reach: 1.2, cells: .5, glow: 1.8, flicker: .1, regions: R(.9, .9, .9, .9, .2), burst: 2.6 },
    crown: { lift: .7, bright: .6 }, face: { wide: .9, browUp: 1, open: .45 }, ring: 1.6,
  },
  doubt: {
    pattern: { colour: '#7fa7a8', colour2: '#9a95b5', travel: { out: .5, inward: .5 }, speed: .3, lanes: .25, width: .1, reach: .8, cells: .15, glow: 1.1, flicker: .45, regions: R(.8, .6, .7, .9, .2) },
    crown: { lift: -.15, bright: .1 }, face: { browAngry: .2, browSad: .3, frown: .2, squint: .2, press: .3 }, ring: .8,
  },
};

/** the feeling names the story already uses (kit/face-rig.ts FEELINGS, and 'thinking') in his own words */
export const ZIP_V3_FEELING_OF: Record<string, string> = {
  neutral: 'calm', eased: 'calm', warm: 'joy', happy: 'joy', proud: 'joy', curious: 'curiosity', thinking: 'curiosity',
  worried: 'doubt', sad: 'sorrow', lost: 'sorrow', afraid: 'fear', shocked: 'surprise', determined: 'courage',
};

/** the voice taken (the story takes it early and gives it back): the patterns go on running (that is the Stream's
 *  point), the band round the throat goes dark, the ring dims, the mouth is pressed shut and the crown sinks a little */
export const ZIP_V3_VOICE_TAKEN = { band: [.12, .28] as [number, number], ring: .45, press: .6, crown: -.2 };

/** abilities, as he unlocks them (abilities themselves are not built here): each may add a standing stream of light
 *  (a mark), and a small change of form (how far the crown rests raised). The example: his first word said into
 *  being leaves a thin gold stream down his right arm's lanes. */
export interface ZipAbilityLook { mark?: PatternMark; crownLift?: number }
export const ZIP_V3_ABILITIES: Record<string, ZipAbilityLook> = {
  'first-word': { mark: { colour: '#ffd27a', regions: [.2, .55], lanes: .1, glow: 1.4, speed: .6 }, crownLift: .08 },
};

/** the city's breeze at his height (world m/s2 on light pieces): from the open sky side, with slow gusts */
export const ZIP_V3_WIND = { dir: [.8, 0, .35] as [number, number, number], strength: 3.2, gust: .55, gustHz: .23 };

/** follow-through numbers (kit/spring-chain.ts): the crown's clumps are stiff and light, the scarf's tails soft */
export const ZIP_V3_SPRINGS = {
  crown: { k: 160, c: 13, max: .5, wind: .15, gravity: 0, lift: .55, share: [.55, .45] },
  scarf: { k: 26, c: 4.2, max: 1.3, wind: 1, gravity: .06, lift: 0, share: [.4, .33, .27] },
};
