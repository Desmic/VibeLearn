import { mapMouth, type MouthWeights } from './kit/lipsync';
import { WARDEN_MOUTH } from './worlds/first-words-mouths';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loaderFor } from './kit/kit';
import { WARDEN_COURT } from './worlds/first-words-court-acting';
import { loadBakedClips } from './zip-rig';

// The Warden as he comes to the court (task WD1, painting 41 and sheet 53): the generated model made game-ready
// (authoring/characters/warden/build_warden.py -> public/characters/warden.glb + .json): a very tall hooded robe of
// pale satin in long folds with thin red lines, a porcelain mask with closed eyes bowed aside, the cluster of dark lenses
// in the hood's dark with faint red glints, long hands with separate fingers, palms up. A simple rig acts him.
// His acting is exhaustion: slow breath, the neck yielding, head bowed and a little to one side, shoulders forward, the
// arms heavy, the hands opening as if they were heavy and the fingers easing open last; as a movement ends one wrist
// sinks. He never looms, points or hurries; when the words leave him his arms stay low. Behind him, in code, the great
// ring of pale discs, calm (fewer, larger, paler; one faint red point each). Never black, spired or purple.
// Sizes are in units of his height (WARDEN_COURT.height, m); the root stands at his feet; he faces +Z.

/** his acting (radians, seconds): how each part answers `act(open, bow)`; `closed` is open 0 (arms hanging heavy), the
 *  model's own pose is open 1 less `low` (a little heavier than the sheet) */
export const WARDEN_ACT = {
  breath: { secs: 7.5, chest: .025, shoulders: .03 },
  sway: { secs: 23, root: .008, hem: .05 },
  lean: { rest: .03, bow: .04 },
  // (the sculpt's mask already looks down some 20 degrees: more than ~.25 rad here and a lens below him sees only its chin)
  neck: { rest: .04, bow: .14, aside: .12, yield: .25 },
  head: { rest: .02, bow: .07, aside: .1, turn: -.08 },
  shoulders: { rest: .06, bow: .07 },
  arm: { upper: .2, fore: .34, hand: .26, low: .12 },
  fingers: { rest: .14, closed: .5, lag: .35 },
  /** after each new pose: the right wrist sinks (rad) `after` s later, over `secs`, and slowly eases back */
  sink: { after: 2.1, rad: .32, secs: 1.6, back: 5 },
  /** the mask's chin as he speaks (rad, per second) */
  jaw: { open: .09, rate: 5.3 },
  /** the glints' brightness, the cool emissive that keeps him pale in shadow, the satin's roughness */
  glint: 1.6, shade: .55, roughness: .4,
};
/** (task AN2) his captured clips (public/characters/warden-clips.json, AN1's bake of UAL1 onto his own bones, upper
 *  body) under his authored acting: Talk while he speaks; the spell (gather, hold) while he takes, the open hands of his
 *  acting at or past `takeAt` (the scene's 'take' only: at the offer, .85, a hand held up for half a minute read as a claim, not his exhaustion); how much of each clip he wears (`talk`, `take`), how fast they come and go (`rate`), and
 *  how much of his authored arm turns stay over a clip (`armsOver`; head, neck, breath and hem stay whole). The source
 *  holds its right arm 15-28 cm behind the back in Idle and the spell clips (its own asymmetry, measured by
 *  tools/probes/an2-src-hands.mjs, not the bone map): inside his robe that arm vanished, so those clips leave his right
 *  arm to his authored open hand (`ownRight`). */
export const WARDEN_CLIPS = { talk: .7, take: .6, takeAt: .95, rate: 1.6, armsOver: .45, talkPace: .8, spellPace: .7,
  ownRight: ['Idle', 'SpellEnter', 'SpellIdle', 'SpellCast', 'SpellExit', 'HitChest', 'Interact', 'PickUp'] };

