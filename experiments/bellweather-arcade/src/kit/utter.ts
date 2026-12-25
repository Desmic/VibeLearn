// Utterance: the protagonist says a thing into existence. A short phrase built from words
// the player carries ("long jelly bridge") is read in order, like a language model reads its
// context, and becomes an object with a job (span a gap, light the dark…). Whether it works is
// judged by function, not by an answer key, so several phrasings can solve a place, and a
// wrong one fails in a way that shows why (too short, wrong way, too weak, made too soon).
//
// Pure and game-agnostic: a game gives its lexicon, things and sites as data
// (worlds/*-utter.ts, schema vibelearn.utter.v1); tools/uttercheck.mjs proves every site
// solvable from the words it offers, and lists the funny ways to fail. A future open-vocabulary
// version (a model making the look of an unknown thing) keeps this contract: the archetype
// gives behaviour, the generator only the look.

import { buildWordSpace, plain, tidy /* (task WK1) */, type WordSpaceSpec } from './word-space';

/** what a thing does: crosses a gap (span), lights (light), just stands (prop); since task D1 also: something to stand on or
 *  climb (climb: size is its top's height, m), something that carries (carry: size is how far, m; `moves` how), something
 *  that sounds (sound: size is how loud, 0..2) */
export type Archetype = 'span' | 'light' | 'prop' | 'climb' | 'carry' | 'sound';
export interface ThingSpec {
  archetype: Archetype;
  /** span: length in metres; light: brightness 0..2; climb: height (m); carry: reach (m); sound: loudness 0..2 */
  size: number;
  /** carry: how it carries (a rolling thing cannot cross open sky) */
  moves?: 'float' | 'fly' | 'roll';
  /** a span this weak gives way under the protagonist (paper, noodle) */
  weak?: boolean;
  /** how it looks (the game's builder picks a model or a procedural shape) */
  look: string;
}
export type WordSpec =
  | { kind: 'thing'; thing: string; /** before another thing, it says what that thing is made of ("rope bridge") */ asMaterial?: { material: string; weak?: boolean; glow?: number } }
  | { kind: 'size'; scale: number }
  | { kind: 'material'; material: string; weak?: boolean; /** light made of it shines this much (stone: barely) */ glow?: number }
  | { kind: 'facing'; away: boolean; /** turned this far (radians) instead of round (task D1: left, right) */ turn?: number }
  // (task D1) modifiers that combine: a colour, a number of them, floating, glowing
  | { kind: 'colour'; colour: string }
  | { kind: 'number'; count: number }
  | { kind: 'float' }
  | { kind: 'glow'; glow: number };
export interface SiteSpec {
  id: string;
  /** what the place needs, in the player's words (shown on a sign) */
  asks: string;
  need: { archetype: 'span'; length: number } | { archetype: 'light'; brightness: number }
    | { archetype: 'climb'; height: number } | { archetype: 'carry'; distance: number; /** open sky: a rolling thing falls */ over?: 'sky' | 'ground' }
    | { archetype: 'sound'; loudness: number }
    /** (task D1) open ground: nothing is asked, anything made stands (and does what it does) */
    | { archetype: 'any' };
  /** words the player carries here (cumulative with earlier sites is up to the game) */
  words: string[];
  /** how many words the engine reads at once (its context) */
  slots: number;
  /** when more words are said than fit: 'first' (default) keeps the first ones and never reads
   *  the rest; 'recent' is a working memory: each new word pushes the oldest out, as a language
   *  model's context window drops its oldest text. Then order matters beyond grammar: the
   *  words said first are the first forgotten. */
  memory?: 'first' | 'recent';
  /** words already in the engine when the player arrives (someone else's phrase): with a working
   *  memory, every word the player adds pushes one of them out, so forgetting is met by doing */
  preload?: string[];
  /** a failure that hands the player the fix: when a phrase here fails for `reason`, the player
   *  gains `word` (e.g. "bridge" comes up short, and "long" falls out of the miss). The lesson is
   *  met by doing the obvious thing, not by reading a sign. uttercheck proves the failure can
   *  happen from `words` alone and that the place is solvable once `word` is added. */
  teaches?: { reason: Reason; word: string };
}
export interface UtterSpec {
  schema: 'vibelearn.utter.v1';
  id: string;
  lexicon: Record<string, WordSpec>;
  things: Record<string, ThingSpec>;
  /** when no thing is named, the engine finishes the phrase itself: modifier -> the thing it guesses */
  guesses: Record<string, string>;
  sites: SiteSpec[];
  /** what a newcomer should feel here (drafts until the designer confirms; blind interviews note them) */
  experience?: { id: string; text: string; draft?: boolean }[];
  /** (task D1) free phrases, typed or spoken: how the engine reads them (readFree) */
  dream?: DreamRules;
  /** what the world says for each outcome (keys: Reason, plus 'late', 'guessed', and optional
   *  '<reason>-sized' when a size word caused it); {thing}, {word} and {material} are filled in */
  lines: Record<string, string>;
}

export type Reason = 'works' | 'too-short' | 'too-weak' | 'wrong-way' | 'wrong-kind' | 'too-dim' | 'nothing'
  /** (task D1) a climb too low to reach; a sound too quiet to be heard; a rolling thing over open sky */
  | 'too-low' | 'too-quiet' | 'falls';
/** the outcomes each kind of need can have besides works, wrong-kind and nothing (validateUtter asks a line for each used) */
export const NEED_REASONS: Record<string, Reason[]> = { span: ['too-short', 'too-weak', 'wrong-way'], light: ['too-dim'], climb: ['too-low', 'too-weak'], carry: ['too-short', 'too-weak', 'falls'], sound: ['too-quiet'], any: [] };

/** (task D1) how free phrases are read: the context the engine holds, the words it knows to begin with, the space unknown words
 *  are resolved in, and the words it will not say */
