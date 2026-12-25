import * as T from 'three';
import { loaderFor } from '../kit/kit';
import { proceduralClips } from '../zip-rig';
import { createFace, faceCue, addFeelings, type Face } from '../kit/face-rig';
import { createActing, applyPose, type Acting, type Performance, type Turn } from '../kit/acting';
import type { Townsperson } from '../townsfolk-rig';
import { standInLight } from '../kit/live-shadow';   // (task FG1)
import type { PersonRig, V3 } from './person-rig';
import { MIRA_RIG } from './rigs/mira';
import { ELDER_RIG } from './rigs/elder';
import { BAKER_RIG } from './rigs/baker';
import { GARDENER_RIG } from './rigs/gardener';
import { TUNER_RIG } from './rigs/tuner';
import { WEAVER_RIG } from './rigs/weaver';
import { KITER_RIG } from './rigs/kiter';
import { CHILD_RIG } from './rigs/child';
import { TWISTS_RIG } from './rigs/twists';
import { BRAID_RIG } from './rigs/braid';
import { TOPKNOT_RIG } from './rigs/topknot';
import { CLOUD_RIG } from './rigs/cloud';
import { SEAGREEN_RIG } from './rigs/seagreen';
import { TAILS_RIG } from './rigs/tails';
import { PEOPLE_LOOK, PEOPLE_FACE, TOWN_FACE, PEOPLE_MOTIONS, PEOPLE_CLOTH, PEOPLE_LIFE, PEOPLE_GAZE, PEOPLE_CLIP_MOTIONS, PEOPLE_MESHY, PEOPLE_PALETTE, PEOPLE_SHRUG, PEOPLE_HANDS, PEOPLE_PLANTS /* (task MF2) */, HOLD /* (task MF2) */, townLife, type LaidHand, type Motion } from './people-acting';
import { layHand, reachTwoBone /* (task MF2) */, GAZE /* (task MF2) */, type HandShape } from '../kit/motion-layers';   // (task MR1)
import { useClipFiles } from './clip-library';
import { createBodyMotion, type PlayOpts, type OverOpts } from './body-motion';
import { nextPiece, type Piece } from './repertoire';
import { mapMouth } from '../kit/lipsync';
import { PEOPLE_MOUTH } from '../worlds/first-words-mouths';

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

export type Who = 'mira' | 'elder' | TownWho;
/** (task PM2) the town's five, made by Meshy from the agreed concept sheet (authoring/characters/people/build_meshy_person.py) */
export type TownWho = 'baker' | 'gardener' | 'tuner' | 'weaver' | 'kiter' | 'child' | YoungWho;
/** (task PM3) the six younger townspeople (sheet 57): twists (a tall lean man), braid (a small sturdy woman), topknot (a
 *  broad bearded man), cloud (a slim woman, a round cloud of hair), seagreen (chin-length sea-green hair), tails (a tall
 *  strong woman, long thin braids) */
export type YoungWho = 'twists' | 'braid' | 'topknot' | 'cloud' | 'seagreen' | 'tails';
export const YOUNG_WHO: YoungWho[] = ['twists', 'braid', 'topknot', 'cloud', 'seagreen', 'tails'];
export const TOWN_WHO: TownWho[] = ['baker', 'gardener', 'tuner', 'weaver', 'kiter'];
/** (task PM3) the child of the scarf, made by Meshy from our three-view sheet (the sixth; not in the adults' turn above) */
export const CHILD_WHO: TownWho = 'child';
/** the real people are on unless the address says `people=kit` (the body kit's figures, for an A/B) */
export const realPeopleOn = () => new URLSearchParams(location.search).get('people') !== 'kit';
const RIGS: Record<Who, PersonRig> = { mira: MIRA_RIG, elder: ELDER_RIG, baker: BAKER_RIG, gardener: GARDENER_RIG, tuner: TUNER_RIG, weaver: WEAVER_RIG, kiter: KITER_RIG, child: CHILD_RIG,
  twists: TWISTS_RIG, braid: BRAID_RIG, topknot: TOPKNOT_RIG, cloud: CLOUD_RIG, seagreen: SEAGREEN_RIG, tails: TAILS_RIG };
/** (task PM2) how one of the town is set apart from the others made from the same model: their cloth's tint (a turn of
 *  the hue, 0 … 1 of the circle; the saturation and value scaled; the skin, hair and face keep their paint), their size */
export interface PersonVariant { tint?: [number, number, number] | null; scale?: number; shadow?: boolean;
  /** (task PM3) their own pace: every clip they play runs at this speed (a child quicker, an old one slower) */
  pace?: number }
const ZIP_HIP = .74;

/** (task MR1) what a scene directs of a person while it plays (`root.userData.directed`): it has the last word over whatever else asks
 *  for their motion, look or feeling. A field left out is not directed */
