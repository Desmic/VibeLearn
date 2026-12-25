// (task ST3) A wave that stands up and breaks: a real curl (a back that climbs, a lip thrown forward, a hollow face under it), painted like a
// great wall of water: deep at the foot, turquoise up the face, the sun coming through where it is thin, foam torn along the lip.
// One draw. The caller says how high it stands, how far it has come and how far it has curled. Local axes: x along the wave, +z the way it
// goes, y up; its foot is on y 0. Game-agnostic.
import * as T from 'three';

export interface BreakerLook { deep: string; mid: string; high: string; foam: string; sunlit: string }
export const BREAKER: BreakerLook = { deep: '#06627e', mid: '#109fb4', high: '#5fd8d2', foam: '#f4fcff', sunlit: '#fff0cf' };
// its section, back foot to front foot, for a wave 1 high: [ahead, up]. `curl` thrown over; `swell` before it breaks
const CURL: [number, number][] = [[-1.75, 0], [-1.32, .2], [-.95, .52], [-.58, .82], [-.2, .98], [.12, 1], [.38, .9], [.52, .7], [.5, .6], [.38, .74], [.14, .82], [-.1, .74], [-.27, .55], [-.3, .34], [-.2, .16], [.04, .04], [.42, 0]];
const SWELL: [number, number][] = [[-1.75, 0], [-1.35, .16], [-1.0, .42], [-.68, .7], [-.4, .92], [-.18, 1], [-.02, .98], [.06, .92], [.1, .86], [.1, .78], [.09, .68], [.09, .56], [.11, .42], [.15, .28], [.22, .15], [.32, .05], [.46, 0]];

