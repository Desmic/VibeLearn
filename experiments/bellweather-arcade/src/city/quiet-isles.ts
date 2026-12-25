import * as T from 'three';
import { styledWater, WaterMask, type StyledWater, type WaterTier } from '../kit/styled-water';
import { drawGlyphRow } from '../kit/glyphs';
import { ATLAS, crossedCards, paintAtlas } from './court-paint';
import { QUIET, QUIET_WATER, type FoldPlan } from '../worlds/first-words-quiet-isles';
import { INWARD_WAY } from '../worlds/first-words-inward';   // (task ST3)
import { COURT_GROUND } from '../worlds/first-words-ground';

// The two quiet islands as a place (task QI1: this whole file). The plan is data (worlds/first-words-quiet-isles.ts).
//   buildQuietIsles({ root, ground, tier })  the pool's bank, floor, water, paving and long fold; the seal's paving and fold
//   sealSurface()                            the seal's face and band as two materials, for `satin` and `bandM` in seal-place.ts
// Everything walked on is within a centimetre of the ground's height, so nobody's feet change. What stands is in `solids`.
// The water (`water`) is ticked by whoever owns the ripples, as before; tick(dt) here only moves the colour of the seal's island.

const PI = Math.PI, clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
/** 0 at a, 1 at b, whichever is the larger */
const smooth = (x: number, a: number, b: number) => a < b ? T.MathUtils.smoothstep(x, a, b) : 1 - T.MathUtils.smoothstep(x, b, a);
const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const C = (s: string) => new T.Color(s), lightOf = (c: T.Color) => c.r * .3 + c.g * .59 + c.b * .11;
/** a list read as a smooth curve, u 0..1 */
const along = (l: number[], u: number) => { const n = l.length - 1, x = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, at = (k: number) => l[clamp(k, 0, n)], a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
const turnBetween = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// ── one skin for everything laid or built: painted strokes, wet stone near the water, and what is his (colour only) ──
const NOISE = `float qH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float qN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(qH(i), qH(i + vec2(1, 0)), f.x), mix(qH(i + vec2(0, 1)), qH(i + vec2(1, 1)), f.x), f.y); }`;

/** the sweep as the brush left it, hair by hair: red = paint, green = how light. North is up; one picture for both islands */
function sweepPicture(tier: WaterTier) {
  const W = QUIET.sweep, [x0, x1, z0, z1] = W.area, k = tier === 'low' ? 56 : 104, c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * k); c.height = Math.round((z1 - z0) * k); const g = c.getContext('2d')!, r = rand(611); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.lineCap = 'butt';
  for (const S of W.lines) {
    const curve = new T.CatmullRomCurve3(S.line.map(([x, z, w]) => new T.Vector3(x, w, z)), false, 'centripetal'), n = Math.ceil(curve.getLength() / .07), P = Array.from({ length: n + 1 }, (_, i) => { const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), l = Math.hypot(t.x, t.z); return { x: (p.x - x0) * k, y: (p.z - z0) * k, w: p.y * k, nx: -t.z / l, ny: t.x / l }; }), hairs = 74;
    for (let h = 0; h < hairs; h++) { const e = ((h + r()) / hairs * 2 - 1) * 1.08, edge = Math.max(0, Math.abs(e) - .55) / .5, f1 = .5 + r() * .5, f2 = 1.6 + r() * 1.4, p1 = r() * 40, p2 = r() * 40, clump = Math.sin(e * 9 + 1) * .5 + Math.sin(e * 23) * .5, tone = .52 + .22 * clump + (r() - .5) * .34, late = r() * .5 * (1 + edge), early = r() * .35;
      let on = false; g.beginPath(); g.lineWidth = P[Math.floor(n / 2)].w * 2 / hairs * (1.5 + r() * 1.6); const v = Math.round(clamp(tone, .02, 1) * 255); g.strokeStyle = `rgb(255,${v},0)`;
      for (let i = 0; i <= n; i++) { const s = i * .07, q = P[i], dry = along(S.dry, i / n), has = (Math.sin(s * f1 * 2 + p1) + Math.sin(s * f2 * 2 + p2)) * .25 + .5 + clump * .12 > dry * .82 + edge * .3 - .12 && s > early && s < n * .07 - late, X = q.x + q.nx * e * q.w, Y = q.y + q.ny * e * q.w; if (has && on) g.lineTo(X, Y); else if (has) g.moveTo(X, Y); on = has; }
      g.stroke(); }
    // slanting pieces the brush skipped
    g.fillStyle = '#000'; for (let i = 0; i < n * .8; i++) { const q = P[Math.floor(r() * n)], dry = along(S.dry, .5), e = (r() - .5) * 2, l = (.05 + r() * .2) * k, w = (.008 + r() * .03) * k * (1 + dry), X = q.x + q.nx * e * q.w, Y = q.y + q.ny * e * q.w, tx = q.ny, ty = -q.nx; g.beginPath(); g.moveTo(X - tx * l, Y - ty * l); g.lineTo(X + q.nx * w - tx * l * .3, Y + q.ny * w - ty * l * .3); g.lineTo(X + tx * l, Y + ty * l); g.lineTo(X - q.nx * w + tx * l * .4, Y - q.ny * w + ty * l * .4); g.fill(); }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 8; t.flipY = false; return t;
}
/** boughs overhead as one tiling picture: white where the sun comes through */
function leafPicture() {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, r = rand(2903); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); g.fillStyle = '#000';
  for (let k = 0; k < 21; k++) { const cx = r() * N, cy = r() * N, R = 50 + r() * 44, lean = r() * 6.28;
    for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R, l = 22 + r() * 22, w = l * (.36 + r() * .2), rot = lean + (r() - .5) * 1.8, x = cx + Math.cos(a) * d * 1.25, y = cy + Math.sin(a) * d * .8;
      for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.save(); g.translate(x + dx, y + dy); g.rotate(rot); g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l * .1, -w * 1.5, l, 0); g.quadraticCurveTo(-l * .1, w * 1.5, -l, 0); g.fill(); g.restore(); } } }
  const e = document.createElement('canvas'); e.width = e.height = N; const h = e.getContext('2d')!; h.filter = 'blur(3px)'; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) h.drawImage(c, dx, dy);
  const t = new T.CanvasTexture(e); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t;
}
/** `ground`: the paving's: the court's hand (broad strokes along each course, cool patches metres wide), leaf shade and the sweep */
// (task ST3) the colour comes back from the seal outward: a front with a bright edge runs over the stone toward him. qThaw(where): 0 still his .. 1 its own again
const THAW = `float qFront(vec2 w){ return 13. * uThaw + 60. * smoothstep(.86, 1., uThaw) - length(w - vec2(${INWARD_WAY.seal.at[0].toFixed(2)}, ${INWARD_WAY.seal.at[1].toFixed(2)})); } float qThaw(vec2 w){ return smoothstep(0., 1.5, qFront(w)) * step(.001, uThaw); }`;
function stoneMaterial(thaw: T.IUniform<number>, ground?: { sweep: T.Texture; leaf: T.Texture; y: number }) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uThaw: thaw, uHis: { value: C(QUIET.stone.his) }, uShade: { value: C(QUIET.stone.shade) } });
    if (ground) { const c = COURT_GROUND.sweep.colors[COURT_GROUND.sweep.use]; Object.assign(sh.uniforms, { uSweepT: { value: ground.sweep }, uLeafT: { value: ground.leaf }, uS0: { value: C(c.deep) }, uS1: { value: C(c.body) }, uS2: { value: C(c.lit) }, uLeafC: { value: C(QUIET.stone.leaf) }, uFalls: { value: QUIET.leafShade.falls.map(q => new T.Vector3(...q)) } }); }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLook; varying vec3 vLook; varying vec3 vQw;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLook = aLook; vQw = (modelMatrix * vec4(position, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLook; varying vec3 vQw; uniform float uThaw; uniform vec3 uHis, uShade;\n${THAW}\n${ground ? `uniform sampler2D uSweepT, uLeafT; uniform vec3 uS0, uS1, uS2, uLeafC, uFalls[${QUIET.leafShade.falls.length}]; float qShade = 0.;` : ''}\n${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  { float his = vLook.x * (1. - qThaw(vQw.xz)) /* (task ST3) */; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(vLook.z), his);   // (task QI1, QI1-R2: the stone keeps the keeper's colour; how light it is as his is laid over it here, and goes with the thaw)
    float lum = dot(diffuseColor.rgb, vec3(.3, .59, .11));
    // broad strokes across the stone, a few dry ones over them; his stones have none
    vec2 p = vQw.xz + vQw.y * vec2(.7, .4); p = mat2(.8, -.6, .6, .8) * p;
    float broad = qN(p * vec2(1.6, 5.2)) - .5, dry = smoothstep(.62, .8, qN(p * vec2(4., 27.) + 7.)), k = 1. - his;
    diffuseColor.rgb *= 1. + k * (broad * .2 - dry * .06);
${ground ? groundPaint(ground.y) : ''}
    diffuseColor.rgb = mix(diffuseColor.rgb, uHis * (.2 + 1.15 * lum), his);
    { float f = qFront(vQw.xz); diffuseColor.rgb += vec3(1., .78, .45) * exp(-(f - .4) * (f - .4) * 3.) * step(.01, uThaw) * step(uThaw, .995) * (.35 + .9 * broad + .5) * vLook.x; } }`)   // (task ST3)
      .replace('#include <lights_fragment_begin>', !ground ? '#include <lights_fragment_begin>' : leafInto((T.ShaderChunk as unknown as Record<string, string>).lights_fragment_begin))
      .replace('#include <opaque_fragment>', `{ vec3 e = normalize(cameraPosition - vQw); float f = pow(1. - max(e.y, 0.), 3.), wet = vLook.y;   // (water on it: the sky low down, broken by the grain)
    float glint = smoothstep(.5, .66, qN(vQw.xz * vec2(5., 11.) + vQw.y * 9.)); outgoingLight = mix(outgoingLight, outgoingLight * .85 + vec3(.42, .66, .8) * (.01 + .12 * f + glint * (.04 + .42 * f)), wet); }
  #include <opaque_fragment>`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  // the shade side of standing stone is violet-blue, warmer low down where the ground throws light back
  { float up = clamp(normalize((vec4(normal, 0.) * viewMatrix).xyz).y, 0., 1.); totalEmissiveRadiance += diffuseColor.rgb * mix(mix(uShade, vec3(1., .62, .46), .45 * exp(-max(vQw.y - .13, 0.) * 2.6)), vec3(.62, .64, .7), vLook.x * (1. - uThaw)) * .3 * (1. - .75 * up) * (1. - .8 * vLook.y); }`);
  };
  m.customProgramCacheKey = () => 'quiet-stone' + (ground ? '-ground' : ''); return m;
}
/** the paving's paint. p: metres; round the pool the strokes run round it, on the seal's island across */
function groundPaint(y: number) {
  const [px, pz] = QUIET.pool.at, A = QUIET.sweep.area, L = QUIET.leafShade, f = (n: number) => n.toFixed(3);
  return `    vec2 w = vQw.xz, c = w - vec2(${f(px)}, ${f(pz)}); vec2 q = w.y > -38.5 ? vec2(atan(c.y, abs(c.x)) * 4.3, length(c)) : w;
    float lay = qN(q * vec2(.9, 4.8)) * .6 + qN(q * vec2(2.2, 11.) + 5.) * .3 + qN(q * vec2(3.4, 27.) + 9.) * .1;
    vec3 st = diffuseColor.rgb * mix(.84, 1., smoothstep(.36, .41, lay)); st = mix(st, st * vec3(1.14, 1.07, 1.), smoothstep(.57, .61, lay));
    st = mix(st, st * vec3(.84, .84, 1.1), smoothstep(.58, .66, qN(w * .62 + 3.) * .7 + qN(w * 1.7) * .3) * .8);
    vec4 sw = texture2D(uSweepT, (w - vec2(${f(A[0])}, ${f(A[2])})) / vec2(${f(A[1] - A[0])}, ${f(A[3] - A[2])})); float hair = qN(q * vec2(6., 46.)) - .5, on = smoothstep(.38, .62, sw.r + hair * .3) * smoothstep(${f(y - .03)}, ${f(y - .016)}, vQw.y) * ${f(QUIET.sweep.cover)}, tn = sw.g / max(sw.r, .2) + hair * .25;
    st = mix(st, mix(mix(uS0, uS1, smoothstep(.18, .4, tn)), uS2, smoothstep(.62, .82, tn)), on);
    float cover = 0.; for (int j = 0; j < ${L.falls.length}; j++) cover = max(cover, 1. - smoothstep(.55, 1., length(w - uFalls[j].xy) / uFalls[j].z));
    float gap = smoothstep(.36, .64, texture2D(uLeafT, w * ${f(1 / L.bough)}).r + hair * .12 + (1. - cover) * .95); qShade = (1. - gap) * k;
    lum -= on * his * .16 * (.6 + tn);   // (where he has been the stroke is still there, without its colour)
    diffuseColor.rgb = mix(diffuseColor.rgb, st, k); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uLeafC * 1.35, qShade * .55);`;
}
/** leaf shade takes sun, as a shadow does: through the painted light where the game has put it in, else on what the sun gave */
function leafInto(chunk: string) {
  const at = 'vlLit = vlLitN * vlLitS;', take = QUIET.leafShade.take.toFixed(3);
  return chunk.includes(at) ? chunk.replace(at, at + ` vlLit *= 1. - qShade * ${take};`) : `#include <lights_fragment_begin>\n  reflectedLight.directDiffuse *= 1. - qShade * ${take};`;
}

