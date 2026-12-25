import * as T from 'three';
import { ease, flat, type Deed, type JoinThing } from './deed';
import { joinSound as S } from './join-sound';
import { sfx } from '../../sfx';
import type { Mode } from '../../kit/thing-world';

// (task JN1) The shorter deeds: the well that gives a thing back changed, the bell that dances, the thundercloud's strike, what turns
// its face to him.

/** the well: the last thing he made goes in, and comes up the same and not the same */
export const change: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], bucket = k.limb(m, 'bucket'), mouth = new T.Vector3(); let t = 0, it: { t: JoinThing; from: T.Vector3[]; mode: Mode[] } | null = null, sunk = false, up = false;
  /** cut off in the middle: what went in stands where it stood, whole */
  const end = () => { m.inner.rotation.z = 0; if (bucket) bucket.rotation.z = 0; if (!it) return; const I = it; I.t.members.forEach((x, i) => { x.inner.scale.setScalar(1); if (I.t.gone) return; x.holder.position.copy(I.from[i] ?? I.from[0]); if (h.phase() !== 'lost') x.body.mode = I.mode[i] ?? h.modeOf(I.t); }); };
  return { end, tick(dt) {
    t += dt;
    if (!it) { if (t < 1.3) return; const o = k.others(q.t).filter(o => h.free(o) && o.t > 1 && o.members.length < 6 && flat(o.members[0].holder.position, m.holder.position) < 12).pop(); if (!o) return t > 40; it = { t: o, from: o.members.map(x => x.holder.position.clone()), mode: o.members.map(x => x.body.mode) }; for (const x of o.members) x.body.mode = 'owned'; t = 0; sfx.whoosh(); return; }
    const I = it; if (I.t.gone) { m.inner.rotation.z = 0; return true; } mouth.copy(m.holder.position).setY(m.holder.position.y + .75 * m.holder.scale.x); const over = 2.6 * m.holder.scale.x, u = Math.min(1, t), out = Math.max(0, Math.min(1, (t - 2.7) / .8));
    I.t.members.forEach((x, i) => { const f = I.from[i] ?? I.from[0], p = x.holder.position;
      if (out <= 0) { const e = ease(u); p.lerpVectors(f, mouth, e); p.y += Math.sin(e * Math.PI) * over * .7; x.inner.scale.setScalar(Math.max(.001, 1 - ease((u - .45) / .55))); }
      else { const e = ease(out); p.lerpVectors(mouth, f, e); p.y += Math.sin(e * Math.PI) * over * .8; x.inner.scale.setScalar(Math.max(.001, ease(out / .5))); } });
    if (u >= 1 && !sunk) { sunk = true; S.splash(); k.bits(mouth.clone().setY(mouth.y + .1), 10, ['#fff1a8', '#ffffff'], .06, 3); }
    if (sunk && !up) { if (bucket) bucket.rotation.z = Math.sin(t * 26) * .35; m.inner.rotation.z = Math.sin(t * 40) * .018; }
    if (t > 2.7 && !up) { up = true; m.inner.rotation.z = 0; k.glow(mouth.clone().setY(mouth.y + .6), '#fff1a8', 3.2, .8); sfx.chime(); }
    if (out < 1) return; I.t.members.forEach((x, i) => { x.inner.scale.setScalar(1); x.body.mode = I.mode[i] ?? h.modeOf(I.t); });
    const f = I.t.facts, ways = (['many', 'bigger', 'smaller'] as const).filter(a => !(a === 'many' && I.t.members.length > 3) && !(a === 'bigger' && f.big) && !(a === 'smaller' && f.tiny));
    h.actOn(I.t, ways[(I.t.id + q.t.id) % ways.length] ?? 'bigger'); k.wait(() => h.bark(q.line, 3), 1100); return true;
  } };
};
change.says = true;

