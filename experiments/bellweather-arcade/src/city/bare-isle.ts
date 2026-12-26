// (task ST4: this whole file) The bare isles as things in the ride's world (data: worlds/first-words-bare-isle.ts): two worn pale stones, flat
// where he walks. They stand in the ride's own group, on the wall's still water, and are shut away until `open`.
import * as T from 'three';
import { BARE_ISLE as B } from '../worlds/first-words-bare-isle';

/** where made things may stand on the stones (kit/thing-world.ts `others`): filled when the stones are built */
export const BARE_GROUNDS: { bounds: [number, number, number, number]; y: number }[] = [];
/** the stone's ground round this place, `reach` m beyond its square too (he stands to 4.2 m from the middle, and a loop adds 3) */
export const bareGround = (p: { x: number; z: number }, reach = 4.5) => BARE_GROUNDS.find(({ bounds: b }) => p.x > b[0] - reach && p.x < b[1] + reach && p.z > b[2] - reach && p.z < b[3] + reach) ?? null;
/** he stands on a stone now (run/wall-way.ts): the word of the thing that waits for him at its edge, and whether he has asked it to take him on again */
export const onStone = { on: false, waits: '', asked: false, /** where it waits */ at: new T.Vector3() };
/** "ride" said there means the thing that waits. True: it is asked */
export const askBack = () => onStone.on && (onStone.asked = true);
/** (task ST4, W1226-ST4-06) "ride" said to a thing before it has gone out over the water: is it one that goes (run/wall-way.ts says), and the one so asked (its id; 0: none) */
export const early = { goes: (_id: number): boolean => false, id: 0, /** how old it was then (s) */ age: 0 };
/** places for `n` things in rows near `at`, all on the stone, clear of him (the first of `clear`) and of what stands there; null: he is on none */
export function layOn(at: T.Vector3, n: number, step: number, clear: { x: number; z: number; r: number }[]) {
  const G = onStone.on ? bareGround(at) : null; if (!G) return null; const [x0, x1, z0, z1] = G.bounds, w = x1 - x0;
  let s = step, cols = 1, rows = n; for (;;) { cols = Math.min(n, Math.floor(w / s) + 1); rows = Math.ceil(n / cols); if ((rows - 1) * s <= w) break; s *= .92; }
  const hx = (cols - 1) * s / 2, hz = (rows - 1) * s / 2, into = (m: T.Vector3) => Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), k = r === rows - 1 ? n - r * cols : cols; return new T.Vector3(m.x + (i % cols - (k - 1) / 2) * s, at.y, m.z + (r - (rows - 1) / 2) * s); });
  const he = clear[0] ?? at, way = [.2, .4, .6, .8, 1].map(k => ({ x: he.x + (onStone.at.x - he.x) * k, z: he.z + (onStone.at.z - he.z) * k, r: 1.6 }));   // (a row never shuts him off from what waits for him: room to stray a little on the way)
  let best: T.Vector3[] = [], bad = 1e9; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const m = new T.Vector3(x0 + hx + (w - 2 * hx) * i / 8, at.y, z0 + hz + (z1 - z0 - 2 * hz) * j / 8), P = into(m); let c = Math.hypot(m.x - at.x, m.z - at.z); for (const p of P) for (const k of [...clear, ...way]) c += 6 * Math.max(0, k.r + s * .4 - Math.hypot(p.x - k.x, p.z - k.z)); if (c < bad) { bad = c; best = P; } }
  return best;
}
interface Ground { at(a: number, b: number, lift: number, out: T.Vector3): T.Vector3 }
const sm = T.MathUtils.smoothstep;

