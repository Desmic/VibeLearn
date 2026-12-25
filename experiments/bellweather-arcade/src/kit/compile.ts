import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// A thing compiling into being (task W, the year-4000 town: speech compiles into matter). Driven by one value k, 0 … 1:
//   trace    (k 0 … .45)  a lattice of hard light (the thing's own edges and vertices) sweeps up its shape from the foot
//   fill     (k .22 … .7) its surfaces come in behind a bright front, all hard light (scan-lined, the lattice's colour)
//   resolve  (k .6 … 1)   the hard light gives way to the thing's own materials; the lattice fades
// and for a moment (k .08 … .7) the word's glyphs run along the lattice's edges. At k = 1 every material is the
// thing's own again and the lattice is gone: a compiled thing costs nothing after.
// Any object: its meshes' materials (Lambert, Standard, Phong, Basic, Toon…) are wrapped for the compile (a clone with
// a fragment step: the sweep, the hard light, the resolve; their own shader hooks still run); meshes drawn with their
// own shaders (holograms, sprites) wait hidden until the resolve. `compileWrap` is the wrapper alone, for a mesh a game
// drives itself (a bridge laid plank by plank, a craft assembling). Game-agnostic: colours, timing and the lattice's
// size (per quality tier) are the caller's.

export interface CompileLook {
  /** the hard light's colour */
  color: string;
  /** seconds from k 0 to 1 */
  secs: number;
  /** how many lattice edges and points at most (a lower tier draws fewer: the same look, cheaper) */
  edges: number; points: number;
  /** glyph runners (each carries the whole word along the edges); 0: none */
  runners: number;
  /** the hard light's brightness (scene light: over the glow threshold it bleeds on High), the front's */
  hard?: number; front?: number;
}

/** what the compile shares across one object's materials */
export interface CompileUniforms { uCmpK: { value: number }; uCmpY: { value: T.Vector2 }; uCmpCol: { value: T.Color }; uCmpT: { value: number }; uCmpRoot: { value: T.Matrix4 }; uCmpHard: { value: T.Vector2 }; uCmpStill: { value: number } }   // (task MI1)
export const compileUniforms = (color: string, hard = 1.35, front = 2.4): CompileUniforms => ({ uCmpK: { value: 0 }, uCmpY: { value: new T.Vector2(0, 1) }, uCmpCol: { value: new T.Color(color) }, uCmpT: { value: 0 }, uCmpRoot: { value: new T.Matrix4() }, uCmpHard: { value: new T.Vector2(hard, front) }, uCmpStill: { value: 0 } });   // (`uCmpStill`: task MI1)

const VERT_HEAD = 'uniform mat4 uCmpRoot; varying vec3 vCmp;\n';
const VERT_BODY = `
{ vec4 cw = vec4(transformed, 1.);
#ifdef USE_INSTANCING
  cw = instanceMatrix * cw;
#endif
  vCmp = (uCmpRoot * modelMatrix * cw).xyz; }`;
const FRAG_HEAD = 'uniform float uCmpK, uCmpT, uCmpStill; uniform vec2 uCmpY, uCmpHard; uniform vec3 uCmpCol; varying vec3 vCmp;\n';   // (task MI1)
const FRAG_BODY = `
{ float yN = clamp((vCmp.y - uCmpY.x) / max(1e-3, uCmpY.y - uCmpY.x), 0., 1.);
  float fill = smoothstep(.22, .7, uCmpK) * 1.1 - .05;
  if (yN > fill) discard;
  float res = smoothstep(.6, 1., uCmpK);
  float scan = .8 + .2 * step(.5, fract(vCmp.y * 24. - uCmpT * 2.5));
  float band = (1. - smoothstep(0., .035, fill - yN)) * (1. - res);
  gl_FragColor.rgb = mix(mix(uCmpCol * uCmpHard.x * scan, uCmpCol * (.3 + 1.1 * dot(gl_FragColor.rgb, vec3(.3, .59, .11))), uCmpStill), gl_FragColor.rgb, res * (1. - uCmpStill)) + uCmpCol * band * uCmpHard.y; }`;   // (task MI1)

