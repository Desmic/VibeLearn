import { createNgram, type Ngram } from './ngram';
import type { Action, Branch, Expr, FieldDef, GameRulesSpec } from './game-rules';

// A command station on the next-word engine, climbing the ladder (design 13 Nov, "Progression:
// from trivial to engaging"). The player loads words into a ring and casts; a small next-word
// engine (kit/ngram.ts) that has read an authored corpus says the next word; the machine hears the
// ring and that word and does what it heard. What happens is never written per ring: the engine's
// table decides the word, and one small grammar decides what a heard sentence does, as an outcome
// class with its own scene (reusable by any stop):
//   nothing          it was not spoken to, or understood nothing (a wobble)
//   <fail>           a word that does something bad wherever it is heard (e.g. "sink": it sinks)
//   rises-and-hangs  it moves, with nowhere to go
//   wrong-way        it heads for a place it knows, not the one you need
//   unfinished       it faces the right place but the sentence never ended
//   awake            the whole command, ended: it goes
// The engine's loop is cracked: it says one word per cast and cannot read its own word back.
// When a cast leaves the right command unfinished, its word is carried, and the player must put
// it back in themselves (the loop phase; that decision is the assessed one).
// Words come into reach by rung (`reach`): the fix for the obvious try is never in reach before it.
// The GameRulesSpec is derived from the engine here, at load (the server interpreter cannot run an
// engine): every ring is classified by the engine and written into the rules as data.
// tools/laddercheck.mjs proves, from data alone, that the table equals the engine and the five
// ladder proofs (solvable; more than one phrasing; the obvious try does not finish; the lesson
// can't be skipped; two different ways to be wrong).

export interface CommandGrammar {
  /** the machine's name: a command must start with it (lower case) */
  subject: string;
  /** words that move it without a destination: it rises and hangs */
  moves: string[];
  /** words that do something bad wherever they are heard → their outcome class */
  fails: Record<string, string>;
  /** the word that takes a destination */
  toward: string;
  /** places it knows (lower-case words in order); `goal`: the one the station needs */
  places: { words: string[]; goal?: boolean; name: string }[];
}
export interface LadderEngineSpec {
  /** words of context it reads (3: two words back, falling back to one) */
  n: number;
  /** it says its likeliest word only when at least this share of what it read there agrees; else `unsure` */
  sure: number;
  /** how many guesses the fan shows */
  top: number;
  /** what the machine's engine has read (story data) */
  corpus: string[];
  /** the token for "the sentence ends" (read after every sentence) */
  end: string;
  unsure: string;
  /** an engine whose loop is whole (before the Warden cracked it): it keeps saying words, each read back in, until
   *  the sentence ends or it is unsure, at most this many. Unset: one word per cast (the cracked loop) */
  finish?: number;
}
/** one step of what is in reach: from the start, or after the first cast with outcome `after` */
export interface ReachStep {
  /** the ladder rung it belongs to (design table: 1 touch, 2 obvious try, 3 twist, 4 combine, 5 master) */
  rung: number;
  name: string;
  /** words that come into reach at this step (found in the world) */
  words: string[];
  after?: string;
  /** the ring anyone would try first with what is in reach (laddercheck: it must not finish) */
  obvious?: string[];
  /** before casting a ring that ends with this word (at this step), the player may call the engine's next word,
   *  or that it won't be sure (its `unsure`); several steps may ask */
  predict?: string;
  /** engine hints that fade in after this many casts at this step that did not move on (data, not code) */
  hints?: { after: number; line: string }[];
}
export interface LadderSpec {
  schema: 'vibelearn.ladder.v1';
  slots: number;
  engine: LadderEngineSpec;
  grammar: CommandGrammar;
  /** how words are written (the engine reads lower case) */
  display: Record<string, string>;
  reach: ReachStep[];
  /** the word the engine makes that the player must feed back (it is carried once said) */
  made: string;
  /** what each outcome class looks like (scene key for the machine, the hologram's line) */
  outcomes: Record<string, { scene: string; success?: boolean }>;
}

