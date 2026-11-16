// The Peal: a rank for reading the engine (design 13 Nov, FLAIR-RESEARCH "Recommendations" A; task G).
// It rises only when the player called what the engine would do before it did it, and was right. It is a
// flourish, not a grade:
//   - it never falls: a wrong cast or a wrong call holds it (points are only ever added);
//   - it is never spent and gates nothing (nothing in any rules spec can read it; tools/pealcheck.mjs proves it);
//   - it is not learning evidence: it watches what stations do (kit/station.ts `stationActs`) and writes nothing to
//     the learning record (the calls themselves are already logged there, judged by the rules);
//   - a call counts once per distinct state (the ring, or the notes in the satchel): the same read twice is not a
//     second read; calling something that was NOT the engine's favourite, and being right, counts double;
//   - a call is scored when its outcome is witnessed (the cast it was made for), not when it is tapped.
// What it looks and sounds like is the game's (host); which calls feed it, the steps, the words and Zip's lines are
// data (a PealSpec, worlds/*-peal.ts). Game-agnostic: any game with stations can have one.
import type { StationAct } from './station';

export interface PealStep {
  id: string;
  /** points needed (strictly rising, step after step) */
  at: number;
  /** how many bells ring when it is reached (one more per step, rising) */
  bells: number;
  /** the music layer that joins at this step and stays (the soundscape's `layers`), or none */
  layer?: string;
}
export interface PealSource {
  /** the station (activity id) and the decision its rules judge (`decide:<decision>:right|wrong[:choice]`) */
  station: string; decision: string;
  /** which stop of the main path it belongs to (1, 2, 3…), for the reach proof */
  stop: number;
  points: number;
  /** choices that were not the engine's favourite outcome: right, they count double */
  double?: string[];
  /** what makes two calls "the same state": these fields of the station's state before the call (in order, or
   *  sorted when order does not matter). Unset: one state (the call counts once) */
  keyBy?: { fields: string[]; sorted?: boolean };
  /** the call is scored when an event matching this (a regular expression) is emitted by the same station:
   *  the outcome it called is being shown */
  settle: string;
  /** seconds after the settling event, so the bells ring as the outcome shows, not before it */
  delay: number;
  /** events of the same station that take the call back (the ring was changed after calling) */
  drop?: string[];
  /** at most this many points from this source (farming the same lesson does not climb the rank) */
  cap: number;
}
export interface PealText {
  /** the rank's word, by step id (rises from the hero once, in gold) */
  words: Record<string, string>;
  /** the hero's one thought on reaching each step (optional per step) */
  lines: Record<string, string>;
  /** the hero's line the first time it rises (in place of that step's line): what fed it */
  first?: string;
}
export interface PealSpec {
  schema: 'vibelearn.peal.v1';
  steps: PealStep[];
  sources: PealSource[];
  /** a right call between steps: one soft bell (so the player learns what feeds it) */
  soft: { bell: number; volume: number };
  /** the top step: every bell in view answers, and the sky brightens for a breath */
  top: { brighten: number; secs: number };
  /** the step-up, as an event (task H0): the word big in the view for `secs` (half as long again at the top), and a
   *  warm flash of the sky (`flash` colour, `flashK` strength, `flashSecs`) with the light lifted by `brighten` */
  rise?: { secs: number; flash: string; flashK: number; flashSecs: number; brighten: number };
  /** locale → words and lines (callouts are ours, kept in one table so they can be swapped or localised) */
  text: Record<string, PealText>;
}

export interface PealState { points: number; counted: string[]; from: Record<string, number> }

export interface PealHost {
  /** a step was reached (index into spec.steps): ring the peal, show the word, add the layer, think the line */
  step(index: number, step: PealStep, word: string, line: string | null, top: boolean): void;
  /** a right call between steps */
  soft(): void;
  /** the rank changed (to keep it with the checkpoint) */
  changed?(s: PealState): void;
}

