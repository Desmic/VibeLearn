import * as T from 'three';
import { ease, flat, type Deed, type JoinMember, type JoinThing } from './deed';
import type { Block } from '../../kit/letter-blocks';
import { joinSound as S } from './join-sound';

// (task JN1) The hole where a star was. It takes in whatever is loose round it, round and round and smaller: letters, small things he
// made, the dark itself (twice round it, like water). Then it shuts, and one small star is left.
export const swallow: Deed = (k, q, w) => {
  const { h } = k, m = q.t.members[0], bits = k.limb(m, 'bits'), corona = k.limb(m, 'corona'), reach = Number(w.reach ?? 5); let t = -1.1, open = false, shut = false, star: T.Object3D | null = null, hum = 0;
  const mid = new T.Vector3(), tmp = new T.Vector3(); let dark: { o: T.Object3D; p: T.Vector3; k: number } | null = null;
  const eaten: { t: JoinThing; m: JoinMember; p: T.Vector3; k: number; at: number }[] = [], blocks: { b: Block; p: T.Vector3; at: number }[] = [];
  const spiral = (from: T.Vector3, u: number, turns: number, out: T.Vector3) => { const e = u * u, r = flat(from, mid) * (1 - e), a = Math.atan2(from.z - mid.z, from.x - mid.x) + turns * Math.PI * 2 * e; return out.set(mid.x + Math.cos(a) * r, from.y + (mid.y - from.y) * ease(u), mid.z + Math.sin(a) * r); };
  const start = () => { open = true; h.bark(q.line, 2.8);
    const small = k.others(q.t).filter(o => h.free(o) && !o.facts.big && o.members.length < 4 && (!!o.facts.tiny || o.members[0].s.r * o.members[0].holder.scale.x < .75) && flat(o.members[0].holder.position, mid) < reach).slice(-2);
    small.forEach((o, i) => o.members.forEach(x => { x.body.mode = 'owned'; eaten.push({ t: o, m: x, p: x.holder.position.clone(), k: x.holder.scale.x, at: .9 + i * .5 }); }));
    h.blocks.blocks.filter(b => flat(b.m.position, mid) < reach).forEach((b, i) => blocks.push({ b, p: b.m.position.clone(), at: .1 + i * .07 })); };
  const veil = () => { const P = h.problems().find(x => x.p.id === 'dark'); if (P?.solved && P.vis?.visible && !dark && flat(tmp.set(P.p.at[0], 0, P.p.at[2]), mid) < 8 && P.vis.scale.x > .5) dark = { o: P.vis, p: P.vis.position.clone(), k: 0 }; };
  q.solved = P => { if (P === 'door') { S.splash(); k.glow(mid, '#ffcf7a', 3, .6); } };
  /** cut off in the middle: what was still on its way in is back where it was, and as large. (The dark it was drinking is answered already: it does not come back) */
  const end = () => { if (!shut) m.inner.scale.setScalar(1); for (const e of eaten.splice(0)) { if (e.t.gone) continue; e.m.holder.position.copy(e.p); e.m.holder.scale.setScalar(e.k); k.letGo(e.m, e.t); } for (const e of blocks.splice(0)) h.blocks.lay([e.b], [e.p]); if (dark) dark.o.visible = false; };
  return { end, tick(dt) {
    t += dt; if (!shut) mid.copy(m.holder.position).setY(m.holder.position.y + 1.45 * m.holder.scale.x);
    if (corona) corona.rotation.z += dt * (.5 + Math.max(0, Math.min(3, t)));
    if (bits && !star) { bits.rotation.z += dt * (1.2 + Math.min(3, Math.max(0, t)) * 1.6); bits.scale.setScalar(Math.max(.01, 1 - ease(t / 3) * .75)); }
    if (t < 0) return; if (!open) start(); if (!shut) veil(); if (t > hum && !shut) { S.drawIn(1.7); hum = t + 1.6; }
    if (dark) { dark.k = Math.min(1, dark.k + dt / 1.9); spiral(dark.p, dark.k, 2, dark.o.position); dark.o.rotation.y = dark.k * dark.k * -9; dark.o.scale.setScalar(Math.max(.01, 1 - ease(dark.k))); if (dark.k >= 1) dark.o.visible = false; }
    for (const e of [...eaten]) { if (e.t.gone) { eaten.splice(eaten.indexOf(e), 1); continue; } const u = Math.min(1, (t - e.at) / 1.1); if (u <= 0) continue; spiral(e.p, u, 1.25, e.m.holder.position); e.m.holder.scale.setScalar(Math.max(.01, e.k * (1 - u * u))); e.m.holder.rotation.y += dt * 9 * u; if (u >= 1) { S.splash(); m.inner.scale.setScalar(1.14); h.unmake(e.t, false); } }
    for (const e of [...blocks]) { const u = Math.min(1, (t - e.at) / .9); if (u <= 0) continue; h.blocks.lay([e.b], [spiral(e.p, u, 1, tmp).clone()]); if (u >= 1) { e.b.life = Math.min(e.b.life, e.b.age + .05); blocks.splice(blocks.indexOf(e), 1); } }
    if (!shut) { m.inner.scale.lerp(tmp.set(1, 1, 1), Math.min(1, dt * 6)); if (t > 3.2 && !eaten.length && !blocks.length && (!dark || dark.k >= 1)) { shut = true; t = 100; S.shut(); } return; }
    if (!star) { const u = Math.min(1, (t - 100) / .3); m.inner.scale.setScalar(Math.max(.001, 1 - ease(u))); if (u < 1) return;
      for (const c of [...m.inner.children]) c.removeFromParent(); star = k.look('star'); star.position.y = 1.2; m.inner.add(star); m.inner.scale.setScalar(1); k.glow(mid, '#fff1a8', 2.4, .8); m.body.radius = .35; m.s = { r: .4, lo: .8, hi: 1.6 }; q.t.props.lights = 1; }
    star.scale.setScalar(Math.max(.01, .62 * ease((t - 100.3) / .25))); return t > 101;
  } };
};
swallow.says = true;
