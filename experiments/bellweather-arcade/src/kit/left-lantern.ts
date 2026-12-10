import * as T from 'three';
import { loadProp } from './kit';
import { beam, setHolo } from './holo';
import { buildLumen, type LumenLook } from './lumen';

// A lantern someone left behind for a friend to find: a small paper lantern lying where it fell, lit in its maker's
// colour, a ribbon tied round its top in their knot, a faint shaft of light over it so it is seen from across the
// ground. It holds a message (the game says what and when, kit-free); this file only shows it: how bright it is,
// a flare when it is heard, a call (brighter, the shaft up) when it has more to show, and its light let go: a
// stream of motes that lifts out of it and arcs away to a far place (`release`). Any world with tokens left on a
// trail can use it (breadcrumbs, a rival's calling cards, a lost child's toys). Original design.

export interface LeftLanternOpts {
  /** lit paper and the glow round it */
  paper: string; glow: string;
  /** the ribbon in its maker's knot */
  knot: string;
  /** the authored lantern to dress it in (its meshes named /^Paper/ take the glow); none: a paper ball */
  prop?: string;
  /** its height in metres (default .62) and how far it leans where it fell (radians) */
  size?: number; tilt?: number;
  /** the shaft of light over it (height in metres; 0: none) */
  shaft?: number;
  /** a hard-light lantern instead of paper (kit/lumen.ts): a brass cup lying where it fell, its light floating over it,
   *  the knot tied round the cup; `text` faint inside it */
  lumen?: LumenLook & { text?: string };
}

const glowTex = (() => {
  let tex: T.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!;
    const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, S, S); tex = new T.CanvasTexture(cv); return tex;
  };
})();

