import * as T from 'three';

// (task LT1) A plan of light laid over the moods (kit/sky-mood.ts). A mood says what light a PLACE has; a plan says what light a SCENE
// of the story has there. It is data: an ordered list of scenes, each with the values that differ from the place's own mood, when it
// holds (a moment of the story, a stretch of ground, or both) and how long it takes to come in. Nothing runs by a clock: a light changes
// because he has gone somewhere or something has happened, so somebody who stands still keeps the light he stands in.
//  - The plan is laid on the finished blend, in place (the sky's uniforms hold those colour objects), and under a forced mood: a film
//    or a passing night forces its own over it, and when it lets go the plan's hour is there again.
//  - The first light asked for is there at once, so a later start or a resumed game finds its own.
//  - The sun turns on its own time (`turn`): 0 on a cut, else slow. A kept shadow map is redrawn as it turns, so cuts are the best place.
// Names no game: scenes, moments and places come from outside.

export interface LightScene {
  id: string;
  /** the moments it holds in (any of these); none named: in every moment */
  on?: string[];
  /** the ground it holds on, world metres; none: everywhere. Once in it, he is still in it `keep` m outside */
  in?: { x?: [number, number]; z?: [number, number]; keep?: number };
  /** seconds the light takes to come in (0: at once, for a cut) */
  secs: number;
  /** seconds the sun takes to turn to its place (left out: as `secs`) */
  turn?: number;
  /** where the sun stands, degrees: round from -z toward -x (0 -z, 90 -x, 180 +z), and up from the horizon */
  sun?: [number, number];
  /** the mood's values that differ here (any number or colour key of a mood, the game's own keys too) */
  light: Record<string, string | number>;
}
export interface LightNow { /** null: no plan, the place's own mood */ moment: string | null; at: { x: number; z: number } }
export interface LightPlanOpts {
  /** in order: of those that hold now, the last one is the light */
  scenes: LightScene[];
  now: () => LightNow;
  /** keys that no mood has, with their value where no scene sets them (read from the mood's state like the rest) */
  own?: Record<string, number>;
  /** seconds back to the place's own mood when the plan lets go */
  release?: number;
}
type State = Record<string, unknown>;

