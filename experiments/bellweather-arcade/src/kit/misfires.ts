// The Misfires journal (task J2; audit P6/I4, planned 3 Oct): every kind of wrong outcome a game's machines can
// produce is a card, collected the first time it happens. The front is the funny outcome; the back is the real thing
// it stands for, at adult depth (one or two true sentences), so the depth is there for whoever turns the card over.
// It is a collection, not a grade: it never gates anything, is not learning evidence, and is kept in this browser
// across runs (a new run does not take a card back). What happened at each stop this run is counted too (`seenAt`),
// for goals like "find 3 misfires here" (kit/run-goals.ts).
// Cards are found two ways, both data:
//   - a station's rules emitted a matching event (kit/station.ts `stationActs`): `{ station, event }` (a pattern);
//   - the game named something that is not a station (a flight's detour): `{ signal }` (a pattern on the name the game
//     sends, e.g. "detour:blossom:naps"); a signal can carry `detail` words for the card's front ({word}, {isle}).
// Game-agnostic: the game gives the cards, its stops, and what finding one looks like (host).
import type { StationAct } from './station';

export type MisfireWhen = { station: string; event: string } | { signal: string };
export interface MisfireCard {
  id: string;
  /** the card's name, short */
  title: string;
  /** what happened, the funny outcome (may hold {word}-style blanks, filled from a signal's detail when found) */
  front: string;
  /** the real-model fact, one or two sentences */
  back: string;
  /** the stop it belongs to in the journal (for the "where to look" line of a card not found yet) */
  stop: string;
  when: MisfireWhen[];
  /** seconds after the event before it counts (so the callout comes as the outcome shows, not before) */
  delay?: number;
}
export interface MisfireStop { id: string; name: string; stations: string[]; signals?: string[] }
export interface MisfireSpec {
  schema: 'vibelearn.misfires.v1';
  cards: MisfireCard[];
  /** where cards are found: each station (and signal prefix) belongs to one stop, so a find counts as "here" */
  stops: MisfireStop[];
  text: { callout: string; journal: string; found: string; unknown: string; where: string; turn: string };
}
export interface MisfireFound { at: string; detail?: Record<string, string>; t: number }
export interface MisfireState { found: Record<string, MisfireFound> }
export interface MisfireHost {
  /** a card found for the first time (n of total, so far) */
  found(card: MisfireCard, front: string, n: number, total: number): void;
  /** any card's outcome happened at a station (or a stop, for a signal), new or not */
  seen?(card: MisfireCard, where: string): void;
  changed?(s: MisfireState): void;
}

const fill = (s: string, v: Record<string, string> = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

export function createMisfires(spec: MisfireSpec, host: MisfireHost, opts: { key?: string } = {}) {
  const read = (): MisfireState => { try { const s = JSON.parse((opts.key && localStorage.getItem(opts.key)) || 'null'); return s && typeof s.found === 'object' ? s : { found: {} }; } catch { return { found: {} }; } };
  const write = () => { if (!opts.key) return; try { localStorage.setItem(opts.key, JSON.stringify(state)); } catch { /* no storage */ } };
  let state = read();
  const seen = new Map<string, Set<string>>();   // this run: stop → card ids whose outcome happened there
  const timers: { at: number; fn: () => void }[] = []; let t = 0;
  const log: { t: number; card: string; stop: string; first: boolean }[] = [];
  const stopOf = (station: string | null, signal: string | null) => spec.stops.find(s => station ? s.stations.includes(station) : (s.signals ?? []).some(p => signal!.startsWith(p)))?.id ?? '?';
  // (counted under its stop, and under its station too: a goal can be about one machine)
  const hit = (card: MisfireCard, stop: string, detail?: Record<string, string>, station?: string) => {
    for (const k of station ? [stop, station] : [stop]) { let s = seen.get(k); if (!s) seen.set(k, s = new Set()); s.add(card.id); }
    const first = !state.found[card.id];
    log.push({ t: +t.toFixed(2), card: card.id, stop, first });
    if (first) { state.found[card.id] = { at: stop, detail, t: Date.now() }; write(); host.found(card, fill(card.front, detail), Object.keys(state.found).length, spec.cards.length); host.changed?.(state); }
    host.seen?.(card, station ?? stop);
  };
  const later = (card: MisfireCard, fn: () => void) => { const d = card.delay ?? 0; if (d <= 0) fn(); else timers.push({ at: t + d, fn }); };
  const res = new Map<string, RegExp>(); const re = (p: string) => { let r = res.get(p); if (!r) res.set(p, r = new RegExp(p)); return r; };
  const api = {
    spec,
    get state(): MisfireState { return { found: { ...state.found } }; },
    get count() { return Object.keys(state.found).length; },
    get total() { return spec.cards.length; },
    has: (id: string) => !!state.found[id],
    /** the card's front as found (its blanks filled), or null */
    front(id: string) { const c = spec.cards.find(x => x.id === id), f = state.found[id]; return c && f ? fill(c.front, f.detail) : null; },
    /** distinct cards whose outcome happened at this stop (or station) this run */
    seenAt: (stop: string) => seen.get(stop)?.size ?? 0,
    seenIds: (stop: string) => [...(seen.get(stop) ?? [])],
    /** for tests: every hit (first or not), in order */
    get log() { return log.slice(); },
    /** a station did something (subscribe to kit/station.ts `stationActs`) */
    observe(a: StationAct) {
      for (const card of spec.cards) for (const w of card.when) {
        if (!('station' in w) || w.station !== a.station) continue;
        if (a.events.some(e => re('^(?:' + w.event + ')$').test(e))) { const stop = stopOf(a.station, null); later(card, () => hit(card, stop, undefined, a.station)); break; }
      }
    },
    /** something that is not a station happened (e.g. "detour:blossom:naps"), with words for the card's front */
    signal(name: string, detail?: Record<string, string>) {
      for (const card of spec.cards) if (card.when.some(w => 'signal' in w && re('^(?:' + w.signal + ')$').test(name))) { const stop = stopOf(null, name); later(card, () => hit(card, stop, detail)); }
    },
    tick(dt: number) { t += dt; for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); } },
    /** a new run: what happened at each stop starts over (the journal keeps its cards) */
    newRun() { seen.clear(); timers.length = 0; },
    /** forget every card (tests, a reset) */
    clear() { state = { found: {} }; write(); seen.clear(); },
  };
  return api;
}
export type Misfires = ReturnType<typeof createMisfires>;

