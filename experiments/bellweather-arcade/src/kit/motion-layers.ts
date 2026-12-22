import * as T from 'three';

// The layers that make captured clips read as a living body (task AN1; research AR1, Q6). Game-agnostic: bones by
// name and numbers, nothing about any one character or story.
//
// - createDeadBlend: switching from one clip to another carries the outgoing pose on with its own velocity, decaying,
//   and eases into the new clip (Daniel Holden, "Dead Blending", 2023): no floaty cross-fade, no pop. A body asks for it
//   by calling `start(secs)` in the frame it changes clip, and lays it over the mixer's pose with `apply(dt)`.
// - createLifeLayer: additive clips made with AnimationUtils.makeClipAdditive and played in the mixer on top of any clip:
//   a breath (chest and shoulders), a weight shift from leg to leg (the hips' place, their roll, the spine's answer),
//   and a stance (a held offset: elbows soft, a hip, a head's tilt). Rates, sizes and sides are each person's own.
// - createFootLock: a foot that is down stays where it landed while the body above it moves (a weight shift, a turn,
//   a clip's slide), by a two-bone leg solve; when the clip lifts it or it has been left too far behind, it steps home.
// - createGaze: eyes that dart first (saccades, small fixational jumps, a blink on a big shift), the head that follows
//   them a beat later and slower (the eyes counter-turn as it comes), the chest last; idle glances of its own.

const q1 = new T.Quaternion(), q2 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3();
const smooth = (u: number) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };

// ───────────────────────────────────────────────────────────── dead blending

export interface DeadBlend {
  /** begin a transition now, over `secs` (the velocity's half-life is `halflife` s) */
  start(secs?: number, halflife?: number): void;
  /** after the mixer has written the new clip's pose (and after any pose-hold keep): lay the transition over it */
  apply(dt: number): void;
  /** how far into a transition (0 … 1), 1 when none */
  readonly k: number;
  /** (task AN2) the hips' remembered place moved by `d` (their parent's space): the body's root was moved by the opposite,
   *  so a transition started now begins where the body is seen */
  shift(d: T.Vector3): void;
}

export function createDeadBlend(bones: T.Bone[], hips?: T.Bone | null, maxSpin = 14): DeadBlend {
  const n = bones.length;
  const last = bones.map(b => b.quaternion.clone()), prev = bones.map(b => b.quaternion.clone());
  const q0 = bones.map(() => new T.Quaternion()), w = bones.map(() => new T.Vector3());
  const hLast = hips ? hips.position.clone() : new T.Vector3(), hPrev = hLast.clone(), h0 = new T.Vector3(), hv = new T.Vector3();
  let t = -1, secs = .3, lambda = Math.LN2 / .1, lastDt = 1 / 60;
  const ext = new T.Quaternion(), axis = new T.Vector3();
  return {
    get k() { return t < 0 ? 1 : smooth(t / secs); },
    shift(d) { hLast.add(d); hPrev.add(d); h0.add(d); },
    start(s = .3, halflife = .1) {
      secs = Math.max(.05, s); lambda = Math.LN2 / Math.max(.02, halflife); t = 0;
      const dt = Math.max(1 / 240, lastDt);
      for (let i = 0; i < n; i++) {
        q0[i].copy(last[i]);
        // the angular velocity of the last frame: prev -> last, in the bone's parent space
        q1.copy(last[i]).multiply(q2.copy(prev[i]).invert()); if (q1.w < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w);
        const ang = 2 * Math.acos(Math.min(1, q1.w)), s2 = Math.sqrt(Math.max(0, 1 - q1.w * q1.w));
        if (s2 < 1e-6 || ang < 1e-5) w[i].set(0, 0, 0);
        else w[i].set(q1.x / s2, q1.y / s2, q1.z / s2).multiplyScalar(Math.min(maxSpin, ang / dt));
      }
      if (hips) { h0.copy(hLast); hv.subVectors(hLast, hPrev).divideScalar(dt); if (hv.length() > 4) hv.setLength(4); }
    },
    apply(dt) {
      lastDt = dt > 0 ? dt : lastDt;
      if (t >= 0) {
        t += dt;
        const a = smooth(t / secs), f = (1 - Math.exp(-lambda * t)) / lambda;
        for (let i = 0; i < n; i++) {
          const len = w[i].length();
          if (len > 1e-6) { axis.copy(w[i]).divideScalar(len); ext.setFromAxisAngle(axis, len * f).multiply(q0[i]); } else ext.copy(q0[i]);
          // (the destination is what the mixer wrote this frame)
          bones[i].quaternion.copy(ext.slerp(bones[i].quaternion, a));
        }
        if (hips) { v1.copy(h0).addScaledVector(hv, f); hips.position.lerpVectors(v1, hips.position, a); }
        if (t >= secs) t = -1;
      }
      for (let i = 0; i < n; i++) { prev[i].copy(last[i]); last[i].copy(bones[i].quaternion); }
      if (hips) { hPrev.copy(hLast); hLast.copy(hips.position); }
    },
  };
}

