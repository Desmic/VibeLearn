// (task ST4: this whole file) Which of several places for a lens sees what it is there to see? The solid triangles round one place are gathered
// once, a little each tick, so that asking later costs next to nothing. Each lens is then tried with straight lines to the things it must show;
// the first with no line cut is taken, else the one with the fewest. Game-agnostic: the scene, the place, what does not count, all come in.
import * as T from 'three';

export interface LensRoomOpts { scene: T.Object3D; middle: T.Vector3; reach: number; /** nothing under a thing with one of these names, or under these things, counts */ ignore: string[]; but: T.Object3D[]; /** points looked at in one step */ each?: number }

export function lensRoom(o: LensRoomOpts) {
  const todo: T.Mesh[] = []; let tris: number[] | Float32Array = [], warm = 0; const ball = new T.Sphere(), p = new T.Vector3(); let at = 0, from = 0, spent = 0;
  (function walk(x: T.Object3D) {
    if (!x.visible || o.but.includes(x) || o.ignore.includes(x.name)) return; const m = x as T.Mesh & { isSkinnedMesh?: boolean; isInstancedMesh?: boolean };
    if (m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh && m.geometry?.attributes.position) { const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as T.Material & { isShaderMaterial?: boolean };
      if (mat?.visible && !mat.transparent && !mat.isShaderMaterial) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); if (ball.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld).distanceToPoint(o.middle) < o.reach) todo.push(m); } }
    for (const c of x.children) walk(c);
  })(o.scene);
  /** gather a little; true when all is in */
  function step() {
    // (all in: packed tight, then a line tried in each of the next steps, so that the asking itself is not the first time this code runs)
    if (at >= todo.length) { if (Array.isArray(tris)) tris = Float32Array.from(tris); else if (warm < 12) { warm++; cut(o.middle, p.copy(o.middle).setY(o.middle.y + 1 + warm)); } return true; } const into = tris as number[], t0 = performance.now(), r2 = o.reach * o.reach; let left = o.each ?? 9000;
    while (at < todo.length && left > 0) { const m = todo[at], g = m.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, to = Math.min(n - 2, from + left), M = m.matrixWorld;
      for (let i = from; i < to; i += 3) { const a = I ? I.getX(i) : i; if (p.fromBufferAttribute(P, a).applyMatrix4(M).distanceToSquared(o.middle) > r2) continue;
        into.push(p.x, p.y, p.z); for (const k of [1, 2]) { p.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(M); into.push(p.x, p.y, p.z); } }
      left -= to - from; from += Math.ceil((to - from) / 3) * 3; if (from >= n - 2) { at++; from = 0; } }
    spent = Math.max(spent, performance.now() - t0); return at >= todo.length;
  }
  /** is there anything between a and b? (the ends themselves do not count) */
  function cut(a: T.Vector3, b: T.Vector3) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, lo = .2 / Math.hypot(dx, dy, dz);
    for (let i = 0; i < tris.length; i += 9) {
      const x = tris[i], y = tris[i + 1], z = tris[i + 2], ex = tris[i + 3] - x, ey = tris[i + 4] - y, ez = tris[i + 5] - z, fx = tris[i + 6] - x, fy = tris[i + 7] - y, fz = tris[i + 8] - z;
      const hx = dy * fz - dz * fy, hy = dz * fx - dx * fz, hz = dx * fy - dy * fx, det = ex * hx + ey * hy + ez * hz; if (det > -1e-9 && det < 1e-9) continue;
      const k = 1 / det, sx = a.x - x, sy = a.y - y, sz = a.z - z, u = (sx * hx + sy * hy + sz * hz) * k; if (u < 0 || u > 1) continue;
      const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = (dx * qx + dy * qy + dz * qz) * k; if (v < 0 || u + v > 1) continue;
      const t = (fx * qx + fy * qy + fz * qz) * k; if (t > lo && t < 1.1) return true;
    } return false;
  }
  return {
    step, get ready() { return at >= todo.length; }, get size() { return tris.length / 9; }, /** the longest step so far, ms */ get longest() { return spent; },
    /** the best of `lenses` (its number); `see`: what must be seen, the most needed first (it counts double) */
    choose(see: T.Vector3[], lenses: T.Vector3[]) { let best = 0, few = 1e9, tried = 0; for (let i = 0; i < lenses.length && few > 0; i++) { let n = 0; tried++; see.forEach((s, j) => { if (n < few && cut(s, lenses[i])) n += j ? 1 : 2; }); if (n < few) { few = n; best = i; } } return { best, cut: few, tried }; },
  };
}
export type LensRoom = ReturnType<typeof lensRoom>;