const lc = (w: string) => w.toLowerCase();
export const show = (s: LadderSpec, w: string) => s.display[w] ?? w;

/** what a heard sentence does (lower case words; the end token ends it) */
export function hear(g: CommandGrammar, end: string, words: string[]): string {
  const w = words.map(lc);
  for (const x of w) if (g.fails[x]) return g.fails[x];
  if (w[0] !== g.subject) return 'nothing';
  const i = w.indexOf(g.toward);
  if (i >= 0) {
    const rest = w.slice(i + 1);
    for (const p of [...g.places].sort((a, b) => b.words.length - a.words.length)) if (p.words.every((x, k) => rest[k] === x)) {
      if (!p.goal) return 'wrong-way';
      return rest[p.words.length] === end ? 'awake' : 'unfinished';
    }
    return 'rises-and-hangs';
  }
  return w.some(x => g.moves.includes(x)) ? 'rises-and-hangs' : 'nothing';
}

export interface Cast { ring: string[]; said: string; heard: string[]; fan: [string, number][]; outcome: string;
  /** every word it added (one, or with a whole loop, up to the end) */
  adds: string[] }
/** the station's engine: read the corpus once; then fan / says / cast for any ring (display-cased words) */
export function ladderEngine(s: LadderSpec) {
  const e: Ngram = createNgram(s.engine.n, { end: s.engine.end });
  for (const t of s.engine.corpus) e.read(t);
  const fan = (ring: string[]): [string, number][] => {
    if (!ring.length) return [];
    const all = e.suggest(ring.map(lc), 999, 999), total = all.reduce((a, x) => a + x.count, 0);
    return all.slice(0, s.engine.top).map(x => [show(s, x.word), x.count / total]);
  };
  const says = (ring: string[]) => { const f = fan(ring); return f.length && f[0][1] >= s.engine.sure ? f[0][0] : s.engine.unsure; };
  const cast = (ring: string[]): Cast => {
    const said = says(ring);
    let heard = said === s.engine.unsure ? ring : [...ring, said]; const adds = said === s.engine.unsure ? [] : [said];
    // a whole loop: its own word goes back in, and it says the next, until the end (or it is unsure)
    for (let k = 1; k < (s.engine.finish ?? 1) && adds.length && adds[adds.length - 1] !== s.engine.end; k++) {
      const w = says(heard); if (w === s.engine.unsure) break; adds.push(w); heard = [...heard, w];
    }
    return { ring, said, heard, fan: fan(ring), outcome: hear(s.grammar, s.engine.end, heard), adds };
  };
  return { ngram: e, fan, says, cast };
}
export type LadderEngine = ReturnType<typeof ladderEngine>;

/** what fed each guess in a ring's fan: the words of context the engine read it after, and, per guess, the corpus
 *  lines that hold that context followed by the guess, and how often (task C: "read 3×", threads to the sayings) */
export interface Fed { ctx: string[]; guesses: { word: string; count: number; lines: { i: number; line: string; count: number }[] }[] }
export function fedBy(s: LadderSpec, ring: string[], eng = ladderEngine(s)): Fed {
  const fan = eng.fan(ring); if (!fan.length) return { ctx: [], guesses: [] };
  const lines = s.engine.corpus.map(t => { const e = createNgram(s.engine.n, { end: s.engine.end }); e.read(t); return e; });
  const w = ring.map(lc), word = (x: string) => lc(x === 'END' ? s.engine.end : x);
  // the longest context that has a row in the engine is the one its fan came from: its favourite was read after it
  let back = Math.min(s.engine.n - 1, w.length);
  for (; back > 1; back--) { const ctx = w.slice(-back).join(' '); if (lines.some(e => e.count(ctx, word(fan[0][0])) > 0)) break; }
  const ctx = w.slice(-back).join(' ');
  return { ctx: w.slice(-back), guesses: fan.map(([g]) => {
    const fed = lines.map((e, i) => ({ i, line: s.engine.corpus[i], count: e.count(ctx, word(g)) })).filter(x => x.count > 0);
    return { word: g, count: fed.reduce((a, x) => a + x.count, 0), lines: fed };
  }) };
}

