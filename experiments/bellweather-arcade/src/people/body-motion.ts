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
  /** (task AN2) a clip that travels: at its start the person's root steps back by where the clip's hips begin (so a sit
   *  begun a step in front of the seat starts where they stand), and at its end steps on to where they finished (so
   *  standing up ends where they stood up to); the seen body never jumps */
  carry?: boolean;
}

export interface BodyMotion {
  readonly mixer: T.AnimationMixer;
  readonly actions: Record<string, T.AnimationAction>;
  readonly gaze: Gaze;
  /** the standing clip under everything (Idle, Talk, Stroll, or any loaded clip) */
  setBase(name: string): void;
  /** an acted clip over the base (null: back to the base) */
  play(name: string | null, o?: PlayOpts): void;
  /** what is acted now, how far in (s), and whether a held clip has reached its end */
  readonly acting: { name: string | null; t: number; done: boolean };
  /** before any pose layered by code: the clips (`under` < 1 when something else, a wave, takes a share), their
   *  transitions, and the life layer (`life`: 0 … 1, e.g. 0 while walking) */
  pre(dt: number, still: number, life: number, stance?: number, under?: number): void;
  /** after every pose layer that moves the legs: the feet (`on` 0 … 1) */
  feet(dt: number, on: number): void;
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
    act = { name, a, o: opts, t: 0, done: false };
    if (opts.carry) {
      // where the clip's hips begin, from rest: the root steps back by it, the body stays where it is seen
      const tr = a.getClip().tracks.find(x => x.name.endsWith('Hips.position') || x.name.endsWith(hips.name + '.position'));
      if (tr) { const v = tr.values; carryBy(new T.Vector3(hipsRest.x - v[0], 0, hipsRest.z - v[2])); }
    }
    blend.start(opts.blend ?? .35, .1);
  };
  const me: BodyMotion = {
    mixer, actions, gaze,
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
        const a = act.a, finished = !act.o.loop && (!a.isRunning() || a.time >= a.getClip().duration - 1e-3);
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
      look0.keep(); hipsAt.copy(hips.position);
      blend.apply(dt);
    },
    feet(dt, on) { feet?.update(dt, on); },
  };
  return me;
}