export function buildBareIsles(g: Ground, parent: T.Object3D, middle: readonly [number, number]) {
  const group = new T.Group(); group.name = 'bare-isles'; group.visible = false; parent.add(group); const col = (s: string) => new T.Color(s), C = { slabs: B.stone.slabs.map(col), joint: col(B.stone.joint), rim: col(B.stone.rim), side: col(B.stone.side), wet: col(B.stone.wet) };
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide }), foam = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: { value: 0 }, uC: { value: col(B.stone.foam) } },
    vertexShader: 'varying vec2 vP; varying float vR; attribute float aR; void main(){ vP = position.xz; vR = aR; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uT; uniform vec3 uC; varying vec2 vP; varying float vR;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float a = atan(vP.y, vP.x), breath = .5 + .5 * sin(uT * .8 + a * 2.), k = n(vec2(a * 9., vR * 5. - uT * .22)) * .65 + n(vec2(a * 26., vR * 9. - uT * .3)) * .35; float e = smoothstep(0., .1, vR) * (1. - vR); float on = smoothstep(.62 - .34 * e, .68 - .34 * e, k * (.75 + .25 * breath)); gl_FragColor = vec4(uC, on * .8 * (1. - vR));
      #include <colorspace_fragment>
      }` });
  // the stone is painted per pixel: worn slabs (each point belongs to the nearest of a jittered lattice), joints of uneven width, strokes laid along each
  // slab its own way, a lit worn edge, and wet at the water
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uSl: { value: C.slabs }, uJo: { value: C.joint }, uRi: { value: C.rim }, uSi: { value: C.side }, uWe: { value: C.wet } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aIs; varying vec2 vIs; varying vec3 vIp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vIs = aIs; vIp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vIs; varying vec3 vIp; uniform vec3 uSl[${C.slabs.length}], uJo, uRi, uSi, uWe;
float isH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float isN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(isH(i), isH(i + vec2(1, 0)), f.x), mix(isH(i + vec2(0, 1)), isH(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 P = vIp.xz, W = P + (vec2(isN(P * 1.7), isN(P * 1.7 + 9.)) - .5) * .34, q = W / ${B.slab.toFixed(3)}, c0 = floor(q); float d1 = 9., d2 = 9., id = 0.;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 c = c0 + vec2(i, j), m = c + .15 + .7 * vec2(isH(c + vIs.y), isH(c.yx + vIs.y * 3.)); float d = length(q - m); if (d < d1) { d2 = d1; d1 = d; id = isH(c * vec2(3., 7.) + vIs.y); } else if (d < d2) d2 = d; }
    float wide = fwidth(q.x) + fwidth(q.y), an = id * 6.283, sa = sin(an), ca = cos(an); vec2 g = mat2(ca, -sa, sa, ca) * P; float st = isN(g * vec2(1.1, 7.)) * .6 + isN(g * vec2(3., 19.) + 5.) * .4, far = 1. - smoothstep(.12, .5, wide);
    vec3 k = uSl[int(min(floor(id * ${C.slabs.length}.), ${C.slabs.length - 1}.))]; k *= .97 + .05 * far * (step(.5, st) + step(.68, st) - 1.) + .05 * (isN(P * .6) - .5);
    float jw = .035 + .05 * isN(P * 2.3 + 20.), e = d2 - d1; k = mix(k, uRi, .45 * smoothstep(jw, jw + .02 + wide, e) * (1. - smoothstep(jw + .05, jw + .1 + wide, e)) * step(.45, isN(P * 3. + 40.))); k = mix(k, uJo, .8 * (1. - smoothstep(jw - .01, jw + .012 + wide, e)));
    float o = vIs.x + (st - .5) * .03; k = mix(k, uRi, .75 * smoothstep(.84, .9, o) * (1. - smoothstep(.93, .96, o))); k = mix(k, uSi * (.88 + .24 * step(.5, st)), smoothstep(.95, .98, o) * .9); k = mix(k, uWe, 1. - smoothstep(.04, .2, vIp.y + (isN(P * 2.) - .5) * .12)); diffuseColor.rgb = k; }`);
  }; mat.customProgramCacheKey = () => 'bare-isle';
  const isles = B.isles.map((I, n) => {
    const a = middle[0] + I.at[0], b = middle[1] + I.at[1], at = g.at(a, b, 0, new T.Vector3()), edge = (t: number) => I.r * (1 + .1 * Math.sin(t * 2 + I.seed) + .055 * Math.sin(t * 3 + I.seed * 2) + .03 * Math.sin(t * 7 + I.seed));
    const R = 24, A = 96, pos: number[] = [], ais: number[] = [], idx: number[] = [];
    for (let i = 0; i <= R; i++) for (let k = 0; k <= A; k++) { const t = k % A / A * Math.PI * 2, u = i / R, e = edge(t), out = u < .86 ? u / .86 * .94 : .94 + (u - .86) / .14 * .16, x = Math.cos(t) * e * out, z = Math.sin(t) * e * out, over = sm(out, .9, 1.1);
      const y = I.top * (1 - over * over * 3.2); pos.push(x, y, z); ais.push(out, I.seed);
      if (i < R && k < A) { const w = i * (A + 1) + k; idx.push(w, w + A + 1, w + 1, w + 1, w + A + 1, w + A + 2); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('aIs', new T.Float32BufferAttribute(ais, 2)); G.setIndex(idx); G.computeVertexNormals();
    const m = new T.Mesh(G, mat); m.name = 'bare-isle-' + n; m.position.copy(at); m.receiveShadow = m.castShadow = true; group.add(m);
    const fp: number[] = [], fr: number[] = [], fi: number[] = [], F = 6; for (let i = 0; i <= F; i++) for (let k = 0; k <= A; k++) { const t = k % A / A * Math.PI * 2, r = edge(t) * 1.0 + i / F * 1.15; fp.push(Math.cos(t) * r, .1, Math.sin(t) * r); fr.push(i / F); if (i < F && k < A) { const w = i * (A + 1) + k; fi.push(w, w + 1, w + A + 1, w + 1, w + A + 2, w + A + 1); } }
    const FG = new T.BufferGeometry(); FG.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); FG.setAttribute('aR', new T.Float32BufferAttribute(fr, 1)); FG.setIndex(fi); const f = new T.Mesh(FG, foam); f.name = 'bare-isle-foam-' + n; f.position.copy(at); f.renderOrder = 3; group.add(f);
    return { a, b, r: I.r, at, top: at.y + I.top, walk: I.r * .885 - B.walk };
  });
  BARE_GROUNDS.length = 0; for (const I of isles) { const w = I.r * .7; /* (a square that lies on the round stone) */ BARE_GROUNDS.push({ bounds: [I.at.x - w, I.at.x + w, I.at.z - w, I.at.z + w], y: I.top }); }
  return {
    isles, group, get open() { return group.visible; }, show() { group.visible = true; },
    /** which stone a hull at (a, b) has run up against (`wide`: half its own width) */
    touch(a: number, b: number, wide: number) { return group.visible ? isles.find(I => Math.hypot(a - I.a, b - I.b) < I.r + wide) ?? null : null; },
    tick(dt: number) { foam.uniforms.uT.value += dt; },
    dispose() { group.traverse(x => { if ((x as T.Mesh).isMesh) (x as T.Mesh).geometry.dispose(); }); mat.dispose(); foam.dispose(); group.removeFromParent(); },
  };
}
export type BareIsles = ReturnType<typeof buildBareIsles>;
