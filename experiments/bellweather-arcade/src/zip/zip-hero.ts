import * as T from 'three';
import { loaderFor } from '../kit/kit';
import { poseBase } from '../kit/pose-hold';
import { proceduralClips, ZIP_FORM, type BoneName, type ZipRig } from '../zip-rig';

// (task ZH1, ?zip=hero) A TRIAL: the hero Zip of 18 Dec (take E, ear length 2) as one skinned, textured mesh:
// public/characters/zip-hero.glb + .json, made by authoring/characters/build_zip_hero.py from a generated model.
// The file gives the mesh, its weights and his joints; the skeleton is built here from the joints (bones without a
// turn at rest, as zip-rig.ts builds its own), so the shared clip library moves him. He answers the same calls as
// the rig he stands in for (ZipRig); what this trial does not have yet is said at each call. Not shipped: the model
// is a generated stand-in for the look and the motion, and only Desmic's verdict in the game accepts it.

interface HeroInfo {
  height: number; headTop: number; head: number; chest: number;
  order: string[]; joints: Record<string, [number, number, number, string | null]>;
  earTips: Record<'L' | 'R', [number, number, number]>;
}

/** the hips' height the clip library was baked for (zip-rig.ts JOINTS.Hips) */
const CLIP_HIP = .74;
/** his lights, as form data: how much the teal paint glows on its own (his eyes, on the head; the chest ring and the
 *  seams, below it), his fill (the share of each colour that shows in shade, as the townspeople's), the rim, and a
 *  tint over his paint. (ZV1, 18 Dec: eyes, seams and rim are Astra's set C, tried on the RTX against two others.
 *  Fill and tint are Claude's, chosen after the grey wash below was removed: with C's fill of .07 his pale shell went
 *  tan; .34 with a cooler tint brings back the sheet's pearl and leaves the navy dark. `_scratch_review/wf1/05/zip-fill-tries.jpg`) */
export const ZIP_HERO_LOOK = { eyes: .8, seams: .54, fill: .34, rim: .12, tint: '#e4eaf6', normalScale: .8 };
/** how his body answers a change of pace or heading (ZV1, Astra on the first recording: he dropped straight into his
 *  rest stance with no braking pose, turned head and trunk as one piece, and ran with straight arms). The game stops
 *  him dead (4.7 m/s to nothing in one frame), so the stop is acted, not slid: his trunk is sprung against his own
 *  acceleration (a stop throws it back and it settles; a start tips it forward), and while it is thrown back his feet
 *  hold the ground where they were, his hips sink and shift behind them (a two-bone solve per leg) and his arms come
 *  out; as he settles the feet draw in to the rest stance. His head turns into a turn ahead of his chest, and he banks
 *  with speed. In the run his elbows bend and his shoulders swing less. `?heromove=0` turns all of it off. */
export const ZIP_HERO_MOVE = {
  lean: .06, back: .42, fwd: .12, k: 72, c: 11, weight: 4,   // lean per (m/s lost, squared), its limits back and forward (rad), the spring; how fast his weight catches up with his speed (1/s)
  drop: .11, shift: .08, arms: .7,                  // at full lean back: hips down and back (m), arms forward (rad)
  land: .05, wait: .06, step: .11, lift: .05, home: .3,   // the stop: the front foot lands in this time (s) and stays; after a wait the back foot steps under him (s, s, m high); the front foot steps home when the brake has eased to this
  grab: 30, slip: 6, fade: 6,                       // how fast a held foot goes flat, how fast the hold lets go, how fast the run's pose fades to the stand in a stop (1/s)
  lead: .11, leadMax: .45, bank: .02, bankMax: .14, // head yaw per rad/s of turn, its limit; roll per (rad/s x m/s), its limit
  elbow: .7, swing: .35, armFwd: .2,                // in the run: elbows bent this much more (rad), the shoulders' swing cut by this share, the upper arms carried this far forward (rad)
  pivot: .045,                                      // his body follows a turn of his heading with this time constant (s): a reversal takes about .12 s to show
};
/** (trial) the look's numbers can be tried from the address: heroeyes=, heroseams=, herofill=, herorim=, herotint=rrggbb */
function lookFromAddress() {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null, L = { ...ZIP_HERO_LOOK };
  for (const k of ['eyes', 'seams', 'fill', 'rim'] as const) { const v = q?.get('hero' + k); if (v != null && isFinite(+v)) L[k] = +v; }
  const t = q?.get('herotint'); if (t && /^[0-9a-f]{6}$/i.test(t)) L.tint = '#' + t;
  return L;
}
/** his ears' follow-through (springs at each ear's root and bend): stiffness, damping, and how far a run, a turn and a
 *  stop throw them (radians per m/s, per rad/s, per m/s2) */
