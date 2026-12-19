import * as T from 'three';
import { sfx } from '../sfx';
import type { Guide } from '../guide';
import { readFree, freeWords, spaceOf, type FreeRead, type UtterSpec } from '../kit/utter';
import { buildWordKind, meets, type Props } from '../kit/word-kind';
import { letterCreature, glowTexture, type LetterCreature } from '../kit/letter-creature';
import { looseLetters } from '../kit/loose-letters';
import { letterBlocks, type Block } from '../kit/letter-blocks';
import { thingWorld, type Body } from '../kit/thing-world';
import { createNgram } from '../kit/ngram';
import { glyph, setHolo, sparks, HOLO } from '../kit/holo';
import { addWalkRegion } from '../facade';
import { festivalLetter } from './festival';
import { PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS, PLAY_ARCHETYPE_KIND, PLAY_MOVES_KIND, PLAY_BODIES, PLAY_ACTS, PLAY_STOP, PLAY_LIMITS, PLAY_ACT_LOOK,
  PLAY_PAGE, PLAY_TOWN, PLAY_LINES, PLAY_SOURCES, PLAY_PROBLEMS, PLAY_GAP_FAR, PLAY_MISS_MARK, PLAY_STONES, PLAY_ALL_TEXT, PLAY_STAPLES, type PlayProblem, type PlaySource } from '../worlds/first-words-play';

// The play of the city level's first minutes (task PF2; docs/PLAY-FIRST.md 20 December: "all his powers, then none").
//   1 Everything: whatever the player says appears. A word the catalogue has a painted form for appears as itself; any
//     other word appears as a creature made of its own letters (kit/letter-creature.ts) that behaves as the kind of thing
//     the word is (kit/word-kind.ts). Every made thing has a property card and the world answers it (kit/thing-world.ts).
//     Three acts: bigger, many, ride it. One open problem: Mira's page is loose, and anything that fits by its properties
//     catches it. Nothing runs out.
//   2 The loss (`lose()`, called by the Warden's scene): what is being made freezes and goes white, every word goes, and
//     Mira's page lies at his feet.
//   3 Nothing, then word by word: unmet words fall as loose letters; the page's first word comes back; words are met on
//     signs, heard from a person (borrowed while their bead lasts) or caught loose from a thing he touches; met words sit
//     on his ribbon to be tapped; the engine (kit/ngram.ts) reads what he hears, and its likely next words glow. Three open
//     problems on the way out of the court: a dark way, a door that will not open to force, a gap.
// Everything about words, kinds, properties, problems and places is data (worlds/first-words-play.ts).

export interface PlayOpts {
  root: T.Group; camera: T.Camera; host: HTMLElement; guide: Guide; tier: 'low' | 'medium' | 'high';
  zip: () => T.Vector3; zipYaw: () => number; walkable: (x: number, z: number) => boolean; groundY: () => number;
  ride: (p: T.Vector3 | null, yaw?: number) => void;
  solid?: { add: (minX: number, maxX: number, minZ: number, maxZ: number) => unknown; remove: (h: any) => void };
  spec: UtterSpec;
  /** the catalogue's painted thing for a reading */
  buildThing: (r: FreeRead) => { body: T.Object3D; height: number; radius: number; length: number };
  /** compile an object into being (the world's 1.6 s) */
  compile: (obj: T.Object3D, word: string) => void;
  /** the say line: open it (returns false when it cannot), its text, put text in it */
  line: { open: () => boolean; readonly isOpen: boolean; readonly text: string; setText: (s: string) => void; close: (sent?: boolean) => void; send: (text: string) => void };
  /** stand Zip this high (a block he steps onto) */
  lift: (y: number) => void;
}
type Phase = 'all' | 'lost' | 'words';
interface Member { holder: T.Group; inner: T.Group; creature: LetterCreature | null; body: Body; base: number; grow: { from: number; to: number; t: number; dur: number } | null }
interface Thing { id: number; word: string; kind: string; props: Props; facts: Record<string, number>; members: Member[]; painted: boolean; t: number; gone: boolean; label: string }

const fill = (s: string, k: Record<string, string>) => Object.entries(k).reduce((a, [x, y]) => a.split(`{${x}}`).join(y), s);
const pick = <X,>(a: X[]) => a[Math.floor(Math.random() * a.length)];

