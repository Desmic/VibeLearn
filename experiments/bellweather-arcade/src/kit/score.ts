// (task MU1: the whole file) A player for written music that lasts: pieces made of sections, each a few bars for several lines, that go round, take
// another way, let lines join and leave, and change on a bar. The caller gives an intensity (0 … 1) at any time: a line comes in at its next note
// once the intensity has reached it, so nothing starts in the middle of a phrase; a piece can also open its whole tone and level with it.
// Lines have one of three roles, so that a scene can take the music apart: the `tune` stops at once, what `moves` stops at the bar, the `bed` thins
// away last. Notes are sent about a second ahead on the audio clock, never on frames. Game-agnostic: the pieces and when they play are the game's.
import { createLoudness, type Loudness } from './loudness';
import { MADE_RANGE, createHall, createMadeBank, playMade, type MadeName } from './instruments';

/** a pitch: a MIDI note, a chord of them (rolled if the line says so), or a rest */
export type Note = number | number[] | null;
export type Role = 'tune' | 'moves' | 'bed';
export interface ScoreLine {
  inst: MadeName; role: Role;
  /** [pitch, beats, how hard 0 … 1 beside the line's own (default 1)]; the beats must fill the section */
  notes: [Note, number, number?][];
  /** how hard (0 … 1): loudness and brightness together */
  vel: number; pan?: number;
  /** how much goes to the hall (0 … 1; default .3) */
  send?: number;
  /** it joins as the intensity passes `from` (over `over`, default .12) and, if given, leaves as it passes `until` */
  from?: number; until?: number; over?: number;
  /** the share of the times round it is there at all (decided once a time) */
  chance?: number;
  /** seconds between the notes of a chord (a rolled hand) */ roll?: number;
  /** a struck note rings to this many beats, not its written length (the pedal) */ ring?: number;
  attack?: number; release?: number;
  /** a tune is played, not laid out: how far its player goes from the beat (seconds; default a little over the piece's `loose`) */ free?: number;
}
export interface Section { bars: number; lines: ScoreLine[]; /** where it goes next: one of these (default: the next in the piece's order) */ next?: string[] }
export interface Piece {
  tempo: number; /** beats in a bar */ meter: number; sections: Record<string, Section>;
  /** the way through; after the last it goes round from `loop` (an index), or ends if there is none */ order: string[]; loop?: number;
  /** a phrase of four bars leans on and holds back by this share (0: strict time) */ breathe?: number;
  /** small unevenness of a player's hands: seconds early or late at most (default .012) */ loose?: number;
  level?: number;
  /** with the intensity, from … to: the piece's level, and how open its tone is (Hz) */ swell?: [number, number]; open?: [number, number];
}
export interface PlayOpts { /** begin at this section (default: the first in the order) */ at?: string; fade?: number; delay?: number; level?: number; intensity?: number; pan?: number; /** quicker (over 1) or slower than written */ pace?: number; /** it comes in from so many dB under its level, over so many seconds */ grow?: [number, number] }

/** the ways a piece fails its own shape: a line that does not fill its bars, a note its instrument has not got, a way to nowhere */
export function pieceIssues(name: string, p: Piece) {
  const out: string[] = [];
  for (const id of p.order) if (!p.sections[id]) out.push(`${name}: no section ${id}`);
  for (const [id, s] of Object.entries(p.sections)) {
    for (const n of s.next ?? []) if (!p.order.includes(n)) out.push(`${name}/${id}: goes to ${n}, which is not on the way`);
    s.lines.forEach((l, i) => { const b = l.notes.reduce((a, n) => a + n[1], 0), r = MADE_RANGE[l.inst];
      if (Math.abs(b - s.bars * p.meter) > 1e-3) out.push(`${name}/${id}: line ${i} (${l.inst}) is ${b} beats of ${s.bars * p.meter}`);
      for (const [q] of l.notes) for (const m of q === null ? [] : Array.isArray(q) ? q : [q]) if (m < r[0] || m > r[1]) out.push(`${name}/${id}: ${l.inst} has no ${m}`); });
  }
  return out;
}
const T01 = (x: number) => Math.max(0, Math.min(1, x));
/** how the bars of a phrase lean on, then hold back */
const LEAN = [-.1, -.5, .05, 1];