export function buildLeftLantern(o: LeftLanternOpts) {
  const size = o.size ?? .62, root = new T.Group(); root.name = 'left-lantern';
  // it leans where it fell: a pivot at its foot
  const body = new T.Group(); body.rotation.z = o.tilt ?? .18; body.rotation.x = (o.tilt ?? .18) * -.4; root.add(body);
  const paper = new T.MeshLambertMaterial({ color: o.paper, emissive: o.glow, emissiveIntensity: .9 });
  const k = size / .62;
  // the stand-in (and the light's centre): a paper ball until the authored lantern loads
  const ball = new T.Mesh(new T.SphereGeometry(.15 * k, 14, 10), paper); ball.position.y = .3 * k; body.add(ball);
  const centre = new T.Object3D(); centre.position.y = .3 * k; body.add(centre);
  const lum = o.lumen ? buildLumen(o.lumen, { size: .5 * k, text: o.lumen.text }) : null;
  if (lum) { lum.root.position.y = .3 * k; body.add(lum.root); ball.visible = false; }
  else if (o.prop) loadProp(o.prop).then(m => {
    // the prop hangs from its hook (its top at y 0, its foot at -.61): stand it on its foot
    m.traverse(x => { const mm = x as T.Mesh; if (mm.isMesh && /^Paper/.test(mm.name)) mm.material = paper; });
    m.scale.setScalar(1.1 * k * .9); m.position.y = .61 * 1.1 * k * .9; body.add(m); ball.visible = false;
  }).catch(() => {});
  // the knot: two loops and two tails, tied round its top
  const rib = new T.MeshLambertMaterial({ color: o.knot, emissive: o.knot, emissiveIntensity: .18, side: T.DoubleSide });
  const knot = new T.Group(); knot.position.set(0, .56 * k, .0); body.add(knot);
  if (lum) { knot.position.y = .02 * k; knot.scale.setScalar(1.5); }   // (round the cup's neck)
  for (const s of [-1, 1]) {
    const loop = new T.Mesh(new T.TorusGeometry(.055 * k, .016 * k, 6, 14), rib); loop.scale.set(1.25, .8, .5); loop.position.set(s * .06 * k, .01 * k, .07 * k); loop.rotation.z = s * .5; knot.add(loop);
    const tail = new T.Mesh(new T.PlaneGeometry(.035 * k, .2 * k), rib); tail.position.set(s * .035 * k, -.09 * k, .08 * k); tail.rotation.z = s * .35; knot.add(tail);
  }
  const nub = new T.Mesh(new T.SphereGeometry(.025 * k, 8, 6), rib); nub.position.set(0, .01 * k, .08 * k); knot.add(nub);
  const band = new T.Mesh(new T.TorusGeometry(.085 * k, .012 * k, 6, 18), rib); band.rotation.x = Math.PI / 2; knot.add(band);
  // its glow: a soft halo that reads at dusk and from across the isle
  const haloMat = new T.SpriteMaterial({ map: glowTex(), color: o.glow, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending });
  const halo = new T.Sprite(haloMat); halo.scale.setScalar(1.3 * k); centre.add(halo); halo.renderOrder = 6;
  // the shaft over it (soft, thin, flowing upward)
  const sh = o.shaft ?? 4.5, shaft = sh > 0 ? beam({ color: o.glow, radius: .05, flow: true }) : null;
  if (shaft) { shaft.set(new T.Vector3(0, .62 * k, 0), new T.Vector3(0, .62 * k + sh, 0), .05); setHolo(shaft.mesh.material as T.Material, { opacity: .22, intensity: 1 }); root.add(shaft.mesh); }
  let glow = 1, flareT = 0, call = 0, callTo = 0, t = 0;
  const at = new T.Vector3();
  return {
    root,
    /** where its light is, in the world */
    lightAt: (out = at) => centre.getWorldPosition(out),
    /** how lit it is (0 spent … 1) */
    set glow(v: number) { glow = v; }, get glow() { return glow; },
    /** heard: a bright swell that settles */
    flare() { flareT = 1; },
    /** calling (it has more to show): brighter, pulsing, the shaft up high; false: back to resting */
    call(on: boolean) { callTo = on ? 1 : 0; },
    tick(dt: number) {
      t += dt; flareT = Math.max(0, flareT - dt * .7); call += (callTo - call) * Math.min(1, dt * 2.5);
      const pulse = .5 + .5 * Math.sin(t * (2 + call * 1.5));
      const e = glow * (.75 + .2 * pulse + 1.6 * flareT + call * (.5 + .5 * pulse));
      paper.emissiveIntensity = .15 + e; if (lum) { lum.glow = .35 + .65 * e; lum.tick(dt); } haloMat.opacity = Math.min(1, .15 + .55 * e); halo.scale.setScalar((1.1 + .5 * flareT + .5 * call) * k * (.6 + .4 * glow));
      if (shaft) { setHolo(shaft.mesh.material as T.Material, { opacity: glow * (.18 + .3 * call + .25 * flareT) }); shaft.mesh.scale.y = (.62 * k + sh * (1 + 2.5 * call)) - .62 * k; shaft.mesh.visible = glow > .05; }
    },
  };
}
export type LeftLantern = ReturnType<typeof buildLeftLantern>;

// A lantern's light let go: motes that leave a point, rise and arc away over a long way (hundreds of metres) to a far
// place, a bright head with a thinning trail. One Points draw; every mote's place is worked out in its vertex shader
// from the arc's three points and the head's progress, so a flight costs a time value a frame.
const MOTES = /* glsl */`
  uniform vec3 uP0, uP1, uP2; uniform float uHead, uTrail, uScale, uNear, uFar, uAlpha, uT;
  attribute vec4 aSeed; varying float vA;
  void main() {
    float lag = aSeed.x * aSeed.x;   // most motes ride near the head
    float u = uHead - lag * uTrail;
    vA = step(0., u) * step(u, 1.) * (1. - .75 * lag) * uAlpha;
    u = clamp(u, 0., 1.);
    vec3 p = mix(mix(uP0, uP1, u), mix(uP1, uP2, u), u);
    vec3 tng = normalize(mix(uP1 - uP0, uP2 - uP1, u) + vec3(1e-4)), side = normalize(cross(tng, vec3(0., 1., 0.)) + vec3(1e-4)), up = cross(side, tng);
    float spread = mix(uNear, uFar, u) * (.2 + lag), wob = uT * (1.5 + aSeed.w * 2.) + aSeed.y * 30.;
    p += (side * (aSeed.y - .5 + .25 * sin(wob)) + up * (aSeed.z - .5 + .25 * cos(wob * 1.3))) * spread;
    vec4 mv = viewMatrix * vec4(p, 1.);
    float dist = max(-mv.z, .1), world = mix(uNear, uFar, u) * (.35 + .65 * (1. - lag)) * (.6 + .8 * aSeed.w);
    gl_PointSize = clamp(world * uScale / dist, 1.5, 48.);
    gl_Position = projectionMatrix * mv;
  }`;
