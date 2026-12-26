// Who answers a made thing, and how (task CT1). A pure chooser over data: it holds no scene, no clock and no names of its own.
// Given a thing just made (what kind it is, what it can do, what was done to it) and the people near, it says who turns to it,
// what they do, whether anything is said, and who else shows they have seen it. The same reply never comes twice running, the
// odd thing is noticed, and a want somebody has spoken is answered first. One voice at a time: a line waits for the one before it, or
// is not said, and what can be heard only once is never spent on a moment when it could not be. Some words are met with silence, whatever
// was done to them (`natures`). A game brings the people, the replies and the wants.
//   made(thing, people, now, o)   a thing was made or changed: the replies (null: nobody near has anything to do about it)
//   due(now, hero, people, o)     something a person does unasked now, or a want they speak (null: nothing yet)
//   tick(now, dt, hero, people)   time passing: a want nobody answers is let go
//   facts                         when a want was asked, answered, and whether one is open (another scene's clock reads them)
import { meets, type Props } from './word-kind';

type V2 = [number, number];
/** a thing made, or changed by an act (`act`: absent as it is first made) */
export interface MadeThing { word: string; kind: string; props: Props; facts: Record<string, number>; at: V2; act?: string;
  /** made and changed in one breath: it counts as made, and gets one answer */ fresh?: boolean;
  /** the kind of every word of the line it was made with, each by itself, before any float or size was laid on it */ natures?: string[];
  /** the line's other words */ also?: string[];
  /** false: a word nobody has sorted. It could be anything, somebody's people or somebody's grief: it is never odd, and nobody speaks about it */ known?: boolean }
export interface Person { id: string; at: V2 }
/** a thing said: `how` directs the voice, `after` s from the reply's start */
export interface Said { who: string; text: string; how: string; after?: number; /** (task FW1) it stands in the air at least so many s, and is a line of the scene's own, not one in passing */ stands?: number }
/** which things something is about: every field that is there must hold (none: any thing) */
export interface About { words?: string[]; kinds?: string[]; not?: string[]; when?: Record<string, number>; /** at most: every one of these is under its number */ below?: Record<string, number>; act?: string | string[]; odd?: boolean; /** one of these was said with it */ also?: string[] }
/** a reply: who, to what, what they do (`do`: the game's own performance, untouched here) and what they say */
export interface Reply<D> extends About {
  id: string; who: string; do: D; say?: Said[];
  /** others who must be near for it, and what they do in it */
  with?: { who: string; do: D }[];
  /** given once and never again; the thing goes with them; only once so many things have been made */
  once?: boolean; keeps?: boolean; after?: number;
  /** how near the thing must be to them (m; else the spec's) */
  near?: number;
  /** in a want: it is met by this; or this is one piece of it, by name */
  settles?: boolean; piece?: string;
  /** nobody else shows anything, and no want takes it for its own */
  alone?: boolean;
}
/** something somebody wants. `whole`: so many different pieces settle it, with a reply of its own. `patience`: replies before it is let go */
export interface Want<D> { id: string; who: string; replies: Reply<D>[]; patience: number; near: number; /** (task FW1) what was made is seen from so far (m; else `near`) */ sees?: number; whole?: { pieces: number; reply: Reply<D> } }
/** something a person does unasked when the hero is near: `opens` a want; `kept` only by one who keeps a thing (`kinds` are then the
 *  kept thing's), and `since` s after they took it. `from`: not before so many s, or `made` things made; `every` s again (absent: once) */
export interface Turn<D> { id: string; who: string; near: number; do: D; say?: Said[]; with?: { who: string; do: D }[]; opens?: string; kept?: boolean; since?: number; kinds?: string[]; from?: number; made?: number; every?: number;
  /** only so many s after that other turn (never before it) */ behind?: { id: string; secs: number };
  /** it comes before others as if he stood so many m nearer; and never while a want is open (its people may be needed) */ pull?: number; clear?: boolean }
