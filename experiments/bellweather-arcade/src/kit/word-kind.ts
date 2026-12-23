// What kind of thing a word is, and what it does (task PF2): no word is ever refused. A word in the word space
// (kit/word-space.ts) takes the kind whose direction is nearest its own, over the meaning dimensions only; its properties
// (weight, floats, lights, holds, rings...) are read off the same direction by weighted sums, and its kind's own come on
// top. A word not in the space at all takes a kind from its ending, or else from its letters (a hash: deterministic, so the
// same made-up word always behaves the same). This is how a real model meets a word it has not seen: in pieces, by
// what it is near. Game-agnostic: the kinds, the rules and the words come in as data.
// (task WK1) A word may name its own kind in the data (a friend follows, and no direction says so); that comes first.
import type { WordSpace } from './word-space';

export interface KindSpec {
  /** kind -> features over the space's dimensions ("air:2 beast:1") */
  kinds: Record<string, string>;
  /** dimensions left out of the comparison (the category ones: what part of speech a word is) */
  ignore: string[];
  /** kinds a word outside the space falls to, picked by a hash of its letters */
  fallback: string[];
  /** word endings that name a kind for a word outside the space: [ending, kind] */
  endings?: [string, string][];
}
export interface PropRule { base: number; dims: Record<string, number> }
export type Props = Record<string, number>;
export interface KindRead { word: string; kind: string; score: number; inSpace: boolean }

/** (task WK1: SY1 picks a made-up word's sort and its numbers by it) a word's own number: the same word always gives the same */
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };   // (task WK1)

export function buildWordKind(space: WordSpace, spec: KindSpec, rules: Record<string, PropRule>, kindProps: Record<string, Props>) {
  const dims = space.dims, skip = new Set(spec.ignore.map(d => dims.indexOf(d)).filter(i => i >= 0));
  /** a word's direction over the meaning dimensions only, normalised (null: not in the space, or no meaning) */
  const meaning = (v: Float32Array | null) => {
    if (!v) return null; const out = new Float32Array(v.length); let n = 0;
    for (let i = 0; i < v.length; i++) if (!skip.has(i)) { out[i] = v[i]; n += v[i] * v[i]; }
    n = Math.sqrt(n); if (n < 1e-6) return null; for (let i = 0; i < out.length; i++) out[i] /= n; return out;
  };
  const parse = (feats: string) => { const v = new Float32Array(dims.length); for (const f of feats.split(/\s+/).filter(Boolean)) { const [d, w] = f.split(':'), i = dims.indexOf(d); if (i >= 0) v[i] += w === undefined ? 1 : +w; } return meaning(v)!; };
  const kinds = Object.entries(spec.kinds).map(([k, f]) => ({ k, v: parse(f) }));
  const dot = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const known = (w: string) => { const n = space.normal(w); return space.has(n) ? n : space.piece(n) ?? n; };   // (task WK1: or the word it is made of)
  const raw = (w: string) => meaning(space.vector(known(w)));   // (task WK1)

  function kindOf(word: string): KindRead {
    const w = known(word), v = raw(w), named = space.kind(w);   // (task WK1)
    if (named) return { word: w, kind: named, score: 1, inSpace: true };   // (task WK1)
    if (v) { let best = kinds[0].k, bs = -2; for (const { k, v: u } of kinds) { const s = dot(v, u); if (s > bs) { bs = s; best = k; } } return { word: w, kind: best, score: +bs.toFixed(3), inSpace: true }; }
    for (const [end, k] of [...space.endings, ...(spec.endings ?? [])])   // (task WK1)
      if (w.endsWith(end)) return { word: w, kind: k, score: 0, inSpace: false };   // (task WK1)
    return { word: w, kind: spec.fallback[hash(w) % spec.fallback.length], score: 0, inSpace: false };
  }
  /** the word's properties (0..1), its kind's on top; a word outside the space has only its kind's and a weight from its length */
  function propsOf(word: string, kind: string): Props {
    const v = raw(word), out: Props = {};
    for (const [p, r] of Object.entries(rules)) { let s = r.base; if (v) for (const [d, k] of Object.entries(r.dims)) { const i = dims.indexOf(d); if (i >= 0) s += v[i] * k; } out[p] = Math.max(0, Math.min(1, s)); }
    if (!v) out.weight = Math.min(1, .2 + space.normal(word).length * .06);
    for (const [p, x] of Object.entries(kindProps[kind] ?? {})) out[p] = p === 'weight' && v ? (out[p] + x) / 2 : Math.max(out[p] ?? 0, x);
    return out;
  }
  return { kindOf, propsOf, kinds: kinds.map(k => k.k) };
}
export type WordKind = ReturnType<typeof buildWordKind>;

/** does a property card meet a rule ({prop: min}); `extra` holds facts that are not properties (count, long, tiny, big) */
export function meets(props: Props, when: Record<string, number>, extra: Record<string, number> = {}) {
  return Object.entries(when).every(([k, min]) => ((props[k] ?? extra[k] ?? 0) >= min));
}
