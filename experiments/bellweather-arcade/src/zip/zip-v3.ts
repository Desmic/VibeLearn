import { mapMouth, type MouthWeights } from '../kit/lipsync';
import { ZIP_MOUTH } from '../worlds/first-words-mouths';
import type { MouthMap } from '../kit/lipsync';
import * as T from 'three';
import { loaderFor } from '../kit/kit';
import { standInLight } from '../kit/live-shadow';   // (task FG1)
import { poseBase } from '../kit/pose-hold';
import { createLivingPatterns } from '../kit/living-patterns';
import { createSpringChains, type ChainSpec } from '../kit/spring-chain';
import { proceduralClips, ZIP_FORM, type BoneName, type ZipRig } from '../zip-rig';
import { createZipMotion, type ActOpts } from './zip-motion';
import { findClip, useClipFiles } from '../people/clip-library';
import { GAZE, type GazeNumbers, type LifeNumbers } from '../kit/motion-layers';
import { ZIP_HERO_MOVE } from './zip-hero';
import { createZipBody, type figureAt, type ZipBody } from './zip-body'; import type { ZipMoodSkin } from '../worlds/zip-hero-look';   // (task ZN1)   // (task ZM1)
import { ZIP_HUSH, ZIP_HUSH_NEVER, ZIP_TAKES, type ZipTake } from '../worlds/zip-takes';   // (task ZT1)
import { ZIP_V3_EXPRESSIONS, ZIP_V3_FEELING_FACE, ZIP_V3_LIDS, type ZipExpression } from './zip-expressions';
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
  /** (v4) the upper lids as bones: LidL/LidR turned about +x by -close x (how shut) close them */
  lids?: Record<string, { close: number; hide?: number }>;
  /** (v5) the ring's middle and the scarf's knot, where the tails spring from (task ZM1) */
  ring?: [number, number, number]; knot?: [number, number, number];   // (task ZM1)
  /** (v4) where the head's hair carries its height in the crown: 'colorB' (Color's blue), else uv1 v past u 5 (v3) */
  hairTip?: 'colorB';
}

/** (task ZC5) what a later Zip (zip-v4.ts) builds differently on this same builder; each left out is v3's own */
export interface ZipBuildOpts {
  look?: typeof ZIP_V3_LOOK;
  eyes?: typeof ZIP_V3_EYES;
  expressions?: Record<string, ZipExpression>;
  feelingFace?: Record<string, string | Record<string, number>>;
  mouth?: MouthMap;
  lids?: typeof ZIP_V3_LIDS;
  /** the eyes' own faint light (v3 '#0c2a2a') */
  eyeGlow?: T.ColorRepresentation;
  /** how much a squint and a `wide` shut and open the lid bones (share of a blink) */
  lidShapes?: { squint: number; wide: number };
  /** the shader cache key's prefix (each model its own) */
  key?: string;
  /** (ZC5 r3) the fill's colour in shade (v3: the paint's own; v4: a soft pink-violet, so shade never reads grey) */
  fillTint?: [number, number, number];
  /** (ZC5 r3) the living patterns' strength on the skin (1: as the feeling says) */
  patternGain?: number;
  /** (task ZN1) his body of plates (zip-body.ts); the head's own skin colour, which the plates' colours are laid over */
  cells?: { paint: T.ColorRepresentation };
  /** (task ZN1) his breath and stance, and the crown's light, where they differ from v3's */
  life?: LifeNumbers; crownGlow?: number;
  /** (task ZM1) a sculpted Zip (zip-v5.ts): his pictures (the sculpt's plates, form and normal; the face's painting and normal), his figure */
  sculpt?: { plates: T.Texture; form: T.Texture; normal: T.Texture; face: T.Texture; faceNormal: T.Texture };   // (task ZM1)
  figure?: typeof figureAt;   // (task ZM1)
  /** (task ZM1) the model file's ending for this tier ('-mid', '-low'); the numbers beside it are shared */
  file?: string;   // (task ZM1)
  /** (task ZM1) lids that are shapes and slide over the ball: `lidMidL`/`lidMidR` bow them out on the way down; how much of a blink a squint and `wide` are */
  lidSlide?: { squint: number; wide: number };   // (task ZM1)
  /** (task ZT1) his manner (worlds/zip-takes.ts); the head's turn from sun to shade (ZIP_FACE_TURN); how far the ends of the upper teeth are drawn up (m) */
  take?: ZipTake; faceTurn?: [number, number, number]; teethEase?: number;   // (task ZT1)
  /** how unlike each other his locks of hair spring (0: all the same) */
  locksApart?: number;   // (task ZM1, D2)
  /** (task ZM1) his own clips (clip-library's `zipV5`): how he stands, a word coming true (his arm aimed at it from `aim` s on), a big one and what it
   *  costs him, and his arrival (`crouch`: the clip's seconds before he rises: spread over the coming together) (task ZM1) */
  acts?: { file: 'zipV5'; idle: string; cast: { clip: string; aim: number } & ActOpts; big: { clip: string } & ActOpts; land: { clip: string; crouch: number } & ActOpts };   // (task ZM1)
}

/** (task ZT1) the head's paint turns from sun to shade over this much of the light's slant (the game's painted edge is .06 to .20: on a face that is a hard line down
 *  its middle), and z: how much of the game's flat, poster-like sunlight it keeps (1: all; 0: a round form's own falling off). Shared, so a test can put the old edge back */
export const ZIP_FACE_TURN = { value: new T.Vector3(.06, .20, 1) };   // (task ZT1)
/** the pieces that make his head (replaced together when the new head comes) */
const HEAD_PIECES = ['ZipHead', 'ZipHair', 'ZipEyes', 'ZipBrows', 'ZipCrown', 'ZipMouth'];   // (task ZM1)
/** the hips' height the clip library was baked for (zip-rig.ts JOINTS.Hips) */
const CLIP_HIP = .74;
/** the clip library's rest directions of the arm bones (zip-rig.ts JOINTS: his left; the right is mirrored) */
const CLIP_ARM = { UpperArm: new T.Vector3(-.055, -.26, .015), LowerArm: new T.Vector3(.01, -.2, -.02) };
/** his look in the game's light: the warm pearl's own fill in shade, a soft rim, and the normal map's strength */
export const ZIP_V3_LOOK = { fill: .12, rim: .1, normalScale: .9, tint: '#ebe3da' };
/** his hands at rest, open and easy (radians each finger bone opens from the model's curl: knuckle, middle; the thumb) */
export const ZIP_V3_HANDS = { knuckle: .2, middle: .32, thumb: .12 };
/** his eyes: how far they turn (radians: side to side, up and down), and their idle glances (every few seconds) */
export const ZIP_V3_EYES = { yaw: .32, pitch: .2, glanceEvery: [1.2, 3.5] as [number, number], glance: .55, speed: 14, lead: .35 };
/** (ZC4) how he moves on the clips: ZIP_HERO_MOVE, with a turn that takes its time (the body follows the heading over
 *  `pivot` s, the head leads further, he banks into it), the run leaning and striding, and the stop's arms kept low */