// ───────────────────────────────────────────────────────────── additive life

export interface LifeNumbers {
  /** breaths a second, and how far the chest lifts (rad) */
  breath: { rate: number; amp: number };
  /** seconds for a whole shift (left leg to right and back), the hips' sideways travel (m, before the body's scale) and roll (rad) */
  shift: { secs: number; travel: number; roll: number };
  /** a held offset over the clip (rad per bone, x y z; `hips` m), weighted by the caller (e.g. only when standing) */
  stance?: Record<string, [number, number, number]>;
  stanceHips?: [number, number, number];
  /** which leg the weight is on first (1 or -1), and where in its cycle this body starts (0 … 1) */
  side?: number; phase?: number;
}

export interface LifeLayer {
  /** 0 … 1: how much of the breath and the shift (e.g. less as the walk takes over), and of the stance */
  set(life: number, stance?: number): void;
  readonly actions: T.AnimationAction[];
}

/** additive breath, shift and stance clips in `mixer`, on the named bones that exist (Hips, Spine, Chest, Neck, Head,
 *  UpperArmL/R); every value is relative to the clip under it */
export function createLifeLayer(mixer: T.AnimationMixer, bones: Record<string, T.Bone | undefined>, N: LifeNumbers, scale = 1): LifeLayer {
  const fps = 30, has = (n: string) => !!bones[n];
  const qTrack = (name: string, frames: number, f: (p: number) => [number, number, number]) => {
    const times = new Float32Array(frames + 1), vals: number[] = [], e = new T.Euler(), q = new T.Quaternion();
    for (let i = 0; i <= frames; i++) { const p = i / frames; times[i] = p; const r = f(p); q.setFromEuler(e.set(r[0], r[1], r[2])); vals.push(q.x, q.y, q.z, q.w); }
    return new T.QuaternionKeyframeTrack(`${name}.quaternion`, times, vals);
  };
  const side = N.side ?? 1, B = N.breath, S = N.shift;
  // a breath: in (the chest lifts and opens, the shoulders rise a little, the head stays level), out; frame 0 is rest
  const br = (p: number) => (1 - Math.cos(p * Math.PI * 2)) / 2;
  const breathTracks: T.KeyframeTrack[] = [];
  if (has('Chest')) breathTracks.push(qTrack('Chest', fps, p => [B.amp * br(p), 0, 0]));
  if (has('Spine')) breathTracks.push(qTrack('Spine', fps, p => [B.amp * .35 * br(p), 0, 0]));
  if (has('Neck')) breathTracks.push(qTrack('Neck', fps, p => [-B.amp * 1.1 * br(p), 0, 0]));
  for (const [n, s] of [['UpperArmL', -1], ['UpperArmR', 1]] as const) if (has(n)) breathTracks.push(qTrack(n, fps, p => [0, 0, s * B.amp * .45 * br(p)]));
  // a shift: the weight held on one leg, then across to the other and held (a smoothed square), frame 0 mid-way
  const sq = (p: number) => Math.tanh(2.6 * Math.sin(p * Math.PI * 2)) / Math.tanh(2.6) * side;
  const shiftTracks: T.KeyframeTrack[] = [];
  if (has('Hips')) {
    const times = new Float32Array(fps * 2 + 1), vals: number[] = [];
    for (let i = 0; i <= fps * 2; i++) { const p = i / (fps * 2); times[i] = p; vals.push(-sq(p) * S.travel * scale, -Math.abs(sq(p)) * S.travel * .12 * scale, 0); }
    shiftTracks.push(new T.VectorKeyframeTrack('Hips.position', times, vals));
    shiftTracks.push(qTrack('Hips', fps * 2, p => [0, sq(p) * S.roll * .3, sq(p) * S.roll]));
  }
  if (has('Spine')) shiftTracks.push(qTrack('Spine', fps * 2, p => [0, 0, -sq(p) * S.roll * .8]));
  if (has('Chest')) shiftTracks.push(qTrack('Chest', fps * 2, p => [0, -sq(p) * S.roll * .2, -sq(p) * S.roll * .35]));
  if (has('Head')) shiftTracks.push(qTrack('Head', fps * 2, p => [0, 0, sq(p) * S.roll * .25]));
  const additive = (name: string, tracks: T.KeyframeTrack[], ref?: T.AnimationClip) => {
    const c = new T.AnimationClip(name, 1, tracks);
    return T.AnimationUtils.makeClipAdditive(c, 0, ref, fps);
  };
  const actions: T.AnimationAction[] = [];
  const play = (c: T.AnimationClip, timeScale: number, phase: number) => {
    const a = mixer.clipAction(c); a.blendMode = T.AdditiveAnimationBlendMode; a.play(); a.timeScale = timeScale; a.time = phase * c.duration; a.setEffectiveWeight(0); actions.push(a); return a;
  };
  const ph = N.phase ?? 0;
  const aBreath = breathTracks.length ? play(additive('life-breath', breathTracks), B.rate, ph) : null;
  const aShift = shiftTracks.length ? play(additive('life-shift', shiftTracks), 1 / Math.max(.5, S.secs), (ph * 3.7) % 1) : null;
  // the stance: a held offset, made additive against a rest clip (two equal keys each)
  let aStance: T.AnimationAction | null = null;
  if (N.stance || N.stanceHips) {
    const st: T.KeyframeTrack[] = [], rest: T.KeyframeTrack[] = [];
    for (const [n, r] of Object.entries(N.stance ?? {})) if (has(n)) { st.push(qTrack(n, 1, () => r)); rest.push(qTrack(n, 1, () => [0, 0, 0])); }
    if (N.stanceHips && has('Hips')) { const h = N.stanceHips; st.push(new T.VectorKeyframeTrack('Hips.position', [0, 1], [h[0] * scale, h[1] * scale, h[2] * scale, h[0] * scale, h[1] * scale, h[2] * scale])); rest.push(new T.VectorKeyframeTrack('Hips.position', [0, 1], [0, 0, 0, 0, 0, 0])); }
    if (st.length) aStance = play(additive('life-stance', st, new T.AnimationClip('life-rest', 1, rest)), 1, 0);
  }
  return {
    actions,
    set(life, stance = life) { aBreath?.setEffectiveWeight(life); aShift?.setEffectiveWeight(life); aStance?.setEffectiveWeight(stance); },
  };
}

