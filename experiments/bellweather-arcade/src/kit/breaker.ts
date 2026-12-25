// (task ST3) A wave that stands up and breaks: a real curl (a back that climbs, a lip thrown forward, a hollow face under it), painted like a
// great wall of water: long strokes drawn up the face and over, deep at the foot and lit where it is thin, a torn white crest that runs down
// the face in strands, warm light caught in the hollow, and white thrown off the lip. Two draws. The caller says how high it stands and how
// far it has curled. Local axes: x along the wave, +z the way it goes, y up; its foot is on y 0. Lit by kit/water.ts's one light. Game-agnostic.
import * as T from 'three';
import { waterLight } from './water';

export interface BreakerLook { deep: string; mid: string; high: string; thin: string; foam: string; warm: string; gold: string }
export const BREAKER: BreakerLook = { deep: '#033c48', mid: '#067483', high: '#1fb3ac', thin: '#8ff0d6', foam: '#f6fffb', warm: '#ff6b52', gold: '#ffcf7e' };
// its section, back foot to front foot, for a wave 1 high: [ahead, up]. `curl` thrown over; `swell` before it breaks
const CURL: [number, number][] = [[-1.75, 0], [-1.32, .2], [-.95, .52], [-.58, .82], [-.2, .98], [.12, 1], [.38, .9], [.52, .7], [.5, .6], [.38, .74], [.14, .82], [-.1, .74], [-.27, .55], [-.3, .34], [-.2, .16], [.04, .04], [.42, 0]];
const SWELL: [number, number][] = [[-1.75, 0], [-1.35, .16], [-1.0, .42], [-.68, .7], [-.4, .92], [-.18, 1], [-.02, .98], [.06, .92], [.1, .86], [.1, .78], [.07, .68], [.04, .56], [.03, .42], [.06, .28], [.15, .15], [.3, .05], [.5, 0]];
const NOISE = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
    // how high it stands along its length: a shoulder that rises quickly to a peak off its middle and runs out long the other way, its top uneven
    float bell(float x, float t){ float p = x < .1 ? smoothstep(-1.02, -.2, x) : 1. - smoothstep(.34, 1.02, x); p = mix(p, sqrt(max(p, 0.)), .5) * (1. - .16 * smoothstep(.1, -.8, x)); return p * (.84 + .13 * n2(vec2(x * 3.1 + 4., t * .4)) + .1 * n2(vec2(x * 9. - t * .5, 3.))); }`;
const DROPS = 420;

export function breaker(half: number, look: Partial<BreakerLook> = {}) {
  const L = { ...BREAKER, ...look }, NX = 150, NS = 84, line = (P: [number, number][]) => new T.CatmullRomCurve3(P.map(([a, y]) => new T.Vector3(a, y, 0)), false, 'centripetal'), A = line(CURL), B = line(SWELL);
  const pos: number[] = [], sw: number[] = [], idx: number[] = [], v = new T.Vector3();
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NS; j++) { const s = j / NS; A.getPoint(s, v); pos.push(i / NX * 2 - 1, v.x, v.y); B.getPoint(s, v); sw.push(v.x, v.y, s); }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + NS + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('swell', new T.Float32BufferAttribute(sw, 3)); g.setIndex(idx);
  const C = (s: string) => ({ value: new T.Color(s) }), U = { t: { value: 0 }, H: { value: 1 }, K: { value: 0 }, W: { value: half }, a: { value: 1 }, px: { value: 400 }, hole: { value: new T.Vector4(0, 0, 0, 0) }, deep: C(L.deep), mid: C(L.mid), high: C(L.high), thin: C(L.thin), foam: C(L.foam), warm: C(L.warm), gold: C(L.gold), uSun: waterLight.uSunDir, uSunCol: waterLight.uSunCol, uSky: waterLight.uSky };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, side: T.DoubleSide,
    vertexShader: `attribute vec3 swell; uniform float t, H, K, W; varying float s, x, hh, k; varying vec3 vP, vW; ${NOISE}
      void main(){ s = swell.z; x = position.x; float ax = abs(x), b = bell(x, t);
        hh = H * b; k = clamp(K * smoothstep(.12, .7, b) * (.8 + .4 * n2(vec2(x * 3. - t * .3, 2.))), 0., 1.);
        vec2 q = mix(swell.xy, position.yz, k); float lag = -.75 * ax * ax * H * .45, wob = .05 * (n2(vec2(x * 7., s * 5. - t * 1.2)) - .5);
        // the lip is torn into fingers: some hang far down, some hardly
        float lip = smoothstep(.36, .5, s) * (1. - smoothstep(.5, .6, s)), fing = n2(vec2(x * 11. + 3., t * .5)) * .65 + n2(vec2(x * 27., t * .9 + 7.)) * .35; q.y -= lip * (.05 + .3 * k) * fing; q.x += lip * (.04 + .2 * k) * (fing - .35);
        vec3 p = vec3(x * W + .12 * hh * sin(s * 5. + x * 3.), max(0., (q.y + wob * step(.05, q.y)) * hh), q.x * mix(H * .55, hh, .6) + lag);
        vP = p; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float t, H, W, a; uniform vec4 hole; uniform vec3 deep, mid, high, thin, foam, warm, gold, uSun, uSunCol, uSky; varying float s, x, hh, k; varying vec3 vP, vW; ${NOISE}
      void main(){ float h = clamp(vP.y / max(.3, hh), 0., 1.), m = vP.x, face = smoothstep(.44, .56, s);
        vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), V = normalize(cameraPosition - vW), S = normalize(uSun); if (dot(N, V) < 0.) N = -N; float lit = max(dot(N, S), 0.), back = pow(max(dot(-V, S), 0.), 2.);
        // strokes: drawn from the foot up the face and over with the water, leaning along the wave, long and hard-edged, in a few tones
        float up = s * 3.2 * max(1., H * .6) + t * .55, lean = m + (s - .5) * 1.5; vec2 q = vec2(lean * 1.5, up * .55); q += .5 * vec2(n2(q * 1.3 + 5.), n2(q * 1.1 - 3.));
        float A = n2(q * vec2(1.7, 1.)), B = n2(q * vec2(5.5, 1.3) + 9.), D = n2(q * vec2(13., 1.9) - 4.), knife = mix(floor((A * .55 + B * .45) * 7.) / 6., A, .25);
        float tone = clamp(h * .62 + (knife - .5) * .85, 0., 1.);
        vec3 c = mix(deep, mid, smoothstep(.0, .3, tone)); c = mix(c, high, smoothstep(.3, .62, tone)); c = mix(c, thin, smoothstep(.62, .95, tone) * .8); c = mix(c, deep, smoothstep(.62, .78, D) * .4 * (1. - h));
        // under the lip it is in its own shade, and the town's warm light is caught there in long strokes
        float hollow = face * k * smoothstep(.3, .75, h); c *= 1. - .35 * hollow; c = mix(c, mix(warm, gold, smoothstep(.35, .65, D)), smoothstep(.57, .67, B) * smoothstep(.25, .5, h) * face * (.16 + .5 * k));
        c *= .95 + .5 * lit; c += thin * uSunCol * (.12 + .5 * back) * smoothstep(.45, .95, h) * (.4 + .6 * knife); c = mix(c, uSky, pow(1. - max(dot(N, V), 0.), 4.) * .35);
        // white: the crest, torn, running down the face in strands of very different length; a few threads all the way
        float run = n2(vec2(lean * 3.4 + 2., t * .16)) * .5 + n2(vec2(lean * 9.5, t * .3 + 4.)) * .32 + n2(vec2(lean * 23., t * .5)) * .18, frag = n2(vec2(lean * 15., s * 17. + t * 2.1)) * .6 + n2(vec2(lean * 34., s * 38. + t * 3.4)) * .4;
        float from = .44 + .6 * run * run, cap = smoothstep(mix(.3, .4, k), mix(.37, .49, k), s + .2 * (frag - .5) + .16 * (run - .5)) * (1. - smoothstep(from - .05, from + .03, s + .16 * (frag - .5))), holes = smoothstep(.46, .58, frag) * smoothstep(.36, .5, s);
        float threads = smoothstep(.66, .74, D * .6 + .4 * B) * smoothstep(.06, .3, h) * .75, white = max(cap * (1. - .85 * holes), threads);
        // and its foot churns
        float toe = smoothstep(.05 + .17 * run, .0, vP.y / max(.35, H * .55) + .13 * (frag - .5)) * face; white = max(white, toe * (1. - .85 * smoothstep(.48, .6, frag)));
        c = mix(c, foam * (.8 + .24 * uSunCol) * mix(.8, 1.04, clamp(lit + .45 * h, 0., 1.)), clamp(white, 0., 1.));
        // it is torn at its two ends and along the lip: strands, not a line
        float ax = abs(x) + .16 * (run - .5) + .1 * (frag - .5), al = a * (1. - smoothstep(.88, .95, ax)) * smoothstep(0., .05, s); float lip = smoothstep(.44, .5, s) * (1. - smoothstep(.5, .56, s)); if (lip * k > .25 && frag > .62) discard;
        if (al < .02) discard;
        // whoever is inside is seen as through glass
        if (hole.w > 0.) { vec2 d = (vP.xy - hole.xy) / vec2(hole.z, hole.z * 1.7); al *= 1. - hole.w * .62 * exp(-dot(d, d)); }
        gl_FragColor = vec4(c, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const mesh = new T.Mesh(g, m); mesh.name = 'breaker'; mesh.frustumCulled = false; mesh.renderOrder = 3;
  // the white it throws: each drop's flight is worked out from its place on the lip, so nothing is done for them on the page's thread
  const dg = new T.BufferGeometry(), dp = new Float32Array(DROPS * 3), ds = new Float32Array(DROPS * 4); for (let i = 0; i < DROPS; i++) { dp[i * 3] = Math.random() * 1.8 - .9; dp[i * 3 + 1] = Math.random(); dp[i * 3 + 2] = Math.random(); ds.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); }
  dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('seed', new T.BufferAttribute(ds, 4));
  const dm = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 seed; uniform float t, H, K, W, px; varying float o; ${NOISE}
      void main(){ float life = .55 + .75 * seed.y, f = fract(t / life + seed.x), T0 = f * life, x = position.x, b = bell(x, t), hh = H * b, k = K * smoothstep(.12, .7, b), v = sqrt(max(H, .1));
        vec3 p = vec3(x * W, hh * mix(1., .86, k * seed.z), mix(-.05, .5, k * seed.z) * hh - .34 * x * x * H);
        p += vec3((seed.w - .5) * .8 * v, (.35 + 1.5 * seed.z * seed.z) * v, (.2 + (.5 + k) * seed.w) * v) * T0; p.y -= 4.6 * T0 * T0; o = smoothstep(0., .08, f) * (1. - smoothstep(.7, 1., f)) * step(.35, b) * step(0., p.y) * step(.06, H);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = max(1.5, (.018 + .06 * pow(seed.y, 5.)) * (.6 + .4 * v) * projectionMatrix[1][1] * px / max(.2, -mv.z)); }`,
    fragmentShader: `uniform float a; uniform vec3 foam, uSunCol; varying float o; void main(){ float d = length(gl_PointCoord - .5); if (d > .5 || o < .03) discard; gl_FragColor = vec4(foam * (.8 + .24 * uSunCol), a * o * smoothstep(.5, .3, d));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const drops = new T.Points(dg, dm); drops.name = 'breaker-drops'; drops.frustumCulled = false; drops.renderOrder = 4; mesh.add(drops); const size = new T.Vector2(); drops.onBeforeRender = (r: T.WebGLRenderer) => { U.px.value = r.getDrawingBufferSize(size).y / 2; };
  return { mesh, /** `curl` 0 a swell … 1 thrown over; `inside`: somebody it has reached, in its own axes, and how much of them is in it */
    set(t: number, height: number, curl: number, alpha = 1, inside?: { x: number; y: number; r: number; k: number }) { U.t.value = t; U.H.value = Math.max(.02, height); U.K.value = curl; U.a.value = alpha; if (inside) U.hole.value.set(inside.x, inside.y, inside.r, inside.k); else U.hole.value.w = 0; mesh.visible = height > .05 && alpha > .01; },
    dispose() { g.dispose(); m.dispose(); dg.dispose(); dm.dispose(); } };
}
