import * as T from 'three';
import type { BoneName } from '../zip-rig';
import { createDeadBlend, createLifeLayer, createFootLock, createGaze, GAZE, type GazeNumbers, type LifeNumbers } from '../kit/motion-layers';

// How a file-built Zip carries his weight on the shared clips (task ZC1: taken out of zip-hero.ts unchanged, so the
// hero trial of 18 Dec and Zip v3 move the same way). The clips are blended idle -> walk -> jog by his speed; over
// them: a stop is acted (trunk sprung against his own acceleration, feet held where they landed, hips sunk and
// shifted, arms out, then the feet step home), his body follows a turn of heading a little late, the head leads a
// turn and he banks with speed, the run's elbows bend, and the head looks at someone. The numbers are ZIP_HERO_MOVE
// (zip-hero.ts: Astra's review of the trial's movement, ZV1/ZV2). `?heromove=0` turns the acting off.

export interface MoveNumbers {
  lean: number; back: number; fwd: number; k: number; c: number; weight: number;
  drop: number; shift: number; arms: number;
  land: number; wait: number; step: number; lift: number; home: number;
  grab: number; slip: number; fade: number;
  lead: number; leadMax: number; bank: number; bankMax: number;
  elbow: number; swing: number; armFwd: number;
  pivot: number;
  /** (ZC4, optional) the run reads as a run: the trunk leans forward this much at full run (rad), the legs' stride
   *  is opened by this share, the walk's arms swing this share less; the eyes lead a turn (share of the head's lead) */
  runLean?: number; stride?: number; walkArms?: number; eyeLead?: number;
}

type Joints = Record<string, [number, number, number, string | null]>;

/** what one frame of motion leaves for the layers drawn after it (ears, crown, scarf); (task AN1) where the eyes go
 *  (rad, + to his left, + up) and whether a big look just began (a blink) */
export interface MoveFrame { s: number; turn: number; accel: number; lead: number; run: number; eyeYaw: number; eyePitch: number; blink: boolean }

/** (task AN1) an acted clip over the locomotion: once (default), looped, or held on its last frame; its pace; the dead
 *  blend in (s); a clip to go on to */
export interface ActOpts { loop?: boolean; hold?: boolean; speed?: number; blend?: number; then?: string | null; thenOpts?: ActOpts; from?: number; weight?: number;
  /** (task ZM1, HA1-R4) reduced motion: the share of the clip (0..1) whose frame means it. He stands in that frame at once (no cross-fade); a clip acted
   *  once is over at once. Left out: the first frame of a looped clip, the last of a held one */
  still?: number }
/** the bones the shared clips move (the dead blend carries these) */
const CLIP_BONES = ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'UpperArmL', 'LowerArmL', 'HandL', 'UpperArmR', 'LowerArmR', 'HandR', 'UpperLegL', 'LowerLegL', 'FootL', 'UpperLegR', 'LowerLegR', 'FootR'];

