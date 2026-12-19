import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from './vendor/rng';
import { proceduralClips } from './zip-rig';
import { assembleLook, townsfolkLook, type BodyKit, type Look } from './kit/body-kit';
import { buildExtras, flyingKite } from './kit/body-extras';
import { poseBase } from './kit/pose-hold';
import { addFaceMorphs, createFace, faceCue, type Face } from './kit/face-rig';

// Townsfolk on the same humanoid skeleton (bone names) as Zip, so one library
// of baked clips animates every inhabitant. Long coats are skinned to the hips
// with the hem following the legs, so walking reads under the robe.

type Bn = 'Hips' | 'Spine' | 'Chest' | 'Neck' | 'Head' | 'UpperArmL' | 'LowerArmL' | 'HandL' | 'UpperArmR' | 'LowerArmR' | 'HandR'
  | 'UpperLegL' | 'LowerLegL' | 'FootL' | 'UpperLegR' | 'LowerLegR' | 'FootR';
const J: Record<Bn, [number, number, number, Bn | null]> = {
  Hips: [0, .95, 0, null], Spine: [0, 1.08, 0, 'Hips'], Chest: [0, 1.25, 0, 'Spine'], Neck: [0, 1.45, 0, 'Chest'], Head: [0, 1.53, 0, 'Neck'],
  UpperArmL: [-.2, 1.42, 0, 'Chest'], LowerArmL: [-.25, 1.15, .01, 'UpperArmL'], HandL: [-.27, .9, 0, 'LowerArmL'],
  UpperArmR: [.2, 1.42, 0, 'Chest'], LowerArmR: [.25, 1.15, .01, 'UpperArmR'], HandR: [.27, .9, 0, 'LowerArmR'],
  UpperLegL: [-.1, .9, 0, 'Hips'], LowerLegL: [-.11, .5, .01, 'UpperLegL'], FootL: [-.12, .1, 0, 'LowerLegL'],
  UpperLegR: [.1, .9, 0, 'Hips'], LowerLegR: [.11, .5, .01, 'UpperLegR'], FootR: [.12, .1, 0, 'LowerLegR'],
};
const ORDER = Object.keys(J) as Bn[];
const ZIP_HIP = .74;

const skinTones = ['#8a5a44', '#c99576', '#5e3b2e', '#e0b08c'];
const coats = ['#2d4f7a', '#c8733f', '#6b4f8a', '#e6d7b8', '#3f6d6a', '#9b4a52'];
// One vertex-coloured material for every inhabitant: one draw call per person
// and a single shader program, instead of five materials each.
const cloth = new T.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .95 });
// Faces must read even with the sun behind someone (dialogue shots often face into
// the light): a soft self-light lifts the shadow side, like a fill light on a set.
// A soft rim of light round the edge (people stand out from the painted world like figures in a
// picture book, and a face turned toward the camera keeps its shape against a dark sky).
// (task SC1) each person's own state in the one shared shader: `soulU` is set by each person's mesh just before it is
// drawn (onBeforeRender); every person draws with a material of their own (occluders.ts clones one per fader), so the
// value is sent again for each of them. x: their lines of light (seam, collarbone sign, cords) gone white; y: their
// colour gone (under the Warden: less themselves).
const soulU = { value: new T.Vector2() };
cloth.onBeforeCompile = sh => { sh.uniforms.uSoul = soulU;
  sh.fragmentShader = 'uniform vec2 uSoul;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 #ifdef USE_COLOR
 { float vlLit = step(1.15, max(max(vColor.r, vColor.g), vColor.b)); float vlM = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);
   diffuseColor.rgb = mix(diffuseColor.rgb, vec3(vlM * 1.05), uSoul.x * vlLit);
   float vlL = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(vlL) * vec3(.97, .98, 1.03), uSoul.y * (1. - vlLit)); }
 #endif`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .26;\n { float rimK = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.); totalEmissiveRadiance += (diffuseColor.rgb * .5 + vec3(.5, .47, .42)) * pow(rimK, 3.) * .3; }'); };