export function createScore(ctx: BaseAudioContext, to: AudioNode, o: { hall?: { secs?: number; dark?: number; level?: number }; loud?: Loudness; ahead?: number; /** (AS1226-08) s written ahead in all, so a page that stands still for some seconds is not heard. What lies past `ahead` is taken back and written anew when the piece is asked for something else */ far?: number; random?: () => number } = {}) {   // (task MU1)
  const AHEAD = o.ahead ?? 1.1, FAR = Math.max(AHEAD, o.far ?? 6.5), rnd = o.random ?? Math.random, bank = createMadeBank(ctx), out = ctx.createGain(), sum = o.loud ? createLoudness(ctx, out, o.loud).input : out, hall = createHall(ctx, sum, o.hall); out.connect(to);   // (task MU1)
  type Bus = { g: GainNode; send: GainNode; role: Role };
  type Live = { name: string; p: Piece; opts: PlayOpts; k: number; dry: GainNode; tone: BiquadFilterNode; wet: GainNode; rise: GainNode[]; /** the bars written, the newest last */ ahead: Rec[]; redone: number; overEnd: number; /** lines asked for before their sounds had been made */ missed: Set<ScoreLine>; buses: Map<string, Bus>; i: number; id: string; bar: number; at: number; end: number; in: boolean[]; gone: Partial<Record<Role, boolean>>; done: boolean; leaving: boolean; stand: Partial<Record<Role, number>>; /** the bed's last chord of each line */ last: Map<ScoreLine, { ms: number[]; vel: number; end: number }> };   // (task MU1)
  type Rec = { at: number; i: number; id: string; bar: number; in: boolean[]; end: number; last: Live['last']; k: number; off: (() => void)[]; mine: Set<unknown> };   // (task MU1)
  let cur: Live | null = null; const old: Live[] = [];
  /** players sounding over time [from, until, how many]: what the score costs */
  let load: [number, number, number][] = [];   // (task MU1)
  const log: { t: number; piece: string; what: string }[] = []; let notes: { t: number; dur: number; m: number; inst: string; role: Role; vel: number; piece: string }[] = [];   // (task MU1)
  let keepNotes = false, dropped = 0;
  const say = (t: number, piece: string, what: string) => { if (log.length > 400) log.shift(); log.push({ t: +t.toFixed(2), piece, what }); };
  const busOf = (L: Live, l: ScoreLine) => { const send = l.send ?? .3, key = l.role + send; let b = L.buses.get(key); if (!b) { const g = ctx.createGain(), s = ctx.createGain(); s.gain.value = send; g.gain.value = L.stand[l.role] ?? 1; g.connect(L.dry); g.connect(s); s.connect(L.wet); L.buses.set(key, b = { g, send: s, role: l.role }); } return b; };
  /** 0 … 1: how much of a line is there at this intensity */
  const share = (l: ScoreLine, k: number) => { const w = l.over ?? .12; return (l.from === undefined ? 1 : T01((k - l.from) / w + .5)) * (l.until === undefined ? 1 : T01((l.until - k) / w + .5)); };
  /** the hand of whoever plays a tune: it leans on what is high and long, goes lightly over what is short, comes late to where it is going and early
   *  on the way there, and wanders a little, one note after another; never twice the same */
  const hands = new WeakMap<ScoreLine, { lo: number; hi: number; a: number; b: number }>(), top = (q: Note) => Array.isArray(q) ? Math.max(...q) : q ?? 0;
  const hand = (l: ScoreLine, q: Note, d: number, loose: number) => {
    let h = hands.get(l); if (!h) { const ps = l.notes.filter(n => n[0] !== null).map(n => top(n[0])); hands.set(l, h = { lo: Math.min(...ps), hi: Math.max(...ps), a: 0, b: 0 }); }
    h.a = .6 * h.a + .6 * (rnd() * 2 - 1); h.b = .6 * h.b + .6 * (rnd() * 2 - 1); const up = h.hi > h.lo ? (top(q) - h.lo) / (h.hi - h.lo) : .5, long = d >= 1.5, short = d <= .5, free = l.free ?? loose * 1.3;
    return { hard: 1 + .16 * (up - .5) + (long ? .05 : short ? -.1 : 0) + .09 * h.a, late: free * ((long ? .55 + .35 * up : short ? -.35 : 0) + .4 * h.b) };
  };
  const enter = (L: Live, id: string) => { L.id = id; L.bar = 0; L.in = L.p.sections[id].lines.map(l => l.chance === undefined || rnd() < l.chance); say(L.at, L.name, 'section ' + id); };
  const bar = (L: Live) => {
    const p = L.p, s = p.sections[L.id], b0 = L.bar * p.meter, spb = 60 / p.tempo / (L.opts.pace ?? 1) * (1 + (p.breathe ?? 0) * LEAN[L.bar % 4]), loose = p.loose ?? .012, now = ctx.currentTime, rec: Rec = { at: L.at, i: L.i, id: L.id, bar: L.bar, in: L.in, end: L.end, last: new Map(L.last), k: L.k, off: [], mine: new Set() }; L.ahead.push(rec);   // (task MU1)
    s.lines.forEach((l, li) => {
      if (!L.in[li] || L.gone[l.role]) return; let b = 0; const bus = busOf(L, l);
      for (const [q, d, hard] of l.notes) {
        const at = b; b += d; if (q === null || at < b0 - 1e-6 || at >= b0 + p.meter - 1e-6) continue;
        const k = share(l, L.k); if (k < .08) continue;
        const ms = Array.isArray(q) ? q : [q], by = l.role === 'tune' ? hand(l, q, d, loose) : null, t0 = L.at + (at - b0) * spb + (by ? by.late : (rnd() * 2 - 1) * loose), held = (l.ring ?? d) * spb;
        if (l.role === 'bed') L.missed.delete(l) /* (task MU1, AHEAD-2) a new chord: what the one before it lacked is past */, L.last.set(l, { ms, vel: T01(l.vel * (hard ?? 1) * Math.sqrt(k)) / (ms.length > 1 ? ms.length ** .3 : 1), end: t0 + held });
        ms.forEach((m, i) => { const t = t0 + i * (l.roll ?? 0); const late = Math.max(0, now - t); if (late > .03 && (l.role !== 'bed' || held < late + .5)) { dropped++; return; }   // (a chord that should be there already comes in now, for what is left of it) (task MU1)
          const vel = T01(l.vel * (hard ?? 1) * (by ? by.hard : .94 + rnd() * .12) * Math.sqrt(k)) / (ms.length > 1 ? ms.length ** .3 : 1), r = playMade(ctx, bank, bus.g, l.inst, m, Math.max(now, t), Math.max(.1, held - i * (l.roll ?? 0) - late), vel, (l.pan ?? 0) + (L.opts.pan ?? 0) + (ms.length > 1 ? (i / (ms.length - 1) - .5) * .3 : 0), { attack: l.attack, release: l.release, lead: !!by });   // (task MU1)
          if (r.players) { const a: [number, number, number] = [t, r.end, r.players], n = { t, dur: held, m, inst: l.inst, role: l.role, vel, piece: L.name }; load.push(a); rec.mine.add(a); rec.off.push(...r.off); L.end = Math.max(L.end, r.end); if (keepNotes) { notes.push(n); rec.mine.add(n); } } else { dropped++; if (l.role === 'bed') L.missed.add(l); } });   // (task MU1)
      }
    });
    L.at += spb * p.meter; L.bar++;
    if (L.bar >= s.bars) { let i: number; if (s.next?.length) i = p.order.indexOf(s.next[Math.floor(rnd() * s.next.length)]); else i = L.i + 1; if (i >= p.order.length) { if (p.loop === undefined) { L.done = true; return; } i = p.loop; } L.i = i; enter(L, p.order[i]); }
  };
  /** the bars that begin after `from` are taken back, as if they had not been written */   // (task MU1)
  const takeBack = (L: Live, from: number) => {   // (task MU1)
    const j = L.ahead.findIndex(r => r.at > from); if (j < 0) return; const r = L.ahead[j], out = L.ahead.splice(j);   // (task MU1)
    for (const x of out) for (const f of x.off) f(); load = load.filter(q => !out.some(x => x.mine.has(q))); if (keepNotes) notes = notes.filter(q => !out.some(x => x.mine.has(q)));   // (task MU1)
    for (let i = log.length - 1; i >= 0 && log[i].t > r.at + .005; i--) if (log[i].piece === L.name && log[i].what.startsWith('section ')) log.splice(i, 1);   // (task MU1)
    L.at = r.at; L.i = r.i; L.id = r.id; L.bar = r.bar; L.in = r.in; L.last = r.last; L.done = false; L.end = Math.max(r.end, L.overEnd);   // (task MU1)
  };
  /** the page stood still for longer than was written: the piece goes on from where it stopped, and the chord that lay under it is there again at once, coming in softly, not only at its next note */   // (task MU1)
  const again = (L: Live, only?: Set<ScoreLine>) => {   // (task MU1)
    const p = L.p, s = p.sections[L.id], b0 = L.bar * p.meter, spb = 60 / p.tempo / (L.opts.pace ?? 1), t = ctx.currentTime + .05; if (!L.bar) return;   // (task MU1)
    s.lines.forEach((l, li) => {
      if (l.role !== 'bed' || only && !only.has(l) || !L.in[li] || L.gone[l.role]) return; const k = share(l, L.k); if (k < .08) return; let b = 0, q: Note = null, hard = 1, next = s.bars * p.meter;   // (task MU1)
      for (const [n, d, h] of l.notes) { if (b >= b0 - 1e-6) { if (n !== null) { next = b; break; } } else { q = n; hard = h ?? 1; } b += d; }   // (task MU1)
      const dur = (next - b0) * spb + L.at - t; if (q === null || dur < .6) return; const ms = [q].flat();   // (task MU1)
      for (const m of ms) { const r = playMade(ctx, bank, busOf(L, l).g, l.inst, m, t, dur, T01(l.vel * hard * Math.sqrt(k)) / (ms.length > 1 ? ms.length ** .3 : 1), l.pan ?? 0, { attack: Math.max(.8, l.attack ?? 0), release: l.release }); if (r.players) { load.push([t, r.end, r.players]); L.end = Math.max(L.end, r.end); } }   // (task MU1)
    });
  };
  const shape = (L: Live, secs: number, t = ctx.currentTime /* (task MU1) */) => { const w = L.p.swell, f = L.p.open, k = L.k; if (L.leaving) return; L.dry.gain.setTargetAtTime((L.p.level ?? 1) * (L.opts.level ?? 1) * (w ? w[0] + (w[1] - w[0]) * k : 1), t, secs); L.wet.gain.setTargetAtTime((L.p.level ?? 1) * (L.opts.level ?? 1) * (w ? w[0] + (w[1] - w[0]) * k : 1), t, secs); if (f) L.tone.frequency.setTargetAtTime(f[0] * (f[1] / f[0]) ** k, t, secs); };
  /** what was still to come of a piece that goes is not in the log either */
  const unsay = (L: Live) => { for (let i = log.length - 1; i >= 0; i--) if (log[i].piece === L.name && log[i].t >= L.at - .005 && log[i].what.startsWith('section ')) log.splice(i, 1); };   // (task MU1)
  const fade = (L: Live, secs: number) => { const t = ctx.currentTime; takeBack(L, t + AHEAD); unsay(L); L.done = true; L.leaving = true; for (const g of [L.dry.gain, L.wet.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(0, t, Math.max(.01, secs / 4)); } L.end = Math.min(L.end, t + secs * 1.6 + .1); old.push(L); };   // (task MU1)
  const api = {
    /** have the sounds of these pieces worked out (well ahead; `now`: at once) */
    prepare(ps: Piece[], now = false) { const want: [MadeName, number][] = []; for (const p of ps) for (const s of Object.values(p.sections)) for (const l of s.lines) for (const [q] of l.notes) for (const m of q === null ? [] : Array.isArray(q) ? q : [q]) want.push([l.inst, m]); bank.ask(want, now); },
    get ready() { return bank.left === 0; }, get bytes() { return bank.bytes; },
    /** begin a piece; the one playing fades out under it over `fade` s */
    play(name: string, p: Piece, opts: PlayOpts = {}) {
      if (cur) { const was = cur; cur = null; fade(was, opts.fade ?? 1.5); }
      const t = ctx.currentTime, dry = ctx.createGain(), wet = ctx.createGain(), tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.Q.value = -3; tone.frequency.value = p.open ? p.open[0] : 11000;
      dry.gain.value = 0; wet.gain.value = 0; tone.connect(sum); const rise: GainNode[] = []; for (const [a, b] of [[dry, tone], [wet, hall.input]] as [GainNode, AudioNode][]) { if (!opts.grow) { a.connect(b); continue; } const g = ctx.createGain(); g.gain.setValueAtTime(10 ** (-opts.grow[0] / 20), t); g.gain.exponentialRampToValueAtTime(1, t + opts.grow[1]); a.connect(g); g.connect(b); rise.push(g); }   // (on nodes of its own, so a fade or a change of level in the middle of it is neither cut short nor cuts it)
      
      const L: Live = { name, p, opts, k: opts.intensity ?? 0, dry, wet, tone, rise, ahead: [], redone: -1, overEnd: 0, missed: new Set(), buses: new Map(), i: Math.max(0, p.order.indexOf(opts.at ?? p.order[0])), id: p.order[0], bar: 0, at: t + .06 + (opts.delay ?? 0), end: t, in: [], gone: {}, done: false, leaving: false, stand: {}, last: new Map() };   // (task MU1)
      const w = p.swell, v = (p.level ?? 1) * (opts.level ?? 1) * (w ? w[0] + (w[1] - w[0]) * L.k : 1); for (const g of [dry.gain, wet.gain]) g.setValueAtTime(v, t); if (p.open) tone.frequency.setValueAtTime(p.open[0] * (p.open[1] / p.open[0]) ** L.k, t);
      cur = L; say(L.at, name, 'begins'); enter(L, p.order[L.i]); return true;
    },
    /** 0 … 1; lines join and leave at their next notes, the tone and level (if the piece asks) move over about `secs` */
    intensity(k: number, secs = .8) { if (!cur || Math.abs(cur.k - T01(k)) < .004) return; cur.k = T01(k); shape(cur, secs / 3); },
    /** go to this section at the next bar not yet sent */
    go(id: string) { const from = ctx.currentTime + AHEAD; if (!cur || (cur.ahead.find(r => r.at > from)?.id ?? cur.id) === id || !cur.p.sections[id]) return; takeBack(cur, from); if (cur.id === id) return; const i = cur.p.order.indexOf(id); if (i < 0) return; cur.i = i; cur.done = false; enter(cur, id); },   // (task MU1)
    /** one line said once over whatever plays, now, at `tempo`: an answer to something just done. Nothing if nothing plays */
    over(l: ScoreLine, tempo: number, delay = 0) { const L = cur; if (!L || L.leaving) return; const spb = 60 / tempo, t0 = ctx.currentTime + .06 + delay, bus = busOf(L, l); let b = 0; say(t0, L.name, 'over it: ' + l.inst);
      for (const [q, d, hard] of l.notes) { const at = t0 + b * spb; b += d; if (q === null) continue; const by = hand(l, q, d, .02), t = Math.max(at + by.late, ctx.currentTime), ms = Array.isArray(q) ? q : [q]; for (const m of ms) { const vel = T01(l.vel * (hard ?? 1) * by.hard) / (ms.length > 1 ? ms.length ** .3 : 1), dur = (l.ring ?? d) * spb, r = playMade(ctx, bank, bus.g, l.inst, m, t, dur, vel, l.pan ?? 0, { attack: l.attack, release: l.release, lead: true }); if (r.players) { load.push([t, r.end, r.players]); L.end = Math.max(L.end, r.end); L.overEnd = Math.max(L.overEnd, r.end); if (keepNotes) notes.push({ t, dur, m, inst: l.inst, role: l.role, vel, piece: L.name }); } else dropped++; } } },   // (task MU1)
    /** stand back for something else (0 … 1 of each role), and come back (all 1) */
    back(k: Partial<Record<Role, number>>, secs = .8) { if (!cur || cur.leaving) return; cur.stand = k; for (const b of cur.buses.values()) b.g.gain.setTargetAtTime(k[b.role] ?? 1, ctx.currentTime, secs / 3); },
    /** the music goes apart: each role stops sending notes now and what still sounds of it is gone in that many seconds (a bed chord about to end is held on, so it does thin and is not cut) */
    leave(k: Record<Role, number>) { const L = cur; if (!L) return; cur = null; const t = ctx.currentTime; takeBack(L, t + AHEAD); unsay(L); say(t, L.name, 'leaves'); L.done = true; L.leaving = true; old.push(L); for (const b of L.buses.values()) b.g.gain.setTargetAtTime(0, t, Math.max(.02, k[b.role] / 4)); const till = t + k.bed * 1.4;   // (task MU1)
      for (const [l, c] of L.last) if (c.end > t + .1 && c.end < till - 1) for (const m of c.ms) { const r = playMade(ctx, bank, busOf(L, l).g, l.inst, m, Math.max(t, c.end - .35), till - Math.max(t, c.end - .35), c.vel, l.pan ?? 0, { attack: .5, release: .6 }); if (r.players) { load.push([t, r.end, r.players]); if (keepNotes) notes.push({ t: c.end, dur: till - c.end, m, inst: l.inst, role: l.role, vel: c.vel, piece: L.name }); } }
      L.end = t + Math.max(k.tune, k.moves, k.bed) * 1.7; },
    /** no more notes; what sounds rings out */
    finish() { if (cur) { takeBack(cur, ctx.currentTime + AHEAD); cur.done = true; } },   // (task MU1)
    stop(secs = 1.5) { if (!cur) return; const L = cur; cur = null; say(ctx.currentTime, L.name, 'stops'); fade(L, secs); },
    tick() {
      const t = ctx.currentTime;
      if (cur) { const L = cur; if (L.at < t - .4 && !L.done) { say(t, L.name, `held up ${(t - L.at).toFixed(1)} s`); L.at = t + .05; again(L);
          for (const g of [L.dry.gain, L.wet.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .012); } shape(L, .8, t + .05); }   // (task MU1) what stopped comes back in under itself, not at once at its full level   // (task MU1)
        if (L.missed.size && bank.left === 0) { if (!L.done) again(L, L.missed); L.missed.clear(); }   // (its sounds are there now: the chord that should be lying there comes in, not at its next note) (task MU1)
        // as full as it is asked to be now, in what is not yet at hand (task MU1)
        const stale = L.ahead.find(r => r.at > t + AHEAD && Math.abs(r.k - L.k) > .05); if (stale && t - L.redone > .4) { L.redone = t; takeBack(L, stale.at - .001); }   // (task MU1)
        while (!L.done && L.at < t + AHEAD) bar(L); if (!L.done && L.at < t + FAR && bank.left === 0) bar(L);   // (one of the far ones a tick: no tick writes them all) (task MU1)
        while (L.ahead.length > 1 && L.ahead[1].at < t) L.ahead.shift(); if (L.done && t > L.end + .1) { cur = null; old.push(L); say(t, L.name, 'has ended'); } }   // (task MU1)
      for (let i = old.length - 1; i >= 0; i--) if (t > old[i].end + 1) { const L = old[i]; for (const n of [L.dry, L.wet, L.tone, ...L.rise]) n.disconnect(); for (const b of L.buses.values()) { b.g.disconnect(); b.send.disconnect(); } old.splice(i, 1); }
      if (!keepNotes) while (load.length && load[0][1] < t) load.shift();
    },
    /** the most players (buffers, two for a wide sound) at once so far kept */
    get most() { const ev = load.flatMap(([a, b, n]) => [[a, n], [b, -n]] as [number, number][]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); let n = 0, m = 0; for (const [, d] of ev) { n += d; m = Math.max(m, n); } return m; },
    /** for a probe: keep every note sent */
    keep(v: boolean) { keepNotes = v; }, get notes() { return notes; }, get log() { return log; }, get dropped() { return dropped; },
    get playing() { return cur && !cur.done ? cur.name : cur ? cur.name : null; }, get section() { const t = ctx.currentTime; return cur ? cur.ahead.filter(r => r.at <= t + .1).pop()?.id ?? cur.id : null; }, get level() { return cur?.k ?? 0; },   // (task MU1)
    out,
  };
  return api;
}
export type Score = ReturnType<typeof createScore>;