// ───────────────────────────────────────────────────────────── two-bone reach

/** bend a three-joint chain (hip, knee, ankle; shoulder, elbow, wrist) so its end is at `target` (world), keeping the
 *  bend in the plane it has now (a straight chain bends toward `bendHint`, a world direction). Writes a's and b's
 *  local turns; world matrices of the chain are updated. */
export function reachTwoBone(a: T.Bone, b: T.Bone, c: T.Bone, target: T.Vector3, bendHint?: T.Vector3) {
  a.updateWorldMatrix(true, true);
  const A = a.getWorldPosition(new T.Vector3()), B = b.getWorldPosition(new T.Vector3()), C = c.getWorldPosition(new T.Vector3());
  const lab = A.distanceTo(B), lbc = B.distanceTo(C);
  const lat = T.MathUtils.clamp(A.distanceTo(target), Math.abs(lab - lbc) + 1e-3, (lab + lbc) * .9995);
  const acos = (x: number) => Math.acos(T.MathUtils.clamp(x, -1, 1));
  const ac = C.clone().sub(A).normalize(), ab = B.clone().sub(A).normalize(), ba = A.clone().sub(B).normalize(), bc = C.clone().sub(B).normalize(), at = target.clone().sub(A).normalize();
  const dA = acos((lbc * lbc - lab * lab - lat * lat) / (-2 * lab * lat)) - acos(ac.dot(ab));
  const dB = acos((lat * lat - lab * lab - lbc * lbc) / (-2 * lab * lbc)) - acos(ba.dot(bc));
  const axis = new T.Vector3().crossVectors(ac, ab);
  if (axis.lengthSq() < 1e-8) { if (bendHint) axis.crossVectors(ac, bendHint); if (axis.lengthSq() < 1e-8) axis.set(1, 0, 0); }
  axis.normalize();
  const qa = a.getWorldQuaternion(new T.Quaternion()), qb = b.getWorldQuaternion(new T.Quaternion());
  const loc = (v: T.Vector3, q: T.Quaternion) => v.clone().applyQuaternion(q.clone().invert());
  a.quaternion.multiply(q1.setFromAxisAngle(loc(axis, qa), dA));
  b.quaternion.multiply(q1.setFromAxisAngle(loc(axis, qb), dB));
  a.updateWorldMatrix(false, true);
  // then aim the whole chain at the target
  const C2 = c.getWorldPosition(new T.Vector3()), ac2 = C2.sub(A).normalize(), ax2 = new T.Vector3().crossVectors(ac2, at);
  if (ax2.lengthSq() > 1e-10) { a.getWorldQuaternion(qa); a.quaternion.multiply(q1.setFromAxisAngle(loc(ax2.normalize(), qa), acos(ac2.dot(at)))); a.updateWorldMatrix(false, true); }
}