/** every word the ring can hold: found in the world, then the one the engine makes */
export const ladderWords = (s: LadderSpec) => [...s.reach.flatMap(r => r.words), s.made];
/** every ring of distinct words from `words`, 1..slots long */
export function allRings(words: string[], slots: number) {
  const out: string[][] = [];
  const go = (cur: string[]) => { if (cur.length) out.push(cur); if (cur.length >= slots) return; for (const w of words) if (!cur.includes(w)) go([...cur, w]); };
  go([]); return out;
}

// ── the rules, derived ──
const f = (field: string): Expr => ({ field });
const eq = (a: Expr, b: Expr): Expr => ({ op: 'eq', left: a, right: b });
const ne = (a: Expr, b: Expr): Expr => ({ op: 'ne', left: a, right: b });
const and = (...args: Expr[]): Expr => args.length === 1 ? args[0] : { op: 'and', args };
const not = (arg: Expr): Expr => ({ op: 'not', arg });
const set = (field: string, value: Expr) => ({ op: 'set' as const, field, value });
/** "the ring is one of these": a trie over the slots, so shared beginnings are written once */
export function ringSetExpr(rings: string[][], slots: number): Expr {
  if (!rings.length) return false;
  const node = (prefix: string[], depth: number): Expr => {
    const here = rings.filter(r => prefix.every((w, i) => r[i] === w));
    const ends = here.some(r => r.length === depth), next = [...new Set(here.filter(r => r.length > depth).map(r => r[depth]))];
    const opts: Expr[] = [];
    if (ends) opts.push(depth < slots ? eq(f('s' + depth), 'none') : true);
    // words after which the rest is the same share one test (`in`): the table stays small
    const groups = new Map<string, { ws: string[]; sub: Expr }>();
    for (const w of next) { const sub = node([...prefix, w], depth + 1), k = JSON.stringify(sub); const gr = groups.get(k); if (gr) gr.ws.push(w); else groups.set(k, { ws: [w], sub }); }
    for (const { ws, sub } of groups.values()) { const head: Expr = ws.length === 1 ? eq(f('s' + depth), ws[0]) : { op: 'in', left: f('s' + depth), right: ws }; opts.push(sub === true ? head : and(head, sub)); }
    // an 'or' holds at most 16: nest when wider
    const or = (xs: Expr[]): Expr => xs.length === 1 ? xs[0] : xs.length <= 16 ? { op: 'or', args: xs } : or([{ op: 'or', args: xs.slice(0, 15) }, ...xs.slice(15)]);
    return or(opts);
  };
  return node([], 0);
}

