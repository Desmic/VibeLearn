import * as T from 'three';
import { ease, flat, topOf, type Deed, type JoinMember, type JoinThing } from './deed';
import { joinSound as S } from './join-sound';

// (task JN1) The rooster. He finds the highest thing that was made, gets up on it, and announces the morning; everything jumps and a
// warm light goes over the ground. A higher thing made later has to be stood on too.
export const crow: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], head = k.limb(m, 'head'); let mode: 'looks' | 'goes' | 'crows' | 'down' | 'walks' = 'looks', t = 0, times = 0, best: { m: JoinMember; t: JoinThing } | null = null, bestY = 0, sung = false, legs = 0;
  const from = new T.Vector3(), to = new T.Vector3(), foot = new T.Vector3();
  const highest = () => { let b: { m: JoinMember; t: JoinThing } | null = null, y = h.ground() + .5; for (const o of k.others(q.t)) if (o.t > .8 && h.free(o)) for (const x of o.members) { const top = topOf(x); if (flat(x.holder.position, h.zip()) < 11 && top > y && top < h.ground() + 6.5) { y = top; b = { m: x, t: o }; } } return b ? { b, y } : null; };
  const start = () => { const f = highest(); best = f?.b ?? null; bestY = Math.max(bestY, f?.y ?? 0); m.body.mode = 'owned'; from.copy(m.holder.position); foot.copy(from).setY(h.ground()); mode = 'goes'; t = 0; legs = 0; };
  const perch = () => best && !best.t.gone ? to.set(best.m.holder.position.x, topOf(best.m) - .06, best.m.holder.position.z) : to.copy(from).setY(h.ground());
  const face = () => { const c = h.camera().position; m.holder.rotation.y = Math.atan2(c.x - m.holder.position.x, c.z - m.holder.position.z) - Math.PI / 2 + .5; };
  /** cut off in the middle: down where he set out from, and not stretched */
  const end = () => { m.inner.scale.setScalar(1); if (head) head.rotation.z = 0; if (mode === 'looks' || mode === 'walks') return; m.holder.position.copy(foot); m.body.landed = true; m.body.vel.set(0, 0, 0); k.letGo(m, q.t); };
  return { end, tick(dt) {
    t += dt;
    if (mode === 'looks') { if (q.age > 1.3) start(); return; }
    if (mode === 'goes') {   // three hops, each a little higher
      const n = 3, L = .4, i = Math.min(n - 1, Math.floor(t / L)), u = Math.min(1, t / L - i), a = i / n, b = (i + 1) / n, p = perch(), e = a + (b - a) * ease(u); if (i !== legs) { legs = i; S.clank(.8); }
      m.holder.position.set(from.x + (p.x - from.x) * e, from.y + (p.y - from.y) * e + Math.sin(u * Math.PI) * .55, from.z + (p.z - from.z) * e); if (flat(p, from) > .1) m.holder.rotation.y = Math.atan2(p.x - from.x, p.z - from.z) - Math.PI / 2;
      if (t >= n * L) { mode = 'crows'; t = 0; sung = false; S.clank(); if (best) k.hop(best.m, .1); } return;
    }
    if (mode === 'crows') {
      const p = perch(); m.holder.position.copy(p); face(); const up = ease(t / .45) * (1 - ease((t - 2.1) / .4)); m.inner.scale.set(1 - up * .07, 1 + up * .17, 1 - up * .07); if (head) head.rotation.z = up * .55 + (t > .5 && t < 1.95 ? Math.sin(t * 46) * .03 : 0);
      if (!sung && t > .5) { sung = true; S.crow(); k.glow(p.clone().setY(p.y + 1.6), '#ffcf7a', 9, 2.4); for (const o of k.others(q.t)) o.members.forEach((x, i) => k.wait(() => k.hop(x, .5), 380 + i * 40)); times++; }
      if (t > 1.7 && t - dt <= 1.7 && times === 1 && q.line) h.bark(q.line, 3);
      if (t > 3.4) { mode = 'down'; t = 0; from.copy(m.holder.position); m.inner.scale.setScalar(1); } return;
    }
    if (mode === 'down') { const z = h.zip(), a = Math.atan2(from.x - z.x, from.z - z.z), p = to.set(z.x + Math.sin(a) * 1.5, h.ground(), z.z + Math.cos(a) * 1.5); if (!h.walkable(p.x, p.z)) p.copy(from).setY(h.ground()); const e = ease(t / .7); m.holder.position.lerpVectors(from, p, e).setY(from.y + (p.y - from.y) * e * e + Math.sin(e * Math.PI) * .5);
      if (t > .7) { S.clank(); m.body.mode = h.modeOf(q.t); m.body.landed = true; m.body.vel.set(0, 0, 0); mode = 'walks'; t = 0; } return; }
    if (times >= 3) return true;
    if (t > 7 && !h.riding() && h.free(q.t)) { const f = highest(); if (f && f.y > bestY + .4) start(); else t = 5; }
  } };
};
crow.says = true;
