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
  /** metres to the right of the way (walking it): straight ahead, a thread on the way itself hides behind the player
   *  and the bubbles over their head (26 Nov frames, the Sunward approach) */
  side: number;
  /** metres a second the letters drift toward the goal */
  speed: number;
  color: string;
  /** the soft disc behind each letter (contrast on pale stone and sky) and how opaque it is */
  halo: string; haloOpacity: number;
  /** each metre along the way, a letter is drawn this much larger (the far end still reads) */
  grow: number;
  /** letters the thread is made of */
  letters: string;
}
export const WAY_THREAD_DEFAULT: WayThreadData = { count: 12, gap: .8, start: 1.6, ahead: 9, size: .42, rise: .6, side: .55, speed: .55, color: '#ffd36b', halo: '#1d2b45', haloOpacity: .3, grow: .07, letters: 'aeiouwrdsnltmh' };

export interface Placed { x: number; z: number; d: number; fade: number; i: number; /** heading along the way, radians (atan2 of x, z) */ yaw: number;
  /** 0..1: how far out to the side the letter may sit (1 along the way; it closes onto the way over its last 1.5 m, at the goal) */ side: number }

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
    out.push({ x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, d, fade: Math.max(0, Math.min(fadeIn, fadeOut)), i, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), side: Math.min(1, Math.max(0, (len - d) / 1.5)) });
  }
  return out;
}

export interface WayThread {
  /** the way to show (player first) and the ground height; null hides it */
  set(path: XZ[] | null, y: number): void;
  /** call every frame; `show` false fades it out (cutscenes, dialogue, the engine view, flight) */
  tick(dt: number, show: boolean, time: number): void;
  readonly visible: boolean;
  /** letters showing now (a test hook) */
  readonly shown: number;
}

export function createWayThread(scene: T.Scene, data: Partial<WayThreadData> = {}): WayThread {
  const D: WayThreadData = { ...WAY_THREAD_DEFAULT, ...data };
  const atlas = glyphAtlas(D.letters);
  // One draw for the whole thread: points that stand facing the camera (sprites were one draw a letter). Tried 26 Nov:
  // letters lying on the ground were foreshortened to slivers and hidden by grass; an additive glow vanished over sunlit
  // grass and stone; plain gold letters were lost on pale stone in motion. Now each letter sits on a soft dark disc (it
  // reads on sand and on sky alike) and letters further along are drawn larger, so the far end still reads.
  const n = D.count, pos = new Float32Array(n * 3), cell = new Float32Array(n), alp = new Float32Array(n), size = new Float32Array(n);
  for (let i = 0; i < n; i++) cell[i] = 2 + (i * 5) % 14;
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aCell', new T.BufferAttribute(cell, 1));
  geo.setAttribute('aAlpha', new T.BufferAttribute(alp, 1)); geo.setAttribute('aSize', new T.BufferAttribute(size, 1));
  const mat = new T.ShaderMaterial({
    uniforms: { uMap: { value: atlas }, uScale: { value: 300 }, uInk: { value: new T.Color(D.color) }, uHalo: { value: new T.Color(D.halo) }, uHaloA: { value: D.haloOpacity } },
    vertexShader: `attribute float aCell; attribute float aAlpha; attribute float aSize; uniform float uScale; varying float vCell; varying float vAlpha;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vCell = aCell; vAlpha = aAlpha;
        gl_PointSize = aAlpha > 0.004 ? aSize * uScale / max(-mv.z, 0.05) : 0.0; }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uInk; uniform vec3 uHalo; uniform float uHaloA; varying float vCell; varying float vAlpha;
      void main() { vec2 pc = gl_PointCoord; float c = floor(vCell + 0.5), cx = mod(c, 4.0), cy = floor(c / 4.0);
        float g = texture2D(uMap, vec2((cx + pc.x) * 0.25, 1.0 - (cy + pc.y) * 0.25)).a;
        float r = length(pc - 0.5), halo = (1.0 - smoothstep(0.2, 0.42, r)) * uHaloA, ink = smoothstep(0.45, 0.85, g);
        float a = clamp(max(halo, ink), 0.0, 1.0) * vAlpha; if (a < 0.004) discard;
        gl_FragColor = vec4(mix(uHalo, uInk, ink), a); }`,
    transparent: true, depthWrite: false, toneMapped: false,
  });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 3; pts.name = 'way-thread'; pts.visible = false;
  // pixels a metre at one metre from the lens, for whatever target is being drawn (the post chain may draw smaller)
  const v2 = new T.Vector2();
  pts.onBeforeRender = (r, _s, cam) => { const t = r.getRenderTarget(), h = t ? t.height : r.getDrawingBufferSize(v2).y, fov = (cam as T.PerspectiveCamera).fov ?? 50;
    mat.uniforms.uScale.value = h * .5 / Math.tan(fov * Math.PI / 360); };
  // points are never picked: a probe or a tap raycasting the scene passes through the thread
  pts.raycast = () => {};
  scene.add(pts);
  let path: XZ[] | null = null, y = 0, alpha = 0, phase = 0;
  return {
    set(p, yy) { path = p && p.length > 1 ? p : null; y = yy; },
    tick(dt, show, time) {
      alpha += ((show && path ? 1 : 0) - alpha) * Math.min(1, dt * (show ? 2.5 : 5));
      phase += dt * D.speed;
      if (alpha < .01 || !path) { pts.visible = false; return; }
      pts.visible = true; alp.fill(0);
      for (const q of placeAlong(path, { start: D.start, ahead: D.ahead, gap: D.gap, count: D.count, phase })) {
        pos[q.i * 3] = q.x - Math.cos(q.yaw) * D.side * q.side; pos[q.i * 3 + 1] = y + D.rise + Math.sin(time * 2.1 + q.i * 1.7) * .05; pos[q.i * 3 + 2] = q.z + Math.sin(q.yaw) * D.side * q.side;
        alp[q.i] = alpha * q.fade; size[q.i] = D.size * (1 + D.grow * q.d);
      }
      for (const k of ['position', 'aAlpha', 'aSize']) (geo.getAttribute(k) as T.BufferAttribute).needsUpdate = true;
    },
    get visible() { return alpha > .01 && !!path; },
    get shown() { return pts.visible ? alp.filter(a => a > .01).length : 0; },
  };
}
