// (task IN1) Help for one who is stuck at a lock of the inward place, pure and game-agnostic. It writes nothing down and skips nothing: he turns to what would
// help, and says the pair over to himself until his own engine finds it likeliest. That is how the engine always learns; here the one who repeats is him.
import type { Ngram } from './ngram';
import { wordsOf } from './inward-rules';

/** when the help comes: after so many words that did not open the lock, or so many lines heard at it (0: never by that count) */
export interface HelpLimits { misses: number; heard: number; /** how often at one lock he starts the word aloud; after that he only looks */ breaths?: number }   // (task IN1)
export interface HelpSource { id: string; lines: string[] }
export function inwardHelp(sources: HelpSource[], limits: HelpLimits) {
  const said = sources.map(s => ({ id: s.id, ws: wordsOf(s.lines[0]) as string[] }));
  let lock = '', misses = 0, heard = 0, breaths = 0;   // (task IN1)
  /** the words after which somebody here says `want` */
  const cues = (want: string) => new Set(said.flatMap(s => s.ws.flatMap((w, i) => i && w === want && s.ws[i - 1] !== want ? [s.ws[i - 1]] : [])));
  const api = {
    /** the lock that is asked now; a new one starts the count again */
    at(want: string) { if (want !== lock) { lock = want; misses = heard = breaths = 0; } },   // (task IN1)
    miss() { misses++; }, hear() { heard++; },
    /** may he start the word aloud once more here? (counts it) */
    breath() { return breaths++ < (limits.breaths ?? Infinity); },   // (task IN1, IN1-R4)
    get on() { return !!lock && ((limits.misses > 0 && misses >= limits.misses) || (limits.heard > 0 && heard >= limits.heard)); },
    get counts() { return { lock, misses, heard }; },
    /** whom he turns to: one who says the word, while he has never heard it in its place; then one whose line stops just before it; null: the lock itself, it can be said now */
    next(engine: Ngram, last: string | undefined): string | null {
      const C = cues(lock); if (last && C.has(last)) return null;
      if (![...C].some(c => engine.count(c, lock) > 0)) { const t = said.find(s => s.ws.some((w, i) => i && w === lock && C.has(s.ws[i - 1]))); if (t) return t.id; }
      const rivals = (ws: string[]) => ws.filter((w, i) => i && C.has(ws[i - 1]) && w !== lock).length;
      return said.filter(s => C.has(s.ws[s.ws.length - 1])).sort((a, b) => rivals(a.ws) - rivals(b.ws))[0]?.id ?? null; },
    /** how many times he has to say the pair over for the word to be the likeliest here (0: it is, or this is not the place for it) */
    over(engine: Ngram, last: string | undefined): number { if (!last || !cues(lock).has(last)) return 0; const top = engine.suggest([last], 1, 1)[0]; return !top || top.word !== lock ? (top?.count ?? 0) - engine.count(last, lock) + 1 : 0; },
  };
  return api;
}
export type InwardHelp = ReturnType<typeof inwardHelp>;