export const ZIP_V3_MOVE = { ...ZIP_HERO_MOVE, pivot: .17, lead: .16, leadMax: .55, bank: .035, bankMax: .2, arms: .28, swing: 0, armFwd: .28, elbow: .85, runLean: .2, stride: 0 /* (task ZM1, FT1-D1: was .22: opened wider, his legs no longer reached down, and he jogged 5 cm over the ground) */ };
/** (ZC4) follow-through: the air he runs through drags the scarf and the crown (m/s2 per m/s of his speed, on top of
 *  the breeze); a stop or a landing throws the locks (kick per m/s2 of braking, past `from`); an expression's kick */
/** (ZC4) the crown's locks softer and freer than ZIP_V3_SPRINGS (so a stop or a landing is seen to spring in them,
 *  apart from the head), the scarf's tails freer to trail */
export const ZIP_V3_SPRING_ZC4 = { crown: { k: 90, c: 6, max: .75, wind: .22 }, scarf: { k: 22, c: 3.4, max: 1.7 } };
export const ZIP_V3_FOLLOW = { scarfDrag: 7, crownDrag: 3, stopKick: .05, stopFrom: 5, kick: 240, kickUp: .7, kickSecs: .12 };
/** (task AN1) how he stands (kit/motion-layers.ts createLifeLayer, in the clips' space before his A-pose turn): a breath,
 *  his weight moving from leg to leg, and a rest with life in it: the elbows soft, the forearms a little forward and
 *  turned in, the hands easy in front of his hips, not hanging; the head a touch to one side */
export const ZIP_V3_LIFE: LifeNumbers = { breath: { rate: .3, amp: .032 }, shift: { secs: 7.5, travel: .022, roll: .04 }, side: 1,
  stance: { UpperArmL: [.14, .1, .05], UpperArmR: [.14, -.1, -.05], LowerArmL: [.42, .28, 0], LowerArmR: [.38, -.28, 0], HandL: [.12, 0, .08], HandR: [.12, 0, -.08], Head: [.02, 0, .04], Chest: [.02, 0, 0] } };
/** (task AN1) his eyes and head: the eyes lead (rad: his eyes' reach, ZIP_V3_EYES), the head carries part of a glance */
export const ZIP_V3_GAZE: GazeNumbers = { ...GAZE, eyes: [.32, .2], head: .7, headRate: 6.5, glance: [.65, .16], glanceEvery: [1.4, 3.8] };
/** (task AN1) his reactions, on captured clips: a flinch when his voice is taken, a start at the first thing he makes.
 *  (task AN2, Meshy's feel file, meshy-feel.json) the start is the Happy Jump, scaled (HitHead was too small to read: a
 *  jolt, then a jump for it); `spent`, after the loss: Catching Breath, slowed (hands to the knees); `made`, in the film
 *  as he is built: the Long Breathe and Look Around, slowed, then his eyes go down to his hands (`hands`: eye turn x, y,
 *  s after the clip's start) */
export const ZIP_V3_REACT: Record<string, { clip: string } & ActOpts> = {
  flinch: { clip: 'HitChest', speed: .55, blend: .07 },
  start: { clip: 'HappyJump', speed: 1.05, blend: .1, weight: .7 },
  spent: { clip: 'CatchBreath', speed: .6, blend: .6, weight: .9, from: .6 },   // (its first 4 s run to a stop: in place, the legs march)
  made: { clip: 'BreatheLook', speed: .8, blend: .6, weight: .85 },
  // (task ZC5 r2) AN3's recorded pieces that beat what he had (cmu-other: fetched on first use, see react()): the deep
  // bow for his joke to the Warden, the jump back when the first thing he makes comes out too big, the rise from the
  // floor after the loss
  bow: { clip: 'BowDeep', speed: 1, blend: .25, weight: .9 },
  startle: { clip: 'StartleJump', speed: 1, blend: .1 },
  getup: { clip: 'GetUpFloor', speed: .9, blend: .5 },
};
/** (ZC5 r2) the reactions whose clips live in the stage's cmu-other file (2.3 MB): fetched when first asked for */
const REACT_FILE: Record<string, 'cmuOther'> = { bow: 'cmuOther', startle: 'cmuOther', getup: 'cmuOther' };
export const ZIP_V3_MADE_HANDS = { x: .05, y: -.85, at: 2.4 };

export interface ZipV3Extra {
  /** (task ZT1) for tests: wear another take's face (worlds/zip-takes.ts; the stance is the one he was loaded with) */
  take(n: number): void;   // (task ZT1)
  /** a feeling by his name or the story's (ZIP_V3_FEELING_OF); flows over `secs` */
  feel(name: string | null, secs?: number): void;
  /** the voice taken (true) or given back */
  voice(taken: boolean): void;
  /** (LS1) his playing line's mouth (kit/lipsync.ts), over the feeling's mouth; null: the feeling's alone */
  mouth(w: MouthWeights | null): void;
  /** an ability unlocked (ZIP_V3_ABILITIES): its mark and form stay */
  unlock(id: string): void;
  /** where his eyes look: x his right (+1) .. left (-1), y up (+1) .. down (-1); null: his own glances */
  look(x: number | null, y?: number): void;
  /** the breeze (world, m/s2 on light pieces); null: the city's own (ZIP_V3_WIND) */
  wind(w: [number, number, number] | null): void;
  /** an expression (ZIP_V3_EXPRESSIONS: neutral, delight, wonder, joke, effort, loss, resolve, closed) blended to over `secs`
   *  and held until the next, or null: the feeling's own face again */
  express(name: string | null, secs?: number): void;
  /** (task CS2) after a cut that turned him: his body stands at his new heading at once */
  settleTurn(): void;
  /** (task AN1) a captured clip acted over his movement (the shared library's or the acting file's; null: back) */
  act(name: string | null, o?: ActOpts): void;
  /** (task AN1) a reaction by name (ZIP_V3_REACT: flinch, start) */
  react(name: string): void;
  /** (task ZN1) something he said comes true at `at` (world): it goes out of him by his right hand; `big`: a held pose */
  making(at: T.Vector3, big?: boolean): void;
  /** (task ZN1) told outright where things are made (then his own watch for them stops) */
  makingTold(): void;
  /** (task ZN1) he comes together out of motes where he stands, down a stream `from` metres high, over `secs`; the scarf comes down whole. Resolves when he is whole */
  gather(secs?: number, from?: number, land?: boolean): Promise<void>;   // (task ZM1: `land`, v5 only: he is made crouched, a hand to the ground, and rises whole; false: standing)
  /** (task ZN1) and back into motes; the scarf falls. He stays gone until the next gather */
  scatter(secs?: number, to?: number): Promise<void>;
  /** (task ZN1) a form he takes while an ability is in use: a skin (ZIP_MOOD_SKIN's kind, worlds/zip-hero-look.ts) over the feeling's; null: himself again */
  form(skin: ZipMoodSkin | null, secs?: number): void;
  /** (task ZN1) for tests: his body's own numbers */
  body: ZipBody | null;
  /** for tests */
  state(): { feeling: string; expression: string | null; acting?: string | null; muted: boolean; unlocked: string[]; crown: number[]; scarf: number[]; height: number };
}