/** the bell in a skirt: everything he has made keeps her time */
export const dance: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], skirt = k.limb(m, 'skirt'), streak = k.limb(m, 'streak'), tune = [0, 2, 4, 2, 3, 4, 1, 3, 5, 4, 2, 0], L = 19; let t = -1.1, beat = -1, on = true, rest = 0;
  const calm = () => { if (streak) streak.visible = false; m.inner.rotation.y = 0; m.inner.position.y = 0; skirt?.scale.setScalar(1); for (const o of k.others(q.t)) for (const x of o.members) x.inner.rotation.z = 0; };
  return { end: calm, tick(dt) {
    t += dt; if (t < 0) return;
    if (!on) { rest += dt; if (rest > 9 && flat(h.zip(), m.holder.position) < 2.2) { on = true; t = 0; beat = -1; rest = 0; } return; }
    const W = ease(t / .8) * (1 - ease((t - L + 1.5) / 1.5)), b = t * 2.6, step = Math.abs(Math.sin(b * Math.PI / 3)); if (skirt) skirt.scale.set(1 + .12 * W * step, 1, 1 + .12 * W * step);
    if (streak) streak.visible = W > .5; m.inner.rotation.y = b / 3 * Math.PI * 2; m.inner.position.y = step * .14 * W;
    k.others(q.t).forEach((o, i) => o.members.forEach((x, j) => { if (x.body.mode !== 'owned' && !x.body.squashed) x.inner.rotation.z = Math.sin(b * Math.PI / 1.5 + (i + j) * Math.PI) * .15 * W; }));
    if (Math.floor(b) !== beat && t < L - 1) { beat = Math.floor(b); sfx.bell(tune[Math.floor(beat / 3) % tune.length] + (beat % 3 ? 2 : 0), beat % 3 ? .3 : .55); if (beat % 3 === 0) k.others(q.t).forEach((o, i) => { if ((i + beat / 3) % 2 === 0) o.members.forEach(x => k.hop(x, .2)); }); }
    if (t > L) { on = false; calm(); }
  } };
};

/** the thundercloud: one strike, and everything leaves the ground a little */
export const rumble: Deed = (k, q) => {
  const { h } = k, m = q.t.members[0], bolt = k.limb(m, 'bolt'); let t = 0, n = 0, next = 1.5; if (bolt) bolt.visible = false;
  return { end() { if (bolt) bolt.visible = false; m.inner.rotation.z = 0; }, tick(dt) {
    t += dt; const s = t - next; if (bolt) bolt.visible = (s >= 0 && s < .09) || (s > .15 && s < .34);
    m.inner.rotation.z = s > 0 && s < .8 ? Math.sin(s * 40) * .07 * (1 - s / .8) : s > -.5 && s <= 0 ? Math.sin(t * 60) * .02 : 0;
    if (s >= 0 && s - dt < 0 && n < 3) { S.strike(); k.glow(m.holder.position.clone().setY(m.holder.position.y + 1), '#dfe4ff', 11, .45); h.world.blow(); for (const o of k.others(q.t)) o.members.forEach(x => k.hop(x, .8)); if (!n) k.wait(() => h.bark(q.line, 3.2), 900); }
    if (s > .9) { n++; next = t + (n > 2 ? 17 : 9); }   // (after three it only flickers to itself)
  } };
};
rumble.says = true;

/** the owl, the sunflower: it turns to whoever is nearest, and that is him */
export const face: Deed = (k, q) => {
  const { h } = k, still = q.word === 'sunflower'; let said = !q.line;
  return { end: () => k.look3(null), tick(dt) {
    const z = h.zip();
    for (const m of q.t.members) { if (m.body.mode === 'owned' || (m.body.mode === 'follow' && m.body.speed > .3)) continue; const p = m.holder.position, d = Math.atan2(z.x - p.x, z.z - p.z) - (still ? 0 : Math.PI / 2) - m.holder.rotation.y; m.holder.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 2.6); if (still) m.inner.rotation.x = .1 + Math.sin(q.age * .9) * .03; }
    if (!said && q.age > 3.2 && !h.busy()) { said = true; k.look3(q.t.members[0].holder.position.clone().setY(h.ground() + 2)); h.bark(q.line, 3.4); k.wait(() => k.look3(null), 2600); }
  } };
};
face.says = true;
