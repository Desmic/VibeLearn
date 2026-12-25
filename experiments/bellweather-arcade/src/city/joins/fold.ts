import * as T from 'three';
import { back, ease, flat, type Deed } from './deed';
import { sfx } from '../../sfx';

// (task JN1) The paper crane. It arrives as a flat sheet on the ground and folds itself up into a bird; at a shut door it goes flat
// again, under, and stands up as a bird on the far side (the play carries it there and lifts the latch; this is what it does on the way).
const SHEET = .06;
export const fold: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], door = h.problems().find(P => P.p.id === 'door'), shut = !!door && !door.solved; let t = 0, under = -1, snaps = 0;
  const lay = (up: number) => { m.inner.scale.set(1 + .35 * (1 - up), SHEET + (1 - SHEET) * up, 1 + .35 * (1 - up)); };
  return { end() { lay(1); m.inner.rotation.y = 0; }, tick(dt) {
    t += dt;
    if (under >= 0) { under += dt; lay(under < .3 ? 1 - ease(under / .3) : under < 1.35 ? 0 : back((under - 1.35) / .5)); if (under >= 1.35 && under - dt < 1.35) sfx.whoosh(); return under > 1.9; }
    // three folds: a corner, a wing, the bird
    if (t < 1.5) { const n = Math.min(2, Math.floor(t / .45)), u = Math.min(1, (t - n * .45) / .3), at = [0, .22, .55, 1]; lay(at[n] + (at[n + 1] - at[n]) * back(u)); m.inner.rotation.y = (n + ease(u)) * Math.PI * 2 / 3; if (n + 1 > snaps) { snaps = n + 1; sfx.pop(); } }
    else if (snaps < 9) { snaps = 9; lay(1); m.inner.rotation.y = 0; q.done(); }   // (a bird now: the door is asked about it from here, so one sees it go under)
    if (shut && door!.solved && flat(m.holder.position, new T.Vector3(...door!.p.at)) < 4.5) { under = 0; m.inner.rotation.y = 0; sfx.pop(); }
    return !shut && t > 1.6;
  } };
};
fold.holds = true;
