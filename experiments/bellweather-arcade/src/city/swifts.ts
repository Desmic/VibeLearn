import * as T from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { loaderFor } from '../kit/kit';
import { again } from '../kit/again';
import { SWIFTS } from '../worlds/first-words-creatures';
import { matt } from './way-door';

// (task WL2) The court's swifts. A string of them clings under the edge of the stone passage and to the nest wall; every so often they
// drop off, pour in low over the court, out over the rail and up along the water, round behind the great tree and home. A run beneath
// them scatters them. A second flock is always up, further off, against the water. When the Warden comes they all go over the water and
// the air is empty; after the voice is back one comes home alone, and then the rest.
// They cast nothing into the shadow map (it is drawn once and kept).
type Moment = 'pass' | 'land' | 'scatter';
export interface SwiftOpts {
  root: T.Object3D; camera: () => T.Camera; zip: () => T.Vector3; ground: () => number; tier: 'low' | 'medium' | 'high';
  /** no bird is about: the Warden is here, or the voice is still gone */
  quiet: () => boolean;
  /** a directed film or scene is on: they cling and wait */
  still?: () => boolean;
  onSound?: (who: 'swift', what: Moment, at: T.Vector3) => void;
}
type Mode = 'cling' | 'fly' | 'land' | 'leave' | 'gone';
const rnd = (a: number, b: number) => a + Math.random() * (b - a), clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export function buildSwifts(o: SwiftOpts) {
  const S = SWIFTS, root = new T.Group(); root.name = 'court-swifts'; root.userData.noCameraBlock = true; o.root.add(root);
  const loop = (pts: readonly (readonly [number, number, number])[]) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), true, 'centripetal'); c.arcLengthDivisions = 400; const L = c.getLength(); c.updateArcLengths(); return { c, L }; };
  const way = loop(S.way), far = loop(S.farWay);
  interface Seat { at: T.Vector3; q: T.Quaternion; out: T.Vector3; taken: boolean }
  const seats: Seat[] = [], UP = new T.Vector3(0, 1, 0), m4 = new T.Matrix4(), O = new T.Vector3();
  const seat = (x: number, y: number, z: number, out: T.Vector3, roll: number, yaw = 0) => {
    // +z of the bird toward the wall, its head up, .05 m off it
    const q = new T.Quaternion().setFromRotationMatrix(m4.lookAt(out.clone().negate(), O, UP));
    q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), roll)).multiply(new T.Quaternion().setFromAxisAngle(UP, yaw));
    seats.push({ at: new T.Vector3(x, y, z).addScaledVector(out, .06 + Math.abs(yaw) * .1), q, out, taken: false });
  };
  for (const p of S.perches) seat(...p.at, new T.Vector3(p.out[0], 0, p.out[1]).normalize(), p.roll, p.yaw);

  interface Bird { obj: T.Object3D; mix: T.AnimationMixer; fly: T.AnimationAction; glide: T.AnimationAction; perch: T.AnimationAction; mode: Mode; seat: Seat | null; pos: T.Vector3; vel: T.Vector3; acc: T.Vector3; u: number; off: T.Vector3; ph: number; wait: number; t: number; w: [number, number, number]; from: T.Vector3; v0: T.Vector3; q0: T.Quaternion; speed: number; passed: boolean }
  const birds: Bird[] = [];
  let clock = 0, state: 'rest' | 'out' = 'rest', next = S.first, was = false, leaving = -1, ready = false, wallAsked = 0, soundAt = -9, lastZ = o.zip().clone(), run = 0, scattered = 0;
  const say = (what: Moment, at: T.Vector3, gap = .25) => { if (clock - soundAt < gap) return; soundAt = clock; o.onSound?.('swift', what, at); };

  // ── the far flock: one draw, wings by two shapes ──
  let flock: T.InstancedMesh | null = null, shaper: T.Mesh | null = null; const farN = S.farCount[o.tier], fr = Array.from({ length: farN }, () => ({ lag: Math.random() * 13 + (Math.random() < .25 ? 9 : 0), off: new T.Vector3(rnd(-2.4, 2.4), rnd(-1.5, 1.5), rnd(-2.4, 2.4)), ph: Math.random() * 9, beat: rnd(17, 23), size: rnd(.85, 1.15) }));
  let farU = Math.random() * far.L, farAway = 0;
  void again(() => loaderFor().loadAsync(S.files.far)).then(d => {
    let src: T.Mesh | null = null; d.scene.traverse(c => { if (!src && (c as T.Mesh).isMesh) src = c as T.Mesh; }); if (!src) return; const sm = src as T.Mesh;
    const mat = matt(sm.material as T.Material, S.farFill);
    flock = new T.InstancedMesh(sm.geometry, mat, farN); flock.name = 'court-swifts-far'; flock.frustumCulled = false; flock.castShadow = flock.receiveShadow = false; flock.morphTargetInfluences = [0, 0];
    shaper = new T.Mesh(sm.geometry, mat); shaper.morphTargetInfluences = [0, 0]; for (let i = 0; i < farN; i++) flock.setMorphAt(i, shaper as any); tickFar(0); root.add(flock);
  }).catch(e => console.warn('[swifts] the far flock did not load', e));

  void again(() => loaderFor().loadAsync(S.files.near)).then(d => {
    const mats = new Map<T.Material, T.Material>(), clip = (n: string) => d.animations.find(a => a.name === n)!;
    d.scene.traverse(c => { const m = c as T.Mesh; if (!m.isMesh) return; const s = m.material as T.Material; if (!mats.has(s)) mats.set(s, matt(s, S.fill)); m.material = mats.get(s)!; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; });
    for (let i = 0; i < S.count[o.tier]; i++) {
      const obj = SkeletonUtils.clone(d.scene); obj.name = 'court-swift'; obj.scale.setScalar(S.scale); const mix = new T.AnimationMixer(obj), act = (n: string, w: number) => { const a = mix.clipAction(clip(n)); a.play(); a.setEffectiveWeight(w); a.time = Math.random() * a.getClip().duration; return a; };
      const b: Bird = { obj, mix, fly: act('Fly', 0), glide: act('Glide', 0), perch: act('Perch', 1), mode: 'cling', seat: null, pos: new T.Vector3(), vel: new T.Vector3(), acc: new T.Vector3(), u: 0, off: new T.Vector3(), ph: Math.random() * 9, wait: 0, t: 0, w: [0, 0, 1], from: new T.Vector3(), v0: new T.Vector3(), q0: new T.Quaternion(), speed: rnd(...S.speed), passed: false };
      b.off.set(rnd(-1, 1) * S.spread[0], rnd(-1, 1) * S.spread[1], rnd(-1, 1) * S.spread[2]); birds.push(b); root.add(obj); settle(b);
    }
    ready = true; if (o.quiet()) { was = true; for (const b of birds) vanish(b); farAway = 9; }
  }).catch(e => console.warn('[swifts] did not load', e));

  function freeSeat() { const s = seats.filter(x => !x.taken); return s.length ? s[Math.floor(Math.random() * s.length)] : null; }
  function settle(b: Bird) { const s = b.seat ?? freeSeat(); if (!s) { b.u = Math.random() * way.L; at(way, b.u, b.pos); b.vel.copy(tan).multiplyScalar(b.speed); b.mode = 'fly'; return; } s.taken = true; b.seat = s; b.mode = 'cling'; b.pos.copy(s.at); b.obj.position.copy(s.at); b.obj.quaternion.copy(s.q); b.vel.set(0, 0, 0); weigh(b, 0, 0, 1, 1); }
  function vanish(b: Bird) { b.mode = 'gone'; b.obj.visible = false; if (b.seat) { b.seat.taken = false; b.seat = null; } }
  const tan = new T.Vector3(), goal = new T.Vector3(), want = new T.Vector3(), tmp = new T.Vector3(), up = new T.Vector3(), q = new T.Quaternion();
  const at = (l: typeof way, u: number, out: T.Vector3) => { const k = ((u % l.L) + l.L) % l.L / l.L; l.c.getPointAt(k, out); l.c.getTangentAt(k, tan); return out; };
  const nearest = (p: T.Vector3) => { let best = 0, d = 1e9; for (let i = 0; i < 80; i++) { const u = i / 80 * way.L; const e = at(way, u, tmp).distanceToSquared(p); if (e < d) { d = e; best = u; } } return best; };
  function weigh(b: Bird, f: number, g: number, p: number, k: number) { const w = b.w; w[0] += (f - w[0]) * k; w[1] += (g - w[1]) * k; w[2] += (p - w[2]) * k; b.fly.setEffectiveWeight(w[0]); b.glide.setEffectiveWeight(w[1]); b.perch.setEffectiveWeight(w[2]); }
  /** off the wall: out and a little down, then into its beat */
  function drop(b: Bird, hard = false) { if (b.mode !== 'cling' || !b.seat) return; const s = b.seat; s.taken = false; b.seat = null; b.mode = 'fly'; b.t = 0; b.passed = false; b.vel.copy(s.out).multiplyScalar(hard ? 6.5 : 3.6).add(tmp.set(rnd(-2.4, 2.4), hard ? rnd(-.5, 2.5) : -1.6, 0)); b.pos.addScaledVector(s.out, .1); b.u = nearest(b.pos) + (hard ? rnd(1, 9) : rnd(0, 4)); b.speed = rnd(...S.speed) + (hard ? 1.6 : 0); }
  function sendOut(hard = false, near?: (b: Bird) => boolean) { let i = 0; for (const b of birds) if (b.mode === 'cling') { if (near?.(b)) { b.wait = Math.random() * .16; } else b.wait = (hard ? .25 : 0) + S.string / 8 * i++ + Math.random() * .2; b.t = -1; } state = 'out'; next = rnd(...S.out); }

  function steer(b: Bird, dt: number, away: T.Vector3 | null) {
    const sp = away ? S.leave.speed : b.speed + Math.sin(clock * .7 + b.ph) * .7;
    if (away) want.copy(away).sub(b.pos).normalize().multiplyScalar(sp);
    else {
      b.u += sp * dt; at(way, b.u, goal); goal.x += b.off.x * (1 + .4 * Math.sin(clock * .9 + b.ph)); goal.y += b.off.y + .35 * Math.sin(clock * 1.7 + b.ph * 2); goal.z += b.off.z * (1 + .4 * Math.cos(clock * .8 + b.ph));
      want.copy(tan).multiplyScalar(sp).add(tmp.copy(goal).sub(b.pos).multiplyScalar(1.5).clampLength(0, 6.5));
    }
    // never into the lens, never into heads
    const e = o.camera().position; tmp.copy(b.pos).addScaledVector(b.vel, .25).sub(e); const d = tmp.length(); if (d < S.lens + 1.2) want.addScaledVector(tmp.normalize(), (S.lens + 1.2 - d) * 9);
    const lowest = o.ground() + S.low; if (b.pos.y < lowest + .7 && Math.hypot(b.pos.x, b.pos.z) < 14) want.y += (lowest + .7 - b.pos.y) * 5;
    tmp.copy(want).sub(b.vel).clampLength(0, 21); b.acc.lerp(tmp, Math.min(1, dt * 7)); b.vel.addScaledVector(b.acc, dt * 1.9).clampLength(2.5, 17); b.pos.addScaledVector(b.vel, dt);
    // it leans into its turn, as a thing held up by its wings does
    up.set(0, 9.8, 0).addScaledVector(b.acc, .85); q.setFromRotationMatrix(m4.lookAt(tmp.copy(b.vel).normalize(), O, up.normalize()));
    b.obj.position.copy(b.pos); b.obj.quaternion.slerp(q, 1 - Math.exp(-dt * 11));
    // beats in bursts, and glides between; climbing it always beats
    const beat = b.t < .9 || b.vel.y > 1.6 || !!away || Math.sin(clock * 1.55 + b.ph * 3) > -.1; weigh(b, beat ? 1 : 0, beat ? 0 : 1, 0, 1 - Math.exp(-dt * 9));
  }
  function goHome(b: Bird) { const s = freeSeat(); if (!s) return false; s.taken = true; b.seat = s; b.mode = 'land'; b.t = -1; return true; }
  function land(b: Bird, dt: number) {
    const s = b.seat!, LAST = .62;
    if (b.t < 0) {   // toward a point before its place, below it: it swings up onto the wall
      goal.copy(s.at).addScaledVector(s.out, 2.1); goal.y -= .5; const d = b.pos.distanceTo(goal);
      if (d < 1.1) { b.t = 0; b.from.copy(b.pos); b.v0.copy(b.vel); b.q0.copy(b.obj.quaternion); return; }
      want.copy(goal).sub(b.pos).normalize().multiplyScalar(Math.min(8.5, 3.2 + d * .9)); tmp.copy(want).sub(b.vel).clampLength(0, 24); b.acc.lerp(tmp, Math.min(1, dt * 8)); b.vel.addScaledVector(b.acc, dt * 2.4); b.pos.addScaledVector(b.vel, dt);
      up.set(0, 9.8, 0).addScaledVector(b.acc, .8); q.setFromRotationMatrix(m4.lookAt(tmp.copy(b.vel).normalize(), O, up.normalize())); b.obj.position.copy(b.pos); b.obj.quaternion.slerp(q, 1 - Math.exp(-dt * 10)); weigh(b, d > 5 ? .4 : 1, d > 5 ? .6 : 0, 0, 1 - Math.exp(-dt * 8)); return;
    }
    b.t += dt; const k = clamp(b.t / LAST), k2 = k * k, k3 = k2 * k;
    // a curve from its flight to the wall, arriving upward and slow
    b.pos.copy(b.from).multiplyScalar(2 * k3 - 3 * k2 + 1).addScaledVector(b.v0, (k3 - 2 * k2 + k) * LAST).addScaledVector(s.at, -2 * k3 + 3 * k2).addScaledVector(tmp.set(-s.out.x * .8, 1.1, -s.out.z * .8), (k3 - k2) * LAST);
    b.obj.position.copy(b.pos); b.obj.quaternion.copy(b.q0).slerp(s.q, clamp(k * 1.15) ** 1.4); weigh(b, 1 - clamp((k - .55) / .45), 0, clamp((k - .55) / .45), 1);
    if (k >= 1) { settle(b); b.t = 0; say('land', b.pos); }
  }
  function tickFar(dt: number) {
    if (!flock || !shaper) return; farU += dt * S.farSpeed; const e = o.camera().position;
    if (farAway > 0 || was) farAway = was ? Math.min(S.leave.secs, farAway + dt) : Math.max(0, farAway - dt * 1.5); flock.visible = farAway < S.leave.secs;
    if (!flock.visible) return; const k = farAway / S.leave.secs;
    for (let i = 0; i < farN; i++) { const f = fr[i]; at(far, farU - f.lag, tmp); const w = .8 + .5 * Math.sin(clock * .5 + f.ph); tmp.addScaledVector(f.off, w); tmp.y += .5 * Math.sin(clock * 1.3 + f.ph); want.copy(tan); if (k > 0) { tmp.x += k * k * 60; tmp.y += k * k * 26; tmp.z -= k * k * 22; want.add(goal.set(1.4, .5, -.5).multiplyScalar(k * 2)).normalize(); }
      up.set(Math.sin(clock * .8 + f.ph) * .45, 1, Math.cos(clock * .7 + f.ph) * .45).normalize(); q.setFromRotationMatrix(m4.lookAt(want, O, up)); const d = tmp.distanceTo(e), s = S.farScale * f.size * (1 - clamp((k - .7) / .3)) * clamp((d - 5) / 3); flock.setMatrixAt(i, m4.compose(tmp, q, up.setScalar(Math.max(.001, s))));
      const beat = Math.sin(clock * 1.2 + f.ph * 2) > -.35 || k > 0 ? Math.sin(clock * f.beat + f.ph) : .22; shaper.morphTargetInfluences![0] = Math.max(0, beat); shaper.morphTargetInfluences![1] = Math.max(0, -beat); flock.setMorphAt(i, shaper as any); }
    flock.instanceMatrix.needsUpdate = true; if (flock.morphTexture) flock.morphTexture.needsUpdate = true;
  }
  /** the nest wall is loaded with the place, some time after: its face is found by a ray for each spot */
  function askWall() {
    const w = o.root.parent ? topOf(o.root).getObjectByName(S.wall.name) : null; if (!w) return false; w.updateWorldMatrix(true, true); const R = new T.Raycaster();
    const near = (w as T.LOD).isLOD ? (w as T.LOD).levels[0].object : w;
    for (const [z, y] of S.wall.spots) { R.set(tmp.set(S.wall.from, y, z).clone(), new T.Vector3(-1, 0, 0)); const h = R.intersectObject(near, true)[0]; if (h && h.point.x < -8.6) seat(h.point.x, y, z, new T.Vector3(1, 0, 0), rnd(-.42, .42), rnd(-.4, .4)); }
    return true;
  }
  const topOf = (x: T.Object3D) => { let t = x; while (t.parent) t = t.parent; return t; };
  const awayTo = new T.Vector3(...S.leave.to);

  function tick(dt: number) {
    clock += dt; const z = o.zip(); if (dt > 0) run += (Math.min(9, Math.hypot(z.x - lastZ.x, z.z - lastZ.z) / dt) - run) * Math.min(1, dt * 6); lastZ.copy(z);
    if (wallAsked >= 0 && clock > wallAsked) wallAsked = askWall() ? -1 : clock + 1.5;
    const quiet = o.quiet(), still = !!o.still?.();
    if (quiet !== was) { was = quiet;
      if (quiet) { leaving = 0; for (const b of birds) if (b.mode !== 'gone') { if (b.mode === 'cling') { drop(b, true); } else if (b.seat) { b.seat.taken = false; b.seat = null; } b.mode = 'leave'; b.t = 0; b.wait = Math.random() * .35; } const c = birds.find(b => b.mode === 'leave'); if (c) say('scatter', c.pos); }
      else { leaving = -1; state = 'out'; next = S.back.after + 14; birds.forEach((b, i) => { b.mode = 'fly'; b.t = 0; b.wait = i ? S.back.after + i * S.back.apart : .4; b.pos.set(...S.back.from).add(tmp.set(rnd(-3, 3), rnd(-2, 2), rnd(-3, 3))); b.u = nearest(b.pos); b.vel.set(-6, -1, 3); b.obj.visible = false; }); } }
    tickFar(dt); if (!ready) return;
    if (leaving >= 0) leaving += dt;
    if (!quiet) {
      next -= dt;
      if (state === 'rest' && next <= 0 && !still) sendOut();
      // he runs beneath the ones that cling
      if (run > S.scatter.speed && !still && clock - scattered > 2) { const near = (b: Bird) => b.mode === 'cling' && b.wait <= 0 && Math.hypot(b.pos.x - z.x, b.pos.z - z.z) < S.scatter.within; const first = birds.find(near); if (first) { scattered = clock; say('scatter', first.pos); sendOut(true, near); } }
      if (state === 'out' && next <= 0) { state = 'rest'; next = rnd(...S.rest); }
    }
    for (const b of birds) {
      if (b.mode === 'gone') continue;
      if (b.wait > 0) { b.wait -= dt; if (b.wait > 0 && b.mode !== 'leave') { if (b.mode === 'cling') b.mix.update(dt); continue; } if (b.mode === 'cling' && b.t < 0) drop(b, clock - scattered < .6); b.obj.visible = true; }
      if (b.mode === 'cling') { b.mix.update(dt); continue; }
      if (b.mode === 'leave') { b.t += dt; steer(b, dt, awayTo); if (b.t > S.leave.secs || b.pos.x > 62) vanish(b); b.mix.update(dt); continue; }
      if (b.mode === 'land') land(b, dt);
      else { b.t += dt; steer(b, dt, null);
        const h = Math.hypot(b.pos.x - z.x, b.pos.z - z.z); if (h < 3.2 && !b.passed) { b.passed = true; say('pass', b.pos, .5); } else if (h > 9) b.passed = false;
        // time to go home, and coming in over the court: the first free place
        const k = ((b.u % way.L) + way.L) % way.L; if ((state === 'rest' || still) && b.t > 3 && b.pos.z > -1.5 && b.pos.x < 6 && b.pos.x > -9 && k < way.L * .3) goHome(b); }
      b.mix.update(dt);
    }
  }
  return { root, tick,
    get state() { return { ready, mode: state, next: +next.toFixed(1), seats: seats.length, birds: birds.map(b => b.mode), quiet: was, far: !!flock?.visible, at: birds.map(b => b.pos.toArray().map(v => +v.toFixed(1))) }; },
    /** for the probe: send them out now, call them home now */
    out: () => sendOut(), home: () => { state = 'rest'; next = 30; },
  };
}
export type Swifts = ReturnType<typeof buildSwifts>;
