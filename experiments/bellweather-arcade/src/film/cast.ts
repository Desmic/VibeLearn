import * as T from 'three';
import type { Townsperson } from '../townsfolk-rig';
import { applyPose, type Turn } from '../kit/acting';
import { FILM } from '../worlds/first-words-film';
import { vineBridge, carrier, glassTower } from './set-pieces';
import { buildGathering, type Gathering } from './gathering';
import type { FilmSound } from './film-sound';

// (task FL1) The opening film's cast and set pieces for boards 3 to 5 (data: worlds/first-words-film.ts FILM.cast). Everything
// is placed from the film's clock, so the film can be sought to any moment; the people's clips run on with the frames.
//   board 3  a woman steps off the court's south rim and says a word in mid-step; a bridge of light and vine grows under her
//            foot and she walks out on it toward the lake; people stroll the court with nothing in their hands while small
//            carriers drift over them with bread, flowers and fruit
//   board 4  a man speaks a tower of glass flowers up out of the ground; the people round him cheer and walk on; he stays,
//            and looks at what he made as if asking it something (the court's own glass-flower man, the same seed)
//   board 5  the town round the pool, quiet; the light lifts off the water, the trees, the walls and their breath and pours to
//            one point; it builds him, feet first, the ring, the crown last; a child crosses the stones and ties his scarf
// The town's own people (the court's actors, the painted life) go on living round this; the court's actors turn to the light.

export interface CastGame { scene: T.Scene; camera: T.PerspectiveCamera; renderer: T.WebGLRenderer; zip: T.Object3D }
type V2 = [number, number];
const W = window as unknown as Record<string, any>;
const C = FILM.cast;
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerp2 = (a: V2, b: V2, k: number, y: number, out: T.Vector3) => out.set(a[0] + (b[0] - a[0]) * k, y, a[1] + (b[1] - a[1]) * k);
const yawTo = (dx: number, dz: number) => Math.atan2(-dx, -dz);
const GROUND = .13;

/** a person of the town for the film: the game's own maker (null until the body kit is in) */
function person(seed: number): Townsperson | null { const f = W.__vlPerson as ((s: number) => Townsperson | null) | undefined; return f ? f(seed) : null; }

