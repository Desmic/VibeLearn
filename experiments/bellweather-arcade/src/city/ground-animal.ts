import * as T from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { loaderFor } from '../kit/kit';
import { again } from '../kit/again';
import { GROUND_ANIMAL, type AnimalSpot } from '../worlds/first-words-creatures';
import { matt, softSpot } from './way-door';

// (task WL2) One small golden animal with its own business in the court: it sits on the lip of a flower bed before the water, hops down,
// looks about, goes on. A run toward it startles it, and it is off to the far side. If he stands quite still it comes and sits by him.
// `visit(at)` calls it to a place, where it stays; `home()` gives it back to itself. It casts nothing into the shadow map (that is drawn
// once and kept): a soft spot lies under it.
type Moment = 'hop' | 'startle';
export interface AnimalOpts {
  root: T.Object3D; zip: () => T.Vector3; ground: () => number; walkable: (x: number, z: number) => boolean;
  /** the Warden is here, or the voice is still gone: it hides */
  quiet: () => boolean;
  onSound?: (who: 'animal', what: Moment, at: T.Vector3) => void;
}
type P = { x: number; z: number };
const rnd = (a: number, b: number) => a + Math.random() * (b - a), turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function buildGroundAnimal(o: AnimalOpts) {
  const A = GROUND_ANIMAL, root = new T.Group(); root.name = 'court-animal'; root.userData.noCameraBlock = true; o.root.add(root);
  const spot = softSpot(.62, .95, .5); root.add(spot);
  let obj: T.Object3D | null = null, mix: T.AnimationMixer | null = null, acts: Record<string, T.AnimationAction> = {}, now = 'Idle';
  type Mode = 'sit' | 'go' | 'startle' | 'hidden';
  let mode: Mode = 'sit', t = 0, stay = 8, here = A.start, path: P[] = [], leap: { from: T.Vector3; to: T.Vector3; k: number; secs: number; up: number; then: () => void } | null = null, arrive: (() => void) | null = null, speed: number = A.hop;
  const pos = new T.Vector3(), lastZ = o.zip().clone(); let yaw = 0, run = 0, still = 0, startledAt = -99, clock = 0, hopT = 0, called: P | null = null, asked = -99 /* (task WL2) when it last set out to be there */, by = false, trustAt = -99, was = false, high = 0;

  const spotAt = (s: AnimalSpot) => new T.Vector3(s.at[0], o.ground() + (s.on ?? 0), s.at[1]);
  { const s = A.spots[A.start]; pos.copy(spotAt(s)); high = s.on ?? 0; yaw = s.face ?? 0; }
  void again(() => loaderFor().loadAsync(A.file)).then(d => {
    const seen = new Map<T.Material, T.Material>(); d.scene.traverse(c => { const m = c as T.Mesh; if (!m.isMesh) return; const s = m.material as T.Material; if (!seen.has(s)) seen.set(s, matt(s, A.fill)); m.material = seen.get(s)!; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; });
    obj = SkeletonUtils.clone(d.scene); obj.scale.setScalar(A.scale); mix = new T.AnimationMixer(obj);
    for (const c of d.animations) { const a = mix.clipAction(c); a.enabled = true; a.setEffectiveWeight(c.name === 'Idle' ? 1 : 0); if (c.name === 'Startle') { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; } a.play(); acts[c.name] = a; }
    root.add(obj);
  }).catch(e => console.warn('[ground-animal] did not load', e));

  function clip(name: string, fade = .14, rate = 1) { const a = acts[name], b = acts[now]; if (!a) return; a.timeScale = rate; if (name === now) return; a.enabled = true; a.reset().play(); a.setEffectiveWeight(1); if (b) a.crossFadeFrom(b, fade, false); now = name; }
  // ── the way over the ground he could walk himself: cells of .35 m, the straight pieces kept ──
  const [gx0, gx1, gz0, gz1] = A.ground, C = .35, nx = Math.ceil((gx1 - gx0) / C) + 1, nz = Math.ceil((gz1 - gz0) / C) + 1, X = (i: number) => gx0 + (i % nx) * C, Z = (i: number) => gz0 + Math.floor(i / nx) * C;
  const near = (p: P) => Math.min(nx - 1, Math.max(0, Math.round((p.x - gx0) / C))) + nx * Math.min(nz - 1, Math.max(0, Math.round((p.z - gz0) / C)));
  /** Zip himself is walked round, too */
  function wayTo(to: P): P[] | null {
    const z = o.zip(), ok = new Int8Array(nx * nz).fill(-1), free = (i: number) => ok[i] >= 0 ? ok[i] === 1 : !!(ok[i] = o.walkable(X(i), Z(i)) && Math.hypot(X(i) - z.x, Z(i) - z.z) > .9 ? 1 : 0);
    const a = near(pos), goal = near(to), prev = new Int32Array(nx * nz).fill(-1), Q = [a]; prev[a] = a; let best = a, bd = 1e9;
    for (let h = 0; h < Q.length; h++) { const c = Q[h], i = c % nx, j = (c - i) / nx, d = Math.hypot(X(c) - to.x, Z(c) - to.z); if (d < bd) { bd = d; best = c; } if (c === goal) break;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = i + di, v = j + dj; if (u < 0 || v < 0 || u >= nx || v >= nz) continue; const n = v * nx + u; if (prev[n] < 0 && free(n) && (!di || !dj || (free(j * nx + u) && free(v * nx + i)))) { prev[n] = c; Q.push(n); } } }
    if (best === a) return bd < .5 ? [] : null; const pts: P[] = []; for (let c = best; c !== a; c = prev[c]) pts.push({ x: X(c), z: Z(c) }); pts.reverse();
    const clear = (p: P, q: P) => { const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(d / .2); for (let k = 1; k < n; k++) { const x = p.x + (q.x - p.x) * k / n, y = p.z + (q.z - p.z) * k / n; if (!o.walkable(x, y) || Math.hypot(x - z.x, y - z.z) < .8) return false; } return true; };
    const out: P[] = []; let from: P = { x: pos.x, z: pos.z }; for (let k = 0; k < pts.length;) { let far = k; for (let m = pts.length - 1; m > k; m--) if (clear(from, pts[m])) { far = m; break; } out.push(pts[far]); from = pts[far]; k = far + 1; }
    return out;
  }
  const jump = (to: T.Vector3, then: () => void) => { const d = pos.distanceTo(to); leap = { from: pos.clone(), to, k: 0, secs: Math.max(.34, d / 3.4), up: .22 + Math.max(0, to.y - pos.y) * .5, then }; yaw = d > .2 ? Math.atan2(to.x - pos.x, to.z - pos.z) : yaw; clip('Hop', .08, .5 / leap.secs); };
  const sit = (secs: number) => { mode = 'sit'; t = 0; stay = secs; path = []; arrive = null; clip('Idle', .22); };
  function go(to: P, at: number, then: () => void) {
    speed = at; const start = () => { const w = wayTo(to); if (!w) { sit(rnd(2, 4)); return; } mode = 'go'; t = 0; path = w; arrive = then; clip('Hop', .1, speed / A.hop); };
    if (high > .1) { const s = A.spots[here], f = s.from ?? s.at; mode = 'go'; path = []; arrive = null; jump(new T.Vector3(f[0], o.ground(), f[1]), () => { high = 0; start(); }); } else start();
  }
  function toSpot(i: number, at: number) {
    const s = A.spots[i], f = s.on ? s.from ?? s.at : s.at;
    go({ x: f[0], z: f[1] }, at, () => { here = i; by = false; const done = () => { high = s.on ?? 0; if (s.face !== undefined) yaw = s.face; sit(rnd(...s.secs)); };
      // (someone may stand where it wanted to be: it stays as near as it came)
      if (s.on && Math.hypot(pos.x - f[0], pos.z - f[1]) < .8) jump(spotAt(s), done); else sit(rnd(3, 6)); });
  }
  const other = (far: boolean) => { const z = o.zip(); let best = here, bv = -1e9; A.spots.forEach((s, i) => { if (i === here && high > .1) return; const d = Math.hypot(s.at[0] - z.x, s.at[1] - z.z), v = far ? d + Math.random() * 2 : (i === here ? -9 : Math.random() * 4) - (d < 2.2 ? 6 : 0) + (s.on ? 1.2 : 0); if (v > bv) { bv = v; best = i; } }); return best; };
  const scared = () => { startledAt = clock; mode = 'startle'; t = 0; by = false; path = []; leap = null; clip('Startle', .06); o.onSound?.('animal', 'startle', pos); };

  function tick(dt: number) {
    if (!obj || !mix || dt <= 0) return; clock += dt; t += dt;
    const z = o.zip(), v = Math.min(9, Math.hypot(z.x - lastZ.x, z.z - lastZ.z) / dt); run += (v - run) * Math.min(1, dt * 7); lastZ.copy(z); still = v < .12 ? still + dt : 0;
    const quiet = o.quiet(), dx = z.x - pos.x, dz = z.z - pos.z, d = Math.hypot(dx, dz);
    if (quiet !== was) { was = quiet; by = false; if (quiet) go({ x: A.hide[0], z: A.hide[1] }, A.flee, () => { mode = 'hidden'; }); else { root.visible = true; here = 1; toSpot(1, A.hop); } }
    if (quiet && (mode === 'hidden' || t > 9 || mode === 'sit')) { mode = 'hidden'; root.visible = false; return; }
    if (!quiet && !leap && mode !== 'startle' && clock - startledAt > A.startle.again && (d < A.startle.touch && run > .5 || d < A.startle.run && run > A.startle.speed)) scared();

    if (leap) { const L = leap; L.k = Math.min(1, L.k + dt / L.secs); pos.lerpVectors(L.from, L.to, L.k); pos.y += Math.sin(L.k * Math.PI) * L.up; if (L.k >= 1) { leap = null; pos.copy(L.to); o.onSound?.('animal', 'hop', pos); L.then(); } }
    else if (mode === 'startle') { yawTo(Math.atan2(dx, dz), dt, 9); if (t > 1.35) toSpot(called ? here : other(true), A.flee); }
    else if (mode === 'go') {
      const p = path[0]; if (!p) { const f = arrive; arrive = null; if (f) f(); else sit(3); }
      else { const ax = p.x - pos.x, az = p.z - pos.z, l = Math.hypot(ax, az), step = speed * dt; yawTo(Math.atan2(ax, az), dt, 10); if (l <= step) { pos.x = p.x; pos.z = p.z; path.shift(); } else { pos.x += ax / l * step; pos.z += az / l * step; } pos.y = o.ground();
        hopT += dt * speed / A.hop; if (hopT > .5) { hopT -= .5; o.onSound?.('animal', 'hop', pos); }
        if (t > 14) sit(3); }
    } else if (mode === 'sit') {
      if (!high && (d < 5 || by)) yawTo(Math.atan2(dx, dz), dt, 2.2);
      // (task WL2) sent home while still on its way, it only pauses there and gets up again; and a place it cannot come to is asked for again after `retry` s, not every second
      if (called) { if (t > 1 && clock - asked > A.retry && Math.hypot(called.x - pos.x, called.z - pos.z) > .9) { asked = clock; go(called, A.hop, () => sit(called ? 1e9 : rnd(1, 3))); } }
      else if (by) { if (d > 3.4 || (still > 0 ? t > 16 : t > 5)) { by = false; toSpot(other(false), A.hop); } }
      else if (still > A.trust.secs && d < A.trust.near && d > A.trust.sits && clock - trustAt > A.trust.rest && t > 1.2) {   // he is quite still: it comes to him
        trustAt = clock; const c = { x: z.x - dx / d * A.trust.sits, z: z.z - dz / d * A.trust.sits }; go(c, A.hop, () => { sit(12); by = true; }); }
      else if (t > stay) toSpot(other(false), A.hop);
    }
    mix.update(dt); obj.position.copy(pos); obj.rotation.y = shown = shown + turn(yaw - shown) * Math.min(1, dt * 9);
    { const floor = leap ? Math.min(leap.from.y, leap.to.y) : pos.y, up = pos.y - floor; spot.position.set(pos.x, floor + .02, pos.z); spot.rotation.y = shown; const k = Math.max(.45, 1 - up); spot.scale.set(k, 1, k); }
  }
  let shown = yaw;
  const yawTo = (to: number, dt: number, rate: number) => { yaw += turn(to - yaw) * Math.min(1, dt * rate); };
  return { root, tick,
    /** called to a place (someone feeds it, he stands like furniture): it goes there and stays until `home` */
    visit: (at: { x: number; z: number }) => { called = { x: at.x, z: at.z }; asked = -99; if (mode === 'sit') t = Math.max(t, 1.1); },
    home: () => { if (!called) return; called = null; if (mode === 'sit') { by = false; stay = t + rnd(1, 3); } },
    /** where it is now, and whether it has sat down (a turn that called it can wait for that) */ at: () => pos, get sitting() { return mode === 'sit' && !leap; },
    get state() { return { ready: !!obj, mode, here, by, called: !!called, high, clip: now, at: pos.toArray().map(q => +q.toFixed(2)), shown: root.visible }; },
    scare: scared,
  };
}
export type GroundAnimal = ReturnType<typeof buildGroundAnimal>;
