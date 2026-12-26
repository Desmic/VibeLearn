// The play's making (split from play.ts by task SP1; first owner: SY1): what a line says (acts, modifiers, the head word), the thing it
// makes, creature or painted, the acts on it, what it eats and puzzles over.
import { SAID_WAYS } from '../worlds/first-words-said-looks';   // (task ST1)
import * as T from 'three';
import { sfx } from '../sfx'; import { tell } from '../zp1-tells';   // (task ZP1)
import { materialOf } from '../worlds/first-words-sound';
import { dressMade, landingRings, makeMade, type Arrival } from '../kit/made-look'; import { MADE_LANDINGS, MADE_MARK, MADE_MARK_PLACES } from '../worlds/first-words-made-look';   // (task MW1)
import { graveOf as graveWord } from '../worlds/first-words-lexicon'; import { readWords as wordsOf } from '../kit/utter'; import { madeSound } from './living-sounds';   // (task SD1, MW1)
import { readFree, freeWords, type FreeRead } from '../kit/utter';
import { type Props } from '../kit/word-kind';
import { bodyOf } from '../worlds/first-words-lexicon';   // (task QM1, WK1-D5)
import type { LetterCreature } from '../kit/letter-creature'; import type { SaidThing } from './said';   // (task SY1)
import { outOf, type Size, type Spot } from './play-place';
import { glyph, HOLO } from '../kit/holo';
import { PLAY_ARCHETYPE_KIND, PLAY_MOVES_KIND, PLAY_BODIES, PLAY_ACTS, PLAY_LIMITS, PLAY_ACT_LOOK, PLAY_TOWN, PLAY_LINES, PLAY_NUMBERS } from '../worlds/first-words-play';
import { ZIP_MAKING } from '../worlds/zip-hero-look';
import type { TownThing } from './town-life';   // (task CT1)
import { askBack, layOn, onStone } from './bare-isle';   // (task ST4)
import type { Member, PlayCtx, Thing } from './play-ctx';   // (task SP1)


// ── reading a line: acts, modifiers, the head word ──
export type Mods = { scale: number; colour: string | null; count: number; glow: number; float: boolean; long: boolean; tiny: boolean };

export interface PlayMaking {
  lastMade: Thing | null;
  /** what is being said just now, for the things it makes */ saying: string;   // (task SV1)
  readonly addThing: (word: string, kind: string, props: Props, facts: Record<string, number>, painted: boolean, label: string) => Thing;   // (task JN1)
  readonly member: (t: Thing, obj: T.Object3D, creature: LetterCreature | null, at: T.Vector3, size: { radius: number; height: number }, base: number, yaw?: number, drop?: number, own?: any) => Member;   // (task JN1)
  readonly made: (t: Thing, at: T.Vector3) => void;   // (task JN1)
  /** (task MI1) what is his, counted from the hand-over; what `hersMakes(f)` makes is another's */
  readonly hisCounts: { made: number; acts: number; said: number; rows: number };   // (task MI1)
  readonly hersMakes: (f: () => void) => void;   // (task MI1)
  nRows: number;   // (task MI1)
  rowWords: number;   // (task MI1)
  /** (task CT1) the words of the line being made (a row sets them too) */
  saidWords: string[];
  readonly modsOf: (words: string[]) => Mods;
  readonly isMod: (w: string) => boolean;
  readonly isThing: (w: string) => boolean;
  readonly say: (text: string) => void;
  readonly spot: (radius: number) => T.Vector3;
  readonly wingsOf: (m: Member, at: number[]) => T.Object3D<T.Object3DEventMap>[];
  readonly creatureFor: (word: string, kind: string, colour: string | null, seed: number, still?: boolean /* (task QM1, WK1-D5) */, as?: SaidThing) => LetterCreature;   // (task SY1: `as`)
  readonly makeCreature: (word: string, m: Mods, as?: SaidThing) => void;   // (task SY1)
  readonly makePainted: (r: FreeRead, word: string, m: Mods, as?: SaidThing) => void;   // (task SY1)
  /** (task SY1) one more of a thing that stands there, in a place of its own */
  readonly another: (t: Thing, obj: T.Object3D, c: LetterCreature | null, size: { radius: number; height: number }) => Member;
  inRow: boolean;
  readonly unmake: (t: Thing, toLetters: boolean) => void;
  readonly act: (a: "bigger" | "many" | "ride" | "smaller") => void;
  readonly puzzled: Map<Thing, T.Mesh>;
  readonly tickKinds: (dt: number) => void;
  readonly tickMade: (dt: number) => void; readonly arrive: (m: Member, t: Thing, word: string, here?: boolean) => boolean;   // (task MW1)
  readonly tickStayBy: () => void;   // (task QM1, WK1)
}

