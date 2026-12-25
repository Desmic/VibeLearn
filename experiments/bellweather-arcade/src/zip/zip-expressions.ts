// Zip's expressions (task ZC4, 20 Dec): named poses of brows, lids, mouth, eyes and head that the game blends to
// and holds (`v3.express(name, secs)` in zip-v3.ts). Numbers, not code. Face shapes are the model's own names
// (public/characters/zip-v3.json `shapes`); since ZC4 his rest is neutral (mouth closed and level), so every
// expression starts from a face that says nothing.
//
// head: radians added to the Head bone over the clips (x+ chin up, y+ toward his left, z+ tilt toward his left);
// chest: the same on the Chest (x- the shoulders come forward and down); eyes: where they look, x his right (+1) ..
// left (-1), y up (+1) .. down (-1) (null: his own glances); still: after this many seconds the glances stop and the
// blinks slow (a held look); kick: the crown's locks thrown up and back as it starts (0..1), so they settle after it.

export interface ZipExpression {
  face: Record<string, number>;
  head?: [number, number, number];
  chest?: [number, number, number];
  eyes?: [number, number] | null;
  still?: number;
  kick?: number;
  /** seconds between blinks (default 2.5..6.5) */
  blinkEvery?: [number, number];
  /** (ZF1) its own mouth over a taken voice's pressed lips (dread and loss: the mouth falls open and down though he cannot speak) */
  ownMouth?: boolean;
}

export const ZIP_V3_EXPRESSIONS: Record<string, ZipExpression> = {
  /** nothing held: mouth closed and level, lids easy, eyes his own */
  neutral: { face: {} },
  /** the first making: a wide open smile, eyes creased, brows up, the head up toward what he made */
  delight: { face: { smile: 1, open: .65, squint: .5, browUp: .45 }, head: [.16, 0, 0], chest: [.05, 0, 0], eyes: [0, .35], kick: 1 },
  /** something he has never seen: brows high, lids wide, the mouth falls a little open, the eyes up and held */
  wonder: { face: { browUp: 1, wide: .75, open: .45, smile: .05 }, head: [.2, 0, -.04], chest: [.03, 0, 0], eyes: [0, .55], still: .8, kick: .5 },
  /** the joke: a one-sided smile (his right), that side's brow up, the head tipped, the eyes aside */
  joke: { face: { smileR: 1, smileL: .1, browUpR: .9, squint: .25, browAngry: .1 }, head: [.03, -.1, -.14], eyes: [.45, .1] },
  /** effort: brows down and in, lids narrowed, lips pressed and drawn back, the head down a little into it */
  effort: { face: { browAngry: .9, squint: .7, press: .7, ee: .45, frown: .2 }, head: [-.1, 0, 0], chest: [-.04, 0, 0], eyes: [0, .05], still: .4 },
  /** after the Warden: brows up at the middle, the mouth slack, the eyes down, the lids heavy; then still */
  loss: { face: { browSad: 1, open: .22, frown: .6, blink: .3 }, head: [-.26, 0, .05], chest: [-.1, 0, 0], eyes: [0, -.8], still: 1.4, blinkEvery: [5, 9] },
  /** resolve: brows level and low, lips set, chin up a little, the eyes straight ahead and held */
  resolve: { face: { browAngry: .45, press: .4, squint: .2 }, head: [.07, 0, 0], chest: [.04, 0, 0], eyes: [0, 0], still: .3 },
  /** (ZC5 r4) shut eyes, the face at rest (the film's not-yet-awake and after): lids closed, no glances, no blinks */
  /** (supervisor, 21 Dec) someone he has just met is giving herself up for him: eyes wide and on her, brows up in the
   *  middle, the mouth come open and its corners down; he does not look away (the `loss` face bows and shuts the eyes) */
  dread: { face: { browSad: .9, browUp: .45, wide: .9, open: .3, frown: .7 }, head: [.05, 0, .03], chest: [-.05, 0, 0], eyes: [0, .1], still: 1, blinkEvery: [6, 10] },
  closed: { face: { blink: 1 }, eyes: [0, 0], still: 0, blinkEvery: [60, 60] },
};

