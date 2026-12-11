import type * as T from 'three';
import { GameRulesEngine, GameRulesError, type Action, type FieldDef, type GameRulesSpec, type Literal, type State } from './game-rules';

// A station is the shape every learning moment in a level shares:
//   a place in the world + one action that starts it + a puzzle (game code)
//   + the decisions it logs as learning evidence + stars at the end.
// The spec is data (a generator fills it in). The puzzle's rules are data too
// (GameRulesSpec): the puzzle code only renders and sends semantic actions with
// `act()`, and whether a choice was right comes from the rules' events
// `decide:<decision>:<right|wrong>[:<choice>]`. Same evidence rules for every
// station: the first answer to each decision is what counts.

export interface LearningEvent { activity: string; decision: string; choice: string; correct: boolean; first: boolean; assisted: boolean; t: number;
  /** the rules that judged it (id@version), so old evidence stays readable after rules change */
  rules: string }

// A star row is earned for a reason (`text`, shown when earned) and, for all but `done`, is a goal the player can see
// before playing and choose to go for (`goal`; task J2: first-try stars punished the experimenting the engine invites).
export type StarRow =
  | { done: string }                                  // always earned: the station was finished
  | { firstTry: string; text: string; goal?: string }               // the first answer to this decision was right
  | { firstTryAll: string[]; text: string; goal?: string }          // every one of these was right first try (I6: a set is scored whole;
                                                                    // with `stars.joins`, over the stations of one banner)
  | { objective: string; text: string; goal?: string }              // an objective of the station's rules holds at the end
  | { flag: string; text: string; goal?: string }                   // a condition the puzzle reports
  | { call: string; text: string; goal: string }                    // this decision was judged right at any try (a call made before the outcome)
  | { event: string; text: string; goal: string }                   // its rules emitted an event matching this pattern, at any time
  | { count: string; at: number; text: string; goal: string };      // the game's count of this at the station (starHooks.count) reached `at`

export interface StationSpec {
  kind: 'station';
  id: string;                     // also the activity id in learning events
  name: string;                   // for people reading the data
  teaches: string[];              // outcome ids in the learning design
  place: { anchor: string; r: number };   // where the action is offered (anchor named by the game)
  rules: string;                  // id of the GameRulesSpec that judges it
  action: string;                 // the one context button that starts it
  /** what the player decides; each logs evidence. `choice.fields`: when a decide event names no
   *  choice, it is read from these state fields just before the action (sorted, joined by '+') */
  decisions: { id: string; asks: string; choice?: { fields: string[] } }[];
  /** `joins`: a station that is one part of another's moment (its console, before the call): its rows show in that
   *  station's banner, after the finishing row, and the house style is judged on the banner they make together */
  stars: { title: string; rows: StarRow[]; joins?: string };
  /** what the station's things say (notes, signs, pinned cards); the puzzle code shows it */
  content?: Record<string, unknown>;
}

export interface StationHost {
  onEvent?: (e: LearningEvent) => void;           // the game marks repeats across reloads as not first
  stars: (title: string, rows: [boolean, string][], then: () => void) => void;
}

/** `judged`: what the rules judged, for the game to react to. One marked `evidence: false` was not logged: it was forced or
 *  right on a setting never changed (`why`; task P0-B, see `judgementKind`) */
export interface ActResult { ok: boolean; events: string[]; judged: (LearningEvent & { evidence?: false; why?: 'forced' | 'untouched' })[]; state: State; error?: string }

const DECIDE = /^decide:([A-Za-z0-9._-]+):(right|wrong)(?::(.+))?$/;
/** what a station just did, for things that watch play but are not evidence (kit/peal.ts): the state before the
 *  action, and the events its rules emitted. Listeners never change the station. */
export type StationAct = { station: string; action: string; before: State; events: string[] };
export const stationActs = new Set<(a: StationAct) => void>();
/** stars as they are earned, not only at the end (task J2): what `count` rows count (the game says, e.g. misfires met at
 *  this station), and who hears a goal star earned mid-play (row index and its reason) */
