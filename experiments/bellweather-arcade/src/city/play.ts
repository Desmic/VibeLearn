import { BARE_GROUNDS, bareGround } from './bare-isle';   // (task ST4)
import { dressMade } from '../kit/made-look'; import { MADE_MARK, MADE_MARK_PLACES } from '../worlds/first-words-made-look';   // (task MW1)
import * as T from 'three';
import { sfx } from '../sfx'; import { tell } from '../zp1-tells';   // (task ZP1)
import type { Guide } from '../guide';
import { graveOf } from '../worlds/first-words-lexicon'; /* (task WL1) */ import { readFree, readWords, freeWords, spaceOf, type FreeRead, type UtterSpec } from '../kit/utter';
import { buildWordKind, type Props } from '../kit/word-kind';
import { looseLetters } from '../kit/loose-letters';
import { letterBlocks, type Block } from '../kit/letter-blocks';
import { lensDepth, type LensDepth } from '../kit/lens-depth';
import { boxIn, inTheWay, placeInView, type Box, type PlaceAsk, type Size, type Spot } from './play-place'; import { sayingsInWorld } from '../kit/sayings';   // (task LN1)
import { crossed as crossedBy, findPlace, lensOf, seen, type Ask, type Over, type Place } from './word-place';
import { thingWorld, type Body } from '../kit/thing-world';
import { createNgram } from '../kit/ngram';
import { setHolo, sparks } from '../kit/holo';
import { createLensGlide } from '../kit/lens-glide';   // (task HT1)
import { createTillUnseen, type Mover } from '../kit/till-unseen';   // (task HT1)
import { cameraSolids } from '../facade'; import { OA_BEDS } from '../worlds/first-words-city'; import { COURT_GARDEN } from '../worlds/first-words-court-garden';   // (task WL1)
import { PIECE_TRAP } from '../worlds/first-words-pieces';
import { townGateStands } from './town-shapes'; import { TOWN_GATE } from '../worlds/first-words-town-shapes';   // (task TN1)
import { PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS, PLAY_STOP, PLAY_LIMITS, PLAY_ACT_LOOK, PLAY_PAGE, PLAY_LINES, PLAY_STONES, PLAY_FACES, PLAY_FLAPS } from '../worlds/first-words-play';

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
  ride: (p: T.Vector3 | null, yaw?: number, lean?: number) => void; input?: () => { x: number; y: number };   // (task RD1)
  solid?: { add: (minX: number, maxX: number, minZ: number, maxZ: number) => unknown; remove: (h: any) => void };
  spec: UtterSpec;
  /** the catalogue's painted thing for a reading */
  buildThing: (r: FreeRead) => { body: T.Object3D; height: number; radius: number; length: number };
  /** compile an object into being (the world's 1.6 s) */
  compile: (obj: T.Object3D, word: string, how?: { paint?: boolean; along?: T.Vector3; secs?: number } /* (task MW1) */) => void;
  /** the say line: open it (returns false when it cannot), its text, put text in it */
  line: { open: () => boolean; readonly isOpen: boolean; readonly text: string; setText: (s: string) => void; close: (sent?: boolean) => void; send: (text: string) => void };
  /** stand Zip this high (a block he steps onto) */
  lift: (y: number) => void;
}
import { meshFirstHit } from '../kit/tri-bvh';   // (task CM2)
import { company, type Kept } from '../kit/company'; import { SAID_WAYS } from '../worlds/first-words-said-looks';   // (task ST1)
import { stirMade } from '../kit/made-things'; import { MADE_MOVES } from '../worlds/first-words-made';   // (task QM1, AS1-R3, AS1-D1)
import { quietSigns, QUIET } from './quiet-signs'; import { keepSight } from '../painted-life';   // (task GI1; keepSight: task SB3)
import type { TownThing } from './town-life';   // (task CT1)
import { buildMaking, type PlayMaking } from './play-making';   // (task SP1)
import { buildTalk } from './talk';   // (task SY1)
import { buildRides, type PlayRides } from './play-rides';   // (task SP1)
import { buildWayDoor } from './way-door'; import { buildSwifts } from './swifts'; import { buildGroundAnimal } from './ground-animal'; import { creatureSound } from './living-sounds';   // (task WL2)
import { buildProblems, type PlayProblems } from './play-problems';   // (task SP1)
import { buildLoss, type PlayLoss, buildShell, type PlayShell } from './play-loss';   // (task SP1)
import { buildPage, type PlayPage } from './play-page';   // (task SP1)
import { buildGuesses, type PlayGuesses } from './play-guesses';   // (task SP1)
import { buildResume, type PlayResume } from './play-resume';   // (task SP1)
import { buildRows, type PlayRows } from './play-rows';   // (task SP1)
import { putBack, putBackThings } from './play-return';   // (task SV1)
import type { KeptThing, Standing } from '../run/keeping';   // (task SV1)
import type { Member, Phase, PlayCore, PlayCtx, Thing } from './play-ctx';   // (task SP1)
import type { PlayWay } from './play-ctx'; import { buildWayOut } from './way-out'; import { buildGapEdge } from './gap-edge';   // (task PB1)
import { buildGapAgain } from './gap-again';   // (task ST4)

const fill = (s: string, k: Record<string, string>) => Object.entries(k).reduce((a, [x, y]) => a.split(`{${x}}`).join(y), s);
const pick = <X,>(a: X[]) => a[Math.floor(Math.random() * a.length)];

/** (task SP1) a part's names go into `$` as they are (a getter stays a getter); a name given twice stops the game at once */
function expose<P extends object>(into: object, part: P) {   // (task SP1)
  for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(part))) { if (Object.hasOwn(into, k)) throw new Error(`two parts give ${k}`); Object.defineProperty(into, k, d); }   // (task SP1)
}

