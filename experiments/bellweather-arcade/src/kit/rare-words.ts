import * as T from 'three';
import type { PayoffSpec } from './payoff';

// Rare words (task J2; audit P6: "the sparks pull explorers in but do nothing"): each thing found off the path (kit/finds)
// gives the hero a rare word, and somewhere in the world there is a place where saying it makes something small and
// optional happen (a word becomes a thing: kit/made-things.ts, with a payoff burst and the place's own reaction). It never
// gates anything; it is there for whoever goes looking. Game-agnostic: the game gives the words, its named places and
// what each reaction does.

export interface RareWord {
  /** the find (kit/finds FindSpec id) that gives it */
  find: string;
  word: string;
  /** a named place of the game, and how it is said there (for the journal and the hint) */
  at: string; place: string;
  /** what it makes there (kit/made-things MAKERS), its burst, and how high over the place */
  makes: string; payoff?: PayoffSpec; y?: number;
  /** what the place itself does (the game's handler by name: bells ring, a crowd cheers) */
  react?: string;
  /** the hero, on finding it (a hint at where), and once it has done its thing */
  hint: string; line: string;
}
export interface RareWordsSpec { schema: 'vibelearn.rare-words.v1'; words: RareWord[]; reach: number; text: { say: string; found: string } }

export function createRareWords(spec: RareWordsSpec, o: {
  /** has its find been found (this run) */
  owned: (find: string) => boolean;
  /** where each named place is (null: not here now) */
  place: (at: string) => T.Vector3 | null;
  /** say it: the game flies the word and makes the thing (then `done`) */
  say: (w: RareWord, at: T.Vector3) => void;
}) {
  const said = new Set<string>(), fns = new Map<string, () => void>();
  const offerAt = new T.Vector3();
  const api = {
    spec,
    /** said this run */
    said: (word: string) => said.has(word),
    get saidList() { return [...said]; },
    /** the rare word given by a find, if any */
    forFind: (find: string) => spec.words.find(w => w.find === find) ?? null,
    /** what is on offer where the hero stands: the say, at its place (one function per word, so the offer stays put) */
    offer(hero: T.Vector3): { label: string; use: () => void; at: T.Vector3; word: string } | null {
      for (const w of spec.words) {
        if (said.has(w.word) || !o.owned(w.find)) continue;
        const p = o.place(w.at); if (!p || Math.hypot(p.x - hero.x, p.z - hero.z) > spec.reach || Math.abs(p.y - hero.y) > 4) continue;
        let fn = fns.get(w.word); if (!fn) fns.set(w.word, fn = () => { const q = o.place(w.at); if (!q || said.has(w.word)) return; said.add(w.word); o.say(w, q.clone()); });
        return { label: spec.text.say.replace('{word}', w.word), use: fn, at: offerAt.copy(p).setY(p.y + (w.y ?? 1.2) + .6), word: w.word };
      }
      return null;
    },
    /** a new run: every rare word can be said again (its find must be found again first) */
    newRun() { said.clear(); },
  };
  return api;
}
export type RareWords = ReturnType<typeof createRareWords>;

/** Checks the words from data: one per find, every find known, every place named by the game, every maker known. */
export function rareWordIssues(spec: RareWordsSpec, known: { finds: string[]; places: string[]; makers: string[]; reacts: string[] }) {
  const issues: string[] = [];
  const seen = new Set<string>(), words = new Set<string>();
  for (const w of spec.words) {
    if (seen.has(w.find)) issues.push(`find ${w.find} gives two words`); seen.add(w.find);
    if (words.has(w.word)) issues.push(`"${w.word}" is given twice`); words.add(w.word);
    if (!known.finds.includes(w.find)) issues.push(`"${w.word}": unknown find ${w.find}`);
    if (!known.places.includes(w.at)) issues.push(`"${w.word}": unknown place ${w.at}`);
    if (!known.makers.includes(w.makes)) issues.push(`"${w.word}": unknown maker ${w.makes}`);
    if (w.react && !known.reacts.includes(w.react)) issues.push(`"${w.word}": unknown reaction ${w.react}`);
    if (!w.hint.trim() || !w.line.trim()) issues.push(`"${w.word}": a line is empty`);
  }
  for (const f of known.finds) if (!seen.has(f)) issues.push(`find ${f} gives no word`);
  return issues;
}
