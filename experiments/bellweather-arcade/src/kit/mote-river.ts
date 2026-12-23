import * as T from 'three';

// (task HA1) Rivers of light motes that come from far off to one place on the ground: tens of thousands of points, each a short streak
// along its own way. Every river is a curve of the caller's (four points: the first is where its motes wait, spread wide, like stars
// or glints on water); all of them join over the place and go down it in one turning column. What arrives either runs out along the ground
// with the landing or stays and turns round whoever is being made there, closer and closer, until `made`. `rise`: motes that lift off
// things near by (points of the caller's) and go up into the column. One draw; all motion in the vertex shader from one clock, so
// it can be put at any moment. Game-agnostic.

export interface MoteRiverOpts {
  at: T.Vector3;
  /** a river: where its motes wait (spread by `loose` m), two points to bend past, its colour, its share of the motes */
  rivers: { from: T.Vector3; by: [T.Vector3, T.Vector3]; loose: number; color: T.ColorRepresentation; share: number }[];
  /** the height where they join (m over the place) and how wide the column is there and at the ground */
  join: number; wide: [number, number];
  /** things near by that give their light: points, and the share of the motes that lift off them */
  rise?: { pts: T.Vector3[]; share: number; color: T.ColorRepresentation };
  /** seconds on the caller's clock: they show, the first leaves, the first lands, the last lands, whoever is there is made */
  shown: number; leave: number; land: number; last: number; made: number;
  count: number; size?: number; seed?: number;
}

