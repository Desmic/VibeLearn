import * as T from 'three';
import { poseBase } from '../kit/pose-hold';
import { createDeadBlend, createLifeLayer, createFootLock, createGaze, type LifeNumbers, type Gaze, type GazeNumbers, GAZE } from '../kit/motion-layers';
import { findClip } from './clip-library';

// How a person's body plays the shared clips (task AN1), for the real people and the townsfolk alike: one base clip
// at a time (Idle, Talk, Stroll) and, over it, one acted clip at a time (kneel and fix, the spell, sit down ...), every
// change dead-blended (kit/motion-layers.ts) instead of weights eased by hand; an additive breath, weight shift and
// stance of their own while they stand; feet that stay where they landed; eyes that lead and a head that follows.

export interface PlayOpts {
  /** loop it (default: once) */ loop?: boolean;
  /** once, then stay on its last frame until told otherwise */ hold?: boolean;
  /** its pace (1: as captured) */ speed?: number;
  /** the dead blend into it (s) */ blend?: number;
  /** once, then this clip (with these options) instead of the base */ then?: string | null; thenOpts?: PlayOpts;
  /** start this far in (0 … 1 of its length) */ from?: number;
  /** (AN4 third pass) once: end this far in (0 … 1; played backwards, the end is this far from its start), held there */
  till?: number;
  /** (task AN2) a clip that travels: at its start the person's root steps back by where the clip's hips begin (so a sit
   *  begun a step in front of the seat starts where they stand), and at its end steps on to where they finished (so
   *  standing up ends where they stood up to); the seen body never jumps */
  carry?: boolean;
  /** (task MV3) a clip that walks: every frame the person's root goes along with the clip's hips over the ground (turned as the
   *  root is turned then), so where they stand is where they are seen */
  travel?: boolean;
}

export interface OverOpts { /** pace */ speed?: number; /** looped (default: once, then eased off) */ loop?: boolean; /** ease in and out (s) */ blend?: number; /** how much of it (0 … 1) */ weight?: number }
/** (task AN4) the share of an over-clip each bone takes (the rest of the body stays with the clip under it) */
export const OVER_SHARE: Record<string, number> = { Chest: .55, Neck: .35, UpperArmL: 1, LowerArmL: 1, HandL: 1, UpperArmR: 1, LowerArmR: 1, HandR: 1 };

export interface BodyMotion {
  readonly mixer: T.AnimationMixer;
  readonly actions: Record<string, T.AnimationAction>;
  readonly gaze: Gaze;
  /** the standing clip under everything (Idle, Talk, Stroll, or any loaded clip) */
  setBase(name: string): void;
  /** an acted clip over the base (null: back to the base) */
  play(name: string | null, o?: PlayOpts): void;
  /** (task AN4) a clip's upper body laid over whatever plays (the chest a share, the arms and hands whole): hands that talk,
   *  a stretch or a start while sitting or leaning. null: eased off */
  over(name: string | null, o?: OverOpts): void;
  readonly overing: string | null;
  /** what is acted now, how far in (s), and whether a held clip has reached its end */
  readonly acting: { name: string | null; t: number; done: boolean };
  /** before any pose layered by code: the clips (`under` < 1 when something else, a wave, takes a share), their
   *  transitions, and the life layer (`life`: 0 … 1, e.g. 0 while walking) */
  pre(dt: number, still: number, life: number, stance?: number, under?: number): void;
  /** after every pose layer that moves the legs: the feet (`on` 0 … 1) */
  feet(dt: number, on: number, settle?: boolean /* (task MF2, R7) a foot caught before it is down goes on down and lies flat */): void;
}

