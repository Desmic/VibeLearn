import * as T from 'three';
import { loaderFor } from '../kit/kit';
import { proceduralClips } from '../zip-rig';
import { poseBase } from '../kit/pose-hold';
import { createFace, faceCue, addFeelings, type Face } from '../kit/face-rig';
import { createActing, applyPose, type Acting, type Performance, type Turn } from '../kit/acting';
import type { Townsperson } from '../townsfolk-rig';
import type { PersonRig, V3 } from './person-rig';
import { MIRA_RIG } from './rigs/mira';
import { ELDER_RIG } from './rigs/elder';
import { PEOPLE_LOOK, PEOPLE_FACE, PEOPLE_MOTIONS, PEOPLE_CLOTH, type Motion } from './people-acting';

// The town's people as real people (task PM1): generated models made game-ready in Blender
// (authoring/characters/people/build_person.py -> public/characters/<who>.glb, rig in ./rigs/<who>.ts), each built
// into the Townsperson shape (townsfolk-rig.ts), so the court's acting, the run's cues and the shared clips drive them as
// they drove the body-kit figures. Their own: a face that acts (eyes that look and blink, brows, a mouth that smiles,
// opens and presses; rest is neutral), hands with a finger curl, cloth that sways, and a few motions by name
// (people-acting.ts). When the colour leaves them (soul's drain) the face empties: the smile goes, the eyes stop
// following, and the body settles into the emptied stand.
//
// The skeleton is built at once from the rig (bones with no turn at rest, the arms hanging: the clips' rest); the model
// is skinned onto it when its file has loaded. Frame: the townsfolk's (the person faces -z at rest, their left is -x).

export type Who = 'mira' | 'elder';
/** the real people are on unless the address says `people=kit` (the body kit's figures, for an A/B) */
export const realPeopleOn = () => new URLSearchParams(location.search).get('people') !== 'kit';
const RIGS: Record<Who, PersonRig> = { mira: MIRA_RIG, elder: ELDER_RIG };
const ZIP_HIP = .74;

export interface RealPerson extends Townsperson {
  who: Who;
  /** a motion by name (people-acting.ts), laid over the clips; null: none (their own idle) */
  motion(name: Motion | null): void;
  /** which motion is on, and how far in (s) */
  readonly playing: { name: Motion | null; t: number };
  /** the fingers' curl of each hand (0 open … 1 closed), eased; null: the motion's or the rest's */
  curl(l: number | null, r: number | null): void;
  /** where the eyes are (world), for a lens that wants the face */
  eyesAt(out: T.Vector3): T.Vector3;
  /** true once the model has loaded and is skinned */
  readonly ready: boolean;
}

/** the file's frame to the townsfolk's: turned half round about y */
const toBody = (v: V3, out = new T.Vector3()) => out.set(-v[0], v[1], -v[2]);

/** three's Material.clone drops onBeforeCompile and the cache key; the court's near-lens fade clones materials */
function keepOnClone(m: T.Material) {
  const clone = m.clone.bind(m);
  m.clone = () => { const c = clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; keepOnClone(c); return c; };
}

