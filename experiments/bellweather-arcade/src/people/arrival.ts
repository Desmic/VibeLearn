import * as T from 'three';
import type { Townsperson } from '../townsfolk-rig';
import type { OverOpts } from './body-motion';
import { findClip } from './clip-library';
import { ARRIVAL, type FearRole } from '../worlds/first-words-court-acting';

// (task AN5) The Warden comes: each person in the court is frightened in their own way, and not all on the same frame
// (worlds/first-words-court-acting.ts ARRIVAL). The nearest to him start first, the rest up to a second later; one cowers,
// one backs away a few steps, one turns sharply to look, one keeps glancing round, the child runs to the old woman and stands
// behind her, one sitting gets up and stares. They hold a frightened stance while he is there (the scene's hush stills it,
// court-scene.ts and painted-life.ts) and go back to their morning only when the scene lets them (stop()); one who stood up
// from a seat turns back and sits down on it again first.
// While a person is acted here `root.userData.fear` is set (court-scene.ts then leaves their clips, turning and seat to
// this), and `root.userData.fearMoving` while they run (their feet are not held down).

type Person = Townsperson & { idle?: (n: null) => void; over?: (n: string | null, o?: OverOpts) => void };
/** one person the arrival may act: their key (court-scene id or painted-life key), whether they sit (on a seat: they get up;
 *  on the ground: they stay), what plays once they sit again (null: nothing, `back` gives them their morning), and what gives
 *  them their morning back when it is over */
export interface FearPerson { key: string; p: Person; seated?: 'seat' | 'floor' | null; sitThen?: string | null; back?: () => void }
interface Cast extends FearPerson { role: FearRole; delay: number; started: boolean; yaw0: number; act0: Townsperson['act'];
  run: { from: T.Vector3; to: T.Vector3; secs: number; t: number } | null; stood: number; leave: 'turn' | 'sit' | null }

const clipSecs = (name: string | null | undefined, pace = 1) => (name ? findClip(name)?.duration ?? 2 : 0) / Math.max(.1, pace);
const yawTo = (from: T.Vector3, to: T.Vector3) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
const turnToward = (o: T.Object3D, want: number, step: number) => { const d = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += T.MathUtils.clamp(d, -step, step); return Math.abs(d); };