export const starHooks: { /** the banner's title, as the game would have it (a stop's rank added: task J2) */ title?: (station: string, title: string) => string; count?: (station: string, name: string) => number; earned: Set<(a: { station: string; row: number; text: string }) => void>; /** told as the stars banner shows */ finished: Set<(a: { station: string; got: boolean[]; rows: [boolean, string][]; goal: boolean[] }) => void> } = { earned: new Set(), finished: new Set() };
const liveStations = new Set<{ checkStars(): void; spec: StationSpec }>();
/** every station made so far (a game's journal and rank read their rows and banners) */
export const allStations = () => [...liveStations] as unknown as Station[];
/** something a `count` row counts has changed (a misfire was met): every station checks its stars again */
export const recheckStars = () => { for (const s of liveStations) s.checkStars(); };
const choiceOf = (fields: string[], s: State) => fields.map(f => s[f]).filter(v => v !== 'none' && v !== null && v !== undefined).map(String).sort().join('+');

// ── Honest evidence (task P0-B, review C finding 5): a judgement is evidence only when the player chose ──
// A station's rules say which fields the player sets freely: those written by actions that never judge. Fields written
// by one action, or by actions of one family (the id before its first '.': `load.*`, `word.*`), are one setting (a
// ring's slots, a message's words). A judgement is not a choice when it is FORCED (no other answer on offer and no other
// value of any setting would be judged otherwise) or, for a right one, UNTOUCHED (it rests on a setting the player never
// changed: its starting value wins there and another value would not; e.g. a dial left where the station put it).
const judges = (a: Action) => [...(a.emits ?? []), ...(a.branches ?? []).flatMap(b => b.emits ?? [])].some(e => DECIDE.test(e));
/** the settings of a rules spec: groups of fields the player sets freely (see above) */
export function settingsOf(rules: GameRulesSpec): string[][] {
  const up = new Map<string, string>(), find = (x: string): string => { const p = up.get(x) ?? x; if (p === x) return x; const r = find(p); up.set(x, r); return r; };
  const join = (a: string, b: string) => { const ra = find(a), rb = find(b); if (ra !== rb) up.set(ra, rb); };
  const fields = new Set<string>();
  for (const [id, a] of Object.entries(rules.actions)) {
    if (judges(a)) continue;
    const ws = [...new Set([...(a.effects ?? []), ...(a.branches ?? []).flatMap(b => b.effects)].map(e => e.field))];
    for (const f of ws) { fields.add(f); join('=' + f, '#' + id.split('.')[0]); }
  }
  const groups = new Map<string, string[]>();
  for (const f of fields) { const r = find('=' + f); (groups.get(r) ?? groups.set(r, []).get(r)!).push(f); }
  return [...groups.values()];
}
/** every other value a field can hold (a wide integer range is not walked) */
const othersOf = (d: FieldDef, v: Literal): Literal[] => d.type === 'boolean' ? [!v] : d.type === 'enum' ? d.values!.filter(x => x !== v)
  : d.min !== undefined && d.max !== undefined && d.max - d.min <= 32 ? Array.from({ length: d.max - d.min + 1 }, (_, i) => d.min! + i).filter(x => x !== v) : [];
/** how `action`, from `before`, judges `decision`: right, wrong, or not at all (null) */
export function verdictOf(engine: GameRulesEngine, before: State, action: string, decision: string): 'right' | 'wrong' | null {
  try {
    if (!engine.allowed(before, action)) return null;
    for (const e of engine.apply(before, action).events) { const m = DECIDE.exec(e.id); if (m && m[1] === decision) return m[2] as 'right' | 'wrong'; }
  } catch (e) { if (!(e instanceof GameRulesError)) throw e; }
  return null;
}
export interface JudgementKind { verdict: 'right' | 'wrong'; forced: boolean; untouched: string[] }
/** was this judgement a choice? (null: the action does not judge the decision from there). `touched(field)`: has the
 *  player changed it (at play: since the station opened; in a static check: it differs from its starting value) */