export function createBodyMotion(o: {
  root: T.Object3D; bones: Record<string, T.Bone>; order: T.Bone[];
  /** the mixer's root (the body under the person's root) */ body: T.Object3D;
  /** clips already fitted to this body (its hip height) */ clips: T.AnimationClip[];
  /** fits a clip loaded later (the acting file) to this body */ adapt: (c: T.AnimationClip) => T.AnimationClip;
  life: LifeNumbers; lifeScale?: number; rnd: () => number; gaze?: GazeNumbers;
  /** clips that are not played here (the caller drives them: the procedural wave) */ skip?: string[];
  /** more clips (not yet fitted) to make into actions the first time they are asked for */ more?: T.AnimationClip[];
}): BodyMotion {
  const { bones } = o, mixer = new T.AnimationMixer(o.body), actions: Record<string, T.AnimationAction> = {};
  for (const c of o.clips) { const a = mixer.clipAction(c); actions[c.name] = a; if (o.skip?.includes(c.name)) continue; a.play(); a.setEffectiveWeight(0); a.time = o.rnd() * c.duration; a.timeScale = .86 + o.rnd() * .28; }   // (each their own pace)
  const look0 = poseBase(o.order), hips = bones.Hips, hipsAt = hips.position.clone(), hipsRest = hips.position.clone();
  // (AN2) moving the root by the hips' own offset from rest (their parent's space), and the remembered hips the other way
  const dW = new T.Vector3(), p0 = new T.Vector3(), p1 = new T.Vector3();
  const carryBy = (d: T.Vector3) => {
    if (!hips.parent || d.lengthSq() < 1e-8) return;
    o.root.updateMatrixWorld(true); hips.parent.localToWorld(p0.copy(hipsRest)); hips.parent.localToWorld(p1.copy(hipsRest).add(d));
    dW.subVectors(p1, p0).setY(0); if (o.root.parent) { o.root.parent.updateMatrixWorld(true); const s = o.root.parent.getWorldScale(p0).x || 1; dW.divideScalar(s); }
    o.root.position.add(dW); hipsAt.sub(d); blend.shift(d.clone().negate()); o.root.updateMatrixWorld(true);
  };
  const blend = createDeadBlend(o.order.filter(b => b !== hips), hips);
  const life = createLifeLayer(mixer, bones, o.life, o.lifeScale ?? 1);
  const legs = (['L', 'R'] as const).map(S => ({ up: bones[`UpperLeg${S}`], low: bones[`LowerLeg${S}`], foot: bones[`Foot${S}`] })).filter(L => L.up && L.low && L.foot);
  const feet = legs.length === 2 ? createFootLock(o.root, legs) : null;
  const gaze = createGaze(o.rnd, o.gaze ?? GAZE);
  let base = actions.Idle ? 'Idle' : o.clips[0]?.name ?? 'Idle';
  const went = new T.Vector3();   // (MV3) how far a travelling clip has already taken the root (the hips' parent's space)
  let act: { name: string; a: T.AnimationAction; o: PlayOpts; t: number; done: boolean } | null = null, pending: { name: string; o: PlayOpts } | null = null;
  // each act on its own action (a copy of the clip), so a standing clip acted (Idle, Talk) never stops or reweights
  // the standing one under it
  const acted: Record<string, T.AnimationAction> = {};
  const ensure = (name: string): T.AnimationAction | null => {
    if (acted[name]) return acted[name];
    const own = actions[name]?.getClip(), c = own ?? o.more?.find(x => x.name === name) ?? findClip(name); if (!c) return null;
    const a = mixer.clipAction(own ? own.clone() : o.adapt(c)); acted[name] = a; return a;
  };
  const start = (name: string, opts: PlayOpts) => {
    const a = ensure(name);
    if (!a) { pending = { name, o: opts }; return; }
    pending = null;
    if (act && act.a !== a) act.a.stop();
    a.reset(); a.setLoop(opts.loop ? T.LoopRepeat : T.LoopOnce, opts.loop ? Infinity : 1); a.clampWhenFinished = true;
    a.timeScale = opts.speed ?? 1; a.play(); a.time = (opts.from ?? 0) * a.getClip().duration;
    act = { name, a, o: opts, t: 0, done: false }; went.set(0, 0, 0);
    if (opts.carry) {
      // where the clip's hips begin, from rest: the root steps back by it, the body stays where it is seen
      const tr = a.getClip().tracks.find(x => x.name.endsWith('Hips.position') || x.name.endsWith(hips.name + '.position'));
      if (tr) { const v = tr.values; carryBy(new T.Vector3(hipsRest.x - v[0], 0, hipsRest.z - v[2])); }
    }
    blend.start(opts.blend ?? .35, .1);
  };
  // (task AN4) the over-clip: its own mixer on the same body, sampled after the clip under it; its upper body kept by share
  let ovMixer: T.AnimationMixer | null = null, ov: { name: string; a: T.AnimationAction; o: OverOpts } | null = null, ovK = 0, ovWant = 0;
  const ovBones = o.order.map(b => ({ b, share: OVER_SHARE[b.name] ?? 0, q: new T.Quaternion() })), ovQ = new T.Quaternion(), ovHips = new T.Vector3();
  const ovActs: Record<string, T.AnimationAction> = {};
  const allBones = [...new Set(Object.values(bones))].map(b => ({ b, s: { p: new T.Vector3(), q: new T.Quaternion(), k: new T.Vector3() } }));
  const me: BodyMotion = {
    mixer, actions, gaze,
    get overing() { return ov && ovWant > 0 ? ov.name : null; },
    over(n, op = {}) {
      if (!n) { ovWant = 0; if (ov) ov.o = { ...ov.o, blend: op.blend ?? ov.o.blend }; return; }
      if (ov?.name === n && ovWant > 0) return;
      ovMixer ??= new T.AnimationMixer(o.body);
      let a = ovActs[n]; if (!a) { const c0 = actions[n]?.getClip() ?? o.more?.find(x => x.name === n) ?? findClip(n); if (!c0) return; a = ovActs[n] = ovMixer.clipAction(actions[n] ? c0.clone() : o.adapt(c0)); }
      if (ov && ov.a !== a) ov.a.stop();
      a.reset(); a.setLoop(op.loop ? T.LoopRepeat : T.LoopOnce, op.loop ? Infinity : 1); a.clampWhenFinished = true; a.timeScale = op.speed ?? 1; a.play();
      ov = { name: n, a, o: op }; ovWant = op.weight ?? 1;
    },
    get acting() { return { name: act?.name ?? pending?.name ?? null, t: act?.t ?? 0, done: act?.done ?? false }; },
    setBase(n) {
      if (n === base || !actions[n]) return;
      base = n; if (!act) blend.start(.4, .12);
      if (actions[n] && !actions[n].isRunning()) { actions[n].play(); }
    },
    play(n, opts = {}) {
      if (!n) { pending = null; if (act) { act.a.stop(); act = null; blend.start(opts.blend ?? .45, .12); } return; }
      if (act?.name === n && !act.done) return;
      start(n, opts);
    },
    pre(dt, still, lifeK, stance = lifeK, under = 1) {
      if (pending) start(pending.name, pending.o);
      if (act) {
        act.t += dt;
        const a = act.a, dur = a.getClip().duration, tl = act.o.till;
        const finished = !act.o.loop && (!a.isRunning() || (a.timeScale >= 0 ? a.time >= (tl ?? 1) * dur - 1e-3 : a.time <= (tl ?? 0) * dur + 1e-3));
        if (finished && !act.done && tl != null) { a.time = tl * dur; a.paused = true; }
        if (finished && !act.done) {
          if (act.o.carry && !act.o.hold) carryBy(dW.set(hips.position.x - hipsRest.x, 0, hips.position.z - hipsRest.z).clone());
          if (act.o.hold) act.done = true;
          else if (act.o.then) { const nx = act.o.then, no = act.o.thenOpts ?? {}; start(nx, no); }
          else me.play(null);
        }
      }
      for (const n in actions) {
        if (o.skip?.includes(n)) continue;
        actions[n].setEffectiveWeight(!act && n === base ? under : 0);
      }
      if (act) act.a.setEffectiveWeight(under);
      life.set(lifeK, stance);
      look0.restore(); hips.position.copy(hipsAt);
      mixer.update(dt * (1 - still));
      if (ov && ovMixer) {
        if (!ov.o.loop && (!ov.a.isRunning() || ov.a.time >= ov.a.getClip().duration - .05 / Math.max(.1, ov.a.timeScale))) ovWant = 0;
        const b = Math.max(.05, ov.o.blend ?? .5); ovK += Math.sign(ovWant - ovK) * Math.min(Math.abs(ovWant - ovK), dt / b);
        if (ovK > 1e-3) {
          for (const x of ovBones) x.q.copy(x.b.quaternion); ovHips.copy(hips.position);
          ovMixer.update(dt * (1 - still));
          const k = ovK * ovK * (3 - 2 * ovK);
          for (const x of ovBones) { if (!x.share) { x.b.quaternion.copy(x.q); continue; } ovQ.copy(x.b.quaternion); x.b.quaternion.copy(x.q).slerp(ovQ, x.share * k); }
          hips.position.copy(ovHips);
        } else if (ovWant === 0) {
          // (task GL1, Astra's AV3 seat 341) stopping the over-clip's last action makes three's mixer write back every bone it
          // bound as it was when the over-clip began (restoreOriginalState): a body that sat down meanwhile stood up for one
          // frame. This frame's pose is kept across the stop.
          for (const b of allBones) { b.s.p.copy(b.b.position); b.s.q.copy(b.b.quaternion); b.s.k.copy(b.b.scale); }
          ov.a.stop(); ov = null;
          for (const b of allBones) { b.b.position.copy(b.s.p); b.b.quaternion.copy(b.s.q); b.b.scale.copy(b.s.k); }
        }
      }
      if (act?.o.travel && hips.parent) {
        const x = hips.position.x - hipsRest.x, z = hips.position.z - hipsRest.z;
        o.root.updateMatrixWorld(true); hips.parent.localToWorld(p0.copy(hipsRest)); hips.parent.localToWorld(p1.set(hipsRest.x + x - went.x, hipsRest.y, hipsRest.z + z - went.z));
        dW.subVectors(p1, p0).setY(0); if (o.root.parent) dW.divideScalar(o.root.parent.getWorldScale(p0).x || 1);
        o.root.position.add(dW); went.set(x, 0, z); hips.position.x = hipsRest.x; hips.position.z = hipsRest.z;
      }
      look0.keep(); hipsAt.copy(hips.position);
      blend.apply(dt);
    },
    feet(dt, on, settle = false) { feet?.update(dt, on, settle || !!act?.o.travel); },   // (task MF2, R7)
  };
  return me;
}
