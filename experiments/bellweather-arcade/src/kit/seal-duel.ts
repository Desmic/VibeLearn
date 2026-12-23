// A small duel of words against a speaker with its own next-word engine (task PF3; docs/DUEL-OF-WORDS.md "make him say
// it"). Pure and game-agnostic. Both speakers share the air: every word either says, and every line heard nearby, goes
// into it, and both engines read it. The opponent speaks one word a beat, always its likeliest next word after the last
// word in the air; its ghosts are what it is about to say. Each exchange it starts a sentence:
//   - it reaches its threat word: the player loses the exchange;
//   - it says a word off its sentence (what it heard turned it): the player wins ("turned");
//   - it has nothing to follow the air's last word with: it stumbles and the player wins, unless the exchange
//     `overrides`, when it talks over the interruption and carries on with its own sentence;
//   - the player says one of the exchange's answers first: the player wins ("answered").
// (task TS4, D1222-06) Talking over an interruption it goes on from its OWN last word, by what it has read by then: heard often enough, "stays open"
// is what follows "stays". The join itself (the interruption's end, then its word) teaches it nothing: learnt, "open" led back to the start of its
// sentence and an exchange went round for minutes. A speaker who has said `LOST` words more than its sentence holds has lost the thread and stumbles.
// The player can only say what their own engine offers (the game decides that: kit/inward-rules.ts).
import { createNgram, type Ngram } from './ngram';
import { readable, wordsOf } from './inward-rules';

export interface Exchange { opens: string[]; path: string[]; threat: string; answers: string[]; overrides?: boolean }
export type Outcome = 'threat' | 'turned' | 'stumbled' | 'answered';
export interface Source { id: string; lines: string[] }

export function createSealDuel(o: { reads: string; zip: Ngram; ribbonLen: number; air?: string[] }) {
  const seal = createNgram(2); seal.read(o.reads);
  const air: string[] = o.air ?? [];
  let X: Exchange | null = null, said = 0, pi = 0, outcome: Outcome | null = null, last: string | null = null;
  const push = (w: string) => { air.push(w); while (air.length > o.ribbonLen) air.shift(); };
  let own: string | null = null; const LOST = 3;   // (task TS4) its own last word in this exchange
  /** a pair heard in the air: both read it */
  const pair = (a: string | undefined, b: string) => { if (!a) return; const t = a + ' ' + b; seal.read(t); o.zip.read(t); };
  const api = {
    seal, air,
    get exchange() { return X; }, get outcome() { return outcome; }, get said() { return said; }, get last() { return last; },
    /** what it is about to say: its likeliest next words after the air's last word (its ghosts), brightest first */
    ghosts(n = 3) { const c = air[air.length - 1]; return c ? seal.suggest([c], n, n).slice(0, n) : []; },
    /** the word it will say on its next beat (null: it has nothing; it stumbles) */
    next(): string | null {
      if (!X) return null;
      if (said < X.opens.length) return X.opens[said];
      const g = api.ghosts(1)[0]?.word ?? null;
      if (g) return g;
      if (X.overrides && own) { const t = seal.suggest([own], 1, 1)[0]?.word; if (t) return t; }   // (task TS4)
      return X.overrides ? X.path[Math.min(pi, X.path.length - 1)] : null;
    },
    begin(x: Exchange) { own = null; /* (task TS4) */ X = x; said = 0; pi = 0; outcome = null; last = null; },
    /** its beat: it says its next word (or stumbles). Returns the outcome if the exchange ended. */
    beat(): Outcome | null {
      if (!X || outcome) return outcome;
      const w = said >= X.path.length + LOST ? null : api.next();   // (task TS4)
      if (!w) { outcome = 'stumbled'; last = null; return outcome; }
      const c = air[air.length - 1], follows = c === own || (said >= X.opens.length && api.ghosts(1)[0]?.word === w);   // (task TS4)
      if (follows) pair(c, w); else if (c) o.zip.read(c + ' ' + w); push(w); said++; last = own = w;   // (task TS4)
      if (X.path[pi] === w) pi++;
      if (w === X.threat) outcome = 'threat';
      else if (!X.path.includes(w)) outcome = 'turned';
      return outcome;
    },
    /** the player says a word */
    say(w: string): Outcome | null {
      if (!X || outcome) return outcome;
      pair(air[air.length - 1], w); push(w);
      if (X.answers.includes(w)) outcome = 'answered';
      return outcome;
    },
    /** a line heard nearby (the game says who; both engines read it whole) */
    hear(line: string) { seal.read(readable(line)); o.zip.read(readable(line)); for (const w of wordsOf(line)) push(w); },
  };
  return api;
}
export type SealDuel = ReturnType<typeof createSealDuel>;

/** a whole exchange played out with a plan of moves (for proofs: tools/probes/pf3-solve.mjs). `plan`: after the seal's
 *  `at`-th word, hear a source or say the player's brightest usable ghost. */
export function sealRound(X: Exchange, reads: string, zip: { e: Ngram; ribbon: string[]; met: Set<string> }, plan: { at: number; hear?: string; sayBest?: boolean }[], sources: Source[], ribbonLen: number) {
  // the player's engine is copied by replaying is not possible here; the duel reads into it, which is what the game does
  const d = createSealDuel({ reads, zip: zip.e, ribbonLen, air: [...zip.ribbon] });
  d.begin(X); const turn: Record<string, number> = {};
  const act = (p: { hear?: string; sayBest?: boolean }) => {
    if (p.hear) { const S = sources.find(s => s.id === p.hear)!; const k = turn[S.id] ?? 0; turn[S.id] = k + 1; d.hear(S.lines[k % S.lines.length]); }
    if (p.sayBest) { const c = d.air[d.air.length - 1]; const g = zip.e.suggest([c], 4, 4).find(x => zip.met.has(x.word) || d.air.includes(x.word)); if (g) return d.say(g.word); }
    return null;
  };
  for (const p of plan.filter(p => p.at < 0)) act(p);
  for (let beat = 0; beat < 12; beat++) {
    const r = d.beat(); if (r) return { result: r, air: d.air.slice() };
    for (const p of plan.filter(p => p.at === beat)) { const r2 = act(p); if (r2) return { result: r2, air: d.air.slice() }; }
  }
  return { result: 'none', air: d.air.slice() };
}