export const ZIP_HERO_EARS = { k: 82, c: 10, run: .06, turn: .04, stop: .05, tipShare: 1.35, max: .55 };   // (ZV1: Astra's numbers from the recording: a clearer braking cue at the roots, the second swing damped, less bend asked of the curled tips; not yet judged in motion)

export async function loadZipHero(base = '/characters/zip-hero'): Promise<ZipRig | null> {
  try {
    const [info, gltf] = await Promise.all([
      fetch(base + '.json').then(r => { if (!r.ok) throw Error(`hero json ${r.status}`); return r.json() as Promise<HeroInfo>; }),
      loaderFor().loadAsync(base + '.glb'),
    ]);
    let src: T.SkinnedMesh | null = null;
    gltf.scene.traverse(o => { if ((o as T.SkinnedMesh).isSkinnedMesh && !src) src = o as T.SkinnedMesh; });
    if (!src) throw Error('no skinned mesh in the hero file');
    return buildZipHero(info, src);
  } catch (e) {
    console.warn('[zip] hero model unavailable; the usual Zip stands in', e);
    return null;
  }
}

function buildZipHero(info: HeroInfo, src: T.SkinnedMesh): ZipRig {
  const root = new T.Group(); root.name = 'Zip';
  Object.assign(ZIP_FORM, { height: info.height, headTop: info.headTop, head: info.head, chest: info.chest });
  // ---------------------------------------------------------------- skeleton (from the file's joints)
  const ORDER = info.order as BoneName[], J = info.joints;
  const bones = {} as Record<BoneName, T.Bone>;
  for (const n of ORDER) { const b = new T.Bone(); b.name = n; bones[n] = b; }
  for (const n of ORDER) {
    const [x, y, z, p] = J[n];
    if (p) { const [px, py, pz] = J[p]; bones[n].position.set(x - px, y - py, z - pz); bones[p as BoneName].add(bones[n]); }
    else { bones[n].position.set(x, y, z); root.add(bones[n]); }
  }
  // (the rig he stands in for has a three-bone scarf; his is a collar: these ride the chest so the type holds)
  for (const n of ['Scarf1', 'Scarf2', 'Scarf3'] as BoneName[]) { const b = new T.Bone(); b.name = n; bones[n] = b; bones.Chest.add(b); }
  root.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(ORDER.map(n => bones[n]));

  // ---------------------------------------------------------------- mesh: the file's weights, on these bones
  const g = src.geometry.clone();
  src.updateWorldMatrix(true, false);
  {
    // the file's joint numbers are its own skin's order: renumber to ORDER by name
    const names = src.skeleton.bones.map(b => b.name), map = names.map(n => Math.max(0, ORDER.indexOf(n as BoneName)));
    const SI = g.getAttribute('skinIndex'), si = new Uint16Array(SI.count * 4);
    for (let i = 0; i < SI.count; i++) { si[i * 4] = map[SI.getX(i)]; si[i * 4 + 1] = map[SI.getY(i)]; si[i * 4 + 2] = map[SI.getZ(i)]; si[i * 4 + 3] = map[SI.getW(i)]; }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4));
  }
  const srcMat = src.material as T.MeshStandardMaterial, L = lookFromAddress();
  // (Lambert from the start. The painted look turns every Standard material into Lambert anyway (painted.ts
  // lambertize), and that copy loses userData: the flag below was dropped, the game's hero fill then added a flat grey
  // glow (.44 of his tint) over his whole body, and his navy visor and thighs came out mid-grey and powdery: ZV1.)
  const mat = new T.MeshLambertMaterial({ map: srcMat.map, normalMap: srcMat.normalMap, color: L.tint });
  if (mat.normalMap) mat.normalScale.setScalar(L.normalScale);
  if (mat.map) { mat.map.anisotropy = 8; mat.map.colorSpace = T.SRGBColorSpace; }
  mat.userData.noHeroFill = true;   // his fill is in his own shader (below), by his painted colour
  const lights = { pulse: { value: 0 }, headY: { value: J.Head[1] } };
  mat.onBeforeCompile = sh => {
    sh.uniforms.uHeroPulse = lights.pulse; sh.uniforms.uHeroHeadY = lights.headY;
    // (his height as drawn, before the bones move him: the eyes are the teal on his head)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHeroY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHeroY = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uHeroPulse; uniform float uHeroHeadY; varying float vHeroY;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          // his lights are painted teal: bright, and much bluer and greener than red
          vec3 c = diffuseColor.rgb; float teal = smoothstep(.12, .34, min(c.g, c.b) - c.r) * smoothstep(.25, .6, max(c.g, c.b));
          float rimK = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
          float glow = mix(${L.seams.toFixed(3)}, ${L.eyes.toFixed(3)}, step(uHeroHeadY, vHeroY));
          totalEmissiveRadiance += c * ${L.fill.toFixed(3)} + c * pow(rimK, 3.) * ${L.rim.toFixed(3)} + c * teal * (glow + uHeroPulse * 1.2);
        }`);
  };
  mat.customProgramCacheKey = () => 'vl-zip-hero-' + [L.eyes, L.seams, L.fill, L.rim].join('-');
  const mesh = new T.SkinnedMesh(g, mat); mesh.name = 'ZipHero'; mesh.castShadow = true; mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  root.add(mesh); mesh.bind(skeleton, new T.Matrix4());

  // ---------------------------------------------------------------- clips
  const mixer = new T.AnimationMixer(root), actions: Record<string, T.AnimationAction> = {};
  const hip = J.Hips[1], k = hip / CLIP_HIP;
  /** the library's clips were baked for another body: the hips' place is rescaled to his (as the townspeople's is) */
  const adapt = (c: T.AnimationClip) => {
    const cl = c.clone();
    cl.tracks = cl.tracks.filter(t => bones[t.name.split('.')[0] as BoneName]);
    for (const t of cl.tracks) if (t.name === 'Hips.position') { const v = t.values; for (let i = 0; i < v.length; i += 3) { v[i] *= k; v[i + 1] = hip + (v[i + 1] - CLIP_HIP) * k; v[i + 2] *= k; } }
    return cl;
  };
  const ONCE = ['Wave', 'Cheer', 'Interact'];
  const install = (list: T.AnimationClip[]) => {
    for (const c of list) {
      const old = actions[c.name]; if (old) { old.stop(); mixer.uncacheAction(old.getClip()); }
      const a = mixer.clipAction(c); actions[c.name] = a;
      if (ONCE.includes(c.name)) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = false; }
      else { a.play(); a.setEffectiveWeight(c.name === 'Idle' ? 1 : 0); }
    }
  };
  // (procedural clips first: their hips' track is made at these bones' own hip height)
  install(proceduralClips(bones));

  // ---------------------------------------------------------------- runtime
  const E = ZIP_HERO_EARS, M = ZIP_HERO_MOVE, moveOn = new URLSearchParams(location.search).get('heromove') !== '0';
  let smooth = 0, lastSpeed = 0, lastYaw = 0, t = 0, gesture: T.AnimationAction | null = null, lookTarget: T.Vector3 | null = null, pulseK = 0, flickAt = 4, flick = 0, flickSide = 0;
  const headLook = new T.Euler(), q = new T.Quaternion(), e = new T.Euler(), tmp = new T.Vector3();
  const ear = [0, 1].map(() => ({ a: 0, v: 0, s: 0, sv: 0 }));   // each ear: back-forward swing, and its sideways swing
  const base = poseBase(ORDER.map(n => bones[n]));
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
  const play = (name: string) => { const a = actions[name]; if (!a) return; a.reset(); a.fadeIn(.18); a.play(); gesture = a; };

  function update(dt: number, speed: number, reduced: boolean) {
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
    // idle -> walk (to 1.6 m/s) -> jog (3.15 m/s), as the rig he stands in for; in a stop the pose he ran in fades straight to the stand
    const jog = (v: number) => T.MathUtils.clamp((v - 1.6) / 1.4, 0, 1);
    const wJog = Math.max(jog(s), jog(stopS) * stopK), wWalk = Math.min(T.MathUtils.clamp(s / 1.6, 0, 1) * (1 - jog(s)), 1 - wJog) * (1 - stopK), wIdle = 1 - Math.max(wWalk, wJog);
    if (gesture && !gesture.isRunning()) gesture = null;
    actions.Idle?.setEffectiveWeight(wIdle * (gesture ? .3 : 1)); actions.Walk?.setEffectiveWeight(wWalk); actions.Jog?.setEffectiveWeight(wJog);
    // feet keep their place on the ground: the clips' pace follows his speed (his legs are k of the clips')
    // (while his feet are held in a stop the stride no longer cycles under him: it ran on for a fifth of a cycle in 45 ms)
    if (actions.Walk) actions.Walk.timeScale = Math.max(.6, s / (1.2 * k)) * (stop || held ? .2 : 1);
    if (actions.Jog) actions.Jog.timeScale = Math.max(.7, s / (2.9 * k)) * (stop || held ? .2 : 1);
    mixer.update(reduced ? 0 : dt); base.keep();
    const yawNow = root.rotation.y, dYaw = Math.atan2(Math.sin(yawNow - lastYaw), Math.cos(yawNow - lastYaw)), turn = T.MathUtils.clamp(dYaw / Math.max(dt, 1e-3), -6, 6); lastYaw = yawNow;
    // the game turns his heading in a frame or two: his body follows it a little late (ZIP_HERO_MOVE.pivot)
    yawOff = Math.atan2(Math.sin(yawOff - dYaw), Math.cos(yawOff - dYaw)) * Math.exp(-dt / M.pivot);
    if (moveOn && !reduced && Math.abs(yawOff) > 1e-4) { bones.Hips.quaternion.premultiply(q.setFromAxisAngle(UP, yawOff)); bones.Hips.position.applyAxisAngle(UP, yawOff); }
    const accel = T.MathUtils.clamp((speed - lastSpeed) / Math.max(dt, 1e-3), -30, 30); lastSpeed = speed;

    // his weight (ZIP_HERO_MOVE): the trunk sprung against his acceleration, the feet kept planted, the head into the turn
    let lead = 0;
    if (moveOn && !reduced) {
      const lost = weight - speed, want = T.MathUtils.clamp(lost * Math.abs(lost) * M.lean, -M.fwd, M.back);
      const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
      for (let j = 0; j < n; j++) { leanV += ((want - lean) * M.k - leanV * M.c) * h; lean += leanV * h; }
      turnS += (turn - turnS) * Math.min(1, dt * 9);
      lead = T.MathUtils.clamp(turnS * M.lead, -M.leadMax, M.leadMax);
      const bank = T.MathUtils.clamp(turnS * s * M.bank, -M.bankMax, M.bankMax), brake = T.MathUtils.clamp(lean / M.back, 0, 1);
      // the run's arms
      if (wJog > .01) for (const S of ['L', 'R'] as const) {
        bones[`UpperArm${S}`].quaternion.slerp(still, M.swing * wJog).multiply(q.setFromEuler(e.set(M.armFwd * wJog, 0, 0)));
        bones[`LowerArm${S}`].quaternion.multiply(q.setFromEuler(e.set(M.elbow * wJog, 0, 0)));
      }
      // the feet (in his own frame). The frame he stops, the stride he was in is kept: the front foot lands where it
      // was and stays, the back foot steps under him as a beat of its own; when the brake has eased the front foot steps
      // home. Until 19 Dec both feet were caught a moment later, after the stride had already run on to a stand.
      const feet = stop || held || holdK > .002 || brake > .002;
      if (feet) for (const L of legs) { L.foot.getWorldPosition(L.at); L.foot.getWorldQuaternion(L.turn); }
      else if (wIdle > .99 && smooth < .05 && Math.abs(yawOff) < .01) for (const L of legs) root.worldToLocal(L.foot.getWorldPosition(L.home));   // (where the idle stands him)
      if (stop) {
        held = true; holdK = 1; peaked = homing = false;
        for (const L of legs) { L.from.copy(L.prev); L.u = 0; }   // (where his feet were a frame ago: he has not moved since)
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
      bones.Spine.quaternion.multiply(q.setFromEuler(e.set(lean * .55, 0, bank)));
      bones.Chest.quaternion.multiply(q.setFromEuler(e.set(lean * .45, lead * .25, 0)));
      if (brake > .002) for (const S of ['L', 'R'] as const) {
        bones[`UpperArm${S}`].quaternion.multiply(q.setFromEuler(e.set(brake * M.arms, 0, (S === 'L' ? -1 : 1) * brake * M.arms * .5)));
        bones[`LowerArm${S}`].quaternion.multiply(q.setFromEuler(e.set(brake * M.arms * .8, 0, 0)));
      }
      if (feet) for (const L of legs) plant(L);
    }

    // the head: a look at someone, and the visor kept near level when a clip leans him
    if (lookTarget && !reduced) {
      root.updateMatrixWorld(true); bones.Neck.getWorldPosition(tmp);
      const local = root.worldToLocal(lookTarget.clone()).sub(root.worldToLocal(tmp.clone()));
      const yaw = T.MathUtils.clamp(Math.atan2(-local.x, -local.z), -1, 1), pitch = T.MathUtils.clamp(Math.atan2(local.y, Math.hypot(local.x, local.z)), -.35, .45);
      headLook.x += (pitch * .8 - headLook.x) * Math.min(1, dt * 5); headLook.y += (yaw - headLook.y) * Math.min(1, dt * 5);
    } else { headLook.x *= 1 - Math.min(1, dt * 3); headLook.y *= 1 - Math.min(1, dt * 3); }
    root.updateMatrixWorld(true);
    const hf = tmp.set(0, 0, -1).applyQuaternion(bones.Head.getWorldQuaternion(q)), pitchFix = -Math.asin(T.MathUtils.clamp(hf.y, -1, 1)) * .6;
    bones.Head.quaternion.multiply(q.setFromEuler(e.set(headLook.x + pitchFix, headLook.y * .7 + lead * .7, 0)));
    bones.Neck.quaternion.multiply(q.setFromEuler(e.set(0, headLook.y * .3 + lead * .3, 0)));
    bones.Chest.position.y = chestY + Math.sin(t * 1.7) * .003 * (1 - Math.min(1, s));

    // the ears: sprung. Running lays them back, a hard stop throws them forward and they catch up late, a turn swings
    // them to the outside; now and then one flicks. The tip half bends further than the root.
    if (t > flickAt) { flick = 1; flickSide = Math.random() < .5 ? 0 : 1; flickAt = t + 3 + Math.random() * 6; }
    flick = Math.max(0, flick - dt * 7);
    const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
    for (let i = 0; i < 2; i++) {
      const st = ear[i], want = s * E.run + accel * E.stop * .1 - (i === flickSide ? flick * .5 : 0), wantS = -turn * E.turn;   // (a left turn is +yaw and +z tips an ear to his left: the minus sends it outside, as the note above says; it went inside until 19 Dec)
      for (let j = 0; j < n; j++) {
        st.v += ((want - st.a) * E.k - st.v * E.c) * h; st.a = T.MathUtils.clamp(st.a + st.v * h, -E.max, E.max);
        st.sv += ((wantS - st.s) * E.k - st.sv * E.c) * h; st.s = T.MathUtils.clamp(st.s + st.sv * h, -E.max, E.max);
      }
      if (reduced) continue;
      const S = i ? 'R' : 'L';
      // (+x turns a standing ear's tip toward his back)
      bones[`Ear${S}` as BoneName].quaternion.multiply(q.setFromEuler(e.set(st.a, 0, st.s)));
      bones[`Ear${S}2` as BoneName]?.quaternion.multiply(q.setFromEuler(e.set(st.a * E.tipShare, 0, st.s * E.tipShare)));
    }
    pulseK = Math.max(0, pulseK - dt * 2); lights.pulse.value = pulseK;
  }

  const forms = { chest: 0, cage: 0, wings: 0, signal: 0 };
  return {
    root, skeleton, bones, mixer, actions, update,
    wave: () => play('Wave'), cheer: () => play('Cheer'),
    lookAt: (w: T.Vector3 | null) => { lookTarget = w ? w.clone() : null; },
    /** (trial) his eyes are painted on: no feelings shown yet */
    feel: () => { },
    /** (trial) no shape-shifting yet */
    shift: () => { },
    pulse: (kk = 1) => { pulseK = Math.max(pulseK, kk); },
    signalNote: () => { pulseK = Math.max(pulseK, .6); },
    get forms() { return forms as ZipRig['forms']; },
    /** (trial) no charms on him yet */
    charms: () => { },
    view: () => { },
    useClips(list) { install(list.map(adapt)); },
  };
}