export interface LadderRulesOpts {
  id: string; version: string;
  /** the decision judged in the loop phase, and the one judged by a prediction */
  decisions: { loop: string; predict: string };
}
/** the station's rules (GameRulesSpec v1), derived from the engine */
export function ladderRules(s: LadderSpec, o: LadderRulesOpts): GameRulesSpec {
  const eng = ladderEngine(s), N = s.slots, words = ladderWords(s), found = s.reach.flatMap(r => r.words);
  const table = ladderTable(s, eng);
  const slot = (i: number) => f('s' + i);
  const ringIn = (rings: string[][]) => ringSetExpr(rings, N);
  const inRing = (w: string): Expr => ({ op: 'or', args: Array.from({ length: N }, (_, i) => eq(slot(i), w)) });
  const editing: Expr = { op: 'or', args: [eq(f('phase'), 'load'), eq(f('phase'), 'loop')] };
  const stepOf = (w: string) => s.reach.findIndex(r => r.words.includes(w));
  const state: Record<string, FieldDef> = {
    // load: build the command · loop: the loop is cracked, choose what the engine reads · auto: it finishes · awake
    phase: { type: 'enum', values: ['load', 'loop', 'auto', 'awake'], initial: 'load' },
    reach: { type: 'integer', initial: 0, min: 0, max: s.reach.length - 1 },
    guess: { type: 'enum', values: ['none', ...table.predictWords], initial: 'none' },
    ...Object.fromEntries(words.map(w => ['has' + w, { type: 'boolean' as const, initial: false }])),
    ...Object.fromEntries(Array.from({ length: N }, (_, i) => ['s' + i, { type: 'enum' as const, values: ['none', ...words], initial: 'none' }])),
  };
  const clearGuess = set('guess', 'none');
  const actions: Record<string, Action> = {
    ...Object.fromEntries(found.map(w => ['absorb.' + w, { when: and(ne(f('phase'), 'awake'), not(f('has' + w)), { op: 'gte', left: f('reach'), right: stepOf(w) }), effects: [set('has' + w, true)], emits: ['word-absorbed'] }])),
    ...Object.fromEntries(words.map(w => ['load.' + w, {
      when: and(editing, f('has' + w), not(inRing(w))),
      branches: Array.from({ length: N }, (_, i) => ({ when: eq(slot(i), 'none'), effects: [set('s' + i, w), clearGuess], emits: ['word-loaded'] })),
    }])),
    ...Object.fromEntries(Array.from({ length: N }, (_, i) => ['unload.' + i, {
      when: and(editing, ne(slot(i), 'none')),
      effects: [...Array.from({ length: N - 1 - i }, (_, k) => set('s' + (i + k), slot(i + k + 1))), set('s' + (N - 1), 'none'), clearGuess],
      emits: ['word-unloaded'],
    }])),
  };
  // predict: before casting a ring that ends with a step's predict word, call the engine's next word (never gates).
  // A step may name its own word (rung 2: "rise", the first cast; rung 3: "toward"); the engine's "unsure" is a call too
  const asked: Expr = { op: 'or', args: table.predictSteps.map(p => and(eq(f('reach'), p.step), ringIn(p.rings))) };
  if (table.predictSteps.length) for (const w of table.predictWords) actions['predict.' + w] = {
    when: and(eq(f('phase'), 'load'), eq(f('guess'), 'none'), table.predictSteps.length === 1 ? (asked as { args: Expr[] }).args[0] : asked),
    branches: [
      { when: ringIn(table.predictRings.filter(r => eng.says(r) === w)), effects: [set('guess', w)], emits: [`decide:${o.decisions.predict}:right:${w}`] },
      { effects: [set('guess', w)], emits: [`decide:${o.decisions.predict}:wrong:${w}`] },
    ],
  };
  const out = (c: string) => 'outcome:' + c;
  const load = eq(f('phase'), 'load');
  // a word that does something bad wherever it is heard: any ring holding it is that outcome (the
  // grammar says so); only rings that get there through the engine's own word are listed one by one
  const failWords = (c: string) => Object.entries(s.grammar.fails).filter(([, k]) => k === c).map(([w]) => words.find(x => lc(x) === w)).filter((w): w is string => !!w);
  const by = (c: string): Expr => {
    const fw = failWords(c), rest = (table.byOutcome[c] ?? []).filter(r => !r.some(w => fw.includes(w)));
    return fw.length ? { op: 'or', args: [...fw.map(inRing), ringIn(rest)] } : ringIn(rest);
  };
  const unlock = (c: string) => s.reach.map((r, i) => ({ r, i })).filter(x => x.r.after === c);
  const D = o.decisions.loop;
  const branches: Branch[] = [
    { when: eq(slot(0), 'none'), effects: [], emits: ['nothing-loaded'] },
    // building the command: the machine hears the ring and the engine's word, and does what it heard
    { when: and(load, by('unfinished')), effects: [set('phase', 'loop'), set('has' + s.made, true), clearGuess], emits: [out('unfinished'), 'loop-breaks'] },
  ];
  for (const c of table.classes.filter(c => c !== 'unfinished' && c !== 'awake' && c !== 'nothing')) {
    // the first cast with an unlocking outcome brings the next words into reach (one step at a time)
    for (const { i } of unlock(c)) branches.push({ when: and(load, eq(f('reach'), i - 1), by(c)), effects: [set('reach', i), clearGuess], emits: [out(c), 'reach:' + s.reach[i].name] });
    branches.push({ when: and(load, by(c)), effects: [clearGuess], emits: [out(c)] });
  }
  // a whole loop finishes the command by itself: what wakes it, wakes it at once
  if (s.engine.finish) branches.push({ when: and(load, by('awake')), effects: [set('phase', 'awake'), clearGuess], emits: [out('awake'), 'machine-awake'] });
  branches.push({ when: load, effects: [clearGuess], emits: [out('nothing')] });
  // the loop is cracked: the player chooses what the engine reads next
  branches.push({ when: by('awake'), effects: [set('phase', 'auto')], emits: [`decide:${D}:right:whole-sentence`, out('awake'), 'loop-repaired'] });
  branches.push({ when: ringIn([[s.made]]), effects: [], emits: [`decide:${D}:wrong:newest-only`, out(eng.cast([s.made]).outcome)] });
  branches.push({ when: by('unfinished'), effects: [], emits: [`decide:${D}:wrong:original-only`, out('unfinished')] });
  for (const c of table.classes.filter(c => c !== 'unfinished' && c !== 'awake' && c !== 'nothing')) branches.push({ when: by(c), effects: [], emits: [`decide:${D}:wrong:partial`, out(c)] });
  branches.push({ effects: [], emits: [`decide:${D}:wrong:partial`, out('nothing')] });
  if (branches.length > 16) throw Error(`[ladder ${o.id}] ${branches.length} cast branches (rules allow 16): fewer outcome classes or unlocks`);
  actions.cast = { when: editing, branches };
  // with the loop mended, the engine reads its own word back and the sentence ends
  actions['loop-run'] = { when: eq(f('phase'), 'auto'), effects: [set('phase', 'awake')], emits: ['machine-awake'] };
  return {
    schemaVersion: '1', id: o.id, version: o.version, state,
    invariants: [{ id: 'ring-has-no-gaps', expression: and(...Array.from({ length: N - 1 }, (_, i) => ({ op: 'or', args: [ne(slot(i), 'none'), eq(slot(i + 1), 'none')] }) as Expr)) }],
    actions,
    objectives: {
      awake: { when: eq(f('phase'), 'awake') },
      'every-word': { when: and(eq(f('phase'), 'awake'), ...found.map(w => f('has' + w))) },
    },
  };
}

