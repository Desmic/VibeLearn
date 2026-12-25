import * as T from 'three';

// (task FM1, V1-04, V1-05) The wonder the man speaks into being in the opening film: a slim stem of light comes up out of the paving, turns once
// on itself, and over people's heads it opens into a crown of glass lilies. The petals are curved and whole (nothing is seen through another), lit from their
// gold throats outward, thin and bright at the edge as glass is. Under the crown there is only the stem, so the people round it are seen.
// It comes as every said thing does (kit/made-look.ts): light first, then paint, from one end to the other; here from the ground up the stem, and in each flower from its throat out.
// Grown by `k` (0 … 1) at the film's own pace; `tick(t)` moves its light. Everything is built from code. Three programs: petals, stems, light.

const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

/** a flower's petals: six, in two rings of three; each point is its place on the petal (u across -1 … 1, v along 0 … 1), and the shader opens them */
function lilyGeometry() {
  const at: number[] = [], pet: number[] = [], idx: number[] = [], U = 6, V = 12;
  for (let p = 0; p < 6; p++) { const base = at.length / 3; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { at.push(i / U * 2 - 1, j / V, 0); pet.push(p); }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = base + j * (U + 1) + i, b = a + U + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('aPetal', new T.Float32BufferAttribute(pet, 1)); g.setIndex(idx); return g;
}
/** one petal's point. `o`: how open (0 a bud … 1 the petals laid back) */
const PETAL = /* glsl */`
  vec3 petal(float u, float v, float p, float o) {
    float ring = mod(p, 2.), turn = p * 1.0472, w = (.055 + .235 * pow(sin(3.14159 * pow(v, .72)), .85) * (1. - .18 * ring)) * (v > .995 ? .02 : 1.);
    float out1 = .05 + v * (.10 + .30 * o) + v * v * (.02 + .52 * o * o), up = v * (1.02 - .22 * o) - v * v * v * (.62 * o * o);
    float cup = u * u * w * (.75 - .35 * o * v), wave = sin(v * 9. + p * 2.1) * .014 * o * abs(u);
    vec3 q = vec3(u * w, up + cup * (1. - v * .5) + wave, out1 - cup * .25 * (1. - o));
    float c = cos(turn), s = sin(turn); return vec3(q.x * c + q.z * s, q.y - ring * .03, -q.x * s + q.z * c); }`;

export interface LilyLook { throat: string; body: string[]; edge: string; stem: string; sap: string; light: string }
const LOOK: LilyLook = { throat: '#ffb63c', body: ['#ff5f7e', '#ff8a5c', '#ee6cc0', '#ffb07a'], edge: '#ffe9cf', stem: '#1c7f74', sap: '#ffe0a0', light: '#ffdf9e' };

export function glassLilies(o: { height?: number; n?: number; seed?: number; ground?: number; look?: Partial<LilyLook> } = {}) {
  const H = o.height ?? 4.1, N = o.n ?? 21, r = rand(o.seed ?? 11), L = { ...LOOK, ...o.look }, root = new T.Group(); root.name = 'film-glass-lilies';
  const time = { value: 0 }, grown = { value: 0 }, col = (c: string, k = 1) => new T.Color(c).multiplyScalar(k);

  // ── where it all stands: a stem that turns once on itself, and boughs that leave it from `from` of its height, up and out ──
  const from = .5, stemAt = (h: number, s: number, out = new T.Vector3()) => { const a = s * 2.094 + h * 9.5, w = .062 * (1 - h * .5) + .05 * Math.exp(-h * 9); return out.set(Math.cos(a) * w + Math.sin(h * 2.6) * .1, h * H * .9, Math.sin(a) * w); };
  type Bloom = { at: T.Vector3; dir: T.Vector3; size: number; born: number; path: T.Vector3[] }; const blooms: Bloom[] = [];
  for (let i = 0; i < N; i++) {
    const f = (i + .5) / N, a = i * 2.39996 + r() * .3, crown = f > .84, h = from + .42 * f, reach = crown ? .12 + r() * .16 : (1.02 - .55 * f) * (.78 + .3 * r()), rise = crown ? .42 + r() * .22 : .34 + .3 * f + r() * .18;
    const s = stemAt(h, i % 3), at = s.clone().add(new T.Vector3(Math.cos(a) * reach, rise, Math.sin(a) * reach)), dir = new T.Vector3(Math.cos(a) * (crown ? .3 : .95), crown ? 1 : .62 + f * .5, Math.sin(a) * (crown ? .3 : .95)).normalize();
    const mid = s.clone().lerp(at, .45).add(new T.Vector3(Math.cos(a) * reach * .22, -.03, Math.sin(a) * reach * .22));
    blooms.push({ at, dir, size: (crown ? .5 : .56 - .16 * f) * (.86 + .3 * r()), born: .4 + .42 * f + r() * .05, path: [s, mid, at.clone().addScaledVector(dir, .02)] });
  }

  // ── the petals ──
  const geo = new T.InstancedBufferGeometry(), lily = lilyGeometry(); geo.index = lily.index; geo.setAttribute('position', lily.getAttribute('position')); geo.setAttribute('aPetal', lily.getAttribute('aPetal')); geo.instanceCount = N;
  { const at = new Float32Array(N * 4), q = new Float32Array(N * 4), c = new Float32Array(N * 4), Q = new T.Quaternion(), S = new T.Quaternion(), up = new T.Vector3(0, 1, 0), C = new T.Color();
    blooms.forEach((b, i) => { at.set([b.at.x, b.at.y, b.at.z, b.size], i * 4); Q.setFromUnitVectors(up, b.dir).multiply(S.setFromAxisAngle(up, r() * 6.28)); q.set([Q.x, Q.y, Q.z, Q.w], i * 4); C.set(L.body[i % L.body.length]); c.set([C.r, C.g, C.b, b.born], i * 4); });
    geo.setAttribute('aAt', new T.InstancedBufferAttribute(at, 4)); geo.setAttribute('aTurn', new T.InstancedBufferAttribute(q, 4)); geo.setAttribute('aBody', new T.InstancedBufferAttribute(c, 4)); }
  const petals = new T.Mesh(geo, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT: time, uK: grown, uLight: { value: col(L.light, 1.5) }, uThroat: { value: col(L.throat, 1.3) }, uEdge: { value: col(L.edge, 1) } },
    vertexShader: `attribute float aPetal; attribute vec4 aAt, aTurn, aBody; uniform float uT, uK; varying vec2 vP; varying vec3 vBody, vN, vV; varying float vNew;
      ${PETAL}
      vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
      void main() {
        float e = clamp((uK - aBody.w) / .2, 0., 1.), size = 1. - pow(1. - e, 3.), open = smoothstep(.25, 1., e); open = open * (.84 + .08 * sin(uT * .9 + aAt.x * 5.)) + .12 * sin(open * 3.14159);
        float u = position.x, v = position.y; vec3 p = petal(u, v, aPetal, open), pu = petal(u + .02, v, aPetal, open) - p, pv = petal(u, min(v + .02, .99), aPetal, open) - petal(u, min(v, .97), aPetal, open);
        vec3 n = turn(aTurn, normalize(cross(pv, pu) + 1e-6)), at = aAt.xyz + turn(aTurn, p) * aAt.w * max(size, 1e-4); at.xz += vec2(sin(uT * 1.1 + at.y * 1.7), cos(uT * .9 + at.y)) * .012 * at.y * .5;
        vec4 mv = modelViewMatrix * vec4(at, 1.); vP = vec2(u, v); vBody = aBody.rgb; vN = normalize(normalMatrix * n); vV = -mv.xyz; vNew = e; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uT; uniform vec3 uThroat, uEdge, uLight; varying vec2 vP; varying vec3 vBody, vN, vV; varying float vNew;
      void main() {
        vec3 n = normalize(vN), v = normalize(vV); float face = abs(dot(n, v)), au = abs(vP.x);
        float side = .5 + .5 * n.y * (gl_FrontFacing ? 1. : -1.);
        vec3 c = mix(vBody, uEdge, smoothstep(.5, 1., vP.y) * .3); c = mix(uThroat, c, smoothstep(.0, .36, vP.y + au * .08));           // gold in the throat, its own colour, pale at the tip
        c *= .74 + .34 * side + .16 * smoothstep(.3, .9, face);                                                                         // the light is inside it: the shade is soft
        float vein = smoothstep(.085, .0, au) * (1. - vP.y) + .5 * smoothstep(.72, 1., sin((au * 5.5 - vP.y * 1.5) * 6.28)) * smoothstep(1., .3, vP.y); c += uThroat * vein * .16;
        float rim = pow(1. - face, 2.6), edge = smoothstep(.78, 1., au) * smoothstep(0., .25, vP.y); c = mix(c, uEdge * 1.15, clamp(rim * .55 + edge * .45, 0., .7));   // glass: thin and bright where it turns away
        c += uThroat * .06 * sin(uT * 2.2 - vP.y * 5.);
        float wet = mix(-.35, 1.3, smoothstep(.4, 1., vNew)) - vP.y - .07 * sin(vP.x * 9. + vBody.g * 20.);                                   // how far the paint has come along the petal
        c = mix(uLight, c, smoothstep(0., .3, wet)) + uThroat * exp(-wet * wet * 40.) * .5 * step(vNew, .999);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); petals.name = 'lily-petals'; petals.frustumCulled = false; root.add(petals);

  // ── the stems: three that wind up round each other, and the boughs; light runs up in them ──
  { const pos: number[] = [], nor: number[] = [], way: number[] = [], idx: number[] = [], R = 7;
    const tube = (pts: T.Vector3[], n: number, r0: number, r1: number, b0: number, b1: number) => { const c = new T.CatmullRomCurve3(pts), F = c.computeFrenetFrames(n), p = new T.Vector3(), d = new T.Vector3(); for (let i = 0; i <= n; i++) { const u = i / n, w = r0 + (r1 - r0) * u, base = pos.length / 3; c.getPointAt(u, p);
        for (let j = 0; j <= R; j++) { const a = j / R * 6.28318; d.copy(F.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)); pos.push(p.x + d.x * w, p.y + d.y * w, p.z + d.z * w); nor.push(d.x, d.y, d.z); way.push(u, b0 + (b1 - b0) * u); if (i && j) { const k = base + j, q = k - R - 1; idx.push(q - 1, q, k - 1, q, k, k - 1); } } } };
    for (let s = 0; s < 3; s++) tube(Array.from({ length: 22 }, (_, i) => stemAt(i / 21 * .97, s)), 96, .03, .012, 0, .55);
    for (const b of blooms) tube(b.path, 14, .014, .007, b.born - .16, b.born + .02);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aWay', new T.Float32BufferAttribute(way, 2)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT: time, uK: grown, uStem: { value: col(L.stem) }, uSap: { value: col(L.sap, 1.7) } },
      vertexShader: 'attribute vec2 aWay; varying vec2 vWay; varying vec3 vN, vV; uniform float uT; void main() { vWay = aWay; vec3 at = position; at.xz += vec2(sin(uT * 1.1 + at.y * 1.7), cos(uT * .9 + at.y)) * .012 * at.y * .5; vec4 mv = modelViewMatrix * vec4(at, 1.); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform float uT, uK; uniform vec3 uStem, uSap; varying vec2 vWay; varying vec3 vN, vV;
        void main() { if (vWay.y > uK) discard; float face = abs(dot(normalize(vN), normalize(vV))), run = pow(.5 + .5 * sin(vWay.x * 11. - uT * 3.4), 5.), tip = smoothstep(uK - .22, uK - .05, vWay.y) * (1. - smoothstep(.93, 1., uK));
          vec3 c = mix(uStem * 1.35, uStem * .55, face) + uSap * (.03 + .4 * run * face) * (1. - tip); c = mix(c, uSap, tip); gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.name = 'lily-stems'; m.frustumCulled = false; root.add(m); }

  // ── the light: a soft breath in every throat, sparks that wind up the stem as it grows and drift off the open crown, a pool of it on the ground ──
  { const S = 190, at: number[] = [], how: number[] = [];
    for (const b of blooms) { const p = b.at.clone().addScaledVector(b.dir, b.size * .22); at.push(p.x, p.y, p.z); how.push(0, b.born, b.size); }
    for (let i = 0; i < S; i++) { at.push(r() * 6.283, r(), .16 + r() * 1.15); how.push(1, r(), (.008 + r() * r() * .03)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('aHow', new T.Float32BufferAttribute(how, 3));
    const px = { value: 900 }, m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: time, uK: grown, uPx: px, uH: { value: H }, uLight: { value: col(L.light) } },
      vertexShader: `attribute vec3 aHow; uniform float uT, uK, uPx, uH; varying float vA, vSoft; void main() { vec3 p = position; float size;
          if (aHow.x < .5) { float e = clamp((uK - aHow.y - .06) / .16, 0., 1.); size = aHow.z * 1.5 * e; vA = .17 * e * (.85 + .15 * sin(uT * 1.7 + p.x * 9.)); vSoft = 1.; }
          else { float u = fract(aHow.y + uT * (.10 + .08 * position.y)), up = u * uH * mix(.35, 1.12, uK), a = position.x + uT * .8 + u * 7., w = position.z * (.12 + .88 * smoothstep(.35, 1., u)) * (.35 + .65 * uK); p = vec3(cos(a) * w, up, sin(a) * w);
            size = aHow.z * 1.5; vA = smoothstep(0., .08, u) * (1. - smoothstep(.75, 1., u)) * smoothstep(.02, .2, uK) * .95; vSoft = 0.; }
          vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(size * uPx * projectionMatrix[1][1] * .5 / -mv.z, 0., 420.); }`,
      fragmentShader: `uniform vec3 uLight; varying float vA, vSoft; void main() { float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; float a = mix(exp(-d * d * 5.) * 1.7, pow(1. - d, 2.2), vSoft) * vA; gl_FragColor = vec4(uLight * a, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.name = 'lily-light'; m.frustumCulled = false; m.renderOrder = 6; const box = new T.Vector2(); m.onBeforeRender = re => { const t = re.getRenderTarget(); px.value = t ? t.height : re.getDrawingBufferSize(box).y; }; root.add(m);
    const pool = new T.Mesh(new T.CircleGeometry(2.3, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { uT: time, uK: grown, uLight: { value: col(L.light) } },
      vertexShader: 'varying vec2 vP; void main() { vP = position.xz / 2.3; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uT, uK; uniform vec3 uLight; varying vec2 vP; void main() { float d = length(vP), ring = exp(-pow((d - uK * 1.25) * 7., 2.)) * (1. - uK) * .7; float a = (pow(max(0., 1. - d), 2.) * (.16 + .02 * sin(uT * 1.3)) * smoothstep(0., .3, uK) + ring * smoothstep(1., .7, d) * smoothstep(0., .04, uK)); gl_FragColor = vec4(uLight * a, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); pool.position.y = o.ground ?? .015; pool.renderOrder = 5; pool.name = 'lily-pool'; root.add(pool); }

  return { root, height: H, get k() { return grown.value; }, set k(v: number) { grown.value = Math.max(0, Math.min(1, v)); }, tick(t: number) { time.value = t; } };
}
