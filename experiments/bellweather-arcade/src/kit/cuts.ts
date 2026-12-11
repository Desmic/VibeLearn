import { splitWord, cutsOf } from './pieces';
import type { Action, Effect, Expr, FieldDef } from './game-rules';

// A text the player cuts into pieces, judged from the pieces a machine knows (task P1-L3: "a tokenizer the stop shows:
// common words one piece, rare words several"). The player marks the gaps between letters where the machine will cut
// each word, then says what its rail still holds: the rail holds `room` pieces, the text goes on piece by piece, and once
// it is full the oldest pieces fall off the left (the first said are the first forgotten). Both answers are derived from
// the vocabulary (kit/pieces.ts: a word on no piece is wound from them, longest first) and the room, never written down,
// so switching the pieces or the room off (tools/lib/teach.mjs) changes them. As GameRulesSpec data: one boolean field
// and one toggle action per gap (`gap.<word>.<letter>`), `cut` judges the marks, `hear.<word>` judges the first word the
// rail still holds. Game-agnostic: the game gives the pieces, the text, the room and its decision ids.

export interface CutSpec {
  schema: 'vibelearn.cuts.v1';
  /** the pieces the machine knows (one per spool, drum, chip...) */
  vocab: string[];
  /** what the player marks: words split on spaces; every gap between two letters of a word may be a cut */
  text: string;
  /** pieces the rail holds; the oldest fall off the left once it is full (unset: it holds all of it) */
  room?: number;
}
export interface CutAnswers {
  /** the gaps it cuts (gap ids) */
  cuts: string[];
  /** its pieces, in order */
  pieces: string[];
  /** the pieces that fall off the left, oldest first */
  fell: string[];
  /** the word (index) whose piece is the first the rail still holds */
  heard: number;
}
const f = (field: string): Expr => ({ field });
const eq = (a: Expr, b: Expr): Expr => ({ op: 'eq', left: a, right: b });
const not = (arg: Expr): Expr => ({ op: 'not', arg });
const set = (field: string, value: Expr): Effect => ({ op: 'set', field, value });
/** every one of these (an 'and' holds at most 16: nested when wider) */
const all = (xs: Expr[]): Expr => xs.length === 0 ? true : xs.length === 1 ? xs[0] : xs.length <= 16 ? { op: 'and', args: xs } : { op: 'and', args: [all(xs.slice(0, 15)), all(xs.slice(15))] };

export const cutWords = (c: CutSpec) => c.text.split(/\s+/).filter(Boolean);
/** a gap's id: the word's index and the letter offset inside it (1 .. length-1) */
export const gapId = (word: number, k: number) => `gap.${word}.${k}`;
/** every gap the player may mark, word by word */
export const gapsOf = (c: CutSpec) => cutWords(c).flatMap((w, wi) => Array.from({ length: w.length - 1 }, (_, k) => gapId(wi, k + 1)));
/** what the machine does with the text: where it cuts, its pieces, what falls off the rail, and where what it holds starts */
export function cutAnswers(c: CutSpec): CutAnswers {
  const ws = cutWords(c), ps = ws.map(w => splitWord(w, c.vocab) ?? [w]);
  const flat = ps.flatMap((p, wi) => p.map(x => ({ p: x, wi })));
  const fall = c.room === undefined ? 0 : Math.min(flat.length - 1, Math.max(0, flat.length - c.room));
  return { cuts: ps.flatMap((p, wi) => cutsOf(p).map(k => gapId(wi, k))), pieces: flat.map(x => x.p), fell: flat.slice(0, fall).map(x => x.p), heard: flat[fall]?.wi ?? 0 };
}
/** the actions of a player who knows the pieces and the room (the rules' own route, after the game's earlier steps) */
export const cutRoute = (c: CutSpec, heard = true) => { const a = cutAnswers(c); return [...a.cuts, 'cut', ...(heard ? ['hear.' + a.heard] : [])]; };

export interface CutRulesOpts {
  /** the marks may be set and judged only while this holds (e.g. the station's phase) */
  when: Expr;
  /** the decision the cut judges, and (optional) the one the rail's first word judges */
  decisions: { cuts: string; heard?: string };
  /** what the last judgement also does (the station moves on) */
  done: Effect[];
  /** events each judgement emits as well */
  emits?: { cut?: string[]; heard?: string[] };
}
/** the state fields and actions a cut step adds to a rules spec (with the station's own fields and actions) */
export function cutRules(c: CutSpec, o: CutRulesOpts): { state: Record<string, FieldDef>; actions: Record<string, Action> } {
  const A = cutAnswers(c), gaps = gapsOf(c), right = new Set(A.cuts), words = cutWords(c), H = o.decisions.heard;
  const state: Record<string, FieldDef> = { cutStep: { type: 'enum', values: ['marks', 'heard', 'done'], initial: 'marks' }, ...Object.fromEntries(gaps.map(g => [g, { type: 'boolean' as const, initial: false }])) };
  const marking = all([o.when, eq(f('cutStep'), 'marks')]);
  // (once cut, the marks are cleared: the machine's own cuts are what the game shows next)
  const clear = gaps.map(g => set(g, false)), next = H ? [set('cutStep', 'heard')] : [set('cutStep', 'done'), ...o.done];
  const judged = (verdict: string, choice: string, when?: Expr) => ({ ...(when === undefined ? {} : { when }), effects: [...clear, ...next], emits: [`decide:${o.decisions.cuts}:${verdict}:${choice}`, ...(o.emits?.cut ?? [])] });
  const actions: Record<string, Action> = {
    ...Object.fromEntries(gaps.map(g => [g, { when: marking, effects: [set(g, not(f(g)))], emits: ['cut-marked'] }])),
    cut: { when: marking, branches: [
      judged('right', 'pieces', all(gaps.map(g => right.has(g) ? f(g) : not(f(g))))),
      judged('wrong', 'one-per-word', all(gaps.map(g => not(f(g))))),
      judged('wrong', 'one-per-letter', all(gaps.map(g => f(g)))),
      judged('wrong', 'other-cuts'),
    ] },
  };
  if (H) words.forEach((w, wi) => { actions['hear.' + wi] = { when: all([o.when, eq(f('cutStep'), 'heard')]), effects: [set('cutStep', 'done'), ...o.done],
    emits: [`decide:${H}:${wi === A.heard ? 'right' : 'wrong'}:${wi}-${w.replace(/[^A-Za-z0-9._-]/g, '') || 'word'}`, ...(o.emits?.heard ?? [])] }; });
  return { state, actions };
}

/** problems with a cut step's data: every word spelled from the pieces, a room that holds something, few enough gaps for
 *  the rules (a field each) */
export function checkCuts(c: CutSpec): string[] {
  const issues: string[] = [];
  if (c.schema !== 'vibelearn.cuts.v1') issues.push('not a vibelearn.cuts.v1 spec');
  for (const w of cutWords(c)) if (!splitWord(w, c.vocab)) issues.push(`"${w}" can't be wound from the pieces`);
  if (c.room !== undefined && !(c.room >= 1)) issues.push(`a room of ${c.room} holds nothing`);
  const n = gapsOf(c).length; if (n > 40) issues.push(`${n} gaps to mark: the rules hold a field each (at most 40 here)`);
  if (!n) issues.push('no gap to mark');
  return issues;
}
