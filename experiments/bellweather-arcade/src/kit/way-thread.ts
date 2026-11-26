// The way drawn into the world: a thread of tiny drifting letters along the walkable path from the player toward the
// current goal, a few metres ahead, fading at both ends. Blind runs 40 and 41 got lost on foot ("walked in circles
// between signs"; "Turn toward the goal pointed me at an edge") while flying was easy because the goal hung in the sky.
// A route drawn into the scene (rather than an arrow or a map) is read at a glance. Game-agnostic: the game gives the
// path (kit/nav.ts findPath) and says when the thread may show; looks come from data.
import * as T from 'three';
import { glyphAtlas } from './dream-air';
import type { XZ } from './nav';

export interface WayThreadData {
  /** letters on the thread (scale down by tier: fewer letters, same design) */
  count: number;
  /** metres between letters */
  gap: number;
  /** the thread starts this far ahead of the player and ends this far (or at the goal) */
  start: number; ahead: number;
  /** letter size and height above the ground, metres */
  size: number; rise: number;
  /** metres a second the letters drift toward the goal */
  speed: number;
  color: string;
  /** letters the thread is made of */
  letters: string;
}
export const WAY_THREAD_DEFAULT: WayThreadData = { count: 16, gap: .55, start: 1.6, ahead: 9, size: .42, rise: .5, speed: .55, color: '#ffd36b', letters: 'aeiouwrdsnltmh' };

export interface Placed { x: number; z: number; d: number; fade: number; i: number; /** heading along the way, radians (atan2 of x, z) */ yaw: number }

/** Pure: where the letters sit along `pts` (pts[0] is the player) at drift `phase` (metres), with a fade for each.
 *  Letters run from `start` to the end of the path or `ahead`, whichever is nearer, and wrap so the flow never stops. */
export function placeAlong(pts: XZ[], o: { start: number; ahead: number; gap: number; count: number; phase: number }): Placed[] {
  if (pts.length < 2) return [];
  const seg: number[] = []; let len = 0;
  for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(L); len += L; }
  const end = Math.min(len, o.ahead), span = o.count * o.gap;
  if (end <= o.start + .2 || !(span > 0)) return [];
  const out: Placed[] = [];
  for (let i = 0; i < o.count; i++) {
    const d = o.start + ((((i * o.gap + o.phase) % span) + span) % span);
    if (d > end) continue;
    let rest = d, k = 0; while (k < seg.length - 1 && rest > seg[k]) { rest -= seg[k]; k++; }
    const f = seg[k] > 0 ? Math.min(1, rest / seg[k]) : 0, a = pts[k], b = pts[k + 1];
    const fadeIn = Math.min(1, (d - o.start) / .7), fadeOut = Math.min(1, (end - d) / 1.4);
    out.push({ x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, d, fade: Math.max(0, Math.min(fadeIn, fadeOut)), i, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) });
  }
  return out;
}

export interface WayThread {
  /** the way to show (player first) and the ground height; null hides it */
  set(path: XZ[] | null, y: number): void;
  /** call every frame; `show` false fades it out (cutscenes, dialogue, the engine view, flight) */
  tick(dt: number, show: boolean, time: number): void;
  readonly visible: boolean;
}

export function createWayThread(scene: T.Scene, data: Partial<WayThreadData> = {}): WayThread {
  const D: WayThreadData = { ...WAY_THREAD_DEFAULT, ...data };
  const atlas = glyphAtlas(D.letters);
  // Standing letters (sprites). Tried 26 Nov: letters lying on the ground were foreshortened to slivers and hidden by
  // grass; standing ones hide behind Zip only where the way runs straight ahead, which is where it is least needed.
  const sprites = Array.from({ length: D.count }, (_, i) => {
    const map = atlas.clone(); map.repeat.set(.25, .25); const cell = 2 + (i * 5) % 14;
    map.offset.set((cell % 4) * .25, 1 - .25 - Math.floor(cell / 4) * .25);
    // normal blending: an additive glow vanished over sunlit grass and stone (the first frames, 26 Nov)
    const m = new T.SpriteMaterial({ map, color: D.color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const s = new T.Sprite(m); s.scale.setScalar(D.size); s.visible = false; s.renderOrder = 3; s.name = 'way-thread'; scene.add(s); return s;
  });
  let path: XZ[] | null = null, y = 0, alpha = 0, phase = 0;
  return {
    set(p, yy) { path = p && p.length > 1 ? p : null; y = yy; },
    tick(dt, show, time) {
      alpha += ((show && path ? 1 : 0) - alpha) * Math.min(1, dt * (show ? 2.5 : 5));
      phase += dt * D.speed;
      if (alpha < .01 || !path) { for (const s of sprites) s.visible = false; return; }
      const placed = placeAlong(path, { start: D.start, ahead: D.ahead, gap: D.gap, count: D.count, phase });
      const used = new Set<number>();
      for (const q of placed) {
        const s = sprites[q.i]; used.add(q.i); s.visible = true;
        s.position.set(q.x, y + D.rise + Math.sin(time * 2.1 + q.i * 1.7) * .05, q.z);
        (s.material as T.SpriteMaterial).opacity = alpha * q.fade;
      }
      for (let i = 0; i < sprites.length; i++) if (!used.has(i)) sprites[i].visible = false;
    },
    get visible() { return alpha > .01 && !!path; },
  };
}