const MAX = 6;
const VERT = /* glsl */`
  attribute vec4 aSeed; attribute vec4 aWay; attribute vec3 aFrom;   // aWay: river (or -1: rises), order 0..1, share out along the ground, lane
  uniform float uT, uShown, uLeave, uLand, uLast, uMade, uJoin, uSize, uPx, uH, uAspect, uGain; uniform vec2 uWide; uniform vec3 uAt;
  uniform vec3 uP[${MAX * 3}]; uniform vec4 uCol[${MAX}]; uniform vec3 uRise;
  varying vec3 vCol; varying vec3 vStreak; varying float vA;
  float ease(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
  vec3 column(float k, float t, float w) {     // k 0 at the join, 1 on the ground
    float a = aSeed.x * 6.283 + t * (2.4 + aSeed.y) + k * 5.5, r = mix(uWide.x, uWide.y, pow(k, .45)) * (.04 + 1.25 * pow(aSeed.w, 1.9)) * w * (1. + .35 * sin(k * 9. - t * 5. + aSeed.z * 2.));
    return uAt + vec3(cos(a) * r, uJoin * (1. - k) + (aSeed.z - .5) * 1.6 * (1. - k), sin(a) * r);   // (a dense core, loose strands round it)
  }
  // where this mote is at time t; .w: how bright
  vec4 way(float t) {
    float lands = mix(uLand, uLast, aWay.y), fly = (uLand - uLeave) * (.92 + .16 * aSeed.z), s = (t - (lands - fly)) / fly;
    if (s >= 1.) {
      float q = t - lands;
      if (aWay.z > .5) {                       // out along the ground, low, with a hop
        float a = aSeed.x * 6.283, r = (1.4 + 5.2 * aSeed.w) * (1. - exp(-q * 1.7)), hop = abs(sin(q * (3. + 3. * aSeed.y))) * exp(-q * 1.6) * (.12 + .5 * aSeed.z);
        return vec4(uAt + vec3(cos(a) * r, .03 + hop, sin(a) * r), (1. - smoothstep(.5, 1.5 + aSeed.y, q)) * .55);
      }
      // most of it goes straight into whoever is there
      if (aSeed.z < .72) { float g = clamp(q / (.25 + .5 * aSeed.y), 0., 1.), a = aSeed.x * 6.283 + t * 5.; vec3 c0 = column(1., t, 1.); float r0 = length(c0.xz - uAt.xz) * (1. - g);
        return vec4(uAt + vec3(cos(a) * r0, .06 + .75 * aSeed.w * g, sin(a) * r0), (1. - g) * .22); }
      // round whoever is made: closer, slower, gone when he is whole
      float m = clamp((t - uLand) / max(.1, uMade - uLand), 0., 1.), out1 = .35 + .65 * (aSeed.z - .72) / .28, a = aSeed.x * 6.283 + t * mix(5.5, 2., m) * (.7 + .6 * aSeed.y);
      float h = aSeed.w * mix(.55, 1.15, m), r = mix(1.1, .24, ease(m / out1)) * (.35 + .85 * fract(aSeed.y * 7.3));
      vec3 p = uAt + vec3(cos(a) * r, .04 + h + .05 * sin(t * 3. + aSeed.z * 30.), sin(a) * r);
      return vec4(mix(column(1., t, 1.), p, ease(q / .5)), (1. - smoothstep(out1 - .22, out1, m)) * .42);
    }
    if (aWay.x < -.5) {                        // off the things near by, up into the column, and down it
      float up = clamp(s / .62, 0., 1.), k = clamp((s - .62) / .38, 0., 1.); vec3 top = column(.12 + .25 * aSeed.y, t, 1.6);
      vec3 p = mix(aFrom, top, up * up); p.y += sin(up * 3.14159) * 1.1; p.xz += vec2(sin(t * 1.3 + aSeed.x * 40.), cos(t * 1.1 + aSeed.y * 40.)) * .22 * (1. - up);
      return vec4(k > 0. ? column(.12 + .25 * aSeed.y + (.88 - .25 * aSeed.y) * k * k, t, mix(1.6, 1., k)) : p, smoothstep(0., .12, s) * .8);
    }
    int i = int(aWay.x + .5) * 3; vec3 A = uP[i], B = uP[i + 1], C = uP[i + 2], D = uAt + vec3(0., uJoin, 0.);
    // it waits already strung out along the river's own way (a band of stars), those nearest leaving first
    float e0 = .78 * (1. - aWay.y) * (.8 + .2 * aSeed.y), g = clamp(s / .74, 0., 1.), e = mix(e0, 1., g * mix(g, 1., .3)), u = 1. - e;
    vec3 spread = aFrom, idle = vec3(sin(t * .3 + aSeed.x * 20.), cos(t * .23 + aSeed.y * 20.), sin(t * .27 + aSeed.z * 20.)) * .5 * (1. - g);
    vec3 c = u * u * u * A + 3. * u * u * e * B + 3. * u * e * e * C + e * e * e * D;
    float lit = s > 0. ? 1. : smoothstep(uShown, uShown + 1.2, t + aSeed.y * .8) * (.4 + .6 * pow(.5 + .5 * sin(t * (2. + 3. * aSeed.w) + aSeed.z * 40.), 2.));
    // a flock: the river's width breathes, its strands wind round one another
    float w = (1. - e), tw = e * 9. + aWay.w * 6.283; vec3 off = idle + spread * w * mix(1., w * w, smoothstep(0., .5, g)) + vec3(cos(tw), sin(tw * .8), sin(tw)) * (.5 + 1.7 * sin(e * 3.14159)) * (.35 + aSeed.w) + vec3(sin(e * 14. + t), cos(e * 11. - t), sin(e * 9.)) * .8 * sin(e * 3.14159);
    float k = clamp((s - .74) / .26, 0., 1.); vec3 col = column(k * k, t, 1.);
    return vec4(mix(c + off * smoothstep(1., .8, e), col, smoothstep(.62, .82, s)), lit * mix(.72, .5, k));
  }
  void main() {
    vec4 p = way(uT), b = way(uT - .03); vA = p.w * uGain; vec4 mv = modelViewMatrix * vec4(p.xyz, 1.); gl_Position = projectionMatrix * mv;
    vec4 q = projectionMatrix * modelViewMatrix * vec4(mix(p.xyz, b.xyz, step(.001, b.w)), 1.);
    vec2 d = (q.xy / max(.01, q.w) - gl_Position.xy / max(.01, gl_Position.w)) * .5 * uH * vec2(uAspect, 1.); float L = min(length(d), uH * .035); d = L > .01 ? normalize(d) * L : vec2(0.);
    float px = uSize * (.6 + .9 * aSeed.w) * uPx / max(.4, -mv.z), least = max(1.5, uH * .0034), dot0 = clamp(px, least, uH * .012); vA *= min(1., .35 + px / least);
    gl_PointSize = dot0 + L; vStreak = vec3(d, dot0) / gl_PointSize; vA *= dot0 / (dot0 + L * .45);
    vCol = aWay.x < -.5 ? uRise : uCol[int(aWay.x + .5)].rgb; vCol = mix(vCol, vec3(1., .97, .9), step(.8, aSeed.z) * .7);
    if (vA < .004 || mv.z > -.12) gl_Position = vec4(2., 2., 2., 1.);
  }`;