/** Checks a misfire spec from data: ids unique, every card has a way to be found, every station pattern matches
 *  something that station's rules can emit, every station and signal belongs to a stop, and the text is filled in.
 *  `rules`: the game's GameRulesSpecs by station id; `signals`: every signal name the game can send. */
export function misfireIssues(spec: MisfireSpec, rules: Record<string, { actions: Record<string, { emits?: string[]; branches?: { emits?: string[] }[] }> }>, signals: string[] = []) {
  const issues: string[] = [];
  if (spec.schema !== 'vibelearn.misfires.v1') issues.push(`unknown schema ${spec.schema}`);
  const ids = new Set<string>();
  const emits = (st: string) => { const r = rules[st]; return r ? Object.values(r.actions).flatMap(a => [...(a.emits ?? []), ...(a.branches ?? []).flatMap(b => b.emits ?? [])]) : null; };
  for (const c of spec.cards) {
    if (ids.has(c.id)) issues.push(`card ${c.id}: duplicate id`); ids.add(c.id);
    if (!c.when.length) issues.push(`card ${c.id}: no way to find it`);
    if (!c.title.trim() || !c.front.trim() || !c.back.trim()) issues.push(`card ${c.id}: a side is empty`);
    if (c.back.split(/(?<=[.!?])\s+/).filter(Boolean).length > 3) issues.push(`card ${c.id}: the back is more than three sentences`);
    if (!spec.stops.some(s => s.id === c.stop)) issues.push(`card ${c.id}: unknown stop "${c.stop}"`);
    for (const w of c.when) {
      if ('station' in w) {
        const e = emits(w.station); if (!e) { issues.push(`card ${c.id}: no rules for station "${w.station}"`); continue; }
        let r: RegExp; try { r = new RegExp('^(?:' + w.event + ')$'); } catch { issues.push(`card ${c.id}: "${w.event}" is not a pattern`); continue; }
        if (!e.some(x => r.test(x))) issues.push(`card ${c.id}: nothing ${w.station}'s rules emit matches "${w.event}"`);
        if (!spec.stops.some(s => s.stations.includes(w.station))) issues.push(`card ${c.id}: station ${w.station} is in no stop`);
      } else {
        let r: RegExp; try { r = new RegExp('^(?:' + w.signal + ')$'); } catch { issues.push(`card ${c.id}: "${w.signal}" is not a pattern`); continue; }
        const hits = signals.filter(s => r.test(s));
        if (!hits.length) issues.push(`card ${c.id}: no signal the game sends matches "${w.signal}"`);
        for (const s of hits) if (!spec.stops.some(st => (st.signals ?? []).some(p => s.startsWith(p)))) issues.push(`card ${c.id}: signal ${s} is in no stop`);
      }
    }
  }
  for (const [k, v] of Object.entries(spec.text)) if (!String(v).trim()) issues.push(`text.${k} is empty`);
  return issues;
}
