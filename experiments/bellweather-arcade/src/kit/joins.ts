// (task JN1) What a row of pieces makes when two of them are set side by side. A game lists the pairs worth a thing of their own (in
// order: turned round they are another pair); every other pair is joined in one of a few general ways, chosen by what the
// two pieces are, so no pair ever looks like its last piece alone.
//   readJoin(table, pieces)   what the row makes: a listed thing, a general way of joining, a piece alone, or nothing
//   layWay(way, first, last)  where the small ones go round the large one, and the threads between them, in metres
// Plain code: no screen, no scene. The pairs, the ways, the looks and the lines are a game's own data.
//
// How a row is read (at most three pieces on today's wheel, but any number is read):
//   1. a piece that only changes a thing (`mod`: many, big) steps out of the row, wherever it stood, and is handed back in
//      `mods`: it acts on whatever the others make.
//   2. the longest listed run of neighbours is made first; of two as long, the one nearer the front.
//   3. a thing left over is joined to that by a general way: the later of the two is always the body, the earlier is done to it.
//   4. a moment ('moment': something seen happening) that no listed pair used moves something. Set before the thing, the thing
//      does it. Set after it, everyone else does. Its properties go to the thing either way, so nothing is lost by the order.
// A word and a picture of the same thing read alike. Holding both is how a player sets a thing beside itself.

export type JoinProps = Record<string, number>;
export interface JoinPiece {
  word: string;
  /** 'moment' is read as a doing; every other kind as a thing */
  kind: string;
  /** what the thing is, as the game's own rules read it (needed by the general ways) */
  props?: JoinProps;
  /** it only changes other things */
  mod?: boolean;
  /** what a moment adds */
  adds?: { motion?: string; props?: JoinProps };
}
/** one thing a listed row does in the world. `now`: the game can already do it. Otherwise `verb` names the code it waits for */
export interface JoinAct { verb: string; now?: boolean; /** numbers and names the verb reads */ with?: Record<string, number | string> }
export interface Join<L = unknown> {
  /** the pieces, in order */
  row: string[];
  /** the order does not matter (a moment and a thing) */
  either?: boolean;
  /** its own word, and what a player would call it */
  makes: string; called: string;
  /** what is seen; what happens */
  sees: string; does: string;
  look: L;
  /** the model that takes the look's place once it is made */
  model?: L;
  /** how it behaves as a body, its properties and its facts (count, long, tiny, big) */
  kind: string; props: JoinProps; facts?: JoinProps;
  /** only counted when somebody asks what it can do, never for how it moves: what it has once its deed is done (an egg's birds fly, the egg does not) */
  after?: { props?: JoinProps; facts?: JoinProps };
  acts: JoinAct[];
  /** flat: it is turned to face whoever looks */
  faces?: boolean;
  /** how it answers a place its own way, by the place's name. No `line`: the place's own for that way; '': nothing is said */
  at?: Record<string, { how: string; line?: string }>;
  /** a line, only where silence is not better */
  line?: { speaker: string; text: string; direction: string };
  /** pieces nobody can hold yet: where each would be met */
  later?: Record<string, string>;
}
/** a general way of joining: the first rule whose `first` and `last` are met. A value is a least amount; `not` holds amounts it must stay under */
export interface JoinWay {
  id: string;
  same?: boolean; /** only for these words, on that side (a word no property tells apart) */ firstIs?: string[]; lastIs?: string[]; first?: JoinProps; last?: JoinProps; notFirst?: JoinProps; notLast?: JoinProps;
  /** what is seen and what it does, with {a} the earlier piece and {b} the later */
  sees: string; does: string;
  /** where the earlier piece goes: how many, how large against the body, and where */
  lay: { n: number; size: number; at: 'over' | 'behind' | 'within' | 'under' | 'round' | 'above' | 'on' | 'instead'; /** how much of the body shows through */ clear?: number; /** the body is lifted this far (m) */ lift?: number; threads?: boolean };
  /** what the joining itself brings */
  adds?: JoinProps;
}
export interface JoinTable<L = unknown> {
  joins: Join<L>[]; ways: JoinWay[];
  /** what the earlier piece gives the later one: properties of at least `min`, at `share` of their amount, never these */
  lend: { min: number; share: number; never: string[] };
  /** a moment's word: what the thing does (set before it) and what everyone else does (set after it) */
  doings: Record<string, { it: string; others: string; /** the verb that does it to everyone else */ verb: string }>;
}
export interface JoinedDoing { word: string; who: 'it' | 'others'; does: string; motion?: string }
export interface JoinRead<L = unknown> {
  how: 'listed' | 'way' | 'alone' | 'none';
  /** the listed thing (it may also be the earlier or later side of a general way in `ways`) */
  join: Join<L> | null;
  /** general joinings, innermost first */
  ways: { way: JoinWay; first: string; last: string }[];
  /** the word of the thing the row makes, or of its body; what to call it */
  word: string | null; called: string;
  kind: string | null;
  props: JoinProps; facts: JoinProps;
  /** (a listed thing's `after`) */
  after: { props: JoinProps; facts: JoinProps };
  /** what the row's pieces have between them, read one by one as if nothing had been joined (the last whole, the others at the lending
   *  share). A joined thing is still made of these, so whatever they would have answered it answers too; it never moves by them */
  pool: JoinProps;
  mods: string[]; doings: JoinedDoing[];
}

