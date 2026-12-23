import * as T from 'three';
import { sfx } from '../sfx';
import { materialOf } from '../worlds/first-words-sound';
import type { Guide } from '../guide';
import { readFree, freeWords, spaceOf, type FreeRead, type UtterSpec } from '../kit/utter';
import { buildWordKind, meets, type Props } from '../kit/word-kind';
import { letterCreature, glowTexture, type LetterCreature } from '../kit/letter-creature';
import { looseLetters } from '../kit/loose-letters';
import { letterBlocks, type Block } from '../kit/letter-blocks';
import { lensDepth, type LensDepth } from '../kit/lens-depth';
import { boxIn, inTheWay, outOf, placeInView, type Box, type PlaceAsk, type Size } from './play-place'; import { sayingsInWorld } from '../kit/sayings';   // (task LN1)
import { crossed as crossedBy, findPlace, lensOf, seen, type Ask, type Over, type Place } from './word-place';
import { thingWorld, type Body } from '../kit/thing-world';
import { createNgram } from '../kit/ngram';
import { glyph, setHolo, sparks, HOLO } from '../kit/holo';
import { createLensGlide } from '../kit/lens-glide';   // (task HT1)
import { createTillUnseen, type Mover } from '../kit/till-unseen';   // (task HT1)
import { markSprite } from '../kit/marks';
import { makeBead, type Bead } from '../kit/bead-look';
import { addWalkRegion } from '../facade';
import { festivalLetter } from './festival';
import { buildInward, type MadePerson } from './inward-place';
import { buildSeal } from './seal-place';
import { buildPiecesPlace, type RowThing } from './pieces-place';   // (task AG1) the arranging game: pieces, the wheel, the row
import { buildTrap } from './trap-place';   // (task AG1) the Warden's trap and his opening
import { lettersOfLight } from '../kit/piece-wheel';   // (task CS2) the fan's guessed words drawn as the wheel's words are
import { PIECE_TRAP, PIECE_WHEEL_LOOK } from '../worlds/first-words-pieces';
import { PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS, PLAY_ARCHETYPE_KIND, PLAY_MOVES_KIND, PLAY_BODIES, PLAY_ACTS, PLAY_STOP, PLAY_LIMITS, PLAY_ACT_LOOK,
  PLAY_PAGE, PLAY_TOWN, PLAY_LINES, PLAY_SOURCES, PLAY_PROBLEMS, PLAY_GAP_FAR, PLAY_MISS_MARK, PLAY_STONES, PLAY_ALL_TEXT, PLAY_STAPLES, PLAY_PAGES, PLAY_NUMBERS, PLAY_FACES, PLAY_FLAPS, type PlayProblem, type PlaySource } from '../worlds/first-words-play';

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
import { meshFirstHit } from '../kit/tri-bvh';   // (task CM2)
import { seatOf, stirMade } from '../kit/made-things'; import { MADE_MOVES } from '../worlds/first-words-made';   // (task QM1, AS1-R3, AS1-D1)
import { ZIP_MAKING } from '../worlds/zip-hero-look';   // (task PL1)
import { inked, quietSigns, QUIET } from './quiet-signs'; import { holdTongues, keepSight } from '../painted-life';   // (task GI1; keepSight: task SB3)
type Phase = 'all' | 'lost' | 'words';
interface Member { holder: T.Group; inner: T.Group; creature: LetterCreature | null; body: Body; base: number; grow: { from: number; to: number; t: number; dur: number } | null;
  /** (task LN1) its size at scale 1, its own place (what flies or floats comes back to it), a slide to a new one as it grows */
  s: Size; face?: number; wings?: T.Object3D[]; place: T.Vector3 | null; slide: { from: T.Vector3; to: T.Vector3 } | null }
interface Thing { id: number; word: string; kind: string; props: Props; facts: Record<string, number>; members: Member[]; painted: boolean; t: number; gone: boolean; label: string; natures?: string[] /* (task WK1) */ }

const fill = (s: string, k: Record<string, string>) => Object.entries(k).reduce((a, [x, y]) => a.split(`{${x}}`).join(y), s);
const pick = <X,>(a: X[]) => a[Math.floor(Math.random() * a.length)];