/** triangles gathered with their own normals, colours and look (his, wet, and how light it is while it is his: its own lightness unless told) */
class Heap {
  p: number[] = []; n: number[] = []; c: number[] = []; l: number[] = [];
  put(p: T.Vector3, n: T.Vector3, c: T.Color, his = 0, wet = 0, grey = lightOf(c)) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b); this.l.push(his, wet, grey); }
  mesh(m: T.Material, name: string) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('aLook', new T.Float32BufferAttribute(this.l, 3)); const x = new T.Mesh(g, m); x.name = name; x.receiveShadow = true; return x; }
  /** a patch of (nu+1) x (nv+1) points, smooth inside itself, sharp against its neighbours; `flip` turns its face */
  patch(nu: number, nv: number, at: (u: number, v: number, o: T.Vector3) => void, look: (u: number, v: number, p: T.Vector3, n: T.Vector3) => { c: T.Color; his?: number; wet?: number; grey?: number }, flip = false) {
    const P: T.Vector3[] = [], N: T.Vector3[] = [], w = nv + 1, a = new T.Vector3(), b = new T.Vector3();
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const o = new T.Vector3(); at(i / nu, j / nv, o); P.push(o); N.push(new T.Vector3()); }
    const tri: number[] = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * w + j; for (const t of [[q, q + 1, q + w], [q + 1, q + w + 1, q + w]]) tri.push(...(flip ? [t[0], t[2], t[1]] : t)); }
    for (let i = 0; i < tri.length; i += 3) { const [x, y, z] = [P[tri[i]], P[tri[i + 1]], P[tri[i + 2]]]; a.subVectors(y, x).cross(b.subVectors(z, x)); for (let k = 0; k < 3; k++) N[tri[i + k]].add(a); }
    N.forEach(n => { if (n.lengthSq() < 1e-14) n.set(0, 1, 0); n.normalize(); });
    const L = P.map((p, i) => { const r = look(Math.floor(i / w) / nu, (i % w) / nv, p, N[i]); return { c: r.c.clone(), his: r.his ?? 0, wet: r.wet ?? 0, grey: r.grey }; });
    for (const i of tri) this.put(P[i], N[i], L[i].c, L[i].his, L[i].wet, L[i].grey);
  }
}