export function createArrival() {
  const A = ARRIVAL, at = new T.Vector3(), tmp = new T.Vector3(), side = new T.Vector3();
  let cast: Cast[] = [], leaving: Cast[] = [], on = false, t = 0;
  const release = (c: Cast) => { c.p.act = c.act0; c.p.root.userData.fear = false; c.p.root.userData.fearFloor = false; c.p.root.userData.fearMoving = 0; c.back?.(); };
  const begin = (c: Cast) => {
    const r = c.role, p = c.p;
    if (c.seated === 'floor') { p.over?.(A.floor.over, { loop: true, speed: A.floor.pace, blend: .6 }); return; }
    const holdOpts = r.hold ? { loop: true, speed: r.holdPace ?? 1, blend: .55 } : undefined;
    const afterReact = r.react ? { speed: r.pace ?? 1, blend: .45, carry: r.carry, then: r.hold ?? null, thenOpts: holdOpts } : holdOpts;
    if (c.seated === 'seat' && r.seated) {
      p.play?.(r.seated, { speed: .95, blend: .4, carry: true, then: r.react ?? r.hold ?? null, thenOpts: afterReact });
      c.stood = t + clipSecs(r.seated, .95);
      return;
    }
    if (r.run) {
      const q = cast.find(x => x.key === r.run)?.p.root.position;
      if (q) {
        tmp.set(q.x - at.x, 0, q.z - at.z).normalize(); side.set(tmp.z, 0, -tmp.x);
        const to = q.clone().addScaledVector(tmp, A.run.behind).addScaledVector(side, A.run.side), from = p.root.position.clone();
        c.run = { from, to, secs: Math.max(.25, from.distanceTo(to) / A.run.speed), t: 0 };
        p.play?.(A.run.clip, { loop: true, speed: 1.15, blend: .15 }); p.root.userData.fearMoving = 1;
        return;
      }
    }
    if (r.react) p.play?.(r.react, afterReact);
    else if (r.hold) p.play?.(r.hold, holdOpts);
  };
  return {
    get on() { return on; },
    /** (probes) who is acted, their role and when they start */
    get cast() { return cast.map(c => ({ key: c.key, delay: +c.delay.toFixed(2), started: c.started, seated: c.seated ?? null, clip: c.p.acting?.name ?? null })); },
    /** he is there (`alarm`, his head): everyone with a part starts theirs, nearest first */
    start(alarm: T.Vector3, people: FearPerson[]) {
      if (on) return; on = true; t = 0; at.copy(alarm);
      for (const c of leaving) release(c);
      leaving = []; cast = [];
      for (const f of people) {
        const role = A.roles[f.key] ?? (f.seated === 'floor' ? {} : null); if (!role) continue;
        const d = Math.hypot(f.p.root.position.x - at.x, f.p.root.position.z - at.z);
        const delay = A.start + T.MathUtils.clamp((d - A.near) / (A.far - A.near), 0, 1) * A.secs;
        // a seated role only for one who sits now (one standing by the bench reacts standing)
        const seated = f.seated === 'seat' && !role.seated ? null : f.seated;
        cast.push({ ...f, seated, role, delay, started: false, yaw0: f.p.root.rotation.y, act0: f.p.act, run: null, stood: 0, leave: null });
        f.p.root.userData.fear = true; f.p.root.userData.fearFloor = seated === 'floor'; f.p.act = null;
        if (seated !== 'floor') f.p.idle?.(null);
      }
    },
    tick(dt: number) {
      if (!on && !leaving.length) return;
      t += dt;
      for (const c of on ? cast : []) {
        if (!c.started) { if (t >= c.delay) { c.started = true; begin(c); } else continue; }
        const r = c.run;
        if (r && r.t < r.secs) {
          r.t = Math.min(r.secs, r.t + dt); const u = r.t / r.secs, e = u * u * (3 - 2 * u);
          c.p.root.position.lerpVectors(r.from, r.to, e);
          turnToward(c.p.root, yawTo(r.from, r.to), dt * 9);
          if (r.t >= r.secs) { c.p.root.userData.fearMoving = 0; const h = c.role.hold; c.p.play?.(h ?? null, h ? { loop: true, speed: c.role.holdPace ?? 1, blend: .4 } : { blend: .4 }); }
          continue;
        }
        if (c.seated === 'floor' || (c.seated === 'seat' && t < c.stood)) continue;
        const k = c.role.turn ?? A.turn; if (k > 0) turnToward(c.p.root, yawTo(c.p.root.position, at), dt * k);
      }
      // the ones who stood up from a seat: turned back to it, then down onto it
      for (let i = leaving.length - 1; i >= 0; i--) {
        const c = leaving[i];
        if (c.leave === 'turn') { if (turnToward(c.p.root, c.yaw0, dt * 2) < .04) { c.leave = 'sit'; c.p.play?.(A.sitAgain, { speed: .9, blend: .45, carry: true, then: c.sitThen ?? null, thenOpts: c.sitThen ? { loop: true, speed: .7, blend: .6 } : undefined }); } }
        else if (c.p.acting?.name !== A.sitAgain) { release(c); leaving.splice(i, 1); }
      }
    },
    /** one is let go early (one who walks out after him: the scene moves them itself) */
    letGo(key: string) {
      const i = cast.findIndex(c => c.key === key); if (i < 0) return;
      const c = cast[i]; cast.splice(i, 1); c.p.play?.(null, { blend: .6 }); release(c);
    },
    /** the scene lets them go: back to their morning (one stood up from a seat sits down again first) */
    stop() {
      if (!on) return; on = false;
      for (const c of cast) {
        if (c.seated === 'floor') { c.p.over?.(null, { blend: .8 }); release(c); continue; }
        if (c.seated === 'seat' && c.started) { c.p.play?.(null, { blend: .8 }); c.leave = 'turn'; leaving.push(c); continue; }
        c.p.root.userData.fearMoving = 0; c.p.play?.(null, { blend: .9 }); release(c);
      }
      cast = [];
    },
  };
}
export type Arrival = ReturnType<typeof createArrival>;

/** the one arrival the court and the morning share: each says who it has (court-scene.ts, painted-life.ts); the morning,
 *  which sees him come and go (its `alarm`), starts, ticks and stops it */
const sources = new Map<string, () => FearPerson[]>();
export const ARRIVING = createArrival();
export const fearCast = (name: string, list: () => FearPerson[]) => { sources.set(name, list); };
export const fearEveryone = (): FearPerson[] => [...sources.values()].flatMap(f => f());
(window as unknown as { __vlArrival?: unknown }).__vlArrival = ARRIVING;
