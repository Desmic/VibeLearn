import * as T from 'three';
import { CAMERA_CLASS, EMPTY, LOW, OVER, SOLID, runClass, thinsOut, type CameraClassOpts } from './kit/camera-class';

// Camera collision against everything solid in the world, not only hand-placed
// proxies. At load, static opaque geometry is rasterised into a coarse voxel
// grid (surface samples, dilated by one cell). A camera ray then marches the
// grid (3D DDA): microseconds per query, versus milliseconds for triangle
// raycasts on merged meshes. Works for any generated world without authoring
// collision by hand; foliage cards and moving characters are left out.
// (task K3) With `classes`, each piece's cells are classed by height (kit/camera-class.ts: low, overhead, solid, from
// the piece's own vertical runs): hit() stops only at solid cells, over() finds the overhead things to duck under, lift()
// how far a lens must rise out of a low thing, and `thin` lists the pieces that are low as a whole and would hide the
// hero (signs, boards): they should thin out on the line to him. Without it, every cell is solid (as before).

export interface CameraGrid {
  /** distance to the first solid cell (with `all`: any cell, whatever its class: as before classes) */
  hit(origin: T.Vector3, dir: T.Vector3, far: number, all?: boolean): number; cells: number; ms: number;
  /** the first overhead cell along the ray before `far` and before any solid one: its distance and underside height */
  over(origin: T.Vector3, dir: T.Vector3, far: number): { d: number; bottom: number } | null;
  /** metres the point must rise to be out of a low thing (0: it is not in one) */
  lift(p: T.Vector3): number;
  /** the class of the cell at p (0 empty, 1 low, 2 over, 3 solid; dilated) */
  classAt(p: T.Vector3): number;
  /** pieces low as a whole that would hide the hero from a lens looking over them */
  thin: T.Mesh[];
  /** the pieces rasterised here (classed): a camera that asks the grid needs no raycast of its own for them */
  held: Set<T.Object3D>;
  bounds: T.Box3;
}