/** a copy of `m` that compiles (the sweep, hard light, resolve) under `u`; its own shader hooks run first */
export function compileWrap(m: T.Material, u: CompileUniforms): T.Material {
  const c = m.clone(), own = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile ? m.onBeforeCompile : null, key = m.customProgramCacheKey();
  c.onBeforeCompile = (sh, r) => {
    own?.call(c, sh, r);
    Object.assign(sh.uniforms, u);
    sh.vertexShader = VERT_HEAD + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + VERT_BODY);
    const at = sh.fragmentShader.includes('#include <opaque_fragment>') ? '#include <opaque_fragment>' : '#include <output_fragment>';
    sh.fragmentShader = FRAG_HEAD + sh.fragmentShader.replace(at, at + FRAG_BODY);
  };
  c.customProgramCacheKey = () => key + '|vl-compile';
  return c;
}
const wrappable = (m: T.Material) => !(m as T.ShaderMaterial).isShaderMaterial && !(m as T.SpriteMaterial).isSpriteMaterial && !(m as T.PointsMaterial).isPointsMaterial && !(m as T.LineBasicMaterial).isLineBasicMaterial;

const LATTICE_VERT = /* glsl */`
  uniform float uK, uScale, uSize, uMinPx; uniform vec2 uY; uniform vec3 uDir; varying float vA, vHead;   // (task MW1) uDir
  void main() {
    float yN = clamp((dot(position, uDir) - uY.x) / max(1e-3, uY.y - uY.x), 0., 1.), front = smoothstep(0., .45, uK) * 1.1 - .05;
    vHead = 1. - smoothstep(0., .14, front - yN);
    vA = step(yN, front) * (1. - smoothstep(.55, .92, uK));
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_PointSize = clamp(max(uSize * (1. + 1.6 * vHead) * uScale / max(-mv.z, .05), uMinPx * (1. + vHead)), 1.5, 14.);   // (a floor in pixels: the trace reads on a far kite)
    gl_Position = projectionMatrix * mv;
  }`;
const LATTICE_FRAG = /* glsl */`
  uniform vec3 uCol; uniform float uLine, uGain, uHead; varying float vA, vHead;   // (task MI1)
  void main() {
    float a = vA;
    if (uLine < .5) { float d = length(gl_PointCoord - .5); a *= smoothstep(.5, .1, d); }
    if (a < .01) discard;
    gl_FragColor = vec4(uCol * (uGain + uHead * vHead) * a, a);   // (task MI1)
  }`;
const GLYPH_VERT = /* glsl */`
  uniform float uScale, uMinPx; attribute float aCell, aSize; varying float vCell, vA;
  void main() { vCell = aCell; vA = step(0., aSize); vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = clamp(max(abs(aSize) * uScale / max(-mv.z, .05), uMinPx), 0., 64.); gl_Position = projectionMatrix * mv; }`;
const GLYPH_FRAG = /* glsl */`
  uniform sampler2D uMap; uniform vec3 uCol; uniform float uCells, uA; varying float vCell, vA;
  void main() { vec2 pc = gl_PointCoord; float a = texture2D(uMap, vec2((vCell + pc.x) / uCells, 1. - pc.y)).a * uA * vA; if (a < .02) discard; gl_FragColor = vec4(uCol * 2.4 * a, a); }`;

const atlases = new Map<string, { tex: T.CanvasTexture; cells: number; of: Map<string, number> }>();
function glyphAtlas(word: string) {
  const letters = [...new Set([...word.toUpperCase()].filter(c => c.trim()))];
  const key = letters.join(''); let a = atlases.get(key); if (a) return a;
  const S = 64, cv = document.createElement('canvas'); cv.width = S * Math.max(1, letters.length); cv.height = S; const g = cv.getContext('2d')!;
  g.font = '700 50px Consolas, DejaVu Sans Mono, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  g.shadowColor = '#fff'; g.shadowBlur = 6;
  letters.forEach((c, i) => g.fillText(c, i * S + S / 2, S / 2 + 2));
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  a = { tex, cells: Math.max(1, letters.length), of: new Map(letters.map((c, i) => [c, i])) }; atlases.set(key, a); return a;
}