const atLeast = (p: JoinProps, w?: JoinProps) => !w || Object.entries(w).every(([k, x]) => (p[k] ?? 0) >= x);
const under = (p: JoinProps, w?: JoinProps) => !w || Object.entries(w).every(([k, x]) => (p[k] ?? 0) < x);
const raise = (to: JoinProps, from: JoinProps) => { for (const [k, x] of Object.entries(from)) to[k] = Math.max(to[k] ?? 0, x); return to; };
const said = (s: string, a: string, b: string) => s.split('{a}').join(a).split('{b}').join(b).replace(/\b([Aa]) (?=[aeiou])/g, '$1n ');

/** the general way two pieces join, by what they are */
export function wayOf<L>(t: JoinTable<L>, first: { word: string; props: JoinProps }, last: { word: string; props: JoinProps }): JoinWay {
  const w = t.ways.find(x => (!x.same || first.word === last.word) && (!x.firstIs || x.firstIs.includes(first.word)) && (!x.lastIs || x.lastIs.includes(last.word)) && atLeast(first.props, x.first) && atLeast(last.props, x.last) && under(first.props, x.notFirst) && under(last.props, x.notLast));
  return w ?? t.ways[t.ways.length - 1];
}

/** the listed row that these words spell, if there is one */
function listed<L>(t: JoinTable<L>, words: string[]) {
  const is = (r: string[]) => r.length === words.length && r.every((w, i) => w === words[i]);
  return t.joins.find(j => is(j.row) || (j.either && is([...j.row].reverse()))) ?? null;
}

export function readJoin<L>(t: JoinTable<L>, pieces: JoinPiece[]): JoinRead<L> {
  const mods = pieces.filter(p => p.mod).map(p => p.word), rest = pieces.filter(p => !p.mod);
  const out: JoinRead<L> = { how: 'none', join: null, ways: [], word: null, called: '', kind: null, props: {}, facts: {}, after: { props: {}, facts: {} }, pool: {}, mods, doings: [] };
  // the longest listed run
  let at = -1, len = 0;
  for (let n = rest.length; n > 1 && at < 0; n--) for (let i = 0; i + n <= rest.length; i++) { const j = listed(t, rest.slice(i, i + n).map(p => p.word)); if (j) { out.join = j; at = i; len = n; break; } }
  type Side = { word: string; called: string; props: JoinProps; place: number; join?: Join<L> };
  const sides: Side[] = [];
  rest.forEach((p, i) => {
    if (out.join && i === at) { sides.push({ word: out.join.makes, called: out.join.called, props: { ...out.join.props }, place: i, join: out.join }); return; }
    if ((out.join && i > at && i < at + len) || p.kind === 'moment') return;
    sides.push({ word: p.word, called: p.word, props: { ...(p.props ?? {}) }, place: i });
  });
  if (sides.length) {
    // the last is the body; each earlier one is done to it, the nearest first
    const body = sides[sides.length - 1], props = { ...body.props };
    out.word = body.word; out.called = body.called; out.kind = body.join?.kind ?? null; out.facts = { ...(body.join?.facts ?? {}) };
    for (const s of sides.slice(0, -1).reverse()) {
      const way = wayOf(t, s, { word: body.word, props });
      out.ways.push({ way, first: s.word, last: body.word });
      for (const [k, x] of Object.entries(s.props)) if (x >= t.lend.min && !t.lend.never.includes(k)) props[k] = Math.max(props[k] ?? 0, x * t.lend.share);
      raise(props, way.adds ?? {});
      out.called = `${s.called} ${out.called}`;
    }
    if (body.join?.after) out.after = { props: { ...(body.join.after.props ?? {}) }, facts: { ...(body.join.after.facts ?? {}) } };
    out.props = props; out.how = out.join ? 'listed' : out.ways.length ? 'way' : 'alone';
  }
  { const own = rest.filter(p => p.kind !== 'moment'), lend = (p: JoinProps, share: number) => { for (const [k, x] of Object.entries(p)) if (!t.lend.never.includes(k) && (share === 1 || x >= t.lend.min)) out.pool[k] = Math.max(out.pool[k] ?? 0, x * share); };
    own.forEach((p, i) => lend(p.props ?? {}, i === own.length - 1 ? 1 : t.lend.share)); for (const p of rest) lend(p.kind === 'moment' ? p.adds?.props ?? {} : {}, 1); }
  const lastThing = sides.length ? sides[sides.length - 1].place : -1;
  rest.forEach((p, i) => {
    if (p.kind !== 'moment') return;
    raise(out.props, p.adds?.props ?? {});
    if (out.join && i >= at && i < at + len) return;   // (the listed thing is what this moment became)
    const d = t.doings[p.word], who = i < lastThing || !sides.length ? 'it' : 'others';
    out.doings.push({ word: p.word, who, does: d ? d[who] : '', motion: p.adds?.motion });
  });
  return out;
}

