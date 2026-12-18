import * as T from 'three';
import type { Crossing } from './crossing';
import type { FreeRead } from '../kit/utter';
import type { SayMark } from '../kit/say-line';
import { beadPlan, beadCost, cutLine, type BeadCut } from '../kit/beads';
import { buildLikely, type Odds } from '../kit/likely';
import { holoMaterial, glyph, faceCamera, beam } from '../kit/holo';
import { goldWordTexture } from '../kit/peal-bells';
import { sfx } from '../sfx';
import { LIMIT_MODES, BEAD_RULES, LIMIT_SOURCES, LIMIT_GHOSTS, LIMIT_LOOK as LOOK, LIMIT_LINES, type LimitChallenge, type GhostSpec } from '../worlds/first-words-limits';

// The three limits on the crossing (task PF1, `?limits=1&challenge=tokens|memory|wild`; docs/PLAY-FIRST.md):
// 1. Beads (tokens). Every piece of a word leaves Zip's chest as a bead of light, one pluck each, rising. The chest ring shows
//    the beads left (spent ones dark). With none left the line is cut where they ran out, mid-word if need be, and what was said
//    still makes what it can (half a bridge). The far bell refills the ring on a slow beat and on arrival.
// 2. The ribbon (the context window). Spent beads circle Zip as a ribbon of fixed length; each made thing hangs from its beads
//    by a thread of light. When its last bead slides off the end the thread snaps and the thing crumbles into paint. The piece
//    under his feet trembles pale for two seconds first; if he is still on it, a gust carries him back to the bank.
// 3. Ghosts of what comes next. When the line opens, faint ghosts of the likeliest things shimmer where they would appear,
//    weighed by the game's next-word model reading what the surroundings say (kit/likely.ts). Likelier: brighter, lower hum.
//    A ghost said costs its plain beads and lands solid on a chord; anything else costs double and lands with a wobble.
//    Threads flash from a new thing to what nearby shaped it. Shouting (capitals, !) makes it all wilder.
// Off the switch none of this exists and the crossing is as it was.

/** what the dream gives the limits (dream.ts) */
export interface LimitsHost {
  root: T.Object3D; camera: T.Camera; crossing: Crossing;
  zip: () => T.Vector3; chest: () => T.Vector3;
  read: (text: string) => FreeRead;
  /** build a thing for a reading and where it would go now (null: nowhere) */
  preview: (r: FreeRead) => { body: T.Object3D; at: T.Vector3; yaw: number; height: number } | null;
  /** crumble a made thing away (it is gone after) */
  crumble: (m: LimitThing) => void;
  underfoot: (m: LimitThing) => boolean;
  /** Zip stands on land or on a made deck now */
  supported: () => boolean;
  /** a gust carries him to `to` */
  rescue: (to: T.Vector3) => void;
  bark: (s: string, secs?: number) => void;
}
/** a made thing, as the limits see it */
export interface LimitThing { obj: T.Object3D; body: T.Object3D; height: number; fray: number; r: FreeRead }

/** what a line costs and what it says, before it is said */
export interface Priced {
  text: string; r: FreeRead; plan: ReturnType<typeof beadPlan>; cut: BeadCut; factor: number; cost: number;
  ghost: Ghost | null; wild: number; partial: number; left: number;
}
interface Ghost { spec: GhostSpec; odds: Odds; thing: string | null; material: string | null; obj: T.Object3D | null; label: T.Mesh | null; mats: T.ShaderMaterial[]; rank: number; show: number; target: number; phase: number }
interface RBead { owner: LimitThing | null; colour: T.Color; landAt: number; landed: boolean }

const params = () => new URLSearchParams(location.search);
export function limitsWanted() { return params().get('limits') === '1'; }

