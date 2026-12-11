import { createNgram, type Ngram } from './ngram';
import { splitWord } from './pieces';
import { lazyRulesSliced, type Action, type Branch, type Expr, type FieldDef, type GameRulesSpec } from './game-rules';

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
// A ring may count pieces (`room`, task R, audit I3: "the first words said are the first forgotten"): it holds a fixed
// number of pieces (a word on no spool is wound from spool pieces, longest first: kit/pieces.ts), the engine's own words
// and its "the end" take room too, and when the ring is over full the oldest piece falls off the left. A command can
// lose its machine's name that way and do nothing (`grammar.forgot`): real context truncation.

export interface CommandGrammar {
  /** the machine's name: a command must start with it (lower case) */
  subject: string;
  /** words that move it without a destination: it rises and hangs */
  moves: string[];
  /** words that do something bad wherever they are heard → their outcome class */
  fails: Record<string, string>;
  /** the word that takes a destination (or several that do) */
  toward: string | string[];
  /** words that may come before the subject ("the", "evening": "the evening bell rings…") */
  lead?: string[];
  /** with a ring that counts pieces: the outcome when the oldest pieces fell off and took the machine's name with them */
  forgot?: string;
  /** (task P1-L3) the outcome when the engine said nothing at all because it had read nothing to say next (an empty spread:
   *  a context that says nothing on the matter), where it would otherwise not do what was wanted; unset: as any stop.
   *  Apart from being unsure between words it did read (two notes that pull two ways) */
  blank?: string;
  /** planted commands (task P1-L, provenance): a word the machine obeys when it hears it as an instruction, and the
   *  outcome when the command otherwise does what was wanted (it goes, but the planter's way: "hush" makes it go
   *  quietly). Heard as data (quoted, or under the player's own rule) it is not obeyed. Fails still come first */
  obeys?: Record<string, string>;
  /** places it knows (lower-case words in order); `goal`: the one the station needs; `outcome`: what heading for a place
   *  that is not the goal does (default `wrong-way`; task P1-L2: the Gate's old bridge and its trap are not the same) */
  places: { words: string[]; goal?: boolean; name: string; outcome?: string }[];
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
  /** how many times it read each line (default once): a chorus sung over and over counts for more */
  weights?: number[];
  /** the token for "the sentence ends" (read after every sentence) */
  end: string;
  unsure: string;
  /** an engine whose loop is whole (before the Warden cracked it): it keeps saying words, each read back in, until
   *  the sentence ends or it is unsure, at most this many. Unset: one word per cast (the cracked loop) */
  finish?: number;
  /** a warmth dial (task R, Stop 3): it no longer always says its favourite, it draws from its spread, each guess's
   *  count raised to 1/T (real temperature); T 0: always the favourite */
  warmth?: WarmthSpec;
  /** (task P1-L2) texts read in context: a ring word (lower case) with a text is a note the engine reads, on top of its
   *  corpus, before it speaks; it is not in the window the engine continues, and the machine does not hear it */
  context?: Record<string, string>;
  /** (task P1-L2) the machine's own words after the ring (lower case): the engine continues them, the machine hears them */
  prompt?: string[];
  /** (task P1-L2) a whole loop that never cracks, even with no room: what it leaves unfinished is just wrong (a ring that
   *  counts pieces and finishes is always whole) */
  whole?: boolean;
}
export interface WarmthSpec {
  /** the dial's notches, coldest first, and the temperature each stands for */
  notches: { id: string; T: number }[];
  initial: string;
  /** how many times the machine asks for each cast, each drawn on its own (a lock with three tumblers): it does what was
   *  wanted only when every one does; when they disagree it is `mixed` */
  per?: number;
  mixed?: string;
  /** the draws are seeded, so the game, its rules and a replay agree: casts are numbered from 0, and from `casts - 1`
   *  on each cast draws as the last did */
  seed: number; casts: number;
}
/** pinned text that came from what the player read (task P1-L, review C 4: defences are about where text came from,
 *  not where it sits). Each is a choice the rules carry as a field the player sets (`quoted`, `locked`) */
export interface PlantedSpec {
  /** read text stays in the window: the engine's words never push it out (only the player's own oldest words fall) */
  hold?: boolean;
  /** the player may put quotes on it (action `quote`/`unquote`): quoted text is read, not obeyed (data to the grammar;
   *  the engine still reads it) */
  quote?: boolean;
  /** the player's own standing rule, a word found like any other: while the machine hears it, pinned text is data. It
   *  may go on the ring like any word, or (action `lock`/`unlock`) in a locked first slot that holds no room and that
   *  nothing pushes out */
  rule?: string;
}
/** the marks a cast is made under (planted text quoted; the rule in the locked first slot) */
export interface Marks { quoted?: boolean; locked?: boolean }
/** every combination of marks a station's planted text allows (none: one, unmarked) */
export const marksOf = (s: LadderSpec): Marks[] => [false, ...(s.planted?.quote ? [true] : [])].flatMap(quoted => [false, ...(s.planted?.rule ? [true] : [])].map(locked => ({ quoted, locked })));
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
   *  or that it won't be sure (its `unsure`); several steps may ask; `*`: before casting any ring (task P1-L2) */
  predict?: string;
  /** engine hints that fade in after this many casts at this step that did not move on (data, not code); `show`: a
   *  sayings place to light up with it (task P1-L, review B 1: a hint shows the evidence, never names the fix) */
  hints?: { after: number; line: string; show?: string }[];
}
/** a ring that counts pieces, not words (task R): its room, and the pieces it knows */
export interface RoomSpec {
  /** pieces the ring holds; the engine's words (and its "the end", one piece) take room as they come in */
  pieces: number;
  /** the pieces it knows (kit/pieces.ts): a word on none of them is wound from them, longest first */
  vocab: string[];
}
export interface LadderSpec {
  schema: 'vibelearn.ladder.v1';
  /** words the ring holds at most */
  slots: number;
  /** the ring counts pieces (task R): see RoomSpec */
  room?: RoomSpec;
  /** words pinned at the front of the ring that can't be taken off (the Warden's plant, task R rung 4); with a room,
   *  the engine's own words can push them out, oldest first (unless `planted.hold`) */
  pinned?: string[];
  /** what the pinned words are (task P1-L, provenance: text the player read, not text the player wrote) */
  planted?: PlantedSpec;
  engine: LadderEngineSpec;
  grammar: CommandGrammar;
  /** how words are written (the engine reads lower case) */
  display: Record<string, string>;
  reach: ReachStep[];
  /** the word the engine makes that the player must feed back (it is carried once said) */
  made: string;
  /** what each outcome class looks like (scene key for the machine, the hologram's line); `obeyed`: a planted command
   *  was followed: the machine finishes (the station ends), but the cast is judged wrong and the station records it */
  outcomes: Record<string, { scene: string; success?: boolean; obeyed?: boolean }>;
  /** actions of the game's own that a player takes before the ring (task P1-L2: the satchel picked up, the line opened);
   *  the game adds them to the rules, the route and the checks' players take them first */
  preamble?: string[];
}

const lc = (w: string) => w.toLowerCase();
/** the engine's loop is whole (it finishes by itself and never cracks): a ring that counts pieces and finishes, or one
 *  that says so (`engine.whole`) */
export const wholeLoop = (s: LadderSpec) => !!(s.engine.finish && (s.room || s.engine.whole));
export const show = (s: LadderSpec, w: string) => s.display[w] ?? w;

/** where the subject stands, past any lead words; -1 when the sentence does not start with it */
const subjectAt = (g: CommandGrammar, w: string[]) => { let i = 0; while (i < w.length && g.lead?.includes(w[i])) i++; return w[i] === g.subject ? i : -1; };
/** what a heard sentence does (lower case words; the end token ends it). `data`: words heard as text, not as a command
 *  (quoted, or the player's own rule): they are skipped. A planted command (`obeys`) is followed when the rest would
 *  do what was wanted */
