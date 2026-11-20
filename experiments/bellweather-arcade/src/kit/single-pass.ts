import * as T from 'three';

// three draws a transparent double-sided material in two passes (its back faces, then its front), switching the
// material's side and flagging it changed between them: every such object costs two shader-program look-ups in every
// scene pass, every frame (task J: 50 a frame for the ten stray-spark beams alone, across the AO's scene passes and
// the pool's reflection). Where the two passes cannot differ from one, ask for one (material.forceSinglePass):
//  - every mesh using the material is flat (all its vertices on one plane): from any side only one face shows, so one
//    of the two passes draws nothing;
//  - or it adds light without writing depth (additive glows, beams): sums do not depend on the order drawn.
// Anything else (closed glass, bubbles, curved ribbons that write depth) keeps three's two passes.

/** the material facts that decide it */
export interface PassFacts { transparent: boolean; side: number; forceSinglePass: boolean; blending: number; depthWrite: boolean }
/** would three draw this in two passes, and does it have to? */
export function twoPassNeeded(m: PassFacts, users: { planar: boolean }[]): 'single' | 'two' | 'already' {
  if (!(m.transparent && m.side === T.DoubleSide) || m.forceSinglePass) return 'already';
  if (m.blending === T.AdditiveBlending && !m.depthWrite) return 'single';
  return users.length > 0 && users.every(u => u.planar) ? 'single' : 'two';
}

/** are all the points (x, y, z triples) on one plane, to within `tol` of the geometry's size? (big ones: not checked) */
export function isPlanar(p: ArrayLike<number>, count: number, tol = 1e-5, limit = 20000): boolean {
  if (count < 3) return true;
  if (count > limit) return false;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < count; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  const size = Math.max(x1 - x0, y1 - y0, z1 - z0); if (!(size > 0)) return true;
  // a normal from the point farthest from the first, and the point farthest from that line
  const ax = p[0], ay = p[1], az = p[2]; let bi = 0, bd = -1;
  for (let i = 1; i < count; i++) { const d = (p[i * 3] - ax) ** 2 + (p[i * 3 + 1] - ay) ** 2 + (p[i * 3 + 2] - az) ** 2; if (d > bd) { bd = d; bi = i; } }
  const ux = p[bi * 3] - ax, uy = p[bi * 3 + 1] - ay, uz = p[bi * 3 + 2] - az; let nx = 0, ny = 0, nz = 0, nl = -1;
  for (let i = 1; i < count; i++) { const vx = p[i * 3] - ax, vy = p[i * 3 + 1] - ay, vz = p[i * 3 + 2] - az, cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx, l = cx * cx + cy * cy + cz * cz; if (l > nl) { nl = l; nx = cx; ny = cy; nz = cz; } }
  if (!(nl > 0)) return true;   // all on a line
  const k = 1 / Math.sqrt(nl); nx *= k; ny *= k; nz *= k;
  for (let i = 0; i < count; i++) if (Math.abs((p[i * 3] - ax) * nx + (p[i * 3 + 1] - ay) * ny + (p[i * 3 + 2] - az) * nz) > tol * size) return false;
  return true;
}

const planarOf = new WeakMap<T.BufferGeometry, boolean>();
function planarGeometry(g: T.BufferGeometry): boolean {
  let v = planarOf.get(g); if (v !== undefined) return v;
  const p = g.getAttribute('position');
  if (!p || Object.keys(g.morphAttributes).length) v = false;
  else if (p instanceof T.BufferAttribute && p.itemSize === 3) v = isPlanar(p.array, p.count);
  else { const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { a[i * 3] = p.getX(i); a[i * 3 + 1] = p.getY(i); a[i * 3 + 2] = p.getZ(i); } v = isPlanar(a, p.count); }
  planarOf.set(g, v); return v;
}

/** under `root`, ask for one pass where it draws the same as two; returns the materials changed and those left two-pass
 *  (a material is judged on every user under `root`: call it on the whole scene when one material is shared widely) */
export function singlePassWhereSafe(root: T.Object3D): { single: string[]; two: string[] } {
  const users = new Map<T.Material, { planar: boolean }[]>();
  root.traverse(o => {
    const m = o as T.Mesh; if (!m.material) return;
    const planar = !!m.isMesh && !(m as T.SkinnedMesh).isSkinnedMesh && !!m.geometry && planarGeometry(m.geometry);
    // (a sprite is a flat quad: planar. Points and lines are not culled by side, so three's two passes draw them twice:
    //  one pass would draw them fainter, so they count as needing both)
    const flat = planar || !!(o as T.Sprite).isSprite;
    for (const x of Array.isArray(m.material) ? m.material : [m.material]) { const u = users.get(x) ?? []; u.push({ planar: !!flat }); users.set(x, u); }
  });
  const single: string[] = [], two: string[] = [];
  for (const [x, u] of users) {
    // (one this set earlier is judged again: a curved mesh may since have taken the same material)
    const auto = x.userData.singlePassAuto === true, r = twoPassNeeded(auto ? { ...x, transparent: x.transparent, side: x.side, blending: x.blending, depthWrite: x.depthWrite, forceSinglePass: false } : x, u);
    const nm = `${x.type}:${x.name || x.uuid.slice(0, 6)}`;
    if (r === 'single') { x.forceSinglePass = true; x.userData.singlePassAuto = true; single.push(nm); }
    else if (r === 'two') { if (auto) { x.forceSinglePass = false; delete x.userData.singlePassAuto; } two.push(nm); }
  }
  return { single, two };
}