export function createZipMotion(o: {
  root: T.Group; bones: Record<BoneName, T.Bone>; J: Joints; mixer: T.AnimationMixer; actions: Record<string, T.AnimationAction>;
  base: { restore(): void; keep(): void }; k: number; M: MoveNumbers;
  /** right after the clips are blended, before anything is layered on (a body whose rest differs from the clips'
   *  turns their pose into its own here) */
  afterMix?: () => void;
  /** (task AN1) his breath, weight shift and stance while he stands (kit/motion-layers.ts), in clip space; his gaze;
   *  `more`: clips to make into actions the first time they are acted (fitted by `adapt`) */
  life?: LifeNumbers; gaze?: GazeNumbers;
  find?: (name: string) => T.AnimationClip | null | undefined;
}) {
  const { root, bones, J, mixer, actions, base, k, M, afterMix } = o;
  // (task AN1) the layers: acted clips dead-blended in and out; the life layer; the feet held while he stands; the gaze
  const blend = createDeadBlend(CLIP_BONES.map(n => bones[n as BoneName]).filter(b => b && b !== bones.Hips), bones.Hips);
  const life = o.life ? createLifeLayer(mixer, bones as unknown as Record<string, T.Bone>, o.life, k) : null;
  const footLock = createFootLock(root, (['L', 'R'] as const).map(S => ({ up: bones[`UpperLeg${S}`], low: bones[`LowerLeg${S}`], foot: bones[`Foot${S}`] })));
  const gaze = createGaze(Math.random, o.gaze ?? GAZE);
  const acted: Record<string, T.AnimationAction> = {};
  let act: { name: string; a: T.AnimationAction; o: ActOpts; t: number; done: boolean } | null = null, pendingAct: { name: string; o: ActOpts } | null = null, actK = 0;
  const startAct = (name: string, opts: ActOpts) => {
    // (each act on its own action, a copy of the clip: the locomotion's own actions keep their weights to themselves)
    let a = acted[name];
    if (!a) { const c = actions[name]?.getClip() ?? o.find?.(name); if (!c) { pendingAct = { name, o: opts }; return; } a = mixer.clipAction(c.clone()); acted[name] = a; }
    pendingAct = null;
    if (act && act.a !== a) act.a.stop();
    a.reset(); a.setLoop(opts.loop ? T.LoopRepeat : T.LoopOnce, opts.loop ? Infinity : 1); a.clampWhenFinished = true;
    a.timeScale = opts.speed ?? 1; a.play(); a.time = (opts.from ?? 0) * a.getClip().duration;
    act = { name, a, o: opts, t: 0, done: false };
    blend.start(opts.blend ?? .3, .09);
  };
  const endAct = (secs = .4) => { pendingAct = null; if (!act) return; act.a.stop(); act = null; blend.start(secs, .1); };
  const moveOn = typeof location === 'undefined' || new URLSearchParams(location.search).get('heromove') !== '0';
  let settled = false, smooth = 0, lastSpeed = 0, lastYaw = 0, t = 0, lookTarget: T.Vector3 | null = null;
  const headLook = new T.Euler(), q = new T.Quaternion(), e = new T.Euler(), tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const chestY = bones.Chest.position.y;
  let lean = 0, leanV = 0, turnS = 0, held = false, holdK = 0, flatK = 0, peaked = false, homing = false, front = 0, yawOff = 0, stopS = 0, stopK = 0, weight = 0;
  const UP = new T.Vector3(0, 1, 0), ease = (u: number) => u * u * (3 - 2 * u);
  const legLen = Math.hypot(J.UpperLegL[0] - J.LowerLegL[0], J.UpperLegL[1] - J.LowerLegL[1], J.UpperLegL[2] - J.LowerLegL[2]) + Math.hypot(J.LowerLegL[0] - J.FootL[0], J.LowerLegL[1] - J.FootL[1], J.LowerLegL[2] - J.FootL[2]);
  /** how far ahead of him a held foot may stand and still be reached with the hips sunk and shifted back */
  const reach = Math.sqrt(Math.max(.01, (legLen * .95) ** 2 - (J.UpperLegL[1] - M.drop - J.FootL[1]) ** 2)) - M.shift;
  const still = new T.Quaternion();
  const legs = (['L', 'R'] as const).map(S => ({ up: bones[`UpperLeg${S}`], low: bones[`LowerLeg${S}`], foot: bones[`Foot${S}`], at: new T.Vector3(), turn: new T.Quaternion(), ankle: J[`Foot${S}`][1],
    home: new T.Vector3(J[`Foot${S}`][0], J[`Foot${S}`][1], J[`Foot${S}`][2]), from: new T.Vector3(), to: new T.Vector3(), prev: new T.Vector3(), u: 1, dur: .1, lift: 0 }));
  const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), ac = new T.Vector3(), ab = new T.Vector3(), ba = new T.Vector3(), bc = new T.Vector3(), to = new T.Vector3(),
    ax = new T.Vector3(), ax2 = new T.Vector3(), loc = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion(), qi = new T.Quaternion();
  /** (task ZM1, FT1-D1) how high the lowest point of his soles stands (the ball and the heel of each foot; in the hips' own frame); `lift`: what his hips are raised by so that it is not under the ground */
  const SOLE = [-.13, .045], solePt = new T.Vector3(), hipsUp = bones.Hips.parent ?? root; let lift = 0;   // (task ZM1)
  const soleLow = () => { let low = Infinity; for (const L of legs) { L.foot.updateWorldMatrix(true, false); for (const z of SOLE) low = Math.min(low, hipsUp.worldToLocal(L.foot.localToWorld(solePt.set(0, -L.ankle, z))).y); } return low; };   // (task ZM1)
  const acos = (x: number) => Math.acos(T.MathUtils.clamp(x, -1, 1));
  /** bend one leg so its foot is at `at` again, turned as `turn` (world): the knee's angle from the hip-to-foot
   *  distance, then the whole leg aimed at the foot */
  const plant = (L: typeof legs[number]) => {
    L.up.getWorldPosition(A); L.low.getWorldPosition(B); L.foot.getWorldPosition(C);
    const lab = A.distanceTo(B), lcb = B.distanceTo(C), lat = T.MathUtils.clamp(A.distanceTo(L.at), .02, (lab + lcb) * .999);
    ac.subVectors(C, A).normalize(); ab.subVectors(B, A).normalize(); ba.subVectors(A, B).normalize(); bc.subVectors(C, B).normalize(); to.subVectors(L.at, A).normalize();
    const dA = acos((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat)) - acos(ac.dot(ab)), dB = acos((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb)) - acos(ba.dot(bc));
    ax.crossVectors(ac, ab); if (ax.lengthSq() < 1e-6) ax.set(1, 0, 0).applyQuaternion(root.getWorldQuaternion(qi)); ax.normalize();   // (a straight leg bends knee-forward)
    L.up.getWorldQuaternion(qa); L.low.getWorldQuaternion(qb);
    ax2.crossVectors(ac, to);
    if (ax2.lengthSq() > 1e-10) L.up.quaternion.multiply(q.setFromAxisAngle(loc.copy(ax2).normalize().applyQuaternion(qi.copy(qa).invert()), acos(ac.dot(to))));
    L.up.quaternion.multiply(q.setFromAxisAngle(loc.copy(ax).applyQuaternion(qi.copy(qa).invert()), dA));
    L.low.quaternion.multiply(q.setFromAxisAngle(loc.copy(ax).applyQuaternion(qi.copy(qb).invert()), dB));
    L.foot.quaternion.copy(L.low.getWorldQuaternion(qi).invert().multiply(L.turn));
  };
  const out: MoveFrame = { s: 0, turn: 0, accel: 0, lead: 0, run: 0, eyeYaw: 0, eyePitch: 0, blink: false };

  function update(dt: number, speed: number, reduced: boolean): MoveFrame {
    base.restore();
    t += dt;
    const was = smooth;
    smooth += (speed - smooth) * Math.min(1, dt * 8);
    // a stop from a run: seen here, before the clips are blended, so the stride he was in is still his pose this frame
    const stop = moveOn && !reduced && !held && speed < .4 && was > 1.5;
    if (stop) { stopS = was; stopK = 1; }
    stopK *= Math.exp(-dt * (speed > .5 ? 20 : M.fade));
    weight += (speed - weight) * Math.min(1, dt * M.weight);
    const s = reduced ? 0 : smooth;
    // idle -> walk (to 1.6 m/s) -> jog (3.15 m/s); in a stop the pose he ran in fades straight to the stand
    const jog = (v: number) => T.MathUtils.clamp((v - 1.6) / 1.4, 0, 1);
    const wJog = Math.max(jog(s), jog(stopS) * stopK), wWalk = Math.min(T.MathUtils.clamp(s / 1.6, 0, 1) * (1 - jog(s)), 1 - wJog) * (1 - stopK), wIdle = 1 - Math.max(wWalk, wJog);
    // (task AN1) an acted clip takes the body (its weight `weight`, default all of it); its end dead-blends back
    if (pendingAct) startAct(pendingAct.name, pendingAct.o);
    if (act) {
      act.t += dt;
      const a = act.a, finished = !act.o.loop && (reduced || !a.isRunning() || a.time >= a.getClip().duration - 1e-3);   // (task ZM1, HA1-R4)
      if (finished && !act.done) { if (act.o.hold) act.done = true; else if (act.o.then) startAct(act.o.then, act.o.thenOpts ?? {}); else endAct(); }
      // he walks off: the act gives way
      if (act && smooth > .6 && !act.o.hold) endAct(.3);
    }
    actK = act ? act.o.weight ?? 1 : 0;
    if (act) act.a.setEffectiveWeight(actK);
    const loco = 1 - actK;
    actions.Idle?.setEffectiveWeight(wIdle * loco); actions.Walk?.setEffectiveWeight(wWalk * loco); actions.Jog?.setEffectiveWeight(wJog * loco);
    life?.set(reduced ? 0 : wIdle * (1 - stopK) * (act ? .35 : 1), reduced ? 0 : wIdle * (1 - stopK) * (1 - actK));
    // (task ZM1, HA1-R4) with reduced motion the clip's clock stands: a loop or a held clip is put in its one frame, a clip acted once is over
    if (reduced && act) { if (act.o.loop || act.o.hold) act.a.time = (act.o.still ?? (act.o.loop ? 0 : 1)) * act.a.getClip().duration * .999; }   // (task ZM1)
    // feet keep their place on the ground: the clips' pace follows his speed (his legs are k of the clips')
    if (actions.Walk) actions.Walk.timeScale = Math.max(.6, s / (1.2 * k)) * (stop || held ? .2 : 1);
    if (actions.Jog) actions.Jog.timeScale = Math.max(.7, s / (2.9 * k)) * (stop || held ? .2 : 1);
    mixer.update(reduced ? 0 : dt); base.keep(); blend.apply(reduced ? 9 : dt);   // (task ZM1, HA1-R4: no cross-fade with reduced motion)
    afterMix?.();
    const yawNow = root.rotation.y, dYaw = Math.atan2(Math.sin(yawNow - lastYaw), Math.cos(yawNow - lastYaw)), turn = T.MathUtils.clamp(dYaw / Math.max(dt, 1e-3), -6, 6); lastYaw = yawNow;
    yawOff = Math.atan2(Math.sin(yawOff - dYaw), Math.cos(yawOff - dYaw)) * Math.exp(-dt / M.pivot); if (settled) { settled = false; yawOff = 0; }
    if (moveOn && !reduced && Math.abs(yawOff) > 1e-4) { bones.Hips.quaternion.premultiply(q.setFromAxisAngle(UP, yawOff)); bones.Hips.position.applyAxisAngle(UP, yawOff); }
    const accel = T.MathUtils.clamp((speed - lastSpeed) / Math.max(dt, 1e-3), -30, 30); lastSpeed = speed;

    let lead = 0;
    if (moveOn && !reduced) {
      const lost = weight - speed, want = T.MathUtils.clamp(lost * Math.abs(lost) * M.lean, -M.fwd, M.back);
      const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
      for (let j = 0; j < n; j++) { leanV += ((want - lean) * M.k - leanV * M.c) * h; lean += leanV * h; }
      turnS += (turn - turnS) * Math.min(1, dt * 9);
      lead = T.MathUtils.clamp(turnS * M.lead, -M.leadMax, M.leadMax);
      const bank = T.MathUtils.clamp(turnS * s * M.bank, -M.bankMax, M.bankMax), brake = T.MathUtils.clamp(lean / M.back, 0, 1);
      if (M.stride && wJog > .01) for (const n of ['UpperLegL', 'UpperLegR', 'LowerLegL', 'LowerLegR'] as const) {
        // (the stride opened: each leg bone's turn from rest grown by stride x the run's weight)
        const bq = bones[n].quaternion; bq.slerp(still, -M.stride * wJog);
      }
      // (task ZM1, FT1-D1) no sole goes under the ground: between a walk and a jog the two clips together sank him 8 cm into it
      lift += ((s > .05 ? Math.max(0, -.005 - soleLow()) * Math.min(1, s) * (1 - holdK) : 0) - lift) * Math.min(1, dt * 25); bones.Hips.position.y += lift;   // (task ZM1)
      if (M.walkArms && wWalk > .01) for (const S of ['L', 'R'] as const) bones[`UpperArm${S}`].quaternion.slerp(still, M.walkArms * wWalk);
      if (wJog > .01) for (const S of ['L', 'R'] as const) {
        bones[`UpperArm${S}`].quaternion.slerp(still, M.swing * wJog).multiply(q.setFromEuler(e.set(M.armFwd * wJog, 0, 0)));
        bones[`LowerArm${S}`].quaternion.multiply(q.setFromEuler(e.set(M.elbow * wJog, 0, 0)));
      }
      const feet = stop || held || holdK > .002 || brake > .002;
      if (feet) for (const L of legs) { L.foot.getWorldPosition(L.at); L.foot.getWorldQuaternion(L.turn); }
      else if (wIdle > .99 && smooth < .05 && Math.abs(yawOff) < .01) for (const L of legs) root.worldToLocal(L.foot.getWorldPosition(L.home));
      if (stop) {
        held = true; holdK = 1; peaked = homing = false;
        for (const L of legs) { L.from.copy(L.prev); L.u = 0; }
        front = legs[0].from.z < legs[1].from.z ? 0 : 1;   // (forward is -z)
        legs.forEach((L, i) => {
          if (i === front) { L.to.set(L.from.x, L.ankle, Math.max(L.from.z, -reach)); L.dur = M.land; L.lift = 0; }
          else { L.to.set(L.home.x, L.ankle, L.home.z); L.dur = M.step; L.lift = M.lift; L.u = -M.wait / M.step; }
        });
      } else if (held && speed > .5) held = false;
      if (held) {
        if (leanV < 0) peaked = true;
        const F = legs[front];
        if (!homing && peaked && brake < M.home) { homing = true; F.from.copy(F.to); F.to.set(F.home.x, F.ankle, F.home.z); F.u = 0; F.dur = M.step * 1.4; F.lift = M.lift * .8; }
        for (const L of legs) L.u = Math.min(1, L.u + dt / L.dur);
        if (homing && F.u >= 1) held = false;
      } else {
        holdK += (0 - holdK) * Math.min(1, dt * (speed > .5 ? M.slip * 2.5 : M.slip));
        for (const L of legs) root.worldToLocal(L.foot.getWorldPosition(L.prev));
      }
      flatK += ((held ? 1 : 0) - flatK) * Math.min(1, dt * M.grab);
      if (holdK > .002) {
        root.getWorldQuaternion(qi);
        for (const L of legs) {
          const u = Math.max(0, L.u);
          to.lerpVectors(L.from, L.to, ease(u)); to.y += Math.sin(Math.PI * u) * L.lift;
          L.at.lerp(root.localToWorld(to), holdK); L.turn.slerp(qi, Math.min(holdK, flatK));
        }
      }
      bones.Hips.position.y -= brake * M.drop; bones.Hips.position.z += brake * M.shift;
      const runLean = -(M.runLean ?? 0) * wJog * (1 - brake);
      bones.Spine.quaternion.multiply(q.setFromEuler(e.set(lean * .55 + runLean * .6, 0, bank)));
      if (runLean) bones.Neck.quaternion.multiply(q.setFromEuler(e.set(-runLean * .5, 0, 0)));
      bones.Chest.quaternion.multiply(q.setFromEuler(e.set(lean * .45 + runLean * .4, lead * .25, 0)));
      if (brake > .002) for (const S of ['L', 'R'] as const) {
        bones[`UpperArm${S}`].quaternion.multiply(q.setFromEuler(e.set(brake * M.arms, 0, (S === 'L' ? -1 : 1) * brake * M.arms * .5)));
        bones[`LowerArm${S}`].quaternion.multiply(q.setFromEuler(e.set(brake * M.arms * .8, 0, 0)));
      }
      if (feet) for (const L of legs) plant(L);
      // (task AN1) standing (or acting in place), the feet stay where they are down while the body shifts and turns over them
      footLock.update(dt, !feet && s < .08 ? 1 : 0);
    } else footLock.update(dt, 0);

    // the head: a look at someone (or, task AN1, his own glances), the eyes first and the head a beat after them
    // (kit/motion-layers.ts createGaze), and the face kept near level when a clip leans him
    if (lookTarget && !reduced) {
      root.updateMatrixWorld(true); bones.Neck.getWorldPosition(tmp);
      const local = root.worldToLocal(tmp2.copy(lookTarget)).sub(root.worldToLocal(tmp));
      const yaw = T.MathUtils.clamp(Math.atan2(-local.x, -local.z), -1.3, 1.3), pitch = T.MathUtils.clamp(Math.atan2(local.y, Math.hypot(local.x, local.z)), -.45, .55);
      gaze.look(yaw, pitch);
    } else gaze.look(null);
    const g = gaze.update(reduced ? 0 : dt, T.MathUtils.clamp(s / 1.6, 0, 1) * .8);
    headLook.x = T.MathUtils.clamp(g.headPitch * .8, -.35, .45); headLook.y = T.MathUtils.clamp(g.headYaw, -1, 1);
    if (g.chestYaw && !reduced) bones.Chest.quaternion.multiply(q.setFromEuler(e.set(0, g.chestYaw, 0)));
    out.eyeYaw = reduced ? 0 : g.eyeYaw; out.eyePitch = reduced ? 0 : g.eyePitch; out.blink = g.blink;
    root.updateMatrixWorld(true);
    const hf = tmp.set(0, 0, -1).applyQuaternion(bones.Head.getWorldQuaternion(q)), pitchFix = -Math.asin(T.MathUtils.clamp(hf.y, -1, 1)) * .6;
    bones.Head.quaternion.multiply(q.setFromEuler(e.set(headLook.x + pitchFix, headLook.y * .7 + lead * .7, 0)));
    bones.Neck.quaternion.multiply(q.setFromEuler(e.set(0, headLook.y * .3 + lead * .3, 0)));
    if (!life) bones.Chest.position.y = chestY + Math.sin(t * 1.7) * .003 * (1 - Math.min(1, s));
    out.s = s; out.turn = turn; out.accel = accel; out.lead = lead; out.run = 0;
    out.run = T.MathUtils.clamp((s - 1.6) / 1.4, 0, 1);
    return out;
  }

  return {
    update,
    /** a gesture (Wave, Cheer, Interact): acted once over the locomotion, dead-blended in and out */
    play(name: string) { if (actions[name]) startAct(name, { blend: .22 }); },
    /** (task AN1) any clip acted over the locomotion (null: back to it) */
    act(name: string | null, opts: ActOpts = {}) { if (!name) endAct(opts.blend ?? .4); else if (act?.name !== name || act.done) startAct(name, opts); },
    get acting() { return { name: act?.name ?? pendingAct?.name ?? null, t: act?.t ?? 0, done: act?.done ?? false }; },
    /** (task ZM1) how fast he goes now (m/s, smoothed) */
    get speed() { return smooth; },   // (task ZM1)
    lookAt(w: T.Vector3 | null) { lookTarget = w ? w.clone() : null; },
    /** a teleport or a cut: the held feet let go */
    resetFeet() { footLock.reset(); },
    /** (task CS2) a cut that has turned him: his body is already at his heading in the shot's first frame, not still coming round */
    settleTurn() { settled = true; footLock.reset(); },
  };
}