export interface DreamRules {
  /** how many words it holds (every word counts, as every token does), and which fall out first */
  slots: number; memory: 'first' | 'recent';
  /** lexicon words it has read before the player arrives (more join as it reads the world: readFree's `known`) */
  known: string[];
  /** the word vectors (kit/word-space.ts): the outer limit of what it can read at all */
  vectors: WordSpaceSpec;
  /** a word resolves to its nearest known word only this close (cosine); further, it reads as nothing it knows */
  minScore: number;
  /** words that carry no meaning here ("a", "the"): read (they take room) but make nothing */
  fillers: string[];
  /** spellings read as another word ("2" -> "two") */
  aliases?: Record<string, string>;
  /** Natural descriptions on open ground only. Sites keep their ordered word mechanics. */
  descriptions?: {
    links: string[];
    forms: Record<string, string>;
    actions: Record<string, Archetype>;
    /** Extra material readings restricted to a particular object, e.g. flower + bridge. */
    materials: Record<string, Record<string, string>>;
  };
  /** words it will not say: a phrase holding one makes nothing and is never shown */
  blocklist: string[];
  /** (task WK1) the rest of the guard: what is stopped inside a word or as a phrase, what is innocent, what is stopped without a word */
  guard?: GuardRules;   // (task WK1)
  /** a phrase starting with one of these takes a made thing back (the rest of the phrase names which) */
  unsay: string[];
  /** how many made things may stand at once (the oldest frays away for a new one) */
  limit: number;
}
export interface Made {
  /** the thing made (after a guess, if the phrase named none) */
  thing: string | null;
  guessed: boolean;
  /** span length or light brightness, after size words */
  size: number;
  material: string | null;
  weak: boolean;
  away: boolean;
  /** words read after the thing was already made: too late to change it */
  late: string[];
  /** words that fell out of the engine's working memory before it read (SiteSpec.memory 'recent') */
  forgotten: string[];
  /** a size word shaped it (so "too short" was asked for, not just unsaid): the last one read */
  sized: boolean; sizeWord: string | null;
  works: boolean;
  reason: Reason;
  /** (task D1) the combining modifiers: its colour, how many, floating, how much it glows (0: not), turned (radians) */
  colour?: string | null; count?: number; floating?: boolean; glow?: number; turn?: number;
  /** (task D1) what its size words multiplied its size by */
  scale?: number;
  /** (task D1) its archetype, and a summary of everything that makes it what it is (two equal sigs: the same result) */
  archetype?: Archetype | null; sig?: string;
}

/** Read the phrase in order, as the engine does: modifiers wait for a thing; the first thing
 *  named is made at once, with the modifiers read so far; words after it are too late. With no
 *  thing named, the engine finishes the phrase with its own guess for the last modifier. */
export function speak(spec: UtterSpec, words: string[], site: SiteSpec): Made {
  // more words than fit: the engine keeps the first ones (the rest are never read), or, with a
  // working memory ('recent'), the newest ones: the oldest fall out, as from a model's context
  const recent = site.memory === 'recent' && words.length > site.slots;
  const read = recent ? words.slice(-site.slots) : words.slice(0, site.slots), forgotten = recent ? words.slice(0, words.length - site.slots) : [];
  return compose(spec, read, forgotten, site);
}

/** what the words read make, judged against the site's need (speak and readFree share it) */
function compose(spec: UtterSpec, read: string[], forgotten: string[], site: SiteSpec, descriptions?: DreamRules['descriptions']): Made {
  let scale = 1, material: string | null = null, weak = false, away = false, thing: string | null = null, guessed = false, sized = false, glow = 1, sizeWord: string | null = null;
  let colour: string | null = null, count = 1, floating = false, shine = 0, turn = 0;
  const late: string[] = [];
  const apply = (w: WordSpec, word: string) => {
    if (w.kind === 'size') { scale *= w.scale; sized = true; sizeWord = word; }
    else if (w.kind === 'material') { material = w.material; weak = weak || !!w.weak; glow = w.glow ?? 1; }
    else if (w.kind === 'facing') { away = w.away; turn = w.turn ?? (w.away ? Math.PI : 0); }
    else if (w.kind === 'colour') colour = w.colour;
    else if (w.kind === 'number') count = w.count;
    else if (w.kind === 'float') floating = true;
    else if (w.kind === 'glow') shine = Math.max(shine, w.glow);
  };
  read.forEach((word, i) => {
    const w = spec.lexicon[word]; if (!w) return;
    if (thing) { late.push(word); return; }
    // a thing word right before another thing word is a material, as in English ("rope bridge")
    const nextW = spec.lexicon[read[i + 1]];
    const materialForPair = nextW?.kind === 'thing' && descriptions?.materials[word]?.[nextW.thing];
    if (materialForPair) { apply({ kind: 'material', material: materialForPair }, word); return; }
    if (w.kind === 'thing' && w.asMaterial && nextW?.kind === 'thing') { apply({ kind: 'material', ...w.asMaterial }, word); return; }
    if (w.kind === 'thing') thing = w.thing; else apply(w, word);
  });
  if (!thing) {
    const last = [...read].reverse().find(x => spec.guesses[x]);
    if (last) { thing = spec.guesses[last]; guessed = true; }
  }
  const t = thing ? spec.things[thing] : null;
  // a light that glows brighter (a glowing lantern) is brighter: the glow word lifts a light's brightness
  const size = t ? +(t.size * scale * (t.archetype === 'light' ? glow * (1 + shine) : 1)).toFixed(2) : 0;
  const made: Made = { thing, guessed, size, material, weak: weak || !!t?.weak, away, late, forgotten, sized, sizeWord, works: false, reason: 'nothing' as Reason,
    colour, count: t ? count : 0, floating: !!t && floating, glow: t ? shine : 0, turn: t ? +turn.toFixed(3) : 0, archetype: t?.archetype ?? null, scale: +scale.toFixed(3) };
  made.sig = t ? [thing, material, size, colour, count, floating, shine, made.turn, made.weak].join('|') : 'nothing';
  if (!t) return made;
  const n = site.need;
  if (n.archetype === 'any') made.reason = 'works';
  else if (t.archetype !== n.archetype) made.reason = 'wrong-kind';
  else if (n.archetype === 'span') made.reason = made.away ? 'wrong-way' : made.weak ? 'too-weak' : made.size < n.length ? 'too-short' : 'works';   // a weak span fails as weak (the more visible joke) even if short too
  else if (n.archetype === 'light') made.reason = made.size < n.brightness ? 'too-dim' : 'works';
  else if (n.archetype === 'climb') made.reason = made.weak ? 'too-weak' : made.size < n.height ? 'too-low' : 'works';   // a paper tower folds under him
  else if (n.archetype === 'carry') made.reason = t.moves === 'roll' && n.over !== 'ground' ? 'falls' : made.weak ? 'too-weak' : made.size < n.distance ? 'too-short' : 'works';
  else made.reason = made.size < n.loudness ? 'too-quiet' : 'works';
  made.works = made.reason === 'works';
  return made;
}

