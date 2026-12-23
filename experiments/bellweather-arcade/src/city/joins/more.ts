import * as T from 'three';
import { ease, facing, flat, type Deed, type JoinMember } from './deed';
import { joinSound as S } from './join-sound';
import { sfx } from '../../sfx';

// (task JN1) Six more short deeds: what lets its stars go, the firework, the star that stays up, the stem of bells he runs along, the
// alarm clock that must be caught, the shy star that goes before him.

/** it lets go of small stars; they fall or drift, and go on shining where they come to rest */
export const strew: Deed = (k, q, w) => {
  const { h } = k, m = q.t.members[0], seed = w.of === 'seed', left: { o: T.Object3D; from: T.Vector3; to: T.Vector3; t: number; secs: number }[] = []; let t = 0, n = Number(w.count ?? 7), wait = seed ? 2.4 : 2;
  let over = 0;
  return { end: () => { for (const x of left) x.o.removeFromParent(); }, tick(dt) {
    t += dt;
    // (the tree drops one by itself, and the rest when he comes against it; the clock goes with the next breath of wind)
    if (n > 0 && t > wait && (seed || n === Number(w.count ?? 7) || flat(h.zip(), m.holder.position) < 1.9)) {
      n--; wait = t + (seed ? .16 : .3); const s = m.holder.scale.x, a = n * 2.4, R = seed ? 1.8 + (n % 4) * .9 : .9 + (n % 3) * .5, o = k.look('star'), p = m.holder.position, from = new T.Vector3(p.x + Math.cos(a) * .7 * s, p.y + m.s.hi * s * (seed ? .85 : .62), p.z + Math.sin(a) * .5 * s), to = new T.Vector3(p.x + Math.cos(a) * R * s, h.ground() + .06, p.z + Math.sin(a) * R * s);
      if (!h.walkable(to.x, to.z)) to.set(p.x + Math.cos(a) * .5, to.y, p.z + Math.sin(a) * .5);
      o.scale.setScalar(seed ? .13 : .2); o.position.copy(from); h.root.add(o); left.push({ o, from, to, t: 0, secs: seed ? 3.6 + (n % 5) * .5 : .7 }); if (seed) { if (n % 3 === 0) sfx.bell(6 - n % 7, .18); } else { m.inner.rotation.z = .05; sfx.pop(); }
      if (seed && n === 0) q.done();
    }
    if (!seed) m.inner.rotation.z *= Math.pow(.02, dt);
    for (const x of left) { if (x.t >= 1) continue; x.t = Math.min(1, x.t + dt / x.secs); const u = x.t, e = seed ? ease(u) : u; x.o.position.lerpVectors(x.from, x.to, e); x.o.position.y = x.from.y + (x.to.y - x.from.y) * (seed ? e : u * u) + (seed ? Math.sin(u * 9) * .16 * (1 - u) : 0); x.o.rotation.set(0, u * 5, seed ? Math.sin(u * 7) * .5 : u * 7); if (u >= 1) { x.o.rotation.set(-1.2, x.from.x, 0); if (!seed) { sfx.bell(3 + left.indexOf(x) % 4, .3); k.glow(x.to, '#fff1a8', .9, .5); } } }
    if (n > 0 || left.some(x => x.t < 1)) return; if (!over) q.done(); over += dt; if (over < 60) return; for (const x of left) x.o.removeFromParent(); return true;
  } };
};
strew.after = true;

/** the firework: a trunk of light goes up, and the crown opens */
export const burst: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], at = new T.Vector3(); let t = 0, open = false, falls = 0;
  return { tick(dt) {
    t += dt; if (h.phase() === 'lost') { m.inner.scale.set(1, 1, 1); m.inner.position.y = 0; return true; }
    const up = ease(t / 1.1), wide = open ? 1 + .16 * Math.sin(Math.min(1, (t - 1.1) / .5) * Math.PI) : .12 + .1 * up; m.inner.scale.set(wide, .25 + .75 * up, wide); if (t - dt <= 0) S.loose();
    if (!open && t > 1.1) { open = true; at.copy(m.holder.position).setY(m.holder.position.y + m.s.hi * m.holder.scale.x * .8); S.crown(); k.glow(at, '#e9ffd0', 13, 5.5); k.glow(at, '#fff1a8', 5, .6); k.bits(at, 22, ['#9be86a', '#d8ff8a', '#fff1a8', '#5fd08a'], .09, 6.5); for (const o of k.others(q.t)) o.members.forEach(x => k.hop(x, .3)); }
    if (open && t > 1.6 + falls * .5 && falls < 7) { falls++; k.bits(at.clone().add(new T.Vector3((falls % 3 - 1) * .9, .2, (falls % 2 - .5) * .9)), 4, ['#9be86a', '#d8ff8a', '#ffcf7a'], .07, 1.1); }
    return t > 6;
  } };
};