// ───────────────────────────────────────────────────────────── a hand laid somewhere (task MR1)

/** where a hand is laid and how, in the frame of the bone it is laid on (at its rest): the palm's middle (m), where the fingers
 *  point, what the palm faces, and which way the elbow hangs */
export interface HandHold { on: string; at: [number, number, number]; fingers: [number, number, number]; palm: [number, number, number]; elbow: [number, number, number]; }
/** the hand itself at rest (the same frame): the way its fingers point, the way its palm faces, from the wrist to the palm's middle (m) */
export interface HandShape { fingers: T.Vector3; palm: T.Vector3; reach: number }

const hA = new T.Vector3(), hB = new T.Vector3(), hC = new T.Vector3(), hT = new T.Vector3(), hE = new T.Vector3(), hU = new T.Vector3(), hF = new T.Vector3(), hP = new T.Vector3(), hX = new T.Vector3();
const hq = new T.Quaternion(), hq2 = new T.Quaternion(), hOn = new T.Quaternion(), hWant = new T.Quaternion(), hUp0 = new T.Quaternion(), hLow0 = new T.Quaternion(), hHand0 = new T.Quaternion(), hm = new T.Matrix4();
const basis = (f: T.Vector3, p: T.Vector3, out: T.Quaternion) => { hF.copy(f).normalize(); hP.copy(p).addScaledVector(hF, -p.dot(hF)).normalize(); hX.crossVectors(hF, hP); return out.setFromRotationMatrix(hm.makeBasis(hF, hP, hX)); };

/** lay a hand on something: the arm (shoulder, elbow, wrist) bent so the palm is at the hold with the elbow on its side, the hand
 *  turned to lie as the hold says, half of that turn taken by the forearm (as a forearm does); `k` 0 … 1 from where the pose had
 *  the arm. Call after every layer that moves the body under it, so the hand goes with the breath. */
