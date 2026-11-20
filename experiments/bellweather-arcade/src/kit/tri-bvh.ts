import * as T from 'three';

// The first hit of a ray on a mesh, through a bounding-volume tree of its triangles: the same answer as three's
// Mesh.raycast (same local-space ray, same triangle test, same culling by material side, same world distance), in
// microseconds instead of milliseconds. Task J: the follow camera's collision rays tested every triangle of the
// town's portal (28.6k, 6 rays a frame), 18 ms a frame on the software renderer and the reason the skiff court ran
// at 36 fps on an RTX laptop. The tree is built once per geometry (rebuilt if its positions, index, groups or draw
// range change) in the geometry's own space, so a solid that moves still answers right.

/** a tree over triangles: `tri` holds three vertex indices per triangle, `slot` the material slot (-1: one material) */
export interface TriTree { tri: Uint32Array; slot: Int32Array; order: Uint32Array; box: Float64Array; kids: Int32Array; first: Int32Array; count: Int32Array; nodes: number }

const LEAF = 8;
/** build the tree from vertex positions (x, y, z per vertex) and the triangles' vertex indices */
export function buildTriTree(pos: ArrayLike<number>, tri: Uint32Array, slot: Int32Array): TriTree {
  const n = tri.length / 3, cx = new Float64Array(n * 3), tb = new Float64Array(n * 6);
  for (let t = 0; t < n; t++) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let k = 0; k < 3; k++) { const v = tri[t * 3 + k] * 3, x = pos[v], y = pos[v + 1], z = pos[v + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    tb.set([x0, y0, z0, x1, y1, z1], t * 6); cx[t * 3] = (x0 + x1) / 2; cx[t * 3 + 1] = (y0 + y1) / 2; cx[t * 3 + 2] = (z0 + z1) / 2;
  }
  const order = new Uint32Array(n); for (let i = 0; i < n; i++) order[i] = i;
  const cap = Math.max(1, 2 * n);   // (a binary tree with at least one triangle a leaf)
  const box = new Float64Array(cap * 6), kids = new Int32Array(cap * 2).fill(-1), first = new Int32Array(cap), count = new Int32Array(cap);
  let nodes = 0;
  const build = (lo: number, hi: number): number => {
    const id = nodes++; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    let c0 = [Infinity, Infinity, Infinity], c1 = [-Infinity, -Infinity, -Infinity];
    for (let i = lo; i < hi; i++) { const t = order[i] * 6; if (tb[t] < x0) x0 = tb[t]; if (tb[t + 1] < y0) y0 = tb[t + 1]; if (tb[t + 2] < z0) z0 = tb[t + 2]; if (tb[t + 3] > x1) x1 = tb[t + 3]; if (tb[t + 4] > y1) y1 = tb[t + 4]; if (tb[t + 5] > z1) z1 = tb[t + 5];
      for (let a = 0; a < 3; a++) { const c = cx[order[i] * 3 + a]; if (c < c0[a]) c0[a] = c; if (c > c1[a]) c1[a] = c; } }
    box.set([x0, y0, z0, x1, y1, z1], id * 6);
    if (hi - lo <= LEAF) { first[id] = lo; count[id] = hi - lo; return id; }
    const ext = [c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]], ax = ext[0] >= ext[1] && ext[0] >= ext[2] ? 0 : ext[1] >= ext[2] ? 1 : 2;
    const part = Array.from(order.subarray(lo, hi)).sort((a, b) => cx[a * 3 + ax] - cx[b * 3 + ax]); order.set(part, lo);
    const mid = (lo + hi) >> 1; first[id] = -1; count[id] = 0;
    const l = build(lo, mid), r = build(mid, hi); kids[id * 2] = l; kids[id * 2 + 1] = r; return id;
  };
  if (n) build(0, n);
  return { tri, slot, order, box, kids, first, count, nodes };
}

/** does a ray (origin o, inverse direction id) enter the box of node `k` between t0 and t1? (slab test, padded) */
function enters(b: Float64Array, k: number, o: T.Vector3, id: [number, number, number], t0: number, t1: number): boolean {
  const pad = 1e-6;
  for (let a = 0; a < 3; a++) {
    const oa = a === 0 ? o.x : a === 1 ? o.y : o.z, lo = b[k * 6 + a] - pad - Math.abs(b[k * 6 + a]) * 1e-7, hi = b[k * 6 + a + 3] + pad + Math.abs(b[k * 6 + a + 3]) * 1e-7;
    if (!isFinite(id[a])) { if (oa < lo || oa > hi) return false; continue; }
    let ta = (lo - oa) * id[a], tb = (hi - oa) * id[a]; if (ta > tb) { const s = ta; ta = tb; tb = s; }
    if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; if (t0 > t1) return false;
  }
  return true;
}

