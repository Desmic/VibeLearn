import type { ZipExpression } from '../zip/zip-expressions';
import type { NoticeTurn } from './first-words-zip-notices';

// (task ZT1) Zip's manner, as data: four takes on how he wears his face and carries himself, and what every take shares. A take changes how he
// looks at rest, how he wears the named expressions, how he looks while he speaks and how he stands; what it does not name stays the game's
// (zip/zip-expressions.ts). zip/zip-v5.ts picks the take, zip/zip-v3.ts wears it, city/zip-notices.ts starts the small acts.
// Compare them in the running game with take=1, 2, 3 or 4 in the address; take=0 is how he was before, with what all takes share.
// head and chest, radians: x+ chin up, y+ toward his left, z+ tilt toward his left.

type Turn3 = [number, number, number];
/** while he speaks: `jaw`: how far the speech opens the mouth (1: as the lip shapes ask); `hold`: his resting manner, at least this much of
 *  each shape while the words run; `beat`: what goes with each stressed sound, on brows, lids and head */
export interface ZipSpeak { jaw: number; hold: Record<string, number>; beat: { face: Record<string, number>; head: Turn3 } }
export interface ZipTake { name: string; rest: ZipExpression; say: Record<string, ZipExpression>; speak: ZipSpeak;
  /** how he stands, added to his usual stance (rad per bone; `hips` m) */
  stance?: Record<string, Turn3>; hips?: Turn3;
  /** looking at a thing (what he made, whoever speaks): the head tips by `tilt` and the chest turns by `turn` of the way to it */
  look?: { tilt: number; turn: number } }

/** the level's choice: one line */
export const ZIP_TAKE = 1;

/** any take, from the loss until his voice is back: drawn in, watchful, awake. No smile in anything he wears */
export const ZIP_HUSH: ZipExpression = { face: { browSad: .4, frown: .45, press: .3, squint: .22 }, head: [-.07, 0, .06], chest: [-.08, 0, 0], blinkEvery: [4, 8] };
export const ZIP_HUSH_NEVER = ['smile', 'smileL', 'smileR'];

/** the first thing he ever makes: mouth and eyes wide open */
const FIRST: ZipExpression = { face: { smile: .35, open: 1, browUp: 1, wide: 1 }, head: [.2, 0, .04], chest: [.06, 0, 0], eyes: null, kick: 1 };
const HELD = { eyes: null, still: 1.2, blinkEvery: [7, 11] as [number, number], ownMouth: true };

