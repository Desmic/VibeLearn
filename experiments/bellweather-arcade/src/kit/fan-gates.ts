import { createNgram } from './ngram';

// Fan gates: a flight where the player is the sampler (audit B2, "fly the fan"). Each next word of the sentence
// the craft speaks is a fork in the sky: the engine's guesses after the words said so far become wind gates,
// each as wide and as bright as its chance. Whichever gate the craft flies through is the word it says, and the
// next fork is built from the sentence with that word in it (each next word is made from everything said so far).
// Hands off, the wind carries the craft through the likeliest gate (it says what a cold engine would say); a
// dim gate is a crosswind with a side isle behind it: never a fail, a small detour.
// Warmth (temperature) reshapes the chances the gates are sized by: the guesses' weights raised to 1/T and
// normalised, so a hot sky widens the odd gates and a cold one narrows them.
// Pure and game-agnostic: the game gives each flight's prompt, what its engine has read and the detours, as data;
// kit/lane-flight.ts flies it. fanPaths() is the proof a game's check runs: every path ends, and every word that
// can be an odd gate has a detour.

export interface FanFlightSpec {
  /** the words already said as the craft lifts off (written in the sky before the first fork) */
  prompt: string[];
  /** what the craft's engine has read for this flight: a line, or [line, times read] */
  corpus: (string | [string, number])[];
  /** words of context it reads (2: one word back) */
  n: number;
  /** the token read after every sentence; a gate for it ends the sentence */
  end: string;
  /** how the end's gate is written */
  endLabel: string;
  /** at most this many gates at a fork (its likeliest guesses) */
  gates: number;
  /** at most this many forks: every sentence must end by then (fanPaths proves it) */
  forks: number;
  /** how words are written (the engine reads lower case) */
  display?: Record<string, string>;
  /** what a word flown through a dim gate leads past: its side isle's sign and a quip (lower-case word; the end
   *  token too, when ending the sentence early is an odd gate) */
  detours: Record<string, { isle: string; quip: string }>;
}
export interface FanGuess { word: string; label: string; p: number; rank: number }
export interface GateSpot extends FanGuess {
  /** metres across the lane (right +) and the gate's radius */
  side: number; r: number;
  /** how bright it burns, 0..1 (its chance among the gates, after warmth) */
  glow: number;
}

const lc = (w: string) => w.toLowerCase();

/** reshape chances by warmth: weights to the power 1/T, normalised (T 1: as read; under 1 sharper; over 1 flatter) */
export function warm(ps: number[], T = 1): number[] {
  const t = Math.max(.05, T), w = ps.map(p => Math.pow(Math.max(p, 1e-9), 1 / t)), s = w.reduce((a, b) => a + b, 0) || 1;
  return w.map(x => x / s);
}

/** the flight's engine: its guesses after the words said so far, the likeliest `gates` of them, chances among those */
export function fanEngine(s: FanFlightSpec) {
  const e = createNgram(s.n, { end: s.end });
  for (const l of s.corpus) if (Array.isArray(l)) e.read(l[0], l[1]); else e.read(l);
  const show = (w: string) => w === s.end ? s.endLabel : s.display?.[w] ?? w;
  const fan = (said: string[], T = 1): FanGuess[] => {
    const all = e.suggest(said.map(lc), 999, 999).slice(0, s.gates), total = all.reduce((a, x) => a + x.count, 0);
    if (!total) return [];
    const ps = warm(all.map(x => x.count / total), T);
    return all.map((x, i) => ({ word: x.word, label: show(x.word), p: ps[i], rank: i }));
  };
  return { fan, show, ngram: e };
}

/** where a fork's gates sit across a lane `half` metres to each side: widths by chance, and the likeliest not
 *  always in the same place (fork `k` turns the order), so finding it is a look, not a habit */
