import * as T from 'three';
import { ease, flat, type Deed } from './deed';
import { joinSound as S } from './join-sound';

// (task JN1) The birdbath, the birdhouse: small birds come to it out of the sky, one by one, and stay as long as it stands. When he
// comes close in a hurry they go up, and come down again behind him.
export const flock: Deed = (k, q, w) => {
  const { h } = k, m = q.t.members[0], most = Number(w.count ?? 5), birds: { o: T.Object3D; from: T.Vector3; to: T.Vector3; t: number; secs: number; up: number; hop: number }[] = [], was = h.zip().clone(); let t = 0, next = 2.2;
  const clear = () => { for (const b of birds) b.o.removeFromParent(); };
  return { end: clear, tick(dt) {
    t += dt;
    const c = m.holder.position, s = m.holder.scale.x, z = h.zip(), pace = dt > 0 ? flat(z, was) / dt : 0; was.copy(z);
    if (birds.length < most && t > next) {
      next = t + 1.3 + (birds.length % 3) * .7; const i = birds.length, a = 1.1 + i * 2.4, R = (m.s.r + .35 + (i % 3) * .3) * s, to = new T.Vector3(c.x + Math.cos(a) * R, h.ground(), c.z + Math.sin(a) * R);
      if (h.walkable(to.x, to.z)) { const o = k.look('bird'); o.scale.setScalar(.42); o.position.set(to.x + 7, to.y + 7, to.z - 9); h.root.add(o); birds.push({ o, from: o.position.clone(), to, t: 0, secs: 2.2, up: 0, hop: 1 + i }); } else birds.push({ o: new T.Group(), from: to, to, t: 1, secs: 1, up: 0, hop: 1e9 });
    }
    for (const b of birds) {
      if (b.t < 1) { b.t = Math.min(1, b.t + dt / b.secs); const u = ease(b.t), d = Math.atan2(b.to.x - b.from.x, b.to.z - b.from.z) - Math.PI / 2; b.o.position.lerpVectors(b.from, b.to, u); b.o.position.y += Math.sin(t * 17) * .05 * (1 - b.t); b.o.rotation.set(0, d, .35 * (1 - b.t)); if (b.t >= 1) S.cheep(birds.indexOf(b) % 4); continue; }
      if (b.up <= 0 && pace > 2 && flat(z, b.to) < 1.3) { b.up = 1.9; S.cheep(3); }
      if (b.up > 0) { b.up -= dt; const u = 1 - Math.max(0, b.up) / 1.9; b.o.position.y = b.to.y + Math.sin(u * Math.PI) * 2.3; b.o.position.x = b.to.x + Math.sin(u * Math.PI * 2) * .7; b.o.rotation.y += dt * 4; continue; }
      b.hop -= dt; if (b.hop < 0) { b.hop = 2 + (b.o.id % 5) * .8; b.o.rotation.y += .9; } b.o.position.copy(b.to); b.o.position.y += b.hop < .22 ? Math.sin(b.hop / .22 * Math.PI) * .14 : 0;
    }
  } };
};