export interface Directed { motion?: Motion | null; look?: T.Vector3 | null; feel?: string | null }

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
  /** (task AN1) a captured clip by name, acted over the standing one (any of the shared library's, the acting file's
   *  loaded on first use); null: back to standing. Dead-blended in and out (people/body-motion.ts) */
  play(name: string | null, o?: PlayOpts): void;
  /** (task AN3) their own standing clip (a recorded idle, their half of a conversation, a lean), looped whenever they
   *  stand and nothing else is acted (a scene's play() or motion() goes over it and it comes back after; walking, emptied
   *  or a motion stops it); null: the base clip alone. (task AN4) or a repertoire: pieces chained with varied holds and
   *  paces, never the same piece twice running (people/repertoire.ts) */
  idle(name: string | Piece[] | null, o?: PlayOpts): void;
  /** (probes, task AN5 r2) the repertoire's next piece now: the one with this clip, if their posture allows it */
  nextIs?(clip: string): void;
  /** (task AN4) a clip's upper body over what they do (body-motion over) */
  over(name: string | null, o?: OverOpts): void;
  readonly overing: string | null;
  /** (task AN1) the clip acted now, how far in (s), and whether a held one has reached its end */
  readonly acting: { name: string | null; t: number; done: boolean };
  readonly watching: T.Vector3 | null;
  /** (probes) the painted lids held at this much closed (null: their own blinking) */
  lidHold: number | null;
  /** (task PM3, the casting's checks) how this one is set apart: tint, size, pace */
  readonly variant: PersonVariant;
}

/** the file's frame to the townsfolk's: turned half round about y */
const toBody = (v: V3, out = new T.Vector3()) => out.set(-v[0], v[1], -v[2]);

/** three's Material.clone drops onBeforeCompile and the cache key; the court's near-lens fade clones materials */
function keepOnClone(m: T.Material) {
  const clone = m.clone.bind(m);
  m.clone = () => { const c = clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; keepOnClone(c); return c; };
}