export function layFork(fan: FanGuess[], k: number, half = 8): GateSpot[] {
  const n = fan.length; if (!n) return [];
  // a gate's radius: 0.8 m for the faintest, up to 4 m more for a sure thing (all of them always fit the lane)
  const r = fan.map(g => .8 + 3 * g.p), gap0 = .7;
  const width = r.reduce((a, x) => a + 2 * x, 0), gap = n > 1 ? Math.min(3.2, Math.max(gap0, (2 * half - 1 - width) / (n - 1))) : 0;
  // the order across: a turn of the ranks that changes fork to fork (one gate: on the line)
  const orders: Record<number, number[][]> = { 1: [[0]], 2: [[0, 1], [1, 0]], 3: [[1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0]], 4: [[1, 0, 2, 3], [3, 1, 0, 2], [0, 2, 3, 1], [2, 3, 1, 0]] };
  const order = (orders[n] ?? [fan.map((_, i) => i)])[k % (orders[n]?.length ?? 1)];
  const total = order.reduce((a, i) => a + 2 * r[i], 0) + gap * (n - 1);
  let x = -total / 2; const out: GateSpot[] = [];
  for (const i of order) { out.push({ ...fan[i], side: n === 1 ? 0 : x + r[i], r: r[i], glow: fan[i].p }); x += 2 * r[i] + gap; }
  return out.sort((a, b) => a.rank - b.rank);
}

/** after the words said so far: the words the engine is sure of (one guess only: said by the wind, no fork) and then
 *  the fork, its guesses (two or more), or none when the sentence has ended */
export function fanStep(eng: ReturnType<typeof fanEngine>, s: FanFlightSpec, said: string[], T = 1): { sure: string[]; fan: FanGuess[] } {
  const sure: string[] = [], w = said.map(lc);
  for (let k = 0; k < 12; k++) {
    if (w[w.length - 1] === s.end) return { sure, fan: [] };
    const fan = eng.fan(w, T);
    if (!fan.length) { sure.push(s.end); w.push(s.end); return { sure, fan: [] }; }   // (nothing read after it: it ends)
    if (fan.length > 1) return { sure, fan };
    sure.push(fan[0].word); w.push(fan[0].word);
  }
  return { sure, fan: [] };
}

export interface FanPath { words: string[]; ranks: number[]; ended: boolean; odd: string[] }
/** every sentence the gates allow (at warmth T), with the proof's findings: a sentence still open after the last
 *  fork, a word that can be an odd gate with no detour */
export function fanPaths(s: FanFlightSpec, T = 1) {
  const eng = fanEngine(s), paths: FanPath[] = [], issues = new Set<string>();
  const go = (said: string[], ranks: number[], odd: string[]) => {
    const st = fanStep(eng, s, said, T), w = [...said, ...st.sure];
    if (!st.fan.length) { paths.push({ words: w, ranks, ended: true, odd }); return; }
    if (ranks.length >= s.forks) { paths.push({ words: w, ranks, ended: false, odd }); issues.add(`"${w.join(' ')}" is still open after ${s.forks} forks`); return; }
    for (const g of st.fan) {
      if (g.rank > 0 && !s.detours[g.word]) issues.add(`"${g.word}" (after "${w.slice(-2).join(' ')}") can be an odd gate but has no detour`);
      go([...w, g.word], [...ranks, g.rank], g.rank > 0 ? [...odd, g.word] : odd);
    }
  };
  go(s.prompt.map(lc), [], []);
  const likely = paths.find(p => p.ranks.every(r => r === 0));
  return { paths, issues: [...issues], likely, most: Math.max(0, ...paths.map(p => p.ranks.length)) };
}

/** what a fan flight's picks say about how the fan was read (for a game's stars): the likely line steered through at
 *  every fork, the first odd word found, the narrowest gate threaded (under `narrow` chance) */
export function fanVerdict(picks: { word: string; rank: number; p: number; gates: number; yours: boolean }[], narrow = .15) {
  const forks = picks.filter(p => p.gates > 1);
  const likelyLine = forks.length > 0 && forks.every(p => p.rank === 0 && p.yours);
  const odd = forks.find(p => p.rank > 0);
  const thin = forks.filter(p => p.rank > 0 && p.p < narrow).sort((a, b) => a.p - b.p)[0];
  return { likelyLine, odd, narrow: thin, read: likelyLine || !!odd };
}
