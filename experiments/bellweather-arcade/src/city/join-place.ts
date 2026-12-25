import * as T from 'three';
import { asked, layWay, type JoinRead } from '../kit/joins';
import { copiesOf, freshen, mergeParts, pointsOn, shadowed, thinned } from '../kit/merged-parts';
import { stirMade } from '../kit/made-things';
import { glowTexture } from '../kit/letter-creature';
import { JOIN_BODIES, JOIN_MOVES, JOIN_PIVOTS, JOIN_POSE, JOIN_STANDINS, JOIN_TABLE, type JoinLook, type JoinPart } from '../worlds/first-words-joins';
import { apart, type Deed, type Joined, type JoinHost, type JoinMember, type JoinThing, type Kit, type MadeMods } from './joins/deed';
import { answer } from './joins/answer';
import { crow } from './joins/crow';
import { count } from './joins/count';
import { hatch } from './joins/hatch';
import { throwStar } from './joins/throw';
import { swallow } from './joins/swallow';
import { grow, lyingOak } from './joins/grow';
import { change, dance, face, rumble } from './joins/small';
import { burst, chase, chime, lead, stay, strew } from './joins/more';
import { fold } from './joins/fold';
import { flock } from './joins/flock';
import { joinSound } from './joins/join-sound';
import { sfx } from '../sfx';
import { quality } from '../quality';
import { buildPaintedTree } from '../kit/painted-foliage';
import { PF_DETAIL, PF_OAK } from '../worlds/first-words-foliage';