export function judgementKind(engine: GameRulesEngine, before: State, action: string, decision: string, opts: { touched: (field: string) => boolean; settings?: string[][]; /** 0: only single settings changed (before task P1-L3) */ moves?: 0 | 2 }): JudgementKind | null {
  const verdict = verdictOf(engine, before, action, decision); if (!verdict) return null;
  const spec = engine.spec, settings = opts.settings ?? settingsOf(spec), start = engine.initialState();
  const flips = function* (fields: string[]) { for (const f of fields) for (const v of othersOf(spec.state[f], before[f])) yield verdictOf(engine, { ...before, [f]: v }, action, decision); };
  // forced: no other answer on offer, and no other value of any setting, is judged otherwise
  let forced = true;
  for (const a of Object.keys(spec.actions)) { if (a === action) continue; const v = verdictOf(engine, before, a, decision); if (v && v !== verdict) { forced = false; break; } }
  if (forced) outer: for (const g of settings) for (const v of flips(g)) if (v && v !== verdict) { forced = false; break outer; }
  // (task P1-L3) ...nor one or two of the player's own moves away (the actions that set things and judge nothing: taking a
  // word off the ring, loading one, turning a dial). A cast two edits from a right one was a real try; one with no other
  // answer within two moves stays forced (the 10 Dec rule: forced and untouched answers are not evidence)
  if (forced && opts.moves !== 0) {
    const moves = Object.keys(spec.actions).filter(a => a !== action && !judges(spec.actions[a]));
    const after = (s: State, a: string) => { try { return engine.allowed(s, a) ? engine.apply(s, a).state : null; } catch (e) { if (e instanceof GameRulesError) return null; throw e; } };
    outer2: for (const a1 of moves) {
      const s1 = after(before, a1); if (!s1) continue;
      const v1 = verdictOf(engine, s1, action, decision); if (v1 && v1 !== verdict) { forced = false; break; }
      for (const a2 of moves) { const s2 = after(s1, a2); if (!s2) continue; const v2 = verdictOf(engine, s2, action, decision); if (v2 && v2 !== verdict) { forced = false; break outer2; } }
    }
  }
  // untouched: a right answer resting on a setting the player never changed (still at its start, and it matters)
  const untouched: string[] = [];
  if (verdict === 'right') for (const g of settings) {
    if (g.some(f => opts.touched(f) || before[f] !== start[f])) continue;
    for (const v of flips(g)) if (v === 'wrong') { untouched.push(...g); break; }
  }
  return { verdict, forced, untouched };
}

