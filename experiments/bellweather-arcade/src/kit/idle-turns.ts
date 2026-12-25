// Small turns that fill a time in which the player does nothing (task IM1). It keeps the time and the order and knows nobody: the host says
// how long he has done nothing, whether the floor is free and when a walk has arrived; this hands back what is to be acted now. Turns are
// told once, in the order given; one cut before its point may come again, unless it had an ending of its own for that (a line said as they let go). The moment he stirs, the turn lets go. No three and no window:
// it runs as a table too.   (task IM1)
export interface TurnBeat { who: string; wait?: number; along?: boolean; to?: string; say?: string }   // (task IM1)
export interface Turn<B extends TurnBeat> { id: string; beats: B[]; after?: string[]; point: number; quiet: number; stir: (B & { from?: number; till?: number })[] }   // (task IM1)
export interface TurnTimes { nothingFor: number; hung: number; line: number; lineFrom: number; lineEach: number; walkMost: number; again: number }   // (task IM1)
export interface TurnFacts<B extends TurnBeat> {   // (task IM1)
  /** s of truly nothing */ idle: number;
  /** s the thing he is left with has stood (null: it does not) */ hanging: number | null;
  /** nobody else has the floor */ free: boolean;
  /** somebody's voice is in the air that is not a turn's */ voice: boolean;
  /** has this one got to where it was going? */ arrived(b: B): boolean;
  /** everybody and everything the turn needs is here */ can(t: Turn<B>): boolean;
}
export type TurnCue<B extends TurnBeat> = { do: 'begin'; turn: Turn<B> } | { do: 'beat'; turn: Turn<B>; beat: B; letting: boolean } | { do: 'over'; turn: Turn<B>; cut: boolean };   // (task IM1)

export const lineSecs = (s: string, N: TurnTimes) => Math.max(N.line, N.lineFrom + s.length * N.lineEach);   // (task IM1)

export function createIdleTurns<B extends TurnBeat>(turns: Turn<B>[], N: TurnTimes) {   // (task IM1)
  /** `t`: s since the last beat began; `done`: s since it was over */
  interface Now { turn: Turn<B>; beats: B[]; i: number; t: number; done: number; letting: boolean }
  /** `told`: it does not come again; `reached`: its point was seen, so what builds on it may come */
  const told = new Set<string>(), reached = new Set<string>(), cuts = new Map<string, number>();
  let now: Now | null = null, quiet = 0, asked: string | null = null;
  const over = (b: B | undefined, t: number, F: TurnFacts<B>) => !b || !!b.along || (b.say ? t >= lineSecs(b.say, N) : b.to && b.to !== 'home' ? t >= N.walkMost || (t > 0 && F.arrived(b)) : true);   // (task IM1) (`t > 0`: never asked in the tick that sends them, before they have gone)
  function run(n: Now, dt: number, F: TurnFacts<B>, out: TurnCue<B>[]) {   // (task IM1)
    let step = dt; n.t += dt;
    while (over(n.beats[n.i - 1], n.t, F)) {
      n.done += step; step = 0; const b = n.beats[n.i];
      if (!b) { now = null; asked = null; quiet = n.letting ? 0 : n.turn.quiet; out.push({ do: 'over', turn: n.turn, cut: n.letting }); return; }
      if (n.done < (b.wait ?? 0) || (b.say && F.voice)) return;
      if (!n.letting && n.i >= n.turn.point) { told.add(n.turn.id); reached.add(n.turn.id); }
      n.i++; n.t = n.done = 0; out.push({ do: 'beat', turn: n.turn, beat: b, letting: n.letting });
    }
  }
  /** he stirred: no beat of the turn begins any more; those who are there let go */
  function letGo(n: Now): Now {   // (task IM1)
    const at = n.i - 1, id = n.turn.id, beats = n.turn.stir.filter(b => at >= (b.from ?? 0) && at < (b.till ?? Infinity));
    if (!told.has(id)) { const c = (cuts.get(id) ?? 0) + 1; cuts.set(id, c); if (c > N.again || beats.some(b => b.say)) told.add(id); }
    return { turn: n.turn, beats, i: 0, t: 0, done: 0, letting: true };
  }
  return {   // (task IM1)
    tick(dt: number, F: TurnFacts<B>): TurnCue<B>[] {
      const out: TurnCue<B>[] = [];
      if (now) {
        if (!now.letting && !asked && F.idle < N.nothingFor) { now = letGo(now); run(now, 0, F, out); } else run(now, dt, F, out);
        return out;
      }
      let next: Turn<B> | undefined;
      if (asked) { next = turns.find(t => t.id === asked && F.can(t)); if (!next) asked = null; }
      else {
        if (F.idle < N.nothingFor) { quiet = 0; return out; }
        if (F.hanging === null || F.hanging < N.hung || !F.free || (quiet -= dt) > 0) return out;
        next = turns.find(t => !told.has(t.id) && (t.after ?? []).every(a => reached.has(a)) && F.can(t));
      }
      if (next) { now = { turn: next, beats: next.beats, i: 0, t: 0, done: 0, letting: false }; out.push({ do: 'begin', turn: next }); }
      return out;
    },
    /** (a probe) this one now, whatever the clock says; his stirring does not cut it until `stirs()` */
    start(id: string) { now = null; asked = id; }, stirs() { asked = null; },
    /** at once, and nobody finishes anything */
    stop() { now = null; asked = null; quiet = 0; },
    get playing() { return now ? now.turn.id : null; }, get letting() { return !!now?.letting; }, get told() { return [...told]; }, get reached() { return [...reached]; }, get quiet() { return Math.max(0, quiet); },
  };
}