/** the ring behind him, calmed (task WD1; painting 41): a few broad bands of large pale discs, a faint red point each */
export const WARDEN_RING = {
  y: .84, back: .16,
  bands: [{ r: .38, disc: .056, n: 12, phase: .25 }, { r: .6, disc: .07, n: 16, phase: 0 }],
  /** the band under the discs: its half width (in discs) and how much of it is there */
  bandW: .8, bandA: .5,
  band: '#eef0f3', bowl: '#e4e8ee', dot: '#d8847e', dotK: .5, dotR: .075, spin: .008,
};

/** (task AF1) going, and one hand led along a thing as he passes it: radians at full; all of it is nothing until `go` or `hand` is called */   // (task AF1)
export const WARDEN_GO = {   // (task AF1)
  /** the body leans into the way he goes, the head lower; the hem and the cloth trail behind; how slowly he comes into it (1/s) */   // (task AF1)
  lean: .07, head: .08, drag: .3, rate: .9,   // (task AF1)
  /** the led arm: out to the side, forward, the elbow, the hand laid flat, the fingers open; how slowly it comes up and sinks (1/s) */   // (task AF1)
  arm: { out: .62, fore: .5, elbow: .3, hand: .3, up: 1.3, down: .7 },   // (task AF1)
};   // (task AF1)

interface WardenInfo {
  height: number; head: [number, number, number]; heart: [number, number, number];
  hinge: Record<string, [number, number, number]>; curl: Record<'L' | 'R', [number, number, number]>;
}

/** a bone turned about axes given in the model's frame, on top of its rest */
class Joint {
  rest: T.Quaternion; toLocal: T.Quaternion; q = new T.Quaternion(); private t = new T.Quaternion(); private a = new T.Vector3();
  constructor(public bone: T.Bone, modelOfBone: T.Quaternion) { this.rest = bone.quaternion.clone(); this.toLocal = modelOfBone.clone().invert(); }
  begin() { this.q.identity(); return this; }
  /** turn about a model-frame axis (applied after what is there) */
  turn(axis: readonly number[], rad: number) { if (!rad) return this; this.a.set(axis[0], axis[1], axis[2]).applyQuaternion(this.toLocal).normalize(); this.t.setFromAxisAngle(this.a, rad); this.q.premultiply(this.t); return this; }
  end() { this.bone.quaternion.copy(this.rest).multiply(this.q); }
  /** (AN2) over what the clips left on the bone this frame */
  endOver() { this.bone.quaternion.multiply(this.q); }
}