export function buildCameraGrid(scene: T.Scene, bounds: T.Box3, cell = .2, exclude: (o: T.Object3D) => boolean = () => false, classes?: { ground: number; opts?: CameraClassOpts; fades?: (m: T.Mesh) => boolean }): CameraGrid {
  const t0 = performance.now();
  const min = bounds.min, size = bounds.getSize(new T.Vector3());
  const nx = Math.ceil(size.x / cell), ny = Math.ceil(size.y / cell), nz = Math.ceil(size.z / cell);
  const occ = new Uint8Array(nx * ny * nz);
  // (K3) per cell: the lowest underside (cell row) of the overhead run it belongs to
  const under = classes ? new Uint8Array(nx * ny * nz).fill(255) : null;
  // (K3) every surface cell whatever its class: for a camera that must treat everything as solid (a directed shot)
  const anyOcc = classes ? new Uint8Array(nx * ny * nz) : null;
  const idx = (i: number, j: number, k: number) => (j * nz + k) * nx + i;
  const opt = classes?.opts ?? CAMERA_CLASS, g = classes?.ground ?? 0, thin: T.Mesh[] = [], held = new Set<T.Object3D>();
  let piece: Set<number> | null = null;
  const mark = (x: number, y: number, z: number) => {
    const i = Math.floor((x - min.x) / cell), j = Math.floor((y - min.y) / cell), k = Math.floor((z - min.z) / cell);
    if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz) { if (piece) { piece.add(idx(i, j, k)); anyOcc![idx(i, j, k)] = 1; } else occ[idx(i, j, k)] = SOLID; }
  };
  // (K3) a piece's cells, classed by the runs of its own columns
  const classPiece = (cells: Set<number>, top: number, fades: boolean) => {
    const cols = new Map<number, number[]>();
    for (const c of cells) { const i = c % nx, r = (c - i) / nx, k = r % nz, j = (r - k) / nz, key = k * nx + i; let a = cols.get(key); if (!a) cols.set(key, a = []); a.push(j); }
    const wholeLow = top - g <= opt.lowTop, floorJ = Math.floor((g + opt.floor - min.y) / cell) - 1;   /* (rows wholly under the floor height) */
    for (const [key, js] of cols) {
      js.sort((a, b) => a - b); const i = key % nx, k = (key - i) / nx;
      for (let s = 0; s < js.length;) { let e = s; while (e + 1 < js.length && js[e + 1] === js[e] + 1) e++;
        const cls = runClass(min.y + js[s] * cell - g, min.y + (js[e] + 1) * cell - g, wholeLow, opt, fades);
        for (let q = s; q <= e; q++) { const c = idx(i, js[q], k), v = js[q] <= floorJ ? SOLID : cls; if (v > occ[c]) occ[c] = v; if (v === OVER) under![c] = Math.min(under![c], js[s]); }
        s = e + 1; }
    }
  };
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), ab = new T.Vector3(), ac = new T.Vector3(), p = new T.Vector3();
  const step = cell * .5;
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    const m = o as T.Mesh;
    if (!m.isMesh || (m as T.SkinnedMesh).isSkinnedMesh || (m as T.InstancedMesh).isInstancedMesh || !m.visible) return;
    const mat = m.material as T.Material;
    if (!mat || Array.isArray(mat) || mat.transparent || mat.alphaTest > 0) return;
    // (K3) geometry its own shader places (a screen quad, a sea moved on the GPU) is not where its vertices say: at High the
    // cloud sea's quad stood as a phantom wall at the town's origin, right on the walk through the gate (RTX 27 Nov)
    if (classes && (mat as T.ShaderMaterial).isShaderMaterial) return;   // (the old grid, ?lookover=0, keeps it: the camera as before)
    for (let q: T.Object3D | null = m; q; q = q.parent) if (!q.visible || exclude(q)) return;
    const geo = m.geometry, pos = geo.getAttribute('position'); if (!pos) return;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const wb = geo.boundingBox!.clone().applyMatrix4(m.matrixWorld);
    if (!wb.intersectsBox(bounds)) return;
    if (classes) piece = new Set();
    const index = geo.index, count = index ? index.count : pos.count, mw = m.matrixWorld;
    for (let t = 0; t < count; t += 3) {
      const i0 = index ? index.getX(t) : t, i1 = index ? index.getX(t + 1) : t + 1, i2 = index ? index.getX(t + 2) : t + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(mw); b.fromBufferAttribute(pos, i1).applyMatrix4(mw); c.fromBufferAttribute(pos, i2).applyMatrix4(mw);
      ab.subVectors(b, a); ac.subVectors(c, a);
      const nu = Math.max(1, Math.ceil(ab.length() / step)), nv = Math.max(1, Math.ceil(ac.length() / step));
      if (nu * nv > 40000) continue; // giant backdrop planes: not camera-relevant
      for (let u = 0; u <= nu; u++) for (let v = 0; v <= nv - u * nv / nu; v++) {
        p.copy(a).addScaledVector(ab, u / nu).addScaledVector(ac, v / nv); mark(p.x, p.y, p.z);
      }
    }
    if (piece) { if (piece.size) { const fades = !!classes?.fades?.(m); classPiece(piece, wb.max.y, fades); held.add(m); if (!fades && thinsOut(wb.max.y - g, opt)) thin.push(m); } piece = null; }
  });
  // dilate one cell so the camera keeps a small margin from every surface (a class spreads over the weaker ones round it)
  const solid = occ.slice(), under2 = under?.slice() ?? null, any = classes ? new Uint8Array(occ.length) : solid;
  let cells = 0;
  for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
    const v = occ[idx(i, j, k)], w = v || (anyOcc ? anyOcc[idx(i, j, k)] : 0); if (!w) continue; cells++;
    for (let dj = -1; dj <= 1; dj++) for (let dk = -1; dk <= 1; dk++) for (let di = -1; di <= 1; di++) {
      const I = i + di, J = j + dj, K = k + dk; if (I >= 0 && J >= 0 && K >= 0 && I < nx && J < ny && K < nz) { const n = idx(I, J, K); if (any !== solid) any[n] = SOLID; if (v > solid[n]) solid[n] = v; if (v === OVER && under2) under2[n] = Math.min(under2[n], Math.max(0, under![idx(i, j, k)] - 1)); }
    }
  }
  // Amanatides-Woo traversal: calls visit(cell, t) for each cell from the origin out to `far` until it returns true
  const march = (origin: T.Vector3, dir: T.Vector3, far: number, visit: (c: number, t: number) => boolean) => {
    let x = (origin.x - min.x) / cell, y = (origin.y - min.y) / cell, z = (origin.z - min.z) / cell;
    let i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    const sx = Math.sign(dir.x) || 1, sy = Math.sign(dir.y) || 1, sz = Math.sign(dir.z) || 1;
    const tdx = Math.abs(cell / (dir.x || 1e-9)), tdy = Math.abs(cell / (dir.y || 1e-9)), tdz = Math.abs(cell / (dir.z || 1e-9));
    let tx = ((sx > 0 ? i + 1 - x : x - i) * cell) / Math.abs(dir.x || 1e-9);
    let ty = ((sy > 0 ? j + 1 - y : y - j) * cell) / Math.abs(dir.y || 1e-9);
    let tz = ((sz > 0 ? k + 1 - z : z - k) * cell) / Math.abs(dir.z || 1e-9);
    let t = 0;
    while (t <= far) {
      if (visit(i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz ? idx(i, j, k) : -1, t)) return;
      if (tx < ty && tx < tz) { t = tx; tx += tdx; i += sx; } else if (ty < tz) { t = ty; ty += tdy; j += sy; } else { t = tz; tz += tdz; k += sz; }
    }
  };
  const hit = (origin: T.Vector3, dir: T.Vector3, far: number, all = false) => {
    // distance to the first solid cell or Infinity
    let left = false, out = Infinity; const grid = all ? any : solid; // ignore solid cells the ray starts in (e.g. Zip standing by a wall)
    march(origin, dir, far, (c, t) => { const inside = c >= 0 && grid[c] === SOLID; if (!inside) left = true; else if (left) { out = t; return true; } return false; });
    return out;
  };
  const over = (origin: T.Vector3, dir: T.Vector3, far: number) => {
    if (!under2) return null;
    let left = false, out: { d: number; bottom: number } | null = null;
    march(origin, dir, far, (c, t) => { const v = c >= 0 ? solid[c] : EMPTY; if (v !== SOLID && v !== OVER) left = true; else if (left) { if (v === OVER) out = { d: t, bottom: min.y + under2[c] * cell }; return true; } return false; });
    return out;
  };
  const cellOf = (p: T.Vector3) => { const i = Math.floor((p.x - min.x) / cell), j = Math.floor((p.y - min.y) / cell), k = Math.floor((p.z - min.z) / cell); return i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz ? [i, j, k] : null; };
  const classAt = (p: T.Vector3) => { const q = cellOf(p); return q ? solid[idx(q[0], q[1], q[2])] : EMPTY; };
  const lift = (p: T.Vector3) => {
    const q = cellOf(p); if (!q || solid[idx(q[0], q[1], q[2])] !== LOW) return 0;
    let j = q[1]; while (j + 1 < ny && solid[idx(q[0], j + 1, q[2])] === LOW) j++;
    return Math.max(0, min.y + (j + 1) * cell + opt.liftMargin - p.y);
  };
  return { hit, over, lift, classAt, thin, held, bounds: bounds.clone(), cells, ms: +(performance.now() - t0).toFixed(1) };
}