export function layHand(up: T.Bone, low: T.Bone, hand: T.Bone, on: T.Object3D, H: HandHold, S: HandShape, k: number) {
  if (k <= 1e-3) return;
  hUp0.copy(up.quaternion); hLow0.copy(low.quaternion); hHand0.copy(hand.quaternion);
  on.updateWorldMatrix(true, false); up.updateWorldMatrix(true, true); on.getWorldQuaternion(hOn);
  // the hand's turn in the world, and the wrist from the palm's place
  basis(S.fingers, S.palm, hq).invert(); basis(hU.set(...H.fingers), hT.set(...H.palm), hWant).multiply(hq).premultiply(hOn);
  const sc = on.getWorldScale(hE).x || 1;
  on.localToWorld(hT.set(...H.at)); hT.addScaledVector(hU.set(...H.fingers).normalize().applyQuaternion(hOn), -S.reach * sc);
  up.getWorldPosition(hA); low.getWorldPosition(hB); hand.getWorldPosition(hC);
  const a = hA.distanceTo(hB), b = hB.distanceTo(hC); hU.subVectors(hT, hA);
  const d = T.MathUtils.clamp(hU.length(), Math.abs(a - b) + 1e-3, (a + b) * .999); hU.normalize();
  // the elbow: on the side asked for
  const along = (a * a + d * d - b * b) / (2 * d), out = Math.sqrt(Math.max(0, a * a - along * along));
  hE.set(...H.elbow).applyQuaternion(hOn); hE.addScaledVector(hU, -hE.dot(hU)).normalize();
  hT.copy(hA).addScaledVector(hU, d); hE.multiplyScalar(out).addScaledVector(hU, along).add(hA);
  const turnTo = (bone: T.Bone, from: T.Vector3, now: T.Vector3, want: T.Vector3) => {
    hq.setFromUnitVectors(hX.subVectors(now, from).normalize(), hF.subVectors(want, from).normalize()); bone.getWorldQuaternion(hq2); hq2.premultiply(hq);
    bone.parent!.getWorldQuaternion(hq).invert(); bone.quaternion.copy(hq.multiply(hq2)); bone.updateWorldMatrix(false, true); };
  turnTo(up, hA, hB, hE); hand.getWorldPosition(hC); low.getWorldPosition(hB); turnTo(low, hB, hC, hT);
  // the hand, and the forearm's half of its twist
  low.getWorldQuaternion(hq2); hq.copy(hq2).invert().multiply(hWant);
  hU.copy(hand.position).normalize(); const tw = hq.x * hU.x + hq.y * hU.y + hq.z * hU.z, ang = 2 * Math.atan2(tw, hq.w), half = Math.atan2(Math.sin(ang), Math.cos(ang)) / 2;
  low.quaternion.multiply(hq.setFromAxisAngle(hU, half)); low.updateWorldMatrix(false, true);
  low.getWorldQuaternion(hq2); hand.quaternion.copy(hq2.invert().multiply(hWant));
  if (k < 1) { up.quaternion.copy(hUp0.slerp(up.quaternion, k)); low.quaternion.copy(hLow0.slerp(low.quaternion, k)); hand.quaternion.copy(hHand0.slerp(hand.quaternion, k)); }
  up.updateWorldMatrix(false, true);
}

// ───────────────────────────────────────────────────────────── foot lock

export interface FootLockNumbers {
  /** a foot counts as down within `up` m of its standing height and slower than `slow` m/s */
  up: number; slow: number;
  /** a held foot lets go past `drift` m from where the clip has it (or when the clip lifts it), and comes home over `home` s with a lift of `lift` m */
  drift: number; home: number; lift: number;
  /** how fast a new hold grips (per s) */
  grip: number;
}
export const FOOT_LOCK: FootLockNumbers = { up: .035, slow: .35, drift: .16, home: .22, lift: .035, grip: 14 };

export interface FootLock {
  /** after every pose layer that moves the legs; `on` 0 … 1 (0: let the clip have the feet) */
  /** (task MV3) `settle`: a foot caught a little before it is down goes on down (and lies flat) with the clip, only its place over
   *  the ground is held; without it the hold keeps the height it was caught at */
  update(dt: number, on: number, settle?: boolean): void;
  /** forget every hold (a teleport, a cut) */
  reset(): void;
  readonly held: boolean[];
}