export const ZIP_TAKES: Record<number, ZipTake> = {
  0: { name: 'as he was', rest: { face: {} }, say: {}, speak: { jaw: .85, hold: {}, beat: { face: { browUp: .3 }, head: [.03, 0, 0] } } },
  1: { name: 'Quiet Mischief',
    rest: { face: { smileR: .75, smileL: .3, squint: .45, browUpR: .75 }, head: [0, 0, -.16], blinkEvery: [4, 8] },
    say: {
      firstMade: FIRST,
      delight: { face: { smileR: 1, smileL: .5, open: .12, squint: .8, browUpR: .7 }, head: [.05, 0, -.18], chest: [.03, 0, 0], eyes: null, kick: .6 },
      joke: { face: { smileR: 1, smileL: .2, browUpR: 1, squint: .4 }, head: [.02, 0, -.2], eyes: [.45, .1] },
      dread: { face: { browSad: .8, browUp: .2, wide: .5, open: .1, frown: .5 }, head: [-.04, 0, -.05], chest: [-.03, 0, 0], ...HELD },
    },
    speak: { jaw: .7, hold: { smileR: .8, smileL: .3, squint: .35, browUpR: .85 }, beat: { face: { browUpR: .3, browUpL: .25, wide: .25 }, head: [.05, 0, -.05] } },
    // his weight on one leg, the hips swung out over it, the shoulders the other way, one hand easy and a little behind
    stance: { Hips: [0, .14, -.09], Spine: [0, -.05, .06], Chest: [-.02, -.09, .07], UpperArmR: [-.12, 0, -.04], LowerArmR: [.18, 0, 0], UpperArmL: [.06, 0, .06] }, hips: [-.035, -.004, 0],
    look: { tilt: -.16, turn: .6 } },
  2: { name: 'First Morning',
    rest: { face: { browUp: 1, wide: 1, open: .3, pucker: .1 }, head: [.16, 0, .05], chest: [-.04, 0, 0], blinkEvery: [2, 4] },
    say: {
      delight: FIRST,
      joke: { face: { browUp: 1, browSad: .4, wide: .8, open: .15, smile: .1 }, head: [.1, 0, .2], eyes: null },
      dread: { face: { browSad: .7, browUp: .8, wide: 1, open: .4, frown: .4 }, head: [.02, 0, .06], chest: [-.06, 0, 0], ...HELD },
    },
    speak: { jaw: .9, hold: { browUp: .8, wide: .8 }, beat: { face: { browUp: .25 }, head: [.06, 0, .03] } },
    stance: { LowerArmL: [.5, 0, 0], LowerArmR: [.65, 0, 0], Spine: [-.05, 0, 0] }, look: { tilt: .08, turn: .4 } },
  3: { name: 'Straight Face',
    rest: { face: { blink: .32, press: .4, browUpL: .8, browAngry: .1 }, blinkEvery: [4, 9] },
    say: {
      delight: { face: { press: .5, smileR: .35, smileL: .2, browUpL: .9, blink: .25 }, eyes: null, kick: 1 },
      joke: { face: { blink: .24, browUpL: 1, press: .4 }, head: [.05, 0, 0], eyes: [0, .1] },
      dread: { face: { browSad: .45, press: .2, frown: .35, wide: .3 }, ...HELD },
    },
    speak: { jaw: .6, hold: { browUpL: .8 }, beat: { face: { browUpL: .25 }, head: [0, 0, 0] } },
    stance: { UpperArmL: [.08, 0, .14], UpperArmR: [.08, 0, -.14], LowerArmL: [-.2, 0, 0], LowerArmR: [-.2, 0, 0] } },
  4: { name: 'Bright Daring',
    rest: { face: { smile: .85, open: .22, browAngry: .5, squint: .25 }, head: [.13, 0, .03], chest: [.09, 0, 0], blinkEvery: [3, 6] },
    say: {
      delight: { face: { smile: 1, open: .55, browAngry: .6, squint: .5 }, head: [.2, 0, .03], chest: [.12, 0, 0], eyes: null, kick: 1 },
      joke: { face: { smile: .9, open: .2, browAngry: .65, squint: .3 }, head: [.13, 0, .04], chest: [.1, 0, 0], eyes: null },
      dread: { face: { browAngry: .8, open: .15, frown: .6, wide: .3 }, head: [-.05, 0, 0], chest: [.08, 0, 0], ...HELD },
    },
    speak: { jaw: .95, hold: { smile: .7, browAngry: .45 }, beat: { face: { browUp: .3 }, head: [.07, 0, 0] } },
    stance: { UpperArmL: [-.05, 0, -.18], UpperArmR: [-.05, 0, .18], LowerArmL: [.25, 0, 0], LowerArmR: [.25, 0, 0] }, look: { tilt: .04, turn: .4 } },
};

/** small acts of his own when he has stood with nothing to do: the first after `after` s, the next after `gap` s more. In order, and round again.
 *  `still`: only after he has stood so long; `made`: only once he has made something. (The townspeople's own minute, idle-morning.ts, is another thing) */
export const ZIP_IDLES: { after: number; gap: [number, number]; acts: { id: string; still?: number; made?: boolean; turn: NoticeTurn }[] } = {
  after: 6, gap: [9, 14],
  acts: [
    // his own hands: do they still work?
    { id: 'idle hands', turn: { leave: true, secs: 5.4, beats: [{ at: 0, act: { clip: 'IdleHands' }, eyes: 'down' }, { at: 4.4, eyes: 'free' }] } },
    // very good at being a statue, until he is not; then a look round to see who saw
    { id: 'idle statue', made: true, turn: { leave: true, secs: 8.6, beats: [{ at: 0, act: { clip: 'IdleStatue' }, eyes: 'free' }, { at: 6.4, eyes: 'player' }] } },
    { id: 'idle sit', still: 26, turn: { leave: true, secs: 17.6, beats: [{ at: 0, act: { clip: 'IdleSit', then: 'IdleSitLoop', secs: 15.8 }, eyes: 'free' }, { at: 15.7, act: { clip: 'IdleSitUp', rise: true } }] } },
    { id: 'idle nod', still: 45, turn: { leave: true, secs: 8.4, beats: [{ at: 0, act: { clip: 'IdleNod' }, eyes: 'free' }, { at: 6.2, eyes: 'player' }] } },
  ],
};
