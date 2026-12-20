import * as T from 'three';
import { loaderFor } from '../kit/kit';
import { poseBase } from '../kit/pose-hold';
import { createLivingPatterns } from '../kit/living-patterns';
import { createSpringChains, type ChainSpec } from '../kit/spring-chain';
import { proceduralClips, ZIP_FORM, type BoneName, type ZipRig } from '../zip-rig';
import { createZipMotion } from './zip-motion';
import { ZIP_HERO_MOVE } from './zip-hero';
import { ZIP_V3_ABILITIES, ZIP_V3_FEELING_OF, ZIP_V3_FEELINGS, ZIP_V3_SPRINGS, ZIP_V3_VOICE_TAKEN, ZIP_V3_WIND } from '../worlds/zip-v3-feelings';

// (task ZC1, part 2, ?zip=v3) Zip v3: the model of 20 Dec (authoring/characters/zip-v3/build_zip_v3.py:
// public/characters/zip-v3.glb + .json). One skeleton for his seven pieces (body, brows, crown, eyes, inner mouth,
// chest ring, scarf), rebuilt here from the file's bones without a turn at rest (as the hero trial's), so the shared
// clip library moves him. He rests in sheet 49's A pose: the clips' arm poses are turned into it as they are blended
// (afterMix). Over the clips: his weight, stops and turns (zip-motion.ts, as the hero's); the crown's eight clumps and
// the scarf's two tails follow his movement and the breeze (kit/spring-chain.ts); his feelings show on the face (shape
// keys), the crown (lift, light) and the body (kit/living-patterns.ts, from the file's two baked fields), all from
// data (worlds/zip-v3-feelings.ts) and all flowing from one to the next.
//
// The head (task ZC3, 20 Dec): the head-only generation grafted on (authoring/characters/zip-v3/build_zip_v3_head.py):
// one ZipHead (skin and hair, its own pictures, every face shape) and ZipEyes (two balls turned by EyeL/EyeR). Its
// hair is out of the patterns' reach (uv1 u 9) and carries its height in the crown in uv1 v (the crown's light); the
// Lock bones sway its clumps. The first file's pieces (ZipBrows, ZipCrown, ZipMouth) still load if a file has them.

interface V3Info {
  height: number; headTop: number; head: number; chest: number;
  joints: Record<string, [number, number, number, string | null]>;
  shapes: Record<string, string[]>; feelings: Record<string, Record<string, number>>;
  /** each finger bone's own +x (a negative turn about it opens the finger) */
  fingerAxes?: Record<string, [number, number, number]>;
}

/** the pieces that make his head (replaced together when the new head comes) */
const HEAD_PIECES = ['ZipHead', 'ZipEyes', 'ZipBrows', 'ZipCrown', 'ZipMouth'];
/** the hips' height the clip library was baked for (zip-rig.ts JOINTS.Hips) */
const CLIP_HIP = .74;
/** the clip library's rest directions of the arm bones (zip-rig.ts JOINTS: his left; the right is mirrored) */
const CLIP_ARM = { UpperArm: new T.Vector3(-.055, -.26, .015), LowerArm: new T.Vector3(.01, -.2, -.02) };
/** his look in the game's light: the warm pearl's own fill in shade, a soft rim, and the normal map's strength */
export const ZIP_V3_LOOK = { fill: .12, rim: .1, normalScale: .9, tint: '#ebe3da' };
/** his hands at rest, open and easy (radians each finger bone opens from the model's curl: knuckle, middle; the thumb) */
export const ZIP_V3_HANDS = { knuckle: .2, middle: .32, thumb: .12 };
/** his eyes: how far they turn (radians: side to side, up and down), and their idle glances (every few seconds) */
export const ZIP_V3_EYES = { yaw: .32, pitch: .2, glanceEvery: [1.2, 3.5] as [number, number], glance: .55, speed: 14 };

export interface ZipV3Extra {
  /** a feeling by his name or the story's (ZIP_V3_FEELING_OF); flows over `secs` */
  feel(name: string | null, secs?: number): void;
  /** the voice taken (true) or given back */
  voice(taken: boolean): void;
  /** an ability unlocked (ZIP_V3_ABILITIES): its mark and form stay */
  unlock(id: string): void;
  /** where his eyes look: x his right (+1) .. left (-1), y up (+1) .. down (-1); null: his own glances */
  look(x: number | null, y?: number): void;
  /** the breeze (world, m/s2 on light pieces); null: the city's own (ZIP_V3_WIND) */
  wind(w: [number, number, number] | null): void;
  /** for tests */
  state(): { feeling: string; muted: boolean; unlocked: string[]; crown: number[]; scarf: number[]; height: number };
}

