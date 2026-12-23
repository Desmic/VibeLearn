// A small space of word vectors (task D1): every word the game can read is a point in a few named dimensions, and a word the
// speaker has never read resolves to the nearest word it does know (cosine, ties to the alphabetically first). This is the
// embedding lesson met by doing: "No 'castle' in me. Nearest I know: 'tower'."
//
// The vectors are written as data, by hand, from features: each word lists a few dimensions with weights
// ("tall:2 home stone"), and a group of words can share a line. A word's vector is its weights over the dimensions,
// normalised. The dimensions say what kind of word it is (a thing, a size, a colour...) strongly enough that a noun
// resolves to a noun and a colour to a colour, and a handful of meaning dimensions (tall, crosses, glows, sounds, carries,
// living...) place it among its kind. Deterministic: the same words and the same known set give the same answer, whatever
// order the known set comes in.
//
// Game-agnostic: the dimensions and words are the game's (worlds/*); this file only reads them.

export interface WordSpaceSpec {
  /** the named dimensions */
  dims: string[];
  /** word -> its features ("dim", "dim:2", "dim:-1"); a key may hold several words that share them ("cat dog bird") */
  words: Record<string, string>;
  /** extra per-word features added to a shared line (word -> features) */
  extra?: Record<string, string>;
  /** (task WK1) rows of words that also name their own kind: [kind, features, words parted by commas]. A name of two or three words
   *  ("ice cream") is one word here. A word already in `words` keeps its direction and only takes the kind. */
  named?: [string, string, string][];   // (task WK1)
  /** (task WK1) the same word written another way (another language or script, a picture, a common slip): the word here -> its other
   *  writings, parted by commas. A word that is in the space itself is never read as another. */
  same?: Record<string, string>;   // (task WK1)
  /** (task WK1) plurals no rule finds ("mice" -> "mouse") */
  plurals?: Record<string, string>;   // (task WK1)
  /** (task WK1) endings that name a kind for a word that is not here at all: [ending, kind] */
  endings?: [string, string][];   // (task WK1)
}
/** (task WK1) a word as the space reads it: `word` its meaning's own spelling, `shown` the word as it was written (one of them), `several` it was a plural */
export interface WordRead { word: string; shown: string; several: boolean }   // (task WK1)
/** (task WK1) as typed: one spelling for one letter, small, no apostrophes, whatever parts words a single space */
export const tidy = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\u2019\u2018'\u00ad\ufe0e\ufe0f]/g, '').replace(/[^\p{L}\p{M}\p{N}\p{Extended_Pictographic}\p{Regional_Indicator}\u200c\u200d]+/gu, ' ').trim();   // (task WK1)
/** (task WK1) Latin letters without their accents; every other script keeps its marks, which are letters there */
export const plain = (s: string) => s.normalize('NFD').replace(/(\p{Script=Latin})[\u0300-\u036f]+/gu, '$1').normalize('NFC').replace(/\u00df/g, 'ss').replace(/\u00f8/g, 'o').replace(/\u00e6/g, 'ae').replace(/\u0153/g, 'oe').replace(/\u0142/g, 'l');   // (task WK1)

export interface Nearest { word: string; score: number }