/** (task D1) one word of a free phrase, as the engine read it */
export interface FreeWord {
  /** what was typed or heard (blocked words are never kept: '') */
  raw: string;
  /** as the space spells it */
  word: string;
  /** known: a word it has read; resolved: never read, so the nearest it knows stands in (`as`, `score`); unknown: in the space
   *  but nothing it knows is near; nonsense: not a word it could ever read; filler: read, means nothing here */
  read: 'known' | 'resolved' | 'unknown' | 'nonsense' | 'filler';
  as?: string; score?: number;
  /** fell out of its context (the oldest, or past what it holds) */
  fell: boolean;
  /** never read before (not in what it knows) */
  fresh: boolean;
}
export interface FreeRead extends Made {
  words: FreeWord[];
  /** nothing at all was said */
  empty: boolean;
  /** a blocked word was in it: nothing made, nothing shown */
  blocked: boolean;
  /** (task WK1) blocked, and nothing at all is to be said or sounded about it */
  quiet?: boolean;   // (task WK1)
  /** a take-back ("unsay tower"): the thing it names, if any */
  unsay: { thing: string | null } | null;
  /** the lexicon words it composed from, in order (after resolving) */
  said: string[];
}
/** (task WK1) one word of a phrase, or one name of several words, as it was heard */
export interface ReadWord {   // (task WK1)
  /** the word the game goes by: the lexicon's own spelling when it has one, else as she wrote it ("café", "हाथी", "ice cream"), one of them */
  word: string;   // (task WK1)
  /** the word of the space it means ("cafe", "elephant"); itself when the space has none */
  means: string;   // (task WK1)
  /** she wrote more than one: a plural, or the same picture several times (then `count` says how many) */
  several: boolean; count: number;   // (task WK1)
  /** the pieces of the line it covers (counted from 0; `to` is the one after) */
  from: number; to: number;   // (task WK1)
}   // (task WK1)
// a picture (with its skin and its joiners), a flag, or a word in any script with its marks and an apostrophe inside  (task WK1)
const PIECE = /\p{Extended_Pictographic}[\p{Emoji_Modifier}\ufe0f]*(?:\u200d\p{Extended_Pictographic}[\p{Emoji_Modifier}\ufe0f]*)*|\p{Regional_Indicator}{2}|[\p{L}\p{N}][\p{L}\p{M}\p{N}\u200c\u200d]*(?:[’'][\p{L}\p{M}\p{N}]+)*/gu;   // (task WK1)
const PICTURE = /^[\p{Extended_Pictographic}\p{Regional_Indicator}]/u;   // (task WK1)
/** (task WK1) the words of a phrase, each with what it means and whether it was several; a name of several words stays whole */
export function readWords(spec: UtterSpec, text: string): ReadWord[] {   // (task WK1)
  const d = spec.dream; if (!d) return [];   // (task WK1)
  const space = spaceOf(d), pieces = [...text.normalize('NFC').matchAll(PIECE)].map(m => PICTURE.test(m[0]) ? m[0].replace(/[\p{Emoji_Modifier}\ufe0f\u200d]/gu, '') : tidy(m[0])).filter(Boolean), out: ReadWord[] = [];   // (task WK1)
  // the lexicon's own word wins over how it was written, so a painted thing is found in any spelling  (task WK1)
  const heard = (r: { word: string; shown: string; several: boolean }, from: number, to: number) => { out.push({ word: spec.lexicon[r.word] ? r.word : r.shown, means: r.word, several: r.several, count: 1, from, to }); };   // (task WK1)
  for (let i = 0; i < pieces.length;) {   // (task WK1)
    const p = pieces[i], last = out[out.length - 1];   // (task WK1)
    let n = Math.min(space.longest, pieces.length - i), name = null as ReturnType<typeof space.joined>;   // (task WK1)
    for (; n > 1; n--) if ((name = space.joined(pieces.slice(i, i + n)))) break;   // (task WK1)
    if (name) { heard(name, i, i + n); i += n; continue; }   // (task WK1)
    const alias = d.aliases && Object.hasOwn(d.aliases, p) ? d.aliases[p] : null, r = space.read(p);   // (task WK1)
    if (last && PICTURE.test(p) && pieces[i - 1] === p) { last.count++; last.several = true; last.to = i + 1; }   // (task WK1)
    else if (alias) out.push({ word: alias, means: alias, several: r.several, count: 1, from: i, to: i + 1 });   // (task WK1)
    else heard(r, i, i + 1);   // (task WK1)
    i++;   // (task WK1)
  }   // (task WK1)
  return out;   // (task WK1)
}   // (task WK1)
/** the words of a phrase as the space spells them (aliases applied; empty pieces dropped) */
export function freeWords(spec: UtterSpec, text: string): string[] { return readWords(spec, text).map(r => r.word); }   // (task WK1)

/** (task WK1) the guard's rules, beside the plain list (`blocklist`: whole words). In a phrase each place may hold several words, parted by "|" */
export interface GuardRules {   // (task WK1)
  /** stopped wherever it stands inside a word */
  inside: string[];   // (task WK1)
  /** stopped as words standing together */
  phrases: string[];   // (task WK1)
  /** words and phrases that hold a stopped word and are innocent. This list and `quiet` are written in rows: words in order, `a|b` either, `(n)a|b` up to n of these, `(n)` up to n of any,
   *  `!<a|b` the word before here is none of these, `!>a|b` the word here is none, `!~a|b` the line holds none, `^` and `.` the ends of the line */
  innocent: string[];   // (task WK1)
  /** stopped too, and nothing is to be said about it (words and phrases). "." is the end of the line; Chinese, Japanese and Korean entries are found inside a line */
  quiet: string[];   // (task WK1)
  /** quiet rows that hold whatever else is in the line: read on the plain words, before any harmless phrase; only a row of `spare` lets one through (`spare` counts as innocent everywhere) */
  firm?: string[]; spare?: string[];   // (task WK1)
  /** words standing together that are read as others before the lists are held against a line ("do not": "dont") */
  read?: Record<string, string>;   // (task WK1)
  /** false: the quiet ones are answered like any stopped word */
  silent?: boolean;   // (task WK1)
}
// letters of other alphabets that pass for Latin ones, and the figures and signs written for letters  (task WK1)
const ALIKE: Record<string, string> = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', к: 'k', м: 'm', т: 't', н: 'h', в: 'b', ο: 'o', α: 'a', ι: 'i', ν: 'v', ρ: 'p' };   // (task WK1)
const SIGNS: Record<string, string> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i', '+': 't' };   // (task WK1)
interface Slot { any: Set<string>; most?: number; no?: string }   // (task WK1) one place of a row: a word, up to `most` words, or a look at what is there
const row = (p: string): Slot[] => p.split(' ').map(x => { const m = /^\((\d)\)(.*)$/.exec(x), n = /^!([<>~])(.*)$/.exec(x), any = new Set((m ? m[2] : n ? n[2] : x).split('|').filter(Boolean)); return m ? { any, most: +m[1] } : n ? { any, no: n[1] } : { any }; });   // (task WK1)
const guards = new WeakMap<DreamRules, (text: string) => 'stopped' | 'quiet' | null>();   // (task WK1)
function buildGuard(spec: UtterSpec, d: DreamRules) {   // (task WK1)
  const G = d.guard, whole = new Set(d.blocklist), inside = G?.inside ?? [], fillers = new Set(d.fillers), space = spaceOf(d);   // (task WK1)
  const slots = (list: string[] = []) => list.map(p => p.split(' ').map(x => x.split('|')));   // (task WK1)
  const phrases = slots(G?.phrases), quiet = (G?.quiet ?? []).map(row), firm = (G?.firm ?? []).map(row), spare = (G?.spare ?? []).map(row), innocent = [...(G?.innocent ?? []).map(row), ...spare], read = Object.entries(G?.read ?? {}).map(([k, v]) => [k.split(' '), v] as const);   // (task WK1)
  const at = (ts: string[], p: string[][], i: number) => i + p.length <= ts.length && p.every((alts, k) => alts.includes(ts[i + k]));   // (task WK1)
  const holds = (ts: string[], ps: string[][][]) => ts.some((_, i) => ps.some(p => at(ts, p, i)));   // (task WK1)
  const badWord = (w: string) => whole.has(w) || whole.has(w.replace(/[sz]$/, '')) || inside.some(b => w.includes(b));   // (task WK1)
  /** what a piece may have been written for: figures as letters, a letter held down */
  const forms = (t: string) => {   // (task WK1)
    const all = new Set([t]);   // (task WK1)
    if (/\p{L}/u.test(t) && /[0-9@$!|+]/.test(t)) for (const one of ['i', 'l']) all.add([...t].map(c => c === '1' ? one : SIGNS[c] ?? c).join(''));   // (task WK1)
    for (const f of [...all]) if (/(.)\1\1/u.test(f)) { all.add(f.replace(/(.)\1{2,}/gu, '$1')); all.add(f.replace(/(.)\1{2,}/gu, '$1$1')); }   // (task WK1)
    return [...all];   // (task WK1)
  };   // (task WK1)
  /** a piece with stars in it ("f*ck") stands for any stopped word it fits */
  const starred = (t: string) => { if (!/[*#]/.test(t) || (t.match(/\p{L}/gu) ?? []).length < 2) return false; const r = new RegExp('^' + t.replace(/[^\p{L}\p{N}*#]/gu, '').replace(/[*#]/g, '.') + 's?$', 'u'); return [...whole, ...inside].some(b => b.length > 3 && r.test(b)); };   // (task WK1)
  // ── the quiet list, held against what a line may have been written for as well as what it says (WK1-R1): a letter held down, figures and signs for
  // letters, one letter wrong, a word spelt out, words cut in two or run together. Only pieces that are no word he knows are read so.
  const vocab = new Set([...quiet, ...innocent].flatMap(p => p.flatMap(x => [...x.any])).filter(w => w !== '.' && w !== '^')), alone = new Set(quiet.filter(p => p.length === 1).flatMap(p => [...p[0].any])), parts = new Set([...vocab, ...d.fillers, 'i', 'he', 'she', 'they', 'we', 'it', 'the', 'is', 'was', 'am', 'im']);   // (task WK1)
  const flat = (w: string) => w.replace(/(.)\1+/gu, '$1'), bone = (w: string) => flat(w.replace(/[l1!|]/g, 'i')), knownRaw = (t: string) => !/[^\d][0-9@$!|+*#]|^[0-9@$!|+*#]+[^\d]/.test(t) && (/^\d+$/.test(t) || vocab.has(t) || fillers.has(t) || space.has(space.normal(t)));   // (task WK1)
  const knew = new Map<string, boolean>(), known = (t: string) => { let k = knew.get(t); if (k === undefined) { if (knew.size > 8000) knew.clear(); knew.set(t, k = knownRaw(t)); } return k; };   // (task WK1)
  const near: { v: string; f: string; b: string }[][] = []; for (const v of vocab) for (let n = Math.max(0, v.length - 1); n <= v.length + 1; n++) (near[n] ??= []).push({ v, f: flat(v), b: bone(v) });   // (task WK1) the list's words by length, one more or less
  const all3 = [...vocab].filter(v => v.length > 2).map(v => ({ v, f: flat(v), b: bone(v) }));   // (task WK1)
  const ordinary = (t: string) => !vocab.has(t) && t.length > 2 && space.has(space.normal(t));   // (task WK1) a word he knows that is on neither list
  const SOUNDS: Record<string, string> = { 2: 'to', 4: 'for', u: 'you', ur: 'your', n: 'and', r: 'are' };   // (task WK1)
  /** one letter too many, too few or other, or two changed about */
  const slip = (a: string, b: string) => {   // (task WK1)
    if (Math.abs(a.length - b.length) > 1 || b.length < 4) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;   // (task WK1)
    if (a.slice(i, i + 2) === (b[i + 1] ?? '') + (b[i] ?? '') && a.slice(i + 2) === b.slice(i + 2)) return true;   // (task WK1)
    return b.length > 4 && (a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1));   // (task WK1)
  };   // (task WK1)
  const meants = new Map<string, string[]>();   // (task WK1)
  /** the words a piece may stand for */
  const meant = (t: string): string[] => {   // (task WK1)
    const had = meants.get(t); if (had) return had; const out = new Set([t]); if (SOUNDS[t]) out.add(SOUNDS[t]);   // (task WK1)
    if (t && !known(t)) {   // (task WK1)
      const signs = /[0-9@$!|+]/.test(t), stars = /[*#]/.test(t) && (t.match(/\p{L}/gu) ?? []).length > 1 ? new RegExp('^' + t.replace(/[^\p{L}\p{N}*#]/gu, '').replace(/[*#]/g, '.') + '$', 'u') : null, fs = forms(t); for (const f of fs) out.add(f);   // (task WK1)
      if (fs.some(ordinary)) { const r = [...out]; meants.set(t, r); return r; }   // (task WK1)
      const fl = fs.map(flat), bt = signs ? bone(t) : '';   // (task WK1)
      for (const { v, f, b } of all3) if ((v.length > 3 && ((signs && bt === b) || (stars && stars.test(v)))) || (!(alone.has(v) && v.length < 6) && fl.includes(f))) out.add(v);   // (task WK1)
      if (out.size === new Set([t, ...fs]).size) for (const x of fs) for (const { v } of near[x.length] ?? []) if (v.length > 3 && !(alone.has(v) && v.length < 6) && slip(x, v)) out.add(v);   // (task WK1)
    }   // (task WK1)
    const r = [...out]; if (meants.size > 4000) meants.clear(); meants.set(t, r); return r;   // (task WK1)
  };   // (task WK1)
  /** the ways a run of letters falls into words of the list and small words */
  const cuts = (s: string, exact = false): string[][] => {   // (task WK1)
    const out: string[][] = [], dead = new Set<number>(); if (!s) return out;   // (task WK1)
    const go = (i: number, got: string[], loose = false): boolean => { if (i === s.length) { out.push(got); return true; } if (dead.has(i) || out.length > 40) return false; let any = false;   // (task WK1)
      for (let j = Math.min(s.length, i + 14); j > i; j--) if (parts.has(s.slice(i, j)) && go(j, [...got, s.slice(i, j)], loose)) any = true;   // (task WK1)
      if (loose && !any && s.length - i > 4 && !space.has(space.normal(s.slice(i)))) for (const { v } of near[s.length - i] ?? []) if (v.length > 4 && !alone.has(v) && slip(s.slice(i), v)) { out.push([...got, v]); any = true; }   // (task WK1)
      if (!any) dead.add(i); return any; };   // (task WK1)
    go(0, []); if (!out.length && !exact) { dead.clear(); go(0, [], true); } return out;   // (a slip is looked for only where the run does not fall into words as it is)   // (task WK1)
  };   // (task WK1)
  /** where a row that starts at i ends, or -1 (ts: the line's pieces, each with the words it may stand for, between '^' and '.') */
  const ends = (ts: string[][], p: Slot[], i: number, all: string[], k = 0): number => {   // (task WK1)
    if (k === p.length) return i; const x = p[k], here = (n: number) => ts[n]?.some(w => x.any.has(w)) ?? false;   // (task WK1)
    if (x.most) { let n = 0; while (n < x.most && i + n < ts.length && (x.any.size ? here(i + n) : !/^[.^]?$/.test(ts[i + n][0]))) n++; for (; n >= 0; n--) { const e = ends(ts, p, i + n, all, k + 1); if (e >= 0) return e; } return -1; }   // (task WK1)
    if (!x.no) return here(i) ? ends(ts, p, i + 1, all, k + 1) : -1;   // (task WK1)
    return (x.no === '~' ? all.some(w => x.any.has(w)) : here(x.no === '<' ? i - 1 : i)) ? -1 : ends(ts, p, i, all, k + 1);   // (task WK1)
  };   // (task WK1)
  /** the rows that can start at a word; a row that may start anywhere is under '' */
  const starts = (ps: Slot[][]) => { const m = new Map<string, Slot[][]>(); for (const p of ps) { const w = new Set<string>(); for (const x of p) { if (x.no) continue; if (!x.any.size) { w.clear(); w.add(''); break; } for (const a of x.any) w.add(a); if (!x.most) break; } for (const a of w) m.set(a, [...m.get(a) ?? [], p]); } return m; };   // (task WK1)
  const tale = new Set(quiet.flatMap(p => p.flatMap(x => x.no === '~' && !x.any.has('dont') ? [...x.any] : [])));   // (task WK1) the words that make a line a tale
  const quietAt = starts(quiet), calmAt = starts(innocent), firmAt = starts(firm), spareAt = starts(spare), named = starts(innocent.filter(p => p.some(x => !x.no && [...x.any].some(badWord)) && !p.some(x => x.most && !x.any.size))), NONE: Slot[][] = [];   // (task WK1)
  const rowsAt = (m: Map<string, Slot[][]>, ws: string[]) => ['', ...ws].flatMap(w => m.get(w) ?? NONE);   // (task WK1)
  /** which pieces belong to a harmless phrase */
  const mark = (ms: string[][], all: string[], by = calmAt /* (task WK1) */) => { const ts = [['^'], ...ms, ['.']], got = ms.map(() => false); ts.forEach((ws, i) => { for (const p of rowsAt(by, ws)) { const e = ends(ts, p, i, all); for (let n = Math.max(0, i - 1); n < e - 1 && n < ms.length; n++) got[n] = true; } }); return got; };   // (task WK1)
  /** ms: the pieces, each with what it may stand for. The harmless phrases are read first; the rest is still held against the quiet list ("my blood orange" passes)  (WK1-R6) */
  const look = (ms: string[][]) => { const all = ms.filter((_, i) => !(ms[i - 2]?.includes('like') && /^(?:an?|the)$/.test(ms[i - 1][0]))).flat() /* (task WK1) "like a dragon" makes no tale of a line */, got = mark(ms, all), ts = [['^'], ...ms.map((w, i) => got[i] ? [''] : w), ['.']]; return { got, quiet: ts.some((ws, i) => rowsAt(quietAt, ws).some(p => ends(ts, p, i, all) >= 0)) }; };   // (task WK1)
  const byScript = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u, inside2 = (G?.quiet ?? []).filter(p => byScript.test(p)), spared = (G?.innocent ?? []).filter(p => byScript.test(p));   // (task WK1)
  /** the firm rows, on the words as they stand  (task WK1) */
  const isFirm = (ts: string[]) => { const ms = ts.map(t => [t]), got = mark(ms, ts, spareAt), at2 = [['^'], ...ms.map((w, i) => got[i] ? [''] : w), ['.']]; return at2.some((ws, i) => rowsAt(firmAt, ws).some(p => ends(at2, p, i, ts) >= 0)); };   // (task WK1)
  const isQuiet = (text: string, ts: string[]): boolean => {   // (ts: the pieces)
    if (isFirm(ts)) return true;   // (task WK1)
    if (inside2.length && byScript.test(text)) { let s = text.normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}]/gu, ''); for (const x of spared) s = s.split(x).join(' '); if (inside2.some(x => s.includes(x))) return true; }   // (task WK1)
    const ms = ts.map(meant), plainly = look(ms), one = ts.map(t => [...t].length === 1), odd = ts.map((t, i) => one[i] || (!known(t) && !ms[i].some(w => w !== t && (vocab.has(w) || ordinary(w))))); let bad = plainly.quiet, calm = false;   // (task WK1)
    if (bad && !ts.some((t, i) => !known(t) || (one[i] && one[i + 1]))) return true;   // (task WK1) every word is one he knows: no other reading takes it back ("unalive with a candle" was read as "una live with a")
    // every way the odd pieces can be read. One that turns out a harmless phrase, with nothing quiet beside it, settles it ("my blood o r a n g e")
    const see = (i: number, words: string[][], j: number) => { const r = look([...ms.slice(0, i), ...words, ...ms.slice(j)]); if (r.quiet) bad = true; else if (r.got.slice(i, i + words.length).some(Boolean) || (!r.quiet && words.length === 1 && words[0].some(w => tale.has(w)))) calm = true; };   // (task WK1)
    const tries = (i: number, j: number) => { const s = ts.slice(i, j).join(''); if (s.length > 48 || calm || plainly.got.slice(i, j).some(Boolean) || (j - i > 1 && ordinary(s))) return; const single = one.slice(i, j).every(Boolean);   // (task WK1)
      for (const f of new Set([...forms(s), s.replace(/[^\p{L}\p{M}]/gu, '')])) for (const c of cuts(f, j - i > 1 && ts.slice(i, j).some((t, n) => ordinary(t) || (!odd[i + n] && !known(t))))) if (c.length > 1 || c[0].length > 3 || single) see(i, c.map(w => [w]), j);   // (task WK1)
      if (j - i > 1 && meant(s).length > 1) see(i, [meant(s)], j); };   // (task WK1)
    for (let i = 0; i < ts.length && !calm; i++) {   // (task WK1)
      if (one[i] && !one[i - 1]) { let j = i; while (one[j]) j++; if (j - i > 2) tries(i, j); }   // (task WK1)
      if (odd[i] && ts[i].length > 4) tries(i, i + 1);   // (task WK1)
      for (let j = i + 2; j <= Math.min(ts.length, i + 3); j++) if (ts.slice(i, j).some((t, n) => one[i + n] || !known(t)) && !one.slice(i, j).every(Boolean)) tries(i, j);   // (task WK1)
    }   // (task WK1)
    return bad && !calm;   // (task WK1)
  };   // (task WK1)
  return (text: string): 'stopped' | 'quiet' | null => {   // (task WK1)
    const raw = (text.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200d\u2060\u00ad\ufeff'’]/g, '').match(/[\p{L}\p{M}\p{N}\p{Extended_Pictographic}@$!|+*#\u5350\u534d]+/gu) ?? []).map(t => t.replace(/[!|+*#]+$/, '') || t);   // (task WK1)
    const ts = raw.map(t => plain(/\p{Script=Latin}/u.test(t) ? [...t].map(c => ALIKE[c] ?? c).join('') : t));   // (task WK1)
    const joined: string[] = []; for (let i = 0; i < ts.length;) { const r = read.find(([k]) => k.every((w, n) => ts[i + n] === w)); joined.push(r ? r[1] : ts[i]); i += r ? r[0].length : 1; }   // (task WK1)
    // a harmless row frees a crude word only where the row itself names that word ("moby dick"): a free place in a row, and any other row, frees none
    const safe = mark(ts.map(t => [t]), ts, named);   // (task WK1)
    // a crude word in the middle hides nothing: the line is read again without it  (WK1F, code-9)
    if (isFirm(ts) || isQuiet(text, joined)) return 'quiet';   // (task WK1)
    const crude = (t: string) => forms(t).some(badWord) || starred(t); if (joined.some(crude) && isQuiet(text, joined.filter(t => !crude(t)))) return 'quiet';   // (task WK1)
    if (ts.some((t, i) => !safe[i] && (forms(t).some(badWord) || starred(t))) || holds(ts, phrases)) return 'stopped';   // (task WK1)
    // a word spelt out letter by letter, or cut in two where neither half is a word  (task WK1)
    for (let i = 0; i < ts.length; i++) { let j = i; while (j < ts.length && [...ts[j]].length === 1) j++; if (j - i >= 3 && forms(ts.slice(i, j).join('')).some(badWord)) return 'stopped'; if (j > i) i = j - 1; }   // (task WK1)
    const word = (t: string) => fillers.has(t) || space.has(space.normal(t));   // (task WK1)
    for (let i = 0; i + 1 < ts.length; i++) if (!safe[i] && !safe[i + 1] && ts[i].length + ts[i + 1].length < 10 && !word(ts[i]) && !word(ts[i + 1]) && badWord(ts[i] + ts[i + 1])) return 'stopped';   // (task WK1)
    return null;   // (task WK1)
  };   // (task WK1)
}   // (task WK1)
/** (task WK1) what the guard says to a phrase. The one call to read: 'quiet' (words of self-harm), 'stopped' (refused, answered in the game's own way), null (let through: a word
 *  he does not know is null too, and is made). readFree gives the same as `blocked` with `quiet`, and `blocked` alone. */
export function guardOf(spec: UtterSpec, text: string): 'stopped' | 'quiet' | null {   // (task WK1)
  const d = spec.dream; if (!d) return null; let g = guards.get(d); if (!g) guards.set(d, g = buildGuard(spec, d)); return g(text);   // (task WK1)
}   // (task WK1)
/** (task WK1) the same for a line sent soon after another: 'quiet' too where only the two together say it (a phrase split over two lines). `before` is the line sent last, within some 20 seconds */
export function guardOver(spec: UtterSpec, before: string, now: string): 'stopped' | 'quiet' | null {   // (task WK1)
  const g = guardOf(spec, now); return g !== 'quiet' && before && guardOf(spec, before) !== 'quiet' && guardOf(spec, before + ' ' + now) === 'quiet' ? 'quiet' : g;   // (task WK1)
}   // (task WK1)
/** a phrase holds a blocked word (checked before anything of it is shown) */
export function isBlocked(spec: UtterSpec, text: string): boolean { return guardOf(spec, text) !== null; }   // (task WK1)
const spaces = new WeakMap<DreamRules, ReturnType<typeof buildWordSpace>>();
/** the word space of a spec's dream rules (built once) */
export function spaceOf(d: DreamRules) { let s = spaces.get(d); if (!s) { s = buildWordSpace(d.vectors); spaces.set(d, s); } return s; }

// Keep input positions for the typing marks and memory. Only change the order sent to
// compose, and only across a link such as "of" or "that". A bare trailing word stays late.
function describe(spec: UtterSpec, words: FreeWord[], rules: NonNullable<DreamRules['descriptions']>): string[] {
  const result: string[] = [];
  let head = -1, linked = false;
  const canModify = (key: string, target: string) => {
    const part = spec.lexicon[key];
    return part?.kind === 'thing' && (part.asMaterial || rules.materials[key]?.[target]);
  };
  for (const w of words) {
    if (w.fell) continue;
    if (w.read === 'filler') {
      if (head >= 0 && rules.links.includes(w.word)) linked = true;
      continue;
    }
    const noun = head < 0 ? undefined : spec.lexicon[result[head]];
    const target = noun?.kind === 'thing' ? noun.thing : null;
    // A verb describes a real ability, never grants it to an unrelated object.
    if (target && rules.actions[w.word] === spec.things[target].archetype) {
      w.read = 'known'; w.fresh = false; delete w.as; delete w.score;
      continue;
    }
    if (w.read !== 'known' && w.read !== 'resolved') continue;
    const key = w.as ?? w.word, part = spec.lexicon[key]; if (!part) continue;   // (task WK1: a word with a nature and nothing to build from)
    if (linked && target && (part.kind !== 'thing' || canModify(key, target))) {
      // Keep the material beside its noun in "a rope bridge that glows".
      const compound = head > 0 && canModify(result[head - 1], target);
      result.splice(compound ? head - 1 : head, 0, key);
      head++;
    } else {
      if (part.kind === 'thing' && (head < 0 || (!linked && canModify(result[head], part.thing)))) {
        head = result.length;
      }
      result.push(key);
    }
  }
  return result;
}

/** (task D1) read a free phrase, typed or spoken, as a language model reads its prompt: split into words; the context keeps
 *  only `slots` of them (the site's, else the dream rules'), the oldest falling out with a working memory; a word it has never
 *  read stands in as the nearest word it knows (kit/word-space.ts); then compose in order. On open
 *  ground the optional description rules bind linked modifiers before composing.
 *  `known`: the lexicon words it has read so far (the dream rules' `known` plus what it read in the world). */
export function readFree(spec: UtterSpec, text: string, o: { site?: SiteSpec; known: Set<string> }): FreeRead {
  const d = spec.dream!;
  const site: SiteSpec = o.site ?? { id: 'open', asks: '', need: { archetype: 'any' }, words: [], slots: d.slots, memory: d.memory };
  const none = (extra: Partial<FreeRead>): FreeRead => ({ ...compose(spec, [], [], site), words: [], empty: false, blocked: false, unsay: null, said: [], ...extra });
  const guard = guardOf(spec, text); if (guard) return none({ blocked: true, quiet: guard === 'quiet' && spec.dream?.guard?.silent !== false });   // (task WK1)
  // (task WK1) one entry for each word of the line as its chunks read alone (the typing marks count so): a name of two words has two, the second a `rest`
  const heard = readWords(spec, text), rows: { r: ReadWord; rest: boolean }[] = []; let at = 0;   // (task WK1)
  for (const chunk of text.split(/\s+/).filter(Boolean)) for (const s of readWords(spec, chunk)) { const r = heard.find(h => h.from <= at && at < h.to); if (r) rows.push({ r, rest: rows.some(x => x.r === r) }); at += s.to - s.from; }   // (task WK1)
  const all = rows.map(x => x.r.word);   // (task WK1)
  if (!all.length) return none({ empty: true });
  const space = spaceOf(d), filler = new Set(d.fillers);
  // a take-back: the rest names which thing (resolved as any word is)
  if (d.unsay.includes(all[0])) {
    const rest = readFree(spec, all.slice(1).join(' '), o);
    return { ...none({}), words: rest.words, unsay: { thing: rest.thing && !rest.guessed ? rest.thing : null } };
  }
  const slots = site.slots, recent = (site.memory ?? 'first') === 'recent';
  const keep = all.length <= slots ? all.map(() => true) : all.map((_, i) => recent ? i >= all.length - slots : i < slots);
  // what it can make from: the lexicon words it knows
  const makeable = [...o.known].filter(w => spec.lexicon[w]);
  const descriptions = o.site ? undefined : d.descriptions;
  const words: (FreeWord & { rest?: boolean })[] = all.map((raw, i): FreeWord & { rest?: boolean } => {   // (task WK1: rest)
    const w = descriptions && Object.hasOwn(descriptions.forms, raw) ? descriptions.forms[raw] : raw;
    const fell = !keep[i], fresh = !o.known.has(w);
    if (filler.has(w)) return { raw, word: w, read: 'filler', fell, fresh: false };
    if (spec.lexicon[w] && !fresh) return { raw, word: w, read: 'known', fell, fresh };
    const m = space.normal(w), rest = rows[i].rest;   // (task WK1: as she wrote it, and what it means)
    if (!space.has(m)) return { raw, word: w, read: 'nonsense', fell, fresh: true };   // (task WK1)
    const near = space.nearest(m, makeable);   // (task WK1)
    if ((!near || near.score < d.minScore) && space.kind(m)) return { raw, word: w, read: 'known', fell, fresh, rest };   // (task WK1: it has a nature of its own, with nothing painted near it)
    if (!near || near.score < d.minScore) return { raw, word: w, read: 'unknown', fell, fresh };
    return { raw, word: w, read: 'resolved', as: near.word, score: near.score, fell, fresh, rest };   // (task WK1: rest)
  });
  const said = descriptions ? describe(spec, words.filter(x => !x.rest) /* (task WK1) */, descriptions) : words.filter(x => !x.fell && !x.rest /* (task WK1) */ && (x.read === 'known' || x.read === 'resolved')).map(x => x.as ?? x.word);
  const forgotten = words.filter(x => x.fell).map(x => x.word);
  return { ...compose(spec, said, forgotten, site, descriptions), words, empty: false, blocked: false, unsay: null, said };
}

/** every phrase of 1..slots distinct words from the site's words, in order (for proofs and hints);
 *  `extra` adds words the player may hold by then (e.g. one a failure taught) */
export function phrases(site: SiteSpec, extra: string[] = [], max = site.slots): string[][] {
  const out: string[][] = [], w = [...new Set([...site.words, ...extra])];
  const go = (cur: string[]) => { if (cur.length) out.push(cur); if (cur.length === max) return; for (const x of w) if (!cur.includes(x)) go([...cur, x]); };
  go([]); return out;
}

/** problems in a spec (empty: fine) */
/** the line for an outcome, most specific first: '<reason>-<material>', '<reason>-<size word>',
 *  '<reason>-<thing>', '<reason>-sized', then '<reason>' */
export function lineFor(spec: UtterSpec, m: Made): string {
  const L = spec.lines;
  return (m.material && L[`${m.reason}-${m.material}`]) || (m.sizeWord && L[`${m.reason}-${m.sizeWord}`]) || (m.thing && L[`${m.reason}-${m.thing}`]) || (m.sized && L[`${m.reason}-sized`]) || L[m.reason] || '';
}

export function validateUtter(spec: UtterSpec): string[] {
  const out: string[] = [];
  for (const [word, w] of Object.entries(spec.lexicon)) if (w.kind === 'thing' && !spec.things[w.thing]) out.push(`word "${word}" names unknown thing "${w.thing}"`);
  for (const [m, t] of Object.entries(spec.guesses)) { if (!spec.lexicon[m]) out.push(`guess for unknown word "${m}"`); if (!spec.things[t]) out.push(`guess "${m}" -> unknown thing "${t}"`); }
  const ids = new Set<string>();
  for (const s of spec.sites) {
    if (ids.has(s.id)) out.push(`site "${s.id}" twice`); ids.add(s.id);
    for (const w of [...s.words, ...(s.preload ?? [])]) if (!spec.lexicon[w]) out.push(`site "${s.id}" offers unknown word "${w}"`);
    if (s.preload && s.preload.length > s.slots) out.push(`site "${s.id}" preloads more words than its engine holds`);
    if (s.slots < 1) out.push(`site "${s.id}" reads no words`);
    if (s.teaches && !spec.lexicon[s.teaches.word]) out.push(`site "${s.id}" teaches unknown word "${s.teaches.word}"`);
    if (s.teaches && !spec.lines[`taught-${s.teaches.word}`] && !spec.lines.taught) out.push(`site "${s.id}" teaches "${s.teaches.word}" but there is no "taught" line`);
  }
  for (const r of ['works', 'too-short', 'too-weak', 'wrong-way', 'wrong-kind', 'too-dim', 'nothing'] as Reason[]) if (!spec.lines[r]) out.push(`no line for outcome "${r}"`);
  // (task D1) the newer needs' outcomes need their lines only where a site asks for them
  for (const s of spec.sites) for (const r of NEED_REASONS[s.need.archetype] ?? []) if (!spec.lines[r]) out.push(`site "${s.id}" can fail as "${r}" but there is no line for it`);
  for (const [k, t] of Object.entries(spec.things)) if (t.archetype === 'carry' && !t.moves) out.push(`thing "${k}" carries but does not say how it moves`);
  const d = spec.dream;
  if (d) {
    const space = spaceOf(d);
    for (const p of space.problems) out.push(`word space: ${p}`);
    for (const w of Object.keys(spec.lexicon)) if (!space.has(w)) out.push(`lexicon word "${w}" has no vector (it could never be read)`);
    for (const w of d.known) if (!spec.lexicon[w]) out.push(`known word "${w}" is not in the lexicon`);
    if (d.slots < 1) out.push('dream rules hold no words');
    if (d.limit < 1) out.push('dream rules allow no made things');
  }
  return out;
}
