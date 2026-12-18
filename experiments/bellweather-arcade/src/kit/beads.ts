// Beads: the pieces a sentence is spent in, as a language model spends tokens. A short word is one piece; a long word is two or
// three, split where a reader would break it (after a vowel run, before a consonant). A speaker holds so many beads; a line
// costs its pieces (times a factor: an unlikely thing costs more), and when the beads run out the line is cut where they ran
// out, mid-word if need be. Pure and game-agnostic: the game gives the rules as data.

export interface BeadRules {
  /** a word of up to this many letters is one bead */
  one: number;
  /** up to this many, two beads; longer, three */
  two: number;
}
export interface BeadWord {
  /** the word as typed */
  raw: string;
  /** where it starts in the text */
  start: number;
  /** its pieces, in order (joined, they spell the word) */
  pieces: string[];
}

const VOWEL = /[aeiouy]/i;
/** split a word into `n` pieces near equal lengths, preferring a break after a vowel and before a consonant */
function split(word: string, n: number): string[] {
  if (n <= 1 || word.length < 2) return [word];
  const out: string[] = []; let from = 0;
  for (let k = 1; k < n; k++) {
    const ideal = Math.round(word.length * k / n);
    let best = ideal, score = -1;
    for (let i = Math.max(from + 2, ideal - 2); i <= Math.min(word.length - 2, ideal + 2); i++) {
      // (no piece shorter than two letters; near the even split; a break after a vowel or between two consonants reads best)
      const s = (VOWEL.test(word[i - 1]) && !VOWEL.test(word[i]) ? .6 : 0) + (!VOWEL.test(word[i - 1]) && !VOWEL.test(word[i]) ? .9 : 0) - Math.abs(i - ideal);
      if (s > score) { score = s; best = i; }
    }
    out.push(word.slice(from, best)); from = best;
  }
  out.push(word.slice(from));
  return out.filter(Boolean);
}
/** the pieces of one word */
export function pieces(word: string, rules: BeadRules): string[] {
  const letters = word.replace(/[^A-Za-z0-9]/g, '').length;
  if (!letters) return [];
  return split(word, letters <= rules.one ? 1 : letters <= rules.two ? 2 : 3);
}
/** every word of a line with its pieces (punctuation costs nothing) */
export function beadPlan(text: string, rules: BeadRules): BeadWord[] {
  const out: BeadWord[] = [];
  for (const m of text.matchAll(/\S+/g)) { const p = pieces(m[0], rules); if (p.length) out.push({ raw: m[0], start: m.index ?? 0, pieces: p }); }
  return out;
}
/** how many beads a line costs at `factor` beads a piece */
export const beadCost = (plan: BeadWord[], factor = 1) => plan.reduce((n, w) => n + w.pieces.length * factor, 0);
export interface BeadCut {
  /** the text that was said in full (the words whose every piece was paid for) */
  said: string;
  /** beads spent (never more than the budget) */
  spent: number;
  /** pieces said, in order (each costs `factor` beads) */
  out: string[];
  /** the word the beads ran out in, and how much of it was said (0..1); null: the line was said whole, or ran out between words */
  clipped: { index: number; raw: string; said: number } | null;
  /** words not said at all */
  dropped: number;
}
/** say a line on `budget` beads: piece by piece, until the beads run out */
export function cutLine(text: string, plan: BeadWord[], budget: number, factor = 1): BeadCut {
  let spent = 0, said = '', clipped: BeadCut['clipped'] = null, dropped = 0; const out: string[] = [];
  for (let i = 0; i < plan.length; i++) {
    const w = plan[i];
    if (clipped || spent + factor > budget) { dropped++; continue; }
    let n = 0;
    for (const p of w.pieces) { if (spent + factor > budget) break; spent += factor; out.push(p); n++; }
    if (n === w.pieces.length) said = text.slice(0, w.start + w.raw.length);
    else clipped = { index: i, raw: w.raw, said: n / w.pieces.length };
  }
  return { said, spent, out, clipped, dropped };
}
