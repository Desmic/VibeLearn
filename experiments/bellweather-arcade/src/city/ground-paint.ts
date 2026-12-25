import * as T from 'three';
import type { GroundSpec } from '../worlds/first-words-ground';

// The court's painted ground (task GP1). One flat surface in place of the old floor's stack of tiles, slabs and light path: the
// stack is what showed as dark dashes at the joints, and paint in its several materials came out in pieces. Everything
// that does not change (slabs, joints, wear, the sweep's edge and bristles, where water lies) is painted once on the graphics
// chip into two maps with mipmaps, so it neither buzzes far off nor costs its painting every frame. What answers the
// eye, the sun and him is worked out as it is drawn: the leaf shade by the sun's own direction, the sky held in the wet places
// by where one stands, the leaves he stirs. Colours, places and darkness are data (src/worlds/first-words-ground.ts).
//
// It is a lit material through installPaintedShading (src/painted.ts), so the moods, the world's strokes and any shadow fall on
// it as on everything else. It draws its own leaf shade in place of the court's (COURT_LIGHT), so the two never darken twice.

const MAXP = 28, MAXW = 12, MAXWET = 8, MAXF = 6;
const f = (n: number) => { const s = n.toFixed(4); return s; };
const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

const NOISE = /* glsl */`
float gh(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
float gn(vec2 p){ vec2 i = floor(p), k = fract(p); k = k * k * (3. - 2. * k); return mix(mix(gh(i), gh(i + vec2(1, 0)), k.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), k.x), k.y); }
float gf(vec2 p){ return gn(p) * .55 + gn(p * 2.03 + 17.1) * .29 + gn(p * 4.1 + 5.7) * .16; }
// a slanting piece in some of the cells: four sure sides, no two alike (much: 0 none, 1 nearly all)
float gpiece(vec2 q, float much){ vec2 i = floor(q), k = fract(q) - .5; float a = gh(i + 3.1), b = gh(i + 27.7), c = gh(i + 81.3); if (a > much) return 0.;
  k -= (vec2(b, c) - .5) * .25; float sl = (b - .5) * 1.1, x = k.x + k.y * sl, y = k.y + k.x * (c - .5) * .5; float w = mix(.22, .5, c), h = mix(.12, .40, b) * (1. - .7 * clamp(x / w * (a < .5 * much ? 1. : -1.), -.4, 1.));
  return smoothstep(0., .11, min(w - abs(x), h - abs(y))); }
`;

/** the painting itself: PASS 0 the stone (its square root, for the darks) and the sweep's field in alpha (.5 is its edge);
 *  PASS 1 where water lies (.5 its edge), the sweep's light and dark, the thread of light, the walked line */
