import * as T from 'three';
import type { PartSpec } from './made-things';

// (task JN1) A look written as parts (made-things.ts), drawn as a few meshes. A thing of ninety parts was ninety draws; here its
// parts are gathered into at most four (what is lit by the scene, what glows, and the see-through ones of each), with every
// part's own colour and see-throughness in its corners. A part may name a limb: the limb is an object of that name standing at
// its pivot, so it can be moved. Game-agnostic.
//   mergeParts(parts, { colour, pivots, small })   the look, foot at 0
//   copiesOf(look, places)                         many of it as one, each at its own place
//   freshen(look)                                  a copy with materials of its own (the shapes are shared)
//   pointsOn(object, n)                            n points spread over an object's surface
export type LimbPart = PartSpec & { g?: string; /** turned as it stands, about y through `about` (rad) */ ry?: number; about?: [number, number, number] };
export interface MergeOpts { colour?: string | null; /** where each limb turns */ pivots?: Record<string, [number, number, number]>; /** seen small and many times: fewer corners */ small?: boolean }

const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), ONE = new T.Vector3(1, 1, 1), C = new T.Color();
function shape(p: PartSpec, small: boolean): T.BufferGeometry {
  const d = p.d, few = (r: number) => small || r < .05 ? 0 : r < .16 ? 1 : r < .6 ? 2 : 3;
  switch (p.s) {
    case 'box': return new T.BoxGeometry(d[0], d[1], d[2]);
    case 'cyl': { const r = Math.max(d[0], d[1]), n = d[3] ?? 14; return new T.CylinderGeometry(d[0], d[1], d[2], small ? Math.min(n, 7) : r < .03 ? 5 : n, 1, r < .02); }
    case 'ball': { const k = few(d[0]), g = new T.SphereGeometry(d[0], [7, 11, 18, 26][k], [5, 8, 12, 16][k]); if (d[1]) g.scale(1, d[1], 1); return g; }
    case 'cone': return new T.ConeGeometry(d[0], d[1], small ? Math.min(d[2] ?? 14, 6) : d[2] ?? 14);
    case 'torus': return new T.TorusGeometry(d[0], d[1], small ? 4 : d[1] < .02 ? 5 : 8, small ? 12 : 36, (d[2] ?? 1) * Math.PI * 2);
  }
}
interface Pile { pos: number[]; nor: number[]; col: number[] }
const KINDS = ['solid', 'glow', 'clear', 'clear-glow'] as const;
/** the four materials (one set a thing: what makes, whitens or thins it must not touch another) */
export function partMaterial(kind: string): T.Material {
  const clear = kind.startsWith('clear'), glow = kind.endsWith('glow'), base = { vertexColors: true, transparent: clear, depthWrite: !clear, side: clear ? T.DoubleSide : T.FrontSide };
  const m = glow ? new T.MeshBasicMaterial({ ...base, color: new T.Color(1.12, 1.12, 1.12), toneMapped: false }) : new T.MeshLambertMaterial(base);
  m.userData.lit = glow; m.name = 'parts-' + kind; return m;
}
const R = new T.Matrix4(), UP = new T.Vector3(0, 1, 0);
function pour(pile: Pile, p: LimbPart, small: boolean, colour: string | null | undefined, off: [number, number, number]) {
  let g = shape(p, small); if (g.index) { const h = g.toNonIndexed(); g.dispose(); g = h; } if (p.flat) g.computeVertexNormals();
  C.set(p.main && colour ? colour : p.c); const op = p.op ?? 1, a = g.attributes.position, n = g.attributes.normal, s = p.step ?? [0, 0, 0];
  Q.setFromEuler(E.set(p.rot?.[0] ?? 0, p.rot?.[1] ?? 0, p.rot?.[2] ?? 0));
  const b = p.about ?? [0, 0, 0]; if (p.ry) R.makeTranslation(b[0] - off[0], b[1] - off[1], b[2] - off[2]).multiply(new T.Matrix4().makeRotationY(p.ry)).multiply(new T.Matrix4().makeTranslation(off[0] - b[0], off[1] - b[1], off[2] - b[2]));
  for (let k = 0; k < (p.n ?? 1); k++) {
    M.compose(V.set((p.at?.[0] ?? 0) + s[0] * k - off[0], (p.at?.[1] ?? 0) + s[1] * k - off[1], (p.at?.[2] ?? 0) + s[2] * k - off[2]), Q, ONE); if (p.ry) M.premultiply(R);
    for (let i = 0; i < a.count; i++) { V.fromBufferAttribute(a, i).applyMatrix4(M); pile.pos.push(V.x, V.y, V.z); V.fromBufferAttribute(n, i).applyQuaternion(Q); if (p.ry) V.applyAxisAngle(UP, p.ry); pile.nor.push(V.x, V.y, V.z); pile.col.push(C.r, C.g, C.b, op); }
  }
  g.dispose();
}
export function mergeParts(parts: LimbPart[], o: MergeOpts = {}): T.Group {
  const out = new T.Group(), limbs = new Map<string, Map<string, Pile>>();
  for (const p of parts) {
    const limb = p.g ?? '', kind = KINDS[((p.op ?? 1) < 1 ? 2 : 0) + (p.lit ? 1 : 0)]; let L = limbs.get(limb); if (!L) limbs.set(limb, L = new Map());
    let pile = L.get(kind); if (!pile) L.set(kind, pile = { pos: [], nor: [], col: [] }); pour(pile, p, !!o.small, o.colour, limb ? o.pivots?.[limb] ?? [0, 0, 0] : [0, 0, 0]);
  }
  for (const [name, L] of limbs) {
    const to = name ? new T.Group() : out; if (name) { to.name = name; to.position.fromArray(o.pivots?.[name] ?? [0, 0, 0]); out.add(to); }
    for (const [kind, pile] of L) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pile.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pile.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(pile.col, 4));
      const m = new T.Mesh(g, partMaterial(kind)); m.castShadow = kind === 'solid'; m.receiveShadow = false; if (kind.startsWith('clear')) m.renderOrder = 2; to.add(m); }
  }
  return out;
}
/** the same shapes with materials of its own */
export function freshen(look: T.Object3D): T.Object3D { const c = look.clone(true); c.traverse(x => { const m = x as T.Mesh; if (m.isMesh) m.material = (m.material as T.Material).clone(); }); return c; }
/** many of one look, as one object of as few meshes as the look has */
export function copiesOf(look: T.Object3D, places: T.Matrix4[]): T.Group {
  const out = new T.Group(); look.updateMatrixWorld(true); const inv = look.matrixWorld.clone().invert();
  look.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; const a = me.geometry.attributes.position, n = me.geometry.attributes.normal, c = me.geometry.attributes.color, own = inv.clone().multiply(me.matrixWorld), N = a.count, k = c?.itemSize ?? 0;
    const pos = new Float32Array(N * 3 * places.length), nor = new Float32Array(N * 3 * places.length), col = k ? new Float32Array(N * k * places.length) : null, nm = new T.Matrix3();
    places.forEach((P, j) => { M.multiplyMatrices(P, own); nm.getNormalMatrix(M); for (let i = 0; i < N; i++) { V.fromBufferAttribute(a, i).applyMatrix4(M).toArray(pos, (j * N + i) * 3); V.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(nor, (j * N + i) * 3); if (col) for (let q = 0; q < k; q++) col[(j * N + i) * k + q] = c.array[i * k + q]; } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (col) g.setAttribute('color', new T.BufferAttribute(col, k));
    const m = new T.Mesh(g, (me.material as T.Material).clone()); m.castShadow = me.castShadow; m.renderOrder = me.renderOrder; out.add(m); });
  return out;
}
/** n points spread over what is seen of an object, in its own parent's space: many tossed on by area, and those kept that lie furthest apart */
export function pointsOn(obj: T.Object3D, n: number): [number, number, number][] {
  obj.updateMatrixWorld(true); const inv = obj.parent ? obj.parent.matrixWorld.clone().invert() : new T.Matrix4(), tris: number[] = [], sum: number[] = []; let area = 0; const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), ab = new T.Vector3(), ac = new T.Vector3();
  obj.traverse(x => { const me = x as T.Mesh; if (!me.isMesh || !me.visible) return; const P = me.geometry.attributes.position, I = me.geometry.index, N = I ? I.count : P.count, W = inv.clone().multiply(me.matrixWorld), step = Math.max(1, Math.floor(N / 3 / 4000));
    for (let i = 0; i + 2 < N; i += 3 * step) { const at = (k: number, v: T.Vector3) => v.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(W); at(0, a); at(1, b); at(2, c); const S = ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() * step; if (!(S > 0)) continue; area += S; sum.push(area); tris.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); } });
  if (!sum.length) return []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pts: T.Vector3[] = [];
  for (let k = 0; k < n * 14; k++) { const w = rnd() * area; let lo = 0, hi = sum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < w) lo = m + 1; else hi = m; } let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const t = lo * 9;
    a.fromArray(tris, t); b.fromArray(tris, t + 3); c.fromArray(tris, t + 6); pts.push(new T.Vector3().copy(a).addScaledVector(ab.subVectors(b, a), u).addScaledVector(ac.subVectors(c, a), v)); }
  const far = pts.map(() => 1e9), out: [number, number, number][] = []; let at = 0; for (let k = 0; k < n; k++) { const p = pts[at]; out.push([p.x, p.y, p.z]); let best = -1; for (let i = 0; i < pts.length; i++) { far[i] = Math.min(far[i], pts[i].distanceToSquared(p)); if (far[i] > best) { best = far[i]; at = i; } } }
  return out;
}
/** an object as only its shape: near black, with a thin light where it turns away and along its edges */
export function shadowed(obj: T.Object3D, edge = '#8fa2ff') {
  const mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uEdge: { value: new T.Color(edge) } }, vertexShader: 'varying vec3 vN, vE; void main(){ vec4 e = modelViewMatrix * vec4(position, 1.); vE = -e.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * e; }',
    fragmentShader: 'uniform vec3 uEdge; varying vec3 vN, vE; void main(){ float r = pow(1. - abs(dot(normalize(vN), normalize(vE))), 3.5); gl_FragColor = vec4(vec3(.006, .005, .014) + uEdge * r * .9, 1.); }' });
  const lines: [T.Mesh, T.LineSegments][] = [], ink = new T.LineBasicMaterial({ color: edge, transparent: true, opacity: .85 });
  obj.traverse(x => { const m = x as T.Mesh; if (!m.isMesh) return; m.material = mat; const n = m.geometry.index?.count ?? m.geometry.attributes.position.count; if (n < 12000) lines.push([m, new T.LineSegments(new T.EdgesGeometry(m.geometry, 55), ink)]); });
  for (const [m, l] of lines) m.add(l); return obj;
}
/** let the light through an object: every material its own, this much of it left */
export function thinned(obj: T.Object3D, left: number) { obj.traverse(x => { const m = x as T.Mesh; if (!m.isMesh) return; const one = (q: T.Material) => { const c = q.clone(); c.transparent = true; c.opacity = q.opacity * left; c.depthWrite = false; c.side = T.DoubleSide; return c; }; m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material); m.renderOrder = Math.max(m.renderOrder, 3); }); return obj; }