// ── paving: courses of long uneven slabs, each cut on its own slant, each with a worn edge ──
type P2 = [number, number];
interface Course { /** its two sides at u */ in: (u: number) => number; out: (u: number) => number; from: number; step: number; n: number; /** 1 laid by eye, 0 dead square */ loose: number; map: (u: number, v: number) => P2; his: (x: number, z: number) => number; worn: (x: number, z: number) => number; keep: (x: number, z: number, worn: number) => boolean; y: number }
/** every corner drawn toward the middle so far that its nearer side moves in by w (it cannot turn itself inside out) */
function inset(p: P2[], w: number): P2[] {
  const n = p.length, mx = p.reduce((s, a) => s + a[0], 0) / n, mz = p.reduce((s, a) => s + a[1], 0) / n, far = p.map((a, i) => { const b = p[(i + 1) % n], x = b[0] - a[0], z = b[1] - a[1]; return Math.abs((mx - a[0]) * z - (mz - a[1]) * x) / (Math.hypot(x, z) || 1); });
  return p.map((a, i) => { const t = Math.min(.4, w / Math.max(.06, Math.min(far[(i + n - 1) % n], far[i]))); return [lerp(a[0], mx, t), lerp(a[1], mz, t)]; });
}
function slab(h: Heap, poly: P2[], C0: Course, r: () => number) {
  let area = 0, mx = 0, mz = 0; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; mx += a[0]; mz += a[1]; }); mx /= poly.length; mz /= poly.length; if (area < 0) poly = [...poly].reverse();
  const S = QUIET.stone, worn = C0.worn(mx, mz), his = C0.his(mx, mz), y = C0.y, tone = C(S.slabs[Math.floor(r() * S.slabs.length)]), value = r(), lift = r(), tx = (r() - .5) * .16, tz = (r() - .5) * .16; if (!C0.keep(mx, mz, worn) || Math.abs(area) < .16) return 0;
  // its corners worn off, unless it is his
  if (his < .7) { const q: P2[] = [], n = poly.length; poly.forEach((p, i) => { const a = poly[(i + n - 1) % n], b = poly[(i + 1) % n], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, turn = ((p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1])) / la / lb; if (turn > .8) { q.push(p); return; } const k = .1 * (1 - his); q.push([lerp(p[0], a[0], Math.min(.35, k / la)), lerp(p[1], a[1], Math.min(.35, k / la))], [lerp(p[0], b[0], Math.min(.35, k / lb)), lerp(p[1], b[1], Math.min(.35, k / lb))]); }); poly = q; }
  // his are one stone, a little lighter or darker each; the keeper's are many
  const flat = lightOf(C('#c4c4c4')) * (.74 + .5 * value), flatLow = flat * .6; tone.lerp(C(S.worn), worn * .4).multiplyScalar(.88 + value * .2);   // (QI1-R2: the grey is a number beside the colour, not mixed into it)
  const foot = inset(poly, lerp(lerp(.02, .009, worn), .008, his)), brow = inset(foot, lerp(.032, .012, his)), top = y + .004 + lift * .003, up = new T.Vector3(tx * (1 - his), 1, tz * (1 - his)).normalize(), rim = tone.clone().lerp(C(S.edge), .5), low = tone.clone().lerp(C(S.low), .7), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3(), m = new T.Vector3(mx, top, mz), nb = new T.Vector3();
  // the pale worn edge is a thin line, not the whole slab's fading
  const inner = inset(brow, .035), e = new T.Vector3(), f = new T.Vector3();
  for (let i = 0; i < brow.length; i++) { const j = (i + 1) % brow.length; a.set(brow[i][0], top, brow[i][1]); b.set(brow[j][0], top, brow[j][1]); c.set(foot[i][0], y - .012, foot[i][1]); d.set(foot[j][0], y - .012, foot[j][1]); e.set(inner[i][0], top, inner[i][1]); f.set(inner[j][0], top, inner[j][1]);
    for (const q of [m, f, e, e, f]) h.put(q, up, tone, his, 0, flat); h.put(a, up, rim, his, 0, flat); h.put(f, up, tone, his, 0, flat); h.put(b, up, rim, his, 0, flat); h.put(a, up, rim, his, 0, flat);
    nb.set(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(.7).setY(.72).normalize();
    h.put(a, nb, rim, his, 0, flat); h.put(b, nb, rim, his, 0, flat); h.put(c, nb, low, his, 0, flatLow); h.put(b, nb, rim, his, 0, flat); h.put(d, nb, low, his, 0, flatLow); h.put(c, nb, low, his, 0, flatLow); }
  return 1;
}
function course(h: Heap, K: Course, r: () => number) {
  const cuts: [number, number][] = []; let was = false, n = 0;
  for (let i = 0; i <= K.n; i++) { const skip = r() < .5 * K.loose, u = K.from + (i + (r() - .5) * .5 * K.loose) * K.step, s = (r() - .5) * .62 * K.step * K.loose; if (skip && !was && i && i < K.n) { was = true; continue; } was = false; cuts.push([u - s, u + s]); }
  if (Math.abs(K.step * K.n - PI * 2) < 1e-6) cuts[cuts.length - 1] = [cuts[0][0] + PI * 2, cuts[0][1] + PI * 2];   // (a course that comes round to itself)
  for (let i = 1; i < cuts.length; i++) { const [a, b] = [cuts[i - 1], cuts[i]], m = 5, side = (k: 0 | 1) => Array.from({ length: m + 1 }, (_, j) => { const u = lerp(a[k], b[k], j / m); return K.map(u, (k ? K.out : K.in)(u)); }), I = side(0), O = side(1).reverse();
    // some are cut once more, on a steep slant (the town's fold)
    if (r() < .2 * K.loose) { const [p, q] = r() < .5 ? [1, 2] : [4, 3]; n += slab(h, [...I.slice(0, p + 1), ...O.slice(q)], K, r) + slab(h, [...I.slice(p), ...O.slice(0, q + 1)], K, r); } else n += slab(h, [...I, ...O], K, r); }
  return n;
}
/** what shows between the slabs: moss off the way, earth on it, his grey line; it fades into the rock at its edge */
function bed(h: Heap, skirt: number, cx: number, cz: number, r0: (a: number) => number, r1: (a: number) => number, y: number, worn: (x: number, z: number) => number, his: (x: number, z: number) => number, r: () => number) {
  const S = QUIET.stone, moss = S.moss.map(C), earth = C(S.earth), rock = C('#efc9a8'), joint = lightOf(C(S.hisJoint)), c = new T.Color(), up = new T.Vector3(0, 1, 0), bits = Array.from({ length: 64 }, () => r());
  h.patch(120, 22, (u, v, o) => { const a = u * PI * 2, q = lerp(r0(a), r1(a), v); o.set(cx + Math.cos(a) * q, y - .006 - smooth(v, .93, 1) * .03, cz + Math.sin(a) * q); },
    (u, v, p, n) => { n.copy(up); const k = bits[(Math.floor(p.x * 2.3 + 50) * 7 + Math.floor(p.z * 2.3 + 90) * 13) & 63], w = worn(p.x, p.z), s = his(p.x, p.z); c.copy(moss[Math.floor(k * 2.99)]).lerp(earth, w * .8).lerp(rock, smooth(v, .78, .97)); return { c, his: Math.min(1, s * 1.8), grey: joint }; }, true);
  // its built edge: two courses going down to the rock's own shelf
  if (skirt) h.patch(120, 4, (u, v, o) => { const a = u * PI * 2, k = v * 4, q = r1(a) + [0, .05, .03, .1, .06][k]; o.set(cx + Math.cos(a) * q, y - .036 - skirt * v, cz + Math.sin(a) * q); }, (u, v, p) => { const s = his(p.x, p.z); c.copy(C(S.slabs[Math.floor(bits[Math.floor(u * 15)] * 2.99)])).lerp(C(S.low), .1 + v * .35); return { c, his: s }; }, true);
}