const keyOf = (src: PealSource, before: Record<string, unknown>) => {
  if (!src.keyBy) return '*';
  const v = src.keyBy.fields.map(f => String(before[f] ?? 'none')).filter(x => x !== 'none');
  return (src.keyBy.sorted ? v.sort() : v).join('+') || '-';
};
const DECIDE = /^decide:([A-Za-z0-9._-]+):(right|wrong)(?::(.+))?$/;

/** which step these points reach (-1: none yet) */
export const stepAt = (spec: PealSpec, points: number) => { let k = -1; spec.steps.forEach((s, i) => { if (points >= s.at) k = i; }); return k; };

export function createPeal(spec: PealSpec, host: PealHost, opts: { locale?: string } = {}) {
  const text = spec.text[opts.locale ?? 'en'] ?? spec.text.en;
  let points = 0; const counted = new Set<string>(), from: Record<string, number> = {};
  // calls waiting for their outcome, and scored calls waiting for their moment
  const pending = new Map<PealSource, { key: string; pts: number }>();
  const timers: { at: number; fn: () => void }[] = []; let t = 0;
  const log: { t: number; source: string; key: string; pts: number; points: number; step: number }[] = [];
  const score = (src: PealSource, key: string, pts: number) => {
    const id = `${src.station}|${src.decision}|${key}`, sid = `${src.station}|${src.decision}`;
    if (counted.has(id)) return;
    const room = src.cap - (from[sid] ?? 0); if (room <= 0) return;
    const add = Math.min(room, pts), was = stepAt(spec, points);
    counted.add(id); from[sid] = (from[sid] ?? 0) + add; points += add;
    const now = stepAt(spec, points);
    log.push({ t, source: sid, key, pts: add, points, step: now });
    // only rising: one peal per step crossed (a double can cross two: the higher one rings)
    if (now > was) { const s = spec.steps[now]; host.step(now, s, text.words[s.id] ?? s.id, text.lines[s.id] ?? null, now === spec.steps.length - 1); }
    else host.soft();
    host.changed?.(peal.state);
  };
  const peal = {
    spec,
    get points() { return points; },
    /** the step reached (-1: none yet) */
    get step() { return stepAt(spec, points); },
    get state(): PealState { return { points, counted: [...counted], from: { ...from } }; },
    /** what was scored, for tests */
    get log() { return log.slice(); },
    /** a station did something (subscribe to kit/station.ts `stationActs`) */
    observe(a: StationAct) {
      for (const src of spec.sources) {
        if (src.station !== a.station) continue;
        for (const e of a.events) {
          const m = DECIDE.exec(e); if (!m || m[1] !== src.decision) continue;
          // a wrong call holds the rank (and takes back an earlier call for the same outcome); a right one waits for it
          if (m[2] === 'right') pending.set(src, { key: keyOf(src, a.before), pts: src.points * (src.double?.includes(m[3] ?? '') ? 2 : 1) });
          else pending.delete(src);
        }
        const p = pending.get(src); if (!p) continue;
        if (a.events.some(e => src.drop?.includes(e))) { pending.delete(src); continue; }
        const re = new RegExp(src.settle);
        if (a.events.some(e => re.test(e))) { pending.delete(src); timers.push({ at: t + src.delay, fn: () => score(src, p.key, p.pts) }); }
      }
    },
    tick(dt: number) { t += dt; for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); } },
    /** resume a saved rank, quietly: the host re-adds the layers up to this step without ringing */
    restore(s: Partial<PealState> | null | undefined) {
      if (!s || typeof s.points !== 'number' || !(s.points >= 0)) return;
      points = s.points; counted.clear(); for (const k of s.counted ?? []) counted.add(String(k));
      for (const k of Object.keys(from)) delete from[k]; Object.assign(from, s.from ?? {});
    },
  };
  return peal;
}
export type Peal = ReturnType<typeof createPeal>;

/** Checks a peal from data: steps rise, points only add, every source can be judged right by its rules, and each
 *  step is reachable on the main path (by the stop named), the top only at the last stop. `rules`: the game's
 *  GameRulesSpecs by station id; `stops`: how many stops the main path has. */
