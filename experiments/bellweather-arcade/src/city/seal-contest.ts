import * as T from 'three';
import { sfx } from '../sfx';   // (task DU1)
import { litWord, viewAt, type LitWord } from '../kit/inward-ring';   // (task DU1)
import { SEAL } from '../worlds/first-words-inward';   // (task DU1)
import { TIDE, OFFER, TIDE_NOTHING, VOICE_LINES, judgeAll, judgeLetters, nextTide, type Card, type TideId, type Verdict } from '../worlds/first-words-seal-contest';   // (task DU1)
import type { buildSeal } from './seal-place';
import { breaker } from '../kit/breaker';   // (task ST3)   // (task DU1)
import type { PlayCtx, Thing } from './play-ctx';   // (task DU1)

// (task DU1) The seal answers back (docs/briefs/task-DU1.md): the round before its duel. Off without ?contest=1.
// First the tide: its three shapes, each with its tell. Below it the round: its clock, what he makes against it, the writing on the seal's face. (task DU1)
//   low    hisses out along the floor: a sheet with a white, scalloped edge that laps at the seal's foot before it comes
//   high   stands up before the seal, higher than he is, and its shadow runs out ahead of it and falls over him
//   pull   water that lay over the whole paving draws back into the seal first, and leaves wet stone with everything on it sliding after

/** where the tide is: `gather` its tell, `run` it comes, `home` it goes back; `k` 0..1 through that */
export interface TideAt { id: TideId; part: 'gather' | 'run' | 'home'; k: number; height: number }