export function buildLimits(h: LimitsHost) {
  const challenge = ((['tokens', 'memory', 'wild'] as const).find(c => c === params().get('challenge')) ?? 'toy') as LimitChallenge;
  const mode = LIMIT_MODES[challenge];
  const likely = buildLikely(LIMIT_SOURCES);
  const root = new T.Group(); root.name = 'limits'; h.root.add(root);
  let clock = 0, left = mode.ring, spentTotal = 0, nextBeat = mode.beat, ended = false, lastVisited = h.crossing.visited;
  // where he last stood on land: a gust takes him back there, never on across
  const lastLand = h.zip().clone();
  const said = new Set<string>();
  const once = (key: keyof typeof LIMIT_LINES, fill: Record<string, string> = {}, secs = 3) => {
    if (said.has(key)) return; said.add(key);
    h.bark(Object.entries(fill).reduce((s, [k, v]) => s.split(`{${k}}`).join(v), LIMIT_LINES[key]), secs);
  };
  const log: Record<string, unknown>[] = [];
  const note = (e: Record<string, unknown>) => { log.push({ t: +clock.toFixed(2), ...e }); };

  // ── beads: one instanced draw for the chest ring, one for the ribbon, one for beads in flight ──
  const beadGeo = new T.IcosahedronGeometry(1, 1);
  const beadMat = () => { const m = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }); return m; };
  const ringMesh = new T.InstancedMesh(beadGeo, beadMat(), 64); ringMesh.frustumCulled = false; ringMesh.renderOrder = 12; root.add(ringMesh);
  const ribbonMesh = new T.InstancedMesh(beadGeo, beadMat(), 64); ribbonMesh.frustumCulled = false; ribbonMesh.renderOrder = 12; root.add(ribbonMesh);
  const flyMesh = new T.InstancedMesh(beadGeo, beadMat(), 96); flyMesh.frustumCulled = false; flyMesh.renderOrder = 13; root.add(flyMesh);
  for (const mesh of [ringMesh, ribbonMesh, flyMesh]) for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, new T.Color(LOOK.bead));
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), C = new T.Color();
  const put = (mesh: T.InstancedMesh, i: number, p: T.Vector3, s: number, c: T.Color) => { S.setScalar(Math.max(.0001, s)); M.compose(p, Q, S); mesh.setMatrixAt(i, M); mesh.setColorAt(i, c); };

  // the ribbon's line: a faint thread through its slots
  const lineGeo = new T.BufferGeometry(); const linePts = new Float32Array(66 * 3); lineGeo.setAttribute('position', new T.BufferAttribute(linePts, 3));
  const ribbonLine = new T.Line(lineGeo, new T.LineBasicMaterial({ color: LOOK.thread, transparent: true, opacity: .28, depthWrite: false, blending: T.AdditiveBlending }));
  ribbonLine.frustumCulled = false; root.add(ribbonLine);

  const ribbon: RBead[] = [];          // newest first
  const pending: RBead[] = [];         // said, still flying to the ribbon
  const flying: { from: T.Vector3; to: () => T.Vector3; t: number; dur: number; c: T.Color; s: number; then?: () => void }[] = [];
  const hues = new Map<LimitThing, T.Color>(); let hueI = 0;
  const hueOf = (m: LimitThing | null) => { if (!m) return new T.Color(LOOK.spent).lerp(new T.Color(LOOK.bead), .5); let c = hues.get(m); if (!c) { c = new T.Color(LOOK.colours[hueI++ % LOOK.colours.length]).lerp(new T.Color(LOOK.bead), .35); hues.set(m, c); } return c; };
  const spacing = () => Math.min(.3, Math.PI * 1.75 / Math.max(1, mode.ribbon));
  /** where ribbon slot i is now (0: newest) */
  const slot = (i: number, out = new T.Vector3()) => {
    const z = h.zip(), a = clock * .35 + i * spacing(), r = .9;
    return out.set(z.x + Math.cos(a) * r, z.y + 1.85 + Math.sin(a * 2 + clock) * .04 - i * .006, z.z + Math.sin(a) * r);
  };
  /** the chest ring's bead i of the ring's capacity, in a circle facing the camera */
  const camRight = new T.Vector3(), camUp = new T.Vector3();
  const ringAt = (i: number, out = new T.Vector3()) => {
    const c = h.chest(), a = Math.PI / 2 - i / mode.ring * Math.PI * 2, r = .12 + mode.ring * .0018;
    return out.copy(c).addScaledVector(camRight, Math.cos(a) * r).addScaledVector(camUp, Math.sin(a) * r);
  };

  // ── threads: each made thing hangs from its newest bead on the ribbon ──
  const threads = new Map<LimitThing, ReturnType<typeof beam>>();
  const breaks: { a: ReturnType<typeof beam>; b: ReturnType<typeof beam>; p: T.Vector3; top: T.Vector3; bead: T.Vector3; t: number }[] = [];
  const topOf = (m: LimitThing, out = new T.Vector3()) => { const b = new T.Box3().setFromObject(m.body); return b.isEmpty() ? out.copy(m.obj.position) : b.getCenter(out).setY(b.max.y + .05); };
  const tops = new WeakMap<LimitThing, T.Vector3>();

  // ── paint: a thing whose thread snapped crumbles into flakes of its own colours ──
  const flakeGeo = new T.PlaneGeometry(.075, .05);
  const flakeMesh = new T.InstancedMesh(flakeGeo, new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, transparent: true, depthWrite: false }), 220);
  flakeMesh.frustumCulled = false; flakeMesh.renderOrder = 11; root.add(flakeMesh);
  for (let i = 0; i < flakeMesh.count; i++) { flakeMesh.setMatrixAt(i, new T.Matrix4().makeScale(0, 0, 0)); flakeMesh.setColorAt(i, new T.Color('#ffffff')); }
  const flakes: { p: T.Vector3; v: T.Vector3; r: T.Euler; w: T.Vector3; life: number; c: T.Color }[] = []; let flakeI = 0;
  function crumbleFlakes(m: LimitThing) {
    const cols: T.Color[] = [];
    m.body.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; for (const mt of (Array.isArray(me.material) ? me.material : [me.material])) { const c = (mt as T.MeshLambertMaterial).color; if (c && !(mt as T.MeshLambertMaterial).vertexColors) cols.push(c.clone()); else if ((mt as T.MeshLambertMaterial).vertexColors) cols.push(new T.Color('#ff5180'), new T.Color('#70bd70'), new T.Color('#fff0cd'), new T.Color('#f46aaa')); } });
    if (!cols.length) cols.push(hueOf(m));
    const b = new T.Box3().setFromObject(m.body); if (b.isEmpty()) return;
    for (let i = 0; i < 90; i++) {
      const p = new T.Vector3(T.MathUtils.lerp(b.min.x, b.max.x, Math.random()), T.MathUtils.lerp(b.min.y, b.max.y, Math.random()), T.MathUtils.lerp(b.min.z, b.max.z, Math.random()));
      const f = { p, v: new T.Vector3((Math.random() - .5) * .8, Math.random() * .9, (Math.random() - .5) * .8), r: new T.Euler(Math.random() * 6, Math.random() * 6, 0), w: new T.Vector3(Math.random() * 8 - 4, Math.random() * 8 - 4, 0), life: 1.4 + Math.random() * .9 + i * .006, c: cols[i % cols.length].clone() };
      if (flakes.length < flakeMesh.count) flakes.push(f); else flakes[flakeI++ % flakes.length] = f;
    }
  }

  // ── doomed: the piece underfoot, pale and trembling, before it goes ──
  const doomed: { m: LimitThing; t: number; mats: T.Material[] }[] = [];
  let lastCreak = 0;

  function snap(m: LimitThing) {
    const th = threads.get(m); const top = topOf(m), bead = th ? (th.mesh.userData.bead as T.Vector3 ?? h.chest()) : h.chest();
    if (th) { root.remove(th.mesh); threads.delete(m); }
    const mid = bead.clone().lerp(top, .5);
    const a = beam({ color: LOOK.thread, radius: .012 }), b = beam({ color: LOOK.thread, radius: .012 }); root.add(a.mesh, b.mesh);
    breaks.push({ a, b, p: mid, top, bead: bead.clone(), t: 0 });
    sfx.snap(); note({ e: 'snap', thing: m.r.thing });
    if (m.fray < 0) { crumbleFlakes(m); h.crumble(m); }
    once('snap');
  }
  function doom(m: LimitThing) {
    if (doomed.some(d => d.m === m)) return;
    const mats: T.Material[] = [];
    m.body.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; for (const mt of (Array.isArray(me.material) ? me.material : [me.material])) { mt.transparent = true; mats.push(mt); } });
    doomed.push({ m, t: 0, mats }); note({ e: 'warn', thing: m.r.thing }); once('warn', {}, 2.2); sfx.creak();
  }
  /** a bead left the ribbon's end: if it was its thing's last, the thread snaps */
  function fellOff(b: RBead) {
    const p = slot(mode.ribbon); flying.push({ from: p.clone(), to: () => p.clone().setY(p.y - 1.6), t: 0, dur: .9, c: b.colour.clone().multiplyScalar(.6), s: .05 });
    const m = b.owner; if (!m) return;
    if (ribbon.some(x => x.owner === m) || pending.some(x => x.owner === m) || m.fray >= 0) return;
    if (h.underfoot(m)) doom(m); else snap(m);
  }

  // ── ghosts ──
  let ghosts: Ghost[] = [];
  let wildNow = mode.wild;
  const wildOf = (text: string) => {
    const letters = text.replace(/[^A-Za-z]/g, ''), caps = letters.replace(/[^A-Z]/g, '').length;
    const shout = letters.length >= 2 ? Math.min(LOOK.capsMax, caps / letters.length * LOOK.caps) : 0;
    const bangs = Math.min(LOOK.bangMax, (text.match(/!/g)?.length ?? 0) * LOOK.bang);
    return Math.min(1, mode.wild + shout + bangs);
  };
  function clearGhosts() {
    for (const g of ghosts) { if (g.obj) { root.remove(g.obj); g.obj.traverse(x => { const me = x as T.Mesh; if (me.isMesh) me.geometry.dispose(); }); } if (g.label) root.remove(g.label); for (const m of g.mats) m.dispose(); }
    ghosts = [];
  }
  function showGhosts() {
    clearGhosts();
    const z = h.zip(), w = wildNow;
    const pool = LIMIT_GHOSTS.filter(g => !g.wild || w > .4);
    const odds = likely.odds(pool.map(g => g.words), z.x, z.z);
    const ranked = pool.map((spec, i) => ({ spec, odds: odds[i] })).sort((a, b) => b.odds.p - a.odds.p);
    const want = LOOK.ghosts + Math.round(w * LOOK.wildGhosts);
    // the wild setting lets unlikely ones in at random
    const picked = ranked.slice(0, LOOK.ghosts);
    for (const g of ranked.slice(LOOK.ghosts)) if (picked.length < want && Math.random() < .35 + w * .5) picked.push(g);
    const seen = new Set<string>();
    picked.forEach((g, rank) => {
      const r = h.read(g.spec.say);
      const key = `${r.thing}|${r.material}`; if (!r.thing || seen.has(key)) return; seen.add(key);
      const pv = h.preview(r); if (!pv) return;
      const obj = new T.Group(); obj.name = 'limits-ghost';
      obj.add(pv.body); obj.position.copy(pv.at); obj.rotation.y = pv.yaw + Math.PI / 2 + (r.turn ?? 0); if (r.floating) obj.position.y += 1.2;
      const hot = new T.Color(LOOK.ghost).lerp(new T.Color(LOOK.hot), Math.min(1, w * 1.2));
      const mats: T.ShaderMaterial[] = [];
      pv.body.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; const hm = holoMaterial({ color: '#' + hot.getHexString(), opacity: 0, intensity: .85, scan: .6, edge: 2.4 }); mats.push(hm); me.material = hm; me.castShadow = false; me.receiveShadow = false; });
      root.add(obj); obj.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(pv.body), c = b.getCenter(new T.Vector3());
      const label = glyph(g.spec.say.replace(/^an? /, ''), { height: .24, color: '#' + hot.getHexString(), backing: false, intensity: 1.2 });
      label.position.set(c.x, b.max.y + .3 + ghosts.length * .3, c.z); (label.material as T.ShaderMaterial).uniforms.uOpacity.value = 0; root.add(label); mats.push(label.material as T.ShaderMaterial);
      ghosts.push({ spec: g.spec, odds: g.odds, thing: r.thing, material: r.material, obj, label, mats, rank, show: 0, target: 0, phase: ghosts.length * 2.1 });
    });
    const top = ghosts[0]?.odds.p || 1;
    for (const g of ghosts) g.target = .25 + .75 * Math.sqrt(g.odds.p / top);
    // likelier hums lower
    ghosts.forEach((g, i) => sfx.ghostHum(98 * 2 ** (i * 5 / 12) * (1 + (Math.random() - .5) * w * .08), .5 + .5 * g.target, i * .14));
    note({ e: 'ghosts', at: [+z.x.toFixed(2), +z.z.toFixed(2)], list: ghosts.map(g => ({ say: g.spec.say, p: +g.odds.p.toFixed(3) })) });
  }
  const ghostFor = (r: FreeRead) => r.thing ? ghosts.find(g => g.thing === r.thing && g.material && g.material === r.material) ?? ghosts.find(g => g.thing === r.thing && !g.material) ?? null : null;
  /** ghosts brighten for what is being typed, dim for the rest */
  let typedFor: Ghost | null = null, typedAny = false;

  // ── pricing a line ──
  function price(text: string): Priced {
    const wild = wildOf(text);
    const plan = beadPlan(text, BEAD_RULES);
    const full = h.read(text);
    const ghost = ghostFor(full);
    const factor = full.thing && !ghost ? LOOK.unlikely : 1;
    const cost = beadCost(plan, factor);
    const cut = cutLine(text, plan, left, factor);
    let r = full, partial = 1;
    if (cut.clipped || cut.dropped) {
      const before = h.read(cut.said);
      r = before;
      if (cut.clipped) {
        const withWord = h.read((cut.said + ' ' + cut.clipped.raw).trim());
        if (withWord.thing && withWord.thing !== before.thing) { r = withWord; partial = Math.max(.25, cut.clipped.said); }
      }
    }
    return { text: cut.said, r, plan, cut, factor, cost, ghost, wild, partial, left };
  }
  /** shape the reading by how it was said: half a thing when cut mid-word, bigger and less exact when wild */
  function shape(p: Priced): FreeRead {
    const r = { ...p.r };
    if (!r.thing) return r;
    if (p.partial < 1) { r.size = +(r.size * p.partial).toFixed(2); r.scale = (r.scale ?? 1) * Math.max(.5, p.partial); }
    const w = p.wild;
    if (w > .3) {
      if (Math.random() < w * LOOK.wildSwap && ghosts.length > 1) {
        const other = ghosts[Math.floor(Math.random() * ghosts.length)];
        const o = h.read(other.spec.say);
        if (o.thing) Object.assign(r, { thing: o.thing, archetype: o.archetype, size: o.size, material: o.material, weak: o.weak });
      }
      const k = 1 + (Math.random() - .25) * w * LOOK.wildSize;
      r.size = +(r.size * k).toFixed(2); r.scale = (r.scale ?? 1) * Math.max(.6, k);
      if (Math.random() < w * LOOK.wildColour) r.colour = LOOK.colours[Math.floor(Math.random() * LOOK.colours.length)];
    }
    return r;
  }

  // ── wobble and arrival ──
  const wobbles: { m: LimitThing; t: number }[] = [];
  const flashes: { b: ReturnType<typeof beam>; from: T.Vector3; to: T.Vector3; t: number }[] = [];

  const api = {
    challenge, mode, log,
    get left() { return left; }, get spent() { return spentTotal; }, get ended() { return ended; },
    get ribbon() { return ribbon.map(b => b.owner?.r.thing ?? null); },
    get ghosts() { return ghosts.map(g => ({ say: g.spec.say, thing: g.thing, material: g.material, p: +g.odds.p.toFixed(3), shown: +g.show.toFixed(2) })); },
    get doomed() { return doomed.length; },
    get wild() { return wildNow; },
    price, shape,
    /** the line opened: ghosts of what comes next */
    open() { open = true; wildNow = mode.wild; typedFor = null; typedAny = false; showGhosts(); },
    /** as the player types: the ghost it matches brightens; the words past the beads are struck; returns the marks to add */
    change(text: string, marks: SayMark[]): SayMark[] {
      const w = wildOf(text);
      if (Math.abs(w - wildNow) > .15) { wildNow = w; showGhosts(); } else wildNow = w;
      if (!text.trim()) { typedFor = null; typedAny = false; preview = 0; return marks; }
      const p = price(text);
      typedFor = p.ghost; typedAny = !!p.r.thing || !!h.read(text).thing; preview = Math.min(left, p.cost);
      if (!p.cut.clipped && !p.cut.dropped) return marks;
      const words = text.split(/\s+/).filter(Boolean), out = marks.slice();
      const keepN = p.cut.said.split(/\s+/).filter(Boolean).length;
      for (let i = keepN; i < words.length; i++) out[i] = 'fell';
      return out;
    },
    close() { open = false; clearGhosts(); preview = 0; },
    /** a line was said: spend its beads, send them out, hang what it made on the ribbon */
    spoke(p: Priced, m: LimitThing | null) {
      const n = p.cut.spent; left -= n; spentTotal += n;
      note({ e: 'said', text: p.text, cost: p.cost, spent: n, left, factor: p.factor, ghost: p.ghost?.spec.say ?? null, thing: m?.r.thing ?? null, partial: p.partial, wild: +p.wild.toFixed(2), clipped: p.cut.clipped?.raw ?? null, dropped: p.cut.dropped, size: m?.r.size ?? null });
      if (!n) return;
      // each bead leaves the chest, plucks, and flies to the head of the ribbon
      const beads = n / p.factor;
      for (let i = 0; i < beads; i++) {
        const c = hueOf(m).clone(), b: RBead = { owner: m, colour: c, landAt: clock + .18 + i * .09, landed: false }; pending.push(b);
        const from = ringAt(left + (beads - i - 1) * p.factor).clone();
        flying.push({ from, to: () => slot(0), t: -i * .09, dur: .18, c, s: .055 });
        sfx.pluck(i, beads, p.wild, i * .09);
      }
      if (p.cut.clipped || p.cut.dropped) { if (m) once('cut', { thing: m.r.thing ?? 'thing' }); else once('cut-none'); }
      if (!m) return;
      tops.set(m, topOf(m));
      if (p.ghost) {
        sfx.chord(p.wild, beads * .09 + .05);
        // what nearby shaped it: threads flash from it to each source that gave it its odds
        const top = topOf(m);
        for (const f of p.ghost.odds.from) {
          const to = new T.Vector3(f.at[0], h.zip().y + .4, f.at[1]); const b = beam({ color: LOOK.thread, radius: .01 + .02 * f.share }); root.add(b.mesh);
          flashes.push({ b, from: top.clone(), to, t: -beads * .09 }); sfx.run(f.share, beads * .09 + .2);
        }
      } else { wobbles.push({ m, t: 0 }); sfx.offKey(beads * .09 + .05); if (ribbon.length + pending.length <= mode.ribbon) once('unlikely'); }
      if (p.wild > .5) once('wild', {}, 2.4);
    },
    /** nothing could be said: the ring is empty */
    empty() { once('empty'); sfx.hmm(); note({ e: 'empty' }); ringFlash = 1; },
    tick(dt: number) {
      clock += dt;
      const cam = h.camera; camRight.setFromMatrixColumn(cam.matrixWorld, 0); camUp.setFromMatrixColumn(cam.matrixWorld, 1);
      // the bell: a slow beat, and arrival
      if (h.crossing.onLand(h.zip())) lastLand.copy(h.zip());
      const visited = h.crossing.visited;
      if (clock >= nextBeat || (visited && !lastVisited)) {
        nextBeat = clock + mode.beat;
        if (!(visited && !lastVisited)) h.crossing.strike();
        if (left < mode.ring) refill();
      }
      if (visited && !lastVisited && challenge !== 'toy' && !ended) end();
      lastVisited = visited;
      // beads land on the ribbon; the oldest fall off its end
      for (let i = 0; i < pending.length; i++) { const b = pending[i]; if (b.landAt > clock) continue; pending.splice(i--, 1); b.landed = true; ribbon.unshift(b); while (ribbon.length > mode.ribbon) fellOff(ribbon.pop()!); }
      // the chest ring
      ringFlash = Math.max(0, ringFlash - dt * 1.5); ringAwake += ((open || pending.length || flying.length ? 1 : 0) - ringAwake) * Math.min(1, dt * (open ? 8 : 1.2));
      for (let i = 0; i < ringMesh.count; i++) {
        if (i >= mode.ring) { put(ringMesh, i, P.set(0, -999, 0), 0, C); continue; }
        const lit = i < left, blink = lit && i >= left - preview && preview > 0;
        const k = blink ? .55 + .45 * Math.sin(clock * 14) : 1;
        const awake = Math.max(ringAwake, ringFlash); C.set(lit ? (blink ? LOOK.warn : LOOK.bead) : LOOK.spent).multiplyScalar(lit ? (.3 + .5 * awake) * k : .4 + ringFlash * 2);
        put(ringMesh, i, ringAt(i, P), (lit ? .014 : .011) * (1 + .25 * awake), C);
      }
      ringMesh.instanceMatrix.needsUpdate = true; if (ringMesh.instanceColor) ringMesh.instanceColor.needsUpdate = true;
      // the ribbon and its line
      const n = Math.min(ribbon.length, ribbonMesh.count), L = mode.ribbon;
      for (let i = 0; i < ribbonMesh.count; i++) {
        if (i >= n) { put(ribbonMesh, i, P.set(0, -999, 0), 0, C); continue; }
        const b = ribbon[i], tail = i >= L - 2 ? .45 : 1;
        slot(i, P); const near = T.MathUtils.clamp((P.distanceTo(cam.position) - .9) / 1.2, 0, 1); C.copy(b.colour).multiplyScalar(1.8 * tail * near); put(ribbonMesh, i, P, .045 * (i >= L - 1 ? .8 : 1) * (.4 + .6 * near), C);
      }
      ribbonMesh.instanceMatrix.needsUpdate = true; if (ribbonMesh.instanceColor) ribbonMesh.instanceColor.needsUpdate = true;
      const pts = Math.min(66, L + 1);
      for (let i = 0; i < 66; i++) { slot(Math.min(i, pts - 1), P); linePts[i * 3] = P.x; linePts[i * 3 + 1] = P.y; linePts[i * 3 + 2] = P.z; }
      lineGeo.attributes.position.needsUpdate = true; lineGeo.setDrawRange(0, pts); (ribbonLine.material as T.LineBasicMaterial).opacity = ribbon.length ? .26 : .08 + .14 * ringAwake;
      // threads: from each thing's newest bead to the thing
      const live = new Set<LimitThing>();
      ribbon.forEach((b, i) => { if (!b.owner || b.owner.fray >= 0 || live.has(b.owner)) return; live.add(b.owner);
        let th = threads.get(b.owner); if (!th) { th = beam({ color: LOOK.thread, radius: .008 }); (th.mesh.material as T.ShaderMaterial).uniforms.uOpacity.value = .35; root.add(th.mesh); threads.set(b.owner, th); }
        const bead = slot(i); th.mesh.userData.bead = bead;
        const top = tops.get(b.owner) ?? topOf(b.owner);
        const d = doomed.find(x => x.m === b.owner);
        th.set(bead, d ? top.clone().add(P.set(Math.sin(clock * 50) * .05, 0, 0)) : top);
        (th.mesh.material as T.ShaderMaterial).uniforms.uOpacity.value = d ? (Math.sin(clock * 22) > 0 ? .8 : .2) : .35;
      });
      for (const [m, th] of threads) if (!live.has(m) && !doomed.some(d => d.m === m)) { root.remove(th.mesh); threads.delete(m); }
      // doomed pieces: pale, trembling, then gone
      for (const d of [...doomed]) {
        d.t += dt; const k = d.t / LOOK.warnSecs;
        d.m.body.position.set(Math.sin(clock * 47) * .03 * (.4 + k), 0, Math.cos(clock * 39) * .02 * (.4 + k));
        const pale = .5 + .5 * Math.sin(clock * 18); for (const mt of d.mats) { const ml = mt as T.MeshLambertMaterial; ml.opacity = .3 + .45 * pale; if (ml.emissive) { ml.emissive.set(LOOK.ghost); ml.emissiveIntensity = .25 + .5 * pale; } }
        if (clock - lastCreak > .45) { lastCreak = clock; sfx.creak(); }
        const th = threads.get(d.m); if (th) th.set(th.mesh.userData.bead ?? h.chest(), (tops.get(d.m) ?? topOf(d.m)).clone().add(P.set(Math.sin(clock * 50) * .05, 0, 0)));
        if (d.t >= LOOK.warnSecs) {
          doomed.splice(doomed.indexOf(d), 1); d.m.body.position.set(0, 0, 0);
          snap(d.m);
          if (!h.supported()) { const home = h.crossing.nearestBank(lastLand); h.rescue(home); note({ e: 'rescued' }); once('rescued', {}, 2.6); }
        }
      }
      // broken threads recoil and fade
      for (const b of [...breaks]) {
        b.t += dt; const k = Math.min(1, b.t / .5);
        b.a.set(b.bead, b.bead.clone().lerp(b.p, 1 - k).add(P.set(0, -k * .3, 0))); b.b.set(b.top, b.top.clone().lerp(b.p, 1 - k).add(P.set(0, -k * .3, 0)));
        for (const x of [b.a, b.b]) (x.mesh.material as T.ShaderMaterial).uniforms.uOpacity.value = .8 * (1 - k);
        if (k >= 1) { root.remove(b.a.mesh, b.b.mesh); breaks.splice(breaks.indexOf(b), 1); }
      }
      // beads in flight
      let fi = 0;
      for (const f of [...flying]) {
        f.t += dt; if (f.t < 0) { put(flyMesh, fi++, P.set(0, -999, 0), 0, f.c); continue; }
        const k = Math.min(1, f.t / f.dur), e = k * k * (3 - 2 * k), to = f.to();
        P.copy(f.from).lerp(to, e); P.y += Math.sin(e * Math.PI) * .35;
        if (fi < flyMesh.count) put(flyMesh, fi++, P, f.s * (1 - .3 * k), C.copy(f.c).multiplyScalar(1.6 * (f.dur > .5 ? 1 - k : 1)));
        if (k >= 1) { flying.splice(flying.indexOf(f), 1); f.then?.(); }
      }
      for (let i = fi; i < flyMesh.count; i++) put(flyMesh, i, P.set(0, -999, 0), 0, C);
      flyMesh.instanceMatrix.needsUpdate = true; if (flyMesh.instanceColor) flyMesh.instanceColor.needsUpdate = true;
      // ghosts: likelier brighter; wild ones flicker; the one being typed brightens
      for (const g of ghosts) {
        const goal = typedFor ? (g === typedFor ? 1 : .08) : typedAny ? .1 : g.target;
        g.show += (goal - g.show) * Math.min(1, dt * 6);
        const flick = 1 - wildNow * .7 * (.5 + .5 * Math.sin(clock * (9 + g.rank * 3.7) + g.phase * 3) * Math.sin(clock * 5.3 + g.phase));
        const shimmer = .72 + .28 * Math.sin(clock * 2.2 + g.phase);
        const o = g.show * flick * shimmer;
        for (const mt of g.mats) mt.uniforms.uOpacity.value = mt === g.label?.material ? Math.min(1, o * 1.3) : o * (.2 + .25 * wildNow);
        if (g.label) faceCamera(g.label, h.camera);
      }
      // unlikely things wobble in
      for (const w of [...wobbles]) {
        w.t += dt; const k = Math.max(0, 1 - w.t / 2.2);
        w.m.body.rotation.z = Math.sin(w.t * 13) * .09 * k; w.m.body.rotation.x = Math.sin(w.t * 9 + 1) * .05 * k;
        if (k <= 0 || w.m.fray >= 0) { w.m.body.rotation.set(0, 0, 0); wobbles.splice(wobbles.indexOf(w), 1); }
      }
      // what shaped it: threads flash out to the sources and fade
      for (const f of [...flashes]) {
        f.t += dt; const k = T.MathUtils.clamp(f.t / .35, 0, 1), fade = T.MathUtils.clamp(1 - (f.t - .5) / .9, 0, 1);
        f.b.set(f.from, f.from.clone().lerp(f.to, k)); (f.b.mesh.material as T.ShaderMaterial).uniforms.uOpacity.value = f.t < 0 ? 0 : .9 * fade;
        if (f.t > 1.4) { root.remove(f.b.mesh); flashes.splice(flashes.indexOf(f), 1); }
      }
      // paint flakes fall, turn and fade
      for (let i = 0; i < flakeMesh.count; i++) {
        const f = flakes[i];
        if (!f || f.life <= 0) { M.makeScale(0, 0, 0); flakeMesh.setMatrixAt(i, M); continue; }
        f.life -= dt; f.v.y -= 2.4 * dt; f.v.multiplyScalar(1 - dt * .8); f.p.addScaledVector(f.v, dt); f.r.x += f.w.x * dt; f.r.y += f.w.y * dt;
        Q.setFromEuler(f.r); S.setScalar(Math.min(1, f.life * 1.2)); M.compose(f.p, Q, S); flakeMesh.setMatrixAt(i, M); flakeMesh.setColorAt(i, f.c);
      }
      flakeMesh.instanceMatrix.needsUpdate = true; if (flakeMesh.instanceColor) flakeMesh.instanceColor.needsUpdate = true;
      Q.identity();
      // the loud end
      for (const l of [...later]) if (l.t <= clock) { later.splice(later.indexOf(l), 1); l.fn(); }
      if (endGlyph) { endT += dt; skyAt(0, .4, 7, endGlyph.position); endGlyph.quaternion.copy(h.camera.quaternion); const s = (1 + Math.max(0, .3 - endT) * 2.2) * Math.min(1, Math.max(0, 9 - endT)); endGlyph.scale.setScalar(Math.max(.0001, s)); }
      // the count's beads stay ringed round the number, twinkling, then drift off
      for (let i = 0; i < endRing.length; i++) { const e = endRing[i]; if (clock < e.at) continue; const age = clock - e.at; if (age > 9) continue;
        if (fi < flyMesh.count) put(flyMesh, fi++, skyAt(e.sx, e.sy + Math.sin(clock * 3 + i) * .01 + Math.max(0, age - 6) * .1, 7, P), .05 * (.8 + .2 * Math.sin(clock * 9 + i)) * Math.min(1, 9 - age), C.copy(e.c).multiplyScalar(1.6)); }
      for (let i = fi; i < flyMesh.count; i++) put(flyMesh, i, P.set(0, -999, 0), 0, C);
      flyMesh.instanceMatrix.needsUpdate = true; if (flyMesh.instanceColor) flyMesh.instanceColor.needsUpdate = true;
    },
    dispose() { clearGhosts(); h.root.remove(root); },
  };
  let preview = 0, ringFlash = 0, ringAwake = 0, open = false;
  function refill() {
    const from = h.crossing.bellAt();
    const n = mode.ring - left;
    for (let i = 0; i < n; i++) {
      const idx = left + i, c = new T.Color(LOOK.bead);
      flying.push({ from: from.clone().add(new T.Vector3((Math.random() - .5) * .6, (Math.random() - .5) * .6, (Math.random() - .5) * .6)), to: () => ringAt(idx), t: -i * .035, dur: .9, c, s: .05,
        then: () => { if (left < mode.ring) { left++; sfx.refill(left, mode.ring); } } });
    }
    note({ e: 'refill', n });
  }
  let endGlyph: T.Mesh | null = null, endT = 0;
  const endRing: { sx: number; sy: number; c: T.Color; at: number }[] = [];
  const later: { t: number; fn: () => void }[] = [];
  /** a point in the sky in front of the camera: x, y in screen units (-1..1), `d` metres out (the game's sky writing) */
  const skyAt = (x: number, y: number, d: number, out = new T.Vector3()) => {
    const c = h.camera as T.PerspectiveCamera, hh = Math.tan((c.fov ?? 50) * Math.PI / 360) * d, ww = hh * (c.aspect ?? 1.6);
    return out.set(x * ww, y * hh, -d).applyMatrix4(c.matrixWorld);
  };
  function end() {
    ended = true;
    // the loud moment: every bead spent flies up into the sky, one pluck each (you hear it count), ringing a gold number
    const n = Math.min(48, spentTotal);
    for (let i = 0; i < n; i++) {
      const a = (i / Math.max(1, n)) * Math.PI * 2, sx = Math.cos(a) * .34, sy = .4 + Math.sin(a) * .2, c = new T.Color(LOOK.colours[i % LOOK.colours.length]).lerp(new T.Color(LOOK.bead), .3);
      flying.push({ from: h.chest().clone(), to: () => skyAt(sx, sy, 7), t: -i * .07, dur: .55, c, s: .07, then: () => sfx.pluck(i, n) });
      endRing.push({ sx, sy, c, at: clock + .55 + i * .07 });
    }
    later.push({ t: clock + .6 + n * .07, fn: () => {
      const { tex, aspect } = goldWordTexture(`${spentTotal} beads`), hgt = .75;
      endGlyph = new T.Mesh(new T.PlaneGeometry(hgt * aspect, hgt), new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      endGlyph.renderOrder = 14; root.add(endGlyph); endT = 0; sfx.fanfare();
    } });
    note({ e: 'end', challenge, beads: spentTotal });
  }
  return api;
}
export type Limits = ReturnType<typeof buildLimits>;
