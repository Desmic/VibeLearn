// A piece vocabulary, the way a real tokenizer's works (WordPiece-style, longest match first): the machine knows a
// fixed set of pieces (a word that is one of them is one piece); any other word is wound from those pieces, at each
// point the longest piece that fits there. So how a word splits follows from the vocabulary alone: shown the pieces,
// a player can work out the split, and so the count (audit 27 Nov I2: four testers reasoned right and lost the star
// because the split could not be derived).
// Pure and game-agnostic: a game gives the vocabulary (its spools, its dictionary) and the words.

/** the pieces a word is wound from, longest first; null when some stretch matches no piece (the vocabulary can't
 *  spell it). Case is kept from the word; matching ignores it. */
export function splitWord(word: string, vocab: readonly string[]): string[] | null {
  const lc = word.toLowerCase(), known = new Set(vocab.map(v => v.toLowerCase())), longest = Math.max(0, ...vocab.map(v => v.length));
  const out: string[] = [];
  for (let i = 0; i < lc.length;) {
    let n = Math.min(longest, lc.length - i);
    while (n > 0 && !known.has(lc.slice(i, i + n))) n--;
    if (!n) return null;
    out.push(word.slice(i, i + n)); i += n;
  }
  return out;
}

/** each word of a text (split on spaces) as its pieces; null if any word can't be spelled */
export function splitText(text: string, vocab: readonly string[]): string[][] | null {
  const ws = text.split(/\s+/).filter(Boolean).map(w => splitWord(w, vocab));
  return ws.every(Boolean) ? ws as string[][] : null;
}

/** where a word's pieces meet: letter offsets inside the word (1 .. length-1) */
export const cutsOf = (pieces: readonly string[]) => { const out: number[] = []; let at = 0; for (const p of pieces.slice(0, -1)) out.push(at += p.length); return out; };

/** cut a word at these letter offsets */
export const cutAt = (word: string, cuts: readonly number[]) => { const c = [...new Set(cuts)].filter(x => x > 0 && x < word.length).sort((a, b) => a - b), out: string[] = []; let at = 0; for (const x of [...c, word.length]) { out.push(word.slice(at, x)); at = x; } return out; };

/** problems with a vocabulary for a set of words, and with the splits a game wrote down for them */
export function checkPieces(vocab: readonly string[], written: { text: string; pieces: readonly (readonly string[])[] }[], opts: { minPiece?: number } = {}): string[] {
  const issues: string[] = [], min = opts.minPiece ?? 1;
  const lower = vocab.map(v => v.toLowerCase());
  if (new Set(lower).size !== lower.length) issues.push('a piece is on two spools');
  for (const v of vocab) if (v.length < min) issues.push(`"${v}" is shorter than ${min} letters`);
  for (const m of written) {
    const want = splitText(m.text, vocab);
    if (!want) { issues.push(`"${m.text}": the vocabulary can't spell it`); continue; }
    const got = m.pieces.map(p => p.join('|')).join(' '), derived = want.map(p => p.join('|')).join(' ');
    if (got.toLowerCase() !== derived.toLowerCase()) issues.push(`"${m.text}": written as ${got}, but its pieces, longest first, are ${derived}`);
  }
  return issues;
}