export function hear(g: CommandGrammar, end: string, words: string[], data: string[] = []): string {
  const all = words.map(lc).filter(x => !data.includes(x)), planted = all.find(x => g.obeys?.[x]), w = all.filter(x => !g.obeys?.[x]);
  for (const x of w) if (g.fails[x]) return g.fails[x];
  const out = hearCommand(g, end, w);
  return out === 'awake' && planted ? g.obeys![planted] : out;
}
function hearCommand(g: CommandGrammar, end: string, w: string[]): string {
  if (subjectAt(g, w) < 0) return 'nothing';
  const toward = [g.toward].flat(), i = w.findIndex(x => toward.includes(x));
  if (i >= 0) {
    const rest = w.slice(i + 1);
    for (const p of [...g.places].sort((a, b) => b.words.length - a.words.length)) if (p.words.every((x, k) => rest[k] === x)) {
      if (!p.goal) return p.outcome ?? 'wrong-way';
      return rest[p.words.length] === end ? 'awake' : 'unfinished';
    }
    return 'rises-and-hangs';
  }
  return w.some(x => g.moves.includes(x)) ? 'rises-and-hangs' : 'nothing';
}

export interface Cast { ring: string[]; said: string; heard: string[]; fan: [string, number][]; outcome: string;
  /** every word it added (one, or with a whole loop, up to the end) */
  adds: string[];
  /** with a ring that counts pieces: the pieces that fell off the left, oldest first, as the engine's words came in */
  fell: string[];
  /** what the engine read before each word it added (the ring as it stood then) */
  reads: string[][];
  /** a warm cast asked more than once (`warmth.per`): each ask, drawn on its own (cold: one) */
  asks?: Cast[];
  /** the rule that stood in the locked first slot (it is in `heard` and `reads` too) */
  locked?: string }