/** what makes a thing odd: each rule that holds adds to it, and at 1 it is */
export interface OddRule extends About { add: number }
export interface TownSpec<D> {
  replies: Reply<D>[]; wants: Want<D>[]; turns: Turn<D>[]; odd: OddRule[];
  /** near: how near one must be to answer (m); quiet: s between two spoken replies; gap: s between two unasked things; others: how many more
   *  show they have seen it, wordlessly; wantGap: s between a want settled or let go and the next */
  near: number; quiet: number; gap: number; others: number; wantGap: number;
  /** again: s before the same words may be heard again (the gesture may come); wait: s a line may wait for the one before it (else it is not said);
   *  line: s a line takes, by its text; letGo: s an unanswered want stays open while its people could speak; leave: or he is so many times its reach away */
  again: number; wait: number; line: (text: string) => number; letGo: number; leave: number;
  /** after a word met with silence: s in which nobody does anything unasked, and in which nobody asks for anything */
  hushed: { all: number; wants: number };
  /** kinds nobody answers, whatever is asked for or going on: no words, no gesture, and it is no part of anything */
  silent?: string[];
  /** and single words, whatever their kind */
  silentWords?: string[];
}
export interface Answer<D> { reply: Reply<D>; say: Said[]; /** it had words, and they were kept back */ hushed: boolean; /** s until its words may start (somebody is still speaking) */ wait: number }
export interface Heard<D> { first: Answer<D>; others: Reply<D>[]; odd: boolean; want: string | null; settled: boolean }

const far = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** does a thing answer to this description (`odd` as reckoned) */
export function about(d: About, t: MadeThing, odd: boolean) {
  if (d.words && !d.words.includes(t.word)) return false;
  if (d.kinds && !d.kinds.includes(t.kind)) return false;
  if (d.not?.includes(t.kind)) return false;
  if (d.odd !== undefined && d.odd !== odd) return false;
  if (d.also && !d.also.some(w => t.also?.includes(w))) return false;
  if (d.act ? !t.act || ![d.act].flat().includes(t.act) : false) return false;
  if (d.below && Object.entries(d.below).some(([k, x]) => (t.facts[k] ?? t.props[k] ?? 0) >= x)) return false;
  return !d.when || meets(t.props, d.when, t.facts);
}