export function createStation(spec: StationSpec, host: StationHost, rules: GameRulesSpec) {
  if (rules.id !== spec.rules) throw Error(`[station ${spec.id}] expects rules ${spec.rules}, got ${rules.id}`);
  // (task P1-L2) its rules engine, its settings and its first state are made the first time the station is used: rules
  // made lazily (kit/game-rules.ts lazyRules) are then made for this machine only, when the player gets to it
  let engineV: GameRulesEngine | null = null, settingsV: ReturnType<typeof settingsOf> | null = null, stateV: State | null = null;
  const E = () => (engineV ??= new GameRulesEngine(rules)), SET = () => (settingsV ??= settingsOf(rules));
  const firstResult = new Map<string, boolean>(), flags = new Map<string, boolean>(), helped = new Set<string>(), rights = new Set<string>(), emitted = new Set<string>();
  // (honest evidence: the settings of its rules, and which fields the player has changed since the station opened)
  const touched = new Set<string>();
  const touch = (before: State, after: State, events: string[]) => { if (events.some(e => DECIDE.test(e))) return; for (const k of Object.keys(after)) if (after[k] !== before[k]) touched.add(k); };
  let starWas: boolean[] = [], finished = false;
  const decisions = new Map(spec.decisions.map(d => [d.id, d]));
  const S = () => (stateV ??= E().initialState()), put = (s: State) => { stateV = s; };
  let objectives: Record<string, boolean> = {};
  const history: string[] = [];
  const judgement = (decision: string, choice: string, correct: boolean, assisted = false): LearningEvent =>
    ({ activity: spec.id, decision, choice, correct, first: !firstResult.has(decision), assisted: assisted || helped.has(decision), t: Date.now(), rules: `${rules.id}@${rules.version}` });
  const log = (e: LearningEvent): LearningEvent => {
    ((window as any).__vlLearning ??= []).push(e); host.onEvent?.(e);
    // a first-try star needs a real first try: not one made after a reload that undid a wrong answer
    if (!firstResult.has(e.decision)) firstResult.set(e.decision, e.correct && e.first);
    if (e.correct) rights.add(e.decision);
    return e;
  };
  const st = {
    spec,
    get engine() { return E(); },
    get state() { return S(); },
    get history() { return history.slice(); },
    allowed(action: string) { return E().allowed(S(), action); },
    /** the game gave help toward this decision (a hint, a shown answer): its judgements from now on count as assisted.
     *  No decision: help toward every decision of the station (a hint that names the fix for what is being solved) */
    helpedWith(decision?: string) { for (const d of decision ? [decision] : spec.decisions.map(x => x.id)) helped.add(d); },
    /** send one semantic action. Refused actions change nothing (ok: false). */
    act(action: string, opts: { assisted?: boolean } = {}): ActResult {
      const before = S(), engine = E();
      try {
        const t = engine.apply(before, action);
        put(t.state); objectives = t.objectives; history.push(action);
        const events = t.events.map(e => e.id), judged: ActResult['judged'] = [];
        for (const id of events) {
          const m = DECIDE.exec(id); if (!m) continue;
          const d = decisions.get(m[1]);
          if (!d) { console.error(`[station ${spec.id}] rules judge undeclared decision "${m[1]}"`); continue; }
          const e = judgement(m[1], m[3] ?? choiceOf(d.choice?.fields ?? [], before), m[2] === 'right', opts.assisted);
          // a move that was not a choice is not evidence (task P0-B): forced, or right on a setting never changed
          const k = judgementKind(engine, before, action, m[1], { touched: f => touched.has(f), settings: SET() });
          if (k && (k.forced || (k.verdict === 'right' && k.untouched.length))) judged.push({ ...e, evidence: false, why: k.forced ? 'forced' : 'untouched' });
          else judged.push(log(e));
        }
        touch(before, S(), events);
        for (const id of events) emitted.add(id);
        for (const fn of stationActs) { try { fn({ station: spec.id, action, before, events }); } catch (e) { console.error('[station] watcher', e); } }
        st.checkStars();
        return { ok: true, events, judged, state: S() };
      } catch (e) {
        if (!(e instanceof GameRulesError)) throw e;
        return { ok: false, events: [], judged: [], state: before, error: e.message };
      }
    },
    /** rebuild state from an action log (resuming a save) without logging decisions again */
    restore(actions: string[]) {
      const engine = E(), t = engine.replay(actions); put(t.state); objectives = t.objectives; history.length = 0; history.push(...actions);
      // (what the player had changed, for honest evidence after a resume)
      touched.clear(); let s = engine.initialState(); for (const a of actions) { const x = engine.apply(s, a); touch(s, x.state, x.events.map(e => e.id)); s = x.state; }
    },
    /** the first answer to a decision: true, false, or null if not answered yet */
    firstTry(decision: string): boolean | null { return firstResult.has(decision) ? firstResult.get(decision)! : null; },
    flag(name: string, value: boolean) { flags.set(name, value); },
    /** each star row: earned now? (`first`: how a decision's first try went, across a banner's stations) */
    got(first: (d: string) => boolean | null = d => st.firstTry(d)): boolean[] {
      return spec.stars.rows.map(r => 'done' in r ? true
        : 'firstTry' in r ? first(r.firstTry) === true
          : 'firstTryAll' in r ? r.firstTryAll.every(d => first(d) === true)
            : 'objective' in r ? objectives[r.objective] === true
              : 'call' in r ? rights.has(r.call)
                : 'event' in r ? [...emitted].some(e => new RegExp('^(?:' + r.event + ')$').test(e))
                  : 'count' in r ? (starHooks.count?.(spec.id, r.count) ?? 0) >= r.at
                    : flags.get(r.flag) === true);
    },
    /** the star rows as earned right now: the reason for each one earned, the goal for each one still open */
    earned(first?: (d: string) => boolean | null): [boolean, string][] { return st.got(first).map((ok, i) => { const r = spec.stars.rows[i]; return [ok, 'done' in r ? r.done : ok ? r.text : r.goal ?? r.text]; }); },
    /** the goals, for showing before and during play: what each asks, whether it is earned, and its reason */
    goals(first?: (d: string) => boolean | null): { got: boolean; goal: string; text: string; done: boolean }[] { return st.got(first).map((ok, i) => { const r = spec.stars.rows[i]; return 'done' in r ? { got: ok, goal: r.done, text: r.done, done: true } : { got: ok, goal: r.goal ?? r.text, text: r.text, done: false }; }); },
    /** has it been finished (its stars given, its own banner or the one it joins) */
    get finished() { return finished; },
    /** a goal star earned since the last look is told to starHooks.earned (once each) */
    checkStars() {
      if (finished) return;   // (the banner says the rest)
      const now = st.got(); if (!starWas.length) starWas = now.map((v, i) => 'done' in spec.stars.rows[i] ? true : false);
      now.forEach((v, i) => { const r = spec.stars.rows[i]; if (v && !starWas[i] && !('done' in r) && !('firstTry' in r) && !('firstTryAll' in r)) { for (const fn of starHooks.earned) { try { fn({ station: spec.id, row: i, text: (r as { text: string }).text }); } catch (e) { console.error('[station] star watcher', e); } } } });
      starWas = now;
    },
    /** the banner: this station's rows, with the rows of the stations that join it after its finishing row */
    finish(then: () => void, joined: { earned(first?: (d: string) => boolean | null): [boolean, string][]; firstTry(d: string): boolean | null; spec: StationSpec; markFinished?(): void }[] = []) {
      finished = true; for (const j of joined) j.markFinished?.();
      const first = (d: string) => [st, ...joined].map(x => x.firstTry(d)).find(v => v !== null) ?? null;
      const rows = st.earned(first), k = spec.stars.rows.findIndex(r => !('done' in r));
      rows.splice(k < 0 ? rows.length : k, 0, ...joined.flatMap(j => j.earned(first)));
      // (the goal rows of the whole banner, earned or not: a game's rank reads them; told before the banner shows, so its title can carry it)
      const goal = [st, ...joined].flatMap(x => (x as typeof st).goals?.(first).filter(r => !r.done).map(r => r.got) ?? []);
      for (const fn of starHooks.finished) { try { fn({ station: spec.id, got: rows.map(r => r[0]), rows, goal }); } catch (e) { console.error('[station] finish watcher', e); } }
      host.stars(starHooks.title?.(spec.id, spec.stars.title) ?? spec.stars.title, rows, then);
    },
    /** its banner was given by the station it joins */
    markFinished() { finished = true; },
    /** an action zone for this station, for the game's one context button */
    zone(at: T.Vector3, when: () => boolean, use: () => void, action?: string) { return { at, r: spec.place.r, label: spec.action, when, use, action }; },
  };
  // test hook (docs/TEST-CONTRACT.md): each station's rules state and the actions it has applied
  (((globalThis as any).__vlStations ??= {}) as Record<string, unknown>)[spec.id] = st;
  liveStations.add(st);
  return st;
}
export type Station = ReturnType<typeof createStation>;