/** a word's pieces on the ring: itself, unless the ring counts pieces (the end token is always one piece) */
export function piecesOf(s: LadderSpec, w: string): string[] {
  if (!s.room || w === s.engine.end) return [w];
  // (remembered per spec and word: the rules are derived from every ring at load, task P1-L)
  let m = piecesMemo.get(s); if (!m) piecesMemo.set(s, (m = new Map()));
  let p = m.get(w); if (!p) { p = splitWord(w, s.room.vocab) ?? [w]; m.set(w, p); }
  return p;
}
const piecesMemo = new WeakMap<LadderSpec, Map<string, string[]>>();
/** the pieces a ring takes up */
export const ringPieces = (s: LadderSpec, ring: string[]) => ring.reduce((n, w) => n + piecesOf(s, w).length, 0);
/** can the ring hold these words (its room counted in pieces, when it counts them)? */
export const fits = (s: LadderSpec, ring: string[]) => !s.room || ringPieces(s, ring) <= s.room.pieces;
/** the station's engine: read the corpus once; then fan / says / cast for any ring (display-cased words) */
/** a seeded draw in [0, 1): the same for the game, its rules and a replay (mulberry32 over the cast, the ask and the word) */
export function drawAt(seed: number, cast: number, ask: number, word: number) {
  let a = (seed ^ Math.imul(cast + 1, 0x9E3779B1) ^ Math.imul(ask + 1, 0x85EBCA77) ^ Math.imul(word + 1, 0xC2B2AE3D)) >>> 0;
  for (let i = 0; i < 3; i++) { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); a = (t ^ (t >>> 14)) >>> 0; }
  return a / 4294967296;
}
/** the temperature of a notch of the dial (no dial: 0, its favourite) */
export const notchT = (s: LadderSpec, notch?: string) => s.engine.warmth?.notches.find(n => n.id === (notch ?? s.engine.warmth!.initial))?.T ?? 0;
export interface CastOpts extends Marks { notch?: string; draw?: number }
export function ladderEngine(s: LadderSpec) {
  const e: Ngram = createNgram(s.engine.n, { end: s.engine.end });
  s.engine.corpus.forEach((t, i) => e.read(t, s.engine.weights?.[i] ?? 1));
  // (task P1-L2) in-context reading: a ring word with a text (`engine.context`) is a text the engine reads on top of what
  // it has read before (a note in the Gate's satchel), not a word in its window; the engine then continues the machine's
  // own words (`engine.prompt`). One engine per set of texts, in the ring's order, remembered
  const CTX = s.engine.context, PROMPT = s.engine.prompt ?? [];
  const isCtx = (w: string) => !!CTX?.[lc(w)];
  const ngs = new Map<string, Ngram>(); let cur = e, curKey = '';
  const ngFor = (ring: string[]): [Ngram, string] => {
    const c = CTX ? ring.filter(isCtx).map(lc) : []; if (!c.length) return [e, ''];
    const k = c.join('\u0000'); let n = ngs.get(k);
    if (!n) { n = createNgram(s.engine.n, { end: s.engine.end }); s.engine.corpus.forEach((t, i) => n!.read(t, s.engine.weights?.[i] ?? 1)); for (const w of c) n.read(CTX![w]); ngs.set(k, n); }
    return [n, k];
  };
  /** the words the engine reads and continues: the ring's own words (not its texts), then the machine's prompt */
  const windowOf = (ring: string[]) => CTX || PROMPT.length ? [...ring.filter(w => !isCtx(w)), ...PROMPT] : ring;
  const withNg = <R,>(ring: string[], fn: () => R): R => { if (!CTX) return fn(); const pc = cur, pk = curKey; [cur, curKey] = ngFor(ring); try { return fn(); } finally { cur = pc; curKey = pk; } };
  /** every guess it has read after the ring, and its chance at temperature T (0: the counts as read). Remembered per
   *  ring and T (task P1-L: the rules are derived from every ring at load, and the same few contexts come up again and
   *  again; the engine never learns after it has read its corpus, so a remembered spread never goes stale) */
  const spreads = new Map<string, [string, number][]>();
  /** (the spread over the words in the window, with the engine of the current ring's texts) */
  const spreadW = (ring: string[], T = 1): [string, number][] => {
    const key = curKey + '\u0002' + T + '\u0001' + ring.join('\u0000');
    let hit = spreads.get(key); if (!hit) { hit = spreadOf(ring, T); spreads.set(key, hit); }
    return hit;
  };
  const spreadOf = (ring: string[], T: number): [string, number][] => {
    if (!ring.length) return [];
    const all = cur.suggest(ring.map(lc), 999, 999), top = Math.max(1, ...all.map(x => x.count)), w = all.map(x => Math.pow(x.count / top, 1 / Math.max(T, 1e-6))), total = w.reduce((a, x) => a + x, 0);
    return all.map((x, i) => [show(s, x.word), T > 0 ? w[i] / total : x.count / all.reduce((a, y) => a + y.count, 0)] as [string, number]).sort((a, b) => b[1] - a[1]);
  };
  /** every guess it has read after the ring, and its chance at temperature T (the ring's texts read, its prompt continued) */
  const spread = (ring: string[], T = 1) => withNg(ring, () => spreadW(windowOf(ring), T));
  // the fan: its likeliest few, at the dial's warmth when it has one (as read, without)
  const fan = (ring: string[], notch?: string): [string, number][] => spread(ring, s.engine.warmth ? (notchT(s, notch) || 1e-3) : 1).slice(0, s.engine.top);
  const saysW = (ring: string[]) => { const f = spreadW(ring, 1); return f.length && f[0][1] >= s.engine.sure ? f[0][0] : s.engine.unsure; };
  const says = (ring: string[]) => withNg(ring, () => saysW(windowOf(ring)));
  /** cold: its favourite, however little it agrees (a dial's cold never says "um"); warm: a word drawn with draw u */
  const greedy = (ring: string[]) => spreadW(ring, 1)[0]?.[0] ?? s.engine.unsure;
  const draws = (ring: string[], T: number, u: number) => { if (T <= 0) return greedy(ring); const f = spreadW(ring, T); let acc = 0; for (const [w, p] of f) { acc += p; if (u < acc) return w; } return f.length ? f[f.length - 1][0] : s.engine.unsure; };
  const cast = (ring: string[], o: CastOpts = {}): Cast => {
    const W = s.engine.warmth, T = notchT(s, o.notch);
    if (!W) return castOnce(ring, saysW, o);
    // (cold asks every time as one: the same words, the same favourite)
    if (T <= 0) { const c = castOnce(ring, greedy, o); return (W.per ?? 1) > 1 ? { ...c, asks: Array.from({ length: W.per! }, () => c) } : c; }
    // a warm cast: each ask draws its own words; it did what was wanted only if every ask did
    const k = Math.min(W.casts - 1, o.draw ?? 0), asks = Array.from({ length: W.per ?? 1 }, (_, a) => { let j = 0; return castOnce(ring, r => draws(r, T, drawAt(W.seed, k, a, j++)), o); });
    const first = asks[0], all = asks.every(x => x.outcome === first.outcome);
    return { ...first, outcome: all ? first.outcome : asks.every(x => s.outcomes[x.outcome]?.success) ? first.outcome : W.mixed ?? asks.find(x => !s.outcomes[x.outcome]?.success)!.outcome, asks };
  };
  const PL = s.planted, PINS = (s.pinned ?? []).map(lc), RULE = PL?.rule ? lc(PL.rule) : null;
  // (task P1-L2: a cast that draws nothing, its favourite each time or "um" when unsure, is the same every time for the same
  //  ring, texts and marks: remembered, as the rules are made from every ring, often more than once. Casts are read, never
  //  changed, by whoever asks)
  const fixed = new Map<(r: string[]) => string, Map<string, Cast>>();
  const castOnce = (ring: string[], says: (r: string[]) => string, m: Marks = {}): Cast => {
    if (says !== saysW && says !== greedy) return castOnceW(ring, says, m);
    let f = fixed.get(says); if (!f) fixed.set(says, (f = new Map()));
    const key = (m.quoted ? 'q' : '') + (m.locked ? 'l' : '') + '\u0001' + ring.join('\u0000');
    let c = f.get(key); if (!c) { c = castOnceW(ring, says, m); f.set(key, c); }
    return c;
  };
  const castOnceW = (ring: string[], says: (r: string[]) => string, m: Marks = {}): Cast => withNg(ring, () => {
    // the ring as pieces, each knowing its word; the engine's words join at the right, and with a room the oldest fall off
    // the left (the engine reads, and the machine hears, what is left: a word cut through is what remains of it). Read
    // text that holds (`planted.hold`) and the rule in the locked first slot never fall, and the locked rule takes no room
    const lockedRule = m.locked && PL?.rule ? [PL.rule] : [], start = [...lockedRule, ...windowOf(ring)];
    const words = [...start], fell: string[] = [];
    const held = (w: string) => !!PL?.hold && PINS.includes(lc(w));
    const win = start.flatMap((w, i) => piecesOf(s, w).map(p => ({ w: i, p, fixed: i < lockedRule.length || held(w), free: i < lockedRule.length })));
    const view = () => { const out: string[] = []; let cur = -1; for (const x of win) { if (x.w !== cur) { out.push(''); cur = x.w; } out[out.length - 1] += x.p; } return out; };
    const used = () => win.filter(x => !x.free).length;
    const push = (w: string) => { const i = words.length; words.push(w); for (const p of piecesOf(s, w)) win.push({ w: i, p, fixed: false, free: false });
      if (s.room) while (used() > s.room.pieces) { const k = win.findIndex(x => !x.fixed); if (k < 0) break; fell.push(win.splice(k, 1)[0].p); } };
    const said = says(start), adds = said === s.engine.unsure ? [] : [said], reads = [[...start]];
    let stopAt: string[] | null = adds.length ? null : [...start];
    if (adds.length) push(said);
    // a whole loop: its own word goes back in, and it says the next, until the end (or it is unsure)
    for (let k = 1; k < (s.engine.finish ?? 1) && adds.length && adds[adds.length - 1] !== s.engine.end; k++) {
      const r = view(), w = says(r); if (w === s.engine.unsure) { stopAt = r; break; } reads.push(r); adds.push(w); push(w);
    }
    const heard = view(), hw = heard.map(lc);
    // what is heard as data: the player's rule itself, and the pinned text while it is quoted or the rule is heard
    const data = RULE ? [RULE, ...(m.quoted || hw.includes(RULE) ? PINS : [])] : m.quoted ? PINS : [];
    let outcome = hear(s.grammar, s.engine.end, heard, data);
    // the sentence began with the machine's name, but its oldest pieces fell off as the engine spoke: it forgot who it was for
    // (task P1-L3) it stopped with nothing at all read to say next: what it was given says nothing on the matter
    if (s.grammar.blank && !adds.length && stopAt && !s.outcomes[outcome]?.success && !spreadW(stopAt, 1).length) outcome = s.grammar.blank;
    if (outcome === 'nothing' && fell.length && s.grammar.forgot && subjectAt(s.grammar, words.map(lc).filter(w => !PINS.includes(w) && w !== RULE && !s.grammar.obeys?.[w])) >= 0) outcome = s.grammar.forgot;
    return { ring, said, heard, fan: fan(ring), outcome, adds, fell, reads: reads.slice(0, adds.length), ...(lockedRule.length ? { locked: lockedRule[0] } : {}) };
  });
  /** the exact chance a cast does what was wanted at a notch (every word it could draw, followed to the end; with
   *  several asks, every ask must) */
  const chance = (ring: string[], notch?: string, m: Marks = {}) => withNg(ring, () => {
    const W = s.engine.warmth, T = notchT(s, notch);
    if (!W || T <= 0) return s.outcomes[(W ? castOnce(ring, greedy, m) : castOnce(ring, saysW, m)).outcome]?.success ? 1 : 0;
    let p = 0;
    const walk = (picks: string[], q: number) => {
      if (q < 1e-6) return;
      // follow the cast with these words drawn so far; the next draw branches over the spread where it would be read
      let j = 0, branch: { r: string[] } | null = null;
      const c = castOnce(ring, r => { if (j < picks.length) return picks[j++]; branch = { r }; return s.engine.unsure; }, m);
      if (!branch) { if (s.outcomes[c.outcome]?.success) p += q; return; }
      for (const [w, pw] of spreadW((branch as { r: string[] }).r, T)) walk([...picks, w], q * pw);
    };
    walk([], 1);
    return Math.pow(p, W.per ?? 1);
  });
  return { ngram: e, fan, spread, says, cast, chance, windowOf };
}
export type LadderEngine = ReturnType<typeof ladderEngine>;

/** the guesses on offer when the player is asked to call the next word, in the order they are shown (task P1-L, review
 *  C 2): shuffled by a hash of each guess and the ring, so where a guess stands says nothing about its chance (the order
 *  of the alphabet put the favourite first on 16 of the skiff's 21 calls). `salt` (task P1-L2): a game passes one per
 *  visit, so the same ring shows another order next time (a player cannot learn the order); with the same salt the same
 *  ring shows the same order. The game draws them the same size, with no chances; tools/lib/teach.mjs's caller reads them
 *  in this order */
export const callOrder = <T extends [string, number]>(fan: T[], ring: string[] = [], salt: string | number = ''): T[] => {
  // (a salt goes first, and the hash is mixed at the end: a salt only appended left every order as it was)
  const h = (w: string) => { let x = 0x811c9dc5; for (const ch of (salt === '' ? '' : salt + '|') + w.toLowerCase() + '|' + ring.join(' ').toLowerCase()) { x ^= ch.charCodeAt(0); x = Math.imul(x, 0x01000193) >>> 0; }
    if (salt !== '') { x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b) >>> 0; x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35) >>> 0; x ^= x >>> 16; } return x >>> 0; };
  return [...fan].sort((a, b) => h(a[0]) - h(b[0]));
};
/** what fed each guess in a ring's fan: the words of context the engine read it after, and, per guess, the corpus
 *  lines that hold that context followed by the guess, and how often (task C: "read 3×", threads to the sayings) */
