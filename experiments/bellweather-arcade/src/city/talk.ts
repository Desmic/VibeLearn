// (task SY1) Talking to him, in the powerful minutes: a line goes in at `hear`, and what `readSaid` made of it (src/city/said.ts) happens in the
// world with the play's own hands (`TalkHost`): things made and set on one another, the thing just made changed where it stands, more of it, a
// thing taken back into the hand as letters, a turn of the sky (src/city/word-weather.ts), an answer, or a look and nothing else.
import * as T from 'three';
import { sfx } from '../sfx';
import { readFree, type FreeRead, type UtterSpec } from '../kit/utter';
import type { WordKind } from '../kit/word-kind';
import type { LetterCreature } from '../kit/letter-creature';
import type { ThingWorld, Body } from '../kit/thing-world';
import { lettersHome, placeFollowers, spellAt, wordBody, type Homing } from '../kit/word-body';
import { seatOf } from '../kit/made-things';
import { bodyOf, graveOf, puzzledSort } from '../worlds/first-words-lexicon';
import { HUSHED, MORE, STUFF_COLOUR /* (task SY1, B2-01) */, TAKEN_BACK } from '../worlds/first-words-said';
import { saidReader, type There /* (task SY1, B1-03) */, type Said, type SaidLine, type SaidMods, type SaidThing } from './said';
import { buildWordWeather } from './word-weather';
import { bareGround, onStone } from './bare-isle'; import { WALL_WAY } from '../worlds/first-words-wall-way';   // (task ST4)