cloth.customProgramCacheKey = () => 'vl-people-fill-rim-soul';
const straw = new T.Color('#dcb978'), shoe = new T.Color('#22324a');
/** (task GC1) how the game dresses a seeded inhabitant when no look is given (null: the seeded look as before) */
let dress: ((seed: number) => Look | null) | null = null;
export function setTownsfolkDress(fn: ((seed: number) => Look | null) | null) { dress = fn; }

export interface Townsperson {
  root: T.Group; head: T.Bone; headTop: T.Object3D;
  /** the living face (blinks, glances, mouth, feelings); null on the code-built fallback body */
  face: Face | null;
  /** the voice this person speaks with: their mouth moves while it plays (null: silent) */
  speaker: string | null;
  /** a voice they are using just now (a greeting in a shared townsfolk voice), over `speaker` */
  saying: string | null;
  /** what they feel now (kit/face-rig.ts FEELINGS), until told otherwise; null: their resting face */
  feel(name: string | null): void;
  /** `still` (0 … 1, task WC1): how far their idle has stopped (1: the body holds where it is, breathing on; no glances) */
  update(dt: number, moving: number, reduced: boolean, still?: number): void;
  setBase(name: 'Idle' | 'Talk' | 'Stroll'): void;
  wave(): void;
  lookAt(p: T.Vector3 | null): void;
  /** (task SC1) the bones, for authored acting laid over the clips */
  bones: Record<string, T.Bone>;
  /** (task SC1) acting laid over the clips each frame, after the clips and before the head's look (kit/acting.ts) */
  act: ((bones: Record<string, T.Bone>, dt: number) => void) | null;
  /** (task SC1) the head's size (1: as built; a little larger reads at a close camera) */
  headScale: number;
  /** (task SC1) their lines of light gone white (0 … 1) and their colour gone (0 … 1), eased */
  soul(white: number, drain: number): void;
}

// Hips translation in library clips is authored for Zip's hip height; rescale per body.
function adapt(clips: T.AnimationClip[], hip: number) {
  const k = hip / ZIP_HIP;
  return clips.map(c => {
    const cl = c.clone();
    for (const t of cl.tracks) if (t.name === 'Hips.position') {
      const v = t.values as Float32Array; for (let i = 0; i < v.length; i += 3) { v[i] *= k; v[i + 1] = hip + (v[i + 1] - ZIP_HIP) * k; v[i + 2] *= k; }
    }
    return cl;
  });
}

/** `kit`: build the body from the Blender body kit (a seeded look, or the one given);
 *  without it, the code-built body below is the fallback. */