/** the new star: it goes up out of his lifted hand and does not come down again */
export const stay: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0]; let t = 0, y = 0, said = false;
  return { tick(dt) {
    t += dt; if (h.phase() === 'lost') { m.body.mode = h.modeOf(q.t); return true; } if (t < 2.2) return; if (!y) { if (!h.free(q.t) || h.riding()) return; y = m.holder.position.y; m.body.mode = 'owned'; sfx.whoosh(); }
    const u = ease((t - 2.2) / 7); m.holder.position.y = y + u * 11; m.holder.scale.setScalar(m.base * (1 - .35 * u)); if (t < 7) k.look3(m.holder.position);
    if (!said && t > 7) { said = true; k.look3(null); h.bark(q.line, 3); } return t > 9.4;   // (its body stays its own: nothing moves it from there)
  } };
};
stay.says = true;

/** a stem of bells: he passes under them and each sounds, the way he goes and as fast as he goes */
export const chime: Deed = (k, q, w) => {
  const { h } = k, m = q.t.members[0], n = Number(w.notes ?? 7), p = new T.Vector3(); let last = -1;
  return { tick() {
    if (h.phase() === 'lost') return true; p.copy(h.zip()); m.holder.worldToLocal(p); const x = (p.x - .1) / 2.1, i = x < 0 || x >= 1 || Math.abs(p.z) > 1.3 ? -1 : Math.floor(x * n);
    if (i !== last && i >= 0) { sfx.bell(i, .55); m.inner.rotation.x = .05; } last = i; m.inner.rotation.x *= .94;
  } };
};

/** the alarm clock: round and round him, ringing, until he has caught it */
export const chase: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], v = new T.Vector3(), to = new T.Vector3(); let t = 0, a = 0, ring = 0;
  const stop = () => { m.inner.rotation.z = 0; m.inner.position.y = 0; m.body.home.copy(m.holder.position); m.body.mode = h.modeOf(q.t); };
  return { tick(dt) {
    t += dt; if (h.phase() === 'lost') { stop(); return true; } if (t < .9) return; const p = m.holder.position, z = h.zip(); if (m.body.mode !== 'owned') { if (!h.free(q.t)) return true; m.body.mode = 'owned'; a = Math.atan2(p.z - z.z, p.x - z.x); }
    if ((t > 4 && flat(p, z) < 1.15) || t > 40) { stop(); sfx.thud(); S.ting(); k.hop(m, .25); k.wait(() => h.bark(q.line, 3), 700); return true; }
    // it keeps away from him while it is fresh, and tires
    a += dt * (1.5 - Math.min(.9, t * .04)); const R = Math.max(1.5, 3.1 - t * .05); to.set(z.x + Math.cos(a) * R, 0, z.z + Math.sin(a) * R); v.subVectors(to, p).setY(0); const d = v.length(), go = Math.min(d, dt * Math.max(1.6, 4.6 - t * .12)); if (d > .01) { v.multiplyScalar(go / d); if (h.walkable(p.x + v.x, p.z + v.z)) p.add(v); else a += dt * 3; m.holder.rotation.y = Math.atan2(-v.z, v.x); }
    p.y = h.ground() - m.s.lo * m.holder.scale.x; m.inner.position.y = Math.abs(Math.sin(t * 13)) * .1; m.inner.rotation.z = Math.sin(t * 13) * .13; if ((ring -= dt) < 0) { ring = .62; S.phone(.45); }
  } };
};
chase.says = true;

/** the shy star: a few steps before him on the way that is still open */
export const lead: Deed = (k, q) => {
  const { h } = k, to = new T.Vector3(), v = new T.Vector3(); let said = false, was: JoinMember | null = null;
  return { tick(dt) {
    const m = q.t.members[0]; if (h.phase() === 'lost') { if (was) m.body.mode = h.modeOf(q.t); return true; } if (q.age < 2.6 || !h.free(q.t)) { was = null; return; }   // (carrying him: the ride moves it)
    if (!was) { was = m; m.body.mode = 'owned'; } const z = h.zip(), p = m.holder.position, P = h.phase() === 'words' ? h.problems().filter(x => !x.solved && h.open(x)).sort((a, b) => Math.hypot(a.p.at[0] - z.x, a.p.at[2] - z.z) - Math.hypot(b.p.at[0] - z.x, b.p.at[2] - z.z))[0] : undefined;
    if (P) v.set(P.p.at[0] - z.x, 0, P.p.at[2] - z.z); else v.subVectors(p, z).setY(0); const d = v.length(); if (d < .05) v.copy(facing(h.zipYaw())); else v.divideScalar(d);
    to.copy(z).addScaledVector(v, P ? Math.min(3.2, Math.max(.8, d)) : 3.2); if (!P && flat(p, z) > 2.4 && flat(p, z) < 6) to.copy(p); if (!h.walkable(to.x, to.z)) to.copy(z).addScaledVector(facing(h.zipYaw()), 1.6);
    const gone = flat(p, to); p.x += (to.x - p.x) * Math.min(1, dt * 1.7); p.z += (to.z - p.z) * Math.min(1, dt * 1.7); p.y += (h.ground() + 1.3 + Math.sin(q.age * 2.1) * .16 - p.y) * Math.min(1, dt * 2); m.inner.rotation.z = Math.sin(q.age * 9) * .06 * Math.min(1, gone); m.body.speed = Math.min(3, gone * 1.7);
    if (!said && q.age > 4 && gone > 1.2 && !h.busy()) { said = true; h.bark(q.line, 2.4); }
  } };
};
lead.says = true;
