// The way shown by the world (task P1-Y3; blind runs 51-53: "where did the gate go, I keep losing it", the view taken away by
// the goal arrow): motes of light lifting off the walkable way from the player toward the goal, brightest at the player's
// feet and thinning with distance. The game gives the way (kit/nav.ts findPath, player first), its colour, and how strongly
// to show it (0..1: standing still, a new goal, a press of the goal button; faint while walking well toward the goal).
// One draw (points). Game-agnostic: looks and timings are data.
import * as T from 'three';
import type { XZ } from './nav';

export interface WayMotesData {
  /** motes along the way, metres between them, how far ahead they reach, and where the first sits */
  count: number; gap: number; ahead: number; start: number;
  /** mote size (metres at 1 m from the lens), how high they lift over the ground and how fast (m/s) they drift toward the goal */
  size: number; lift: number; speed: number;
  /** brightness at the player's end and at the far end (0..1 of the strength), and the soft dark rim's opacity (reads on
   *  pale stone and on sky) */
  near: number; far: number; rim: number;
  /** seconds the strength takes to rise and to fall */
  rise: number; fall: number;
}
export const WAY_MOTES_DEFAULT: WayMotesData = { count: 26, gap: .42, ahead: 10, start: .45, size: .3, lift: .3, speed: .7, near: 1, far: .2, rim: .45, rise: .25, fall: .7 };

export interface WayMotes {
  /** the way (player first) and the ground height; null: none */
  set(path: XZ[] | null, y: number, color?: string): void;
  /** every frame: how strongly to show it now (0 hides) */
  tick(dt: number, strength: number, time: number): void;
  readonly strength: number;
  /** the motes drawn now: [x, y, z, alpha] (a test hook) */
  drawn(): [number, number, number, number][];
}

export function createWayMotes(scene: T.Scene, data: Partial<WayMotesData> = {}): WayMotes {
  const D: WayMotesData = { ...WAY_MOTES_DEFAULT, ...data };
  const n = D.count, pos = new Float32Array(n * 3), alp = new Float32Array(n);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aAlpha', new T.BufferAttribute(alp, 1));
  const mat = new T.ShaderMaterial({
    uniforms: { uColor: { value: new T.Color('#ffd36b') }, uSize: { value: D.size }, uScale: { value: 300 }, uRim: { value: D.rim } },
    vertexShader: `attribute float aAlpha; uniform float uSize; uniform float uScale; varying float vA;
      void main() { vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uSize * uScale / max(.3, -mv.z), 3.0, 72.0); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uRim; varying float vA;
      void main() { vec2 c = gl_PointCoord - .5; float r = length(c) * 2.0; if (r > 1.0) discard;
        float core = smoothstep(.7, .15, r), rim = smoothstep(1.0, .6, r) * (1.0 - core);
        vec3 col = mix(vec3(.1, .08, .16), min(vec3(1.0), uColor * 1.35 + .2), core); float a = (core + rim * uRim) * vA; if (a < .01) discard; gl_FragColor = vec4(col, a); }`,
    transparent: true, depthWrite: false,
  });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 4; pts.visible = false; pts.name = 'way-motes'; pts.raycast = () => {}; scene.add(pts);
  // pixels a metre at one metre from the lens, for whatever target is being drawn (as kit/way-thread.ts)
  const v2 = new T.Vector2();
  pts.onBeforeRender = (r, _s, cam) => { const t = r.getRenderTarget(), h = t ? t.height : r.getDrawingBufferSize(v2).y, fov = (cam as T.PerspectiveCamera).fov ?? 50; mat.uniforms.uScale.value = h * .5 / Math.tan(fov * Math.PI / 360); };
  let path: XZ[] | null = null, y0 = 0, s = 0, phase = 0;
  const segs: number[] = [];
  return {
    set(p, y, color) { path = p && p.length >= 2 ? p : null; y0 = y; if (color) (mat.uniforms.uColor.value as T.Color).set(color);
      segs.length = 0; if (path) for (let i = 1; i < path.length; i++) segs.push(Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); },
    tick(dt, strength, time) {
      const want = path ? Math.max(0, Math.min(1, strength)) : 0;
      s += (want - s) * Math.min(1, dt / (want > s ? D.rise : D.fall)); if (s < .01 && want === 0) s = 0;
      pts.visible = s > 0; if (!pts.visible || !path) return;
      phase = (phase + dt * D.speed) % D.gap;
      const len = segs.reduce((a, b) => a + b, 0), end = Math.min(len, D.ahead);
      for (let i = 0; i < n; i++) {
        const d = D.start + i * D.gap + phase; let a = 0, x = 0, z = 0, y = y0;
        if (d < end) { let rest = d, k = 0; while (k < segs.length - 1 && rest > segs[k]) { rest -= segs[k]; k++; } const f = segs[k] > 0 ? Math.min(1, rest / segs[k]) : 0, A = path[k], B = path[k + 1];
          x = A[0] + (B[0] - A[0]) * f; z = A[1] + (B[1] - A[1]) * f;
          const u = d / D.ahead, lift = ((time * .9 + i * .37) % 1); y = y0 + .08 + lift * D.lift;
          a = s * (D.near + (D.far - D.near) * Math.min(1, u)) * (.55 + .45 * Math.sin(lift * Math.PI)) * Math.min(1, (end - d) / .8) * Math.min(1, (d - D.start + .1) / .5); }
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; alp[i] = Math.max(0, a); }
      (geo.getAttribute('position') as T.BufferAttribute).needsUpdate = true; (geo.getAttribute('aAlpha') as T.BufferAttribute).needsUpdate = true;
    },
    get strength() { return s; },
    drawn() { const out: [number, number, number, number][] = []; if (!pts.visible) return out; for (let i = 0; i < n; i++) if (alp[i] > .05) out.push([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], alp[i]]); return out; },
  };
}