interface Part { mesh: T.Mesh; slots: Int32Array; local: Float32Array; adj: number[][] }

/** the compile's four stages as they begin (k), in order (task P1-M: a note each): lattice, fill, glyphs at their
 *  fullest, resolve */
export const COMPILE_STAGES = [{ name: 'lattice', k: 0 }, { name: 'fill', k: .22 }, { name: 'glyphs', k: .42 }, { name: 'resolve', k: .62 }];
/** compile `obj` into being (it should already be where it stands): returns its live controller; tick it each frame.
 *  `onStage`: each of COMPILE_STAGES as it begins (in order, each once, even when the compile is finished at once) */
export function compileObject(obj: T.Object3D, look: CompileLook, o: { word?: string; onDone?: () => void; onStage?: (i: number, name: string) => void;
  /** (task MW1) false: the lattice and the word's glyphs alone, the thing's own paint does the rest (kit/made-look.ts); the lattice sweeps this way (a unit axis of `obj`, up when left out); seconds, in place of the look's */ paint?: boolean; along?: T.Vector3; secs?: number } = {}) {
  const u = compileUniforms(look.color, look.hard, look.front);
  obj.updateMatrixWorld(true);
  // the materials, wrapped; meshes with their own shaders wait hidden
  const swaps: { mesh: T.Mesh; orig: T.Material | T.Material[]; mine: T.Material | T.Material[] }[] = [], hidden: T.Object3D[] = [];
  const meshes: T.Mesh[] = [];
  obj.traverse(x => {
    const m = x as T.Mesh; if (!m.isMesh || !m.visible) return; meshes.push(m);
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    if (!mats.every(wrappable)) { m.visible = false; hidden.push(m); return; }
    if (o.paint === false) return;   // (task MW1)
    const mine = mats.map(mt => compileWrap(mt, u)); swaps.push({ mesh: m, orig: m.material, mine: Array.isArray(m.material) ? mine : mine[0] }); m.material = Array.isArray(m.material) ? mine : mine[0];
  });
  // the lattice: each mesh's unique vertices and edges (its own triangles' edges), thinned to the budget
  const parts: Part[] = []; let nv = 0, ne = 0;
  const raw = meshes.map(m => {
    const src = m.geometry; if (!src?.attributes?.position) return null;
    const g0 = new T.BufferGeometry(); g0.setAttribute('position', src.attributes.position); if (src.index) g0.setIndex(src.index);
    const g = mergeVertices(g0.index ? g0.toNonIndexed() : g0, 1e-4), idx = g.index!, edges = new Set<number>(), N = g.attributes.position.count;
    for (let i = 0; i + 2 < idx.count; i += 3) { const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2); for (const [p, q] of [[a, b], [b, c], [c, a]]) edges.add(Math.min(p, q) * N + Math.max(p, q)); }
    return { m, g, N, edges: [...edges] };
  }).filter((r): r is NonNullable<typeof r> => !!r);
  const totalE = raw.reduce((n, r) => n + r.edges.length, 0), keepE = Math.min(1, look.edges / Math.max(1, totalE));
  const totalV = raw.reduce((n, r) => n + r.N, 0), keepV = Math.min(1, look.points / Math.max(1, totalV));
  const lineIdx: number[] = [], pointIdx: number[] = [];
  for (const r of raw) {
    const slotOf = new Int32Array(r.N).fill(-1), slots: number[] = [], local: number[] = [], P = r.g.attributes.position;
    const slot = (v: number) => { if (slotOf[v] < 0) { slotOf[v] = nv++; slots.push(v); local.push(P.getX(v), P.getY(v), P.getZ(v)); } return slotOf[v]; };
    let acc = 0; const adjM = new Map<number, number[]>();
    for (const e of r.edges) { acc += keepE; if (acc < 1) continue; acc -= 1; const a = slot(Math.floor(e / r.N)), b = slot(e % r.N); lineIdx.push(a, b); ne++; (adjM.get(a) ?? adjM.set(a, []).get(a)!).push(b); (adjM.get(b) ?? adjM.set(b, []).get(b)!).push(a); }
    let accV = 0; const first = nv - slots.length; for (let i = 0; i < slots.length; i++) { accV += keepV; if (accV >= 1) { accV -= 1; pointIdx.push(first + i); } }
    const adj: number[][] = []; for (let i = 0; i < slots.length; i++) adj.push(adjM.get(first + i) ?? []);
    parts.push({ mesh: r.m, slots: Int32Array.from(slots), local: Float32Array.from(local), adj });
    r.g.dispose();
  }
  const pos = new T.BufferAttribute(new Float32Array(Math.max(1, nv) * 3), 3); pos.setUsage(T.DynamicDrawUsage);
  const LU = { uK: u.uCmpK, uY: u.uCmpY, uCol: u.uCmpCol, uScale: { value: 400 }, uSize: { value: .022 }, uLine: { value: 1 }, uGain: { value: 1.5 }, uHead: { value: 2.2 }, uMinPx: { value: 3 }, uDir: { value: o.along ?? new T.Vector3(0, 1, 0) } /* (task MW1) */ };   // (task MI1)
  const lineGeo = new T.BufferGeometry(); lineGeo.setAttribute('position', pos); lineGeo.setIndex(lineIdx);
  const lineMat = new T.ShaderMaterial({ uniforms: LU, vertexShader: LATTICE_VERT, fragmentShader: LATTICE_FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const lines = new T.LineSegments(lineGeo, lineMat); lines.frustumCulled = false; lines.renderOrder = 20; lines.name = 'compile-lattice';
  const pointGeo = new T.BufferGeometry(); pointGeo.setAttribute('position', pos); pointGeo.setIndex(pointIdx);
  const pointMat = new T.ShaderMaterial({ uniforms: { ...LU, uLine: { value: 0 }, uGain: { value: 2.2 }, uMinPx: { value: 3 } }, vertexShader: LATTICE_VERT, fragmentShader: LATTICE_FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const points = new T.Points(pointGeo, pointMat); points.frustumCulled = false; points.renderOrder = 20; points.name = 'compile-points';
  obj.add(lines, points);
  // the word's glyphs: runners walking the lattice's edges, each trailing the word's letters
  const word = (o.word ?? '').toUpperCase().replace(/\s+/g, ''), letters = [...word];
  const atlas = word && look.runners > 0 ? glyphAtlas(word) : null, nr = atlas ? look.runners : 0, ng = nr * letters.length;
  let glyphs: T.Points | null = null; const gpos = new Float32Array(Math.max(1, ng) * 3), gsize = new Float32Array(Math.max(1, ng));
  const GU = { uMap: { value: atlas?.tex ?? null }, uCol: u.uCmpCol, uCells: { value: atlas?.cells ?? 1 }, uA: { value: 0 }, uScale: LU.uScale, uMinPx: { value: 14 } };
  if (atlas) {
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(gpos, 3).setUsage(T.DynamicDrawUsage)); gg.setAttribute('aSize', new T.BufferAttribute(gsize, 1).setUsage(T.DynamicDrawUsage));
    gg.setAttribute('aCell', new T.BufferAttribute(Float32Array.from({ length: ng }, (_, i) => atlas.of.get(letters[i % letters.length]) ?? 0), 1));
    glyphs = new T.Points(gg, new T.ShaderMaterial({ uniforms: GU, vertexShader: GLYPH_VERT, fragmentShader: GLYPH_FRAG, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false }));
    glyphs.frustumCulled = false; glyphs.renderOrder = 31; glyphs.name = 'compile-glyphs'; obj.add(glyphs);
  }
  // runners: on part p, from slot a to b (global slots), u along it; their trail of recent places
  let seed = 9173; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const live = parts.filter(p => p.adj.some(a => a.length));
  const runners = Array.from({ length: nr }, (_, i) => {
    const p = live.length ? live[Math.floor(rnd() * live.length)] : null, first = p ? nvOf(p) : 0;
    const starts = p ? p.adj.map((a, j) => a.length ? j : -1).filter(j => j >= 0) : [0];
    const a = first + (starts[Math.floor(rnd() * starts.length)] ?? 0);
    return { p, a, b: p ? (p.adj[a - first][0] ?? a) : a, u: 0, trail: [] as T.Vector3[], i };
  });
  function nvOf(p: Part) { let n = 0; for (const q of parts) { if (q === p) return n; n += q.slots.length; } return n; }
  const firstOf = new Map(parts.map(p => [p, nvOf(p)]));
  const inv = new T.Matrix4(), mm = new T.Matrix4(), v = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3();
  let k = 0, t = 0, done = false, span = 1, stage = 0, held = false;   // (`held`: task MI1)
  const arr = pos.array as Float32Array;
  const place = () => {
    obj.updateMatrixWorld(true); inv.copy(obj.matrixWorld).invert(); u.uCmpRoot.value.copy(inv);
    let i = 0, y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const p of parts) {
      mm.multiplyMatrices(inv, p.mesh.matrixWorld);
      for (let j = 0; j < p.slots.length; j++, i++) { v.fromArray(p.local, j * 3).applyMatrix4(mm); v.toArray(arr, i * 3); const h = o.along ? v.dot(o.along) : v.y; /* (task MW1) */ if (h < y0) y0 = h; if (h > y1) y1 = h; if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; }
    }
    if (i) { u.uCmpY.value.set(y0, y1); span = Math.max(.05, y1 - y0, x1 - x0); }
    pos.needsUpdate = true;
  };
  const S = (s: number) => A.fromArray(arr, s * 3);
  const stepRunners = (dt: number) => {
    if (!glyphs) return;
    const size = T.MathUtils.clamp(span * .085, .045, .16), gap = size * .95, speed = size * 9;
    for (const r of runners) {
      if (!r.p) continue; const first = firstOf.get(r.p)!;
      let go = speed * dt;
      for (let n = 0; n < 64 && go > 0; n++) {
        const len = Math.max(1e-4, S(r.a).distanceTo(B.fromArray(arr, r.b * 3))), left = (1 - r.u) * len;
        if (go < left) { r.u += go / len; go = 0; break; }
        go -= left; const nexts = r.p.adj[r.b - first], back = r.a; r.a = r.b; r.u = 0;
        const opts = nexts.filter(x => x !== back); r.b = (opts.length ? opts : nexts)[Math.floor(rnd() * Math.max(1, (opts.length ? opts : nexts).length))] ?? r.a;
      }
      const here = S(r.a).lerp(B.fromArray(arr, r.b * 3), r.u).clone();
      if (!r.trail.length || r.trail[0].distanceTo(here) > gap * .25) r.trail.unshift(here); if (r.trail.length > 160) r.trail.length = 160;
      // the letters, last first, along the trail behind the runner
      for (let L = 0; L < letters.length; L++) {
        const gi = r.i * letters.length + (letters.length - 1 - L), want = L * gap; let d = 0, at: T.Vector3 | null = null;
        for (let q = 1; q < r.trail.length; q++) { const s = r.trail[q - 1].distanceTo(r.trail[q]); if (d + s >= want) { at = v.copy(r.trail[q - 1]).lerp(r.trail[q], (want - d) / Math.max(1e-5, s)); break; } d += s; }
        if (L === 0) at = r.trail[0];
        if (at) { at.toArray(gpos, gi * 3); gsize[gi] = size; } else gsize[gi] = -1;
      }
    }
    glyphs.geometry.attributes.position.needsUpdate = true; glyphs.geometry.attributes.aSize.needsUpdate = true;
  };
  const finish = () => {
    if (done) return; done = true;
    for (const s of swaps) { s.mesh.material = s.orig; for (const m of Array.isArray(s.mine) ? s.mine : [s.mine]) m.dispose(); }
    for (const h of hidden) h.visible = true;
    obj.remove(lines, points); lineGeo.dispose(); pointGeo.dispose(); lineMat.dispose(); pointMat.dispose();
    if (glyphs) { obj.remove(glyphs); glyphs.geometry.dispose(); (glyphs.material as T.Material).dispose(); }
    o.onDone?.();
  };
  place();
  return {
    get k() { return k; }, get done() { return done; },
    /** the compile at k (0 … 1); 1 finishes it */
    set(next: number) { k = Math.min(1, Math.max(0, next)); u.uCmpK.value = k; while (stage < COMPILE_STAGES.length && k >= COMPILE_STAGES[stage].k) { o.onStage?.(stage, COMPILE_STAGES[stage].name); stage++; } if (k >= .62) for (const h of hidden) h.visible = true; if (k >= 1) finish(); },
    /** step by dt seconds (its own clock: look.secs to finish); `heightPx`, `fovDeg`: the view, so points keep their size */
    tick(dt: number, heightPx = 720, fovDeg = 50) {
      if (done) return false; if (held) { place(); return true; }   // (task MI1)
      t += dt; u.uCmpT.value = t; LU.uScale.value = heightPx / (2 * Math.tan(fovDeg * Math.PI / 360));
      // floors in pixels (main's RTX review: a far kite's lattice and glyphs vanished at 844x390): points ~.6% of the frame's
      // height, glyphs ~2.6% (10 CSS px at 390 tall)
      LU.uMinPx.value = heightPx * .006; (pointMat.uniforms.uMinPx as { value: number }).value = heightPx * .007; GU.uMinPx.value = heightPx * .026;
      // keep the copies' live values (a thing's own moment changes its materials as it compiles: a dome's flash)
      for (const s of swaps) { const o2 = Array.isArray(s.orig) ? s.orig : [s.orig], m2 = Array.isArray(s.mine) ? s.mine : [s.mine]; for (let i = 0; i < o2.length; i++) { const a = o2[i] as T.MeshLambertMaterial, b = m2[i] as T.MeshLambertMaterial; b.opacity = a.opacity; if (a.color) b.color.copy(a.color); if (a.emissive) { b.emissive.copy(a.emissive); b.emissiveIntensity = a.emissiveIntensity; } } }
      place(); stepRunners(dt);
      GU.uA.value = T.MathUtils.smoothstep(k, .06, .16) * (1 - T.MathUtils.smoothstep(k, .55, .72));
      this.set(k + dt / Math.max(.05, o.secs ?? look.secs));   // (task MW1) secs
      return !done;
    },
    /** (task MI1) stop half made, for good: held at `at` in one colour, its letters gone; what is filled in stands, the rest is lattice */
    hold(at: number, color: string) { if (done) return; this.set(Math.max(k, at)); held = true; GU.uA.value = 0; u.uCmpCol.value.set(color); u.uCmpHard.value.y = 0; u.uCmpStill.value = 1; LU.uHead.value = 0; LU.uGain.value = .8; points.visible = false; /* (its points ran together into beads in a small picture) */ lineMat.blending = T.NormalBlending; lineMat.needsUpdate = true; },   // (task MI1)
    /** stop now, as compiled */
    finish() { this.set(1); },
  };
}
export type Compiling = ReturnType<typeof compileObject>;

/** tiny copies of the compile's programs, out of sight, so a scene compiled up front has them ready (a first say would
 *  otherwise stall on a program link the moment its thing appears) */
export function compileWarmers(look: CompileLook) {
  const g = new T.Group(); g.name = 'compile-warm'; g.position.set(0, -5000, 0);
  const u = compileUniforms(look.color);
  const kinds: T.Material[] = [new T.MeshLambertMaterial(), new T.MeshLambertMaterial({ vertexColors: true }), new T.MeshLambertMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide }), new T.MeshLambertMaterial({ side: T.DoubleSide })];
  const geo = new T.BoxGeometry(.01, .01, .01); const col = new Float32Array(geo.attributes.position.count * 3).fill(1); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  for (const m of kinds) { const mesh = new T.Mesh(geo, compileWrap(m, u)); g.add(mesh); }
  return g;
}