/** the outcome table: every ring the station's words can make, classified by the engine */
export function ladderTable(s: LadderSpec, eng = ladderEngine(s)) {
  const words = ladderWords(s), rings = allRings(words, s.slots), byOutcome: Record<string, string[][]> = {};
  for (const r of rings) (byOutcome[eng.cast(r).outcome] ??= []).push(r);
  // every step that asks for a call: the rings (from the words in reach by then) that end with its word
  const predictSteps = s.reach.map((r, step) => ({ r, step })).filter(x => x.r.predict).map(({ r, step }) => {
    const before = s.reach.slice(0, step + 1).flatMap(x => x.words);
    return { step, word: r.predict!, rings: allRings(before, s.slots).filter(x => lc(x[x.length - 1]) === lc(r.predict!)) };
  });
  const predictRings = predictSteps.flatMap(p => p.rings);
  // what can be called: the words its fan shows, and its "unsure" where it would be unsure (calling the fizzle)
  const predictWords = [...new Set([...predictRings.flatMap(r => eng.fan(r).map(x => x[0])), ...(predictRings.some(r => eng.says(r) === s.engine.unsure) ? [s.engine.unsure] : [])])].filter(w => /^[A-Za-z0-9._-]+$/.test(w));
  return { classes: Object.keys(byOutcome).sort(), byOutcome, predictRings, predictWords, predictSteps };
}

