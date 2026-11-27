import * as T from 'three';

// A say's payoff: the instant a spoken word is real at its place, something bursts there that can't be missed (blind
// run 46: "I did not see much happen when I said bloom at first, then I turned and saw sprouts and flowers, so that
// clicked a bit late"; the next look came 0.35 s of game time after the tap, and the word was still in the air). A
// payoff is a few parts, each optional, all data (worlds/first-words-opening.ts SAY_SPOTS `payoff`):
//   flash   a bright glow at the place that blooms in a blink and fades (a lantern's flare)
//   ring    a ring of light sweeping out along the ground from it
//   petals  petals (any confetti) thrown up and out, tumbling down
//   streaks streaks shooting up from it (a kite's leap, a gust)
// Objects are named `payoff` with userData.word (tests find them). Game-agnostic; no lights, a handful of draws.

export interface PayoffSpec {
  /** metres over the place the burst centres on */
  y?: number;
  flash?: { color: string; size: number; secs: number };
  ring?: { color: string; radius: number; secs: number };
  petals?: { colors: string[]; count: number; speed: number; up: number; secs: number };
  streaks?: { color: string; count: number; length: number; speed: number; secs: number };
}

let glowTex: T.CanvasTexture | null = null;
const glow = () => {
  if (glowTex) return glowTex;
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d')!;
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.85)'); g.addColorStop(.45, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  // a four-point star over the glow: a sparkle, not a blob
  x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(255,255,255,.9)';
  for (const r of [0, Math.PI / 2]) { x.save(); x.translate(S / 2, S / 2); x.rotate(r); x.beginPath(); x.moveTo(-S * .32, 0); x.quadraticCurveTo(0, -2.5, S * .32, 0); x.quadraticCurveTo(0, 2.5, -S * .32, 0); x.fill(); x.restore(); }
  glowTex = new T.CanvasTexture(cv); glowTex.colorSpace = T.SRGBColorSpace; return glowTex;
};
let ringTex: T.CanvasTexture | null = null;
const ringT = () => {
  if (ringTex) return ringTex;
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d')!;
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.7, 'rgba(255,255,255,.15)'); g.addColorStop(.88, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  ringTex = new T.CanvasTexture(cv); ringTex.colorSpace = T.SRGBColorSpace; return ringTex;
};

interface Live { root: T.Group; t: number; secs: number; tick: (t: number, dt: number) => void; dispose: () => void }

