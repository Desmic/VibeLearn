import * as T from 'three';
import { meshFirstHit } from './tri-bvh';

// (task RD1, the whole file) What a made thing is to somebody who walks: where he can stand on it and how high, what stops him, and
// how a span carries his weight. All of it comes from the thing's own shape (rays down on to its meshes) and its size; what
// may be climbed, pushed or trusted is the caller's (`Trust`). Game-agnostic; it draws nothing.
//   thingShape(obj)    the thing's top, on a small grid over its own box, in the box's own directions
//   thingBody(shape)   that top as heights in the world, its solid strips, the nearest face
//   climber()          up a face, over its edge, along its top, down by a step or a drop
//   layDeck(...)       a span between two banks: where its deck is, how it gives, whether it holds
//   bender(obj)        bends a thing's own meshes along its length (a deck that sags under a foot)

const clamp = T.MathUtils.clamp, sm = (k: number) => k * k * (3 - 2 * k), ease = (k: number) => sm(clamp(k, 0, 1));

export interface Shape { /** half its length along its own x, half its width along its own z, its height */ hx: number; hz: number; h: number; cx: number; cz: number; n: number; m: number; top: Float32Array; at: T.Vector3; yaw: number }

/** the thing's top as it stands now. `holder` turns only about y; -1e3 where there is nothing of it */
export function thingShape(holder: T.Object3D, cell = .22, across = cell /* (task RD1, 26 Dec, W1226-ST4) finer over its width */): Shape | null {
  holder.updateWorldMatrix(true, true);
  const yaw = new T.Euler().setFromQuaternion(holder.getWorldQuaternion(new T.Quaternion()), 'YXZ').y, at = holder.getWorldPosition(new T.Vector3()), back = new T.Matrix4().makeRotationY(-yaw).multiply(new T.Matrix4().makeTranslation(-at.x, -at.y, -at.z));
  const box = new T.Box3(), one = new T.Box3(), M = new T.Matrix4(), I = new T.Matrix4(), solid: T.Mesh[] = [];
  holder.traverse(o => { const m = o as T.Mesh; if (!m.isMesh || !m.geometry?.attributes.position || (m as T.Object3D).userData.noBody) return; let up: T.Object3D | null = m; while (up && up !== holder) { if (!up.visible) return; up = up.parent; }
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as T.Material; if (mat && (mat.blending === T.AdditiveBlending || (mat.transparent && mat.opacity < .3))) return;   // (light is nothing to stand on)
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const im = m as T.InstancedMesh, n = im.isInstancedMesh ? im.count : 1;
    for (let i = 0; i < n; i++) { M.copy(m.matrixWorld); if (im.isInstancedMesh) { im.getMatrixAt(i, I); M.multiply(I); } one.copy(m.geometry.boundingBox!).applyMatrix4(M.premultiply(back)); box.union(one); }
    solid.push(m); });
  if (!solid.length || box.isEmpty()) return null;
  const hx = (box.max.x - box.min.x) / 2, hz = (box.max.z - box.min.z) / 2, cx = (box.max.x + box.min.x) / 2, cz = (box.max.z + box.min.z) / 2;
  const n = clamp(Math.ceil(hx * 2 / cell), 3, 26), m = clamp(Math.ceil(hz * 2 / across), 3, 26), top = new Float32Array(n * m).fill(-1e3), ray = new T.Raycaster(), o = new T.Vector3(), down = new T.Vector3(0, -1, 0), c = Math.cos(yaw), s = Math.sin(yaw), high = at.y + box.max.y + 1;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const x = cx - hx + (i + .5) / n * hx * 2, z = cz - hz + (j + .5) / m * hz * 2; o.set(at.x + x * c + z * s, high, at.z - x * s + z * c); ray.set(o, down); let near = 1e3; for (const q of solid) { const d = meshFirstHit(q, ray.ray, 0, 1e3, 0); if (typeof d === 'number') near = Math.min(near, d); else if (d === undefined) { const hit = ray.intersectObject(q, false)[0]; if (hit) near = Math.min(near, hit.distance); } }
    if (near < 1e3) top[j * n + i] = high - near - at.y;
  }
  return { hx, hz, h: box.max.y, cx, cz, n, m, top, at, yaw };
}

/** (task RD1, 26 Dec, W1226-ST4) what of a thing can be walked along its length: `half`, how far to either side of its middle line it is flat (m; up to where a rail rises or its side falls away, at most
 *  of its length; a crease or a slit one cell wide is stepped over), and `line`, the height of that flat along it (null: nothing there) */
