// What is likely here: how probable a short phrase is, given what the surroundings "say". Each source (a place, a patch of
// flowers, a sign) holds a text; a next-word model (kit/ngram.ts) reads it. A phrase's odds from one source are the chance of
// its first word in that text times the chance of each next word after the one before (bigram counts, lightly smoothed). The
// sources near the speaker count, the nearer the more: so standing by the flowers makes a flowery phrase likelier, as a
// language model's context shapes its next words. Pure and game-agnostic: the game gives the sources and the phrases.

import { clauses, createNgram } from './ngram';

export interface LikelySource {
  id: string;
  /** where it is (x, z) and how far it is heard */
  at: [number, number]; reach: number;
  /** what it says (sentences; read by the next-word model) */
  text: string;
  /** how loudly, at its own spot (1: as loud as any) */
  weight?: number;
}
export interface Odds {
  /** 0..1 across the phrases asked about together (they share it) */
  p: number;
  /** each source's share of it (only the ones that gave something) */
  from: { id: string; at: [number, number]; share: number }[];
}

export function buildLikely(sources: LikelySource[], o: { smooth?: number } = {}) {
  const k = o.smooth ?? .02;
  const models = sources.map(s => {
    const ng = createNgram(2); ng.read(s.text);
    const uni = new Map<string, number>(); let total = 0;
    for (const c of clauses(s.text)) for (const w of c) { uni.set(w, (uni.get(w) ?? 0) + 1); total++; }
    const rowTotal = new Map<string, number>();
    return { s, ng, uni, total, rowTotal, vocab: uni.size + 1 };
  });
  /** a phrase's odds from one model (its content words, in order) */
  function oddsIn(m: typeof models[number], words: string[]) {
    if (!words.length) return 0;
    let p = ((m.uni.get(words[0]) ?? 0) + k) / (m.total + k * m.vocab);
    for (let i = 1; i < words.length; i++) {
      const prev = words[i - 1];
      let row = m.rowTotal.get(prev); if (row === undefined) { row = m.ng.suggest([prev], 999, 999).reduce((n, s) => n + s.count, 0); m.rowTotal.set(prev, row); }
      p *= (m.ng.count(prev, words[i]) + k) / (row + k * m.vocab);
    }
    return p;
  }
  /** how much each source is heard at (x, z) */
  const heard = (x: number, z: number) => models.map(m => {
    const d = Math.hypot(x - m.s.at[0], z - m.s.at[1]);
    return Math.max(0, 1 - d / m.s.reach) * (m.s.weight ?? 1);
  });
  return {
    heard,
    /** the odds of each phrase at (x, z), shared among them (they sum to 1 when any source is heard) */
    odds(phrases: string[][], x: number, z: number): Odds[] {
      const w = heard(x, z);
      const raw = phrases.map(ph => models.map((m, i) => w[i] * oddsIn(m, ph)));
      const sum = raw.reduce((n, r) => n + r.reduce((a, b) => a + b, 0), 0) || 1;
      return raw.map(r => {
        const tot = r.reduce((a, b) => a + b, 0);
        return { p: tot / sum, from: r.map((v, i) => ({ id: models[i].s.id, at: models[i].s.at, share: tot ? v / tot : 0 })).filter(f => f.share > .08) };
      });
    },
  };
}
export type Likely = ReturnType<typeof buildLikely>;