/** the direction toward the sun from `sun` degrees */
export function sunAt([round, up]: [number, number], out = new T.Vector3()): T.Vector3 {
  const a = T.MathUtils.degToRad(round), e = T.MathUtils.degToRad(up);
  return out.set(-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
}

const ease = (u: number) => u * u * (3 - 2 * u);
/** shares that sum to 1 and move from what they were to one of them */
function shares(n: number) {
  const k = new Float64Array(n), from = new Float64Array(n); let to = 0, u = 1, secs = 0; k[0] = 1;
  return {
    k,
    go(i: number, s: number) { from.set(k); to = i; u = s > 0 ? 0 : 1; secs = s; if (u === 1) k.fill(0).fill(1, i, i + 1); },
    tick(dt: number) { if (u >= 1) return; u = Math.min(1, u + dt / secs); const e = ease(u); for (let i = 0; i < n; i++) k[i] = from[i] * (1 - e) + (i === to ? e : 0); },
    get moving() { return u < 1; },
  };
}

export function buildLightPlan(o: LightPlanOpts) {
  const S = o.scenes, own = o.own ?? {}, light = shares(S.length + 1), sun = shares(S.length + 1);   // (share 0: the place's own mood)
  const vals = S.map(s => Object.fromEntries(Object.entries(s.light).map(([k, v]) => [k, typeof v === 'string' ? new T.Color(v) : v])) as Record<string, T.Color | number>);
  const dirs = S.map(s => s.sun ? sunAt(s.sun) : null), here = new T.Vector3(), v = new T.Vector3();
  const keys = [...new Set([...Object.keys(own), ...S.flatMap(s => Object.keys(s.light))])], told = new Set<string>();
  let cur = -1, begun = false, was: number | null = null, held: number | null = null;   // cur: the scene's place in the list + 1; 0 the place's own; -1 not asked yet

  const holds = (s: LightScene, i: number, n: LightNow) => {
    if (s.on && !s.on.includes(n.moment!)) return false;
    const B = s.in, m = cur === i + 1 ? B?.keep ?? 0 : 0; if (!B) return true;
    return (!B.x || (n.at.x >= B.x[0] - m && n.at.x <= B.x[1] + m)) && (!B.z || (n.at.z >= B.z[0] - m && n.at.z <= B.z[1] + m));
  };
  const pick = () => {
    if (held !== null) return held;
    const n = o.now(); if (n.moment === null) return 0;
    for (let i = S.length - 1; i >= 0; i--) if (holds(S[i], i, n)) return i + 1;
    return 0;
  };

  return {
    /** lay the plan on a mood's live state; `t` s, the mood's own time (it stands while the game stands) */
    over(state: object, t: number) {
      const st = state as State, dt = was === null ? 0 : Math.max(0, t - was), next = pick(); was = t;
      if (next !== cur) {
        const s = S[next - 1], first = !begun /* (LT1-R1) no scene has held yet: a title or a start stood before this one */, secs = first ? 0 : s ? s.secs : o.release ?? 0;
        light.go(next, secs); sun.go(next, first ? 0 : s?.turn ?? secs); cur = next; begun ||= next > 0;
      }
      light.tick(dt); sun.tick(dt);
      for (const key of keys) {
        const mine = key in own, base = mine ? own[key] : st[key];
        if (base === undefined) { if (!told.has(key)) { told.add(key); console.warn('light plan: no mood has', key); } continue; }
        if ((base as T.Color).isColor) {
          const c = base as T.Color; let r = c.r * light.k[0], g = c.g * light.k[0], b = c.b * light.k[0];
          for (let i = 0; i < S.length; i++) { const w = light.k[i + 1]; if (!w) continue; const x = (vals[i][key] ?? c) as T.Color; r += x.r * w; g += x.g * w; b += x.b * w; }
          c.setRGB(r, g, b, T.ColorManagement.workingColorSpace);
        } else {
          let n = (base as number) * light.k[0]; for (let i = 0; i < S.length; i++) if (light.k[i + 1]) n += ((vals[i][key] ?? base) as number) * light.k[i + 1];
          st[key] = n;
        }
      }
      const d = st.sunDir as T.Vector3 | undefined;
      if (d) { here.copy(d).normalize(); v.copy(here).multiplyScalar(sun.k[0]); for (let i = 0; i < S.length; i++) if (sun.k[i + 1]) v.addScaledVector(dirs[i] ?? here, sun.k[i + 1]); if (v.lengthSq() > 1e-6) d.copy(v).normalize(); }
    },
    /** which light it is; how much of each is in the picture (for probes) */
    get scene() { return cur > 0 ? S[cur - 1].id : null; },
    get shares() { return Object.fromEntries([['(the place)', light.k[0]], ...S.map((s, i) => [s.id, light.k[i + 1]])].filter(x => (x[1] as number) > .001)); },
    get moving() { return light.moving || sun.moving; },
    /** (a light bench) hold one scene whatever happens; null lets go */
    hold(id: string | null) { const i = S.findIndex(s => s.id === id); held = id === null ? null : i + 1; },
    /** (a light bench) other values for a scene, at once; a key given as null goes back to the place's own */
    set(id: string, p: { sun?: [number, number]; light?: Record<string, string | number | null> }) {
      const i = S.findIndex(s => s.id === id); if (i < 0) return false;
      if (p.sun) dirs[i] = sunAt(p.sun);
      for (const [k, x] of Object.entries(p.light ?? {})) { if (x === null) delete vals[i][k]; else vals[i][k] = typeof x === 'string' ? new T.Color(x) : x; if (!keys.includes(k)) keys.push(k); }
      return true;
    },
  };
}
export type LightPlan = ReturnType<typeof buildLightPlan>;