const FRAG = /* glsl */`
  varying vec3 vCol; varying vec3 vStreak; varying float vA;
  void main() { vec2 p = (gl_PointCoord - .5) * vec2(1., -1.), a = -vStreak.xy * .5, ab = vStreak.xy; float h = dot(ab, ab) > 1e-6 ? clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.) : 0.;
    float d = length(p - a - ab * h) / (vStreak.z * .5); if (d > 1.) discard; float k = 1. - d; gl_FragColor = vec4(vCol * k * k * (1.5 - h) * vA, 1.); }`;

export function buildMoteRiver(scene: T.Object3D, o: MoteRiverOpts) {
  let s = o.seed ?? 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = o.count, seed = new Float32Array(n * 4), way = new Float32Array(n * 4), from = new Float32Array(n * 3), v = new T.Vector3();
  const rise = o.rise?.pts.length ? o.rise : null, all = o.rivers.reduce((a, r) => a + r.share, 0) + (rise?.share ?? 0);
  for (let i = 0; i < n; i++) {
    let r = rnd() * all, which = -1; for (let k = 0; k < o.rivers.length; k++) { r -= o.rivers[k].share; if (r < 0) { which = k; break; } } if (which < 0 && !rise) which = 0;
    seed.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    way.set([which, Math.pow(rnd(), 1.15), rnd() < .5 ? 1 : 0, Math.floor(rnd() * 5) / 5 + rnd() * .07], i * 4);
    if (which < 0) { v.copy(rise!.pts[Math.floor(rnd() * rise!.pts.length)]); v.x += (rnd() - .5) * .3; v.y += (rnd() - .5) * .3; v.z += (rnd() - .5) * .3; }
    else v.randomDirection().multiplyScalar(o.rivers[which].loose * (.1 + 1.3 * rnd() * rnd()));
    from.set([v.x, v.y, v.z], i * 3);
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aSeed', new T.BufferAttribute(seed, 4)); geo.setAttribute('aWay', new T.BufferAttribute(way, 4)); geo.setAttribute('aFrom', new T.BufferAttribute(from, 3));
  const P = Array.from({ length: MAX * 3 }, () => new T.Vector3()), C = Array.from({ length: MAX }, () => new T.Vector4());
  o.rivers.slice(0, MAX).forEach((r, i) => { P[i * 3].copy(r.from); P[i * 3 + 1].copy(r.by[0]); P[i * 3 + 2].copy(r.by[1]); const c = new T.Color(r.color); C[i].set(c.r, c.g, c.b, 1); });
  const rc = new T.Color(rise?.color ?? '#fff');
  const U = { uT: { value: -1 }, uShown: { value: o.shown }, uLeave: { value: o.leave }, uLand: { value: o.land }, uLast: { value: o.last }, uMade: { value: o.made }, uJoin: { value: o.join }, uWide: { value: new T.Vector2(...o.wide) },
    uAt: { value: o.at.clone() }, uP: { value: P }, uCol: { value: C }, uRise: { value: new T.Vector3(rc.r, rc.g, rc.b) }, uSize: { value: o.size ?? .02 }, uPx: { value: 400 }, uH: { value: 400 }, uAspect: { value: 2 }, uGain: { value: 1 } };
  const mesh = new T.Points(geo, new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false }));
  mesh.name = 'mote-river'; mesh.frustumCulled = false; mesh.renderOrder = 12; mesh.visible = false; scene.add(mesh);
  return {
    mesh, uniforms: U,
    set(t: number, gain = 1) { U.uT.value = t; U.uGain.value = gain; mesh.visible = t > o.shown && t < Math.max(o.made, o.last + 2.6) + .1; },
    view(c: T.PerspectiveCamera, heightPx: number) { U.uPx.value = heightPx / (2 * Math.tan(c.fov * Math.PI / 360)); U.uH.value = heightPx; U.uAspect.value = c.aspect; },
    dispose() { mesh.removeFromParent(); geo.dispose(); (mesh.material as T.Material).dispose(); },
  };
}
export type MoteRiver = ReturnType<typeof buildMoteRiver>;