/** a painted Lambert like the town's people: a soft self-light and rim, and the colour leaving under the Warden */
function painted(o: { map?: T.Texture | null; normalMap?: T.Texture | null; key: string; drain: { value: number }; fill: number; rim: number; roughEyes?: boolean }) {
  const m = new T.MeshLambertMaterial({ map: o.map ?? null, normalMap: o.normalMap ?? null });
  if (m.map) { m.map.anisotropy = 8; m.map.colorSpace = T.SRGBColorSpace; }
  if (m.normalMap) m.normalScale.setScalar(PEOPLE_LOOK.normalScale);
  m.onBeforeCompile = sh => {
    sh.uniforms.uDrain = o.drain;
    sh.fragmentShader = 'uniform float uDrain;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float vlL = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(vlL) * vec3(.97, .98, 1.03), uDrain); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float rimK = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
          totalEmissiveRadiance += diffuseColor.rgb * ${o.fill.toFixed(3)} + (diffuseColor.rgb * .5 + vec3(.5, .47, .42)) * pow(rimK, 3.) * ${o.rim.toFixed(3)}; }`);
  };
  m.customProgramCacheKey = () => 'vl-person-' + o.key;
  keepOnClone(m);
  return m;
}

const files = new Map<Who, Promise<T.Object3D>>();
function loadFile(who: Who) {
  let p = files.get(who);
  if (!p) { p = loaderFor().loadAsync(`/characters/${who}.glb`).then(g => g.scene); files.set(who, p); }
  return p;
}
/** start loading the files early (the people are built before they arrive and appear when they do) */
export function preloadPeople(list: Who[] = ['mira', 'elder']) { for (const w of list) loadFile(w).catch(() => {}); }

/** a real person: `library` the shared clips (Idle, Talk, Stroll); `seed` their own rhythm */
export function buildRealPerson(who: Who, library: T.AnimationClip[], seed = 1): RealPerson {
  const rig = RIGS[who], L = PEOPLE_LOOK, F = PEOPLE_FACE;
  let s = Math.floor(seed * 7919) % 2147483646 + 1; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const root = new T.Group(); root.name = 'Townsperson'; root.userData.fade = { halfW: .38, y0: 0, y1: rig.height + .1, dither: true };
  const body = new T.Group(); root.add(body);
  // ── the skeleton, from the rig: no turn at rest ──
  const bones: Record<string, T.Bone> = {}, at: Record<string, T.Vector3> = {};
  const names = Object.keys(rig.bones);
  for (const n of names) { const b = new T.Bone(); b.name = n; bones[n] = b; at[n] = toBody(rig.bones[n]); }
  for (const n of names) {
    const p = rig.parents[n];
    if (p) { bones[n].position.subVectors(at[n], at[p]); bones[p].add(bones[n]); } else { bones[n].position.copy(at[n]); body.add(bones[n]); }
  }
  const head = bones.Head;
  const headTop = new T.Object3D(); headTop.position.set(0, rig.headTop[1] - at.Head.y + .08, 0); head.add(headTop);
  const eyeL = bones.EyeL, eyeR = bones.EyeR, lidL = bones.LidL, lidR = bones.LidR;
  const lidClose = T.MathUtils.degToRad(rig.lidClose) * F.lidOver;
  const curlAx = { L: toBody(rig.curl.L).normalize(), R: toBody(rig.curl.R).normalize() };

  // ── the colour leaving (shared by every material of this person) ──
  const drain = { value: 0 };
  let ready = false;
  const morph: { dict: Record<string, number>; inf: number[] }[] = [];
  loadFile(who).then(scene => {
    scene.updateMatrixWorld(true);
    const src: T.SkinnedMesh[] = []; scene.traverse(o => { if ((o as T.SkinnedMesh).isSkinnedMesh) src.push(o as T.SkinnedMesh); });
    if (!src.length) throw Error(`no skinned mesh in ${who}.glb`);
    const order = src[0].skeleton.bones.map(b => b.name).filter(n => bones[n]);
    const inv = order.map(n => new T.Matrix4().makeTranslation(-at[n].x, -at[n].y, -at[n].z));
    const skeleton = new T.Skeleton(order.map(n => bones[n]), inv);
    for (const sm of src) {
      const fileOrder = sm.skeleton.bones.map(b => b.name);
      const g = sm.geometry.clone(), mw = new T.Matrix4().makeRotationY(Math.PI).multiply(sm.matrixWorld); g.applyMatrix4(mw);
      // applyMatrix4 leaves the shapes alone: their offsets (relative) turn with the linear part, their normals likewise
      const lin = new T.Matrix3().setFromMatrix4(mw), nrm = new T.Matrix3().getNormalMatrix(mw);
      for (const a of (g.morphAttributes.position ?? []) as T.BufferAttribute[]) a.applyMatrix3(lin);
      for (const a of (g.morphAttributes.normal ?? []) as T.BufferAttribute[]) a.applyNormalMatrix(nrm);
      // the file's joint order may differ per piece: map its joints onto ours
      const si = g.getAttribute('skinIndex');
      for (let i = 0; i < si.count; i++) for (let c = 0; c < 4; c++) si.setComponent(i, c, Math.max(0, order.indexOf(fileOrder[si.getComponent(i, c)])));
      const src0 = sm.material as T.MeshStandardMaterial, eyes = /Eyes$/.test(src0.name);
      const mat = eyes ? painted({ map: src0.map, key: who + '-eyes', drain, fill: L.eyeFill, rim: 0 })
        : painted({ map: src0.map, normalMap: src0.normalMap, key: who, drain, fill: L.fill, rim: L.rim });
      const m = new T.SkinnedMesh(g, mat); m.name = who + (eyes ? '-eyes' : '');
      m.castShadow = !eyes; m.receiveShadow = false;
      m.frustumCulled = true; m.boundingSphere = new T.Sphere(new T.Vector3(0, rig.height * .55, 0), rig.height * .8);
      if (sm.morphTargetDictionary && sm.morphTargetInfluences) {
        m.morphTargetDictionary = { ...sm.morphTargetDictionary }; m.morphTargetInfluences = sm.morphTargetInfluences.map(() => 0);
        morph.push({ dict: m.morphTargetDictionary, inf: m.morphTargetInfluences });
      }
      body.add(m); m.bind(skeleton, new T.Matrix4()); if (!eyes) seenBy(m);
    }
    ready = true;
  }).catch(e => console.warn(`[people] ${who} unavailable`, e));

  // ── the face: kit/face-rig.ts's own logic (blinks, glances, the mouth with the voice, feelings) drives a proxy; its
  // numbers are laid on the lids, the eyes and the shapes each frame ──
  addFeelings(F.feelings);
  const FT = ['blink', 'open', 'smile', 'browUp', 'browSad', 'eyeX', 'eyeY'];
  const proxy = { morphTargetDictionary: Object.fromEntries(FT.map((t, i) => [t, i])), morphTargetInfluences: FT.map(() => 0) } as unknown as T.Mesh;
  const face = createFace(proxy, rnd()) as Face; face.rest(F.rest);
  const fv = proxy.morphTargetInfluences!;
  const setShape = (n: string, v: number) => { for (const m of morph) { const i = m.dict[n]; if (i !== undefined) m.inf[i] = v; } };

  // ── clips ──
  const mixer = new T.AnimationMixer(body), k = rig.hips / ZIP_HIP;
  const adapt = (c: T.AnimationClip) => {
    const cl = c.clone(); cl.tracks = cl.tracks.filter(t => bones[t.name.split('.')[0]]);
    for (const t of cl.tracks) if (t.name === 'Hips.position') { const v = t.values; for (let i = 0; i < v.length; i += 3) { v[i] *= k; v[i + 1] = rig.hips + (v[i + 1] - ZIP_HIP) * k; v[i + 2] *= k; } }
    return cl;
  };
  const clips = [...library.filter(c => ['Idle', 'Talk', 'Stroll'].includes(c.name)).map(adapt), ...proceduralClips(bones).filter(c => c.name === 'Wave')];
  const actions: Record<string, T.AnimationAction> = {};
  for (const c of clips) { const a = mixer.clipAction(c); actions[c.name] = a; if (c.name === 'Wave') a.setLoop(T.LoopOnce, 1); else { a.play(); a.setEffectiveWeight(0); a.time = rnd() * c.duration; } }
  let base: 'Idle' | 'Talk' | 'Stroll' = 'Idle'; const weights: Record<string, number> = { Idle: 1, Talk: 0, Stroll: 0 };
  let waving: T.AnimationAction | null = null;
  const order = names.map(n => bones[n]), look0 = poseBase(order), hipsAt = bones.Hips.position.clone();

  // ── motions ──
  const acts = new Map<Motion, Acting>();
  let motionName: Motion | null = null, motionK = 0, motionT = 0, lastMotion: Motion | null = null;
  const actOf = (n: Motion) => { let a = acts.get(n); if (!a) { a = createActing(PEOPLE_MOTIONS[n] as Performance, rnd()); acts.set(n, a); } return a; };

  // ── state ──
  let looking = false, felt: string | null = null, emptyK = 0, curlWant: [number | null, number | null] = [null, null];
  const curlNow = [F.curlRest, F.curlRest];
  const look = new T.Vector3(), lp = new T.Vector3(), np = new T.Vector3(), tmp = new T.Vector3();
  const hl = new T.Euler(), q = new T.Quaternion(), e = new T.Euler(), ax = new T.Vector3();
  const chestY = bones.Chest.position.y, breathRate = 1.3 + rnd() * .4; let breath = rnd() * 6, idleT = 2 + rnd() * 5, idleY = 0, idleP = 0, eyeX = 0, eyeY = 0;
  const soulWant = new T.Vector2(), soulNow = new T.Vector2();
  const sway = PEOPLE_CLOTH, clothA = rig.cloth.map(() => 0), clothV = rig.cloth.map(() => 0); let lastYaw = 0, swayT = rnd() * 20;
  let offer = 0; const present = new T.Quaternion().setFromEuler(new T.Euler(.98, 0, .12)), unfold = new T.Quaternion().setFromEuler(new T.Euler(1.21, 0, 0));
  let seenAt = performance.now(), camDist = 0, owed = 0;
  // drawn this moment (the body's onBeforeRender, once loaded): a person off screen or far off is moved at 10 Hz
  const seenBy = (m: T.Object3D) => { m.onBeforeRender = (_r, _s, cam) => { seenAt = performance.now(); camDist = cam.position.distanceTo(root.getWorldPosition(seenP)); }; };
  const seenP = new T.Vector3();

  const me: RealPerson = {
    who, root, head, headTop, face, speaker: null, saying: null, bones, act: null, headScale: 1,
    get ready() { return ready; },
    get playing() { return { name: motionName, t: motionT }; },
    soul(w, d) { soulWant.set(w, d); },
    feel(n) { felt = n; },
    setBase(n) { base = n; },
    wave() { const a = actions.Wave; if (!a) return; a.reset(); a.fadeIn(.2); a.play(); waving = a; },
    lookAt(p) { looking = !!p; if (p) look.copy(p); },
    motion(n) { if (n === motionName) return; motionName = n; if (n) { lastMotion = n; actOf(n).restart(); motionT = 0; } },
    curl(l, r) { curlWant = [l, r]; },
    eyesAt(out) { return head.localToWorld(out.set(0, rig.eyes.L[1] - at.Head.y, -rig.eyes.L[2] - at.Head.z)); },
    update(dt, moving, reduced, still = 0) {
      owed += dt;
      if ((performance.now() - seenAt > 250 || camDist > 18) && owed < .1) return;
      dt = Math.min(owed, .1); owed = 0;
      soulNow.x += (soulWant.x - soulNow.x) * Math.min(1, dt * 2.2); soulNow.y += (soulWant.y - soulNow.y) * Math.min(1, dt * 1.2);
      drain.value = soulNow.y;
      // emptied: the colour gone and the voice with it (the court's 'gone', the Warden's drain)
      emptyK = T.MathUtils.damp(emptyK, Math.max(soulNow.y, soulNow.x * .8) > F.emptyAt ? 1 : 0, 1.6, dt);
      for (const kk of ['Idle', 'Talk', 'Stroll']) {
        const target = (kk === base ? 1 : 0) * (waving && waving.isRunning() ? .35 : 1);
        weights[kk] += (target - weights[kk]) * Math.min(1, dt * 5); actions[kk]?.setEffectiveWeight(weights[kk]);
      }
      if (actions.Stroll) actions.Stroll.timeScale = T.MathUtils.clamp(moving / .9, .4, 1.3);
      if (waving && !waving.isRunning()) waving = null;
      look0.restore(); bones.Hips.position.copy(hipsAt);
      mixer.update(reduced ? 0 : dt * (1 - still) * (1 - emptyK * .7)); look0.keep(); hipsAt.copy(bones.Hips.position);
      if (me.headScale !== 1 || head.scale.x !== 1) head.scale.setScalar(me.headScale);
      // the motion (eased in and out), then the scene's own acting over it
      motionK = T.MathUtils.damp(motionK, motionName ? 1 : 0, motionName ? 3.2 : 2.2, dt);
      let curlM: [number, number] | null = null;
      const mn = motionName ?? lastMotion;
      if (mn && motionK > .002) {
        const f = actOf(mn).tick(motionName && !reduced ? dt : 0); motionT = f.t;
        applyPose(bones, f.pose, motionK, f.hips);
        const cl = f.pose.Curl as Turn | undefined; if (cl) curlM = [cl[0], cl[1]];
      }
      if (emptyK > .002) applyPose(bones, PEOPLE_MOTIONS.emptied.keys[0].pose!, emptyK * (1 - motionK * .5));
      if (me.act) me.act(bones, dt);
      offer = T.MathUtils.damp(offer, root.userData.offering || root.userData.answering ? 1 : 0, 7, dt);
      if (offer > .001 && !motionName) { bones.UpperArmR.quaternion.slerp(present, offer); bones.LowerArmR.quaternion.slerp(unfold, offer); }
      // the head's look (it follows less once emptied)
      const follow = 1 - emptyK;
      if (looking && !reduced && follow > .05) {
        root.updateMatrixWorld(true); bones.Neck.getWorldPosition(tmp);
        root.worldToLocal(lp.copy(look)); root.worldToLocal(np.copy(tmp));
        const d = lp.sub(np); eyeX = T.MathUtils.clamp(Math.atan2(-d.x, -d.z), -1.6, 1.6); eyeY = T.MathUtils.clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.7, .6);
        const yaw = T.MathUtils.clamp(eyeX, -1.1, 1.1) * follow, pitch = T.MathUtils.clamp(eyeY, -.4, .3) * follow;
        hl.x += (pitch - hl.x) * Math.min(1, dt * 3.2); hl.y += (yaw - hl.y) * Math.min(1, dt * 3.2);
      } else {
        idleT -= dt * (1 - still) * follow; if (idleT <= 0) { const away = rnd() < .5; idleY = away ? (rnd() * 2 - 1) * .6 : 0; idleP = away ? (rnd() * 2 - 1) * .12 + .03 : 0; idleT = away ? 1.4 + rnd() * 2.2 : 3 + rnd() * 6; }
        const kk = Math.min(1, dt * (reduced ? 0 : 2)); hl.x += (idleP * follow - hl.x) * kk; hl.y += (idleY * follow - hl.y) * kk;
        if (follow > .5 && (idleY || idleP)) face.glance(-idleY * .6, idleP * 1.5);
      }
      head.quaternion.multiply(q.setFromEuler(e.set(hl.x, hl.y * .65, 0)));
      bones.Neck.quaternion.multiply(q.setFromEuler(e.set(0, hl.y * .35, 0)));
      breath += dt * breathRate * (1 - emptyK * .4); bones.Chest.position.y = chestY + Math.sin(breath) * .004;
      bones.Chest.quaternion.multiply(q.setFromEuler(e.set(Math.sin(breath) * .012, 0, 0)));
      // fingers
      for (let i = 0; i < 2; i++) {
        const want = curlWant[i] ?? (curlM ? curlM[i] : null) ?? (F.curlRest + emptyK * F.curlEmpty);
        curlNow[i] += (want - curlNow[i]) * Math.min(1, dt * 4);
        const X = i ? 'R' : 'L', a = curlAx[X as 'L' | 'R'];
        bones['Fingers' + X]?.quaternion.multiply(q.setFromAxisAngle(a, curlNow[i] * F.curlMax[0]));
        bones['FingerTips' + X]?.quaternion.multiply(q.setFromAxisAngle(a, curlNow[i] * F.curlMax[1]));
      }
      // the cloth: a lag behind the walk and the turn, and a breath of wind
      swayT += dt; const yaw = root.rotation.y, turn = Math.atan2(Math.sin(yaw - lastYaw), Math.cos(yaw - lastYaw)) / Math.max(dt, 1e-3); lastYaw = yaw;
      rig.cloth.forEach((n, i) => {
        const c = sway[n] ?? sway.default, want = -moving * c.walk + Math.sin(swayT * c.rate + i * 1.7) * c.wind - Math.abs(turn) * c.turn;
        clothV[i] += ((want - clothA[i]) * c.stiff - clothV[i] * c.damp) * dt; clothA[i] += clothV[i] * dt;
        bones[n]?.quaternion.multiply(q.setFromAxisAngle(ax.set(1, 0, 0), clothA[i]));
      });
      // the face: what they feel (or empty), the voice, then onto lids, eyes and shapes
      const cue = faceCue(me.saying ?? me.speaker);
      face.talk(emptyK > .5 ? 0 : cue?.talk ?? 0);
      face.feel(emptyK > .5 ? 'emptied' : (motionName && motionK > .5 && actOf(motionName).tick(0).feel) || cue?.feel || felt);
      if (looking && follow > .5) face.glance(-(eyeX - hl.y) / .45, (eyeY - hl.x) / .3 + .1);
      else if (emptyK > .5) face.glance(0, -.35);
      if (cue && cue.talk > .05 && !reduced) head.quaternion.multiply(q.setFromEuler(e.set(cue.talk * .05 * Math.sin(breath * 4.2), 0, 0)));
      face.tick(dt);
      const [blink, open, smile, browUp, browSad, gx, gy] = fv;
      const lid = T.MathUtils.clamp(blink + emptyK * F.heavy, -.3, 1);
      const yawE = -gx * F.eyeYaw * (1 - emptyK * .8), pitchE = gy * F.eyePitch;
      for (const eb of [eyeL, eyeR]) eb.quaternion.setFromEuler(e.set(pitchE, yawE, 0, 'YXZ'));
      for (const lb of [lidL, lidR]) lb.quaternion.setFromEuler(e.set(-Math.max(0, lid) * lidClose + Math.min(0, pitchE) * F.lidFollow, yawE * .3, 0, 'YXZ'));
      const sm = smile + F.neutral;
      setShape('smile', sm > 0 ? sm : sm * F.down); setShape('press', Math.max(0, -sm) * F.press);
      setShape('open', open * F.openMax); setShape('browUp', browUp); setShape('browSad', browSad);
    },
  };
  root.userData.person = me;
  return me;
}