export function buildPayoffs(parent: T.Object3D, camera: T.Camera) {
  const live: Live[] = [];
  const add = (mat: T.Material) => { (mat as T.MeshBasicMaterial).toneMapped = false; return mat; };
  return {
    /** burst at `at` (the ground at the place) for `word` */
    play(word: string, at: T.Vector3, spec: PayoffSpec) {
      const root = new T.Group(); root.name = 'payoff'; root.userData.word = word; root.position.copy(at); parent.add(root);
      const y = spec.y ?? .5, parts: ((t: number, dt: number) => void)[] = [], trash: (() => void)[] = [];
      let secs = 0;
      if (spec.flash) {
        const f = spec.flash; secs = Math.max(secs, f.secs);
        const m = add(new T.SpriteMaterial({ map: glow(), color: f.color, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending })) as T.SpriteMaterial;
        const s = new T.Sprite(m); s.position.y = y; s.renderOrder = 40; root.add(s);
        parts.push(t => { const up = Math.min(1, t / .08), k = 1 - T.MathUtils.smoothstep(t, f.secs * .25, f.secs); s.scale.setScalar(f.size * (.4 + .6 * up) * (1 + .25 * (1 - k))); m.opacity = up * k; m.rotation = t * .8; });
        trash.push(() => m.dispose());
      }
      if (spec.ring) {
        const r = spec.ring; secs = Math.max(secs, r.secs);
        const m = add(new T.MeshBasicMaterial({ map: ringT(), color: r.color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
        const g = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), q = new T.Mesh(g, m); q.position.y = .04; q.renderOrder = 4; root.add(q);
        parts.push(t => { const k = Math.min(1, t / r.secs), e = 1 - (1 - k) ** 3; q.scale.setScalar(Math.max(.01, r.radius * (.15 + .85 * e))); m.opacity = 1 - k; });
        trash.push(() => { g.dispose(); m.dispose(); });
      }
      if (spec.petals) {
        const p = spec.petals; secs = Math.max(secs, p.secs);
        const g = new T.PlaneGeometry(.15, .1), m = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, transparent: true }), im = new T.InstancedMesh(g, m, p.count);
        im.frustumCulled = false; im.renderOrder = 12; root.add(im);
        const ps = Array.from({ length: p.count }, (_, i) => {
          const a = i / p.count * Math.PI * 2 + Math.random() * .5, out = p.speed * (.55 + Math.random() * .6);
          im.setColorAt(i, new T.Color(p.colors[i % p.colors.length]));
          return { pos: new T.Vector3(0, y * .6, 0), v: new T.Vector3(Math.cos(a) * out, p.up * (.6 + Math.random() * .6), Math.sin(a) * out), spin: new T.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9), r: new T.Euler(Math.random() * 6, Math.random() * 6, 0) };
        });
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        const mx = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3();
        parts.push((t, dt) => {
          const fade = 1 - T.MathUtils.smoothstep(t, p.secs * .6, p.secs);
          for (let i = 0; i < ps.length; i++) {
            const o = ps[i]; o.v.y -= 3.2 * dt; o.v.multiplyScalar(1 - Math.min(.9, dt * 1.6)); o.pos.addScaledVector(o.v, dt);
            if (o.pos.y < .05) { o.pos.y = .05; o.v.set(0, 0, 0); }
            o.r.x += o.spin.x * dt; o.r.y += o.spin.y * dt; o.r.z += o.spin.z * dt; q.setFromEuler(o.r);
            sc.setScalar(Math.max(.01, Math.min(1, t / .06)) * (.6 + .4 * fade)); mx.compose(o.pos, q, sc); im.setMatrixAt(i, mx);
          }
          im.instanceMatrix.needsUpdate = true; m.opacity = fade;
        });
        trash.push(() => { g.dispose(); m.dispose(); im.dispose(); });
      }
      if (spec.streaks) {
        const s = spec.streaks; secs = Math.max(secs, s.secs);
        const g = new T.PlaneGeometry(.05, s.length).translate(0, s.length / 2, 0);
        const m = add(new T.MeshBasicMaterial({ color: s.color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
        const st = Array.from({ length: s.count }, (_, i) => {
          const a = i / s.count * Math.PI * 2 + Math.random(), r = .15 + Math.random() * .45, q = new T.Mesh(g, m);
          q.position.set(Math.cos(a) * r, y * .5 + Math.random() * .3, Math.sin(a) * r); q.renderOrder = 41; root.add(q);
          return { q, v: s.speed * (.7 + Math.random() * .6), d: Math.random() * .12 };
        });
        parts.push((t, dt) => {
          const k = 1 - T.MathUtils.smoothstep(t, s.secs * .4, s.secs);
          for (const o of st) { const on = t >= o.d; o.q.visible = on; if (!on) continue; o.q.position.y += o.v * dt; o.q.rotation.y = Math.atan2(camera.position.x - root.position.x - o.q.position.x, camera.position.z - root.position.z - o.q.position.z); o.q.scale.y = Math.min(1, (t - o.d) / .08) * (.5 + .5 * k); }
          m.opacity = k;
        });
        trash.push(() => { g.dispose(); m.dispose(); });
      }
      const L: Live = { root, t: 0, secs, tick: (t, dt) => { for (const p of parts) p(t, dt); }, dispose: () => { parent.remove(root); for (const d of trash) d(); } };
      L.tick(0, 0); live.push(L);
      return root;
    },
    tick(dt: number) {
      for (let i = live.length - 1; i >= 0; i--) { const L = live[i]; L.t += dt; L.tick(L.t, dt); if (L.t >= L.secs) { L.dispose(); live.splice(i, 1); } }
    },
    get active() { return live.length; },
  };
}
export type Payoffs = ReturnType<typeof buildPayoffs>;