export function walkFlat(S: Shape, step = .09): { half: number | null; line: (number | null)[] } {
  const wide: number[] = [], line: (number | null)[] = [], cell = S.hz * 2 / S.m, at = (i: number, j: number) => S.top[j * S.n + i];
  for (let i = 0; i < S.n; i++) {
    const mid: number[] = []; for (let j = Math.floor(S.m * .25); j < Math.ceil(S.m * .75); j++) if (at(i, j) > -900) mid.push(at(i, j)); const y = mid.length ? mid.sort((a, b) => a - b)[mid.length >> 1] : null; line.push(y);
    if (y === null || i < S.n * .1 || i > S.n * .9 - 1) continue; let least = S.hz;
    for (const d of [1, -1]) { let good = 0, miss = 0; for (let j = d > 0 ? S.m >> 1 : (S.m - 1) >> 1; j >= 0 && j < S.m; j += d) { const v = at(i, j); if (Math.abs(v - y) < step) { good = Math.abs(j - (S.m - 1) / 2) * cell + cell / 2; miss = 0; } else if (v > y + step || ++miss > 1) break; } least = Math.min(least, good); }
    wide.push(least);
  }
  return { half: wide.length ? wide.sort((a, b) => a - b)[wide.length >> 1] : null, line };
}

export interface Trust { /** its top can be got up on to by holding on to its side */ climb: boolean; /** he can walk straight up it: no side of it stops him */ steps: boolean; /** it stops him */ solid: boolean; /** seconds he pushes at it before he takes hold */ hold: number }

export function thingBody(S: Shape, trust: Trust) {
  const c = Math.cos(S.yaw), s = Math.sin(S.yaw);
  const local = (x: number, z: number): [number, number] => { const dx = x - S.at.x, dz = z - S.at.z; return [dx * c - dz * s - S.cx, dx * s + dz * c - S.cz]; };
  const world = (u: number, w: number): [number, number] => { const x = u + S.cx, z = w + S.cz; return [S.at.x + x * c + z * s, S.at.z - x * s + z * c]; };
  const api = {
    shape: S, trust, local, world,
    /** how far outside its box a point is (m; under 0: inside) */
    off(x: number, z: number) { const [u, w] = local(x, z), a = Math.abs(u) - S.hx, b = Math.abs(w) - S.hz; return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); },
    /** its top there (m, world y); null: nothing of it. The highest within a foot's width, so he stands on a rung and not between two */
    top(x: number, z: number, foot = .16): number | null {
      const [u, w] = local(x, z); let best = -1e3; const fi = (v: number, h: number, n: number) => Math.floor((v + h) / (h * 2) * n);
      const i0 = fi(u - foot, S.hx, S.n), i1 = fi(u + foot, S.hx, S.n), j0 = fi(w - foot, S.hz, S.m), j1 = fi(w + foot, S.hz, S.m);
      for (let j = Math.max(0, j0); j <= Math.min(S.m - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(S.n - 1, i1); i++) best = Math.max(best, S.top[j * S.n + i]);
      return best < -900 ? null : S.at.y + best;
    },
    /** the outward direction of the side nearest a point, and the point of that side */
    face(x: number, z: number) { const [u, w] = local(x, z), a = S.hx - Math.abs(u), b = S.hz - Math.abs(w), alongU = a < b; const nu = alongU ? Math.sign(u) || 1 : 0, nw = alongU ? 0 : Math.sign(w) || 1;
      const [px, pz] = world(nu ? nu * S.hx : clamp(u, -S.hx, S.hx), nw ? nw * S.hz : clamp(w, -S.hz, S.hz)); return { nx: nu * c + nw * s, nz: -nu * s + nw * c, x: px, z: pz }; },
    /** the boxes that stop a walker: a turned thing is a row of small upright ones (min x, max x, min z, max z) */
    strips(): [number, number, number, number][] {
      const out: [number, number, number, number][] = [], long = S.hx >= S.hz, L = long ? S.hx : S.hz, W = Math.max(.08, long ? S.hz : S.hx), turned = Math.abs(Math.sin(2 * S.yaw)) > .12;
      if (!turned) { const [x, z] = world(0, 0), sw = Math.abs(s) > .7, a = sw ? S.hz : S.hx, b = sw ? S.hx : S.hz; return [[x - a, x + a, z - b, z + b]]; }
      const n = Math.max(1, Math.min(14, Math.ceil(L / Math.max(W, .22)))), e = L / n, h = Math.max(W * .8, e * .72);
      for (let i = 0; i < n; i++) { const p = -L + (i * 2 + 1) * e, [x, z] = long ? world(p, 0) : world(0, p); out.push([x - h, x + h, z - h, z + h]); } return out;
    },
  };
  return api;
}
export type ThingBody = ReturnType<typeof thingBody>;

