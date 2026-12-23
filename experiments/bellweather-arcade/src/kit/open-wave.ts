// Things already standing in instanced meshes, closed small and opened in one wave from a point (task CT1). It makes nothing: it takes the
// instances that lie in a patch, remembers how each stood, draws them small and dark, and as the front comes past each one opens a little
// too far and settles exactly as it stood. So the patch ends as its maker left it, and whatever was taken out of it stays out.
// The front goes round what stands in the patch: what lies behind it, seen from the start, opens later (`round`).
import * as T from 'three';

type V2 = [number, number];
export interface OpenWaveSpec {
  /** the patch, and where the wave starts (x, z) */
  x: V2; z: V2; from: V2;
  /** m/s of the front; s one takes to open */
  speed: number; grow: number;
  /** closed: this share of its size, its colour this far toward `bud` */
  small: number; bud: string; budK: number;
  /** how much brighter it is for the moment in which it opens */
  flash: number;
  /** what the front must go round */
  round?: { at: V2; r: number };
}
interface One { mesh: T.InstancedMesh; i: number; at: number; m: T.Matrix4; c: T.Color; sink: number; done: boolean }

/** m along the ground from a to b, round a circle if it stands between them */
export function wayRound(a: V2, b: V2, o?: { at: V2; r: number }) {
  const straight = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!o) return straight;
  const ax = a[0] - o.at[0], az = a[1] - o.at[1], bx = b[0] - o.at[0], bz = b[1] - o.at[1], da = Math.hypot(ax, az), db = Math.hypot(bx, bz);
  if (da <= o.r || db <= o.r) return straight;
  const turn = Math.acos(Math.max(-1, Math.min(1, (ax * bx + az * bz) / (da * db)))) - Math.acos(o.r / da) - Math.acos(o.r / db);
  return turn <= 0 ? straight : Math.sqrt(da * da - o.r * o.r) + Math.sqrt(db * db - o.r * o.r) + o.r * turn;
}

/** `sink`: how far down one is drawn while closed (what hangs in the air by its middle would float as a bud) */
export function openWave(meshes: { mesh: T.InstancedMesh; sink: number }[], S: OpenWaveSpec) {
  const all: One[] = [], p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), m = new T.Matrix4(), c = new T.Color(), bud = new T.Color(S.bud);
  for (const { mesh, sink } of meshes) for (let i = 0; i < mesh.count; i++) {
    const own = new T.Matrix4(); mesh.getMatrixAt(i, own); p.setFromMatrixPosition(own);
    if (p.x < S.x[0] || p.x > S.x[1] || p.z < S.z[0] || p.z > S.z[1]) continue;
    const col = new T.Color('#ffffff'); if (mesh.instanceColor) mesh.getColorAt(i, col);
    all.push({ mesh, i, m: own, c: col, sink, done: false, at: wayRound(S.from, [p.x, p.z], S.round) / S.speed + ((i * .618) % 1) * .16 });
  }
  const last = all.reduce((n, o) => Math.max(n, o.at), 0) + S.grow; let t = -1, state: 'open' | 'closed' | 'opening' = 'open';
  /** k: 0 closed, 1 as it stood */
  const put = (o: One, k: number) => {
    if (k >= 1) { o.mesh.setMatrixAt(o.i, o.m); if (o.mesh.instanceColor) o.mesh.setColorAt(o.i, o.c); return; }
    const u = k - 1, e = k <= 0 ? 0 : 1 + 2.7 * u * u * u + 1.7 * u * u;   // past its size, and back
    o.m.decompose(p, q, s); p.y -= o.sink * (1 - Math.min(1, e)); o.mesh.setMatrixAt(o.i, m.compose(p, q, s.multiplyScalar(S.small + (1 - S.small) * e)));
    if (o.mesh.instanceColor) o.mesh.setColorAt(o.i, c.copy(bud).lerp(o.c, 1 - S.budK * (1 - k)).multiplyScalar(1 + S.flash * Math.sin(Math.PI * Math.max(0, k))));
  };
  const sent = () => { for (const { mesh } of meshes) { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; } };
  return {
    count: all.length, secs: last,
    get state() { return state; },
    /** s since it began (less than 0: it has not) */
    get t() { return t; },
    close() { t = -1; state = 'closed'; for (const o of all) { o.done = false; put(o, 0); } sent(); },
    start() { if (state === 'closed') { state = 'opening'; t = 0; } },
    /** all of it as it stood, at once */
    finish() { if (state === 'open') return; state = 'open'; for (const o of all) { o.done = true; put(o, 1); } sent(); },
    tick(dt: number) {
      if (state !== 'opening') return; t += dt; let any = false;
      for (const o of all) { if (o.done || t < o.at) continue; const k = (t - o.at) / S.grow; put(o, k); if (k >= 1) o.done = true; any = true; }
      if (any) sent(); if (t > last) state = 'open';
    },
  };
}
export type OpenWave = ReturnType<typeof openWave>;