const BAKE = /* glsl */`
precision highp float;
varying vec2 vP;
uniform vec4 uLine[${MAXP}]; uniform int uLineN; uniform vec2 uDry[6]; uniform int uDryN;
uniform vec4 uWalk[${MAXW}]; uniform int uWalkN; uniform vec2 uWalkK; uniform vec4 uWet[${MAXWET}]; uniform float uWetT[${MAXWET}]; uniform int uWetN;
uniform vec4 uFocus; uniform vec4 uSpan; uniform vec3 uTone[4]; uniform vec3 uJoint, uWorn, uWalkC; uniform vec4 uSlab; uniform vec3 uCut; uniform float uThread;
${NOISE}
// the nearest place on the sweep's line: across (m, signed), along (m), half width there
vec3 onLine(vec2 p){ float best = 1e9; vec3 o = vec3(9., 0., .5);
  for (int i = 0; i < ${MAXP - 1}; i++) { if (i >= uLineN - 1) break; vec4 a = uLine[i], b = uLine[i + 1]; vec2 d = b.xy - a.xy; float L = length(d), t = clamp(dot(p - a.xy, d) / (L * L), 0., 1.);
    vec2 q = p - a.xy - d * t; float D = length(q); if (D < best) { best = D; o = vec3(D * sign(d.x * q.y - d.y * q.x), mix(a.w, b.w, t), mix(a.z, b.z, t)); } }
  return o; }
float dryAt(float t){ float v = uDry[0].y; for (int i = 0; i < 5; i++) { if (i >= uDryN - 1) break; v = mix(v, uDry[i + 1].y, smoothstep(uDry[i].x, uDry[i + 1].x, t)); } return v; }
float walkAt(vec2 p){ float D = 1e9; for (int i = 0; i < ${MAXW}; i++) { if (i >= uWalkN) break; vec2 a = uWalk[i].xy, d = uWalk[i].zw - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.); D = min(D, length(p - a - d * t)); }
  return exp(-D * D / (uWalkK.x * uWalkK.x)) * uWalkK.y; }

void main(){
  vec2 p = uFocus.xy + uFocus.zw * sinh(mix(uSpan.xy, uSpan.zw, vP));
  // ── the slabs: long courses that draw together toward the water, uneven, each cut on its own slant ──
  float c = cos(uCut.x), s = sin(uCut.x); vec2 q = vec2(c * p.x + s * p.y, -s * p.x + c * p.y);
  q += (vec2(gn(p * 1.3), gn(p * 1.3 + 40.)) - .5) * .05;
  float v = q.y / uSlab.x * (1. + uCut.y * q.x) + 20.; v += .24 * sin(v * 1.9 + .6);
  float row = floor(v), fv = fract(v), len = mix(uSlab.y, uSlab.z, gh(vec2(row, 3.)));
  float u = q.x / len + gh(vec2(row, 9.)) * 7. + 30. + (fv - .5) * (gh(vec2(row, 5.)) - .35) * .55; u += .16 * sin(u * 2.3 + row);
  float col = floor(u), fu = fract(u);
  float gv = max(length(vec2(dFdx(v), dFdy(v))), 1e-6), gu = max(length(vec2(dFdx(u), dFdy(u))), 1e-6), px = length(vec2(dFdx(p.x), dFdy(p.x)));
  // (a floor's edge has no derivative of its own: v and u are smooth but at a row's change, where u jumps; the slab's own size stands in there)
  gu = min(gu, px * 1.6 / len); gu = max(gu, px * .7 / len); gv = clamp(gv, px * .6 / uSlab.x, px * 1.7 / uSlab.x);
  float dv = min(fv, 1. - fv) / gv * px, du = min(fu, 1. - fu) / gu * px, d = min(dv, du);
  float id = gh(vec2(row, col) + 2.), id2 = gh(vec2(col, row) + 61.);
  // corners and edges worn round
  float worn = .05, round_ = length(max(vec2(worn) - vec2(dv, du), 0.)); d = min(d, worn - round_);
  d += (gn(p * 9.) - .5) * .012;
  // some slabs are cut once more, from one corner to the other shoulder (the town's fold)
  float fold = (fu - .5) * (id2 > .5 ? 1. : -1.) * 1.1 + (fv - .5) + (id - .5) * .5;
  float cut = abs(fold) / length(vec2(1.1 / len, 1. / uSlab.x)); if (id2 > .72 || id2 < .12) d = min(d, cut + .003);
  float walk = walkAt(p + (vec2(gn(p * 1.1), gn(p * 1.1 + 9.)) - .5) * .5);

  // ── the sweep's place, needed by both passes ──
  vec3 L = onLine(p); float total = uLine[uLineN - 1].w, along = L.y / total, across = L.x / L.z, e = abs(across);
  float dry = dryAt(along);
  float hair = gn(vec2(L.y * .5, L.x * 11.)) * .55 + gn(vec2(L.y * 1.3 + 7., L.x * 27.)) * .45;        // the brush's hairs, long along it
  float wide = gn(vec2(L.y * .33 + 3., L.x * 3.2 + 11.));
  // flakes: slanting pieces the brush skipped, long along the stroke and cut off on the slope
  float bare = clamp(-.12 + .55 * dry + .62 * smoothstep(.4, 1., e) + (wide - .5) * .9, 0., .92);
  float flake = max(gpiece(vec2(L.y * 1.15 + L.x * .9, L.x * 5.2), bare * .62), max(gpiece(vec2(L.y * 2.1 + L.x * 1.9 + 31., L.x * 9.5 + 7.), bare * .7), gpiece(vec2(L.y * 4.3 + L.x * 3. + 90., L.x * 21. + 50.), bare * .75)));
  float joint = 1. - smoothstep(uSlab.w * .6, uSlab.w * 1.7, d);
#if PASS == 0
  vec3 st = id < .34 ? uTone[0] : id < .62 ? uTone[1] : id < .84 ? uTone[2] : uTone[3];
  st *= .93 + .14 * id2;
  // a faint fold across the slab, from one corner to the other shoulder
  st *= 1. + .06 * (smoothstep(-.05, .05, fold) * 2. - 1.) * step(.3, id2);
  // broad strokes laid along the slab, three sure tones with ragged ends
  vec2 b = vec2(q.x * .75 + id * 9., q.y * 4.6 + id2 * 7.); float stroke = gf(b + gn(q * 2.) * .5), fine = gn(vec2(q.x * 3.2, q.y * 26.) + id * 20.);
  float lay = stroke + (fine - .5) * .16;
  st *= mix(.87, 1., smoothstep(.36, .40, lay)); st = mix(st, st * vec3(1.13, 1.06, 1.0), smoothstep(.57, .61, lay));
  st = mix(st, st * vec3(.86, .9, 1.1), smoothstep(.62, .68, gf(p * .55 + 3.)) * .8);              // cool patches, metres wide
  // walked: paler, its strokes worn down
  st = mix(st, uWalkC * (.92 + .12 * fine), walk * smoothstep(.2, .6, lay + walk * .3));
  // the worn edge: a thin pale line on the side the sun meets, broken
  float sunSide = du < dv ? step(fu, .5) : step(.5, fv);
  st = mix(st, uWorn, (smoothstep(uSlab.w * 1.5, uSlab.w * 2.1, d) - smoothstep(uSlab.w * 2.6, uSlab.w * 4.2, d)) * smoothstep(.42, .62, gn(p * 2.7 + 8.) + .2 * walk) * (.25 + .55 * sunSide));
  // the joint: soft, darker in its middle, filled here and there
  st = mix(st, uJoint, joint * uCut.z * smoothstep(.16, .42, gn(p * 1.9 + 31.) + .12));
  // a few pieces scuffed paler or darker, on the slabs' own slant
  st *= 1. + .13 * gpiece(q * vec2(1.3, 3.4), .3) - .14 * gpiece(q * vec2(2.2, 6.) + 40., .22);
  // the sweep's field
  float edge = 1. - e + (hair - .5) * (.34 + .55 * dry) + (wide - .5) * .34;
  float fld = min(edge * 1.5, (.45 - flake) * 1.3 + smoothstep(.35, .7, hair) * .1);
  fld = min(fld, (hair + 1.02 - dry * .95) * 1.2);                                                       // the driest hairs leave the stone bare
  fld = max(fld, min((1.26 - e + (hair - .62) * 1.3) * 1.2, (hair - .69) * 5.));                    // loose hairs outside its edge
  fld -= joint * .3; float ends = min(L.y, total - L.y); fld = min(fld, ends * 2.5 + (hair - .5) * 2.);
  gl_FragColor = vec4(sqrt(clamp(st, 0., 1.)), clamp(.5 + fld * .9, 0., 1.));
#else
  float wet = -1.; for (int i = 0; i < ${MAXWET}; i++) { if (i >= uWetN) break; vec4 w = uWet[i]; float a = uWetT[i]; vec2 r = p - w.xy; r = vec2(cos(a) * r.x + sin(a) * r.y, -sin(a) * r.x + cos(a) * r.y) / w.zw;
    wet = max(wet, 1. - length(r)); }
  wet += (gf(p * 2.4 + 50.) - .5) * .9 + (gn(p * 8.) - .5) * .1 + joint * .22;                       // it follows the hollows and runs into the joints
  float tone = .5 + (hair - .5) * .75 + (wide - .5) * .7 + .1 * (1. - e);
  float seam = (1. - smoothstep(.08, .2, abs(across - uThread))) * smoothstep(.60, .72, gn(vec2(L.y * .8, L.x * 34.))) * smoothstep(.3, .5, gn(vec2(L.y * .5, 4.))) * smoothstep(0., 1.5, L.y);   // a few hairs of the brush, not a line
  gl_FragColor = vec4(clamp(.5 + wet * .8, 0., 1.), clamp(tone, 0., 1.), seam, walk);
#endif
}`;