// ── on foot over made things ──
export interface ClimbLook { /** m/s up a face */ speed: number; /** the highest step he takes without holding on (m) */ step: number; /** how near a face he hangs (m from its side) */ hug: number; /** s from the edge to his feet */ over: number; /** m/s² of a drop */ fall: number }

/** up a face, over its edge and along its top. Its owner says where he is and which way he pushes; it says where he is to be:
 *  `held` a place it has taken hold of him at (nothing else moves him), or `stand` a height under his feet */
export function climber(L: ClimbLook) {
  let state: 'foot' | 'up' | 'over' | 'fall' = 'foot', on: ThingBody | null = null, pushT = 0, k = 0, y = 0, vy = 0, stood = false; const n = { x: 0, z: 0 }, at = new T.Vector3(), from = new T.Vector3(), to = new T.Vector3();
  const events: ('hold' | 'top' | 'drop' | 'land')[] = [];
  return {
    events, get state() { return state; }, /** the thing he is on or holds */ get on() { return on; }, get standing() { return stood; },
    reset() { state = 'foot'; on = null; pushT = 0; stood = false; vy = 0; },
    /** `feet` where he is, `push` where the stick asks him to go (world x, z; length 0 … 1) */
    tick(dt: number, feet: T.Vector3, push: { x: number; z: number }, bodies: ThingBody[], ground: number): { held?: T.Vector3; yaw?: number; stand?: number; back?: [number, number] } {
      events.length = 0; const P = Math.hypot(push.x, push.z);
      if ((state === 'up' || state === 'over') && (!on || !bodies.includes(on))) { state = 'fall'; vy = 0; y = at.y; on = null; }   // (it went from under his hands)
      if (state === 'up') {
        const B = on!, into = -(push.x * n.x + push.z * n.z), side = push.x * n.z - push.z * n.x; y += (into > 0 ? into : into * 1.25) * L.speed * dt;
        const f = B.face(at.x + n.z * side * dt * .8, at.z - n.x * side * dt * .8); if (Math.abs(f.nx - n.x) + Math.abs(f.nz - n.z) < .2) { at.x = f.x + n.x * L.hug; at.z = f.z + n.z * L.hug; }
        // the edge: the top a hand's reach inside the face
        let edge = -1e3; for (const d of [.18, .4, .7]) { const t = B.top(at.x - n.x * (L.hug + d), at.z - n.z * (L.hug + d)); if (t !== null) { edge = Math.max(edge, t); if (t > y + .2) break; } }
        if (y <= ground) { state = 'foot'; on = null; events.push('land'); return { stand: ground }; }
        if (y >= edge - .5) { state = 'over'; k = 0; from.set(at.x, y, at.z); let d = .62, t: number | null = null; for (const q of [.62, .45, .85, .3]) { t = B.top(at.x - n.x * (L.hug + q), at.z - n.z * (L.hug + q)); if (t !== null && t >= edge - .35) { d = q; break; } } to.set(at.x - n.x * (L.hug + d), t ?? edge, at.z - n.z * (L.hug + d)); }
        at.y = y; return { held: at, yaw: Math.atan2(n.x, n.z) };
      }
      if (state === 'over') {
        k = Math.min(1, k + dt / L.over); const up = ease(k * 1.7), go = ease((k - .28) / .72); at.set(from.x + (to.x - from.x) * go, from.y + (to.y + .1 * Math.sin(go * Math.PI) - from.y) * up, from.z + (to.z - from.z) * go);
        if (k >= 1) { state = 'foot'; stood = true; y = to.y; events.push('top'); return { held: at.copy(to), yaw: Math.atan2(n.x, n.z), stand: y }; } return { held: at, yaw: Math.atan2(n.x, n.z) };
      }
      // on foot: what is under him
      let under = ground, B: ThingBody | null = null; for (const b of bodies) { if (b.off(feet.x, feet.z) > .1) continue; const t = b.top(feet.x, feet.z); if (t === null) continue; if (t <= (stood || state === 'fall' ? y : ground) + L.step && t > under) { under = t; B = b; } }
      if (state === 'fall') { vy -= L.fall * dt; y += vy * dt; if (y <= under) { y = under; state = 'foot'; stood = under > ground + .02; on = B; events.push('land'); } return { stand: y }; }
      if (stood && under < y - L.step) { state = 'fall'; vy = 0; on = null; events.push('drop'); return { stand: y }; }
      if (under > ground + .02) { stood = true; on = B; y = Math.abs(under - y) < .01 ? under : (y < ground ? ground : y) + clamp(under - Math.max(y, ground), -dt * 5, dt * 4.5); } else if (stood) { y = Math.max(ground, y - dt * 5); if (y <= ground) { stood = false; on = null; } } else y = ground;
      // what is before him: too high for a step, it stops him; pushed at a while, he takes hold
      if (P > .35) {
        const px = push.x / P, pz = push.z / P; let hit: ThingBody | null = null;
        for (const b of bodies) { if (b === on && stood) { const t = b.top(feet.x + px * .3, feet.z + pz * .3); if (t === null || t <= y + L.step) continue; } else if (b.off(feet.x + px * .34, feet.z + pz * .34) > .06 || b.off(feet.x, feet.z) < -.05) continue;
          const f = b.face(feet.x, feet.z), t = b.top(f.x - f.nx * .2, f.z - f.nz * .2) ?? b.top(f.x - f.nx * .5, f.z - f.nz * .5); if (t === null || t <= y + L.step || px * f.nx + pz * f.nz > -.6) continue; hit = b; break; }
        if (hit?.trust.climb) { pushT += dt; if (pushT >= hit.trust.hold) { const f = hit.face(feet.x, feet.z); pushT = 0; on = hit; state = 'up'; stood = false; n.x = f.nx; n.z = f.nz; at.set(f.x + f.nx * L.hug, y + .12, f.z + f.nz * L.hug); y += .12; events.push('hold'); return { held: at, yaw: Math.atan2(n.x, n.z) }; } }
        else pushT = Math.max(0, pushT - dt * 2);
      } else pushT = Math.max(0, pushT - dt * 2);
      return stood || y > ground + .001 ? { stand: y } : {};
    },
  };
}