export function buildPlay(o: PlayOpts) {
  const root = new T.Group(); root.name = 'play'; o.root.add(root);
  const D = o.spec.dream!, space = spaceOf(D), kinds = buildWordKind(space, PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS);
  const allKnown = new Set(Object.keys(o.spec.lexicon));
  const fillers = new Set([...D.fillers, ...PLAY_STOP]);
  const g = () => o.groundY();
  const fx = sparks(root, 120);
  const loose = looseLetters(root, { ground: () => g() - .03, max: 120 });
  const blocks = letterBlocks(root, { ground: () => g(), life: PLAY_STONES.life, max: 48, onCrumble: (at, c) => loose.drop(['.'], at, c, { up: .2, life: 2 }) });
  let phase: Phase = 'all', clock = 0, lastMade: Thing | null = null, ids = 1, townT = 0;
  const things: Thing[] = [];
  const bark = (s: string, secs = 3) => { if (s) o.guide.bark('Zip', s, secs); };
  // the town's voice comes from near the thing it is about
  let townAt = new T.Vector3(); o.guide.anchor('Town', () => townAt.clone().setY(townAt.y + 1.6));
  const town = (lines: string[], at: T.Vector3) => { if (clock - townT < 5 || phase !== 'all') return; townT = clock; townAt.copy(at); setTimeout(() => o.guide.bark('Town', pick(lines), 2.4, { ambient: true } as any), 900); };

  // ── the world of made things ──
  const world = thingWorld({
    ground: () => g(), bounds: [-8.2, 8.6, -11.2, 9.4], hover: PLAY_ACT_LOOK.hover, circle: PLAY_ACT_LOOK.circle,
    onLand: (b, v) => { if (v > 3 && (b.props.weight ?? 0) > .6) { sfx.thud(); fx.burst(b.obj.position.clone(), 10, 1.2, '#e8dcc0'); } },
    onSquash: (a, b) => { sfx.boing(); const ta = thingOf(a), tb = thingOf(b); if (ta && tb && ta !== tb) bark(fill(PLAY_LINES.squash, { a: ta.label, b: tb.label }), 2.6); },
    onLift: (a, b) => { const ta = thingOf(a), tb = thingOf(b); if (ta && tb) later(1.2, () => bark(fill(PLAY_LINES.lifted, { a: ta.label, b: tb.label }), 2.6)); },
    onGust: () => { if (phase === 'all' && things.some(t => !t.gone && t.members.some(m => m.body.mode !== 'owned' && (m.body.props.weight ?? 1) < .45))) sfx.whoosh(); },
  });
  const thingOf = (b: Body) => things.find(t => t.members.some(m => m.body === b)) ?? null;
  const queue: { t: number; fn: () => void }[] = [];
  const later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn });

  // ── reading a line: acts, modifiers, the head word ──
  type Mods = { scale: number; colour: string | null; count: number; glow: number; float: boolean; long: boolean; tiny: boolean };
  function modsOf(words: string[]): Mods {
    const m: Mods = { scale: 1, colour: null, count: 1, glow: 0, float: false, long: false, tiny: false };
    for (const w of words) { const l = o.spec.lexicon[w] as any; if (!l) continue;
      if (l.kind === 'size') { m.scale *= l.scale ?? 1; if (w === 'long') m.long = true; if (w === 'tiny' || (l.scale ?? 1) < .6) m.tiny = true; }
      else if (l.kind === 'colour') m.colour = l.colour; else if (l.kind === 'number') m.count = Math.max(m.count, l.count ?? 1);
      else if (l.kind === 'glow') m.glow = Math.max(m.glow, l.glow ?? 1); else if (l.kind === 'float') m.float = true; }
    if (words.includes('long')) m.long = true;
    return m;
  }
  const isMod = (w: string) => { const l = o.spec.lexicon[w] as any; return !!l && l.kind !== 'thing'; };
  const isThing = (w: string) => (o.spec.lexicon[w] as any)?.kind === 'thing';

  /** the player's line, in the play's hands (dream.ts hands every unblocked line here) */
  function say(text: string) {
    const words = freeWords(o.spec, text), content = words.filter(w => !fillers.has(w));
    pushRibbon(words.filter(w => !fillers.has(w)));
    if (content.length) lastSentence = content.slice(0, 6);
    if (phase === 'lost') { if (!dropLetters(text)) bark(clock - lostLine > 6 ? PLAY_LINES.loose : '', 2.4); lostLine = clock; return; }
    let usable = content;
    if (phase === 'words') {
      const bad = content.filter(w => !canUse(w)); usable = content.filter(w => canUse(w));
      const laid = bad.length ? dropLetters(bad.join(' ')) : false;
      for (const w of usable) spend(w);
      if (!usable.length) { if (clock - lostLine > 8 && !laid) bark(PLAY_LINES['loose-2'], 2.4); lostLine = clock; return; }
    }
    // an act on what he made last
    const acts = usable.map(w => PLAY_ACTS[w]).filter(Boolean);
    if (acts.length && acts.length === usable.length && lastMade && !lastMade.gone) { act(acts[acts.length - 1]); return; }
    const mods = modsOf(usable);
    const heads = usable.filter(w => !isMod(w) && !(PLAY_ACTS[w] && usable.length > 1 && !isThing(w)));
    const head = heads[heads.length - 1] ?? null;
    if (phase === 'words' && usable.length >= 2 && head && usable.some(isMod)) later(1.6, () => { if (!saidTwo) { saidTwo = true; bark(PLAY_LINES['two-words'], 2.6); } });
    if (head && !isThing(head)) { makeCreature(head, mods); return; }
    // a painted thing (or modifiers alone: the catalogue's guess for them)
    const r = readFree(o.spec, [...usable.filter(isMod), ...(head ? [head] : [])].join(' '), { known: allKnown });
    if (!r.thing) { if (usable.length) makeCreature(usable[usable.length - 1], mods); return; }
    makePainted(r, head ?? r.thing, mods);
  }
  let lostLine = -99, saidTwo = false;

  // ── making ──
  function spot(radius: number) {
    const z = o.zip(), y = o.zipYaw(), fx0 = -Math.sin(y), fz0 = -Math.cos(y), d = Math.max(1.7, radius + 1.1);
    const free = (x: number, zz: number) => o.walkable(x, zz) && !things.some(t => !t.gone && t.members.some(m => m.body.mode !== 'hover' && m.body.mode !== 'float' && Math.hypot(m.holder.position.x - x, m.holder.position.z - zz) < (m.body.radius + radius) * .8));
    for (const [k, s] of [[1, 0], [1, 1], [1, -1], [1.4, 0], [1.3, 1.8], [1.3, -1.8], [.75, .8], [.75, -.8], [1.8, 0], [.5, 0]] as const) { const x = z.x + fx0 * d * k + fz0 * s, zz = z.z + fz0 * d * k - fx0 * s; if (free(x, zz)) return new T.Vector3(x, g(), zz); }
    for (const [k, s] of [[1, 0], [.75, .8], [.75, -.8], [.5, 0]] as const) { const x = z.x + fx0 * d * k + fz0 * s, zz = z.z + fz0 * d * k - fx0 * s; if (o.walkable(x, zz)) return new T.Vector3(x, g(), zz); }
    return new T.Vector3(z.x + fx0 * d, g(), z.z + fz0 * d);
  }
  function wrap(obj: T.Object3D, at: T.Vector3, yaw: number, base: number) {
    const holder = new T.Group(), inner = new T.Group(); holder.add(inner); inner.add(obj); holder.position.copy(at); holder.rotation.y = yaw; holder.scale.setScalar(.01); root.add(holder);
    return { holder, inner };
  }
  function addThing(word: string, kind: string, props: Props, facts: Record<string, number>, painted: boolean, label: string): Thing {
    const t: Thing = { id: ids++, word, kind, props, facts, members: [], painted, t: 0, gone: false, label };
    things.push(t); lastMade = t;
    // the far limit (nothing runs out here, but there is one): the oldest frays into its letters
    const live = things.filter(x => !x.gone); if (live.length > PLAY_LIMITS.maxThings) unmake(live[0], true);
    return t;
  }
  function member(t: Thing, obj: T.Object3D, creature: LetterCreature | null, at: T.Vector3, size: { radius: number; height: number }, base: number, yaw = o.zipYaw() + Math.PI / 2, drop = 1.1) {
    const { holder, inner } = wrap(obj, at, yaw, base);
    const body = world.add(holder, t.props, t.kind, { radius: size.radius * base, height: size.height * base }, drop);
    const m: Member = { holder, inner, creature, body, base, grow: { from: .01, to: base, t: 0, dur: .55 } };
    t.members.push(m); return m;
  }
  function creatureFor(word: string, kind: string, colour: string | null, seed: number) {
    const look = PLAY_BODIES[kind] ?? PLAY_BODIES.follows;
    return letterCreature({ word, plan: look.plan, colour: colour ?? look.colour, seed });
  }
  function makeCreature(word: string, m: Mods) {
    const k = kinds.kindOf(word), kind = m.float && k.kind !== 'flies' ? 'floats' : k.kind, props = kinds.propsOf(word, kind);
    if (m.glow) props.lights = Math.max(props.lights ?? 0, .6 + m.glow * .2);
    const base = Math.max(.35, Math.min(3, m.scale)) * (kind === 'bridges' && m.long ? 1.8 : 1);
    const t = addThing(word, kind, props, { count: m.count, long: m.long ? 1 : 0, tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0 }, false, word);
    const at = spot(1.2 * base);
    for (let i = 0; i < m.count; i++) {
      const c = creatureFor(word, kind, m.colour, t.id * 7 + i);
      const off = m.count > 1 ? new T.Vector3((i - (m.count - 1) / 2) * 1.1, 0, (i % 2) * .8) : null;
      const mm = member(t, c.root, c, off ? at.clone().add(off) : at, c.extent, base * (m.count > 1 ? .8 : 1));
      if (off) mm.body.offset = off.clone();
    }
    made(t, at);
    bark(fill(PLAY_LINES['creature-' + kind] ?? '', { w: word, k: kind }), 3);
  }
  function makePainted(r: FreeRead, word: string, m: Mods) {
    const spec = o.spec.things[r.thing!];
    let kind = (spec.archetype === 'carry' ? PLAY_MOVES_KIND[spec.moves ?? 'roll'] : PLAY_ARCHETYPE_KIND[spec.archetype]) ?? kinds.kindOf(r.thing!).kind;
    if (m.float && kind !== 'flies') kind = 'floats';
    const props = kinds.propsOf(r.thing!, kind);
    if (spec.archetype === 'carry') props.carries = 1;
    if (spec.archetype === 'span') props.spans = 1;
    if (m.glow || (r.glow ?? 0) > 0) props.lights = Math.max(props.lights ?? 0, .6);
    if (m.tiny) props.weight = Math.min(props.weight, .2);
    const t = addThing(r.thing!, kind, props, { count: r.count ?? 1, long: m.long ? 1 : 0, tiny: m.tiny ? 1 : 0, big: (r.scale ?? 1) > 2 ? 1 : 0 }, true, r.thing!);
    const one = { ...r, count: 1 } as FreeRead;
    const n = Math.max(1, r.count ?? 1);
    let at: T.Vector3 | null = null;
    for (let i = 0; i < n; i++) {
      const b = o.buildThing(one); if (!at) at = spot(b.radius);
      const off = n > 1 ? new T.Vector3((i - (n - 1) / 2) * Math.max(1, b.radius * 2.2), 0, 0) : null;
      const mm = member(t, b.body, null, off ? at.clone().add(off) : at, { radius: b.radius, height: b.height }, 1, o.zipYaw() + Math.PI / 2, kind === 'bridges' ? 0 : 1.1);
      if (off) mm.body.offset = off.clone();
      o.compile(b.body, word);
    }
    made(t, at!);
    if (r.guessed) bark(`${word}? I made a ${r.thing}.`, 2.6);
  }
  function made(t: Thing, at: T.Vector3) {
    sfx.chime(); fx.burst(at.clone().setY(at.y + .6), 22, 1.8, HOLO.made);
    if (phase === 'all') { town(PLAY_TOWN.made, at); madeCount++; if (madeCount === 2 && pageState === 'waiting') later(2.5, loosePage); }
    if (phase === 'words') checkProblems(t);
    if (pageState === 'loose') checkPage(t);
  }
  let madeCount = 0;
  function unmake(t: Thing, toLetters: boolean) {
    t.gone = true;
    for (const m of t.members) {
      if (toLetters) { const ps = m.creature ? m.creature.pieces() : [{ ch: t.word, at: m.holder.position.clone().setY(m.holder.position.y + 1) }]; for (const p of ps) loose.drop(m.creature ? [p.ch] : [...p.ch], p.at, PLAY_BODIES[t.kind]?.colour ?? '#ffffff', { up: .4, life: 10 }); }
      world.remove(m.body); m.creature?.dispose(); m.holder.removeFromParent();
    }
    if (lastMade === t) lastMade = things.filter(x => !x.gone).slice(-1)[0] ?? null;
  }
  // a word he lacks gives its letters as blocks (20 Dec steer): light, solid a while, to stand on, stack and push.
  // By the gap they lay themselves out as stepping stones; a long enough word reaches the far side.
  function dropLetters(text: string) {
    const z = o.zip(), y = o.zipYaw(), fx0 = -Math.sin(y), fz0 = -Math.cos(y);
    const chars = [...text.replace(/[^A-Za-z]/g, '')].slice(0, 16), col = phase === 'all' ? '#ffd36b' : ['#ffb02e', '#3fd2ff', '#ff7ac8', '#7be05a'][blocks.count % 4];
    if (!chars.length) return false;
    const gap = problems.find(P => P.p.id === 'gap');
    const atGap = gap && !gap.solved && !hop && Math.hypot(z.x - gap.p.at[0], z.z - gap.p.at[2]) < gap.p.reach;
    const at = new T.Vector3(z.x + fx0 * 1.3, z.y + 1.4, z.z + fz0 * 1.3), side = new T.Vector3(fz0, 0, -fx0);
    const bs = blocks.drop(chars, at, col, side); sfx.boing();
    if (atGap) stones(bs, gap!);
    return !!atGap;
  }
  let hop: { path: T.Vector3[]; k: number; then: () => void } | null = null;
  function stones(bs: Block[], P: typeof problems[number]) {
    const far = new T.Vector3(...PLAY_GAP_FAR); far.y = g();
    const edge = new T.Vector3(P.p.at[0], g(), -11.9), dir = far.clone().sub(edge).setY(0).normalize();
    const n = bs.length, reach = n * PLAY_STONES.step, ok = reach >= PLAY_STONES.width;
    const step = ok ? Math.min(PLAY_STONES.step, (PLAY_STONES.width + .6) / n) : PLAY_STONES.step;
    const places = bs.map((_, i) => edge.clone().addScaledVector(dir, .7 + i * step).setY(g() - blocks.size / 2 + .04));
    blocks.lay(bs, places);
    if (!ok) { later(1.4, () => { bark(PLAY_LINES['stones-short'], 2.8); const last = bs[bs.length - 1]; flare(() => last.m.position.clone(), PLAY_MISS_MARK.long); }); return; }
    P.solved = true; P.how = 'stones'; solvedCount++; ensureLanding(); addWalkRegion(far.x, far.z, 2.4);
    later(1.2, () => { bark(PLAY_LINES.stones, 2.8);
      const path = [o.zip().clone(), ...places.map(p => p.clone().setY(g() + .04)), far.clone()];
      hop = { path, k: 0, then: () => { later(1, () => bark(PLAY_LINES.end, 3.4)); api.onCrossed?.(); } }; });
  }
  function tickHop(dt: number) {
    const H = hop!; H.k += dt * 2.2; const i = Math.floor(H.k), f = H.k - i;
    if (i >= H.path.length - 1) { const last = H.path[H.path.length - 1]; o.ride(null); hop = null; H.then(); return; }
    const a = H.path[i], b = H.path[i + 1], p = a.clone().lerp(b, f); p.y += Math.sin(f * Math.PI) * .55;
    o.ride(p, Math.atan2(-(b.x - a.x), -(b.z - a.z))); if (f < dt * 2.2) sfx.tap();
  }

  // ── the three acts ──
  function act(a: 'bigger' | 'many' | 'ride' | 'smaller') {
    const t = lastMade!;
    if (a === 'bigger' || a === 'smaller') {
      for (const m of t.members) {
        const box = new T.Box3().setFromObject(m.inner), s = box.getSize(new T.Vector3()), now = m.holder.scale.x, size = Math.max(.3, Math.max(s.x, s.y, s.z) / Math.max(.01, now));
        const to = a === 'bigger' ? Math.max(now * 1.8, PLAY_ACT_LOOK.biggerTo / size / Math.sqrt(t.members.length)) : now * PLAY_ACT_LOOK.smallerTo;
        m.grow = { from: now, to, t: 0, dur: a === 'bigger' ? PLAY_ACT_LOOK.biggerSecs : .5 };
        m.body.radius *= to / now; m.body.height *= to / now;
        if (a === 'bigger') { m.body.hoverH = Math.max(m.body.hoverH, 3 + size * to * .35); m.body.landed = false; m.body.vel.y = 0; m.holder.position.y += .2; }
      }
      if (a === 'bigger') { t.facts.big = 1; t.facts.tiny = 0; t.props.tall = Math.max(t.props.tall ?? 0, .8); sfx.rumble(.8); bark(PLAY_LINES.bigger, 2.4); town(PLAY_TOWN.bigger, t.members[0].holder.position); }
      else { t.facts.tiny = 1; t.facts.big = 0; t.props.weight = Math.min(t.props.weight ?? .5, .2); sfx.pop(); bark(PLAY_LINES.smaller, 2); }
      if (pageState === 'loose') later(a === 'bigger' ? 1.2 : .4, () => checkPage(t));
      if (phase === 'words') later(.8, () => checkProblems(t));
      return;
    }
    if (a === 'many') {
      const first = t.members[0], have = t.members.length, n = Math.max(0, PLAY_ACT_LOOK.manyCount - have), c0 = first.holder.position;
      for (let i = 0; i < n; i++) {
        const ang = i / n * Math.PI * 2 + Math.random() * .3, r = 1.6 + Math.random() * 2.4, at = new T.Vector3(c0.x + Math.cos(ang) * r, g(), c0.z + Math.sin(ang) * r);
        const off = new T.Vector3(Math.cos(ang) * r, (Math.random() - .3) * 1.4, Math.sin(ang) * r);
        let mm: Member;
        if (t.painted) { const r0 = readFree(o.spec, t.word, { known: allKnown }); const b = o.buildThing({ ...r0, count: 1 } as FreeRead); mm = member(t, b.body, null, at, { radius: b.radius, height: b.height }, first.base * .75, Math.random() * 6.3, 2.5 + Math.random() * 3); }
        else { const c = creatureFor(t.word, t.kind, null, t.id * 13 + i); mm = member(t, c.root, c, at, c.extent, first.base * .7, Math.random() * 6.3, 2.5 + Math.random() * 3); }
        mm.body.offset = off; mm.body.home.copy(c0); mm.grow!.dur = .4 + i * .05;
      }
      first.body.offset = new T.Vector3(); first.body.home.copy(c0);
      t.facts.count = t.members.length; sfx.fanfare(); bark(PLAY_LINES.many, 2.4); town(PLAY_TOWN.many, c0);
      if (pageState === 'loose') later(.8, () => checkPage(t));
      if (phase === 'words') later(.8, () => checkProblems(t));
      return;
    }
    startRide(t);
  }

  // ── riding ──
  let riding: { t: Thing; m: Member; k: number; dur: number; from: T.Vector3; path: (k: number) => T.Vector3; seat: number; then?: () => void } | null = null;
  function startRide(t: Thing, path?: (k: number) => T.Vector3, dur?: number, then?: () => void) {
    if (riding) return;
    const m = t.members[0], from = o.zip().clone(), seat = Math.max(.25, m.body.height * .92), air = (t.props.flies ?? 0) >= .5 || (t.props.floats ?? 0) >= .5 || (t.props.carries ?? 0) >= .5;
    const c = new T.Vector3(1, 0, 1.5), R = PLAY_ACT_LOOK.rideRadius, H = air ? PLAY_ACT_LOOK.rideHigh : 0;
    const a0 = Math.atan2(from.z - c.z, from.x - c.x), r0 = Math.hypot(from.x - c.x, from.z - c.z);
    const loop = (k: number) => { const up = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 4) * Math.PI / 2), a = a0 + k * Math.PI * 2 * (air ? 1 : .6), r = r0 + (Math.min(R, 3 + r0) - r0) * up;
      return new T.Vector3(c.x + Math.cos(a) * r, g() + H * up + (air ? Math.sin(k * 30) * .08 : 0), c.z + Math.sin(a) * r); };
    m.body.mode = 'owned';
    riding = { t, m, k: 0, dur: dur ?? PLAY_ACT_LOOK.rideSecs, from, path: path ?? (air ? loop : (k: number) => { const p = loop(k); return new T.Vector3(p.x, g(), p.z); }), seat, then };
    sfx.whoosh(); bark(PLAY_LINES.ride, 2); town(PLAY_TOWN.ride, from);
  }
  const prevRide = new T.Vector3();
  function tickRide(dt: number) {
    const R = riding!; R.k = Math.min(1, R.k + dt / R.dur);
    const p = R.path(R.k), ahead = R.path(Math.min(1, R.k + .01)), yaw = Math.atan2(-(ahead.x - p.x), -(ahead.z - p.z));
    R.m.holder.position.set(p.x, p.y, p.z); R.m.holder.rotation.y = yaw + Math.PI / 2;
    o.ride(new T.Vector3(p.x, p.y + R.seat, p.z), yaw); prevRide.copy(p);
    if (R.k >= 1) { o.ride(null); const fin = R.then; R.m.body.mode = R.t.props.flies! >= .5 ? 'hover' : R.t.props.floats! >= .5 ? 'float' : R.t.kind === 'follows' ? 'follow' : 'ground'; R.m.body.home.copy(p); R.m.body.landed = false; riding = null; fin?.(); }
  }

  // ── Mira's page (the reused festival letter: its flight in from the rail, its catch and its fold) ──
  let pageState: 'waiting' | 'loose' | 'caught' | 'ground' | 'read' = 'waiting', pageT = 0;
  const letter = festivalLetter(root as unknown as T.Scene);
  const pagePos = new T.Vector3(), pageVel = new T.Vector3(), pageTarget = new T.Vector3();
  let catcher: { t: Thing; m: Member; how: string; k: number; line: string } | null = null, missSaid = false;
  function loosePage() {
    if (pageState !== 'waiting' || phase !== 'all') return; pageState = 'loose'; pageT = 0; bark(PLAY_LINES['page-loose'], 3.2);
    pageTarget.set(PLAY_PAGE.centre[0], 3.4, PLAY_PAGE.centre[2]);
  }
  function checkPage(t: Thing, contact = false) {
    if (pageState !== 'loose' || catcher || t.gone || pageT < 3.8) return false;
    if (contact && !t.members.some(m => m.holder.position.distanceTo(pagePos) < m.body.radius + .9)) return false;
    const extra = { ...t.facts };
    for (const c of PLAY_PAGE.catches) {
      if (!meets(t.props, c.when, extra)) continue;
      const m = t.members.reduce((a, b) => a.holder.position.distanceTo(pagePos) < b.holder.position.distanceTo(pagePos) ? a : b);
      const far = c.how === 'fetch' || c.how === 'lift' ? 14 : (m.body.radius + PLAY_PAGE.reachSlack + (t.facts.big ? 4 : 0));
      if (Math.hypot(m.holder.position.x - pagePos.x, m.holder.position.z - pagePos.z) > far) continue;
      catcher = { t, m, how: c.how, k: 0, line: c.line }; if (c.how === 'fetch' || c.how === 'lift') m.body.mode = 'owned'; return true;
    }
    if (!missSaid && !contact) { missSaid = true; later(1.5, () => bark(PLAY_LINES['page-miss'], 2.8)); }
    return false;
  }
  function tickPage(dt: number) {
    if (pageState === 'loose') {
      pageT += dt;
      letter.tick(dt, o.zip(), o.camera, false);
      if (pageT < 3.7) { pagePos.copy(letter.at); return; }
      if (pageT < 4.6) pagePos.lerp(pageTarget, Math.min(1, dt * 2));
      if (!catcher) {
        // wander above reach, pushed by the gusts
        if (pagePos.distanceTo(pageTarget) < .6) pageTarget.set(PLAY_PAGE.centre[0] + (Math.random() - .5) * 2 * PLAY_PAGE.wander[0], PLAY_PAGE.height[0] + Math.random() * (PLAY_PAGE.height[1] - PLAY_PAGE.height[0]), PLAY_PAGE.centre[2] + (Math.random() - .5) * 2 * PLAY_PAGE.wander[1]);
        pageVel.lerp(pageTarget.clone().sub(pagePos).normalize().multiplyScalar(PLAY_PAGE.speed), Math.min(1, dt * .8));
        if (world.gust > 0) pageVel.addScaledVector(world.gustDir, dt * 2.2);
        pagePos.addScaledVector(pageVel, dt); pagePos.x = Math.max(-7, Math.min(7.5, pagePos.x)); pagePos.z = Math.max(-9, Math.min(8.5, pagePos.z));
        pagePos.y = Math.max(PLAY_PAGE.height[0], Math.min(PLAY_PAGE.height[1] + 1, pagePos.y));
        // something already made may catch it as it drifts by
        if (Math.floor(pageT * 2) !== Math.floor((pageT - dt) * 2)) for (const t of things) if (!t.gone && checkPage(t, true)) break;
      } else {
        const C = catcher; C.k += dt;
        const hp = C.m.holder.position, top = hp.clone().setY(hp.y + C.m.body.height * .9);
        if (C.how === 'fetch' || C.how === 'lift') {
          // it goes to the page, then brings it to him
          if (C.k < 1.4) { hp.lerp(pagePos.clone().setY(pagePos.y - C.m.body.height * .5), Math.min(1, dt * 3)); }
          else { pagePos.copy(top); const z = o.zip(); hp.lerp(new T.Vector3(z.x + 1, z.y + 1.2, z.z), Math.min(1, dt * 2.2)); }
          if (C.k > 1.4 && C.k - dt <= 1.4) sfx.catch();
          if (C.k > 2.8) caught();
        } else {
          // it falls to the thing (snagged, stuck, held, blocked)
          pagePos.lerp(top, Math.min(1, dt * 2.5)); if (C.k > 1.1) caught();
        }
      }
      letter.at.copy(pagePos);
    } else if (pageState === 'caught') { letter.tick(dt, o.zip(), o.camera, false); }
  }
  function caught() {
    const C = catcher!; pageState = 'caught'; catcher = null;
    if (C.m.body.mode === 'owned' && !riding) { C.m.body.mode = (C.t.props.flies ?? 0) >= .5 ? 'hover' : (C.t.props.floats ?? 0) >= .5 ? 'float' : 'ground'; C.m.body.home.copy(C.m.holder.position); }
    letter.catchBy(({ fetch: 'kite', snag: 'canopy', stick: 'bloom', hold: 'chase', lift: 'lift', block: 'chase', sing: 'music' } as Record<string, any>)[C.how] ?? 'chase');
    bark(C.line, 3); fx.burst(pagePos.clone(), 24, 1.4, '#ffce76');
    api.onPageCaught?.(C.how, C.t.word);
  }

  // ── part 2: the loss (the Warden's scene calls this) ──
  const frozen: { obj: T.Object3D; c: LetterCreature | null }[] = [];
  let groundPage: T.Group | null = null;
  function pageMesh() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d')!;
    x.fillStyle = '#fff4d6'; x.fillRect(0, 0, 256, 320); x.strokeStyle = 'rgba(160,110,60,.4)'; x.lineWidth = 3; x.strokeRect(8, 8, 240, 304);
    x.fillStyle = '#2a6f8c'; x.font = '400 64px "Caveat Brush", Georgia, serif'; x.textAlign = 'center'; x.fillText('Kite day!', 128, 92);
    x.fillStyle = 'rgba(42,111,140,.45)'; x.font = '400 34px "Caveat Brush", Georgia, serif';
    ['meet me by', 'the long', 'bridge', '— Mira'].forEach((s, i) => x.fillText(s, 128, 150 + i * 40));
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const gp = new T.Group(); gp.name = 'mira-page-ground';
    const sheet = new T.Mesh(new T.PlaneGeometry(.5, .62), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide, toneMapped: false })); sheet.rotation.x = -Math.PI / 2 + .12; sheet.rotation.z = .4; sheet.position.y = .04; gp.add(sheet);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: '#ffe7a8', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .55 })); halo.scale.setScalar(1.3); halo.position.y = .2; gp.add(halo);
    return gp;
  }
  function lose() {
    if (phase !== 'all') return;
    phase = 'lost'; lostAt = clock;
    // what is being made right now stops half-formed and goes white: the line itself if it is open, else the newest thing
    const z = o.zip(), y = o.zipYaw();
    if (o.line.isOpen && o.line.text.trim()) {
      const c = letterCreature({ word: o.line.text.trim().slice(0, 14), plan: 'wings', colour: '#ffffff', seed: 3 });
      c.root.position.set(z.x - Math.sin(y) * 1.6, z.y + .6, z.z - Math.cos(y) * 1.6); root.add(c.root); c.tick(.3, o.camera, 0); c.whiten(1); c.freeze(true); frozen.push({ obj: c.root, c });
      o.line.close(false);
    }
    const newest = things.filter(t => !t.gone).slice(-1)[0];
    for (const t of things.filter(x => !x.gone)) {
      if (t === newest && !frozen.length) {
        for (const m of t.members) { m.body.frozen = true; m.grow = null; m.creature?.whiten(1); m.creature?.freeze(true); if (!m.creature) whitenObj(m.inner); frozen.push({ obj: m.holder, c: m.creature }); }
        continue;
      }
      later(.6 + Math.random() * 1.5, () => unmake(t, true));
    }
    if (riding) { o.ride(null); riding = null; }
    if (pageState === 'loose' && !catcher) pageState = 'waiting';
    // every word goes
    ribbon.length = 0; met.clear(); borrowed.clear();
    // Mira's page on the ground at his feet
    groundPage = pageMesh(); groundPage.position.set(z.x - Math.sin(y) * .9, g(), z.z - Math.cos(y) * .9); root.add(groundPage); pageState = 'ground';
    letter.at.set(0, -50, 0);
    // the way out closes, and the places words are met are there to find
    setupProblems(); setupSources();
    later(1.4, () => bark(PLAY_LINES.lost, 3));
    api.onLost?.();
  }
  let lostAt = 0;
  function whitenObj(obj: T.Object3D) { obj.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; const ms = (Array.isArray(me.material) ? me.material : [me.material]).map(m => { const c = (m as T.MeshBasicMaterial).clone(); if (c.color) c.color.set('#f4f6fa'); if ((c as any).emissive) (c as any).emissive.set('#9aa4b4'); return c; }); me.material = Array.isArray(me.material) ? ms : ms[0]; }); }

  // ── part 3: words, met one by one ──
  const met = new Set<string>(), borrowed = new Map<string, number>();
  const engine = createNgram(2);
  const canUse = (w: string) => met.has(w) || borrowed.has(w);
  const ribbon: { word: string; kind: 'met' | 'heard' | 'said' }[] = [];
  const RIBBON_LEN = () => phase === 'all' ? PLAY_LIMITS.ribbon : 9;
  function pushRibbon(words: string[]) {
    if (phase === 'all') { for (const w of words) ribbon.push({ word: w, kind: 'said' }); while (ribbon.length > RIBBON_LEN()) ribbon.shift(); }
  }
  /** a heard word's bead: it lasts while it is on the ribbon; each word he says moves the ribbon on */
  function spend(w: string) {
    if (!borrowed.has(w) || met.has(w)) return;
    const left = borrowed.get(w)! - 1; if (left <= 0) { borrowed.delete(w); later(1.2, () => bark(fill(PLAY_LINES['borrow-gone'], { w }), 2.4)); } else borrowed.set(w, left);
  }
  function meet(w: string, from: T.Vector3) {
    if (met.has(w)) return; met.add(w); borrowed.delete(w);
    flyWord(w, from, '#ffd36b'); later(.9, () => { sfx.chime(); bark(fill(w === PLAY_PAGE.pageWord && met.size === 1 ? PLAY_LINES['page-read'] : PLAY_LINES.met, { w }), 2.8); });
    if (phase === 'lost') phase = 'words';
  }
  function hear(words: string[], line: string, from: T.Vector3) {
    engine.read(line);
    for (const w of words) if (!met.has(w)) { borrowed.set(w, 4); flyWord(w, from, '#d79bff'); }
    later(3.4, () => bark(fill(PLAY_LINES.heard, { w: words.find(w => !met.has(w)) ?? words[0] }), 2.6));
  }
  const flying: { m: T.Mesh; from: T.Vector3; t: number }[] = [];
  function flyWord(w: string, from: T.Vector3, col: string) { const gl = glyph(w, { height: .3, color: col, intensity: 2, backing: false }); gl.position.copy(from); root.add(gl); flying.push({ m: gl, from: from.clone(), t: 0 }); }

  // the places words are met: signs (a painted board), touchables (the thing itself), voices (a person)
  const sources: { s: PlaySource; done: boolean; obj: T.Object3D | null; at: T.Vector3 }[] = [];
  function signBoard(word: string) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 112; const x = c.getContext('2d')!;
    x.fillStyle = '#e9d6b0'; x.fillRect(0, 0, 256, 112); x.strokeStyle = '#7a5232'; x.lineWidth = 8; x.strokeRect(4, 4, 248, 104);
    x.fillStyle = '#2b4a6a'; x.font = '400 72px "Caveat Brush", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(word, 128, 60);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const gr = new T.Group(), board = new T.Mesh(new T.PlaneGeometry(.8, .35), new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide })); board.position.y = 0; gr.add(board);
    const post = new T.Mesh(new T.CylinderGeometry(.03, .04, 1, 6), new T.MeshLambertMaterial({ color: '#7a5232' })); post.position.y = -.65; gr.add(post);
    return gr;
  }
  function setupSources() {
    for (const s of PLAY_SOURCES) {
      const at = new T.Vector3(s.at[0], g(), s.at[1]); let obj: T.Object3D | null = null;
      if (s.kind === 'sign') { obj = signBoard(s.words[0]); obj.position.set(at.x, g() + (s.y ?? 1.6), at.z); obj.rotation.y = s.yaw ?? 0; root.add(obj); }
      else if (s.kind === 'touch') { const r = readFree(o.spec, s.words[0], { known: allKnown }); if (r.thing) { const b = o.buildThing({ ...r, count: 1 } as FreeRead); obj = new T.Group(); obj.add(b.body); obj.position.copy(at); root.add(obj); } }
      else { o.guide.anchor(s.who!, () => (personNear(at) ?? at).clone().setY(g() + 1.9)); }
      sources.push({ s, done: false, obj, at });
    }
  }
  /** a townsperson standing near a spot (their root), or null */
  let folk: T.Object3D[] | null = null;
  function personNear(at: T.Vector3): T.Vector3 | null {
    if (!folk) { folk = []; o.root.parent?.traverse(x => { if ((x as T.SkinnedMesh).isSkinnedMesh) { let r: T.Object3D = x; while (r.parent && r.parent.type !== 'Scene' && r.parent.children.length <= 8) r = r.parent; if (!folk!.includes(r)) folk!.push(r); } }); }
    let best: T.Vector3 | null = null, bd = 4; for (const f of folk) { const p = f.getWorldPosition(new T.Vector3()); const d = Math.hypot(p.x - at.x, p.z - at.z); if (d < bd && Math.abs(p.y - g()) < 2) { bd = d; best = p; } } return best;
  }
  function tickSources(dt: number) {
    const z = o.zip();
    // the page at his feet: stepping onto it reads its first word
    if (pageState === 'ground' && groundPage) {
      const d = Math.hypot(z.x - groundPage.position.x, z.z - groundPage.position.z), k = .55 + Math.sin(clock * 3) * .2 + (clock - lostAt > 6 ? .25 : 0);
      ((groundPage.children[1] as T.Sprite).material as T.SpriteMaterial).opacity = k;
      if (d < .75 && clock - lostAt > 2.5) { pageState = 'read'; engine.read('kite day! meet me by the long bridge. mira'); meet(PLAY_PAGE.pageWord, groundPage.position.clone().setY(g() + .3)); }
    }
    if (phase !== 'words' && phase !== 'lost') return;
    if (pageState !== 'read') return;
    for (const S of sources) {
      if (S.done) continue; const d = Math.hypot(z.x - S.at.x, z.z - S.at.z), reach = S.s.reach ?? 1.5;
      if (d > reach) continue; S.done = true;
      const from = S.obj ? S.obj.getWorldPosition(new T.Vector3()).setY(g() + (S.s.y ?? 1.2)) : S.at.clone().setY(g() + 1.8);
      if (S.s.kind === 'voice') { o.guide.bark(S.s.who!, S.s.line!, 5.5); later(.6, () => hear(S.s.words, S.s.line!, from)); }
      else { engine.read(S.s.words.join(' ')); for (const w of S.s.words) meet(w, from); if (S.s.kind === 'touch' && S.obj) { fx.burst(from, 16, 1.2, '#ffd36b'); S.obj.scale.multiplyScalar(.92); } }
    }
    void dt;
  }

  // ── the open problems (built at the loss) ──
  const problems: { p: PlayProblem; solved: boolean; solid: unknown; vis: T.Object3D | null; stopSaid: number; k: number; how: string }[] = [];
  let darkMat: T.ShaderMaterial | null = null, door: T.Group | null = null, landing: T.Group | null = null;
  function setupProblems() {
    if (problems.length) return;
    for (const p of PLAY_PROBLEMS) {
      const [x0, x1, z0, z1] = p.block; const solid = x1 > x0 && o.solid ? o.solid.add(x0, x1, z0, z1) : null;
      let vis: T.Object3D | null = null;
      if (p.id === 'dark') vis = darkVeil(p);
      else if (p.id === 'door') vis = (door = doorMesh(p));
      problems.push({ p, solved: false, solid, vis, stopSaid: -99, k: 0, how: '' });
    }
  }
  function darkVeil(p: PlayProblem) {
    const [x0, x1, z0, z1] = p.block, w = x1 - x0, d = z1 - z0, h = 3.6;
    darkMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: { value: 0 }, uClear: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float uT, uClear; varying vec3 vP;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ float s = n(vP.xy*1.7 + vec2(uT*.3, -uT*.2)) * .6 + n(vP.zy*2.3 - uT*.25) * .4;
          float a = (.86 + s*.14) * (1. - uClear) * smoothstep(${(h).toFixed(1)}, ${(h - 1).toFixed(1)}, vP.y + ${(h / 2).toFixed(1)});
          gl_FragColor = vec4(mix(vec3(.03,.02,.07), vec3(.16,.09,.28), s) , a); }` });
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), darkMat); m.position.set((x0 + x1) / 2, g() + h / 2, (z0 + z1) / 2); m.renderOrder = 7; root.add(m); return m;
  }
  function doorMesh(p: PlayProblem) {
    const gr = new T.Group(); gr.name = 'warden-door'; const wood = new T.MeshLambertMaterial({ color: '#7d6a8a' }), pale = new T.MeshLambertMaterial({ color: '#e6ecf4', emissive: '#384050' });
    const [x0, x1] = [p.block[0] + .2, p.block[1] - .2], zc = p.block[3] - .15, w = x1 - x0;
    for (const x of [x0, x1]) { const post = new T.Mesh(new T.BoxGeometry(.16, 2.5, .16), pale); post.position.set(x, 1.25, zc); gr.add(post); }
    const lintel = new T.Mesh(new T.BoxGeometry(w + .3, .18, .2), pale); lintel.position.set((x0 + x1) / 2, 2.55, zc); gr.add(lintel);
    const leaf = new T.Group(); leaf.position.set(x0 + .08, 0, zc); gr.add(leaf);
    const panel = new T.Mesh(new T.BoxGeometry(w - .16, 2.2, .1), wood); panel.position.set((w - .16) / 2, 1.15, 0); leaf.add(panel);
    for (let i = 0; i < 3; i++) { const band = new T.Mesh(new T.BoxGeometry(w - .2, .07, .12), pale); band.position.set((w - .16) / 2, .4 + i * .75, .01); leaf.add(band); }
    const latch = new T.Mesh(new T.BoxGeometry(.5, .08, .08), pale); latch.position.set(w - .5, 1.3, -.1); leaf.add(latch);
    gr.userData.leaf = leaf; gr.position.y = g(); root.add(gr); return gr;
  }
  function checkProblems(t: Thing) {
    for (const P of problems) {
      if (P.solved || t.gone) continue;
      const near = t.members.some(m => Math.hypot(m.holder.position.x - P.p.at[0], m.holder.position.z - P.p.at[2]) < P.p.reach + m.body.radius) || o.zip().distanceTo(new T.Vector3(P.p.at[0], o.zip().y, P.p.at[2])) < P.p.reach;
      if (!near) continue;
      const ans = P.p.answers.find(a => meets(t.props, a.when, t.facts));
      if (ans) { solve(P, ans.how, t, ans.line); return; }
      const no = P.p.refuse?.find(a => meets(t.props, a.when, t.facts)); if (no) { later(1.2, () => bark(no.line, 3)); if (P.p.id === 'door' && door) { sfx.thud(); doorShake = .6; } }
      // a failure shows its reason: the answer it came nearest to, and the first thing it lacked, flare on it
      const why = no ? Object.keys(no.when)[0] : missing(t, P.p.answers);
      if (why) { if (P.p.id === 'gap' && (t.props.spans ?? 0) >= .3) sag(t); later(.5, () => flare(topOf(t), PLAY_MISS_MARK[why] ?? 'not ' + why)); }
    }
  }
  let doorShake = 0, doorOpen = 0, solvedCount = 0;
  function missing(t: Thing, answers: { when: Record<string, number> }[]) {
    let best: string | null = null, bestHit = -1;
    for (const a of answers) { const ks = Object.keys(a.when), have = (k: string) => ((t.props as any)[k] ?? t.facts[k] ?? 0) >= a.when[k];
      const hit = ks.filter(have).length / ks.length, lack = ks.find(k => !have(k)); if (lack && hit > bestHit) { bestHit = hit; best = lack; } }
    return best;
  }
  // a span too short for the gap: it reaches out over the drop and sags, then falls back
  function sag(t: Thing) { const m = t.members[0]; m.body.mode = 'owned'; const from = m.holder.position.clone(), to = new T.Vector3(2.5, g() - .4, -12.6); let k = 0;
    const step = () => { k += 1 / 60; const e = Math.min(1, k / .8); m.holder.position.lerpVectors(from, to, e); m.holder.rotation.z = -Math.max(0, k - .8) * .5; if (k < 2.2) requestAnimationFrame(step); else { m.holder.rotation.z = 0; m.holder.position.copy(from); m.body.mode = 'ground'; } }; step(); sfx.thud(); }
  function solve(P: typeof problems[number], how: string, t: Thing, line: string) {
    P.solved = true; P.how = how; solvedCount++; later(.8, () => bark(line, 3)); sfx.fanfare();
    if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; }
    if (P.p.id === 'door' && (how === 'latch' || how === 'slip')) {
      // it goes over (or under) and the latch lifts from the far side
      const m = t.members[0]; m.body.mode = 'owned'; const from = m.holder.position.clone(), to = new T.Vector3(P.p.at[0], g() + (how === 'latch' ? 2.9 : .1), P.p.at[2] - 1.2);
      let k = 0; const step = () => { k += 1 / 60; m.holder.position.lerpVectors(from, to, Math.min(1, k / 1.2)); if (k < 1.2) requestAnimationFrame(step); else { m.body.mode = (t.props.flies ?? 0) >= .5 ? 'hover' : 'ground'; m.body.home.copy(to); } }; step();
    }
    if (P.p.id === 'gap') crossGap(t, how);
  }
  function ensureLanding() {
    if (landing) return; const far = new T.Vector3(...PLAY_GAP_FAR); far.y = g();
    landing = new T.Group(); const top = new T.Mesh(new T.CylinderGeometry(2.4, 1.2, .9, 24), new T.MeshLambertMaterial({ color: '#d8b48c' })); top.position.y = -.45; landing.add(top);
    const rim = new T.Mesh(new T.TorusGeometry(2.35, .06, 6, 40), new T.MeshLambertMaterial({ color: '#f1e2c4' })); rim.rotation.x = Math.PI / 2; rim.position.y = .02; landing.add(rim);
    landing.position.copy(far); root.add(landing);
  }
  function crossGap(t: Thing, how: string) {
    const far = new T.Vector3(...PLAY_GAP_FAR); far.y = g();
    addWalkRegion(far.x, far.z, 2.4);
    ensureLanding();
    const from = o.zip().clone(), m = t.members[0];
    if (how === 'span') {
      // the made thing lies down across the gap, and he walks it
      m.body.mode = 'owned'; const mid = from.clone().lerp(far, .5); m.holder.position.set(mid.x, g() - .05, mid.z); m.holder.rotation.y = Math.atan2(-(far.x - from.x), -(far.z - from.z)) + Math.PI / 2;
      const len = from.distanceTo(far), box = new T.Box3().setFromObject(m.inner), L = Math.max(.5, box.max.x - box.min.x);
      m.holder.scale.set(len / L * m.holder.scale.x, m.holder.scale.y, Math.max(1, m.holder.scale.z)); m.grow = null; m.holder.position.x -= 0;
      m.inner.position.x = -(box.min.x + box.max.x) / 2 / m.holder.scale.x;
    }
    later(1.2, () => startRide(t, k => { const p = from.clone().lerp(far, k * k * (3 - 2 * k)); p.y = g() + (how === 'span' ? 0 : Math.sin(k * Math.PI) * 2.2); return p; }, 3.4, () => { later(1, () => bark(PLAY_LINES.end, 3.4)); api.onCrossed?.(); }));
  }
  function tickProblems(dt: number) {
    if (darkMat) { darkMat.uniforms.uT.value = clock; const P = problems.find(x => x.p.id === 'dark'); if (P?.solved) darkMat.uniforms.uClear.value = Math.min(1, darkMat.uniforms.uClear.value + dt * .5); }
    if (door) { const P = problems.find(x => x.p.id === 'door'); if (P?.solved) doorOpen = Math.min(1, doorOpen + dt * .7); doorShake = Math.max(0, doorShake - dt);
      const leaf = door.userData.leaf as T.Group; leaf.rotation.y = doorOpen * 1.7 + Math.sin(clock * 50) * doorShake * .03; }
    if (phase !== 'words') return;
    const z = o.zip();
    for (const P of problems) {
      if (P.solved) continue;
      const d = Math.hypot(z.x - P.p.at[0], z.z - P.p.at[2]);
      if (d < (P.p.id === 'gap' ? 1.6 : 2.2) && clock - P.stopSaid > 14 && (P.p.id !== 'gap' || problems.find(x => x.p.id === 'door')?.solved)) { P.stopSaid = clock; bark(PLAY_LINES[P.p.stop], 2.6); }
    }
  }

  // ── his ribbon fans out when his chest ring is tapped (20 Dec steer; docs/THE-WHOLE-GAME.md 2.4): nearest the thumb the
  // ghosts (the engine's likeliest next words given what is on the line, and words for met things nearby), above them the
  // words he holds (recent ones first), and over his head the beads of his last sentence: tap one, then a word, and he
  // says it again with that one changed. One tap adds a word. Typing stays as an extra on a keyboard.
  const allEngine = createNgram(2); allEngine.read(PLAY_ALL_TEXT);
  let lastSentence: string[] = [], swapAt = -1;
  type FanItem = { key: string; word: string; row: 'ghost' | 'word' | 'bead'; col: string; i: number };
  const fanGlyphs = new Map<string, T.Mesh>();
  function fanItems(): FanItem[] {
    if (!o.line.isOpen || phase === 'lost' || riding) return [];
    const eng = phase === 'all' ? allEngine : engine, allowed = (w: string) => !fillers.has(w) && (phase === 'all' || canUse(w)) && !PLAY_ACTS[w] || (phase === 'all' && !!PLAY_ACTS[w]);
    const said = o.line.text.toLowerCase().split(/[^a-z']+/).filter(Boolean), ctx = said.length ? said.slice(-1) : lastSentence.slice(-1);
    const ghosts: string[] = [];
    for (const s of ctx.length ? eng.suggest(ctx, 6, 10) : []) if (allowed(s.word) && !ghosts.includes(s.word)) ghosts.push(s.word);
    // words for met things nearby (what he stands beside primes what he says)
    const z = o.zip();
    for (const S of sources) if (Math.hypot(z.x - S.at.x, z.z - S.at.z) < 5) for (const w of S.s.words) if (allowed(w) && !ghosts.includes(w)) ghosts.push(w);
    if (phase === 'all') for (const t of things.slice().reverse()) if (!t.gone && Math.hypot(z.x - t.members[0].holder.position.x, z.z - t.members[0].holder.position.z) < 6 && ghosts.length < 3) for (const a of ['bigger', 'many', 'ride']) if (!ghosts.includes(a)) ghosts.push(a);
    const g4 = ghosts.slice(0, 4);
    const held = phase === 'all' ? [...new Set([...ribbon.map(r => r.word).reverse(), ...PLAY_STAPLES])] : [...[...borrowed.keys()], ...[...met].reverse()];
    const words = held.filter(w => !g4.includes(w) && !fillers.has(w)).slice(0, 8);
    const out: FanItem[] = [];
    g4.forEach((w, i) => out.push({ key: 'g:' + w, word: w, row: 'ghost', col: borrowed.has(w) ? '#d79bff' : '#fff2b8', i }));
    words.forEach((w, i) => out.push({ key: 'w:' + w, word: w, row: 'word', col: borrowed.has(w) ? '#d79bff' : phase === 'all' ? '#ffe7a0' : '#ffd36b', i }));
    lastSentence.forEach((w, i) => out.push({ key: 'b:' + i + ':' + w, word: w, row: 'bead', col: i === swapAt ? '#ff7a8a' : '#9fe9ff', i }));
    return out;
  }
  function tickFan() {
    const items = fanItems(), keep = new Set(items.map(x => x.key)), z = o.zip();
    for (const [k, m] of fanGlyphs) if (!keep.has(k)) { m.removeFromParent(); fanGlyphs.delete(k); }
    const cam = o.camera.position, right = new T.Vector3(cam.z - z.z, 0, -(cam.x - z.x)).normalize().negate(), toCam = new T.Vector3(cam.x - z.x, 0, cam.z - z.z).normalize();
    const rows = { ghost: items.filter(x => x.row === 'ghost').length, word: items.filter(x => x.row === 'word').length, bead: items.filter(x => x.row === 'bead').length };
    for (const it of items) {
      let m = fanGlyphs.get(it.key); if (!m) { m = glyph(it.word, { height: it.row === 'ghost' ? .27 : it.row === 'bead' ? .17 : .2, color: it.col, intensity: it.row === 'ghost' ? 2.4 : 1.6, backing: true, frame: it.row === 'ghost' }); m.name = 'fan-' + it.key; root.add(m); fanGlyphs.set(it.key, m); m.scale.setScalar(.01); }
      setHolo(m.material as T.Material, { color: it.col });
      const n = rows[it.row], u = n > 1 ? it.i - (n - 1) / 2 : 0;
      const spread = it.row === 'ghost' ? .95 : it.row === 'word' ? .78 : .55, up = it.row === 'ghost' ? .55 : it.row === 'word' ? 2.05 + Math.abs(u) * -.06 : 2.6, fwd = it.row === 'ghost' ? 1.1 : .35;
      m.position.set(z.x + right.x * u * spread + toCam.x * fwd, z.y + up + (it.row === 'ghost' ? Math.sin(clock * 3 + it.i) * .03 : 0), z.z + right.z * u * spread + toCam.z * fwd);
      m.quaternion.copy(o.camera.quaternion); m.scale.setScalar(Math.min(1, m.scale.x + .12) * (it.row === 'bead' && it.i === swapAt ? 1 + Math.sin(clock * 10) * .08 : 1));
    }
    if (!o.line.isOpen) swapAt = -1;
  }
  // taps on the fan: a word goes on the line; a bead of the last sentence is picked to be swapped
  const pv = new T.Vector3();
  const onDown = (e: PointerEvent) => {
    if (riding || !fanGlyphs.size) return;
    const r = o.host.getBoundingClientRect();
    let best: string | null = null, bd = 36;
    for (const [k, m] of fanGlyphs) { pv.copy(m.position).project(o.camera); if (pv.z > 1) continue; const x = r.left + (pv.x * .5 + .5) * r.width, y = r.top + (-pv.y * .5 + .5) * r.height, d = Math.hypot(e.clientX - x, e.clientY - y); if (d < bd) { bd = d; best = k; } }
    if (!best) return;
    e.stopPropagation(); e.preventDefault();
    const [row, a, b] = best.split(':');
    if (row === 'b') { swapAt = +a; o.line.setText(lastSentence.join(' ')); sfx.tap(); return; }
    const word = row === 'g' || row === 'w' ? a : b;
    if (swapAt >= 0 && lastSentence.length) { const ws = lastSentence.slice(); ws[swapAt] = word; swapAt = -1; sfx.tap(); o.line.send(ws.join(' ')); return; }
    const cur = o.line.text.trim(); o.line.setText((cur ? cur + ' ' : '') + word); sfx.tap();
  };
  window.addEventListener('pointerdown', onDown, true);

  // ── a failure shows its reason: the property that failed flares on the thing (20 Dec steer) ──
  const flares: { m: T.Mesh; t: number; at: () => T.Vector3 }[] = [];
  function flare(at: () => T.Vector3, label: string) {
    const gl = glyph('✕ ' + label, { height: .24, color: HOLO.warn, intensity: 2.8, backing: true, frame: true }); root.add(gl); flares.push({ m: gl, t: 0, at }); sfx.hmm();
  }
  function tickFlares(dt: number) {
    for (const f of [...flares]) { f.t += dt; const p = f.at(); f.m.position.set(p.x, p.y + .3 + f.t * .08, p.z); f.m.quaternion.copy(o.camera.quaternion); f.m.scale.setScalar(1 + Math.sin(f.t * 12) * .2 * Math.exp(-f.t * 2));
      setHolo(f.m.material as T.Material, { opacity: Math.max(0, Math.min(1, (3.4 - f.t) / .8)) }); if (f.t > 3.4) { f.m.removeFromParent(); flares.splice(flares.indexOf(f), 1); } }
  }
  const topOf = (t: Thing) => () => { const m = t.members[0]; return m.holder.position.clone().setY(m.holder.position.y + Math.max(.6, m.body.height)); };

  // test key and URL switch for the loss: F8 (or ?pf2=lost: lose after two seconds)
  const onKey = (e: KeyboardEvent) => { if (e.key === 'F8') { e.preventDefault(); lose(); } };
  window.addEventListener('keydown', onKey);
  const params = new URLSearchParams(location.search);
  if (params.get('pf2') === 'lost') later(2, lose);

  const api = {
    root, world, get phase() { return phase; }, get things() { return things.filter(t => !t.gone).map(t => ({ word: t.word, kind: t.kind, painted: t.painted, members: t.members.length, facts: t.facts, props: Object.fromEntries(Object.entries(t.props).map(([k, v]) => [k, +v.toFixed(2)])), at: t.members[0].holder.position.toArray().map(v => +v.toFixed(2)) })); },
    get page() { return { state: pageState, at: pagePos.toArray().map(v => +v.toFixed(2)) }; },
    get met() { return [...met]; }, get borrowed() { return [...borrowed.entries()]; },
    get problems() { return problems.map(P => ({ id: P.p.id, solved: P.solved, how: P.how })); },
    get riding() { return !!riding; },
    get blocks() { return blocks.blocks.map(b => [b.ch, +b.m.position.x.toFixed(2), +b.m.position.y.toFixed(2), +b.m.position.z.toFixed(2)]); }, get standing() { return standY; }, get hopping() { return !!hop; },
    get fan() { return [...fanGlyphs.keys()]; }, openLine: () => o.line.open(), closeLine: () => o.line.close(false), tapFan(key: string) { const m = fanGlyphs.get(key); if (!m) return false; const r = o.host.getBoundingClientRect(); pv.copy(m.position).project(o.camera); onDown({ clientX: r.left + (pv.x * .5 + .5) * r.width, clientY: r.top + (-pv.y * .5 + .5) * r.height, stopPropagation() {}, preventDefault() {} } as unknown as PointerEvent); return true; },
    say, lose, loosePage, kindOf: (w: string) => kinds.kindOf(w), act,
    /** the Warden's scene may listen (task SC1) */
    onPageCaught: null as null | ((how: string, word: string) => void), onLost: null as null | (() => void), onCrossed: null as null | (() => void),
    /** marks for the say line: after the loss a word he has not met is drawn with the wave (it will fall as letters) */
    marks(text: string) { if (phase === 'all') return null; return text.split(/\s+/).filter(Boolean).map(tok => { const w = freeWords(o.spec, tok)[0]; return !w || fillers.has(w) ? null : met.has(w) ? null : borrowed.has(w) ? 'fresh' as const : 'nonsense' as const; }); },
    tick(dt: number) {
      clock += dt; fx.tick(dt);
      for (const e of queue.filter(x => x.t <= clock)) { queue.splice(queue.indexOf(e), 1); e.fn(); }
      const z = o.zip();
      world.tick(dt, z);
      for (const t of things) {
        if (t.gone) continue; t.t += dt;
        for (const m of t.members) {
          if (m.grow) { m.grow.t += dt; const k = Math.min(1, m.grow.t / m.grow.dur), e = 1 + Math.sin(k * Math.PI) * .12 * (1 - k); m.holder.scale.setScalar((m.grow.from + (m.grow.to - m.grow.from) * (k * k * (3 - 2 * k))) * e); if (k >= 1) m.grow = null; }
          if (m.body.squashed) m.inner.scale.y = Math.max(.28, m.inner.scale.y - dt * 5);
          m.creature?.tick(dt, o.camera, m.body.speed);
          if (m.creature && t.kind === 'rings' && Math.floor(t.t / 2.2) !== Math.floor((t.t - dt) / 2.2) && !m.body.frozen) { m.creature.pulse(); if (m === t.members[0] && phase !== 'lost') sfx.bellAt(392 + (t.word.length % 5) * 60, .35); }
        }
      }
      for (const f of frozen) f.c?.tick(0, o.camera, 0);
      if (riding) tickRide(dt);
      if (hop) tickHop(dt);
      // letter blocks: pushed by his walk, and he stands on one he steps onto
      blocks.tick(dt, { at: z, vx: (z.x - lastZ.x) / Math.max(dt, 1e-4), vz: (z.z - lastZ.z) / Math.max(dt, 1e-4), feet: standY ?? g() });
      if (!riding && !hop) { const top = blocks.standAt(z.x, z.z, standY ?? g()); if (top !== null && top > g() + .05) { if (standY !== top) { standY = top; o.lift(top); } } else if (standY !== null) { standY = null; o.lift(g()); } }
      tickPage(dt);
      // a carrying or flying thing he walks onto takes him for a ride (the ride act, without a word)
      if (!riding && phase === 'all') for (const t of things) { if (t.gone || (t.props.carries ?? 0) < .5 || t.t < 1.5) continue; const m = t.members[0]; if (m.body.mode === 'owned') continue; const d = Math.hypot(z.x - m.holder.position.x, z.z - m.holder.position.z); if (d < Math.max(.6, m.body.radius * .7) && Math.abs(m.holder.position.y - g()) < .6) { startRide(t); break; } }
      // loose letters: his feet kick them
      const vx = (z.x - lastZ.x) / Math.max(dt, 1e-4), vz = (z.z - lastZ.z) / Math.max(dt, 1e-4); lastZ.copy(z);
      loose.tick(dt, { at: z, vx, vz });
      for (const f of [...flying]) { f.t += dt; const k = Math.min(1, f.t / .9), to = z.clone().setY(z.y + 1.6); f.m.position.lerpVectors(f.from, to, k * k); f.m.position.y += Math.sin(k * Math.PI) * .8; f.m.quaternion.copy(o.camera.quaternion); f.m.scale.setScalar(1 + Math.sin(k * Math.PI) * .6); if (k >= 1) { f.m.removeFromParent(); flying.splice(flying.indexOf(f), 1); fx.burst(to, 8, .8, '#ffd36b'); } }
      tickSources(dt); tickProblems(dt); tickFan(); tickFlares(dt);
      // the page comes loose by itself if the player has not made two things in a while
      if (phase === 'all' && pageState === 'waiting' && clock > 40) loosePage();
    },
    dispose() { window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('keydown', onKey); root.removeFromParent(); },
  };
  const lastZ = o.zip().clone();
  let standY: number | null = null;
  (window as any).__vlPlay = api;
  return api;
}
export type Play = ReturnType<typeof buildPlay>;