export function buildFilmCast(g: CastGame, sound: FilmSound | null) {
  const root = new T.Group(); root.name = 'film-cast'; g.scene.add(root);
  g.renderer.localClippingEnabled = true;
  const anchors: Record<string, T.Vector3> = {};
  const tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const court = () => W.__vlCourtScene as { actors: { id: string; p: Townsperson }[]; gaze(at: T.Vector3 | null): void } | undefined;
  const actor = (id: string) => court()?.actors.find(a => a.id === id)?.p ?? null;
  let lastT = -1, wardenObj: T.Object3D | null | undefined, wardenWas = false;
  const warden = () => (wardenObj ??= g.scene.getObjectByName('warden-court') ?? null) || (wardenObj = undefined, null);

  // ── people: the crowd (14), the woman who steps off the rim, the glass man, the child ──
  type Actor = { p: Townsperson; speed: number; still: number; pose: Record<string, Turn> | null; poseK: number };
  const mk = (seed: number, scale = 1): Actor | null => { const p = person(seed); if (!p) return null; p.root.scale.setScalar(scale); p.root.visible = false; root.add(p.root); const a: Actor = { p, speed: 0, still: 0, pose: null, poseK: 0 };
    p.act = bones => { if (a.pose && a.poseK > 0) applyPose(bones, a.pose, a.poseK); }; return a; };
  const crowd = C.crowd.map(s => mk(s)).filter((x): x is Actor => !!x);
  const stepper = mk(C.city.stepper.seed), man = mk(C.glass.seed), child = mk(C.birth.child.seed, C.birth.child.scale);
  const all = [...crowd, stepper, man, child].filter((x): x is Actor => !!x);
  const headOf = (a: Actor | null, out: T.Vector3) => a ? a.p.headTop.getWorldPosition(out) : out.set(0, 0, 0);
  const place = (a: Actor | null, x: number, z: number, yaw: number, y = GROUND) => { if (!a) return; a.p.root.position.set(x, y, z); a.p.root.rotation.y = yaw; a.p.root.visible = true; };

  // ── board 3: the bridge under her foot; the carriers ──
  const S = C.city.stepper;
  const rim = new T.Vector3(...S.rim), bridge = vineBridge(rim, new T.Vector3(...S.to), { width: .85, sag: .6, seed: 5 }); bridge.root.visible = false; root.add(bridge.root);
  const carriers = C.city.carriers.map((c, i) => { const m = carrier(c.cargo, 30 + i); m.visible = false; root.add(m); return { c, m, from: new T.Vector3(...c.from), to: new T.Vector3(...c.to) }; });

  // ── board 4: the tower ──
  const G4 = C.glass, tower = glassTower({ height: G4.height, n: 30, seed: 11 }); tower.root.position.set(...G4.tower); tower.root.visible = false; root.add(tower.root);
  const towerTop = new T.Vector3(G4.tower[0], G4.tower[1] + G4.height * .85, G4.tower[2]);

  // ── board 5: the gathering into him ──
  const B = C.birth, here = new T.Vector3(B.at[0], GROUND, B.at[1]), gatherAt = new T.Vector3(B.at[0], B.gather, B.at[1]);
  let gathering: Gathering | null = null;
  const ringSpot = (i: number) => { const r = B.ring.find(x => x[0] === i); if (!r) return null; const a = r[1], d = r[2]; return [here.x + Math.sin(a) * d, here.z - Math.cos(a) * d] as V2; };   // (his front is north, -z)
  const buildGather = () => {
    if (gathering) return;
    const from: { pts: T.Vector3[]; lift: number }[] = [];
    const water: T.Vector3[] = []; for (let i = 0; i < B.water.length; i++) { const [x, z] = B.water[i]; for (let k = 0; k < 6; k++) water.push(new T.Vector3(x + (Math.random() - .5) * .8, .2, z + (Math.random() - .5) * .8)); }
    from.push({ pts: water, lift: B.lifts.water });
    const trees: T.Vector3[] = []; for (const [x, y, z, r] of B.trees) for (let k = 0; k < 30; k++) trees.push(new T.Vector3(x, y, z).add(tmp.randomDirection().multiplyScalar(r * Math.cbrt(Math.random()))));
    from.push({ pts: trees, lift: B.lifts.trees });
    const walls: T.Vector3[] = []; for (let k = 0; k < 60; k++) walls.push(new T.Vector3(B.walls.x[0] + Math.random() * (B.walls.x[1] - B.walls.x[0]), B.walls.y[0] + Math.random() * (B.walls.y[1] - B.walls.y[0]), B.walls.z));
    from.push({ pts: walls, lift: B.lifts.walls });
    // their breath: the crowd round the pool and the court's own people
    const breath: T.Vector3[] = []; for (let i = 0; i < crowd.length; i++) { const s = ringSpot(i); if (s) breath.push(new T.Vector3(s[0], 1.5, s[1])); }
    for (const a of court()?.actors ?? []) breath.push(a.p.headTop.getWorldPosition(new T.Vector3()).add(tmp.set(0, -.12, 0)));
    from.push({ pts: breath, lift: B.lifts.breath });
    gathering = buildGathering(root, { body: g.zip, gather: gatherAt, from, pour: B.pour, build: B.build, done: B.done, n: B.n, late: [{ name: 'ZipRing', at: .6 }] });
  };
  const scarf = () => g.zip.getObjectByName('ZipScarf');
  const v3 = () => W.__vlZipV3 as { feel(n: string | null, s?: number): void; look(x: number | null, y?: number): void } | null;

  // the glass man of the court is played by the film's own (the same seed) while the film is on him
  const courtGlass = () => actor(G4.actor);
  /** the court's own people who stand where board 4 is played (they are back after it) */
  const courtNear4 = () => ['friendA', 'friendB'].map(actor).filter((x): x is Townsperson => !!x);
  // the run's play (its things' words, their lights) is not in the film
  let playObj: T.Object3D | null | undefined, playWas = true;
  const play = () => (playObj ??= g.scene.getObjectByName('play') ?? null) || (playObj = undefined, null);

  // ── poses (kit/acting turns: x forward/up for the arms) ──
  const SPEAK: Record<string, Turn> = { UpperArmR: [1.25, 0, -.25], LowerArmR: [.35, 0, 0], Chest: [-.12, 0, 0], Head: [-.25, 0, 0] };
  const CHEER: Record<string, Turn> = { UpperArmL: [2.2, 0, .3], UpperArmR: [2.2, 0, -.3], LowerArmL: [.4, 0, 0], LowerArmR: [.4, 0, 0], Head: [-.25, 0, 0] };
  const LOOKUP: Record<string, Turn> = { Head: [-.45, 0, 0], Chest: [-.1, 0, 0] };
  const TIE: Record<string, Turn> = { UpperArmL: [1.35, 0, .15], UpperArmR: [1.35, 0, -.15], LowerArmL: [.55, 0, 0], LowerArmR: [.55, 0, 0], Head: [-.35, 0, 0], Chest: [-.08, 0, 0] };
  const WALKOUT: Record<string, Turn> = { UpperArmL: [.25, 0, .5], UpperArmR: [.25, 0, -.5], Head: [-.2, 0, 0], Chest: [-.08, 0, 0] };

  const board = (t: number) => t < 19 ? 2 : t < 34 ? 3 : t < 44 ? 4 : 5;

  function tick(t: number, dt: number) {
    const b = board(t), jumped = Math.abs(t - lastT - dt) > .3; lastT = t;
    // the Warden is not in the film: whatever the run has made of him this frame waits until the film is done
    const wd = warden(); if (wd) { wardenWas = wd.visible; wd.visible = false; }
    for (const a of all) { a.p.root.visible = false; a.speed = 0; a.pose = null; a.poseK = 0; a.still = 0; a.p.lookAt(null); }
    bridge.root.visible = false; tower.root.visible = false; for (const c of carriers) c.m.visible = false;
    const cg = courtGlass(); if (cg) cg.root.visible = b !== 4;
    for (const p of courtNear4()) p.root.visible = b !== 4;
    const pl = play(); if (pl) { if (pl.visible) playWas = true; pl.visible = false; }
    g.zip.visible = b === 5 && t >= C.birth.start + B.build;

    if (b === 3) {
      // she stands on the rim, steps out into the air with a word, and walks on what it made, never looking down
      const st = stepper, sp = smooth(S.step, S.step + S.grow, t);
      bridge.root.visible = t >= S.word - .05; bridge.k = smooth(S.word, S.word + S.grow, t); bridge.tick(t);
      if (st) {
        if (t < S.step) { place(st, S.from[0], S.from[1], yawTo(rim.x - S.from[0], rim.z - S.from[1])); const k = smooth(S.start, S.step, t); st.p.root.position.lerpVectors(tmp.set(S.from[0], GROUND, S.from[1]), tmp2.copy(rim).setY(GROUND), k); st.speed = k > 0 && k < 1 ? S.walk : 0; }
        else { const u = Math.max(0, Math.min(1, bridge.k - .06)) * .98; bridge.at(u, tmp); const ahead = bridge.at(Math.min(1, u + .02), tmp2); place(st, tmp.x, tmp.z, yawTo(ahead.x - tmp.x, ahead.z - tmp.z), tmp.y + .02); st.speed = sp < 1 ? S.walk : 0; st.pose = WALKOUT; st.poseK = smooth(S.step, S.step + .8, t); }
        st.p.feel(t > S.word - .3 ? 'happy' : 'warm'); st.p.saying = null;
        headOf(st, anchors.stepper ??= new T.Vector3());
      }
      once('word3', S.word, () => sound?.word(988));
      // people stroll the court with nothing in their hands
      for (const [i, a0, b0] of C.city.strollers) { const a = crowd[i]; if (!a) continue; const L = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]), k = Math.min(1, (t - C.city.strollFrom) * C.city.strollSpeed / L);
        place(a, 0, 0, yawTo(b0[0] - a0[0], b0[1] - a0[1])); lerp2(a0, b0, k, GROUND, a.p.root.position); a.speed = k < 1 ? C.city.strollSpeed : 0; }
      for (const c of carriers) { const k = (t - c.c.t0) / (c.c.t1 - c.c.t0); if (k < 0 || k > 1) continue; c.m.visible = true; c.m.position.lerpVectors(c.from, c.to, k); c.m.position.y += Math.sin(t * 1.7 + c.c.t0) * .08; c.m.rotation.y = yawTo(c.to.x - c.from.x, c.to.z - c.from.z) + Math.sin(t * .8) * .1; c.m.rotation.z = Math.sin(t * 1.3 + c.c.t0) * .04; }
    }

    if (b === 4) {
      // he speaks; the tower grows; the cheer, and the walking on; he stays and looks at it
      const m = man;
      tower.root.visible = true; tower.k = smooth(G4.grow[0], G4.grow[1], t);
      if (m) { place(m, G4.at[0], G4.at[1], yawTo(G4.tower[0] - G4.at[0], G4.tower[2] - G4.at[1]));
        const sp = smooth(G4.speak - .4, G4.speak, t) * (1 - smooth(G4.grow[1] - .3, G4.grow[1] + .5, t));
        m.pose = t < G4.grow[1] + .5 ? SPEAK : LOOKUP; m.poseK = t < G4.grow[1] + .5 ? sp : smooth(G4.grow[1] + .5, G4.leave + 1.5, t);
        m.p.feel(t < G4.speak ? 'about' : t < G4.leave + .6 ? 'happy' : t < G4.leave + 2.5 ? 'warm' : 'far');
        m.p.lookAt(towerTop); m.still = smooth(G4.leave + 1, G4.leave + 3.5, t) * .85;
        headOf(m, anchors.man ??= new T.Vector3()); }
      once('word4', G4.speak, () => { sound?.word(784); sound?.word(1175, .35); sound?.word(1568, .7); });
      once('held4', G4.leave + .5, () => sound?.held(6));
      for (const [i, x, z, ox, oz] of G4.round) { const a = crowd[i]; if (!a) continue;
        if (t < G4.leave + i * .18) { place(a, x, z, yawTo(G4.tower[0] - x, G4.tower[2] - z)); a.p.lookAt(towerTop); a.pose = CHEER; a.poseK = smooth(G4.cheer + i * .07, G4.cheer + .4 + i * .07, t) * (1 - smooth(G4.leave - .3, G4.leave + .3, t)); a.p.feel(t > G4.cheer ? 'happy' : 'curious'); }
        else { const k = (t - G4.leave - i * .18) * .9; const d = Math.hypot(ox, oz); place(a, x + ox / d * k, z + oz / d * k, yawTo(ox, oz)); a.speed = .9; a.p.feel('warm'); }
      }
      if (jumped || once.has('cheer4') === false) once('cheer4', G4.cheer, () => { for (const [i] of G4.round) crowd[i]?.p.wave(); sound?.laugh(); });
      anchors.tower = towerTop;
    }

    if (b === 5) {
      // the town gathered round the pool, quiet, all turned to where it will happen
      for (let i = 0; i < crowd.length; i++) { const s = ringSpot(i), a = crowd[i]; if (!s || !a) continue; place(a, s[0], s[1], yawTo(here.x - s[0], here.z - s[1])); a.p.lookAt(t < C.birth.start + B.build ? gatherAt : tmp.copy(here).setY(1)); a.still = .6 * (1 - smooth(B.child.tie[0], B.child.tie[1], t));
        a.p.feel(t < C.birth.start + B.done ? 'asking' : 'happy'); }
      court()?.gaze(t < C.birth.start + B.done + 1 ? gatherAt : here);
      const gt = t - C.birth.start, k = gathering?.set(gt, g.camera, g.renderer.domElement.height) ?? 1;
      anchors.gather = gatherAt;
      // the sound: the long chord from their voices, then silence as his feet are made
      once('gather5', C.birth.start, () => sound?.gather(B.build + 1.2));
      const sc = scarf(); if (sc) sc.visible = t >= B.child.tie[0] + .55;
      if (k > 0) { const v = v3(); if (!once.has('calm5')) { once('calm5', 0, () => v?.feel('calm', .5)); } }
      // the child crosses the stones, ties the scarf, laughs, steps back
      const ch = child, P = B.child.path;
      if (ch && t >= B.child.walk[0] - .1) {
        const wk = smooth(B.child.walk[0], B.child.walk[1], t), back = smooth(B.child.back, B.child.back + 1.2, t);
        const seg = wk * (P.length - 1), i0 = Math.min(P.length - 2, Math.floor(seg)), f = seg - i0;
        const x = P[i0][0] + (P[i0 + 1][0] - P[i0][0]) * f, z = P[i0][1] + (P[i0 + 1][1] - P[i0][1]) * f;
        place(ch, x, z - back * .55, yawTo(here.x - x, here.z - z));
        ch.speed = wk > 0 && wk < 1 ? .7 : back > 0 && back < 1 ? .4 : 0;
        ch.pose = TIE; ch.poseK = smooth(B.child.tie[0], B.child.tie[0] + .35, t) * (1 - smooth(B.child.tie[1] - .1, B.child.tie[1] + .3, t));
        ch.p.lookAt(tmp.copy(here).setY(.95)); ch.p.feel(t > B.child.tie[1] ? 'happy' : 'asking');
        headOf(ch, anchors.child ??= new T.Vector3());
      } else if (ch) { const s0 = B.child.path[0]; place(ch, s0[0], s0[1], yawTo(here.x - s0[0], here.z - s0[1])); ch.p.lookAt(gatherAt); }
      once('laugh5', B.child.tie[1], () => sound?.laugh());
      once('feel5', B.feel, () => { v3()?.feel('surprise', .5); });
      anchors.zip = tmp2.copy(here).setY(.9).clone();
      // (the game fades him when its own follow lens comes near him; the film's lens is elsewhere)
      g.zip.traverse(x => { const m = x as T.Mesh; if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt.opacity !== 1) mt.opacity = 1; });
    } else if (gathering && t < C.birth.start) gathering.set(-1);

    for (const a of all) if (a.p.root.visible) a.p.update(jumped ? .05 : dt, a.speed, false, a.still);
  }

  // built now, under the black of board 1: the gathering, and every shader the film will need (no stall at a cut)
  buildGather();
  {
    const vis: [T.Object3D, boolean][] = [];
    const show = (o: T.Object3D) => { vis.push([o, o.visible]); o.visible = true; };
    for (const a of all) show(a.p.root); show(bridge.root); show(tower.root); for (const c of carriers) show(c.m); show(g.zip);
    bridge.k = 1; tower.k = 1;
    try { g.renderer.compile(g.scene, g.camera); } catch (e) { console.warn('[film] compile', e); }
    bridge.k = 0; tower.k = 0; for (const [o, v] of vis) o.visible = v;
  }

  // one-shot cues, by id, fired as the clock passes them (a seek fires none it jumps over by more than a moment)
  const fired = new Set<string>();
  const once = Object.assign((id: string, at: number, fn: () => void) => { if (lastT >= at && !fired.has(id)) { fired.add(id); if (lastT - at < .5) fn(); } }, { has: (id: string) => fired.has(id) });

  return {
    handover: C.handover,
    board,
    anchor(name: string) { return anchors[name] ?? null; },
    /** probes: who is in the film and where */
    who() { const r = (v: T.Vector3) => v.toArray().map(x => +x.toFixed(2)); return { crowd: crowd.length, stepper: stepper ? r(stepper.p.root.position) : null, stepperOn: !!stepper?.p.root.visible, man: man ? r(man.p.root.position) : null, child: child ? r(child.p.root.position) : null, anchors: Object.fromEntries(Object.entries(anchors).map(([k, v]) => [k, r(v)])) }; },
    tick,
    jump(t: number) { lastT = t - 1; for (const id of [...fired]) fired.delete(id); },
    /** the film is over: its people and things go; the court's own glass man is back; Zip whole, scarf on, the cut lifted */
    end() {
      for (const a of all) { a.p.root.visible = false; a.p.act = null; }
      root.visible = false; const wd = warden(); if (wd) wd.visible = wardenWas; const pl = play(); if (pl) pl.visible = playWas;
      for (const p of courtNear4()) p.root.visible = true; const cg = courtGlass(); if (cg) cg.root.visible = true; court()?.gaze(null);
      g.zip.visible = true; const sc = scarf(); if (sc) sc.visible = true; gathering?.release();
    },
  };
}
export type FilmCast = ReturnType<typeof buildFilmCast>;