// (task JN1) What a row of pieces makes when two of them are set side by side (kit/joins.ts reads the row, worlds/first-words-joins.ts
// says what is listed). The ghost while the row is being set and the thing once it is made are built by the same lines here: turn two
// pieces round and the ghost is something else, before anything is said or pressed. The play hands in its own making (joins/deed.ts
// JoinHost); what a listed thing does by itself is a deed, one file each under joins/.
const DEEDS: Record<string, Deed> = { answer, crow, count, hatch, throw: throwStar, swallow, grow, change, dance, rumble, face, burst, chase, chime, lead, stay, strew, fold, flock };
type Read = JoinRead<JoinLook>;
interface Built { obj: T.Object3D; creature: any; radius: number; height: number; base: number; kind: string; props: Record<string, number>; word: string }
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export function buildJoinPlace(h: JoinHost) {
  const joined = new Map<JoinThing, Joined>(), looks = new Map<string, T.Group>(), tint = new T.Color();
  /** a look by its name, its shapes built once */
  function look(name: string, parts: JoinPart[], colour: string | null = null, small = false): T.Object3D {
    const key = `${name}|${colour ?? ''}|${small ? 's' : ''}`; let L = looks.get(key); if (!L) looks.set(key, L = mergeParts(parts, { colour, small, pivots: JOIN_PIVOTS[name] })); return freshen(L);
  }
  /** the oak in the acorn is one of the town's painted trees, grown once. Its paint is written into its own materials (a copied material loses it), so every copy shares them */
  let grown: T.Object3D | null = null; const oak = () => (grown ??= lyingOak(buildPaintedTree(PF_OAK, { detail: PF_DETAIL[quality().tier], name: 'oak', crown: { name: 'crown', at: JOIN_PIVOTS.oak.crown } }).root)).clone(true);
  const partsOf = (word: string): JoinPart[] | null => { const j = JOIN_TABLE.joins.find(x => x.makes === word); return j && 'parts' in j.look ? j.look.parts : JOIN_STANDINS[word] ?? null; };
  /** its size without what only shows sometimes or only lies on the floor */
  const sized = (o: T.Object3D) => { const off = ['streak', 'ground'].map(n => o.getObjectByName(n)).filter(x => x?.parent).map(x => ({ x: x!, p: x!.parent! })); for (const q of off) q.p.remove(q.x); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o); for (const q of off) q.p.add(q.x); return b.isEmpty() ? { r: .4, h: .8, lo: 0, cx: 0, cz: 0 } : { r: Math.max(.05, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2), h: Math.max(.05, b.max.y - b.min.y), lo: b.min.y, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2 }; };

  /** one listed thing, as it stands */
  function listed(J: Read, colour: string | null): T.Object3D {
    const j = J.join!, L = j.look, obj = 'parts' in L ? look(j.makes, L.parts, colour) : new T.Group(), pose = JOIN_POSE[j.makes]; if (!pose) return obj;
    const lean = new T.Group(), all = new T.Group(), floor = obj.getObjectByName('ground'); lean.position.y = pose[1]; lean.rotation.x = pose[0]; obj.position.y = -pose[1]; lean.add(obj); all.add(lean); if (floor) all.add(floor); return all;
  }
  /** the earlier piece done to the later one (kit/joins.ts JoinWay): returns the whole, foot at 0 */
  function dress(body: T.Object3D, first: string, w: Read['ways'][number]['way']): T.Object3D {
    const all = new T.Group(); all.add(body); const L = w.lay, b = sized(all);
    if (L.at === 'on' && !L.n) { shadowed(all); all.traverse(x => { x.userData.ownGhost = true; }); return all; }   // (the shape of it, cut out of the dark)
    const parts = partsOf(first), own = parts ? look(first, parts, null, L.n > 4) : (() => { const q = h.body(first, [], PLAIN); return q.obj; })(), s = sized(own);
    const skin = L.at === 'instead' || L.at === 'over' ? pointsOn(body, L.at === 'instead' ? L.n : L.n * 3).map(p => [p[0] - b.cx, p[1] - b.lo, p[2] - b.cz] as [number, number, number]) : undefined;
    const laid = layWay(w, { r: s.r, h: s.h }, { r: b.r, h: b.h }, skin?.length ? skin : undefined), at = (p: readonly number[]) => V(p[0] + b.cx, p[1] + b.lo, p[2] + b.cz);
    const places = laid.small.map(q => new T.Matrix4().compose(at(q.at), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -q.turn), V(q.size, q.size, q.size)).multiply(new T.Matrix4().makeTranslation(-s.cx, -s.lo - s.h / 2, -s.cz)));
    const smalls = new T.Group(); smalls.name = 'join-small'; smalls.userData.way = w.id;
    if (parts) { const c = copiesOf(own, places); c.traverse(x => { if ((x as T.Mesh).isMesh) (x as T.Mesh).geometry.userData.ownCopy = true; }); smalls.add(c); } else places.slice(0, 9).forEach((P, i) => { const c = i ? own.clone(true) : own, hold = new T.Group(); P.decompose(hold.position, hold.quaternion, hold.scale); hold.add(c); smalls.add(hold); });
    if (laid.body) { body.position.y += laid.body.lift; if (laid.body.clear > 0) thinned(body, 1 - laid.body.clear); } else body.removeFromParent();
    if (laid.threads.length) smalls.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(laid.threads.flatMap(([p, q]) => [at(p), at(q)])), new T.LineBasicMaterial({ color: '#fdf6e3' })));
    if (w.id === 'nested') { const kids = [...smalls.children]; for (const c of kids) c.renderOrder = -1; }
    all.add(smalls); const lo = sized(all).lo; if (lo < -.02) for (const c of all.children) c.position.y -= lo; return all;
  }
  const toLens = (p: T.Vector3) => { const c = h.camera().position; return Math.atan2(c.x - p.x, c.z - p.z); };
  const PLAIN: MadeMods = { scale: 1, colour: null, count: 1, glow: 0, float: false, long: false, tiny: false };
  /** the whole of what a row makes: the later side as it stands, and each earlier one done to it */
  function whole(J: Read, mods: MadeMods, words: string[]): Built {
    const word = J.word!, j = J.join?.makes === word ? J.join : null, own = JOIN_BODIES[word]; let B: Built;
    if (j) { const o = listed(J, mods.colour); B = { obj: o, creature: null, radius: 0, height: 0, base: Math.max(.35, Math.min(3, mods.scale)), kind: j.kind, props: { ...J.props }, word }; }
    else if (own && J.how !== 'alone') B = { obj: look(word + '-body', own.parts, mods.colour), creature: null, radius: 0, height: 0, base: Math.max(.35, Math.min(3, mods.scale)), kind: own.kind, props: { ...J.props, ...(own.props ?? {}) }, word };
    else { const b = h.body(word, words, mods); B = { ...b, obj: b.obj, props: { ...b.props }, word }; for (const [k, x] of Object.entries(J.props)) if (k !== 'weight') B.props[k] = Math.max(B.props[k] ?? 0, x); }
    for (const w of J.ways) { const c = B.creature; B.obj = dress(B.obj, w.first, w.way); if (w.way.lay.at === 'instead') { B.creature = null; B.word = J.called; c?.dispose?.(); } }
    { const st = B.obj.getObjectByName('streak'), hole = B.obj.getObjectByName('hole'); if (st) st.visible = false; hole?.traverse(x => { x.userData.ownGhost = true; }); }
    const s = sized(B.obj); B.radius = s.r; B.height = s.h; return B;
  }

  // ── what deeds are handed ──
  const waiting: { at: number; run: () => void }[] = []; let now = 0; const wait = (run: () => void, ms: number) => { waiting.push({ at: now + ms / 1000, run }); };
  const hops: { m: JoinMember; k: number; high: number }[] = [], bitsOf: { m: T.Mesh; v: T.Vector3; s: T.Vector3; t: number; life: number }[] = [], glows: { s: T.Sprite; t: number; secs: number; size: number }[] = [];
  let eyes = false; const tmp = V(), bitGeo = new T.TetrahedronGeometry(1);
  const kit: Kit = {
    h, wait,
    hop(m, high = .35) { if (m.body.frozen || m.body.squashed) return; const was = hops.find(x => x.m === m); if (was) { if (was.k > .5) was.k = 0; was.high = Math.max(was.high, high); return; } hops.push({ m, k: 0, high }); },
    others: t => h.things().filter(o => o !== t && !o.gone && !apart(o) && o.members.length > 0 && !o.members[0].body.frozen),
    look: name => name === 'oak' ? oak() : look(name, partsOf(name) ?? []),
    limb: (m, name) => m.inner.getObjectByName(name) ?? null,
    bits(at, n, colours, size, speed = 3) { for (let i = 0; i < n && bitsOf.length < 60; i++) { const m = new T.Mesh(bitGeo, new T.MeshLambertMaterial({ color: colours[i % colours.length], flatShading: true, emissive: tint.set(colours[i % colours.length]).clone(), emissiveIntensity: .25 })); m.scale.set(size * (.6 + Math.random() * .8), size * .4, size * (.6 + Math.random() * .8)); m.position.copy(at); h.root.add(m); const a = Math.random() * 6.28, r = Math.random(); bitsOf.push({ m, v: V(Math.cos(a) * r * speed * .7, speed * (.5 + Math.random() * .6), Math.sin(a) * r * speed * .7), s: V(Math.random() * 9 - 4, Math.random() * 9 - 4, 0), t: 0, life: 1.6 + Math.random() }); } },
    glow(at, colour, size, secs) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: colour, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); s.position.copy(at); s.renderOrder = 6; h.root.add(s); glows.push({ s, t: 0, secs, size }); },
    look3(w) { if (!w && !eyes) return; eyes = !!w; (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook?.(w); },
    letGo(m, t) { if (h.phase() !== 'lost') m.body.mode = h.modeOf(t); },
  };
  function tickKit(dt: number) {
    now += dt; for (const w of [...waiting]) if (now >= w.at) { waiting.splice(waiting.indexOf(w), 1); w.run(); }
    for (const p of [...hops]) { p.k += dt / .46; const u = Math.min(1, p.k), y = p.m.inner; const low = (y.userData.rest as number | undefined) ?? 0; /* (task SY1, B2-03) a bridge rests raised */ y.position.y = low + Math.sin(u * Math.PI) * p.high / Math.max(.2, p.m.holder.scale.x); if (u >= 1 || !p.m.holder.parent || p.m.body.frozen) { y.position.y = low; hops.splice(hops.indexOf(p), 1); } }
    for (const b of [...bitsOf]) { b.t += dt; b.v.y -= 9.8 * dt; b.m.position.addScaledVector(b.v, dt); const g = h.ground() + .03; if (b.m.position.y < g) { b.m.position.y = g; b.v.set(b.v.x * .4, Math.abs(b.v.y) * .3, b.v.z * .4); b.s.multiplyScalar(.4); } b.m.rotation.x += b.s.x * dt; b.m.rotation.y += b.s.y * dt; if (b.t > b.life - .4) b.m.scale.multiplyScalar(Math.pow(.02, dt)); if (b.t > b.life) { b.m.removeFromParent(); (b.m.material as T.Material).dispose(); bitsOf.splice(bitsOf.indexOf(b), 1); } }
    for (const g of [...glows]) { g.t += dt; const u = Math.min(1, g.t / g.secs); g.s.scale.setScalar(g.size * (.25 + .75 * Math.sqrt(u))); (g.s.material as T.SpriteMaterial).opacity = .5 * Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u); if (u >= 1) { g.s.removeFromParent(); (g.s.material as T.Material).dispose(); glows.splice(glows.indexOf(g), 1); } }
  }
  /** everything he has made joins in, one after another (a clapping or a ringing set after a thing) */
  function chorus(t: JoinThing, ring: boolean) { let i = 0; for (let r = 0; r < 3; r++) for (const o of [t, ...kit.others(t)].slice(0, 9)) { const n = i++; wait(() => { if (o.gone || h.phase() === 'lost') return; o.members.forEach(m => kit.hop(m, .3)); if (ring) sfx.bell(n % 7, .5); else { sfx.knock(.45); wait(() => sfx.knock(.4), 130); } }, 900 + n * 260); } }

  /** what everyone else does when a moment stands after the thing */
  function others(J: Read, t: JoinThing) {
    for (const d of J.doings) if (d.who === 'others') {
      if (d.motion !== 'run' && d.motion !== 'lift') { chorus(t, d.motion === 'ring'); continue; }
      wait(() => { if (t.gone || !h.free(t) || h.busy() || h.riding()) return; if (d.motion === 'run') { h.startRide(t); return; }
        // up, a while in the air, and down a few steps on
        const from = h.zip().clone(), f = new T.Vector3(-Math.sin(h.zipYaw()), 0, -Math.cos(h.zipYaw())), to = from.clone(); for (let s = .5; s <= 2.5; s += .5) { const p = from.clone().addScaledVector(f, s); if (!h.walkable(p.x, p.z)) break; to.copy(p); }
        const e = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); }; h.startRide(t, k => from.clone().lerp(to, e(k)).setY(h.ground() + 2.9 * e(k / .35) * (1 - e((k - .72) / .28))), 5); }, 900);
    }
  }
  /** the loss stopped it: it stays as the loss left it (a making that was still running ends later, and would put its colours back) */
  const whites = new Map<T.Mesh, T.Material | T.Material[]>();
  function keepWhite(t: JoinThing) { for (const m of t.members) m.inner.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; const w = whites.get(me); if (!w) whites.set(me, me.material); else if (me.material !== w) me.material = w; }); }
  /** its deeds stop where they are (it is gone, the loss froze it, or the scene of the loss begins): each puts back what it held, hid or shrank */
  function stop(q: Joined) { for (const d of q.deeds.splice(0)) d.run.end?.(); }
  /** the last ghost, once another takes its place: what was built for it alone is freed (the looks themselves are shared and stay) */
  let ghostOf: Built | null = null;
  function freeGhost() { const b = ghostOf; ghostOf = null; if (!b) return; b.obj.traverse(x => { const g = (x as T.Mesh).geometry as T.BufferGeometry | undefined; if (g && (g.userData.ownCopy || (x as T.LineSegments).isLineSegments)) g.dispose(); }); b.creature?.dispose?.(); }
  const api = {
    others,
    /** the row being set, as light: the caller gives it one light and turns it slowly */
    ghost(J: Read, mods: MadeMods, words: string[]): { obj: T.Object3D; at: T.Vector3 } { freeGhost(); const b = ghostOf = whole(J, mods, words), wrap = new T.Group(); b.obj.scale.multiplyScalar(b.base); wrap.add(b.obj); return { obj: wrap, at: h.spot(Math.min(2.4, b.radius * b.base)) }; },
    /** made: it takes its place as anything he makes does */
    make(J: Read, mods: MadeMods, words: string[]): JoinThing {   // (what is only for a place that asks never reaches the body: `asks`)
      const n = Math.max(1, mods.count), first = whole(J, mods, words), late = Object.entries(J.after.props).length || Object.entries(J.after.facts).length, deeds = J.join && J.word === J.join.makes ? J.join.acts.filter(a => DEEDS[a.verb]) : [], waits = (!!late && deeds.some(a => DEEDS[a.verb].after)) || deeds.some(a => DEEDS[a.verb].holds);
      const props = first.props; if (props.weight === undefined) props.weight = .3; if (mods.float) props.floats = Math.max(props.floats ?? 0, .8); if (mods.glow) props.lights = Math.max(props.lights ?? 0, .6); if (mods.tiny) props.weight = Math.min(props.weight, .2);
      const facts: Record<string, number> = { count: n, long: mods.long ? 1 : 0, tiny: mods.tiny ? 1 : 0, big: mods.scale > 2 ? 1 : 0 }; for (const [k, x] of Object.entries(J.facts)) facts[k] = Math.max(facts[k] ?? 0, x);
      const t = h.addThing(first.word, first.kind, props, facts, true, J.called), A = h.placed() ? h.placeAsk(t) : null, up = (props.flies ?? 0) >= .5 || (props.floats ?? 0) >= .5; let at: T.Vector3 | null = null;
      for (let i = 0; i < n; i++) {
        const b = i ? whole(J, mods, words) : first, k = b.base * (n > 1 ? .8 : 1), s = h.measure(b.obj), sk = { r: s.r * k, lo: s.lo * k, hi: s.hi * k }, yaw = (J.join?.faces && J.word === J.join.makes ? toLens(h.zip()) : h.sideOn() + .3) + (n > 1 ? (i % 3 - 1) * .3 : 0), flatOn = b.kind === 'bridges'; let to: T.Vector3, p: { x: number; y: number; z: number; yaw?: number /* (task WL1) */ } | null = null;
        if (A) { p = h.placeFor(A, sk, props) as { x: number; y: number; z: number; yaw?: number }; to = V(p.x, h.ground() + (up ? .1 - Math.min(0, sk.lo) : 0), p.z); } else { to = (at ?? h.spot(b.radius * k)).clone(); if (i) to.x += (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.max(1, b.radius * k * 2.1); }
        at ??= to.clone().setY(h.ground()); const m = h.member(t, b.obj, b.creature, to, { radius: Math.min(b.radius, 2.2), height: b.height }, k, p?.yaw ?? yaw /* (task WL1) */, flatOn ? 0 : Math.min(1.1, .3 + i * .08), b.creature ? undefined : s);
        if (p) { h.settleAt(m, p); h.takeUp(A, m, m.place!); if (!up) h.makeWay(m, t); } if (i) m.body.offset = to.clone().sub(at).setY(0); if (!b.creature) h.compile(b.obj, J.called);
      }
      const q: Joined = { t, J, word: J.join && J.word === J.join.makes ? J.join.makes : J.word ?? '', phase: Math.random() * 6.28, age: 0, asks: [], deeds: [], settled: !waits, line: h.things().some(o => o !== t && !o.gone && apart(o)) ? '' : J.join?.line?.text ?? '',
        done() { if (q.settled) return; q.settled = true; const w = q.asks.splice(0); for (const f of w) f(); } };
      joined.set(t, q); for (const a of deeds) q.deeds.push({ verb: a.verb, run: DEEDS[a.verb](kit, q, a.with ?? {}) });
      h.made(t, at!); if (q.word === 'sheep') joinSound.clank();
      if (q.line && q.word !== 'feather' && !deeds.some(a => DEEDS[a.verb].says)) wait(() => { if (!t.gone && !h.busy()) h.bark(q.line, 3); }, 1700);
      others(J, t);
      return t;
    },
    /** the motion a row's moment gives the thing itself (undefined: none; the row's own reading of it stands aside) */
    motionOf(J: Read): string | undefined { const own = J.doings.filter(d => d.who === 'it' && d.motion).pop()?.motion; if (own) return own; if (J.how === 'alone') return undefined; const acts = J.join && J.word === J.join.makes ? J.join.acts : []; return acts.some(a => a.verb === 'run') ? 'run' : acts.some(a => a.verb === 'lift') ? 'lift' : undefined; },
    is: (t: unknown) => joined.has(t as JoinThing),
    /** what a place, the page or the shell is told when it asks about a thing (null: not a joined one) */
    asks(t: unknown): Record<string, number> | null { const q = joined.get(t as JoinThing); return q ? asked(q.J, { ...q.t.props, ...Object.fromEntries(Object.entries(q.t.facts).filter(([, x]) => x)) }, q.settled) : null; },
    /** a place is about to be answered by it: its own way of doing that, if it has one */
    at(t: unknown, place: string, answers: { how: string; line: string }[]): { how: string; line: string } | null { const q = joined.get(t as JoinThing); if (!q) return null; if (q.solved) wait(() => q.solved!(place), 0); const a = q.word === q.J.join?.makes ? q.J.join.at?.[place] : undefined; return a ? { how: a.how, line: a.line ?? answers.find(x => x.how === a.how)?.line ?? '' } : null; },
    /** one more of it, for `many` */
    another(t: unknown) { const q = joined.get(t as JoinThing)!, b = whole(q.J, PLAIN, []); return { body: b.obj, radius: Math.min(b.radius, 2.2), height: b.height, creature: b.creature }; },
    /** (task SY1, B2-01) another colour, on the body as it stands (its deed may hold its parts, and may have changed them): each part keeps how light or dark it is */
    recolour(m: { inner: T.Object3D }, colour: string) {   // (task SY1, B2-01)
      const to = new T.Color(colour), c = new T.Color(), one = (x: T.Object3D, own: boolean) => {   // (`own`: its paints are its own; the oak's are shared)
        own &&= x.name !== 'oak'; const me = x as T.Mesh, p = me.material as T.MeshLambertMaterial;
        if (me.isMesh && !Array.isArray(p) && p.color && p.blending !== T.AdditiveBlending && !p.userData.keep && !me.userData.keep) {
          const was = (me.geometry.userData.paint ?? me.geometry.attributes.color) as T.BufferAttribute | undefined;
          if (was) { const g = me.geometry = me.geometry.clone(), a = g.attributes.color as T.BufferAttribute; g.userData = { ...g.userData, paint: was }; for (let i = 0; i < was.count; i++) { c.copy(to).multiplyScalar(Math.max(was.getX(i), was.getY(i), was.getZ(i))); a.setXYZ(i, c.r, c.g, c.b); } if (own) p.color.setScalar(Math.max(p.color.r, p.color.g, p.color.b)); }
          else if (own) p.color.lerp(to, .75);
          if (own && p.emissive) p.emissive.copy(c.copy(to).multiplyScalar(Math.max(p.emissive.r, p.emissive.g, p.emissive.b)));
        }
        for (const k of x.children) one(k, own);
      }; one(m.inner, true);
    },   // (task SY1, B2-01)
    /** ask the places about it: now, or when its deed is done (12 s at the most) */
    ask(t: unknown, ask: () => void) { const q = joined.get(t as JoinThing); if (!q || q.settled) ask(); else q.asks.push(ask); },
    tick(dt: number) {
      tickKit(dt);
      for (const [t, q] of joined) {
        if (t.gone) { stop(q); if (whites.size) whites.clear(); joined.delete(t); continue; } const m0 = t.members[0]; if (!m0) continue; if (h.phase() === 'lost') { q.asks.length = 0; stop(q); } if (m0.body.frozen) { stop(q); keepWhite(t); continue; } q.age += dt; const moves = JOIN_MOVES[q.word];
        for (const m of t.members) {
          if (q.J.join?.faces && q.word === q.J.join.makes && m.body.mode !== 'owned') { const to = toLens(m.holder.position) + Math.sin(q.age * .7 + m.body.phase) * .16, d = to - m.holder.rotation.y; if (m.body.mode === 'hover') m.holder.rotation.y = to; else m.holder.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4); }
          { const G = m.inner.getObjectByName('ground'); if (G?.parent) { const up = m.holder.position.y - h.ground(); G.visible = up < 4; tmp.set(m.holder.position.x, h.ground() + .015, m.holder.position.z); G.parent.worldToLocal(tmp); G.position.y = tmp.y; } }
          if (moves && !m.creature) stirMade(m.inner, moves, { t: q.age, speed: m.body.speed, mode: m.body.mode, phase: m.body.phase });
          const S = m.inner.getObjectByName('join-small'); if (S) { const w = S.userData.way as string; if (w === 'hung' || w === 'slung') S.rotation.z = Math.sin(q.age * 1.7 + m.body.phase) * (w === 'hung' ? .035 : .06); else if (w === 'lamp' || w === 'kept' || w === 'nested') S.rotation.y += dt * (w === 'kept' ? .8 : .35); else if (w === 'driven') S.position.y = Math.abs(Math.sin(q.age * 4)) * .04;
            if (w === 'hung' && m === m0 && Math.floor(q.age / 3.1) !== Math.floor((q.age - dt) / 3.1) && q.age < 40 && m.body.speed > .12) sfx.bell(Math.floor(q.age) % 7, .3); }
        }
        if (q.word === 'sheep' && m0.body.speed > .5 && Math.floor(q.age / .62) !== Math.floor((q.age - dt) / .62)) joinSound.clank(.7);
        for (const d of [...q.deeds]) if (d.run.tick(dt)) q.deeds.splice(q.deeds.indexOf(d), 1);
        if (!q.settled && (q.age > 12 || !q.deeds.length)) q.done();
      }
    },
    /** for tests */
    get state() { return [...joined.values()].map(q => ({ word: q.word, called: q.J.called, how: q.J.how, ways: q.J.ways.map(w => w.way.id), age: +q.age.toFixed(1), deeds: q.deeds.map(d => d.verb), settled: q.settled, at: q.t.members.map(m => [...m.holder.position.toArray(), m.holder.rotation.y].map(x => +x.toFixed(2))), meshes: q.t.members.map(m => { let n = 0; m.inner.traverse(x => { if ((x as T.Mesh).isMesh) n++; }); return n; }) })); },
  };
  return api;
}