export function createFootLock(root: T.Object3D, legs: { up: T.Bone; low: T.Bone; foot: T.Bone }[], N: FootLockNumbers = FOOT_LOCK): FootLock {
  root.updateMatrixWorld(true);
  const st = legs.map(L => ({ ...L, ankle: root.worldToLocal(L.foot.getWorldPosition(new T.Vector3())).y, at: new T.Vector3(), q: new T.Quaternion(), w: 0, held: false,
    last: new T.Vector3(), have: false, homeT: -1, from: new T.Vector3(), fromQ: new T.Quaternion() }));
  const F = new T.Vector3(), Fq = new T.Quaternion(), loc = new T.Vector3(), target = new T.Vector3(), knee = new T.Vector3(), rq = new T.Quaternion();
  return {
    get held() { return st.map(s => s.held); },
    reset() { for (const s of st) { s.held = false; s.w = 0; s.have = false; s.homeT = -1; } },
    update(dt, on, settle = false) {
      // (task AN4) off: let the clip have the feet without walking the body's matrices (a far person's frame)
      if (on <= .001) { for (const s of st) { s.held = false; s.w = 0; s.homeT = -1; s.have = false; } return; }
      root.updateMatrixWorld(true);
      const sc = root.getWorldScale(v2).y || 1;
      for (const s of st) {
        s.foot.getWorldPosition(F); s.foot.getWorldQuaternion(Fq);
        const height = root.worldToLocal(loc.copy(F)).y - s.ankle;
        const speed = s.have && dt > 0 ? F.distanceTo(s.last) / dt / sc : 0; s.last.copy(F); s.have = true;
        const down = height < N.up && speed < N.slow;
        if (on <= .001) { s.held = false; s.w = 0; s.homeT = -1; continue; }
        if (s.held) {
          const far = F.distanceTo(s.at) / sc;
          // (a jump of the whole body, a teleport or a cut: let go at once, no step from where it was)
          if (far > N.drift * 3) { s.held = false; s.w = 0; s.homeT = -1; }
          else if (!down || far > N.drift) { s.held = false; s.homeT = 0; s.from.copy(s.at); s.fromQ.copy(s.q); }
        } else if (s.homeT >= 0 && F.distanceTo(s.from) / sc > N.drift * 3) { s.homeT = -1; s.w = 0; }
        else if (down && s.homeT < 0) { s.held = true; s.at.copy(F); s.q.copy(Fq); }
        if (s.held && settle) { s.at.y = Math.min(s.at.y, F.y); s.q.slerp(Fq, Math.min(1, dt * 6)); }
        if (s.held) s.w = Math.min(1, s.w + dt * N.grip);
        // where the foot goes: held, coming home (an arc up and over to where the clip has it), or the clip's own
        if (s.held) target.lerpVectors(F, s.at, s.w * on);
        else if (s.homeT >= 0) {
          s.homeT += dt; const u = Math.min(1, s.homeT / N.home), e = smooth(u);
          target.lerpVectors(s.from, F, e).addScaledVector(v1.set(0, 1, 0), Math.sin(Math.PI * u) * N.lift * sc * on);
          if (u >= 1) { s.homeT = -1; s.w = 0; }
        } else continue;
        // the knee bends forward of the body (the root's front, -z)
        root.getWorldQuaternion(rq); knee.set(0, 0, -1).applyQuaternion(rq);
        reachTwoBone(s.up, s.low, s.foot, target, knee);
        // the foot's own turn: held flat as it landed, eased back on the way home
        const want = s.held ? q2.copy(Fq).slerp(s.q, s.w * on) : q2.copy(s.fromQ).slerp(Fq, smooth(s.homeT < 0 ? 1 : s.homeT / N.home));
        s.low.getWorldQuaternion(q1); s.foot.quaternion.copy(q1.invert().multiply(want));
        s.foot.updateWorldMatrix(false, true);
      }
    },
  };
}

// ───────────────────────────────────────────────────────────── gaze

export interface GazeNumbers {
  /** how far the eyes turn (rad: side, up/down) before the head must carry the rest */
  eyes: [number, number];
  /** the head's share of a look, its pace (1/s, a critically damped spring) and how long after the eyes it starts (s) */
  head: number; headRate: number; latency: number;
  /** the chest's share of the head's turn past `chestFrom` rad, and its pace */
  chest: number; chestFrom: number; chestRate: number;
  /** a saccade's pace (1/s); fixational jumps (rad) every [min, max] s; a blink when a look moves more than `blinkOver` rad */
  saccade: number; micro: number; microEvery: [number, number]; blinkOver: number;
  /** idle glances: every [min, max] s, this share look away, this far (rad: side, up/down) */
  glanceEvery: [number, number]; away: number; glance: [number, number];
}
export const GAZE: GazeNumbers = { eyes: [.38, .22], head: .8, headRate: 7, latency: .07, chest: .25, chestFrom: .35, chestRate: 3.2,
  saccade: 38, micro: .012, microEvery: [.35, 1.1], blinkOver: .5, glanceEvery: [1.6, 4.2], away: .55, glance: [.75, .16] };