// ── a fold of stone ──
interface FoldBuilt { solids: [number, number, number][]; crease: (u: number, o: T.Vector3) => T.Vector3; hisAt: (u: number) => number }
function fold(h: Heap, F: FoldPlan, g: number): FoldBuilt {
  const [cx, cz] = F.at, S = QUIET.stone, cream = C(S.slabs[0]), low = C(S.low), edge = C(S.edge), wornC = C(S.worn), len = Math.abs(F.arc[1] - F.arc[0]) * PI * F.r[0], tip = new T.Vector3(cx + Math.cos(F.tip[0] * PI) * F.tip[1], g + F.tip[2], cz + Math.sin(F.tip[0] * PI) * F.tip[1]);
  const hisAt = (u: number) => lerp(F.his[0], F.his[1], smooth(u, .1, .9)), c = new T.Color(), v2 = new T.Vector3();
  /** where the section's point (d metres out from the crease, y up) is, u along; near the end everything is drawn into the point */
  const put = (u: number, d: number, y: number, o: T.Vector3) => { const a = lerp(F.arc[0], F.arc[1], u) * PI, r = along(F.r, u) + d; o.set(cx + Math.cos(a) * r, g + y, cz + Math.sin(a) * r); if (u > F.runs) { const t = (u - F.runs) / (1 - F.runs), k = t * t * (3 - 2 * t) * .55 + t * t * .45; o.lerp(tip, k); o.y += Math.sin(t * PI) * .12; } return o; };
  const dip = (u: number) => F.worn ? F.worn[2] * Math.exp(-(((u - F.worn[0]) * len / F.worn[1]) ** 2)) : 0;
  const Lip = (u: number) => ({ d: -along(F.lipIn, u), y: along(F.lipY, u) - dip(u) }), K = (u: number) => along(F.creaseY, u), Crest = (u: number) => ({ d: along(F.lean, u), y: along(F.crestY, u), curl: along(F.curl, u) });
  /** the tall side: up from the crease, bellied, its top turning back over; t is how thick */
  const tall = (u: number, v: number, back: number, o: T.Vector3) => { const q = Crest(u), k = K(u), rise = q.y - k, b = Math.sin(v * PI / 2), over = q.curl * smooth(v, .55, 1) ** 1.4, d = q.d * b - over + back * F.thick * (1 - .75 * v), y = k + rise * (v * .55 + .45 * v * v) * (1 - .1 * q.curl * smooth(v, .8, 1)); return put(u, d, y, o); };
  const nu = 72, tone = (u: number, y: number, k: number) => { const up = clamp(y / Math.max(.5, along(F.crestY, u)), 0, 1); return { c: c.copy(low).lerp(cream, smooth(up, -.1, .6) * .85 + .15).lerp(edge, k), his: hisAt(u) }; };
  // near side: from the ground up to the lip, over it (where people sit, worn pale), and down into the crease
  h.patch(nu, 5, (u, v, o) => { const L = Lip(u); put(u, L.d + .05 - .06 * Math.sin(v * PI), lerp(-.12, L.y - .035, v), o); }, (u, v, p) => tone(u, p.y - g, smooth(v, .8, 1) * .8));
  h.patch(nu, 6, (u, v, o) => { const L = Lip(u), w = .2 * Math.min(1, along(F.lipIn, u) / .36); put(u, L.d + .02 + v * w, L.y - .035 + .035 * Math.sin(Math.min(1, v * 2) * PI / 2) - .02 * v * v, o); }, (u, v) => { const t = tone(u, .45, .35 + .3 * (1 - v)); t.c.lerp(wornC, Math.min(1, dip(u) * 9)); return t; });
  h.patch(nu, 5, (u, v, o) => { const L = Lip(u), w = .2 * Math.min(1, along(F.lipIn, u) / .36); put(u, lerp(L.d + .02 + w, 0, v), lerp(L.y - .02, K(u), v), o); }, (u, v) => tone(u, .1, smooth(v, .85, 1) * .9));
  // tall side: its face, its edge, its back
  h.patch(nu, 14, (u, v, o) => tall(u, v, 0, o), (u, v, p) => tone(u, p.y - g, Math.max(smooth(v, .1, 0) * .9, smooth(v, .94, 1) * .8)));
  h.patch(nu, 1, (u, v, o) => tall(u, 1, v, o), (u) => tone(u, 2, .8));
  h.patch(nu, 12, (u, v, o) => { if (v < .8) tall(u, 1 - v / .8, 1, o); else { const q = Lip(u); void q; put(u, F.thick + .1 * (v - .8), lerp(K(u), -1.05, (v - .8) / .2), o); } }, (u, _v, p) => tone(u, p.y - g, 0));
  // its two raw ends: it was never finished
  for (const e of [0, 1]) { if (e && F.runs < 1) continue; h.patch(16, 1, (s, v, o) => { if (s < .4) { const q = s / .4, L = Lip(e); put(e, lerp(L.d + .02, 0, q), v ? -.3 : lerp(L.y - .02, K(e), q), o); } else { const q = (s - .4) / .6; tall(e, q, 0, o); if (v) tall(e, q, 1, o); } }, () => tone(e, .4, .3), !!e); }
  const solids: [number, number, number][] = []; const n = Math.ceil(len / .55); for (let i = 0; i <= n; i++) { const u = i / n; if (along(F.lipY, u) < .16) continue; const a = lerp(F.arc[0], F.arc[1], u) * PI, r = along(F.r, u) - along(F.lipIn, u) + .42; if (u > F.runs + (1 - F.runs) * .45) continue; solids.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, .45]); }
  return { solids, crease: (u, o) => { put(u, .06, K(u), o); void v2; return o; }, hisAt };
}

