import * as T from 'three';

// Authored acting for a rigged body: a few seconds of performance, looped with variation (task SC1; docs/DIRECTING.md:
// "people are actors"). A performance is a list of keys in time. Each key may give a pose (turns added on top of whatever
// the clips do, per bone, radians x y z), where the eyes and head go (a named target the game resolves), a feeling for
// the face, a cue for whoever watches (the game decides what that means), and how loud the person's own sound is. A key
// that names no pose holds the one before; poses ease from key to key (smooth in and out), so a pose given twice is a
// hold. Each time round the loop the performance runs a little faster or slower and a little larger or smaller (`vary`),
// so a loop never reads as a loop; `gap` holds the last pose a while before it starts again.
// Game-agnostic: bone names, target names and feelings are the game's (data in src/worlds/).

export type Turn = [number, number, number];
export interface ActKey {
  /** seconds into the performance */
  at: number;
  /** turns added to bones (bone name -> [x, y, z] radians); `hips` moves the hips (m, in the body's space) */
  pose?: Record<string, Turn>;
  hips?: Turn;
  /** where the eyes and head go (a target the game names), null: their own idle glances */
  look?: string | null;
  /** a feeling for the face (kit/face-rig.ts FEELINGS names), null: their resting face */
  feel?: string | null;
  /** a cue for whoever watches (the game's: e.g. what the lead actor feels standing here) */
  cue?: string | null;
  /** the person's own sound, 0 … 1 */
  sound?: number;
  /** how much the clips' idle still runs under the pose (1: as it is; 0: held), eased */
  idle?: number;
}
export interface Performance {
  /** length of one time round, s (the last key should come back to the first pose) */
  secs: number;
  keys: ActKey[];
  /** how much each time round differs (0 … .5): speed and size */
  vary?: number;
  /** (task ST1) where in it the first round is found (s), held there for the longest `gap`; else anywhere */
  from?: number;
  /** seconds held at the end before it starts again [min, max] */
  gap?: [number, number];
}

export interface ActFrame { pose: Record<string, Turn>; hips: Turn; look: string | null; feel: string | null; cue: string | null; sound: number; idle: number; t: number; loop: number }

interface Resolved { at: number; pose: Record<string, Turn>; hips: Turn; look: string | null; feel: string | null; cue: string | null; sound: number; idle: number }

/** fill every key with what it inherits (a key without a pose holds the last one) */
function resolve(p: Performance): Resolved[] {
  let pose: Record<string, Turn> = {}, hips: Turn = [0, 0, 0], look: string | null = null, feel: string | null = null, cue: string | null = null, sound = 0, idle = 1;
  return [...p.keys].sort((a, b) => a.at - b.at).map(k => {
    if (k.pose) pose = k.pose; if (k.hips) hips = k.hips;
    if (k.look !== undefined) look = k.look; if (k.feel !== undefined) feel = k.feel; if (k.cue !== undefined) cue = k.cue;
    if (k.sound !== undefined) sound = k.sound; if (k.idle !== undefined) idle = k.idle;
    return { at: k.at, pose, hips, look, feel, cue, sound, idle };
  });
}

const ease = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);

/** play a performance: `tick(dt)` gives this frame's pose, look, feeling, cue and sound level */
export function createActing(perf: Performance, seed = Math.random()) {
  const keys = resolve(perf), vary = perf.vary ?? .15, gap = perf.gap ?? [0, 0];
  let s = Math.floor(seed * 1e6) + 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let t = rnd() * perf.secs, speed = 1, size = 1, hold = 0, loop = 0; if (perf.from !== undefined) { t = perf.from; hold = gap[1]; }
  const frame: ActFrame = { pose: {}, hips: [0, 0, 0], look: null, feel: null, cue: null, sound: 0, idle: 1, t: 0, loop: 0 };
  const names = [...new Set(keys.flatMap(k => Object.keys(k.pose)))];
  for (const n of names) frame.pose[n] = [0, 0, 0];
  const again = () => { speed = 1 + (rnd() * 2 - 1) * vary; size = 1 + (rnd() * 2 - 1) * vary * .6; hold = gap[0] + rnd() * (gap[1] - gap[0]); loop++; };
  return {
    perf,
    /** restart from the top (a cue from the story) */
    restart() { t = 0; hold = 0; },
    tick(dt: number): ActFrame {
      if (hold > 0) hold -= dt; else { t += dt * speed; if (t >= perf.secs) { t -= perf.secs; again(); } }
      let i = 0; while (i < keys.length - 1 && keys[i + 1].at <= t) i++;
      const a = keys[i], b = keys[Math.min(keys.length - 1, i + 1)];
      const u = b === a || b.at <= a.at ? 0 : ease(T.MathUtils.clamp((t - a.at) / (b.at - a.at), 0, 1));
      for (const n of names) {
        const pa = a.pose[n], pb = b.pose[n], o = frame.pose[n];
        for (let j = 0; j < 3; j++) o[j] = ((pa?.[j] ?? 0) * (1 - u) + (pb?.[j] ?? 0) * u) * size;
      }
      for (let j = 0; j < 3; j++) frame.hips[j] = (a.hips[j] * (1 - u) + b.hips[j] * u) * size;
      frame.look = a.look; frame.feel = a.feel; frame.cue = a.cue;
      frame.sound = a.sound + (b.sound - a.sound) * u; frame.idle = a.idle + (b.idle - a.idle) * u;
      frame.t = t; frame.loop = loop;
      return frame;
    },
  };
}
export type Acting = ReturnType<typeof createActing>;

const q = new T.Quaternion(), e = new T.Euler();
/** lay a frame's pose over a skeleton (after the clips), scaled by `k` (0 … 1: how much of it shows) */
export function applyPose(bones: Record<string, T.Bone>, pose: Record<string, Turn>, k: number, hips?: Turn, hipsBone = 'Hips') {
  if (k <= 0) return;
  for (const n in pose) { const b = bones[n], p = pose[n]; if (!b) continue; b.quaternion.multiply(q.setFromEuler(e.set(p[0] * k, p[1] * k, p[2] * k))); }
  const h = hips && bones[hipsBone]; if (h && hips) { h.position.x += hips[0] * k; h.position.y += hips[1] * k; h.position.z += hips[2] * k; }
}