/** (task ZC5) v4's face (zip-v4.ts): the same seven, on v4's shapes (the same names, and `fv`; the upper lids are bones,
 *  driven by blink/blinkL/blinkR and squint). Effort, loss and resolve pulled apart (ZC4's read alike), against sheet 45:
 *  effort strains (brows knotted hard, the teeth set behind drawn lips, his right eye tighter, the head down and forward); loss is
 *  soft and heavy (brows up in the middle, lids half down, the mouth's corners down, the eyes on the ground); resolve
 *  is level and set (brows a little low, the gaze level and open, the mouth closed and firm with no smile, chin up). */
export const ZIP_V4_EXPRESSIONS: Record<string, ZipExpression> = {
  neutral: { face: {} },
  delight: { face: { smile: 1, open: .7, squint: .45, browUp: .55 }, head: [.16, 0, 0], chest: [.05, 0, 0], eyes: [0, .35], kick: 1 },
  wonder: { face: { browUp: 1, wide: .9, open: .5, pucker: .25 }, head: [.2, 0, -.04], chest: [.03, 0, 0], eyes: [0, .55], still: .8, kick: .5 },
  joke: { face: { smileR: 1, smileL: .4, browUpR: 1, squint: .3 }, head: [.03, -.1, -.14], eyes: [.45, .1] },   // (ZF1: smileL .15 -> .4; the rest no longer smiles, so the half smile needs the other corner a little up too)
  effort: { face: { browAngry: 1, squint: .7, blinkR: .3, ee: .75, frown: .5, press: .2 }, head: [-.2, .04, .05], chest: [-.1, 0, 0], eyes: [0, .1], still: .4 },
  // (ZF1) loss: it has happened. Lids most of the way down, eyes on the ground, head bowed further, brows up in the middle,
  // the mouth slack (a little open) and its corners down; held still, the voice's press does not close it
  loss: { face: { browSad: 1, frown: .9, blink: .7, open: .18 }, head: [-.42, 0, .07], chest: [-.16, 0, 0], eyes: [0, -.9], still: 1.4, blinkEvery: [5, 9], ownMouth: true },
  resolve: { face: { browAngry: .3, press: .75, frown: .6 }, head: [.16, 0, 0], chest: [.06, 0, 0], eyes: [0, 0], still: .3 },
  // (ZF1) dread: he sees what is about to happen and cannot speak. Brows up and in, lids wide, the mouth come a little
  // open with its corners down; the eyes are the gaze's (on her, where the scene points them: eyes null), held; the head
  // a little forward and down toward her, the shoulders drawn in
  call: { face: { browSad: 1, browUp: .6, wide: .9, open: .6, frown: 1 }, head: [.04, 0, .06], chest: [.05, 0, 0], eyes: null, still: 1, blinkEvery: [7, 11], ownMouth: true },   // (task AF1: her name, and nothing comes) (task ZT1, ST2's numbers: with the corners up it read as a laugh)
  dread: { face: { browSad: 1, browUp: .35, wide: 1, open: .3, frown: 1 }, head: [-.06, 0, .04], chest: [-.08, 0, 0], eyes: null, still: 1.2, blinkEvery: [7, 11], ownMouth: true },
  closed: { face: { blink: 1 }, eyes: [0, 0], still: 0, blinkEvery: [60, 60] },
  /** (task ZM1, for AF1) he opens his mouth as wide as it goes and nothing comes: the brows up in the middle, the lids wide, the chin a little out; it holds while he is mute */
  gape: { face: { open: 1, wide: .7, browSad: .8, browUp: .4 }, head: [.10, 0, 0], chest: [.05, 0, 0], eyes: null, still: 1.2, blinkEvery: [7, 11], ownMouth: true },   // (task ZM1)
};

/** the face each of his feelings (worlds/zip-v3-feelings.ts) wears when no expression is held, by expression name or
 *  as its own mix; the patterns, crown and ring stay the feeling's */
export const ZIP_V3_FEELING_FACE: Record<string, string | Record<string, number>> = {
  calm: 'neutral', joy: 'delight', curiosity: 'wonder', sorrow: 'loss', courage: 'resolve',
  fear: { wide: .8, browSad: .6, browUp: .5, open: .2, frown: .3 },
  surprise: 'wonder', doubt: { browSad: .35, browAngry: .2, frown: .25, press: .3, smileL: .1 },
};

/** the lids: a blink's length (s, closed in the middle and held a frame or two so it reads at 3 m), and how far the
 *  lids follow the eyes down (share of a blink at a full look down) */
export const ZIP_V3_LIDS = { blink: .24, hold: .05, follow: .4 };
