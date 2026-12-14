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
}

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
  const vec = new Map<string, Float32Array>();
  for (const [w, v] of raw) { let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n); if (!n) { problems.push(`"${w}" has no features`); continue; } vec.set(w, v.map(x => x / n)); }
  const cos = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < D; i++) s += a[i] * b[i]; return s; };
  /** a word as the space spells it: lower case, letters only; a plural falls back to its singular when only that is in the
   *  space ("towers" -> "tower", "berries" -> "berry", "boxes" -> "box") */
  const normal = (raw0: string) => {
    const w = raw0.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
    if (!w || vec.has(w)) return w;
    for (const [end, put] of [['ies', 'y'], ['es', ''], ['s', '']] as const) if (w.endsWith(end) && vec.has(w.slice(0, -end.length) + put)) return w.slice(0, -end.length) + put;
    return w;
  };
  return {
    dims: spec.dims.slice(), get size() { return vec.size; }, problems,
    words: () => [...vec.keys()].sort(),
    has: (w: string) => vec.has(w),
    vector: (w: string) => vec.get(w) ?? null,
    normal,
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