const MOTE_FRAG = /* glsl */`
  uniform vec3 uCol; varying float vA;
  void main() { float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .05, d) * vA; if (a < .004) discard; gl_FragColor = vec4(uCol * a * (1. + smoothstep(.2, 0., d)), a); }`;

export function buildLightFlight(scene: T.Scene, o: { color: string; motes?: number }) {
  const n = o.motes ?? 260, seed = new Float32Array(n * 4); let s = 4242; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) seed.set([i < 6 ? rnd() * .05 : rnd(), rnd(), rnd(), rnd()], i * 4);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('aSeed', new T.BufferAttribute(seed, 4));
  const U = { uP0: { value: new T.Vector3() }, uP1: { value: new T.Vector3() }, uP2: { value: new T.Vector3() }, uHead: { value: 0 }, uTrail: { value: .35 }, uScale: { value: 400 },
    uNear: { value: .25 }, uFar: { value: 8 }, uAlpha: { value: 0 }, uT: { value: 0 }, uCol: { value: new T.Color(o.color) } };
  const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: MOTES, fragmentShader: MOTE_FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 8; pts.name = 'light-flight'; scene.add(pts);
  // the head: a bright point of light, kept a few pixels wide however far it goes
  const headMat = new T.SpriteMaterial({ map: glowTex(), color: o.color, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const head = new T.Sprite(headMat); head.visible = false; head.renderOrder = 8; scene.add(head);
  let secs = 1, t = -1, onArrive: (() => void) | null = null;
  const p = new T.Vector3(), q = new T.Vector3();
  const at = (u: number, out: T.Vector3) => out.copy(U.uP0.value).lerp(U.uP1.value, u).lerp(q.copy(U.uP1.value).lerp(U.uP2.value, u), u);
  return {
    points: pts, head,
    /** fly from `from` to `to` in `seconds`, its arc bowing `lift` metres up over the straight line half way */
    fly(from: T.Vector3, to: T.Vector3, seconds: number, o2: { lift?: number; near?: number; far?: number; done?: () => void } = {}) {
      U.uP0.value.copy(from); U.uP2.value.copy(to); U.uP1.value.copy(from).lerp(to, .5); U.uP1.value.y += o2.lift ?? 60;
      U.uNear.value = o2.near ?? .25; U.uFar.value = o2.far ?? 8; secs = seconds; t = 0; onArrive = o2.done ?? null; pts.visible = head.visible = true;
    },
    /** how far along the head is (0 … 1; -1 not flying) */
    get progress() { return t < 0 ? -1 : Math.min(1, t / secs); },
    get headAt() { return head.position; },
    /** the camera's frame height in pixels and its field of view (so the motes keep their size on any screen) */
    view(heightPx: number, fovDeg: number) { U.uScale.value = heightPx / (2 * Math.tan(fovDeg * Math.PI / 360)); },
    stop() { t = -1; pts.visible = head.visible = false; onArrive = null; },
    tick(dt: number, camera?: T.Camera) {
      if (t < 0) return; t += dt; U.uT.value += dt;
      // eased: it lifts out slowly, gathers speed, and slows as it reaches
      const x = Math.min(1, t / secs), e = x * x * (3 - 2 * x);
      U.uHead.value = e + Math.max(0, t / secs - 1) * 1.4; U.uAlpha.value = Math.min(1, t * 2.5) * (1 - T.MathUtils.smoothstep(t / secs, 1, 1 + U.uTrail.value / 1.4));
      at(Math.min(1, e), p); head.position.copy(p);
      const d = camera ? camera.position.distanceTo(p) : 10, px = U.uScale.value > 0 ? 26 / U.uScale.value * d : 1;
      head.scale.setScalar(Math.max(T.MathUtils.lerp(U.uNear.value * 3, U.uFar.value * 2.2, e), px)); headMat.opacity = U.uAlpha.value * (x < 1 ? 1 : 0);
      if (x >= 1 && onArrive) { const f = onArrive; onArrive = null; f(); }
      if (U.uAlpha.value <= 0 && x >= 1) { t = -1; pts.visible = head.visible = false; }
    },
  };
}
