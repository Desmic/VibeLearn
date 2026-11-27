// A frame-rate cap and the resolution range a player may choose (task P). A cap never lowers the look: it only
// leaves out frames, so a phone with a 90 or 120 Hz screen spends less heat and battery on frames it does not need
// (and keeps its resolution up for longer). Game-agnostic; the pure parts are tested in kittest.

/** the player's frame-rate choice: Auto, 30, 60 or as fast as the screen goes */
export type CapChoice = 'auto' | 30 | 60 | 'max';
/** settings store numbers: -1 Auto, 0 as fast as the screen, else the fps */
export const capFromNumber = (n: number): CapChoice => n === 30 ? 30 : n === 60 ? 60 : n === 0 ? 'max' : 'auto';
export const capToNumber = (c: CapChoice): number => c === 'auto' ? -1 : c === 'max' ? 0 : c;

/** the screen's refresh rate from frame intervals (ms) taken while nothing held the frames back: the quick end of
 *  them (a slow frame only lengthens an interval), snapped to a common step; 0 when there are too few */
export function refreshFrom(intervals: number[]): number {
  const s = intervals.filter(x => x > 2 && x < 100).sort((a, b) => a - b);
  if (s.length < 20) return 0;
  const hz = 1000 / s[Math.floor(s.length * .1)];
  return [30, 48, 60, 72, 75, 90, 100, 120, 144, 165, 240].reduce((b, x) => Math.abs(x - hz) < Math.abs(b - hz) ? x : b, 60);
}
/** the cap in fps (0: none). Auto caps at 60 on a phone whose screen runs faster than 60 Hz, and nowhere else */
export function capFps(choice: CapChoice, phone: boolean, refreshHz: number): number {
  if (choice === 'auto') return phone && refreshHz > 65 ? 60 : 0;
  return choice === 'max' ? 0 : choice;
}

/** lets through the frames that keep to `fps` on average (each due 1000/fps after the one before; a little early is
 *  on time, so a 120 Hz screen gives an even 60, a 144 Hz one 60 on average). fps 0: every frame */
export function frameGate() {
  let due = -1;
  return (now: number, fps: number): boolean => {
    if (!(fps > 0)) { due = -1; return true; }
    const iv = 1000 / fps;
    if (due < 0 || now - due > iv) { due = now + iv; return true; }   // the first frame, or fallen behind: start again
    if (now < due - 1.5) return false;
    due += iv; return true;
  };
}

/** the resolution (pixel ratio) a player may choose on a tier: from its floor to its ceiling, never above what the
 *  screen shows (devicePixelRatio); a screen under the floor gets its own density only */
export function resRange(tierMin: number, tierMax: number, dpr: number): { min: number; max: number } {
  const max = Math.min(tierMax, Math.max(dpr, .5)), min = Math.min(tierMin, max);
  return { min: +min.toFixed(2), max: +max.toFixed(2) };
}
