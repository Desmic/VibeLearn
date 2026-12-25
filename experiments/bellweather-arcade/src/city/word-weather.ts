// (task SY1) The sky answers a word for a little while, and lets go by itself: rain falls through the sun, rings the paving, and leaves a bow
// opposite the sun; night comes down with the lamps lit and small lights about; wind goes through the court with petals in it; music has
// everything he made keep time. One turn at a time, by degrees both ways. The times and colours are data (worlds/first-words-said.ts
// SKY_TURNS). All that falls or flies is worked out on the card from one clock, so a turn costs two or three draws and nothing between turns.
import * as T from 'three';
import { SKY_TURNS, type SkyTurn } from '../worlds/first-words-said';

export interface WordWeatherOpts {
  root: T.Object3D; camera: T.Camera; ground: () => number; walker: () => T.Vector3;
  /** the light of the place (main.ts `__vlMood`); null: none yet */
  mood: () => { force(name: string | null, k?: number): void; state: unknown } | null;
  /** a gust through the made things (kit/thing-world.ts blow) */ blow?: (dir?: T.Vector3) => void;
  /** a beat of the music: how strong (the first of a bar 1), and which */ beat?: (k: number, n: number) => void;
  /** a turn begins (true) or has gone: for its sound */ sound?: (turn: SkyTurn, on: boolean) => void;
  /** true while somebody else has the light (the Warden's scene): a turn lets go at once and none begins */ taken?: () => boolean;
}
const smooth = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const BOX = new T.Vector3(17, 9, 17);
// one small flat piece each, placed by its own four numbers in a box that goes along with the lens; what leaves on one side comes in on the other
const flyVert = /* glsl */`
  attribute vec4 aSeed; uniform float uTime, uWave, uSpin; uniform vec3 uCentre, uBox, uVel, uDrift; uniform vec2 uSize; uniform float uFloor; varying vec2 vUv; varying float vA; varying float vS;
  void main() {
    vUv = uv; vS = aSeed.w;
    vec3 p = aSeed.xyz * uBox + uVel * uTime * (.8 + .4 * aSeed.w) + uDrift;
    p += uWave * vec3(sin(uTime * (.7 + aSeed.x) + aSeed.w * 40.), sin(uTime * (.9 + aSeed.z) + aSeed.x * 30.) * .7, cos(uTime * (.6 + aSeed.y) + aSeed.z * 50.));
    p = mod(p - uCentre + uBox * .5, uBox) - uBox * .5 + uCentre;
    vec3 edge = abs(p - uCentre) / (uBox * .5); vA = (1. - smoothstep(.75, 1., max(edge.x, edge.z))) * smoothstep(uFloor - .05, uFloor + .35, p.y);
    vec4 mv = viewMatrix * vec4(p, 1.); vA *= smoothstep(.7, 2.2, -mv.z);
    vec3 along = normalize((viewMatrix * vec4(uVel + vec3(0., 1e-4, 0.), 0.)).xyz); vec2 a = normalize(along.xy + vec2(1e-5)); float r = uSpin * (uTime * (1.5 + aSeed.y * 2.) + aSeed.x * 6.28);
    a = mat2(cos(r), -sin(r), sin(r), cos(r)) * a; vec2 q = position.xy * uSize * (.7 + .6 * aSeed.z); if (uSpin > 0.) q.x *= .35 + .65 * abs(sin(uTime * 2.2 + aSeed.w * 20.));
    mv.xy += a * q.y + vec2(-a.y, a.x) * q.x; gl_Position = projectionMatrix * mv;
  }`;
const flyFrag = /* glsl */`
  uniform vec3 uColour; uniform float uK, uRound, uTime; varying vec2 vUv; varying float vA; varying float vS;
  void main() { vec2 q = vUv - .5; float a = uRound > 1.5 ? pow(max(0., 1. - length(q) * 2.), 2.) * (.35 + .65 * pow(.5 + .5 * sin(uTime * (1. + vS) + vS * 60.), 2.))
      : uRound > .5 ? smoothstep(.5, .42, length(q * vec2(1.25, 1.))) : smoothstep(.5, .0, abs(q.x)) * smoothstep(.0, .35, vUv.y) * smoothstep(1., .8, vUv.y);
    if (vS > .15 + uK * 1.2) discard; a *= vA * uK; if (a < .01) discard; gl_FragColor = vec4(uColour * (.85 + .3 * vS), a);
    #include <colorspace_fragment>
  }`;