/** a flat sheet of stone, creased once: a low leaf and a tall one, each a plane; both ends of every pair are its beginning and its end */
function sheet(h: Heap, F: FoldPlan, g: number): FoldBuilt {
  const S = QUIET.stone, at = (l: number[], u: number) => lerp(l[0], l[l.length - 1], u), end = (e: number) => { const a = F.arc[e] * PI; return new T.Vector3(F.at[0] + Math.cos(a) * F.r[0], g, F.at[1] + Math.sin(a) * F.r[0]); }, A = end(0), Z = end(1), away = new T.Vector3(A.x + Z.x - 2 * F.at[0], 0, A.z + Z.z - 2 * F.at[1]).normalize(), hisAt = (u: number) => at(F.his, u), c = new T.Color(), t = F.thick;
  const put = (u: number, d: number, y: number, o: T.Vector3) => { o.lerpVectors(A, Z, u).addScaledVector(away, d); o.y = g + y; }, lip = (u: number) => [-at(F.lipIn, u), at(F.lipY, u)], top = (u: number) => [at(F.lean, u), at(F.crestY, u)], foot = (u: number) => at(F.creaseY, u);
  const leaf = (a: (u: number) => number[], b: (u: number) => number[], tone: string, flip = false) => h.patch(6, 1, (u, v, o) => { const p = v ? b(u) : a(u); put(u, p[0], p[1], o); }, u => ({ c: c.set(tone), his: hisAt(u) }), flip);
  const K = (u: number) => [0, foot(u)], lipLow = (u: number) => { const p = lip(u); return [p[0] + .02, p[1] - t]; }, backTop = (u: number) => { const p = top(u); return [p[0] + t, p[1] - .02]; };
  leaf(lip, K, S.slabs[4]); leaf(K, top, S.slabs[0]);                                        // its two planes, and the crease between them
  leaf(lipLow, lip, S.edge); leaf(top, backTop, S.edge); leaf(() => [-.04, -.1], lipLow, S.low); leaf(backTop, () => [t, -.6], S.low);
  for (const e of [0, 1]) { const q = (p: number[]) => { const o = new T.Vector3(); put(e, p[0], p[1], o); return o; }, P = [lip(e), K(e), top(e), backTop(e), [t, -.1], [-.04, -.1], lipLow(e)].map(q), n = new T.Vector3().subVectors(e ? Z : A, e ? A : Z).normalize(); c.set(S.slabs[1]); for (const [i, j, k] of [[0, 1, 6], [1, 5, 6], [1, 4, 5], [1, 2, 3], [1, 3, 4]]) for (const x of e ? [i, j, k] : [i, k, j]) h.put(P[x], n, c, hisAt(e)); }
  const solids: [number, number, number][] = [0, .5, 1].map(u => { const o = new T.Vector3(); put(u, .1, 0, o); return [o.x, o.z, .46]; });   // (QI1-R1: middles outside the walk circle, or it lays a mound along its edge)
  return { solids, crease: (u, o) => { put(u, .02, foot(u), o); return o; }, hisAt };
}

// ── planting: painted cards, lit as soft masses ──
interface Plant { cell: number; x: number; y: number; z: number; s: number; h: number; yaw: number; c: T.Color; his: number }
function planting(root: T.Object3D, list: Plant[], thaw: T.IUniform<number>, wind: T.IUniform<number>, trash: { dispose(): void }[]) {
  const m = new T.MeshLambertMaterial({ map: paintAtlas(), alphaTest: .4, side: T.DoubleSide }), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uThaw: thaw, uWind: wind, uPale: { value: C(QUIET.plant.bleached) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHis; varying vec2 vPl; varying vec2 vQp; /* (task ST3) */ uniform float uWind;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(position.x * .9, .75, position.z * .9));')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vPl = vec2(aHis, position.y); vQp = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xz; { float w = sin(uWind * 1.3 + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z) * .045 * position.y; transformed.x += w; transformed.z += w * .6; }');
    // (one lit side for both faces of a card, dark low in the mass, light on its top)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPl; varying vec2 vQp; uniform float uThaw; uniform vec3 uPale;\n' + THAW)   // (task ST3)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, uPale * (.55 + .5 * vPl.y), vPl.x * (1. - qThaw(vQp))); diffuseColor.rgb *= .62 + .6 * vPl.y;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  if (!gl_FrontFacing) normal = -normal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * .16 * (.4 + vPl.y);');
  };
  m.customProgramCacheKey = () => 'quiet-plant'; trash.push(m);
  for (const cell of new Set(list.map(p => p.cell))) { const L = list.filter(p => p.cell === cell), geo = crossedCards(cell), im = new T.InstancedMesh(geo, m, L.length); im.name = 'quiet-planting'; geo.setAttribute('aHis', new T.InstancedBufferAttribute(new Float32Array(L.map(p => p.his)), 1));
    L.forEach((p, i) => { im.setMatrixAt(i, m4.compose(v.set(p.x, p.y, p.z), q.setFromEuler(e.set(0, p.yaw, 0)), s.set(p.s, p.h, p.s))); im.setColorAt(i, p.c); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); root.add(im); trash.push(geo, im); }
}
/** a loose drift of planting at a point: low leaves, a red mass over them, a few that stand up */
function drift(list: Plant[], x: number, y: number, z: number, size: number, his: number, r: () => number) {
  const D = QUIET.plant, pick = (l: string[]) => C(l[Math.floor(r() * l.length)]), put = (cell: number, c: T.Color, s: number, hh: number, off: number, dy = 0) => { const a = r() * PI * 2, d = Math.sqrt(r()) * off * size; list.push({ cell, x: x + Math.cos(a) * d, y: y + dy * size, z: z + Math.sin(a) * d, s: s * size * (.8 + r() * .4), h: hh * size * (.8 + r() * .4), yaw: r() * PI, c, his }); };
  for (let i = 0; i < 2; i++) put(r() < .5 ? ATLAS.fern : ATLAS.leaves, pick(D.greens), .62, .4, .3, -.04);
  for (let i = 0; i < 3; i++) put(ATLAS.leafClump, pick(D.reds), .62, .52, .26, -.03); put(ATLAS.leafClump, pick(D.reds).lerp(pick(D.tips), .45), .42, .36, .2, .2);
  if (r() < .5) put(ATLAS.blossom, pick(D.tips), .3, .26, .26, .16); if (r() < .16) put(ATLAS.spike, pick(D.tips), .2, .7, .2, .05);
}

/** a low cushion between the stones: leaves lying close, a little red in some */
function tuft(list: Plant[], x: number, y: number, z: number, size: number, his: number, r: () => number) {
  const D = QUIET.plant, red = r() < .4; for (let i = 0; i < 5; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * size * .5; list.push({ cell: ATLAS.leafClump, x: x + Math.cos(a) * d, y: y - size * .1, z: z + Math.sin(a) * d, s: size * (.6 + r() * .4), h: size * (.36 + r() * .2), yaw: r() * PI, c: C(red && i > 2 ? D.reds[Math.floor(r() * 3)] : D.greens[Math.floor(r() * 3)]), his }); }
}

