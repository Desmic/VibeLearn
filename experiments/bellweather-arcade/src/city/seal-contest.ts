import * as T from 'three';
import { TIDE, type TideId } from '../worlds/first-words-seal-contest';

// (task DU1) The seal answers back (docs/briefs/task-DU1.md): the round before its duel. Off without ?contest=1.
// This first piece is the tide alone: its three shapes, each with its tell, so that they can be told apart on a phone before anything is
// built on them. The round's clock, the things and the writing come next.
//   low    hisses out along the floor: a sheet with a white, scalloped edge that laps at the seal's foot before it comes
//   high   stands up before the seal, higher than he is, and its shadow runs out ahead of it and falls over him
//   pull   water that lay over the whole paving draws back into the seal first, and leaves wet stone with everything on it sliding after

/** where the tide is: `gather` its tell, `run` it comes, `home` it goes back; `k` 0..1 through that */
export interface TideAt { id: TideId; part: 'gather' | 'run' | 'home'; k: number; height: number }

const ease = (k: number) => k * k * (3 - 2 * k), mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** the paving as the water sees it, in metres from the seal's foot: `ahead` to its middle, `out` how far the tide comes. Its half width: `foot0` at the
 *  seal, `side` over the paving (the folds of QI1's island come in to 2.8), and from `south` on, where the stone ends, only the bridge's */
const PLACE = { foot: .55, ahead: 2.85, r: 4, out: 6.3, foot0: 1.7, side: 2.8, south: 4.65, bridge: 1.1 };
const step01 = (a: number, b: number, x: number) => ease(Math.max(0, Math.min(1, (x - a) / (b - a)))), wideAt = (d: number) => mix(mix(PLACE.foot0, PLACE.side, step01(0, 1.5, d)), PLACE.bridge, step01(PLACE.south - .5, PLACE.south + .1, d));
const WIDE = `float wide(float d){ return mix(mix(${PLACE.foot0.toFixed(2)}, ${PLACE.side.toFixed(2)}, smoothstep(0., 1.5, d)), ${PLACE.bridge.toFixed(2)}, smoothstep(${(PLACE.south - .5).toFixed(2)}, ${(PLACE.south + .1).toFixed(2)}, d)); }`;
// the colours below are written as they should look; the picture is put together in linear light, where they came out bleached and glowing (first sheet, 24 Dec)
const SEEN = `vec3 seen(vec3 c){ return pow(c, vec3(2.2)) * .85; }`;
const NOISE = `float h1(float n){ return fract(sin(n * 91.7) * 4375.5); } float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }`;

export function buildTide(parent: T.Object3D, seal: T.Vector3) {
  const root = new T.Group(); root.name = 'seal-tide'; root.position.copy(seal); root.position.z += PLACE.foot; root.visible = false; parent.add(root);
  // the water: a grid from the seal's foot (v 0) to its front (v 1), as wide as the paving is there; the wave is raised in the last of it
  const water = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, toneMapped: false,
    uniforms: { t: { value: 0 }, F: { value: 0 }, H: { value: 0 }, D: { value: TIDE.low }, a: { value: 0 } },
    vertexShader: `uniform float t, F, H, D; varying float d, up, along, crest, side; ${NOISE} ${WIDE}
      void main(){ float s = uv.y, x = (uv.x - .5) * 2.;
        float scal = (n1(uv.x * 9. + t * .5) - .5) * .5 * min(1., F) * (1. - step(.3, H)), f = max(.02, F + scal); d = s * f;
        float w = wide(d); side = x;
        float W = mix(.5, 1.25, clamp(H / 2.5, 0., 1.)), u = clamp((d - (f - W)) / W, 0., 1.), lift = smoothstep(0., .72, u) * (1. - smoothstep(.9, 1., u));
        float ragged = (1. - .8 * smoothstep(.35, 1., abs(x))) * (1. + .07 * sin(x * 6. + t * 1.4) + .1 * (n1(x * 5. + t * .8) - .5));   // (it falls away to both sides: a wave, not a wall)
        crest = lift; along = x * w; up = lift * H * ragged;
        float y = D * (1. - smoothstep(f - .22, f, d)) + up + .025 * sin(d * 5. - t * 3. + x * 3.);
        float z = d + H * .24 * smoothstep(.5, .88, u) * (1. - smoothstep(.95, 1., u));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(along, y, z, 1.); up = y; d = f - d; }`,
    fragmentShader: `uniform float t, H, a; varying float d, up, along, crest, side; ${NOISE} ${SEEN}
      void main(){ float wave = step(.3, H), h = clamp(up / max(.4, H), 0., 1.);
        vec3 deep = vec3(.10, .19, .42), mid = vec3(.24, .50, .70), pale = vec3(.78, .90, .96), foam = vec3(1.);
        // the sheet: pale, with long thin lines of light running to its edge
        float lines = smoothstep(.72, .95, n1(along * 2.2 + 3. * n1(d * 1.6 + t)) * .6 + .4 * sin(d * 7. + t * 4.));
        vec3 c = mix(mix(mid, pale, .55), foam, lines * .5); c = mix(c, foam, smoothstep(.42, .12, d + .16 * n1(along * 7. + t)));
        // the wave: dark at its foot, light through its top, combed upward, a white crest
        float comb = n1(along * 6.5 + n1(up * 2. - t * 1.5) * 1.3); vec3 q = mix(deep, mid, smoothstep(.05, .62, h + comb * .18)); q = mix(q, pale, smoothstep(.6, .9, h + comb * .12) * .75); q = mix(q, foam, smoothstep(.84, .93, h + .08 * comb));
        c = mix(c, q, wave * smoothstep(.02, .2, crest)); float rim = 1. - smoothstep(.86, .98, abs(side) + .08 * (n1(d * 5. + t) - .5)); c = mix(foam, c, mix(rim, 1., wave * .6));
        gl_FragColor = vec4(seen(c), a * mix(.84, .86, wave) * (1. - smoothstep(.96, 1., abs(side)))); }` });
  const sheet = new T.Mesh(new T.PlaneGeometry(1, 1, 56, 110), water); sheet.frustumCulled = false; sheet.renderOrder = 3; root.add(sheet);
  // the stone: the wave's shadow, the film the pull draws back, and what it leaves
  const stone = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { t: { value: 0 }, shade: { value: 0 }, shadeK: { value: 0 }, film: { value: 0 }, wet: { value: 0 } },
    vertexShader: `varying vec2 p; void main(){ p = vec2(position.x, -position.y + ${PLACE.ahead}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float t, shade, shadeK, film, wet; varying vec2 p; ${NOISE} ${WIDE} ${SEEN}
      void main(){ float d = p.y, r = length(p), ang = atan(p.x, p.y + .35), w = wide(d), rim = (1. - smoothstep(w - .25, w, abs(p.x))) * step(0., d) * (1. - smoothstep(6.1, 6.4, d));
        // lines that run in to the seal, close together at its foot
        float lane = floor(ang * 26.), one = h1(lane + 7.), run = fract(r * .33 + t * (.7 + one * .7) + one), line = smoothstep(.5, .1, abs(fract(ang * 26.) - .5) * 1.6) * smoothstep(0., .5, run) * (1. - smoothstep(.62, .72, run));
        vec4 c = vec4(vec3(.09, .11, .24), wet * .62); c = mix(c, vec4(.93, .97, 1., .95), line * wet * step(.25, one));
        float edge = film + (n1(p.x * 2.5 + t) - .5) * .4, on = 1. - smoothstep(edge - .05, edge, d); vec4 f = mix(vec4(.13, .30, .50, .5), vec4(1.), smoothstep(edge - .2, edge - .08, d));   // (dark and thin, one white line at its edge: pale, it was the low tide's picture)
        c = mix(c, f, on * step(.05, film));
        float s = (1. - smoothstep(shade - .7, shade, d)) * shadeK; c = mix(c, vec4(.07, .08, .22, .72), s);
        gl_FragColor = vec4(seen(c.rgb), c.a * rim); }` });
  const floor = new T.Mesh(new T.CircleGeometry(PLACE.r, 72), stone); floor.rotation.x = -Math.PI / 2; floor.position.set(0, .05, PLACE.ahead); floor.renderOrder = 2; root.add(floor);
  // the crumbs of the place (petals, grit): only the pull moves them, and they say which way it pulls
  const N = 26, crumbs = new T.InstancedMesh(new T.PlaneGeometry(.17, .1), new T.MeshBasicMaterial({ color: '#ff9ec4', side: T.DoubleSide }), N), bits = Array.from({ length: N }, (_, i) => ({ a: ((i * .618) % 1 - .5) * 1.9, r: 1 + ((i * .377) % 1) * 5, v: .8 + ((i * .731) % 1) * .6 })), M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), P3 = new T.Vector3(), S3 = new T.Vector3();
  crumbs.frustumCulled = false; root.add(crumbs);

  let at: TideAt | null = null, clock = 0;
  const api = {
    root,
    /** null: no tide */
    set(a: TideAt | null) { at = a; root.visible = !!a; },
    get at() { return at; },
    /** how far its front has come from the seal's foot (m), and the front's place on z */
    front: 0, get frontZ() { return root.position.z + api.front; },
    tick(dt: number) {
      clock += dt; if (!at) return; const { id, part } = at, k = Math.max(0, Math.min(1, at.k)), e = ease(k), W = water.uniforms, S = stone.uniforms; W.t.value = S.t.value = clock;
      let F = 0, H = 0, a = 1, shade = 0, film = 0, wet = 0, drag = 0;
      if (id === 'low') F = part === 'gather' ? 1.5 * e + .3 * Math.sin(clock * 2.4) * k : part === 'run' ? mix(1.5, PLACE.out, k) : mix(PLACE.out, 0, e);
      if (id === 'high') { F = part === 'gather' ? 1.45 : part === 'run' ? mix(1.45, PLACE.out, k * k * .5 + k * .5) : mix(PLACE.out, 0, e); H = at.height * (part === 'gather' ? e : part === 'run' ? 1 : Math.max(0, 1 - k * 3));
        shade = part === 'gather' ? mix(1.5, PLACE.out + .6, e) : part === 'run' ? PLACE.out + .6 : 0; }
      if (id === 'pull') { film = part === 'gather' ? mix(PLACE.out + .6, 0, e) : 0; wet = part === 'gather' ? 1 : part === 'run' ? 1 : 1 - k; drag = part === 'gather' ? .25 + .75 * k : part === 'run' ? 1.8 : 0; a = 0; }
      api.front = id === 'pull' ? film : F; W.F.value = F; W.H.value = H; W.a.value = a; sheet.visible = id !== 'pull' && F > .03;
      S.shade.value = shade; S.shadeK.value = shade ? 1 : 0; S.film.value = film; S.wet.value = wet; crumbs.visible = id === 'pull' && part !== 'home';
      if (crumbs.visible) { bits.forEach((b, i) => { b.r -= dt * b.v * drag * 1.6; if (b.r < .3) b.r = 5.8; P3.set(Math.sin(b.a) * b.r * .72, .1, Math.cos(b.a) * b.r); const out = Math.abs(P3.x) > wideAt(P3.z) - .2; S3.setScalar(out ? 0 : 1); Q.setFromEuler(E.set(-Math.PI / 2 + .35 * Math.sin(clock * 9 + i), 0, b.a)); crumbs.setMatrixAt(i, M.compose(P3, Q, S3)); }); crumbs.instanceMatrix.needsUpdate = true; }
    },
  };
  return api;
}

export interface ContestOpts { root: T.Object3D; seal: { at: T.Vector3; ready: null | (() => boolean) } }
/** one entry; null without ?contest=1 */
export function buildSealContest(o: ContestOpts) {
  if (new URLSearchParams(location.search).get('contest') !== '1') return null;
  const tide = buildTide(o.root, o.seal.at), was = o.seal.ready; let done = false;
  o.seal.ready = () => done && (was?.() ?? true);   // the duel waits for this round
  return { tide, get done() { return done; }, /** (for a probe) straight to the duel */ skip() { done = true; tide.set(null); }, tick(dt: number) { tide.tick(dt); } };
}
