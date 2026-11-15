import * as T from 'three';
import { HOLO, sparks } from './holo';

// What a rank looks like in the world, without a panel (kit/peal.ts): a peal of light-bells that rings into being
// over the hero, one more bell per step, rising in an arc and swinging as they ring, then fading; and the rank's word,
// rising once in gold. Wherever the hero is (an isle without a belfry too). One instanced draw for the bells, one for
// the motes, one for the word. `motes` scales down by quality tier (fewer particles), never the idea.

const MAX = 8;
/** the rank's word: gold letters with a dark rim and a glow, readable over a bright sky or a dark sea */
const goldCache = new Map<string, { tex: T.CanvasTexture; aspect: number }>();
export function goldWordTexture(text: string) {
  const hit = goldCache.get(text); if (hit) return hit;
  const c = document.createElement('canvas'), g = c.getContext('2d')!, font = '900 104px Trebuchet MS, Arial, sans-serif'; g.font = font;
  c.width = Math.min(2048, Math.ceil(g.measureText(text).width) + 80); c.height = 160;
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const x = c.width / 2, y = c.height / 2 + 6;
  g.shadowColor = 'rgba(255,190,60,.95)'; g.shadowBlur = 26; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(70,32,4,.92)'; g.lineWidth = 14; g.strokeText(text, x, y); g.shadowBlur = 0;
  const gr = g.createLinearGradient(0, y - 52, 0, y + 52); gr.addColorStop(0, '#fff8d2'); gr.addColorStop(.45, '#ffd75a'); gr.addColorStop(1, '#f39a12');
  g.fillStyle = gr; g.fillText(text, x, y);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const out = { tex, aspect: c.width / c.height }; goldCache.set(text, out); return out;
}
function bellGeometry() {
  // a bell's profile, mouth down: crown, waist, flare, lip
  const pts = [[0, .36], [.07, .35], [.11, .3], [.12, .2], [.14, .1], [.19, .02], [.21, 0], [.2, -.01]].map(([x, y]) => new T.Vector2(x, y));
  const g = new T.LatheGeometry(pts, 14); g.translate(0, -.3, 0);   // pivot at the crown: it swings from there
  return g;
}

export function buildPealBells(scene: T.Scene, o: { camera: T.Camera; motes?: number }) {
  // bells of light, but shaded by the world's own light so they read as bells (a flat gold read as blobs)
  const mat = new T.MeshLambertMaterial({ color: '#ffcf5a', emissive: new T.Color('#c77a12'), emissiveIntensity: .9, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide });
  const bells = new T.InstancedMesh(bellGeometry(), mat, MAX); bells.frustumCulled = false; bells.renderOrder = 12; bells.visible = false; scene.add(bells);
  const fx = sparks(scene, o.motes ?? 40, HOLO.made);
  const live: { at: T.Vector3; born: number; amp: number; phase: number; scale: number }[] = [];
  const words: { m: T.Mesh; born: number; from: T.Vector3; rise: number; life: number }[] = [];
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3();
  let t = 0, last = -1;
  const right = new T.Vector3();
  const api = {
    /** ring `n` bells over `head` (rising: the n-th rings last and highest), each calling `onRing(i)` as it appears */
    peal(head: T.Vector3, n: number, onRing?: (i: number) => void, gap = .16, size = 1) {
      live.length = 0; right.setFromMatrixColumn(o.camera.matrixWorld, 0).setY(0).normalize();
      const k = Math.min(MAX, n);
      for (let i = 0; i < k; i++) {
        const u = k === 1 ? 0 : i / (k - 1) - .5, at = head.clone().addScaledVector(right, size * u * Math.min(2.2, .45 * k)).add(new T.Vector3(0, size * (.55 + .5 * (1 - 4 * u * u) * Math.min(1, k / 3) + i * .05), 0));
        live.push({ at, born: t + i * gap, amp: .5, phase: i * .9, scale: size * (.7 + .35 * (i / Math.max(1, k - 1))) });
      }
      for (let i = 0; i < k; i++) setTimeoutT(i * gap, () => { onRing?.(i); fx.burst(live[i]?.at ?? head, 6, 1.1); });
      last = t + k * gap + 2.4; bells.visible = true;
    },
    /** one soft bell (a right call between steps) */
    soft(head: T.Vector3, onRing?: () => void, size = 1) { live.length = 0; live.push({ at: head.clone().add(new T.Vector3(0, .8 * size, 0)), born: t, amp: .3, phase: 0, scale: .55 * size }); onRing?.(); last = t + 1.6; bells.visible = true; },
    /** the rank's word rises once from the hero, in gold */
    word(head: T.Vector3, text: string, big = false, size = 1) {
      const { tex, aspect } = goldWordTexture(text), h = (big ? .7 : .5) * size;
      const m = new T.Mesh(new T.PlaneGeometry(h * aspect, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      m.renderOrder = 13; scene.add(m); const from = head.clone().add(new T.Vector3(0, .9 * size, 0)); m.position.copy(from); m.scale.setScalar(.2);
      words.push({ m, born: t, from, rise: (big ? 1.5 : 1.1) * size, life: big ? 3 : 2.2 }); fx.burst(from, 14, 1.6);
    },
    get busy() { return bells.visible || words.length > 0; },
    tick(dt: number) {
      t += dt; runTimers(); fx.tick(dt);
      if (bells.visible) {
        const n = live.length; bells.count = n;
        for (let i = 0; i < n; i++) {
          const b = live[i], age = t - b.born, appear = T.MathUtils.clamp(age / .18, 0, 1), fade = T.MathUtils.clamp((last - t) / .8, 0, 1);
          const k = age < 0 ? 0 : appear * fade, swing = age < 0 ? 0 : b.amp * Math.exp(-age * 1.3) * Math.sin(age * 9 + b.phase);
          e.set(0, Math.atan2(o.camera.position.x - b.at.x, o.camera.position.z - b.at.z), swing); q.setFromEuler(e);
          s.setScalar(Math.max(.0001, k * b.scale * (1 + .25 * Math.exp(-Math.max(0, age) * 6)))); p.copy(b.at); p.y += .06 * Math.sin(t * 1.4 + i);
          m4.compose(p, q, s); bells.setMatrixAt(i, m4);
        }
        bells.instanceMatrix.needsUpdate = true;
        mat.opacity = .92 * T.MathUtils.clamp((last - t) / .8, 0, 1);
        if (t > last) { bells.visible = false; live.length = 0; }
      }
      for (let i = words.length - 1; i >= 0; i--) {
        const w = words[i], a = (t - w.born) / w.life;
        if (a >= 1) { scene.remove(w.m); w.m.geometry.dispose(); (w.m.material as T.Material).dispose(); words.splice(i, 1); continue; }   // (the texture is cached by word)
        const ease = 1 - (1 - Math.min(1, a * 1.6)) ** 3;
        w.m.position.copy(w.from).setY(w.from.y + w.rise * ease); w.m.lookAt(o.camera.position);
        w.m.scale.setScalar(a < .12 ? .2 + .95 * (a / .12) : 1.15 - .15 * Math.min(1, (a - .12) * 4));
        (w.m.material as T.MeshBasicMaterial).opacity = a > .7 ? 1 - (a - .7) / .3 : 1;
      }
    },
  };
  // timers on the bells' own clock (paused with the game, driven by simulate() in tests)
  const timers: { at: number; fn: () => void }[] = [];
  function setTimeoutT(sec: number, fn: () => void) { timers.push({ at: t + sec, fn }); }
  function runTimers() { for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
  return api;
}
export type PealBells = ReturnType<typeof buildPealBells>;