const ringVert = /* glsl */`
  attribute vec4 aSeed; uniform float uTime, uFloor; uniform vec3 uCentre; varying vec2 vUv; varying float vT; varying float vS;
  float h(float n) { return fract(sin(n) * 43758.5453); }
  void main() { float c = uTime * (1.1 + aSeed.w * .7) + aSeed.z * 9., n = floor(c); vT = fract(c); vUv = uv; vS = aSeed.w; vec2 o = vec2(h(n * 1.7 + aSeed.x * 91.), h(n * 2.3 + aSeed.y * 57.)) - .5;
    vec3 p = vec3(floor(uCentre.x) + o.x * 13., uFloor + .025, floor(uCentre.z) + o.y * 13.); float s = .05 + vT * (.16 + .14 * aSeed.w); p.xz += position.xy * s * 2.; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const ringFrag = /* glsl */`
  uniform vec3 uColour; uniform float uK; varying vec2 vUv; varying float vT; varying float vS;
  void main() { if (vS > .1 + uK * 1.1) discard; float r = length(vUv - .5) * 2., a = smoothstep(.62, .82, r) * smoothstep(1., .86, r) * (1. - vT) * uK * .8; if (a < .01) discard; gl_FragColor = vec4(uColour, a);
    #include <colorspace_fragment>
  }`;
// the bow: 42 degrees round the point opposite the sun, the outer one fainter and the other way about
const bowVert = /* glsl */`varying vec3 vDir; void main() { vDir = normalize(position); vec4 p = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.); gl_Position = p.xyww; }`;
const bowFrag = /* glsl */`
  uniform vec3 uAnti; uniform float uK; varying vec3 vDir;
  vec3 hue(float h) { return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
  void main() { vec3 d = normalize(vDir); float a = degrees(acos(clamp(dot(d, uAnti), -1., 1.))), x = (a - 40.2) / 2.6, y = (a - 50.2) / 3.4;
    float one = smoothstep(0., .18, x) * smoothstep(1., .82, x), two = smoothstep(0., .2, y) * smoothstep(1., .8, y) * .28, low = smoothstep(-.02, .1, d.y);
    vec3 c = mix(vec3(1.), hue((1. - x) * .76), .8) * one + mix(vec3(1.), hue(y * .76), .8) * two + vec3(1., .97, .9) * smoothstep(40.6, 20., a) * .06;
    gl_FragColor = vec4(c * uK * low, 1.);
    #include <colorspace_fragment>
  }`;

export function buildWordWeather(o: WordWeatherOpts) {
  const group = new T.Group(); group.name = 'word-weather'; o.root.add(group);
  const plate = new T.PlaneGeometry(1, 1), clock = { value: 0 }, centre = { value: new T.Vector3() }, floor = { value: 0 };
  const seeds = (n: number) => { const g = new T.InstancedBufferGeometry(); g.index = plate.index; g.setAttribute('position', plate.attributes.position); g.setAttribute('uv', plate.attributes.uv); const a = new Float32Array(n * 4); let s = 7 + n; for (let i = 0; i < a.length; i++) a[i] = (s = (s * 16807) % 2147483647) / 2147483647; g.setAttribute('aSeed', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n; return g; };
  const mesh = (g: T.BufferGeometry, m: T.ShaderMaterial, name: string, order = 7) => { const x = new T.Mesh(g, m); x.name = name; x.frustumCulled = false; x.renderOrder = order; x.visible = false; group.add(x); return x; };
  function flying(name: string, n: number, u: { colour: string; size: [number, number]; vel: [number, number, number]; wave: number; round: number; spin?: number; glow?: boolean }) {
    const U = { uTime: clock, uCentre: centre, uFloor: floor, uBox: { value: BOX }, uVel: { value: new T.Vector3(...u.vel) }, uDrift: { value: new T.Vector3() }, uWave: { value: u.wave }, uSpin: { value: u.spin ?? 0 }, uSize: { value: new T.Vector2(...u.size) }, uColour: { value: new T.Color(u.colour) }, uK: { value: 0 }, uRound: { value: u.round } };
    return { m: mesh(seeds(n), new T.ShaderMaterial({ uniforms: U, vertexShader: flyVert, fragmentShader: flyFrag, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: u.glow ? T.AdditiveBlending : T.NormalBlending }), name), U };
  }
  type Made = { m: T.Mesh; U: Record<string, { value: any }> };
  // (made at the first turn that needs them)
  let rain: Made | null = null, rings: Made | null = null, bow: Made | null = null, petals: Made | null = null, lights: Made | null = null;
  const S = SKY_TURNS, tint = new T.Color(), dir = new T.Vector3();
  let on: { turn: SkyTurn; t: number; k: number; leaving: number | null; gusts: number; beats: number; colour: string | null } | null = null, bowT = -1, moodHeld = false;
  const show = (x: Made | null, k: number) => { if (!x) return; x.m.visible = k > .004; x.U.uK.value = k; };
  const light = (name: string | null, k = 1) => { const M = o.mood(); if (!M) return; if (name) { M.force(name, k); moodHeld = true; } else if (moodHeld) { M.force(null); moodHeld = false; } };
  function build(turn: SkyTurn, colour: string | null) {
    if (turn === 'rain') { rain ??= flying('word-rain', S.rain.count, { colour: S.rain.colour, size: [.03, .7], vel: [-.9, -9.5, .5], wave: 0, round: 0 });
      if (!rings) { const U = { uTime: clock, uCentre: centre, uFloor: floor, uColour: { value: new T.Color(S.rain.colour) }, uK: { value: 0 } }; rings = { m: mesh(seeds(150), new T.ShaderMaterial({ uniforms: U, vertexShader: ringVert, fragmentShader: ringFrag, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide }), 'word-rain-rings', 6), U }; }
      if (!bow) { const U = { uAnti: { value: new T.Vector3(0, 0, 1) }, uK: { value: 0 } }; bow = { m: mesh(new T.SphereGeometry(300, 48, 24), new T.ShaderMaterial({ uniforms: U, vertexShader: bowVert, fragmentShader: bowFrag, transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending, toneMapped: false, fog: false }), 'word-bow', -8), U }; }
      tint.set(colour ?? S.rain.colour); if (colour) tint.lerp(new T.Color('#ffffff'), .25); rain.U.uColour.value.copy(tint); rings.U.uColour.value.copy(tint); }
    if (turn === 'wind') { petals ??= flying('word-petals', S.wind.count, { colour: S.wind.colour, size: [.1, .14], vel: [5, -.25, 1.5], wave: .5, round: 1, spin: 1 }); petals.U.uColour.value.set(colour ?? S.wind.colour); }
    if (turn === 'night') { lights ??= flying('word-lights', S.night.count, { colour: S.night.colour, size: [.17, .17], vel: [.12, .06, .05], wave: .9, round: 2, glow: true }); lights.U.uColour.value.set(colour ?? S.night.colour); }
  }
  function finish() { if (!on) return; const turn = on.turn; on = null; show(rain, 0); show(rings, 0); show(petals, 0); show(lights, 0); light(null); o.sound?.(turn, false); }
  const api = {
    group,
    /** the turn that is on (null: the sky is its own) and how far it has come, 0..1 */
    get on(): SkyTurn | null { return on && on.leaving === null ? on.turn : null; }, get k() { return on?.k ?? 0; }, get bow() { return bow?.U.uK.value ?? 0; },
    /** the sky turns. The same again stays longer; another takes its place */
    turn(turn: SkyTurn, colour: string | null = null) {
      if (o.taken?.()) return false; build(turn, colour);
      if (on?.turn === turn) { const s = S[turn]; on.t = Math.min(on.t, s.come * smooth(on.k)); on.leaving = null; on.gusts = 0; on.beats = Math.floor(on.t / S.music.beat); /* (task SY1, B2-02) */ on.colour = colour; return true; }
      finish(); on = { turn, t: 0, k: 0, leaving: null, gusts: 0, beats: 0, colour }; if (turn === 'rain' && bowT >= 0) bowT = Math.max(bowT, S.rain.bow); /* (task SY1, B1-06) the last rain's bow fades as the new rain comes */ o.sound?.(turn, true); return true;
    },
    /** it lets go, by degrees; `now`: at once */
    letGo(now = false) { if (now) { finish(); bowT = -1; show(bow, 0); return; } if (on && on.leaving === null) on.leaving = on.k; if (on) on.t = S[on.turn].come + S[on.turn].stay; },
    tick(dt: number) {
      if (o.taken?.()) { if (on || bowT >= 0) api.letGo(true); return; }
      if (!on && bowT < 0) return;
      clock.value += dt; o.camera.getWorldPosition(centre.value); const z = o.walker(); centre.value.lerp(z, .55); floor.value = o.ground(); centre.value.y = floor.value + BOX.y * .42;
      if (on) {
        const s = S[on.turn], end = s.come + s.stay; on.t += dt; if (on.t >= end && on.leaving === null) on.leaving = on.k;
        on.k = on.leaving === null ? smooth(on.t / s.come) : on.leaving * (1 - smooth((on.t - end) / s.go)); const k = on.k;
        if (on.turn === 'rain') { show(rain, k * .85); show(rings, k); if (on.leaving !== null && bowT < 0 && on.leaving > .5) bowT = 0; }
        else if (on.turn === 'night') { light(S.night.mood, k); show(lights, Math.max(0, k * 1.5 - .5)); }
        else if (on.turn === 'wind') { show(petals, k); while (on.gusts < S.wind.gusts.length && on.t > S.wind.gusts[on.gusts]) { on.gusts++; o.blow?.(dir.set(5, 0, 1.5).normalize()); } }
        else { const n = Math.floor(on.t / S.music.beat); if (n > on.beats && k > .3) { on.beats = n; o.beat?.((n % S.music.bar ? .55 : 1) * k, n); } }
        if (on.t >= end + s.go) finish();
      }
      if (bowT >= 0 && bow) {
        bowT += dt; const st = o.mood()?.state as { sunDir?: T.Vector3 } | undefined, k = smooth(bowT / 2.6) * (1 - smooth((bowT - S.rain.bow) / 3.5)); if (st?.sunDir) bow.U.uAnti.value.copy(st.sunDir).normalize().negate();
        show(bow, k * S.rain.bowK); if (bowT > S.rain.bow + 3.5) { bowT = -1; show(bow, 0); }
      }
    },
    dispose() { api.letGo(true); for (const x of [rain, rings, bow, petals, lights]) if (x) { x.m.geometry.dispose(); (x.m.material as T.Material).dispose(); } plate.dispose(); group.removeFromParent(); },
  };
  return api;
}
export type WordWeather = ReturnType<typeof buildWordWeather>;