export function pealIssues(spec: PealSpec, rules: Record<string, { state: Record<string, unknown>; actions: Record<string, { emits?: string[]; branches?: { emits?: string[] }[] }> }>, o: { stops: number; mustReach?: Record<string, number> }) {
  const issues: string[] = [];
  if (spec.schema !== 'vibelearn.peal.v1') issues.push(`unknown schema ${spec.schema}`);
  spec.steps.forEach((s, i) => { if (i && s.at <= spec.steps[i - 1].at) issues.push(`step ${s.id} (${s.at}) does not rise above ${spec.steps[i - 1].id}`); if (s.bells < (i ? spec.steps[i - 1].bells + 1 : 1)) issues.push(`step ${s.id}: one more bell per step`); });
  for (const s of spec.sources) {
    if (!(s.points > 0)) issues.push(`${s.station}/${s.decision}: points must be positive (the rank only rises)`);
    if (!(s.cap >= s.points)) issues.push(`${s.station}/${s.decision}: its cap is below one call`);
    const r = rules[s.station]; if (!r) { issues.push(`${s.station}: no rules for this station`); continue; }
    const emitted = Object.values(r.actions).flatMap(a => [...(a.emits ?? []), ...(a.branches ?? []).flatMap(b => b.emits ?? [])]);
    const rights = emitted.map(e => DECIDE.exec(e)).filter((m): m is RegExpExecArray => !!m && m[1] === s.decision && m[2] === 'right');
    if (!rights.length) issues.push(`${s.station}/${s.decision}: its rules never judge it right`);
    for (const d of s.double ?? []) if (!rights.some(m => m[3] === d)) issues.push(`${s.station}/${s.decision}: double for "${d}", which is never a right call`);
    try { const re = new RegExp(s.settle); if (!emitted.some(e => re.test(e))) issues.push(`${s.station}/${s.decision}: nothing its rules emit settles it (${s.settle})`); } catch { issues.push(`${s.station}/${s.decision}: settle is not a pattern`); }
    for (const f of s.keyBy?.fields ?? []) if (!(f in r.state)) issues.push(`${s.station}/${s.decision}: key field "${f}" is not in its state`);
  }
  // it gates nothing: no rules spec has a field or reads a name that is the peal's
  const names = ['peal', 'rank', ...spec.steps.map(s => s.id)];
  for (const [id, r] of Object.entries(rules)) {
    for (const f of Object.keys(r.state)) if (names.includes(f.toLowerCase())) issues.push(`${id}: state field "${f}" could be the peal (it must gate nothing)`);
    if (/"field":"(peal|rank)"/i.test(JSON.stringify(r.actions))) issues.push(`${id}: an action reads the peal`);
  }
  // reach on the main path: the most a player can have by the end of each stop
  const by = Array.from({ length: o.stops + 1 }, (_, k) => spec.sources.filter(s => s.stop <= k).reduce((a, s) => a + s.cap, 0));
  for (const [id, stop] of Object.entries(o.mustReach ?? {})) { const st = spec.steps.find(s => s.id === id); if (!st) issues.push(`no step "${id}"`); else if (by[stop] < st.at) issues.push(`step ${id} (${st.at}) is out of reach by stop ${stop} (at most ${by[stop]})`); }
  const top = spec.steps[spec.steps.length - 1];
  if (by[o.stops] < top.at) issues.push(`the top (${top.id}, ${top.at}) is out of reach on the main path (${by[o.stops]})`);
  if (by[o.stops - 1] >= top.at) issues.push(`the top (${top.id}) can be reached before the last stop (${by[o.stops - 1]} by stop ${o.stops - 1})`);
  for (const lc of Object.keys(spec.text)) for (const s of spec.steps) if (!spec.text[lc].words[s.id]) issues.push(`${lc}: no word for step ${s.id}`);
  return { issues, by };
}