const ease = (k: number) => k * k * (3 - 2 * k), mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** the paving as the water sees it, in metres from the seal's foot: `ahead` to its middle, `out` how far the tide comes (past it the stone stays dry: he is (task DU1)
 *  set down there). Its half width: `foot0` at the (task DU1)
 *  seal, `side` over the paving (the folds of QI1's island come in to 2.8), and from `south` on, where the stone ends, only the bridge's */
const PLACE = { foot: .55, ahead: 2.85, r: 4, out: 3.9, foot0: 1.7, side: 2.8, south: 4.65, bridge: 1.1 };   // (task DU1)
const step01 = (a: number, b: number, x: number) => ease(Math.max(0, Math.min(1, (x - a) / (b - a)))), wideAt = (d: number) => mix(mix(PLACE.foot0, PLACE.side, step01(0, 1.5, d)), PLACE.bridge, step01(PLACE.south - .5, PLACE.south + .1, d));
const WIDE = `float wide(float d){ return mix(mix(${PLACE.foot0.toFixed(2)}, ${PLACE.side.toFixed(2)}, smoothstep(0., 1.5, d)), ${PLACE.bridge.toFixed(2)}, smoothstep(${(PLACE.south - .5).toFixed(2)}, ${(PLACE.south + .1).toFixed(2)}, d)); }`;
// the colours below are written as they should look; the picture is put together in linear light, where they came out bleached and glowing (first sheet, 24 Dec)
const SEEN = `vec3 seen(vec3 c){ return pow(c, vec3(2.2)) * .85; }`;
const NOISE = `float h1(float n){ return fract(sin(n * 91.7) * 4375.5); } float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }`;

export function buildTide(parent: T.Object3D, seal: T.Vector3) {
  const root = new T.Group(); root.name = 'seal-tide'; root.position.copy(seal); root.position.z += PLACE.foot; root.visible = false; parent.add(root);
  // the water: a grid from the seal's foot (v 0) to its front (v 1), as wide as the paving is there; the wave is raised in the last of it
  const water = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, toneMapped: false,
    uniforms: { t: { value: 0 }, F: { value: 0 }, H: { value: 0 }, D: { value: TIDE.low }, a: { value: 0 }, him: { value: new T.Vector3(0, 0, 0) }, surf: { value: -9 }, broad: { value: 1 } /* (task SB3) */ },
    vertexShader: `uniform float t, F, H, D; varying float d, up, along, crest, side, out0; ${NOISE} ${WIDE}
      void main(){ float s = uv.y, x = (uv.x - .5) * 2.;
        float scal = (n1(uv.x * 9. + t * .5) - .5) * .5 * min(1., F) * (1. - step(.3, H)) + (n1(uv.x * 4.3 + t * .22 + 9.) - .85) * .7 * smoothstep(.4, 1.6, F) /* (task SB3: in tongues) */, f = max(.02, F + scal); d = s * f;
        float w = wide(d) * 1.1 /* (task SB3) in under the folds at both sides */; side = x; out0 = d;
        float W = mix(.5, 1.25, clamp(H / 2.5, 0., 1.)), u = clamp((d - (f - W)) / W, 0., 1.), lift = smoothstep(0., .72, u) * (1. - smoothstep(.9, 1., u));
        float ragged = (1. - .8 * smoothstep(.35, 1., abs(x))) * (1. + .07 * sin(x * 6. + t * 1.4) + .1 * (n1(x * 5. + t * .8) - .5));   // (it falls away to both sides: a wave, not a wall)
        crest = lift; along = x * w; up = lift * H * ragged;
        float y = .085 /* (task SB3: over the wave's shadow, which greyed its foam) */ + D * pow(1. - smoothstep(f - 1.3, f, d), .7) + up + .025 * sin(d * 5. - t * 3. + x * 3.);
        float z = d + H * .24 * smoothstep(.5, .88, u) * (1. - smoothstep(.95, 1., u));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(along, y, z, 1.); up = y; d = f - d; }`,
    fragmentShader: `uniform float t, H, a, surf, broad; uniform vec3 him; varying float d, up, along, crest, side, out0; ${NOISE} ${SEEN}
      void main(){ float sd = abs(side) + .2 * (n1(d * 1.9 + t * .35 + step(0., side) * 17.) - .5) + .07 * (n1(d * 6.3 - t * .6) - .5);   // (task ST3, J4) its sides are a shore, not a cut
        float wave = step(.3, H), h = clamp(up / max(.4, H), 0., 1.);
        vec3 deep = vec3(.02, .30, .36), mid = vec3(.05, .55, .60), pale = vec3(.46, .90, .82), foam = vec3(.96, .99, .98);   // (task ST3) the wall of water's own colours
        // (task ST3) the sheet: clear and turquoise over the stone, slow nets of light in it, and lace where it ends: a bright edge, holes behind it
        float net = abs(n1(along * 1.7 + 2.2 * n1(d * 1.3 - t * .5)) - n1(d * 2.3 - t * .7 + 2. * n1(along * 1.4))), light = smoothstep(.09, .0, net);
        vec3 c = mix(mid, deep, smoothstep(.3, 3., d) * .7); c = mix(c, pale, light * .65);
        float cut = .46 * n1(along * 2.3 + t * .35) * n1(along * 5.1 - t * .5 + 4.) + .16 * n1(along * 12. + t * .7); // (task SB3: its edge runs out in fingers and scallops, not along one line)
        float e = (d - cut) / broad /* (task SB3) */ + .3 * (n1(along * 4.3 + t * .4) - .4) + .1 * (n1(along * 11. - t) - .5), hole = smoothstep(.35, .6, n1(along * 6. + 3. * n1(d * 5. + t * .3)) * .55 + .45 * n1(d * 8. - along * 3.));
        float lace = clamp(smoothstep(.13, .05, e) + smoothstep(.5, .16, e) * (1. - hole) * .85 + smoothstep(1.4, .5, e) * smoothstep(.45, .1, hole) * .4, 0., 1.); 
        // (task SB3, AS1226-02) white where it meets stone: at the seal's foot, along both sides, and round his legs with a wake behind them
        { float tear = .5 * n1(along * 7. + t) + .5 * n1(out0 * 6. - t * 1.3 + along * 2.); vec2 q0 = vec2(along - him.x, out0 - him.y); q0.y *= q0.y > 0. ? .42 : 1.; float ring = length(q0), sides = smoothstep(.62, .84, sd);
          lace = max(lace, smoothstep(.35, .62, max(max(max(smoothstep(.75, .1, out0), smoothstep(.6, .05, abs(out0 - surf - .3 * sin(along * 2.1 + t * .6))) * .8 /* (and where the wave comes down on it) */), sides), him.z * smoothstep(.62, .22, ring)) * (.45 + .75 * tear))); }
        c = mix(c, foam, lace); float clear = mix(.6, .97, lace);
        // the wave: dark at its foot, light through its top, combed upward, a white crest
        float comb = n1(along * 6.5 + n1(up * 2. - t * 1.5) * 1.3); vec3 q = mix(deep, mid, smoothstep(.05, .62, h + comb * .18)); q = mix(q, pale, smoothstep(.6, .9, h + comb * .12) * .75); q = mix(q, foam, smoothstep(.84, .93, h + .08 * comb));
        c = mix(c, q, wave * smoothstep(.02, .2, crest)); float rim = 1. - smoothstep(.72, .84, sd); c = mix(foam, c, mix(rim, 1., wave * .6)); clear = max(clear, 1. - rim);
        gl_FragColor = vec4(seen(c), a * mix(smoothstep(-.02, .05, d - cut), 1., wave) /* (task SB3) */ * mix(clear, .86, wave) * (1. - smoothstep(.84, .87, sd))); }` });
  const sheet = new T.Mesh(new T.PlaneGeometry(1, 1, 56, 110), water); sheet.frustumCulled = false; sheet.renderOrder = 3; root.add(sheet);
  const wave = breaker(PLACE.side + .45 /* (task SB3) */); root.add(wave.mesh); wave.set(0, 0, 0);   // (task ST3) the high one is a wave that stands up and curls (kit/breaker.ts); the grid above is the low sheet's only
  // the stone: the wave's shadow, the film the pull draws back, and what it leaves
  const stone = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { t: { value: 0 }, shade: { value: 0 }, shadeK: { value: 0 }, film: { value: 0 }, wet: { value: 0 }, damp: { value: 0 }, soak: { value: 0 } },   // (task SB3: the last two)
    vertexShader: `varying vec2 p; void main(){ p = vec2(position.x, -position.y + ${PLACE.ahead}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float t, shade, shadeK, film, wet, damp, soak; varying vec2 p; ${NOISE} ${WIDE} ${SEEN}
      void main(){ float d = p.y, r = length(p), ang = atan(p.x, p.y + .35), w = wide(d), rim = (1. - smoothstep(w - .25, w, abs(p.x))) * step(0., d) * (1. - smoothstep(6.1, 6.4, d));
        // lines that run in to the seal, close together at its foot
        float lane = floor(ang * 26.), one = h1(lane + 7.), run = fract(r * .33 + t * (.7 + one * .7) + one), line = smoothstep(.5, .1, abs(fract(ang * 26.) - .5) * 1.6) * smoothstep(0., .5, run) * (1. - smoothstep(.62, .72, run));
        vec4 c = vec4(vec3(.09, .11, .24), wet * .62); c = mix(c, vec4(.93, .97, 1., .95), line * wet * step(.25, one));
        // (task SB3, AS1226-02) the stone it has left: dark and wet as far as it came, the sky lying in it in long patches, and a line of foam that goes out where it turned
        if (damp > .01) { float lap = soak + .3 * (n1(p.x * 1.9 + 3.) - .5) + .12 * (n1(p.x * 6.) - .5), on0 = 1. - smoothstep(lap - .12, lap, d), a0 = n1(p.x * 1.3 + 1.7 * n1(d * 1.1 + 5.)) * .6 + n1(d * 2.7 + 2.2 * n1(p.x * 2.1)) * .4, sky0 = smoothstep(.5, .74, a0) * (.55 + .45 * n1(p.x * 6. + 4. * n1(d * 9.))) * smoothstep(.25, .8, damp + .3 * a0);
          vec4 w0 = mix(vec4(.10, .15, .30, .5), vec4(.50, .74, .88, .52), sky0 * .8); float old = smoothstep(.16, .0, abs(d - lap + .1)) * smoothstep(.4, .62, n1(p.x * 9. + 2. * n1(d * 7.))) * smoothstep(.45, .9, damp), bits = smoothstep(.8, .88, n1(p.x * 7. + 3. * n1(d * 5.)) * .5 + .5 * n1(d * 9. - p.x * 3.)) * smoothstep(.6, 1., damp);
          w0 = mix(w0, vec4(.95, .99, .98, .9), max(old, bits)); w0.a *= on0 * smoothstep(0., .5, damp); c = mix(c, w0, step(.001, w0.a) * (1. - wet)); }   // (task SB3)
        float edge = film + (n1(p.x * 2.5 + t) - .5) * .4, on = 1. - smoothstep(edge - .05, edge, d); vec4 f = mix(vec4(.13, .30, .50, .5), vec4(1.), smoothstep(edge - .2, edge - .08, d));   // (dark and thin, one white line at its edge: pale, it was the low tide's picture)
        c = mix(c, f, on * step(.05, film));
        float s = (1. - smoothstep(shade - .7, shade, d)) * shadeK; c = mix(c, vec4(.07, .08, .22, .72), s);
        gl_FragColor = vec4(seen(c.rgb), c.a * rim); }` });
  const floor = new T.Mesh(new T.CircleGeometry(PLACE.r, 72), stone); floor.rotation.x = -Math.PI / 2; floor.position.set(0, .05, PLACE.ahead); floor.renderOrder = 2; root.add(floor);
  // the crumbs of the place (petals, grit): only the pull moves them, and they say which way it pulls
  const N = 26, crumbs = new T.InstancedMesh(new T.PlaneGeometry(.17, .1), new T.MeshBasicMaterial({ color: '#ff9ec4', side: T.DoubleSide }), N), bits = Array.from({ length: N }, (_, i) => ({ a: ((i * .618) % 1 - .5) * 1.9, r: 1 + ((i * .377) % 1) * 5, v: .8 + ((i * .731) % 1) * .6 })), M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), P3 = new T.Vector3(), S3 = new T.Vector3();
  crumbs.frustumCulled = false; root.add(crumbs);

  let at: TideAt | null = null, clock = 0, damp = 0, soak = 0; const DRY = 14;   // (task SB3) s until the stone is dry again
  const api = {
    root,
    /** null: no tide */
    set(a: TideAt | null) { at = a; root.visible = !!a || damp > .01; if (!a) { wave.set(0, 0, 0); sheet.visible = crumbs.visible = false; api.front = 0; stone.uniforms.shadeK.value = stone.uniforms.film.value = stone.uniforms.wet.value = 0; } },   // (task SB3: the stone stays wet a while)   // (task ST3: the wave)
    get at() { return at; },
    /** how far its front has come from the seal's foot (m), and the front's place on z */
    front: 0, /** (task ST3) where he is, to be seen through it */ him: null as T.Vector3 | null, get frontZ() { return root.position.z + api.front; },
    tick(dt: number) {
      clock += dt; if (damp > 0) { damp = Math.max(0, damp - dt / DRY); if (!damp) soak = 0; } stone.uniforms.damp.value = damp; stone.uniforms.soak.value = soak; if (!at) { root.visible = damp > .01; stone.uniforms.t.value = clock; return; } /* (task SB3) */ const { id, part } = at, k = Math.max(0, Math.min(1, at.k)), e = ease(k), W = water.uniforms, S = stone.uniforms; W.t.value = S.t.value = clock;
      let F = 0, H = 0, a = 1, shade = 0, film = 0, wet = 0, drag = 0;
      if (id === 'low') F = part === 'gather' ? 1.5 * e + .3 * Math.sin(clock * 2.4) * k : part === 'run' ? mix(1.5, PLACE.out, k) : mix(PLACE.out, 0, e);
      if (id === 'high') { F = part === 'gather' ? 1.45 : part === 'run' ? mix(1.45, PLACE.out, k * k * .5 + k * .5) : mix(PLACE.out, 0, e); H = at.height * (part === 'gather' ? e : part === 'run' ? 1 : Math.max(0, 1 - k * 3));
        shade = part === 'gather' ? mix(1.5, PLACE.out + .6, e) : PLACE.out + .6; /* (task SB3, SEAL2-2) */ }
      if (id === 'pull') { film = part === 'gather' ? mix(PLACE.out + .6, 0, e) * ease(Math.min(1, k * 8)) : 0; wet = part === 'gather' ? ease(Math.min(1, k * 8)) : part === 'run' ? 1 : 1 - k; /* (task SB3, SEAL2-1: it runs out over the stone first) */ drag = part === 'gather' ? .25 + .75 * k : part === 'run' ? 1.8 : 0; a = 0; }
      api.front = id === 'pull' ? film : F;
      // (task SB3, AS1226-02) the wave does not stand on dry stone: a thin sheet runs ahead of it with a white edge, lies behind it back to the seal, and draws home after it has fallen
      const lead = id === 'high' ? Math.min(PLACE.out + .2, F + (part === 'gather' ? .15 + .55 * e : .75)) * (part === 'gather' ? ease(Math.min(1, k * 8)) : part === 'home' ? 1 - k * k : 1) /* (task SB3, TIDE-1: it runs out from the seal's foot and all the way back, never there or gone in one frame) */ : F; W.F.value = lead; W.H.value = 0; W.surf.value = id === 'high' && H > .2 ? F + .22 * H : -9; W.broad.value = id === 'high' ? 1.7 : 1.15; W.D.value = id === 'high' ? .13 : TIDE.low; W.a.value = a; sheet.visible = id !== 'pull' && lead > .03;
      if (id !== 'pull' && lead > .3) { soak = Math.max(soak, lead); damp = 1; }
      { const h = api.him, d = h ? h.z - root.position.z : 0; if (h) W.him.value.set(h.x - root.position.x, d, d > -.2 && d < lead + .3 && h.y - root.position.y < .5 ? 1 : 0); wave.before(h && h.y - root.position.y < 1.2 && d > lead - 1.6 ? h : null, Math.min(1, H / 1.2)); }   // (task SB3)
      if (id === 'high' && H > .05) {   // (task ST3) it swells up at the seal's foot, its lip goes over as it comes, and at the end of its run it falls into itself
        const curl = part === 'gather' ? .15 + .4 * ease(k) : part === 'run' ? .55 + .45 * ease(Math.min(1, k * 1.7)) : 1; wave.mesh.scale.x = 1; wave.mesh.position.z = F - .3 * H; const h = api.him, dz = h ? h.z - root.position.z - wave.mesh.position.z : 9;   // (task ST3)
        wave.set(clock, H, curl, part === 'home' ? Math.max(0, 1 - k * 2.6) : Math.min(1, k * 6 + (part === 'run' ? 1 : 0)), h ? { x: h.x - root.position.x, y: h.y - root.position.y + .9, r: .75, k: Math.max(0, Math.min(1, (.55 * H - dz) / .5)) } : undefined); }   // (task ST3)
      // (task ST3) the low one is the same water: a small roll at the front of the sheet, which lies down as it goes home
      else if (id === 'low' && F > .25) { wave.mesh.scale.x = wideAt(F) / PLACE.side; wave.mesh.position.z = F - .12; wave.set(clock, (TIDE.low + .16) * (part === 'gather' ? .55 + .45 * e : part === 'run' ? 1 : Math.max(0, 1 - k * 2.2)), .75, Math.min(1, F * 1.6)); } else wave.set(0, 0, 0);   // (task ST3)
      S.shade.value = shade; S.shadeK.value = shade ? (part === 'gather' ? ease(Math.min(1, k * 8)) : part === 'home' ? Math.max(0, 1 - k * 3) : 1) : 0; /* (task SB3, SEAL2-2: the wave's shadow comes with the sheet and goes with the wave) */ S.film.value = film; S.wet.value = wet; crumbs.visible = id === 'pull' && part !== 'home';
      if (crumbs.visible) { bits.forEach((b, i) => { b.r -= dt * b.v * drag * 1.6; if (b.r < .3) b.r = 5.8; P3.set(Math.sin(b.a) * b.r * .72, .1, Math.cos(b.a) * b.r); const out = Math.abs(P3.x) > wideAt(P3.z) - .2; S3.setScalar(out ? 0 : 1); Q.setFromEuler(E.set(-Math.PI / 2 + .35 * Math.sin(clock * 9 + i), 0, b.a)); crumbs.setMatrixAt(i, M.compose(P3, Q, S3)); }); crumbs.instanceMatrix.needsUpdate = true; }
    },
  };
  return api;
}