export interface Fed { ctx: string[]; guesses: { word: string; count: number; lines: { i: number; line: string; count: number }[] }[] }
export function fedBy(s: LadderSpec, ring: string[], eng = ladderEngine(s)): Fed {
  const fan = eng.fan(ring); if (!fan.length) return { ctx: [], guesses: [] };
  const lines = s.engine.corpus.map((t, i) => { const e = createNgram(s.engine.n, { end: s.engine.end }); e.read(t, s.engine.weights?.[i] ?? 1); return e; });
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

const sameMarks = (a: Marks, b: Marks) => !!a.quoted === !!b.quoted && !!a.locked === !!b.locked;
/** every word the ring can hold: found in the world, then the one the engine makes */
export const ladderWords = (s: LadderSpec) => [...(s.pinned ?? []), ...s.reach.flatMap(r => r.words), s.made];
/** every ring the station can hold from `words` (its room counted in pieces, when it counts them) */
export function ladderRings(s: LadderSpec, words: string[]) {
  if (!s.room) return allRings(words, s.slots);
  // (pinned words always lead the ring)
  const pins = s.pinned ?? [], free = words.filter(w => !pins.includes(w));
  const out: string[][] = [], cost = new Map([...pins, ...free].map(w => [w, piecesOf(s, w).length])), R = s.room.pieces;
  const go = (cur: string[], n: number) => { if (cur.length) out.push(cur); if (cur.length >= s.slots) return; for (const w of free) if (!cur.includes(w) && n + cost.get(w)! <= R) go([...cur, w], n + cost.get(w)!); };
  go([...pins], pins.reduce((a, w) => a + cost.get(w)!, 0)); return out;
}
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
export function ringSetExpr(rings: string[][], slots: number): Expr { return runSteps(ringSetExprSteps(rings, slots)); }
/** (task P1-L3) the same, yielding as it goes down the first few slots (a big set of rings takes a while) */
export function* ringSetExprSteps(rings: string[][], slots: number): Generator<void, Expr, void> {
  if (!rings.length) return false;
  // (task P1-L3: each node gets the rings under it from its parent, in the same order, rather than filtering every ring
  //  again: the same expression, made in a fraction of the time)
  function* node(here: string[][], depth: number): Generator<void, Expr, void> {
    const ends = here.some(r => r.length === depth), next = [...new Set(here.filter(r => r.length > depth).map(r => r[depth]))];
    const opts: Expr[] = [];
    if (ends) opts.push(depth < slots ? eq(f('s' + depth), 'none') : true);
    // words after which the rest is the same share one test (`in`): the table stays small
    const groups = new Map<string, { ws: string[]; sub: Expr }>();
    for (const w of next) { const sub = yield* node(here.filter(r => r.length > depth && r[depth] === w), depth + 1), k = JSON.stringify(sub); const gr = groups.get(k); if (gr) gr.ws.push(w); else groups.set(k, { ws: [w], sub }); if (depth < 3) yield; }
    for (const { ws, sub } of groups.values()) { const head: Expr = ws.length === 1 ? eq(f('s' + depth), ws[0]) : { op: 'in', left: f('s' + depth), right: ws }; opts.push(sub === true ? head : and(head, sub)); }
    // an 'or' holds at most 16: nest when wider
    const or = (xs: Expr[]): Expr => xs.length === 1 ? xs[0] : xs.length <= 16 ? { op: 'or', args: xs } : or([{ op: 'or', args: xs.slice(0, 15) }, ...xs.slice(15)]);
    return or(opts);
  }
  return yield* node(rings, 0);
}

export interface LadderRulesOpts {
  id: string; version: string;
  /** the decision judged in the loop phase, and the one judged by a prediction; `cast`: a decision judged by every
   *  cast from reach step `from` on (right when the machine does what was wanted), for a station whose loop is whole */
  decisions: { loop: string; predict: string; cast?: { id: string; from: number } };
}
/** run a generator of steps to its end at once (the rules made in one go) */
const runSteps = <R,>(g: Generator<void, R, void>): R => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
/** the station's rules (GameRulesSpec v1), derived from the engine */
export function ladderRules(s: LadderSpec, o: LadderRulesOpts): GameRulesSpec { return runSteps(ladderRulesSteps(s, o)); }
/** (task P1-L3) the same, a little at a time: it yields every few casts while it works, so a game can make a machine's
 *  rules in idle slices before the player needs them (kit/game-rules.ts lazyRulesSliced, prepareRules) */
export function* ladderRulesSteps(s: LadderSpec, o: LadderRulesOpts): Generator<void, GameRulesSpec, void> {
  const eng = ladderEngine(s), N = s.slots, words = ladderWords(s), found = s.reach.flatMap(r => r.words), W = s.engine.warmth;
  const table = yield* ladderTableSteps(s, eng), cost = (w: string) => piecesOf(s, w).length;
  const PL = s.planted, M = marksOf(s), OBEYS = Object.keys(s.outcomes).filter(c => s.outcomes[c].obeyed);
  /** the fields that say which marks a cast is made under */
  const marked = (m: Marks): Expr[] => [...(PL?.quote ? [eq(f('quoted'), !!m.quoted)] : []), ...(PL?.rule ? [eq(f('locked'), !!m.locked)] : [])];
  if (s.room && words.length > 16) throw Error(`[ladder ${o.id}] ${words.length} words: a ring that counts pieces takes at most 16`);
  const slot = (i: number) => f('s' + i);
  const ringIn = (rings: string[][]) => ringSetExpr(rings, N), ringInG = (rings: string[][]) => ringSetExprSteps(rings, N);
  const inRing = (w: string): Expr => ({ op: 'or', args: Array.from({ length: N }, (_, i) => eq(slot(i), w)) });
  const editing: Expr = { op: 'or', args: [eq(f('phase'), 'load'), eq(f('phase'), 'loop')] };
  const stepOf = (w: string) => s.reach.findIndex(r => r.words.includes(w));
  const state: Record<string, FieldDef> = {
    // load: build the command · loop: the loop is cracked, choose what the engine reads · auto: it finishes · awake
    phase: { type: 'enum', values: ['load', 'loop', 'auto', 'awake'], initial: 'load' },
    reach: { type: 'integer', initial: 0, min: 0, max: s.reach.length - 1 },
    guess: { type: 'enum', values: ['none', ...table.predictWords], initial: 'none' },
    // a ring that counts pieces: how many it holds now (loading never goes past its room)
    ...(s.room ? { pieces: { type: 'integer' as const, initial: ringPieces(s, s.pinned ?? []), min: 0, max: s.room.pieces } } : {}),
    // a warmth dial: where it is, and which seeded draw the next cast takes
    ...(W ? { warmth: { type: 'enum' as const, values: W.notches.map(n => n.id), initial: W.initial }, draw: { type: 'integer' as const, initial: 0, min: 0, max: W.casts - 1 } } : {}),
    // planted text (task P1-L): quoted (read, not obeyed), the player's rule in the locked first slot, and whether a
    // planted command was obeyed (the station records it)
    ...(PL?.quote ? { quoted: { type: 'boolean' as const, initial: false } } : {}),
    ...(PL?.rule ? { locked: { type: 'boolean' as const, initial: false } } : {}),
    ...(OBEYS.length ? { obeyed: { type: 'boolean' as const, initial: false } } : {}),
    ...Object.fromEntries(words.map(w => ['has' + w, { type: 'boolean' as const, initial: !!s.pinned?.includes(w) }])),
    ...Object.fromEntries(Array.from({ length: N }, (_, i) => ['s' + i, { type: 'enum' as const, values: ['none', ...words], initial: s.pinned?.[i] ?? 'none' }])),
  };
  const clearGuess = set('guess', 'none');
  const actions: Record<string, Action> = {
    ...(W ? Object.fromEntries(W.notches.map(n => ['dial.' + n.id, { when: and(editing, ne(f('warmth'), n.id)), effects: [set('warmth', n.id)], emits: ['dial-turned'] }])) : {}),
    // quotes on the planted text (read, not obeyed), and the rule into or out of the locked first slot
    ...(PL?.quote ? { quote: { when: and(editing, not(f('quoted'))), effects: [set('quoted', true), clearGuess], emits: ['text-quoted'] },
      unquote: { when: and(editing, f('quoted')), effects: [set('quoted', false), clearGuess], emits: ['text-unquoted'] } } : {}),
    ...(PL?.rule ? { lock: { when: and(editing, not(f('locked')), f('has' + PL.rule), not(inRing(PL.rule))), effects: [set('locked', true), clearGuess], emits: ['rule-locked'] },
      unlock: { when: and(editing, f('locked')), effects: [set('locked', false), clearGuess], emits: ['rule-unlocked'] } } : {}),
    ...Object.fromEntries(found.map(w => ['absorb.' + w, { when: and(ne(f('phase'), 'awake'), not(f('has' + w)), { op: 'gte', left: f('reach'), right: stepOf(w) }), effects: [set('has' + w, true)], emits: ['word-absorbed'] }])),
    ...Object.fromEntries(words.map(w => ['load.' + w, {
      when: and(editing, f('has' + w), not(inRing(w)), ...(PL?.rule === w ? [not(f('locked'))] : []), ...(s.room ? [{ op: 'lte', left: f('pieces'), right: s.room.pieces - cost(w) } as Expr] : [])),
      branches: Array.from({ length: N }, (_, i) => ({ when: eq(slot(i), 'none'), effects: [set('s' + i, w), clearGuess, ...(s.room ? [{ op: 'add' as const, field: 'pieces', value: cost(w) }] : [])], emits: ['word-loaded'] })),
    }])),
    ...Object.fromEntries(Array.from({ length: N }, (_, i) => i).filter(i => i >= (s.pinned?.length ?? 0)).map(i => {
      const shift = [...Array.from({ length: N - 1 - i }, (_, k) => set('s' + (i + k), slot(i + k + 1))), set('s' + (N - 1), 'none'), clearGuess];
      // (a ring that counts pieces gives back the room of the word that went: one branch a word)
      return ['unload.' + i, s.room
        ? { when: and(editing, ne(slot(i), 'none')), branches: words.map(w => ({ when: eq(slot(i), w), effects: [...shift, { op: 'add' as const, field: 'pieces', value: -cost(w) }], emits: ['word-unloaded'] })) }
        : { when: and(editing, ne(slot(i), 'none')), effects: shift, emits: ['word-unloaded'] }];
    })),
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
  const orAll = (xs: Expr[]): Expr => !xs.length ? false : xs.length === 1 ? xs[0] : xs.length <= 16 ? { op: 'or', args: xs } : orAll([{ op: 'or', args: xs.slice(0, 16) }, ...xs.slice(16)]);
  // (task P1-L3: made once per class, yielding between its parts, so the rules can be made in slices)
  function* byG(c: string): Generator<void, Expr, void> {
    // a dial: the class at each notch, and warm at each seeded draw (draws with the same rings share one test); marks
    // on planted text: the class under each (quoted or not, the rule locked or not)
    if (table.ctxs.length) {
      const parts: Expr[] = [];
      for (const m of M) for (const n of (W ? W.notches.map(n => n.id) : [undefined])) {
        const here = table.ctxs.filter(x => x.notch === n && sameMarks(x.m, m));
        const groups = new Map<string, { ks: number[]; rings: string[][] }>();
        for (const x of here) { const rs = x.by[c] ?? []; if (!rs.length) continue; const key = JSON.stringify(rs); const gr = groups.get(key); if (gr) gr.ks.push(x.k); else groups.set(key, { ks: [x.k], rings: rs }); }
        yield;
        for (const gr of groups.values()) { parts.push(and(...(n ? [eq(f('warmth'), n)] : []), ...marked(m), ...(gr.ks.length === here.length ? [] : [{ op: 'in', left: f('draw'), right: gr.ks } as Expr]), yield* ringInG(gr.rings))); yield; }
      }
      return orAll(parts);
    }
    // (with a room a word can fall off before it is heard: every ring is listed)
    const fw = s.room ? [] : failWords(c), rest = (table.byOutcome[c] ?? []).filter(r => !r.some(w => fw.includes(w)));
    const restExpr = yield* ringInG(rest);
    return fw.length ? { op: 'or', args: [...fw.map(inRing), restExpr] } : restExpr;
  }
  const byMemo = new Map<string, Expr>();
  for (const c of new Set([...table.classes, 'unfinished', 'awake', 'nothing'])) { byMemo.set(c, yield* byG(c)); yield; }
  const by = (c: string): Expr => byMemo.get(c) ?? runSteps(byG(c));
  const unlock = (c: string) => s.reach.map((r, i) => ({ r, i })).filter(x => x.r.after === c);
  const D = o.decisions.loop;
  // a decision judged by every cast once its step is reached (task R: a whole loop has no cracked-loop choice to judge)
  const C = o.decisions.cast, judged: Expr = C ? { op: 'gte', left: f('reach'), right: C.from } : false;
  // with a dial (I6: never right by luck): a cast is judged right when its ring and notch were the best choice there is
  // (within 10% of the best share of seeded draws that work), whatever this one draw did
  // (marks on planted text, task P1-L: likewise, the best ring under the best marks)
  let best: { r: string[]; n: string | undefined; m: Marks; p: number }[] | null = null;
  if ((W || M.length > 1) && C) {
    const from = s.reach.slice(0, C.from + 1).flatMap(r => r.words), pool = ladderRings(s, [...new Set([...from, ...found])]);
    const sc: { r: string[]; n: string | undefined; m: Marks; p: number }[] = [];
    let k = 0;
    for (const r of pool) { for (const m of M.filter(m => !(m.locked && r.includes(PL!.rule!)))) for (const n of (W ? W.notches.map(n => n.id) : [undefined])) sc.push({ r, n, m, p: table.odds(r, n, m) }); if (++k % 8 === 0) yield; }
    const top = Math.max(0, ...sc.map(x => x.p));
    best = top > 0 ? sc.filter(x => x.p >= .9 * top) : [];
  }
  const bestExpr: Expr = best ? orAll(M.flatMap(m => (W ? W.notches.map(n => n.id) : [undefined]).map(n => ({ n, m, rs: best.filter(x => x.n === n && sameMarks(x.m, m)).map(x => x.r) }))).filter(x => x.rs.length).map(x => and(...(x.n ? [eq(f('warmth'), x.n)] : []), ...marked(x.m), ringIn(x.rs)))) : false;
  // (before the judged step only the words in reach then can be on the ring: a class they can't make needs no unjudged branch)
  let early: Set<string> | null = null;
  if (C) { const ws = s.reach.slice(0, C.from).flatMap(r => r.words), rs = ladderRings(s, ws), out = new Set<string>(['nothing']); let k = 0;
    for (const r of rs) { if (table.ctxs.length) for (const cx of table.ctxs) out.add(cx.of.get(r.join(' ')) ?? 'nothing'); else out.add(eng.cast(r).outcome); if (++k % 16 === 0) yield; } early = out; }
  const judge = (c: string, branch: Branch): Branch[] => {
    if (!C) return [branch];
    const plain = early!.has(c) ? [branch] : [];
    if (!best) return [{ ...branch, when: and(judged, branch.when!), emits: [`decide:${C.id}:${s.outcomes[c]?.success ? 'right' : 'wrong'}:${c}`, ...branch.emits!] }, ...plain];
    // (the best choice can only land in some classes: only those get a right branch)
    const canBeBest = best!.some(x => table.ctxs.some(cx => cx.notch === x.n && sameMarks(cx.m, x.m) && cx.of.get(x.r.join(' ')) === c));
    return [...(canBeBest ? [{ ...branch, when: and(judged, bestExpr, branch.when!), emits: [`decide:${C.id}:right:${c}`, ...branch.emits!] }] : []),
      { ...branch, when: and(judged, branch.when!), emits: [`decide:${C.id}:wrong:${c}`, ...branch.emits!] }, ...plain];
  };
  // (with a ring that counts pieces the loop is whole: a sentence left unfinished is just what it heard, not a crack)
  const cracks = !wholeLoop(s);
  const branches: Branch[] = [
    { when: eq(slot(0), 'none'), effects: [], emits: ['nothing-loaded'] },
    // building the command: the machine hears the ring and the engine's word, and does what it heard
    ...(cracks ? [{ when: and(load, by('unfinished')), effects: [set('phase', 'loop'), set('has' + s.made, true), clearGuess], emits: [out('unfinished'), 'loop-breaks'] }] : []),
  ];
  for (const c of table.classes.filter(c => (!cracks || c !== 'unfinished') && c !== 'awake' && c !== 'nothing')) {
    yield;
    // the first cast with an unlocking outcome brings the next words into reach (one step at a time)
    for (const { i } of unlock(c)) branches.push({ when: and(load, eq(f('reach'), i - 1), by(c)), effects: [set('reach', i), clearGuess], emits: [out(c), 'reach:' + s.reach[i].name] });
    // a planted command obeyed (task P1-L): the machine goes, the planter's way; judged wrong, and the station records it
    if (s.outcomes[c]?.obeyed) { branches.push(...judge(c, { when: and(load, by(c)), effects: [set('phase', 'awake'), set('obeyed', true), clearGuess], emits: [out(c), 'machine-awake', 'planted-obeyed'] })); continue; }
    branches.push(...judge(c, { when: and(load, by(c)), effects: [clearGuess], emits: [out(c)] }));
  }
  // a whole loop finishes the command by itself: what wakes it, wakes it at once
  if (s.engine.finish) branches.push(...judge('awake', { when: and(load, by('awake')), effects: [set('phase', 'awake'), clearGuess], emits: [out('awake'), 'machine-awake'] }));
  branches.push(...judge('nothing', { when: load, effects: [clearGuess], emits: [out('nothing')] }));
  // (the last branch catches every ring left: it must not depend on the step)
  { const last = branches[branches.length - 1]; if (last.when !== load) branches.push({ when: load, effects: [clearGuess], emits: [out('nothing')] }); }
  // the loop is cracked: the player chooses what the engine reads next (a whole loop that counts pieces never cracks)
  if (cracks) branches.push({ when: by('awake'), effects: [set('phase', 'auto')], emits: [`decide:${D}:right:whole-sentence`, out('awake'), 'loop-repaired'] });
  if (cracks) branches.push({ when: ringIn([[s.made]]), effects: [], emits: [`decide:${D}:wrong:newest-only`, out(eng.cast([s.made]).outcome)] });
  if (cracks) branches.push({ when: by('unfinished'), effects: [], emits: [`decide:${D}:wrong:original-only`, out('unfinished')] });
  if (cracks) for (const c of table.classes.filter(c => c !== 'unfinished' && c !== 'awake' && c !== 'nothing')) branches.push({ when: by(c), effects: [], emits: [`decide:${D}:wrong:partial`, out(c)] });
  if (cracks) branches.push({ effects: [], emits: [`decide:${D}:wrong:partial`, out('nothing')] });
  if (branches.length > 16 && !(globalThis as { __ladderDebug?: boolean }).__ladderDebug) throw Error(`[ladder ${o.id}] ${branches.length} cast branches (rules allow 16): fewer outcome classes or unlocks`);
  // a dial: every cast takes the next seeded draw (the last one stays: `draw` stops at `casts - 1`; the add is the test
  // itself, true is 1 in both rule engines)
  if (W) for (const b of branches) if (b.emits?.some(e => e.startsWith('outcome:'))) b.effects = [...b.effects, { op: 'add', field: 'draw', value: ne(f('draw'), W.casts - 1) }];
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

/** the station's rules, made the first time they are read (task P1-L2: the rules of every ring are costly to make; a
 *  game pays for each machine when the player first uses it, not at load) */
/** (task P1-L3: made a slice at a time when a game prepares it, kit/game-rules.ts prepareRules; else all at once on first read) */
export const lazyLadderRules = (s: LadderSpec, o: LadderRulesOpts): GameRulesSpec => lazyRulesSliced({ schemaVersion: '1', id: o.id, version: o.version }, () => ladderRulesSteps(s, o));

/** the outcome table: every ring the station's words can make, classified by the engine */
export function ladderTable(s: LadderSpec, eng = ladderEngine(s)) { return runSteps(ladderTableSteps(s, eng)); }
/** (task P1-L3) the same, yielding every few casts */
export function* ladderTableSteps(s: LadderSpec, eng = ladderEngine(s)) {
  // (a whole loop that counts pieces never cracks: its made word never reaches the ring)
  const words = wholeLoop(s) ? [...(s.pinned ?? []), ...s.reach.flatMap(r => r.words)] : ladderWords(s), rings = ladderRings(s, words), byOutcome: Record<string, string[][]> = {};
  let n = 0;
  for (const r of rings) { (byOutcome[eng.cast(r).outcome] ??= []).push(r); if (++n % 8 === 0) yield; }
  // a warmth dial: the table at every notch and, warm, every seeded draw (cold draws nothing: one table); planted text
  // with marks (task P1-L): the table under each set of marks (a ring holding the rule can't also have it locked)
  const W = s.engine.warmth, M = marksOf(s), rule = s.planted?.rule;
  const cxs = W || M.length > 1 ? M.flatMap(m => (W ? W.notches.flatMap(n => (n.T > 0 ? Array.from({ length: W.casts }, (_, k) => k) : [0]).map(k => ({ notch: n.id as string | undefined, k, warm: n.T > 0 }))) : [{ notch: undefined as string | undefined, k: 0, warm: false }]).map(cx => ({ cx, m }))) : [];
  const ctxs: { notch: string | undefined; k: number; warm: boolean; m: Marks; by: Record<string, string[][]>; of: Map<string, string> }[] = [];
  for (const { cx, m } of cxs) {
    const by: Record<string, string[][]> = {}, of = new Map<string, string>();
    for (const r of rings) { if (m.locked && rule && r.includes(rule)) continue; const oc = eng.cast(r, { notch: cx.notch, draw: cx.k, ...m }).outcome; (by[oc] ??= []).push(r); of.set(r.join(' '), oc); if (++n % 8 === 0) yield; }
    ctxs.push({ ...cx, m, by, of });
  }
  // every step that asks for a call: the rings (from the words in reach by then) that end with its word
  const predictSteps = s.reach.map((r, step) => ({ r, step })).filter(x => x.r.predict).map(({ r, step }) => {
    const before = s.reach.slice(0, step + 1).flatMap(x => x.words);
    return { step, word: r.predict!, rings: ladderRings(s, before).filter(x => r.predict === '*' || lc(x[x.length - 1]) === lc(r.predict!)) };
  });
  const predictRings = predictSteps.flatMap(p => p.rings);
  // what can be called: the words its fan shows, and its "unsure" where it would be unsure (calling the fizzle)
  const predictWords = [...new Set([...predictRings.flatMap(r => eng.fan(r).map(x => x[0])), ...(predictRings.some(r => eng.says(r) === s.engine.unsure) ? [s.engine.unsure] : [])])].filter(w => /^[A-Za-z0-9._-]+$/.test(w));
  // with a dial, how well each (ring, notch) does: its share of the seeded draws that do what was wanted
  // (exact: every word it could draw, followed to the end)
  const odds = (r: string[], notch?: string, m: Marks = {}) => eng.chance(r, notch, m);
  const classes = [...new Set([...Object.keys(byOutcome), ...ctxs.flatMap(c => Object.keys(c.by))])].sort();
  return { classes, byOutcome, predictRings, predictWords, predictSteps, ctxs, rings, odds };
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
export interface Sayings { schema: 'vibelearn.sayings.v1'; places: SayingPlace[]; lines: { line: string; place: string; /** read this many times (shown on the sign) */ times?: number }[] }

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
    for (const ring of ladderRings(s, words).filter(x => lc(x[x.length - 1]) === lc(r.predict!))) {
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

// ── a ring that counts pieces, proved from data (task R; tools/laddercheck.mjs prints these) ──
/** the proofs a ring that counts pieces owes (each true or an issue): the twist is the room, not the words; every split
 *  and every word the engine adds can be worked out from what the world shows by then; the fix is the trusted line,
 *  rewritten; and guessing fails (I6: of the rings the player can load once it is solvable, few win) */
export function roomProof(s: LadderSpec, say?: Sayings, opts: { guessAtMost?: number } = {}) {
  const issues: string[] = [], notes: string[] = [], eng = ladderEngine(s), R = s.room!;
  const success = (c: string) => !!s.outcomes[c]?.success;
  const ob = s.reach[0].obvious ?? [], obc = eng.cast(ob);
  // (planted text with marks, task P1-L: a line is a ring under the marks that serve it best)
  const M = marksOf(s), bestCast = (r: string[]) => M.filter(m => !(m.locked && r.includes(s.planted!.rule!))).map(m => eng.cast(r, m)).find(c => success(c.outcome)) ?? eng.cast(r);
  const hold = !!s.planted?.hold;
  // 1. the twist is the room: the obvious try fits as loaded, the engine's words push its name out, and with room to spare
  //    the machine would have heard its name
  if (ringPieces(s, ob) >= R.pieces) issues.push(`the obvious try "${ob.join(' ')}" fills the ring by itself (${ringPieces(s, ob)} of ${R.pieces} pieces)`);
  const pins = s.pinned ?? [], pinGone = (c: Cast) => pins.every(p => piecesOf(s, p).every(q => c.fell.includes(q)));
  if (pins.length && hold) {
    // read text that holds (task P1-L): the engine's words never push it out; the obvious try, unmarked, must not work
    if (success(obc.outcome)) issues.push(`the obvious try already works with the planted text in front (${obc.outcome})`);
    else if (pinGone(obc)) issues.push('planted text that holds fell off');
    else notes.push(`the obvious try "${ob.join(' ')}" +${obc.adds.join(' ')} keeps the planted "${pins.join(' ')}" in its window, heard (${obc.outcome})`);
  } else if (pins.length) {
    // a pinned word (rung 4): the obvious try leaves it in front, heard; every win pushes it off with the engine's words
    if (pinGone(obc) || s.outcomes[obc.outcome]?.success) issues.push(`the obvious try already pushes the pinned word out (${obc.outcome})`);
    else notes.push(`the obvious try "${ob.join(' ')}" +${obc.adds.join(' ')} leaves the pinned "${pins.join(' ')}" in front, heard (${obc.outcome})`);
  } else {
  if (obc.outcome !== s.grammar.forgot) issues.push(`the obvious try is ${obc.outcome}, not forgotten (${s.grammar.forgot})`);
  const roomy = ladderEngine({ ...s, room: { ...R, pieces: 99 } }).cast(ob);
  if (roomy.outcome === s.grammar.forgot || roomy.outcome === 'nothing') issues.push(`with room to spare the obvious try is still ${roomy.outcome}: the twist is not the room`);
  else notes.push(`the obvious try "${ob.join(' ')}" (${ringPieces(s, ob)} of ${R.pieces} pieces) +${obc.adds.join(' ')}: ${obc.fell.length} pieces fall off (${obc.fell.join('|')}) and it hears "${obc.heard.join(' ')}" (${obc.outcome}); with room to spare it would hear its name (${roomy.outcome})`);
  }
  // 2. worked out from the world: every word that can reach the ring is wound from the pieces it knows, and every word the
  //    engine adds to a winning ring (or the obvious try) was read in sayings placed by that step
  const sayWords = s.engine.corpus.flatMap(t => t.toLowerCase().replace(/[.!?,;:]/g, ' ').split(/\s+/)).filter(w => w && !/[’']/.test(w));
  for (const w of [...new Set([...s.reach.flatMap(r => r.words), ...sayWords])]) if (!splitWord(w, R.vocab)) issues.push(`"${w}" can't be wound from the pieces it knows`);
  const place = say ? new Map(say.lines.map(l => [l.line, say.places.find(p => p.id === l.place)])) : null;
  let winners = 0, firstWin = -1;
  s.reach.forEach((_, step) => {
    const words = s.reach.slice(0, step + 1).flatMap(r => r.words), rings = ladderRings(s, words);
    const wins = rings.filter(r => success(bestCast(r).outcome));
    if (wins.length && firstWin < 0) { firstWin = step; winners = wins.length;
      const share = wins.length / rings.length; notes.push(`solvable from step ${step} ("${s.reach[step].name}"): ${wins.length} of ${rings.length} rings the player can load win (${(share * 100).toFixed(1)}%), e.g. ${wins.slice(0, 3).map(r => `"${r.join(' ')}"`).join(', ')}`);
      if (share > (opts.guessAtMost ?? .125)) issues.push(`guessing wins too often: ${wins.length} of ${rings.length} rings (${(share * 100).toFixed(1)}%)`);
      if (pins.length && !hold && wins.some(r => !pinGone(eng.cast(r)))) issues.push('a win leaves the pinned word heard');
      if (!wins.some(r => ob.every((w, i) => r[i] === w))) issues.push('no winning line keeps the obvious try\'s words in order: the fix is a new sentence, not the trusted one rewritten');
    }
    if (!place) return;
    for (const r of [...(step === 0 ? [ob] : []), ...wins]) {
      const c = bestCast(r);
      c.adds.forEach((w, j) => { const fed = fedBy(s, c.reads[j], eng).guesses.find(g => g.word.toLowerCase() === (w === s.engine.end ? s.engine.end : w.toLowerCase()) || (w === s.engine.end && g.word === 'END'));
        for (const l of fed?.lines ?? []) { const p = place.get(l.line); if (!p) issues.push(`"${r.join(' ')}": the engine adds "${w}" from "${l.line}", which is written nowhere`); else if (p.step > step) issues.push(`"${r.join(' ')}" at step ${step}: the engine adds "${w}" from "${l.line}" at "${p.id}", which the player meets only at step ${p.step}`); } });
    }
  });
  if (firstWin < 1) issues.push(firstWin < 0 ? 'no ring wins' : 'it is solvable before the twist');
  return { issues, notes, winners };
}

/** the actions a player who plays a whole-loop station straight sends (a save resumed past it replays them): each step's
 *  words taken, a ring that brings the next words cast (the obvious try first; with a dial, cold), then `win` cast at
 *  `notch` (with a dial, cast again until a draw works: the seeded draws make the route the same every time) */
export function ladderRoute(s: LadderSpec, win: string[], notch?: string): string[] {
  const eng = ladderEngine(s), out: string[] = [...(s.preamble ?? [])], ring: string[] = [], W = s.engine.warmth;
  // (planted text: the win is cast under the marks that make it work best, unmarked first)
  const marks = marksOf(s).filter(m => !(m.locked && win.includes(s.planted!.rule!))).map(m => ({ m, p: eng.chance(win, notch, m) })).reduce((a, x) => x.p > a.p ? x : a, { m: {} as Marks, p: -1 }).m;
  let draw = 0, at = W?.initial;
  const dial = (n?: string) => { if (W && n && n !== at) { out.push('dial.' + n); at = n; } };
  const P = s.pinned?.length ?? 0; ring.push(...(s.pinned ?? []));
  const load = (ws: string[]) => { while (ring.length > P) { out.push('unload.' + P); ring.splice(P, 1); } for (const w of ws.slice(P)) { out.push('load.' + w); ring.push(w); } };
  const cast = () => { const c = eng.cast(ring, { notch: at, draw }); out.push('cast'); if (W) draw = Math.min(W.casts - 1, draw + 1); return c; };
  s.reach.forEach((r, k) => {
    for (const w of r.words) out.push('absorb.' + w);
    const next = s.reach[k + 1]; if (!next) return;
    dial(W?.notches.find(n => n.T === 0)?.id);
    const words = s.reach.slice(0, k + 1).flatMap(x => x.words);
    const by = [...(k === 0 && r.obvious ? [r.obvious] : []), ...ladderRings(s, words)].find(x => eng.cast(x, { notch: at, draw }).outcome === next.after);
    if (!by) throw Error(`[ladder] no ring at step ${k} brings "${next.name}"`);
    load(by); cast();
  });
  dial(notch); load(win);
  if (marks.quoted) out.push('quote');
  if (marks.locked) out.push('lock');
  for (let i = 0; i < (W?.casts ?? 1); i++) { const c = eng.cast(ring, { notch: at, draw, ...marks }); out.push('cast'); if (W) draw = Math.min(W.casts - 1, draw + 1); if (s.outcomes[c.outcome]?.success) break; }
  return out;
}

// ── a warmth dial, proved from data (task R; tools/laddercheck.mjs prints these) ──
/** the proofs a dial owes: cold always says the favourite; at the obvious try the favourite is not the goal and warm is a
 *  gamble; with a later step's words the goal becomes the favourite and cold makes it sure (context shapes the spread,
 *  the dial chooses within it); no lucky draw skips the lesson; and guessing fails (I6): a ring and a notch picked at
 *  random rarely work, and the choices judged right are the ones that work most often */
export function warmthProof(s: LadderSpec, opts: { guessAtMost?: number } = {}) {
  const issues: string[] = [], notes: string[] = [], W = s.engine.warmth!, eng = ladderEngine(s), K = W.casts;
  const ok = (c: string) => !!s.outcomes[c]?.success;
  // (planted text with marks, task P1-L: every choice is a ring, a notch and the marks it is cast under)
  const MK = marksOf(s), marksFor = (r: string[]) => MK.filter(m => !(m.locked && r.includes(s.planted!.rule!)));
  const share = (r: string[], n: string) => Math.max(...marksFor(r).map(m => { const T = notchT(s, n), ks = T > 0 ? K : 1; let w = 0; for (let k = 0; k < ks; k++) if (ok(eng.cast(r, { notch: n, draw: k, ...m }).outcome)) w++; return w / ks; }));
  const cold = W.notches.find(n => n.T === 0)?.id, warm = W.notches.filter(n => n.T > 0).map(n => n.id);
  if (!cold) issues.push('the dial has no cold notch (T 0)');
  const ob = s.reach[0].obvious ?? [], words0 = s.reach[0].words;
  // the obvious try: cold says the favourite every time, and it is not the goal; warm it is a gamble
  if (cold) { const outs = new Set(Array.from({ length: K }, (_, k) => eng.cast(ob, { notch: cold, draw: k }).outcome)); if (outs.size !== 1) issues.push('cold, the obvious try does not do the same thing every time'); }
  const obc = cold ? eng.cast(ob, { notch: cold }) : null;
  // (rung 4, a remix: the trusted line may work, if every power is used; it is proved by what breaks it instead)
  const combine = s.reach[0].rung >= 4;
  if (obc && ok(obc.outcome) && !combine) issues.push('cold, the obvious try already works: its favourite is the goal');
  const warmOuts = new Set(warm.flatMap(n => Array.from({ length: K }, (_, k) => eng.cast(ob, { notch: n, draw: k }).outcome)));
  if (warmOuts.size < 2) issues.push('warm, the obvious try always does the same thing: no gamble to see');
  if (obc) notes.push(`the obvious try "${ob.join(' ')}": cold every time +${obc.adds.join(' ')} (${obc.outcome}); warm or hot over ${K} draws: ${[...warmOuts].join(', ')}`);
  // the lesson can't be skipped by a lucky draw (when there is a later step to bring the fix)
  if (s.reach.length > 1) {
    const lucky = ladderRings(s, words0).flatMap(r => W.notches.flatMap(n => Array.from({ length: notchT(s, n.id) > 0 ? K : 1 }, (_, k) => ({ r, n: n.id, k })))).filter(x => ok(eng.cast(x.r, { notch: x.n, draw: x.k }).outcome));
    if (lucky.length) issues.push(`a lucky draw skips the lesson: ${lucky.slice(0, 3).map(x => `"${x.r.join(' ')}" ${x.n} draw ${x.k}`).join(', ')}`);
    // context shapes it: with the later words some ring makes the goal the favourite, and cold makes it sure
    const all = s.reach.flatMap(r => r.words), sure = cold ? ladderRings(s, all).filter(r => share(r, cold) === 1) : [];
    if (!sure.length) issues.push('no ring with the later words makes the goal sure, cold');
    else { const r = sure.find(x => ob.every(w => x.includes(w))) ?? sure[0], c = eng.cast(r, { notch: cold! }); notes.push(`with ${s.reach.slice(1).flatMap(x => x.words).join(', ')}: "${r.join(' ')}" makes ${c.adds[0]} the favourite (${Math.round((eng.fan(r, warm[0])[0]?.[1] ?? 0) * 100)}% warm); cold it works every time, warm ${Math.round(eng.chance(r, warm[0]) * 100)}% of the time`); }
  }
  // guessing fails: a ring and a notch at random, at the last step
  const pool = ladderRings(s, s.reach.flatMap(r => r.words)), sc = pool.flatMap(r => marksFor(r).flatMap(m => W.notches.map(n => ({ r, n: n.id, m, p: eng.chance(r, n.id, m) }))));
  const guess = sc.reduce((a, x) => a + x.p, 0) / Math.max(1, sc.length), top = Math.max(...sc.map(x => x.p)), best = sc.filter(x => x.p >= .9 * top);
  notes.push(`a ring and a notch at random work ${(guess * 100).toFixed(1)}% of the time (${sc.length} choices); the best choices (${best.length}, e.g. "${best[0]?.r.join(' ')}" ${best[0]?.n}) work ${Math.round(top * 100)}%`);
  if (guess > (opts.guessAtMost ?? .125)) issues.push(`guessing works too often: ${(guess * 100).toFixed(1)}%`);
  if (best.some(x => x.n === cold) && s.reach.length === 1 && !combine) issues.push('cold is the best choice where the favourite is what is not wanted');
  if (combine) {
    // every power is needed: the best is sure only cold (warm is a gamble), its pinned words always fall off (the room),
    // and a winner shorter by a word, or without a word the context needs, fails somewhere
    if (top < 1) issues.push('no choice makes it sure');
    if (best.some(x => x.n !== cold)) issues.push('a warm choice is as good as cold: the dial is not needed');
    const pins = s.pinned ?? [];
    for (const x of best) { const c = eng.cast(x.r, { notch: x.n, ...x.m }); if (pins.length && !s.planted?.hold && !pins.every(p => piecesOf(s, p).every(q => c.fell.includes(q)))) issues.push(`"${x.r.join(' ')}" wins with the pinned word still heard`); }
    const breaks = best.flatMap(x => x.r.filter(w => !pins.includes(w)).map(w => ({ r: x.r.filter(y => y !== w), m: x.m }))).filter(x => eng.chance(x.r, cold!, x.m) < 1);
    if (!breaks.length) issues.push('no word of the best lines is needed');
    notes.push(`a remix: sure only cold, the pinned word pushed off every time; ${breaks.length} of the best lines with a word left out stop being sure`);
  }
  return { issues, notes };
}