export function createWhoAnswers<D>(spec: TownSpec<D>) {
  const said = new Map<string, number>(), heardAt = new Map<string, number>(), turned = new Map<string, number>(), kept = new Map<string, { thing: MadeThing; at: number }>();
  let last = '', lastWho = '', floor = -1e9, turnAt = -1e9, count = 0, still = -1e9;
  let open: { want: Want<D>; pieces: Set<string>; replies: number; asked: number; answered: number | null; idle: number } | null = null, closedAt = -1e9;
  let askAt: number | null = null, answerAt: number | null = null, stirAt: number | null = null;
  /** the last unasked thing with its words, until they are heard: it can be taken back whole */
  let unsaid: { id: string; was: number | undefined; opened: boolean; floor: number; turnAt: number; ask: number | null; stir: number | null; heard: [string, number | undefined][] } | null = null;
  const settled = new Set<string>();
  const isOdd = (t: MadeThing) => t.known !== false && spec.odd.reduce((n, r) => n + (about(r, t, false) ? r.add : 0), 0) >= 1 - 1e-6;
  const isSilent = (t: MadeThing) => [t.kind, ...(t.natures ?? [])].some(k => spec.silent?.includes(k)) || [t.word, ...(t.also ?? [])].some(w => spec.silentWords?.includes(w));
  /** its words were heard not long ago */
  const stale = (say: Said[] | undefined, now: number) => !!say?.some(l => now - (heardAt.get(l.text) ?? -1e9) < spec.again);
  /** each line after the one before it has ended */
  const spaced = (say: Said[]) => { let end = 0; return say.map(l => { const after = Math.max(l.after ?? 0, end); end = after + spec.line(l.text) + .25; return { ...l, after }; }); };
  const speak = (say: Said[], now: number, wait: number) => { for (const l of say) { heardAt.set(l.text, now); floor = Math.max(floor, now + wait + (l.after ?? 0) + spec.line(l.text)); } if (say.length) turnAt = now; };
  /** how closely a reply is about this thing: its own word most, then oddness, an act, its kind, what it can do; words that can be heard
   *  now before a gesture. Words that cannot be: the gesture may still do, but it is not the first choice */
  const closeness = (r: Reply<D>, aloud: boolean, now: number) => (r.say ? aloud && !stale(r.say, now) ? 14 : -10 : 0) + (r.keeps ? 60 : 0) + (r.words ? 40 : 0) + (r.also ? 20 : 0) + (r.odd ? 30 : 0) + (r.act ? 20 : 0) + (r.kinds ? 10 : 0) + 4 * Object.keys(r.when ?? {}).length;
  /** what comes once (a gift, a line) waits for a moment when its words can be heard; nobody speaks about a word nobody has sorted */
  const may = (r: Reply<D>, t: MadeThing, aloud: boolean, now: number) => !(r.id === last || (r.once && said.get(r.id)) || count < (r.after ?? 0) || (r.keeps && kept.has(r.who)) || ((r.once || r.keeps) && r.say && (!aloud || stale(r.say, now))) || (t.known === false && (r.say || r.keeps)));
  function best(list: Reply<D>[], t: MadeThing, odd: boolean, at: Map<string, V2>, near: number, skip: Set<string>, aloud: boolean, now: number) {
    let win: Reply<D> | null = null, top = -Infinity;
    for (const r of list) {
      const p = at.get(r.who); if (!p || skip.has(r.who) || !may(r, t, aloud, now)) continue;
      const d = far(p, t.at); if (d > (r.near ?? near) || r.with?.some(w => !at.has(w.who) || skip.has(w.who)) || !about(r, t, odd)) continue;
      const s = closeness(r, aloud, now) - 25 * (said.get(r.id) ?? 0) - (r.who === lastWho ? 8 : 0) - d;
      if (s > top) { top = s; win = r; }
    }
    return win;
  }
  /** a want's answers stand in the order they are written, the most particular first; one already given steps behind those not given yet */
  function inOrder(w: Want<D>, t: MadeThing, odd: boolean, at: Map<string, V2>, now: number) {
    let win: Reply<D> | null = null, top = Infinity;
    w.replies.forEach((r, i) => {
      const p = at.get(r.who); if (!p || !may(r, t, true, now) || far(p, t.at) > (r.near ?? w.sees ?? w.near) /* (task FW1) */ || r.with?.some(x => !at.has(x.who)) || !about(r, t, odd)) return;
      const k = i + ((said.get(r.id) ?? 0) + (stale(r.say, now) ? 1 : 0)) * 1000; if (k < top) { top = k; win = r; }
    });
    return win as Reply<D> | null;
  }
  /** (task FW1) wants let go before they were met: what meets one still is that person's to answer, not a passer-by's */ const lapsed = new Set<string>();
  const close = (now: number, met: boolean) => { if (!open) return; if (met) { settled.add(open.want.id); lapsed.delete(open.want.id); } else lapsed.add(open.want.id); /* (task FW1) */ closedAt = now; open = null; };

  return {
    get open() { return open?.want.id ?? null; },
    get settled() { return [...settled]; },
    /** for another scene's clock: when a want was last asked, last answered, when anybody last did something unasked; and the one open now */
    get facts() { return { askAt, answerAt, turnAt: stirAt, want: open ? { asked: open.asked, answered: open.answered !== null } : null }; },
    kept: (who: string) => kept.get(who)?.thing ?? null,
    odd: isOdd, silent: isSilent,
    /** somebody else is speaking until then (a voice this does not direct) */
    speaking(until: number) { floor = Math.max(floor, until); },
    /** its first words are out */
    heard() { unsaid = null; },
    /** something was made before anybody had opened their mouth: what they were about to say or ask was never said, and may come another time */
    withdraw() {
      if (!unsaid) return false; const u = unsaid; unsaid = null; if (u.was === undefined) turned.delete(u.id); else turned.set(u.id, u.was);
      for (const [text, at] of u.heard) if (at === undefined) heardAt.delete(text); else heardAt.set(text, at);
      floor = u.floor; turnAt = u.turnAt; stirAt = u.stir; if (u.opened) { open = null; askAt = u.ask; } return true;
    },
    /** the want is dropped with no word about it (the scene moves on) */
    drop(now: number) { close(now, false); },
    /** a want nobody answers is let go: after `letGo` s in which its people could have been answered, or when he is well away. Time under
     *  `hush` does not count. One that was answered is let go the same way, from its last answer */
    tick(now: number, dt: number, hero: V2, people: Person[], o: { hush?: boolean } = {}) {
      if (!open || o.hush) return; open.idle += dt;
      const p = people.find(x => x.id === open!.want.who); if (open.idle >= spec.letGo || (p && far(p.at, hero) > open.want.near * spec.leave)) close(now, false);
    },
    /** `hush`: somebody else has the floor: nothing is said, and nothing is spent that can be heard only once */
    made(t: MadeThing, people: Person[], now: number, o: { hush?: boolean } = {}): Heard<D> | null {
      if (isSilent(t)) { still = now; return null; }
      if (!t.act || t.fresh) count++;
      const odd = isOdd(t), at = new Map(people.map(p => [p.id, p.at] as const)), wait = Math.max(0, floor - now + .3);
      // `soon`: a want's answer, or a gift, may wait for the line before it; anything else needs quiet round it
      const soon = !o.hush && wait <= spec.wait, aloud = !o.hush && now - floor >= spec.quiet;
      let r: Reply<D> | null = null, want: string | null = null, met = false;
      const own = best(spec.replies.filter(x => x.alone), t, odd, at, spec.near, new Set(), aloud, now);
      const gift = own ? null : best(spec.replies.filter(x => x.keeps), t, odd, at, spec.near, new Set(), soon, now);
      // (task FW1) the thing that meets a want may wait longer for the voice before it, and meets it also when the want had been let go
      const later = !o.hush && wait <= spec.wait * 2;
      if (!open && later && !own) for (const id of lapsed) { const W = spec.wants.find(x => x.id === id), a = W && !settled.has(id) ? inOrder(W, t, odd, at, now) : null; if (a?.settles) { open = { want: W!, pieces: new Set(), replies: 0, asked: now, answered: null, idle: 0 }; break; } }
      const w0 = open && later && !own ? inOrder(open.want, t, odd, at, now) : null, w = w0 && (soon || w0.settles) ? w0 : null;   // (task FW1)
      // what was asked for by name, or meets the want, is not carried off as a gift; nor is anything by one who only takes it for want of better (`after`)
      if (own) r = own;
      else if (gift && !(w && (w.words || w.act || w.settles || gift.after))) r = gift;
      else if (open && w) {
        r = w; want = open.want.id; open.replies++; open.idle = 0; open.answered = answerAt = now; if (r.piece) open.pieces.add(r.piece);
        const W = open.want.whole; if (W && r.piece && open.pieces.size >= W.pieces) { r = W.reply; met = true; }
        met ||= !!r.settles; if (met || open.replies >= open.want.patience) close(now, met);
      }
      r ??= best(spec.replies.filter(x => !x.keeps && !x.alone), t, odd, at, spec.near, new Set(), aloud, now);
      if (!r) return null;
      const ok = (want ? later : r.keeps ? soon : aloud) /* (task FW1) */ && !stale(r.say, now), say = ok ? spaced(r.say ?? []) : [], hold = say.length ? wait : 0;
      said.set(r.id, (said.get(r.id) ?? 0) + 1); last = r.id; lastWho = r.who; speak(say, now, hold);
      if (r.keeps) kept.set(r.who, { thing: { ...t, facts: { ...t.facts }, props: { ...t.props } }, at: now });
      const others: Reply<D>[] = [], skip = new Set([r.who, ...(r.with ?? []).map(x => x.who)]);
      // (the others show it without words: so never one whose words come once)
      while (!r.alone && others.length < spec.others) { const n = best(spec.replies.filter(x => !x.keeps && !x.with && !x.alone && !(x.once && x.say)), t, odd, at, spec.near, skip, false, now); if (!n) break; others.push(n); skip.add(n.who); }
      return { first: { reply: r, say, hushed: !!r.say?.length && !say.length, wait: hold }, others, odd, want, settled: met };
    },
    /** (task FW1) a scene of the game's own opens a want now, whatever the gaps are: with its words, or (`spoken` false) without them, for a thing made before anybody asked. The turn that would have asked for it is spent. Null: one is open already */
    ask(id: string, now: number, spoken = true): Turn<D> | null {   // (task FW1)
      const t = spec.turns.find(x => x.opens === id), w = spec.wants.find(x => x.id === id); if (!t || !w || open) return null; turned.set(t.id, now);   // (task FW1)
      const say = spoken ? spaced(t.say ?? []) : []; if (spoken) { turnAt = stirAt = now; speak(say, now, 0); } open = { want: w, pieces: new Set(), replies: 0, asked: now, answered: null, idle: 0 }; askAt = now; return { ...t, say };   // (task FW1)
    },   // (task FW1)
    /** (task FW1) the reply that meets the whole of a want, given now though its parts are not all there; the want is met. Null: it was met before, or its words were heard */
    whole(id: string, now: number): Reply<D> | null { const w = spec.wants.find(x => x.id === id)?.whole; if (!w || settled.has(id) || (open && open.want.id !== id) || stale(w.reply.say, now)) return null; if (open) close(now, true); else { settled.add(id); closedAt = now; } turnAt = stirAt = now; const say = spaced(w.reply.say ?? []); speak(say, now, 0); return { ...w.reply, say }; },   // (task FW1)
    /** (task FW1) a scene has somebody do what they would have done unasked: now, and not again by themselves */
    turn(id: string, now: number): Turn<D> | null { const t = spec.turns.find(x => x.id === id); if (!t || turned.has(id)) return null; turned.set(id, now); const say = spaced(t.say ?? []); turnAt = stirAt = now; speak(say, now, 0); return { ...t, say }; },   // (task FW1)
    /** what somebody does or asks, unasked, as he comes by */
    due(now: number, hero: V2, people: Person[], o: { hush?: boolean } = {}): Turn<D> | null {
      if (o.hush || now - turnAt < spec.gap || now - floor < spec.quiet || now - still < spec.hushed.all) return null;
      const at = new Map(people.map(p => [p.id, p.at] as const)); let win: Turn<D> | null = null, top = Infinity;
      for (const t of spec.turns) {
        const p = at.get(t.who), was = turned.get(t.id), k = kept.get(t.who);
        if (!p || t.with?.some(w => !at.has(w.who)) || (was !== undefined && (t.every === undefined || now - was < t.every))) continue;
        if (now < (t.from ?? 0) && count < (t.made ?? Infinity)) continue; if (t.clear && open) continue;
        if (t.behind && now - (turned.get(t.behind.id) ?? Infinity) < t.behind.secs) continue;
        if (t.kept && (!k || now - k.at < (t.since ?? 0) || (t.kinds && !t.kinds.includes(k.thing.kind)))) continue;
        if (t.opens && (open || settled.has(t.opens) || now - closedAt < spec.wantGap || now - still < spec.hushed.wants)) continue;
        // the nearest; one never seen before one seen; a kept thing before the rest; a want before a habit
        const d = far(p, hero); if (d > t.near) continue; const s = d + (was === undefined ? 0 : 20) - (t.kept ? 12 : 0) - (t.opens ? 6 : 0) + (t.kept && !t.kinds ? 3 : 0) - (t.pull ?? 0);
        if (s < top) { top = s; win = t; }
      }
      if (!win) return null;
      const say = stale(win.say, now) && win.every !== undefined ? [] : spaced(win.say ?? []), out = { ...win, say };
      unsaid = say.length && !win.kept ? { id: win.id, was: turned.get(win.id), opened: !!win.opens, floor, turnAt, ask: askAt, stir: stirAt, heard: say.map(l => [l.text, heardAt.get(l.text)]) } : null;
      turned.set(win.id, now); turnAt = stirAt = now; speak(say, now, 0);
      if (win.kept) for (const t of spec.turns) if (t.kept && t.who === win.who) turned.set(t.id, now);   // (one thing said about it, not every thing)
      if (win.opens) { const w = spec.wants.find(x => x.id === win!.opens); if (w) { open = { want: w, pieces: new Set(), replies: 0, asked: now, answered: null, idle: 0 }; askAt = now; } }
      return out;
    },
  };
}
export type WhoAnswers<D> = ReturnType<typeof createWhoAnswers<D>>;