export function buildCourtWarden() {
  const W = WARDEN_COURT, A = WARDEN_ACT, H = W.height, root = new T.Group(); root.name = 'warden-court';
  const body = new T.Group(); root.add(body);
  /** where the bubble's anchor looks: the hood's middle (moves with the head once the model is in) */
  const head = new T.Object3D(); head.position.set(0, .9 * H, .03 * H); body.add(head);
  /** where the voices go: between his open hands, in front of him */
  const heart = new T.Object3D(); heart.position.set(0, .52 * H, .15 * H); body.add(heart);
  // ── the ring behind him: broad pale bands, large shallow discs, one faint red point each (merged: few draws) ──
  const R = WARDEN_RING, ring = new T.Group(); ring.position.set(0, R.y * H, -R.back * H); root.add(ring);
  const bandMat = new T.MeshStandardMaterial({ color: R.band, roughness: .5, metalness: .05, emissive: R.band, emissiveIntensity: .2, side: T.DoubleSide, transparent: true, opacity: R.bandA });
  const bowlMat = new T.MeshStandardMaterial({ color: R.bowl, roughness: .25, metalness: .15, emissive: R.bowl, emissiveIntensity: .18, transparent: true, opacity: .8 });
  const dotMat = new T.MeshBasicMaterial({ color: new T.Color(R.dot).multiplyScalar(R.dotK), transparent: true, opacity: .8 });
  const bandGeos: T.BufferGeometry[] = [], bowlGeos: T.BufferGeometry[] = [], dotGeos: T.BufferGeometry[] = [];
  const put = (g: T.BufferGeometry, x: number, y: number, z: number, rx = 0) => { if (rx) g.rotateX(rx); g.translate(x, y, z); return g; };
  for (const B of R.bands) {
    const r = B.r * H, d = B.disc * H;
    bandGeos.push(new T.RingGeometry(r - d * R.bandW, r + d * R.bandW, 160, 1));
    for (let i = 0; i < B.n; i++) {
      const a = (i + B.phase) / B.n * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r, z = d * .2;
      bowlGeos.push(put(new T.TorusGeometry(d, d * .07, 8, 32), x, y, z));
      bowlGeos.push(put(new T.SphereGeometry(d * .95, 24, 8, 0, Math.PI * 2, 0, Math.PI * .3), x, y, z - d * .25, -Math.PI / 2));
      dotGeos.push(put(new T.CircleGeometry(d * R.dotR, 12), x, y, z + d * .02));
    }
  }
  const strip = (gs: T.BufferGeometry[]) => mergeGeometries(gs.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }), false)!;
  ring.add(new T.Mesh(strip(bandGeos), bandMat), new T.Mesh(strip(bowlGeos), bowlMat), new T.Mesh(strip(dotGeos), dotMat));
  // ── the figure: loaded, scaled to his height, its materials made his (glints, the cool shade, the hem into the haze) ──
  const mats: T.MeshStandardMaterial[] = [];
  let joints: Record<string, Joint> | null = null, info: WardenInfo | null = null;
  const shadeColor = new T.Color(W.shade).multiplyScalar(A.shade);
  const own = (m: T.MeshStandardMaterial) => {
    m.roughness = A.roughness; m.metalness = 0; m.emissiveIntensity = A.glint; m.transparent = true; m.side = T.FrontSide;
    m.onBeforeCompile = sh => {
      sh.uniforms.uShade = { value: shadeColor }; sh.uniforms.uHem = { value: W.hem }; sh.uniforms.uTall = { value: info?.height ?? 1.1446 };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHemY;\nuniform float uTall;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHemY = position.y / uTall;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHemY;\nuniform vec3 uShade;\nuniform float uHem;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uShade * diffuseColor.rgb;')
        .replace('#include <alphatest_fragment>', 'diffuseColor.a *= smoothstep(0.0, uHem, vHemY);\n#include <alphatest_fragment>');
    };
    m.customProgramCacheKey = () => 'warden-wd1'; m.needsUpdate = true; mats.push(m);
  };
  Promise.all([fetch('/characters/warden.json').then(r => { if (!r.ok) throw Error(`warden json ${r.status}`); return r.json() as Promise<WardenInfo>; }), loaderFor().loadAsync('/characters/warden.glb')]).then(([inf, gltf]) => {
    info = inf;
    const model = gltf.scene; model.scale.setScalar(H / inf.height); body.add(model);
    model.traverse(o => { const m = o as T.SkinnedMesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.renderOrder = 1; own(m.material as T.MeshStandardMaterial); });
    // each bone's rest turn in the model's frame (the frame the sidecar's axes are given in)
    model.updateMatrixWorld(true);
    const modelInv = new T.Quaternion(), wq = new T.Quaternion(), tmpP = new T.Vector3(), tmpS = new T.Vector3();
    model.matrixWorld.decompose(tmpP, modelInv, tmpS); modelInv.invert();
    const J: Record<string, Joint> = {};
    model.traverse(o => { if ((o as T.Bone).isBone) { o.matrixWorld.decompose(tmpP, wq, tmpS); J[o.name] = new Joint(o as T.Bone, modelInv.clone().multiply(wq)); } });
    joints = J;
    // the anchors ride the head and stay before his hands
    const hb = J.Head?.bone; if (hb) { head.position.set(...inf.head).multiplyScalar(H / inf.height); body.updateMatrixWorld(true); hb.attach(head); }
    heart.position.set(...inf.heart).multiplyScalar(H / inf.height);
    pose(); fadeMats(true);
    // (AN2) his clips, on the loaded model's bones (names as in the file)
    loadBakedClips('/characters/warden-clips.json').then(list => {
      // (the mixer keeps each bone's state when a clip first plays as what a weight under 1 blends back to: the rest)
      for (const j of Object.values(joints ?? {})) j.bone.quaternion.copy(j.rest);
      mixer = new T.AnimationMixer(model);
      for (const c0 of list) {
        const c = C.ownRight.includes(c0.name) ? new T.AnimationClip(c0.name, c0.duration, c0.tracks.filter(t => !/^(Shoulder|UpperArm|ForeArm|Hand)R\./.test(t.name))) : c0;
        const a = mixer.clipAction(c); a.setEffectiveWeight(0); acts[c.name] = a;
      }
      acts.Talk?.play(); if (acts.Talk) acts.Talk.timeScale = C.talkPace;
    }).catch(e => console.warn('[warden] clips unavailable', e));
  }).catch(e => console.warn('[warden] model unavailable', e));
  // ── acting ──
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], FWD = [0, 0, 1];
  let t = 0, open = 0, bow = 0, openTo = 0, bowTo = .5, fing = 0, fade = 1, fadeTo = 1, sinkT = 99, sink = 0, speakLeft = 0, jaw = 0;
  let lipJaw: number | null = null; const lipOut: Record<string, number> = {};
  // ── (task AN2) the clips: a mixer on his own bones; each frame the bones go back to rest, the clips are laid on, and
  // the acting below turns over them ──
  let mixer: T.AnimationMixer | null = null; const acts: Record<string, T.AnimationAction> = {};
  let talkK = 0, takeK = 0, taking = false, spellPhase: 'none' | 'enter' | 'idle' | 'exit' = 'none', clipK = 0;
  const C = WARDEN_CLIPS;
  const G = WARDEN_GO, led = { L: 0, R: 0 }, ledTo = { L: 0, R: 0 }; let going = 0, goingTo = 0, ringK = 0; const palm = { L: new T.Vector3(), R: new T.Vector3() };   // (task AF1)
  const pose = () => {
    const J = joints; if (!J || !info) return;
    const over = clipK > .001, armK = 1 - clipK * (1 - C.armsOver);
    for (const j of Object.values(J)) j.end = over ? j.endOver : Joint.prototype.end;
    const breath = Math.sin(t * Math.PI * 2 / A.breath.secs) * .5 + .5, sway = Math.sin(t * Math.PI * 2 / A.sway.secs);
    const c = (1 - open) * (1 - A.arm.low) + A.arm.low, cf = 1 - fing;
    J.Root?.begin().turn(FWD, sway * A.sway.root).end();
    J.Spine2?.begin().turn(X, A.lean.rest * .5 + A.lean.bow * .4 * bow).turn(X, G.lean * going).end();   // (task AF1: the last turn)
    J.Spine3?.begin().turn(X, A.lean.rest + A.lean.bow * bow - A.breath.chest * breath).turn(X, G.lean * going).end();   // (task AF1: the last turn)
    J.Neck?.begin().turn(X, A.neck.rest + A.neck.bow * bow + .012 * breath + A.neck.yield * sink).turn(FWD, A.neck.aside * (.5 + .5 * bow)).end();
    J.Head?.begin().turn(X, A.head.rest + A.head.bow * bow).turn(FWD, A.head.aside * (.5 + .5 * bow)).turn(Y, A.head.turn).turn(X, G.head * going).end();   // (task AF1: the last turn)
    J.Jaw?.begin().turn(X, jaw).end();
    for (const [side, s] of [['L', 1], ['R', -1]] as const) {
      J['Shoulder' + side]?.begin().turn(Y, -s * (A.shoulders.rest + A.shoulders.bow * bow)).turn(Z, s * A.breath.shoulders * breath).end();
      const hinge = info.hinge, curl = info.curl[side];
      J['UpperArm' + side]?.begin().turn(hinge['UpperArm' + side], A.arm.upper * c * armK).turn(X, -G.arm.fore * led[side]).turn(FWD, s * G.arm.out * led[side]).end();   // (task AF1: the last two turns)
      J['ForeArm' + side]?.begin().turn(hinge['ForeArm' + side], (A.arm.fore * c + .02 * breath) * armK).turn(hinge['ForeArm' + side], G.arm.elbow * led[side]).end();   // (task AF1: the last turn)
      J['Hand' + side]?.begin().turn(hinge['Hand' + side], (A.arm.hand * c + (side === 'R' ? sink : sink * .25)) * armK).turn(hinge['Hand' + side], G.arm.hand * led[side]).end();   // (task AF1: the last turn)
      const f = (A.fingers.rest + A.fingers.closed * cf) * (1 - .8 * led[side]);   // (task AF1: a led hand is open)
      J['Fingers' + side]?.begin().turn(curl, f).end();
      J['FingerTips' + side]?.begin().turn(curl, f * .9).end();
    }
    const hs = A.sway.hem * sway;
    J.HemF?.begin().turn(X, hs + G.drag * .6 * going).end(); J.HemB?.begin().turn(X, hs * .8 + G.drag * going).end();   // (task AF1: the cloth trails)
    J.HemL?.begin().turn(FWD, hs * .6).turn(X, G.drag * .8 * going).end(); J.HemR?.begin().turn(FWD, hs * .6).turn(X, G.drag * .8 * going).end();   // (task AF1: the cloth trails)
  };
  const fadeMats = (force = false) => {
    for (const m of [...mats, bandMat, bowlMat, dotMat]) {
      const base = m === bowlMat ? .8 : m === bandMat ? R.bandA : m === dotMat ? .8 : 1;
      m.opacity = base * fade; m.depthWrite = (m !== bowlMat && m !== dotMat) && fade > .98;
      if (force) m.needsUpdate = true;
    }
  };
  const me = {
    root, heart, ring, head,
    /** his hands open (0 … 1) and his head bows (0 … 1), slowly; a new pose ends with a wrist sinking */
    act(o: number, b: number) { if (Math.abs(o - openTo) > .04) sinkT = 0; openTo = o; bowTo = b; },
    /** he speaks for `secs`: the mask's chin moves a little */
    speak(secs: number) { speakLeft = secs; },
    /** (LS1) his jaw from his playing line's mouth; null: the chin's own movement while he speaks */
    /** (AN2) which clip he wears now and how much (for probes) */
    get clips() { return { talk: +talkK.toFixed(2), take: +takeK.toFixed(2), spell: spellPhase, jaw: +jaw.toFixed(3), lip: lipJaw == null ? null : +lipJaw.toFixed(2) }; },
    mouth(w: MouthWeights | null) { lipJaw = w ? mapMouth(w, WARDEN_MOUTH, lipOut).jaw : null; },
    /** how much of him is there (0 … 1: he goes into the light) */
    show(k: number, now = false) { fadeTo = k; if (now) fade = k; },
    get shown() { return fade; },
    /** (task AF1) he goes (0 … 1): leaning into it, his cloth behind him. Where he goes is his caller's: this moves nothing but him in himself */   // (task AF1)
    go(k: number) { goingTo = k; },   // (task AF1)
    /** (task AF1) one hand led out along something as he passes (0 … 1); 0: it sinks back */   // (task AF1)
    hand(side: 'L' | 'R', k: number) { ledTo[side] = k; },   // (task AF1)
    /** (task AF1) where that hand is now (world); null until the model is in */   // (task AF1)
    palm(side: 'L' | 'R') { const b = joints?.['Fingers' + side]?.bone ?? joints?.['Hand' + side]?.bone; return b ? b.getWorldPosition(palm[side]) : null; },   // (task AF1)
    /** (task AF1) the light of his ring over its own (0: as built) */   // (task AF1)
    ringLight(k: number) { ringK = k; bandMat.emissiveIntensity = .2 + .35 * k; bowlMat.emissiveIntensity = .18 + .45 * k; dotMat.color.set(R.dot).multiplyScalar(R.dotK * (1 + 1.2 * k)); },   // (task AF1)
    get going() { return { go: +going.toFixed(2), L: +led.L.toFixed(2), R: +led.R.toFixed(2), ring: ringK }; },   // (task AF1)
    tick(dt: number) {
      t += dt; const k = 1 - Math.exp(-dt * W.slow);
      open += (openTo - open) * k; bow += (bowTo - bow) * k;
      fing += (open - fing) * (1 - Math.exp(-dt * W.slow * A.fingers.lag));   // the fingers ease open last
      sinkT += dt; const S = A.sink;
      const sinkTo = sinkT < S.after ? 0 : sinkT < S.after + S.secs ? S.rad * Math.sin(Math.min(1, (sinkT - S.after) / S.secs) * Math.PI / 2) : S.rad * Math.exp(-(sinkT - S.after - S.secs) / S.back);
      sink += (sinkTo - sink) * (1 - Math.exp(-dt * 2.5));
      const spk = root.userData.speaking === true || speakLeft > 0; speakLeft = Math.max(0, speakLeft - dt);
      const jawTo = lipJaw != null ? A.jaw.open * lipJaw : spk ? A.jaw.open * (.5 + .5 * Math.sin(t * A.jaw.rate) * Math.sin(t * A.jaw.rate * .37 + 1)) : 0;
      jaw += (Math.max(0, jawTo) - jaw) * (1 - Math.exp(-dt * (lipJaw != null ? 30 : 10)));
      // (AN2) the clips under the acting: Talk while he speaks; the spell while his hands open to take
      if (mixer && joints) {
        const k = 1 - Math.exp(-dt * C.rate);
        talkK += ((spk ? C.talk : 0) - talkK) * k;
        const wantTake = openTo >= C.takeAt;
        const once = (n: string) => { const a = acts[n]; if (a) { a.reset(); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = C.spellPace; a.play(); } };
        if (wantTake && !taking) { taking = true; spellPhase = 'enter'; acts.SpellExit?.stop(); acts.SpellIdle?.stop(); once('SpellEnter'); }
        if (!wantTake && taking) { taking = false; spellPhase = 'exit'; acts.SpellEnter?.stop(); acts.SpellIdle?.stop(); once('SpellExit'); }
        const done = (n: string) => !!acts[n] && acts[n].time >= acts[n].getClip().duration - 1e-3;
        if (spellPhase === 'enter' && done('SpellEnter')) { spellPhase = 'idle'; acts.SpellEnter.stop(); const a = acts.SpellIdle; if (a) { a.reset(); a.setLoop(T.LoopRepeat, Infinity); a.timeScale = C.spellPace; a.play(); } }
        if (spellPhase === 'exit' && done('SpellExit')) spellPhase = 'none';
        takeK += ((spellPhase === 'none' ? 0 : C.take) - takeK) * k;
        const spell = spellPhase === 'enter' ? acts.SpellEnter : spellPhase === 'idle' ? acts.SpellIdle : spellPhase === 'exit' ? acts.SpellExit : null;
        // the spell over the talk where both are on
        acts.Talk?.setEffectiveWeight(talkK * (1 - takeK));
        spell?.setEffectiveWeight(takeK);
        clipK = Math.min(1, talkK * (1 - takeK) + takeK);
        for (const j of Object.values(joints)) j.bone.quaternion.copy(j.rest);
        mixer.update(dt);
      }
      going += (goingTo - going) * (1 - Math.exp(-dt * G.rate)); if (goingTo === 0 && going < 1e-3) going = 0;   // (task AF1)
      for (const q of ['L', 'R'] as const) { led[q] += (ledTo[q] - led[q]) * (1 - Math.exp(-dt * (ledTo[q] > led[q] ? G.arm.up : G.arm.down))); if (ledTo[q] === 0 && led[q] < 1e-3) led[q] = 0; }   // (task AF1)
      pose();
      fade += (fadeTo - fade) * (1 - Math.exp(-dt * .9));
      body.position.y = Math.sin(t * .4) * .003 * H; ring.rotation.z += dt * R.spin;
      fadeMats();
      root.visible = fade > .01;
    },
  };
  root.userData.figure = me;   // (AN2) for probes: the clips he wears, his jaw
  return me;
}
export type CourtWarden = ReturnType<typeof buildCourtWarden>;