/** a painted Lambert like the town's people: a soft self-light and rim, and the colour leaving under the Warden */
function painted(o: { map?: T.Texture | null; normalMap?: T.Texture | null; key: string; drain: { value: number }; fill: number; rim: number; roughEyes?: boolean;
  /** (task PM2) the cloth's tint (hue turn, saturation and value scales) where the model's cloth mask says; both sides drawn */
  tint?: { value: T.Vector3 } | null; side?: T.Side }) {
  const m = new T.MeshLambertMaterial({ map: o.map ?? null, normalMap: o.normalMap ?? null, side: o.side ?? T.FrontSide });
  const tinted = !!o.tint;
  if (m.map) { m.map.anisotropy = 8; m.map.colorSpace = T.SRGBColorSpace; }
  if (m.normalMap) m.normalScale.setScalar(PEOPLE_LOOK.normalScale);
  m.onBeforeCompile = sh => {
    sh.uniforms.uDrain = o.drain;
    if (tinted) {
      sh.uniforms.uTint = o.tint!;
      sh.vertexShader = 'attribute float clothMask;\nvarying float vCloth;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCloth = clothMask;');
    }
    sh.fragmentShader = 'uniform float uDrain;\n' + (tinted ? 'uniform vec3 uTint;\nvarying float vCloth;\n' : '') + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${tinted ? TINT_GLSL : ''}
        { float vlL = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(vlL) * vec3(.97, .98, 1.03), uDrain); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float rimK = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
          totalEmissiveRadiance += diffuseColor.rgb * ${o.fill.toFixed(3)} + (diffuseColor.rgb * .5 + vec3(.5, .47, .42)) * pow(rimK, 3.) * ${o.rim.toFixed(3)}; }`);
  };
  m.customProgramCacheKey = () => 'vl-person-' + o.key + (tinted ? '-tint' : '');
  keepOnClone(m);
  return m;
}

/** (task PM2) the cloth's tint: the colour to hue, saturation, value; turned and scaled; back; mixed in by the mask */
const [G0, G1] = PEOPLE_PALETTE.green.map(v => v.toFixed(3)), GS = PEOPLE_PALETTE.greenSat.toFixed(3);
const TINT_GLSL = `if (vCloth > .002) { vec3 c = diffuseColor.rgb;
  vec4 K = vec4(0., -1. / 3., 2. / 3., -1.); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y); vec3 hsv = vec3(abs(q.z + (q.w - q.y) / (6. * d + 1e-10)), d / (q.x + 1e-10), q.x);
  hsv.x = fract(hsv.x + uTint.x); hsv.y = clamp(hsv.y * uTint.y, 0., 1.); hsv.z *= uTint.z;
  /* (task PM3) painting 34 has no green but leaves: a turned cloth that lands there is greyed (never neon) */
  if (abs(uTint.x) > .001) { float gk = smoothstep(${G0}, ${G0} + .04, hsv.x) * (1. - smoothstep(${G1} - .04, ${G1}, hsv.x)); hsv.y = mix(hsv.y, min(hsv.y, ${GS}), gk); }
  vec3 rgb = hsv.z * mix(vec3(1.), clamp(abs(fract(hsv.xxx + vec3(1., 2. / 3., 1. / 3.)) * 6. - 3.) - 1., 0., 1.), hsv.y);
  diffuseColor.rgb = mix(c, rgb, vCloth); }`;

const files = new Map<Who, Promise<T.Object3D>>();
function loadFile(who: Who) {
  let p = files.get(who);
  if (!p) {    // (task MI1)
      // (task MI1) a lost request is asked again, five times, 4 s apart; then it is told once (Mira's own scene says so on the screen: nothing goes on without her)
      const url = `/characters/${who}.glb`, W = window as unknown as { __vlPeopleLost?: Set<string> }, lost = (W.__vlPeopleLost ??= new Set());   // (task MI1)
      const ask = (n: number): Promise<T.Object3D> => loaderFor().loadAsync(url).then(g => g.scene).catch(e => {   // (task MI1)
        if (n === 5) { lost.add(who); console.error(`[people] ${url} could not be loaded`, e); throw e; }   // (task MI1)
        return new Promise(r => setTimeout(r, 4000)).then(() => ask(n + 1)); });   // (task MI1)
      p = ask(0); files.set(who, p); }   // (task MI1)
  return p;
}
const madeGeo = new Map<Who, T.BufferGeometry[]>();
/** (task PM2) the time the real people's updates take (ms, summed; probes read window.__vlPeopleTime) */
export const PEOPLE_TIME = { ms: 0, calls: 0 };
/** (task PM2) the distances (m, from the lens) past which a person's bones are set 30 and 20 times a second */
/** (task AN4) `plod=0`: the people's level of detail as it was before AN4 (A/B: off screen past 18 m at 10 Hz, every
 *  distance's feet locked) */
const PLOD = typeof location === 'undefined' || new URLSearchParams(location.search).get('plod') !== '0';
export const PEOPLE_LOD = { near: 7, far: 12,
  /** (task AN4) past `farther` m, 15 a second; unseen (not drawn for 250 ms) or past `off` m, `offHz` a second; the feet
   *  held down (two-bone solves) only within `feet` m, where a sliding foot can be seen */
  farther: 18, off: 30, offHz: 6, feet: 10 };
(window as any).__vlPeopleTime = PEOPLE_TIME;
/** start loading the files early (the people are built before they arrive and appear when they do) */
export function preloadPeople(list: Who[] = ['mira', 'elder']) { for (const w of list) loadFile(w).catch(() => {}); }

/** a real person: `library` the shared clips (Idle, Talk, Stroll); `seed` their own rhythm */
export function buildRealPerson(who: Who, library: T.AnimationClip[], seed = 1, variant: PersonVariant = {}): RealPerson {
  const rig = RIGS[who], L = PEOPLE_LOOK, F = rig.painted ? TOWN_FACE : PEOPLE_FACE;
  let s = Math.floor(seed * 7919) % 2147483646 + 1; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const root = new T.Group(); root.name = 'Townsperson'; root.userData.fade = { halfW: .38, y0: 0, y1: rig.height + .1, dither: true };
  const body = new T.Group(); root.add(body); if (variant.scale && variant.scale !== 1) body.scale.setScalar(variant.scale);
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
  const lidClose = T.MathUtils.degToRad(rig.lidClose ?? 0) * F.lidOver;
  const curlAx = { L: toBody(rig.curl.L).normalize(), R: toBody(rig.curl.R).normalize() };

  // ── the colour leaving (shared by every material of this person) ──
  const drain = { value: 0 };
  const tint = variant.tint ? { value: new T.Vector3(...variant.tint) } : null; if (variant.tint) root.userData.tint = [...variant.tint];   // (task ZN1: what they wear, for Zip's side that faces them)
  let ready = false;
  const morph: { dict: Record<string, number>; inf: number[] }[] = [];
  loadFile(who).then(scene => {
    scene.updateMatrixWorld(true);
    const src: T.SkinnedMesh[] = []; scene.traverse(o => { if ((o as T.SkinnedMesh).isSkinnedMesh) src.push(o as T.SkinnedMesh); });
    if (!src.length) throw Error(`no skinned mesh in ${who}.glb`);
    const order = src[0].skeleton.bones.map(b => b.name).filter(n => bones[n]);
    const inv = order.map(n => new T.Matrix4().makeTranslation(-at[n].x, -at[n].y, -at[n].z));
    const skeleton = new T.Skeleton(order.map(n => bones[n]), inv);
    // (task PM2) the turned, re-indexed geometry is made once per model and shared by everyone made from it (a crowd)
    let made = madeGeo.get(who);
    if (!made) {
      made = src.map(sm => {
        const fileOrder = sm.skeleton.bones.map(b => b.name);
        const g = sm.geometry.clone(), mw = new T.Matrix4().makeRotationY(Math.PI).multiply(sm.matrixWorld); g.applyMatrix4(mw);
        // applyMatrix4 leaves the shapes alone: their offsets (relative) turn with the linear part, their normals likewise
        const lin = new T.Matrix3().setFromMatrix4(mw), nrm = new T.Matrix3().getNormalMatrix(mw);
        for (const a of (g.morphAttributes.position ?? []) as T.BufferAttribute[]) a.applyMatrix3(lin);
        for (const a of (g.morphAttributes.normal ?? []) as T.BufferAttribute[]) a.applyNormalMatrix(nrm);
        // the file's joint order may differ per piece: map its joints onto ours
        const si = g.getAttribute('skinIndex');
        for (let i = 0; i < si.count; i++) for (let c = 0; c < 4; c++) si.setComponent(i, c, Math.max(0, order.indexOf(fileOrder[si.getComponent(i, c)])));
        // (task PM2) the cloth mask (the file's vertex colour, red) as an attribute of its own; the colour itself is not drawn
        const col = g.getAttribute('color');
        if (col) { const mk = new Float32Array(col.count); for (let i = 0; i < col.count; i++) mk[i] = col.getX(i); g.setAttribute('clothMask', new T.BufferAttribute(mk, 1)); g.deleteAttribute('color'); }
        return g;
      });
      madeGeo.set(who, made);
    }
    src.forEach((sm, si0) => {
      const g = made![si0];
      const src0 = sm.material as T.MeshStandardMaterial, eyes = /Eyes$/.test(src0.name);
      const mat = eyes ? painted({ map: src0.map, key: who + '-eyes', drain, fill: L.eyeFill, rim: 0 })
        : painted({ map: src0.map, normalMap: src0.normalMap, key: rig.painted ? 'town' : who, drain, fill: L.fill, rim: L.rim,
            tint: g.getAttribute('clothMask') ? tint ?? { value: new T.Vector3(0, 1, 1) } : null, side: rig.painted ? T.DoubleSide : T.FrontSide });
      const m = new T.SkinnedMesh(g, mat); m.name = who + (eyes ? '-eyes' : '');
      m.castShadow = !eyes && variant.shadow !== false; m.receiveShadow = false;
      standInLight(m, { own: variant.shadow === false ? .1 : 1, hold: .2, apart: .05, face: [rig.height * .74, rig.height * .84] });   // (task FG1) shade falls on them. 1 m: past their own old shadow in the kept map (a walker is not in it)
      m.frustumCulled = true; m.boundingSphere = new T.Sphere(new T.Vector3(0, rig.height * .55, 0), rig.height * .8);
      if (sm.morphTargetDictionary && sm.morphTargetInfluences) {
        m.morphTargetDictionary = { ...sm.morphTargetDictionary }; m.morphTargetInfluences = sm.morphTargetInfluences.map(() => 0);
        morph.push({ dict: m.morphTargetDictionary, inf: m.morphTargetInfluences });
      }
      body.add(m); m.bind(skeleton, new T.Matrix4()); if (!eyes) seenBy(m);
    });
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
  const lipOut: Record<string, number> = {};
  // (task MF1) the shapes a feeling adds on a face that has them (PEOPLE_FACE.shapes), eased; and the smile's drift
  const extra: Record<string, number> = {}; for (const f of Object.values(F.shapes)) for (const n of Object.keys(f)) if (rig.shapes.includes(n)) extra[n] = 0;
  const skinLid = !rig.painted && rig.shapes.includes('blinkMid');   // (task MF2)
  const lively = rig.shapes.includes('firm'), smilePh = lively ? [seed * 1.7, seed * 2.9] : [0, 0]; let smileK = 1, smileT = 0;

  // ── clips ──
  const k = rig.hips / ZIP_HIP;
  const adapt = (c: T.AnimationClip) => {
    const cl = c.clone(); cl.tracks = cl.tracks.filter(t => bones[t.name.split('.')[0]]);
    for (const t of cl.tracks) if (t.name === 'Hips.position') { const v = t.values; for (let i = 0; i < v.length; i += 3) { v[i] *= k; v[i + 1] = rig.hips + (v[i + 1] - ZIP_HIP) * k; v[i + 2] *= k; } }
    return cl;
  };
  const clips = [...library.filter(c => ['Idle', 'Talk', 'Stroll'].includes(c.name)).map(adapt), ...proceduralClips(bones).filter(c => c.name === 'Wave')];
  // (task AN1) the clips played by people/body-motion.ts: one standing clip, one acted clip over it, dead-blended; the
  // breath, shift and stance of their own; feet that stay down; eyes that lead the head
  const order = names.map(n => bones[n]);
  const bm = createBodyMotion({ root, body, bones, order, clips, adapt, rnd, skip: ['Wave'], more: library, gaze: PEOPLE_GAZE,
    life: who === 'mira' || who === 'elder' ? { ...PEOPLE_LIFE[who], phase: rnd(), side: (PEOPLE_LIFE[who].side ?? 1) * (rnd() < .5 ? 1 : -1) } : townLife(rnd) });
  const { actions } = bm; actions.Wave?.setLoop(T.LoopOnce, 1);
  if (variant.pace && variant.pace !== 1) bm.mixer.timeScale = variant.pace;   // (task PM3: their own pace)
  let waving: T.AnimationAction | null = null, standK = 1;

  // ── motions ──
  const acts = new Map<Motion, Acting>();
  let motionName: Motion | null = null, motionK = 0, motionT = 0, lastMotion: Motion | null = null;
  const actOf = (n: Motion) => { let a = acts.get(n); if (!a) { a = createActing(PEOPLE_MOTIONS[n] as Performance, rnd()); acts.set(n, a); } return a; };

  // ── state ──
  void useClipFiles('feel', 'talk');   // (task AN2: emptied, the greeting)
  let wasEmpty = false;
  // (task AN4) their repertoire (people/repertoire.ts): the list, the piece on now (its clip; null: none started), how long
  // it is on, when a once-piece reached its end, the index played last; `force`: a new list was given, change now
  let rep: Piece[] | null = null, repClip: string | null = null, repT = 0, repSecs = 0, repOnce = false, repDone = -1, repLast = -1, repForce = false, repWant: string | null = null;
  const ours = (n: string | null) => !!n && n === repClip;
  let repFrom: number | null = null, posture: string | undefined;
  let looking = false, felt: string | null = null, emptyK = 0, curlWant: [number | null, number | null] = [null, null];
  const curlNow = [F.curlRest, F.curlRest];
  const look = new T.Vector3(), lp = new T.Vector3(), np = new T.Vector3(), tmp = new T.Vector3();
  const q = new T.Quaternion(), e = new T.Euler(), ax = new T.Vector3();
  // (task MR1) the hands laid by a motion (PEOPLE_HANDS), eased on and off; each hand's own shape from the rig at rest
  const directed = () => root.userData.directed as Directed | undefined;
  const hands = (['L', 'R'] as const).map(X => ({ X, k: 0, hold: null as LaidHand | null, shape: at['Fingers' + X] ? (() => {
    const f = at['FingerTips' + X].clone().sub(at['Hand' + X]).normalize(); return { fingers: f, palm: curlAx[X].clone().cross(f).normalize(), reach: .062 * rig.height / 1.65 } as HandShape; })() : null }));
  const breathRate = 1.3 + rnd() * .4; let breath = rnd() * 6, eyeX = 0, eyeY = 0, clipMotion: Motion | null = null;
  const soulWant = new T.Vector2(), soulNow = new T.Vector2();
  const sway = PEOPLE_CLOTH, clothA = rig.cloth.map(() => 0), clothV = rig.cloth.map(() => 0); let lastYaw = 0, swayT = rnd() * 20;
  let shrugK = 0, shrugOn = false; const armRest = (['UpperArmL', 'UpperArmR'] as const).filter(n => bones[n]).map(n => [bones[n], bones[n].position.clone()] as [T.Bone, T.Vector3]);
  let offer = 0; const present = new T.Quaternion().setFromEuler(new T.Euler(.98, 0, .12)), unfold = new T.Quaternion().setFromEuler(new T.Euler(1.21, 0, 0));
  let seenAt = performance.now(), camDist = 0, owed = (seed % 7) / 7 * .05;   // (PM2: each on its own beat when set less often)
  // drawn this moment (the body's onBeforeRender, once loaded): a person off screen or far off is moved at 10 Hz
  const seenBy = (m: T.Object3D) => { m.onBeforeRender = (_r, _s, cam) => { seenAt = performance.now(); camDist = cam.position.distanceTo(root.getWorldPosition(seenP)); }; };
  const seenP = new T.Vector3();

  const me: RealPerson = {
    who, root, head, headTop, face, speaker: null, saying: null, bones, act: null, headScale: 1, variant,
    get ready() { return ready; },
    get playing() { return { name: motionName, t: motionT }; },
    get acting() { return bm.acting; },
    soul(w, d) { soulWant.set(w, d); },
    feel(n) { felt = n; },
    setBase(n) { bm.setBase(n); },
    wave() { const a = actions.Wave; if (!a) return; a.reset(); a.fadeIn(.2); a.play(); waving = a; },
    lookAt(p) { const d = directed(); if (d?.look !== undefined) p = d.look; /* (task MR1) */ looking = !!p; if (p) look.copy(p); },
    get watching() { return looking ? look : null; },
    lidHold: null,   // (probes) where their eyes are asked to go
    play(n, o) { clipMotion = null; bm.play(n, o); },
    idle(n, o = {}) {
      if (!n) { if (ours(bm.acting.name)) bm.play(null, { blend: o.blend ?? .6 }); bm.over(null); rep = null; repClip = null; return; }
      // a single clip (AN3): looped for ever at its pace, from where it was asked to start
      rep = typeof n === 'string' ? [{ clip: n, hold: [1e9, 1e9], pace: [o.speed ?? 1, o.speed ?? 1], blend: [o.blend ?? .6, o.blend ?? .6], anywhere: false }] : n;
      if (typeof n === 'string') repFrom = o.from ?? 0; else repFrom = null;
      repLast = -1; repForce = true; posture = n && typeof n !== 'string' ? n.find(x => x.at)?.at : undefined;
    },
    nextIs(c) { repWant = c; repForce = true; },
    over(n, o) { bm.over(n, o); },
    get overing() { return bm.overing; },
    motion(n) {
      { const d = directed(); if (d?.motion !== undefined) n = d.motion; }   // (task MR1)
      if (n === motionName) return; motionName = n; if (n) { lastMotion = n; actOf(n).restart(); motionT = 0; }
      // (task AN1) a motion acted on a captured clip: the clip, with its coded pose laid lighter over it
      const C = n ? PEOPLE_CLIP_MOTIONS[n] : null;
      if (C) { clipMotion = n; bm.play(C.clip, C.opts); } else if (clipMotion) { clipMotion = null; bm.play(null); }
    },
    curl(l, r) { curlWant = [l, r]; },
    eyesAt(out) { return head.localToWorld(out.set(0, rig.eyes.L[1] - at.Head.y, -rig.eyes.L[2] - at.Head.z)); },
    update(dt, moving, reduced, still = 0) { const t0 = performance.now(); try { update(dt, moving, reduced, still); } finally { PEOPLE_TIME.ms += performance.now() - t0; PEOPLE_TIME.calls++; } },
  };
  // (task MF2, R26) with less motion the feet are not held (nothing moves over them), so a pose that sets them apart is set on the ground here: each ankle at its height at rest, the sole flat
  const footAt = new T.Vector3(), kneeTo = new T.Vector3(), rootQ = new T.Quaternion(), lowQ = new T.Quaternion();
  const plant = () => { body.getWorldQuaternion(rootQ); for (const X of ['L', 'R']) { const up = bones['UpperLeg' + X], low = bones['LowerLeg' + X], foot = bones['Foot' + X]; if (!up || !low || !foot) continue;
    body.worldToLocal(foot.getWorldPosition(footAt)).setY(at['Foot' + X].y); body.localToWorld(footAt); reachTwoBone(up, low, foot, footAt, kneeTo.set(0, 0, -1).applyQuaternion(rootQ));
    foot.quaternion.copy(low.getWorldQuaternion(lowQ).invert().multiply(rootQ)); } };
  function update(dt: number, moving: number, reduced: boolean, still = 0) {
    {
      owed += dt;
      if (PLOD) {
        if ((performance.now() - seenAt > 250 || camDist > PEOPLE_LOD.off) && owed < 1 / PEOPLE_LOD.offHz) return;
        if (camDist > PEOPLE_LOD.farther && owed < 1 / 15) return;
      } else if ((performance.now() - seenAt > 250 || camDist > 18) && owed < .1) return;
      // (task PM2) a crowd of them: further off, their bones are set less often (each on its own beat): 30 a second past
      // PEOPLE_LOD.near metres, 20 past PEOPLE_LOD.far; up close every frame (their roots move every frame regardless)
      if (camDist > PEOPLE_LOD.near && owed < (camDist > PEOPLE_LOD.far ? 1 / 20 : 1 / 30)) return;
      dt = Math.min(owed, PLOD ? .2 : .1); owed = 0;
      soulNow.x += (soulWant.x - soulNow.x) * Math.min(1, dt * 2.2); soulNow.y += (soulWant.y - soulNow.y) * Math.min(1, dt * 1.2);
      drain.value = soulNow.y;
      // emptied: the colour gone and the voice with it (the court's 'gone', the Warden's drain)
      emptyK = T.MathUtils.damp(emptyK, Math.max(soulNow.y, soulNow.x * .8) > F.emptyAt ? 1 : 0, 1.6, dt);
      // (task AN2) emptied: once, a slow turn round on the spot (none while a motion of the scene's is on); back with the colour
      if (emptyK > .5 !== wasEmpty) { wasEmpty = emptyK > .5; const E = PEOPLE_MESHY.emptied;
        // (task AN5 r2) one held in fear by the Warden's arrival (open palms, a hand at the chest) lets it go into the emptied turn
        // too (held, it read as a welcome); one sitting on the floor stays sitting
        const ud = root.userData;
        if (wasEmpty && !motionName && !ud.fearFloor && (!bm.acting.name || ours(bm.acting.name) || ud.fear)) bm.play(E.clip, E.opts); else if (!wasEmpty && bm.acting.name === E.clip) bm.play(null, { blend: .8 }); }
      // (task AN3) their own standing clip: on while they stand and nothing else is acted; off when they walk. (task AN4) a
      // repertoire: when a piece's time is up (a loop's hold; a once-piece's end and its stay there) the next, never the same
      if (rep) {
        const name = bm.acting.name;
        if (ours(name) && (moving >= .05 || motionName)) { bm.play(null, { blend: .4 }); bm.over(null); repClip = null; }
        else if (!motionName && !wasEmpty && moving < .05) {
          let due = false;
          if (!name) due = repClip !== '' || repForce || (repT += dt) >= repSecs;
          else if (ours(name)) {
            repT += dt;
            if (repOnce) { if (bm.acting.done && repDone < 0) repDone = repT; due = (repDone >= 0 && repT - repDone >= repSecs) || repT > 40; }
            else due = repT >= repSecs;
            due ||= repForce;
          }
          if (due) {
            let pick = nextPiece(rep, repLast, rnd, posture);
            for (let k = 0; repWant && k < 200 && pick.turn.piece.clip !== repWant; k++) pick = nextPiece(rep, repLast, rnd, posture);
            const { i, turn } = pick; repLast = i; repForce = false; repWant = null;
            if (turn.piece.to) posture = turn.piece.to;
            bm.over(turn.piece.over ?? null, turn.piece.over ? { speed: turn.piece.overPace ?? 1, loop: turn.piece.overLoop ?? true, blend: .7 } : { blend: .6 });
            repClip = turn.piece.clip; repT = 0; repSecs = turn.secs; repOnce = !!turn.piece.once; repDone = -1;
            if (repFrom != null && !repOnce) turn.opts.from = repFrom;
            if (repClip) bm.play(repClip, turn.opts); else if (name) bm.play(null, { blend: turn.opts.blend });
          }
        }
      }
      if (actions.Stroll) actions.Stroll.timeScale = T.MathUtils.clamp(moving / .9, .4, 1.3);
      if (waving && !waving.isRunning()) waving = null;
      // (task AN1) the clips, their changes dead-blended, and the life layer while they stand (less once emptied)
      standK = T.MathUtils.damp(standK, moving < .05 ? 1 : 0, 4, dt);
      const acted = bm.acting.name ? (bm.acting.done ? .55 : .35) : 1;   // (task AN4: a held last frame, the seated on the ground, breathes more)
      // (task MF2, R16) with less motion a body that stands is still, but one that walks moves its legs (it slid) and comes to rest after it
      const rest = reduced && moving < .05 && standK > .98;
      bm.pre(rest /* (task MF2) */ ? 0 : dt * (1 - emptyK * .7), still, reduced ? 0 : standK * acted * (1 - emptyK * .6) * (1 - still * .5), standK * (1 - emptyK) * (bm.acting.name ? 0 : 1), waving ? .35 : 1);
      if (me.headScale !== 1 || head.scale.x !== 1) head.scale.setScalar(me.headScale);
      // the motion (eased in and out), then the scene's own acting over it
      motionK = T.MathUtils.damp(motionK, motionName ? 1 : 0, motionName ? 3.2 : 2.2, dt);
      let curlM: [number, number] | null = null;
      const mn = motionName ?? lastMotion;
      if (mn && motionK > .002) {
        const A = actOf(mn); let f = A.tick(motionName && !reduced ? dt : 0);
        // (task MF2, R3) with less motion a pose that is held is there at once, at its last key (its clock stood at 0: the hand never rose)
        if (reduced && motionName && A.perf.secs >= HOLD) { const end = A.perf.keys[A.perf.keys.length - 1].at; if (f.t < end) f = A.tick(end - f.t); }
        motionT = f.t;
        const share = PEOPLE_CLIP_MOTIONS[mn]?.pose ?? 1;
        applyPose(bones, f.pose, motionK * share, f.hips);
        const cl = f.pose.Curl as Turn | undefined; if (cl) curlM = [cl[0], cl[1]];
      }
      if (emptyK > .002) applyPose(bones, PEOPLE_MOTIONS.emptied.keys[0].pose!, emptyK * (1 - motionK * .5));
      if (me.act) me.act(bones, dt);
      // (task AN4) a shrug lifts the shoulders: the upper arms' joints raised over the clip's window (no collarbones to turn)
      { const W = PEOPLE_SHRUG.clips[bm.acting.name ?? ''], u = W ? (bm.acting.t - W[0]) / (W[1] - W[0]) : -1;
        const want = u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0; shrugK += (want - shrugK) * Math.min(1, dt * 12);
        if (shrugK > 1e-3 || shrugOn) { shrugOn = shrugK > 1e-3; armRest.forEach(([b, r]) => b.position.set(r.x, r.y + shrugK * PEOPLE_SHRUG.lift, r.z)); } }
      offer = T.MathUtils.damp(offer, root.userData.offering || root.userData.answering ? 1 : 0, 7, dt);
      if (offer > .001 && !motionName) { bones.UpperArmR.quaternion.slerp(present, offer); bones.LowerArmR.quaternion.slerp(unfold, offer); }
      // (task AN1) the feet stay where they are down while the body moves over them
      if (reduced && motionName && motionK > .5 && PEOPLE_PLANTS.includes(motionName)) plant();   // (task MF2, R26)
      bm.feet(dt, reduced || (PLOD && camDist > PEOPLE_LOD.feet) ? 0 : standK, !!motionName && PEOPLE_PLANTS.includes(motionName) /* (task MF2, R7) */);
      // the look (kit/motion-layers.ts createGaze): the eyes go first, the head after them, the chest last; their own
      // glances when nobody is looked at; it follows less once emptied
      const follow = 1 - emptyK;
      if (looking && !reduced && follow > .05) {
        root.updateMatrixWorld(true); bones.Neck.getWorldPosition(tmp);
        root.worldToLocal(lp.copy(look)); root.worldToLocal(np.copy(tmp));
        const d = lp.sub(np); eyeX = T.MathUtils.clamp(Math.atan2(-d.x, -d.z), -1.6, 1.6); eyeY = T.MathUtils.clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -.7, .6);
        bm.gaze.look(eyeX, eyeY);
      } else bm.gaze.look(null);
      const own = bm.gaze.update(reduced ? 0 : dt, Math.max(still, emptyK));
      // (task MF2, R3) with less motion a look a scene directs is taken directly: the head's share and the eyes' rest of it, no spring
      let g = own; if (reduced && looking && follow > .05 && directed()?.look) {
        // (never root.updateMatrixWorld here: with nothing else moving, kit/world-walk.ts then took this half-made pose for the last one and her eyes stood out of her head)
        tmp.setFromMatrixPosition(bones.Neck.matrixWorld) /* (R14: her neck as last drawn; getWorldPosition recomposed it before its turn, and a third of the look was lost) */; root.worldToLocal(lp.copy(look)); lp.sub(root.worldToLocal(np.copy(tmp)));
        eyeX = T.MathUtils.clamp(Math.atan2(-lp.x, -lp.z), -1.6, 1.6); eyeY = T.MathUtils.clamp(Math.atan2(lp.y, Math.hypot(lp.x, lp.z)), -.7, .6);
        const hx = eyeX * GAZE.head, hy = eyeY * GAZE.head * .85;
        g = { eyeYaw: T.MathUtils.clamp(eyeX - hx, -GAZE.eyes[0], GAZE.eyes[0]), eyePitch: T.MathUtils.clamp(eyeY - hy, -GAZE.eyes[1], GAZE.eyes[1]), headYaw: hx, headPitch: hy, chestYaw: Math.sign(hx) * Math.max(0, Math.abs(hx) - GAZE.chestFrom) * GAZE.chest, blink: false };
      }
      const hy = T.MathUtils.clamp(g.headYaw, -1.1, 1.1) * follow, hp = T.MathUtils.clamp(g.headPitch, -.4, .3) * follow;
      head.quaternion.multiply(q.setFromEuler(e.set(hp, hy * .65, 0)));
      bones.Neck.quaternion.multiply(q.setFromEuler(e.set(0, hy * .35, 0)));
      if (g.chestYaw) bones.Chest.quaternion.multiply(q.setFromEuler(e.set(0, g.chestYaw * follow, 0)));
      breath += dt * breathRate * (1 - emptyK * .4);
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
        // (task AN4) in steps of at most 1/30 s (a seldom-moved person's long step would set the spring ringing ever wider)
        for (let k = 0, n = Math.ceil(dt * 30), h = dt / Math.max(1, n); k < n; k++) { clothV[i] += ((want - clothA[i]) * c.stiff - clothV[i] * c.damp) * h; clothA[i] += clothV[i] * h; }
        bones[n]?.quaternion.multiply(q.setFromAxisAngle(ax.set(1, 0, 0), clothA[i]));
      });
      // (task MR1) the hands a motion lays: after everything that moves the body under them, so they rise and fall with the breath
      for (const h of hands) { const want = motionName ? PEOPLE_HANDS[motionName]?.[h.X] : undefined; if (!h.shape) continue;
        if (want) { h.hold = want; h.k = Math.max(h.k, T.MathUtils.clamp((motionT - want.from) / (want.to - want.from), 0, 1)); } else if (h.k > 0) h.k = Math.max(0, h.k - dt / (h.hold?.off ?? 1));
        if (h.hold && h.k > 0) layHand(bones['UpperArm' + h.X], bones['LowerArm' + h.X], bones['Hand' + h.X], bones[h.hold.on], h.hold, h.shape, h.k * h.k * (3 - 2 * h.k)); }
      // the face: what they feel (or empty), the voice, then onto lids, eyes and shapes
      const cue = faceCue(me.saying ?? me.speaker);
      face.talk(emptyK > .5 ? 0 : cue?.talk ?? 0);
      const feeling = emptyK > .5 ? 'emptied' : directed()?.feel /* (task MR1) */ || (motionName && motionK > .5 && actOf(motionName).tick(0).feel) || cue?.feel || felt;
      face.feel(feeling);
      if (emptyK > .5) face.glance(0, -.35);
      else face.glance(-g.eyeYaw / F.eyeYaw, g.eyePitch / F.eyePitch + (looking ? .1 : 0));
      if (g.blink) face.blink();
      if (cue && cue.talk > .05 && !reduced) head.quaternion.multiply(q.setFromEuler(e.set(cue.talk * .05 * Math.sin(breath * 4.2), 0, 0)));
      face.tick(dt);
      const [blink, open, smile, browUp, browSad, gx, gy] = fv;
      const lid = T.MathUtils.clamp(blink + emptyK * F.heavy, -.3, 1);
      const shapesOf = feeling ? F.shapes[feeling] : undefined;
      for (const n in extra) extra[n] += ((shapesOf?.[n] ?? 0) - extra[n]) * Math.min(1, dt * F.shapeRate);
      const lidUp = (extra.eyeWide ?? 0) * F.lidUp * (1 - Math.max(0, lid));
      const yawE = -gx * F.eyeYaw * (1 - emptyK * .8), pitchE = gy * F.eyePitch;
      for (const eb of [eyeL, eyeR]) eb?.quaternion.setFromEuler(e.set(pitchE, yawE, 0, 'YXZ'));
      for (const lb of [lidL, lidR]) lb?.quaternion.setFromEuler(e.set(-Math.max(0, lid) * lidClose + Math.min(0, pitchE) * F.lidFollow + lidUp, yawE * .3, 0, 'YXZ'));
      if (!rig.painted && !skinLid) { const S = F.ballShut, k = 1 - (1 - S.to) * T.MathUtils.clamp((lid - S.from) / (1 - S.from), 0, 1); eyeL?.scale.setScalar(k); eyeR?.scale.setScalar(k); }   // (task MR1)
      // (task MF2, MR1-D4, D1222-41) lids that are the skin itself: `blink` brings it down with its lash line, `blinkMid` carries it round the ball on the way
      if (skinLid) { const s = me.lidHold ?? T.MathUtils.clamp(Math.max(0, lid) + Math.max(0, -pitchE) * F.lidFollow / Math.max(.1, lidClose), 0, 1); setShape('blink', s); setShape('blinkMid', 4 * s * (1 - s)); }
      // (task PM2) a painted face: the lids are a shape; the eyes, paint, stay; looking down lowers the lids a little
      if (rig.painted) setShape('blink', me.lidHold ?? T.MathUtils.clamp(Math.max(0, lid) + Math.max(0, -pitchE) * F.lidFollow * .8, 0, 1));
      let sm = smile + F.neutral;
      if (lively) {
        const S = F.smileLife; smileT += dt;
        const w = .5 + .25 * (Math.sin(smileT * S.rates[0] * 6.283 + smilePh[0]) + Math.sin(smileT * S.rates[1] * 6.283 + smilePh[1]));
        const want = cue && cue.talk > .05 ? S.talk : S.low + (1 - S.low) * w; smileK += (want - smileK) * Math.min(1, dt * S.rate);
        const smiling = T.MathUtils.clamp(1 + smile / .2, 0, 1); /* (her rest is the sculpt's own smile: it eases too) */ if (sm > 0) sm *= smileK;
        for (const n in extra) setShape(n, extra[n]);
        setShape('firm', Math.max(extra.firm ?? 0, smiling * (1 - smileK) / (1 - S.low) * S.firm));
      }
      setShape('smile', sm > 0 ? sm : sm * F.down); setShape('press', Math.max(0, -sm) * F.press);
      setShape('open', open * F.openMax); setShape('browUp', browUp); setShape('browSad', browSad);
      // (LS1) a recorded line's mouth, shape by shape, over the loudness flap
      if (cue?.mouth && emptyK <= .5) {
        mapMouth(cue.mouth, PEOPLE_MOUTH, lipOut);
        setShape('open', lipOut.open * F.openMax);
        setShape('press', Math.max(lipOut.press, Math.max(0, -sm) * F.press));
        setShape('smile', (sm > 0 ? sm : sm * F.down) + lipOut.smile * (1 - (extra.firm ?? 0)));
      }
    }
  }
  root.userData.person = me;
  return me;
}