export interface GazeFrame { eyeYaw: number; eyePitch: number; headYaw: number; headPitch: number; chestYaw: number; blink: boolean }
export interface Gaze {
  /** a direction to look at (rad from the body's front: + to its left, + up), or null for its own glances */
  look(yaw: number | null, pitch?: number): void;
  /** a stillness (0 … 1): fewer glances, no jumps */
  update(dt: number, still?: number): GazeFrame;
  readonly frame: GazeFrame;
}

export function createGaze(rnd: () => number = Math.random, N: GazeNumbers = GAZE): Gaze {
  const goal = new T.Vector2(), head = new T.Vector2(), headV = new T.Vector2(), eye = new T.Vector2(), micro = new T.Vector2();
  let given: T.Vector2 | null = null, glanceT = .5 + rnd() * 2, idle = new T.Vector2(), sinceShift = 9, microT = .5, chest = 0, chestV = 0;
  const out: GazeFrame = { eyeYaw: 0, eyePitch: 0, headYaw: 0, headPitch: 0, chestYaw: 0, blink: false };
  const setGoal = (x: number, y: number) => {
    const d = Math.hypot(x - goal.x, y - goal.y);
    if (d > .04) { sinceShift = 0; if (d > N.blinkOver) out.blink = true; }
    goal.set(x, y);
  };
  return {
    frame: out,
    look(yaw, pitch = 0) { given = yaw == null ? null : (given ?? new T.Vector2()).set(yaw, pitch); },
    update(dt, still = 0) {
      out.blink = false;
      if (given) setGoal(given.x, given.y);
      else {
        glanceT -= dt * (1 - still * .85);
        if (glanceT <= 0) {
          glanceT = N.glanceEvery[0] + rnd() * (N.glanceEvery[1] - N.glanceEvery[0]);
          if (rnd() < N.away) idle.set((rnd() * 2 - 1) * N.glance[0], (rnd() * 2 - 1) * N.glance[1] + .02); else idle.set(0, 0);
        }
        setGoal(idle.x, idle.y);
      }
      sinceShift += dt;
      // the head: a critically damped spring toward its share of the look, starting a beat after the eyes
      if (sinceShift > N.latency) {
        const k = N.headRate, wx = goal.x * N.head, wy = goal.y * N.head * .85;
        // (task AN4) in steps of at most 1/30 s: a person moved seldom (far off, unseen) gets a long step, and one explicit
        // step of this spring past 1/headRate s overshoots and grows without end (NaN bones)
        const steps = Math.ceil(dt * 30), h = dt / Math.max(1, steps);
        for (let i = 0; i < steps; i++) {
          headV.x += ((wx - head.x) * k * k - 2 * k * headV.x) * h; headV.y += ((wy - head.y) * k * k - 2 * k * headV.y) * h;
          head.addScaledVector(headV, h);
        }
      }
      // the eyes: what the head has not turned yet, in a quick jump; small fixational jumps when settled
      microT -= dt;
      if (microT <= 0) { microT = N.microEvery[0] + rnd() * (N.microEvery[1] - N.microEvery[0]); micro.set((rnd() * 2 - 1) * N.micro, (rnd() * 2 - 1) * N.micro * .7).multiplyScalar(1 - still * .7); }
      const ex = T.MathUtils.clamp(goal.x - head.x + micro.x, -N.eyes[0], N.eyes[0]), ey = T.MathUtils.clamp(goal.y - head.y + micro.y, -N.eyes[1], N.eyes[1]);
      const sk = 1 - Math.exp(-dt * N.saccade);
      eye.x += (ex - eye.x) * sk; eye.y += (ey - eye.y) * sk;
      // the chest: the part of the head's turn past chestFrom
      const cw = Math.sign(head.x) * Math.max(0, Math.abs(head.x) - N.chestFrom) * N.chest, ck = N.chestRate;
      for (let i = 0, steps = Math.ceil(dt * 30), h = dt / Math.max(1, steps); i < steps; i++) { chestV += ((cw - chest) * ck * ck - 2 * ck * chestV) * h; chest += chestV * h; }
      out.eyeYaw = eye.x; out.eyePitch = eye.y; out.headYaw = head.x; out.headPitch = head.y; out.chestYaw = chest;
      return out;
    },
  };
}