export interface QuietIsles {
  root: T.Group; water: StyledWater;
  /** what stands where somebody could walk: [x, z, radius] */
  solids: [number, number, number][];
  /** the pool's edge: metres in from the water's edge at a point (less than 0: on the bank) */
  inWater(x: number, z: number): number;
  /** the seal has given way (1) or stands (0): the colour comes back over a few seconds, or `now` */
  thaw(k: number, now?: boolean): void;
  /** (QI1-R3) what it has been told last: 0 his, 1 given back */
  readonly told: number;
  /** the living pool's own rim goes: this bank stands in its place (the `setting` of buildPoolLife) */
  takeOver(setting: Record<string, T.Object3D>): void;
  tick(dt: number): void; dispose(): void; stats: Record<string, number>;
}
export function buildQuietIsles(o: { root: T.Object3D; ground: () => number; tier: WaterTier }): QuietIsles {
  const root = new T.Group(); root.name = 'quiet-isles'; o.root.add(root);
  const g = o.ground(), thaw = { value: 0 }, wind = { value: 0 }, stone = stoneMaterial(thaw), pictures = { sweep: sweepPicture(o.tier), leaf: leafPicture(), y: g }, paving = stoneMaterial(thaw, pictures), trash: { dispose(): void }[] = [stone, paving, pictures.sweep, pictures.leaf], solids: [number, number, number][] = [], plants: Plant[] = [], stats: Record<string, number> = {}; let want = 0, breath = 0;
  const add = (h: Heap, name: string, cast = false) => { const m = h.mesh(name.endsWith('paving') ? paving : stone, name); m.castShadow = cast; root.add(m); trash.push(m.geometry); stats[name] = h.p.length / 9; };
  const S = QUIET.stone;

  // ═══ the pool ═══
  const P = QUIET.pool, [px, pz] = P.at, edgeAt = (a: number) => P.edge.waves.reduce((s, [n, k, t]) => s + k * Math.sin(n * a + t), P.edge.r), inWater = (x: number, z: number) => edgeAt(Math.atan2(z - pz, x - px)) - Math.hypot(x - px, z - pz);
  const bump = (a: number, [at, half]: readonly number[]) => Math.exp(-((turnBetween(a, at * PI) / (half * PI)) ** 2)), B = P.bank, bankHigh = (a: number) => lerp(lerp(B.high, B.shoulder[2], bump(a, B.shoulder)), B.kneel[2], Math.min(1, bump(a, B.kneel) * 1.25)), bankDeep = (a: number) => lerp(lerp(B.depth, B.shoulder[3], bump(a, B.shoulder)), B.kneel[3], bump(a, B.kneel));
  { // the bank: stones laid round the water's edge, wet and dark where it reaches, pale above
    const h = new Heap(), r = rand(77), cuts: number[] = []; let a = .3; for (let i = 0; i < B.stones; i++) { cuts.push(a); a += (.72 + r() * .56) * (1 + .9 * bump(a, B.kneel) + .35 * bump(a, B.shoulder)); } const span = a - .3, A = cuts.map(c => (c - .3) / span * PI * 2);
    A.forEach((a0, i) => { const a1 = i + 1 < A.length ? A[i + 1] : PI * 2, gap = .012 + r() * .008, deep = .92 + r() * .16, high = .92 + r() * .16, slope = (r() - .5) * .03, tone = C(S.slabs[Math.floor(r() * S.slabs.length)]), wet = C(S.wet), edge = C(S.edge), c = new T.Color(), mid = (a0 + a1) / 2, kneel = bump(mid, B.kneel);
      h.patch(9, 14, (u, v, q) => { const e = Math.min(u, 1 - u) * (a1 - a0) * edgeAt(mid), round = 1 - Math.pow(1 - clamp(e / .07, 0, 1), 2), an = lerp(a0 + gap / 2.6, a1 - gap / 2.6, u), R = edgeAt(an), D = bankDeep(an) * deep, H = bankHigh(an) * high + slope * (u - .5);
          // across: out of the water, over its rounded brow, along its top, down behind
          let d: number, y: number; if (v < .3) { const t = v / .3; d = -.05 + .1 * t * t; y = lerp(-.03, H - .02, Math.sin(t * PI / 2)); } else if (v < .85) { const t = (v - .3) / .55; d = lerp(.05, D - .07, t); y = H - .02 + .02 * Math.sin(t * PI) - kneel * .012 * Math.sin(t * PI) * Math.sin(u * PI); } else { const t = (v - .85) / .15; d = lerp(D - .07, D, Math.sin(t * PI / 2)); y = lerp(H - .02, -.03, t * t); }
          y = Math.min(y, lerp(-.02, y, .35 + .65 * round)); q.set(px + Math.cos(an) * (R + d), g + y, pz + Math.sin(an) * (R + d)); },
        (u, v, p) => { const y = p.y - g, d = -inWater(p.x, p.z), w = clamp(1 - Math.max(0, y - .12) / .12, 0, 1) * smooth(d + .07 * Math.sin(p.x * 7 + p.z * 5) + .04 * Math.sin(p.x * 17 - p.z * 13), .34 + kneel * .3, .2); c.copy(tone).lerp(edge, .5 * smooth(v, .22, .32) * smooth(v, .5, .34)).lerp(wet, w * .92); if (v > .93) c.lerp(C(S.low), .6); void u; return { c, wet: w }; }, true); });
    add(h, 'pool-bank', true);
    // (QI1-R1) their middles lie over the water, inside 2.5 m, where no walk circle reaches: a round solid with its middle in one gets a mound along that circle's edge
    // (facade.ts, sealRound), and here those closed the west side. Only their outer sides count: the back of the high stones
    for (let i = -2; i <= 2; i++) { const an = (B.shoulder[0] + i * B.shoulder[1] * .42) * PI, R = 2.4, back = edgeAt(an) + bankDeep(an) - .02; solids.push([px + Math.cos(an) * R, pz + Math.sin(an) * R, back - R]); }
  }
  { // the floor: drawn as it is seen through the water. The look goes in at the surface, bends, and finds the ledges or the deep
    const F = P.floor, m = new T.MeshLambertMaterial({ color: '#ffffff' }), geo = new T.CircleGeometry(P.edge.r + .36, 72).rotateX(-PI / 2).translate(px, g + .008, pz), st = F.steps;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uT: wind, uA: { value: C(F.stone) }, uB: { value: C(F.stone2) }, uDeep: { value: C(F.deep) } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQw;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vQw = (modelMatrix * vec4(position, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vQw; uniform float uT; uniform vec3 uA, uB, uDeep; ${NOISE}
float qIn(vec2 p){ float a = atan(p.y, p.x); return ${P.edge.r.toFixed(3)} + ${P.edge.waves.map(([n, k, t]) => `${k.toFixed(3)} * sin(${n.toFixed(1)} * a + ${t.toFixed(3)})`).join(' + ')} - length(p); }
float qD(vec2 p){ float s = qIn(p) + (qN(p * 2.1) - .5) * .16, d = ${st[0][1].toFixed(3)}; ${st.slice(1).map(([x, y], i) => `d = mix(d, ${y.toFixed(3)}, smoothstep(${st[i][0].toFixed(3)}, ${x.toFixed(3)}, s));`).join(' ')} return d; }
vec2 qCell(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), c = o + vec2(qH(i + o), qH(i + o + 31.)) * .8 + .1 - f; float d = dot(c, c); if (d < a) { b = a; a = d; id = qH(i + o + 7.); } else b = min(b, d); } return vec2(sqrt(b) - sqrt(a), id); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 p = vQw.xz - vec2(${px.toFixed(3)}, ${pz.toFixed(3)}); vec3 e = normalize(vQw - cameraPosition);
    vec2 wob = (vec2(qN(vQw.xz * 3. + uT * .35), qN(vQw.xz * 3. - uT * .3 + 9.)) - .5) * .1;
    vec3 r = refract(e, normalize(vec3(wob.x, 1., wob.y)), .752); vec2 go = r.xz / max(-r.y, .2); float y = 0., was = 0.;
    for (int i = 0; i < 12; i++) { float d = qD(p + go * y); was = y; y += (d - y) * .62; if (abs(d - y) < .01) break; }
    vec2 q = p + go * y; float path = y * length(vec3(go, 1.)), s = qIn(q);
    // laid stones on the ledges; silt and a few boulders lower down
    vec2 k = qCell(q * 2.3), k2 = qCell(q * 1.1 + 4.); float joint = smoothstep(.02, .09, k.x), low = smoothstep(.45, 1.1, y);
    vec3 bed = mix(uA, uB, k.y * .75) * mix(.62, 1., joint); bed = mix(bed, mix(uB, uA, .35) * (.6 + .5 * k2.y) * mix(.75, 1., smoothstep(.02, .14, k2.x)), low);
    // light through the moving surface, on the shallow stones
    float c1 = abs(qN(q * 4.6 + uT * .5) - .5), c2 = abs(qN(q * 5.3 - uT * .43 + 3.) - .5), net = pow(1. - min(1., (c1 + c2) * 2.6), 4.); bed *= 1. + net * 1.1 * (1. - smoothstep(.2, 1.1, y));
    bed *= mix(1., .55, 1. - smoothstep(-.05, .12, s));   // (under the bank)
    vec3 keep = exp(-vec3(${F.clear.map(v => v.toFixed(3)).join(', ')}) * path * 1.15);
    vec3 col = bed * keep + uDeep * (1. - exp(-path * .85));
    diffuseColor.rgb = col; }`);
    };
    m.customProgramCacheKey = () => 'quiet-floor'; const x = new T.Mesh(geo, m); x.name = 'pool-floor'; x.receiveShadow = true; root.add(x); trash.push(m, geo);
  }
  // the surface: what is left for it is to move, to shine and to ring
  const R0 = P.edge.r + .32, mask = new WaterMask(px - R0, px + R0, pz - R0, pz + R0, 24); mask.paintField(px - R0, px + R0, pz - R0, pz + R0, (x, z) => { const s = inWater(x, z); return s < -.16 ? 0 : clamp(.14 + (s + .06) / .9, 0, 1); });
  const water = styledWater({ geometry: new T.CircleGeometry(R0, 72).rotateX(-PI / 2).translate(px, g + .02, pz), mask, look: QUIET_WATER, tier: o.tier, y: g + .02, rippleSpeed: .5, seed: 21 }); water.mesh.renderOrder = 3; root.add(water.mesh);

  { // the paving round it
    const h = new Heap(), r = rand(1207), V = P.paving, wornAt = (x: number, z: number) => { const d = Math.hypot(x - px, z - pz), way = Math.abs(x - px) < 1.6 && Math.abs(z - pz) > 3 ? 1 - smooth(Math.abs(x - px), .55, 1.3) : 0, a = Math.atan2(z - pz, x - px); return Math.max(way, (1 - smooth(Math.abs(d - 3.75), .35, 1.15)) * (.75 + .25 * Math.sin(a * 3 + 1)), bump(a, B.kneel) * (1 - smooth(d, 3.6, 4.6))); };
    const out = (a: number) => V.out - V.east * Math.max(0, Math.cos(a)) ** 2 + (.3 * Math.sin(a * 5 + 1) + .2 * Math.sin(a * 9)) * (Math.cos(a) > 0 ? .4 : 1);
    const lane = (x: number, z: number) => Math.abs(x - px) < .85 && Math.abs(z - pz) < 6.4;
    // courses laid round the water: long uneven slabs, each cut on its own slant
    const line = [(a: number) => edgeAt(a) + bankDeep(a) - .03, ...V.rows.map((R, i) => (a: number) => R + .09 * Math.sin(a * 3 + i * 2) + .06 * Math.sin(a * 7 + i))]; stats.poolSlabs = 0;
    for (let i = 0; i < V.rows.length; i++) { const n = Math.round(PI * 2 * (V.rows[i] - .4) / V.step);
      stats.poolSlabs += course(h, { in: line[i], out: line[i + 1], from: r(), step: PI * 2 / n, n, loose: 1, map: (a, d) => [px + Math.cos(a) * d, pz + Math.sin(a) * d], his: () => 0, worn: wornAt, y: g, keep: (x, z, w) => { const a = Math.atan2(z - pz, x - px), d = Math.hypot(x - px, z - pz), drop = r(); return (d < out(a) - .1 || lane(x, z)) && drop > V.missing * (1 - w) * smooth(d, 3.6, 5.2); } }, r); }
    bed(h, 0, px, pz, a => edgeAt(a) + .1, a => out(a) + (Math.cos(a) > 0 ? .3 : .6) + .5 * Math.exp(-((Math.cos(a) / .2) ** 2)), g, wornAt, () => 0, r); add(h, 'pool-paving');
    // low things where nobody walks: thick on the west and round behind, a few on the east so he looks across them
    for (let i = 0; i < 20; i++) { const west = r() < .75, a = west ? lerp(.66, 1.36, r()) * PI : lerp(-.3, .3, r()) * PI, d = west ? 5.2 + r() * .35 : 5.0 + r() * .4, x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d; if (lane(x, z)) continue; tuft(plants, x, g - .02, z, west ? .5 + r() * .35 : .36 + r() * .14, 0, r); }
  }
  { // the long fold, planted along its crease
    const h = new Heap(), f = fold(h, P.fold, g), r = rand(9), v = new T.Vector3(); add(h, 'pool-fold', true); solids.push(...f.solids);
    for (let i = 0; i < 40; i++) { const u = .06 + (i + r() * .8) / 40 * .78; f.crease(u, v); if (r() < .12) continue; drift(plants, v.x, v.y, v.z, (.55 + .55 * Math.sin(Math.min(1, u * 1.2) * PI)) * (1 - .5 * Math.exp(-(((u - P.fold.worn![0]) / .13) ** 2))) /* (low behind whoever sits there, and under the look across) */ * (.75 + r() * .5), 0, r); }
  }

  // ═══ the seal's island ═══
  const Q = QUIET.seal, [sx, sz] = Q.at, hisAt = (_x: number, z: number) => smooth(-z, -Q.his[0], -Q.his[1]);
  { const h = new Heap(), r = rand(404), V = Q.paving, wornAt = (x: number, z: number) => Math.max(1 - smooth(Math.abs(x - sx), .5, 1.5), .35 * (1 - smooth(Math.hypot(x - sx, z - sz), 2, 3.4))) * (1 - hisAt(x, z)), n = 8, out = (a: number) => { const s = Math.sin(a), k = Math.cos(a); return s > 0 ? Math.pow(Math.abs(k / V.out) ** 3 + (s / V.south) ** 3, -1 / 3) : V.out + .5 * s * s; };
    // one lattice: thrown about where the keeper laid it, dead square where he has had it
    const zAt = (j: number) => sz - .08 + (j - .5) * V.step, edge = (j: number) => (x: number) => { const z = zAt(j), l = Math.pow(1 - hisAt(0, z), 1.5); return z + l * (.12 * Math.sin(x * 1.3 + j * 2) + .06 * Math.sin(x * 3.1 + j)); }; stats.sealSlabs = 0;
    for (let j = -n; j <= 3; j++) { const k = hisAt(0, zAt(j + .5));
      stats.sealSlabs += course(h, { in: edge(j), out: edge(j + 1), from: sx - (n + .5) * V.step, step: V.step, n: n * 2 + 1, loose: Math.pow(1 - k, 1.2), map: (x, z) => [x, z], his: (_x, z) => Math.pow(hisAt(0, z), .7), worn: wornAt, y: g, keep: (x, z, w) => { const a = Math.atan2(z - sz, x - sx), d = Math.hypot(x - sx, z - sz), drop = r(), square = Math.abs(x - sx) < 3.3 && z > -48.95 && z < -45; return (d < out(a) - .34 || (k > .6 && square)) && drop > V.missing * (1 - w) * (1 - k) * smooth(d, 2.2, 3.6); } }, r); }
    bed(h, .85, sx, sz, () => .02, a => out(a) + .12 + .55 * Math.max(0, -Math.sin(a)), g, wornAt, hisAt, r); add(h, 'seal-paving');
    for (let i = 0; i < 26; i++) { const a = (r() < .55 ? lerp(.62, 1.05, r()) : lerp(-.12, .36, r())) * PI, d = out(a) - .08 - r() * .3, x = sx + Math.cos(a) * d, z = sz + Math.sin(a) * d, k = hisAt(x, z); if (r() < k * 1.3 || Math.abs(x - sx) < 1.35) continue; tuft(plants, x, g - .02, z, .38 + r() * .25, Math.min(1, k * 1.6), r); }
  }
  { // the same hands' fold, again and again; toward him it loses its lean, its curl, its colour and what grew in it
    const h = new Heap(), r = rand(31), v = new T.Vector3();
    for (const F of Q.folds) { const f = F.sheet ? sheet(h, F, g) : fold(h, F, g), n = Math.round(Math.abs(F.arc[1] - F.arc[0]) * PI * F.r[0] / .17); solids.push(...f.solids);
      for (let i = 0; i < n; i++) { const u = .06 + (i + r() * .8) / n * (F.runs < 1 ? .74 : .88), k = f.hisAt(u); f.crease(u, v); if (r() < k * 1.15) continue; drift(plants, v.x, v.y, v.z, (.62 - .25 * k) * (.75 + r() * .5), Math.min(1, k * 1.7), r); } }
    add(h, 'seal-folds', true);
  }
  planting(root, plants, thaw, wind, trash); stats.plants = plants.length;

  return {
    root, water, solids, inWater, stats, get told() { return want; },
    thaw(k, now) { if (!now && k > want) breath = .85; want = clamp(k, 0, 1); if (now) thaw.value = want; },   // (task ST3) with the seal's held breath
    takeOver(setting) { if (setting.rim) setting.rim.visible = false; },
    tick(dt) { wind.value += dt; if (breath > 0) breath -= dt; else if (thaw.value !== want) {   // (task ST3: breath)
      const d = want - thaw.value, s = dt / 3.2; thaw.value = Math.abs(d) < s ? want : thaw.value + Math.sign(d) * s; } },
    dispose() { root.removeFromParent(); water.dispose(); trash.forEach(t => t.dispose()); },
  };
}

export interface SealSurface { face: T.MeshStandardMaterial; band: T.MeshStandardMaterial; /** `inked`: 0 silent, 1 a word stands on it (the marks go plain under it) */ tick(dt: number, inked: number): void; /** (stills) hold the light at `sweep` (m from the middle) */ set(inked: number, sweep?: number): void; /** (task ST3) it opens from its middle: how far (m), and how dark the face is before that (0..1) */ opening(r: number, held: number): void; dispose(): void }
/** the seal's face and band. In seal-place.ts: `satin` = .face, `bandM` = .band; in its tick: surface.tick(dt, inked).
 *  The face is the disc's own round shape (a cap turned to +z): its marks are laid by position, so the shape may change size */
export function sealSurface(): SealSurface {
  const F = QUIET.face, px = 1024, R = 1.92, cv = document.createElement('canvas'); cv.width = cv.height = px; const x = cv.getContext('2d')!; x.fillStyle = '#000'; x.fillRect(0, 0, px, px); x.fillStyle = x.strokeStyle = '#fff';
  const m = px / (R * 2); for (let i = 0; i < F.rows; i++) { const y = (i + .5) / F.rows * 2 - 1, half = Math.sqrt(Math.max(0, 1 - y * y)) * R - .16; if (half < .25) continue; drawGlyphRow(x, px / 2 - half * m, px / 2 + half * m, px / 2 + y * R * m, F.glyph * m, 300 + i); }
  const map = new T.CanvasTexture(cv); map.anisotropy = 4; map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter;
  const U = { uMarks: { value: map }, uSweep: { value: -3 }, uInk: { value: 0 }, uHole: { value: 0 }, uHeld: { value: 0 } }; let t = 0, held = false;
  const face = new T.MeshStandardMaterial({ color: F.color, roughness: .3, metalness: .12, emissive: F.color, emissiveIntensity: .38 });
  face.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFc;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFc = vec2(position.x, -position.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFc; uniform sampler2D uMarks; uniform float uSweep, uInk, uHole, uHeld;\nfloat qM(vec2 p){ return texture2D(uMarks, p / ' + (R * 2).toFixed(3) + ' + .5).r; }')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  // (task ST3) it opens from its middle, as an eye does: the edge of the opening is not a drawn circle, and it burns
  float rO = length(vFc), aO = atan(vFc.y, vFc.x), eO = rO - uHole * (1. + .035 * sin(aO * 7. + uHole * 3.) + .02 * sin(aO * 17. - uHole * 5.)); if (uHole > .001 && eO < 0.) discard;`)
      .replace('#include <opaque_fragment>', `{ float s = vFc.x + vFc.y * .35 - uSweep, near = exp(-s * s / ${(F.wide * F.wide).toFixed(4)}), plain = 1. - uInk;
    // a low light passing: each mark is lit on the side it comes from and dark on the other; behind it the face is plain again
    float cut = (qM(vFc - vec2(.011, .004)) - qM(vFc + vec2(.011, .004))), deep = qM(vFc);
    outgoingLight *= 1. + plain * near * (cut * ${F.cut.toFixed(2)} - deep * .16) - plain * deep * .022;
    outgoingLight += vec3(1., .86, .66) * near * plain * ${F.lift.toFixed(2)} * .35 * (1. - deep * .5);
    outgoingLight *= 1. - .45 * uHeld;   // (task ST3: the breath before)
    if (uHole > .001) outgoingLight = mix(outgoingLight, vec3(1.7, 1.55, 1.2), exp(-eO * 7.) * .95); }   // (task ST3)
  #include <opaque_fragment>`); };
  face.customProgramCacheKey = () => 'seal-face';
  const band = new T.MeshStandardMaterial({ color: F.band, roughness: .5, metalness: .05, emissive: F.band, emissiveIntensity: .1, side: T.DoubleSide });
  band.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFc;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFc = position.xy;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFc;').replace('#include <color_fragment>', `#include <color_fragment>
  { float a = atan(vFc.y, vFc.x) / 6.2831853 * ${F.ticks.toFixed(1)}, d = abs(fract(a) - .5), w = fwidth(a); diffuseColor.rgb *= 1. - .38 * (1. - smoothstep(.05, .07 + w, d)) * step(1.9, length(vFc)); }`); };
  band.customProgramCacheKey = () => 'seal-band';
  const span = R + 1.4;
  return { face, band,
    opening(r, held) { U.uHole.value = r; U.uHeld.value = held; },   // (task ST3)
    tick(dt, inked) { t += dt; U.uInk.value = inked; if (!held) U.uSweep.value = lerp(-span, span, (t / F.every) % 1); },
    set(inked, sweep) { U.uInk.value = inked; held = sweep !== undefined; if (held) U.uSweep.value = sweep!; }, dispose() { map.dispose(); face.dispose(); band.dispose(); } };
}