export function breaker(half: number, look: Partial<BreakerLook> = {}) {
  const L = { ...BREAKER, ...look }, NX = 72, NS = 64, line = (P: [number, number][]) => new T.CatmullRomCurve3(P.map(([a, y]) => new T.Vector3(a, y, 0)), false, 'centripetal'), A = line(CURL), B = line(SWELL);
  const pos: number[] = [], sw: number[] = [], idx: number[] = [], v = new T.Vector3();
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NS; j++) { const s = j / NS; A.getPoint(s, v); pos.push(i / NX * 2 - 1, v.x, v.y); B.getPoint(s, v); sw.push(v.x, v.y, s); }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + NS + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('swell', new T.Float32BufferAttribute(sw, 3)); g.setIndex(idx);
  const C = (s: string) => ({ value: new T.Color(s) }), U = { t: { value: 0 }, H: { value: 1 }, K: { value: 0 }, W: { value: half }, a: { value: 1 }, hole: { value: new T.Vector4(0, 0, 0, 0) }, deep: C(L.deep), mid: C(L.mid), high: C(L.high), foam: C(L.foam), sunlit: C(L.sunlit) };
  const NOISE = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }`;
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, side: T.DoubleSide,
    vertexShader: `attribute vec3 swell; uniform float t, H, K, W; varying float s, x, hh, k; varying vec3 vP, vV; ${NOISE}
      void main(){ s = swell.z; x = position.x; float ax = abs(x);
        // it is highest a little off its middle and falls away to both sides, and its sides come after its middle
        float bell = pow(max(0., 1. - pow(ax, 2.6)), .8) * (.9 + .16 * n2(vec2(x * 2.2 + 4., t * .35)));
        hh = H * bell; k = K * smoothstep(.15, .75, bell) * (.82 + .3 * n2(vec2(x * 3. - t * .3, 2.)));
        vec2 q = mix(swell.xy, position.yz, clamp(k, 0., 1.));
        float lag = -.75 * ax * ax * H * .45, wob = .05 * (n2(vec2(x * 7., s * 5. - t * 1.2)) - .5);
        // the lip is torn: it hangs lower here and there
        float lip = smoothstep(.34, .44, s) * (1. - smoothstep(.5, .62, s)); q.y -= lip * k * .16 * n2(vec2(x * 9. + 3., t * .7)); q.x += lip * k * .1 * (n2(vec2(x * 6., t * .5 + 9.)) - .5);
        vec3 p = vec3(x * W, max(0., (q.y + wob * step(.05, q.y)) * hh), q.x * mix(H * .55, hh, .6) + lag);
        vP = p; vec4 mv = modelViewMatrix * vec4(p, 1.); vV = mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float t, H, W, a; uniform vec4 hole; uniform vec3 deep, mid, high, foam, sunlit; varying float s, x, hh, k; varying vec3 vP, vV; ${NOISE}
      void main(){ vec3 n = normalize(cross(dFdx(vV), dFdy(vV))); float h = clamp(vP.y / max(.3, hh), 0., 1.), up = vP.y, along = vP.x;
        // drawn up the face, foot to lip, as the water goes
        vec2 pk = vec2(along * 1.1, up * .55 - t * .5); float knife = n2(pk + vec2(n2(pk * 2.1 + 5.), n2(pk * 1.7 - 3.)) * .9), kq = mix(floor(knife * 4.) / 3., knife, .45);
        vec3 c = mix(deep, mid, smoothstep(.02, .5, h + .14 * (knife - .5))); c = mix(c, high, smoothstep(.42, .86, h + .16 * (knife - .5)) * .85); c *= .86 + .28 * kq;
        float face = smoothstep(.54, .66, s), over = 1. - smoothstep(.5, .58, s);
        c *= mix(1., mix(.72, 1.06, smoothstep(.1, .8, h)), face * clamp(k * 1.4, 0., 1.));             // the hollow keeps its shade
        c = mix(c, mix(high, sunlit, .45), smoothstep(.5, .92, h) * (1. - smoothstep(.93, 1., h)) * .5 * (.4 + .6 * knife));   // thin water, and the sun behind it
        float streak = n2(vec2(along * 4.2 + .5 * n2(vec2(along, up * 2.)), up * .6 - t * .9)); c = mix(c, foam, smoothstep(.7, .9, streak) * smoothstep(.12, .4, h) * .45);
        float fine = n2(vec2(along * 13., up * 1.5 - t * 1.6)); c = mix(c, foam, smoothstep(.78, .95, fine) * smoothstep(.3, .7, h) * .3);
        // foam: torn along the lip, and where it stands on the stone
        float torn = n2(vec2(along * 5. + t * .3, s * 34. - t * .8)) * .6 + .4 * n2(vec2(along * 14., s * 60. - t * 1.5)), lip = smoothstep(.33, .45, s) * (1. - smoothstep(.5, .6, s));
        c = mix(c, foam, smoothstep(.62 - .5 * lip * (.35 + .65 * k), .8 - .5 * lip, torn * (.35 + lip)) * lip);
        float toe = smoothstep(.9, .985, s + .07 * (torn - .5)); c = mix(c, foam, toe * .9);
        float side = smoothstep(.8, .97, abs(x) + .1 * (torn - .5)); c = mix(c, foam, side * .75);
        float al = a * (1. - smoothstep(.95, 1., abs(x))) * mix(.97, .9, face) * smoothstep(0., .05, s) ;
        // whoever is inside is seen as through glass
        if (hole.w > 0.) { vec2 d = (vP.xy - hole.xy) / vec2(hole.z, hole.z * 1.7); al *= 1. - hole.w * .62 * exp(-dot(d, d)); }
        gl_FragColor = vec4(c * mix(.94, 1.1, clamp(n.y * .5 + .5, 0., 1.)), al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const mesh = new T.Mesh(g, m); mesh.name = 'breaker'; mesh.frustumCulled = false; mesh.renderOrder = 3;
  return { mesh, /** `curl` 0 a swell … 1 thrown over; `inside`: somebody it has reached, in its own axes, and how much of them is in it */
    set(t: number, height: number, curl: number, alpha = 1, inside?: { x: number; y: number; r: number; k: number }) { U.t.value = t; U.H.value = Math.max(.02, height); U.K.value = curl; U.a.value = alpha; if (inside) U.hole.value.set(inside.x, inside.y, inside.r, inside.k); else U.hole.value.w = 0; mesh.visible = height > .05 && alpha > .01; },
    dispose() { g.dispose(); m.dispose(); } };
}