export function buildPlay(o: PlayOpts) {
  const signs = quietSigns();   // (task GI1)
  const root = new T.Group(); root.name = 'play'; o.root.add(root);
  const D = o.spec.dream!, space = spaceOf(D), kinds = buildWordKind(space, PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS);
  const allKnown = new Set(Object.keys(o.spec.lexicon));
  const fillers = new Set([...D.fillers, ...PLAY_STOP]);
  const g = () => o.groundY();
  const fx = sparks(root, 120);
  // where made things may wander (the court; past the gap it reaches down the way: task PF3)
  const bounds: [number, number, number, number] = [-8.2, 8.6, -11.2, 9.4];
  const loose = looseLetters(root, { ground: () => g() - .03, max: 120 });
  const blocks = letterBlocks(root, { ground: () => g(), life: PLAY_STONES.life, max: 48, onCrumble: (at, c) => loose.drop(['.'], at, c, { up: .2, life: 2 }), eye: () => (o.camera as T.Object3D).position, turn: .8, settle: PLAY_STONES.settle });   // (task CS2: they turn to the eye)
  let phase: Phase = 'all', clock = 0, lastMade: Thing | null = null, ids = 1, townT = 0;
  const things: Thing[] = [];
  // (task PF3: his lines must not lag behind fast play. A line scheduled before the player said something newer is dropped,
  // not queued, and a new line of his ends the one showing)
  let hisLine = -9;   // (task LN1, AV4-P08: two bubbles ran into each other) the town speaks when his line is over
  let sayGen = 0, runGen: number | null = null;
  // (task TS1, AV4 B08) shut in, no line of his comes round again within PIECE_TRAP.again seconds
  let shutIn = () => false; const barkedAt = new Map<string, number>();
  const bark = (s: string, secs = 3) => { if (!s || (runGen !== null && runGen !== sayGen)) return; if (shutIn() && clock - (barkedAt.get(s) ?? -1e9) < PIECE_TRAP.again) return; barkedAt.set(s, clock); hisLine = clock + secs; o.guide.quiet('Zip'); o.guide.bark('Zip', s, secs); };
  // the town's voice comes from near the thing it is about
  let townAt = new T.Vector3(); o.guide.anchor('Town', () => townAt.clone().setY(townAt.y + 1.6));
  const town = (lines: string[], at: T.Vector3) => { if (clock - townT < 5 || phase !== 'all' || regained || pageState === 'loose' /* (task PL1, P10: "Oh, it has eyes" lay over the catch) */) return; townT = clock; townAt.copy(at); const line = pick(lines), speak = () => { if (phase !== 'all' || pageState === 'loose' /* (task PL1) */) return; if (clock < hisLine + .3) { setTimeout(speak, 250); return; } o.guide.bark('Town', line, 2.4, { ambient: true } as any); }; setTimeout(speak, 900); };   // (task LN1)

  // ── the world of made things ──
  const world = thingWorld({
    ground: () => g(), bounds, hover: PLAY_ACT_LOOK.hover, circle: PLAY_ACT_LOOK.circle,
    onLand: (b, v) => { if (v > 3 && (b.props.weight ?? 0) > .6) { sfx.thud(); fx.burst(b.obj.position.clone(), 10, 1.2, '#e8dcc0'); } },
    onSquash: (a, b) => { sfx.boing(); const ta = thingOf(a), tb = thingOf(b); if (ta && tb && ta !== tb) bark(fill(PLAY_LINES.squash, { a: ta.label, b: tb.label }), 2.6); },
    onLift: (a, b) => { const ta = thingOf(a), tb = thingOf(b); if (ta && tb) later(1.2, () => bark(fill(PLAY_LINES.lifted, { a: ta.label, b: tb.label }), 2.6)); },
    onGust: () => { if (phase === 'all' && things.some(t => !t.gone && t.members.some(m => m.body.mode !== 'owned' && (m.body.props.weight ?? 1) < .45))) sfx.whoosh(); },
  });
  const thingOf = (b: Body) => things.find(t => t.members.some(m => m.body === b)) ?? null;
  const queue: { t: number; fn: () => void; gen: number }[] = [];
  const later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn, gen: sayGen });

  // ── reading a line: acts, modifiers, the head word ──
  type Mods = { scale: number; colour: string | null; count: number; glow: number; float: boolean; long: boolean; tiny: boolean };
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

  /** the player's line, in the play's hands (dream.ts hands every unblocked line here) */
  function say(text: string) {
    sayGen++;
    if (inwardPlace.open) { inwardPlace.sayTyped(text); return; }   // (task PF3: here he can only say what is offered)
    if (phase === 'all') api.onSaid?.(text);   // (task WO1) the run hears the first thing he says aloud once his words are back
    const words = freeWords(o.spec, text), content = words.filter(w => !fillers.has(w));
    pushRibbon(words.filter(w => !fillers.has(w)));
    if (content.length) lastSentence = content.slice(0, 6);
    if (phase === 'lost') { const due = clock - lostLine > 6; dropLetters(text, () => bark(due ? PLAY_LINES.loose : '', 2.4)); lostLine = clock; return; }
    let usable = content;
    if (phase === 'words') {
      const bad = content.filter(w => !canUse(w)); usable = content.filter(w => canUse(w));
      const due = !usable.length && clock - lostLine > 8 && !barkedAt.has(PLAY_LINES['loose-2']) /* (task GI1: said once) */;   // (task SW3: his line comes once the word has its place, and takes its own clear of it)
      if (bad.length) dropLetters(bad.join(' '), due ? () => bark(PLAY_LINES['loose-2'], 2.4) : undefined); else if (due) bark(PLAY_LINES['loose-2'], 2.4);
      spendAll(usable.length);
      if (!usable.length) { lostLine = clock; return; }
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
    const r = readFree(o.spec, [...usable.filter(w => isMod(w) && !(head && PLAY_NUMBERS[w])), ...(head ? [head] : [])].join(' '), { known: allKnown });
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
    const live = things.filter(x => !x.gone); if (live.length > PLAY_LIMITS.maxThings) { const old = live.find(x => x !== t && x !== riding?.t && x !== catcher?.t); if (old) unmake(old, true); }   // (task PL1: never the one that carries him or has the page)
    return t;
  }
  // ── (task LN1, AV4-P03, P04) where a thing goes in the powerful minutes: whole in the player's picture (city/play-place.ts) ──
  /** the player's own view as it last stood behind him, kept from him */
  const view = new T.PerspectiveCamera(), viewOff = new T.Vector3(); let viewed = false, canopy: { at: T.Vector3; r: number }[] | null = null;
  let steps = new Map<number, boolean>(), stepsAt = -99;
  function tickView() {
    const c = o.camera as T.PerspectiveCamera, z = o.zip(); if (!c.isPerspectiveCamera || detail || glide.active || crossing || riding || (window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene') return;
    c.getWorldDirection(nv); const bx = z.x - c.position.x, bz = z.z - c.position.z, d = Math.hypot(bx, bz); if (d > 7.5 || d < .8 || (bx * nv.x + bz * nv.z) / d < .72) return;
    viewOff.copy(c.position).sub(z); view.quaternion.copy(c.quaternion); view.fov = c.fov; view.aspect = c.aspect; view.near = c.near; view.far = c.far; viewed = true;
  }
  const placed = () => phase === 'all' && !regained && viewed;
  /** the great tree's leaf masses, as balls (found once by their name) */
  function crowns() {
    if (canopy) return canopy; canopy = []; let top: T.Object3D = o.root; while (top.parent) top = top.parent;
    const I = top.getObjectByName(PLAY_LIMITS.canopy) as T.InstancedMesh | undefined; if (!I?.isInstancedMesh) return canopy; I.updateWorldMatrix(true, false); I.geometry.computeBoundingSphere(); const R = I.geometry.boundingSphere!.radius, M = new T.Matrix4();
    for (let i = 0; i < I.count; i++) { I.getMatrixAt(i, M); M.premultiply(I.matrixWorld); canopy.push({ at: new T.Vector3().setFromMatrixPosition(M), r: R * M.getMaxScaleOnAxis() * .8 }); } return canopy;
  }
  const sizeAt = (m: Member, k = m.grow?.to ?? m.holder.scale.x): Size => ({ r: m.s.r * k, lo: m.s.lo * k, hi: m.s.hi * k });
  const airy = (p: Props) => (p.flies ?? 0) >= .5 || (p.floats ?? 0) >= .5;
  /** (task LN1) somebody who stands there to be seen: a hidden one is in nobody's way */
  const shown = (f: T.Object3D) => { let up: T.Object3D | null = f; while (up && up.visible) up = up.parent; return !up; };
  function placeAsk(but?: Thing): PlaceAsk {
    const z = o.zip(); view.position.copy(z).add(viewOff); view.updateProjectionMatrix(); view.updateMatrixWorld(true);
    if (clock - stepsAt > 6) { steps = new Map(); stepsAt = clock; }
    const walkable = (x: number, q: number) => { const k = Math.round(x * 4) * 4096 + Math.round(q * 4); let w = steps.get(k); if (w === undefined) steps.set(k, w = o.walkable(x, q)); return w; };
    const folk = (folkAll ?? []).filter(shown).map(f => new T.Vector3().setFromMatrixPosition(f.matrixWorld)).filter(p => Math.hypot(p.x - z.x, p.z - z.z) < 16);
    const A: PlaceAsk = { lens: view, zip: z, ground: g(), walkable, taken: [], folk, canopy: crowns(), bounds, stands: [] };
    for (const t of things) if (!t.gone && t !== but) for (const m of t.members) takeUp(A, m, m.slide?.to ?? m.place ?? m.holder.position); return A;
  }
  function takeUp(A: PlaceAsk, m: Member, p: T.Vector3) { const s = sizeAt(m), b = boxIn(A.lens, p.x, p.y, p.z, s); if (b) A.taken.push(b); if (!airy(m.body.props)) A.stands.push({ x: p.x, z: p.z, r: s.r }); }
  /** the place for a thing of this size: what flies hangs over heads, what stands stands */
  const placeFor = (A: PlaceAsk, s: Size, p: Props) => {
    // (task LN1) on a phone the first one hangs a little lower and nearer him: a wide, short picture of the two cannot hold what is 5 m off
    const one = madeCount === 0 && view.aspect > 1.95, beside = one ? Math.max(2.6, s.r + 1.3) : (p.spans ?? 0) >= .5 ? s.r + 1.8 /* (task WL1, WL1-D2: a bridge lies low and flat: made far off, the people hid it) */ : undefined;
    return airy(p) ? placeInView(A, s, { air: PLAY_ACT_LOOK.overHeads - (one ? .55 : 0), stir: (p.flies ?? 0) >= .5 ? PLAY_ACT_LOOK.circle[1] : .2, beside, keep: gateBox() /* (task WL1) */ }) : placeInView(A, s, { beside, keep: gateBox() /* (task WL1) */ });
  };
  /** a thing takes its place: what flies or floats keeps it (its height too) */
  function settleAt(m: Member, p: { x: number; y: number; z: number }) {
    // (a floating thing takes a light one up with it: only where both stay in the picture and clear of him, else it leaves it standing)
    const L = m.body.lifting; if (L) { const lm = things.flatMap(t => t.members).find(q => q.body === L), z = o.zip(), h = L.height, y = Math.max(p.y, g() + h + 1.4), s = sizeAt(m), top = boxIn(view, p.x, y, p.z, s), him = boxIn(view, z.x, z.y, z.z, { r: .5, lo: 0, hi: 1.9 }), hung = lm && boxIn(view, p.x, y - 1.1 - h, p.z, sizeAt(lm));
      if (!lm || !top || top[1] < .06 || !hung || (him && hung[2] > him[0] && hung[0] < him[2])) { L.liftedBy = null; m.body.lifting = null; } else { if (lm.place) lm.place = null; p = { ...p, y: y - 1.4 }; } }
    m.place = new T.Vector3(p.x, p.y, p.z); m.body.home.copy(m.place); if (m.body.mode === 'hover') m.body.hoverH = p.y - g(); else if (m.body.mode === 'float') m.body.offset = new T.Vector3(0, p.y - g() - 1.6, 0);
  }
  /** (task WL1, LN1-D6) what stands between the lens and a larger new thing makes way: it slides to a clear place (the bridge stood behind a row of lanterns) */
  function makeWay(m: Member, t: Thing) {
    const s = sizeAt(m), at = m.place ?? m.holder.position, face = boxIn(view, at.x, at.y, at.z, s); if (!face) return; const far = view.position.distanceTo(at), area = (b: Box) => (b[2] - b[0]) * (b[3] - b[1]);
    for (const u of things) { if (u.gone || u === t || airy(u.props)) continue; for (const q of u.members) {
      const p = q.slide?.to ?? q.place ?? q.holder.position, b = boxIn(view, p.x, p.y, p.z, sizeAt(q)); if (q.body.mode === 'follow' || q.body.frozen || q === catcher?.m || riding?.m === q || !b || view.position.distanceTo(p) > far || area(b) * 1.6 > area(face)) continue;
      const w = Math.min(b[2], face[2]) - Math.max(b[0], face[0]), h = Math.min(b[3], face[3]) - Math.max(b[1], face[1]); if (w <= 0 || h <= 0 || w * h < area(b) * .15) continue;
      const A = placeAsk(u); for (const o2 of u.members) if (o2 !== q) takeUp(A, o2, o2.slide?.to ?? o2.place ?? o2.holder.position);
      const to = placeInView(A, sizeAt(q), { keep: [face, ...gateBox()] }); q.place = new T.Vector3(to.x, to.y, to.z); q.slide = { from: q.holder.position.clone(), to: q.place }; q.grow = { from: q.holder.scale.x, to: q.grow?.to ?? q.holder.scale.x, t: 0, dur: .6 }; q.body.home.copy(q.place); } }
  }
  /** (task WL1, LN1-D6) the gate, as it stands in the player's picture: nothing made is stood before it */
  const gateBox = (): Box[] => { const G = PLAY_LIMITS.gate, b = boxIn(view, G.at[0], g(), G.at[1], { r: G.r, lo: 0, hi: G.h }); return b ? [b, b] /* (twice: it weighs more than anything else kept clear) */ : []; };
  const measure = (obj: T.Object3D): Size & { cx: number } => { obj.updateMatrixWorld(true); const b = new T.Box3().setFromObject(obj); if (b.isEmpty()) return { r: .5, lo: 0, hi: 1, cx: 0 }; const cx = (b.min.x + b.max.x) / 2, off = Math.abs(cx) > .5 ? cx : 0; return { r: Math.max(b.max.x - off, off - b.min.x, b.max.z, -b.min.z), lo: b.min.y, hi: b.max.y, cx: off }; };
  /** the way the player looks, so a made word reads left to right and a made thing shows its side */
  const sideOn = () => { view.getWorldDirection(nv); return Math.atan2(-nv.x, -nv.z); };
  /** what flies or floats comes back to its own place (the gusts carried a boat off into the tree), a flat thing keeps its face to the player, a bird beats its wings */
  function tickPlaces(dt: number) {
    const c = o.camera.position;
    for (const t of things) { if (t.gone) continue; const flap = PLAY_FLAPS[t.word];
      for (const m of t.members) { const b = m.body, p = m.holder.position; if (b.frozen) continue;
        stirMade(m.inner, MADE_MOVES[t.word], { t: t.t, speed: b.speed, mode: b.mode, phase: b.phase });   // (task QM1, AS1-R3) its parts move: wings, neck, legs, tail
        if (flap && b.mode !== 'ground') wingsOf(m, flap).forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * Math.sin(t.t * 9 + b.phase) * .7; });
        if (b.mode !== 'hover' && b.mode !== 'float') continue;
        if (m.place) { b.home.x += (m.place.x - b.home.x) * Math.min(1, dt * .8); b.home.z += (m.place.z - b.home.z) * Math.min(1, dt * .8); }
        if (m.creature || PLAY_FACES.includes(t.word)) { const want = Math.atan2(c.x - p.x, c.z - p.z) + Math.sin(t.t * .7 + b.phase) * .3, d = want - (m.face ?? want); m.face = (m.face ?? want) + Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3); m.holder.rotation.y = m.face; if (!m.creature) m.inner.rotation.z = Math.sin(t.t * 1.1 + b.phase) * .12; } } }
  }
  /** (task LN1, GI1-D1: three kites he had made at the dark hung before the lens at the door) what flies or floats keeps out of the player's
   *  own view of him as he walks on: once it is nearer the lens than he is, and over him or large, it darts on ahead of him to a clear place */
  const movedAt = new WeakMap<Member, number>(); let sightAt = 0;
  const signFaces = (): { at: T.Vector3; s: Size }[] => sayingsInWorld.all.flatMap(b => b.group.children.flatMap(q => { const f = q.getObjectByName('saying-face') as T.Mesh | undefined; if (!f) return []; const G = (f.geometry as T.PlaneGeometry).parameters, at = f.getWorldPosition(new T.Vector3()); return at.distanceTo(o.camera.position) < 14 ? [{ at, s: { r: G.width / 2, lo: -G.height / 2, hi: G.height / 2 } }] : []; }));
  function tickSight(dt: number) {
    const cam = o.camera as T.PerspectiveCamera; if (!cam.isPerspectiveCamera) return;
    for (const t of things) if (!t.gone) for (const m of t.members) { const k = clock - (movedAt.get(m) ?? -9); if (k < .9 && m.place && (m.body.mode === 'hover' || m.body.mode === 'float')) { const q = m.holder.position, e = Math.min(1, dt * 3.5); q.x += (m.place.x - q.x) * e; q.z += (m.place.z - q.z) * e; q.y += (m.place.y - q.y) * e; } }
    if (clock < sightAt) return; sightAt = clock + .12;
    if (detail || glide.active || crossing || riding || hushed || shutIn() || inwardPlace.open || (window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene') return;
    const z = o.zip(); let A: PlaceAsk | null = null, keep: Box[] = [];
    for (const t of things) { if (t.gone || t.t < .9 || !airy(t.props)) continue;
      for (const m of t.members) { const b = m.body; if (b.frozen || (b.mode !== 'hover' && b.mode !== 'float') || m === catcher?.m || clock - (movedAt.get(m) ?? -9) < 1.4 || !inTheWay(cam, z, m.holder.position, sizeAt(m))) continue;
        tickView(); if (!viewed) return;
        A = placeAsk(t); for (const q of t.members) if (q !== m) takeUp(A, q, q.place ?? q.holder.position);
        // what he reads and what he has come to stay in the open
        keep = signFaces().map(f => boxIn(view, f.at.x, f.at.y, f.at.z, f.s)).filter((x): x is Box => !!x); for (const P of problems) if (!P.solved && P.p.id === 'door') { const q = boxIn(view, P.p.at[0], g(), P.p.at[2], { r: .9, lo: 0, hi: 2.4 }); if (q) keep.push(q); }
        const p = placeInView(A, sizeAt(m), { air: PLAY_ACT_LOOK.overHeads, stir: b.mode === 'hover' ? PLAY_ACT_LOOK.circle[1] : .2, wall: 1.5, keep }); settleAt(m, p); signs.stays(b); movedAt.set(m, clock); } }
  }
  /** (task CM2, AV5 D 328: the bells he had made stood across him, a metre from the lens) what he made that stands on the ground and comes between the lens and him, right by
   *  the lens, draws in to nothing and comes out again once the lens is past it (what flies moves aside: `tickSight`) */
  const lowK = new Map<Member, { k: number; off: boolean }>();
  function tickLow(dt: number) {
    const cam = o.camera as T.PerspectiveCamera, z = o.zip(), c = cam.position; if (!cam.isPerspectiveCamera) return;
    const own = !detail && !glide.active && !crossing && !riding && (window as any).__vlRun?.phase !== 'scene' && !(window as any).__vlFilm?.playing, dz = Math.hypot(z.x - c.x, z.z - c.z);
    for (const t of things) for (const m of t.members) { const h = lowK.get(m), p = m.holder.position, r = Math.max(m.body.radius, sizeAt(m).r); if (!h && (!own || airy(t.props) || r > 2 || m.body.squashed)) continue;
      const d = Math.hypot(p.x - c.x, p.z - c.z), ahead = ((p.x - c.x) * (z.x - c.x) + (p.z - c.z) * (z.z - c.z)) / Math.max(.1, dz), off = own && !t.gone && d < dz - .2 && ahead > -.2 && d < (h?.off ? 1.8 : 1.4) + r * .6 && Math.sqrt(Math.max(0, d * d - ahead * ahead)) < r + (h?.off ? .7 : .45);
      if (!h && !off) continue; const q = h ?? { k: 1, off }; q.off = off; q.k = Math.max(0, Math.min(1, q.k + (off ? -dt / .2 : dt / .3))); if (!h) lowK.set(m, q);
      const e = q.k * q.k * (3 - 2 * q.k); m.inner.scale.setScalar(Math.max(.001, e)); m.inner.visible = q.k > 0; if (!off && q.k >= 1) lowK.delete(m); }
  }
  function wingsOf(m: Member, at: number[]) { if (!m.wings) { const ms: T.Object3D[] = []; m.inner.traverse(x => { if ((x as T.Mesh).isMesh) ms.push(x); }); m.wings = at.map(i => ms[i]).filter(Boolean); } return m.wings; }
  function member(t: Thing, obj: T.Object3D, creature: LetterCreature | null, at: T.Vector3, size: { radius: number; height: number }, base: number, yaw = o.zipYaw() + Math.PI / 2, drop = 1.1, own?: Size & { cx: number }) {
    const { holder, inner } = wrap(obj, at, yaw, base);
    const body = world.add(holder, t.props, t.kind, { radius: size.radius * base, height: size.height * base }, drop);
    const s = creature ? { r: Math.max(size.radius, creature.extent.length / 2), lo: 0, hi: size.height, cx: 0 } : own ?? measure(obj);
    const m: Member = { holder, inner, creature, body, base, grow: { from: .01, to: base, t: 0, dur: .55 }, s, place: null, slide: null };
    if (own) inner.position.x = -s.cx;   // (task LN1: a bridge stands about its middle)
    t.members.push(m); return m;
  }
  function creatureFor(word: string, kind: string, colour: string | null, seed: number) {
    const look = PLAY_BODIES[kind] ?? PLAY_BODIES.follows;
    return letterCreature({ word, plan: look.plan, colour: colour ?? look.colour, seed });
  }
  function makeCreature(word: string, m: Mods) {
    const k = kinds.kindOf(word), kind = m.float && k.kind !== 'flies' ? 'floats' : k.kind, props = kinds.propsOf(word, kind);
    if (m.glow) props.lights = Math.max(props.lights ?? 0, .6 + m.glow * .2);
    const base = Math.max(.35, Math.min(3, m.scale)) * (kind === 'bridges' && m.long ? 1.8 : 1) * (kind === 'confused' ? .6 : 1);
    const t = addThing(word, kind, props, { count: m.count, long: m.long ? 1 : 0, tiny: m.tiny ? 1 : 0, big: base > 2 ? 1 : 0 }, false, word); t.natures = [k.kind];   // (task WK1) its word's own nature, whatever is laid on it: a floating coffin is still a coffin (read by kit/who-answers.ts)
    const at = placed() ? new T.Vector3() : spot(1.2 * base), A = placed() ? placeAsk(t) : null;
    for (let i = 0; i < m.count; i++) {
      const c = creatureFor(word, kind, m.colour, t.id * 7 + i);
      if (A) {   // (task LN1) each has a place of its own in the picture
        const k = base * (m.count > 1 ? .8 : 1), p = placeFor(A, { r: Math.max(c.extent.radius, c.extent.length / 2) * k, lo: 0, hi: c.extent.height * k }, props), to = new T.Vector3(p.x, g(), p.z); if (!i) at.copy(to);
        const mm = member(t, c.root, c, to, c.extent, k, sideOn()); settleAt(mm, p); takeUp(A, mm, mm.place!); if (mm.body.mode === 'follow' && i) mm.body.offset = to.clone().sub(at); continue;
      }
      const off = m.count > 1 ? new T.Vector3((i - (m.count - 1) / 2) * 1.1, 0, (i % 2) * .8) : null;
      const mm = member(t, c.root, c, off ? at.clone().add(off) : at, c.extent, base * (m.count > 1 ? .8 : 1));
      if (off) mm.body.offset = off.clone();
    }
    made(t, at);
    if (k.kind !== 'still') /* (task QM1, WK1-D9) "floating coffin" had his line about what floats */ bark(fill(PLAY_LINES['creature-' + kind] ?? '', { w: word, k: kind }), 3);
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
    const t = addThing(r.thing!, kind, props, { count: Math.max(1, r.count ?? 1, m.count) /* (task PL1, CR3a-12: twelve were made and one counted) */, long: m.long ? 1 : 0, tiny: m.tiny ? 1 : 0, big: (r.scale ?? 1) > 2 ? 1 : 0 }, true, r.thing!);
    const one = { ...r, count: 1 } as FreeRead;
    const n = Math.max(1, r.count ?? 1, m.count), A = placed() ? placeAsk(t) : null;
    let at: T.Vector3 | null = null;
    for (let i = 0; i < n; i++) {
      const b = o.buildThing(one);
      if (A) {   // (task LN1) each has a place of its own in the picture; what flies starts at the ground under it, whole
        const s = measure(b.body), p = placeFor(A, s, props), up = airy(props), to = new T.Vector3(p.x, g() + (up ? .1 - Math.min(0, s.lo) : 0), p.z); at ??= to.clone().setY(g());
        const mm = member(t, b.body, null, to, { radius: b.radius, height: b.height }, 1, sideOn() + (n > 1 ? (i % 3 - 1) * .3 : .3), kind === 'bridges' ? 0 : Math.min(1.1, .3 + i * .08), s); settleAt(mm, p); takeUp(A, mm, mm.place!); if (!airy(props)) makeWay(mm, t); /* (task WL1) */ if (i) mm.grow!.dur = .5 + i * .05;
        if (mm.body.mode === 'follow' && i) mm.body.offset = to.clone().sub(at).setY(0);
        o.compile(b.body, word); continue;
      }
      if (!at) at = spot(b.radius);
      const off = n > 1 ? new T.Vector3((i - (n - 1) / 2) * Math.max(1, b.radius * 2.2), 0, 0) : null;
      const mm = member(t, b.body, null, off ? at.clone().add(off) : at, { radius: b.radius, height: b.height }, 1, o.zipYaw() + Math.PI / 2, kind === 'bridges' ? 0 : 1.1);
      if (off) mm.body.offset = off.clone();
      o.compile(b.body, word);
    }
    made(t, at!);
    if (r.guessed) bark(`${word}? …Near enough.`, 2.6);   // (task LN1, RP1's wording: it told what the player had just seen)
  }
  // Two short reaction shots. Keep both subjects in frame, including an airborne first creation.
  // The shot ends on movement, another making or a directed scene. Never steer the player.
  let detail: { start: number; origin: T.Vector3; axis: T.Vector3; thing?: Thing; letters?: Block[]; answered?: boolean; /** (task CM2) the answer: the lens's way from him, how far, and the two it holds */ close?: { n: T.Vector3; D: number; at: number } | null; lens?: T.Vector3; from?: [number, number];
    /** (task QM1, CM2-R2) the side being chosen, one weighed a frame: how many are in, the best so far, the frame it last ran in, when it began, where the thing was then */ pick?: { i: number; best: number; side: [number, number]; ran: number; since: number; p: T.Vector3 } } | null = null;
  let framedLetters = false;
  // (task HT1, AV4-F09) the lens goes to the first making's shots, between them and back to the player's view in one eased move each, never a cut
  // (its place under everything else: `frameMaking()`, the hook after the game's camera). MAKING: the shots' clock and the glides' lengths, s
  const glide = createLensGlide(o.camera as T.PerspectiveCamera, o.zip), MAKING = { answer: 3, end: 5.8, into: 1, across: 1.3, back: 1.1, over: .5, /** (task CM2) the lens's turn round him, most degrees a second; the letters' shot: how long (s) it goes in, and stands */ rate: 125, letters: .9, lettersEnd: 2.9 }; let glideDt = 0;
  // (task HT1) the film's crowd stands round him in its last picture: they walk off, and are gone once out of the picture
  let castObj: T.Object3D | null = null; const crowd = createTillUnseen({ pace: 1.5, turn: 4, open: (x, z) => o.walkable(x, z), mover: c => c.userData.person as Mover | undefined,
    group: () => { if (!castObj) { let top: T.Object3D = o.root; while (top.parent) top = top.parent; castObj = top.getObjectByName('film-cast') ?? null; } return castObj; } });
  /** (task PL1, P09) he speaks while his first making is being shown: the lens goes back to him, in its own eased move */
  function leaveShot() { if (!detail?.thing) return; detail = null; clearLens(null); glide.start(MAKING.back, MAKING.over, undefined, MAKING.rate /* (task CM2) */); }   // (task PL1)
  function frameMaking(shot?: { pos: T.Vector3; look: T.Vector3 }) {   // (task HT1: the glide lies over whatever the shots below say)
    if (shot) { const r = frameShots(shot); if (r && detail?.thing) clearLens(shot.pos, 2.4); return r; }   // (task CM2) a place words are met, right by the lens, is not drawn: the streamer's reed stood before him
    const held = frameShots(); if ((window as any).__vlRun?.phase === 'scene') glide.stop();
    if (glide.active) (window as unknown as { __vlCourtScene?: { release(): void } }).__vlCourtScene?.release();   // (a passer-by does not take the lens in the middle of the move)
    const moved = glide.after(Math.min(.1, glideDt) /* (the film's minute is not the move's) */); crowd.tick(o.camera as T.PerspectiveCamera, Math.min(.1, glideDt)); glideDt = 0; return held || moved;
  }
  /** (task CM2) the lens `D` m from him along `n`, at his chest: where it stands, what it looks at, and by how much the two do not fit (0: they do) */
  function bothFrom(z: T.Vector3, m: Member, cam: T.PerspectiveCamera, n: T.Vector3, D: number) {
    const V = cam.fov * Math.PI / 180, H = 2 * Math.atan(Math.tan(V / 2) * cam.aspect), p = m.holder.position, S = sizeAt(m), at = z.clone().addScaledVector(n, D).setY(z.y + 1.15), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
    const d = Math.max(.4, Math.hypot(p.x - at.x, p.z - at.z)), hz = Math.atan2(z.x - at.x, z.z - at.z), hp = wrap(Math.atan2(p.x - at.x, p.z - at.z) - hz), rp = Math.atan2(S.r + .1, d), rz = Math.atan2(.42, D), sg = hp < 0 ? -1 : 1;
    const left = -rz, right = Math.abs(hp) + rp, top = Math.max(Math.atan2(p.y + Math.max(S.hi, m.body.height) + .1 - at.y, d), Math.atan2(z.y + 1.85 - at.y, D)), foot = Math.min(Math.atan2(z.y + .95 - at.y, D), Math.atan2(p.y + S.lo - at.y, d));
    const over = Math.max(0, right - left - H * .84) + Math.max(0, top - foot - V * .82), yaw = hz + sg * (left + right) / 2, tilt = Math.max(-.3, Math.min(.5, Math.max((top + foot) / 2, top - V * .45)));
    return { at, look: at.clone().add(new T.Vector3(Math.sin(yaw), Math.tan(tilt), Math.cos(yaw))), over, apart: Math.abs(hp) - rp - rz };
  }
  /** (task CM2) the answer: along the line the lens already stands on (`to`), as near as holds him and what he made in one picture. Null: it stays where it is */
  function closeOnBoth(z: T.Vector3, m: Member, cam: T.PerspectiveCamera, to: T.Vector3, far: number) {
    const p = m.holder.position, who = (folkAll ?? []).filter(shown).map(f => nv.setFromMatrixPosition(f.matrixWorld).clone()).filter(f => f.distanceTo(z) < 6);
    for (let D = 1.7; D <= far - .4; D += .15) { const v = bothFrom(z, m, cam, to, D);
      if (v.over > .02 || v.apart < .02 || Math.hypot(p.x - v.at.x, p.z - v.at.z) < sizeAt(m).r + .8 || who.some(f => Math.hypot(f.x - v.at.x, f.z - v.at.z) < 1.1)) continue;
      if (barred(v.at, z, p)) return null; return { n: to.clone(), D: Math.min(far, D + .3), at: clock }; }
    return null;
  }
  /** (task CM2) how many lines from a lens at `c` to him and to what he made are crossed by something standing (a crook with its line, a trunk: they stood across the first making's picture) */
  interface Stood { q: T.Mesh; at: T.Vector3; r: number; one: boolean /* one of many alike: a stand-in with its own place */ }   // (task QM1, CM2-R2)
  let standing: Stood[] | null = null; const cRay = new T.Ray(), cBox = new T.Box3(), cHit = new T.Vector3(), cMat = new T.Matrix4() /* (task QM1, CM2-R2) */;
  /** (task QM1, CM2-R2: the picture froze for a quarter of a second at the first making) what stands round him, gathered a little a frame before he has made anything, each one's
   *  search tree built with it; gathered again where he has walked on, and kept until the answer has been shown */
  let gathering: Generator<void, void, void> | null = null; const stoodAt = new T.Vector3(1e6, 0, 0), stillAt = new T.Vector3(1e6, 0, 0); let stillFor = 0, stoodNow = ''; const stoodSlow: [number, string][] = [];   // (task QM1, CM2-R2) (stoodSlow: the steps of the gathering that took over 4 ms, for its probe)
  function* gatherStanding(z: T.Vector3): Generator<void, void, void> {   // (task QM1, CM2-R2)
    const out: Stood[] = [], own = o.root; stoodAt.copy(z); let top: T.Object3D = root, n = 0; while (top.parent) top = top.parent; const todo = [top]; stoodNow = 'walk';   // (task QM1, CM2-R2)
    while (todo.length) { const x = todo.pop()!; if (++n % 12 === 0) yield; if (!x.visible || x === own || x.userData.person || x.name === 'painted-life') continue; const q = x as T.Mesh, M = q.material as T.Material | undefined;   // (task QM1, CM2-R2)
      if (q.isMesh && M && !Array.isArray(M) && !M.transparent && q.geometry?.getAttribute('position') && (q.geometry.index?.count ?? q.geometry.getAttribute('position').count) * ((q as T.InstancedMesh).count ?? 1) < 240000 && cBox.setFromObject(q).distanceToPoint(stoodAt) < 8.5 && !(q as T.SkinnedMesh).isSkinnedMesh) {   // (task QM1, CM2-R2)
        if (!q.geometry.boundingSphere) q.geometry.computeBoundingSphere(); const B = q.geometry.boundingSphere!, I = q as T.InstancedMesh; if (!I.isInstancedMesh) out.push({ q, at: new T.Vector3(), r: 0, one: false });   // (task QM1, CM2-R2)
        else for (let i = 0; i < I.count; i++) { if (i % 60 === 59) yield; I.getMatrixAt(i, cMat); cMat.premultiply(I.matrixWorld); const r = B.radius * cMat.getMaxScaleOnAxis(); cHit.copy(B.center).applyMatrix4(cMat); if (r < .004 || cHit.distanceTo(stoodAt) - r > 8.5) continue; const m = new T.Mesh(I.geometry, I.material); m.matrixWorld.copy(cMat); out.push({ q: m, at: cHit.clone(), r, one: true }); } }   // (task QM1, CM2-R2: a ray asked every lantern in the city one by one)
      todo.push(...x.children); }   // (task QM1, CM2-R2: 7 m, and what he may walk before it is gathered again)
    cRay.direction.set(0, 1, 0); for (const { q } of out) { yield; stoodNow = 'tree ' + (q.name || q.parent?.name || '?'); cRay.origin.copy(stoodAt); meshFirstHit(q, cRay, 0, .01, .02); }   // (task QM1, CM2-R2)
    standing = out;   // (task QM1, CM2-R2)
  }
  function tickStanding(dt: number) {   // (task QM1, CM2-R2)
    const z = o.zip(), shows = !!detail?.thing && !detail.answered; if (phase !== 'all' || regained || (madeCount > 0 && !shows) || (window as any).__vlFilm?.playing) { gathering = null; standing = null; return; }   // (task QM1, CM2-R2)
    stillFor = z.distanceToSquared(stillAt) < 1e-5 ? stillFor + dt : 0; stillAt.copy(z);   // (task QM1, CM2-R2)
    if (!shows && stillFor > .25 && z.distanceTo(stoodAt) > 1.4) { standing = null; gathering = gatherStanding(z); }   // (task QM1, CM2-R2)
    if (!standing && !gathering && shows) gathering = gatherStanding(z);   // (task QM1, CM2-R2)
    if (gathering) { const end = performance.now() + (shows ? 5 : 1.5); for (let t = performance.now(); t < end;) { const done = gathering.next().done, u = performance.now(); if (u - t > 4) stoodSlow.push([+(u - t).toFixed(1), stoodNow]); t = u; if (done) { gathering = null; break; } } }   // (task QM1, CM2-R2)
  }
  function barred(c: T.Vector3, z: T.Vector3, p: T.Vector3) {
    if (!standing) { const G = gathering ?? gatherStanding(z); gathering = null; while (!G.next().done) { /* all of it now: only where nothing was gathered in time */ } }   // (task QM1, CM2-R2)
    for (const s of standing!) if (!s.one) { const B = s.q.geometry.boundingSphere!; s.at.copy(B.center).applyMatrix4(s.q.matrixWorld); s.r = B.radius * s.q.matrixWorld.getMaxScaleOnAxis(); }   // (task QM1, CM2-R2: as it stands now)
    const crossed = (x: number, y: number, w: number, side: number) => { cRay.origin.copy(c); cRay.direction.set(x - c.x, y - c.y, w - c.z); const L = cRay.direction.length(); cRay.direction.divideScalar(L); cRay.origin.x += cRay.direction.z * side; cRay.origin.z -= cRay.direction.x * side;
      const O = cRay.origin, D = cRay.direction; return standing!.some(({ q, at, r }) => { const u = Math.max(0, Math.min(L, (at.x - O.x) * D.x + (at.y - O.y) * D.y + (at.z - O.z) * D.z)), dx = O.x + D.x * u - at.x, dy = O.y + D.y * u - at.y, dq = O.z + D.z * u - at.z; if (dx * dx + dy * dy + dq * dq > r * r * 1.01) return false;   // (task QM1, CM2-R2: only what the line comes near)
        const d = meshFirstHit(q, cRay, 0, L - .5, .02); return typeof d === 'number' && d < L - .5; }); };   // (task QM1, CM2-R2)
    let n = 0; for (const [x, y, w] of [[z.x, z.y + .45, z.z], [z.x, z.y + 1.2, z.z], [p.x, p.y + .4, p.z], [(z.x + p.x) / 2, z.y + 1.1, (z.z + p.z) / 2]]) for (const side of [-.12, .12]) if (crossed(x, y, w, side)) n++;
    // (a lamp's thin crook stood between the two at 1920, on neither's line: the space between them is looked through too)
    for (let i = 1; i < 24; i++) { const u = i / 24; if (crossed(z.x + (p.x - z.x) * u, z.y + 1.6, z.z + (p.z - z.z) * u, 0)) { n += 2.5; break; } }
    return n;
  }
  function frameShots(shot?: { pos: T.Vector3; look: T.Vector3 }) {
    // The run owns the first creation. Only loose letters use the post-camera hook.
    if (crossing && !shot && (o.camera as T.PerspectiveCamera).isPerspectiveCamera) return frameCrossing(o.camera as T.PerspectiveCamera);
    if (!detail) { clearLens(null); return false; }
    if (!!shot !== !!detail.thing) return false;
    const { origin, axis, thing, letters } = detail, elapsed = clock - detail.start;
    const z = o.zip(), cam = o.camera as T.PerspectiveCamera;
    if (!cam.isPerspectiveCamera || (window as any).__vlRun?.phase === 'scene' ||
        z.distanceToSquared(origin) > .16 || elapsed > (thing ? MAKING.end /* (task HT1: 3.4; the moves take their share) */ : MAKING.lettersEnd /* (task CM2: 2.3) */) ||
        (thing && (phase !== 'all' || thing.gone || !thing.members.length)) || (letters && phase !== 'lost')) {
      if ((window as any).__vlRun?.phase !== 'scene' && (!thing || detail.from) /* (task QM1, CM2-R2) the lens had not left him yet */) glide.start(MAKING.back, thing ? MAKING.over : 0, undefined, MAKING.rate);   // (task HT1; task CM2: the letters' shot too, it was left by a cut)
      detail = null; clearLens(null); return false;
    }
    const aim = z.clone(), tan = Math.tan(cam.fov * Math.PI / 360);
    if (thing && shot) {
      const m = thing.members[0], p = m.holder.position;
      // (task CM2, D1222-05, AV5 P 85-89, D 106-110: at 844 the answer was his face alone, at 1920 there was none) the answer to it: the lens goes in along its
      // own line, as near as holds him and what he made in one picture; no second side, no face alone
      if (elapsed > MAKING.answer && detail.from) {
        if (!detail.answered) { detail.answered = true; const off = new T.Vector3(shot.pos.x - z.x, 0, shot.pos.z - z.z), far = off.length(); detail.close = closeOnBoth(z, m, cam, off.normalize(), far); if (detail.close) { glide.start(MAKING.across, 0, undefined, MAKING.rate); const b = shot as { cut?: number }; if (b.cut !== undefined) b.cut += .5; } }
        if (detail.close) { const c = detail.close; let v = bothFrom(z, m, cam, c.n, c.D);
          /* (it rises and drifts on: the lens gives way rather than lose either of them at the edge) */ if (v.over > 0) { c.D += Math.min(.1, clock - c.at) * .9; v = bothFrom(z, m, cam, c.n, c.D); } c.at = clock; shot.pos.copy(v.at); shot.look.copy(v.look); return true; }
      }
      // (task LN1, AV4-P08: one of the court's people stood before the lens, his back over Zip) the side of the two the lens stands on, and how
      // far round toward the front, chosen once: the first where nobody is between it and him or what he made
      // (task QM1, CM2-R2) one side is weighed a frame; until all six are in, the player's own view stays, and only then does the lens set out
      if (!detail.from) { const C = detail.pick ??= { i: 0, best: 1e9, side: [1, .38], ran: -1, since: clock, p: p.clone() }; if (C.ran === clock) return false; C.ran = clock; if (!standing && clock - C.since < .8) return false;   // (task QM1, CM2-R2)
        const at = m.place ?? C.p; if (Math.hypot(at.x - z.x, at.z - z.z) > .5) axis.set(at.x - z.x, 0, at.z - z.z).normalize();   // (task LN1: the pair's own line, to where the thing comes to rest)
        const to = new T.Vector3(), who = (folkAll ?? []).filter(shown).map(f => nv.setFromMatrixPosition(f.matrixWorld).clone()).filter(f => f.distanceTo(z) < 9);
        { const i = C.i++, p = C.p, [sd, al] = ([[1, .38], [1, .1], [1, .75], [-1, .38], [-1, .1], [-1, .75]] as const)[i];   // (task QM1, CM2-R2)
          const R = cam.aspect > 1.95 ? 3.4 : 4.6, cx = (z.x + p.x) / 2 + axis.z * sd * R + axis.x * al * R, cz = (z.z + p.z) / 2 - axis.x * sd * R + axis.z * al * R; let bad = i * .3; if (i && !o.walkable(cx, cz)) bad += 2;
            { const g = Math.atan2(cx - z.x, cz - z.z) - Math.atan2(cam.position.x - z.x, cam.position.z - z.z); bad += Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) / Math.PI * 1.5; bad += barred(new T.Vector3(cx, z.y + (cam.aspect > 1.95 ? 1.05 : 1.6), cz), z, at) * .8; }   // (task CM2) the least way round him, all else alike; nothing standing across the picture
          for (const f of who) if (Math.hypot(f.x - cx, f.z - cz) < 1.3) bad += 2;
          for (const q of [z, p]) { to.set(q.x - cx, 0, q.z - cz); const L = to.length(); to.divideScalar(L); for (const f of who) { const a = (f.x - cx) * to.x + (f.z - cz) * to.z, c = Math.abs(-(f.x - cx) * to.z + (f.z - cz) * to.x); if (a > -.3 && a < L - .35 && c < .45 + a * .06) bad += q === z ? 3 : 1.2; } }
          // (task LN1) on a wide, short screen: from this side, can the lens hold his head and the thing at rest, whole, before it backs into anybody? if not, another side
          if (cam.aspect > 1.95) { const V = cam.fov * Math.PI / 180, H = 2 * Math.atan(Math.tan(V / 2) * cam.aspect), S = sizeAt(m), n = new T.Vector3((at.x - z.x) / 2 + axis.z * sd * 2.8 + axis.x * 2.8 * (al - .08), 0, (at.z - z.z) / 2 - axis.x * sd * 2.8 + axis.z * 2.8 * (al - .08)).normalize(); let over = 9;
            for (let R = 2.9; R <= 4.61; R += .1) { const x = z.x + n.x * R, y = z.z + n.z * R, clear = !who.some(f => Math.hypot(f.x - x, f.z - y) < 1.25); if (!clear) { if (R < 2.95) bad += 3; break; }
              const d = Math.max(.5, Math.hypot(at.x - x, at.z - y)), a = Math.atan2(z.x - x, z.z - y) - Math.atan2(at.x - x, at.z - y), w = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) + Math.atan2(S.r + .15, d) - H * .86, h = Math.atan2(at.y + Math.max(m.body.height + .3, S.hi + .12) - z.y - 1.05, d) - Math.atan2(.73, R) - V * .82;
              over = Math.min(over, Math.max(0, w) + Math.max(0, h)); }
            bad += Math.min(6, over * 12) + Math.max(0, .15 /* (task CM2: .5, which sent the lens half round him to his front) */ + n.x * Math.sin(o.zipYaw()) + n.z * Math.cos(o.zipYaw())) * 6 /* (his face, not his back: the answer is a cut in to it from here) */; }
          if (bad < C.best) { C.best = bad; C.side = [sd, al]; } } if (C.i < 6) return false;   // (task QM1, CM2-R2)
        detail.from = C.side; detail.start = clock; glide.start(MAKING.into, MAKING.over, undefined, MAKING.rate); }   // (task QM1, CM2-R2)
      const [sideK, alongK] = detail.from;
      // (task CS2, the 844x390 stills: a wide with Zip a third of the frame's height and the kite a speck at its top) on a wide,
      // short screen (aspect past 1.95; the game's lens is the same 56 deg up and down at every size, so a phone's frame holds
      // the same height in fewer pixels) the lens comes in low, at his chest, and tilts up: him from the thighs to his crown and
      // the made thing whole, side by side, at the nearest distance (from 2.4 m) where both fit with a margin. The taller
      // screen keeps the shot below, which reads at 1920x1080.
      if (cam.aspect > 1.95) {
        const vf = cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect), sd = new T.Vector3(axis.z, 0, -axis.x).multiplyScalar(sideK);
        const lo = z.y + .5, hi = z.y + 1.78, tTop = p.y + Math.max(m.body.height + .3, sizeAt(m).hi + .12) /* (task LN1: its own top) */, tLo = p.y - .1, ch = z.y + 1.05, r = m.body.radius;
        const mid = new T.Vector3((z.x + p.x) / 2, 0, (z.z + p.z) / 2), C = new T.Vector3();
        // (b2: chasing a flier as it rose pulled the lens back to 5 m and let the court's people into the frame's foot) the lens
        // stays within 4.4 m: as the thing rises his lower body leaves the frame first (thighs, then waist, then chest up), and
        // at the furthest the frame holds the thing's top and his head
        let aHi = 0, aLo = 0, fit = false;
        for (const lk of [lo, z.y + .85, z.y + 1.1]) { for (let R = 2.4; R <= 4.41; R += .2) {
          C.copy(mid).addScaledVector(sd, R).addScaledVector(axis, R * (alongK - .08)).setY(ch);
          const dz = Math.max(.5, Math.hypot(z.x - C.x, z.z - C.z)), dt = Math.max(.5, Math.hypot(p.x - C.x, p.z - C.z));
          aHi = Math.max(Math.atan2(hi - ch, dz), Math.atan2(tTop - ch, dt)); aLo = Math.min(Math.atan2(lk - ch, dz), Math.atan2(tLo - ch, dt));
          const bz = Math.atan2(z.x - C.x, z.z - C.z), bt = Math.atan2(p.x - C.x, p.z - C.z), db = Math.abs(Math.atan2(Math.sin(bz - bt), Math.cos(bz - bt))) + Math.atan2(r + .5, dt) + Math.atan2(.5, dz);
          if (aHi - aLo <= vf * .86 && db <= hf * .86 && dz <= 3.6) { fit = true; break; }
        } if (fit) break; }
        // (b3: holding a high flier's top from 4.4 m left him a figure at the frame's foot) when nothing fits, the lens comes in
        // to 2.8 m and looks up with him: his head and shoulders low in the frame, the thing as high above as the frame reaches
        let pitch = (aHi + aLo) / 2;
        // (b4: a kite that drifted off put the middle of the pair far from him, and the lens 5 m off him) the lens is placed off
        // him, 2.9 m out, and looks a third of the way to the thing
        let lx = mid.x, lz = mid.z;
        if (!fit) { C.copy(mid).addScaledVector(sd, 2.8).addScaledVector(axis, 2.8 * (alongK - .08)).sub(z).setY(0).normalize().multiplyScalar(2.9).add(z).setY(ch);
          lx = z.x + (p.x - z.x) * .33; lz = z.z + (p.z - z.z) * .33;
          let aHead = 0, aTop = 0; const n0 = C.clone().sub(z).setY(0).normalize();
          // (task LN1, AV4-P03: on a phone a kite's top was cut while it rose) as far out as it takes to hold its top and his head, no further
          const near = (R: number) => (folkAll ?? []).filter(shown).some(f => { nv.setFromMatrixPosition(f.matrixWorld); return Math.hypot(nv.x - z.x - n0.x * R, nv.z - z.z - n0.z * R) < 1.25; });   // (it never backs past one of the court's people)
          for (let R = 2.9; R <= 4.61; R += .05) { C.copy(n0).multiplyScalar(R).add(z).setY(ch); aHead = Math.atan2(hi - ch, Math.max(.5, Math.hypot(z.x - C.x, z.z - C.z))); aTop = Math.atan2(tTop - ch, Math.max(.5, Math.hypot(p.x - C.x, p.z - C.z))); const bz = Math.atan2(z.x - C.x, z.z - C.z), bt = Math.atan2(p.x - C.x, p.z - C.z), wide = Math.abs(Math.atan2(Math.sin(bz - bt), Math.cos(bz - bt))) + Math.atan2(sizeAt(m).r + .15, Math.max(.5, Math.hypot(p.x - C.x, p.z - C.z)));
            if ((aTop - vf * .46 <= aHead + vf * .36 && wide <= hf * .86) || (R < 4.6 && near(R + .05))) break; }
          pitch = Math.min(aTop - vf * .44, aHead + vf * .36 /* (task LN1: .42, .28) */);
          // (task LN1) turned as far toward the thing as holds it whole from side to side, while he stays in
          const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), yw = Math.atan2(lx - C.x, lz - C.z), by = (q: T.Vector3) => wrap(Math.atan2(q.x - C.x, q.z - C.z) - yw), dp = by(p), dz = by(z);
          const Lp = Math.max(0, hf * .46 - Math.atan2(sizeAt(m).r + .15, Math.max(.5, Math.hypot(p.x - C.x, p.z - C.z)))), Lz = hf * .42; let turn = Math.sign(dp) * Math.max(0, Math.abs(dp) - Lp); turn = Math.max(dz - Lz, Math.min(dz + Lz, turn));
          if (turn) { const d = Math.max(.5, Math.hypot(lx - C.x, lz - C.z)); lx = C.x + Math.sin(yw + turn) * d; lz = C.z + Math.cos(yw + turn) * d; } }
        const dm = Math.max(.5, Math.hypot(lx - C.x, lz - C.z));
        // (b7: the pair holds both, his face 25 pixels high) then the answer to it: a cut in on the same side to his face, chest up,
        // looking out of the frame toward what he made
        const beat = shot as { cut?: number };
        if (elapsed > 99 /* (task CM2: his face alone is no longer the answer: closeOnBoth above; was MAKING.answer) */) { if (!detail.lens) { if (!glide.active) glide.start(MAKING.across); /* (task CM2: only when no lens near him holds both) */ if (beat.cut !== undefined) beat.cut += .5; detail.lens = C.clone().sub(z).setY(0).normalize(); }
          const n = detail.lens!, D = 1.45, r0 = new T.Vector3(n.z, 0, -n.x), sg = (p.x - z.x) * r0.x + (p.z - z.z) * r0.z > 0 ? 1 : -1, W = 2 * D * Math.tan(vf / 2) * cam.aspect;
          shot.pos.copy(z).addScaledVector(n, D).setY(z.y + 1.38); shot.look.copy(z).addScaledVector(r0, sg * W * .13).setY(z.y + 1.3); return true; }
        shot.pos.copy(C); shot.look.set(lx, ch + Math.tan(pitch) * dm, lz);
        return true;
      }
      const top = Math.max(2.1, p.y - z.y + m.body.height);
      aim.lerp(p, .5).setY(z.y + (top + .45) * .5);
      const side = new T.Vector3(axis.z, 0, -axis.x).multiplyScalar(sideK);
      const range = Math.max(2.6, (top + .25) / (1.78 * tan), (Math.hypot(z.x - p.x, z.z - p.z) + m.body.radius * 2) / (1.4 * tan * cam.aspect));
      shot.pos.copy(aim).addScaledVector(side, range).addScaledVector(axis, range * alongK);
      shot.pos.y += .28;
      shot.look.copy(aim);
      return true;
    } else if (letters?.length) {
      // A nearby actor can otherwise reclaim the court's shallow focus mid-drop.
      (window as unknown as { __vlCourtScene?: { release(): void } }).__vlCourtScene?.release();
      // (task GL1) the row lies to one side of him now (dropLetters): the shot holds him and the whole row, centred across
      // the lens on the span of the two, a little beyond him toward the row
      const first = letters[0].m.position, last = letters[letters.length - 1].m.position, right = new T.Vector3(-axis.z, 0, axis.x);
      const across = (p: T.Vector3) => (p.x - z.x) * right.x + (p.z - z.z) * right.z, along = (p: T.Vector3) => (p.x - z.x) * axis.x + (p.z - z.z) * axis.z;
      const lo = Math.min(across(first), across(last)), hi = Math.max(across(first), across(last)), far = Math.max(.5, (along(first) + along(last)) / 2);
      // (task CS2, b13 at 844x390: the row laid further on left him a head cut off in the frame's corner) from over behind him,
      // square to the row, at the nearest place where he stands in the frame from the waist up and the whole row beyond him:
      // `d` m behind him, `off` across toward the row's middle
      const th = tan * cam.aspect * .84, h = 2.5; let d = 2.4, off = 0;
      for (d = 2.4; d < 6; d += .2) { let ok = false;
        for (const f of [.75, .6, .45, .9]) { off = (lo + hi) / 2 * f; if (Math.abs(off) + .45 <= d * th && Math.max(hi - off, off - lo) + .4 <= (d + far) * th) { ok = true; break; } } if (ok) break; }
      cam.position.copy(z).addScaledVector(axis, -d).addScaledVector(right, off).setY(z.y + h);
      const up = Math.min(Math.atan2(h - 1.85, d), Math.atan2(h - .6, d + far)), down = Math.max(Math.atan2(h - .95, d), Math.atan2(h, d + far));
      aim.copy(cam.position).addScaledVector(axis, 4); aim.y -= Math.tan((up + down) / 2) * 4;
      clearLens(cam.position, Math.hypot(z.x - cam.position.x, z.z - cam.position.z) - .4);
    } else return false;
    cam.lookAt(aim); return true;
  }
  // (task GL1, Astra's AV3 blocks150: the "long" sign's glowing word, its drifting copy and its pink streamer crossed the letters'
  // shot) while the shot holds, the places words are met that stand nearer the lens than he does are not drawn; back after it
  // (task CS2) for another's near shot on him: what he made that comes within `within` m of the lens is not drawn; null: all back
  const nearHid: T.Object3D[] = [];
  /** (task CM2, D1222-05: "the first word's close shot shows only him") the near shot is up before he speaks, so its lens cannot choose a side for what he says: what flies
   *  comes to be in the open side of that picture, a little beyond him, and goes to its own place when the shot is over */
  let nearUp = false; const nearMade: { m: Member; home: T.Vector3 }[] = [];
  function intoNear(t: Thing) {
    const cam = o.camera as T.PerspectiveCamera, m = t.members[0]; if (!nearUp || t.members.length !== 1 || !airy(t.props) || !cam.isPerspectiveCamera) return;
    const z = o.zip(), s = sizeAt(m), tall = (s.hi - s.lo) / 2, tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect; cam.updateMatrixWorld(); nv.copy(z).setY(z.y + 1.4).project(cam); const side = nv.x > 0 ? -1 : 1, open = 1 - (.25 - Math.abs(nv.x)) /* from the picture's edge to his shoulder, in half widths */;
    const dz = Math.hypot(z.x - cam.position.x, z.z - cam.position.z), deep = Math.max(dz + 1.2, s.r / (open * .36 * th), tall / (.62 * tv)); if (deep > 9) return;
    const p = new T.Vector3(side * (1 - open / 2) * th * deep, .06 * tv * deep, -deep).applyMatrix4(cam.matrixWorld); p.y = Math.max(g() + .3 - s.lo, p.y - (s.hi + s.lo) / 2);
    nearMade.push({ m, home: m.place?.clone() ?? m.holder.position.clone().setY(g() + (m.body.mode === 'hover' ? m.body.hoverH : 1.6)) }); settleAt(m, p); m.holder.position.copy(p); m.holder.visible = true;
  }
  function clearOf(lens: T.Vector3 | null, within = 0) {
    nearUp = !!lens; if (!lens) for (const q of nearMade.splice(0)) if (things.some(t => !t.gone && t.members.includes(q.m))) { settleAt(q.m, q.home); movedAt.set(q.m, clock); }   // (task CM2)
    if (!lens) { for (const x of nearHid) x.visible = true; nearHid.length = 0; return; }
    for (const t of things) for (const m of t.members) { const p = m.holder.position; if (!m.holder.visible) continue; const d = Math.hypot(p.x - lens.x, p.z - lens.z); if (d >= within + m.body.radius) continue;
      // (task CM2, D1222-36) nearer than he is, but beside him and not large: it stays in the picture. Only what stands before him, or looms at the lens, goes
      if (nearMade.some(q => q.m === m)) continue; const z = o.zip(), dz = Math.max(.3, Math.hypot(z.x - lens.x, z.z - lens.z)), a = Math.atan2(p.x - lens.x, p.z - lens.z) - Math.atan2(z.x - lens.x, z.z - lens.z), r = Math.max(m.body.radius, sizeAt(m).r), wide = Math.atan2(r, Math.max(.1, d));
      if (d > .9 + r && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > wide + Math.atan2(.42, dz)) continue;
      m.holder.visible = false; nearHid.push(m.holder); }
  }
  const lensHid: T.Object3D[] = [];
  function clearLens(cam: T.Vector3 | null, near = 0) {
    for (const x of lensHid) x.visible = true; lensHid.length = 0;
    if (!cam) return;
    const hide = (x: T.Object3D | null, at: T.Vector3) => { if (x && x.visible && Math.hypot(at.x - cam.x, at.z - cam.z) < near) { x.visible = false; lensHid.push(x); } };
    for (const S of sources) { hide(S.obj, S.at); hide(S.word, S.at); }
    for (const d of drifts) hide(d.m, d.m.position);
  }
  function made(t: Thing, at: T.Vector3) {
    intoNear(t);   // (task CM2)
    sfx.made(materialOf(t.word, t.kind)); fx.burst(at.clone().setY(at.y + .6), 22, 1.8, HOLO.made);
    if (detail?.thing) glide.start(MAKING.back, MAKING.over, undefined, MAKING.rate /* (task CM2) */);   // (task LN1, CR2-04: a second making cut the first one's shot off)
    detail = null;
    if (phase === 'all' && madeCount === 0) {
      const origin = o.zip().clone();
      detail = { start: clock, origin, axis: at.clone().sub(origin).setY(0).normalize(), thing: t };   // (task HT1) (task QM1, CM2-R2: the lens sets out in frameShots, once its side is chosen)
      api.onFirstMade?.(at.clone());
    }
    if (phase === 'all') api.onMade?.(at.clone());
    townT = t.natures?.includes('still') ? Infinity : townT === Infinity ? clock - 5 : townT;   // (task WK1, WK1-D8) after a word he only stands beside the town keeps quiet, until something else is made
    if (phase === 'all') { if (madeCount === 0) later(1.8, () => town(PLAY_TOWN.made, at)); else town(PLAY_TOWN.made, at); madeCount++; madeAt = freeT; }
    tellZip(t);   // (task PL1)
    if (inRow) return;   // (task PL1, CR3a-04: a row was asked before its other pieces had lent it what they are) makeRow asks, once, when it is whole
    if (phase === 'words') checkProblems(t);
    if (pageState === 'loose') checkPage(t);
  }
  let inRow = false;   // (task PL1)
  /** (task PL1, CR3b-04) his body is told of a making outright. It counted the things standing, and with the most there may be, one goes as one comes: he stopped answering */
  function tellZip(t: Thing) {
    const Z = (window as unknown as { __vlZipV3?: { making?(at: T.Vector3, big?: boolean): void; makingTold?(): void } | null }).__vlZipV3, m = t.members[0]; if (!Z?.making || !Z.makingTold || !m) return;   // (task PL1)
    Z.makingTold(); Z.making(m.holder.position.clone().setY(m.holder.position.y + .5), t.members.length > 2 || ZIP_MAKING.bigKinds.includes(t.kind) || (t.props.size ?? 0) > ZIP_MAKING.bigSize);   // (task PL1)
  }
  let regained = false;   // (task WO1) his words came back when the seal opened
  let madeCount = 0, freeT = 0, madeAt = 0;   // (21 Dec) seconds of real play with all his words (the film does not count), and when he last made
  function unmake(t: Thing, toLetters: boolean) {
    t.gone = true;
    for (const m of t.members) {
      if (toLetters) { const ps = m.creature ? m.creature.pieces() : [{ ch: t.word, at: m.holder.position.clone().setY(m.holder.position.y + 1) }]; for (const p of ps) loose.drop(m.creature ? [p.ch] : [...p.ch], p.at, PLAY_BODIES[t.kind]?.colour ?? '#ffffff', { up: .4, life: 10 }); }
      world.remove(m.body); m.creature?.dispose(); m.holder.removeFromParent();
    }
    if (lastMade === t) lastMade = things.filter(x => !x.gone).slice(-1)[0] ?? null;
  }
  let dropCost = 0, dropPeak = 0;   // (ms the last word's place and landing took, over all its frames, and in the dearest one: measures for the probes)
  /** (task SW3) the player's own view as it last stood still behind him, along his heading and across it (m); `ownStill`: frames it has stood so */
  let ownView: { back: number; side: number; up: number; df: number; dr: number; dy: number; fov: number } | null = null, ownStill = 0; const ownWas = new T.Vector3(), ownNow = new T.Vector3(), ownDir = new T.Vector3();
  function tickOwnView() {
    const eye = o.camera as T.PerspectiveCamera, z = o.zip(), { fx, fz, own } = heading(); eye.getWorldDirection(ownDir);
    const bx = eye.position.x - z.x, bz = eye.position.z - z.z, back = bx * fx + bz * fz, side = -bx * fz + bz * fx, fl = Math.hypot(ownDir.x, ownDir.z) || 1, df = (ownDir.x * fx + ownDir.z * fz) / fl; ownNow.set(back, side, eye.position.y - z.y);
    const still = own && !detail && !crossing && back < -.5 && Math.hypot(bx, bz) < 4.5 && df > .97 && ownNow.distanceTo(ownWas) < .012; ownWas.copy(ownNow); ownStill = still ? ownStill + 1 : 0;
    if (ownStill > 20) ownView = { back, side, up: ownNow.z, df: ownDir.x * fx + ownDir.z * fz, dr: -ownDir.x * fz + ownDir.z * fx, dy: ownDir.y, fov: eye.fov };
  }
  // ── where a dropped word lies (task SW2; task SW3: weighed a slice a frame, city/word-place.ts) ──
  /** what the weighing needs to know, gathered now, for a word of `n` letters; `lens`: the player's own view stands where the picture is drawn */
  function gather(n: number, sizes: number[], z: T.Vector3, fx: number, fz: number, own: boolean, asIs = false): { ask: Ask; real: boolean; front: typeof sources } {
    const P = PLAY_STONES.place, S = blocks.size, rx = -fz, rz = fx, eye = o.camera as T.PerspectiveCamera;
    // the lens: the real one while it is the player's own (behind him, along his view), else the player's view as it stands behind him
    let cam = eye, real = true; const bx = z.x - eye.position.x, bz = z.z - eye.position.z, bd = Math.hypot(bx, bz);
    eye.updateMatrixWorld(); eye.getWorldDirection(nv); const fl = Math.hypot(nv.x, nv.z) || 1;
    if (own && !(ownView && !asIs ? ownStill > 5 : bd < 4.5 && (nv.x * fx + nv.z * fz) / fl > (asIs ? .94 : .97) && (bx * fx + bz * fz) > .5)) { real = false;
      // (GARDEN's G behind the vines again: a lens on its way back from a passer's words) the player's view as it last stood behind him
      const v = ownView ?? { back: -1.8, side: 0, up: 1.63, df: 1, dr: 0, dy: -.04, fov: eye.fov };
      cam = new T.PerspectiveCamera(v.fov, eye.aspect, .1, 200); cam.position.set(z.x + fx * v.back + rx * v.side, z.y + v.up, z.z + fz * v.back + rz * v.side); cam.lookAt(cam.position.x + fx * v.df + rx * v.dr, cam.position.y + v.dy, cam.position.z + fz * v.df + rz * v.dr); cam.updateMatrixWorld(); }
    const lens = lensOf(cam, z), { feet, tx } = lens, see = (x: number, y: number, q: number) => seen(lens.vp, x, y, q);
    // what stands or hangs nearer the lens than the letters, as balls: the places words are met (their streamer, lamp, bloom), the
    // words drifting off them, what he has made, the people
    const front: typeof sources = [];   // (task LN1, CR2-01) what draws in once the word lands
    const over: Over[] = [], ball = (x: number, y: number, q: number, r: number) => { const s = see(x, y, q); if (s.d > .1 && s.d < P.far + 3 && Math.abs(s.x) < 1.1 + r * tx / s.d) over.push({ ...s, r, w: Math.min(1, Math.max(P.thin, r * 2 / S)) }); };
    for (const Q of sources) { if (Math.hypot(Q.at.x - z.x, Q.at.z - z.z) > P.far + 4) continue; const from = over.length;
      if (Q.obj?.visible) { Q.obj.updateWorldMatrix(true, true);
        // each part as balls along its longest way (a streamer that ripples: along its own points as they are now)
        Q.obj.traverse(m => { const me = m as T.Mesh; if (!me.isMesh) return; const pos = me.geometry.attributes.position as T.BufferAttribute; if (!pos) return;
          if (Q.s.look === 'ribbon') { const st = Math.max(1, Math.floor(pos.count / 40)); for (let i = 0; i < pos.count; i += st) { nv.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); ball(nv.x, nv.y, nv.z, P.sway); } return; }
          if (!me.geometry.boundingBox) me.geometry.computeBoundingBox(); const bb = me.geometry.boundingBox!, sz = bb.getSize(new T.Vector3()), c = bb.getCenter(new T.Vector3()), ax = sz.x >= sz.y && sz.x >= sz.z ? 'x' : sz.y >= sz.z ? 'y' : 'z', wide = Math.max(.04, ax === 'x' ? Math.max(sz.y, sz.z) : ax === 'y' ? Math.max(sz.x, sz.z) : Math.max(sz.x, sz.y)), k = Math.min(10, Math.max(1, Math.ceil(sz[ax] / Math.max(wide, .12))));
          for (let i = 0; i < k; i++) { nv.copy(c); nv[ax] += ((i + .5) / k - .5) * sz[ax]; nv.applyMatrix4(m.matrixWorld); ball(nv.x, nv.y, nv.z, wide / 2 * m.matrixWorld.getMaxScaleOnAxis() + .02); } }); }
      if (Q.word?.visible && !Q.done && Math.hypot(Q.at.x - z.x, Q.at.z - z.z) < QUIET.word.far /* (task PL1: a word asleep in its thing hides no letter) */) for (const s of [-.35, 0, .35]) ball(Q.word.position.x + rx * s, Q.word.position.y, Q.word.position.z + rz * s, .2);
      // (the pink streamer hung half a metre from the lens and crossed the word wherever it lay) a thing nearer the lens than he is
      // draws itself in while the word is read (tickFold), and is not weighed
      if (over.slice(from).some(b => b.d < feet.d - .3)) { over.length = from; front.push(Q); } }
    for (const t of things) if (!t.gone) for (const m of t.members) if (m.holder.visible) ball(m.holder.position.x, m.holder.position.y + m.body.height / 2, m.holder.position.z, m.body.radius);
    // (s5: DOLPHIN half hidden) a low thing he may walk over but a letter is lost behind: small balls over its whole top
    for (const b of low) { if (Math.hypot((b.min.x + b.max.x) / 2 - z.x, (b.min.z + b.max.z) / 2 - z.z) > P.far + 3) continue; const r = Math.max(.1, (b.max.y - z.y) / 2);
      for (let x = b.min.x + r; x <= b.max.x - r + .01; x += r * 1.5) for (let q = b.min.z + r; q <= b.max.z - r + .01; q += r * 1.5) ball(x, z.y + r, q, r); }
    const folk: [number, number][] = []; for (const f of folkAll ?? []) { let up: T.Object3D | null = f; while (up && up.visible) up = up.parent; if (up) continue; nv.setFromMatrixPosition(f.matrixWorld); if (Math.hypot(nv.x - z.x, nv.z - z.z) > 9) continue; folk.push([nv.x, nv.z]); for (const y of [.3, .75, 1.2, 1.55]) ball(nv.x, nv.y + y, nv.z, P.person);
      // (s10: a passer walked across MOON as it was read) and where one who is walking will be while the word is read
      const w = folkGo.get(f); if (w && Math.hypot(w.vx, w.vz) > .2) { const x = nv.x, y = nv.y, q = nv.z; for (let t = P.ahead; t <= PLAY_STONES.view; t += P.ahead) for (const h of [.3, .9]) ball(x + w.vx * t, y + h, q + w.vz * t, P.person); } }
    // the thumb's stick, where it is drawn: letters are not laid under it
    const stick = o.host.querySelector<HTMLElement>('.stick-base'), sr = stick?.getBoundingClientRect(), hr = o.host.getBoundingClientRect();
    const keep = sr?.width ? [{ x0: (sr.left - hr.left) / hr.width * 2 - 1, x1: (sr.right - hr.left) / hr.width * 2 - 1, y0: 1 - (sr.bottom - hr.top) / hr.height * 2, y1: 1 - (sr.top - hr.top) / hr.height * 2 }] : [];
    // (task SW3: KITE came down under the line he was still saying, which fled across the picture) and what he is saying
    const air = (window as unknown as { __vlHudWorld?: { air?: { drawn: { alpha: number; box: { x0: number; y0: number; x1: number; y1: number } }[] } } }).__vlHudWorld?.air;
    for (const d of air?.drawn ?? []) if (d.alpha > .3) keep.push({ x0: d.box.x0 / hr.width * 2 - 1.06, x1: d.box.x1 / hr.width * 2 - .94, y0: .9 - d.box.y1 / hr.height * 2, y1: 1.1 - d.box.y0 / hr.height * 2 });   // (with room round it: it moves away from what comes close)
    // the letters already lying there, as small as they settle when another word falls
    const old = blocks.blocks.map(b => ({ x: b.m.position.x, z: b.m.position.z, r: S * Math.min(b.k ?? 1, b.to ? 1 : PLAY_STONES.settle.to) / 2 })), pg = groundPage && pageState === 'ground' ? groundPage.position : null;
    // (task SW3: GARDEN lay half in the arch's dark, which is no thing the lens's depth knows of) nor into what still stands in the way
    const shut = problems.filter(Q => !Q.solved && Q.p.block[1] > Q.p.block[0]).map(({ p: { block: [x0, x1, z0, z1] } }) => new T.Box3(new T.Vector3(x0 - .4, -9, z0 - .4), new T.Vector3(x1 + .4, 9, z1 + .4)));
    return { real, front, ask: { n, sizes, block: S, pitch: blocks.pitch, z: z.clone(), fx, fz, lens, over, low: [...low, ...shut], folk, old, page: pg ? { x: pg.x, z: pg.z } : null, keep, edge: P.edge - (real ? 0 : ownView ? .04 : .15), walkable: o.walkable, known: groundKnown(), depth: null } };
  }
  // (asking the ground is the dearest part: its answers are kept until something opens or shuts, half a minute at most)
  let known = new Map<number, boolean>(), knownFor = '', knownAt = -99;
  const groundKnown = () => { const now = `${phase} ${trap.state} ${solvedCount}`; if (now !== knownFor || clock - knownAt > 30) { known = new Map(); knownFor = now; knownAt = clock; } return known; };
  interface Falling { chars: string[]; then?: () => void; dry?: boolean }
  const falling: Falling[] = []; let placing: { word: Falling; run: Generator<void, void, void> } | null = null, sliceEnd = 0, eyes: LensDepth | null = null, rehearsed = false, warmed = false, swept: T.Object3D[] | null = null;
  const spent = () => performance.now() > sliceEnd;
  const debugOf = () => (window as unknown as { __vlDebug?: { renderer?: T.WebGLRenderer }; __vlSceneDepth?: () => T.Texture | null });
  function* placeWord(word: Falling, again = false): Generator<void, void, void> {
    const P = PLAY_STONES.place, n = word.chars.length, { fx, fz, own } = heading(), z = o.zip(), size = Math.max(P.least, Math.min(1, P.fit / n));
    const { ask, real, front } = gather(n, size > P.least ? [size, P.least] : [size], z, fx, fz, own, again); yield;
    // what the lens sees, from the last picture drawn (only while that lens is the player's own); a few frames at most
    if (eyes) { let view: Ask['depth'] = null, done = false; void eyes.read(debugOf().__vlSceneDepth?.(), o.camera as T.PerspectiveCamera).then(v => { view = v; done = true; }); for (let i = 0; i < 6 && !done; i++) yield; if (view && !real) view = yield* (view as NonNullable<Ask['depth']>).to(ask.lens.vp, spent); ask.depth = view; if (spent()) yield; }
    const it = findPlace(ask, spent); let r = it.next(); while (!r.done) { yield; r = it.next(); }
    // (GARDEN fell behind a passer beside the gate: he had just turned, and the view remembered was one pressed in by a wall) a poor
    // place found for a remembered view: the lens is let come to rest (or nearly), and the word is weighed once more for what it shows then
    if (!again && !real && own && !word.dry && r.value.score < P.poor) { for (let i = 0; i < P.rest && ownStill <= 6; i++) yield; yield* placeWord(word, true); return; }
    yield; if (word.dry) return; land(word, r.value, ask, front); placedBy = { ...placedBy, again, real }; if (word.then) { yield; yield; word.then(); }   // (his line is painted in a frame of its own)
  }
  /** a slice of what is waiting: the letters made ready, the people found, the next word's place */
  function tickPlacing() {
    if (phase !== 'all') tickOwnView(); else tickView();   // (task LN1)
    const t0 = performance.now(); sliceEnd = t0 + PLAY_STONES.place.slice; const r = debugOf().__vlDebug?.renderer;
    if (!warmed && r) { eyes ??= lensDepth(r); eyes.warm((o.camera as T.PerspectiveCamera).aspect); const flakes = loose.warm(40); warmed = blocks.warm([...PLAY_STONES.colours, PLAY_STONES.gold], t => r.initTexture(t), () => document.fonts.check('700 96px "Caveat Brush"') || (void document.fonts.load('700 96px "Caveat Brush"'), false)) && flakes; }
    if (phase !== 'all' || !(window as any).__vlFilm?.playing) {   // (task LN1: in the powerful minutes too, so nothing is made on a person)
      // (the whole scene was walked in the frame a word fell) who is there, looked for a little a frame, again every ten seconds
      if (!swept && clock - folkAt > 10) { let top: T.Object3D = o.root; while (top.parent) top = top.parent; swept = [top]; folkNext = []; lowNext = []; folkAt = clock; }
      if (swept && !placing) { while (swept.length && performance.now() - t0 < .6) for (let i = 0; i < 40 && swept.length; i++) { const x = swept.pop()!; if (x.userData.person) folkNext.push(x); else if (PLAY_STONES.place.low.includes(x.name)) lowNext.push(new T.Box3().setFromObject(x)); for (const c of x.children) swept.push(c); } if (!swept.length) { swept = null; folkAll = folkNext; low = lowNext; } }
      if (phase !== 'all' && !rehearsed && folkAll && warmed && !falling.length) { rehearsed = true; falling.push({ chars: [...'letters'], dry: true }); }   // (the first word falls as lightly as the next: its weighing has run once)
    }
    // (the first question after a wall comes or goes draws the whole ground's map again, 13 ms: asked while nothing falls, not as the first word does)
    if (!placing && !falling.length && phase !== 'all') o.walkable(o.zip().x, o.zip().z);
    if (!placing && falling.length) { const word = falling.shift()!; dropCost = dropPeak = 0; placing = { word, run: placeWord(word) }; }
    if (placing) { if (placing.run.next().done) placing = null; const ms = performance.now() - t0; dropCost = +(dropCost + ms).toFixed(2); dropPeak = +Math.max(dropPeak, ms).toFixed(2); }
  }
  /** how each person is walking (m/s), from where they stood twice a second */
  const folkGo = new Map<T.Object3D, { x: number; z: number; vx: number; vz: number }>(); let folkSeen = 0;
  function tickFolk() {
    if (!folkAll || clock - folkSeen < .5) return; const dt = clock - folkSeen; folkSeen = clock;
    for (const f of folkAll) { const e = f.matrixWorld.elements, w = folkGo.get(f); if (!w) folkGo.set(f, { x: e[12], z: e[14], vx: 0, vz: 0 }); else { w.vx = (e[12] - w.x) / dt; w.vz = (e[14] - w.z) / dt; w.x = e[12]; w.z = e[14]; } }
  }
  let folkAll: T.Object3D[] | null = null, folkAt = -99, low: T.Box3[] = [], folkNext: T.Object3D[] = [], lowNext: T.Box3[] = [];
  /** what hangs between the lens and him draws in to the ground as a word falls, and comes out again once it has been read */
  const folded = new Set<typeof sources[number]>(), foldK = new Map<typeof sources[number], number>();
  /** (task WL1, SM1-D1, W14) the silk streamer falls slack beside its reed while a scene has the picture, and whenever it would hang between the
   *  lens and him: it cut across the Warden's scene, the quiet after Mira, and his neck in the next talk */
  function tickFurl(dt: number, scene = false) {
    const cam = o.camera as T.PerspectiveCamera, R = (window as any).__vlRun?.phase, held = scene || !!detail || glide.active || hushed || !!(window as any).__vlFilm?.playing || R === 'scene' || (R === 'after' && !['closed', 'open'].includes(trap.state));
    for (const S of sources) if (S.obj && typeof S.obj.userData.furl === 'number') { const q = S.obj.children[0]; q.getWorldPosition(nv); const away = held || (cam.isPerspectiveCamera && inTheWay(cam, o.zip(), nv, { r: 1.2, lo: -.6, hi: .25 }, .03));
      const f = S.obj.userData.furl as number; S.obj.userData.furl = Math.max(0, Math.min(1, f + (away ? dt / .45 : -dt / 1.4))); if (scene) S.anim?.(clock); }
  }
  function tickFold(dt: number) {
    if (!folded.size) return; const on = !!newest && clock - newest.at < PLAY_STONES.view;
    for (const Q of [...folded]) { const k = Math.min(1, Math.max(0, (foldK.get(Q) ?? 0) + (on ? dt / PLAY_STONES.fold[0] : -dt / PLAY_STONES.fold[1]))), s = Math.max(.001, 1 - k * k * (3 - 2 * k));
      foldK.set(Q, k); Q.obj?.scale.setScalar(s); Q.word?.scale.setScalar(s); if (!on && k <= 0) { folded.delete(Q); foldK.delete(Q); } }
  }
  // a word he lacks gives its letters as blocks (20 Dec steer): light, solid a while, to stand on, stack and push.
  // By the gap they lay themselves out as stepping stones; a long enough word reaches the far side.
  /** the way ahead as the player sees it (flat, unit); `own`: it is the player's own view's heading */
  function heading() {
    const z = o.zip(), y = o.zipYaw();
    // (task PL4, AV1: the blocks fell toward the lens when he faced it) away from the camera, so the row is seen whole beyond him
    const cp = (o.camera as T.Object3D).position, cl = Math.hypot(z.x - cp.x, z.z - cp.z) || 1;
    // (task CS2, b7 at 844x390: BRIDGE lay end-on and LANTERN was a heap by the lens) the lens had come in on a person near him
    // when the word fell, and the row was laid square to that lens; a moment later the film let go and the player's own view
    // looked along the row. The word is laid for the player's own view (its heading), and the coming in waits while it is read
    const hv = (window as unknown as { __arcade?: { viewYaw(): number } }).__arcade?.viewYaw(),   // (task LN1, CR2-03: a whole test snapshot was built every frame for this)
       own = phase !== 'all' && typeof hv === 'number' && Number.isFinite(hv);
    return { own, fx: phase === 'all' ? -Math.sin(y) : own ? -Math.sin(hv!) : (z.x - cp.x) / cl, fz: phase === 'all' ? -Math.cos(y) : own ? -Math.cos(hv!) : (z.z - cp.z) / cl };
  }
  let wordsFell = 0;
  const nextColour = () => phase === 'all' ? PLAY_STONES.gold : PLAY_STONES.colours[wordsFell++ % PLAY_STONES.colours.length];
  /** a word he lacks falls; `then`: what follows once its letters have their place (a few frames on). By the gap: stepping stones, and no `then` */
  function dropLetters(text: string, then?: () => void) {
    const z = o.zip(), chars = [...text.replace(/[^A-Za-z]/g, '')].slice(0, 16);
    if (!chars.length) { then?.(); return; }
    if (phase !== 'all') (window as unknown as { __vlCourtScene?: { yieldLens?(s: number): void } }).__vlCourtScene?.yieldLens?.(PLAY_STONES.view);
    const gap = problems.find(P => P.p.id === 'gap');
    if (gap && !gap.solved && reached(gap) /* (task PL1, CR3a-01: "open the door" at the shut door laid stones behind it and he hopped through) */ && !hop && Math.hypot(z.x - gap.p.at[0], z.z - gap.p.at[2]) < gap.p.reach) { stones(chars, gap); return; }
    falling.push({ chars, then });
  }
  let placedBy: object | null = null;   // (how the last word's place was found: for the probes)
  function land(word: Falling, p: Place, ask: Ask, front: typeof sources = []) {
    // (task GL1, Astra's AV3 blocks150: BRIDGE read EGDIRB) the row is laid first letter to last along the looking camera's right, so
    // it reads left to right
    const { chars } = word, { fx, fz } = ask, z = o.zip();
    // where no place was free of older words, the ones in the way go (never what he stands by)
    const was = blocks.blocks.filter(b => !b.to && Math.hypot(b.m.position.x - z.x, b.m.position.z - z.z) > .8), way = crossedBy(ask, p, was.map(b => ({ x: b.m.position.x, z: b.m.position.z, r: blocks.size * Math.min(b.k ?? 1, PLAY_STONES.settle.to) / 2 }))).map(i => was[i].row), gone = was.filter(b => way.includes(b.row));
    gone.forEach((b, i) => { b.life = Math.min(b.life, b.age + .12 + i * .04); });
    const bs = blocks.drop(chars, new T.Vector3(p.x, ask.z.y + 1.4, p.z), nextColour(), new T.Vector3(-fz, 0, fx), PLAY_STONES.life, p.size); sfx.air(); newest = { bs, at: clock, ask }; for (const Q of front) folded.add(Q); /* (task LN1, CR2-01: added while the word was being weighed, tickFold let it out again the same tick) */ placedBy = { own: ownStill, view: ownView, depth: !!ask.depth, ...p };
    if (!framedLetters && phase === 'lost' && bs.length) {
      framedLetters = true;
      detail = { start: clock, origin: z.clone(), axis: new T.Vector3(fx, 0, fz), letters: bs }; glide.start(MAKING.letters, 0, undefined, MAKING.rate);   // (task CM2, AV5 P 242: a cut down to them)
    }
  }
  // (task SW2) the newest dropped word, while it is being read (PLAY_STONES.view s): speech keeps off its letters
  let newest: { bs: Block[]; at: number; ask?: Ask } | null = null; const nv = new T.Vector3(), nu = new T.Vector3();
  /** (task SB3, D1222-32) the people passing leave the way from the lens to the letters open until the word has settled small */
  function lettersInSight() { if (!newest || crossing || clock - newest.at > PLAY_STONES.view + 3) return; const bs = newest.bs.filter(b => b.m.parent && b.m.visible); if (bs.length) keepSight(o.camera.position, bs[0].to ?? bs[0].m.position, bs[bs.length - 1].to ?? bs[bs.length - 1].m.position); }
  /** the box on the page (px from the host's top-left) the newest word's letters stand in, or come down to; empty once it is old */
  function freshWord(): { x0: number; y0: number; x1: number; y1: number }[] {
    if (!newest) return []; if (clock - newest.at > PLAY_STONES.view && !crossing) { newest = null; return []; }
    const W = o.host.clientWidth, H = o.host.clientHeight, cam = o.camera as T.PerspectiveCamera, m = PLAY_STONES.clear; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    // (task SW3) over the gap: the stones and all the room he crosses them in, so his line has one place from its start
    if (crossing) { for (const a of [-1, 1]) for (const h of [-.7, 2.5]) { nv.copy(crossing.mid).addScaledVector(crossing.dir, a * (PLAY_STONES.width / 2 + 1.2)).setY(g() + h).project(cam); if (nv.z > 1) continue; const x = (nv.x * .5 + .5) * W, y = (-nv.y * .5 + .5) * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return x1 > x0 && clock < crossing.until ? [{ x0, y0, x1, y1 }] : []; }
    nu.set(0, 1, 0).applyQuaternion(cam.quaternion);
    for (const b of newest.bs) { if (!b.m.parent) continue; const p = b.to ?? b.m.position, half = blocks.size * (b.k ?? 1) / 2;
      nv.set(p.x, b.to || b.rest ? p.y : g() + half, p.z).project(cam); if (nv.z > 1) continue; const x = (nv.x * .5 + .5) * W, y = (-nv.y * .5 + .5) * H;
      nv.set(p.x, b.to || b.rest ? p.y : g() + half, p.z).addScaledVector(nu, half * 1.25).project(cam); const r = Math.abs((-nv.y * .5 + .5) * H - y);
      x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
    const out = x1 < 0 || x0 > W || y1 < 0 || y0 > H ? [] : [{ x0: x0 - m, y0: y0 - m, x1: x1 + m, y1: y1 + m }];
    // (task SW3, B01: the line stood low in the letters' own shot, lay across the word when the player's view came back, and went up)
    // while that shot holds, where the word and his head will be in the player's view are kept free too, so the line can stay
    if (detail?.letters && newest.ask) { const { lens, z } = newest.ask, box = (ps: [number, number, number, number][]) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, q, r] of ps) { const s = seen(lens.vp, x, y, q); if (s.d < .3) continue; const rx = r * lens.tx / s.d * W / 2, ry = r * lens.ty / s.d * H / 2, sx = (s.x * .5 + .5) * W, sy = (.5 - s.y * .5) * H; x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry); } if (x1 > x0) out.push({ x0: x0 - m * 2, y0: y0 - m * 2, x1: x1 + m * 2, y1: y1 + m * 2 }); };
      box(newest.bs.map(b => { const h = blocks.size * (b.k ?? 1) / 2; return [b.slot?.x ?? b.m.position.x, g() + h, b.slot?.z ?? b.m.position.z, h * 1.3]; })); box([[z.x, z.y + 1.6, z.z, .3]]); }
    return out;
  }
  let hop: { path: T.Vector3[]; k: number; then: () => void } | null = null;
  function stones(chars: string[], P: typeof problems[number]) {
    const far = new T.Vector3(...PLAY_GAP_FAR); far.y = g();
    const edge = new T.Vector3(P.p.at[0], g(), -11.9), dir = far.clone().sub(edge).setY(0).normalize();
    const n = chars.length, reach = n * PLAY_STONES.step, ok = reach >= PLAY_STONES.width;
    const step = ok ? Math.min(PLAY_STONES.step, (PLAY_STONES.width - 1.1) / (n - 1)) : PLAY_STONES.step;   // (task SW3: the last stone lay half in the far isle's edge)
    const places = chars.map((_, i) => edge.clone().addScaledVector(dir, .7 + i * step).setY(g() - blocks.size / 2 + .04));
    // (task SB3, SB3-D1: BRIDGE came down through EGG's letters still lying there, and neither could be read) the word that fell short goes first (never one he stands by), as land() does
    blocks.blocks.filter(b => b.to && Math.hypot(b.m.position.x - o.zip().x, b.m.position.z - o.zip().z) > .8).forEach((b, i) => { b.life = Math.min(b.life, b.age + .12 + i * .04); });
    // (task SW3) the letters come down over the way they will make, each toward its own stone
    const bs = blocks.drop(chars, edge.clone().addScaledVector(dir, .7 + (n - 1) * step / 2).setY(g() + 1.5), nextColour(), dir, PLAY_STONES.life); sfx.air(); newest = { bs, at: clock };
    blocks.lay(bs, places); const mid = edge.clone().addScaledVector(dir, PLAY_STONES.width / 2);
    crossing = { mid, dir, from: clock, until: ok ? Infinity : clock + PLAY_STONES.shot.short };
    if (!ok) { later(1.4, () => { bark(PLAY_LINES['stones-short'], 2.8); const last = bs[bs.length - 1]; flare(() => last.m.position.clone(), PLAY_MISS_MARK.long); }); return; }
    P.solved = true; P.how = 'stones'; solvedCount++; ensureLanding(); addWalkRegion(far.x, far.z, 2.4);
    later(1.2, () => { bark(PLAY_LINES.stones, 2.8);
      const path = [o.zip().clone(), ...places.map(p => p.clone().setY(g() + .04)), far.clone()];
      hop = { path, k: 0, then: () => { if (crossing) crossing.until = clock + PLAY_STONES.shot.rest; crossed(); api.onCrossed?.(); } }; });
  }
  // (task SW3, N03: the lens looked up between the gate's posts, and neither the stones forming nor his feet were seen) while a word
  // lays itself out over the gap and he crosses on it, the lens stands off to the side of the way: the stones one after another from
  // left to right (the word reads), the drop under them, and him from his feet up. Then it goes back to the player's own view
  let crossing: { mid: T.Vector3; dir: T.Vector3; from: number; until: number } | null = null; const back = new T.PerspectiveCamera();
  function frameCrossing(cam: T.PerspectiveCamera) {
    const C = crossing!, S = PLAY_STONES.shot, out = (clock - C.until) / S.back; if (out >= 1) { crossing = null; clearLens(null); return false; }
    // (seen from the side where the way runs left to right: he starts at the left)
    const side = new T.Vector3(-C.dir.z, 0, C.dir.x), wide = Math.min(1, Math.sqrt(1.78 / cam.aspect));
    const p = nu.copy(C.mid).addScaledVector(side, S.side * wide).setY(g() + S.up * wide);
    if (out <= 0) { cam.position.copy(p); cam.lookAt(C.mid.x, g() + S.look, C.mid.z); }
    else { const k = out * out * (3 - 2 * out); back.position.copy(p); back.lookAt(C.mid.x, g() + S.look, C.mid.z); cam.position.lerpVectors(p, nv.copy(cam.position), k); cam.quaternion.slerpQuaternions(back.quaternion, cam.quaternion.clone(), k); }
    clearLens(cam.position, 1.6); return true;
  }
  function tickHop(dt: number) {
    const H = hop!; H.k += dt * 2.2; const i = Math.floor(H.k), f = H.k - i;
    if (i >= H.path.length - 1) { const last = H.path[H.path.length - 1]; o.ride(null); hop = null; H.then(); return; }
    const a = H.path[i], b = H.path[i + 1], p = a.clone().lerp(b, f); p.y += Math.sin(f * Math.PI) * .55;
    o.ride(p, Math.atan2(-(b.x - a.x), -(b.z - a.z))); if (f < dt * 2.2) sfx.knock(.34);
  }

  // ── the three acts ──
  let startled = false;   // (supervisor, 20 Dec) the first time a thing of his swells, he jumps back from it (ZC5's recorded `startle`), once
  function act(a: 'bigger' | 'many' | 'ride' | 'smaller') {
    const t = lastMade!;
    const still = !!t.natures?.includes('still'); if (still && (a === 'many' || a === 'ride')) return;   // (task QM1, WK1-R2) a word that only stands there is left standing: no twelve of it, no ride
    if (a === 'bigger' && !startled && !still /* (task QM1, WK1-R2) */) { startled = true; (window as unknown as { __vlZipV3?: { react?: (n: string) => void } | null }).__vlZipV3?.react?.('startle'); }
    if (a === 'bigger' || a === 'smaller') {
      for (const m of t.members) {
        const box = new T.Box3().setFromObject(m.inner), s = box.getSize(new T.Vector3()), now = m.holder.scale.x, size = Math.max(.3, Math.max(s.x, s.y, s.z) / Math.max(.01, now)), was = m.grow?.to ?? now;   // (task PL1, CR3a-11) `was`: the size it stands at, or is still growing to: its reach was made for that one
        let to = a === 'bigger' ? Math.max(was * 1.8, PLAY_ACT_LOOK.biggerTo / size / Math.sqrt(t.members.length)) : was * PLAY_ACT_LOOK.smallerTo;   // (task PL1)
        // (task LN1, AV4-P03: "bigger" pushed the kite out of the picture) as big as still stands whole in the player's picture, and it backs off to the place that holds it
        let spotTo: { x: number; y: number; z: number } | null = null;
        if (a === 'bigger' && placed() && riding?.m !== m && m.body.mode !== 'follow') { const A = placeAsk(t); for (const q of t.members) { if (q === m) break; takeUp(A, q, q.slide?.to ?? q.place ?? q.holder.position); }
          for (;; to *= .88) { const s = sizeAt(m, to), p = placeFor(A, s, t.props); spotTo = p; if ((p.bad < 4 && outOf(A.lens, p, s) <= 0) || to < was * 1.35 /* (task PL1) */) break; } }
        m.grow = { from: now, to, t: 0, dur: a === 'bigger' ? PLAY_ACT_LOOK.biggerSecs : .5 };
        m.body.radius *= to / was; m.body.height *= to / was;   // (task PL1)
        if (spotTo) { if (airy(t.props)) settleAt(m, spotTo); else { m.place = new T.Vector3(spotTo.x, spotTo.y, spotTo.z); m.slide = { from: m.holder.position.clone(), to: m.place }; m.body.home.copy(m.place); } }
        else if (a === 'bigger') { m.body.hoverH = Math.max(m.body.hoverH, 3 + size * to * .35); m.body.landed = false; m.body.vel.y = 0; m.holder.position.y += .2; }
      }
      if (a === 'bigger') { t.facts.big = 1; t.facts.tiny = 0; t.props.tall = Math.max(t.props.tall ?? 0, .8); sfx.expand(); if (!still) bark(PLAY_LINES.bigger, 2.4); /* (task QM1, WK1-R2) */ town(PLAY_TOWN.bigger, t.members[0].holder.position); }
      else { t.facts.tiny = 1; t.facts.big = 0; t.props.weight = Math.min(t.props.weight ?? .5, .2); sfx.pop(); if (!still) bark(PLAY_LINES.smaller, 2); /* (task QM1, WK1-R2) */ }
      if (inRow) return;   // (task PL1: a row is asked once, by makeRow)
      if (pageState === 'loose') later(a === 'bigger' ? 1.2 : .4, () => checkPage(t));
      if (phase === 'words') later(.8, () => checkProblems(t));
      return;
    }
    if (a === 'many') {
      const first = t.members[0], have = t.members.length, n = Math.max(0, PLAY_ACT_LOOK.manyCount - have), c0 = first.holder.position;
      const A = placed() ? placeAsk() : null;
      for (let i = 0; i < n; i++) {
        const ang = i / n * Math.PI * 2 + Math.random() * .3, r = 1.6 + Math.random() * 2.4, at = new T.Vector3(c0.x + Math.cos(ang) * r, g(), c0.z + Math.sin(ang) * r);
        const off = new T.Vector3(Math.cos(ang) * r, (Math.random() - .3) * 1.4, Math.sin(ang) * r);
        let mm: Member;
        if (t.painted) { const r0 = readFree(o.spec, t.word, { known: allKnown }); const b = o.buildThing({ ...r0, count: 1 } as FreeRead); mm = member(t, b.body, null, at, { radius: b.radius, height: b.height }, first.base * .75, Math.random() * 6.3, 2.5 + Math.random() * 3); }
        else { const c = creatureFor(t.word, t.kind, null, t.id * 13 + i); mm = member(t, c.root, c, at, c.extent, first.base * .7, Math.random() * 6.3, 2.5 + Math.random() * 3); }
        mm.grow!.dur = .4 + i * .05;
        if (A) { const p = placeFor(A, sizeAt(mm), t.props); mm.holder.position.x = p.x; mm.holder.position.z = p.z; settleAt(mm, p); takeUp(A, mm, mm.place!); if (mm.body.mode === 'follow') mm.body.offset = mm.place!.clone().sub(c0).setY(0); continue; }   // (task LN1: they came down round him, some between him and the lens)
        mm.body.offset = off; mm.body.home.copy(c0);
      }
      if (!A) { first.body.offset = new T.Vector3(); first.body.home.copy(c0); }
      t.facts.count = t.members.length; sfx.scatter(); bark(PLAY_LINES.many, 2.4); town(PLAY_TOWN.many, c0);
      if (inRow) return;   // (task PL1)
      if (pageState === 'loose') later(.8, () => checkPage(t));
      if (phase === 'words') later(.8, () => checkProblems(t));
      return;
    }
    startRide(t);
  }

  // ── riding ──
  let riding: { t: Thing; m: Member; k: number; dur: number; from: T.Vector3; path: (k: number) => T.Vector3; seat: number; then?: () => void; s0?: number; yaw?: number; down?: boolean /* (task PL1) */ } | null = null, rideShut = false;   // (task PL1)
  let setDown: Member | null = null;   // (task PL1) what last set him down: it does not take him up again by itself until he has walked away from it (a cloud that came down with him went round for ever)
  function startRide(t: Thing, path?: (k: number) => T.Vector3, dur?: number, then?: () => void) {
    if (riding || rideShut /* (task PL1) */) return;
    const m = t.members[0], from = o.zip().clone(), seat = Math.max(.25, m.body.height * .92), air = (t.props.flies ?? 0) >= .5 || (t.props.floats ?? 0) >= .5 || (t.props.carries ?? 0) >= .5;
    // (task PL1, CR3a-03: a ride by the seal swept him 50 m back to the court) round the court's middle in the court; anywhere else, round the place he stands
    const court = new T.Vector3(1, 0, 1.5), away = Math.hypot(from.x - court.x, from.z - court.z) > 12, c = away ? from.clone() : court, R = PLAY_ACT_LOOK.rideRadius, H = air ? PLAY_ACT_LOOK.rideHigh : 0;
    const a0 = Math.atan2(from.z - c.z, from.x - c.x), r0 = Math.hypot(from.x - c.x, from.z - c.z);
    const loop = (k: number) => { const up = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * Math.sin(Math.min(1, (1 - k) * 4) * Math.PI / 2), a = a0 + k * Math.PI * 2 * (air ? 1 : .6), r = r0 + (Math.min(R, 3 + r0) - r0) * up;
      return new T.Vector3(c.x + Math.cos(a) * r, g() + H * up + (air ? Math.sin(k * 30) * .08 : 0), c.z + Math.sin(a) * r); };
    // (task PL1) out there what does not fly goes out along the ground and comes back, a long turn within what can be walked (six tenths of a circle ended over open sky)
    let out: ((k: number) => T.Vector3) | null = null;   // (task PL1)
    if (away && !air && !path) { let best = 0, way = 0; for (let i = 0; i < 8; i++) { const a = o.zipYaw() + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 4; let L = 0; while (L < 5 && o.walkable(from.x - Math.sin(a) * (L + .5), from.z - Math.cos(a) * (L + .5))) L += .5; if (L > best + 1) { best = L; way = a; } }   // (task PL1)
      const fx = -Math.sin(way), fz = -Math.cos(way), w = Math.min(.45, best * .2); out = k => { const u = k * Math.PI * 2, f = best * (1 - Math.cos(u)) / 2, s = Math.sin(u) * w; return new T.Vector3(from.x + fx * f - fz * s, g(), from.z + fz * f + fx * s); }; }   // (task PL1)
    m.body.mode = 'owned'; if (chaser?.m === m) chaser = null;   // (task PL1: it went on chasing the page with him on it)
    riding = { t, m, k: 0, dur: dur ?? PLAY_ACT_LOOK.rideSecs, from, path: path ?? out /* (task PL1) */ ?? (air ? loop : (k: number) => { const p = loop(k); return new T.Vector3(p.x, g(), p.z); }), seat, then };
    sfx.whoosh(); if (!t.natures?.includes('still')) bark(PLAY_LINES.ride, 2); /* (task QM1, WK1-R2) */ town(PLAY_TOWN.ride, from);
  }
  /** (task PL1, CR3a-03) no more rides from here on. If he is on one it sets him down where he got on, in one short glide, and `then` follows; false: he was on none */
  function endRide(then: () => void) {
    rideShut = true; const R = riding; if (!R) return false;   // (task PL1)
    const p0 = R.m.holder.position.clone(), to = R.from.clone().setY(g()); R.path = k => p0.clone().lerp(to, k * k * (3 - 2 * k)); R.k = 0; R.dur = Math.max(.5, Math.min(1.5, p0.distanceTo(to) / 4)); R.down = true; R.then = then; return true;   // (task PL1)
  }
  const prevRide = new T.Vector3(), onIt = new T.Vector3();   // (task QM1, AS1-D1)
  function tickRide(dt: number) {
    const R = riding!; R.k = Math.min(1, R.k + dt / R.dur);
    const p = R.path(R.k), ahead = R.path(Math.min(1, R.k + .01)), yaw = Math.hypot(ahead.x - p.x, ahead.z - p.z) > 1e-3 ? Math.atan2(-(ahead.x - p.x), -(ahead.z - p.z)) : R.yaw ?? o.zipYaw(); R.yaw = yaw;   // (task PL1: at the end nothing is ahead, and every ride set him down facing south)
    R.m.holder.position.set(p.x, p.y, p.z); R.m.holder.rotation.y = yaw + Math.PI / 2;
    // (round 2, AV1 #5) what carries him stays a size that leaves him in the frame: a big boat or kite eases down while he rides
    if (!R.down /* (task PL1) */) { const s0 = R.s0 ?? (R.s0 = R.m.holder.scale.x), cap = Math.min(s0, s0 * (seatOf(R.m.inner, onIt) ? 2.6 : 1.15) /* (task QM1, AS1-D1) what has a place to sit keeps its size: "ride" shrank the dragon */ / Math.max(.3, R.m.body.radius)); R.m.holder.scale.setScalar(s0 + (cap - s0) * Math.min(1, R.k * 5)); }
    o.ride(seatOf(R.m.inner, onIt) ? onIt.clone() : new T.Vector3(p.x, p.y + R.seat, p.z), yaw); prevRide.copy(p);   // (task QM1, AS1-D1) on its back, where its model says
    if (R.k >= 1) { o.ride(null); const fin = R.then; R.m.body.mode = R.t.props.flies! >= .5 ? 'hover' : R.t.props.floats! >= .5 ? 'float' : R.t.kind === 'follows' ? 'follow' : 'ground'; R.m.body.home.copy(p); R.m.body.landed = false; riding = null; setDown = R.m;   // (task PL1)
      // (round 2, AV1 #5) on landing it lifts off to one side and away from the lens, so it does not cover him
      { const z = o.zip(), cam = o.camera.position, toCam = new T.Vector3(cam.x - z.x, 0, cam.z - z.z).normalize(), sd = new T.Vector3(toCam.z, 0, -toCam.x); R.m.body.home.copy(z).addScaledVector(sd, 2.6).addScaledVector(toCam, -1.6).setY(z.y + ((R.t.props.flies ?? 0) >= .5 ? 2.2 : 0)); }
      if (R.m.place) R.m.place.copy(R.m.body.home);   // (task LN1)
      fin?.(); }
  }

  // ── Mira's page (the reused festival letter: its flight in from the rail, its catch and its fold) ──
  let pageState: 'waiting' | 'loose' | 'caught' | 'ground' | 'read' = 'waiting', pageT = 0;
  const letter = festivalLetter(root as unknown as T.Scene);
  const pagePos = new T.Vector3(), pageVel = new T.Vector3(), pageTarget = new T.Vector3();
  let catcher: { t: Thing; m: Member; how: string; k: number; line: string; from?: T.Vector3; at?: number /* (task PL1) */ } | null = null, missSaid = false;
  function loosePage() {
    if (pageState !== 'waiting' || phase !== 'all') return; pageState = 'loose'; pageT = 0; bark(PLAY_LINES['page-loose'], 3.2);
    sfx.paper();
    pageTarget.set(PLAY_PAGE.centre[0], 3.4, PLAY_PAGE.centre[2]);
  }
  /** (task LN1, AV4-P07) what can go and get it is after it from the moment it is made, while the wind still carries the page in from the rail */
  let chaser: { t: Thing; m: Member } | null = null;
  const modeOf = (t: Thing) => (t.props.flies ?? 0) >= .5 ? 'hover' as const : (t.props.floats ?? 0) >= .5 ? 'float' as const : t.kind === 'follows' ? 'follow' as const : 'ground' as const;
  const letGo = () => { const C = chaser; chaser = null; if (C && !C.t.gone && C.m !== catcher?.m && riding?.m !== C.m /* (task PL1) */ && C.m.body.mode === 'owned') { C.m.body.mode = modeOf(C.t); if (C.m.place) C.m.body.home.copy(C.m.place); } };
  const goes = (t: Thing) => { const c = PLAY_PAGE.catches.find(c => meets(t.props, c.when, { ...t.facts })); return c?.how === 'fetch' || c?.how === 'lift'; };
  function checkPage(t: Thing, contact = false) {
    if (pageState === 'loose' && !catcher && !t.gone && !contact && pageT < 3.8 && goes(t) && riding?.t !== t) { letGo(); chaser = { t, m: t.members[0] }; t.members[0].body.mode = 'owned'; return false; }
    if (pageState !== 'loose' || catcher || t.gone || pageT < 3.8 || riding?.t === t) return false;
    // (a thing that flies takes it once it comes within a wingbeat of it, wherever on the thing that is)
    if (contact && !t.members.some(m => { const s = sizeAt(m), p = m.holder.position, y = Math.max(p.y + s.lo, Math.min(p.y + s.hi, pagePos.y)); return Math.hypot(p.x - pagePos.x, y - pagePos.y, p.z - pagePos.z) < m.body.radius + (goes(t) ? PLAY_PAGE.wingbeat : .9); })) return false;
    const extra = { ...t.facts }; let short = false;
    for (const c of PLAY_PAGE.catches) {
      if (!meets(t.props, c.when, extra)) continue;
      const m = t.members.reduce((a, b) => a.holder.position.distanceTo(pagePos) < b.holder.position.distanceTo(pagePos) ? a : b);
      const far = c.how === 'fetch' || c.how === 'lift' ? 14 : (m.body.radius + PLAY_PAGE.reachSlack + (t.facts.big ? 4 : 0));
      if (Math.hypot(m.holder.position.x - pagePos.x, m.holder.position.z - pagePos.z) > far) { short = true; continue; }
      catcher = { t, m, how: c.how, k: 0, line: c.line }; if (c.how === 'fetch' || c.how === 'lift') m.body.mode = 'owned'; openSky(m); holdTongues(CATCH.go + CATCH.hold + CATCH.bring + CATCH.show, pagePos.clone()); /* (task PL1, P10) */ return true;
    }
    // (task LN1) it tries: it hops for the page, falls short, and what it lacks shows over it (wings; or reach, where it could hold the page but stands too far off)
    if (!contact) { flare(topOf(t), short ? PLAY_MISS_MARK.long : PLAY_MISS_MARK.flies); for (const m of t.members) if (m.body.mode === 'ground' && (t.props.weight ?? .5) < .85) m.body.vel.y = 2.6; }
    if (!missSaid && !contact) { missSaid = true; later(1.5, () => bark(PLAY_LINES['page-miss'], 2.8)); }
    return false;
  }
  /** (task PL1, P10) the catch: s it takes to reach the page, hang there with it, bring it, hold it out; how far to his side (m), how high it passes (m over his feet) */
  const CATCH = { go: 1.3, hold: .45, bring: 1.6, show: .7, beside: 1.05, over: 2.9 };   // (task PL1)
  let pageS = 1, pageFlash = 0, pageLook = false, pageAir: { dark: T.Sprite; light: T.Sprite } | null = null;   // (task PL1)
  /** (task PL1) nothing of his that floats hangs over the page while it is caught and brought: it drifts to a clear place, as `tickSight` moves what hangs before the lens */
  function openSky(but: Member) {
    if (!viewed) return; tickView(); const z = o.zip(); view.position.copy(z).add(viewOff); view.updateMatrixWorld(true); view.getWorldDirection(nv);   // (task PL1)
    const l = Math.hypot(nv.x, nv.z) || 1, fx0 = nv.x / l, fz0 = nv.z / l, S: Size = { r: .8, lo: -.7, hi: 1 }, way = [pagePos.clone(), new T.Vector3(z.x - fz0 * 2 + fx0 * 1.2, z.y + 2.4, z.z + fx0 * 2 + fz0 * 1.2), new T.Vector3(z.x - fz0 * 1.05, z.y + 1.4, z.z + fx0 * 1.05)];   // (task PL1)
    const keep = way.map(p => boxIn(view, p.x, p.y, p.z, S)).filter((b): b is Box => !!b); let n = 0;   // (task PL1)
    for (const t of things) { if (t.gone || !airy(t.props)) continue; for (const m of t.members) { if (n >= 4 || m === but || m.body.frozen || (m.body.mode !== 'hover' && m.body.mode !== 'float')) continue; const q = m.holder.position, b = boxIn(view, q.x, q.y, q.z, sizeAt(m));   // (task PL1)
      if (!b || !keep.some(k => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1])) continue; n++;   // (task PL1)
      const A = placeAsk(t); for (const w of t.members) if (w !== m) takeUp(A, w, w.place ?? w.holder.position); settleAt(m, placeInView(A, sizeAt(m), { air: PLAY_ACT_LOOK.overHeads, stir: m.body.mode === 'hover' ? PLAY_ACT_LOOK.circle[1] : .2, wall: 1.5, keep: [...keep, ...gateBox()] })); signs.stays(m.body); movedAt.set(m, clock); } }   // (task PL1)
  }
  /** (task PL1, P10) the page can be found at play distance: never smaller in the picture than a hand held up, the air dark behind it and a warm light on it, larger and brighter as it is caught; and his eyes are on it */
  function dressPage(dt: number) {
    const on = pageState === 'loose' || (pageState === 'caught' && letter.at.y > -40), env = root.getObjectByName('Mira’s festival letter'), up = !!catcher || pageState === 'caught'; pageFlash = Math.max(0, pageFlash - dt * 1.6);   // (task PL1)
    if (pageLook !== (pageState === 'loose' && pageT > .8 && phase === 'all')) { pageLook = !pageLook; if (!pageLook) later(.9, () => (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook?.(null)); }   // (task PL1)
    if (pageLook) (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook?.(letter.at);   // (task PL1)
    if (!on || !env?.visible) { if (pageAir) pageAir.dark.visible = pageAir.light.visible = false; return; }   // (task PL1)
    const cam = o.camera as T.PerspectiveCamera, d = cam.position.distanceTo(letter.at), want = Math.max(1, Math.min(2, (up ? .085 : .07) * 2 * d * Math.tan(cam.fov * Math.PI / 360) / .49)); if (pageState === 'loose') pageS += (want - pageS) * Math.min(1, dt * 4);   // (task PL1)
    const k = pageState === 'caught' ? env.scale.x : 1; env.scale.setScalar(k * pageS * (1 + pageFlash * .25));   // (task PL1)
    if (!pageAir) { const one = (color: string, blending: T.Blending, order: number) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, blending })); s.renderOrder = order; root.add(s); return s; }; pageAir = { dark: one('#2a1840', T.NormalBlending, 1), light: one('#ffd98a', T.AdditiveBlending, 2) }; }   // (task PL1)
    nv.copy(letter.at).sub(cam.position).normalize(); for (const [s, r, a] of [[pageAir.dark, 1.5, up ? .5 : .34], [pageAir.light, 1.15 + pageFlash * 1.6, (up ? .5 : .28) + pageFlash * .5]] as const) { s.visible = true; s.position.copy(letter.at).addScaledVector(nv, .12); s.scale.setScalar(Math.max(.01, r * pageS * k)); s.material.opacity = a * k; }   // (task PL1)
  }
  function tickPage(dt: number) {
    if (pageState === 'loose') {
      pageT += dt;
      letter.tick(dt, o.zip(), o.camera, false);
      if (chaser?.t.gone) chaser = null;
      if (chaser && chaser.t.t > .5) { const hp = chaser.m.holder.position, s = sizeAt(chaser.m); tmp3.copy(letter.at).setY(Math.max(g() + 1.4, letter.at.y - (s.lo + s.hi) / 2 - .5)); nu.copy(o.zip()).sub(letter.at).setY(0).normalize(); tmp3.addScaledVector(nu, s.r + .7); chaser.m.holder.rotation.y = Math.atan2(-(tmp3.z - hp.z), tmp3.x - hp.x); hp.lerp(tmp3, Math.min(1, dt * 2)); }   // (task LN1)
      if (pageT < 3.7) { pagePos.copy(letter.at); return; }
      if (pageT < 4.6) pagePos.lerp(pageTarget, Math.min(1, dt * 2));
      // (task FX1) what he made while the page was still flying in from the rail was asked too early (checkPage says no until 3.8 s)
      // and never again: a bird said the moment it came loose flew about and nobody caught the page. It is asked now, newest first
      if (pageT >= 3.8 && pageT - dt < 3.8 && !catcher) for (const t of [...things].reverse()) if (!t.gone && t.t < pageT && checkPage(t)) break;
      if (pageT >= 3.8 && chaser) letGo();   // (task LN1)
      if (!catcher) {
        // wander above reach, pushed by the gusts
        if (pagePos.distanceTo(pageTarget) < .6) for (let i = 0; i < 14; i++) { pageTarget.set(PLAY_PAGE.centre[0] + (Math.random() - .5) * 2 * PLAY_PAGE.wander[0], PLAY_PAGE.height[0] + Math.random() * (PLAY_PAGE.height[1] - PLAY_PAGE.height[0]), PLAY_PAGE.centre[2] + (Math.random() - .5) * 2 * PLAY_PAGE.wander[1]);
          nv.copy(pageTarget).project(o.camera); if (nv.z < 1 && Math.abs(nv.x) < .75 && nv.y > -.1 && nv.y < .8) break; }   // (task LN1: it wanders where the player can see it)
        pageVel.lerp(pageTarget.clone().sub(pagePos).normalize().multiplyScalar(PLAY_PAGE.speed), Math.min(1, dt * .8));
        if (world.gust > 0) pageVel.addScaledVector(world.gustDir, dt * 2.2);
        pagePos.addScaledVector(pageVel, dt); pagePos.x = Math.max(-7, Math.min(7.5, pagePos.x)); pagePos.z = Math.max(-9, Math.min(8.5, pagePos.z));
        pagePos.y = Math.max(PLAY_PAGE.height[0], Math.min(PLAY_PAGE.height[1] + 1, pagePos.y));
        // something already made may catch it as it drifts by
        if (Math.floor(pageT * 2) !== Math.floor((pageT - dt) * 2)) for (const t of things) if (!t.gone && checkPage(t, true)) break;
      } else {
        // (task PL1, P10: the bird had the page and was away with it before anyone saw) the catch in three beats: it goes and takes it, and hangs there
        // with it; it brings it down across the open sky, the page under it; it holds it out at his side. Then the page is his (caught)
        const C = catcher, K = CATCH, hp = C.m.holder.position, carries = (C.how === 'fetch' || C.how === 'lift') && riding?.m !== C.m; C.k += dt;   // (task PL1: under him it does not leave him for the page)
        if (C.at === undefined) {   // (task PL1)
          if (carries) hp.lerp(pagePos.clone().setY(pagePos.y - C.m.body.height * .5), Math.min(1, dt * 3)); else pagePos.lerp(hp.clone().setY(hp.y + C.m.body.height * .9), Math.min(1, dt * 2.5));   // (task PL1)
          if (C.k >= (carries ? K.go : 1.1)) { C.at = C.k; C.from = hp.clone(); pageFlash = 1; sfx.catch(); sfx.paper(); fx.burst(pagePos.clone(), 34, 2.2, '#ffce76');   // (task PL1)
            if (!carries) C.m.grow = { from: C.m.holder.scale.x, to: C.m.grow?.to ?? C.m.holder.scale.x, t: 0, dur: .5 }; }   // (task PL1: what caught it where it stands gives a start)
        } else { const u = C.k - C.at, z = o.zip(); o.camera.getWorldDirection(nv);   // (task PL1)
          if (carries) { const l = Math.hypot(nv.x, nv.z) || 1, fx0 = nv.x / l, fz0 = nv.z / l, drop = .26 * pageS, A = C.from!, k = Math.max(0, Math.min(1, (u - K.hold) / K.bring)), q = k * k * (3 - 2 * k);   // (task PL1)
            const end = tmp3.set(z.x - fz0 * K.beside, z.y + 1.3 + drop, z.z + fx0 * K.beside), mx = z.x - fz0 * 2 + fx0 * 1.2, mz = z.z + fx0 * 2 + fz0 * 1.2, my = z.y + K.over + drop, w0 = (1 - q) * (1 - q), w1 = 2 * q * (1 - q), w2 = q * q, ox = hp.x, oz = hp.z;   // (task PL1: by way of the open side of the picture)
            const to = nu.set(A.x * w0 + mx * w1 + end.x * w2, A.y * w0 + my * w1 + end.y * w2 + Math.sin(u * 7) * .05, A.z * w0 + mz * w1 + end.z * w2); hp.lerp(to, Math.min(1, dt * 12)); if (Math.hypot(hp.x - ox, hp.z - oz) > .004) C.m.holder.rotation.y = Math.atan2(-(hp.z - oz), hp.x - ox);   // (task PL1)
            pagePos.lerp(nu.copy(hp).setY(hp.y - drop), Math.min(1, dt * 14));   // (task PL1: it hangs under it)
            if (k > 0 && k < 1 && Math.floor(u * 14) !== Math.floor((u - dt) * 14)) fx.burst(pagePos.clone(), 2, .4, '#ffce76'); if (u > K.hold + K.bring + K.show) caught();   // (task PL1)
          } else { pagePos.lerp(nu.copy(hp).setY(hp.y + C.m.body.height * .9), Math.min(1, dt * 6)); if (u > K.hold + K.show) caught(); }   // (task PL1)
        }
      }
      letter.at.copy(pagePos);
    } else if (pageState === 'caught') { letter.tick(dt, o.zip(), o.camera, false); }
  }
  function caught() {
    const C = catcher!; pageState = 'caught'; catcher = null;
    if (C.m.body.mode === 'owned' && riding?.m !== C.m /* (task PL1, CR3a-08: while he rode another thing the catcher was left hanging in the air for good) */) { C.m.body.mode = modeOf(C.t);   // (task PL1)
      C.m.body.home.copy(C.m.place ?? C.m.holder.position); }
    letter.catchBy(({ fetch: 'kite', snag: 'canopy', stick: 'bloom', hold: 'chase', lift: 'lift', block: 'chase', sing: 'music' } as Record<string, any>)[C.how] ?? 'chase');
    later(.7, () => bark(C.line, 3)); /* (task PL1: once the page is his, not over it) */ fx.burst(pagePos.clone(), 24, 1.4, '#ffce76');
    api.onPageCaught?.(C.how, C.t.word);
  }

  // ── part 2: the loss (the Warden's scene calls this) ──
  const frozen: { obj: T.Object3D; c: LetterCreature | null; half?: boolean /* (task SB3) a line half said */ }[] = [];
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
    phase = 'lost'; lostAt = clock; sayGen++; o.guide.quiet('Zip');
    // what is being made right now stops half-formed and goes white: the line itself if it is open, else the newest thing
    const z = o.zip(), y = o.zipYaw();
    if (o.line.isOpen && o.line.text.trim()) {
      const c = letterCreature({ word: o.line.text.trim().slice(0, 14), plan: 'wings', colour: '#ffffff', seed: 3 });
      // (task GL1, Astra's AV3 "a c": at full size 1.5 m beside him it filled the lens in the scene's reverse shots) in a directed
      // scene the half-made line goes white where, and at the size, the rest of what he made was settled: small, out to his side
      if (settled) { const to = settleSpot(settledN); c.root.position.set(to.x, g() + .12, to.z); c.root.scale.setScalar(.32); settledN++; }
      else c.root.position.set(z.x - Math.sin(y) * 1.6, z.y + .6, z.z - Math.cos(y) * 1.6);
      root.add(c.root); c.tick(.3, o.camera, 0); c.whiten(1); c.freeze(true); frozen.push({ obj: c.root, c, half: true /* (task SB3) */ });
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
  // (task PL4, Astra's AV1: the player's cloud and star stood in front of the Warden's mask) for a directed scene, what he has
  // made comes down, small, and goes aside behind him, out of the court's sight lines; rides stop
  let settled = false, settledN = 0;
  const settleAway = new T.Vector3();
  const settling: { m: Member; from: T.Vector3; to: T.Vector3; u: number; s0: number; s1: number }[] = [];
  /** the k-th settled place: well out to his sides, a little behind (the low shots look up past him from behind: behind him is in front of the lens) */
  function settleSpot(k: number) {
    const z = o.zip(), back = new T.Vector3(z.x - settleAway.x, 0, z.z - settleAway.z).normalize(), side = new T.Vector3(back.z, 0, -back.x), sd = k % 2 ? 1 : -1, row = Math.floor(k / 2);
    let to = new T.Vector3(z.x + back.x * (.6 + row * .8) + side.x * sd * (5.2 + row * .9), g(), z.z + back.z * (.6 + row * .8) + side.z * sd * (5.2 + row * .9));
    for (let r = 5.2; r > 2 && !o.walkable(to.x, to.z); r -= .6) to = new T.Vector3(z.x + back.x * .6 + side.x * sd * r, g(), z.z + back.z * .6 + side.z * sd * r);
    return to;
  }
  function settle(away: T.Vector3) {
    settled = true; settleAway.copy(away); if (riding) { o.ride(null); riding = null; }
    for (const t of things) { if (t.gone) continue;
      for (const m of t.members) { const to = settleSpot(settledN++);
        m.body.mode = 'owned'; m.grow = null;
        settling.push({ m, from: m.holder.position.clone(), to, u: 0, s0: m.holder.scale.x, s1: Math.min(m.holder.scale.x, .32) }); } }
  }
  // (task PL4) Mira's pages along the way (PLAY_PAGES): a sheet lies where the way goes on; near it, it lifts and goes ahead
  const wayPages = PLAY_PAGES.map((P, i) => ({ P, i, m: null as T.Group | null, state: 'hidden' as 'hidden' | 'shown' | 'gone', t: 0, from: new T.Vector3(), dir: new T.Vector3() }));
  const pageDone = (a: string) => a === 'read' ? pageState === 'read' : a === 'gap' ? inwardPlace.active : a === 'pool' ? inwardPlace.solved : a === 'seal' ? seal.state === 'won' : !!problems.find(x => x.p.id === a)?.solved;
  function tickWayPages(dt: number) {
    if (phase !== 'words') return;
    const z = o.zip();
    for (const W of wayPages) {
      if (W.state === 'hidden' && pageDone(W.P.after)) { W.state = 'shown'; W.m = pageMesh(); W.m.scale.setScalar(.8); W.m.position.set(W.P.at[0], g(), W.P.at[1]); W.m.rotation.y = W.i * 1.9; root.add(W.m); W.t = 0; }
      if (!W.m) continue; W.t += dt;
      const sheet = W.m.children[0] as T.Mesh, halo = W.m.children[1] as T.Sprite;
      if (W.state === 'shown') {
        // it stirs in the wind now and then, and its corner lifts
        sheet.rotation.x = -Math.PI / 2 + .12 + Math.max(0, Math.sin(W.t * 1.7 + W.i)) * .25; sheet.position.y = .04 + Math.max(0, Math.sin(W.t * 1.7 + W.i)) * .05;
        (halo.material as T.SpriteMaterial).opacity = .4 + Math.sin(W.t * 2.4) * .15;
        if (Math.hypot(z.x - W.P.at[0], z.z - W.P.at[1]) < 1.4) { W.state = 'gone'; W.t = 0; W.from.copy(W.m.position);
          const nx = wayPages.find(x => x.i > W.i); W.dir.set((nx?.P.at[0] ?? W.P.at[0]) - W.P.at[0], 0, (nx?.P.at[1] ?? W.P.at[1] - 4) - W.P.at[1]).normalize(); sfx.whoosh(); }
      } else if (W.state === 'gone') {
        const k = Math.min(1, W.t / 2.2); W.m.position.copy(W.from).addScaledVector(W.dir, k * 4.5).setY(g() + Math.sin(k * Math.PI) * 1.6 + k * .6);
        sheet.rotation.x = -Math.PI / 2 + .12 + Math.sin(W.t * 7) * .8; sheet.rotation.z = .4 + W.t * 2.2; (halo.material as T.SpriteMaterial).opacity = .5 * (1 - k);
        (sheet.material as T.MeshBasicMaterial).transparent = true; (sheet.material as T.MeshBasicMaterial).opacity = 1 - Math.max(0, k - .6) / .4;
        if (k >= 1) { W.m.removeFromParent(); W.m = null; }
      }
    }
  }
  function tickSettle(dt: number) { for (const S of [...settling]) { S.u += dt; const e = Math.min(1, S.u / 1.4); S.m.holder.position.lerpVectors(S.from, S.to, e * e * (3 - 2 * e)); S.m.holder.scale.setScalar(S.s0 + (S.s1 - S.s0) * e); if (e >= 1) settling.splice(settling.indexOf(S), 1); } }
  function whitenObj(obj: T.Object3D) { obj.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; const ms = (Array.isArray(me.material) ? me.material : [me.material]).map(m => { const c = (m as T.MeshBasicMaterial).clone(); if (c.color) c.color.set('#c9ccd2'); if ((c as any).emissive) (c as any).emissive.set('#000000'); if ((c as any).emissiveIntensity !== undefined) (c as any).emissiveIntensity = 0; (c as any).toneMapped = true; (c as any).vertexColors = false; /* (task LN1) */ /* (task PL4: matte, no glow) */ return c; }); me.material = Array.isArray(me.material) ? ms : ms[0]; }); }

  // ── part 3: words, met one by one ──
  const met = new Set<string>(), borrowed = new Map<string, number>(), metCount = new Map<string, number>();
  const engine = createNgram(2);
  const canUse = (w: string) => met.has(w) || borrowed.has(w);
  // ── (task PF3) the way after the gap: the quiet place by the water (the first look inward) and the seal ──
  const inwardPlace = buildInward({ root, camera: o.camera, host: o.host, guide: o.guide, zip: o.zip, ground: g, engine, met, metCount,
    fly: (w, from, c) => flyWord(w, from, c), burst: (at, n, sz, c) => fx.burst(at, n, sz, c), bark: (s, secs) => bark(s, secs ?? 3),
    onGhosts: () => { ghostsOn = true; },
    // (task PL4) the things by the water are made the way the play makes things
    makers: {
      thing: w => { const r = readFree(o.spec, w, { known: allKnown }); if (!r.thing) return null; return o.buildThing({ ...r, count: 1 } as FreeRead).body; },
      creature: (w, seed) => creatureFor(w, kinds.kindOf?.(w)?.kind ?? 'animal', null, seed).root,
      person: seed => ((window as unknown as { __vlPerson?: (s: number) => MadePerson | null }).__vlPerson?.(seed) ?? null),
    } });
  const seal = buildSeal({ root, camera: o.camera, guide: o.guide, zip: o.zip, ground: g, engine, met, inward: inwardPlace,
    bark: (s, secs) => bark(s, secs ?? 3), burst: (at, n, sz, c) => fx.burst(at, n, sz, c),
    setBack: to => { o.ride(to, 0); later(.1, () => o.ride(null)); },
    onWon: () => { inwardPlace.openBeyond(); api.onSealOpen?.(); } });   // (task PL4: the Gate asks what he is after; the run takes him there)
  seal.ready = () => ghostsOn;
  function crossed() { inwardPlace.enable(); bounds[2] = -66; }
  const ribbon: { word: string; kind: 'met' | 'heard' | 'said' }[] = [];
  const RIBBON_LEN = () => phase === 'all' ? PLAY_LIMITS.ribbon : 9;
  function pushRibbon(words: string[]) {
    if (phase === 'all') { for (const w of words) ribbon.push({ word: w, kind: 'said' }); while (ribbon.length > RIBBON_LEN()) ribbon.shift(); }
  }
  /** a heard word's bead: it lasts while it is on the ribbon; each word he says moves the ribbon on */
  // (task PF3: a heard word lasts while its bead is on the ribbon; every word he says moves the ribbon on by one place)
  function spendAll(n: number) {
    for (const [w, k] of [...borrowed]) { if (met.has(w)) { borrowed.delete(w); continue; } const left = k - n; if (left <= 0) { borrowed.delete(w); lostWord = { w, from: clock + 1.2, gen: sayGen }; } else borrowed.set(w, left); }
  }
  const BORROW_LIFE = 4;
  /** (task LN1, GI1-D3: it took the place of the line that answers the dark's opening) the word that ran out is told when nothing else is being said, or not at all */
  let lostWord: { w: string; from: number; gen: number } | null = null, solvedAt = -99;
  function tickLostWord() { const L = lostWord; if (!L || clock < L.from) return; if (L.gen !== sayGen || clock > L.from + 9) { lostWord = null; return; }
    if (clock < solvedAt + 5 || clock < hisLine + .6 || o.guide.barking) return; lostWord = null; bark(fill(PLAY_LINES['borrow-gone'], { w: L.w }), 2.4); }
  function meet(w: string, from: T.Vector3) {
    metCount.set(w, (metCount.get(w) ?? 0) + 1);
    if (met.has(w)) return; met.add(w); borrowed.delete(w);
    const slow = w === PLAY_PAGE.pageWord && pageState === 'read';
    flyWord(w, from, '#ffd36b', slow); const nth = met.size; later(slow ? 2.4 : .9, () => { sfx.chime(); bark(fill(w === PLAY_PAGE.pageWord && nth === 1 ? PLAY_LINES['page-read'] : nth <= 2 ? PLAY_LINES.met : '', { w }), 2.8); });   // (task GI1: "Mine now." once; after that the word flying to him and its chime say it)
    if (phase === 'lost') phase = 'words';
  }
  function hear(words: string[], line: string, from: T.Vector3) {
    engine.read(line);
    for (const w of words) if (!met.has(w)) { borrowed.set(w, BORROW_LIFE); flyWord(w, from, '#d79bff'); } else metCount.set(w, (metCount.get(w) ?? 0) + 1);
    later(3.4, () => bark(fill(PLAY_LINES.heard, { w: words.find(w => !met.has(w)) ?? words[0] }), 2.6));
  }
  const flying: { m: T.Mesh; from: T.Vector3; t: number; slow?: boolean; aside: number /* (task SB3) */ }[] = [], tmp3 = new T.Vector3();
  // (round 2, AV1 #4: the word got back from the page) `slow`: it rises off the page large on a dark backing, hangs a moment
  // where it can be read, then goes into him
  function flyWord(w: string, from: T.Vector3, col: string, slow = false) { const gl = inked(glyph(w, { height: slow ? .46 : .3, color: col, intensity: slow ? 1.7 : 2, backing: false })); gl.position.copy(from); root.add(gl); flying.push({ m: gl, from: from.clone(), t: 0, slow, aside: nv.copy(from).project(o.camera).x > 0 ? -1 : 1 }); }   // (task SB3, ZN1-D3: a word of light, not a card of dark glass; `aside`: the side of the picture with more room)

  // the places words are met: signs (a painted board), touchables (the thing itself), voices (a person)
  const sources: { s: PlaySource; done: boolean; obj: T.Object3D | null; at: T.Vector3; word: T.Mesh | null; anim: ((t: number) => void) | null }[] = [];
  // (task PF3: a word to be read is a glyph of light on the thing it belongs to, drifting off it now and then; never a
  // signboard. The thing is built here from light and a few shapes: a ribbon, a bloom, a bird, petals, a seed, a bud.)
  const glowSprite = (c: string, size: number, op = .7) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: op })); sp.scale.setScalar(size); return sp; };
  const litMat = (c: string, k = 1.35) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), toneMapped: false });
  function carrier(look: string, y: number): { obj: T.Group; anim: (t: number) => void } {
    const gr = new T.Group(); gr.name = 'word-carrier-' + look; let anim = (_t: number) => {};
    const stem = (h: number, lean = .08) => { const m = new T.Mesh(new T.CylinderGeometry(.018, .028, h, 6), new T.MeshLambertMaterial({ color: '#5c8f63' })); m.position.y = h / 2; m.rotation.z = lean; gr.add(m); return m; };
    if (look === 'bud' || look === 'bloom') {
      const h = look === 'bud' ? 1.15 : .95, st = stem(h), top = new T.Group(); top.position.set(-Math.sin(.08) * h, h, 0); gr.add(top);
      if (look === 'bud') { const bud = new T.Mesh(new T.SphereGeometry(.1, 14, 10), litMat('#fff1a8', 1.6)); bud.scale.y = 1.35; top.add(bud, glowSprite('#ffe9a0', .9, .8));
        const leaf = new T.Mesh(new T.SphereGeometry(.07, 8, 6), new T.MeshLambertMaterial({ color: '#6fae6a' })); leaf.scale.set(1.8, .3, .8); leaf.position.set(.07, -.1, 0); top.add(leaf); }
      else { for (let i = 0; i < 6; i++) { const pe = new T.Mesh(new T.SphereGeometry(.09, 10, 8), litMat(i % 2 ? '#ffd6f0' : '#ffe39a', 1.3)); pe.scale.set(1.6, .35, .8); const a = i / 6 * Math.PI * 2; pe.position.set(Math.cos(a) * .11, 0, Math.sin(a) * .11); pe.rotation.y = -a; top.add(pe); }
        top.add(new T.Mesh(new T.SphereGeometry(.05, 10, 8), litMat('#fff6c8', 1.8)), glowSprite('#fff0c0', 1.4, .85)); }
      anim = t => { st.rotation.z = .08 + Math.sin(t * 1.3) * .05; top.position.x = -Math.sin(st.rotation.z) * h; top.position.y = Math.cos(st.rotation.z) * h; };
    } else if (look === 'ribbon') {
      // (task WL1, SM1-D1) a long streamer of silk tied to a reed: narrow at its knot, full along its middle, forked at its end, turning as it
      // ripples and shaded by its folds (it was a flat bar of unlit pink, and lay across the court like a stripe on the picture)
      const L = 2.3, N = 40, geo = new T.PlaneGeometry(L, 1, N, 2), pos = geo.attributes.position as T.BufferAttribute, tint = new Float32Array(pos.count * 3), c0 = new T.Color('#d8466a'), c1 = new T.Color('#ffab84'), hem = new T.Color('#fff0d4'), cc = new T.Color();
      const base = (pos.array as Float32Array).slice(), wide = (k: number) => .02 + .095 * Math.pow(Math.sin(Math.min(1, k * 1.25) * Math.PI / 2), 1.4) * (1 - .25 * k);
      for (let i = 0; i < pos.count; i++) { cc.copy(c0).lerp(c1, Math.min(1, .25 + .9 * (base[i * 3] + L / 2) / L)); if (base[i * 3 + 1]) cc.lerp(hem, .7); cc.toArray(tint, i * 3); } geo.setAttribute('color', new T.BufferAttribute(tint, 3));
      const rib = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#9a3444', emissiveIntensity: .35 })); rib.position.set(0, y - .5, 0); rib.castShadow = true; gr.userData.furl = 0;
      const reed = new T.Mesh(new T.CylinderGeometry(.014, .026, y - .2, 6), new T.MeshLambertMaterial({ color: '#8a5a3c' })); reed.position.set(-L / 2, (y - .2) / 2, 0);
      const knot = glowSprite('#ffc9a8', .34, .7); knot.position.set(-L / 2, y - .5, 0); gr.add(rib, reed, knot);
      anim = t => { const F = gr.userData.furl as number, len = .62 * (1 - F * .82); for (let i = 0; i < pos.count; i++) { const x = base[i * 3], k = (x + L / 2) / L, v = base[i * 3 + 1] * 2, turn = (Math.sin(t * 1.1 - x * 2.7) * .75 + .35) * Math.min(1, k * 3), w = v * wide(k), end = k > .999 ? (1 - Math.abs(v)) * .16 : 0;
        pos.setXYZ(i, -L / 2 + (x - end + L / 2) * len, w * Math.cos(turn) - k * k * .62 * (1 - F) - k * F * .75 + Math.sin(t * 2 - x * 2.6) * .1 * k * len, w * Math.sin(turn) + Math.sin(t * 1.5 - x * 2) * .2 * k); } pos.needsUpdate = true; geo.computeVertexNormals(); };
      anim(0);
    } else if (look === 'bird') {
      const r = readFree(o.spec, 'bird', { known: allKnown }); if (r.thing) { const b = o.buildThing({ ...r, count: 1 } as FreeRead); b.body.scale.setScalar(.8); gr.add(b.body); anim = t => { b.body.rotation.y = Math.sin(t * .7) * .5; b.body.position.y = Math.abs(Math.sin(t * 2.1)) * .03; }; }
    } else if (look === 'petals') {
      const ps: T.Sprite[] = []; for (let i = 0; i < 16; i++) { const sp = glowSprite(i % 3 ? '#ffb7dd' : '#ffe2a0', .18, .95); gr.add(sp); ps.push(sp); }
      anim = t => ps.forEach((sp, i) => { const a = t * (.6 + (i % 4) * .12) + i * 1.7, r = .35 + (i % 5) * .12; sp.position.set(Math.cos(a) * r, y - .1 + Math.sin(t * 1.3 + i) * .35, Math.sin(a) * r); });
    } else if (look === 'seed') {
      stem(y - .05, .02); const seed = new T.Mesh(new T.SphereGeometry(.035, 10, 8), litMat('#d8ffb0', 1.8)); seed.position.y = y - .02; const sg = glowSprite('#d8ffb0', .35, .9); sg.position.set(0, y - .02, 0); gr.add(seed, sg);
    }
    return { obj: gr, anim };
  }
  function setupSources() {
    for (const s of PLAY_SOURCES) {
      const at = new T.Vector3(s.at[0], g(), s.at[1]); let obj: T.Object3D | null = null, word: T.Mesh | null = null, anim: ((t: number) => void) | null = null;
      if (s.kind === 'sign') {
        const c = carrier(s.look ?? 'seed', s.y ?? 1.4); obj = c.obj; anim = c.anim; obj.position.copy(at); obj.rotation.y = s.yaw ?? 0; root.add(obj);
        word = glyph(s.words[0], { height: s.look === 'seed' ? .22 : .3, color: '#ffe9b0', intensity: 2.6, backing: false }); inked(word); /* (task GI1) */ word.position.set(at.x, g() + (s.y ?? 1.4) + .25, at.z); root.add(word);
      }
      else if (s.kind === 'touch') {
        if (s.look) { const c = carrier(s.look, 1); obj = c.obj; anim = c.anim; obj.position.copy(at); root.add(obj); }
        else { const r = readFree(o.spec, s.words[0], { known: allKnown }); if (r.thing) { const b = o.buildThing({ ...r, count: 1 } as FreeRead); obj = new T.Group(); obj.add(b.body); obj.position.copy(at); root.add(obj); } }
      }
      else { o.guide.anchor(s.who!, () => (personNear(at) ?? at).clone().setY(g() + 1.9)); }
      sources.push({ s, done: false, obj, at, word, anim });
    }
  }
  // the words on things breathe, and now and then a copy drifts off the thing and fades (that is how a word is read here)
  const drifts: { m: T.Mesh; t: number; from: T.Vector3 }[] = [];
  function tickWordsOn(dt: number) {
    signs.tick(dt);   // (task GI1)
    for (const S of sources) {
      S.anim?.(clock);
      if (!S.word) continue;
      const base = g() + (S.s.y ?? 1.4) + .25; const up = signs.wake(S, o.zip(), dt); /* (task GI1) */ S.word.position.y = base + QUIET.word.over - (1 - up) * QUIET.word.sunk + Math.sin(clock * 1.6 + S.at.x) * .05; S.word.quaternion.copy(o.camera.quaternion);
      setHolo(S.word.material as T.Material, { intensity: QUIET.word.light, opacity: signs.byLens(S.word, o.camera.position) * up * (.88 + Math.sin(clock * 2.2 + S.at.z) * .1) });   // (task GI1: it comes up out of the thing as he nears, and is gone from it once it is his; no second copy drifts off it)
    }
    for (const d of [...drifts]) { d.t += dt; d.m.position.set(d.from.x + Math.sin(d.t * 1.5) * .1, d.from.y + d.t * .35, d.from.z); d.m.quaternion.copy(o.camera.quaternion); d.m.scale.setScalar(1 + d.t * .25);
      setHolo(d.m.material as T.Material, { opacity: Math.max(0, .7 - d.t * .35) }); if (d.t > 2) { d.m.removeFromParent(); d.m.geometry.dispose(); (d.m.material as T.Material).dispose(); drifts.splice(drifts.indexOf(d), 1); } }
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
      else { engine.read(S.s.words.join(' ')); for (const w of S.s.words) meet(w, from); if (S.s.kind === 'touch' && S.obj) { /* (task GI1) the word leaves it: no sparks */ S.obj.scale.multiplyScalar(.92); } }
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
    // (task TS1, AV4 B05: "a large flat aubergine wall behind the bells") the dark was a painted box: its front face was a flat panel in
    // the arch. It is looked into now: smoke with a ragged front, thin at the top, darker the further in the eye goes (ten steps)
    darkMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, uniforms: { uT: { value: 0 }, uClear: { value: 0 }, uH: { value: new T.Vector3(w / 2, h / 2, d / 2) } },
      vertexShader: 'varying vec3 vP; varying vec3 vE; void main(){ vP = position; vE = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float uT, uClear; uniform vec3 uH; varying vec3 vP; varying vec3 vE;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
        float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); vec2 e = vec2(0.,1.);
          return mix(mix(mix(h(i),h(i+e.yxx),f.x),mix(h(i+e.xyx),h(i+e.yyx),f.x),f.y),mix(mix(h(i+e.xxy),h(i+e.yxy),f.x),mix(h(i+e.xyy),h(i+e.yyy),f.x),f.y),f.z); }
        void main(){ bool within = all(lessThan(abs(vE), uH)); vec3 v = normalize(vP - vE), s0 = within ? vE : vP, t2 = (sign(v) * uH - s0) / v; float far = max(0., min(t2.x, min(t2.y, t2.z))), st = far / 10., seen = 1., lit = 0.;
          for (int i = 0; i < 10; i++) { vec3 p = s0 + v * st * (float(i) + .5), q = p * vec3(1.1, .9, 1.1) + vec3(uT * .12, -uT * .16, uT * .1); float s = n(q) * .65 + n(q * 2.3 + 5.) * .35;
            float dens = smoothstep(.2, 2.6, uH.z - p.z + (s - .5) * 2.2) * smoothstep(0., 1.5, uH.y - p.y + (s - .5) * 1.1) * smoothstep(.0, .35, uH.x - abs(p.x)) * smoothstep(.18, .8, s) * 5.;
            float k = 1. - exp(-dens * st); lit += seen * k * s * exp(-(uH.z - p.z) * 1.1); seen *= 1. - k; }
          float a = (1. - seen) * (1. - uClear);
          gl_FragColor = vec4(mix(vec3(.010,.007,.022), vec3(.115,.075,.17), clamp(lit * 1.3, 0., 1.)), a); }` });
    darkMat.userData.smoke = 1; const m = new T.Mesh(new T.BoxGeometry(w, h, d), darkMat); m.position.set((x0 + x1) / 2, g() + h / 2, (z0 + z1) / 2); m.renderOrder = 7; root.add(m); return m;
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
  /** (task PL1, CR3a-01, 02) the gap is behind the door: until the door is open nothing is asked there, neither letters nor things */
  const reached = (P: typeof problems[number]) => P.p.id !== 'gap' || !!problems.find(x => x.p.id === 'door')?.solved;   // (task PL1)
  /** (task PL1, CR3a-10) what a thing does at a place, a step of the game's own clock at a time (they ran at the screen's rate, and through a pause); `step` says when it is over */
  const moves: { t: Thing; m: Member; k: number; step: (k: number) => boolean }[] = [];   // (task PL1)
  function tickMoves(dt: number) { for (const V of [...moves]) { V.k += dt; if (V.t.gone || V.m.body.frozen || riding?.m === V.m || V.step(V.k)) moves.splice(moves.indexOf(V), 1); } }   // (task PL1)
  /** (task PL1) what he has just made, said or changed is asked: a right answer opens the place, a wrong one is seen to try */
  function checkProblems(t: Thing) {
    if (shutIn()) return;   // (task TS1, AV4 B09: the dark was solved through the closed shell) nothing beyond the shell hears him yet
    for (const P of problems) {
      if (P.solved || t.gone || !reached(P) /* (task PL1) */) continue;
      const near = t.members.some(m => Math.hypot(m.holder.position.x - P.p.at[0], m.holder.position.z - P.p.at[2]) < P.p.reach + m.body.radius) || o.zip().distanceTo(new T.Vector3(P.p.at[0], o.zip().y, P.p.at[2])) < P.p.reach;
      if (!near) continue;
      const ans = P.p.answers.find(a => meets(t.props, a.when, t.facts));
      if (ans) { solve(P, ans.how, t, ans.line); return; }
      const no = P.p.refuse?.find(a => meets(t.props, a.when, t.facts)); if (no) { later(1.2, () => bark(no.line, 3)); if (P.p.id === 'door' && door) { sfx.thud(); doorShake = .6; } }
      // a failure shows its reason: the answer it came nearest to, and the first thing it lacked, flare on it
      const why = no ? Object.keys(no.when)[0] : missing(t, P.p.answers);
      if (why) { if (!no) { for (const m of t.members) signs.tries(m.body, P.p.at[0], P.p.at[2]); if (P.p.id === 'door') later(.35, () => { sfx.knock(.7); doorShake = Math.max(doorShake, .3); }); }   // (task GI1) it is seen to try
        if (P.p.id === 'gap' && (t.props.spans ?? 0) >= .3) sag(t); later(.5, () => flare(topOf(t), PLAY_MISS_MARK[why] ?? 'none')); }
    }
  }
  let doorShake = 0, doorOpen = 0, solvedCount = 0;
  // ── (task TS1) a made bell's strike. Out in the open it strikes as it did. While he is shut in the bells take turns, PIECE_TRAP.strike
  // seconds apart and never over a voice (AV4 B08: "like an alarm"), and each ring goes out to the shell. ──
  let struckAt = -99; const struck = new Set<Thing>();
  const mayStrike = (first: boolean) => !(o.guide.barking || o.guide.speakingAt().length) && clock - struckAt > (first ? 1.5 : PIECE_TRAP.strike);
  function strikeShut(at: T.Vector3, f: number, first: boolean) { if (!mayStrike(first)) return false; struckAt = clock; sfx.bellAt(f, .45); trap.hear(at); return true; }
  /** (task LN1, TS3-D6) a bell left standing in the shell does not strike at the places outside by itself: he has to act on it, or make another there.
   *  (task PL1, CR3a-06, the supervisor's decision) a light is another matter: it shines whether he does anything or not, so one still standing by
   *  the dark is a right answer when he comes up to the dark (`shining`, asked in tickProblems) */
  const leftIn = new WeakSet<Thing>();
  function shining(P: typeof problems[number]): boolean {   // (task PL1)
    for (const t of things) { if (t.gone || !t.members.some(m => Math.hypot(m.holder.position.x - P.p.at[0], m.holder.position.z - P.p.at[2]) < P.p.reach + m.body.radius)) continue;   // (task PL1)
      const ans = P.p.answers.find(a => (a.when.lights !== undefined || a.when.burns !== undefined) && meets(t.props, a.when, t.facts)); if (ans) { solve(P, ans.how, t, ans.line); return true; } }   // (task PL1)
    return false;   // (task PL1)
  }
  function strikeOpen(t: Thing) {
    if (phase !== 'words' || heldShut || leftIn.has(t)) return;
    for (const P of problems) { if (P.solved || !reached(P) /* (task PL1) */ || !t.members.some(m => Math.hypot(m.holder.position.x - P.p.at[0], m.holder.position.z - P.p.at[2]) < P.p.reach + m.body.radius)) continue;
      const ans = P.p.answers.find(a => a.when.rings !== undefined && meets(t.props, a.when, t.facts)); if (ans) solve(P, ans.how, t, ans.line); return; }
  }
  function missing(t: Thing, answers: { when: Record<string, number> }[]) {
    let best: string | null = null, bestHit = -1;
    for (const a of answers) { const ks = Object.keys(a.when), have = (k: string) => ((t.props as any)[k] ?? t.facts[k] ?? 0) >= a.when[k];
      const hit = ks.filter(have).length / ks.length, lack = ks.find(k => !have(k)); if (lack && hit > bestHit) { bestHit = hit; best = lack; } }
    return best;
  }
  // a span too short for the gap: it reaches out over the drop and sags, then falls back
  function sag(t: Thing) { const m = t.members[0]; if (moves.some(V => V.m === m)) return; m.body.mode = 'owned'; const from = m.holder.position.clone(), to = new T.Vector3(2.5, g() - .4, -12.6);   // (task PL1)
    moves.push({ t, m, k: 0, step: k => { const e = Math.min(1, k / .8);   // (task PL1)
      m.holder.position.lerpVectors(from, to, e); m.holder.rotation.z = -Math.max(0, k - .8) * .5; if (k < 2.2) return false; m.holder.rotation.z = 0; m.holder.position.copy(from); m.body.mode = modeOf(t); return true; } }); sfx.thud(); }   // (task PL1)
  function solve(P: typeof problems[number], how: string, t: Thing, line: string) {
    P.solved = true; P.how = how; solvedCount++; solvedAt = clock; /* (task LN1) */ signs.worked(); holdTongues(6, new T.Vector3(P.p.at[0], g() + 1.8, P.p.at[2])); /* (task GI1) */ later(.8, () => bark(line, 3));
    if (how === 'latch' || how === 'slip') later(1.15, () => sfx.latch());
    else if (P.p.id === 'dark') later(.31, () => sfx.lift());
    else later(.42, () => sfx.cadence());
    if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; }
    if (P.p.id === 'door' && (how === 'latch' || how === 'slip')) {
      // it goes over (or under) and the latch lifts from the far side
      const m = t.members[0]; m.body.mode = 'owned'; const from = m.holder.position.clone(), to = new T.Vector3(P.p.at[0], g() + (how === 'latch' ? 2.9 : .1), P.p.at[2] - 1.2);
      moves.push({ t, m, k: 0, step: k => { m.holder.position.lerpVectors(from, to, Math.min(1, k / 1.2)); if (k < 1.2) return false; m.body.mode = (t.props.flies ?? 0) >= .5 ? 'hover' : 'ground'; m.body.home.copy(to); return true; } });   // (task PL1)
    }
    if (P.p.id === 'gap') crossGap(t, how);
  }
  function ensureLanding() {
    if (landing) return; const far = new T.Vector3(...PLAY_GAP_FAR); far.y = g();
    landing = new T.Group(); landing.visible = false;   // (task PL4: the far side is the city's own small isle, in view from the court)
    const top = new T.Mesh(new T.CylinderGeometry(2.4, 1.2, .9, 24), new T.MeshLambertMaterial({ color: '#d8b48c' })); top.position.y = -.45; landing.add(top);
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
    later(1.2, () => startRide(t, k => { const p = from.clone().lerp(far, k * k * (3 - 2 * k)); p.y = g() + (how === 'span' ? 0 : Math.sin(k * Math.PI) * 2.2); return p; }, 3.4, () => { crossed(); api.onCrossed?.(); }));
  }
  function tickProblems(dt: number) {
    if (darkMat) { darkMat.uniforms.uT.value = clock;
      { const H = darkMat.uniforms.uH.value as T.Vector3, m = problems.find(x => x.p.id === 'dark')?.vis, e = o.camera.position, within = !!m && Math.abs(e.x - m.position.x) < H.x && Math.abs(e.y - m.position.y) < H.y && Math.abs(e.z - m.position.z) < H.z;
        darkMat.side = within ? T.BackSide : T.FrontSide; darkMat.depthTest = !within; }   /* (task TS1) the lens in the dark: it was gone, the front faces being behind it */
      const P = problems.find(x => x.p.id === 'dark'); if (P?.solved) darkMat.uniforms.uClear.value = Math.min(1, darkMat.uniforms.uClear.value + dt * .5); }
    if (door) { const P = problems.find(x => x.p.id === 'door'); if (P?.solved) doorOpen = Math.min(1, doorOpen + dt * .7); doorShake = Math.max(0, doorShake - dt);
      const leaf = door.userData.leaf as T.Group; leaf.rotation.y = doorOpen * 1.7 + Math.sin(clock * 50) * doorShake * .03; }
    if (phase !== 'words' || shutIn()) return;   // (TS1: the way's own lines wait until he can reach it)
    const z = o.zip();
    for (const P of problems) {
      if (P.solved) continue;
      const d = Math.hypot(z.x - P.p.at[0], z.z - P.p.at[2]), here = d < (P.p.id === 'gap' ? 1.6 : 2.2) && reached(P);   // (task PL1)
      if (here && !heldShut && shining(P)) continue;   // (task PL1, CR3a-06)
      if (signs.comes(P.p.id, here, d)) { if (P.stopSaid < 0) bark(PLAY_LINES[P.p.stop], 2.6); P.stopSaid = clock; if (P.p.id === 'door') { sfx.knock(.6); doorShake = .3; } }   // (task GI1: his line about it once; the door answers his hand each time he comes back to it)
    }
  }

  // ── his ribbon fans out when his chest ring is tapped (20 Dec steer; docs/THE-WHOLE-GAME.md 2.4): nearest the thumb the
  // ghosts (the engine's likeliest next words given what is on the line, and words for met things nearby), above them the
  // words he holds (recent ones first), and over his head the beads of his last sentence: tap one, then a word, and he
  // says it again with that one changed. One tap adds a word. Typing stays as an extra on a keyboard.
  const allEngine = createNgram(2); allEngine.read(PLAY_ALL_TEXT);
  const inward = { get open() { return inwardPlace.open; } };
  let lastSentence: string[] = [], swapAt = -1;
  type FanItem = { key: string; word: string; row: 'ghost' | 'word' | 'bead'; col: string; i: number; share?: number };
  const fanGlyphs = new Map<string, T.Object3D>(), fanBeads = new Map<string, Bead>();
  // (task PF3) the Ghosts power: before it, the ghost row shows its words in no order of likelihood, all alike; from the
  // inward place on, brightest first, sized by how likely each is
  let ghostsOn = new URLSearchParams(location.search).get('pf3') === 'ghosts';
  const contentOf = (text: string) => freeWords(o.spec, text).filter(w => !fillers.has(w));
  function fanItems(): FanItem[] {
    if (!o.line.isOpen || phase === 'lost' || riding || inward.open) return [];
    const eng = phase === 'all' ? allEngine : engine, allowed = (w: string) => !fillers.has(w) && (phase === 'all' || canUse(w)) && !PLAY_ACTS[w] || (phase === 'all' && !!PLAY_ACTS[w]);
    const said = o.line.text.toLowerCase().split(/[^a-z']+/).filter(Boolean), ctx = said.length ? said.slice(-1) : lastSentence.slice(-1);
    const ghosts: { w: string; c: number }[] = [];
    for (const s of ctx.length ? eng.suggest(ctx, 6, 10) : []) if (allowed(s.word) && !ghosts.some(g => g.w === s.word)) ghosts.push({ w: s.word, c: s.count });
    // words for met things nearby (what he stands beside primes what he says)
    const z = o.zip();
    for (const S of sources) if (Math.hypot(z.x - S.at.x, z.z - S.at.z) < 5) for (const w of S.s.words) if (allowed(w) && !ghosts.some(g => g.w === w)) ghosts.push({ w, c: .5 });
    if (phase === 'all') for (const t of things.slice().reverse()) if (!t.gone && !t.natures?.includes('still') /* (task QM1, WK1-R2) */ && Math.hypot(z.x - t.members[0].holder.position.x, z.z - t.members[0].holder.position.z) < 6 && ghosts.length < 3) for (const a of ['bigger', 'many', 'ride']) if (!ghosts.some(g => g.w === a)) ghosts.push({ w: a, c: .5 });
    let g4 = ghosts.slice(0, 4); const total = g4.reduce((x, g) => x + g.c, 0) || 1;
    if (!ghostsOn) g4 = g4.slice().sort((x, y) => x.w < y.w ? -1 : 1);
    const held = phase === 'all' ? [...new Set([...ribbon.map(r => r.word).reverse(), ...PLAY_STAPLES])] : [...[...borrowed.keys()], ...[...met].reverse()];
    const words = held.filter(w => !g4.some(g => g.w === w) && !fillers.has(w)).slice(0, 8);
    const out: FanItem[] = [];
    g4.forEach((g, i) => out.push({ key: 'g:' + g.w, word: g.w, row: 'ghost', col: borrowed.has(g.w) ? '#d79bff' : '#fff2b8', i, share: ghostsOn ? g.c / total : .25 }));
    words.forEach((w, i) => out.push({ key: 'w:' + w, word: w, row: 'word', col: borrowed.has(w) ? '#d79bff' : phase === 'all' ? '#ffe7a0' : '#ffd36b', i }));
    lastSentence.forEach((w, i) => out.push({ key: 'b:' + i + ':' + w, word: w, row: 'bead', col: i === swapAt ? '#ff7a8a' : '#9fe9ff', i }));
    return out;
  }
  let fanHold = -9;   // (task LN1, AV4-P01) the words he could say wait while his first line about saying them is read
  function tickFan(dt = 0) {
    const items = clock < fanHold && !o.line.text ? [] : fanItems(), keep = new Set(items.map(x => x.key)), z = o.zip();
    for (const [k, m] of fanGlyphs) if (!keep.has(k)) { m.removeFromParent(); if (m.userData.ofLight) { (m as T.Mesh).geometry.dispose(); ((m as T.Mesh).material as T.Material).dispose(); } fanGlyphs.delete(k); const b = fanBeads.get(k); if (b) { b.dispose(); fanBeads.delete(k); } }
    const cam = o.camera.position, right = new T.Vector3(cam.z - z.z, 0, -(cam.x - z.x)).normalize().negate(), toCam = new T.Vector3(cam.x - z.x, 0, cam.z - z.z).normalize();
    const rows = { ghost: items.filter(x => x.row === 'ghost').length, word: items.filter(x => x.row === 'word').length, bead: items.filter(x => x.row === 'bead').length };
    // what the sentence being built will take: every word of it moves the ribbon on one place (task PF3: the cost lights
    // on the ring before it is paid)
    const cost = phase === 'words' ? contentOf(o.line.text).filter(canUse).length : 0;
    for (const it of items) {
      let m = fanGlyphs.get(it.key);
      if (!m && it.row === 'word') { const b = makeBead({ word: it.word, size: .2, labelHeight: .19, innerColour: '#ffd36b', outerColour: '#d79bff', labelColour: it.col }); m = b.root; m.name = 'fan-' + it.key; root.add(m); fanGlyphs.set(it.key, m); fanBeads.set(it.key, b); m.scale.setScalar(.01); }
      // (task CS2, after WH1) a guessed word under him is letters of light on a brushed stroke with the air's dark round them,
      // as the wheel's words are (kit/piece-wheel.ts lettersOfLight), not a word on a rounded plate
      if (!m && it.row === 'ghost') { const w = lettersOfLight(it.word, { colour: it.col, letter: PIECE_WHEEL_LOOK.letter, halo: PIECE_WHEEL_LOOK.halo }), h = .27 / .37;
        m = new T.Mesh(new T.PlaneGeometry(h * w.aspect, h), new T.MeshBasicMaterial({ map: w.tex, transparent: true, depthWrite: false, toneMapped: false })); m.userData.ofLight = true; m.renderOrder = 30;
        m.name = 'fan-' + it.key; root.add(m); fanGlyphs.set(it.key, m); m.scale.setScalar(.01); }
      if (!m) { m = glyph(it.word, { height: it.row === 'ghost' ? .27 : .17, color: it.col, intensity: it.row === 'ghost' ? 2.4 : 1.6, backing: true, frame: it.row === 'ghost' }); m.name = 'fan-' + it.key; root.add(m); fanGlyphs.set(it.key, m); m.scale.setScalar(.01); }
      const bead = fanBeads.get(it.key);
      if (bead) { const left = borrowed.get(it.word), mine = met.has(it.word) || phase === 'all';
        bead.set(mine ? { inner: Math.min(1, .4 + (metCount.get(it.word) ?? 1) * .2), outer: 0 } : { inner: 0, outer: (left ?? 0) / BORROW_LIFE * .8 + .2, ticks: BORROW_LIFE, left: left ?? 0, cost: Math.min(left ?? 0, cost) }, dt); }
      else if (!m.userData.ofLight) setHolo((m as T.Mesh).material as T.Material, { color: it.col, intensity: it.row === 'ghost' ? (ghostsOn ? 1.4 + (it.share ?? .25) * 3 : 2.1) : 1.6 });
      const n = rows[it.row], u = n > 1 ? it.i - (n - 1) / 2 : 0;
      const spread = it.row === 'ghost' ? .95 : it.row === 'word' ? .78 : .55, up = it.row === 'ghost' ? .55 : it.row === 'word' ? 2.05 + Math.abs(u) * -.06 : 2.6, fwd = it.row === 'ghost' ? 1.1 : .35;
      m.position.set(z.x + right.x * u * spread + toCam.x * fwd, z.y + up + (it.row === 'ghost' ? Math.sin(clock * 3 + it.i) * .03 : 0), z.z + right.z * u * spread + toCam.z * fwd);
      const size = it.row === 'ghost' && ghostsOn ? .75 + (it.share ?? .25) * 1.1 : 1;
      m.quaternion.copy(o.camera.quaternion); m.scale.setScalar(Math.min(size, m.scale.x + .12) * (it.row === 'bead' && it.i === swapAt ? 1 + Math.sin(clock * 10) * .08 : 1));
    }
    if (!o.line.isOpen) swapAt = -1;
    // (task LN1, AV4-P01: bright word beads right behind a line being read) a bead under a line of speech steps back until the line is gone
    const said = (window as unknown as { __vlHudWorld?: { air?: { drawn: { alpha: number; box: { x0: number; y0: number; x1: number; y1: number } }[] } } }).__vlHudWorld?.air?.drawn ?? [], W = o.host.clientWidth, H = o.host.clientHeight;
    if (phase === 'all') for (const it of items) { const m = fanGlyphs.get(it.key); if (!m || it.row === 'ghost') continue; pv.copy(m.position).project(o.camera); const x = (pv.x * .5 + .5) * W, y = (.5 - pv.y * .5) * H, mg = H * .035;
      const under = said.some(d => d.alpha > .1 && x > d.box.x0 - mg && x < d.box.x1 + mg && y > d.box.y0 - mg && y < d.box.y1 + mg * 1.6); m.visible = !under && !hushed; if (under) m.scale.setScalar(.01); }
  }
  // taps on the fan: a word goes on the line; a bead of the last sentence is picked to be swapped
  const pv = new T.Vector3();
  const onDown = (e: PointerEvent) => {
    if (riding || !fanGlyphs.size) return;
    const r = o.host.getBoundingClientRect();
    let best: string | null = null, bd = 36;
    for (const [k, m] of fanGlyphs) { if (!m.visible) continue; /* (task PL1, CR3a-07: a word he could not see took his tap) */ pv.copy(m.position).project(o.camera); if (pv.z > 1) continue; const x = r.left + (pv.x * .5 + .5) * r.width, y = r.top + (-pv.y * .5 + .5) * r.height, d = Math.hypot(e.clientX - x, e.clientY - y); if (d < bd) { bd = d; best = k; } }
    if (!best) return;
    e.stopPropagation(); e.preventDefault();
    const [row, a, b] = best.split(':');
    if (row === 'b') { swapAt = +a; o.line.setText(lastSentence.join(' ')); sfx.tap(); return; }
    const word = row === 'g' || row === 'w' ? a : b;
    if (swapAt >= 0 && lastSentence.length) { const ws = lastSentence.slice(); ws[swapAt] = word; swapAt = -1; sfx.tap(); o.line.send(ws.join(' ')); return; }
    const cur = o.line.text.trim();
    if (ghostsOn && row === 'g') { sfx.tap(); o.line.send((cur ? cur + ' ' : '') + word); return; }   // (task PF3: with Ghosts, tapping one says it)
    o.line.setText((cur ? cur + ' ' : '') + word); sfx.tap();
  };
  window.addEventListener('pointerdown', onDown, true);

  // ── (task PF3) food is carried and eaten; nonsense is a small creature that looks confused ──
  const puzzled = new Map<Thing, T.Mesh>();
  function tickKinds(dt: number) {
    const z = o.zip(), yaw = o.zipYaw(), right = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    for (const t of things) {
      if (t.gone || t.members.some(m => m.body.frozen)) continue;
      if (t.kind === 'eats') {
        // it hops to his hand and he carries it a while, then it goes in three bites
        if (t.t > 1.3 && t.t < 7.8) t.members.forEach((m, i) => { if (riding?.m === m) return; m.body.mode = 'owned'; const hand = z.clone().addScaledVector(right, .55 + i * .3).setY(z.y + .8 + (i % 3) * .12 + Math.sin(clock * 3 + i) * .03); m.holder.position.lerp(hand, Math.min(1, dt * 5)); });
        for (const bite of [5.6, 6.4, 7.2]) if (t.t >= bite && t.t - dt < bite) { for (const m of t.members) { m.grow = { from: m.holder.scale.x, to: m.holder.scale.x * .6, t: 0, dur: .14 }; fx.burst(m.holder.position.clone(), 8, .6, '#ffcf8a'); } sfx.pop(); }
        if (t.t >= 7.8 && t.t - dt < 7.8) { const line = PLAY_LINES.eaten; unmake(t, false); bark(line, 2.4); }
      } else if (t.kind === 'confused') {
        for (const m of t.members) { m.inner.rotation.z = Math.sin(t.t * 2.3 + m.base * 3) * .35; m.inner.rotation.y = Math.sin(t.t * .9 + m.base) * 1.3; }
        let q = puzzled.get(t); if (!q) { q = glyph('?', { height: .34, color: '#d9ccff', intensity: 2.4, backing: false }); root.add(q); puzzled.set(t, q); }
        const m0 = t.members[0]; q.position.copy(m0.holder.position).setY(m0.holder.position.y + Math.max(.5, m0.body.height) + .3 + Math.abs(Math.sin(t.t * 2.6)) * .12); q.quaternion.copy(o.camera.quaternion); q.rotation.z = Math.sin(t.t * 2) * .3;
      }
    }
    for (const [t, q] of puzzled) if (t.gone) { q.removeFromParent(); puzzled.delete(t); }
  }

  // ── a failure shows its reason: the property that failed flares on the thing (20 Dec steer) ──
  // (task PF3: a mark of light on the thing itself, no words: kit/marks.ts)
  const flares: { m: T.Sprite; t: number; at: () => T.Vector3 }[] = [];
  function flare(at: () => T.Vector3, mark: string) {
    if (!signs.fails()) { sfx.hmm(); return; }   // (task GI1) the thing's own failure says it; the mark only once he has failed a few times running
    const m = markSprite(mark, HOLO.warn, .62); root.add(m); flares.push({ m, t: 0, at }); sfx.hmm();
  }
  /** (task LN1, GI1-D2: the mark lay on the bell sign's writing) a mark that would lie on a sign's writing stands beside it */
  function besideSigns(p: T.Vector3) {
    const c = o.camera as T.PerspectiveCamera; c.updateMatrixWorld(); nv.copy(p).project(c); if (nv.z > 1) return; const x = nv.x * .5 + .5, y = .5 - nv.y * .5, h = .6 / (c.position.distanceTo(p) * Math.tan(c.fov * Math.PI / 360) * 2), w = h / c.aspect;
    for (const f of signFaces()) { const b = boxIn(c, f.at.x, f.at.y, f.at.z, f.s); if (!b || x < b[0] - w || x > b[2] + w || y < b[1] - h || y > b[3] + h) continue;
      const to = x - b[0] < b[2] - x && b[0] - w > .05 ? b[0] - w : b[2] + w; nv.x = to * 2 - 1; p.copy(nv.unproject(c)); return; }
  }
  function tickFlares(dt: number) {
    for (const f of [...flares]) { f.t += dt; const p = f.at(); f.m.position.set(p.x, p.y + .8 + f.t * .06, p.z); besideSigns(f.m.position); f.m.scale.setScalar(Math.max(.95 /* (task GI1: rarer, and clear of the thing, large enough to read; was .62) */, .24 * f.m.position.distanceTo(o.camera.position) * Math.tan((o.camera as T.PerspectiveCamera).fov * Math.PI / 360) /* (task SB3, LN1-D5: never under an eighth of the picture's height) */) * (1 + Math.sin(f.t * 12) * .25 * Math.exp(-f.t * 1.5)));
      (f.m.material as T.SpriteMaterial).opacity = Math.max(0, Math.min(1, (3.6 - f.t) / .8)) * (.88 + .12 /* (task SB3) */ * Math.sin(f.t * 7)); if (f.t > 3.6) { f.m.removeFromParent(); (f.m.material as T.Material).dispose(); flares.splice(flares.indexOf(f), 1); } }
  }
  const topOf = (t: Thing) => () => { const m = t.members[0]; return m.holder.position.clone().setY(Math.min(g() + 2.1, m.holder.position.y + Math.max(.6, m.body.height))); };

  // test key and URL switch for the loss: F8 (or ?pf2=lost: lose after two seconds)
  const onKey = (e: KeyboardEvent) => { if (e.key === 'F8') { e.preventDefault(); lose(); } };
  window.addEventListener('keydown', onKey);
  const params = new URLSearchParams(location.search);
  if (params.get('pf2') === 'lost') later(2, lose);
  // (task PF3) ?pf3=inward: after the loss with the page read and the gap crossed, standing on the way to the water
  if (params.get('pf3') === 'inward' || params.get('pf3') === 'seal') later(1.5, () => { lose(); pageState = 'read'; groundPage?.removeFromParent(); engine.read('kite day! meet me by the long bridge. mira'); met.add('kite'); phase = 'words';
    for (const P of problems) { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } doorOpen = 1; ensureLanding(); addWalkRegion(PLAY_GAP_FAR[0], PLAY_GAP_FAR[2], 2.4); crossed();
    if (params.get('pf3') === 'seal') { ghostsOn = true; for (const S of inwardPlace.srcs) if (S.s.kind && !['sleeper', 'door'].includes(S.s.id)) { for (const l of S.s.lines) engine.read(l.replace(/…/g, '')); if (S.s.word) met.add(S.s.word); } }
    const at = params.get('pf3') === 'seal' ? new T.Vector3(2.5, g(), -35.4) : new T.Vector3(2.5, g(), -21.6); o.ride(at, 0); later(.1, () => o.ride(null)); });

  // (task SW3) ?pf3=gap: after the loss with the page read, the dark way lit and the door open, standing before the gap
  if (params.get('pf3') === 'gap') later(1.5, () => { lose(); pageState = 'read'; groundPage?.removeFromParent(); met.add('kite'); phase = 'words';
    for (const P of problems) if (P.p.id !== 'gap') { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } doorOpen = 1; o.ride(new T.Vector3(2.5, g(), -10.6), 0); later(.1, () => o.ride(null)); });

  // ── (task AG1) a row of pieces (src/city/pieces-place.ts), read and made by the play's own making: in order, the last thing
  // is the head; the things before it lend it what they are; moments add what they carry; a row without a thing acts on the last made ──
  type RowPiece = { word: string; kind: string; adds?: { props?: Record<string, number> } };
  function readRow(row: RowPiece[]) {
    const ws = row.filter(p => p.kind !== 'moment').map(p => p.word), modWords = ws.filter(w => isMod(w) && !isThing(w)), mods = modsOf(modWords);
    const ths = ws.filter(w => (isThing(w) || !isMod(w)) && !PLAY_ACTS[w]), head = ths[ths.length - 1] ?? null, lenders = ths.slice(0, -1), lend: Props = {};
    for (const w of lenders) for (const [k, x] of Object.entries(kinds.propsOf(w, kinds.kindOf(w).kind))) if (x >= .5 && k !== 'weight') lend[k] = Math.max(lend[k] ?? 0, x * .85);
    for (const p of row) for (const [k, x] of Object.entries(p.adds?.props ?? {})) lend[k] = Math.max(lend[k] ?? 0, x);
    return { head, mods, modWords, lend, lenders, acts: ws.filter(w => PLAY_ACTS[w] && !isMod(w)).map(w => PLAY_ACTS[w]) };
  }
  function makeRow(row: RowPiece[]) {
    const r = readRow(row); sayGen++;
    if (phase === 'all' && (r.head || (lastMade && !lastMade.gone))) api.onSaid?.(row.map(p => p.word).join(' '));   // (task PL1, CR3a-05: after the seal a making with the wheel was not heard as his first words)
    inRow = true;   // (task PL1)
    if (r.head) { if (isThing(r.head)) { const fr = readFree(o.spec, [...r.modWords, r.head].join(' '), { known: allKnown }); if (fr.thing) makePainted(fr, r.head, r.mods); else makeCreature(r.head, r.mods); } else makeCreature(r.head, r.mods); }
    const t = lastMade; if (!t || t.gone) { inRow = false; return null; }   // (task PL1)
    for (const [k, x] of Object.entries(r.lend)) t.props[k] = Math.max(t.props[k] ?? 0, x);
    if (r.lenders.length) t.label = [...r.lenders, t.label].join(' ');
    for (const a of r.acts) act(a);
    inRow = false; const ask = () => { if (phase === 'words') checkProblems(t); if (pageState === 'loose') checkPage(t); };   // (task PL1, CR3a-04)
    if (r.acts.length) later(.8, ask); else ask();   // (task PL1: asked once; what swells or multiplies is seen to first)
    return { t: t as unknown as RowThing, head: r.head, lenders: r.lenders };
  }
  function rowGhost(row: RowPiece[]) {
    const r = readRow(row); if (!r.head) return null;
    const fr = isThing(r.head) ? readFree(o.spec, [...r.modWords, r.head].join(' '), { known: allKnown }) : null;
    if (fr?.thing) { const b = o.buildThing({ ...fr, count: 1 } as FreeRead); return { obj: b.body, at: spot(b.radius) }; }
    const c = creatureFor(r.head, kinds.kindOf(r.head).kind, r.mods.colour, 5); c.root.scale.setScalar(Math.max(.35, Math.min(3, r.mods.scale))); return { obj: c.root, at: spot(1.2) };
  }
  const pieces = buildPiecesPlace({ root, camera: o.camera as T.PerspectiveCamera, host: o.host, zip: o.zip, zipYaw: o.zipYaw, ground: g, walkable: o.walkable, bark: (s, secs) => bark(s, secs ?? 3),
    row: { make: rw => makeRow(rw), ghost: rw => rowGhost(rw) }, things: () => things as unknown as RowThing[], phase: () => phase, words: () => [...met, ...borrowed.keys()],
    line: o.line, hushLines: () => trap.state === 'closed', holdBell: () => trap.shut, busy: () => hushed || !!riding || !!hop || inwardPlace.open || !!(window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene' });
  // (task LN1, AV4-P08: a bright light over his chest) the pictures of things he looks at fly into his chest as lights: not while the power is
  // new and his first line is read, nor in the first making's shot
  { const G = pieces.gather, tk = G.tick; let since = -99; G.tick = (dt, still, busy = false) => { const first = phase === 'all' && !regained && (madeCount === 0 || !!detail); if (first) since = clock; tk(dt, still, busy || clock - since < 1.5); }; }
  if (new URLSearchParams(location.search).get('pieces') === '0') pieces.tick = () => {};   // (A/B: the arranging game off)
  // (task AG1 part 4) the Warden's trap: the shell over the court, its thin place where Mira's page lies (src/city/trap-place.ts)
  const trap = buildTrap({ root, camera: o.camera, ground: g, zip: o.zip, solid: o.solid, things: () => things as unknown as RowThing[], bark: (s, secs) => bark(s, secs ?? 3),
    burst: (at, n, sz, c) => fx.burst(at, n, sz, c), placePage: (x, z) => { if (groundPage) groundPage.position.set(x, g(), z); }, put: p => { o.ride(p, o.zipYaw()); later(.1, () => o.ride(null)); },
    walkable: o.walkable, look: w => (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook?.(w) });
  shutIn = () => trap.shut;
  if (params.get('ag1') === 'trap') later(1.5, () => { lose(); trap.close(); });   // (test: the loss and the trap, no scene)

  /** (task CM2) for a talk's lens: a thing to touch (the old bell by the pool's bed) or a made thing on the ground stands on its line, or right by it: the talk by the
   *  gardener was seen through the old bell's roof. (What stands by the person at the line's far end is theirs, not in the way.) */
  const barsLens = (from: T.Vector3, to: T.Vector3) => { const ax = to.x - from.x, az = to.z - from.z, L2 = ax * ax + az * az || 1;
    const on = (p: T.Vector3, r: number) => { const u = Math.max(0, Math.min(1, ((p.x - from.x) * ax + (p.z - from.z) * az) / L2)); return u < .75 && Math.hypot(from.x + ax * u - p.x, from.z + az * u - p.z) < r; };
    return sources.some(S => S.s.kind === 'touch' && !!S.obj?.visible && on(S.at, 1.3)) || things.some(t => !t.gone && !airy(t.props) && t.members.some(m => { const r = sizeAt(m).r; return r < 2.5 && on(m.holder.position, r + .3); })); };
  const api = {
    stoodSlow, /* (task QM1, CM2-R2: for its probe) */ barsLens, barred /* (task CM2; the second for its probe) */, frameMaking, /** (task HT1) the lens's own moves; `lensBack`: once a step, before the game's camera moves */ glide, crowdGoes: () => { const c = o.camera; crowd.keep(o.zip(), c.position.clone(), c.getWorldDirection(new T.Vector3())); }, lensBack: () => glide.back(), clearOf, freshWord, get dropCost() { return dropCost; }, get dropPeak() { return dropPeak; }, get placedBy() { return placedBy; },
    get framingLetters() { return !!detail?.letters; },
    /** (task PL1, P09) the lens is showing what he made first, or on its way back from it; `leaveShot`: it need not */ get makingShot() { return phase === 'all' && !regained && madeCount > 0 && (!!detail?.thing || glide.active); }, leaveShot,   // (task PL1)
    root, world, get phase() { return phase; }, pieces, trap, get things() { return things.filter(t => !t.gone).map(t => ({ word: t.word, kind: t.kind, painted: t.painted, members: t.members.length, facts: t.facts, props: Object.fromEntries(Object.entries(t.props).map(([k, v]) => [k, +v.toFixed(2)])), at: t.members[0].holder.position.toArray().map(v => +v.toFixed(2)) })); },
    get page() { return { state: pageState, at: pagePos.toArray().map(v => +v.toFixed(2)), ground: groundPage && pageState === 'ground' ? groundPage.position.toArray().map(v => +v.toFixed(2)) : null }; },
    get met() { return [...met]; }, get borrowed() { return [...borrowed.entries()]; },
    get problems() { return problems.map(P => ({ id: P.p.id, solved: P.solved, how: P.how })); },
    /** (task TS4) the letters of the word that fell last loosen upward, together, and are gone: what they spelled is about to stand */
    takeUp() { const last = Math.max(...blocks.blocks.map(b => b.row ?? 0)), bs = blocks.blocks.filter(b => (b.row ?? 0) === last); if (!bs.length) return false; const mid = bs.reduce((v, b) => v.add(b.m.position), new T.Vector3()).divideScalar(bs.length);   // (task TS4)
      blocks.lay(bs, bs.map(b => b.m.position.clone().lerp(mid, .3).setY(b.m.position.y + 1.05))); bs.forEach((b, i) => { b.life = Math.min(b.life, b.age + 1 + i * .08); }); return true; },   // (task TS4)
    get riding() { return !!riding; }, endRide, /* (task PL1) */
    get blocks() { return blocks.blocks.map(b => [b.ch, +b.m.position.x.toFixed(2), +b.m.position.y.toFixed(2), +b.m.position.z.toFixed(2)]); }, get standing() { return standY; }, get hopping() { return !!hop; },
    get fan() { return [...fanGlyphs.keys()]; }, openLine: () => o.line.open(), closeLine: () => o.line.close(false), tapFan(key: string) { const m = fanGlyphs.get(key); if (!m) return false; const r = o.host.getBoundingClientRect(); pv.copy(m.position).project(o.camera); onDown({ clientX: r.left + (pv.x * .5 + .5) * r.width, clientY: r.top + (-pv.y * .5 + .5) * r.height, stopPropagation() {}, preventDefault() {} } as unknown as PointerEvent); return true; },
    /** (task LN1) keep the words he could say back for `s` seconds, or until a letter is typed */ holdFan(s: number) { fanHold = clock + s; },
    say, lose, loosePage, kindOf: (w: string) => kinds.kindOf(w), act,
    /** (task PF3) the way after the gap: the inward place and the seal */
    get inward() { return inwardPlace; }, get ghostsOn() { return ghostsOn; }, get seal() { return seal; },
    /** the Warden's scene may listen (task SC1) */
    onPageCaught: null as null | ((how: string, word: string) => void), onLost: null as null | (() => void), onCrossed: null as null | (() => void),
    /** (task PL4) the seal is broken: the run goes on to the Gate */
    onSealOpen: null as null | (() => void),
    /** (task WO1) a line he says with all his words (the run listens for the first one after they come back) */
    onSaid: null as null | ((text: string) => void),
    /** (task WO1) the space opens: every word is his again (the say line makes as in the morning; the town's voice stays away) */
    regain() { if (phase !== 'lost' && phase !== 'words') return; phase = 'all'; regained = true; madeCount = Math.max(1, madeCount); },
    get regained() { return regained; },
    /** (round 2) the first thing made (the run shows his face near) */
    onFirstMade: null as null | ((at: T.Vector3) => void),
    /** every thing made while he has all his words (the court's people may answer it) */
    onMade: null as null | ((at: T.Vector3) => void),
    settle, /** (the play is held during a directed scene: the run drives the settling) */ settleTick: (dt: number) => { tickSettle(dt); tickFurl(dt, true); /* (task WL1) */ }, get pagesOn() { return wayPages.filter(p => p.state === 'shown').map(p => p.i); },
    /** marks for the say line: after the loss a word he has not met is drawn with the wave (it will fall as letters) */
    marks(text: string) { if (phase === 'all') return null; return text.split(/\s+/).filter(Boolean).map(tok => { const w = freeWords(o.spec, tok)[0]; return !w || fillers.has(w) ? null : met.has(w) ? null : borrowed.has(w) ? 'fresh' as const : 'nonsense' as const; }); },
    tick(dt: number) {
      clock += dt; glideDt += dt; if ((window as any).__vlFilm?.playing) crowd.note(); fx.tick(dt);   // (glideDt: task HT1)
      for (const e of queue.filter(x => x.t <= clock)) { queue.splice(queue.indexOf(e), 1); runGen = e.gen; e.fn(); runGen = null; }
      const z = o.zip();
      // (task LN1, CR2-02; task PL1) what he made in the closed shell is not asked when the shell goes: the dark would clear before he had met it.
      // A light still standing there answers when he comes up to the dark (`shining`); a bell does not ring itself (`leftIn`) (task PL1)
      if (trap.shut) heldShut = true; else if (heldShut && phase === 'words' && trap.state !== 'opening') { heldShut = false; for (const t of things) leftIn.add(t); }   // (task LN1, TS3-D6: the bell that opened the shell cleared the dark before he had met it) what stood in the shell does not answer the places outside by itself
      world.tick(dt, z); tickPlaces(dt); tickStanding(dt); /* (task QM1, CM2-R2) */ tickSight(dt); tickLow(dt) /* (task CM2) */; tickMoves(dt);   // (task LN1) (tickMoves: task PL1)
      for (const t of things) {
        if (t.gone) continue; t.t += dt;
        for (const m of t.members) {
          if (m.grow) { m.grow.t += dt; const k = Math.min(1, m.grow.t / m.grow.dur), e = 1 + Math.sin(k * Math.PI) * .12 * (1 - k); m.holder.scale.setScalar((m.grow.from + (m.grow.to - m.grow.from) * (k * k * (3 - 2 * k))) * e); if (m.slide) { const e2 = k * k * (3 - 2 * k); m.holder.position.x = m.slide.from.x + (m.slide.to.x - m.slide.from.x) * e2; m.holder.position.z = m.slide.from.z + (m.slide.to.z - m.slide.from.z) * e2; } if (k >= 1) { m.grow = null; m.slide = null; } }
          if (m.body.squashed) m.inner.scale.y = Math.max(.28, m.inner.scale.y - dt * 5);
          m.creature?.tick(dt, o.camera, m.body.speed);
          if (m.creature && t.kind === 'rings' && Math.floor(t.t / 2.2) !== Math.floor((t.t - dt) / 2.2) && !m.body.frozen && !trap.shut) { m.creature.pulse(); if (m === t.members[0] && phase !== 'lost') { sfx.bellAt(392 + (t.word.length % 5) * 60, .35); strikeOpen(t); } }
          if (trap.shut && m === t.members[0] && (t.props.rings ?? 0) >= .5 && t.t > .9 && !m.body.frozen && strikeShut(m.holder.position.clone().setY(m.holder.position.y + .5), 392 + (t.word.length % 5) * 60, !struck.has(t))) { struck.add(t); m.creature?.pulse(); }
        }
      }
      for (const f of frozen) { f.c?.tick(0, o.camera, 0); if (f.half) f.obj.visible = !o.host.classList.contains('cutscene'); }   // (task SB3, W15: in the scene its few pale letters peeped up from the edge of Mira's picture; it is there to be found after)
      if (riding) tickRide(dt);
      if (hop) tickHop(dt);
      // letter blocks: pushed by his walk, and he stands on one he steps onto
      blocks.tick(dt, { at: z, vx: (z.x - lastZ.x) / Math.max(dt, 1e-4), vz: (z.z - lastZ.z) / Math.max(dt, 1e-4), feet: standY ?? g() });
      if (!riding && !hop) { const top = blocks.standAt(z.x, z.z, standY ?? g()); if (top !== null && top > g() + .05) { if (standY !== top) { if (standY === null) blocks.press(z.x, z.z); standY = top; o.lift(top); } } else if (standY !== null) { standY = null; o.lift(g()); } }
      tickPage(dt); dressPage(dt);   // (dressPage: task PL1)
      // a carrying or flying thing he walks onto takes him for a ride (the ride act, without a word)
      if (!riding && phase === 'all') for (const t of things) { if (t.gone || (t.props.carries ?? 0) < .5 || t.t < 1.5) continue; const m = t.members[0]; if (m.body.mode === 'owned') continue; const d = Math.hypot(z.x - m.holder.position.x, z.z - m.holder.position.z); if (m === setDown) { if (d > 1.6 + m.body.radius) setDown = null; continue; } /* (task PL1) */ if (d < Math.max(.6, m.body.radius * .7) && Math.abs(m.holder.position.y - g()) < .6) { startRide(t); break; } }
      // loose letters: his feet kick them
      const vx = (z.x - lastZ.x) / Math.max(dt, 1e-4), vz = (z.z - lastZ.z) / Math.max(dt, 1e-4); lastZ.copy(z);
      loose.tick(dt, { at: z, vx, vz });
      for (const f of [...flying]) if (f.slow) { f.t += dt; const up = Math.min(1, f.t / .7), go = Math.max(0, Math.min(1, (f.t - 1.9) / .8)), e1 = up * up * (3 - 2 * up), e2 = go * go;
        const hang = tmp3.copy(f.from).setY(f.from.y + 1.25 + Math.sin(f.t * 2) * .04).addScaledVector(nu.set(1, 0, 0).applyQuaternion(o.camera.quaternion), f.aside * .85) /* (task SB3: beside him, not between him and the lens) */, to = z.clone().setY(z.y + 1.25);
        f.m.position.copy(f.from).lerp(hang, e1).lerp(to, e2); f.m.quaternion.copy(o.camera.quaternion); setHolo(f.m.material as T.Material, { opacity: signs.byLens(f.m, o.camera.position, (.6 + .4 * e1) * (1 - .75 * e2)) });   // (task SB3)
        if (go >= 1) { f.m.removeFromParent(); flying.splice(flying.indexOf(f), 1); fx.burst(to, 5, .5, '#ffd36b'); /* (task GI1: was 12) */ } }
      for (const f of [...flying]) { if (f.slow) continue; f.t += dt; const k = Math.min(1, f.t / .9), to = z.clone().setY(z.y + 1.6); f.m.position.lerpVectors(f.from, to, k * k); f.m.position.y += Math.sin(k * Math.PI) * .8; f.m.quaternion.copy(o.camera.quaternion); setHolo(f.m.material as T.Material, { opacity: signs.byLens(f.m, o.camera.position, 1 + Math.sin(k * Math.PI) * .3) }); /* (task SB3, CM1-D2: never large in the lens) */ if (k >= 1) { f.m.removeFromParent(); flying.splice(flying.indexOf(f), 1); /* (task GI1) it goes in; no sparks */ } }
      lettersInSight();   // (task SB3)
      inwardPlace.tick(dt); seal.tick(dt); tickWayPages(dt); pieces.tick(dt); trap.tick(dt);   // (task AG1)
      if (inwardPlace.open && o.line.isOpen) o.line.close(false);   // (task PL4, AV1: the say line stays shut while his ring is open)
      tickSources(dt); tickWordsOn(dt); tickPlacing(); tickFold(dt); tickFurl(dt); /* (task WL1) */ tickFolk(); tickProblems(dt); tickFan(dt); tickFlares(dt); tickLostWord(); tickKinds(dt);
      // Mira's page comes loose once the player has had time with the power (PLAY_PAGE.loose), or by itself in the end
      if (phase === 'all' && !(window as any).__vlFilm?.playing) freeT += dt;
      if (phase === 'all' && pageState === 'waiting') { const L = PLAY_PAGE.loose; if ((madeCount >= L.made && freeT > L.after && freeT - madeAt > L.breath) || freeT > L.alone) loosePage(); }
      // (round 2) while the story holds a close lens on people, the play's tags and marks stand down
      if (hushed !== hushShown) { hushShown = hushed; for (const S of sources) if (S.word) S.word.visible = !hushed; for (const q of puzzled.values()) q.visible = !hushed; for (const m of fanGlyphs.values()) m.visible = !hushed; }
      if (hushed) for (const d of drifts) d.m.visible = false;
    },
    /** (round 2) hide the play's word tags and marks while a story lens is on people; bring them back after */
    hush(on: boolean) { hushed = on; },
    dispose() { window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('keydown', onKey); root.removeFromParent(); },
  };
  const lastZ = o.zip().clone();
  let hushed = false, hushShown = false;
  let standY: number | null = null, heldShut = false;
  (window as any).__vlPlay = api;
  (window as any).__vlFilm?.attachPlayCamera?.();
  return api;
}
export type Play = ReturnType<typeof buildPlay>;
