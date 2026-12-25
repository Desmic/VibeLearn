// (task HN1) Which button, key and thumb does what in the first level (src/hands.ts joins them to the game).
// Pad buttons are numbered as the browser's standard layout does; the names in the comments are an Xbox pad's (a PlayStation's in brackets).

/** what a pad's buttons mean */
export const HAND_PAD = {
  /** A (cross): touch what is near him; add the lit word or the front picture; press the lit row of a menu; go past a film */
  act: 0,
  /** B (circle): take back the last word or picture; with none left, shut the line or the wheel; back out of a menu */
  back: 1,
  /** X (square): his chest, just as a finger on it: a tap opens his line, and a tap sends it; held, it catches a moment or opens the wheel, and a tap there makes */
  chest: 2,
  /** RB (R1): held, he listens; let go, it is said */
  talk: 5,
  /** View (Create): he looks toward the way, as a tap on him does */
  way: 8,
  /** Menu (Options): the pause card */
  pause: 9,
  up: 12, down: 13, left: 14, right: 15,
} as const;
/** kept free for the jump and the glide (task JG1): Y (triangle), pressed on the ground and again (or held) in the air. Also free: LB, LT, RT, both sticks pressed */
export const HAND_PAD_KEPT = { jump: 3 } as const;

/** keys (KeyboardEvent.code). None of them is taken while he walks; Q and R turn the open wheel already, so they turn the view when it is shut */
export const HAND_KEYS = {
  /** held: he listens. Not a letter, so it works with his line open, and it lies beside W and A */
  talk: 'Tab',
  /** what the pad's chest button sends: the key the wheel's own file listens for. A made Space is his chest and never a jump (kit/leap-ask.ts lets made keys by);
   *  on a keyboard the chest is F, which JG1's reader turns into this same made Space. Not F here: a made F opens nothing */
  chest: 'Space',
  /** on the open wheel: set the front picture in the row; take the last one back */
  set: 'KeyE', takeBack: 'Backspace',
  turnLeft: ['KeyQ'], turnRight: ['KeyR'], nearer: ['KeyZ', 'Equal', 'NumpadAdd'], farther: ['KeyX', 'Minus', 'NumpadSubtract'],
} as const;

export const HAND_FEEL = {
  /** the look: radians a second with the stick pushed all the way (across, up and down), how soft its middle is, and s for the view to take up the thumb's speed */
  look: { across: 2.7, updown: 1.5, curve: 1.8, ease: .055 },
  /** the keys' turn and approach: radians a second, metres a second */
  keyTurn: 1.9, near: 4,
  /** the wheel under the right stick: radians a second */
  wheel: 2.6, wheelStep: .55,
  /** a press of the chest button shorter than this (s) is a tap; his line open, a hold of `hold` opens the wheel instead */
  tap: .3, hold: .38,
  /** two fingers: how much of the distance one doubling of their gap takes away is the ratio itself, to this power */
  pinch: 1,
  /** a thumb held still on the open picture (s, px) starts him listening, for a player who has already used the microphone's mark. OFF since 24 Dec (HN1-R6): a thumb
   *  that only rests has not asked for the microphone, and in Chrome what it hears goes to Google. Desmic's to switch on: { after: .45, slack: 10 } */
  thumbTalk: false as { after: number; slack: number } | false,
};

/** the light a pad's choice stands in: a soft ellipse of his own gold behind the word */
export const HAND_LIGHT = { colour: '#ffd36b', high: .62, perLetter: .15, least: .7, alpha: .6 };