// ── what the engine read, written on the world (task C, audit I1) ──
// A ladder's corpus is the world's sayings: each line is written (or said) at a place the player passes, so a call is
// read from the world, not guessed. Data, schema vibelearn.sayings.v1; kit/sayings.ts draws the written ones.
export interface SayingPlace {
  id: string;
  /** board: a sign on posts · plaque: lettering on a frame or wall · chalk: a slate on an easel · poster: a sheet on a
   *  stand · voice: someone says it there (no sign; `source` names the word source who does) */
  kind: 'board' | 'plaque' | 'chalk' | 'poster' | 'voice';
  /** what it is, as written at its head (e.g. "Harbour log") */
  title?: string;
  /** the centre of the writing (a voice: where the speaker stands), and which way it faces (0: toward +z) */
  at: [number, number, number]; yaw: number;
  /** width of the writing, m (height follows the lines) */
  w?: number;
  /** the ladder reach step by which a player has passed it (0: on the way to the station, before its first cast) */
  step: number;
  source?: string;
}
export interface Sayings { schema: 'vibelearn.sayings.v1'; places: SayingPlace[]; lines: { line: string; place: string }[] }

/** the calls of a ladder (every ring the player may be asked to call at each predicting step) and the sayings each
 *  depends on; issues if a saying a call reads is not placed, or is placed where the player gets only later */
export function sayingsProof(s: LadderSpec, say: Sayings) {
  const issues: string[] = [], eng = ladderEngine(s), place = new Map(say.places.map(p => [p.id, p]));
  const lineAt = new Map<string, SayingPlace | undefined>();
  for (const l of say.lines) { if (lineAt.has(l.line)) issues.push(`"${l.line}" is placed twice`); lineAt.set(l.line, place.get(l.place)); if (!place.has(l.place)) issues.push(`"${l.line}" is at "${l.place}", which is not a place`); }
  for (const t of s.engine.corpus) if (!lineAt.has(t)) issues.push(`the engine reads "${t}", which is written nowhere in the world`);
  for (const l of say.lines) if (!s.engine.corpus.includes(l.line)) issues.push(`"${l.line}" is written in the world but the engine never read it`);
  for (const p of say.places) { if (p.kind === 'voice' && !p.source) issues.push(`place "${p.id}" is a voice with no speaker`); if (!say.lines.some(l => l.place === p.id)) issues.push(`place "${p.id}" holds no saying`); }
  const calls: { step: number; ring: string[]; ctx: string[]; guesses: { word: string; count: number; places: string[] }[] }[] = [];
  s.reach.forEach((r, step) => {
    if (!r.predict) return;
    const words = s.reach.slice(0, step + 1).flatMap(x => x.words);
    for (const ring of allRings(words, s.slots).filter(x => lc(x[x.length - 1]) === lc(r.predict!))) {
      const fed = fedBy(s, ring, eng);
      for (const g of fed.guesses) for (const l of g.lines) {
        const p = lineAt.get(l.line);
        if (!p) issues.push(`the call after "${ring.join(' ')}" (step ${step}) reads "${l.line}", which is not placed`);
        else if (p.step > step) issues.push(`the call after "${ring.join(' ')}" (step ${step}) reads "${l.line}" at "${p.id}", which the player reaches only at step ${p.step}`);
      }
      calls.push({ step, ring, ctx: fed.ctx, guesses: fed.guesses.map(g => ({ word: g.word, count: g.count, places: [...new Set(g.lines.map(l => lineAt.get(l.line)?.id ?? '?'))] })) });
    }
  });
  return { issues, calls };
}
