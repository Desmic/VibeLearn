// One tap, one press. Touch buttons act on pointerup (they move with the camera, and a phone's synthesized click
// can land on the world behind them); a mouse or a keyboard uses the click. The click a browser synthesizes after a
// touch must then be ignored. A time window (600 ms) did that until 21 Nov: blind run 40 showed a slow frame
// delaying that click by about a second, after the press had already changed the button ("Take the note" became
// "Put it back"), so the late click undid the press and the satchel stayed empty. This decides by the event, not
// the clock: a click with detail 0 is a keyboard (or script) press and always acts; a click that follows a touch
// press since the last pointerdown never does.
export interface TapGuard {
  /** call on pointerdown */
  down(): void;
  /** call on a pointerup that the touch path handled (acted, or cancelled as a slide) */
  touched(): void;
  /** call on click: true when the click should act */
  click(e: { detail: number; pointerType?: string }): boolean;
}
export function tapGuard(): TapGuard {
  let afterTouch = false;
  return {
    down() { afterTouch = false; },
    touched() { afterTouch = true; },
    click(e) {
      if (e.detail === 0) return true;                                                       // keyboard or script
      if (afterTouch || (e.pointerType && e.pointerType !== 'mouse')) { afterTouch = false; return false; }
      return true;                                                                           // a mouse click
    },
  };
}
