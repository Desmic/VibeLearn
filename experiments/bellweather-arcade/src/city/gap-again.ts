import * as T from 'three';
import { meets } from '../kit/word-kind';
import type { PlayCtx, Thing } from './play-ctx';

// (task ST4, W1226-JB1-17, the whole file) The gap once the city is his: the ground over it goes behind him after his first crossing (gap-way.ts), so from the court
// there was no way back to the water. From the credits on, what spans and is said near either end lies down over it, is ground for the walk and the leap,
// and stays. Gone under his feet ("undo"), he springs to the nearer bank.
const NEAR = { reach: 3.8, /** s after it was made */ after: .35 }, BANKS = [[2.5, -10.6], [2.5, -18.6]] as const, OVER = [-11.7, -17.6] as const, MIDDLE = .36 /* m to either side: what a bridge's flat floor leaves his feet between its rails (its box, rails and all, let him walk on air beside them) */, SPRING = { secs: .5, per: .05, high: .8 };

export function buildGapAgain($: PlayCtx, ride: (p: T.Vector3 | null, yaw?: number) => void, zip: () => T.Vector3) {
  let his = false, mine = false, spring: { from: T.Vector3; to: T.Vector3; k: number; secs: number } | null = null; const asked = new WeakSet<Thing>(), kept = new WeakSet<object>();
  const act = (n: string) => (window as unknown as { __vlZipV3?: { act?(n: string | null, a?: object): void } | null }).__vlZipV3?.act?.(n, { blend: .1 });
  const lies = () => { const B = $.ridePlace.bridge; return !!B && !B.t.gone && !B.weak; };
  return {
    /** the credits are over */ open() { his = true; }, get his() { return his; }, get lies() { return mine; },
    tick(dt: number) {
      if (!his || !$.ridesOn) return; const z = zip();
      if (spring) { const S = spring; S.k = Math.min(1, S.k + dt / S.secs); const p = S.from.clone().lerp(S.to, S.k); p.y += Math.sin(S.k * Math.PI) * SPRING.high; ride(p, Math.atan2(-(S.to.x - S.from.x), -(S.to.z - S.from.z)));
        if (S.k >= 1) { spring = null; ride(null); act('JumpLand'); } return; }
      if (lies()) {
        if (!mine) { mine = true; $.gapWay.lie([], true); }
        const D = $.ridePlace.bridge!.deck; if (D && !kept.has(D)) { kept.add(D); const floor = D.floor; D.floor = (x, q) => floor(x, q) && Math.abs(D.where(x, q)[1]) < MIDDLE; }
      }
      else if (mine) {
        mine = false; $.gapWay.lift();
        const up = !!(window as { __vlLeap?: { up?: boolean } }).__vlLeap?.up;   // (in the air by his own leap: the leap brings him back)
        if (!up && !$.riding && !$.ridePlace.riding && z.z < OVER[0] && z.z > OVER[1] && Math.abs(z.x - BANKS[0][0]) < 2) {
          const b = z.z > (OVER[0] + OVER[1]) / 2 ? BANKS[0] : BANKS[1], to = new T.Vector3(b[0], $.g(), b[1]); spring = { from: z.clone(), to, k: 0, secs: SPRING.secs + SPRING.per * z.distanceTo(to) }; act('JumpLoop'); return; }
      }
      const gap = $.problems.find(P => P.p.id === 'gap'); if (!gap || $.phase !== 'all' || $.riding || $.ridePlace.riding) return;
      for (const t of $.things) {
        if (t.gone || t.t < NEAR.after || asked.has(t)) continue; asked.add(t);
        if (mine || Math.min(...BANKS.map(b => Math.hypot(z.x - b[0], z.z - b[1]))) > NEAR.reach) continue;
        if (t.members[0] && gap.p.answers.some(a => a.how === 'span' && meets($.asks(t), a.when, t.facts))) { $.ridePlace.layBridge(t as never, () => {}); return; }
      }
    },
  };
}