interface Size { r: number; lo: number; hi: number }
interface TMember { holder: T.Group; inner: T.Group; creature: LetterCreature | null; body: Body; base: number; s: Size; grow: { from: number; to: number; t: number; dur: number } | null; place: T.Vector3 | null }
export interface TThing { id: number; word: string; kind: string; painted: boolean; gone: boolean; t: number; members: TMember[]; props: Record<string, number>; facts: Record<string, number>; natures?: string[] }
/** what the play lends (city/play.ts; after the split city/play-making.ts) */
export interface TalkHost {
  spec: UtterSpec; kinds: WordKind; root: T.Object3D; camera: T.Camera; world: ThingWorld; things: TThing[];
  zip: () => T.Vector3; ground: () => number; clock: () => number;
  /** he has all his words */ all: () => boolean;
  last: () => TThing | null; setLast: (t: TThing) => void;
  bark: (s: string, secs?: number) => void; later: (s: number, fn: () => void) => void; quietTown: () => void;
  makeCreature: (word: string, m: SaidMods, as: SaidThing) => void; makePainted: (r: FreeRead, word: string, m: SaidMods, as: SaidThing) => void;
  /** one more of a thing, in a place of its own */ another: (t: TThing, obj: T.Object3D, creature: LetterCreature | null, size: { radius: number; height: number }) => TMember;
  unmake: (t: TThing, toLetters: boolean) => void; act: (a: 'bigger' | 'smaller' | 'ride') => void;
  /** (task SY1, B2-01) what was joined out of a row has a body of its own making (city/join-place.ts): its word is not in the catalogue */ joins: () => { is(t: unknown): boolean; another(t: unknown): { body: T.Object3D; radius: number; height: number; creature: any }; recolour(m: { inner: T.Object3D }, colour: string): void };
  /** (task SY1, B1-07) it wears the maker's mark, on the body it has now */ wear: (m: TMember, t: TThing) => void;
  buildThing: (r: FreeRead) => { body: T.Object3D; height: number; radius: number }; burst: (at: T.Vector3, n: number, v: number, colour: string) => void;
}
const easeUp = (k: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
/** the tune the word "music" plays until the score has one of its own: steps of a scale over a low note, two bars */
const TUNE = [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 7, 12, 9, 7, 4, 2], NOTE = 392;

export function buildTalk(o: TalkHost) {
  const W = window as unknown as Record<string, any>, read = saidReader(o.spec, o.kinds), known = new Set(Object.keys(o.spec.lexicon)), home = lettersHome(o.root);
  const looks = new Map<TThing, { mods: SaidMods; phrase: string; means: string; as: SaidThing }>(), heard = new Map<string, number>(), log: { said: string; as: Said }[] = [];
  let quietAt = -1e9, gone: { word: string; at: number } | null = null, puzzled = 0, tookBack = false, companyT = 0, beatAt = -9, before: { text: string; at: number } | null = null;
  const v = new T.Vector3(), q = new T.Vector3();
  const hisHand = () => v.copy(o.zip()).setY(o.zip().y + 1.05);
  const weather = buildWordWeather({ root: o.root, camera: o.camera, ground: o.ground, walker: o.zip, mood: () => W.__vlMood ?? null, blow: d => o.world.blow(d),
    beat: (k, n) => { beatAt = o.clock(); for (const t of o.things) if (!t.gone) for (const m of t.members) if (!m.body.frozen) m.creature?.pulse(); sfx.bellAt(NOTE * Math.pow(2, TUNE[n % TUNE.length] / 12), .16 + .1 * k); },
    sound: (turn, on) => { if (on && turn === 'wind') sfx.whoosh(); }, taken: () => W.__vlRun?.phase === 'scene' || !!W.__vlFilm?.playing || !o.all() });

  // ── his line, said once ──
  function speak(l: SaidLine, after = 0) { if (!l.text) return; heard.set(l.text, (heard.get(l.text) ?? 0) + 1); heard.set(l.text.replace(/^[^.!?…]*/, ''), 1); const at = o.clock(); if (after) o.later(after, () => { if (quietAt <= at) o.bark(l.text, 3); }); else o.bark(l.text, 3); }
  /** no bright word for a while (a grave word: his head is the making's own business, it stays turned to the word) */
  function hush() { quietAt = o.clock(); o.quietTown(); }
  /** he turns to whoever spoke, and stays so a while */
  function keepCompany() { companyT = 3.4; hush(); }

  /** the letters a word is made of here (the play's creatureFor) */
  function body(word: string, kind: string, colour: string | null, seed: number, as?: SaidThing | null): LetterCreature {
    const means = as?.means ?? word.toLowerCase(), b = as?.body ?? bodyOf(means, kind), sort = kind === 'confused' ? puzzledSort(means).id : null, own = as?.natures.at(-1) ?? kind, grave = !!graveOf(means);   // (a grave word: letters at full size in its own colour, WK1)
    return wordBody({ word, plan: kind === 'floats' && own !== 'floats' && own !== 'still' ? 'balloon' : b.plan, colour: (grave ? null : colour) ?? b.colour, seed, follows: kind === 'follows' && !grave, full: grave, still: grave || kind === 'still' || own === 'still' && !as?.low, held: kind === 'eats', low: as?.low, manner: sort, like: o.zip, onNote: () => { if (o.all()) sfx.bellAt(587, .1); } });
  }
  /** a word that only stands there: nothing is done to it, and it goes without a sound */
  const stands = (t: TThing) => !!t.natures?.includes('still') || !!graveOf(looks.get(t)?.means ?? t.word), solemn = (t: TThing) => !!graveOf(looks.get(t)?.means ?? t.word) || !!looks.get(t)?.as?.low;
  /** he turns his head to it, and says nothing */
  function look(t: TThing) { const m = t.members[0], eyes = W.__vlZipLook as ((p: T.Vector3 | null) => void) | undefined; if (!m || companyT > 0 || W.__vlRun?.phase === 'scene') return; eyes?.(m.holder.position.clone().setY(m.holder.position.y + Math.min(1.3, m.s.hi * .6))); o.later(1.6, () => { if (companyT <= 0 && W.__vlRun?.phase !== 'scene') eyes?.(null); }); }
  /** (task FW1, G-ANSWER-3, -9) nothing there to do it to: he looks for it to one side and the other (or up, for a sky), then at whoever asked. No line, no hush */
  let round: { at: number; up: boolean } | null = null; const lookRound = (up = false) => { if (companyT > 0) return; round = { at: o.clock(), up }; if (o.clock() - quietAt >= HUSHED) sfx.hmm(); };
  function tickRound() { if (!round) return; const eyes = W.__vlZipLook as ((p: T.Vector3 | null) => void) | undefined, t = o.clock() - round.at, z = o.zip(); if (companyT > 0 || W.__vlRun?.phase === 'scene') { round = null; return; } if (t > 2.6) { round = null; eyes?.(null); return; }
    if (t > 1.7) eyes?.(o.camera.getWorldPosition(v).clone()); else if (round.up) eyes?.(new T.Vector3(z.x, z.y + 6, z.z).add(q.set(0, 0, -3).applyQuaternion(o.camera.getWorldQuaternion(new T.Quaternion())).setY(0))); else eyes?.(q.set(t < .85 ? -3 : 3, 0, 0).applyQuaternion(o.camera.getWorldQuaternion(new T.Quaternion())).setY(.5).add(z).clone()); }   // (task FW1, G-ANSWER-3)
  /** (task FW1, G-ANSWER-2) as many as there can be, or out over the water: they hop, and he looks at them */
  const stir = (t: TThing) => { if ((t.props.spans ?? 0) < .5) doing.set(t, { what: 'jump', until: o.clock() + 1.2 }); for (const m of t.members) m.creature?.pulse(); look(t); sfx.bellAt(784, .12); };
  /** (task ST4) what hangs over the water for him to ride is lent out (play-rides.ts takeThing) and not among the things: by its name it is meant too, while he is by it. (On his stone play-making.ts hears that itself) */
  const waits = () => onStone.on ? [] : [...new Set([...looks.keys(), o.last()])].filter((t): t is TThing => { const p = t && !t.gone && !o.things.includes(t) ? t.members[0]?.holder.position : null, z = o.zip(); return !!p && Math.hypot(p.x - z.x, p.z - z.z) < WALL_WAY.mark.far; });   // (task ST4)
  const standing = () => o.things.filter(t => !t.gone), near = () => standing().filter(t => !!bareGround(t.members[0].holder.position) === onStone.on) /* (task ST4, STONE-2) a name means what stands on the ground he is on: his stone, or the court */, byName = (w: string | null) => w ? waits().concat(near().reverse()).find(t => t.word === w) ?? null : o.last() && !o.last()!.gone ? o.last() : null;
  const reading = (t: TThing, m: SaidMods) => ({ ...readFree(o.spec, looks.get(t)?.phrase || t.word, { known }), count: 1, scale: m.scale, colour: m.colour, material: m.material, glow: m.glow } as FreeRead);
  const lookOf = (t: TThing) => { let l = looks.get(t); if (!l) looks.set(t, l = { mods: { scale: 1, colour: null, count: t.members.length, glow: 0, float: false, long: false, tiny: false, material: null }, phrase: t.word, means: t.word, as: null as unknown as SaidThing }); return l; };

  // ── things made, one on another ──
  const riders: { t: TThing; on: TThing; worn: boolean }[] = [];
  /** it is let go of what it stood on */
  function letDown(r: (typeof riders)[number]) { riders.splice(riders.indexOf(r), 1); if (!r.t.gone) for (const m of r.t.members) if (m.body.mode === 'owned') { m.body.mode = (r.t.props.flies ?? 0) >= .5 ? 'hover' : (r.t.props.floats ?? 0) >= .5 ? 'float' : r.t.kind === 'follows' ? 'follow' : 'ground'; m.body.landed = false; } }   // (task SY1, B1-03: from tickRiders)
  /** one set on another; a thing stands on one thing, and never on what stands on it */
  function seat(t: TThing | null, on: TThing | null, worn: boolean) { if (!t || !on || t === on || t.gone || on.gone) return; for (const r of [...riders]) if (r.t === t || r.t === on && r.on === t) letDown(r); riders.push({ t, on, worn }); }   // (task SY1, B1-03)
  function make(s: Extract<Said, { do: 'make' }>) {
    const before = byName(null), made: (TThing | null)[] = [], from = s.instead ? before : null; let at = 0;
    if (from) { const p = from.members[0].holder.position; o.burst(p.clone().setY(p.y + .8), 16, 1.2, '#fff2c8'); o.unmake(from, false); }
    const there = (n: number | 'last' | There | null) => n && typeof n === 'object' ? byName(n.there) : null, under = s.things.map(th => there(th.on)), lastUnder = there(s.lastOn), moved = (s.moved ?? []).map(m => ({ t: byName(m.word), m, on: there(m.on) }));   // (task SY1, B1-03: found before anything new bears the same name)
    // (what others stand on comes first)
    const order = s.things.map((_, i) => i).sort((a, b) => (typeof s.things[a].on === 'number' ? 1 : 0) - (typeof s.things[b].on === 'number' ? 1 : 0));
    for (const i of order) { const th = s.things[i], had = o.last();
      if (th.painted) { const r = { ...readFree(o.spec, th.phrase, { known }), scale: th.mods.scale, count: th.count, floating: th.mods.float } as FreeRead; if (th.mods.colour) r.colour = th.mods.colour; if (th.mods.material) r.material = th.mods.material as FreeRead['material']; o.makePainted(r, th.word, th.mods, th); }
      else o.makeCreature(th.word, th.mods, th);
      const t = o.last(); made[i] = t && t !== had ? t : null; if (!t || t === had) continue;
      looks.set(t, { mods: th.mods, phrase: th.phrase, means: th.means, as: th }); if (th.puzzled) puzzled++;
      if (th.line.text && at < 1) { speak(th.line, .1); at++; }   // (one remark a line, for the first that has one)
    }
    s.things.forEach((th, i) => { const t = made[i], on = th.on === 'last' ? before : typeof th.on === 'number' ? made[th.on] : under[i]; seat(t, on, typeof th.on === 'number' ? th.on < i : th.on === 'last' || !!th.on?.worn); });   // (task SY1, B1-03)
    for (const { t, m, on } of moved) seat(t, m.on === 'last' ? before : typeof m.on === 'number' ? made[m.on] : on, typeof m.on !== 'object' ? m.on === 'last' : m.on.worn);   // (task SY1, B1-03)
    if (s.lastOn !== null) seat(before, typeof s.lastOn === 'number' ? made[s.lastOn] : lastUnder, false);   // (task SY1, B1-03)
    const last = made[0] ?? moved[0]?.t; /* (task SY1, B1-03) */ if (last && !last.gone) o.setLast(last);   // ("it" is what the line was about)
    if (s.sky) weather.turn(s.sky.turn, s.sky.colour);
  }
  function tickRiders(dt: number) {
    for (const r of [...riders]) {
      if (r.t.gone || r.on.gone) { letDown(r); continue; }   // (task SY1)
      if (r.t.t < .35 || r.t.members.some(m => m.body.frozen)) continue;
      r.t.members.forEach((m, i) => { const b = r.on.members[Math.min(i, r.on.members.length - 1)], n = r.on.members.length > 1 ? 1 : r.t.members.length, k = b.holder.scale.x, size = m.s.r * (m.grow?.to ?? m.holder.scale.x), most = b.s.r * (b.grow?.to ?? k) * (r.worn ? .5 : .85) / Math.max(1, n * .7);
        if (m.body.mode !== 'owned') { m.body.mode = 'owned'; const to = m.holder.scale.x; if (size > most) m.grow = { from: to, to: (m.grow?.to ?? to) * Math.max(.3, most / size), t: 0, dur: .5 }; }
        const seat = !r.worn && seatOf(b.inner, q); if (!seat) q.copy(b.holder.position).setY(b.holder.position.y + b.s.hi * k * (r.worn ? .97 : b.creature ? .95 : .55));
        if (n > 1) { const a = b.holder.rotation.y, x = (i - (n - 1) / 2) * most * 1.7; q.x += Math.cos(a) * x; q.z -= Math.sin(a) * x; }
        q.y -= m.s.lo * m.holder.scale.x; const e = Math.min(1, dt * 9); m.holder.position.lerp(q, r.t.t < 1.2 ? e : Math.min(1, dt * 22)); if (!m.creature) m.holder.rotation.y = b.holder.rotation.y; });
    }
  }

  // ── the thing just made, changed where it stands ──
  function change(s: Extract<Said, { do: 'change' }>) {
    const t = byName(s.target); if (!t) return; const L = lookOf(t), m = L.mods; if (stands(t)) { if (s.act === 'ride') o.act('ride'); /* (task ST4, W1226-ST4-14) it cannot carry him; what can, by him or over the water, may */ return; } o.setLast(t);
    if (s.colour || s.material || s.glow) {
      if (s.colour) m.colour = s.colour; if (s.material) { m.material = s.material; if (!s.colour) m.colour = null; } if (s.glow) { m.glow = Math.max(1, s.glow); t.props.lights = Math.max(t.props.lights ?? 0, .7); }
      const paint = m.colour ?? '#ffe9b0';
      t.members.forEach((mm, i) => o.later(.12 + i * .06, () => { if (t.gone || mm.body.frozen) return; const p = mm.holder.position;
        if (mm.creature) { if (m.colour) mm.creature.setColour(m.colour); mm.creature.pulse(); }
        else if (o.joins().is(t)) { const c = m.colour ?? (m.material && STUFF_COLOUR[m.material]); if (c) o.joins().recolour(mm, c); }   // (task SY1, B2-01)
        else { const b = o.buildThing({ ...reading(t, m), scale: 1 }).body, was = mm.inner.children.slice(); for (const c of was) mm.inner.remove(c); mm.inner.add(b); (mm as { wings?: unknown }).wings = undefined; o.wear(mm, t); /* (task SY1, B1-07, B2-04) */ }
        const now = mm.grow?.to ?? mm.holder.scale.x, hs = mm.holder.scale; if (Math.abs(hs.x - hs.y) + Math.abs(hs.x - hs.z) < 1e-3) /* (task ST4, BACK-2) what lies over the gap is drawn out one way: it takes the colour and keeps its shape */ mm.grow = { from: now * .8, to: now, t: 0, dur: .45 };
        for (const h of [.25, .75]) o.burst(q.copy(p).setY(p.y + (mm.s.lo + (mm.s.hi - mm.s.lo) * h) * now).clone(), 9, .9, paint); }));
      sfx.pop();
    }
    if (s.float) for (const mm of t.members) { t.props.floats = Math.max(t.props.floats ?? 0, .8); if (mm.body.mode === 'ground' || mm.body.mode === 'follow') { mm.body.mode = 'float'; mm.body.offset = new T.Vector3(); mm.body.home.copy(mm.holder.position); mm.place = null; } }
    if (s.act && !(s.act === 'ride' && s.float)) o.act(s.act);
  }
  function more(s: Extract<Said, { do: 'more' }>) {
    const t = byName(s.target); if (!t) return; o.setLast(t); const L = lookOf(t), m = { ...L.mods, colour: s.colour ?? L.mods.colour }, n = Math.min(s.n ?? Math.max(0, 12 - t.members.length), MORE.most - t.members.length);
    if (stands(t)) return; if (!o.things.includes(t) /* (task ST4, RING-4) */ || n <= 0) return stir(t);   // (task FW1, G-ANSWER-2)
    for (let i = 0; i < n; i++) o.later(i * .13, () => { if (t.gone || !o.all()) return; const seed = t.id * 13 + t.members.length; let mm: TMember;
      if (o.joins().is(t)) { const b = o.joins().another(t); mm = o.another(t, b.body, b.creature, b); const c = m.colour ?? (m.material && STUFF_COLOUR[m.material]); if (c) { if (b.creature) b.creature.setColour(c); else o.joins().recolour(mm, c); } }   // (task SY1, B2-01)
      else if (t.painted) { const b = o.buildThing({ ...reading(t, m), scale: 1 }); mm = o.another(t, b.body, null, b); } else { const c = body(t.word, t.kind, m.colour, seed, L.as); mm = o.another(t, c.root, c, c.extent); }
      if (mm.grow) mm.grow.dur = .5; /* (task SY1, B1-08) what comes in light has its size at once */ const p = mm.holder.position; o.burst(p.clone().setY(p.y + .5), 6, .7, m.colour ?? '#fff2c8'); t.facts.count = t.members.length; sfx.pop(); });
  }

  // ── taken back: it draws in, and its letters go into his hand, the last one first ──
  function takeBack(t: TThing, tell: SaidLine | null) {
    const calm = stands(t);   // (a word that only stood there goes as it came: no sparks, no sound, no word of his)
    const all: Homing[] = [], n = t.members.length; t.members.forEach((m, i) => { if (i > 3) return; const p = m.holder.position, k = m.holder.scale.x; all.push(...(m.creature ? m.creature.pieces().map(c => ({ ch: c.ch, at: c.at.clone(), size: .8 * Math.min(1.4, k) })) : spellAt(t.word, p.clone().setY(p.y + (m.s.lo + m.s.hi) / 2 * k), o.camera, Math.max(1.1, Math.min(2.4, m.s.r * k * 1.8))))); });
    const colour = lookOf(t).mods.colour ?? looks.get(t)?.as?.body.colour ?? '#ffe9b0'; if (!calm) for (const m of t.members) { const p = m.holder.position; o.burst(p.clone().setY(p.y + m.s.hi * m.holder.scale.x * .5), n > 4 ? 4 : 10, .8, colour); }
    gone = calm ? null : { word: t.word, at: o.clock() }; if (solemn(t)) hush(); looks.delete(t); o.unmake(t, false); if (!calm) sfx.scatter();
    home.go(all.slice(0, 40), colour, () => hisHand().clone(), () => { if (calm) return; sfx.pop(); if (tell) speak(tell); });
  }
  function undo(s: Extract<Said, { do: 'undo' }>) {
    if (s.target === null) { speak(s.line); lookRound(); /* (task FW1, G-ANSWER-9) */ return; }
    const list = s.target === 'all' ? standing().reverse() : [byName(s.target === 'last' ? null : s.target)].filter((t): t is TThing => !!t);
    list.forEach((t, i) => o.later(i * .22, () => { if (t.gone) return; const tell = !tookBack && i === 0 && !stands(t) && o.clock() - quietAt >= HUSHED; if (tell) tookBack = true; takeBack(t, tell ? { text: TAKEN_BACK[0], direction: TAKEN_BACK[1] } : null); }));
  }

  // ── a doing ──
  const doing = new Map<TThing, { what: string; until: number }>();
  function tickDoing() {
    for (const [t, d] of doing) { const left = d.until - o.clock(), off = t.gone || left <= 0, k = off ? 0 : Math.min(1, left * 2), c = o.clock();
      for (const m of t.members) { if (m.body.frozen) continue; const f = m.body.phase, low = (m.inner.userData.rest as number | undefined) ?? 0; /* (task SY1, B1-10) a bridge rests raised */ if (d.what === 'jump') m.inner.position.y = low + Math.abs(Math.sin(c * 5 + f)) * .7 * k; else if (d.what === 'dance') { m.inner.position.y = low + Math.abs(Math.sin(c * 6.2 + f)) * .16 * k; m.inner.rotation.z = Math.sin(c * 6.2 + f) * .16 * k; if (!m.creature) m.inner.rotation.y = Math.sin(c * 3.1 + f) * .6 * k; } else m.inner.rotation.z = Math.sin(c * 2.4) * .07 * k; if (d.what === 'sing' && !off && Math.random() < .02) m.creature?.pulse(); }
      if (off) doing.delete(t); }
  }

  const api = {
    /** (task SY1, B1-05) it stands on something he set it on: nobody else moves it */ seated: (t: unknown) => riders.some(r => r.t === t && !r.on.gone),
    body, weather, log, get busy() { return home.busy; }, get company() { return companyT > 0; },
    /** a line, in the player's words. False: not his to answer here (after the loss the play reads it as before) */
    hear(text: string): boolean {
      if (!o.all()) return false; const last = byName(null), c = o.clock();
      const heardWith = (all: TThing[]) => read(text, { last: last ? { word: last.word, means: looks.get(last)?.means, painted: last.painted, count: last.members.length, still: stands(last) } : null, before: before && c - before.at < 20 ? before.text : null, standing: all.map(t => ({ word: t.word, means: looks.get(t)?.means, painted: t.painted, count: t.members.length, still: stands(t) })), gone: gone ? { word: gone.word, ago: c - gone.at } : null, sky: weather.on, quietAgo: c - quietAt, heard: l => heard.get(l) ?? 0, puzzled });
      const out = waits(); let s = heardWith([...near(), ...out]); if (out.length && (s.do === 'make' || s.do === 'more')) s = heardWith(near());   // (task ST4) "ride the boat", "the boat, red", "undo the boat"; a new thing, or another one, is made as if nothing waited
      before = { text, at: c };
      log.push({ said: s.do === 'nothing' || s.do === 'company' ? '' : text, as: s }); if (log.length > 60) log.shift();   // (a line met without a word is not kept)
      // (task ST1) "hello cat" with a cat standing there is said to that cat: it looks at him and hops, and there is no second one
      if (s.do === 'make' && s.things.length === 1 && /^(hello|hi|hey|good (morning|evening|night)|goodbye|bye)\b/i.test(text.trim())) { const t = byName(s.things[0].word); if (t && t.word === s.things[0].word && !stands(t)) {
        for (const m of t.members) { const z = o.zip(), p = m.holder.position; if (!m.body.frozen && m.body.mode !== 'owned') m.holder.rotation.y = Math.atan2(-(z.z - p.z), z.x - p.x); m.creature?.pulse(); o.burst(v.copy(p).setY(p.y + m.s.hi * .8).clone(), 5, .5, '#ffe2a0'); }
        doing.set(t, { what: 'jump', until: c + 1.6 }); look(t); sfx.bellAt(784, .12); return true; } }
      switch (s.do) {
        case 'nothing': if (s.why.startsWith('the guard')) api.quiet(); else if (s.why === 'no such sky') lookRound(true); /* (task FW1, G-ANSWER-9) */ return true;
        case 'left': { const t = byName(s.target); if (s.quiet) hush(); if (t) look(t); return true; }
        case 'company': keepCompany(); speak(s.line, .9); return true;
        case 'answer': if (s.line.text) speak(s.line, .25); if (s.why === 'more of nothing' || s.why === 'a change, and nothing to change') lookRound(); /* (task FW1, G-ANSWER-3) */ else if (!s.line.text) companyT = 1.6; return true;
        case 'make': make(s); if (s.things.some(t => graveOf(t.means))) hush(); else if (s.things.some(t => t.low)) keepCompany(); return true;
        case 'change': change(s); return true;
        case 'more': more(s); return true;
        case 'undo': undo(s); return true;
        case 'sky': if (s.turn) { if (weather.turn(s.turn, s.colour)) speak(s.line, .8); } else weather.letGo(); return true;
        case 'doing': if (s.who === 'zip') { W.__vlZipV3?.react?.(s.doing); speak(s.line, 1.1); } else { const t = byName(s.target); if (t && !stands(t)) doing.set(t, { what: s.doing, until: c + 7 }); } return true;
      }
    },
    /** a line the guard keeps silent about (dream.ts tells it; it never hands the line itself over): nothing bright for a while, and what danced stops */
    quiet() { hush(); before = null; weather.letGo(true); for (const d of doing.values()) d.until = Math.min(d.until, o.clock() + .5); },
    /** before the world moves */
    tick(dt: number) {
      const list = o.things.filter(t => !t.gone).flatMap(t => t.members.filter(m => m.body.mode === 'follow').map(m => ({ b: m.body, half: Math.min(1.8, m.s.r * (m.grow?.to ?? m.holder.scale.x)) }))); if (list.length) placeFollowers(list, o.zip(), o.camera);
      weather.tick(dt); home.tick(dt, o.camera); tickRiders(dt); tickDoing();
      for (const t of o.things) { const L = looks.get(t); if (L?.as?.doing && !L.as.doing.startsWith('·')) { doing.set(t, { what: L.as.doing, until: o.clock() + 12 }); L.as.doing = '·' + L.as.doing; } if (t.gone) looks.delete(t); }
      const b = easeUp(1 - (o.clock() - beatAt) / .4); if (beatAt > 0 && o.clock() - beatAt < .5) for (const t of o.things) if (!t.gone && !doing.has(t)) for (const m of t.members) if (!m.creature && !m.body.frozen && (t.props.spans ?? 0) < .5) m.inner.position.y = Math.max(0, b) * .07;
      tickRound();   // (task FW1, G-ANSWER-3)
      if (companyT > 0) { companyT -= dt; const eyes = W.__vlZipLook as ((p: T.Vector3 | null) => void) | undefined; if (W.__vlRun?.phase !== 'scene') eyes?.(companyT > 0 ? o.camera.getWorldPosition(new T.Vector3()) : null); }
    },
    dispose() { weather.dispose(); home.dispose(); },
  };
  return api;
}
export type Talk = ReturnType<typeof buildTalk>;
