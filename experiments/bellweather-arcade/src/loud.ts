import * as T from 'three';
import type { Guide } from './guide';
import { sfx } from './sfx';
import { stationActs, starHooks, recheckStars, allStations, type Station } from './kit/station';
import { createMisfires, type MisfireCard } from './kit/misfires';
import { buildJournal, type JournalView, type JournalStop, type JournalWord } from './kit/journal';
import type { PealBells, WordStyle } from './kit/peal-bells';
import type { StarsSpec } from './kit/story-script';
import { FIRST_WORDS_MISFIRES } from './worlds/first-words-misfires';
import { FIRST_WORDS_LOUD } from './worlds/first-words-loud';

// Loud progress for "The First Words" (task J2; Desmic 13 Nov: "make progress loud"): the Misfires journal, stars with
// reasons (goals seen up front, each called out with its reason when earned), and the journal page of the menu. What is
// collected, said and shown is data (worlds/first-words-misfires.ts, worlds/first-words-loud.ts, the stations' star rows);
// this wires it to the story: it watches the stations (kit/station.ts stationActs, starHooks), takes the game's signals
// (a flight's odd gate), and calls out one thing at a time in the painted gold hand of the Peal (kit/peal-bells.ts rise),
// clear of Zip, the goal line and every prompt. Nothing here blocks play or gates anything.

type Rect = { left: number; top: number; right: number; bottom: number };
export interface LoudHost {
  guide: Guide; camera: T.Camera;
  /** the peal's bells: their screen-locked word is the callout's hand */
  pealFx: PealBells;
  /** something else has the stage (a Big Say writing across the sky, the peal's own rise): callouts wait */
  stageBusy: () => boolean;
  /** a choice is up (a card, an engine waiting on the player): callouts wait for it to go */
  quiet?: () => boolean;
  /** screen boxes of prompts, bubbles, the goal line and choices (CSS px) */
  uiRects: () => Rect[];
  zip: () => T.Vector3;
  /** the flights' star banners (the story script's): their goals are shown as each flight starts */
  flightStars: Record<string, StarsSpec>;
  /** browser storage key for the journal (kept across runs) */
  key?: string;
}
/** a station whose goals are shown at its place: where, and whether it is open (its console or engine up) */
interface GoalSpot { st: Station; at: () => T.Vector3 | null; open: () => boolean }