/** the boughs overhead as one tiling picture: white where the sun comes through */
let boughTex: T.CanvasTexture | null = null;
function boughs() {
  if (boughTex) return boughTex;
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, r = rand(2417);
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.fillStyle = '#fff';
  const wrap = (x: number, y: number, draw: () => void) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.save(); g.translate(x + dx, y + dy); draw(); g.restore(); } };
  // openings between the clumps: one broken, sharp-cornered piece of sun, and round it the small gaps between single leaves. Drawn as if the sun
  // stood overhead; the surface stretches it along the sun's own way over the ground
  const piece = (x: number, y: number, R: number) => { const n = 3 + Math.floor(r() * 3), a0 = r() * 6.28, p: number[][] = []; for (let i = 0; i < n; i++) { const a = a0 + (i + (r() - .5) * .6) / n * 6.28, d = R * (.5 + r() * .7), b = a + (.5 + (r() - .5) * .5) / n * 6.28, e = R * (.42 + r() * .34); p.push([Math.cos(a) * d, Math.sin(a) * d], [Math.cos(b) * e, Math.sin(b) * e]); }   // (uneven, a shallow notch where a leaf reaches in)
    wrap(x, y, () => { g.beginPath(); p.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); }); };
  for (let k = 0; k < 20; k++) { const cx = r() * N, cy = r() * N, big = 48 + r() * 44; for (let i = 0; i < 3; i++) piece(cx + (r() - .5) * big * 1.9 * i, cy + (r() - .5) * big * 1.9 * i, big * (1 - i * .2));
    for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = big * (.7 + r() * 2); piece(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 13 + r() * r() * 32); } }
  { const e = document.createElement('canvas'); e.width = e.height = N; const h = e.getContext('2d')!; h.filter = 'blur(1.4px)'; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) h.drawImage(c, dx, dy); g.drawImage(e, 0, 0); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return boughTex = t;
}