export function buildMaking($: PlayCtx): PlayMaking {   // (task SP1)
  const o = $.o;   // (task SP1)
  let lastMade: Thing | null = null, ids = 1;
  let saying = '';   // (task SV1)
  function modsOf(words: string[]): Mods {
    const m: Mods = { scale: 1, colour: null, count: 1, glow: 0, float: false, long: false, tiny: false };
    for (const w of words) { const l = o.spec.lexicon[w] as any; if (PLAY_NUMBERS[w]) m.count = Math.max(m.count, PLAY_NUMBERS[w]); /* (task LN1: twelve lanterns were one) */ if (!l) continue;
      if (l.kind === 'size') { m.scale *= l.scale ?? 1; if (w === 'long') m.long = true; if (w === 'tiny' || (l.scale ?? 1) < .6) m.tiny = true; }
      else if (l.kind === 'colour') m.colour = l.colour; else if (l.kind === 'number') m.count = Math.max(m.count, l.count ?? 1);
      else if (l.kind === 'glow') m.glow = Math.max(m.glow, l.glow ?? 1); else if (l.kind === 'float') m.float = true; }
    if (words.includes('long')) m.long = true;
    return m;
  }
  const isMod = (w: string) => { const l = o.spec.lexicon[w] as any; return !!PLAY_NUMBERS[w] || (!!l && l.kind !== 'thing'); };
  const isThing = (w: string) => (o.spec.lexicon[w] as any)?.kind === 'thing';
  const PAINTED_TAILS = new Set(['moon', 'hat', 'ball', 'tree', 'house', 'bridge']);   // (task QM1, WK1-R5)

  // (task CT1) what the town is told of a thing: the kind of each word of the line by itself (before a float or a size), the other words, whether anybody has sorted it
  let saidWords: string[] = []; const saidOf = new Map<number, { natures: string[]; also: string[] }>();
  const townThing = (t: Thing): TownThing => { const S = saidOf.get(t.id) ?? { natures: saidWords.filter(w => !isMod(w)).map(w => $.kinds.kindOf(w).kind), also: saidWords.filter(w => w !== t.word) }; saidOf.set(t.id, S);
    return { id: t.id, read: { word: t.word, kind: t.kind, props: t.props, facts: t.facts, ...S, known: t.painted || $.kinds.kindOf(t.word).inSpace }, at: () => t.members[0].holder.position, body: () => t.gone ? null : t.members[0].holder as T.Object3D, take: () => { if (t.gone) return; t.gone = true; t.members.forEach((m, i) => { $.world.remove(m.body); if (i) m.holder.removeFromParent(); }); if (lastMade === t) lastMade = $.things.filter(x => !x.gone).slice(-1)[0] ?? null; } }; };   // (she keeps the body itself)
  /** the player's line, in the play's hands (dream.ts hands every unblocked line here) */
  let after: (() => void) | null = null;   // (task JB1) what follows a line once its thing is made (CT1's `beside`)
  function say(text: string) { after = null; sayLine(text); const f = after as (() => void) | null; after = null; f?.(); }   // (task JB1)
  function sayLine(text: string) {   // (task JB1)
    $.sayGen++; if (!hers) tell('said', { text }); /* (task ZP1) */
    if ($.inwardPlace.open) { $.inwardPlace.sayTyped(text); return; }   // (task PF3: here he can only say what is offered)
    if ($.phase === 'all' && !hers) { nSaid++; $.api.onSaid?.(text); }   // (task MI1) (task WO1) the run hears the first thing he says aloud once his words are back
    const words = freeWords(o.spec, text), content = words.filter(w => !$.fillers.has(w));
    saying = content.join(' ');   // (task SV1)
    $.pushRibbon(words.filter(w => !$.fillers.has(w)));
    if (content.length) $.lastSentence = content.slice(0, 6);
    // (task ST4) on his stone "ride", and its other words, is said to the thing that waits for him there, whatever he has made since
    if (onStone.on && $.phase === 'all' && !hers && words.some(w => PLAY_ACTS[w] === 'ride') && !/\b(don'?t|not|never|no|stop|wait)\b/i.test(text) && words.every(w => PLAY_ACTS[w] === 'ride' || $.fillers.has(w) || isMod(w) || onStone.waits.split(' ').includes(w))) { askBack(); return; }   // (task ST4)
    if ($.phase === 'all' && !hers) saidWords = content;   // (task FW1, WORDS-1) the line's other words, before the talk makes the thing itself: "scary dragon" was judged as a plain one
    if ($.phase === 'all' && $.talk.hear(text)) return;   // (task SY1)
    if ($.phase === 'lost') { const due = $.clock - lostLine > 6; $.dropLetters(text, () => $.bark(due ? PLAY_LINES.loose : '', 2.4)); lostLine = $.clock; return; }
    let usable = content;
    if ($.phase === 'words') {
      const bad = content.filter(w => !$.canUse(w)); usable = content.filter(w => $.canUse(w));
      const due = !usable.length && $.clock - lostLine > 8 && !$.barkedAt.has(PLAY_LINES['loose-2']) /* (task GI1: said once) */;   // (task SW3: his line comes once the word has its place, and takes its own clear of it)
      if (bad.length) $.dropLetters(bad.join(' '), due ? () => $.bark(PLAY_LINES['loose-2'], 2.4) : undefined); else if (due) $.bark(PLAY_LINES['loose-2'], 2.4);
      $.spendAll(usable.length);
      if (!usable.length) { lostLine = $.clock; return; }
    }
    saidWords = usable;   // (task CT1)
    // an act on what he made last
    const acts = usable.map(w => PLAY_ACTS[w]).filter(Boolean);
    if (acts.length && acts.length === usable.length && lastMade && !lastMade.gone) { act(acts[acts.length - 1]); return; }
    const mods = modsOf(usable);
    const heads = usable.filter(w => !isMod(w) && !(PLAY_ACTS[w] && usable.length > 1 && !isThing(w)));
    // (task QM1, WK1-R5: "full moon" is one word to him now, and lost the moon's picture) a joined name whose last word is painted appears as that. A short list: a hot dog is no dog
    const named = heads[heads.length - 1] ?? null, tail = named?.includes(' ') && !isThing(named) && $.kinds.kindOf(named).kind !== 'still' ? named.split(' ').pop()! : '';   // (task QM1, WK1-R5)
    const head = PAINTED_TAILS.has(tail) && isThing(tail) ? tail : named;   // (task QM1, WK1-R5)
    if ($.phase === 'words' && usable.length >= 2 && head && usable.some(isMod)) $.later(1.6, () => { if (!saidTwo) { saidTwo = true; $.bark(PLAY_LINES['two-words'], 2.6); } });
    const beside = () => { const a = head && usable.length > 1 ? usable.filter(w => PLAY_ACTS[w] && !isThing(w)).map(w => PLAY_ACTS[w]).pop() : null; if (a && a !== 'ride' && lastMade && !lastMade.gone) act(a); };   // (task CT1) "bigger kite": it is made, and then made bigger
    after = beside;   // (task JB1)
    if (head && $.makeNamed(head, mods, usable.filter(w => isMod(w) && !isThing(w)))) return;   // (task JN1: the name of a joined thing gives the thing)
    if (head && !isThing(head)) { makeCreature(head, mods); return; }
    // a painted thing (or modifiers alone: the catalogue's guess for them)
    const r = readFree(o.spec, [...usable.filter(w => isMod(w) && !(head && PLAY_NUMBERS[w])), ...(head ? [head] : [])].join(' '), { known: $.allKnown });
    if (!r.thing) { if (usable.length) makeCreature(usable[usable.length - 1], mods); return; }
    makePainted(r, head ?? r.thing, mods);
  }
  let lostLine = -99, saidTwo = false;

  // ── making ──
  /** (task ST4) him, and what stands on the ground: a row on the stone keeps clear of both */
  const taken = () => [{ x: o.zip().x, z: o.zip().z, r: .5 }, ...$.things.filter(t => !t.gone).flatMap(t => t.members.filter(m => m.body.mode === 'ground').map(m => ({ x: m.holder.position.x, z: m.holder.position.z, r: m.body.radius * .8 })))];   // (task ST4)
  function spot(radius: number) {
    const z = o.zip(), y = o.zipYaw(), fx0 = -Math.sin(y), fz0 = -Math.cos(y), d = Math.max(1.7, radius + 1.1);
    const free = (x: number, zz: number) => o.walkable(x, zz) && !$.things.some(t => !t.gone && t.members.some(m => m.body.mode !== 'hover' && m.body.mode !== 'float' && Math.hypot(m.holder.position.x - x, m.holder.position.z - zz) < (m.body.radius + radius) * .8));
    for (const [k, s] of [[1, 0], [1, 1], [1, -1], [1.4, 0], [1.3, 1.8], [1.3, -1.8], [.75, .8], [.75, -.8], [1.8, 0], [.5, 0]] as const) { const x = z.x + fx0 * d * k + fz0 * s, zz = z.z + fz0 * d * k - fx0 * s; if (free(x, zz)) return new T.Vector3(x, $.g(), zz); }
    for (const [k, s] of [[1, 0], [.75, .8], [.75, -.8], [.5, 0]] as const) { const x = z.x + fx0 * d * k + fz0 * s, zz = z.z + fz0 * d * k - fx0 * s; if (o.walkable(x, zz)) return new T.Vector3(x, $.g(), zz); }
    for (const [k, s] of [[0, 1.4], [0, -1.4], [-.25, 1.5], [-.25, -1.5], [-.8, 1], [-.8, -1]] as const) { const x = z.x + fx0 * d * k + fz0 * s, zz = z.z + fz0 * d * k - fx0 * s; if (o.walkable(x, zz)) return new T.Vector3(x, $.g(), zz); }   // (task PB1, BP1-D2) what is before him is shut: beside him
    return new T.Vector3(z.x + fx0 * d, $.g(), z.z + fz0 * d);
  }
  function wrap(obj: T.Object3D, at: T.Vector3, yaw: number, base: number) {
    const holder = new T.Group(), inner = new T.Group(); holder.add(inner); inner.add(obj); holder.position.copy(at); holder.rotation.y = yaw; holder.scale.setScalar(.01); holder.userData.saidThing = true; /* (task ST2) the Warden's scene keeps it out of the near pictures */ $.root.add(holder);
    return { holder, inner };
  }
  function addThing(word: string, kind: string, props: Props, facts: Record<string, number>, painted: boolean, label: string): Thing {
    const t: Thing = { id: ids++, word, kind, props, facts, members: [], painted, t: 0, gone: false, said: saying /* (task SV1) */, label };
    $.things.push(t); lastMade = t;
    // the far limit (nothing runs out here, but there is one): the oldest frays into its letters
    const live = $.things.filter(x => !x.gone); if (live.length > PLAY_LIMITS.maxThings) { const old = live.find(x => x !== t && x !== $.riding?.t && x !== $.catcher?.t && !$.ridePlace.spans(x) /* (task RD1, RD1-R4) */); if (old) unmake(old, true); }   // (task PL1: never the one that carries him or has the page)
    return t;
  }
  function wingsOf(m: Member, at: number[]) { if (!m.wings) { const ms: T.Object3D[] = []; m.inner.traverse(x => { if ((x as T.Mesh).isMesh) ms.push(x); }); m.wings = at.map(i => ms[i]).filter(Boolean); } return m.wings; }
  function member(t: Thing, obj: T.Object3D, creature: LetterCreature | null, at: T.Vector3, size: { radius: number; height: number }, base: number, yaw = o.zipYaw() + Math.PI / 2, drop = 1.1, own?: Size & { cx: number }) {
    const { holder, inner } = wrap(obj, at, yaw, base);
    const body = $.world.add(holder, t.props, t.kind, { radius: size.radius * base, height: size.height * base }, drop);
    const s = creature ? { r: Math.max(size.radius, creature.extent.length / 2), lo: 0, hi: size.height, cx: 0 } : own ?? $.measure(obj);
    const m: Member = { holder, inner, creature, body, base, grow: { from: .01, to: base, t: 0, dur: .55 }, s, place: null, slide: null };
    if (own) inner.position.x = -s.cx;   // (task LN1: a bridge stands about its middle)
    t.members.push(m); return m;
  }
  function creatureFor(word: string, kind: string, colour: string | null, seed: number, still = false, as?: SaidThing) {   // (task SY1)
    return $.talk.body(word, still && !as ? 'still' : kind, colour, seed, as);   // (task SY1; task QM1, WK1-D5: a still word is lettering, and nothing that lives)
  }
  function another(t: Thing, obj: T.Object3D, c: LetterCreature | null, size: { radius: number; height: number }) { t.anew = t.t; /* (task ST4) "many kites" to the one he has: said out here, it goes out over the water */   // (task SY1)
    const first = t.members[0], A = $.placed() ? $.placeAsk() : null, mm = member(t, obj, c, A ? first.holder.position.clone() : spot(size.radius), size, first.grow?.to ?? first.holder.scale.x, $.sideOn(), .6);   // (task SY1)
    if (A) { const p: { x: number; y: number; z: number; yaw?: number } = $.placeFor(A, $.sizeAt(mm), t.props); if (p.yaw !== undefined) mm.holder.rotation.y = p.yaw; mm.holder.position.x = p.x; mm.holder.position.z = p.z; $.settleAt(mm, p); }   // (task SY1)
    if (!c && $.spanning(t.props)) mm.inner.position.y = mm.inner.userData.rest = .06 - mm.s.lo; arrive(mm, t, t.word);   // (task SY1, B1-08, B1-10)
    return mm;
  }
  // ── (task MW1) every made thing wears the one mark and comes the one way (kit/made-look.ts); ?mark=0: as before ──
  const marks = new URLSearchParams(location.search).get('mark') !== '0', isGraveWord = (w: string) => !!graveWord(w) || !!graveWord(wordsOf(o.spec, w).at(-1)?.means ?? w); let ringsOf: ReturnType<typeof landingRings> | null = null;
  /** call it once a member stands where it goes and has its colours. `here`: it wears the mark and does not arrive (the many, all at once) */
  function arrive(m: Member, t: Thing, word: string, here = false) {
    if (!marks || isGraveWord(word) || (m.creature && t.natures?.includes('still'))) return false;   // (a grave word, or one that only stands there, is lettering: no light, no mark, no landing)
    const c = m.creature, air = $.airy(t.props), material = materialOf(t.word, t.kind), land = MADE_LANDINGS[material]; ringsOf ??= landingRings($.root);
    if (!here) { m.grow = null; m.holder.scale.setScalar(m.base); if (!air) { m.holder.position.y = $.g(); m.body.vel.set(0, 0, 0); m.body.landed = true; } }   // (it is there at its own size from the first moment; what it does before it lands is drawn, not moved)
    c?.tick(.001, o.camera, 0);
    m.made = makeMade({ obj: c ? c.root : m.inner.children[0], letters: c?.letters, look: MADE_MARK, place: MADE_MARK_PLACES[t.word], landing: land, weight: t.props.weight ?? .5, air, scale: m.base, here,
      dressed: c || here || m !== t.members[0] ? undefined : () => $.twin(m.inner.children[0].children[0] ?? m.inner.children[0]), onLand: a => landed(m, a, land.dust, land.puff) });
    if (!c && !here) o.compile(m.inner.children[0].children[0], word, { paint: false, along: m.made.along, secs: m.made.arrival.light / .45 });
    return true;
  }
  /** it is down: the ground answers, what is light beside it jumps, what is under it is flattened (kit/thing-world.ts) */
  function landed(m: Member, a: Arrival, dust: string, puff: number) {
    const p = m.holder.position, f = a.force; if (!a.air || f > .3) ringsOf!.land(p.clone().setY($.g()), m.s.r * m.base * .8, f * puff * (a.air ? .6 : 1), dust);
    if (!a.air) { m.body.landed = false; }   // (its weight is heard in madeSound, at `lands`: no thud of the play's own)
    if (f > .2) for (const u of $.things) if (!u.gone && (u.props.weight ?? .5) < .5) for (const q of u.members) if (q !== m && q.made && Math.hypot(q.holder.position.x - p.x, q.holder.position.z - p.z) < m.body.radius + q.body.radius + 2.5) q.made.nudge(f * (a.air ? .6 : 1));
  }
  /** each frame, after the letters are laid */
  function tickMade(dt: number) {
    ringsOf?.tick(dt); const z = o.zip(), h = innerHeight * Math.min(devicePixelRatio, 1.5);
    for (const t of $.things) if (!t.gone) for (const m of t.members) m.made?.tick(dt, h, SAID_WAYS[t.word]?.way === 'tag' ? 99 /* (task ST1) one that always keeps him company: its stroke rests, else it never would */ : Math.hypot(z.x - m.holder.position.x, z.z - m.holder.position.z));
  }
  function makeCreature(word: string, m: Mods, as?: SaidThing) {   // (task SY1)
    const grave = $.isGrave(as?.means ?? word) /* (task SY1: `means`) */;   // (task QM1, WK1) death, illness, grief: one, at full size, whatever else was said of it
    const k = $.kinds.kindOf(as?.means ?? word), kind = grave ? 'still' /* (task QM1, WK1) */ : as?.kind ?? (m.float && k.kind !== 'flies' ? 'floats' : k.kind) /* (task SY1) */, n = grave ? 1 : m.count /* (task QM1, WK1) */, props = $.kinds.propsOf(as?.means ?? word, kind) /* (task SY1) */;
    if (m.glow && !grave /* (task QM1, WK1) */) props.lights = Math.max(props.lights ?? 0, .6 + m.glow * .2);
    const base = grave ? 1 /* (task QM1, WK1) */ : Math.max(.35, Math.min(3, m.scale)) * (kind === 'bridges' && m.long ? 1.8 : 1) * (kind === 'confused' ? as?.body.scale ?? .6 : 1);   // (task SY1)
    const t = addThing(word, kind, props, { count: n /* (task QM1, WK1) */, long: m.long ? 1 : 0, tiny: m.tiny && !grave /* (task QM1, WK1) */ ? 1 : 0, big: base > 2 ? 1 : 0, scale: grave ? 1 : m.scale /* (task CT1) */ }, false, word); t.natures = as && !grave ? as.natures /* (task SY1) */ : [grave ? 'still' /* (task QM1, WK1) */ : k.kind];   // (task WK1) its word's own nature, whatever is laid on it: a floating coffin is still a coffin (read by kit/who-answers.ts)
    let lay: T.Vector3[] | null = null;   // (task ST4)
    const at = $.placed() ? new T.Vector3() : spot(1.2 * base), A = $.placed() ? $.placeAsk(t) : null;
    for (let i = 0; i < n /* (task QM1, WK1) */; i++) {
      const c = creatureFor(word, kind, m.colour, t.id * 7 + i, !!t.natures?.includes('still') /* (task QM1, WK1-D5) */, as /* (task SY1) */); if (A && !i && (c.plan === 'wall' || c.plan === 'deck') && c.extent.length * base > 3) { const B = $.placeAsk(t, c.extent.length / 2 * base); A.taken = B.taken; A.stands = B.stands; }   // (task WL1, WL1-R4) a word as wide as a wall takes its place, and the small things make way
      if (A) {   // (task LN1) each has a place of its own in the picture
        const k = base * (n > 1 /* (task QM1, WK1) */ ? .8 : 1), by = (window as any).__vlMira?.beside as { x: number; y: number; z: number } | null | undefined /* (task MI1) */, w = by ? { p: { ...by, x: by.x + i * .35, bad: 0 } as Spot, k: grave ? 1 /* (task JB1, MI1-D11) a grave word is never made smaller */ : Math.min(1, 1.3 / Math.max(.1, Math.max(c.extent.radius, c.extent.length / 2) * k), 1.9 / Math.max(.1, c.extent.height * k)) } : $.placeWhole(A, { r: (c.plan === 'wall' || c.plan === 'deck' ? c.extent.length / 2 : Math.max(c.extent.radius, c.extent.length / 2)) * k, lo: 0, hi: c.extent.height * k }, props, $.isGrave(word)), p = w.p, to = new T.Vector3(p.x, $.g(), p.z); if (!i) at.copy(to); $.noteAt(word, w);   // (task WL1)
        const mm = member(t, c.root, c, to, c.extent, k * w.k, p.yaw ?? $.sideOn()); if (c.plan === 'deck') mm.inner.position.x = -c.extent.length / 2; /* (task WL1: it lies about its middle, as a painted one does) */ $.settleAt(mm, p); $.takeUp(A, mm, mm.place!); if (!$.airy(props) && mm.s.r > 1.5) $.makeWay(mm, t); /* (task WL1) */ if (mm.body.mode === 'follow' && i) mm.body.offset = to.clone().sub(at); arrive(mm, t, word); /* (task MW1) */ continue;
      }
      if (!i && n > 1) lay = layOn(at, n, 1.3 * Math.max(1, base), taken());   // (task ST4)
      const off = lay ? lay[i].clone().sub(at) /* (task ST4) */ : n > 1 ? new T.Vector3((i - (n - 1) / 2) * 1.1, 0, (i % 2) * .8) : null;   // (task QM1, WK1)
      const mm = member(t, c.root, c, off ? at.clone().add(off) : at, c.extent, base * (n > 1 /* (task QM1, WK1) */ ? .8 : 1));
      if (off && (!lay || mm.body.mode === 'follow') /* (task ST4) */) mm.body.offset = off.clone(); arrive(mm, t, word);   // (task MW1)
    }
    made(t, at);
    if (!as /* (task SY1) */ && k.kind !== 'still' && !grave /* (task QM1, WK1) */) /* (task QM1, WK1-D9) "floating coffin" had his line about what floats */ $.bark($.fill(PLAY_LINES['creature-' + kind] ?? '', { w: word, k: kind }), 3);
  }
  function makePainted(r: FreeRead, word: string, m: Mods, as?: SaidThing /* (task SY1) */) {
    const spec = o.spec.things[r.thing!];
    let kind = (spec.archetype === 'carry' ? PLAY_MOVES_KIND[spec.moves ?? 'roll'] : PLAY_ARCHETYPE_KIND[spec.archetype]) ?? $.kinds.kindOf(r.thing!).kind;
    if (m.float && kind !== 'flies') kind = 'floats';
    const props = $.kinds.propsOf(r.thing!, kind);
    if (spec.archetype === 'carry') props.carries = 1;
    if (spec.archetype === 'span') props.spans = 1;
    if (m.glow || (r.glow ?? 0) > 0) props.lights = Math.max(props.lights ?? 0, .6);
    if (m.tiny) props.weight = Math.min(props.weight, .2);
    const t = addThing(r.thing!, kind, props, { count: Math.max(1, r.count ?? 1, m.count) /* (task PL1, CR3a-12: twelve were made and one counted) */, long: m.long ? 1 : 0, tiny: m.tiny ? 1 : 0, big: (r.scale ?? 1) > 2 ? 1 : 0, scale: r.scale ?? 1 /* (task CT1) */ }, true, r.thing!);
    const one = { ...r, count: 1 } as FreeRead; if (as) t.natures = as.natures; /* (task SY1) */ Object.assign(t, { weak: !!r.weak || !!spec.weak, material: r.material ?? null });   // (task RD1: SY1 carries these over)
    const n = Math.max(1, r.count ?? 1, m.count), A = $.placed() ? $.placeAsk(t) : null;
    let at: T.Vector3 | null = null, lay: T.Vector3[] | null = null /* (task ST4) */;
    for (let i = 0; i < n; i++) {
      const b = o.buildThing(one);
      if (A) {   // (task LN1) each has a place of its own in the picture; what flies starts at the ground under it, whole
        const s = $.measure(b.body); if (!i && $.spanning(props)) { const B = $.placeAsk(t, s.r); A.taken = B.taken; A.stands = B.stands; } /* (task WL1) */ const by = (window as any).__vlMira?.beside as { x: number; y: number; z: number } | null | undefined /* (task MI1) */, w = by ? { p: { ...by, x: by.x + i * .35, bad: 0 } as Spot, k: Math.min(1, 1.3 / Math.max(.1, s.r), 1.9 / Math.max(.1, s.hi - s.lo)) } : $.placeWhole(A, s, props, $.isGrave(word)), p = w.p /* (task WL1) */, up = $.airy(props), to = new T.Vector3(p.x, $.g() + (up ? (by ? .55 : .1) /* (task MI1: in the picture from its first moment) */ - Math.min(0, s.lo) : 0), p.z); $.noteAt(word, w); /* (task WL1) */ at ??= to.clone().setY($.g());
        const mm = member(t, b.body, null, to, { radius: b.radius, height: b.height }, w.k, p.yaw ?? /* (task WL1) */ $.sideOn() + (n > 1 ? (i % 3 - 1) * .3 : .3), kind === 'bridges' ? 0 : Math.min(1.1, .3 + i * .08), s); if ($.spanning(props)) mm.inner.position.y = mm.inner.userData.rest /* (task SY1, B1-10) */ = .06 - s.lo; /* (task WL1, WL1-R3: its planks lay level with the paving, and only the rails were seen) */ $.settleAt(mm, p); $.takeUp(A, mm, mm.place!); if (!$.airy(props)) $.makeWay(mm, t); /* (task WL1) */ if (i) mm.grow!.dur = .5 + i * .05;
        if (mm.body.mode === 'follow' && i) mm.body.offset = to.clone().sub(at).setY(0);
        if (!arrive(mm, t, word)) { if (!i) $.twin(b.body); /* (task QM1, QM1-R1) */ o.compile(b.body, word); } /* (task MW1) */ continue;
      }
      if (!at) at = spot(b.radius);
      if (!i && n > 1) lay = layOn(at, n, Math.max(1, b.radius * 2.2), taken());   // (task ST4)
      const off = lay ? lay[i].clone().sub(at) /* (task ST4) */ : n > 1 ? new T.Vector3((i - (n - 1) / 2) * Math.max(1, b.radius * 2.2), 0, 0) : null;
      const mm = member(t, b.body, null, off ? at.clone().add(off) : at, { radius: b.radius, height: b.height }, 1, o.zipYaw() + Math.PI / 2, kind === 'bridges' ? 0 : 1.1);
      if (off && (!lay || mm.body.mode === 'follow') /* (task ST4) */) mm.body.offset = off.clone();
      if (!arrive(mm, t, word)) { if (!i) $.twin(b.body); o.compile(b.body, word); }   // (task MW1)
    }
    made(t, at!);
    if (r.guessed && !as /* (task SY1) */) $.bark(`${word}? …Near enough.`, 2.6);   // (task LN1, RP1's wording: it told what the player had just seen)
  }
  function made(t: Thing, at: T.Vector3) {
    $.intoNear(t);   // (task CM2)
    const alone = !!t.members[0]?.creature && !!t.natures?.includes('still');   // (task QM1, WK1 and SY1: one test for both) a word that only stands there comes without a sound of making, a burst or his joy
    if (!alone) { if (!isGraveWord(t.word)) { const w = t.members[0]?.made, a = w?.arrival, stop = madeSound(materialOf(t.word, t.kind), a && { lands: a.land, force: a.force, length: a.length }); /* (task SD1, MW1) */ if (w) w.hush = stop; else $.fx.burst(at.clone().setY(at.y + .6), 22, 1.8, HOLO.made); } /* (task MW1) a grave word comes without a sound; what arrives in light needs no sparks */ }   // (task QM1, WK1, SY1)
    if (stayBy) letGo(); if (alone && $.isGrave(t.word)) stayBy = { t, z: o.zip().clone() };   // (task QM1, WK1) a grave word: he looks at it and stays
    if ($.detail?.thing) $.glide.start($.MAKING.back, $.MAKING.over, undefined, $.MAKING.rate /* (task CM2) */);   // (task LN1, CR2-04: a second making cut the first one's shot off)
    $.detail = null;
    if (hers) tell('made', { thing: t, by: () => null }); /* (task ZP1) */     if (hers) { inRow || ($.pageState === 'loose' && $.checkPage(t)); return; }   // (task MI1) somebody else's: not counted as his, and the town is not told
    nMade++;   // (task MI1)
    if ($.phase === 'all' && $.madeCount === 0) {
      const origin = o.zip().clone();
      $.detail = { start: $.clock, origin, axis: at.clone().sub(origin).setY(0).normalize(), thing: t };   // (task HT1) (task QM1, CM2-R2: the lens sets out in frameShots, once its side is chosen)
      $.api.onFirstMade?.(at.clone());
    }
    if ($.phase === 'all') $.api.onMade?.(at.clone(), townThing(t));   // (task CT1)
    $.townT = t.natures?.includes('still') ? Infinity : $.townT === Infinity ? $.clock - 5 : $.townT;   // (task WK1, WK1-D8) after a word he only stands beside the town keeps quiet, until something else is made
    const says = !t.painted || ['dragon', 'dog', 'cat', 'bird', 'fish'].includes(t.word) ? [...PLAY_TOWN.made, ...PLAY_TOWN.alive] : PLAY_TOWN.made;   // (task QM1, AS1-R20)
    if ($.phase === 'all') { if ($.madeCount === 0) $.later(1.8, () => $.town(says, at)); else $.town(says, at); $.madeCount++; $.madeAt = $.freeT; }
    if (!alone) /* (task QM1, WK1, SY1) */ tellZip(t);   // (task PL1)
    if (!inRow) tell('made', { thing: t }); /* (task ZP1) */
    if (inRow) return;   // (task PL1, CR3a-04: a row was asked before its other pieces had lent it what they are) makeRow asks, once, when it is whole
    if ($.phase === 'words') $.checkProblems(t);
    if ($.pageState === 'loose') $.checkPage(t);
  }
  /** (task QM1, WK1) the grave word he is with. He is not walked to it (the player walks him, and the word comes up near him): his head stays turned to it until he is walked away, or something else is made or happens */
  let stayBy: { t: Thing; z: T.Vector3 } | null = null;   // (task QM1, WK1)
  const eyesTo = (w: T.Vector3 | null) => (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook?.(w), inScene = () => (window as any).__vlRun?.phase === 'scene';   // (task QM1, WK1)
  function letGo() { stayBy = null; if (!inScene() && !$.pageLook) eyesTo(null); }   // (task QM1, WK1)
  function tickStayBy() {   // (task QM1, WK1)
    if (!stayBy) return; const { t, z } = stayBy, m = t.members[0]; if (t.gone || !m || inScene() || $.phase !== 'all' || o.zip().distanceTo(z) > .5) { letGo(); return; }   // (task QM1, WK1)
    if (!$.pageLook) eyesTo(new T.Vector3().copy(m.holder.position).setY(m.holder.position.y + Math.min(1.3, $.sizeAt(m).hi * .6)));   // (task QM1, WK1)
  }   // (task QM1, WK1)
  let inRow = false;   // (task PL1)
  let hers = false, nMade = 0, nActs = 0, nSaid = 0, nRows = 0, rowWords = 0;   // (task MI1) what is his, counted; `hers`: what is made now is another's
  function hersMakes(f: () => void) { const own = lastMade; hers = true; try { f(); } finally { hers = false; if (own && !own.gone) lastMade = own; /* ("bigger" and "ride" are still for the thing he made last) */ } }   // (task MI1)
  /** (task PL1, CR3b-04) his body is told of a making outright. It counted the things standing, and with the most there may be, one goes as one comes: he stopped answering */
  function tellZip(t: Thing) {
    const Z = (window as unknown as { __vlZipV3?: { making?(at: T.Vector3, big?: boolean): void; makingTold?(): void } | null }).__vlZipV3, m = t.members[0]; if (!Z?.making || !Z.makingTold || !m) return;   // (task PL1)
    Z.makingTold(); Z.making(m.holder.position.clone().setY(m.holder.position.y + .5), t.members.length > 2 || ZIP_MAKING.bigKinds.includes(t.kind) || (t.props.size ?? 0) > ZIP_MAKING.bigSize);   // (task PL1)
  }
  function unmake(t: Thing, toLetters: boolean) {
    t.gone = true;
    for (const m of t.members) {
      if (toLetters) { const ps = m.creature ? m.creature.pieces() : [{ ch: t.word, at: m.holder.position.clone().setY(m.holder.position.y + 1) }]; for (const p of ps) $.loose.drop(m.creature ? [p.ch] : [...p.ch], p.at, PLAY_BODIES[t.kind]?.colour ?? '#ffffff', { up: .4, life: 10 }); }
      $.world.remove(m.body); m.creature?.dispose(); m.holder.removeFromParent();
    }
    if (lastMade === t) lastMade = $.things.filter(x => !x.gone && !!x.members[0]?.body.on === onStone.on).slice(-1)[0] ?? null;   // (task ST4, STONE-2) only what stands on the ground he is on: his stone, or the court
  }

  // ── the three acts ──
  let startled = false;   // (supervisor, 20 Dec) the first time a thing of his swells, he jumps back from it (ZC5's recorded `startle`), once
  function act(a: 'bigger' | 'many' | 'ride' | 'smaller') {
    if (a === 'ride' && askBack()) return;   // (task ST4)
    let t = lastMade!;   // (task QM1, QM1-R2)
    if (a === 'many' && !$.things.includes(t)) return;   // (task ST4, RING-4) it is out over the water: no more of it there
    for (const m of t.members) m.made?.wake();   // (task MW1) spoken to, its stroke wakes
    if (a !== 'many' && $.ridesOn && $.ridePlace.spans(t)) {   // (task ST4, BACK-1) what lies over the gap keeps its place and its size, whoever is on it: it stirs, and that is its answer; "ride" goes to an older thing by him that carries
      const z = o.zip(), u = a === 'ride' ? $.things.slice().reverse().find(q => q !== t && !q.gone && (q.props.carries ?? 0) >= .5 && Math.hypot(z.x - q.members[0].holder.position.x, z.z - q.members[0].holder.position.z) < 9) : undefined;   // (task ST4)
      if (!u) { for (const m of t.members) m.creature?.pulse(); sfx.hmm(); return; }   // (task ST4)
      t = u; }   // (task ST4)
    const still = !!t.natures?.includes('still') || a === 'ride' && isGraveWord(t.word) /* (task ST4, W1226-ST4-14) */;   // (task QM1, WK1-R2) a word that only stands there is left standing: no twelve of it, no ride
    if (a === 'ride' && $.shoreRide(t)) { tell('acted', { thing: t, act: a }); return; }   // (task ST4, W1226-ST4-14)
    if (still && (a === 'many' || a === 'ride')) { const z = o.zip(), near = $.things.slice().reverse().find(u => !u.gone && !u.natures?.includes('still') && Math.hypot(z.x - u.members[0].holder.position.x, z.z - u.members[0].holder.position.z) < 9 /* (task QM1, QM1-R2) the words are offered within 6 m, and a dragon had flown on by the time one was said */);   // (task QM1, QM1-R2) an older thing beside him, the one the word is offered for, takes it
      if (!near) { const at = t.members[0].holder.position, eyes = (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook; eyes?.(at.clone().setY(at.y + Math.min(1.2, $.sizeAt(t.members[0]).hi * .6))); $.later(1.6, () => { if (!$.pageLook && (window as any).__vlRun?.phase !== 'scene') eyes?.(null); }); return; }   // (task QM1, QM1-R10) nothing it can act on: he turns his head to the thing, and says nothing
      t = near; }   // (task QM1, QM1-R2)
    tell('acted', { thing: t, act: a }); /* (task ZP1) */
    if (!hers) { nActs++; /* (task MI1) */ if ($.phase === 'all') $.api.onActed?.(townThing(t), a); }   // (task CT1)
    if (a === 'bigger') t.facts.scale = Math.max(1.8, (t.facts.scale ?? 1) * 1.8); if (a === 'smaller') t.facts.scale = Math.min(.4, (t.facts.scale ?? 1) * .4);   // (task CT1)
    if (a === 'bigger' && !startled && !still /* (task QM1, WK1-R2) */) { startled = true; (window as unknown as { __vlZipV3?: { react?: (n: string) => void } | null }).__vlZipV3?.react?.('startle'); }
    if (a === 'bigger' || a === 'smaller') {
      for (const m of t.members) {
        const box = new T.Box3().setFromObject(m.inner), s = box.getSize(new T.Vector3()), now = m.holder.scale.x, size = Math.max(.3, Math.max(s.x, s.y, s.z) / Math.max(.01, now)), was = m.grow?.to ?? now;   // (task PL1, CR3a-11) `was`: the size it stands at, or is still growing to: its reach was made for that one
        let to = a === 'bigger' ? Math.max(was * 1.8, PLAY_ACT_LOOK.biggerTo / size / Math.sqrt(t.members.length)) : was * PLAY_ACT_LOOK.smallerTo;   // (task PL1)
        const full = a === 'bigger' && m.body.mode === 'follow' ? Math.max(was, PLAY_ACT_LOOK.followerTo / size) : 0; if (full) to = Math.min(to, full);   // (task FW1, G-GIVEWAY-1) what walks beside him stays of a size to walk beside: it grew round him and the lens
        // (task LN1, AV4-P03: "bigger" pushed the kite out of the picture) as big as still stands whole in the player's picture, and it backs off to the place that holds it
        let spotTo: { x: number; y: number; z: number } | null = null; let kept: { p: Spot; to: number; cost: number } | null = null; const most = to;   // (task WL1, PL1's gravestone)
        if (a === 'bigger' && $.placed() && $.riding?.m !== m && m.body.mode !== 'follow') { const A = $.placeAsk(t); for (const q of t.members) { if (q === m) break; $.takeUp(A, q, q.slide?.to ?? q.place ?? q.holder.position); }
          for (;; to *= .88) { const s = $.sizeAt(m, to), p = $.placeFor(A, s, t.props, m.holder.rotation.y /* (task WL1) */); spotTo = p; const fits = outOf(A.lens, p, s) <= 0, cost = p.bad + (fits ? 0 : 3) + (1 - to / most) * 3; if (!kept || cost < kept.cost) kept = { p, to, cost }; if (p.bad < 4 && fits) break; if (to < was * 1.35 /* (task PL1) */) { if (kept.p.bad >= 6) { const h = m.slide?.to ?? m.place ?? m.holder.position; spotTo = { x: h.x, y: h.y, z: h.z }; to = was * 1.35; } /* (task WL1, QM1-D2, from PL1) no fair place anywhere: it grows a little where it stands */ else { spotTo = kept.p; to = kept.to; } break; } /* (task WL1: nowhere is good: the best place seen, not the last) */ } }
        m.grow = { from: full && to < was * 1.02 ? now * .8 : now /* (task FW1, G-GIVEWAY-1) already as big as it gets: it draws itself up again */, to, t: 0, dur: a === 'bigger' && !(full && to < was * 1.02) ? PLAY_ACT_LOOK.biggerSecs : .5 };
        m.body.radius *= to / was; m.body.height *= to / was;   // (task PL1)
        if (spotTo) { if ($.airy(t.props)) $.settleAt(m, spotTo); else { m.place = new T.Vector3(spotTo.x, spotTo.y, spotTo.z); m.slide = { from: m.holder.position.clone(), to: m.place }; m.body.home.copy(m.place); } }
        else if (a === 'bigger') { m.body.hoverH = Math.max(m.body.hoverH, 3 + size * to * .35); m.body.landed = false; m.body.vel.y = 0; m.holder.position.y += .2; }
      }
      if (a === 'bigger') { t.facts.big = 1; t.facts.tiny = 0; t.props.tall = Math.max(t.props.tall ?? 0, .8); sfx.expand(); if (!still) $.bark(PLAY_LINES.bigger, 2.4); /* (task QM1, WK1-R2) */ $.town(PLAY_TOWN.bigger, t.members[0].holder.position); }
      else { t.facts.tiny = 1; t.facts.big = 0; t.props.weight = Math.min(t.props.weight ?? .5, .2); sfx.pop(); if (!still) $.bark(PLAY_LINES.smaller, 2); /* (task QM1, WK1-R2) */ }
      if (inRow) return;   // (task PL1: a row is asked once, by makeRow)
      if ($.pageState === 'loose') $.later(a === 'bigger' ? 1.2 : .4, () => $.checkPage(t));
      if ($.phase === 'words') $.later(.8, () => $.checkProblems(t));
      return;
    }
    if (a === 'many') {
      const first = t.members[0], have = t.members.length, n = Math.max(0, PLAY_ACT_LOOK.manyCount - have), c0 = first.holder.position;
      const A = $.placed() ? $.placeAsk() : null;
      for (let i = 0; i < n; i++) {
        const ang = i / n * Math.PI * 2 + Math.random() * .3, r = 1.6 + Math.random() * 2.4, at = new T.Vector3(c0.x + Math.cos(ang) * r, $.g(), c0.z + Math.sin(ang) * r);
        const off = new T.Vector3(Math.cos(ang) * r, (Math.random() - .3) * 1.4, Math.sin(ang) * r);
        let mm: Member;
        if ($.joinPlace.is(t as any)) { const b = $.joinPlace.another(t as any); mm = member(t, b.body, b.creature, at, { radius: b.radius, height: b.height }, first.base * .75, Math.random() * 6.3, 2.5 + Math.random() * 3); }   // (task JN1)
        else if (t.painted) { const r0 = readFree(o.spec, t.word, { known: $.allKnown }); const b = o.buildThing({ ...r0, count: 1 } as FreeRead); mm = member(t, b.body, null, at, { radius: b.radius, height: b.height }, first.base * .75, Math.random() * 6.3, 2.5 + Math.random() * 3); }
        else { const c = creatureFor(t.word, t.kind, null, t.id * 13 + i); mm = member(t, c.root, c, at, c.extent, first.base * .7, Math.random() * 6.3, 2.5 + Math.random() * 3); }
        mm.grow!.dur = .4 + i * .05; arrive(mm, t, t.word, true);   // (task MW1) each of the many wears the mark
        if (A) { const p = $.placeFor(A, $.sizeAt(mm), t.props); if ($.airy(t.props)) { const up = (i % 3) * 1.1; if (outOf(A.lens, { ...p, y: p.y + up }, $.sizeAt(mm)) <= 0) p.y += up; } /* (task QM1, AS1-R25: they hung in one band) */ if (p.yaw !== undefined) mm.holder.rotation.y = p.yaw; /* (task WL1) */ mm.holder.position.x = p.x; mm.holder.position.z = p.z; $.settleAt(mm, p); $.takeUp(A, mm, mm.place!); if (mm.body.mode === 'follow') mm.body.offset = mm.place!.clone().sub(c0).setY(0); continue; }   // (task LN1: they came down round him, some between him and the lens)
        mm.body.offset = off; mm.body.home.copy(c0);
      }
      if (!A) { first.body.offset = new T.Vector3(); first.body.home.copy(c0); }
      t.anew = t.t; /* (task ST4) as another() */ t.facts.count = t.members.length; sfx.scatter(); $.bark(PLAY_LINES.many, 2.4); $.town(PLAY_TOWN.many, c0);
      if (inRow) return;   // (task PL1)
      if ($.pageState === 'loose') $.later(.8, () => $.checkPage(t));
      if ($.phase === 'words') $.later(.8, () => $.checkProblems(t));
      return;
    }
    $.startRide(t);
  }

  // ── (task PF3) food is carried and eaten; nonsense is a small creature that looks confused ──
  const puzzled = new Map<Thing, T.Mesh>();
  function tickKinds(dt: number) {
    const z = o.zip(), yaw = o.zipYaw(), right = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    for (const t of $.things) {
      if (t.gone || t.members.some(m => m.body.frozen)) continue;
      if (t.kind === 'eats' && !$.talk.seated(t) /* (task SY1, B1-05) set on a table it stays there */) {
        // it hops to his hand and he carries it a while, then it goes in three bites
        if (t.t > 1.3 && t.t < 7.8) t.members.forEach((m, i) => { if (i > 2 /* (task FW1, G-GIVEWAY-9) twelve cakes hung in a row 3.9 m long from his hand, through whoever stood there: three go with him, the rest are eaten where they stand */ || $.riding?.m === m) return; m.body.mode = 'owned'; const hand = z.clone().addScaledVector(right, .55 + i * .3).setY(z.y + .8 + (i % 3) * .12 + Math.sin($.clock * 3 + i) * .03); m.holder.position.lerp(hand, Math.min(1, dt * 5)); });
        for (const bite of [5.6, 6.4, 7.2]) if (t.t >= bite && t.t - dt < bite) { for (const m of t.members) { m.grow = { from: m.holder.scale.x, to: m.holder.scale.x * .6, t: 0, dur: .14 }; $.fx.burst(m.holder.position.clone(), 8, .6, '#ffcf8a'); } sfx.pop(); }
        if (t.t >= 7.8 && t.t - dt < 7.8) { const line = PLAY_LINES.eaten; unmake(t, false); if ($.clock > $.hisLine) $.bark(line, 2.4); /* (task QM1, WK1-R24) it cut off what he says of the next word */ }
      } else if (t.kind === 'confused' && !t.members[0].creature /* (task SY1: each is puzzled in its own way) */) {
        for (const m of t.members) { m.inner.rotation.z = Math.sin(t.t * 2.3 + m.base * 3) * .35; m.inner.rotation.y = Math.sin(t.t * .9 + m.base) * 1.3; }
        let q = puzzled.get(t); if (!q) { q = glyph('?', { height: .34, color: '#d9ccff', intensity: 2.4, backing: false }); $.root.add(q); puzzled.set(t, q); }
        const m0 = t.members[0]; q.position.copy(m0.holder.position).setY(m0.holder.position.y + Math.max(.5, m0.body.height) + .3 + Math.abs(Math.sin(t.t * 2.6)) * .12); q.quaternion.copy(o.camera.quaternion); q.rotation.z = Math.sin(t.t * 2) * .3;
      }
    }
    for (const [t, q] of puzzled) if (t.gone) { q.removeFromParent(); puzzled.delete(t); }
  }
  return {   // (task SP1)
    get saidWords() { return saidWords; }, set saidWords(v) { saidWords = v; },   // (task CT1)
    get hisCounts() { return { made: nMade, acts: nActs, said: nSaid, rows: nRows }; }, hersMakes, get nRows() { return nRows; }, set nRows(v) { nRows = v; }, get rowWords() { return rowWords; }, set rowWords(v) { rowWords = v; },   // (task MI1)
    get lastMade() { return lastMade; }, /* (task SV1) */ get saying() { return saying; }, set saying(v) { saying = v; }, set lastMade(v) { lastMade = v; }, addThing, member, made /* (task JN1) */, modsOf, isMod, isThing, say, spot, wingsOf, creatureFor, makeCreature, makePainted, another, /* (task SY1) */
    get inRow() { return inRow; }, set inRow(v) { inRow = v; }, unmake, act, puzzled, tickKinds, tickMade, arrive, /* (task MW1) */ tickStayBy, /* (task QM1, WK1) */
  };
}