// ── the round ── (task DU1)
// It judges by the card of what stands on the stone (worlds/first-words-seal-contest.ts), and then shows it: he goes to what he made, and the water comes to (task DU1)
// them both. While he types, turns the wheel, or what he made is still arriving, the tide runs at a quarter; with the line open it stops short of his feet. (task DU1)
// Nothing he made is ever removed here. A lost tide sets him down on dry stone and lies back until he walks into its reach or makes something. (task DU1)

/** how each way of going is shown: where he is, and what the thing does */   // (task DU1)
type HimAs = 'under' | 'top' | 'behind' | 'flag' | 'stay' | 'swept' | 'seal';   // (task DU1)
type ItAs = 'up' | 'float' | 'stand' | 'bend' | 'carried' | 'roll' | 'head' | 'surf';   // (task DU1)
const DEEDS: Record<string, [HimAs, ItAs]> = {   // (task DU1)
  wade: ['top', 'stand'], through: ['swept', 'stand'], flock: ['under', 'up'], lift: ['under', 'up'], above: ['swept', 'up'], ride: ['top', 'float'], drift: ['swept', 'carried'], climb: ['top', 'stand'], stand: ['behind', 'stand'],   // (task DU1)
  span: ['top', 'stand'], heap: ['top', 'stand'], root: ['flag', 'bend'], drink: ['swept', 'stand'], onhead: ['swept', 'head'], puzzled: ['swept', 'roll'], swept: ['swept', 'carried'], shut: ['behind', 'stand'], tower: ['top', 'stand'],   // (task DU1)
  full: ['swept', 'stand'], surf: ['swept', 'surf'], under: ['swept', 'roll'], swing: ['flag', 'stand'], aground: ['seal', 'carried'], stick: ['flag', 'bend'], brace: ['flag', 'stand'], chain: ['flag', 'stand'], heels: ['seal', 'carried'],   // (task DU1)
  slide: ['seal', 'carried'], stones: ['stay', 'stand'], spelled: ['swept', 'stand'],   // (task DU1)
};   // (task DU1)
const DEED_SECS = 2.8;   // (task DU1)
type Win = { __vlZipLook?: (w: T.Vector3 | null) => void; __vlZipV3?: { express?(n: string | null, s?: number): void; react?(n: string): void } | null; __vlWheel?: { busy: boolean }; __vlRun?: { phase: string }; __vlFilm?: { playing: boolean } };   // (task DU1)
const win = () => window as unknown as Win;   // (task DU1)

