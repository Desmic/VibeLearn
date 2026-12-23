// (task HN1) A controller, read once a frame and turned into what a game asks for: two sticks with a round dead zone and a soft
// start, buttons that say when they are pressed, how long they have been held and when they are let go, pads that come and go,
// and a pad that lets everything go when the window is no longer the player's (or the game is paused).
//   const pad = createPad();   each frame: pad.tick(performance.now());   pad.left.x, pad.right.y, pad.held(2) > .35
//   pad.on.press = b => ...; pad.on.release = (b, secs, lost) => ...
// Buttons and sticks are numbered as the browser's "standard" layout does (0 the lower face button, 1 the right one, 2 the left
// one, 3 the upper one, 4 and 5 the shoulders, 6 and 7 the triggers, 8 and 9 the two middle ones, 10 and 11 the sticks pressed,
// 12 to 15 up, down, left, right). The page gives the buttons their meaning.
// Game-agnostic.

export interface PadFeel {
  /** a stick nearer its middle than this says nothing (a worn stick never rests at 0); past `full` it is pushed all the way */
  dead: number; full: number;
  /** how soft the start is: 1 a straight line, 2 fine near the middle and quick at the edge */
  curve: number;
  /** a trigger pressed further than this is a press; it is let go below `up` (so it does not flutter) */
  press: number; up: number;
}
export const PAD_FEEL: PadFeel = { dead: .16, full: .94, curve: 1, press: .5, up: .35 };

/** a stick with a ROUND dead zone: the direction is the thumb's own, and the length starts from 0 at the zone's edge (zones cut on
 *  each axis by itself pull a slightly crooked push onto the axis, and jump as they are left) */
export function roundStick(x: number, y: number, f: { dead: number; full: number; curve: number }) {
  const d = Math.hypot(x, y); if (!(d > f.dead)) return { x: 0, y: 0 };
  const k = Math.pow(Math.min(1, (d - f.dead) / (f.full - f.dead)), f.curve); return { x: x / d * k, y: y / d * k };
}

/** a held direction as steps, for walking through a menu: one at once, then after a wait one after another */
export function stepper(first = .38, then = .12) {
  let was = '', at = 0;
  return (dir: string, now: number) => {   // (`now` in ms; returns the step to take now, or '')
    if (dir !== was) { was = dir; at = now + first * 1000; return dir; }
    if (!dir || now < at) return ''; at = now + then * 1000; return dir;
  };
}

type PadLike = { index: number; connected: boolean; id: string; mapping: string; axes: readonly number[]; buttons: readonly { pressed: boolean; value: number }[] };

export function createPad(o: { feel?: Partial<PadFeel>; /** where pads are read from (tests) */ read?: () => ArrayLike<PadLike | null>; /** is the window the player's now? */ awake?: () => boolean } = {}) {
  const feel = { ...PAD_FEEL, ...o.feel }, read = o.read ?? (() => { try { return navigator.getGamepads?.() ?? []; } catch { return []; } /* (a frame that may not read pads) */ });
  const awake = o.awake ?? (() => !document.hidden && document.hasFocus());
  const left = { x: 0, y: 0 }, right = { x: 0, y: 0 };
  /** when each button went down (ms); `mute`: down when everything was let go, so it says nothing until it has been up */
  const down = new Map<number, number>(), mute = new Set<number>();
  // a stick counts once it has been seen at rest: an unusual pad may keep a trigger where a stick is expected, resting at its end
  let index = -1, id = '', time = 0, rested = [false, false];
  const on = { press: (_b: number) => {}, release: (_b: number, _secs: number, _lost: boolean) => {}, come: (_id: string) => {}, go: () => {} };
  const still = () => { left.x = left.y = right.x = right.y = 0; };
  /** everything is let go, as a hand taken off the pad (`lost`: it was not the player who let go) */
  function letGo() { still(); for (const [b, at] of [...down]) { down.delete(b); mute.add(b); on.release(b, (time - at) / 1000, true); } }
  function gone() { if (index < 0) return; letGo(); mute.clear(); index = -1; id = ''; on.go(); }
  const busy = (p: PadLike) => p.buttons.some(b => b.value > feel.press || b.pressed) || Math.hypot(p.axes[0] ?? 0, p.axes[1] ?? 0) > .5;
  return {
    left, right, on, letGo,
    get connected() { return index >= 0; }, get id() { return id; },
    /** seconds a button has been held (0: it is up) */
    held(b: number) { const at = down.get(b); return at === undefined ? 0 : Math.max(1e-3, (time - at) / 1000); },
    /** anything at all is being done with it */
    get used() { return down.size > 0 || !!(left.x || left.y || right.x || right.y); },
    tick(now: number) {
      time = now; const pads = [...Array.from(read())].filter((p): p is PadLike => !!p && p.connected);
      let p = pads.find(q => q.index === index);
      if (!p) gone();
      // two pads: the one that is being used, once the other rests
      if (!p || !busy(p)) { const other = pads.find(q => q !== p && busy(q)) ?? (p ? undefined : pads[0]); if (other) { if (p) letGo(); p = other; index = p.index; id = p.id; mute.clear(); rested = [false, false]; on.come(id); } }
      if (!p) return;
      if (!awake()) { if (down.size) letGo(); still(); p.buttons.forEach((b, i) => { if (b.pressed) mute.add(i); }); return; }
      [left, right].forEach((s, i) => { const x = p!.axes[i * 2] ?? 0, y = p!.axes[i * 2 + 1] ?? 0; if (Math.hypot(x, y) < feel.dead * 1.6) rested[i] = true;
        const v = rested[i] ? roundStick(x, y, feel) : { x: 0, y: 0 }; s.x = v.x; s.y = -v.y || 0; });   // (up is forward: +)
      p.buttons.forEach((b, i) => {
        const v = Math.max(b.value, b.pressed ? 1 : 0), was = down.has(i);
        if (v < feel.up) mute.delete(i);
        if (!was && v > feel.press && !mute.has(i)) { down.set(i, now); on.press(i); }
        else if (was && v < feel.up) { const at = down.get(i)!; down.delete(i); on.release(i, (now - at) / 1000, false); }
      });
    },
  };
}
export type Pad = ReturnType<typeof createPad>;