/** Checks a level's stations: unique ids, decisions used by star rows, outcomes named. */
export function validateStations(list: StationSpec[], known?: { anchors?: string[]; outcomes?: string[]; rules?: GameRulesSpec[] }) {
  const issues: { level: 'error' | 'warn'; where: string; msg: string }[] = [];
  const ids = new Set<string>();
  for (const s of list) {
    const w = 'station ' + s.id;
    if (ids.has(s.id)) issues.push({ level: 'error', where: w, msg: 'duplicate id' }); ids.add(s.id);
    if (!s.decisions.length) issues.push({ level: 'error', where: w, msg: 'logs no decisions, so it gives no learning evidence' });
    if (!s.teaches.length) issues.push({ level: 'warn', where: w, msg: 'teaches no outcome' });
    if (known?.outcomes) for (const o of s.teaches) if (!known.outcomes.includes(o)) issues.push({ level: 'error', where: w, msg: `unknown outcome "${o}"` });
    if (known?.anchors && !known.anchors.includes(s.place.anchor)) issues.push({ level: 'error', where: w, msg: `unknown anchor "${s.place.anchor}"` });
    const dec = new Set(s.decisions.map(d => d.id));
    for (const r of s.stars.rows) if ('firstTry' in r && !dec.has(r.firstTry)) issues.push({ level: 'error', where: w, msg: `star row uses unknown decision "${r.firstTry}"` });
    for (const r of s.stars.rows) if ('call' in r && !dec.has(r.call)) issues.push({ level: 'error', where: w, msg: `star row calls unknown decision "${r.call}"` });
    for (const r of s.stars.rows) if (!('done' in r) && 'goal' in r && !r.goal?.trim()) issues.push({ level: 'error', where: w, msg: 'a goal star row with an empty goal' });
    // (a set row may name the decisions of every station in its banner)
    const bannerOf = (x: StationSpec) => x.stars.joins ?? x.id, bannerDec = new Set(list.filter(x => bannerOf(x) === bannerOf(s)).flatMap(x => x.decisions.map(d => d.id)));
    for (const r of s.stars.rows) if ('firstTryAll' in r) for (const d of r.firstTryAll) if (!bannerDec.has(d)) issues.push({ level: 'error', where: w, msg: `star row uses unknown decision "${d}"` });
    // (a station whose rows join another's banner is judged as that banner)
    const banner = s.stars.joins ? null : [...s.stars.rows, ...list.filter(x => x.stars.joins === s.id).flatMap(x => x.stars.rows)];
    if (s.stars.joins && !list.some(x => x.id === s.stars.joins)) issues.push({ level: 'error', where: w, msg: `its stars join "${s.stars.joins}", which is not a station here` });
    if (banner && !banner.some(r => 'done' in r)) issues.push({ level: 'warn', where: w, msg: 'no star for finishing (players should always earn one)' });
    const rules = known?.rules?.find(r => r.id === s.rules);
    if (known?.rules && !rules) issues.push({ level: 'error', where: w, msg: `no rules "${s.rules}"` });
    if (rules) {
      const emitted = Object.values(rules.actions).flatMap(a => [...(a.emits ?? []), ...(a.branches ?? []).flatMap(b => b.emits ?? [])]);
      const judged = emitted.map(e => DECIDE.exec(e)).filter(Boolean) as RegExpExecArray[];
      for (const d of s.decisions) {
        const mine = judged.filter(m => m[1] === d.id);
        if (!mine.length) issues.push({ level: 'error', where: w, msg: `decision "${d.id}" is never judged by its rules` });
        if (mine.some(m => !m[3]) && !d.choice) issues.push({ level: 'error', where: w, msg: `decision "${d.id}" has judgements without a choice and no choice.fields` });
        for (const fld of d.choice?.fields ?? []) if (!(fld in rules.state)) issues.push({ level: 'error', where: w, msg: `choice field "${fld}" is not in the rules' state` });
      }
      for (const m of judged) if (!dec.has(m[1])) issues.push({ level: 'error', where: w, msg: `rules judge undeclared decision "${m[1]}"` });
      if (!judged.some(m => m[2] === 'right')) issues.push({ level: 'error', where: w, msg: 'no right answer exists in its rules' });
      for (const r of s.stars.rows) if ('objective' in r && !(r.objective in (rules.objectives ?? {}))) issues.push({ level: 'error', where: w, msg: `star row uses unknown objective "${r.objective}"` });
      for (const r of s.stars.rows) if ('event' in r) { let re: RegExp | null = null; try { re = new RegExp('^(?:' + r.event + ')$'); } catch { /* reported below */ } if (!re || !emitted.some(e => re!.test(e))) issues.push({ level: 'error', where: w, msg: `star row waits for "${r.event}", which its rules never emit` }); }
      for (const r of s.stars.rows) if ('call' in r && !judged.some(m => m[1] === r.call && m[2] === 'right')) issues.push({ level: 'error', where: w, msg: `star row calls "${r.call}", which its rules never judge right` });
    }
    if (banner && banner.length !== 3) issues.push({ level: 'warn', where: w, msg: `has ${banner.length} star rows (house style: 3)` });
  }
  return issues;
}