export function buildTownsperson(seed: number, library: T.AnimationClip[], kit?: BodyKit | null, given?: Look): Townsperson {
  const r = mulberry32(seed), bodyLook = kit ? (given ?? dress?.(seed) ?? townsfolkLook(seed, kit)) : null, tall0 = .92 + r() * .14, tall = bodyLook?.height ?? tall0;
  const root = new T.Group(); root.name = 'Townsperson'; root.userData.fade = { halfW: .38, y0: 0, y1: 1.9, dither: true };
  const body = new T.Group(); body.scale.set(tall * (bodyLook?.width ?? 1), tall, tall * (bodyLook?.width ?? 1)); root.add(body);
  const bones = {} as Record<Bn, T.Bone>;
  for (const n of ORDER) { const b = new T.Bone(); b.name = n; bones[n] = b; }
  for (const n of ORDER) { const [x, y, z, p] = J[n]; if (p) { const [px, py, pz] = J[p]; bones[n].position.set(x - px, y - py, z - pz); bones[p].add(bones[n]); } else { bones[n].position.set(x, y, z); body.add(bones[n]); } }
  body.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(ORDER.map(n => bones[n]));
  const idx = (n: Bn) => ORDER.indexOf(n);

  const parts: T.BufferGeometry[] = []; let face: Face | null = null;
  const soulNow = new T.Vector2(), soulWant = new T.Vector2();   // (task SC1) this person's white lines and lost colour
  let seenAt = -1e9, camDist = 0; const seenPos = new T.Vector3();   // when this person was last drawn, and how far from that camera
  if (kit && bodyLook) { const g = assembleLook(kit, bodyLook, ORDER); parts.push(g);
    // (task GC1) code-built garments and props, merged into the same geometry (the face's part ranges come first, unchanged)
    if (bodyLook.extras?.length) { const ranges = g.userData.parts; const ex = buildExtras(g, ORDER, bodyLook.extras); if (ex.length) { const m = mergeGeometries([g, ...ex], false); if (m) { m.userData.parts = ranges; parts[0] = m; g.dispose(); } ex.forEach(e => e.dispose()); } } }
  else {
  const coat = new T.Color(coats[Math.floor(r() * coats.length)]);
  const shawl = new T.Color(coats[Math.floor(r() * coats.length)]);
  const face = new T.Color(skinTones[Math.floor(r() * skinTones.length)]);
  const add = (g: T.BufferGeometry, m: T.Color, weigh: (p: T.Vector3) => [Bn, Bn?, number?]) => {
    const flat = g.index ? g.toNonIndexed() : g; if (flat !== g) g.dispose();
    for (const n of Object.keys(flat.attributes)) if (!['position', 'normal'].includes(n)) flat.deleteAttribute(n);
    const P = flat.getAttribute('position'), si = new Uint16Array(P.count * 4), sw = new Float32Array(P.count * 4), v = new T.Vector3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const [a, b, w = 0] = weigh(v); si[i * 4] = idx(a); sw[i * 4] = 1 - w; if (b) { si[i * 4 + 1] = idx(b); sw[i * 4 + 1] = w; } }
    flat.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); flat.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
    const col = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) m.toArray(col, i * 3);
    flat.setAttribute('color', new T.Float32BufferAttribute(col, 3)); parts.push(flat);
  };
  const at = (g: T.BufferGeometry, x: number, y: number, z: number, rx = 0, rz = 0) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(1, 1, 1)));
  // long coat: hem follows the legs
  add(at(new T.CylinderGeometry(.19, .34, 1.02, 14, 6, true), 0, .6, 0), coat, p => {
    if (p.y > .82) return ['Hips'];
    const w = T.MathUtils.clamp((.82 - p.y) / .75, 0, 1) * .75;
    return ['Hips', p.x < 0 ? 'UpperLegL' : 'UpperLegR', w];
  });
  add(at(new T.CylinderGeometry(.2, .27, .46, 14, 2), 0, 1.24, 0), shawl, p => [p.y > 1.2 ? 'Chest' : 'Spine']);
  add(at(new T.SphereGeometry(.12, 14, 10), 0, 1.62, -.01), face, () => ['Head']);
  const hatG = at(new T.ConeGeometry(.42, .15, 18, 1), 0, 1.75, 0); add(hatG, straw, () => ['Head']);
  for (const side of [-1, 1] as const) {
    const S = side < 0 ? 'L' : 'R';
    add(at(new T.CapsuleGeometry(.058, .2, 4, 8), side * .225, 1.29, 0, 0, side * .18), shawl, () => [`UpperArm${S}` as Bn]);
    add(at(new T.CapsuleGeometry(.05, .19, 4, 8), side * .262, 1.03, .005, 0, side * .08), shawl, () => [`LowerArm${S}` as Bn]);
    add(at(new T.SphereGeometry(.05, 10, 8), side * .272, .86, 0), face, () => [`Hand${S}` as Bn]);
    add(at(new T.BoxGeometry(.11, .07, .22), side * .12, .04, -.05), shoe, () => [`Foot${S}` as Bn]);
  }
  }
  {
    const g = parts.length === 1 ? parts[0] : mergeGeometries(parts, false)!; if (!(kit && bodyLook)) g.computeVertexNormals();
    const faced = !!g.userData.parts && addFaceMorphs(g, g.userData.parts);
    const mesh = new T.SkinnedMesh(g, cloth); mesh.castShadow = true; mesh.receiveShadow = true;
    // culled off screen (task P) by a fixed sphere round the body (feet to hat, arms out, a stride): a skinned mesh's own
    // bounds would be recomputed from every bone; 1.3 m round the middle holds any pose the clips make
    mesh.frustumCulled = true; mesh.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.3);
    mesh.onBeforeRender = (_r, _s, cam) => { seenAt = performance.now(); camDist = cam.position.distanceTo(seenPos.setFromMatrixPosition(mesh.matrixWorld)); soulU.value.copy(soulNow); };
    if (faced) mesh.updateMorphTargets();
    body.add(mesh); mesh.bind(skeleton, new T.Matrix4()); parts.forEach(p => { if (p !== g) p.dispose(); });
    face = faced ? createFace(mesh, r()) : null; face?.rest(['warm', 'neutral', 'warm', 'curious'][Math.floor(r() * 4)]);
  }
  const headTop = new T.Object3D(); headTop.position.set(0, .45, 0); bones.Head.add(headTop);
  // (task GC1) a kite flown from the right hand, out where the look says (in the world's axes, from where they stand)
  const kite = bodyLook?.kite ? flyingKite(bodyLook.kite.sail, bodyLook.kite.line) : null, kiteAt = new T.Vector3(), handAt = new T.Vector3(); let kiteT = r() * 9;
  if (kite) root.add(kite.group);

  const mixer = new T.AnimationMixer(body);
  // drawn lately and near: animated every frame; else (off screen, or beyond 15 m) about ten times a second, which
  // nobody can see, and the pose is never more than 0.1 s behind when they come back into view (task P)
  let owed = 0;
  const clips = [...adapt(library.filter(c => ['Idle', 'Talk', 'Stroll', 'Interact'].includes(c.name)), J.Hips[1]), ...proceduralClips(bones).filter(c => c.name === 'Wave')];
  const actions: Record<string, T.AnimationAction> = {};
  for (const c of clips) { const a = mixer.clipAction(c); actions[c.name] = a; if (c.name === 'Wave') { a.setLoop(T.LoopOnce, 1); } else { a.play(); a.setEffectiveWeight(0); a.time = r() * c.duration; } }
  let base: 'Idle' | 'Talk' | 'Stroll' = 'Idle'; const weights: Record<string, number> = { Idle: 1, Talk: 0, Stroll: 0 };
  let looking = false; const look = new T.Vector3(), lp = new T.Vector3(), np = new T.Vector3(); const hl = new T.Euler(); const q = new T.Quaternion(), e = new T.Euler(), tmp = new T.Vector3();
  let waving: T.AnimationAction | null = null;
  // The head look is added on top of the animated pose. Clips without head/neck tracks leave
  // those bones alone, so the look must start from the rest pose each frame or it piles up
  // (3 Oct F15 play-test: heads spun like tops while people stared at the sky).
  // (from the clips' last pose, not rest: kit/pose-hold.ts, the 11 Oct idle flicker)
  // (task SC1: every bone, since acting is laid over any of them; and the hips' place, which acting shifts)
  const look0 = poseBase(ORDER.map(n => bones[n])), hipsAt = bones.Hips.position.clone();
  let offer = 0;
  const present = new T.Quaternion().setFromEuler(new T.Euler(.98, 0, .12));
  const unfold = new T.Quaternion().setFromEuler(new T.Euler(1.21, 0, 0));
  // breathing: the chest rises a few millimetres (each person on their own rhythm)
  const chestY = bones.Chest.position.y, breathRate = 1.45 + r() * .5; let breath = r() * 6, felt: string | null = null, eyeX = 0, eyeY = 0, idleT = 2 + r() * 5, idleY = 0, idleP = 0;
  const me: Townsperson = {
    root, head: bones.Head, headTop, face, speaker: null, saying: null,
    bones: bones as Record<string, T.Bone>, act: null, headScale: 1,
    soul(w, d) { soulWant.set(w, d); },
    feel(n) { felt = n; },
    setBase(n) { base = n; },
    wave() { const a = actions.Wave; if (!a) return; a.reset(); a.fadeIn(.2); a.play(); waving = a; },
    lookAt(p) { looking = !!p; if (p) look.copy(p); },
    update(dt, moving, reduced, still = 0) {
      owed += dt;
      if ((performance.now() - seenAt > 250 || camDist > 15) && owed < .1) return;
      dt = owed; owed = 0;
      for (const k of ['Idle', 'Talk', 'Stroll']) {
        const target = (k === base ? 1 : 0) * (waving && waving.isRunning() ? .35 : 1);
        weights[k] += (target - weights[k]) * Math.min(1, dt * 5);
        actions[k]?.setEffectiveWeight(weights[k]);
      }
      if (actions.Stroll) actions.Stroll.timeScale = T.MathUtils.clamp(moving / .9, .4, 1.3);
      if (waving && !waving.isRunning()) waving = null;
      look0.restore(); bones.Hips.position.copy(hipsAt);
      mixer.update(reduced ? 0 : dt * (1 - still)); look0.keep(); hipsAt.copy(bones.Hips.position);
      soulNow.x += (soulWant.x - soulNow.x) * Math.min(1, dt * 2.2); soulNow.y += (soulWant.y - soulNow.y) * Math.min(1, dt * 1.2);
      if (me.headScale !== 1 || bones.Head.scale.x !== 1) bones.Head.scale.setScalar(me.headScale);
      if (me.act) me.act(bones as Record<string, T.Bone>, dt);
      offer = T.MathUtils.damp(offer, root.userData.offering || root.userData.answering ? 1 : 0, 7, dt);
      if (offer > .001) {
        bones.UpperArmR.quaternion.slerp(present, offer);
        bones.LowerArmR.quaternion.slerp(unfold, offer);
      }
      if (looking && !reduced) {
        root.updateMatrixWorld(true); bones.Neck.getWorldPosition(tmp);
        root.worldToLocal(lp.copy(look)); root.worldToLocal(np.copy(tmp));
        const d = lp.sub(np); eyeX = T.MathUtils.clamp(Math.atan2(-d.x, -d.z), -1.6, 1.6); eyeY = T.MathUtils.clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.7, .6);
        const yaw = T.MathUtils.clamp(eyeX, -1.1, 1.1), pitch = T.MathUtils.clamp(eyeY, -.4, .3);
        hl.x += (pitch - hl.x) * Math.min(1, dt * 4); hl.y += (yaw - hl.y) * Math.min(1, dt * 4);
      } else {
        // left to themselves, people glance about now and then (a look aside, a look up), then back
        idleT -= dt * (1 - still); if (idleT <= 0) { const away = r() < .55; idleY = away ? (r() * 2 - 1) * .75 : 0; idleP = away ? (r() * 2 - 1) * .14 + .04 : 0; idleT = away ? 1.4 + r() * 2.2 : 3 + r() * 6; }
        const k = Math.min(1, dt * (reduced ? 0 : 2.2)); hl.x += (idleP - hl.x) * k; hl.y += (idleY - hl.y) * k;
        if (face && (idleY || idleP)) face.glance(-idleY * .6, idleP * 1.5);
      }
      if (kite && bodyLook?.kite) { kiteT += reduced ? 0 : dt * (1 - still); root.updateMatrixWorld(true); const o = bodyLook.kite.at; kiteAt.copy(root.position).add(tmp.set(o[0], o[1], o[2])); root.worldToLocal(kiteAt); bones.HandR.getWorldPosition(handAt); root.worldToLocal(handAt); kite.tick(handAt, kiteAt, kiteT); }
      bones.Head.quaternion.multiply(q.setFromEuler(e.set(hl.x, hl.y * .65, 0)));
      bones.Neck.quaternion.multiply(q.setFromEuler(e.set(0, hl.y * .35, 0)));
      breath += dt * breathRate; bones.Chest.position.y = chestY + Math.sin(breath) * .0035;
      if (face) {
        // the eyes lead the head (it turns slower) and take whatever turn the neck can't
        if (looking) face.glance(-(eyeX - hl.y) / .45, (eyeY - hl.x) / .3 + .1);
        const c = faceCue(me.saying ?? me.speaker);
        face.talk(c?.talk ?? 0); face.feel(c?.feel ?? felt);
        // a speaking head nods a little with the words
        if (c && c.talk > .05 && !reduced) bones.Head.quaternion.multiply(q.setFromEuler(e.set(c.talk * .05 * Math.sin(breath * 4.2), 0, 0)));
        face.tick(dt);
      }
    },
  };
  root.userData.person = me;   // the story finds people by their scene object
  return me;
}