export async function loadZipV3(base = '/characters/zip-v3', low = false, opts: ZipBuildOpts = {}): Promise<(ZipRig & { v3: ZipV3Extra }) | null> {
  void useClipFiles('feel');   // (task AN2: his reactions)
  try {
    const [info, gltf] = await Promise.all([
      fetch(base + '.json').then(r => { if (!r.ok) throw Error(`v3 json ${r.status}`); return r.json() as Promise<V3Info>; }),
      loaderFor().loadAsync(base + (opts.file ?? '') + '.glb'),   // (task ZM1)
    ]);
    return buildZipV3(info, gltf.scene, low, opts);
  } catch (e) {
    console.warn('[zip] model unavailable (' + base + '); the usual Zip stands in', e);
    return null;
  }
}

/** three's Material.clone drops onBeforeCompile and the cache key; the game clones Zip's materials to fade him when
 *  the lens comes close (main.ts fadeZipNear), and his fill, crown light and patterns must survive that */
function keepOnClone(m: T.Material) {
  const clone = m.clone.bind(m);
  m.clone = () => { const c = clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; keepOnClone(c); return c; };
}

/** (task ZT1) the upper teeth are one flat band whose square ends hang below a lip that rises at its corners: two points, like fangs. Their lower edge is
 *  drawn up toward the ends into an arch. They are found by their paint: the swatch in the picture's last corner; the upper row is the one standing higher */
function easeTeeth(g: T.BufferGeometry, ease: number) {
  const uv = g.getAttribute('uv'), p = g.getAttribute('position'), row: number[] = []; if (!uv) return;
  for (let i = 0; i < p.count; i++) if (uv.getX(i) > .95 && uv.getY(i) > .95) row.push(i);
  if (!row.length) return; const top = Math.max(...row.map(i => p.getY(i))), half = Math.max(...row.map(i => Math.abs(p.getX(i))));
  const up = row.filter(i => p.getY(i) > top - .0056), low = Math.min(...up.map(i => p.getY(i)));
  for (const i of row) if (p.getY(i) <= top - .0056) p.setY(i, p.getY(i) - .0056 - ease * .5 * Math.pow(Math.abs(p.getX(i)) / half, 2.5));   // (task ZT1, ZT1-D4) the lower row sits behind the lip: a sliver of it showed in the silent call, a pale bar cut square
  for (const i of up) { const w = Math.pow(Math.abs(p.getX(i)) / half, 2.5), y = p.getY(i); if (y < low + .0004) p.setY(i, y + ease * w); }
}   // (task ZT1)

