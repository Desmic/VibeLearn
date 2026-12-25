import { ease, type Deed, type JoinMember } from './deed';
import { joinSound as S } from './join-sound';
import { sfx } from '../../sfx';

// (task JN1) The cuckoo in the bell. The doors bang open and the bird shouts once for each thing he has standing, and the thing it has
// counted jumps. With nothing to count it looks, says nothing, and shuts its doors again.
export const count: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], L = k.limb(m, 'doorL'), R = k.limb(m, 'doorR'), B = k.limb(m, 'bird'), step = .62, rest = B?.position.z ?? 0;
  let list: JoinMember[] = [], t = 0, on = false, at = -1, told = -1, still = 0, was = -1, times = 0;
  const standing = () => k.others(q.t).flatMap(o => o.members).slice(0, 12);
  const doors = (open: number) => { if (L) L.rotation.y = (1 - open) * 1.05; if (R) R.rotation.y = -(1 - open) * 1.05; };
  const bird = (out: number) => { if (B) { B.position.z = rest - (1 - out) * .62; B.scale.setScalar(.35 + .65 * out); B.visible = out > .03; } };
  doors(0); bird(0);
  return { end() { doors(0); bird(0); if (B) B.rotation.y = 0; m.inner.rotation.z = 0; }, tick(dt) {
    t += dt;
    if (!on) {
      if (q.age < 1.2) return; const n = standing().length; if (n === was) still += dt; else { was = n; still = 0; }
      if (n !== told && still > .7 && (told < 0 || t > 5)) { on = true; t = 0; at = -1; list = standing(); told = n; times++; sfx.knock(1); S.spring(); } return;
    }
    const n = list.length, open = ease(t / .09) * (1 - ease((t - (n ? .4 + n * step : 1.9)) / .12)); doors(open);
    if (!n) { bird(ease((t - .2) / .3) * .8 * (1 - ease((t - 1.5) / .25))); if (B) B.rotation.y = Math.sin(Math.max(0, t - .5) * 5) * .5; if (t > 2.05) { if (B) B.rotation.y = 0; sfx.knock(.35); on = false; t = 0; } return; }
    const i = Math.floor((t - .3) / step), u = (t - .3) / step - i;
    if (i >= 0 && i < n) { bird(Math.min(1, Math.sin(Math.min(1, u * 1.25) * Math.PI) * 1.5)); if (i !== at) { at = i; S.cuckoo(i); const x = list[i]; if (x.holder.parent) { k.hop(x, .42); h.burst(x.holder.position.clone().setY(x.holder.position.y + x.s.hi * x.holder.scale.x * .7), 5, .8, '#ffe28a'); } m.inner.rotation.z = (i % 2 ? 1 : -1) * .05; } }
    else bird(0);
    if (t > .55 + n * step) { sfx.knock(.8); m.inner.rotation.z = 0; doors(0); bird(0); on = false; t = 0; still = 0; if (times >= 6) return true; }
  } };
};