// ── a span ──
export interface DeckFeel { /** how far it dips under him in its middle (m), how quickly it answers (1/s), how it swings back (0 … 1) */ dip: number; spring: number; loose: number; /** it gives way once he is this far along (0 … 1); 2: it holds */ gives: number; /** and how far it is down by then (m) */ last: number }

export function layDeck(o: { from: T.Vector3; to: T.Vector3; /** half the width he may walk */ half: number; /** the deck's height over the line, along it (0 … 1) */ rise?: (u: number) => number; feel: DeckFeel; /** (task RD1, 26 Dec, BACK-3) he comes on to it from its far end: how far along he is counts from there */ fromEnd?: boolean }) {
  const d = o.to.clone().sub(o.from).setY(0), L = d.length(); d.normalize(); let u = 0, dip = 0, v = 0, state: 'holds' | 'gave' = 'holds', on = false, lastU = 0; const F = o.feel;
  /** the curve of the dip along the span, when the weight is at `w` */
  const curve = (x: number, w: number) => { const a = x < w ? x / Math.max(.04, w) : (1 - x) / Math.max(.04, 1 - w); return clamp(a, 0, 1) ** .85 * (.35 + .65 * Math.min(1, Math.min(x, 1 - x) * 5 + .4)); };
  const api = {
    length: L, dir: d, get u() { return u; }, get dip() { return dip; }, get on() { return on; }, get state() { return state; }, curve,
    where(x: number, z: number): [number, number] { const a = x - o.from.x, b = z - o.from.z; return [(a * d.x + b * d.z) / L, a * -d.z + b * d.x]; },
    /** a floor under these feet? (for what asks it: a place to walk) */
    floor(x: number, z: number) { if (state === 'gave') return false; const [a, w] = api.where(x, z); return a > -.12 && a < 1.12 && Math.abs(w) < o.half; },
    /** the deck's height there (m over the line's own) */
    height(a: number) { const line = o.from.y + (o.to.y - o.from.y) * clamp(a, 0, 1); return line + (o.rise?.(clamp(a, 0, 1)) ?? 0) - dip * curve(clamp(a, 0, 1), clamp(u, .06, .94)); },
    /** `feet`: where he is (null: not on it) */
    tick(dt: number, feet: T.Vector3 | null): 'gave' | 'step' | null {
      let load = 0, step = false; on = false;
      if (feet && state === 'holds') { const [a, w] = api.where(feet.x, feet.z); if (a > 0 && a < 1 && Math.abs(w) < o.half + .2) { on = true; u = a; load = Math.sin(clamp(a, 0, 1) * Math.PI) ** .7; if (Math.abs(a - lastU) * L > .55) { lastU = a; step = true; v += .5 * F.dip * F.spring * .35; } } }
      const gone = o.fromEnd ? 1 - u : u, weak = F.gives < 1 ? ease(gone / F.gives) : 0, want = on ? load * F.dip + weak * F.last : 0, k = F.spring * F.spring; v += ((want - dip) * k - v * 2 * F.spring * (1 - F.loose)) * dt; dip += v * dt;
      if (on && F.gives < 1 && gone >= F.gives) { state = 'gave'; on = false; return 'gave'; } return step ? 'step' : null;
    },
  };
  return api;
}
export type Deck = ReturnType<typeof layDeck>;