function buildZipV3(info: V3Info, scene: T.Object3D, low: boolean, opts: ZipBuildOpts = {}): ZipRig & { v3: ZipV3Extra } {
  const PLAIN = opts.expressions ?? ZIP_V3_EXPRESSIONS; let take = opts.take ?? null, EXPRESSIONS: Record<string, ZipExpression> = { ...PLAIN, ...take?.say };   // (task ZT1)
  const FEELING_FACE = opts.feelingFace ?? ZIP_V3_FEELING_FACE;
  const MOUTH = opts.mouth ?? ZIP_MOUTH, KEY = opts.key ?? 'vl-zip-v3-';
  const root = new T.Group(); root.name = 'Zip';
  Object.assign(ZIP_FORM, { height: info.height, headTop: info.headTop, head: info.head, chest: info.chest, ring: info.ring?.[1] /* (task ZP1, G-WORDS-1) */ });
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
  /** (task ZM1) a making acted with his own clip, when he stands and his clips are in */
  let stillNow = false;   // (task ZM1)
  let act5: (big: boolean) => boolean | number = () => false;   // (task ZM1)
  const skeleton = new T.Skeleton(ORDER.map(n => bones[n]));
  const J: V3Info['joints'] = {};
  for (const n of ORDER) { bones[n].getWorldPosition(wp); J[n] = [wp.x, wp.y, wp.z, bones[n].parent && (bones[n].parent as T.Bone).isBone ? bones[n].parent!.name : null]; }

  // ---------------------------------------------------------------- materials
  const pat = createLivingPatterns({ low, muteBand: ZIP_V3_VOICE_TAKEN.band });
  const L = opts.look ?? ZIP_V3_LOOK;
  const FT = opts.fillTint ? `vec3(${opts.fillTint.map(v => v.toFixed(3)).join(', ')})` : '1.';
  /** the patterns at `patternGain` on a material pat.patch has drawn them on */
  const patGain = (m: T.Material) => {
    const g = opts.patternGain; if (g === undefined || g === 1) return;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('totalEmissiveRadiance += livingPatterns();', `totalEmissiveRadiance += livingPatterns() * ${g.toFixed(3)};`); };
  };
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
          totalEmissiveRadiance += diffuseColor.rgb * (${L.fill.toFixed(3)} * ${FT} + pow(rimK, 3.) * ${L.rim.toFixed(3)}); }`);
    };
    m.customProgramCacheKey = () => KEY + o.key;
    keepOnClone(m);
    return m;
  };
  const SC = opts.sculpt, bodyMat = painted({ map: SC ? null : body0.map, normalMap: SC?.normal ?? body0.normalMap, color: L.tint, key: 'body' });   // (task ZM1)
  pat.patch(bodyMat, 'zip-v3-body'); patGain(bodyMat);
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
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uCrownCol * uCrownK * pow(max(vCrownTip, 0.), 2.5);');
    };
  }
  const browMat = painted({ map: body0.map, key: 'brow' });
  const eyeMat = painted({ map: fileMat('ZipEye')?.map, color: '#ffffff', emissive: opts.eyeGlow ?? '#0c2a2a', key: 'eye' });
  const mouthMat = painted({ color: '#1c1218', key: 'mouth' });
  const ringMat = new T.MeshBasicMaterial({ color: new T.Color('#3ff0dc') }); ringMat.userData.noHeroFill = true;
  const scarfMat = painted({ color: fileMat('ZipScarf')?.color ?? '#d65a24', key: 'scarf' });
  // the grafted head: its own paint (skin and hair, not tinted: the body's neck was brought to it), the patterns, and
  // the crown's light on its hair's tips (crownTip, from uv1 below)
  const head0 = fileMat('ZipHead');
  const headMat = painted({ map: SC?.face ?? head0?.map, normalMap: SC?.faceNormal ?? head0?.normalMap, color: '#ffffff', key: 'head' }), hairMat = SC ? painted({ normalMap: SC.normal, key: 'hair' }) : null;   // (task ZM1)
  for (const hm of hairMat ? [headMat, hairMat] : [headMat]) {   // (task ZM1)
    const prev = hm.onBeforeCompile;   // (task ZM1)
    hm.onBeforeCompile = (sh, r) => {   // (task ZM1)
      prev.call(hm, sh, r);   // (task ZM1)
      sh.uniforms.uCrownCol = crownLight.col; sh.uniforms.uCrownK = crownLight.k;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float crownTip; varying float vCrownTip;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrownTip = crownTip;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCrownCol; uniform float uCrownK; varying float vCrownTip;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uCrownCol * uCrownK * pow(max(vCrownTip, 0.), 2.5);');
    };
  }
  if (opts.faceTurn) for (const hm of hairMat ? [headMat, hairMat] : [headMat]) {   // (task ZT1) a wide, soft turn on his head
    ZIP_FACE_TURN.value.set(...opts.faceTurn); const prev = hm.onBeforeCompile;
    hm.onBeforeCompile = (sh, r) => {
      prev.call(hm, sh, r); sh.uniforms.uFaceTurn = ZIP_FACE_TURN;
      const lights = (T.ShaderChunk as unknown as Record<string, string>).lights_fragment_begin.replace(/smoothstep\(([\d.]+) \+ vlJit \* 0\.6, ([\d.]+) \+ vlJit \* 0\.6, vlNL\)/, 'smoothstep(uFaceTurn.x + vlJit * 0.6, uFaceTurn.y + vlJit * 0.6, vlNL)').replace(/float vlFlat = ([^;]+);/, 'float vlFlat = mix(1.0, $1, uFaceTurn.z);');
      if (!lights.includes('uFaceTurn')) { console.warn('[zip] the soft turn did not apply'); return; }
      sh.fragmentShader = 'uniform vec3 uFaceTurn;\n' + sh.fragmentShader.replace('#include <lights_fragment_begin>', lights);
    };
  }
  pat.patch(headMat, 'zip-v3-head'); patGain(headMat); if (hairMat) { pat.patch(hairMat, 'zip-v5-hair'); patGain(hairMat); }   // (task ZM1)
  const matOf: Record<string, T.Material> = { ZipBody: bodyMat, ZipHead: headMat, ZipCrown: crownMat, ZipBrows: browMat, ZipEyes: eyeMat, ZipMouth: mouthMat, ZipRing: ringMat, ZipScarf: scarfMat, ...(hairMat ? { ZipHair: hairMat } : {}) };   // (task ZM1)

  // ---------------------------------------------------------------- meshes: the file's weights on these bones
  const meshes: Record<string, T.SkinnedMesh> = {};
  for (const s of src) {
    const name = s.name.replace(/\.\d+$/, '') || s.parent?.name || 'piece';
    const g = s.geometry.clone(); g.applyMatrix4(s.matrixWorld);
    // the fields under the names the kit reads (and no vertex colours: three would tint him by the field data)
    const uv1 = g.getAttribute('uv1'), color = g.getAttribute('color');
    if (name === 'ZipBody' && uv1 && color) { g.setAttribute('patternField', uv1); g.setAttribute('patternMask', color); }
    if (name === 'ZipCrown' && color) g.setAttribute('crownTip', color);
    if ((name === 'ZipHead' || name === 'ZipHair') && uv1 && color) {   // (task ZM1)
      g.setAttribute('patternField', uv1); g.setAttribute('patternMask', color);
      // the hair (u past 5) carries its height in the crown in v
      const tip = new Float32Array(uv1.count);
      for (let i = 0; i < uv1.count; i++) tip[i] = info.hairTip === 'colorB' ? color.getZ(i) : uv1.getX(i) > 5 ? uv1.getY(i) : 0;
      g.setAttribute('crownTip', new T.BufferAttribute(tip, 1));
    }
    if (name === 'ZipHead' && opts.teethEase) easeTeeth(g, opts.teethEase);   // (task ZT1)
    if (uv1) g.deleteAttribute('uv1');
    if (color) g.deleteAttribute('color');
    const m = new T.SkinnedMesh(g, matOf[name] ?? bodyMat); m.name = name;
    m.castShadow = name !== 'ZipMouth' && name !== 'ZipEyes'; m.receiveShadow = false; m.frustumCulled = false;
    m.morphTargetDictionary = s.morphTargetDictionary; m.morphTargetInfluences = s.morphTargetInfluences ? s.morphTargetInfluences.map(() => 0) : undefined;
    m.userData.headPiece = HEAD_PIECES.includes(name);
    root.add(m); m.bind(skeleton, new T.Matrix4());
    meshes[name] = m;
  }

  // (task ZN1) the body of plates: his skin, motes and the scarf's long tails
  const cells = opts.cells && meshes.ZipBody && meshes.ZipHead && meshes.ZipScarf ? createZipBody({ root, bones, J, meshes, pat, low, paint: opts.cells.paint, height: info.height, painted, skeleton, scarfMat, figure: opts.figure, knot: info.knot, onMaking: big => act5(big), ...(SC ? { sculpt: { body: { plates: SC.plates, form: SC.form }, head: { mask: true } } } : {}) }) : null;   // (task ZM1)

  standInLight(root, { own: .1, hold: .08, apart: .035 }); if (opts.faceTurn && meshes.ZipHead) standInLight(meshes.ZipHead, { own: .4 });   // (task ZT1: his own hair and nose throw no hard shade on his face)
    // (task FG1: all of him, his scarf's tails and motes too; he is not in the kept map)

  // ---------------------------------------------------------------- clips, turned into his A-pose rest
  const mixer = new T.AnimationMixer(root), actions: Record<string, T.AnimationAction> = {};
  const hip = J.Hips[1], k = hip / CLIP_HIP;
  const adapt = (c: T.AnimationClip) => {
    const cl = c.clone();
    cl.tracks = cl.tracks.filter(t => bones[t.name.split('.')[0]]);
    for (const t of cl.tracks) if (t.name === 'Hips.position') { const v = t.values; for (let i = 0; i < v.length; i += 3) { v[i] *= k; v[i + 1] = hip + (v[i + 1] - CLIP_HIP) * k; v[i + 2] *= k; } }
    return cl;
  };
  const ONCE = ['Wave', 'Cheer', 'Interact'], AC = opts.acts; let ownIdle: T.AnimationClip | null = null;   // (task ZM1)
  const install = (list: T.AnimationClip[]) => {
    for (const c of list) {
      const old = actions[c.name]; if (old) { old.stop(); mixer.uncacheAction(old.getClip()); }
      const a = mixer.clipAction(c); actions[c.name] = a;
      if (ONCE.includes(c.name)) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = false; }
      else { a.play(); a.setEffectiveWeight(c.name === 'Idle' ? 1 : 0); }
    }
  };
  install(proceduralClips(bones));
  if (AC) void useClipFiles(AC.file).then(() => { const c = findClip(AC.idle); if (c) { ownIdle = c.clone(); ownIdle.name = 'Idle'; install([adapt(ownIdle)]); } });   // (task ZM1)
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
  const motion = createZipMotion({ root, bones: bones as Record<BoneName, T.Bone>, J, mixer, actions, base, k, M: ZIP_V3_MOVE, afterMix,
    life: opts.life ?? ZIP_V3_LIFE, gaze: ZIP_V3_GAZE, find: n => { const c = findClip(n); return c ? adapt(c) : null; } });
  if (AC) act5 = big => { const a = big ? AC.big : AC.cast; if (!findClip(a.clip) || motion.speed > .5 || stillNow) return false; const J5 = ZIP_V3_REACT.start, on = motion.acting; if (on.name === J5.clip && on.t > .5) return false; motion.act(a.clip, on.name === J5.clip ? { ...a, then: J5.clip, thenOpts: J5 } : a);   // (task ZM1, R2: the first thing he makes: his hand to it, then the jump for joy, which it cut off)
    return big ? true : AC.cast.aim; };   // (task ZM1)
  const SP = ZIP_V3_SPRINGS;
  const chainSpecs: ChainSpec[] = [];
  const locks = ORDER.filter(n => /^Lock\w1$/.test(n));   // (task ZM1)
  for (const n of locks) { const b2 = bones[n.slice(0, -1) + '2']; chainSpecs.push({ bones: [bones[n], b2], tip: b2.position.clone(), ...SP.crown, ...ZIP_V3_SPRING_ZC4.crown });
    // (task ZM1, D2) each lock its own: some stiff, some loose, so a stop goes through his hair and not to it
    if (opts.locksApart) { const L = chainSpecs[chainSpecs.length - 1], i = chainSpecs.length, r1 = (i * .618) % 1 * 2 - 1, r2 = (i * .382 + .3) % 1 * 2 - 1, w = opts.locksApart; L.k *= 1.5 * (1 + r1 * w); L.c *= 1.2 * (1 + r2 * w * .5); L.max *= .85 * (1 + r2 * w * .5); L.wind *= 1 - r1 * w * .8; } }   // (task ZM1, D2)
  const scarfTails = ['A', 'B'].filter(x => bones[`Scarf${x}1`]);
  for (const x of scarfTails) { const b3 = bones[`Scarf${x}3`]; chainSpecs.push({ bones: [bones[`Scarf${x}1`], bones[`Scarf${x}2`], b3], tip: b3.position.clone(), ...SP.scarf, ...ZIP_V3_SPRING_ZC4.scarf }); }
  // the scarf keeps off his back: a sphere inside his chest, as large as the tails' rest allows
  const chestC = new T.Vector3(0, .02, .0), colR = (() => {
    bones.Chest.getWorldPosition(wp); wp.add(chestC); let r = .2;
    for (const x of scarfTails) for (const i of [1, 2, 3]) { bones[`Scarf${x}${i}`].getWorldPosition(pp); r = Math.min(r, pp.distanceTo(wp)); }
    return r * .92;
  })();
  // (task ZP1, G-WORDS-1) how far his pose has carried his ring from where it is as he stands: down and back as he sits, down in a crouch
  if (info.ring) { const rest = new T.Vector3(...info.ring as [number, number, number]), at = rest.clone().sub(bones.Chest.getWorldPosition(new T.Vector3())), v = new T.Vector3(); ZIP_FORM.ringGone = out => bones.Chest.localToWorld(out.copy(at)).sub(root.localToWorld(v.copy(rest))); }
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
  const E = opts.eyes ?? ZIP_V3_EYES, eyeBones = [bones.EyeL, bones.EyeR].filter(Boolean);
  const eyeAim = new T.Vector2(), eyeNow = new T.Vector2(); let eyeHold: T.Vector2 | null = null, glanceT = 1;
  // (ZC5 r4) each eye's own rest (v4's eye bones are not at identity: the same local turn sent them apart) and a
  // little convergence (`verge` rad each, inward: both meet at what he looks at, ~1.5 m)
  const eyeRest = eyeBones.map(b => b.quaternion.clone()), eyeSide = eyeBones.map(b => (b === bones.EyeL ? 1 : -1));
  const vergeQ = new T.Quaternion(), YAX = new T.Vector3(0, 1, 0);
  const eyeQ = new T.Quaternion(), eyeE = new T.Euler(0, 0, 0, 'YXZ');
  let lipW: MouthWeights | null = null, lipK = 0; const lipOut: Record<string, number> = {};
  let feeling = 'calm', muted = false, crownLift = 0, crownLiftWant = 0, crownBright = 0, crownBrightWant = 0, ringK = 1, ringWant = 1, pulseK = 0, blinkT = 2.5, blinkK = 0, t = 0;
  const unlocked: string[] = [];
  let formLift = 0;
  // (ZC4) the held expression, its head and chest, and the follow-through's own state
  /** chosen: the expression the game asked for (express); expr: the one worn now (chosen, else the feeling's) */
  let chosen: ZipExpression | null = null, expr: ZipExpression | null = null, exprName: string | null = null, exprT = 0, faceRate = 6, kickK = 0;
  const headNow = new T.Vector3(), headWant = new T.Vector3(), chestNow = new T.Vector3(), chestWant = new T.Vector3();
  const lastPos = new T.Vector3(), vel = new T.Vector3(), airW = new T.Vector3(), crownW = new T.Vector3(), kickDir = new T.Vector3();
  let restWorn = false, talkP = 0, lookK = 0, bearK = 0, lookSide = 0; const lookW = new T.Vector3(), spoke: Record<string, number> = {}; let lookOn = false;   // (task ZT1)
  let havePos = false; const LD = opts.lids ?? ZIP_V3_LIDS, FO = ZIP_V3_FOLLOW;
  // (v4) the lid bones and how far each turns to shut
  const lidBones = Object.entries(info.lids ?? {}).filter(([n]) => bones[n]).map(([n, l]) => ({ b: bones[n], close: l.close, hide: l.hide ?? 0, side: n.endsWith('L') ? 'blinkL' : 'blinkR' }));
  const LS = opts.lidShapes ?? { squint: .3, wide: .15 }, lidQ = new T.Quaternion(), XAX = new T.Vector3(1, 0, 0);
  const ringBase = ringMat.color.clone();
  const applyFeeling = (name: string, secs: number) => {
    const F = ZIP_V3_FEELINGS[name] ?? ZIP_V3_FEELINGS.calm; feeling = ZIP_V3_FEELINGS[name] ? name : 'calm';
    pat.set(F.pattern, secs); cells?.feel(feeling, secs);   // (task ZN1)
    const ff = FEELING_FACE[feeling];
    const own: ZipExpression = typeof ff === 'string' ? EXPRESSIONS[ff] ?? { face: {} } : { face: ff ?? F.face };
    const was = expr; expr = chosen ?? own; restWorn = false;
    if (take && expr === EXPRESSIONS.neutral) { restWorn = !muted; expr = muted ? ZIP_HUSH : take.rest; }   // (task ZT1)
    if (expr !== was) { exprT = 0; if (!chosen && expr.kick && was) kickK = Math.max(kickK, expr.kick * .7); }
    headWant.set(...(expr.head ?? [0, 0, 0])); chestWant.set(...(expr.chest ?? [0, 0, 0]));
    const face = expr.face;
    for (const n of shapeNames) shapeWant[n] = face[n] ?? 0;
    if (muted && !expr.ownMouth) shapeWant.press = Math.max(shapeWant.press ?? 0, ZIP_V3_VOICE_TAKEN.press), shapeWant.open = 0;   // (ZF1: a held dread or loss keeps its own mouth)
    if (muted && take) for (const n of ZIP_HUSH_NEVER) shapeWant[n] = 0;   // (task ZT1) no smile while his voice is gone
    crownLiftWant = F.crown.lift + formLift + (muted ? ZIP_V3_VOICE_TAKEN.crown : 0); crownBrightWant = F.crown.bright;
    ringWant = F.ring * (muted ? ZIP_V3_VOICE_TAKEN.ring : 1);
  };
  applyFeeling('calm', 0);
  const marks = () => pat.marks(unlocked.map(id => ZIP_V3_ABILITIES[id]?.mark).filter((m): m is NonNullable<typeof m> => !!m));

  function update(dt: number, speed: number, reduced: boolean) {
    t += dt;
    stillNow = reduced; const mf = motion.update(dt, speed, reduced);   // (task ZM1: with reduced motion no clip of his is begun: it would stand frozen in its first frame)
    exprT += dt;
    // the expression's head and chest, over the clips and the motion
    const hk = 1 - Math.exp(-dt * faceRate * .6);
    headNow.lerp(headWant, hk); chestNow.lerp(chestWant, hk);
    // (task ZT1) while he speaks his brows, lids and head go with the stressed sounds; looking at a thing, the head tips and the chest comes round to it
    const SAY = take?.speak, said = SAY && lipW && !muted && !expr?.ownMouth ? lipW.open * lipK : 0; talkP += (said - talkP) * (1 - Math.exp(-dt * (said > talkP ? 11 : 3.5)));   // (task ZT1)
    for (const n of shapeNames) spoke[n] = SAY ? (restWorn ? Math.max(0, (SAY.hold[n] ?? 0) - shapeNow[n]) * lipK : 0) + (SAY.beat.face[n] ?? 0) * talkP : 0;   // (task ZT1)
    const BK = take?.look; bearK += ((BK && lookOn && !motion.acting.name && speed < .3 && !muted ? 1 : 0) - bearK) * (1 - Math.exp(-dt * 3));   // (task ZT1)
    if (lookOn) { root.updateWorldMatrix(true, false); root.worldToLocal(pp.copy(lookW)); lookSide += (T.MathUtils.clamp(Math.atan2(-pp.x, -pp.z), -.9, .9) - lookSide) * (1 - Math.exp(-dt * 3)); }   // (task ZT1)
    const by = SAY?.beat.head ?? [0, 0, 0], tip = (BK?.tilt ?? 0) * bearK, come = (BK?.turn ?? 0) * bearK * lookSide;   // (task ZT1)
    if (!reduced) {
      bones.Head.quaternion.multiply(eyeQ.setFromEuler(eyeE.set(headNow.x + by[0] * talkP, headNow.y + by[1] * talkP - come, headNow.z + by[2] * talkP + tip)));   // (task ZT1)
      bones.Chest.quaternion.multiply(eyeQ.setFromEuler(eyeE.set(chestNow.x, chestNow.y + come, chestNow.z)));   // (task ZT1)
    }
    if (!reduced) cells?.pose(dt);   // (task ZN1) his hand raised to what he makes
    root.updateMatrixWorld(true);
    // his speed through the air (world), for the drag on the scarf and the crown
    root.getWorldPosition(wp);
    if (havePos && dt > 0) vel.subVectors(wp, lastPos).divideScalar(dt).setY(0); else vel.set(0, 0, 0);
    if (vel.lengthSq() > 100) vel.setLength(10);
    lastPos.copy(wp); havePos = true;
    // a stop throws the locks (braking past stopFrom m/s2), as an expression's kick does
    if (mf.accel < -FO.stopFrom) kickK = Math.max(kickK, Math.min(1, (-mf.accel - FO.stopFrom) * FO.stopKick));
    // the breeze: the city's (or the one given), gusting
    if (windOverride) windW.copy(windOverride);
    else windW.copy(windBase).multiplyScalar(ZIP_V3_WIND.strength * (1 + ZIP_V3_WIND.gust * Math.sin(t * ZIP_V3_WIND.gustHz * 6.283) * Math.sin(t * ZIP_V3_WIND.gustHz * 2.7 + 1.3)));
    const kk = 1 - Math.exp(-dt * 2.5);
    crownLift += (crownLiftWant - crownLift) * kk; crownBright += (crownBrightWant - crownBright) * kk; ringK += (ringWant - ringK) * kk;
    if (!reduced) {
      // the kick: up and back from his face for a moment, then the springs settle it
      kickDir.set(0, FO.kickUp, 1).applyQuaternion(root.getWorldQuaternion(eyeQ)).normalize();
      crownW.copy(windW).addScaledVector(vel, -FO.crownDrag).addScaledVector(kickDir, FO.kick * kickK);
      kickK = Math.max(0, kickK - dt / FO.kickSecs);
      airW.copy(windW).addScaledVector(vel, -FO.scarfDrag);
      crownChains.update(dt, crownW, crownLift);
      scarfChains.update(dt, airW, 0);
    }
    // the face: the feeling's shapes, flowing; a blink every few seconds
    // a blink: down, held shut a moment, up (long enough to be seen at 3 m); slower when a look is held
    const held = !!(expr?.still != null && exprT > expr.still);
    const be = expr?.blinkEvery ?? [2.5, 6.5];
    blinkT -= dt; if (blinkT <= 0) { blinkK = 1; blinkT = be[0] + Math.random() * (be[1] - be[0]); }
    const bu = 1 - blinkK, half = (LD.blink - LD.hold) / 2 / LD.blink, bl = blinkK <= 0 ? 0 : bu < half ? Math.sin(bu / half * Math.PI / 2) : bu < 1 - half ? 1 : Math.sin((1 - bu) / half * Math.PI / 2);
    blinkK = Math.max(0, blinkK - dt / LD.blink);
    const fk = 1 - Math.exp(-dt * faceRate);
    // the upper lids follow the eyes down
    const follow = Math.max(0, -eyeNow.y) * LD.follow;
    let blinkSet = 0;
    for (const n of shapeNames) { shapeNow[n] += (shapeWant[n] - shapeNow[n]) * fk; const v = n === 'blink' ? Math.min(1, Math.max(0, shapeNow[n] + follow) + bl * (1 - Math.max(0, shapeNow[n] + follow))) : shapeNow[n]; if (n === 'blink') blinkSet = v; setShape(n, Math.min(1, v + (spoke[n] ?? 0))); }   // (task ZT1: spoke)
    // (v4) the upper lids are bones: the blink (and each side's own), narrowed by a squint, lifted by `wide`
    for (const L of lidBones) {
      const w = Math.max(0, Math.min(1, blinkSet + (shapeNow[L.side] ?? 0) + (shapeNow.squint ?? 0) * LS.squint - (shapeNow.wide ?? 0) * LS.wide));
      // (r5) the lid rests `hide` of its turn out of sight: that part is crossed at once, so w is how much of the eye it covers
      L.b.quaternion.copy(lidQ.setFromAxisAngle(XAX, -L.close * (w > .002 ? L.hide + (1 - L.hide) * w : 0)));
    }
    // (task ZM1) lids that slide: the blink, each side's own, a squint and `wide` are one distance down the ball, never past shut
    if (opts.lidSlide) for (const S of ['L', 'R'] as const) {   // (task ZM1)
      const sq = Math.min(1, (shapeNow.squint ?? 0) + (spoke.squint ?? 0)) * (1 - blinkSet), wd = Math.min(1, (shapeNow.wide ?? 0) + (spoke.wide ?? 0)) * (1 - blinkSet), own = Math.max(0, Math.min(shapeNow['blink' + S] ?? 0, 1 - blinkSet - sq * opts.lidSlide.squint)), c = Math.max(0, Math.min(1, blinkSet + own + sq * opts.lidSlide.squint - wd * opts.lidSlide.wide));   // (task ZM1)
      setShape('squint', sq); setShape('wide', wd); setShape('blink' + S, own); setShape('lidMid' + S, 4 * c * (1 - c));   // (task ZM1)
    }   // (task ZM1)
    // (LS1) a recorded line's mouth over the feeling's: it eases in as he starts and out when he stops
    lipK += ((lipW && !muted ? 1 : 0) - lipK) * (1 - Math.exp(-dt * 12));
    if (lipW) { mapMouth(lipW, MOUTH, lipOut); if (take && 'open' in lipOut) lipOut.open *= take.speak.jaw; }   // (task ZT1)
    // (AN2) at a closure (P, B, M) the feeling's own open mouth (delight's) gives way too, or the smile stays open on a P
    const shut = lipW ? lipW.closed : 0;
    if (lipK > .001) for (const n in lipOut) if (n in shapeNow) setShape(n, Math.min(1, shapeNow[n] * (1 - lipK * (n === 'open' ? .6 + .4 * shut : .6)) + lipOut[n] * lipK));
    // the eyes: where they are told to look (look), else an easy glance now and then; a quick turn, as eyes move
    // (task AN1) his own glances and looks come from the gaze (zip-motion): the eyes jump first, the head follows
    if (eyeHold) eyeAim.copy(eyeHold);
    else if (expr?.eyes && (held || exprT < 1.2 || expr.still == null)) eyeAim.set(expr.eyes[0], expr.eyes[1]);
    else if (!held) eyeAim.set(T.MathUtils.clamp(-mf.eyeYaw / E.yaw, -1, 1), T.MathUtils.clamp(mf.eyePitch / E.pitch, -1, 1));
    if (mf.blink && blinkK <= 0 && !reduced) blinkK = 1;
    eyeNow.lerp(eyeAim, 1 - Math.exp(-dt * E.speed));
    // in a turn the eyes go first (toward the turn), the head after them (zip-motion's lead), the body last
    const ex = T.MathUtils.clamp(eyeNow.x - (reduced ? 0 : mf.lead / ZIP_V3_MOVE.leadMax) * E.lead * 2, -1, 1);
    eyeE.set(eyeNow.y * E.pitch, -ex * E.yaw, 0); eyeQ.setFromEuler(eyeE);
    const verge = (E as { verge?: number }).verge;     // (v4 only: v3 keeps its eyes as they were)
    eyeBones.forEach((b, i) => { if (verge == null) { b.quaternion.copy(eyeQ); return; } vergeQ.setFromAxisAngle(YAX, -eyeSide[i] * verge); b.quaternion.copy(eyeQ).multiply(vergeQ).multiply(eyeRest[i]); });
    pat.update(dt, reduced); /* (task ZM1, MF2-R27: with 0 his chest kept the last feeling's light for good) */ cells?.update(dt, mf.s, vel, windW, reduced, pat.glow);   // (task ZN1)
    crownLight.col.value.copy(pat.colour); crownLight.k.value = crownBright * (opts.crownGlow ?? .5) * (.6 + .4 * pat.glow) * (cells ? 1 - cells.skin.state.grey * (1 - cells.back) : 1);   // (task ZN1)
    pulseK = Math.max(0, pulseK - dt * 2);
    // (the ring's colour goes to the material it wears now: the near fade gives him copies) (task ZM1, CR3b-10)
    ((meshes.ZipRing?.material as T.MeshBasicMaterial | undefined) ?? ringMat).color.copy(ringBase).lerp(pat.colour, .35).multiplyScalar(ringK * (1 + pulseK * 1.5));
    // (task ZM1, HA1-D1) last, his bones as they now stand: each frame they go back to rest and are walked once above with the lids open, and
    // kit/world-walk.ts then passes over a bone set to the same turn as the frame before: held shut or held aside, his eyes were drawn at rest
    root.updateMatrixWorld(true);   // (task ZM1)
  }

  const forms = { chest: 0, cage: 0, wings: 0, signal: 0 };
  const v3: ZipV3Extra = {
    feel(name, secs = 1.2) { faceRate = 3 / Math.max(.15, secs); applyFeeling(name ? ZIP_V3_FEELING_OF[name] ?? name : 'calm', secs); },
    express(name, secs = .5) {
      const X = name ? EXPRESSIONS[name] ?? (name === 'firstMade' ? EXPRESSIONS.delight : null) : null, glad = (n: string | null) => n === 'delight' || n === 'firstMade';   // (task ZT1)
      if (name && !X) { console.warn('[zip] no expression', name); return; }
      if (glad(name) && !glad(exprName)) v3.react('start');   // (task ZT1)
      chosen = X; exprName = X ? name : null; faceRate = 3 / Math.max(.12, secs);
      if (!blinkK) blinkT = Math.max(blinkT, 1);          // (r5: no blink in the new face's first second: it lands first)
      if (X?.kick) kickK = Math.max(kickK, X.kick);
      if (X?.eyes) glanceT = 2.5;
      applyFeeling(feeling, secs);
    },
    take(n) { take = ZIP_TAKES[n] ?? null; EXPRESSIONS = { ...PLAIN, ...take?.say }; if (exprName) chosen = EXPRESSIONS[exprName] ?? (exprName === 'firstMade' ? EXPRESSIONS.delight : null); applyFeeling(feeling, .3); },   // (task ZT1)
    mouth(w) { lipW = w; },
    voice(taken) { if (muted === taken) return; muted = taken; pat.mute(taken ? 1 : 0); cells?.voice(taken); /* (task ZN1) */ applyFeeling(feeling, .8); if (!taken) pulseK = 1; else v3.react('flinch'); },
    settleTurn() { motion.settleTurn(); },
    act(name, o) { motion.act(name, o); },
    react(name) {
      const R = ZIP_V3_REACT[name]; if (!R) return;
      const f = REACT_FILE[name];
      if (f && !findClip(R.clip)) { void useClipFiles(f).then(() => motion.act(R.clip, R)); return; }
      motion.act(R.clip, R);
    },
    making(at, big) { cells?.making(at, big); }, makingTold() { cells?.senses.direct(); }, gather(s = 3, f, land = true) { if (AC && land && !stillNow && findClip(AC.land.clip)) motion.act(AC.land.clip, { ...AC.land, speed: AC.land.crouch / Math.max(1, s) }); return cells?.gather(s, f) ?? Promise.resolve(); }, scatter(s, f) { return cells?.scatter(s, f) ?? Promise.resolve(); }, form(k, s) { cells?.form(k, s); }, body: cells,   // (task ZN1)   // (task ZM1)
    unlock(id) { const A = ZIP_V3_ABILITIES[id]; if (!A || unlocked.includes(id)) return; unlocked.push(id); formLift += A.crownLift ?? 0; marks(); applyFeeling(feeling, .8); },
    wind(w) { windOverride = w ? new T.Vector3(...w) : null; },
    look(x, y = 0) { eyeHold = x == null ? null : new T.Vector2(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))); },
    state() { return { feeling, expression: exprName, acting: motion.acting.name, muted, unlocked: [...unlocked], crown: crownChains.bends(), scarf: scarfChains.bends(), height: info.height }; },
  };
  return {
    root, skeleton, bones: bones as ZipRig['bones'], mixer, actions, update,
    wave: () => motion.play('Wave'), cheer: () => motion.play('Cheer'),
    lookAt: (w: T.Vector3 | null) => { lookOn = !!w; if (w) lookW.copy(w); motion.lookAt(w); },   // (task ZT1)
    feel: (n: string | null) => v3.feel(n),
    /** (v3) no shape-shifting yet: abilities come through `v3.unlock` */
    shift: () => { },
    pulse: (kk = 1) => { pulseK = Math.max(pulseK, kk); },
    signalNote: () => { pulseK = Math.max(pulseK, .6); },
    get forms() { return forms as ZipRig['forms']; },
    /** (v3) the Peal's bells on his scarf are not built yet */
    charms: () => { },
    view: (h, f) => { cells?.motes.view(h, f); },   // (task ZN1)
    useClips(list) { install(list.map(c => c.name === 'Idle' && ownIdle ? ownIdle : c).map(adapt)); },   // (task ZM1)
    v3,
  };
}