export function buildPlay(o: PlayOpts) {
  // (task SP1) everything the parts share, by name, whatever file it lives in. The core gives getters only: much of it is made further down
  const $ = {} as PlayCtx;   // (task SP1)
  expose<PlayCore>($, {
    get signs() { return signs; }, get root() { return root; }, get kinds() { return kinds; }, get allKnown() { return allKnown; },
    get fillers() { return fillers; }, get g() { return g; }, get fx() { return fx; }, get bounds() { return bounds; }, get loose() { return loose; },
    get blocks() { return blocks; }, get phase() { return phase; }, set phase(v) { phase = v; }, get clock() { return clock; },
    get townT() { return townT; }, set townT(v) { townT = v; }, get things() { return things; }, get hisLine() { return hisLine; },
    get sayGen() { return sayGen; }, set sayGen(v) { sayGen = v; }, get shutIn() { return shutIn; }, set shutIn(v) { shutIn = v; },
    get barkedAt() { return barkedAt; }, get bark() { return bark; }, get town() { return town; }, get world() { return world; },
    get talk() { return talk; }, /* (task SY1) */ get later() { return later; }, get view() { return view; }, get viewOff() { return viewOff; }, get viewed() { return viewed; },
    get tickView() { return tickView; }, get placed() { return placed; }, get sizeAt() { return sizeAt; }, get airy() { return airy; },
    get spanning() { return spanning; }, get placeAsk() { return placeAsk; }, get takeUp() { return takeUp; }, get placeFor() { return placeFor; },
    get isGrave() { return isGrave; }, get placeWhole() { return placeWhole; }, get noteAt() { return noteAt; }, get settleAt() { return settleAt; },
    get makeWay() { return makeWay; }, get gateBox() { return gateBox; }, get measure() { return measure; }, get sideOn() { return sideOn; },
    get movedAt() { return movedAt; }, get signFaces() { return signFaces; }, get twin() { return twin; },
    get detail() { return detail; }, set detail(v) { detail = v; }, get glide() { return glide; }, get MAKING() { return MAKING; },
    get intoNear() { return intoNear; }, get clearLens() { return clearLens; }, get regained() { return regained; },
    get madeCount() { return madeCount; }, set madeCount(v) { madeCount = v; }, get freeT() { return freeT; },
    get madeAt() { return madeAt; }, set madeAt(v) { madeAt = v; }, get nextColour() { return nextColour; }, get dropLetters() { return dropLetters; },
    get newest() { return newest; }, set newest(v) { newest = v; }, get sight() { return sight; }, set sight(v) { sight = v; }, get nv() { return nv; },
    get nu() { return nu; }, get met() { return met; }, get borrowed() { return borrowed; }, get metCount() { return metCount; },
    get engine() { return engine; }, get canUse() { return canUse; }, get params() { return params; }, get api() { return api; },
    get hushed() { return hushed; }, get o() { return o; }, get fill() { return fill; },
  });
  expose<PlayMaking>($, buildMaking($));   // (task SP1) city/play-making.ts
  expose<PlayRides>($, buildRides($));   // (task SP1) city/play-rides.ts
  expose<PlayProblems>($, buildProblems($));   // (task SP1) city/play-problems.ts
  expose<PlayLoss>($, buildLoss($));   // (task SP1) city/play-loss.ts
  const signs = quietSigns();   // (task GI1)
  const root = new T.Group(); root.name = 'play'; o.root.add(root);
  const D = o.spec.dream!, space = spaceOf(D), kinds = buildWordKind(space, PLAY_KINDS, PLAY_PROPS, PLAY_KIND_PROPS);
  const allKnown = new Set(Object.keys(o.spec.lexicon));
  const fillers = new Set([...D.fillers, ...PLAY_STOP]);
  // (task ST3) the height of what he walks on. On a letter block the play has lifted him (`onBlock`), and that lift is not the paving's: `g()` gives the paving's height from before it.
  // It counts only while the lift is still that one: a bridge, a climb, a scene or a tide that sets his height anew has the last word, and nothing stale is left
  let onBlock: { top: number; floor: number } | null = null; const byBlock = () => onBlock !== null && Math.abs(o.groundY() - onBlock.top) < 1e-3, g = () => byBlock() ? onBlock!.floor : o.groundY();   // (task ST3)
  const fx = sparks(root, 120);
  // where made things may wander (the court; past the gap it reaches down the way: task PF3)
  const bounds: [number, number, number, number] = [-8.2, 8.6, -11.2, 9.4];
  const loose = looseLetters(root, { ground: () => g() - .03, max: 120 });
  const blocks = letterBlocks(root, { ground: () => g(), life: PLAY_STONES.life, max: 48, onCrumble: (at, c) => loose.drop(['.'], at, c, { up: .2, life: 2 }), eye: () => (o.camera as T.Object3D).position, turn: .8, settle: PLAY_STONES.settle });   // (task CS2: they turn to the eye)
  let phase: Phase = 'all', clock = 0, townT = 0;
  const things: Thing[] = [];
  // (task PF3: his lines must not lag behind fast play. A line scheduled before the player said something newer is dropped,
  // not queued, and a new line of his ends the one showing)
  let hisLine = -9;   // (task LN1, AV4-P08: two bubbles ran into each other) the town speaks when his line is over
  let sayGen = 0, runGen: number | null = null;
  // (task TS1, AV4 B08) shut in, no line of his comes round again within PIECE_TRAP.again seconds
  let shutIn = () => false; const barkedAt = new Map<string, number>();
  const bark = (s: string, secs = 3) => { if (!s || (runGen !== null && runGen !== sayGen)) return; if (shutIn() && clock - (barkedAt.get(s) ?? -1e9) < PIECE_TRAP.again) return; barkedAt.set(s, clock); hisLine = clock + secs; o.guide.quiet('Zip'); o.guide.bark('Zip', s, secs); };
  // the town's voice comes from near the thing it is about
  let townAt = new T.Vector3(), townWho: T.Object3D | null = null; o.guide.anchor('Town', () => townWho ? new T.Vector3().setFromMatrixPosition(townWho.matrixWorld).add(nu.set(0, 2.1, 0)) : townAt.clone().setY(townAt.y + 1.6));
  /** (task QM1, AS1-R15: a bystander's remark was painted over the new thing) who says it: the nearest one to be seen in the picture who stands clear of the thing */
  const speaker = (at: T.Vector3) => { let best: T.Object3D | null = null, bd = 14; for (const f of (folkAll ?? []).filter(shown)) { nv.setFromMatrixPosition(f.matrixWorld); const d = Math.hypot(nv.x - at.x, nv.z - at.z); if (d < 2.5 || d > bd) continue; nv.y += 2.1; nv.project(o.camera); if (nv.z < 1 && Math.abs(nv.x) < .8 && Math.abs(nv.y) < .85) { bd = d; best = f; } } return best; };   // (task QM1, AS1-R15)
  const town = (lines: string[], at: T.Vector3) => { if ((window as unknown as { __vlTown?: unknown }).__vlTown /* (task CT1) the town answers for itself */ || clock - townT < 5 || phase !== 'all' || regained || !!$.catcher /* (task QM1, PL1-R5: they were silent all the while the page flew) (task PL1, P10: "Oh, it has eyes" lay over the catch) */) return; townT = clock; townAt.copy(at); const line = pick(lines), speak = () => { if (phase !== 'all' || !!$.catcher /* (task PL1) (task QM1, PL1-R5) */ || (window as any).__vlRun?.phase === 'scene' /* (task MI1: a passer-by spoke into the stillness as he came) */) return; if (townT === Infinity) return; /* (task QM1, WK1-R4) he has said a word nobody jokes beside since */ if (clock < hisLine + .3) { setTimeout(speak, 250); return; } townWho = speaker(at); /* (task QM1, AS1-R15) */ o.guide.bark('Town', line, 2.4, { ambient: true } as any); }; setTimeout(speak, 900); };   // (task LN1)

  // ── the world of made things ──
  let courtY = 0; const groundAt = (p: T.Vector3) => bareGround(p);   // (task ST4) his bare isle
  const world = thingWorld({
    ground: () => groundAt(o.zip()) ? courtY : courtY = g() /* (task ST4) away from the court, the court's things stay where they stand */, bounds, others: BARE_GROUNDS, reach: 12 /* (task ST4: the court is over 30 m away) */, hover: PLAY_ACT_LOOK.hover, circle: PLAY_ACT_LOOK.circle,
    people: () => (folkAll ?? []).filter(shown).map(f => ({ x: f.matrixWorld.elements[12], z: f.matrixWorld.elements[14] })),   // (task ST4, GW1225-08) what follows him goes round them
    open: (x, z) => o.walkable(x, z),   // (task FW1, G-GIVEWAY-2) and round beds, water and stalls
    onLand: (b, v) => { if (v > 3 && (b.props.weight ?? 0) > .6) { sfx.thud(); fx.burst(b.obj.position.clone(), 10, 1.2, '#e8dcc0'); } },
    onSquash: (a, b) => { sfx.boing(); const ta = thingOf(a), tb = thingOf(b); if (ta && tb && ta !== tb) bark(fill(PLAY_LINES.squash, { a: ta.label, b: tb.label }), 2.6); },
    onLift: (a, b) => { const ta = thingOf(a), tb = thingOf(b); if (ta && tb) later(1.2, () => bark(fill(PLAY_LINES.lifted, { a: ta.label, b: tb.label }), 2.6)); },
    onGust: () => { if (phase === 'all' && things.some(t => !t.gone && t.members.some(m => m.body.mode !== 'owned' && (m.body.props.weight ?? 1) < .45))) sfx.whoosh(); },
  });
  const thingOf = (b: Body) => things.find(t => t.members.some(m => m.body === b)) ?? null;
  const queue: { t: number; fn: () => void; gen: number }[] = [];
  const later = (s: number, fn: () => void) => queue.push({ t: clock + s, fn, gen: sayGen });
  // (task SY1) talking to him while he has all his words: src/city/talk.ts hears the line and uses these
  const talk: import('./talk').Talk = buildTalk({
    spec: o.spec, kinds, root, camera: o.camera, world, things, zip: o.zip, ground: g, clock: () => clock, all: () => phase === 'all',
    last: () => $.lastMade, setLast: t => { $.lastMade = t as Thing; }, bark, later, quietTown: () => { townT = Infinity; },
    makeCreature: (w, m, as) => $.makeCreature(w, m, as), makePainted: (r, w, m, as) => $.makePainted(r, w, m, as), unmake: (t, l) => $.unmake(t as Thing, l), act: a => $.act(a),
    another: (t, obj, c, size) => $.another(t as Thing, obj, c, size), joins: () => $.joinPlace, wear: (m, t) => { $.arrive(m as Member, t as Thing, t.word, true); }, /* (task SY1, B2-01, B1-07) */ buildThing: r => o.buildThing(r), burst: (at, n, v, c) => fx.burst(at, n, v, c),
  });
  // ── (task LN1, AV4-P03, P04) where a thing goes in the powerful minutes: whole in the player's picture (city/play-place.ts) ──
  /** the player's own view as it last stood behind him, kept from him */
  const view = new T.PerspectiveCamera(), viewOff = new T.Vector3(); let viewed = false, canopy: { at: T.Vector3; r: number }[] | null = null;
  let steps = new Map<number, boolean>(), stepsAt = -99;
  function tickView() {
    const c = o.camera as T.PerspectiveCamera, z = o.zip(); if (!c.isPerspectiveCamera || detail || glide.active || $.crossing || $.riding || (window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene') return;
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
  const spanning = (p: Props) => (p.spans ?? 0) >= .5 && !airy(p);   // (task WL1)
  /** (task LN1) somebody who stands there to be seen: a hidden one is in nobody's way */
  const shown = (f: T.Object3D) => { let up: T.Object3D | null = f; while (up && up.visible) up = up.parent; return !up; };
  /** (task WL1, PL1's gravestone) five lines from the lens to a thing standing there, and how many of them a wall, a bed or a bowl crosses */
  const hRay = new T.Ray(), hHit = new T.Vector3();
  function hidden(lens: T.PerspectiveCamera): NonNullable<PlaceAsk['hid']> {
    const from = lens.position.clone(), boxes: { m: T.Mesh | null; b: T.Box3 }[] = OA_BEDS.map(B => ({ m: null, b: new T.Box3(new T.Vector3(B.x[0], g(), B.z[0]), new T.Vector3(B.x[1], g() + B.h, B.z[1])) }));
    if (townGateStands()) for (const P of TOWN_GATE.piers) { const b = new T.Box3(new T.Vector3(P.x[0], g(), P.z[0]), new T.Vector3(P.x[1], g() + P.h, P.z[1])); if (!b.containsPoint(from)) boxes.push({ m: null, b }); }   // (task TN1, WL1-D5) the gate's two walls
    for (const c of cameraSolids) { const b = new T.Box3().setFromObject(c); if (!b.isEmpty() && b.max.y > g() + .35 && b.distanceToPoint(from) < 16 && !b.containsPoint(from)) boxes.push({ m: (c as T.Mesh).isMesh ? c as T.Mesh : null, b }); }
    return (x, y, z, s) => { let n = 0; const dx = x - from.x, dz = z - from.z, l = Math.hypot(dx, dz) || 1, H = s.hi - s.lo;
      for (const [w, h] of [[0, .2], [0, .55], [0, .9], [-.65, .5], [.65, .5]]) { hRay.origin.copy(from); hRay.direction.set(dx - dz / l * w * s.r, y + s.lo + H * h - from.y, dz + dx / l * w * s.r); const L = hRay.direction.length() - s.r * .5; hRay.direction.normalize();
        if (boxes.some(({ m, b }) => { const at = hRay.intersectBox(b, hHit); if (!at || at.distanceTo(from) > L) return false; if (!m) return true; const d = meshFirstHit(m, hRay, 0, L, .02); return typeof d === 'number' && d < L; })) n++; }
      return n / 5; };
  }
  /** (task WL1, AS1-R22) the stream is closed ground for a thing that stands: a flower's stems rose from the water */
  const overStream = (x: number, z: number, r: number) => { const S = COURT_GARDEN.stream; if (!S) return 0; let d = 99; for (let i = 1; i < S.path.length; i++) { const [ax, az] = S.path[i - 1], [bx, bz] = S.path[i], ux = bx - ax, uz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(ax + ux * u - x, az + uz * u - z)); } const gap = S.width / 2 + S.curb + r - d; return gap > 0 ? Math.min(6, 3 + gap * 2) : 0; };
  function placeAsk(but?: Thing, wide = 0 /* (task WL1) half the width of a wide new thing: what is much smaller is not counted, it makes way */): PlaceAsk {
    const z = o.zip(); view.position.copy(z).add(viewOff); view.updateProjectionMatrix(); view.updateMatrixWorld(true);
    if (clock - stepsAt > 6) { steps = new Map(); stepsAt = clock; }
    const walkable = (x: number, q: number) => { const k = Math.round(x * 4) * 4096 + Math.round(q * 4); let w = steps.get(k); if (w === undefined) steps.set(k, w = o.walkable(x, q)); return w; };
    const folk = (folkAll ?? []).filter(shown).map(f => new T.Vector3().setFromMatrixPosition(f.matrixWorld)).filter(p => Math.hypot(p.x - z.x, p.z - z.z) < 16);
    const A: PlaceAsk = { lens: view, zip: z, ground: g(), walkable, taken: [], folk, canopy: crowns(), bounds: groundAt(z)?.bounds ?? bounds /* (task ST4) */, stands: [{ x: PLAY_LIMITS.gate.at[0], z: PLAY_LIMITS.gate.at[1], r: 1.2 }] /* (task WL1: nothing is stood in the gate's own opening) */ };
    { const G = PLAY_LIMITS.gate.at; view.getWorldDirection(nv); const l = Math.hypot(nv.x, nv.z) || 1, dep = (x: number, q: number) => (x * nv.x + q * nv.z) / l, dg = dep(G[0] - z.x, G[1] - z.z); if (dg >= 2) A.wall = dg + dep(z.x - view.position.x, z.z - view.position.z);
      else { const b = boxIn(view, G[0], g(), G[1], { r: 1.35, lo: 1.7, hi: PLAY_LIMITS.gate.h }); if (b) A.sign = b; } }   // (task WL1) before the gate, what is stood beyond it is behind its walls; under it or past it, its hanging sign and bells hide what is behind them
    A.hid = hidden(A.lens); A.wet = overStream;   // (task WL1)
    for (const t of things) if (!t.gone && t !== but) for (const m of t.members) if (!wide || airy(t.props) || sizeAt(m).r > wide * .45) takeUp(A, m, m.slide?.to ?? m.place ?? m.holder.position); return A;
  }
  function takeUp(A: PlaceAsk, m: Member, p: T.Vector3) { const s = sizeAt(m), b = boxIn(A.lens, p.x, p.y, p.z, s); if (b) A.taken.push(b); if (airy(m.body.props)) return; if (spanning(m.body.props) && s.r > 1.2) { const w = m.holder.rotation.y; for (let k = .5 - s.r; k <= s.r - .4; k += .9) A.stands.push({ x: p.x + Math.cos(w) * k, z: p.z - Math.sin(w) * k, r: .55 }); return; } /* (task WL1: a long flat thing takes the ground it lies on, not a ring round it) */ A.stands.push({ x: p.x, z: p.z, r: s.r }); }
  /** the place for a thing of this size: what flies hangs over heads, what stands stands */
  const placeFor = (A: PlaceAsk, s: Size, p: Props, yaw?: number /* (task WL1) */): Spot => {
    // (task LN1) on a phone the first one hangs a little lower and nearer him: a wide, short picture of the two cannot hold what is 5 m off
    // (task FW1, W1226-FW1-02) and on every screen: he, whoever asked for it and the first thing are one picture (at 16:9 it was made 9 m off, behind the crowd), and never over the water
    const one = madeCount === 0, beside = one ? airy(p) ? Math.max(2.6, s.r + 1.3) : Math.max(4.4, s.r + 2.2) /* (task WL1, AS1-R22: held that near, a house had only the stream to stand in) */ : spanning(p) ? s.r + 2.6 /* (task WL1, WL1-D2: a bridge lies low and flat: made far off, the people hid it) */ : undefined;
    if (spanning(p)) { const z = o.zip(), G = PLAY_LIMITS.gate.at; return placeInView(A, s, { beside, keep: gateBox(), long: { half: s.r, wide: Math.min(.6, s.r * .3), yaws: yaw === undefined ? undefined : [yaw] }, way: [z.x, z.z, G[0], G[1]] }); }   // (task WL1, WL1-R3) it lies on open paving beside the way to the gate
    return airy(p) ? placeInView(A, s, { air: PLAY_ACT_LOOK.overHeads - (one ? .55 : 0), stir: (p.flies ?? 0) >= .5 ? PLAY_ACT_LOOK.circle[1] : .2, beside, wall: one ? 1.5 : undefined /* (task FW1) */, keep: gateBox() /* (task WL1) */ }) : placeInView(A, s, { beside, keep: gateBox() /* (task WL1) */ });
  };
  /** (task WL1, WL1-R4) the place for a new thing, and how much smaller it is made so that it stands whole and clear in the picture (a wide wall of letters was made where nobody saw it) */
  const isGrave = (word: string) => !!graveOf(readWords(o.spec, word).at(-1)?.means ?? word);   // (task WL1, WK1)
  function placeWhole(A: PlaceAsk, s: Size, p: Props, whole = false /* (task WL1, WK1) a grave word is never made smaller */): { p: Spot; k: number } {
    let best = { p: placeFor(A, s, p), k: 1 }, cost = best.p.bad; if (cost < 4 || whole) return best;
    for (let k = .85; k > .6; k *= .85) { const q = placeFor(A, { r: s.r * k, lo: s.lo * k, hi: s.hi * k }, p), c = q.bad + (1 - k) * 3; if (c < cost) { cost = c; best = { p: q, k }; } if (q.bad < 4) break; }
    return best;
  }
  const placeLog: { word: string; at: number[]; bad: number; k: number }[] = [], noteAt = (word: string, w: { p: Spot; k: number }) => { placeLog.push({ word, at: [w.p.x, w.p.y, w.p.z, w.p.yaw ?? 0].map(v => +v.toFixed(2)), bad: +w.p.bad.toFixed(2), k: +w.k.toFixed(2) }); if (placeLog.length > 40) placeLog.shift(); };   // (task WL1) for a probe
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
    const lies = spanning(t.props) || m.creature?.plan === 'wall', ux = Math.cos(m.holder.rotation.y), uz = -Math.sin(m.holder.rotation.y);   // (task WL1) what stands where it stands goes too: a wall and a bridge are lines on the ground
    const under = (p: T.Vector3, r: number) => { const k = lies ? Math.max(.3 - s.r, Math.min(s.r - .3, (p.x - at.x) * ux + (p.z - at.z) * uz)) : 0; return Math.hypot(p.x - at.x - ux * k, p.z - at.z - uz * k) < r + (lies ? .55 : s.r); };
    for (const u of things) { if (u.gone || u === t || airy(u.props) || spanning(u.props)) continue; for (const q of u.members) {
      const p = q.slide?.to ?? q.place ?? q.holder.position, b = boxIn(view, p.x, p.y, p.z, sizeAt(q)); if (q.body.mode === 'follow' || q.body.frozen || q === $.catcher?.m || $.riding?.m === q || !b || (view.position.distanceTo(p) > far && !(s.r >= 1.5 && under(p, sizeAt(q).r)) /* (task WL1) */) || area(b) * 1.6 > area(face)) continue;
      const w = Math.min(b[2], face[2]) - Math.max(b[0], face[0]), h = Math.min(b[3], face[3]) - Math.max(b[1], face[1]); if (w <= 0 || h <= 0 || w * h < area(b) * .15) { if (s.r < 1.5 || !under(p, sizeAt(q).r)) continue; }   // (task WL1)
      const A = placeAsk(u); for (const o2 of u.members) if (o2 !== q) takeUp(A, o2, o2.slide?.to ?? o2.place ?? o2.holder.position);
      const to = placeInView(A, sizeAt(q), { keep: [face, face, face, /* (task WL1) well clear of it */ ...gateBox()] }); q.place = new T.Vector3(to.x, to.y, to.z); q.slide = { from: q.holder.position.clone(), to: q.place }; q.grow = { from: q.holder.scale.x, to: q.grow?.to ?? q.holder.scale.x, t: 0, dur: .6 }; q.body.home.copy(q.place); } }
  }
  // (task ST1) lanterns come along at his sides, an umbrella goes with him and leans over him (kit/company.ts; which words: worlds/first-words-said-looks.ts)
  const keep = company(root, { ground: g, onOpen: () => sfx.pop() });
  const leapUp = () => { const L = (window as unknown as { __vlLeap?: { up: boolean; onTop: boolean; pose: { y: number } } | null }).__vlLeap; return L && (L.up || L.onTop) ? Math.max(0, L.pose.y - g()) : 0; };   // (task ST1) how far his own leap has his feet over the ground
  function tickCompany(dt: number) {
    const list: Kept[] = []; for (const t of things) { const way = t.gone ? undefined : SAID_WAYS[t.word]; if (!way) continue;
      for (const m of t.members) { if (m.body.frozen || m.body.liftedBy || $.riding?.m === m || m === $.catcher?.m || (phase !== 'all' && way.way === 'tag') || (way.way === 'shelter' && m.body.height < 1.2) /* (task ST1) a tiny one shelters nobody: a dozen of them hid Mira's hands */ /* (after the loss a light stands where it was put: the dark is met with it) */) continue;
        const giant = way.way === 'shelter' && m.body.height >= 3, k: Kept = { obj: m.holder, way: giant ? { ...way, after: Infinity } : way /* (task ST1, RAIL2-1) a giant one (the mother umbrella of Mira's game) opens, and then stands where it was put: it goes with nobody */, t: t.t, ground: way.way === 'shelter' ? m.body.on?.y ?? courtY : undefined /* (task ST4) it stays over the ground it was made on */, follows: way.way === 'shelter' && phase === 'all' /* (task ST1) it goes with him, as the lanterns do; after the loss it hangs where it is */ }; list.push(k); if (keep.keeps(k) && m.body.mode !== 'owned') { m.body.mode = 'owned'; m.slide = null; } } }
    const z = o.zip(); keep.tick(dt, list, z, o.camera.position, list.some(k => k.way.way === 'shelter') ? [z, ...(folkAll ?? []).filter(shown).map(f => new T.Vector3().setFromMatrixPosition(f.matrixWorld))] : [], undefined, leapUp());
  }
  const gateOff = new URLSearchParams(location.search).get('gatebox') === '0';   // (task WL1) (A/B: the gate counts for nothing)
  /** (task WL1, LN1-D6) the gate, as it stands in the player's picture: nothing made is stood before it */
  const gateBox = (): Box[] => { const G = PLAY_LIMITS.gate, z = o.zip(); if (gateOff) return []; view.getWorldDirection(nv); const l = Math.hypot(nv.x, nv.z) || 1; if (((G.at[0] - z.x) * nv.x + (G.at[1] - z.z) * nv.z) / l < 2) return [];   // (task WL1, WL1-R1) only while it stands well beyond him: under it or past it, its box fills the picture and nothing made could stand in sight
    const b = boxIn(view, G.at[0], g(), G.at[1], { r: G.r, lo: 0, hi: G.h }); return b ? [b, b] /* (twice: it weighs more than anything else kept clear) */ : []; };
  const measure = (obj: T.Object3D): Size & { cx: number } => { obj.updateMatrixWorld(true); const b = new T.Box3().setFromObject(obj); if (b.isEmpty()) return { r: .5, lo: 0, hi: 1, cx: 0 }; const cx = (b.min.x + b.max.x) / 2, off = Math.abs(cx) > .5 ? cx : 0; return { r: Math.max(b.max.x - off, off - b.min.x, b.max.z, -b.min.z), lo: b.min.y, hi: b.max.y, cx: off }; };
  /** the way the player looks, so a made word reads left to right and a made thing shows its side */
  const sideOn = () => { view.getWorldDirection(nv); return Math.atan2(-nv.x, -nv.z); };
  /** what flies or floats comes back to its own place (the gusts carried a boat off into the tree), a flat thing keeps its face to the player, a bird beats its wings */
  function tickPlaces(dt: number) {
    const c = o.camera.position;
    for (const t of things) { if (t.gone) continue; const flap = PLAY_FLAPS[t.word];
      for (const m of t.members) { const b = m.body, p = m.holder.position; if (b.frozen) continue;
        if (!$.ridePlace.drives(m as any)) /* (task RD1) */ stirMade(m.inner, MADE_MOVES[t.word], { t: t.t, speed: b.speed, mode: b.mode, phase: b.phase });   // (task QM1, AS1-R3) its parts move: wings, neck, legs, tail
        if (flap && b.mode !== 'ground') $.wingsOf(m, flap).forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * Math.sin(t.t * 9 + b.phase) * .7; });
        if (b.mode !== 'hover' && b.mode !== 'float') continue;
        if (m.place) { b.home.x += (m.place.x - b.home.x) * Math.min(1, dt * .8); b.home.z += (m.place.z - b.home.z) * Math.min(1, dt * .8); }
        if (m.creature || PLAY_FACES.includes(t.word)) { const want = Math.atan2(c.x - p.x, c.z - p.z) + Math.sin(t.t * .7 + b.phase) * .3, d = want - (m.face ?? want); m.face = (m.face ?? want) + Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3); m.holder.rotation.y = m.face; if (!m.creature) m.inner.rotation.z = Math.sin(t.t * 1.1 + b.phase) * .12; } } }
  }
  /** (task LN1, GI1-D1: three kites he had made at the dark hung before the lens at the door) what flies or floats keeps out of the player's
   *  own view of him as he walks on: once it is nearer the lens than he is, and over him or large, it darts on ahead of him to a clear place */
  const movedAt = new WeakMap<Member, number>(); let sightAt = 0;
  const signFaces = (): { at: T.Vector3; s: Size }[] => sayingsInWorld.all.flatMap(b => b.group.children.flatMap(q => { const f = q.getObjectByName('saying-face') as T.Mesh | undefined; if (!f) return []; const G = (f.geometry as T.PlaneGeometry).parameters, at = f.getWorldPosition(new T.Vector3()); return at.distanceTo(o.camera.position) < 14 ? [{ at, s: { r: G.width / 2, lo: -G.height / 2, hi: G.height / 2 } }] : []; }));
  const inWay = new WeakMap<Member, number>();   // (task RD1, 26 Dec) how many looks in a row it has stood in the way
  function tickSight(dt: number) {
    const cam = o.camera as T.PerspectiveCamera; if (!cam.isPerspectiveCamera) return;
    for (const t of things) if (!t.gone) for (const m of t.members) { const k = clock - (movedAt.get(m) ?? -9); if (k < .9 && m.place && (m.body.mode === 'hover' || m.body.mode === 'float')) { const q = m.holder.position, e = Math.min(1, dt * 9) /* (task RD1, 26 Dec) out of his way in half a second */; q.x += (m.place.x - q.x) * e; q.z += (m.place.z - q.z) * e; q.y += (m.place.y - q.y) * e; } }
    if (clock < sightAt) return; sightAt = clock + .12;
    // (task RD1, 26 Dec) he rides: what else he made and passes slides off to the nearer side, out of the line from the lens to him
    if ($.riding?.steered && !hushed) { const z = o.zip(), c = cam.position, dx = z.x - c.x, dz = z.z - c.z, l = Math.hypot(dx, dz) || 1;
      for (const t of things) if (!t.gone && t.t > .9 && airy(t.props)) for (const m of t.members) { const b = m.body, p = m.holder.position, s = sizeAt(m); if ($.riding.m === m || b.frozen || (b.mode !== 'hover' && b.mode !== 'float') || clock - (movedAt.get(m) ?? -9) < .55 || !inTheWay(cam, z, p, s)) continue;
        const w = ((p.x - z.x) * -dz + (p.z - z.z) * dx) / l, far = (w < 0 ? -1 : 1) * Math.max(Math.abs(w) + 1.5, s.r + 3) - w; settleAt(m, { x: p.x - dz / l * far, y: p.y, z: p.z + dx / l * far }); movedAt.set(m, clock); } return; }
    if (detail || glide.active || $.crossing || $.riding || hushed || shutIn() || $.inwardPlace.open || (window as any).__vlFilm?.playing || (window as any).__vlRun?.phase === 'scene') return;
    const z = o.zip(); let A: PlaceAsk | null = null, keep: Box[] = [];
    for (const t of things) { if (t.gone || t.t < .9 || !airy(t.props)) continue;
      for (const m of t.members) { const b = m.body; if (b.frozen || (b.mode !== 'hover' && b.mode !== 'float') || m === $.catcher?.m || clock - (movedAt.get(m) ?? -9) < .55 /* (task RD1, 26 Dec; was 1.4: chosen while the view was still going round, it stood in the way for seconds) */) continue; if (!inTheWay(cam, z, m.holder.position, sizeAt(m))) { inWay.delete(m); continue; }
        const seen = (inWay.get(m) ?? 0) + 1; inWay.set(m, seen); if ($.ridePlace.rests(m) && seen < 5) continue;   // (task RD1, 26 Dec) a mount at rest too, once the lens has come back from the ride
        tickView(); if (!viewed) return;
        A = placeAsk(t); for (const q of t.members) if (q !== m) takeUp(A, q, q.place ?? q.holder.position);
        // what he reads and what he has come to stay in the open
        keep = signFaces().map(f => boxIn(view, f.at.x, f.at.y, f.at.z, f.s)).filter((x): x is Box => !!x); for (const P of $.problems) if (!P.solved && P.p.id === 'door') { const q = boxIn(view, P.p.at[0], g(), P.p.at[2], { r: .9, lo: 0, hi: 2.4 }); if (q) keep.push(q); }
        const p = placeInView(A, sizeAt(m), { air: PLAY_ACT_LOOK.overHeads, stir: b.mode === 'hover' ? PLAY_ACT_LOOK.circle[1] : .2, wall: 1.5, keep }), sz = sizeAt(m); cam.getWorldDirection(nv); const fl = Math.hypot(nv.x, nv.z) || 1, fx = nv.x / fl, fz = nv.z / fl;
        // (task RD1, 26 Dec) that place, asked again of the lens as it stands now; in the way still, it goes beyond him and to a side
        if (inTheWay(cam, z, p, sz)) for (const [f, w] of [[2.5, 1], [2.5, -1], [5, 1], [5, -1], [8, 0]]) { const b2 = { x: z.x + fx * (f + sz.r) - fz * w * (sz.r + 1.2), y: Math.max(p.y, g() + PLAY_ACT_LOOK.overHeads - sz.lo), z: z.z + fz * (f + sz.r) + fx * w * (sz.r + 1.2) }; if (!inTheWay(cam, z, b2, sz)) { Object.assign(p, b2); break; } }
        inWay.delete(m); settleAt(m, p); signs.stays(b); movedAt.set(m, clock); } }
  }
  /** (task CM2, AV5 D 328: the bells he had made stood across him, a metre from the lens) what he made that stands on the ground and comes between the lens and him, right by
   *  the lens, draws in to nothing and comes out again once the lens is past it (what flies moves aside: `tickSight`) */
  const lowK = new Map<Member, { k: number; off: boolean }>();
  function tickLow(dt: number) {
    const cam = o.camera as T.PerspectiveCamera, z = o.zip(), c = cam.position; if (!cam.isPerspectiveCamera) return;
    const own = !detail && !glide.active && !$.crossing && !$.riding && (window as any).__vlRun?.phase !== 'scene' && !(window as any).__vlFilm?.playing, dz = Math.hypot(z.x - c.x, z.z - c.z);
    for (const t of things) for (const m of t.members) { const h = lowK.get(m), p = m.holder.position, r = Math.max(m.body.radius, sizeAt(m).r); if (!h && (!own || airy(t.props) || r > 2 || m.body.squashed)) continue;
      const d = Math.hypot(p.x - c.x, p.z - c.z), ahead = ((p.x - c.x) * (z.x - c.x) + (p.z - c.z) * (z.z - c.z)) / Math.max(.1, dz), off = own && !t.gone && d < dz - .2 && ahead > -.2 && d < (h?.off ? 1.8 : 1.4) + r * .6 && Math.sqrt(Math.max(0, d * d - ahead * ahead)) < r + (h?.off ? .7 : .45) + (d < 1.5 + r * .6 ? Math.max(0, ahead) * .8 : 0);   // (task QM1, WL1-R14, PL1-R10; CM2's line) right by the lens the picture is wider than the thing
      if (!h && !off) continue; const q = h ?? { k: 1, off }; q.off = off; q.k = Math.max(0, Math.min(1, q.k + (off ? -dt / .2 : dt / .3))); if (!h) lowK.set(m, q);
      const e = q.k * q.k * (3 - 2 * q.k); m.inner.scale.setScalar(Math.max(.001, e)); m.inner.visible = q.k > 0; if (!off && q.k >= 1) lowK.delete(m); }
  }
  // (task QM1, QM1-R1: a frame of a second as the first made thing came whole) kit/compile.ts draws a thing with copies of its paints and hands its own back at the end; nobody had
  // (task QM1) asked for their programs, so that frame built them. A twin too small to be seen carries them while it comes: kit/program-gate.ts links what arrives in the background.
  // (task QM1) And before he has made anything one thing of each kind of paint is brought the same way, so the first word finds them ready
  const warm = new T.Group(), warmFirst = ['kite', 'dragon', 'star', 'house']; warm.name = 'play-warm'; root.add(warm); let warmAt = .2;   // (task QM1, QM1-R1)
  function twin(b: T.Object3D) { const c = b.clone(true); c.scale.setScalar(1e-4); c.position.copy(o.zip()); c.traverse(x => { x.frustumCulled = false; }); c.userData.until = clock + 8; warm.add(c); }   // (task QM1, QM1-R1)
  function tickWarm() {   // (task QM1, QM1-R1)
    for (const c of warm.children.slice()) if (clock > c.userData.until) warm.remove(c);   // (task QM1, QM1-R1)
    if (!warmFirst.length || clock < warmAt || phase !== 'all') return; warmAt = clock + .3; const r = readFree(o.spec, warmFirst.shift()!, { known: allKnown }); if (r.thing && madeCount === 0) { const b = o.buildThing({ ...r, count: 1 } as FreeRead).body; if (new URLSearchParams(location.search).get('mark') !== '0') dressMade(b, MADE_MARK, MADE_MARK_PLACES[r.thing]); twin(b); /* (task MW1) the paints it will wear */ };   // (task QM1, QM1-R1)
  }   // (task QM1, QM1-R1)
  // Two short reaction shots. Keep both subjects in frame, including an airborne first creation.
  // The shot ends on movement, another making or a directed scene. Never steer the player.
  let detail: { start: number; origin: T.Vector3; axis: T.Vector3; thing?: Thing; letters?: Block[]; answered?: boolean; /** (task CM2) the answer: the lens's way from him, how far, and the two it holds */ close?: { n: T.Vector3; D: number; at: number ; far?: number } | null; /** (task CM2) */ near?: { i: number; ran: number; best: number; to: { n: T.Vector3; D: number; at: number; far?: number } | null }; lens?: T.Vector3; from?: [number, number];
    /** (task QM1, CM2-R2) the side being chosen, one weighed a frame: how many are in, the best so far, the frame it last ran in, when it began, where the thing was then */ pick?: { i: number; best: number; side: [number, number]; ran: number; since: number; p: T.Vector3 } } | null = null;
  let framedLetters = false;
  // (task HT1, AV4-F09) the lens goes to the first making's shots, between them and back to the player's view in one eased move each, never a cut
  // (its place under everything else: `frameMaking()`, the hook after the game's camera). MAKING: the shots' clock and the glides' lengths, s
  const glide = createLensGlide(o.camera as T.PerspectiveCamera, o.zip), MAKING = { /** (task FW1) somebody waits to judge it: the lens lets go sooner, and what they say is said in a picture of its own */ judged: 3, /** (task CM2) the lens holds still at least this long, and until the thing has grown (s) */ arrive: 1.2, answer: 3, end: 5.8, into: 1, across: 1.3, back: 1.1, over: .5, /** (task CM2) the lens's turn round him, most degrees a second; the letters' shot: how long (s) it goes in, and stands */ rate: 125, letters: .9, lettersEnd: 2.9 }; let glideDt = 0;
  // (task HT1) the film's crowd stands round him in its last picture: they walk off, and are gone once out of the picture
  let noting = false; const lastF = new T.Frustum(), lastM = new T.Matrix4(), lastB = new T.Sphere(new T.Vector3(), .8), inLast = (c: T.Object3D) => { const k = o.camera; lastF.setFromProjectionMatrix(lastM.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); c.getWorldPosition(lastB.center).y += .9; return new URLSearchParams(location.search).get('ask') === '0' || lastF.intersectsSphere(lastB); };   // (task FW1)
  let castObj: T.Object3D | null = null; const crowd = createTillUnseen({ pace: 2.1 /* (task ST1) was 1.5: they were still large in the first view as he was given to the player */, turn: 7, open: (x, z) => o.walkable(x, z), mover: c => noting && !inLast(c) ? undefined /* (task FW1, P4) whom the film's last picture did not hold has gone with it: one walked across the lens as he was handed over */ : c.userData.handsOver && new URLSearchParams(location.search).get('ask') !== '0' ? undefined /* (task FW1) the court's own stands there in the same frame */ : c.userData.person as Mover | undefined,
    group: () => { if (!castObj) { let top: T.Object3D = o.root; while (top.parent) top = top.parent; castObj = top.getObjectByName('film-cast') ?? null; } return castObj; } });
  /** (task PL1, P09) he speaks while his first making is being shown: the lens goes back to him, in its own eased move */
  function leaveShot() { if (!detail?.thing) return; detail = null; clearLens(null); glide.start(MAKING.back, MAKING.over, undefined, MAKING.rate /* (task CM2) */); }   // (task PL1)
  function frameMaking(shot?: { pos: T.Vector3; look: T.Vector3 }) {   // (task HT1: the glide lies over whatever the shots below say)
    if (shot) { const r = frameShots(shot); if (r && detail?.thing) clearLens(shot.pos, 2.4); return r; }   // (task CM2) a place words are met, right by the lens, is not drawn: the streamer's reed stood before him
    const held = frameShots(); if ((window as any).__vlRun?.phase === 'scene') glide.stop();
    if (glide.active) (window as unknown as { __vlCourtScene?: { release(): void } }).__vlCourtScene?.release();   // (a passer-by does not take the lens in the middle of the move)
    const moved = glide.after(Math.min(.1, glideDt) /* (the film's minute is not the move's) */); crowd.tick(o.camera as T.PerspectiveCamera, Math.min(.1, glideDt)); glideDt = 0; const overEdge = !held && !moved && $.edge.frame(o.camera as T.PerspectiveCamera); /* (task PB1) */ return held || moved || overEdge;
  }
  /** (task CM2) the lens `D` m from him along `n`, at his chest: where it stands, what it looks at, and by how much the two do not fit (0: they do) */
  function bothFrom(z: T.Vector3, m: Member, cam: T.PerspectiveCamera, n: T.Vector3, D: number) {
    const V = cam.fov * Math.PI / 180, H = 2 * Math.atan(Math.tan(V / 2) * cam.aspect), p = m.holder.position, S = sizeAt(m), at = z.clone().addScaledVector(n, D).setY(z.y + 1.15), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
    const d = Math.max(.4, Math.hypot(p.x - at.x, p.z - at.z)), hz = Math.atan2(z.x - at.x, z.z - at.z), hp = wrap(Math.atan2(p.x - at.x, p.z - at.z) - hz), rp = Math.atan2(S.r + .1, d), rz = Math.atan2(.42, D), sg = hp < 0 ? -1 : 1;
    const left = -rz, right = Math.abs(hp) + rp, top = Math.max(Math.atan2(p.y + Math.max(S.hi, m.body.height) + .1 - at.y, d), Math.atan2(z.y + 1.85 - at.y, D)), foot = Math.min(Math.atan2(z.y + .95 - at.y, D), Math.atan2(p.y + S.lo - at.y, Math.max(.3, d - S.r)));
    const over = Math.max(0, right - left - H * .84) + Math.max(0, top - foot - V * .82) + Math.max(0, S.r + .8 - d), yaw = hz + sg * (left + right) / 2, tilt = Math.max(-.3, Math.min(.5, Math.max((top + foot) / 2, top - V * .45)));
    return { at, look: at.clone().add(new T.Vector3(Math.sin(yaw), Math.tan(tilt), Math.cos(yaw))), over, apart: Math.abs(hp) - rp - rz };
  }
  /** (task CM2) the answer: along the line the lens already stands on (`to`), as near as holds him and what he made in one picture. Null: it stays where it is */
  function closeOnBoth(z: T.Vector3, m: Member, cam: T.PerspectiveCamera, to: T.Vector3, far: number) {
    const p = m.holder.position, who = (folkAll ?? []).filter(shown).map(f => nv.setFromMatrixPosition(f.matrixWorld).clone()).filter(f => f.distanceTo(z) < 6);
    for (let D = Math.max(1.7, far * .6) /* (a small move) */; D <= far - .4; D += .15) { const v = bothFrom(z, m, cam, to, D);
      if (v.over > .02 || v.apart < .02 || Math.hypot(p.x - v.at.x, p.z - v.at.z) < sizeAt(m).r + .8 + ((m.body.props.flies ?? 0) >= .5 ? PLAY_ACT_LOOK.circle[1] * 2 : 0) /* (task QM1, AS1-R38) its circle passes the lens */ || who.some(f => Math.hypot(f.x - v.at.x, f.z - v.at.z) < 1.1)) continue;
      if (barred(v.at, z, p)) return null; return { n: to.clone(), D: Math.min(far, D + .3), at: clock }; }
    return null;
  }
  /** (task CM2) how many lines from a lens at `c` to him and to what he made are crossed by something standing (a crook with its line, a trunk: they stood across the first making's picture) */
  interface Stood { q: T.Mesh; at: T.Vector3; r: number; one: boolean /* one of many alike: a stand-in with its own place */ }   // (task QM1, CM2-R2)
  let standing: Stood[] | null = null; const cRay = new T.Ray(), cBox = new T.Box3(), cHit = new T.Vector3(), cMat = new T.Matrix4() /* (task QM1, CM2-R2) */;
  /** (task QM1, CM2-R2: the picture froze for a quarter of a second at the first making) what stands round him, gathered a little a frame before he has made anything, each one's
   *  search tree built with it; gathered again where he has walked on, and kept until the answer has been shown */
  let gathering: Generator<void, void, void> | null = null; const stoodAt = new T.Vector3(1e6, 0, 0), stillAt = new T.Vector3(1e6, 0, 0); let stillFor = 0, stoodNow = ''; const stoodSlow: [number, string][] = [];   // (task QM1, CM2-R2) (stoodSlow: the steps of the gathering that took over 4 ms, for its probe)
  let soFar: Stood[] = [];   // (task QM1, QM1-R4) what is gathered and has its tree, while the rest is still coming
  function* gatherStanding(z: T.Vector3): Generator<void, void, void> {   // (task QM1, CM2-R2)
    const out: Stood[] = [], own = o.root; soFar = []; /* (task QM1, QM1-R4) */ stoodAt.copy(z); let top: T.Object3D = root, n = 0; while (top.parent) top = top.parent; const todo = [top]; stoodNow = 'walk';   // (task QM1, CM2-R2)
    while (todo.length) { const x = todo.pop()!; if (++n % 12 === 0) yield; if (!x.visible || x === own || x.userData.person || x.name === 'painted-life' || x.name === 'lake-wall-sheet' /* (task QM1, QM1-R3) 54 ms of tree for a flat grid: its shape is made on the card, so its triangles are not where it is seen */) continue; const q = x as T.Mesh, M = q.material as T.Material | undefined;   // (task QM1, CM2-R2)
      if (q.isMesh && !(q as T.SkinnedMesh).isSkinnedMesh /* (task QM1, QM1-R6: every vertex of a body was worked out, and thrown away) */) { yield; stoodNow = 'box ' + (q.name || q.parent?.name || '?'); }   // (task QM1, QM1-R3) one box a step
      if (q.isMesh && !(q as T.SkinnedMesh).isSkinnedMesh /* (task QM1, QM1-R6) */ && M && !Array.isArray(M) && !M.transparent && q.geometry?.getAttribute('position') && (q.geometry.index?.count ?? q.geometry.getAttribute('position').count) * ((q as T.InstancedMesh).count ?? 1) < 240000 && cBox.setFromObject(q).distanceToPoint(stoodAt) < 8.5) {   // (task QM1, CM2-R2)
        if (!q.geometry.boundingSphere) q.geometry.computeBoundingSphere(); const B = q.geometry.boundingSphere!, I = q as T.InstancedMesh; if (!I.isInstancedMesh) out.push({ q, at: new T.Vector3(), r: 0, one: false });   // (task QM1, CM2-R2)
        else for (let i = 0; i < I.count; i++) { if (i % 60 === 59) yield; I.getMatrixAt(i, cMat); cMat.premultiply(I.matrixWorld); const r = B.radius * cMat.getMaxScaleOnAxis(); cHit.copy(B.center).applyMatrix4(cMat); if (r < .004 || cHit.distanceTo(stoodAt) - r > 8.5) continue; const m = new T.Mesh(I.geometry, I.material); m.matrixWorld.copy(cMat); out.push({ q: m, at: cHit.clone(), r, one: true }); } }   // (task QM1, CM2-R2: a ray asked every lantern in the city one by one)
      todo.push(...x.children); }   // (task QM1, CM2-R2: 7 m, and what he may walk before it is gathered again)
    cRay.direction.set(0, 1, 0); for (const s of out) { yield; const q = s.q; stoodNow = 'tree ' + (q.name || q.parent?.name || '? of ' + (q.geometry.index?.count ?? q.geometry.getAttribute('position').count) / 3); cRay.origin.copy(stoodAt); cRay.direction.set(0, 1, 0); /* (the lines asked meanwhile use this ray too) */ meshFirstHit(q, cRay, 0, .01, .02); soFar.push(s); /* (task QM1, QM1-R4) */ }   // (task QM1, CM2-R2)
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
    const has = standing ?? soFar;   // (task QM1, QM1-R4) where not all was gathered in time, the side is chosen from what is there: it was all finished in one frame
    for (const s of has) if (!s.one) { const B = s.q.geometry.boundingSphere!; s.at.copy(B.center).applyMatrix4(s.q.matrixWorld); s.r = B.radius * s.q.matrixWorld.getMaxScaleOnAxis(); }   // (task QM1, CM2-R2: as it stands now)
    const crossed = (x: number, y: number, w: number, side: number) => { cRay.origin.copy(c); cRay.direction.set(x - c.x, y - c.y, w - c.z); const L = cRay.direction.length(); cRay.direction.divideScalar(L); cRay.origin.x += cRay.direction.z * side; cRay.origin.z -= cRay.direction.x * side;
      const O = cRay.origin, D = cRay.direction; return has /* (task QM1, QM1-R4) */.some(({ q, at, r }) => { const u = Math.max(0, Math.min(L, (at.x - O.x) * D.x + (at.y - O.y) * D.y + (at.z - O.z) * D.z)), dx = O.x + D.x * u - at.x, dy = O.y + D.y * u - at.y, dq = O.z + D.z * u - at.z; if (dx * dx + dy * dy + dq * dq > r * r * 1.01) return false;   // (task QM1, CM2-R2: only what the line comes near)
        const d = meshFirstHit(q, cRay, 0, L - .5, .02); return typeof d === 'number' && d < L - .5; }); };   // (task QM1, CM2-R2)
    let n = 0; for (const [x, y, w] of [[z.x, z.y + .45, z.z], [z.x, z.y + 1.2, z.z], [p.x, p.y + .4, p.z], [(z.x + p.x) / 2, z.y + 1.1, (z.z + p.z) / 2]]) for (const side of [-.12, .12]) if (crossed(x, y, w, side)) n++;
    // (a lamp's thin crook stood between the two at 1920, on neither's line: the space between them is looked through too)
    for (let i = 1; i < 24; i++) { const u = i / 24; if (crossed(z.x + (p.x - z.x) * u, z.y + 1.6, z.z + (p.z - z.z) * u, 0)) { n += 2.5; break; } }
    return n;
  }
  function frameShots(shot?: { pos: T.Vector3; look: T.Vector3 }) {
    if (!shot && $.ridesOn && (o.camera as T.PerspectiveCamera).isPerspectiveCamera && $.ridePlace.lens(o.camera as T.PerspectiveCamera)) return true;   // (task RD1) the lens of a ride
    // The run owns the first creation. Only loose letters use the post-camera hook.
    if ($.crossing && !shot && (o.camera as T.PerspectiveCamera).isPerspectiveCamera) return $.frameCrossing(o.camera as T.PerspectiveCamera);
    if (!detail) { clearLens(null); return false; }
    if (!!shot !== !!detail.thing) return false;
    const { origin, axis, thing, letters } = detail, elapsed = clock - detail.start;
    const z = o.zip(), cam = o.camera as T.PerspectiveCamera;
    if (!cam.isPerspectiveCamera || (window as any).__vlRun?.phase === 'scene' ||
        z.distanceToSquared(origin) > .16 || elapsed > (thing ? (window as unknown as { __vlFirstAsk?: { judging: boolean } | null }).__vlFirstAsk?.judging ? MAKING.judged /* (task FW1) */ : MAKING.end /* (task HT1: 3.4; the moves take their share) */ : MAKING.lettersEnd /* (task CM2: 2.3) */) ||
        (thing && (phase !== 'all' || thing.gone || !thing.members.length)) || (letters && phase !== 'lost')) {
      if ((window as any).__vlRun?.phase !== 'scene' && (!thing || detail.from) /* (task QM1, CM2-R2) the lens had not left him yet */) glide.start(MAKING.back, thing ? MAKING.over : 0, undefined, MAKING.rate);   // (task HT1; task CM2: the letters' shot too, it was left by a cut)
      detail = null; clearLens(null); return false;
    }
    const aim = z.clone(), tan = Math.tan(cam.fov * Math.PI / 360);
    if (thing && shot) {
      const m = thing.members[0], p = m.holder.position;
      // (task CM2, D1222-05, AV5 P 85-89, D 106-110: at 844 the answer was his face alone, at 1920 there was none) the answer to it: the lens goes in along its
      // own line, as near as holds him and what he made in one picture; no second side, no face alone
      // (task CM2, the board's first making) the lens stands still, in the player's own picture, until the thing has arrived; then one small move, in along its own line or a
      // little to one side of it, to hold him and what he made. Where nothing nearer holds both, it stays: the thing was given its place in this picture (placeInView)
      if (!detail.close) {
        if (detail.answered || elapsed < MAKING.arrive || (m.grow && m.grow.t < m.grow.dur) || (!standing && elapsed < MAKING.arrive + .8)) return false;
        const C = detail.near ??= { i: 0, ran: -1, best: 1e9, to: null }; if (C.ran === clock) return false; C.ran = clock;   // (one way a frame: asking what stands there is dear)
        const a = [0, .35, -.35, .7, -.7][C.i++], off = new T.Vector3(cam.position.x - z.x, 0, cam.position.z - z.z), far = off.length(), c = closeOnBoth(z, m, cam, off.normalize().applyAxisAngle(new T.Vector3(0, 1, 0), a), far);
        if (c && c.D + Math.abs(a) * 2 < C.best) { C.best = c.D + Math.abs(a) * 2; C.to = { ...c, far }; }
        if (C.i < 5) return false; detail.answered = true; if (!C.to) { if ((window as unknown as { __vlFirstAsk?: { judging: boolean } | null }).__vlFirstAsk?.judging) detail.start = clock - MAKING.judged - .01; return false; } /* (task FW1, AP1-02) no nearer picture of it: the judging's own begins at once */
        detail.close = C.to; detail.from = [1, 0]; detail.start = clock; glide.start(MAKING.across, 0, undefined, MAKING.rate); }
      if (detail.close) {
        if (detail.close) { const c = detail.close; let v = bothFrom(z, m, cam, c.n, c.D);
          /* (it rises and drifts on: the lens gives way rather than lose either of them at the edge) */ if (v.over > 0) { c.D = Math.min(c.far ?? 9, c.D + Math.min(.1, clock - c.at) * .9) /* (never further off than the player's own lens stood: backing away from a dragon it went in under the arch, QM1-D3) */; v = bothFrom(z, m, cam, c.n, c.D); } c.at = clock; shot.pos.copy(v.at); shot.look.copy(v.look); return true; }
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
          pitch = Math.min(Math.max(aTop, aHead) /* (task QM1, QM1-D1: beside a thing lower than he is the lens looked at the paving) */ - vf * .44, aHead + vf * .36 /* (task LN1: .42, .28) */);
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
    const cam = o.camera as T.PerspectiveCamera, m = t.members[0]; if (!nearUp || !m || !cam.isPerspectiveCamera) return; if (t.members.length !== 1 || !airy(t.props)) { standNear(t, cam); return; }   // (task QM1, CM2-R6)
    const z = o.zip(), s = sizeAt(m), tall = (s.hi - s.lo) / 2, tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect; cam.updateMatrixWorld(); nv.copy(z).setY(z.y + 1.4).project(cam); const side = nv.x > 0 ? -1 : 1, open = 1 - (.25 - Math.abs(nv.x)) /* from the picture's edge to his shoulder, in half widths */;
    const dz = Math.hypot(z.x - cam.position.x, z.z - cam.position.z), deep = Math.max(dz + 1.2, s.r / (open * .36 * th), tall / (.62 * tv)); if (deep > 9) return;
    const p = new T.Vector3(side * (1 - open / 2) * th * deep, .06 * tv * deep, -deep).applyMatrix4(cam.matrixWorld); p.y = Math.max(g() + .3 - s.lo, p.y - (s.hi + s.lo) / 2);
    nearMade.push({ m, home: m.place?.clone() ?? m.holder.position.clone().setY(g() + (m.body.mode === 'hover' ? m.body.hoverH : 1.6)) }); settleAt(m, p); m.holder.position.copy(p); m.holder.visible = true;
  }
  /** (task QM1, CM2-R6: "a house" and "two kites" as the first word aloud were made out of his close picture) what stands, and more than one of anything, side by side in the open side of that
   *  picture, a little beyond him; what stands goes to its own place when the shot is over, as the kite does */
  function standNear(t: Thing, cam: T.PerspectiveCamera) {   // (task QM1, CM2-R6)
    const z = o.zip(), air = airy(t.props), tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect, ms = t.members.slice(0, 5); cam.updateMatrixWorld(); nv.copy(z).setY(z.y + 1.4).project(cam); const side = nv.x > 0 ? -1 : 1, open = 1 - (.25 - Math.abs(nv.x)), mid = side * (1 - open / 2);   // (task QM1, CM2-R6)
    const S = ms.map(m => sizeAt(m)), wide = S.reduce((a, s) => a + s.r * 2 + .15, -.15), tall = Math.max(...S.map(s => s.hi - s.lo)), dz = Math.hypot(z.x - cam.position.x, z.z - cam.position.z); cam.getWorldDirection(nv); const l = Math.hypot(nv.x, nv.z) || 1, fx = nv.x / l, fz = nv.z / l;   // (task QM1, CM2-R6)
    const fits = Math.max(dz + 1.2, wide / 2 / (open * .42 * th), tall / (1.5 * tv)); let at: T.Vector3[] | null = null;   // (task QM1, CM2-R6)
    for (let deep = fits; deep < fits + 5 && deep < 14 && !at; deep += .4) { let x = mid * th * deep - wide / 2; at = S.map(s => { const c = x + s.r; x += s.r * 2 + .15; return new T.Vector3(cam.position.x + fx * deep - fz * c, g(), cam.position.z + fz * deep + fx * c); }); if (!air && !at.every((p, i) => o.walkable(p.x, p.z) && o.walkable(p.x + fx * S[i].r * .6, p.z + fz * S[i].r * .6))) at = null; else if (air) at.forEach((p, i) => { p.y = Math.max(g() + .3 - S[i].lo, cam.position.y + .06 * tv * deep - (S[i].hi + S[i].lo) / 2); }); }   // (task QM1, CM2-R6)
    if (!at) return; ms.forEach((m, i) => { const p = at![i]; nearMade.push({ m, home: m.place?.clone() ?? m.holder.position.clone() }); if (m.body.mode !== 'follow') settleAt(m, p); m.holder.position.copy(air ? p : p.clone().setY(m.holder.position.y)); m.holder.visible = true; });   // (task QM1, CM2-R6)
  }
  function clearOf(lens: T.Vector3 | null, within = 0) {
    nearUp = !!lens; if (!lens) for (const q of nearMade.splice(0)) if (things.some(t => !t.gone && t.members.includes(q.m))) { if (q.m.body.mode === 'follow') continue; settleAt(q.m, q.home); movedAt.set(q.m, clock); if (q.m.place) q.m.holder.position.copy(airy(q.m.body.props) ? q.m.place : q.m.place.clone().setY(q.m.holder.position.y)); q.m.face = undefined; }   // (task CM2) (task QM1, CM2-R18: on the frame of the cut it is at its own place and turned to the lens; it eased home edge-on)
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
    for (const S of $.sources) { hide(S.obj, S.at); hide(S.word, S.at); }
    for (const d of $.drifts) hide(d.m, d.m.position);
  }
  let regained = false;   // (task WO1) his words came back when the seal opened
  let madeCount = 0, freeT = 0, madeAt = 0;   // (21 Dec) seconds of real play with all his words (the film does not count), and when he last made
  let dropCost = 0, dropPeak = 0;   // (ms the last word's place and landing took, over all its frames, and in the dearest one: measures for the probes)
  /** (task SW3) the player's own view as it last stood still behind him, along his heading and across it (m); `ownStill`: frames it has stood so */
  let ownView: { back: number; side: number; up: number; df: number; dr: number; dy: number; fov: number } | null = null, ownStill = 0; const ownWas = new T.Vector3(), ownNow = new T.Vector3(), ownDir = new T.Vector3();
  function tickOwnView() {
    const eye = o.camera as T.PerspectiveCamera, z = o.zip(), { fx, fz, own } = heading(); eye.getWorldDirection(ownDir);
    const bx = eye.position.x - z.x, bz = eye.position.z - z.z, back = bx * fx + bz * fz, side = -bx * fz + bz * fx, fl = Math.hypot(ownDir.x, ownDir.z) || 1, df = (ownDir.x * fx + ownDir.z * fz) / fl; ownNow.set(back, side, eye.position.y - z.y);
    const still = own && !detail && !$.crossing && back < -.5 && Math.hypot(bx, bz) < 4.5 && df > .97 && ownNow.distanceTo(ownWas) < .012; ownWas.copy(ownNow); ownStill = still ? ownStill + 1 : 0;
    if (ownStill > 20) ownView = { back, side, up: ownNow.z, df: ownDir.x * fx + ownDir.z * fz, dr: -ownDir.x * fz + ownDir.z * fx, dy: ownDir.y, fov: eye.fov };
  }
  // ── where a dropped word lies (task SW2; task SW3: weighed a slice a frame, city/word-place.ts) ──
  /** what the weighing needs to know, gathered now, for a word of `n` letters; `lens`: the player's own view stands where the picture is drawn */
  function gather(n: number, sizes: number[], z: T.Vector3, fx: number, fz: number, own: boolean, asIs = false): { ask: Ask; real: boolean; front: typeof $.sources } {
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
    const front: typeof $.sources = [];   // (task LN1, CR2-01) what draws in once the word lands
    const over: Over[] = [], ball = (x: number, y: number, q: number, r: number) => { const s = see(x, y, q); if (s.d > .1 && s.d < P.far + 3 && Math.abs(s.x) < 1.1 + r * tx / s.d) over.push({ ...s, r, w: Math.min(1, Math.max(P.thin, r * 2 / S)) }); };
    for (const Q of $.sources) { if (Math.hypot(Q.at.x - z.x, Q.at.z - z.z) > P.far + 4) continue; const from = over.length;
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
    const old = blocks.blocks.map(b => ({ x: b.m.position.x, z: b.m.position.z, r: S * Math.min(b.k ?? 1, b.to ? 1 : PLAY_STONES.settle.to) / 2 })), pg = $.groundPage && $.pageState === 'ground' ? $.groundPage.position : null;
    // (task SW3: GARDEN lay half in the arch's dark, which is no thing the lens's depth knows of) nor into what still stands in the way
    const shut = $.problems.filter(Q => !Q.solved && Q.p.block[1] > Q.p.block[0]).map(({ p: { block: [x0, x1, z0, z1] } }) => new T.Box3(new T.Vector3(x0 - .4, -9, z0 - .4), new T.Vector3(x1 + .4, 9, z1 + .4)));
    return { real, front, ask: { n, sizes, block: S, pitch: blocks.pitch, z: z.clone(), fx, fz, lens, over, low: [...low, ...shut], folk, old, page: pg ? { x: pg.x, z: pg.z } : null, keep, edge: P.edge - (real ? 0 : ownView ? .04 : .15), walkable: o.walkable, known: groundKnown(), depth: null } };
  }
  // (asking the ground is the dearest part: its answers are kept until something opens or shuts, half a minute at most)
  let known = new Map<number, boolean>(), knownFor = '', knownAt = -99;
  const groundKnown = () => { const now = `${phase} ${$.trap.state} ${$.solvedCount}`; if (now !== knownFor || clock - knownAt > 30) { known = new Map(); knownFor = now; knownAt = clock; } return known; };
  interface Falling { chars: string[]; then?: () => void; dry?: boolean }
  const falling: Falling[] = []; let placing: { word: Falling; run: Generator<void, void, void> } | null = null, sliceEnd = 0, eyes: LensDepth | null = null, rehearsed = false, warmed = false, swept: T.Object3D[] | null = null;
  const spent = () => performance.now() > sliceEnd;
  const debugOf = () => (window as unknown as { __vlDebug?: { renderer?: T.WebGLRenderer }; __vlSceneDepth?: () => T.Texture | null });
  function* placeWord(word: Falling, again = false): Generator<void, void, void> {
    const P = PLAY_STONES.place, n = word.chars.length, { fx, fz, own } = heading(), z = o.zip(), size = Math.max(P.least, Math.min(1, P.fit / n));
    const { ask, real, front } = gather(n, size > P.least ? [size, P.least] : [size], z, fx, fz, own, again); yield;
    // what the lens sees, from the last picture drawn (only while that lens is the player's own); a few frames at most
    if (eyes) { let view: Ask['depth'] = null, done = false; void eyes.read(debugOf().__vlSceneDepth?.(), o.camera as T.PerspectiveCamera).then(v => { view = v; done = true; }); for (let i = 0; i < 6 && !done; i++) yield; if (view && !real) view = yield* (view as NonNullable<Ask['depth']>).to(ask.lens.vp, spent); ask.depth = view; if (spent()) yield; }
    // (task QM1, PL1-R4: at the shut door OPENDOOR fell behind it, where nobody sees it) there the places are counted from 2 m behind him, so a row can lie beside him on the court's floor
    const shut = $.problems.find(Q => Q.p.id === 'door' && !Q.solved && Math.hypot(z.x - Q.p.at[0], z.z - Q.p.at[2]) < Q.p.reach), from = shut ? { ...ask, z: z.clone().addScaledVector(nv.set(fx, 0, fz), -2) } : ask;   // (task QM1, PL1-R4)
    const it = findPlace(from /* (task QM1, PL1-R4) */, spent); let r = it.next(); while (!r.done) { yield; r = it.next(); }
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
  const folded = new Set<typeof $.sources[number]>(), foldK = new Map<typeof $.sources[number], number>();
  /** (task WL1, SM1-D1, W14) the silk streamer falls slack beside its reed while a scene has the picture, and whenever it would hang between the
   *  lens and him: it cut across the Warden's scene, the quiet after Mira, and his neck in the next talk */
  function tickFurl(dt: number, scene = false) {
    const cam = o.camera as T.PerspectiveCamera, R = (window as any).__vlRun?.phase, held = scene || !!detail || glide.active || hushed || !!(window as any).__vlFilm?.playing || R === 'scene' || $.trap.state === 'closed' || (R === 'after' && $.trap.state !== 'open');   // (task WL1, WL1-R6: and in the closed shell, where it crossed somebody at the picture's edge)
    for (const S of $.sources) if (S.obj && typeof S.obj.userData.furl === 'number') { const q = S.obj.children[0]; q.getWorldPosition(nv); const away = held || (cam.isPerspectiveCamera && inTheWay(cam, o.zip(), nv, { r: 1.2, lo: -.6, hi: .25 }, .03));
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
    const z = o.zip(), chars = (text.normalize('NFC').match(/\p{L}\p{M}*/gu) ?? []).slice(0, 16);   // (task QM1, WK1-R7) letters of any script, each with its own signs
    if (!chars.length) { then?.(); return; }
    if (phase !== 'all') (window as unknown as { __vlCourtScene?: { yieldLens?(s: number): void } }).__vlCourtScene?.yieldLens?.(PLAY_STONES.view);
    const gap = $.problems.find(P => P.p.id === 'gap');
    if (gap && !gap.solved && $.reached(gap) /* (task PL1, CR3a-01: "open the door" at the shut door laid stones behind it and he hopped through) */ && !$.hop && Math.hypot(z.x - gap.p.at[0], z.z - gap.p.at[2]) < gap.p.reach) { $.stones(chars, gap); return; }
    falling.push({ chars, then });
  }
  let placedBy: object | null = null;   // (how the last word's place was found: for the probes)
  function land(word: Falling, p: Place, ask: Ask, front: typeof $.sources = []) {
    // (task GL1, Astra's AV3 blocks150: BRIDGE read EGDIRB) the row is laid first letter to last along the looking camera's right, so
    // it reads left to right
    const { chars } = word, { fx, fz } = ask, z = o.zip();
    // where no place was free of older words, the ones in the way go (never what he stands by)
    const was = blocks.blocks.filter(b => !b.to && Math.hypot(b.m.position.x - z.x, b.m.position.z - z.z) > .8), way = crossedBy(ask, p, was.map(b => ({ x: b.m.position.x, z: b.m.position.z, r: blocks.size * Math.min(b.k ?? 1, PLAY_STONES.settle.to) / 2 }))).map(i => was[i].row), gone = was.filter(b => way.includes(b.row));
    gone.forEach((b, i) => { b.life = Math.min(b.life, b.age + .12 + i * .04); });
    const bs = blocks.drop(chars, new T.Vector3(p.x, ask.z.y + 1.4, p.z), nextColour(), new T.Vector3(-fz, 0, fx), PLAY_STONES.life, p.size); sfx.air(); newest = sight /* (task QM1, SB3-R2) */ = { bs, at: clock, ask }; for (const Q of front) folded.add(Q); /* (task LN1, CR2-01: added while the word was being weighed, tickFold let it out again the same tick) */ placedBy = { own: ownStill, view: ownView, depth: !!ask.depth, ...p };
    if (phase === 'words') $.way.letters(bs);   // (task PB1)
    if (!framedLetters && phase === 'lost' && bs.length) {
      framedLetters = true;
      detail = { start: clock, origin: z.clone(), axis: new T.Vector3(fx, 0, fz), letters: bs }; glide.start(MAKING.letters, 0, undefined, MAKING.rate);   // (task CM2, AV5 P 242: a cut down to them)
    }
  }
  // (task SW2) the newest dropped word, while it is being read (PLAY_STONES.view s): speech keeps off its letters
  let newest: { bs: Block[]; at: number; ask?: Ask } | null = null, sight: { bs: Block[]; at: number; ask?: Ask } | null = null /* (task QM1, SB3-R2) the same word, until it lies small: `freshWord` lets go of `newest` while it is still full size */; const nv = new T.Vector3(), nu = new T.Vector3();
  /** (task SB3, D1222-32) the people passing leave the way from the lens to the letters open until the word has settled small */
  function lettersInSight() { if (sight && (clock - sight.at > PLAY_STONES.view + 3 || sight.bs.every(b => (b.k ?? 1) <= PLAY_STONES.settle.to))) sight = null; if (!sight || $.crossing) return; /* (task QM1, SB3-R2) */ const bs = sight.bs.filter(b => b.m.parent && b.m.visible); if (bs.length) keepSight(o.camera.position, bs[0].to ?? bs[0].m.position, bs[bs.length - 1].to ?? bs[bs.length - 1].m.position); }
  /** the box on the page (px from the host's top-left) the newest word's letters stand in, or come down to; empty once it is old */
  function freshWord(): { x0: number; y0: number; x1: number; y1: number }[] {
    if (!newest) return []; if (clock - newest.at > PLAY_STONES.view && !$.crossing) { newest = null; return []; }
    const W = o.host.clientWidth, H = o.host.clientHeight, cam = o.camera as T.PerspectiveCamera, m = PLAY_STONES.clear; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    // (task SW3) over the gap: the stones and all the room he crosses them in, so his line has one place from its start
    if ($.crossing) { for (const a of [-1, 1]) for (const h of [-.7, 2.5]) { nv.copy($.crossing.mid).addScaledVector($.crossing.dir, a * (PLAY_STONES.width / 2 + 1.2)).setY(g() + h).project(cam); if (nv.z > 1) continue; const x = (nv.x * .5 + .5) * W, y = (-nv.y * .5 + .5) * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return x1 > x0 && clock < $.crossing.until ? [{ x0, y0, x1, y1 }] : []; }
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
  expose<PlayPage>($, buildPage($));   // (task SP1) city/play-page.ts

  // ── part 3: words, met one by one ──
  const met = new Set<string>(), borrowed = new Map<string, number>(), metCount = new Map<string, number>();
  const engine = createNgram(2);
  const heard: string[] = [], read0 = engine.read; engine.read = (line, weight) => { heard.push(line); return read0.call(engine, line, weight); };   // (task SV1) what his engine has read, for the save
  const canUse = (w: string) => met.has(w) || borrowed.has(w);
  expose<PlayGuesses>($, buildGuesses($));   // (task SP1) city/play-guesses.ts
  const params = new URLSearchParams(location.search);
  expose<PlayResume>($, buildResume($));   // (task SP1) city/play-resume.ts
  expose<PlayRows>($, buildRows($));   // (task SP1) city/play-rows.ts
  expose<PlayShell>($, buildShell($));   // (task SP1) city/play-loss.ts
  // (task PB1) the way out: what the dark, the door and the gap do about a wrong word, a wait and a wander; the end of the ground
  const someone = (at: T.Vector3) => { let best: T.Vector3 | null = null, bd = 11; for (const f of (folkAll ?? []).filter(shown)) { const p = new T.Vector3().setFromMatrixPosition(f.matrixWorld), d = Math.hypot(p.x - at.x, p.z - at.z); if (d < bd && Math.abs(p.y - g()) < 2) { bd = d; best = p; } } return best; };   // (task PB1)
  const isOpen = (id: string) => !!$.problems.find(x => x.p.id === id)?.solved;   // (task PB1)
  const gapAgain = buildGapAgain($, (p, yaw) => o.ride(p, yaw), o.zip);   // (task ST4) from the credits on a span said there lies over the gap again
  const edge = buildGapEdge({ root, tier: o.tier, ground: g, zip: o.zip, open: () => phase === 'words' && isOpen('door') && !$.gapWay.over && !way.tugging /* (task ST2) also while he types and once his word lies there: the drop, the answer and the far side are one picture until he moves */, across: () => $.gapWay.open, busy: () => !!$.crossing || !!$.riding || !!$.hop || !!detail || hushed || $.inwardPlace.open || (window as any).__vlRun?.phase === 'scene' });   // (task PB1)
  const way = buildWayOut({ root, camera: o.camera, tier: o.tier, ground: g, zip: o.zip, walkable: o.walkable, solid: o.solid, pair: t => $.joinPlace.is(t as any), problems: () => $.problems, dark: () => $.darkMat, door: () => $.door, modeOf: t => $.modeOf(t as Thing), unmake: t => $.unmake(t as Thing, false),   // (task PB1)
    say: (s, secs) => bark(s, secs), person: (who, at, line, secs) => { if (who !== 'Gardener') { const p = who === 'Dark' || who === 'Far side' ? at : someone(at) ?? at; o.guide.anchor(who, () => p.clone().setY(p.y < g() + .5 ? g() + 1.9 : p.y)); } o.guide.bark(who, line, secs); },   // (task PB1)
    hear: $.hear, free: () => phase === 'words' && !shutIn() && !$.heldShut && !$.riding && !$.hop && !hushed && !$.inwardPlace.open, talking: () => !!(o.guide.barking || o.guide.speakingAt().length), shake: k => $.shakeDoor(k), ride: (p, yaw) => o.ride(p, yaw), stir: k => edge.stir(k),   // (task PB1)
    gardener: () => { const S = $.sources.find(x => x.s.id === 'gardener'); return S ? { met: S.done, at: $.personNear(S.at) ?? S.at } : null; } });   // (task PB1)
  expose<PlayWay>($, { way, edge });   // (task PB1)
  if (params.get('ag1') === 'trap') later(1.5, () => { $.lose(); $.trap.close(); });   // (test: the loss and the trap, no scene)

  /** (task CM2) for a talk's lens: a thing to touch (the old bell by the pool's bed) or a made thing on the ground stands on its line, or right by it: the talk by the
   *  gardener was seen through the old bell's roof. (What stands by the person at the line's far end is theirs, not in the way.) */
  const barsLens = (from: T.Vector3, to: T.Vector3) => { const ax = to.x - from.x, az = to.z - from.z, L2 = ax * ax + az * az || 1;
    const on = (p: T.Vector3, r: number) => { const u = Math.max(0, Math.min(1, ((p.x - from.x) * ax + (p.z - from.z) * az) / L2)); return u < .75 && Math.hypot(from.x + ax * u - p.x, from.z + az * u - p.z) < r; };
    return $.sources.some(S => S.s.kind === 'touch' && !!S.obj?.visible && on(S.at, 1.3)) || things.some(t => !t.gone && !airy(t.props) && t.members.some(m => { const r = sizeAt(m).r; return r < 2.5 && on(m.holder.position, r + .3); })); };
  // (task WL2) the door of the way, the swifts, the animal; ?wl2=0 leaves them out
  const wl2 = params.get('wl2') === '0' ? null : (() => {
    let old: T.Object3D | null = null; const said: string[] = [];
    const quiet = () => (window as any).__vlRun?.phase === 'scene' || phase !== 'all';
    const heard = (who: string, what: string, at: T.Vector3) => { creatureSound(who, what, at); said.push(`${$.clock.toFixed(1)} ${who} ${what} ${at.x.toFixed(1)},${at.y.toFixed(1)},${at.z.toFixed(1)}`); if (said.length > 60) said.shift(); };
    const wayDoor = buildWayDoor({ root, ground: $.g, old: () => old ??= root.getObjectByName('warden-door') ?? null, how: () => $.problems.find(P => P.p.id === 'door')?.how ?? '', solid: o.solid });
    const swifts = buildSwifts({ root, camera: () => o.camera, zip: o.zip, ground: $.g, tier: o.tier, quiet, still: () => !!(window as any).__vlFilm?.playing, onSound: heard });
    const animal = buildGroundAnimal({ root, zip: o.zip, ground: $.g, walkable: o.walkable, quiet, onSound: heard });
    return (window as any).__wl2 = { wayDoor, swifts, animal, said, tick(dt: number) { wayDoor.tick(dt); swifts.tick(dt); animal.tick(dt); } };
  })();
  const api = {
    placeLog, /* (task WL1) */ stoodSlow, /* (task QM1, CM2-R2: for its probe) */ barsLens, barred /* (task CM2; the second for its probe) */, frameMaking, /** (task HT1) the lens's own moves; `lensBack`: once a step, before the game's camera moves */ glide, crowdGoes: (eye?: T.Vector3, ahead?: T.Vector3) => { const c = o.camera; crowd.keep(o.zip(), eye ?? c.position.clone(), ahead ?? c.getWorldDirection(new T.Vector3())); } /* (task ST1) `eye`: where the first view will stand */, lensBack: () => glide.back(), clearOf, freshWord, get dropCost() { return dropCost; }, get dropPeak() { return dropPeak; }, get placedBy() { return placedBy; },
    get framingLetters() { return !!detail?.letters; },
    /** (task PL1, P09) the lens is showing what he made first, or on its way back from it; `leaveShot`: it need not */ get makingShot() { return phase === 'all' && !regained && madeCount > 0 && (!!detail?.thing || glide.active); }, leaveShot,   // (task PL1)
    root, world, talk /* (task SY1) */, get phase() { return phase; }, pieces: $.pieces, trap: $.trap, get things() { return things.filter(t => !t.gone).map(t => ({ word: t.word, said: t.said, /* (task SV1) */ kind: t.kind, painted: t.painted, members: t.members.length, facts: t.facts, props: Object.fromEntries(Object.entries(t.props).map(([k, v]) => [k, +v.toFixed(2)])), at: t.members[0].holder.position.toArray().map(v => +v.toFixed(2)) })); },
    get page() { return { /** (task ST1) something has gone for the page or is bringing it: `held`, it has it; null: nothing */ catching: $.catcher ? { held: $.catcher.at !== undefined } : null, state: $.pageState, at: $.pagePos.toArray().map(v => +v.toFixed(2)), ground: $.groundPage && $.pageState === 'ground' ? $.groundPage.position.toArray().map(v => +v.toFixed(2)) : null }; },
    get met() { return [...met]; }, get borrowed() { return [...borrowed.entries()]; },
    get metCount() { return metCount; }, get heard() { return heard; }, putBack: (s: Standing) => putBack($, s), putBackThings: (k: KeptThing[], page?: 'hers' | 'caught') => putBackThings($, k, page),   // (task SV1)
    get problems() { return $.problems.map(P => ({ id: P.p.id, solved: P.solved, how: P.how })); },
    /** (task TS4) the letters of the word that fell last loosen upward, together, and are gone: what they spelled is about to stand */
    takeUp() { const last = Math.max(...blocks.blocks.map(b => b.row ?? 0)), bs = blocks.blocks.filter(b => (b.row ?? 0) === last); if (!bs.length) return false; const mid = bs.reduce((v, b) => v.add(b.m.position), new T.Vector3()).divideScalar(bs.length);   // (task TS4)
      blocks.lay(bs, bs.map(b => b.m.position.clone().lerp(mid, .3).setY(b.m.position.y + 1.05))); bs.forEach((b, i) => { b.life = Math.min(b.life, b.age + 1 + i * .08); }); return true; },   // (task TS4)
    rides: $.ridePlace, /* (task RD1) */ 
    get riding() { return !!$.riding; }, endRide: $.endRide, /* (task PL1) */ newestThing: $.newestThing, takeThing: $.takeThing, /* (task RD1) */
    get blocks() { return blocks.blocks.map(b => [b.ch, +b.m.position.x.toFixed(2), +b.m.position.y.toFixed(2), +b.m.position.z.toFixed(2)]); }, get standing() { return $.standY; }, get hopping() { return !!$.hop; },
    get fan() { return [...$.fanGlyphs.keys()]; }, /** (task HN1) where a word round him stands (null: not shown): a pad's light goes to it */ fanAt(key: string) { const m = $.fanGlyphs.get(key); return m?.visible ? m.getWorldPosition(new T.Vector3()) : null; }, openLine: () => o.line.open(), closeLine: () => o.line.close(false), tapFan(key: string) { const m = $.fanGlyphs.get(key); if (!m) return false; const r = o.host.getBoundingClientRect(); $.pv.copy(m.position).project(o.camera); $.onDown({ clientX: r.left + ($.pv.x * .5 + .5) * r.width, clientY: r.top + (-$.pv.y * .5 + .5) * r.height, stopPropagation() {}, preventDefault() {} } as unknown as PointerEvent); return true; },
    /** (task LN1) keep the words he could say back for `s` seconds, or until a letter is typed */ holdFan(s: number) { $.fanHold = clock + s; },
    joins: $.joinPlace, get rowAt() { return $.rowAt; }, get playClock() { return clock; },   // (task JN1)
    /** (task ST4) */ gapAgain,
    /** (task PB1) */ way, edge, get gapWay() { return $.gapWay; }, rowOf: (ws: string[]) => $.makeRow(ws.map(word => ({ word, kind: 'thing' }))), unmakeAll() { for (const t of [...things]) if (!t.gone) $.unmake(t, false); },
    say: $.say, lose: $.lose, loosePage: $.loosePage, kindOf: (w: string) => kinds.kindOf(w), act: $.act,
    /** (task PF3) the way after the gap: the inward place and the seal */
    get inward() { return $.inwardPlace; }, get ghostsOn() { return $.ghostsOn; }, get seal() { return $.seal; }, get contest() { return $.contest; }, /* (task DU1) (task ST3) */
    /** the Warden's scene may listen (task SC1) */
    onPageCaught: null as null | ((how: string, word: string) => void), onLost: null as null | (() => void), onCrossed: null as null | (() => void),
    /** (task PL4) the seal is broken: the run goes on to the Gate */
    onSealOpen: null as null | (() => void),
    /** (task WO1) a line he says with all his words (the run listens for the first one after they come back) */
    onSaid: null as null | ((text: string) => void),
    /** (task WO1) the space opens: every word is his again (the say line makes as in the morning; the town's voice stays away) */
    regain() { if (phase !== 'lost' && phase !== 'words') return; phase = 'all'; regained = true; tell('regained'); /* (task ZP1) */ madeCount = Math.max(1, madeCount); },
    get regained() { return regained; },
    /** (round 2) the first thing made (the run shows his face near) */
    onFirstMade: null as null | ((at: T.Vector3) => void),
    /** every thing made while he has all his words (the court's people may answer it) */
    onMade: null as null | ((at: T.Vector3, thing: TownThing) => void),   // (task CT1)
    /** (task CT1) what he did to a thing he had made */ onActed: null as null | ((thing: TownThing, act: string) => void),
    /** (task MI1) what is his, counted from the hand-over; `hers(f)`: what f makes is another's */ get his() { return $.hisCounts; }, hers: $.hersMakes, get rowWords() { return $.rowWords; }, bringPage: $.bringPage, stopHalf: $.stopHalf, settleHalf: $.settleHalf, /** (test: nothing stands) */ clearAll() { for (const t of things) if (!t.gone) $.unmake(t, false); }, get halves() { return [...$.halves].map(t => ({ word: t.word, at: t.members[0].holder.position.toArray(), scale: +t.members[0].holder.scale.x.toFixed(2) })); },
    settle: $.settle, /** (the play is held during a directed scene: the run drives the settling) */ settleTick: (dt: number) => { wl2?.tick(dt); /* (task WL2) */ $.tickSettle(dt); tickFurl(dt, true); /* (task WL1) */ }, get pagesOn() { return $.wayPages.filter(p => p.state === 'shown').map(p => p.i); },
    /** marks for the say line: after the loss a word he has not met is drawn with the wave (it will fall as letters) */
    marks(text: string) { if (phase === 'all') return null; return text.split(/\s+/).filter(Boolean).map(tok => { const w = freeWords(o.spec, tok)[0]; return !w || fillers.has(w) ? null : met.has(w) ? null : borrowed.has(w) ? 'fresh' as const : 'nonsense' as const; }); },
    tick(dt: number) {
      clock += dt; glideDt += dt; if ((window as any).__vlFilm?.playing) { noting = true; crowd.note(); noting = false; } /* (task FW1) */ fx.tick(dt);   // (glideDt: task HT1)
      for (const e of queue.filter(x => x.t <= clock)) { queue.splice(queue.indexOf(e), 1); runGen = e.gen; e.fn(); runGen = null; }
      const z = o.zip();
      // (task LN1, CR2-02; task PL1) what he made in the closed shell is not asked when the shell goes: the dark would clear before he had met it.
      // A light still standing there answers when he comes up to the dark (`shining`); a bell does not ring itself (`leftIn`) (task PL1)
      if ($.trap.shut) $.heldShut = true; else if ($.heldShut && phase === 'words' && $.trap.state !== 'opening') { $.heldShut = false; { const by = $.trap.opener as unknown as Thing | null, how = $.trap.how === 'sound' ? 'shell' : $.trap.how; for (const t of by ? [by] : how === 'shell' ? $.struck : []) $.way.used('shell', t, how); } /* (task PB1) what opened the shell is known now (task ST2, D2-01: the thing that did, and not whatever rang inside it) */ for (const t of things) $.leftIn.add(t); }   // (task LN1, TS3-D6: the bell that opened the shell cleared the dark before he had met it) what stood in the shell does not answer the places outside by itself
      talk.tick(dt); /* (task SY1) */ world.tick(dt, z); tickCompany(dt); /* (task ST1) */ tickPlaces(dt); tickStanding(dt); /* (task QM1, CM2-R2) */ tickWarm(); /* (task QM1, QM1-R1) */ $.tickStayBy(); /* (task QM1, WK1) */ tickSight(dt); tickLow(dt) /* (task CM2) */; $.tickMoves(dt);   // (task LN1) (tickMoves: task PL1)
      for (const t of things) {
        if (t.gone) continue; t.t += dt;
        for (const m of t.members) {
          if (m.grow) { m.grow.t += dt; const k = Math.min(1, m.grow.t / m.grow.dur), e = 1 + Math.sin(k * Math.PI) * .12 * (1 - k); m.holder.scale.setScalar((m.grow.from + (m.grow.to - m.grow.from) * (k * k * (3 - 2 * k))) * e); if (m.slide) { const e2 = k * k * (3 - 2 * k); m.holder.position.x = m.slide.from.x + (m.slide.to.x - m.slide.from.x) * e2; m.holder.position.z = m.slide.from.z + (m.slide.to.z - m.slide.from.z) * e2; } if (k >= 1) { m.grow = null; m.slide = null; } }
          if (m.body.squashed) m.inner.scale.y = Math.max(.28, m.inner.scale.y - dt * 5);
          m.creature?.tick(dt, o.camera, m.body.speed);
          if (m.creature && t.kind === 'rings' && Math.floor(t.t / 2.2) !== Math.floor((t.t - dt) / 2.2) && !m.body.frozen && !$.trap.shut) { m.creature.pulse(); if (m === t.members[0] && phase !== 'lost') { sfx.bellAt(392 + (t.word.length % 5) * 60, .35); $.strikeOpen(t); } }
          if ($.trap.shut && m === t.members[0] && (t.props.rings ?? 0) >= .5 && t.t > .9 && !m.body.frozen && $.strikeShut(m.holder.position.clone().setY(m.holder.position.y + .5), 392 + (t.word.length % 5) * 60, !$.struck.has(t))) { $.struck.add(t); m.creature?.pulse(); }
        }
      }
      $.tickMade(dt);   // (task MW1) after the letters are laid
      for (const f of $.frozen) { f.c?.tick(0, o.camera, 0); if (f.half) f.obj.visible = !o.host.classList.contains('cutscene'); }   // (task SB3, W15: in the scene its few pale letters peeped up from the edge of Mira's picture; it is there to be found after)
      if ($.ridesOn) $.ridePlace.tick(dt);   // (task RD1)
      if ($.riding) $.tickRide(dt);
      if ($.hop) $.tickHop(dt);
      // letter blocks: pushed by his walk, and he stands on one he steps onto
      blocks.tick(dt, { at: z, vx: (z.x - lastZ.x) / Math.max(dt, 1e-4), vz: (z.z - lastZ.z) / Math.max(dt, 1e-4), feet: (window as any).__vlLeap?.up ? z.y : $.standY ?? g() });   // (task ST3) in the air his feet are over the letters: they ran on ahead from under his leap
      const hisFeet = $.ridesOn && !$.riding && !$.hop && $.ridePlace.walk(dt);   // (task RD1) his bridge, a climb, what he stands on
      if (!$.riding && !$.hop && !hisFeet) { const leapt = $.standY === null && !!(window as any).__vlLeap?.onTop, t0 = blocks.standAt(z.x, z.z, leapt ? z.y : $.standY ?? g()), top = leapt && t0 !== null && t0 < z.y - .12 ? null : t0; /* (task ST3) he has come down on a letter out of the air: he stands on it as on one he stepped up on */ if (top !== null && top > g() + .05) { if ($.standY !== top || !byBlock()) { if ($.standY === null) blocks.press(z.x, z.z); const floor = g(); $.standY = top; o.lift(top); onBlock = { top, floor }; } } else if ($.standY !== null || onBlock) { const floor = g(); $.standY = null; onBlock = null; o.lift(floor); } }   // (task ST3) off it he is on the paving again, also when a ride, a hop or a tide took him from it
      $.tickPage(dt); $.dressPage(dt);   // (dressPage: task PL1)
      // a carrying or flying thing he walks onto takes him for a ride (the ride act, without a word)
      if (!$.ridesOn /* (task RD1) with rides on, only his own touch gets him on: city/ride-place.ts tickOffer */ && !$.riding && phase === 'all') for (const t of things) { if (t.gone || (t.props.carries ?? 0) < .5 || t.t < 1.5) continue; const m = t.members[0]; if (m.body.mode === 'owned') continue; const d = Math.hypot(z.x - m.holder.position.x, z.z - m.holder.position.z); if (m === $.setDown) { if (d > 1.6 + m.body.radius) $.setDown = null; continue; } /* (task PL1) */ if (d < Math.max(.6, m.body.radius * .7) && Math.abs(m.holder.position.y - g()) < .6) { $.startRide(t); break; } }
      // loose letters: his feet kick them
      const vx = (z.x - lastZ.x) / Math.max(dt, 1e-4), vz = (z.z - lastZ.z) / Math.max(dt, 1e-4); lastZ.copy(z);
      loose.tick(dt, { at: z, vx, vz });
      for (const f of [...$.flying]) if (f.slow) { f.t += dt; const up = Math.min(1, f.t / .7), go = Math.max(0, Math.min(1, (f.t - 1.9) / .8)), e1 = up * up * (3 - 2 * up), e2 = go * go;
        const hang = $.tmp3.copy(f.from).setY(f.from.y + 1.25 + Math.sin(f.t * 2) * .04).addScaledVector(nu.set(1, 0, 0).applyQuaternion(o.camera.quaternion), f.aside * .85) /* (task SB3: beside him, not between him and the lens) */, to = z.clone().setY(z.y + 1.25);
        f.m.position.copy(f.from).lerp(hang, e1).lerp(to, e2); f.m.quaternion.copy(o.camera.quaternion); setHolo(f.m.material as T.Material, { opacity: signs.byLens(f.m, o.camera.position, (.6 + .4 * e1) * (1 - .75 * e2)) });   // (task SB3)
        if (go >= 1) { f.m.removeFromParent(); $.flying.splice($.flying.indexOf(f), 1); fx.burst(to, 5, .5, '#ffd36b'); /* (task GI1: was 12) */ } }
      for (const f of [...$.flying]) { if (f.slow) continue; f.t += dt; const k = Math.min(1, f.t / .9), to = z.clone().setY(z.y + 1.6); f.m.position.lerpVectors(f.from, to, k * k); f.m.position.y += Math.sin(k * Math.PI) * .8; f.m.quaternion.copy(o.camera.quaternion); setHolo(f.m.material as T.Material, { opacity: signs.byLens(f.m, o.camera.position, 1 + Math.sin(k * Math.PI) * .3) }); /* (task SB3, CM1-D2: never large in the lens) */ if (k >= 1) { f.m.removeFromParent(); $.flying.splice($.flying.indexOf(f), 1); /* (task GI1) it goes in; no sparks */ } }
      lettersInSight();   // (task SB3)
      $.inwardPlace.tick(dt); $.contest?.tick(dt); /* (task DU1) (task ST3) */ $.seal.tick(dt); $.tickWayPages(dt); $.pieces.tick(dt); $.joinPlace.tick(dt); /* (task JN1) */ $.trap.tick(dt);   // (task AG1)
      if ($.inwardPlace.open && !$.inwardPlace.mayType(o.line.isOpen) /* (task ST3) */ && o.line.isOpen) o.line.close(false);   // (task PL4, AV1: the say line stays shut while his ring is open)
      $.tickSources(dt); $.tickWordsOn(dt); tickPlacing(); tickFold(dt); tickFurl(dt); /* (task WL1) */ tickFolk(); $.tickProblems(dt); wl2?.tick(dt); /* (task WL2) */ $.way.tick(dt); $.edge.tick(dt); $.gapWay.tick(); /* (task PB1) */ gapAgain.tick(dt); /* (task ST4) */ $.tickFan(dt); $.tickFlares(dt); $.tickLostWord(); $.tickKinds(dt);
      // Mira's page comes loose once the player has had time with the power (PLAY_PAGE.loose), or by itself in the end
      if (phase === 'all' && !(window as any).__vlFilm?.playing) freeT += dt;
      { const w = !!(window as any).__vlRun?.wall?.riding; if (w !== wallQuiet) wallQuiet = hushed = w; }   // (task LW1, LW1-D5) on the wall of water the court's tags and marks stand down
      if (phase === 'all' && !wallQuiet /* (task LW1) */ && $.pageState === 'waiting') { const L = PLAY_PAGE.loose; if (!(window as unknown as { __vlMira?: { keeps: boolean } }).__vlMira?.keeps /* (task MI1) */ && ((madeCount >= L.made && freeT > L.after && freeT - madeAt > L.breath) || freeT > L.alone)) $.loosePage(); }
      // (round 2) while the story holds a close lens on people, the play's tags and marks stand down
      if (hushed !== hushShown) { hushShown = hushed; for (const S of $.sources) if (S.word) S.word.visible = !hushed; for (const q of $.puzzled.values()) q.visible = !hushed; for (const m of $.fanGlyphs.values()) m.visible = !hushed; }
      if (hushed) for (const d of $.drifts) d.m.visible = false; 
      tell('playTick', { dt }); /* (task ZP1) */
    },
    /** (round 2) hide the play's word tags and marks while a story lens is on people; bring them back after */
    hush(on: boolean) { hushed = on; },
    dispose() { talk.dispose(); /* (task SY1) */ window.removeEventListener('pointerdown', $.onDown, true); window.removeEventListener('keydown', $.onKey); root.removeFromParent(); },
  };
  const lastZ = o.zip().clone();
  let hushed = false, hushShown = false, wallQuiet = false;   // (task LW1: the last)
  Object.assign(api, { nextFor: (said: string[], n = 6) => engine.suggest(said, n, n) });   // (task GT2) what his engine has next after these words, read only: the lab's monitor
  (window as any).__vlPlay = api;
  (window as any).__vlFilm?.attachPlayCamera?.();
  return api;
}
export type Play = ReturnType<typeof buildPlay>;