export function buildLoud(o: LoudHost) {
  const L = FIRST_WORDS_LOUD, g = o.guide;
  const byId = (id: string) => allStations().reverse().find(x => x.spec.id === id) ?? null;   // (the last made of an id: the game's own, not an older stand-in)
  const rowSpec = (r: Station['spec']['stars']['rows'][number]) => 'done' in r ? { done: true, goal: r.done, text: r.done } : { done: false, goal: r.goal ?? r.text, text: r.text };
  const banners: { station: string; rows: [boolean, string][]; goal: boolean[] }[] = [];
  // ── callouts: one at a time, each waiting for the stage ──
  type Call = { text: string; sub?: string; style: WordStyle; scale: number; secs: number; sound: () => void; tag: string;
    /** a smaller form to try when the full one finds no free place (a landscape phone with a banner up) */ compact?: { sub?: string; scale: number } };
  const queue: Call[] = []; let showing = 0;
  const log: { t: number; tag: string; text: string; sub?: string; box: Rect | null; zip: Rect | null; clear: boolean; cut?: boolean; end?: 'covered' | 'superseded' }[] = [];
  let t = 0;
  // What became of each callout (tests: why a callout the game was asked for did not show, P0-A item 4). Only recorded here;
  // nothing in it changes when, where or whether anything is shown. A callout waits for the stage, a choice, another
  // callout's rise and a free place, and is dropped only after `L.secs.wait` without one; `waits` is the game time it spent
  // on each, so "queued 14 s: stage busy 13.8 s" and "no free place for 120 s" read differently.
  type Waits = { stage: number; rising: number; quiet: number; place: number };
  type Fate = { state: 'timer' | 'queued' | 'shown' | 'dropped'; since: number; due?: number; waits?: Waits; reason?: string; blockers?: number; waited?: number; end?: 'covered' | 'superseded' };
  const fate = new Map<string, Fate>(), queuedAt = new Map<Call, number>(), waitsOf = new Map<Call, Waits>();
  let shownFor = 0;
  const zipRect = (): Rect | null => {
    const z = o.zip(), a = new T.Vector3(z.x, z.y - .05, z.z).project(o.camera), b = new T.Vector3(z.x, z.y + 1.55, z.z).project(o.camera);
    if (a.z > 1 || b.z > 1) return null;
    const W = innerWidth, H = innerHeight, x = (a.x + 1) / 2 * W, y0 = (1 - b.y) / 2 * H, y1 = (1 - a.y) / 2 * H, half = Math.max(24, (y1 - y0) * .42);
    return { left: x - half, right: x + half, top: y0 - 8, bottom: y1 + 4 };
  };
  const avoid = () => { const r = o.uiRects(), z = zipRect(); return z ? [...r, z] : r; };
  const call = (c: Call) => { queue.push(c); queuedAt.set(c, t); waitsOf.set(c, { stage: 0, rising: 0, quiet: 0, place: 0 }); fate.set(c.tag, { state: 'queued', since: +t.toFixed(2) }); };
  const overlaps = (a: Rect | null, list: Rect[]) => !!a && list.some(q => q.right > a.left && q.left < a.right && q.bottom > a.top && q.top < a.bottom);
  // A callout never covers Zip, the goal line or a choice: if the free height it would take is not free (a card fills
  // the middle of a landscape phone), it is taken away at once and waits; if something comes up over it while it shows,
  // it goes early. It waits at most `L.secs.wait`, then is dropped (logged), never forced on top.
  let waitT = 0, coverT = 0, retryT = 0, current: Call | null = null;
  // A landscape phone has no free height for a big callout while a banner, the goal line and Zip share the middle (flow
  // test at 844x390, 10 Dec: all three ranks and SIDE QUEST dropped). There the callout's place is reserved: the band
  // over Zip, where the goal line, toasts and world labels step out of sight and Zip's thought waits while it plays
  // (guide.makeRoom; the stars banner sits in the lower right there, style.css), or, when a card holds that band, the
  // columns beside him (kit/peal-bells.ts `cols`). If it still finds no place within `roomFor` s, the room is given back
  // for as long (what it hid shows again), then asked for again, until the callout shows or its wait runs out.
  const landscape = () => innerWidth > innerHeight && innerHeight <= 500, roomFor = 4;
  let roomT = 0, room = false;
  const setRoom = (on: boolean) => { if (room !== on) { room = on; g.makeRoom(on); } };
  const tickCalls = (dt: number) => {
    if (showing > 0) {
      showing -= dt;
      if (current) {   // (a rise that ended early, or one that is longer than ours should be, is another callout's: the peal's own rise takes the stage)
        shownFor += dt; const left = Math.max(0, current.secs + .4 - shownFor), rs = o.pealFx.rising, f = fate.get(current.tag), l = log[log.length - 1];
        if (f && !f.end && ((rs > left + .35) || (rs <= 0 && left > .35))) { f.end = 'superseded'; if (l && l.tag === current.tag) l.end = 'superseded'; }
      }
      if (current && o.pealFx.rising > 0) { coverT = overlaps(o.pealFx.riseBox(), avoid()) ? coverT + dt : 0; if (coverT > .3) { o.pealFx.endRise(); showing = .3; const l = log[log.length - 1]; if (l) { l.cut = true; l.end ??= 'covered'; } const f = fate.get(current.tag); if (f) f.end ??= 'covered'; current = null; } }
      return;
    }
    current = null; retryT = Math.max(retryT - dt, -.25);   // (floored: after a long quiet spell the first failed try must not count as the whole wait and drop the callout at once; found by task P0-A)
    if (queue.length) { const w = waitsOf.get(queue[0]); if (w) { if (o.stageBusy()) w.stage += dt; else if (o.pealFx.rising > 0) w.rising += dt; else if (o.quiet?.()) w.quiet += dt; else w.place += dt; } }
    if (!queue.length || o.stageBusy() || o.pealFx.rising > 0 || o.quiet?.()) { setRoom(false); roomT = 0; return; }
    if (landscape()) { roomT += dt; if (roomT % (2 * roomFor) < roomFor) { if (!room) { setRoom(true); retryT = 0; return; } } else setRoom(false); } else setRoom(false);   // (the room's own CSS shows a frame later)
    if (retryT > 0) return;
    const c = queue[0];
    // (a landscape phone: beside Zip too, left or right, when the band over him is taken by a card)
    const cols = landscape() ? [0, -.6, .6] : undefined;
    o.pealFx.rise(c.text, 0, { secs: c.secs, avoid, cols, style: { ...c.style, sub: c.sub }, scale: c.scale });
    let box = o.pealFx.riseBox(), clear = !overlaps(box, avoid());
    if (!clear && c.compact) { o.pealFx.endRise(); o.pealFx.rise(c.text, 0, { secs: c.secs, avoid, cols, style: { ...c.style, sub: c.compact.sub }, scale: c.compact.scale }); box = o.pealFx.riseBox(); clear = !overlaps(box, avoid()); }
    const zr = zipRect();
    if (!clear) {
      o.pealFx.endRise(); waitT += .25 - Math.min(0, retryT); retryT = .25;   // (tried four times a second)
      if (waitT > L.secs.wait) {
        queue.shift(); waitT = 0; roomT = 0; const w = waitsOf.get(c), blockers = avoid().filter(q => overlaps(box, [q])).length, waited = +(t - (queuedAt.get(c) ?? t)).toFixed(1);
        dropped.push({ t: +t.toFixed(2), tag: c.tag, reason: 'no free place', waited, blockers, waits: w && roundWaits(w) });
        fate.set(c.tag, { state: 'dropped', since: +t.toFixed(2), reason: 'no free place', waits: w && roundWaits(w), blockers, waited });
      }
      return;
    }
    queue.shift(); waitT = 0; coverT = 0; roomT = 0; current = c; shownFor = 0;
    fate.set(c.tag, { state: 'shown', since: +t.toFixed(2), waits: roundWaits(waitsOf.get(c)) });
    showing = c.secs + .5; c.sound();
    log.push({ t: +t.toFixed(2), tag: c.tag, text: c.text, sub: c.sub, box, zip: zr, clear });
  };
  const dropped: { t: number; tag: string; reason: 'no free place'; waited: number; blockers: number; waits?: Waits }[] = [];
  const roundWaits = (w?: Waits): Waits | undefined => w && { stage: +w.stage.toFixed(1), rising: +w.rising.toFixed(1), quiet: +w.quiet.toFixed(1), place: +w.place.toFixed(1) };

  // ── the Misfires journal ──
  const misfires = createMisfires(FIRST_WORDS_MISFIRES, {
    found: (card: MisfireCard) => {
      call({ tag: 'misfire:' + card.id, text: FIRST_WORDS_MISFIRES.text.callout, sub: card.title, style: L.styles.misfire, scale: L.scale.misfire, secs: L.secs.misfire,
        sound: () => { sfx.boing(); [784, 659, 523].forEach((f, i) => sfx.bellAt(f, .5, .18 + i * .09)); } });
    },
    // a misfire met at a machine may earn its "find N misfires here" star
    seen: () => recheckStars(),
  }, { key: o.key });
  stationActs.add(a => misfires.observe(a));

  // ── stars with reasons (kit/station.ts starHooks): what `count` rows count, and each goal star called out as earned ──
  starHooks.count = (station, name) => name === 'misfires' ? misfires.seenAt(station) : 0;
  // (a moment after it is earned: a call is judged at the cast, and its star must not tell the outcome before it shows)
  const timers: { at: number; fn: () => void }[] = [];
  /** a callout asked for after a delay (the fate records that it is due, for `why`) */
  const later = (tag: string, after: number, fn: () => void) => { fate.set(tag, { state: 'timer', since: +t.toFixed(2), due: +(t + after).toFixed(2) }); timers.push({ at: t + after, fn }); };
  starHooks.earned.add(a => later(`star:${a.station}:${a.row}`, L.secs.starAfter, () => call({ tag: `star:${a.station}:${a.row}`, text: '★', sub: a.text, style: L.styles.star, scale: L.scale.star, secs: L.secs.star,
    sound: () => { sfx.star(a.row); sfx.chime(); } })));
  // the goals, up front, where each machine stands: a label over it while Zip is near and it has not been played out
  const spots = new Map<string, GoalSpot>(), stations = new Map<string, Station>();
  const goalLine = (st: Station) => [st, ...allStations().filter(x => x.spec.stars.joins === st.spec.id)].flatMap(x => x.goals()).filter(x => !x.done).map(x => (x.got ? '★ ' : '☆ ') + (x.got ? x.text : x.goal)).join('   ');
  const lift = new T.Vector3();
  const tickGoals = () => {
    const z = o.zip();
    for (const [id, s] of spots) {
      const at = s.at(), show = !!at && !s.st.finished && !s.open() && !g.cardOpen && Math.hypot(at.x - z.x, at.z - z.z) < L.goals.near && Math.abs(at.y - z.y) < 6;
      g.label('goals-' + id, show ? goalLine(s.st) : null, show ? lift.copy(at!).setY(at!.y + L.goals.up) : undefined);
    }
  };
  // a flight's goals, as it starts: over Zip for a few seconds (the flight's own lines take the stage after)
  let fan = 'blossom', flightGoalsT = 0, flightGoals = '';
  const flights: Record<string, boolean[]> = {};

  // ── style: combos, each once per stop's run, in Zip's slang (worlds/first-words-loud.ts `combos`) ──
  const stopOfStation = (id: string) => L.stops.find(s => s.stations.includes(id))?.id ?? null;
  const stopOfFlight = (f: string) => L.stops.find(s => s.flights.includes(f))?.id ?? null;
  const runs = new Map<string, { combos: Set<string>; streak: number }>();
  const run = (stop: string) => { let r = runs.get(stop); if (!r) runs.set(stop, r = { combos: new Set(), streak: 0 }); return r; };
  const comboLog: { t: number; stop: string; combo: string }[] = [];
  const combo = (stop: string, id: string, after: number) => {
    const r = run(stop), c = L.combos[id]; if (!c || r.combos.has(id)) return; r.combos.add(id); comboLog.push({ t: +t.toFixed(2), stop, combo: id });
    later('combo:' + id, after, () => call({ tag: 'combo:' + id, text: c.says, style: L.styles.combo, scale: L.scale.combo, secs: L.secs.combo,
      sound: () => { [0, 4, 7, 12].forEach((n, i) => sfx.bellAt(523.25 * 2 ** (n / 12), .55, i * .06)); sfx.pop(); } }));
  };
  const DECIDE = /^decide:([A-Za-z0-9._-]+):(right|wrong)(?::(.+))?$/;
  stationActs.add(a => {
    const stop = stopOfStation(a.station); if (!stop) return;
    for (const e of a.events) {
      const m = DECIDE.exec(e);
      if (m && L.calls.some(([st, d]) => st === a.station && d === m[1])) {
        const r = run(stop); r.streak = m[2] === 'right' ? r.streak + 1 : 0;
        for (const [id, c] of Object.entries(L.combos)) if (c.streak && r.streak === c.streak) combo(stop, id, L.secs.starAfter);
      }
      for (const [id, c] of Object.entries(L.combos)) if (c.station === a.station && c.event && new RegExp('^(?:' + c.event + ')$').test(e)) combo(stop, id, L.secs.starAfter);
    }
  });

  // ── a rank for each stop's run, called out with its last machine's stars (C → B → A → S → SSS) ──
  const W = L.weights, rankKey = o.key ? o.key + '.ranks' : null;
  const best: Record<string, string> = (() => { try { return JSON.parse((rankKey && localStorage.getItem(rankKey)) || '{}') ?? {}; } catch { return {}; } })();
  const ranked: Record<string, { rank: string; points: number; most: number; stars: number; misfires: number; combos: number }> = {};
  const score = (stopId: string) => {
    const s = L.stops.find(x => x.id === stopId)!;
    // (a stop's machines give one banner each; a station that joins another's banner is counted in it)
    const rows = [
      ...s.flights.filter(f => flights[f]).flatMap(f => flights[f].slice(1)),
      // (only the banners given: a machine this build does not play, or not yet played, is not in the stop's most)
      ...s.stations.filter(id => !byId(id)?.spec.stars.joins).flatMap(id => banners.filter(b => b.station === id).pop()?.goal ?? []),
    ];
    const stars = rows.filter(Boolean).length, met = Math.min(W.misfireCap, misfires.seenAt(stopId)), cap = L.comboCap[stopId] ?? 0, combos = Math.min(cap, run(stopId).combos.size);
    const points = W.star * stars + W.misfire * met + W.combo * combos, most = W.star * rows.length + W.misfire * W.misfireCap + W.combo * cap;
    const share = most ? points / most : 0, r = [...L.ranks].reverse().find(x => share >= x.at - 1e-9) ?? L.ranks[0];
    return { rank: r.id, points, most, stars, misfires: met, combos, r };
  };
  const rankStop = (stopId: string) => {
    const sc = score(stopId), { r } = sc; ranked[stopId] = { rank: sc.rank, points: sc.points, most: sc.most, stars: sc.stars, misfires: sc.misfires, combos: sc.combos };
    const order = L.ranks.map(x => x.id); if (!best[stopId] || order.indexOf(sc.rank) > order.indexOf(best[stopId])) { best[stopId] = sc.rank; try { if (rankKey) localStorage.setItem(rankKey, JSON.stringify(best)); } catch { /* no storage */ } }
    call({ tag: 'rank:' + stopId, text: r.id, sub: r.word, style: r.style, scale: L.scale.rank, secs: L.secs.rank, compact: { scale: L.scale.rankCompact },
      sound: () => { for (let k = 0; k < r.notes; k++) sfx.bellAt(440 * 2 ** (([0, 2, 4, 7, 9][k % 5] + 12 * Math.floor(k / 5)) / 12), .6, k * .085); timers.push({ at: t + r.notes * .085 + .1, fn: () => sfx.chime() }); } });
    const line = L.rankLines[r.id]; if (line) timers.push({ at: t + L.secs.rank + 1.2, fn: () => g.thinkOnce('rank-' + stopId, line, 'zip', { react: true }) });
  };
  // the rank is written on the stop's last stars banner too, so it is seen on any screen (on a landscape phone the big
  // callout may have to wait for a free place)
  starHooks.title = (station, title) => { const s = L.stops.find(x => x.rankAt.includes(station)); return s ? L.text.rankTitle.replace('{title}', title).replace('{rank}', score(s.id).rank) : title; };
  starHooks.finished.add(a => banners.push({ station: a.station, rows: a.rows, goal: a.goal }));
  starHooks.finished.add(a => { const s = L.stops.find(x => x.rankAt.includes(a.station)); if (s) later('rank:' + s.id, L.secs.rankAfter, () => rankStop(s.id)); });

  // ── the journal page ──
  const stopName = (id: string) => FIRST_WORDS_MISFIRES.stops.find(s => s.id === id)?.name ?? id;
  const flightRows = (f: string) => (o.flightStars[L.flightStars[f as keyof typeof L.flightStars]]?.rows ?? []).slice(1).map(r => typeof r === 'string' ? { goal: r, got: r } : { goal: r.goal ?? r.got, got: r.got });
  const journal = buildJournal((): JournalView => {
    const M = FIRST_WORDS_MISFIRES, x = M.text;
    const stops: JournalStop[] = L.stops.map(s => ({
      name: s.name,
      stars: [
        ...s.flights.flatMap(f => flightRows(f).map((r, i) => ({ got: !!flights[f]?.[i + 1], goal: r.goal, reason: /\{/.test(r.got) ? r.goal : r.got }))),
        ...s.stations.filter(id => stations.has(id) && !stations.get(id)!.spec.stars.joins).flatMap(id => { const st = stations.get(id)!, b = banners.filter(x => x.station === id).pop(), rows = [st, ...allStations().filter(x => x.spec.stars.joins === id)].flatMap(x => x.goals()).filter(r => !r.done);
          return rows.map((r, i) => ({ got: b ? !!b.goal[i] : r.got, goal: r.goal, reason: r.text })); }),
      ],
    }));
    stops.forEach((st, i) => { st.rank = best[L.stops[i].id] ? `${L.text.rank} ${best[L.stops[i].id]}` : null; });
    return {
      title: x.journal, turn: x.turn, count: x.found.replace('{n}', String(misfires.count)).replace('{total}', String(misfires.total)),
      cards: M.cards.map(c => ({ id: c.id, title: c.title, found: misfires.has(c.id), front: misfires.front(c.id) ?? '', back: c.back, where: x.where.replace('{stop}', stopName(c.stop)) })),
      stopsTitle: L.text.stars, stops,
      wordsTitle: L.text.words, words: api.words?.() ?? [],
    };
  });

  const api = {
    misfires, journal,
    /** the rare words found, for the journal (the story fills this in: kit/rare-words.ts) */
    words: null as null | (() => JournalWord[]),
    /** a station of the game, its goals shown at its place (`at`) until it is played out; `open`: its console is up */
    station(st: Station, at?: () => T.Vector3 | null, open?: () => boolean) { stations.set(st.spec.id, st); if (at) spots.set(st.spec.id, { st, at, open: open ?? (() => false) }); },
    /** a flight starts (its fan's name): its goals show over Zip for a moment */
    flying(f: string) {
      fan = f; flightGoals = flightRows(f).map(r => '☆ ' + r.goal).join('   '); flightGoalsT = L.goals.flightSecs;
    },
    /** a flight landed: which of its star rows were earned (the journal, the stop's rank), and how its fan was read
     *  (kit/fan-gates.ts fanVerdict: its combos) */
    landed(got: boolean[], read?: { likelyLine?: boolean; odd?: unknown; narrow?: unknown }) {
      flights[fan] = got; const stop = stopOfFlight(fan);
      if (stop && read) for (const [id, c] of Object.entries(L.combos)) if (c.flight && read[c.flight]) combo(stop, id, .6);
    },
    /** a flight took an odd gate: the word (and the side isle it swung past) */
    detour(word: string, isle: string) { misfires.signal(`detour:${fan}:${word}`, { word: word === '.' ? '·' : word, isle }); },
    /** something else may be shown: a callout is up or waiting */
    get calling() { return showing > 0 || queue.length > 0; },
    /** a new run (from the title): what happened at each stop starts over; the journal keeps its cards */
    newRun() { misfires.newRun(); for (const k of Object.keys(flights)) delete flights[k]; runs.clear(); for (const k of Object.keys(ranked)) delete ranked[k]; },
    tick(dt: number) {
      t += dt; misfires.tick(dt); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); }
      tickCalls(dt); tickGoals();
      if (flightGoalsT > 0) { flightGoalsT -= dt; const z = o.zip(); g.label('goals-flight', flightGoalsT > 0 && !g.cardOpen ? flightGoals : null, lift.copy(z).setY(z.y + L.goals.flightUp)); }
    },
    /** tests: what was called out, where, and whether it was clear of Zip and every prompt */
    get log() { return log.slice(); },
  };
  /** one line: what became of the callout `tag`, or why it has not shown (for the flow check's detail) */
  const why = (tag: string): string => {
    const f = fate.get(tag), now = `stageBusy=${o.stageBusy()} rising=${+o.pealFx.rising.toFixed(1)} choiceUp=${!!o.quiet?.()} t=${+t.toFixed(1)}`;
    if (!f) return `never asked for (no timer set, not queued, not shown; ${now})`;
    const w = (x?: Waits) => x ? `waited: stage busy ${x.stage} s, another callout rising ${x.rising} s, a choice up ${x.quiet} s, no free place ${x.place} s` : '';
    if (f.state === 'timer') return `asked for at t=${f.since}, its delay ends at t=${f.due} (${now})`;
    if (f.state === 'shown') return `shown at t=${f.since}${f.end ? `, ended early: ${f.end === 'covered' ? 'something came up over it' : 'superseded by another rise'}` : ''}; ${w(f.waits)}`;
    if (f.state === 'dropped') return `dropped at t=${f.since}, ${f.waited} s after it was queued: ${f.reason} (${f.blockers} box(es) in the way); ${w(f.waits)}`;
    const c = queue.find(x => x.tag === tag), ahead = queue.indexOf(c!);
    return `queued since t=${f.since}${ahead > 0 ? `, behind ${ahead} other(s): ${queue.slice(0, ahead).map(x => x.tag).join(', ')}` : ''}; ${w(roundWaits(c && waitsOf.get(c)))}; now: ${now}; it is dropped after ${L.secs.wait} s without a free place`;
  };
  (window as unknown as { __vlLoud?: unknown }).__vlLoud = {
    why, get fates() { return Object.fromEntries(fate); }, get queue() { return queue.map(c => ({ tag: c.tag, since: queuedAt.get(c), waits: roundWaits(waitsOf.get(c)) })); },
    get found() { return Object.keys(misfires.state.found); }, get count() { return misfires.count; }, get total() { return misfires.total; },
    get calls() { return log.slice(); }, get dropped() { return dropped.slice(); }, get hits() { return misfires.log; }, seenAt: (s: string) => misfires.seenIds(s), clear: () => misfires.clear(),
    detour: (f: string, word: string, isle: string) => { const was = fan; fan = f; api.detour(word, isle); fan = was; },
    goals: (id: string) => stations.get(id)?.goals() ?? null, get flights() { return { ...flights }; },
    get banners() { return banners.slice(); },
    /** a banner's rows as its data has them (its station's, with the rows of the stations that join it after its
     *  finishing row): each one's goal and reason */
    bannerSpec: (id: string) => { const st = byId(id); if (!st) return null; const own = st.spec.stars.rows.map(rowSpec), k = st.spec.stars.rows.findIndex(r => !('done' in r));
      own.splice(k < 0 ? own.length : k, 0, ...allStations().filter(x => x.spec.stars.joins === id).flatMap(x => x.spec.stars.rows.map(rowSpec))); return own; },
    get combos() { return comboLog.slice(); }, get ranks() { return { ...ranked }; }, get best() { return { ...best }; }, score: (stop: string) => { const { r, ...x } = score(stop); void r; return x; },
  };
  return api;
}
export type Loud = ReturnType<typeof buildLoud>;