/** a fallen leaf, five points and a stalk, about 1 across, tips a little lifted, with its own soft dark under it (vertex colours).
 *  PT1's leaf can take its place: any flat geometry with position, normal and colour */
export function fallenLeaf() {
  const tips: [number, number][] = [[0, .56], [.46, .22], [.3, -.32], [-.3, -.32], [-.46, .22]], out: [number, number, number][] = [];
  const order = [0, 1, 2, 3, 4];
  for (const i of order) { const [x, y] = tips[i], [nx, ny] = tips[(i + 1) % 5]; out.push([x, y, .07]);
    const mx = (x + nx) / 2, my = (y + ny) / 2, k = i === 2 ? .84 : .8; out.push([mx * k, my * k, .015]); if (i === 2) out.push([.02, -.52, .03], [-.02, -.52, .03]); }
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const fan = (grow: number, dx: number, y0: number, lift: number, shade: number) => { const o = pos.length / 3; pos.push(dx, y0, dx * .6); col.push(shade * .8, shade * .8, shade * .8);
    out.forEach(([x, z, h]) => { pos.push(x * grow + dx, y0 + h * lift, -z * grow + dx * .6); const k = shade * (h > .05 ? 1.12 : .94); col.push(k, k, k); });
    for (let i = 0; i < out.length; i++) idx.push(o, o + 1 + (i + 1) % out.length, o + 1 + i); };
  fan(1.04, .035, -.02, .1, .3); fan(1, 0, .02, 1, 1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export interface GroundPaint {
  group: T.Group; mesh: T.Mesh;
  /** paint the two maps now, ahead of the first picture (else it does so itself, and again after a lost context) */
  paint(renderer: T.WebGLRenderer): void;
  /** another of the sweep's colours, by name */
  color(name: string): void;
  /** `who`: where he is (his feet), for the leaves he stirs; how fast he goes (m/s) is worked out from it when not given   (task GP1, GP1-R4) */
  tick(t: number, dt: number, who?: { x: number; z: number; y?: number; speed?: number }): void;
  /** the floor that this one stands in for: hides the thin flat layers between `lo` and `hi` m (top) under a root; safe to run again */
  cover(root: T.Object3D | null | undefined, lo?: number, hi?: number): number;
  /** the sun it draws its leaf shade by (the mood's `sunDir`); read from the shared style when not given */
  facts: { draws: number; triangles: number; mapBytes: number };
}

export function buildGroundPaint(S: GroundSpec, tier: 'high' | 'medium' | 'low' = 'high', colour = S.sweep.use): GroundPaint {
  const [x0, x1, z0, z1] = S.area, W = x1 - x0, D = z1 - z0, group = new T.Group(); group.name = 'court-ground';
  const n = S.map[tier], H = Math.round(n), Wd = Math.round(n * W / D);
  const target = (srgbish: boolean) => { const t = new T.WebGLRenderTarget(Wd, H, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, anisotropy: tier === 'low' ? 4 : 8 }); t.texture.colorSpace = T.NoColorSpace; t.texture.name = 'court-ground-' + (srgbish ? 'stone' : 'marks'); return t; };
  const A = target(true), B = target(false), col = (h: string) => new T.Color(h);

  // the map is densest about `focus` (where the lens stands at the hand-over) and thins out far off, so close to the lens a dot of it is 5 to 7 mm
  const F = S.focus, ends = [Math.asinh((x0 - F[0]) / F[2]), Math.asinh((z0 - F[1]) / F[3]), Math.asinh((x1 - F[0]) / F[2]), Math.asinh((z1 - F[1]) / F[3])];
  // ── the painting, once ──
  const curve = new T.CatmullRomCurve3(S.sweep.line.map(([x, z, w]) => new T.Vector3(x, w, z)), false, 'centripetal'), pts: T.Vector4[] = []; let run = 0;
  for (let i = 0; i < MAXP; i++) { const p = curve.getPointAt(i / (MAXP - 1)); if (i) run += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].y); pts.push(new T.Vector4(p.x, p.z, p.y, run)); }
  const walks: T.Vector4[] = []; for (const l of S.walks.lines) for (let i = 1; i < l.length; i++) walks.push(new T.Vector4(...l[i - 1], ...l[i]));
  if (walks.length > MAXW || S.wet.length > MAXWET || S.shade.falls.length > MAXF) console.warn('ground: more walks, wet places or falls of shade than are drawn');
  const fill = <V>(a: V[], n: number, z: () => V) => { const o = a.slice(0, n); while (o.length < n) o.push(z()); return o; };
  const bakeU = { uLine: { value: pts }, uLineN: { value: MAXP }, uDry: { value: fill(S.sweep.dry.map(d => new T.Vector2(...d)), 6, () => new T.Vector2(2, 1)) }, uDryN: { value: S.sweep.dry.length },
    uWalk: { value: fill(walks, MAXW, () => new T.Vector4()) }, uWalkN: { value: Math.min(MAXW, walks.length) }, uWalkK: { value: new T.Vector2(S.walks.w, S.walks.k) },
    uWet: { value: fill(S.wet.map(w => new T.Vector4(w[0], w[1], w[2], w[3])), MAXWET, () => new T.Vector4(0, 0, 1, 1)) }, uWetT: { value: fill(S.wet.map(w => w[4]), MAXWET, () => 0) }, uWetN: { value: Math.min(MAXWET, S.wet.length) },
    uTone: { value: S.stone.tones.slice(0, 4).map(col) }, uJoint: { value: col(S.stone.joint) }, uWorn: { value: col(S.stone.worn) }, uWalkC: { value: col(S.stone.walk) },
    uSlab: { value: new T.Vector4(S.stone.course, S.stone.slab[0], S.stone.slab[1], S.stone.jointW) }, uCut: { value: new T.Vector3(S.stone.lie, S.stone.gather, S.dark.joint) }, uThread: { value: S.thread.at }, uFocus: { value: new T.Vector4(...F) }, uSpan: { value: new T.Vector4(...ends) } };
  const bakeM = [0, 1].map(k => new T.ShaderMaterial({ defines: { PASS: k }, uniforms: bakeU, toneMapped: false, depthTest: false, depthWrite: false, blending: T.NoBlending,
    vertexShader: `varying vec2 vP; void main(){ vP = uv; gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader: BAKE }));
  let painted = false;
  const paint = (r: T.WebGLRenderer) => { painted = true; const was = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, xr = r.xr.enabled; r.shadowMap.autoUpdate = false; r.xr.enabled = false;
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), bakeM[0]), sc = new T.Scene(), cam = new T.Camera(); q.frustumCulled = false; sc.add(q);
    for (const [k, t] of [[0, A], [1, B]] as const) { q.material = bakeM[k]; r.setRenderTarget(t); r.render(sc, cam); }
    r.setRenderTarget(was); r.shadowMap.autoUpdate = auto; r.xr.enabled = xr; q.geometry.dispose(); };

  // ── the surface ──
  const hues = (name: string) => S.sweep.colors[name] ?? S.sweep.colors[S.sweep.use], c0 = hues(colour), K = S.dark, O = S.holds;
  // (three clones a material's uniforms, textures too, so the shared style reaches a drawn material only as it was then: this one reads the live one)
  const live = (T.ShaderLib as unknown as Record<string, { uniforms: Record<string, T.IUniform> }>).lambert.uniforms.vlStyleTex;
  const U: Record<string, T.IUniform> = { ...(live ? { vlStyleTex: live } : {}), uGpA: { value: A.texture }, uGpB: { value: B.texture }, uGpBough: { value: boughs() }, uGpT: { value: 0 },
    uGpS0: { value: col(c0.deep) }, uGpS1: { value: col(c0.body) }, uGpS2: { value: col(c0.lit) }, uGpThread: { value: col(S.thread.color).multiplyScalar(S.thread.k) },
    uGpDark: { value: new T.Vector4(K.stone, K.sweep, K.shade, K.wet) }, uGpHeld: { value: K.held }, uGpLift: { value: col(S.stone.lift).multiplyScalar(K.lift) }, uGpLiftW: { value: col(S.sweep.lift).multiplyScalar(K.sweepLift) }, uGpSun: { value: new T.Vector3(...S.stone.sunlit) }, uGpSunW: { value: new T.Vector3(...S.sweep.sunlit) }, uGpFalls: { value: fill(S.shade.falls.map(q => new T.Vector3(...q)), MAXF, () => new T.Vector3(0, 0, -1)) },
    uGpTree: { value: new T.Vector4(...O.tree) }, uGpLimb: { value: new T.Vector3(...O.limb) } /* (task GP1, GP1-R6) */, uGpTL: { value: col(O.treeLit) }, uGpTD: { value: col(O.treeDeep) }, uGpWall: { value: col(O.wall) }, uGpWallD: { value: col(O.wallDeep) }, uGpSky: { value: col(O.sky) }, uGpSkyL: { value: col(O.skyLow) } };
  const m = new T.MeshLambertMaterial({ color: '#ffffff' }); m.name = 'court-ground';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    const begin = (T.ShaderChunk as unknown as Record<string, string>).lights_fragment_begin, atLit = 'vlLit = vlLitN * vlLitS;', atFlat = 'float vlFlat =';
    const lit = begin.includes(atLit) && begin.includes(atFlat);
    if (!lit) console.warn('ground: the painted light is not as expected, no leaf shade on the ground');
    // (task GP1, GP1-R8) with no painted shade the sun's own light stands as it is: only the court's two old circles are undone
    const hook = !lit ? begin : !S.shade.falls.length ? begin.replace(atLit, atLit + ' float gpLit = vlLit;').replace(atFlat, 'vlLit = gpLit; ' + atFlat) : begin.replace(atLit, atLit + ' float gpLit = vlLit;')
      // the ground's own leaves in place of the court's: one broken shade, by the sun's own slant
      .replace(atFlat, `{ vec3 gpSun = vlStyle(2.).xyz; vec2 gpP = vlWorldPos.xz + gpSun.xz * (${f(S.shade.high)} / max(.25, gpSun.y));
          float cover = 0., gpB = (texture2D(vlStrokeTex, vlWorldPos.xz * .07).r - .5) * .7; for (int j = 0; j < ${MAXF}; j++) cover = max(cover, uGpFalls[j].z > 0. ? 1. - smoothstep(.62, 1., length(vlWorldPos.xz - uGpFalls[j].xy) / uGpFalls[j].z + gpB) : 0.);
          vec2 gpD = normalize(gpSun.xz + vec2(1e-5)), gpQ = vec2(dot(gpP, gpD) * max(.3, gpSun.y), dot(gpP, vec2(-gpD.y, gpD.x)));   // (a low sun draws every gap out along its way)
          float sky1 = texture2D(uGpBough, gpQ * ${f(1 / S.shade.bough)}).r;
          float gap = smoothstep(.36, .62, sky1 + (vlStrokeV - .5) * .16 + (1. - cover) * .9);
          vlLit = gpLit * (1. - uGpDark.z * (1. - gap)); }
        ` + atFlat);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uGpA, uGpB, uGpBough; uniform vec3 uGpS0, uGpS1, uGpS2, uGpThread, uGpTL, uGpTD, uGpWall, uGpWallD, uGpSky, uGpSkyL, uGpFalls[${MAXF}]; uniform vec4 uGpDark, uGpTree; uniform vec3 uGpLimb; uniform float uGpT, uGpHeld; uniform vec3 uGpLift, uGpLiftW, uGpSun, uGpSunW;
float gpWet = 0., gpHold = 0., gpSeam = 0., gpOn = 0.;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 w = vlWorldPos.xz, guv = (asinh((w - vec2(${f(F[0])}, ${f(F[1])})) / vec2(${f(F[2])}, ${f(F[3])})) - vec2(${f(ends[0])}, ${f(ends[1])})) / vec2(${f(ends[2] - ends[0])}, ${f(ends[3] - ends[1])});
    vec4 a = texture2D(uGpA, guv), b = texture2D(uGpB, guv); float hair = texture2D(vlStrokeTex, w * vec2(.95, 1.25)).r - .5;   // (the brush's own grain, close to the lens: 4 mm)
    vec3 st = a.rgb * a.rgb * uGpDark.x * (1. + hair * .38);
    float fw = clamp(fwidth(a.a), .06, .5), on = smoothstep(.5 - fw, .5 + fw, a.a + hair * .16) * ${f(S.sweep.cover)};
    float tn = b.g + hair * .22; vec3 sw = mix(mix(uGpS0, uGpS1, smoothstep(.22, .46, tn)), uGpS2, smoothstep(.58, .8, tn)) * uGpDark.y;
    vec3 g = mix(st, sw, on); gpOn = on;
    float ww = clamp(fwidth(b.r), .02, .5); gpWet = smoothstep(.5 - ww, .5 + ww, b.r + hair * .1); float damp = smoothstep(.26, .52, b.r + hair * .16);
    gpHold = smoothstep(.56, .9, b.r + hair * .34);   // (the stone goes dark and wet first; only the deep middle holds the sky)
    g *= mix(1., uGpDark.w * 1.45, damp * .7); g *= mix(1., uGpDark.w, gpWet);
    gpSeam = b.b * (1. - .7 * damp); diffuseColor.rgb = g; }`)
      .replace('#include <lights_fragment_begin>', hook)
      .replace('#include <opaque_fragment>', `float gpDay = 1.;   // (task GP1, GP1-R2) how much of the morning's sun there is: what shade gives back, the held sky and the thread go down with it
  #if NUM_DIR_LIGHTS > 0
    gpDay = mix(1., min(1., dot(directionalLights[0].color, vec3(.2126, .7152, .0722)) / ${f(K.day[0])}), ${f(K.day[1])});
  #endif
  outgoingLight *= mix(vec3(1.), mix(uGpSun, uGpSunW, gpOn), ${lit ? 'vlLit' : '1.'} * (1. - .5 * gpWet));   // (where the sun reaches, stone turns to peach and cream)
  outgoingLight += diffuseColor.rgb * mix(uGpLift, uGpLiftW, gpOn) * gpDay;   // (shade is a colour, never black; the sweep stays the lightest paint in it)
  { // the wet places hold what stands over them, by where one stands: the crimson crown, the wall of water, the sky
    if (gpHold > .01) { vec3 vd = normalize(vlWorldPos - cameraPosition), r = vec3(vd.x, max(-vd.y, .02), vd.z);
      float rip = (texture2D(vlStrokeTex, vlWorldPos.xz * .8 + vec2(uGpT * .013, uGpT * .009)).r - .5) * .05; r.xz += rip;
      float up = r.y / length(r.xz); vec3 h = mix(uGpSkyL, uGpSky, smoothstep(.02, .5, up));
      float t = (${f(O.wallX)} - vlWorldPos.x) / max(r.x, 1e-3), top = t * r.y; float wl = step(0., r.x) * (1. - smoothstep(.8, 1., top / ${f(O.wallTop)}));
      vec2 at = vec2((vlWorldPos.z + t * r.z) * .05 + top * .02, top * .006); float fall = texture2D(vlStrokeTex, at.yx).r * .5 + texture2D(vlStrokeTex, at.yx * 2.3 + .4).r * .5;   // (its long falling strokes)
      h = mix(h, mix(uGpWallD, uGpWall, smoothstep(.0, .7, top / ${f(O.wallTop)})) * mix(.75, 1.45, smoothstep(.38, .62, fall)), wl);
      vec2 q = vlWorldPos.xz + r.xz * (uGpTree.w / r.y); vec2 lb = uGpLimb.xy - uGpTree.xy, lq = q - uGpTree.xy; float cr = min(length(lq) / uGpTree.z, length(lq - lb * clamp(dot(lq, lb) / dot(lb, lb), 0., 1.)) / uGpLimb.z), lf = texture2D(uGpBough, q * .11).r;
      float crown = 1. - smoothstep(.0, .12, cr - 1. + lf * .18); h = mix(h, mix(uGpTD, uGpTL, smoothstep(.3, .7, texture2D(vlStrokeTex, q * .05).r)), crown);
      float fr = mix(.6, 1., pow(1. - r.y / length(r), 2.)); outgoingLight = mix(outgoingLight, h * uGpHeld * gpDay, gpHold * fr * .9); }
    float pulse = exp(-pow((fract(-vlWorldPos.z * .06 - uGpT * .1) - .5) * 6., 2.)), lead = mix(.35, 1., clamp((10. - vlWorldPos.z) / 22., 0., 1.));
    outgoingLight += uGpThread * gpDay * gpSeam * lead * (.8 + .9 * pulse); }
  #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'court-ground-' + MAXF + JSON.stringify([S.focus, S.shade.bough, S.shade.high, S.holds.wallX, S.holds.wallTop, S.sweep.cover, S.area, K.day, S.shade.falls.length > 0]);   // (task GP1)
  const mesh = new T.Mesh(new T.PlaneGeometry(W, D).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, S.y, (z0 + z1) / 2), m);
  mesh.name = 'court-ground-paint'; mesh.receiveShadow = true; mesh.castShadow = false; group.add(mesh);
  mesh.userData.oaPave = [S.y, S.y, Math.round(W * D)];   // (task GP1, GP1-R1: the film finds the paving by this mark, for the plates that rise as he lands)
  let heard = false;   // (after a lost context the maps are blank: painted again at the next picture)
  mesh.onBeforeRender = r => { if (!heard) { heard = true; r.domElement.addEventListener('webglcontextrestored', () => { painted = false; }); } if (!painted) paint(r); };

  // ── the fallen leaves ──
  const r = rand(907), L = S.leaves, share = tier === 'low' ? .6 : 1, at: { x: number; y: number; z: number; yaw: number; tip: number; s: number; vx: number; vy: number; vz: number; w: number; up: boolean }[] = [];
  const [cl, clr] = L.clear, inWater = (x: number, z: number) => cl.some(([ax, az], i) => { if (!i) return false; const [bx, bz] = cl[i - 1], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < clr; });
  const inBed = (x: number, z: number) => L.off.some(b => x > b.x[0] - .08 && x < b.x[1] + .08 && z > b.z[0] - .08 && z < b.z[1] + .08);   // (task GP1, GP1-R5)
  const dryGround = (x: number, z: number) => !inWater(x, z) && !inBed(x, z) && x > x0 + .4 && x < x1 - .4 && z > z0 + .4 && z < z1 - .4;
  for (const [cx, cz, cr, k] of L.drifts) for (let i = 0; i < Math.round(k * share); i++) { const a = r() * 6.28, d = Math.pow(r(), .75) * cr, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (!dryGround(x, z)) continue;
    at.push({ x, y: S.y + .009 + r() * .006, z, yaw: r() * 6.28, tip: (r() - .5) * .16, s: (L.size[0] + r() * (L.size[1] - L.size[0])), vx: 0, vy: 0, vz: 0, w: 0, up: false }); }
  const leafM = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); leafM.name = 'court-ground-leaf';
  const leaves = new T.InstancedMesh(fallenLeaf(), leafM, at.length); leaves.name = 'court-ground-leaves'; leaves.castShadow = false; leaves.receiveShadow = true; leaves.frustumCulled = false; group.add(leaves);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), p = new T.Vector3(), sc = new T.Vector3(), tint = new T.Color();
  const put = (i: number) => { const l = at[i]; eu.set(l.tip, l.yaw, l.up ? l.tip * 3 : 0, 'YXZ'); leaves.setMatrixAt(i, m4.compose(p.set(l.x, l.y, l.z), q.setFromEuler(eu), sc.setScalar(l.s))); };
  at.forEach((_, i) => { put(i); leaves.setColorAt(i, tint.set(L.colors[Math.floor(r() * L.colors.length)]).multiplyScalar(.85 + r() * .3)); });

  let flying = 0, last: { x: number; z: number } | null = null;   // (task GP1, GP1-R4)
  return { group, mesh, paint,
    color(name) { const h = hues(name); (U.uGpS0.value as T.Color).set(h.deep); (U.uGpS1.value as T.Color).set(h.body); (U.uGpS2.value as T.Color).set(h.lit); },
    tick(t, dt, who) { U.uGpT.value = t; if (dt <= 0) return;
      // (task GP1, GP1-R4) his speed from where he was; a jump of place (the first tick, a new start) is no run, nor does he stir leaves from the air
      const step = who && last ? Math.hypot(who.x - last.x, who.z - last.z) : 0, sp = !who || (who.y ?? S.y) > S.y + .5 ? 0 : who.speed ?? (step > 1.2 ? 0 : Math.min(9, step / dt)), run = sp > L.stir.from; last = who ? { x: who.x, z: who.z } : null;
      if (!run && !flying) return; flying = 0; const h = Math.min(dt, .05); let moved = false;
      at.forEach((l, i) => {
        if (run && !l.up) { const dx = l.x - who!.x, dz = l.z - who!.z, d = Math.hypot(dx, dz); if (d < L.stir.r) { const k = (1 - d / L.stir.r) * Math.min(1.6, sp / 3), o = 1 / Math.max(.15, d); l.up = true; l.vx = dx * o * k * .9; l.vz = dz * o * k * .9; l.vy = .7 + k * 1.1; l.w = (i % 2 ? 1 : -1) * (3 + k * 5); } }
        if (!l.up) return; flying++; moved = true; l.vy -= 2.6 * h; l.vy *= 1 - 1.4 * h; l.vx *= 1 - 1.8 * h; l.vz *= 1 - 1.8 * h;   // light: it hangs, then slips down sideways
        const nx = l.x + (l.vx + Math.sin(t * 5 + i) * .12) * h, nz = l.z + (l.vz + Math.cos(t * 4 + i) * .12) * h; if (dryGround(nx, nz)) { l.x = nx; l.z = nz; } else { l.vx *= -.3; l.vz *= -.3; }   // (task GP1, GP1-R5: it never goes over water or a bed, so it cannot land there)
        l.y += l.vy * h; l.yaw += l.w * h; l.w *= 1 - h; l.tip = Math.sin(t * 6 + i) * .35;
        const floor = S.y + .009 + (i % 7) * .001; if (l.y <= floor && l.vy < 0) { l.y = floor; l.up = false; l.tip = Math.sin(i * 3.1) * .08; } put(i); });
      if (moved) leaves.instanceMatrix.needsUpdate = true; },
    cover(root, lo = .1, hi = .14) { let k = 0; const b = new T.Box3(); root?.traverse(o => { const me = o as T.Mesh; if (!me.isMesh || me === mesh || !me.visible || me.userData.gpCovered) return; const mk = me.userData.oaPave as number[] | false | undefined; if (!mk || mk[0] < lo - .001 || mk[1] > hi) return;
      b.setFromObject(me); if (b.min.x < x0 - .3 || b.max.x > x1 + .3 || b.min.z < z0 - .5 || b.max.z > z1 + .5) return; me.userData.gpCovered = 1; me.visible = false; k++; }); return k; },
    facts: { draws: 2, triangles: 2 + at.length * (leaves.geometry.index!.count / 3), mapBytes: Math.round(Wd * H * 4 * 2 * 4 / 3) } };
}
