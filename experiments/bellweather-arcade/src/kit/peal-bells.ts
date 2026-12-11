import * as T from 'three';
import { HOLO, sparks } from './holo';

// What a rank looks like in the world, without a panel (kit/peal.ts): a peal of light-bells that rings into being
// over the hero, one more bell per step, rising in an arc and swinging as they ring, then fading; and the rank's word,
// rising once in gold. Wherever the hero is (an isle without a belfry too). One instanced draw for the bells, one for
// the motes, one for the word. `motes` scales down by quality tier (fewer particles), never the idea.

const MAX = 8;
type Rect = { left: number; top: number; right: number; bottom: number };
type RiseBell = { sx: number; sy: number; born: number; phase: number; scale: number };
/** the rank's word: gold letters with a dark rim and a glow, readable over a bright sky or a dark sea. `style`: another
 *  ink for the same painted letters (task J2: a misfire's callout is rose, a combo's teal), and a smaller second line
 *  under the word (`sub`) */
export interface WordStyle { fill?: [string, string, string]; glow?: string; rim?: string; sub?: string;
  /** the word drawn as an outline only (its rim, then a line in its gold, nothing inside): a goal not yet earned beside the
   *  full one that is (the line under it stays written in full) */
  outline?: boolean }
const goldCache = new Map<string, { tex: T.CanvasTexture; aspect: number }>();
export function goldWordTexture(text: string, style: WordStyle = {}) {
  const key = style.fill || style.sub ? JSON.stringify([text, style]) : text, hit = goldCache.get(key); if (hit) return hit;
  const c = document.createElement('canvas'), g = c.getContext('2d')!, font = '900 104px Trebuchet MS, Arial, sans-serif', subFont = '800 52px Trebuchet MS, Arial, sans-serif'; g.font = font;
  let w = g.measureText(text).width; if (style.sub) { g.font = subFont; w = Math.max(w, g.measureText(style.sub).width); }
  c.width = Math.min(2048, Math.ceil(w) + 80); c.height = style.sub ? 236 : 160;
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; const x = c.width / 2, y = 80 + 6;
  const [f0, f1, f2] = style.fill ?? ['#fff8d2', '#ffd75a', '#f39a12'];
  g.shadowColor = style.glow ?? 'rgba(255,190,60,.95)'; g.shadowBlur = 26; g.lineJoin = 'round';
  g.strokeStyle = style.rim ?? 'rgba(70,32,4,.92)'; g.lineWidth = 14; g.strokeText(text, x, y); g.shadowBlur = 0;
  const gr = g.createLinearGradient(0, y - 52, 0, y + 52); gr.addColorStop(0, f0); gr.addColorStop(.45, f1); gr.addColorStop(1, f2);
  if (style.outline) { g.strokeStyle = gr; g.lineWidth = 6; g.strokeText(text, x, y); } else { g.fillStyle = gr; g.fillText(text, x, y); }
  if (style.sub) {
    const sy = 190; g.font = subFont; g.shadowColor = style.glow ?? 'rgba(255,190,60,.95)'; g.shadowBlur = 14;
    g.lineWidth = 9; g.strokeText(style.sub, x, sy); g.shadowBlur = 0; g.fillStyle = f0; g.fillText(style.sub, x, sy);
  }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const out = { tex, aspect: c.width / c.height }; goldCache.set(key, out); return out;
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
  // the step-up: a word and its bells locked to the screen (their own bells, so a world peal can ring at once)
  const riseMat = new T.MeshStandardMaterial({ color: '#ffc94a', emissive: new T.Color('#7a3c06'), emissiveIntensity: .55, metalness: .55, roughness: .32, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide });
  const riseBells = new T.InstancedMesh(bells.geometry, riseMat, MAX); riseBells.frustumCulled = false; riseBells.renderOrder = 60; riseBells.visible = false; scene.add(riseBells);
  let lastTry: { wpx: number; hpx: number; tried: { col: number; band: number; cx: number; cy: number; refused: 'edge' | number | null }[] } | null = null;
  let rising: { m: T.Mesh; mat: T.MeshBasicMaterial; u: { reveal: { value: number }; glow: { value: number } }; born: number; secs: number; sx: number; sy: number; to: number; d: number; bells: RiseBell[]; pick: (near: number) => number; check: number } | null = null;
  const sv = new T.Vector3(), zAxis = new T.Vector3(0, 0, 1);
  /** a point in front of the camera: x, y in screen units (-1..1), `d` metres out */
  const screenAt = (x: number, y: number, d: number, out = new T.Vector3()) => {
    const c = o.camera as T.PerspectiveCamera, h = Math.tan(c.fov * Math.PI / 360) * d;
    return out.set(x * h * c.aspect, y * h, -d).applyMatrix4(c.matrixWorld);
  };
  // screen-locked for real: transforms are kept in the camera's space and joined to the camera as it is drawn
  // (after this frame's camera move), so the word and bells never trail a turning camera by a frame
  const local = (x: number, y: number, d: number, out = new T.Vector3()) => { const c = o.camera as T.PerspectiveCamera, h = Math.tan(c.fov * Math.PI / 360) * d; return out.set(x * h * c.aspect, y * h, -d); };
  riseBells.matrixAutoUpdate = false;
  riseBells.onBeforeRender = (_r, _s, cam) => { riseBells.matrixWorld.copy(cam.matrixWorld); };
  const endRise = () => { if (!rising) return; scene.remove(rising.m); rising.m.geometry.dispose(); rising.mat.dispose(); rising = null; riseBells.visible = false; };
  const tickRise = (dt: number) => {
    if (!rising) return;
    const r = rising, a = t - r.born, end = r.secs, out = T.MathUtils.clamp((a - end) / .4, 0, 1);
    if (out >= 1) { endRise(); return; }
    const ease = (x: number) => 1 - (1 - x) ** 3, rv = T.MathUtils.clamp(a / .38, 0, 1);
    r.u.reveal.value = rv;
    const after = Math.max(0, a - .38), pulse = a < .38 ? .86 + .2 * ease(rv) : 1.06 + .07 * Math.sin(after * 13) * Math.exp(-after * 1.6) - .06 * Math.min(1, after * 2);
    r.u.glow.value = a < .38 ? .4 * rv : .9 * Math.exp(-after * 2.4) * (.6 + .4 * Math.cos(after * 13));
    if (t > r.check) { r.check = t + .1; r.to = r.pick(r.to); }
    const was = r.sy; r.sy += (r.to - r.sy) * Math.min(1, dt * 12); for (const b of r.bells) b.sy += r.sy - was;
    local(r.sx, r.sy, r.d, r.m.position); r.m.quaternion.identity();
    r.m.scale.setScalar(pulse * (1 - .25 * out)); r.m.updateMatrix(); r.mat.opacity = 1 - out;
    riseBells.count = r.bells.length;
    for (let i = 0; i < r.bells.length; i++) {
      const b = r.bells[i], ba = t - b.born, appear = ba < 0 ? 0 : T.MathUtils.clamp(ba / .16, 0, 1);
      const swing = ba < 0 ? 0 : .62 * Math.exp(-ba * .8) * Math.sin(ba * 7.5 + b.phase);
      q.setFromAxisAngle(zAxis, swing);
      s.setScalar(Math.max(.0001, appear * (1 - out) * b.scale * (1 + .3 * Math.exp(-Math.max(0, ba) * 7))));
      m4.compose(local(r.sx + b.sx, b.sy, r.d, sv), q, s); riseBells.setMatrixAt(i, m4);
    }
    riseBells.instanceMatrix.needsUpdate = true; riseMat.opacity = .95 * (1 - out);
  };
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
    /** a step up (task H0, run 39: the rise must be an event nobody can miss, without a panel): the rank's word
     *  big in the middle of the view, written in with a bright pen and pulsing, with the step's bells swinging over
     *  it; locked to the screen (the camera may turn). `avoid`: screen rects (CSS px) of prompts and bubbles it must
     *  keep clear of; it takes the first free height of `bands` (-1..1, bottom to top), in the first of `cols` (-1..1, left
     *  to right; default the middle) that has one: a short landscape screen may have room only beside its hero. */
    rise(text: string, n: number, opt: { secs?: number; avoid?: () => Rect[]; bands?: number[]; cols?: number[]; onRing?: (i: number) => void; style?: WordStyle; scale?: number } = {}) {
      endRise(); const cam = o.camera as T.PerspectiveCamera, secs = opt.secs ?? 1.4, d = 6;
      const H = Math.tan(cam.fov * Math.PI / 360) * d, W = H * cam.aspect;
      const { tex, aspect } = goldWordTexture(text, opt.style);
      // as wide as 66% of the view at most (a portrait phone); the letters about a sixth of its height (landscape)
      // (`scale`: a smaller callout in the same hand; a second line makes the texture taller, not the letters bigger)
      const tall = opt.style?.sub ? 236 / 160 : 1, h = Math.min(.34 * 2 * H * tall, .66 * 2 * W / aspect) * (opt.scale ?? 1);
      const vw = innerWidth, vh = innerHeight;
      const wpx = h * aspect / (2 * W) * vw * 1.12, hpx = h / (2 * H) * vh * 1.12, bellPx = hpx * .5;   // (room for the pulse)
      const free = (y: number, rects: Rect[], x = 0) => { const cy = (1 - y) / 2 * vh, cx = (1 + x) / 2 * vw, top = cy - hpx / 2 - bellPx - 6, bot = cy + hpx / 2 + 6, l = cx - wpx / 2 - 6, r = cx + wpx / 2 + 6;
        return top > 0 && bot < vh && l > 0 && r < vw && !rects.some(q => q.right > l && q.left < r && q.bottom > top && q.top < bot); };
      const bands = opt.bands ?? [.18, .34, 0, .5, -.18, -.36];
      // (task P1-W, for tests: every place it can take and what refuses each: 'edge' (off the screen), or the index of the rect)
      const why = (y: number, rects: Rect[], x = 0) => { const cy = (1 - y) / 2 * vh, cx = (1 + x) / 2 * vw, top = cy - hpx / 2 - bellPx - 6, bot = cy + hpx / 2 + 6, l = cx - wpx / 2 - 6, r = cx + wpx / 2 + 6;
        if (!(top > 0 && bot < vh && l > 0 && r < vw)) return 'edge'; const i = rects.findIndex(q => q.right > l && q.left < r && q.bottom > top && q.top < bot); return i < 0 ? null : i; };
      // a prompt or a bubble can appear while it shows: then it moves to the nearest free height
      const cols = opt.cols ?? [0], first = opt.avoid?.() ?? [], sx = cols.find(x => bands.some(y => free(y, first, x))) ?? cols[0];
      const pick = (near: number) => { const rects = opt.avoid?.() ?? []; return [...bands].sort((a, b) => Math.abs(a - near) - Math.abs(b - near)).find(y => free(y, rects, sx)) ?? near; };
      const sy = [bands[0]].concat(bands).find(y => free(y, first, sx)) ?? bands[0];
      lastTry = { wpx: Math.round(wpx), hpx: Math.round(hpx + bellPx), tried: cols.flatMap(x => bands.map(y => ({ col: x, band: y, cx: Math.round((1 + x) / 2 * vw), cy: Math.round((1 - y) / 2 * vh), refused: why(y, first, x) }))) };
      const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
      const u = { reveal: { value: 0 }, glow: { value: 0 } };
      mat.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = 'uniform float reveal; uniform float glow;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          { float w = .08, r = reveal * (1. + w), x = vMapUv.x;
            float shown = 1. - smoothstep(r - w, r, x);
            float pen = (1. - step(1., reveal)) * exp(-pow((x - r + w * .5) / .025, 2.)) * smoothstep(.12, .3, vMapUv.y) * smoothstep(.88, .7, vMapUv.y);
            diffuseColor.rgb = diffuseColor.rgb * (1. + glow) + pen * vec3(1., .86, .5) * 2.2;
            diffuseColor.a = max(diffuseColor.a * shown, pen * .9); }`);
      };
      mat.customProgramCacheKey = () => 'peal-rise';
      const m = new T.Mesh(new T.PlaneGeometry(h * aspect, h), mat); m.renderOrder = 60; m.frustumCulled = false; m.matrixAutoUpdate = false; m.onBeforeRender = (_r, _s, cam) => { m.matrixWorld.multiplyMatrices(cam.matrixWorld, m.matrix); }; scene.add(m);
      const k = Math.min(MAX, n), bs: RiseBell[] = [];
      for (let i = 0; i < k; i++) { const uu = k === 1 ? 0 : i / (k - 1) - .5; bs.push({ sx: (i - (k - 1) / 2) * .4 * h / W, sy: sy + (h / H) * (.62 + .12 * (1 - 4 * uu * uu)), born: t + .1 + i * .12, phase: i * 1.1, scale: h * (.6 + .18 * (i / Math.max(1, k - 1))) }); }
      rising = { m, mat, u, born: t, secs, sx, sy, to: sy, d, bells: bs, pick, check: 0 };
      for (let i = 0; i < k; i++) setTimeoutT(.1 + i * .12, () => { opt.onRing?.(i); fx.burst(screenAt(sx + bs[i].sx, bs[i].sy, d), 5, .9); });
      setTimeoutT(.34, () => fx.burst(screenAt(sx, sy, d), 18, 1.6));
      riseBells.visible = true; tickRise(0);
      return sy;
    },
    /** (task P1-W, for tests) the places the last step-up could take and what refused each (an index into its `avoid` rects) */
    get lastTry() { return lastTry; },
    /** take the step-up's word away now (a host that finds it would cover something it must not) */
    endRise() { endRise(); },
    /** the step-up's screen box (CSS px: the word and its bells), or null; for tests */
    riseBox() {
      if (!rising) return null; const g = rising.m.geometry as T.PlaneGeometry, hw = g.parameters.width / 2 * rising.m.scale.x, hh = g.parameters.height / 2 * rising.m.scale.y;
      const pts = [[-hw, -hh], [hw, -hh], [-hw, hh * 2], [hw, hh * 2]].map(([x, y]) => new T.Vector3(x, y, 0).add(rising!.m.position).applyMatrix4(o.camera.matrixWorld).project(o.camera));
      const xs = pts.map(p => (p.x + 1) / 2 * innerWidth), ys = pts.map(p => (1 - p.y) / 2 * innerHeight);
      return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
    },
    /** seconds the step-up still shows (so the host keeps its own words clear of it) */
    get rising() { return rising ? Math.max(0, rising.born + rising.secs + .4 - t) : 0; },
    get busy() { return bells.visible || words.length > 0 || !!rising; },
    tick(dt: number) {
      t += dt; runTimers(); fx.tick(dt); tickRise(dt);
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

/** the rank, kept on the hero (task H0): small lit bells sewn along something that moves with him (a scarf), one
 *  per bell of the step reached, so the rank is in the world without a panel. `slots`: where each bell hangs, in
 *  the space of the part it hangs from (filled in order). A newly lit bell swings and flares. */
export function buildCharms(slots: { parent: T.Object3D; at: T.Vector3 }[], size = .2) {
  const geo = bellGeometry().scale(size, size, size);
  const mat = new T.MeshLambertMaterial({ color: '#ffd46a', emissive: new T.Color('#e8941e'), emissiveIntensity: 1.1 });
  const rim = new T.MeshBasicMaterial({ color: '#fff1c0', transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const glowGeo = new T.SphereGeometry(size * .2, 8, 6);
  const all = slots.map(sl => {
    const g = new T.Group(); g.name = 'peal-charm'; g.position.copy(sl.at); g.visible = false;
    const b = new T.Mesh(geo, mat); b.castShadow = false; g.add(b);
    const h = new T.Mesh(glowGeo, rim); h.position.y = -size * .25; h.renderOrder = 3; g.add(h);
    sl.parent.add(g); return { g, b, h, ring: 0, phase: Math.random() * 6 };
  });
  let shown = 0, t = 0;
  return {
    get count() { return shown; },
    /** show `n` bells; `ring`: the new ones swing and flare */
    set(n: number, ring = false) { n = Math.max(0, Math.min(all.length, n)); all.forEach((c, i) => { c.g.visible = i < n; if (ring && i >= shown && i < n) c.ring = 1; }); shown = n; },
    tick(dt: number, sway = 0, hide = false) {
      t += dt;
      for (const [i, c] of all.entries()) {
        c.g.visible = i < shown && !hide; if (!c.g.visible) continue; c.ring = Math.max(0, c.ring - dt * .7);
        c.g.rotation.z = (.08 + .5 * c.ring) * Math.sin(t * (2.2 + 4 * c.ring) + c.phase) + sway * .3; c.g.rotation.x = .05 * Math.sin(t * 1.7 + c.phase);
        const k = 1 + .6 * c.ring; c.h.scale.setScalar(k * (1 + .12 * Math.sin(t * 3 + c.phase))); rim.opacity = .5;
      }
    },
  };
}
export type Charms = ReturnType<typeof buildCharms>;
