// The rules of looking inward (task PF3), pure and game-agnostic: what is on a speaker's ribbon, what his next-word
// engine (kit/ngram.ts) offers after it, and which of those he can say. A word can be said if it is his (met) or still on
// the ribbon (heard, borrowed); the ghosts are the engine's likeliest next words after the ribbon's last word, from its
// real counts, brightest first. Nothing here knows what a lock or a duel wants.
import { clauses, type Ngram } from './ngram';

/** the words of a line, as the engine reads them (a trailing "…" is only a pause) */
export const wordsOf = (line: string) => clauses(line.replace(/…/g, ' ')).flat();
/** a line as the engine should read it */
export const readable = (line: string) => line.replace(/…/g, ' ');

export interface Ghost {
  word: string;
  /** times read right after the ribbon's last word */
  count: number;
  /** its share of the ghosts' counts (0..1) */
  share: number;
  /** 0 is the brightest */
  rank: number;
  /** can he say it: his, or still on the ribbon */
  usable: boolean;
}
export function ghostsOf(engine: Ngram, ribbon: string[], met: { has(w: string): boolean }, n = 4): Ghost[] {
  const ctx = ribbon[ribbon.length - 1]; if (!ctx) return [];
  const s = engine.suggest([ctx], n, n).slice(0, n), total = s.reduce((a, x) => a + x.count, 0) || 1;
  return s.map((x, rank) => ({ word: x.word, count: x.count, share: x.count / total, rank, usable: met.has(x.word) || ribbon.includes(x.word) }));
}
/** push words onto a ribbon of `len` words (the oldest fall off the end) */
export function pushRibbon(ribbon: string[], words: string[], len: number) { for (const w of words) ribbon.push(w); while (ribbon.length > len) ribbon.shift(); return ribbon; }
