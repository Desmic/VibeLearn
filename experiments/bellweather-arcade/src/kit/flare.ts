import * as T from 'three';

// A burst of soft light at a point (task P1-Y2): a round glow that swells to `size` metres and fades over `secs`, drawn over the
// scene, optionally following a moving point. For a press that must show at once, at any distance (a tap's answer in the world).
// Game-agnostic.
export function buildFlares(scene: T.Scene, max = 6) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  { const c = cv.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  const tex = new T.CanvasTexture(cv);
  const pool = Array.from({ length: max }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); s.visible = false; s.renderOrder = 40; scene.add(s);
    return { s, t: -1, secs: 1, size: 1, follow: null as (() => T.Vector3) | null }; });
  return {
    /** light at `at` (or following `at()`), swelling to `size` m and fading over `secs` */
    flare(at: T.Vector3 | (() => T.Vector3), color: string, size: number, secs: number) {
      const f = pool.find(p => p.t < 0) ?? pool[0]; f.t = 0; f.secs = secs; f.size = size; f.follow = typeof at === 'function' ? at : null;
      if (typeof at !== 'function') f.s.position.copy(at); else f.s.position.copy(at());
      (f.s.material as T.SpriteMaterial).color.set(color); f.s.visible = true; f.s.scale.setScalar(size * .4); (f.s.material as T.SpriteMaterial).opacity = 1;
    },
    tick(dt: number) { for (const f of pool) { if (f.t < 0) continue; f.t += dt; const u = Math.min(1, f.t / f.secs); if (f.follow) f.s.position.copy(f.follow());
      f.s.scale.setScalar(f.size * (.4 + .6 * Math.sqrt(u))); (f.s.material as T.SpriteMaterial).opacity = 1 - u * u; if (u >= 1) { f.t = -1; f.s.visible = false; } } },
  };
}