export function buildWordSpace(spec: WordSpaceSpec) {
  const D = spec.dims.length, index = new Map(spec.dims.map((d, i) => [d, i]));
  const raw = new Map<string, Float32Array>(), problems: string[] = [];
  const add = (word: string, feats: string) => {
    const v = raw.get(word) ?? new Float32Array(D);
    for (const f of feats.split(/\s+/).filter(Boolean)) {
      const [name, w] = f.split(':'), i = index.get(name);
      if (i === undefined) { problems.push(`"${word}": unknown dimension "${name}"`); continue; }
      v[i] += w === undefined ? 1 : Number(w);
    }
    raw.set(word, v);
  };
  for (const [key, feats] of Object.entries(spec.words)) for (const w of key.split(/\s+/).filter(Boolean)) add(w, feats);
  for (const [w, feats] of Object.entries(spec.extra ?? {})) { if (!raw.has(w)) problems.push(`extra for unknown word "${w}"`); add(w, feats); }
  // (task WK1) the words that name their own kind
  const own = new Map<string, string>(), same = new Map<string, string>(), plurals = new Map(Object.entries(spec.plurals ?? {}));   // (task WK1)
  let longest = 1;   // (task WK1) how many words the longest name has
  for (const [kind, feats, list] of spec.named ?? []) for (const w0 of list.split(',')) {   // (task WK1)
    const w = tidy(w0); if (!w) continue; if (own.has(w)) problems.push(`"${w}" is named twice (${own.get(w)}, ${kind})`);   // (task WK1)
    own.set(w, kind); longest = Math.max(longest, w.split(' ').length); if (!raw.has(w)) add(w, feats);   // (task WK1)
  }   // (task WK1)
  for (const [w, list] of Object.entries(spec.same ?? {})) { if (!raw.has(w)) problems.push(`another writing of "${w}", which is not here`); for (const x0 of list.split(',')) { const x = tidy(x0); if (!x) continue; if (raw.has(x)) problems.push(`"${x}" is a word itself and cannot stand for "${w}"`); else if (same.has(x) && same.get(x) !== w) problems.push(`"${x}" stands for "${same.get(x)}" and "${w}"`); else { same.set(x, w); longest = Math.max(longest, x.split(' ').length); } } }   // (task WK1)
  for (const [x, w] of plurals) if (!raw.has(w)) problems.push(`plural "${x}" of "${w}", which is not here`);   // (task WK1)
  const vec = new Map<string, Float32Array>();
  for (const [w, v] of raw) { let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n); if (!n) { problems.push(`"${w}" has no features`); continue; } vec.set(w, v.map(x => x / n)); }
  const cos = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < D; i++) s += a[i] * b[i]; return s; };
  /** a word as the space spells it: lower case, letters only; a plural falls back to its singular when only that is in the
   *  space ("towers" -> "tower", "berries" -> "berry", "boxes" -> "box") */
  // (task WK1) one spelling looked up: itself, a plural, another writing of a word
  const look = (w: string): WordRead | null => {   // (task WK1)
    if (vec.has(w)) return { word: w, shown: w, several: false };   // (task WK1)
    const p = plurals.get(w); if (p) return { word: p, shown: p, several: true };   // (task WK1)
    const s = same.get(w); if (s) return { word: s, shown: w, several: false };   // (task WK1)
    for (const [end, put] of [['ies', 'y'], ['ves', 'f'], ['es', ''], ['s', '']] as const) if (w.endsWith(end)) { const one = w.slice(0, -end.length) + put; if (vec.has(one)) return { word: one, shown: one, several: true }; if (same.has(one)) return { word: same.get(one)!, shown: one, several: true }; }   // (task WK1: and says that it was one)
    return null;   // (task WK1)
  };   // (task WK1)
  /** (task WK1) a word read: accents are tried as written first, then left out; a word that is not here is itself */
  const read = (raw0: string): WordRead => {   // (task WK1)
    const w = tidy(raw0), hit = look(w); if (hit || !w) return hit ?? { word: w, shown: w, several: false };   // (task WK1)
    const p = plain(w), r = p !== w ? look(p) : null; return r ? { word: r.word, shown: r.several ? r.shown : w, several: r.several } : { word: w, shown: w, several: false };   // (task WK1)
  };   // (task WK1)
  const normal = (raw0: string) => read(raw0).word;   // (task WK1: any script, a name of several words)
  /** (task WK1) a word nobody told him, met in pieces: two words he knows run together ("moonwhale") read as the second; one letter
   *  dropped, doubled or swapped in a word he knows reads as that word, when only one fits */
  const near = new Map<string, string | null>();   // (task WK1)
  const piece = (w: string): string | null => {   // (task WK1)
    if (vec.has(w)) return w; if (near.has(w)) return near.get(w)!;   // (task WK1)
    let out: string | null = null;   // (task WK1)
    if (/^[a-z]{5,}$/.test(w)) {   // (task WK1)
      const slips = new Set<string>(), a = 'abcdefghijklmnopqrstuvwxyz', ok = (x: string) => { if (x !== w && x.length > 4 && vec.has(x)) slips.add(x); };   // (task WK1)
      for (let i = 1; i <= w.length; i++) { ok(w.slice(0, i) + w.slice(i + 1)); for (const c of a) ok(w.slice(0, i) + c + w.slice(i)); if (i + 1 < w.length) ok(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); }   // (task WK1)
      if (slips.size === 1) out = [...slips][0];   // (task WK1)
      for (let i = 3; !out && i <= w.length - 4; i++) { const tail = look(w.slice(i)); if (tail && look(w.slice(0, i))) out = tail.word; }   // (task WK1)
    }   // (task WK1)
    near.set(w, out); return out;   // (task WK1)
  };   // (task WK1)
  return {
    dims: spec.dims.slice(), get size() { return vec.size; }, problems,
    words: () => [...vec.keys()].sort(),
    has: (w: string) => vec.has(w),
    vector: (w: string) => vec.get(w) ?? null,
    normal,
    read, piece, get longest() { return longest; }, endings: spec.endings ?? [],   // (task WK1)
    /** (task WK1) the kind a word names for itself, if it does */
    kind: (w: string) => own.get(w) ?? null,   // (task WK1)
    /** (task WK1) a name of several words, as the space spells it (null: these words are not one name) */
    joined(words: string[]) { const r = look(tidy(words.join(' '))); return r && (r.word.includes(' ') || r.shown.includes(' ')) ? r : null; },   // (task WK1)
    similarity: (a: string, b: string) => { const A = vec.get(a), B = vec.get(b); return A && B ? cos(A, B) : 0; },
    /** the nearest of `among` to `word` (excluding the word itself), or null when the word is not in the space or nothing is */
    nearest(word: string, among: Iterable<string>): Nearest | null {
      const v = vec.get(word); if (!v) return null;
      let best: string | null = null, bs = -Infinity;
      for (const k of [...new Set(among)].sort()) {
        if (k === word) continue; const u = vec.get(k); if (!u) continue;
        const s = cos(v, u); if (s > bs + 1e-9) { best = k; bs = s; }
      }
      return best === null ? null : { word: best, score: +bs.toFixed(4) };
    },
  };
}
export type WordSpace = ReturnType<typeof buildWordSpace>;