/** bends a thing's own meshes: `bend(f)` lowers every point by f(how far along, 0 … 1) metres. The geometry is this thing's own copy
 *  from then on. `dir` is the world direction of the length, `from` where it begins, `len` how long it is */
export function bender(obj: T.Object3D, from: T.Vector3, dir: T.Vector3, len: number) {
  obj.updateWorldMatrix(true, true); const parts: { m: T.Mesh; at: Float32Array; p0: Float32Array; d: T.Vector3 }[] = [], inst: { m: T.InstancedMesh; at: Float32Array; m0: Float32Array; d: T.Vector3 }[] = [], v = new T.Vector3(), I = new T.Matrix4(), inv = new T.Matrix4();
  obj.traverse(q => { const m = q as T.Mesh; if (!m.isMesh || (m as unknown as T.SkinnedMesh).isSkinnedMesh) return; const down = new T.Vector3(0, -1, 0).applyMatrix3(new T.Matrix3().setFromMatrix4(inv.copy(m.matrixWorld).invert())), along = () => clamp((v.x - from.x) * dir.x / len + (v.z - from.z) * dir.z / len, 0, 1);
    if ((m as T.InstancedMesh).isInstancedMesh) { const g = m as T.InstancedMesh, at = new Float32Array(g.count); for (let i = 0; i < g.count; i++) { g.getMatrixAt(i, I); v.setFromMatrixPosition(I).applyMatrix4(g.matrixWorld); at[i] = along(); } inst.push({ m: g, at, m0: Float32Array.from(g.instanceMatrix.array), d: down }); return; }
    const src = m.geometry.attributes.position; if (!src) return; m.geometry = m.geometry.clone(); const p0 = new Float32Array(src.count * 3), at = new Float32Array(src.count);
    for (let i = 0; i < src.count; i++) { v.fromBufferAttribute(src, i); p0[i * 3] = v.x; p0[i * 3 + 1] = v.y; p0[i * 3 + 2] = v.z; v.applyMatrix4(m.matrixWorld); at[i] = along(); }
    m.geometry.setAttribute('position', new T.BufferAttribute(p0.slice(), 3)); m.frustumCulled = false; parts.push({ m, at, p0, d: down }); });
  let still = false;
  return { points: parts.reduce((n, p) => n + p.at.length, 0),
    bend(f: (u: number) => number) {
      const T0 = new Float32Array(65); let any = 0; for (let i = 0; i < 65; i++) { T0[i] = f(i / 64); any = Math.max(any, Math.abs(T0[i])); } if (any < .002) { if (still) return; still = true; } else still = false;
      const F = (u: number) => { const x = u * 64, i = Math.min(63, x | 0); return T0[i] + (T0[i + 1] - T0[i]) * (x - i); };
      for (const p of parts) { const a = p.m.geometry.attributes.position as T.BufferAttribute, A = a.array as Float32Array; for (let i = 0; i < p.at.length; i++) { const k = F(p.at[i]); A[i * 3] = p.p0[i * 3] + p.d.x * k; A[i * 3 + 1] = p.p0[i * 3 + 1] + p.d.y * k; A[i * 3 + 2] = p.p0[i * 3 + 2] + p.d.z * k; } a.needsUpdate = true; }
      for (const g of inst) { const A = g.m.instanceMatrix.array; for (let i = 0; i < g.at.length; i++) { const k = F(g.at[i]); A[i * 16 + 12] = g.m0[i * 16 + 12] + g.d.x * k; A[i * 16 + 13] = g.m0[i * 16 + 13] + g.d.y * k; A[i * 16 + 14] = g.m0[i * 16 + 14] + g.d.z * k; } g.m.instanceMatrix.needsUpdate = true; }
    } };
}