/** what a place is told when it asks about the thing: what it is, and (`done`) what its deed has left it with and what its pieces would have answered */
export function asked(J: JoinRead, facts: JoinProps = {}, done = true): JoinProps { const p = { ...J.props }; if (done) { raise(p, J.after.props); raise(p, J.pool); raise(p, J.after.facts); } return raise(p, facts); }

/** what a player sees and what it does, in words, for a table or a check */
export function tellWay(way: JoinWay, a: string, b: string) { return { sees: said(way.sees, a, b), does: said(way.does, a, b) }; }

export interface WayLaid {
  /** each small one: its middle, its size against its own full size */
  small: { at: [number, number, number]; size: number; turn: number }[];
  /** the body: lifted so far (m), and how much shows through it; null: the small ones stand in its place */
  body: { lift: number; clear: number } | null;
  threads: [[number, number, number], [number, number, number]][];
}
/** where everything goes. `first`, `last`: half the breadth and the height each has alone (m), its foot at 0. `skin`: points on
 *  the body's own surface, if the caller has them (else a rounded shape of its size stands in) */
export function layWay(way: JoinWay, first: { r: number; h: number }, last: { r: number; h: number }, skin?: [number, number, number][]): WayLaid {
  const L = way.lay, lift = L.lift ?? 0, own = Math.max(first.r * 2, first.h, .01), body = Math.max(last.r * 2, last.h, .01), size = body * L.size / own, half = own * size / 2;
  const small: WayLaid['small'] = [], threads: WayLaid['threads'] = [], G = Math.PI * (3 - Math.sqrt(5));
  const put = (x: number, y: number, z: number, turn = 0, s = size) => small.push({ at: [x, y, z], size: s, turn });
  /** the i-th of n points spread evenly over the body, from `from` (0 foot, 1 top) up */
  const spread = (i: number, n: number, from: number): [number, number, number] => {
    if (skin?.length) { const up = skin.filter(p => p[1] >= last.h * from), of = up.length ? up : skin; return of[Math.floor((i + .5) / n * of.length) % of.length]; }
    const v = from * 2 - 1, y = v + (1 - v) * (i + .5) / n, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * G; return [Math.cos(a) * q * last.r, (y * .5 + .5) * last.h, Math.sin(a) * q * last.r]; };
  for (let i = 0; i < L.n; i++) {
    const a = i / L.n * Math.PI * 2 + .5;
    if (L.at === 'over') { const p = spread(i, L.n, .4); put(p[0], p[1] + lift, p[2], a); }
    else if (L.at === 'instead') { const p = spread(i, L.n, 0); put(p[0], p[1] + lift, p[2], a); }
    else if (L.at === 'within') put(0, last.h * .5 + lift, 0, 0, size * Math.pow(.5, i));
    else if (L.at === 'on') put(0, last.h + half * .8 + lift, 0);
    else if (L.at === 'behind') { const u = (i + 1) / L.n; put(-last.r - u * body * 1.5, last.h * .5 + lift - u * u * body * .45 + Math.sin(i * 1.9) * half * .5, Math.sin(i * 2.6) * half * .7, a, size * (1.15 - u * .5)); }
    else if (L.at === 'under') { put(0, lift - first.h * size / 2 - (L.threads ? .35 : .04), 0); if (L.threads) threads.push([[0, lift + last.h * .25, 0], [0, lift - .35, 0]]); }
    else if (L.at === 'round') { const x = Math.cos(a) * last.r * 1.02, z = Math.sin(a) * last.r * 1.02, y = last.h * .55 + lift; put(x, y - half - .1, z, a); if (L.threads) threads.push([[x * .9, y + .06, z * .9], [x, y - .1, z]]); }
    else { const w = Math.max(last.r * .8, half * 1.3), x = Math.cos(a) * w, z = Math.sin(a) * w * .6, y = last.h + lift + .55 + half + (i % 2) * half * .7; put(x, y, z, a); if (L.threads) threads.push([[0, last.h * .92 + lift, 0], [x, y - half * .6, z]]); }
  }
  return { small, body: L.at === 'instead' ? null : { lift, clear: L.clear ?? 0 }, threads };
}
