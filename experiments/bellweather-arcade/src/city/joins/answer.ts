import * as T from 'three';
import { ease, facing, flat, type Deed } from './deed';
import { joinSound as S } from './join-sound';

// (task JN1) The telephone. It rings, its receiver jumping, until he comes near. The receiver goes to his ear, he listens, and then it is
// held out to the player: right up to the lens, still talking. Nobody needs the line to know whom it is for.
export const answer: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], R = k.limb(m, 'receiver'), bells = [k.limb(m, 'bellL'), k.limb(m, 'bellR')];
  let mode: 'rings' | 'lifts' | 'listens' | 'offers' | 'back' = 'rings', t = 0, next = .7, rung = 0, shake = 0, talk = 0;
  const from = new T.Vector3(), fromQ = new T.Quaternion(), fromS = new T.Vector3(), home = R ? { p: R.position.clone(), r: R.quaternion.clone(), up: R.parent! } : null;
  const at = new T.Vector3(), turn = new T.Quaternion(), tmp = new T.Vector3(), M = new T.Matrix4();
  const go = (n: typeof mode) => { mode = n; t = 0; if (!R) return; R.getWorldPosition(from); R.getWorldQuaternion(fromQ); R.getWorldScale(fromS); };
  /** by his ear, on the side the lens sees */
  const ear = () => { const z = h.zip(), c = h.camera().position, f = facing(h.zipYaw()), side = new T.Vector3(-f.z, 0, f.x), s = side.dot(tmp.subVectors(c, z)) >= 0 ? 1 : -1; at.copy(z).addScaledVector(side, .34 * s); at.y = z.y + .82; turn.setFromEuler(new T.Euler(0, h.zipYaw() + Math.PI / 2, Math.PI / 2)); return .5; };
  /** held out toward the lens, clear of him */
  const lens = () => { const c = h.camera() as T.PerspectiveCamera, z = h.zip(), d = Math.min(1.7, c.position.distanceTo(z) * .5); c.getWorldDirection(tmp); const right = new T.Vector3(1, 0, 0).applyQuaternion(c.quaternion), up = new T.Vector3(0, 1, 0).applyQuaternion(c.quaternion), w = Math.tan(c.fov * Math.PI / 360) * d;
    at.copy(c.position).addScaledVector(tmp, d).addScaledVector(right, w * .42).addScaledVector(up, -w * .1); M.lookAt(c.position, at, up); turn.setFromRotationMatrix(M).multiply(new T.Quaternion().setFromEuler(new T.Euler(.5, 0, .55))); return .62; };
  const put = (e: number, s: number) => { if (!R) return; const p = tmp.copy(from).lerp(at, e); p.y += Math.sin(e * Math.PI) * .35; const P = R.parent!; P.worldToLocal(p); R.position.copy(p); const pq = P.getWorldQuaternion(new T.Quaternion()).invert(); R.quaternion.copy(fromQ).slerp(turn, e).premultiply(pq); const ps = P.getWorldScale(new T.Vector3()); R.scale.setScalar((fromS.x + (s - fromS.x) * e) / Math.max(.01, ps.x)); };
  /** cut off in the middle: the receiver lies on the telephone again, whoever held it */
  const end = () => { k.look3(null); for (const b of bells) if (b) b.rotation.z = 0; if (!R || !home) return; home.up.add(R); R.position.copy(home.p); R.quaternion.copy(home.r); R.scale.setScalar(1);
    if (!m.body.frozen) return; const white: (T.Material | T.Material[])[] = [], mine = new Set<T.Object3D>(); R.traverse(x => { mine.add(x); }); m.inner.traverse(x => { if (!mine.has(x) && (x as T.Mesh).isMesh) white.push((x as T.Mesh).material); }); if (white.length) R.traverse(x => { if ((x as T.Mesh).isMesh) (x as T.Mesh).material = white[0]; }); };   // (the loss turned the telephone white while this was at his ear)
  return { end, tick(dt) {
    t += dt; shake = Math.max(0, shake - dt); const j = shake > 0 ? Math.sin(q.age * 70) : 0;
    bells.forEach((b, i) => { if (b) b.rotation.z = j * .13 * (i ? -1 : 1); });
    if (mode === 'rings') {
      if (R && home) { R.position.copy(home.p); R.position.y += shake > 0 ? .07 + Math.abs(j) * .07 : 0; R.rotation.set(0, 0, j * .12); }
      if (t >= next && rung < 14) { const far = flat(h.zip(), m.holder.position), v = Math.max(.35, 1 - far / 14) * (rung > 5 ? .6 : 1); S.phone(v); k.wait(() => S.phone(v), 560); shake = 1; rung++; next = t + (rung > 5 ? 4.2 : 2.5); if (rung < 4) k.others(q.t).forEach(o => o.members.forEach(x => { if (flat(x.holder.position, m.holder.position) < 1.6) k.hop(x, .12); })); }
      if (q.age > 1.6 && !h.busy() && !h.riding() && flat(h.zip(), m.holder.position) < Math.max(1.7, m.body.radius + 1.1)) { if (!R) return true; shake = 0; h.root.attach(R); go('lifts'); }
      return;
    }
    if (h.riding()) { if (mode !== 'back') go('back'); }
    if (mode === 'lifts') { put(ease(t / .55), ear()); if (t > .55) go('listens'); }
    else if (mode === 'listens') { put(1, ear()); if (R) R.position.y += Math.sin(q.age * 3) * .01; if (t > talk) { S.murmur(.8); talk = t + 1.5; } if (t > 2.3) { go('offers'); talk = .7; k.look3(h.camera().position); h.bark(q.line, 3); } }
    else if (mode === 'offers') { put(ease(t / .6), lens()); if (t > talk) { S.murmur(1.3); talk = t + 1.35; } if (t > 3.6) { k.look3(null); go('back'); } }
    else { if (!home || !R) return true; home.up.updateWorldMatrix(true, false); at.copy(home.p).applyMatrix4(home.up.matrixWorld); home.up.getWorldQuaternion(turn); put(ease(t / .5), m.holder.scale.x);
      if (t > .5) { k.look3(null); home.up.attach(R); R.position.copy(home.p); R.quaternion.copy(home.r); R.scale.setScalar(1); S.ting(); shake = .15; return true; } }
  } };
};
answer.says = true;