const vA = new T.Vector3(), vB = new T.Vector3(), vC = new T.Vector3(), pt = new T.Vector3(), wp = new T.Vector3(), inv = new T.Matrix4(), lray = new T.Ray(), l1 = new T.Vector3();
/** the nearest hit beyond `minDistance` (world units, as Mesh.raycast measures it) within [near, far], or null */
export function treeFirstHit(tree: TriTree, pos: T.BufferAttribute | T.InterleavedBufferAttribute, sideOf: (slot: number) => T.Side | null, matrixWorld: T.Matrix4, worldRay: T.Ray, near: number, far: number, minDistance: number): number | null {
  if (!tree.nodes) return null;
  inv.copy(matrixWorld).invert(); lray.copy(worldRay).applyMatrix4(inv);
  // world distance per unit of local ray (an affine map scales distances along a line uniformly)
  wp.copy(lray.origin).applyMatrix4(matrixWorld); l1.copy(lray.origin).add(lray.direction).applyMatrix4(matrixWorld);
  const k = Math.max(1e-12, l1.distanceTo(wp));
  const o = lray.origin, d = lray.direction, id: [number, number, number] = [1 / d.x, 1 / d.y, 1 / d.z];
  let best = Infinity; const stack = [0];
  while (stack.length) {
    const nd = stack.pop()!;
    const tmax = Math.min(far, best) / k * (1 + 1e-6) + 1e-6;
    if (!enters(tree.box, nd, o, id, 0, tmax)) continue;
    if (tree.first[nd] < 0) { stack.push(tree.kids[nd * 2 + 1], tree.kids[nd * 2]); continue; }
    for (let i = tree.first[nd], e = i + tree.count[nd]; i < e; i++) {
      const t = tree.order[i], side = sideOf(tree.slot[t]); if (side === null) continue;
      vA.fromBufferAttribute(pos, tree.tri[t * 3]); vB.fromBufferAttribute(pos, tree.tri[t * 3 + 1]); vC.fromBufferAttribute(pos, tree.tri[t * 3 + 2]);
      // as three's checkIntersection: a back-side material tests the triangle reversed, culled; a front side culls the back
      const h = side === T.BackSide ? lray.intersectTriangle(vC, vB, vA, true, pt) : lray.intersectTriangle(vA, vB, vC, side === T.FrontSide, pt);
      if (!h) continue;
      const dist = worldRay.origin.distanceTo(wp.copy(pt).applyMatrix4(matrixWorld));
      if (dist < near || dist > far || dist <= minDistance) continue;
      if (dist < best) best = dist;
    }
  }
  return best < Infinity ? best : null;
}

interface Cached { tree: TriTree; key: string }
const cache = new WeakMap<T.BufferGeometry, Cached>();
const keyOf = (g: T.BufferGeometry) => { const p = g.getAttribute('position') as T.BufferAttribute; return `${p.version}|${p.count}|${g.index?.version ?? -1}|${g.index?.count ?? -1}|${g.drawRange.start}|${g.drawRange.count}|${g.groups.map(x => x.start + ':' + x.count + ':' + x.materialIndex).join(',')}`; };

/** the triangles three's Mesh.raycast would test, in its order of groups and draw range */
function trianglesOf(g: T.BufferGeometry, multi: boolean): { tri: Uint32Array; slot: Int32Array } {
  const index = g.index, pos = g.getAttribute('position'), total = index ? index.count : pos.count, dr = g.drawRange;
  const ranges: [number, number, number][] = [];
  if (multi) for (const gr of g.groups) ranges.push([Math.max(gr.start, dr.start), Math.min(total, Math.min(gr.start + gr.count, dr.start + dr.count)), gr.materialIndex ?? 0]);
  else ranges.push([Math.max(0, dr.start), Math.min(total, dr.start + dr.count), -1]);
  const tri: number[] = [], slot: number[] = [];
  for (const [s, e, m] of ranges) for (let j = s; j < e - 2; j += 3) { tri.push(index ? index.getX(j) : j, index ? index.getX(j + 1) : j + 1, index ? index.getX(j + 2) : j + 2); slot.push(m); }
  return { tri: new Uint32Array(tri), slot: new Int32Array(slot) };
}

/** for a plain static mesh three would raycast with Mesh.raycast: its first hit beyond minDistance (null: none);
 *  undefined when this mesh is not one the tree can stand in for (skinned, instanced, morphing, its own raycast) */
export function meshFirstHit(o: T.Object3D, worldRay: T.Ray, near: number, far: number, minDistance: number): number | null | undefined {
  const m = o as T.Mesh;
  if (!m.isMesh || (m as T.SkinnedMesh).isSkinnedMesh || (m as T.InstancedMesh).isInstancedMesh || (m as unknown as { isBatchedMesh?: boolean }).isBatchedMesh || m.raycast !== T.Mesh.prototype.raycast) return undefined;
  const g = m.geometry, mat = m.material;
  if (!g || !g.getAttribute('position') || Object.keys(g.morphAttributes).length) return undefined;
  if (mat === undefined) return null;
  const multi = Array.isArray(mat);
  const key = keyOf(g) + (multi ? '|m' : '|s');
  let c = cache.get(g);
  if (!c || c.key !== key) { const { tri, slot } = trianglesOf(g, multi); const p = g.getAttribute('position'); const xyz = new Float64Array(p.count * 3); for (let i = 0; i < p.count; i++) { xyz[i * 3] = p.getX(i); xyz[i * 3 + 1] = p.getY(i); xyz[i * 3 + 2] = p.getZ(i); } c = { tree: buildTriTree(xyz, tri, slot), key }; cache.set(g, c); }
  const sideOf = (s: number): T.Side | null => { const x = multi ? (mat as T.Material[])[s] : mat as T.Material; return x ? x.side : null; };
  return treeFirstHit(c.tree, g.getAttribute('position') as T.BufferAttribute, sideOf, m.matrixWorld, worldRay, near, far, minDistance);
}
