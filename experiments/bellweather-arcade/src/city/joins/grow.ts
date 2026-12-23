import * as T from 'three';
import { back, facing, flat, type Deed } from './deed';
import { joinSound as S } from './join-sound';
import { sfx } from '../../sfx';

// (task JN1) The acorn. A moment of nothing; then an entire oak, all at once. It has nowhere to put itself, leans, and lies down along
// his facing, over whatever he made there, and never over anybody. What lies across a gap is a bridge.
const FLAT = Math.PI / 2 - .07;
/** never onto anybody: as near to `dir` as it can lie with nobody of the street under it and his own body clear of it */
function clearOf(top: T.Object3D, at: T.Vector3, him: T.Vector3, dir: T.Vector3, len: number, crown: number, walkable: (x: number, z: number) => boolean) {
  while (top.parent) top = top.parent; const folk: T.Vector3[] = [him]; top.traverseVisible(x => { if (x.userData.person) folk.push(x.getWorldPosition(new T.Vector3())); });
  let best = dir.clone(), least = Infinity; const base = Math.atan2(dir.x, dir.z);
  for (const off of [0, .3, -.3, .6, -.6, .9, -.9, 1.25, -1.25, 1.6, -1.6, 2, -2]) {
    const x = Math.sin(base + off), z = Math.cos(base + off); let bad = Math.abs(off) * .4;
    for (const f of folk) { const along = (f.x - at.x) * x + (f.z - at.z) * z, side = Math.abs((f.x - at.x) * z - (f.z - at.z) * x); if (along > .3 && along < len + crown && side < (along > len * .5 ? crown : .8)) bad += 10; }
    if (!walkable(at.x + x * len * .6, at.z + z * len * .6)) bad += 2;
    if (bad < least) { least = bad; best = new T.Vector3(x, 0, z); }
  }
  dir.copy(best);
}
export const grow: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], crack = k.limb(m, 'crack'), dir = new T.Vector3(), from = new T.Vector3(), len = 5.6; let t = 0, oak: T.Object3D | null = null, mode: 'waits' | 'up' | 'falls' | 'lies' | 'bridge' | 'off' = 'waits', said = false, size = 1, way: T.Group | null = null;
  return { tick(dt) {
    t += dt; const at = m.holder.position;
    if (mode === 'waits') {
      crack?.scale.set(1, .16 + .84 * Math.min(1, t / 2.6), 1);
      if (!said && t > .9) { said = true; h.bark(q.line, 2.2); } m.inner.rotation.z = t > 1.9 ? Math.sin(t * 55) * .1 * (t - 1.9) : 0; if (t > 1.9 && t - dt <= 1.9) S.crack(.9);
      if (!oak && t > .5) { oak = k.look('oak'); oak.scale.setScalar(.001); oak.position.copy(at); h.root.add(oak); }   // (grown and first drawn in the stillness, a speck behind the acorn, so its coming does not stop the picture)
      if (t < 2.7) return;
      mode = 'up'; t = 0; size = Math.max(.7, Math.min(1.35, m.holder.scale.x)); m.inner.rotation.z = 0; for (const c of [...m.inner.children]) c.removeFromParent(); oak ??= k.look('oak'); oak.position.set(0, 0, 0); oak.scale.setScalar(.02); m.inner.add(oak); m.inner.position.set(0, 0, 0); m.body.mode = 'owned'; at.y = h.ground();
      const f = facing(h.zipYaw()); dir.subVectors(at, h.zip()).setY(0); if (dir.length() < .4 || dir.normalize().dot(f) < .5) dir.copy(f);
      if (!h.problems().some(P => P.p.id === 'gap' && h.open(P))) clearOf(h.root, at, h.zip(), dir, len * size, 1.9 * size, (x, z) => h.walkable(x, z));   // (across the gap it lies as he faces)
      m.holder.rotation.y = Math.atan2(-dir.x, -dir.z) + Math.PI / 2; m.holder.scale.setScalar(size); m.grow = null; sfx.expand(); S.crack(1.5); k.bits(at.clone().setY(at.y + .5), 14, ['#b5763a', '#7a4c2a', '#4f9f5c'], .12, 5); for (const o of k.others(q.t)) o.members.forEach(x => k.hop(x, .35)); return;
    }
    if (!oak) return true;
    // it was the way across: once he stands on the far side it rolls off into the clouds, and leaves the way on clear
    if (mode === 'bridge') { if (h.riding() || flat(h.zip(), h.far()) > 1.6) { t = 0; return; } if (t < .7) return; mode = 'off'; t = 0; S.groan(1.1); from.copy(way!.position); return; }
    if (mode === 'off') { const u = t / 1.9, side = u * u; way!.position.set(from.x - dir.z * side * 5, from.y + Math.sin(Math.min(1, u * 1.6) * Math.PI) * .25 - side * u * 16, from.z + dir.x * side * 5); oak.rotation.x = side * 5; if (u < 1) return; way!.removeFromParent(); h.unmake(q.t, false); return true; }
    if (mode === 'up') { oak.scale.setScalar(Math.max(.02, back(t / .38))); oak.rotation.z = t > .75 ? Math.sin((t - .75) * 5) * .05 : 0; if (t > .95 && t - dt <= .95) S.groan(1.5); if (t > 1.38) { mode = 'falls'; t = 0; } return; }
    if (mode === 'falls') { const u = Math.min(1, t / 1.25); oak.scale.setScalar(1); oak.rotation.z = -FLAT * Math.pow(u, 2.6); oak.position.y = .3 * u;
      if (u < 1) return; mode = 'lies'; t = 0; S.crown(); let under = 0;
      for (const o of k.others(q.t)) for (const x of o.members) { const p = x.holder.position, d = (p.x - at.x) * dir.x + (p.z - at.z) * dir.z, off = Math.abs(-(p.x - at.x) * dir.z + (p.z - at.z) * dir.x); if (d > 0 && d < len * size && off < 1.3 && x.body.mode === 'ground' && !x.body.squashed) { x.body.squashed = 1; under++; } else k.hop(x, .6); }
      if (under) sfx.boing(); k.bits(at.clone().addScaledVector(dir, 3.8 * size).setY(at.y + .7), 20, ['#4f9f5c', '#5fb06a', '#7be07a', '#b5763a'], .12, 3.6); return; }
    oak.rotation.z = -FLAT + Math.sin(t * 22) * .05 * Math.max(0, 1 - t / .5); if (t < .75) return;
    // it lies: its size as a thing on the ground, turned side on for the moment it is asked (the crossing measures a span that way)
    m.s = { r: len * size / 2, lo: 0, hi: 1.6 }; m.body.radius = 1.6 * size; m.body.height = .7; m.body.home.copy(at); if (m.place) m.place.copy(at); const yaw = m.holder.rotation.y, was = at.clone(), gap = h.problems().find(P => P.p.id === 'gap'), asks = !!gap && !gap.solved && h.open(gap); if (asks && !h.laysBridges()) { m.holder.rotation.y = 0; m.holder.updateMatrixWorld(true); } q.done();
    if (asks && gap!.solved && h.laysBridges()) return true;   // (it is laid over the gap for him, crown and all, and stays there)
    if (asks && gap!.solved) { const span = Math.max(1, flat(h.zip(), h.far())); dir.subVectors(h.far(), h.zip()).setY(0).normalize(); way = new T.Group(); way.position.copy(h.zip()).addScaledVector(dir, .8).setY(h.ground() - .74); way.rotation.y = Math.atan2(-dir.x, -dir.z) + Math.PI / 2; way.scale.x = (span - .2) / 2.6; h.root.add(way); way.add(oak); oak.scale.setScalar(1); oak.rotation.z = -FLAT; const crown = oak.getObjectByName('crown'); if (crown) crown.scale.y = 1 / way.scale.x; mode = 'bridge'; return; }
    // (a ride carries its thing along with him, drawn out every way alike: so the oak leaves the thing and lies there by itself. Only its trunk is drawn out, its top level with the way, and its crown lies past where he lands)
    if (!(asks && gap!.solved) && at.distanceTo(was) < .01) { m.holder.rotation.y = yaw; if (!h.riding() && h.free(q.t)) m.body.mode = 'ground'; } return true;
  }, end() { way?.removeFromParent(); if (mode === 'waits') oak?.removeFromParent(); } };
};
grow.after = true; grow.says = true;
