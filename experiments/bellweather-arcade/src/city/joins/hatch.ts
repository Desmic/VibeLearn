import * as T from 'three';
import { back, flat, type Deed } from './deed';
import { joinSound as S } from './join-sound';

// (task JN1) The egg. It rocks when anybody comes near, and after a few seconds it opens and there are several of the thing it was made
// of, real ones. The nest stays.
export const hatch: Deed = (k, q, w) => {
  const { h } = k, m = q.t.members[0], shell = k.limb(m, 'shell'), crack = k.limb(m, 'crack'), of = String(w.into ?? 'bird'), n = Number(w.count ?? 3); let t = 0, knock = 1.4, rock = 0, open = -1, done = false;
  if (crack) crack.visible = false;
  const wait = 5.2, chicks: { m: T.Object3D; s: number }[] = [];
  return { end() { if (open < 0) { shell?.rotation.set(0, 0, 0); if (crack) crack.visible = false; } else for (const r of chicks) r.m.scale.setScalar(1); }, tick(dt) {
    t += dt; const near = flat(h.zip(), m.holder.position) < 2.4 + m.body.radius; rock = Math.max(0, rock - dt);
    if (open < 0) {
      if (t > knock) { rock = .55; S.crack(.35 + t * .1); knock = t + (near ? .75 : 1.25) * (t > 3.6 ? .5 : 1); if (crack && t > 2) crack.visible = true; k.bits(m.holder.position.clone().setY(m.holder.position.y + 1), 2, ['#fbeccf'], .05, 1.2); }
      const a = Math.sin(t * 24) * rock * .26 * (t > 3.6 ? 1.5 : 1); if (shell) { shell.rotation.z = a; shell.rotation.x = a * .5; } if (crack && shell) crack.rotation.copy(shell.rotation);
      if (t < wait) return;
      open = 0; S.crack(1.4); const at = m.holder.position.clone().setY(m.holder.position.y + .8 * m.holder.scale.x); k.bits(at, 16, ['#fbeccf', '#fbeccf', '#5b93d8'], .15, 3.6); k.glow(at, '#fff1c4', 3.2, .7); if (shell) shell.visible = false; if (crack) crack.visible = false;
      const size = Math.max(.6, Math.min(1.4, m.holder.scale.x)); Object.assign(q.t.props, { flies: 1, alive: 1 });   // (they are made as what flies; the nest was put down before that, and stays)
      const A = h.placed() ? h.placeAsk(q.t) : null, nest = q.t.members.slice(); q.t.members.length = 0;
      for (let i = 0; i < n; i++) {
        const b = h.body(of, [], { scale: 1, colour: null, count: 1, glow: 0, float: false, long: false, tiny: false }), s = h.measure(b.obj), a2 = i / n * Math.PI * 2 + .6, p0 = at.clone().add(new T.Vector3(Math.cos(a2) * .2, 0, Math.sin(a2) * .2));
        const mm = h.member(q.t, b.obj, b.creature, p0, { radius: b.radius, height: b.height }, b.base * size, undefined, 0, b.creature ? undefined : s); mm.grow!.dur = .35 + i * .12; mm.body.offset = new T.Vector3(Math.cos(a2) * .9, i * .35, Math.sin(a2) * .9);
        if (A) { mm.body.offset = undefined; h.settleAt(mm, h.placeFor(A, s, q.t.props)); h.takeUp(A, mm, mm.place!); } k.wait(() => S.cheep(i), 160 + i * 210); chicks.push({ m: mm.inner, s: i });
      }
      q.t.members.push(...nest); q.t.word = of; q.t.kind = 'flies'; return;
    }
    open += dt; if (!done) for (const r of chicks) r.m.scale.setScalar(Math.max(.01, back(open / .5 - r.s * .15)));
    if (!done && open > .9) { done = true; for (const r of chicks) r.m.scale.setScalar(1); q.done(); }
    if (open > 1.6 && open - dt <= 1.6) for (let i = 0; i < 5; i++) k.wait(() => S.cheep(i % 3), i * 130 + Math.random() * 60);   // (already arguing)
    return open > 2.4;
  } };
};
hatch.after = true;
