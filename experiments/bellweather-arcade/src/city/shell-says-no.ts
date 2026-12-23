import * as T from 'three';
import { AFTERMATH } from '../worlds/first-words-aftermath';
import { markSprite } from '../kit/marks';
import { meets } from '../kit/word-kind';
import { sfx } from '../sfx';
import type { RowThing } from './pieces-place';

// The shell answers a wrong thing (task AF1). Before, a kite, a star or a flower at the thin place was met with nothing. Now the web leans
// out under it, does not part, and gives it back a step; and the light in the web gathers over the opening into what was missing (kit/marks.ts:
// one wing lit of three; a span that stops short; a bell with no sound). No words, no count; the same thing is not told twice in a row.

interface Borne { holder: T.Object3D; body: { home: T.Vector3 }; slide: object | null; grow: object | null }
export interface SaysNoOpts { scene: T.Object3D; camera: T.Camera; ground: () => number; look: (w: T.Vector3 | null) => void; walkable: (x: number, z: number) => boolean; less: () => boolean }

export function buildShellSaysNo(o: SaysNoOpts) {
  const S = AFTERMATH.says, told = new WeakMap<RowThing, number>(), up: { m: T.Sprite; t: number; at: T.Vector3 }[] = []; let t = 0, lookT = 0, last = { mark: '', word: '', n: 0 };
  const seamN = new T.Vector3();
  const api = {
    /** what was asked and what it was told, for the probes */
    get last() { return last; },
    /** a thing stood at the thin place (`seam`, `out`: the way out through it) and met none of what opens it */
    no(th: RowThing, seam: T.Vector3, out: { x: number; z: number }) {
      if (t - (told.get(th) ?? -99) < S.again) return; told.set(th, t); const why = S.why.find(w => meets(th.props, w.when, th.facts)); if (!why) return; last = { mark: why.mark, word: th.word, n: last.n + 1 };
      seamN.set(out.x, 0, out.z).normalize(); const m0 = th.members[0], at = m0.holder.position, wall = new T.Vector3(seam.x + seamN.x * .55, Math.max(o.ground() + .6, Math.min(at.y + .4, o.ground() + 1.7)), seam.z + seamN.z * .55);
      // the web leans out where it is pressed (the shell's own second push, which falls back by itself)
      const U = ((o.scene.getObjectByName('warden-trap') as T.Mesh | undefined)?.material as T.ShaderMaterial | undefined)?.uniforms; if (U) { (U.uP.value as T.Vector4[])[1].set(wall.x, wall.y, wall.z, S.bow); (U.uPT.value as T.Vector2).y = 0; }
      sfx.seamPress(); setTimeout(() => sfx.seamBack(), 520);
      // and gives it back
      if (th.members.length === 1 && !((th.props.flies ?? 0) > .3 || (th.props.runs ?? 0) > .3 || (th.props.floats ?? 0) > .3)) { const m = m0 as unknown as Borne, to = at.clone().addScaledVector(seamN, -S.back); if (o.walkable(to.x, to.z)) { const k = m.holder.scale.x; m.slide = { from: at.clone(), to }; m.grow = { t: 0, dur: S.over, from: k, to: k }; m.body.home.copy(to); } }
      for (const u of up) u.t = Math.max(u.t, S.secs - .5);
      const s = markSprite(why.mark, S.colour, S.size); s.position.copy(wall).setY(o.ground() + S.high); s.material.opacity = 0; s.name = 'shell-says'; o.scene.add(s); up.push({ m: s, t: 0, at: s.position.clone() }); o.look(s.position); lookT = 1.8;
    },
    tick(dt: number) {
      t += dt; if (lookT > 0 && (lookT -= dt) <= 0) o.look(null);
      for (let i = up.length - 1; i >= 0; i--) { const u = up[i]; u.t += dt; const a = T.MathUtils.smoothstep(u.t, .25, .85) * (1 - T.MathUtils.smoothstep(u.t, S.secs - .6, S.secs)); u.m.material.opacity = a;
        u.m.position.copy(u.at).setY(u.at.y - (o.less() ? 0 : (1 - T.MathUtils.smoothstep(u.t, .2, 1)) * .7)); u.m.scale.setScalar(S.size * (.75 + .25 * T.MathUtils.smoothstep(u.t, .2, 1))); if (u.t > S.secs) { u.m.removeFromParent(); u.m.material.dispose(); up.splice(i, 1); } }
    },
  };
  (window as unknown as { __vlShellNo?: unknown }).__vlShellNo = api;
  return api;
}
export type ShellSaysNo = ReturnType<typeof buildShellSaysNo>;