/** one entry; null with ?contest=0 (task ST3) */
export function buildSealContest($: PlayCtx, seal: ReturnType<typeof buildSeal>) {   // (task DU1)
  if (new URLSearchParams(location.search).get('contest') === '0') return null;   // (task ST3: on wherever it is wired; it was off without contest=1)
  SEAL.exchanges.splice(0, SEAL.exchanges.length - 1);   // (the duel is its last exchange here: word against word, after this round) (task DU1)
  const o = $.o, tide = buildTide($.root, seal.at), foot = seal.at.z + PLACE.foot, midX = seal.at.x, was = seal.ready;   // (task DU1)
  let done = false; seal.ready = () => done && (was?.() ?? true);   // the duel waits for this round, which ends it itself (task DU1)
  type Part = 'away' | 'gather' | 'run' | 'home' | 'last';   // (task DU1)
  let part: Part = 'away', t = 0, clock = 0, shape: TideId = TIDE.first, height = TIDE.low, bands = 0, losses = 0, lost = 0, ask = false, wasWet = false, met = false, heldFor = 0, restFor = 0, endAt = 0;   // (task DU1)
  const seen = new Set<number>(); let fresh: Thing | null = null, letters: { bs: { ch: string }[]; at: number } | null = null, lettersAt = 0;   // (task DU1)
  const log: { t: number; what: string; [k: string]: unknown }[] = [], note = (what: string, more: Record<string, unknown> = {}) => { log.push({ t: +clock.toFixed(2), what, ...more }); if (log.length > 200) log.shift(); };   // (task DU1)
  const dOf = (p: T.Vector3) => p.z - foot, onStone = (p: T.Vector3, slack = 0) => { const d = dOf(p); return d > -.2 && d < PLACE.south + slack && Math.abs(p.x - midX) < wideAt(d) + .7 + slack; }, wet = (p: T.Vector3) => onStone(p) && dOf(p) < PLACE.out;   // (task DU1)
  const at = (x: number, d: number, up = 0) => new T.Vector3(x, $.g() + up, foot + d), dry = () => new T.Vector3(TIDE.setDown[0], $.g(), TIDE.setDown[1]);   // (task DU1)
  const typing = () => o.line.isOpen || !!win().__vlWheel?.busy;   // (task DU1)
  /** how long a thing takes to arrive (s): a number from outside (MW1's `arrivalOf`), so that a heavy answer is not beaten by its own arrival */   // (task DU1)
  let arrival = (_: Thing) => 1.1;   // (task DU1)
  const still = (x: Thing) => !!x.natures?.includes('still'), /** (task ST3) what floats or flies drifts about: a boat he had just said lay a hand past the seal's foot as the wave came, and was not counted */ by = (x: Thing) => { const h = x.members[0].holder.position, d = dOf(h); return ['hover', 'float'].includes($.modeOf(x)) ? d > -4 && d < PLACE.south + 3 && Math.abs(h.x - midX) < 6.5 : onStone(h, 1.6); }, here = (x: Thing) => !x.gone && x.members.length > 0 && by(x);   // (task DU1)
  const standing = () => $.things.filter(x => here(x) && !still(x) && x.t >= arrival(x)), cardOf = (x: Thing): Card => ({ word: x.word, kind: x.kind, props: x.props, facts: { ...x.facts, count: Math.max(x.facts.count ?? 1, x.members.length) } });   // (task DU1)

  // ── the writing on its face, in the ink its words come up in (kit/inward-ring.ts litWord) ── (task DU1)
  let ink: { t: number; secs: number; rows: LitWord[][] } | null = null; const face = new T.Vector3(), va = new T.Vector3(), upV = new T.Vector3(), rightV = new T.Vector3();   // (task DU1)
  const unwrite = () => { if (ink) for (const r of ink.rows) for (const w of r) w.dispose(); ink = null; };   // (task DU1)
  function write(text: string, secs: number) {   // (task DU1)
    unwrite(); const rows: string[][] = [[]]; for (const w of text.split(' ')) { const r = rows[rows.length - 1]; if (r.length && ([...r, w].join(' ').length > 15 || /[.…]$/.test(r[r.length - 1]))) rows.push([w]); else r.push(w); }   // (task DU1)
    ink = { t: 0, secs, rows: rows.map(r => r.map(w => { const m = litWord(w, 'ink'); m.mesh.renderOrder = 33; m.mat.opacity = 0; $.root.add(m.mesh); return m; })) };   // (task DU1)
  }   // (task DU1)
  /** said in the Warden's voice and written; `then`: how the ink ends the line where the voice trails off */   // (task DU1)
  function say(line: string, secs: number, then = line) { seal.root.userData.writes = line; o.guide.quiet('inward-seal'); o.guide.bark('inward-seal', line, secs, { tone: 'warden' }); write(then, secs); note('writes', { text: then }); }   // (task DU1)
  function tickInk(dt: number) {   // (task DU1)
    if (!ink) return; ink.t += dt; if (ink.t > ink.secs + .4) { unwrite(); return; }   // (task DU1)
    face.copy(seal.at).setY($.g() + 2.4); face.z += .5; const V = viewAt(o.camera, face, va), n = ink.rows.length, wide = Math.max(...ink.rows.map(r => r.reduce((a, w) => a + w.widthAt(1), 0) + .3 * (r.length - 1)));   // (task DU1)
    const f = Math.max(.044 * V.h, Math.min(3.35 / wide, 2.35 / (n * 1.16), .078 * V.h)), out = Math.max(0, Math.min(1, (ink.secs + .4 - ink.t) / .4)); upV.setFromMatrixColumn(o.camera.matrixWorld, 1); rightV.setFromMatrixColumn(o.camera.matrixWorld, 0); let i = 0;   // (task DU1)
    ink.rows.forEach((r, ri) => { let x = -(r.reduce((a, w) => a + w.widthAt(f), 0) + .3 * f * (r.length - 1)) / 2; const y = .34 + ((n - 1) / 2 - ri) * f * 1.16;   // (task DU1)
      for (const w of r) { const ww = w.widthAt(f); w.size(f); w.mesh.position.copy(face).addScaledVector(rightV, x + ww / 2).addScaledVector(upV, y); w.mesh.quaternion.copy(o.camera.quaternion); x += ww + .3 * f; w.mat.opacity = Math.max(0, Math.min(1, (ink!.t - i++ * .18) / .25)) * out; } });   // (task DU1)
  }   // (task DU1)

  // ── its bands: the two outer ones are this round's (city/seal-place.ts lights all three again after a lost duel; these stay out) ── (task DU1)
  const rings: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = []; seal.root.traverse(m => { if ((m as T.Mesh).geometry?.type === 'RingGeometry') rings.push(m as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>); });   // (task DU1)
  const keepBands = () => { for (let i = 0; i < bands; i++) { const r = rings[rings.length - 1 - i]; if (r) r.material.opacity = Math.min(r.material.opacity, .08); } };   // (task DU1)

  // ── what a wrong answer does and a right one ── (task DU1)
  interface Deed { t: number; v: Verdict; thing: Thing | null; him: HimAs; it: ItAs; z0: T.Vector3; yaw: number; from: T.Vector3[]; rot: number[]; at: T.Vector3; hi: number; r: number; x: number; hit: boolean }   // (task DU1)
  let deed: Deed | null = null; const p = new T.Vector3(), q = new T.Vector3();   // (task DU1)
  function begin(v: Verdict, thing: Thing | null) {   // (task DU1)
    const z = o.zip(), how = DEEDS[v.rule.how] ?? [v.rule.him ? 'behind' : 'swept', 'stand'], pull = shape === 'pull', m = thing?.members[0]; let him = how[0], it = how[1];   // (task DU1)
    if (!v.won && (v.topped || him !== 'seal')) him = pull ? 'seal' : 'swept'; if (v.topped) it = v.rule.it === 'stays' ? 'stand' : 'carried'; if (v.rule.it === 'carried' && (it === 'stand' || it === 'up')) it = 'carried'; if (v.rule.it === 'stays' && it === 'roll') it = 'stand';   // (task DU1)
    const s = m ? $.sizeAt(m) : { r: .4, lo: 0, hi: 1 }, a = m ? m.holder.position.clone().setY($.g()) : z.clone(); a.x = Math.max(midX - 1.7, Math.min(midX + 1.7, a.x)); a.z = foot + Math.max(2.3 /* (task ST3; was 1.5) */, Math.min(3, dOf(a)));   // (task DU1)
    deed = { t: 0, v, thing, him, it, z0: z.clone(), yaw: o.zipYaw(), from: thing ? thing.members.map(x => x.holder.position.clone()) : [], rot: thing ? thing.members.map(x => x.holder.rotation.z) : [], at: a, hi: Math.min(3.4, Math.max(.3, s.hi)), r: Math.min(1.2, s.r), x: midX + (a.x > midX ? -1.15 : 1.15), hit: false };   // (task DU1)
    if (thing) for (const x of thing.members) x.body.mode = 'owned';   // (task DU1)
    if ($.standY !== null && him !== 'stay') $.standY = null;   // (task DU1)
    note(v.won ? 'holds' : 'swept', { tide: shape, height: +height.toFixed(2), thing: thing?.word ?? null, how: v.rule.how, topped: v.topped }); win().__vlZipV3?.express?.(v.won ? 'effort' : 'joke', .3); sfx.surf(shape === 'high');   // (task DU1)
  }   // (task DU1)
  function tickDeed(dt: number) {   // (task DU1)
    const D = deed!; D.t += dt; const u = Math.min(1, D.t / DEED_SECS), on = step01(0, .2, u), off = step01(.8, 1, u), up = on * (1 - off), g = $.g(), S = Math.sin, pull = shape === 'pull', H = shape === 'high' ? height : TIDE.low, live = D.thing && !D.thing.gone ? D.thing : null;   // (task DU1)
    // the thing: where its first member is; the others keep their places round it (task DU1)
    const lead = q.copy(D.at); let turn = 0, spin = 0; const water = shape === 'pull' ? 0 : shape === 'high' ? H * S(Math.PI * Math.min(1, u * 1.15)) : H * up;   // (task DU1)
    const hang = Math.min(2.6, Math.max(.9, (D.v.rule.reach ?? 1.4) * .75)), edge = at(D.x, 3.15), toSeal = step01(.05, .42, u), back = step01(.55, 1, u);   // (task DU1)
    if (D.it === 'up') lead.y = g + mix(1.7, 1.75 + hang, up) + .06 * S(clock * 7);   // (task DU1)
    else if (D.it === 'float') { lead.y = g + water * .9 + .05 * S(clock * 4) * up; turn = (shape === 'high' ? .2 /* (task ST3; at .5 it rolled out from under him) */ : .1) * S(u * Math.PI * 2) * up; if (shape === 'low') lead.z = mix(D.at.z, foot + Math.min(1.1 + D.r, dOf(D.at)), S(Math.PI * u) ** 2); if (!D.hit && u > .5) { D.hit = true; if (shape === 'low') sfx.boing(); } }   // (task DU1)
    else if (D.it === 'bend') turn = (pull ? -.55 : .55) * up * (1 + .12 * S(clock * 11));   // (task DU1)
    else if (D.it !== 'stand') {   // (task DU1)
      if (pull) { lead.lerpVectors(D.at, at(D.at.x, 1), toSeal); lead.lerp(edge, back); if (!D.hit && u > .42) { D.hit = true; sfx.boing(); } } else lead.lerpVectors(D.at, edge, ease(u));   // (task DU1)
      lead.y = g + (D.it === 'surf' ? water * 1.02 : D.it === 'carried' ? water * .7 : water * .3); if (D.it === 'roll') turn = Math.PI * 2 * ease(u); spin = D.it === 'carried' ? Math.PI * 1.5 * ease(u) : 0;   // (task DU1)
    }   // (task DU1)
    // he (task DU1)
    const zp = p.copy(D.z0); let yaw = D.yaw; const north = 0;   // (task DU1)
    if (D.him === 'top') { zp.lerp(r2.set(lead.x, D.z0.y, lead.z), on); zp.y = g + (D.it === 'float' ? lead.y - g + Math.min(.7, D.hi * .55) : D.hi) * up; yaw = north; }   // (task DU1)
    else if (D.him === 'under') { zp.lerp(at(D.at.x, dOf(D.at)), on); zp.y = g + hang * up + .05 * S(clock * 5) * up; yaw = north + .35 * S(clock * 2.2) * up; }   // (task DU1)
    else if (D.him === 'behind') { zp.lerp(at(D.at.x, Math.min(PLACE.south - .3, dOf(D.at) + D.r + .55)), on); yaw = north; }   // (task DU1)
    else if (D.him === 'flag') { zp.lerp(at(D.at.x + .15 * S(clock * 9) * up, dOf(D.at) + (pull ? -1 : 1) * Math.min(1.1, D.r + .5)), on); zp.y = g + .5 * up; yaw = pull ? Math.PI : north; }   // (task DU1)
    else if (D.him === 'swept') { zp.lerpVectors(D.z0, dry(), ease(u)); zp.y = g + (shape === 'high' ? H * .55 : .22) * S(Math.PI * u); yaw = D.yaw + (Math.PI * 2 + wrapTo(north - D.yaw)) * ease(u); }   // (task DU1)
    else if (D.him === 'seal') { zp.lerpVectors(D.z0, at(midX, .95), toSeal); zp.lerp(dry(), back); zp.y = g + .18 * S(Math.PI * back); yaw = D.yaw + wrapTo(north - D.yaw) * toSeal; if (!D.hit && u > .42) { D.hit = true; sfx.boing(); } }   // (task DU1)
    if (D.v.won && bands + 1 < TIDE.bands && D.him !== 'stay') { const d = dry(), k = step01(.7, 1, u); zp.x = mix(zp.x, d.x, k); zp.z = mix(zp.z, d.z, k); }   // (task ST3, J1) the first tide sets him down on dry stone: the high one comes for something he does, never by itself
    if (D.him !== 'stay') o.ride(zp, yaw);   // (task DU1)
    if (live && D.v.won && (D.it === 'up' || D.it === 'float')) { lead.x = mix(lead.x, midX - 3.3, off); lead.z = mix(lead.z, foot + 3.2, off); }   // (task ST3) what carried him waits at the side: the seal's face is free to be read
    if (live) { if (D.it === 'head') lead.copy(zp).setY(mix(g, zp.y + 1.62, on)); if (D.it === 'up' && D.him !== 'under' && D.him !== 'stay') { lead.x = zp.x; lead.z = zp.z + .3; }   // (task DU1)
      live.members.forEach((m, i) => { const f = D.from[i] ?? D.from[0]; m.holder.position.lerpVectors(f, i ? r2.copy(f).sub(D.from[0]).add(lead) : lead, Math.min(1, on * 1.2)); m.holder.rotation.z = (D.rot[i] ?? 0) + turn; if (spin) m.holder.rotation.y += Math.PI * 1.5 * dt / DEED_SECS; }); }   // (task DU1)
    if (u >= 1) endDeed();   // (task DU1)
  }   // (task DU1)
  // (task ST3) while the seal's face is written on, what flies keeps to its left; the round over, it goes up over the keeper's house and waits on the far side, to the
  // left of the bridge, and stays there (J6: the things of the contest do not follow him out of the seal's place): clear of the face, of him and of the lens (J3: a boat went by right before it), and out of the picture of the wall ride, which looks the other way
  const parked = new Map<Thing, number>(), was1 = new Map<Thing, string>(); let openT = 0;   // (task ST3, N3) was1: how many it was, and how big
  function park(dt: number) {
    if (seal.root.userData.opening) openT += dt; const over = done || part === 'last' || !deed && !!result?.won && bands + 1 >= TIDE.bands, on = over /* (task ST3, J6) for good: let go, they came back to him, and the boat's hull hung over him at the edge. (N2) Whatever he rides */ || !$.riding && !!ink && !deed /* (and while anything is being written on its face, they keep to the side) */ && Math.hypot(o.zip().x - seal.at.x, o.zip().z - seal.at.z) < SEAL.near + 1;
    if (on && !openT && !$.riding /* (task ST3, J2) what he says once it opens is his at once: it was taken along with the others */) for (const x of $.things) if (!parked.has(x) && (!done || seen.has(x.id)) /* (task ST3, N1) the contest's own: what he says after a lost duel is his */ && here(x) && ['hover', 'float'].includes($.modeOf(x)) /* (task ST3, C6) what walks with him stays on its feet */) { parked.set(x, parked.size); for (const m of x.members) m.body.mode = 'owned'; }
    for (const [x, i] of [...parked]) { if (x.gone || deed?.thing === x || $.riding?.t === x /* (task ST3, N2) the one he rides leaves the row as it is */) { parked.delete(x); continue; }
      const now = [x.members.length, x.facts.scale ?? 1].join(), old = was1.get(x); was1.set(x, now);
      if (openT > 0 && old !== undefined && old !== now) {   // (task ST3, N3) his voice is back and he has made it many, or bigger: it comes to him
        const z = o.zip(), y = o.zipYaw(), fx = -Math.sin(y), fz = -Math.cos(y); x.members.forEach((m, j) => { const a = 2.5 + (j / 4 | 0) * .9, b = 1.2 + (j % 4) * .9; m.body.home.set(z.x + fx * a - fz * b, $.g(), z.z + fz * a + fx * b); m.place = m.body.home.clone(); m.body.vel.set(0, 0, 0); m.body.mode = $.modeOf(x); }); parked.delete(x); continue; }
      if (!on) { for (const m of x.members) { m.body.home.copy(m.holder.position).setY($.g()); m.body.vel.set(0, 0, 0); m.body.mode = $.modeOf(x); } parked.delete(x); continue; }
      x.members.forEach((m, j) => { const col = (j % 3) * .55, row = (j / 3 | 0) * .5; /* (task ST3, C5) many of a kind keep together, away from the middle: they were a row across the seal's face */
        if (over) { r2.set(midX - 8.6 - 1.4 * (i % 2) - col, 0, seal.at.z - 5.5 - 1.8 * (i >> 1)); const h = m.holder.position; r2.y = $.g() + 2.8 + row + .9 * (i % 2) + .08 * Math.sin(clock * 1.6 + i) + Math.min(3.6, .7 * Math.hypot(h.x - r2.x, h.z - r2.z)); }   // (up first, then over the roof)
        else r2.set(midX - Math.min(4.9, 3.9 + .5 * i + col + Math.max(0, $.sizeAt(m).r - 1)), $.g() + 1.5 + .8 * i + row, foot + 2.2);
        m.holder.position.lerp(r2, Math.min(1, dt * 1.5)); }); }
  }
  const r2 = new T.Vector3(), wrapTo = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));   // (task DU1)
  /** nothing he made goes: it stands where the water left it, as itself */   // (task DU1)
  function endDeed() {   // (task DU1)
    const D = deed!; deed = null; if (D.him !== 'stay') { const z = o.zip().clone().setY($.g()); if (!D.v.won) z.copy(dry()); o.ride(z, 0); o.ride(null); o.lift($.g()); }   // (task DU1)
    if (D.thing && !D.thing.gone) { const x = D.thing; x.members.forEach((m, i) => { m.holder.rotation.z = D.rot[i] ?? 0; const h = m.holder.position; m.body.mode = $.modeOf(x); if (m.body.mode === 'ground' || m.body.mode === 'follow') h.y = $.g(); m.body.home.copy(h).setY($.g()); m.body.vel.set(0, 0, 0); m.place = h.clone(); });   // (task DU1)
      if (D.v.rule.leaves === 'grown' && !x.facts.grown) { x.facts.grown = 1; for (const m of x.members) { const to = m.holder.scale.x * 1.6; m.grow = { from: m.holder.scale.x, to, t: 0, dur: .8 }; m.body.radius *= 1.6; m.body.height *= 1.6; } sfx.expand(); } }   // (task DU1)
    result = D.v; wasWet = D.him !== 'stay' && wet(o.zip()); /* (task ST3, M2) */   // (task DU1)
  }   // (task DU1)
  let result: Verdict | null = null, judged = false;   // (task DU1)

  /** the tide is home: what it means */   // (task DU1)
  function settle() {   // (task DU1)
    judged = false; const v = result; result = null; heldFor = restFor = triedFor = 0;   // (task DU1)
    if (!v) { go('gather'); return; }   // (it met nobody) (task DU1)
    if (v.won) {   // (task DU1)
      const r = rings[rings.length - 1 - bands]; bands++; losses = 0; if (r) $.fx.burst(seal.at.clone().setY($.g() + 2.4), 30, 2.4, '#eef0f3'); sfx.fracture(bands - 1); win().__vlZipV3?.express?.('delight', .4); $.later(2, () => win().__vlZipV3?.express?.(null, .6)); note('band out', { bands });   // (task DU1)
      if (bands >= TIDE.bands) { say(VOICE_LINES[2].text, 3.6); go('last'); endAt = clock + 4.4; return; }   // (task DU1)
      say(VOICE_LINES[1].text, 3); ({ tide: shape, height } = nextTide(v.rule)); /* (task ST3, J1: it came by itself where he stood) */ note('next', { tide: shape, height: +height.toFixed(2) });   // (task DU1)
    } else { losses++; lost++; win().__vlZipV3?.express?.(null, .8); say(VOICE_LINES[1].text, 3.4, v.wrote); note('set down', { at: o.zip().toArray().map(x => +x.toFixed(2)), losses }); }   // (task DU1)
    go('gather');   // (task DU1)
  }   // (task DU1)
  let folding = false;   // (task SB3, SEAL2-3)
  const go = (x: Part) => { part = x; t = 0; };   // (task DU1)

  // ── after three losses Mira's page lies at the water's edge and does with the water what paper does (OFFER) ── (task DU1)
  let page: T.Mesh | null = null;   // (task DU1)
  function tickPage(front: number, dt: number) {   // (task DU1)
    const on = losses >= OFFER.page && part !== 'away' && !done; if (!on) { if (page) page.visible = false; return; }   // (task DU1)
    if (!page) { page = new T.Mesh(new T.PlaneGeometry(.42, .56), new T.MeshLambertMaterial({ color: '#f6e6c4', side: T.DoubleSide })); page.name = 'seal-offer-page'; $.root.add(page); }   // (task DU1)
    const d = 3.2, k = part === 'gather' ? Math.min(1, t / gatherSecs()) : part === 'run' ? 1 : 0, flies = OFFER.does[shape] === 'flies', y = flies ? 1.5 * k + .12 * Math.sin(clock * 3) * k : front > d ? (shape === 'high' ? height * .8 : TIDE.low) + .04 * Math.sin(clock * 4) : 0;   // (task DU1)
    page.visible = true; p.copy(at(midX + 1.7, d, .05 + y)); page.position.lerp(p, page.userData.on ? Math.min(1, dt * 5) : 1); page.userData.on = true; page.rotation.set(-Math.PI / 2 + (flies ? .5 * k * Math.sin(clock * 2.3) : .12 * Math.sin(clock * 3)), 0, .4 + (flies ? clock * .6 * k : 0));   // (task DU1)
  }   // (task DU1)
  // (task ST3) while he goes to a fallen letter, shoves it or steps up on it, the water waits, as it does while he writes: `TRY` s in all for one tide, so that nobody holds it off by pushing letters about
  /** `EDGE` m from the seal's foot a letter he shoves goes no farther, and he steps up on it there: it was shoved against the seal, where he stands still and can never get up */
  const TRY = 6, EDGE = 1.5; let triedFor = 0, tryTill = 0, nearest = 1e9;
  function watchFeet(dt: number) {   // (task ST3)
    const z = o.zip(); let d = 1e9, shoves = false; for (const b of $.blocks.blocks) { const q0 = b.m.position; if (!onStone(q0, 1)) continue; b.idle = 0; b.life = Math.max(b.life, b.age + 6); /* while the water is up they keep their size (a letter gone small stands lower than the low water) and do not crumble: it leaves the letters, and one that went from under him let the high wave come to him by itself */ if (b.shove > 0) { shoves = true; if (q0.z < foot + EDGE) { q0.z = foot + EDGE; b.shove = .8; } } d = Math.min(d, Math.hypot(q0.x - z.x, q0.z - z.z)); }
    const comes = dt > 0 ? (nearest - d) / dt : 0; nearest = d; if (d < 3.2 && (shoves || comes > .5 && comes < 12)) tryTill = clock + .5;
  }
  const trying = (dt: number) => { if ($.standY !== null || clock >= tryTill || triedFor >= TRY) return false; if (!triedFor) note('waits', { for: 'his feet' }); triedFor += dt; return true; };   // (task ST3)
  /** (task ST3) the word he stands on, whichever tide it fell in: the letters of its row that still lie there; null off the letters */
  const stoodOn = () => { if ($.standY === null) return null; const z = o.zip(); let best: (typeof $.blocks.blocks)[number] | null = null, bd = .5; for (const b of $.blocks.blocks) { const d = Math.hypot(b.m.position.x - z.x, b.m.position.z - z.z); if (d < bd) { bd = d; best = b; } } return best && $.blocks.blocks.filter(b => b.row === best!.row).map(b => b.ch).join(''); };
  const gatherSecs = () => TIDE.gather * Math.min(TIDE.kindest, Math.pow(TIDE.kinder, losses));   // (task DU1)

  /** what he does: a thing made, a word fallen, a walk down into its reach */   // (task DU1)
  let fromFar = false; const far = () => { fromFar = !onStone(o.zip(), 1); };   // (task ST3, C2) his last word was said from off the paving
  const was0 = new Map<number, string>();   // (task ST3, C3, C7) how each thing stood when it was last looked at: how many, and how big
  function listen() {   // (task DU1)
    for (const x of $.things) if (seen.has(x.id) && here(x) && !still(x)) { const now = [x.members.length, x.facts.scale ?? 1, x.facts.big ?? 0, x.facts.tiny ?? 0].join(), old = was0.get(x.id); if (old !== undefined && old !== now) { ask = true; far(); note('changed', { word: x.word, on: shape }); } was0.set(x.id, now); }   // (task ST3, C3, C7) a thing made many or bigger is something he did: the tide answers it too
    for (const x of $.things) if (!x.gone && !seen.has(x.id) && x.members.length && by(x)) { seen.add(x.id); if (still(x)) { ask = false; continue; } fresh = x; letters = null; far(); note('made', { word: x.word, on: shape }); }   // (task DU1)
    if ($.newest && $.newest.at > lettersAt) { lettersAt = $.newest.at; const b = $.newest.bs[0]; if (b && onStone(b.m.position, 1)) { letters = { bs: $.newest.bs, at: clock }; fresh = null; ask = true; far(); note('letters', { word: letters.bs.map(x => x.ch).join('') }); } }   // (task DU1)
    if (fresh && (fresh.gone || fresh.t >= arrival(fresh))) { if (!fresh.gone) ask = true; fresh = null; }   // (task DU1)
    const w = wet(o.zip()) && $.standY === null; /* (task ST3, M2) down off a word he stood on is walking in */ if (w && !wasWet && !$.riding) { ask = true; fromFar = false; /* (task ST3, M1) */ note('walks in'); } wasWet = w;   // (task DU1)
  }   // (task DU1)
  /** a word he only stands beside (death, grief): no tide comes near it */   // (task DU1)
  const quiet = () => { const x = $.things.filter(here).pop(); return !!x && still(x); };   // (task DU1)
  function meet() {   // (task DU1)
    judged = true; ask = false; /* (what he does from here on calls the next one) */ if (!onStone(o.zip(), 1) && !fromFar) { letters = null; return; } /* (task ST3, C2) he has walked off to the bridge since: it finds nobody, whatever stands there. But a word said from where he stands there is met */ const all = standing(), best = all.length ? judgeAll(shape, all.map(cardOf), height) : null;   // (task DU1)
    note('met', { tide: shape, counted: all.map(x => x.word), stood: $.things.filter(x => x.members.length).map(x => { const h = x.members[0].holder.position; return { word: x.word, x: +(h.x - midX).toFixed(2), d: +dOf(h).toFixed(2), age: +x.t.toFixed(1), needs: +arrival(x).toFixed(1), how: $.modeOf(x), here: here(x), gone: !!x.gone }; }) });   // (task SB3, SEAL2-6) what stood there and what was counted
    const on = stoodOn(), holds = !!on && judgeLetters(shape, on, true).won;   // (task ST3)
    if (best?.v.won || (best && !letters && !holds /* (task ST3) */)) { begin(best!.v, all.find(x => x.word === best!.c.word && x.props === best!.c.props) ?? null); return; }   // (task DU1)
    if (letters || on) { begin(judgeLetters(shape, on ?? letters!.bs.map(x => x.ch).join(''), !!on), null); letters = null; return; }   // (task DU1; task ST3: the word he stands on, also one from a tide before)
    if (!wet(o.zip())) return;   // (nobody there: it goes home, and nothing is counted) (task DU1)
    begin({ rule: { how: 'swept', when: {}, him: false, it: 'stays', seen: TIDE_NOTHING.seen, why: '' }, won: false, topped: false, wrote: TIDE_NOTHING.wrote }, null);   // (task DU1)
  }   // (task DU1)

  return {   // (task DU1)
    tide, get done() { return done; }, get part() { return part; }, get shape() { return shape; }, get height() { return height; }, get bands() { return bands; }, get losses() { return losses; }, get lost() { return lost; }, get asked() { return ask; }, get playing() { return !!deed; }, get log() { return log; },   // (task DU1)
    set arrival(f: (x: Thing) => number) { arrival = f; },   // (task DU1)
    /** (for a probe) the tide is placed by hand from here on */   // (task DU1)
    byHand: false,   // (task DU1)
    /** (for a probe) straight to the duel */   // (task DU1)
    skip() { done = true; bands = TIDE.bands; tide.set(null); },   // (task DU1)
    tick(dt: number) {   // (task DU1)
      clock += dt; tide.him = o.zip(); /* (task ST3) */ if (this.byHand) { tide.tick(dt); return; } tickInk(dt); if (bands && !seal.duel) keepBands();   // (task DU1)
      ($.inwardPlace as { away?: boolean }).away = !done && part !== 'away';   // (task ST3) while the water is up, the seal's two speakers keep their lines to themselves
      if (!done && seal.state === 'won') this.skip();   // (task ST3) the way already stands open (a run taken up again past it): the water has nothing to ask
      park(dt); if (done) { tide.tick(dt); /* (task SB3: the stone dries) */ return; }   // (task ST3: park)   // (task DU1)
      const z = o.zip(), near = Math.hypot(z.x - seal.at.x, z.z - seal.at.z) < SEAL.near, scene = $.hushed || !!win().__vlFilm?.playing || win().__vlRun?.phase === 'scene';   // (task DU1)
      if (deed) tickDeed(dt);   // (task DU1)
      const may = $.phase === 'words' && near && $.inwardPlace.active && (was?.() ?? true) && !scene && !quiet();   // (task DU1)
      if (!may && !deed && !result /* (task ST3, M3) what is decided is counted, wherever he runs */ && part !== 'last' && part !== 'home') { if (part === 'gather' && t > 0 && !scene) { if (!folding) { folding = true; win().__vlZipLook?.(null); } t = Math.max(0, Math.min(t, gatherSecs()) - dt * 4); tide.set({ id: shape, part: 'gather', k: t / gatherSecs(), height }); tide.tick(dt); return; } /* (task SB3, SEAL2-3: he has walked off: the water lies down before it goes; a scene still cuts it) */ if (part !== 'away') { go('away'); ask = judged = false; result = null; heldFor = restFor = triedFor = 0; /* (task ST3, C4) the next tide is a new one */ tide.set(null); win().__vlZipLook?.(null); tickPage(0, dt); } tide.tick(dt); return; }   // (task DU1)
      folding = false;   // (task SB3, SEAL2-3)
      if (part === 'away') { go('gather'); wasWet = false; if (!met) { met = true; say(VOICE_LINES[0].text, 3.6); note('first tide'); } }   // (task DU1)
      watchFeet(dt); /* (task ST3) */ if (!deed) listen(); const arriving = !!fresh, slow = !deed && (typing() || arriving) ? TIDE.slow : 1;   // (task DU1)
      if (part === 'last') { t += dt; if (clock >= endAt) { done = true; tide.set(null); win().__vlZipLook?.(null); note('done'); } tide.tick(dt); return; }   // (task DU1)
      if (part === 'gather') { t += dt * slow; const k = Math.min(1, t / gatherSecs()); tide.set({ id: shape, part: 'gather', k, height }); if (k >= 1 && ask && !arriving && !trying(dt) /* (task ST3) */) { go('run'); sfx.whoosh(); note('comes', { tide: shape, height: +height.toFixed(2) }); } }   // (task DU1)
      else if (part === 'run') {   // (task DU1)
        const inWet = wet(z), reach = inWet ? dOf(z) : PLACE.out, stop = Math.max(1, reach - .35), k0 = t / TIDE.run, front = shape === 'pull' ? 9 * k0 : tide.front; let hold = false;   // (task DU1)
        const all = standing(), first = Math.min(reach, ...all.map(x => Math.max(2.4 /* (task ST3: the wave is under way before it meets him; was 1.2) */, dOf(x.members[0].holder.position)))), waits = shape === 'pull' ? 2.4 : Math.min(stop, first - .2);   // (task ST3, C1) it waits short of whichever it would reach first, him or a thing that stands there
        if (!judged && !deed) {   // (task DU1)
          if ((typing() || arriving) && front >= waits /* (task ST3, C1) */ && heldFor < TIDE.hold) { hold = true; heldFor += dt; }   // (it waits before his feet while he writes) (task DU1)
          else if (front >= waits && trying(dt)) hold = true;   // (task ST3)
          else if (losses >= OFFER.rest && front >= waits /* (task ST3, C1) */ && restFor < OFFER.restSecs) { hold = true; restFor += dt; }   // (the fourth time it stops by itself, and only then comes on) (task DU1)
        }   // (task DU1)
        if (!hold) t += dt * slow; const k = Math.min(1, t / TIDE.run); tide.set({ id: shape, part: 'run', k, height });   // (task DU1)
        if (!judged && !hold && (shape === 'pull' ? k > .35 : tide.front >= first - .1 || k >= 1)) meet();   // (task DU1)
        if (k >= 1 && !hold) go('home');   // (task DU1)
      } else if (part === 'home') { t += dt; const k = Math.min(1, t / TIDE.home); tide.set({ id: shape, part: 'home', k, height }); if (k >= 1 && !deed) settle(); }   // (task DU1)
      if (!deed && part === 'gather') win().__vlZipLook?.(at(midX, Math.max(.4, tide.front), shape === 'high' ? height * .6 : .1));   // (task DU1)
      tickPage(tide.front, dt); tide.tick(dt);   // (task DU1)
    },   // (task DU1)
  };   // (task DU1)
}