export async function loadZipV3(base = '/characters/zip-v3', low = false): Promise<(ZipRig & { v3: ZipV3Extra }) | null> {
  try {
    const [info, gltf] = await Promise.all([
      fetch(base + '.json').then(r => { if (!r.ok) throw Error(`v3 json ${r.status}`); return r.json() as Promise<V3Info>; }),
      loaderFor().loadAsync(base + '.glb'),
    ]);
    return buildZipV3(info, gltf.scene, low);
  } catch (e) {
    console.warn('[zip] v3 model unavailable; the usual Zip stands in', e);
    return null;
  }
}

/** three's Material.clone drops onBeforeCompile and the cache key; the game clones Zip's materials to fade him when
 *  the lens comes close (main.ts fadeZipNear), and his fill, crown light and patterns must survive that */
function keepOnClone(m: T.Material) {
  const clone = m.clone.bind(m);
  m.clone = () => { const c = clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; keepOnClone(c); return c; };
}

function buildZipV3(info: V3Info, scene: T.Object3D, low: boolean): ZipRig & { v3: ZipV3Extra } {
  const root = new T.Group(); root.name = 'Zip';
  Object.assign(ZIP_FORM, { height: info.height, headTop: info.headTop, head: info.head, chest: info.chest });
  scene.updateMatrixWorld(true);
  const src: T.SkinnedMesh[] = [];
  scene.traverse(o => { if ((o as T.SkinnedMesh).isSkinnedMesh) src.push(o as T.SkinnedMesh); });
  if (!src.length) throw Error('no skinned mesh in the v3 file');
  // ---------------------------------------------------------------- skeleton: the file's bones, no turn at rest
  const fileBones = src[0].skeleton.bones, ORDER = fileBones.map(b => b.name);
  const bones = {} as Record<string, T.Bone>, wp = new T.Vector3(), pp = new T.Vector3();
  for (const fb of fileBones) { const b = new T.Bone(); b.name = fb.name; bones[fb.name] = b; }
  for (const fb of fileBones) {
    fb.getWorldPosition(wp);
    const p = fb.parent && (fb.parent as T.Bone).isBone ? fb.parent as T.Bone : null;
    if (p) { p.getWorldPosition(pp); bones[fb.name].position.subVectors(wp, pp); bones[p.name].add(bones[fb.name]); }
    else { bones[fb.name].position.copy(wp); root.add(bones[fb.name]); }
  }
  // (the rig type names the code-built Zip's ears and three scarf bones: he has neither, so these ride along unused)
  for (const [n, p] of [['EarL', 'Head'], ['EarR', 'Head'], ['Scarf1', 'Chest'], ['Scarf2', 'Chest'], ['Scarf3', 'Chest']] as const) {
    if (!bones[n]) { const b = new T.Bone(); b.name = n; bones[n] = b; bones[p].add(b); }
  }
  root.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(ORDER.map(n => bones[n]));
  const J: V3Info['joints'] = {};
  for (const n of ORDER) { bones[n].getWorldPosition(wp); J[n] = [wp.x, wp.y, wp.z, bones[n].parent && (bones[n].parent as T.Bone).isBone ? bones[n].parent!.name : null]; }

  // ---------------------------------------------------------------- materials
  const pat = createLivingPatterns({ low, muteBand: ZIP_V3_VOICE_TAKEN.band });
  const L = ZIP_V3_LOOK;
  const fileMat = (name: string) => { let m: T.MeshStandardMaterial | null = null; for (const s of src) for (const x of Array.isArray(s.material) ? s.material : [s.material]) if (x.name === name) m = x as T.MeshStandardMaterial; return m; };
  const body0 = fileMat('ZipBody')!;
  /** a painted Lambert with his fill and rim (the game's own hero fill skips him: noHeroFill) */
  const painted = (o: { map?: T.Texture | null; normalMap?: T.Texture | null; color?: T.ColorRepresentation; emissive?: T.ColorRepresentation; key: string }) => {
    const m = new T.MeshLambertMaterial({ map: o.map ?? null, normalMap: o.normalMap ?? null, color: o.color ?? '#ffffff', emissive: o.emissive ?? '#000000' });
    if (m.normalMap) m.normalScale.setScalar(L.normalScale);
    if (m.map) { m.map.anisotropy = 8; m.map.colorSpace = T.SRGBColorSpace; }
    m.userData.noHeroFill = true;
    m.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float rimK = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
          totalEmissiveRadiance += diffuseColor.rgb * (${L.fill.toFixed(3)} + pow(rimK, 3.) * ${L.rim.toFixed(3)}); }`);
    };
    m.customProgramCacheKey = () => 'vl-zip-v3-' + o.key;
    keepOnClone(m);
    return m;
  };
  const bodyMat = painted({ map: body0.map, normalMap: body0.normalMap, color: L.tint, key: 'body' });
  pat.patch(bodyMat, 'zip-v3-body');
  // the crown: the body's paint, its tips lit by the feeling's colour (vertex colour R: root 0 .. tip 1)
  const crownLight = { col: { value: new T.Color() }, k: { value: 0 } };
  const crownMat = painted({ map: body0.map, normalMap: body0.normalMap, color: L.tint, key: 'crown' });
  {
    const prev = crownMat.onBeforeCompile;
    crownMat.onBeforeCompile = (sh, r) => {
      prev.call(crownMat, sh, r);
      sh.uniforms.uCrownCol = crownLight.col; sh.uniforms.uCrownK = crownLight.k;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 crownTip; varying float vCrownTip;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrownTip = crownTip.r;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCrownCol; uniform float uCrownK; varying float vCrownTip;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uCrownCol * uCrownK * pow(vCrownTip, 2.5);');
    };
  }
  const browMat = painted({ map: body0.map, key: 'brow' });
  const eyeMat = painted({ map: fileMat('ZipEye')?.map, color: '#ffffff', emissive: '#0c2a2a', key: 'eye' });
  const mouthMat = painted({ color: '#1c1218', key: 'mouth' });
  const ringMat = new T.MeshBasicMaterial({ color: new T.Color('#3ff0dc') }); ringMat.userData.noHeroFill = true;
  const scarfMat = painted({ color: fileMat('ZipScarf')?.color ?? '#d65a24', key: 'scarf' });
  // the grafted head: its own paint (skin and hair, not tinted: the body's neck was brought to it), the patterns, and
  // the crown's light on its hair's tips (crownTip, from uv1 below)
  const head0 = fileMat('ZipHead');
  const headMat = painted({ map: head0?.map, normalMap: head0?.normalMap, color: '#ffffff', key: 'head' });
  {
    const prev = headMat.onBeforeCompile;
    headMat.onBeforeCompile = (sh, r) => {
      prev.call(headMat, sh, r);
      sh.uniforms.uCrownCol = crownLight.col; sh.uniforms.uCrownK = crownLight.k;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float crownTip; varying float vCrownTip;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrownTip = crownTip;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCrownCol; uniform float uCrownK; varying float vCrownTip;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uCrownCol * uCrownK * pow(vCrownTip, 2.5);');
    };
  }
  pat.patch(headMat, 'zip-v3-head');
  const matOf: Record<string, T.Material> = { ZipBody: bodyMat, ZipHead: headMat, ZipCrown: crownMat, ZipBrows: browMat, ZipEyes: eyeMat, ZipMouth: mouthMat, ZipRing: ringMat, ZipScarf: scarfMat };

  // ---------------------------------------------------------------- meshes: the file's weights on these bones
  const meshes: Record<string, T.SkinnedMesh> = {};
  for (const s of src) {
    const name = s.name.replace(/\.\d+$/, '') || s.parent?.name || 'piece';
    const g = s.geometry.clone(); g.applyMatrix4(s.matrixWorld);
    // the fields under the names the kit reads (and no vertex colours: three would tint him by the field data)
    const uv1 = g.getAttribute('uv1'), color = g.getAttribute('color');
    if (name === 'ZipBody' && uv1 && color) { g.setAttribute('patternField', uv1); g.setAttribute('patternMask', color); }
    if (name === 'ZipCrown' && color) g.setAttribute('crownTip', color);
    if (name === 'ZipHead' && uv1 && color) {
      g.setAttribute('patternField', uv1); g.setAttribute('patternMask', color);
      // the hair (u past 5) carries its height in the crown in v
      const tip = new Float32Array(uv1.count);
      for (let i = 0; i < uv1.count; i++) tip[i] = uv1.getX(i) > 5 ? uv1.getY(i) : 0;
      g.setAttribute('crownTip', new T.BufferAttribute(tip, 1));
    }
    if (uv1) g.deleteAttribute('uv1');
    if (color) g.deleteAttribute('color');
    const m = new T.SkinnedMesh(g, matOf[name] ?? bodyMat); m.name = name;
    m.castShadow = name !== 'ZipMouth' && name !== 'ZipEyes'; m.receiveShadow = false; m.frustumCulled = false;
    m.morphTargetDictionary = s.morphTargetDictionary; m.morphTargetInfluences = s.morphTargetInfluences ? s.morphTargetInfluences.map(() => 0) : undefined;
    m.userData.headPiece = HEAD_PIECES.includes(name);
    root.add(m); m.bind(skeleton, new T.Matrix4());
    meshes[name] = m;
  }

  // ---------------------------------------------------------------- clips, turned into his A-pose rest
  const mixer = new T.AnimationMixer(root), actions: Record<string, T.AnimationAction> = {};
  const hip = J.Hips[1], k = hip / CLIP_HIP;
  const adapt = (c: T.AnimationClip) => {
    const cl = c.clone();
    cl.tracks = cl.tracks.filter(t => bones[t.name.split('.')[0]]);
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
  install(proceduralClips(bones));
  // each arm bone's turn from his rest direction to the clips' (C); a clip's local turn q becomes C(parent)^-1 q C
  const Cq: Record<string, T.Quaternion> = {}, Ci: Record<string, T.Quaternion> = {};
  for (const S of ['L', 'R'] as const) {
    const sg = S === 'L' ? 1 : -1, dir = (a: string, b: string) => new T.Vector3(J[b][0] - J[a][0], J[b][1] - J[a][1], J[b][2] - J[a][2]).normalize();
    const want = (v: T.Vector3) => new T.Vector3(v.x * sg, v.y, v.z).normalize();
    Cq['UpperArm' + S] = new T.Quaternion().setFromUnitVectors(dir('UpperArm' + S, 'LowerArm' + S), want(CLIP_ARM.UpperArm));
    // (the lower arm's rest, once the upper arm has been turned)
    const low = dir('LowerArm' + S, 'Hand' + S).applyQuaternion(Cq['UpperArm' + S]);
    Cq['LowerArm' + S] = new T.Quaternion().setFromUnitVectors(low, want(CLIP_ARM.LowerArm)).multiply(Cq['UpperArm' + S]);
    Cq['Hand' + S] = Cq['LowerArm' + S].clone();
    for (const n of ['UpperArm', 'LowerArm', 'Hand']) Ci[n + S] = Cq[n + S].clone().invert();
  }
  const armChain = (['L', 'R'] as const).flatMap(S => [['UpperArm' + S, null], ['LowerArm' + S, 'UpperArm' + S], ['Hand' + S, 'LowerArm' + S]] as [string, string | null][]);
  // the hands open and easy: each finger bone turned open about its own axis (the file's), over whatever the clip says
  const H = ZIP_V3_HANDS, open: [T.Bone, T.Quaternion][] = [];
  for (const [n, ax] of Object.entries(info.fingerAxes ?? {})) {
    if (!bones[n]) continue;
    const a = n.startsWith('Thumb') ? H.thumb : n.endsWith('1') ? H.knuckle : H.middle;
    open.push([bones[n], new T.Quaternion().setFromAxisAngle(new T.Vector3(...ax).normalize(), -a)]);
  }
  const afterMix = () => {
    for (const [n, p] of armChain) { const q = bones[n].quaternion; q.multiply(Cq[n]); if (p) q.premultiply(Ci[p]); }
    for (const [b, q] of open) b.quaternion.multiply(q);
  };

  // ---------------------------------------------------------------- motion, follow-through, face, patterns
  const base = poseBase(ORDER.map(n => bones[n]));
  const motion = createZipMotion({ root, bones: bones as Record<BoneName, T.Bone>, J, mixer, actions, base, k, M: ZIP_HERO_MOVE, afterMix });
  const SP = ZIP_V3_SPRINGS;
  const chainSpecs: ChainSpec[] = [];
  const locks = ORDER.filter(n => /^Lock\d1$/.test(n));
  for (const n of locks) { const b2 = bones[n.slice(0, -1) + '2']; chainSpecs.push({ bones: [bones[n], b2], tip: b2.position.clone(), ...SP.crown }); }
  const scarfTails = ['A', 'B'].filter(x => bones[`Scarf${x}1`]);
  for (const x of scarfTails) { const b3 = bones[`Scarf${x}3`]; chainSpecs.push({ bones: [bones[`Scarf${x}1`], bones[`Scarf${x}2`], b3], tip: b3.position.clone(), ...SP.scarf }); }
  // the scarf keeps off his back: a sphere inside his chest, as large as the tails' rest allows
  const chestC = new T.Vector3(0, .02, .0), colR = (() => {
    bones.Chest.getWorldPosition(wp); wp.add(chestC); let r = .2;
    for (const x of scarfTails) for (const i of [1, 2, 3]) { bones[`Scarf${x}${i}`].getWorldPosition(pp); r = Math.min(r, pp.distanceTo(wp)); }
    return r * .92;
  })();
  const nLocks = locks.length;
  const crownChains = createSpringChains(chainSpecs.slice(0, nLocks)), scarfChains = createSpringChains(chainSpecs.slice(nLocks), [{ bone: bones.Chest, offset: chestC, r: colR }]);
  const windW = new T.Vector3(), windBase = new T.Vector3(...ZIP_V3_WIND.dir).normalize();
  let windOverride: T.Vector3 | null = null;

  const shaped = Object.keys(info.shapes).map(n => meshes[n]).filter(m => m?.morphTargetDictionary);
  const shapeNames = [...new Set(Object.values(info.shapes).flat())];
  const shapeNow: Record<string, number> = {}, shapeWant: Record<string, number> = {};
  for (const n of shapeNames) shapeNow[n] = shapeWant[n] = 0;
  const setShape = (n: string, v: number) => {
    for (const m of shaped) { const i = m.morphTargetDictionary?.[n]; if (i != null && m.morphTargetInfluences) m.morphTargetInfluences[i] = v; }
  };
  const E = ZIP_V3_EYES, eyeBones = [bones.EyeL, bones.EyeR].filter(Boolean);
  const eyeAim = new T.Vector2(), eyeNow = new T.Vector2(); let eyeHold: T.Vector2 | null = null, glanceT = 1;
  const eyeQ = new T.Quaternion(), eyeE = new T.Euler(0, 0, 0, 'YXZ');
  let feeling = 'calm', muted = false, crownLift = 0, crownLiftWant = 0, crownBright = 0, crownBrightWant = 0, ringK = 1, ringWant = 1, pulseK = 0, blinkT = 2.5, blinkK = 0, t = 0;
  const unlocked: string[] = [];
  let formLift = 0;
  const ringBase = ringMat.color.clone();
  const applyFeeling = (name: string, secs: number) => {
    const F = ZIP_V3_FEELINGS[name] ?? ZIP_V3_FEELINGS.calm; feeling = ZIP_V3_FEELINGS[name] ? name : 'calm';
    pat.set(F.pattern, secs);
    for (const n of shapeNames) shapeWant[n] = F.face[n] ?? 0;
    if (muted) shapeWant.press = Math.max(shapeWant.press ?? 0, ZIP_V3_VOICE_TAKEN.press), shapeWant.open = 0;
    crownLiftWant = F.crown.lift + formLift + (muted ? ZIP_V3_VOICE_TAKEN.crown : 0); crownBrightWant = F.crown.bright;
    ringWant = F.ring * (muted ? ZIP_V3_VOICE_TAKEN.ring : 1);
  };
  applyFeeling('calm', 0);
  const marks = () => pat.marks(unlocked.map(id => ZIP_V3_ABILITIES[id]?.mark).filter((m): m is NonNullable<typeof m> => !!m));

  function update(dt: number, speed: number, reduced: boolean) {
    t += dt;
    motion.update(dt, speed, reduced);
    root.updateMatrixWorld(true);
    // the breeze: the city's (or the one given), gusting
    if (windOverride) windW.copy(windOverride);
    else windW.copy(windBase).multiplyScalar(ZIP_V3_WIND.strength * (1 + ZIP_V3_WIND.gust * Math.sin(t * ZIP_V3_WIND.gustHz * 6.283) * Math.sin(t * ZIP_V3_WIND.gustHz * 2.7 + 1.3)));
    const kk = 1 - Math.exp(-dt * 2.5);
    crownLift += (crownLiftWant - crownLift) * kk; crownBright += (crownBrightWant - crownBright) * kk; ringK += (ringWant - ringK) * kk;
    if (!reduced) {
      crownChains.update(dt, windW, crownLift);
      scarfChains.update(dt, windW, 0);
    }
    // the face: the feeling's shapes, flowing; a blink every few seconds
    blinkT -= dt; if (blinkT <= 0) { blinkK = 1; blinkT = 2.5 + Math.random() * 4; }
    const bl = blinkK > 0 ? Math.sin(Math.PI * (1 - blinkK)) : 0; blinkK = Math.max(0, blinkK - dt / .16);
    const fk = 1 - Math.exp(-dt * 6);
    for (const n of shapeNames) { shapeNow[n] += (shapeWant[n] - shapeNow[n]) * fk; setShape(n, n === 'blink' ? Math.min(1, shapeNow[n] + bl) : shapeNow[n]); }
    // the eyes: where they are told to look (look), else an easy glance now and then; a quick turn, as eyes move
    glanceT -= dt;
    if (!eyeHold && glanceT <= 0) {
      glanceT = E.glanceEvery[0] + Math.random() * (E.glanceEvery[1] - E.glanceEvery[0]);
      eyeAim.set((Math.random() * 2 - 1) * E.glance, (Math.random() * 2 - 1) * E.glance * .6);
      if (Math.random() < .35) eyeAim.set(0, 0);
    }
    if (eyeHold) eyeAim.copy(eyeHold);
    eyeNow.lerp(eyeAim, 1 - Math.exp(-dt * E.speed));
    eyeE.set(eyeNow.y * E.pitch, -eyeNow.x * E.yaw, 0); eyeQ.setFromEuler(eyeE);
    for (const b of eyeBones) b.quaternion.copy(eyeQ);
    pat.update(reduced ? 0 : dt);
    crownLight.col.value.copy(pat.colour); crownLight.k.value = crownBright * .5 * (.6 + .4 * pat.glow);
    pulseK = Math.max(0, pulseK - dt * 2);
    ringMat.color.copy(ringBase).lerp(pat.colour, .35).multiplyScalar(ringK * (1 + pulseK * 1.5));
  }

  const forms = { chest: 0, cage: 0, wings: 0, signal: 0 };
  const v3: ZipV3Extra = {
    feel(name, secs = 1.2) { applyFeeling(name ? ZIP_V3_FEELING_OF[name] ?? name : 'calm', secs); },
    voice(taken) { if (muted === taken) return; muted = taken; pat.mute(taken ? 1 : 0); applyFeeling(feeling, .8); if (!taken) pulseK = 1; },
    unlock(id) { const A = ZIP_V3_ABILITIES[id]; if (!A || unlocked.includes(id)) return; unlocked.push(id); formLift += A.crownLift ?? 0; marks(); applyFeeling(feeling, .8); },
    wind(w) { windOverride = w ? new T.Vector3(...w) : null; },
    look(x, y = 0) { eyeHold = x == null ? null : new T.Vector2(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))); },
    state() { return { feeling, muted, unlocked: [...unlocked], crown: crownChains.bends(), scarf: scarfChains.bends(), height: info.height }; },
  };
  return {
    root, skeleton, bones: bones as ZipRig['bones'], mixer, actions, update,
    wave: () => motion.play('Wave'), cheer: () => motion.play('Cheer'),
    lookAt: (w: T.Vector3 | null) => motion.lookAt(w),
    feel: (n: string | null) => v3.feel(n),
    /** (v3) no shape-shifting yet: abilities come through `v3.unlock` */
    shift: () => { },
    pulse: (kk = 1) => { pulseK = Math.max(pulseK, kk); },
    signalNote: () => { pulseK = Math.max(pulseK, .6); },
    get forms() { return forms as ZipRig['forms']; },
    /** (v3) the Peal's bells on his scarf are not built yet */
    charms: () => { },
    view: () => { },
    useClips(list) { install(list.map(adapt)); },
    v3,
  };
}
