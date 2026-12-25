import * as T from 'three';
import { apart, ease, facing, flat, type Deed, type JoinMember, type JoinProblem } from './deed';
import { joinSound as S } from './join-sound';
import { sfx } from '../../sfx';

// (task JN1) The star on a kite string. He whirls it round his head and lets go. What it meets first is broken through: a shut door is
// left with a hole the star's own shape, the dark is lit through, a thing in its way goes back into its letters; over a gap it holds
// on the far side, and its string takes him across. With nothing before it, it comes down where the ground ends and goes on shining.
const starShape = (r: number, waist = .42) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * waist : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } s.closePath(); return s; };
const TILT = -Math.PI / 2 * .9;
export const throwStar: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], swing = k.limb(m, 'swing'), streak = k.limb(m, 'streak'); let mode: 'waits' | 'whirls' | 'flies' | 'lands' | 'across' = 'waits', t = 0, turns = 0;
  const dir = new T.Vector3(), from = new T.Vector3(), to = new T.Vector3(), tmp = new T.Vector3(); let P0: JoinProblem | null = null, len = 0, hit: { x: JoinMember; d: number }[] = [], passed = false, line: T.Line | null = null, handle: JoinMember | null = null, crossed = false;
  /** what stands before him, along his facing (a little help with the aim at a place that asks) */
  const target = () => {
    const z = h.zip(); dir.copy(facing(h.zipYaw())); let bd = 9; P0 = null;
    if (h.phase() === 'words') for (const P of h.problems()) { if (P.solved || !h.open(P)) continue; tmp.set(P.p.at[0] - z.x, 0, P.p.at[2] - z.z); const d = tmp.length(); if (d > P.p.reach + 1 || d > bd || (d > 1 && tmp.normalize().dot(dir) < .35)) continue; bd = d; P0 = P; }
    const P = P0 as JoinProblem | null;
    if (P) { if (P.p.id === 'gap') to.copy(h.far()); else to.set(P.p.at[0], 0, P.p.id === 'door' ? P.p.block[3] - .15 : (P.p.block[2] + P.p.block[3]) / 2); dir.subVectors(to, z).setY(0); len = Math.max(.6, dir.length()); dir.normalize(); }
    else { len = 1.6; const still = h.things().filter(o => !o.gone && apart(o)).flatMap(o => o.members), by = (n: number) => still.some(x => Math.hypot(x.holder.position.x - z.x - dir.x * n, x.holder.position.z - z.z - dir.z * n) < x.s.r * x.holder.scale.x + .8);   // (it comes down short of a word that stands apart)
      while (len < 14 && h.walkable(z.x + dir.x * (len + .4), z.z + dir.z * (len + .4)) && !by(len + .4)) len += .4; }
    hit = k.others(q.t).filter(o => h.free(o)).map(o => o.members[0]).map(x => ({ x, d: (x.holder.position.x - z.x) * dir.x + (x.holder.position.z - z.z) * dir.z }))
      .filter(o => { const p = o.x.holder.position, s = o.x.holder.scale.x; return o.d > .4 && o.d < len + .3 && Math.abs(-(p.x - z.x) * dir.z + (p.z - z.z) * dir.x) < Math.min(1.1, o.x.s.r * s * .7 + .35) && p.y + o.x.s.lo * s < h.ground() + 1.9; }).sort((a, b) => a.d - b.d).slice(0, 2);
  };
  const N = 14;
  const string = (a: T.Vector3, b: T.Vector3) => { if (!line) { line = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: N }, () => new T.Vector3())), new T.LineBasicMaterial({ color: '#fff4d8' })); line.frustumCulled = false; h.root.add(line); } const p = line.geometry.attributes.position as T.BufferAttribute; for (let i = 0; i < N; i++) { const u = i / (N - 1); p.setXYZ(i, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * .35, a.z + (b.z - a.z) * u); } p.needsUpdate = true; };
  const cut = () => { line?.removeFromParent(); line?.geometry.dispose(); line = null; };
  let holed = false;
  const hole = () => { holed = true; const leaf = h.door()?.userData.leaf as T.Group | undefined; if (!leaf) return; leaf.updateMatrixWorld(true); const p = leaf.worldToLocal(m.holder.position.clone().setY(h.ground() + 1.35)); p.x = Math.max(.65, Math.min(1.55, p.x));
    for (const s of [1, -1]) { const rim = new T.Mesh(new T.ShapeGeometry(starShape(.62)), new T.MeshBasicMaterial({ color: new T.Color('#ffd27a').multiplyScalar(1.2), toneMapped: false })), gap = new T.Mesh(new T.ShapeGeometry(starShape(.53)), new T.MeshBasicMaterial({ color: '#bfe3f2' })); rim.name = 'star-hole'; for (const [x, z] of [[rim, .085], [gap, .092]] as const) { x.position.set(p.x, 1.35, z * s); x.rotation.y = s > 0 ? 0 : Math.PI; leaf.add(x); } } };
  /** a place is answered: what the star has only once it is thrown is counted now, and it is not asked again */
  const solved = (P: JoinProblem, how: string) => { q.settled = true; h.solve(P, how, q.t, ''); };
  /** over the gap he hangs from the kite at his end of the string: that is what carries him */
  const over = (P: JoinProblem) => { S.through(); const kite = new T.Group(), bit = new T.Mesh(new T.PlaneGeometry(.42, .42), new T.MeshLambertMaterial({ color: '#ff8a5c', side: T.DoubleSide })); bit.rotation.z = Math.PI / 4; bit.position.y = 1.65; kite.add(bit);
    handle = h.member(q.t, kite, null, h.zip().clone(), { radius: .3, height: .05 }, 1, undefined, 0); handle.body.mode = 'owned'; const rest = q.t.members.filter(x => x !== handle); q.t.members.length = 0; q.t.members.push(handle, ...rest); solved(P, 'string'); };
  q.solved = P => { if (P === 'door' && !holed) hole(); };
  const land = (on: number) => { mode = 'lands'; t = 0; from.copy(m.holder.position); to.copy(from).addScaledVector(dir, on).setY(h.ground()); };
  /** cut off in the middle: down on the ground where it is, its string gone */
  const end = () => { cut(); if (streak) { streak.visible = false; streak.rotation.x = 0; } if (swing) swing.rotation.x = 0; if (mode === 'waits') return; m.inner.rotation.z = 0; m.holder.position.y = h.ground(); if (h.phase() !== 'lost') m.body.mode = 'ground'; };
  return { end, tick(dt) {
    t += dt; const at = m.holder.position;
    if (mode === 'waits') { if (q.age < .75 || h.riding()) return; if (!h.free(q.t)) { q.done(); return true; } m.body.mode = 'owned'; if (streak) streak.visible = true; mode = 'whirls'; t = 0; from.copy(at); S.whirl(.1); return; }
    if (mode === 'whirls') {   // one slow turn, then faster
      const L = 1.25, u = Math.min(1, t / L), a = Math.PI * 5 * u * u, z = h.zip(), e = ease(t / .3); at.lerpVectors(from, tmp.set(z.x, z.y + .75, z.z), e); m.holder.rotation.y = h.zipYaw() + Math.PI / 2 + a; m.inner.rotation.z = -.55 * e; if (Math.floor(a / Math.PI) !== turns) { turns++; S.whirl(u); }
      if (t < L) return; target(); mode = 'flies'; t = 0; from.set(z.x, z.y + 1.35, z.z); S.loose(); h.bark(q.line, 2.6); m.holder.rotation.y = Math.atan2(-dir.x, -dir.z) + Math.PI / 2; m.inner.rotation.z = TILT; return;
    }
    if (mode === 'flies') {
      const d = Math.min(len, t * 13), u = d / len; at.copy(from).addScaledVector(dir, d - .9); at.y = from.y - .55 + (P0 ? 0 : -u * u * .7); if (swing) swing.rotation.x = t * 16; if (streak) streak.rotation.x = t * 16; string(tmp.copy(h.zip()).setY(h.zip().y + 1.05), at);
      while (hit.length && hit[0].d < d) { const x = hit.shift()!.x, o = h.things().find(o => o.members.includes(x)), p = x.holder.position.clone().setY(at.y + .4); if (o && !o.gone) { S.through(); k.bits(p, 9, ['#fff1a8', '#ffb35c'], .1, 4); h.unmake(o, true); } }
      if (P0?.p.id === 'dark' && !passed && u > .55) { passed = true; solved(P0, 'light'); }
      if (u < 1) return; cut(); if (swing) swing.rotation.x = 0; if (streak) streak.visible = false;
      if (P0?.p.id === 'door') { const p = at.clone().setY(at.y + .5); S.through(); hole(); k.bits(p, 14, ['#7d6a8a', '#e6ecf4', '#fff1a8'], .13, 4.5); k.glow(p, '#fff1a8', 3, .6); solved(P0, 'star'); land(1.7); return; }
      if (P0?.p.id === 'gap') { over(P0); mode = 'across'; t = 0; return; }
      land(P0 ? .9 : .3); if (P0) return; sfx.thud(); k.bits(to.clone(), 8, ['#fff1a8', '#ffe28a'], .07, 2.6); for (const o of k.others(q.t)) o.members.forEach(x => { if (flat(x.holder.position, to) < 3) k.hop(x, .25); }); return;
    }
    if (mode === 'lands') { const e = Math.min(1, t / .5); at.lerpVectors(from, to, e).setY(from.y + (to.y - from.y) * e * e + Math.abs(Math.sin(e * Math.PI * 2)) * .3 * (1 - e)); m.inner.rotation.z = TILT * (1 - ease(e)) + .1 * e;
      if (e < 1) return; m.body.home.copy(at); if (m.place) m.place.copy(at); m.body.landed = true; m.body.vel.set(0, 0, 0); m.body.mode = 'ground'; if (!q.settled) q.done(); return true; }
    // over the gap: the star holds on the far side, and the string takes him to it
    at.set(h.far().x, h.ground() + .6 + Math.sin(q.age * 2) * .05, h.far().z - .8); m.inner.rotation.z = 0; if (swing) swing.rotation.x = Math.sin(q.age * 1.5) * .15;
    if (handle) string(tmp.copy(handle.holder.position).setY(handle.holder.position.y + 1.55), from.copy(at).setY(at.y + 1)); if (h.riding()) crossed = true;
    if ((crossed && !h.riding()) || t > 9) { cut(); if (handle) { h.world.remove(handle.body); handle.holder.removeFromParent(); const i = q.t.members.indexOf(handle); if (i >= 0) q.t.members.splice(i, 1); } m.body.home.copy(at); return true; }
  } };
};
throwStar.after = true; throwStar.says = true;
