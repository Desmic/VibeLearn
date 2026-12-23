import * as T from 'three';
import { createCellSkin, type CellSculpt, type CellSkinState } from '../kit/cell-skin';   // (task ZM1)
import { createCellMotes } from '../kit/cell-motes';
import { createClothStrip, STRIP } from '../kit/cloth-strip';
import type { LivingPatterns } from '../kit/living-patterns';
import { createZipSenses } from './zip-senses';
import { ZIP_FIGURE, ZIP_GREY, ZIP_COLD, ZIP_MAKING, ZIP_MOOD_SKIN, ZIP_PLACES, ZIP_SCARF, type ZipMoodSkin, type ZipPaint } from '../worlds/zip-hero-look';

// Zip's body (task ZN1): millions of plates that hold the shape of a person by choice. This joins the kit's pieces to him: where his
// plates are raised (the figure), what a feeling, a place, a neighbour, the Warden, a making and the loss of his voice do to them,
// his motes, his scarf's long tails, and his coming together out of motes and going back into them. Numbers: worlds/zip-hero-look.ts.

type Joints = Record<string, [number, number, number, string | null]>;
const sm = T.MathUtils.smoothstep, clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;

/** the figure, at a point of the rest pose (he faces -z): how raised, how large the plates, how loose, how much painting is kept.
 *  The raised plates make a V from the shoulders to the hips, blades down the outside of the limbs and caps at the knees; the
 *  inside of the limbs, the flanks and the joints are closed. No edge is drawn: the plates decide one by one (kit/cell-skin.ts). */
export function figureAt(x: number, y: number, z: number, region: number, head: boolean, hair: boolean, J: Joints): [number, number, number, number] {
  const ax = Math.abs(x);
  if (head) {
    if (hair) return [.95, 1, 1, .35];
    const face = sm(region, .78, .95); return [lerp(.35 + .5 * sm(y, 1.3, 1.36), 1, face), .3, .25, Math.max(face, .3 * sm(y, 1.31, 1.35))];
  }
  if (region > .4) return [.8, .15, 1, 0];                                                     // the hands
  if (region > .12) {                                                                         // the arms
    const [sx, sy] = J.UpperArmR, [ex, ey] = J.LowerArmR, [hx, hy] = J.HandR, t = y > ey ? (sy - y) / (sy - ey) : 1 + (ey - y) / (ey - hy), cx = t < 1 ? lerp(sx, ex, clamp(t, 0, 1)) : lerp(ex, hx, clamp(t - 1, 0, 1));
    const out = (ax - cx) / .04, cap = 1 - sm(t, .28, .62), blade = sm(t, 1.08, 1.3) * (1 - sm(t, 1.86, 1.98) * .7);
    return [clamp(cap * (.72 + .3 * out) + blade * (.55 + .5 * out + z * 3) + .06, 0, 1), clamp(cap + blade * .9, 0, 1), clamp(cap * .9 + blade * .6 + .15, 0, 1), 0];
  }
  if (y > .9) {                                                                               // the trunk: the V, front and back
    const w = lerp(-.03, .185, sm(y, .97, 1.21)), v = sm(w - ax, -.022, .026), back = z > .01 ? 1 : 0, spine = back * (1 - sm(ax, .008, .02));
    return [clamp(v - spine * .7, 0, 1), .15 + .6 * sm(ax, .09, .14) * sm(y, 1.1, 1.18), .12 + .75 * sm(y, 1.16, 1.24) * sm(ax, .07, .13), 0];
  }
  const L = y > J.LowerLegR[1] ? (J.UpperLegR[1] - y) / (J.UpperLegR[1] - J.LowerLegR[1]) : 1 + (J.LowerLegR[1] - y) / (J.LowerLegR[1] - J.FootR[1]);   // the legs
  const cx = L < 1 ? lerp(J.UpperLegR[0], J.LowerLegR[0], clamp(L, 0, 1)) : lerp(J.LowerLegR[0], J.FootR[0], clamp(L - 1, 0, 1)), out = (ax - cx) / .05;
  if (L > 1.93) return [.3 + .5 * sm(-z, .03, .12), .85, .35, 0];   // (the feet closed and large-scaled, lighter to the toes: never a bare foot)
  const thigh = (1 - sm(L, .55, .95)) * sm(L, .0, .5), knee = Math.exp(-(((L - 1) / .1) ** 2)) * sm(-z, -.01, .03), calf = sm(L, 1.1, 1.3) * (1 - sm(L, 1.7, 1.95));
  return [clamp(thigh * (.38 + .62 * out - .5 * L) + knee * .9 + calf * (.42 + .6 * out), 0, 1), clamp(calf + sm(L, .25, .6) * (1 - calf) * .62, 0, 1), clamp(.2 + calf * .45 * (out > 0 ? 1 : 0) + thigh * .2, 0, 1), 0];
}

export interface ZipBodyOpts { root: T.Group; bones: Record<string, T.Bone>; J: Joints; meshes: Record<string, T.SkinnedMesh>; pat: LivingPatterns; low: boolean; paint: T.ColorRepresentation; height: number;
  /** (task ZM1) a sculpted Zip (zip-v5.ts): his plates' pictures, his own figure (where he is raised, large, loose, painted), his scarf's knot */
  /** (task ZM1) a making begins: his body may act it (true: he does, so his arm is not aimed for him; a number: aimed only from that second on) */
  onMaking?: (big: boolean) => boolean | number;   // (task ZM1)
  sculpt?: { body: CellSculpt; head: CellSculpt }; figure?: typeof figureAt; knot?: [number, number, number];   // (task ZM1)
  painted: (o: { color?: T.ColorRepresentation; key: string }) => T.MeshLambertMaterial; skeleton: T.Skeleton; scarfMat: T.MeshLambertMaterial }

export function createZipBody(o: ZipBodyOpts) {
  const { root, bones, meshes, pat, low } = o, body = meshes.ZipBody, head = meshes.ZipHead, hair = meshes.ZipHair as T.SkinnedMesh | undefined, skins = hair ? [body, head, hair] : [body, head], figure = o.figure ?? figureAt;   // (task ZM1)
  for (const m of skins) {   // (task ZM1)
    const g = m.geometry, p = g.getAttribute('position'), mk = g.getAttribute('patternMask'), f = g.getAttribute('patternField'), a = new Float32Array(p.count * 4), tip = g.getAttribute('crownTip');   // (task ZM1)
    for (let i = 0; i < p.count; i++) a.set(figure(p.getX(i), p.getY(i), p.getZ(i), mk.getY(i), m === head, m === hair ? tip.getX(i) > .02 : m === head && f.getX(i) > 5, o.J), i * 4);   // (task ZM1)
    g.setAttribute('cellForm', new T.BufferAttribute(a, 4));
  }
  const P0 = ZIP_PLACES[ZIP_PLACES.length - 1];
  const S: CellSkinState = { light: new T.Color(P0.paint.light), warm: new T.Color(P0.paint.warm), deep: new T.Color(P0.paint.deep), rimCol: new T.Color(P0.paint.rim), greyCol: new T.Color(ZIP_GREY.colour),
    film: P0.film, plates: 0, shimmer: 1, pace: 1, seamGlow: P0.seam, line: 1.5, fill: P0.fill, rim: P0.rimK, gap: 0, thin: 0, grey: 0, back: 1, form: 1 };
  const skin = createCellSkin(pat, { low, paint: o.paint, state: S });
  skin.patch(body.material as T.Material, 'zip', false, o.sculpt?.body); skin.patch(head.material as T.Material, 'zip', true, o.sculpt?.head); if (hair) skin.patch(hair.material as T.Material, 'zip', true, o.sculpt?.body);   // (task ZM1)

  // -- motes: from the shoulders, the hands, the forearms, the crown first --
  const motes = createCellMotes({ source: [body, hair ?? head], count: low ? ZIP_FIGURE.motesLow : ZIP_FIGURE.motes, material: o.painted({ key: 'motes' }), height: o.height,   // (task ZM1)
    weight: (_x, y, _z, loose, k) => k === 1 ? (loose > .9 && y > 1.44 ? .22 : .02) : .12 + loose * loose * 1.4, errand: (x, y) => x > .06 && y > .62 });
  { const M = motes.uniforms; M.mSize.value = ZIP_FIGURE.size; root.add(motes.mesh); motes.mesh.bind(o.skeleton, new T.Matrix4()); }

  // -- the scarf: the wrap from the model, its two short front tails taken off (they lay over the ring), and two long tails behind --
  const scarf = meshes.ZipScarf, off = { value: new T.Vector3() };
  { const g = scarf.geometry, si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight'), tail = new Set(o.skeleton.bones.map((b, i) => /^Scarf[AB][23]$/.test(b.name) ? i : -1).filter(i => i >= 0)), ix = g.getIndex()!, keep: number[] = [];
    const hangs = (v: number) => { let w = 0; for (let c = 0; c < 4; c++) if (tail.has(si.getComponent(v, c))) w += sw.getComponent(v, c); return w > .35; };
    for (let i = 0; i < ix.count; i += 3) { const [a, b, c] = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!(hangs(a) || hangs(b) || hangs(c))) keep.push(a, b, c); }
    g.setIndex(keep); }
  const orange = (m: T.MeshLambertMaterial, strip: boolean) => {
    m.color.set(ZIP_SCARF.colour); const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.uniforms.zScarfOff = off;
      if (strip) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 stripUv; varying vec2 vStrip;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvStrip = stripUv;');
        // (a darker hem, long folds, two woven bands near the end: cloth somebody made)
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vStrip;').replace('#include <color_fragment>', `#include <color_fragment>
          { float hem = smoothstep(.07, .02, min(vStrip.x, 1. - vStrip.x)), fold = sin(vStrip.x * 11. + sin(vStrip.y * 5.) * 1.4) * .5 + .5, band = smoothstep(.018, .008, abs(vStrip.y - .86)) + smoothstep(.012, .004, abs(vStrip.y - .905));
            diffuseColor.rgb *= mix(.74, 1.08, fold) * (1. - hem * .35); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .74, .36), min(1., band) * .85); }`); }
      else { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 zScarfOff; varying vec3 vWrap;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\nvWrap = position; transformed += zScarfOff;');
        // (the wrap's folds go round his neck)
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWrap;').replace('#include <color_fragment>', `#include <color_fragment>
          { float a = atan(vWrap.x, -vWrap.z), f = sin(vWrap.y * 210. + sin(a * 2. + .6) * 2.6 + a * 1.2) * .5 + .5; diffuseColor.rgb *= mix(.62, 1.1, smoothstep(.05, .8, f)); }`); }
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * ${ZIP_SCARF.fill.toFixed(3)};`); };
    const k0 = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => k0() + (strip ? '-tail' : '-wrap'); m.needsUpdate = true; return m;
  };
  orange(o.scarfMat, false);
  const stripMat = orange(o.painted({ color: ZIP_SCARF.colour, key: 'scarf-tail' }), true); stripMat.side = T.DoubleSide;
  const inBone = (n: string, p: [number, number, number]) => new T.Vector3(p[0] - o.J[n][0], p[1] - o.J[n][1], p[2] - o.J[n][2]);
  const balls = [{ bone: bones.Chest, offset: inBone('Chest', [0, 1.16, .0]), r: .135 }, { bone: bones.Chest, offset: inBone('Chest', [.09, 1.2, .01]), r: .1 }, { bone: bones.Chest, offset: inBone('Chest', [-.09, 1.2, .01]), r: .1 },
    { bone: bones.Spine, offset: inBone('Spine', [0, 1.03, .0]), r: .112 }, { bone: bones.Hips, offset: inBone('Hips', [0, .9, .01]), r: .13 }, { bone: bones.Hips, offset: inBone('Hips', [0, .8, .01]), r: .135 }, { bone: bones.Head, offset: inBone('Head', [0, 1.42, .02]), r: .125 }];
  const pins = ZIP_SCARF.tails.map((t, i) => inBone('Neck', o.knot ? [o.knot[0] + (i ? .012 : -.012), o.knot[1] - .006, o.knot[2] + .004] : t.at));   // (task ZM1)
  const tails = ZIP_SCARF.tails.map((t, i) => { const at = pins[i].clone(); return { at, strip: createClothStrip(root, stripMat, { ...t, bone: bones.Neck, at, across: new T.Vector3(...t.across).normalize() }, balls, STRIP) }; });

  // -- what he feels and where he is, flowing --
  let felt = ZIP_MOOD_SKIN.calm, shape: ZipMoodSkin | null = null, mood = felt, rate = 2.5, muted = false, back = 1, backWant = 1, t = 0, lastSpeed = 0, top = 0, gapK = 0, place = P0;
  const want = { light: new T.Color(), warm: new T.Color(), deep: new T.Color(), rim: new T.Color() }, c = new T.Color(), v = new T.Vector3(), v2 = new T.Vector3(), q = new T.Quaternion(), trail = new T.Vector3(), air = new T.Vector3();
  const M = motes.uniforms, gold = new T.Color(ZIP_MAKING.colour);
  let aimFrom = 0, make: { t: number; dur: number; at: T.Vector3; big: boolean; rippled: boolean } | null = null, aimK = 0;   // (task ZM1)
  let forming: { t: number; dur: number; out: boolean; from: T.Vector3; done: () => void } | null = null;
  const seen = (k: number) => { for (const n of ['ZipEyes', 'ZipRing']) if (meshes[n]) meshes[n].visible = k > (n === 'ZipRing' ? .84 : .985); for (const m of skins) m.castShadow = k > .55 && (cast.get(m) ?? m.castShadow); };   // (task ZM1)
  // (task ZM1, CR3b-08) which of him cast a shadow before he came apart: that is put back, never more (the painted look turns them off)
  const cast = new Map<T.Mesh, boolean>(), whole = () => { seen(1); for (const [m, on] of cast) m.castShadow = on; cast.clear(); };
  // (task ZM1, CR3b-07) one coming-together or going-apart at a time: the one before is settled, so nobody waits on it for ever, and the new one goes on from where he is
  const form = (out: boolean, secs: number, from: T.Vector3) => new Promise<void>(done => {
    const was = forming; forming = null; was?.done(); if (!cast.size) for (const m of skins) cast.set(m, m.castShadow);
    const now = out ? S.form : was || S.form < .999 ? S.form : 0, e = clamp(out ? 1 - now : now, 0, 1), u = .5 - Math.sin(Math.asin(1 - 2 * e) / 3);
    forming = { t: u * secs, dur: secs, out, from, done }; if (!out) { S.form = now; seen(now); } });
  const ease = (u: number) => u * u * (3 - 2 * u);

  skin.uniforms.cMost.value = .62;   // (task ZM1, G06)
  const senses = createZipSenses(root, { made: (at, big) => api.making(at, big), muted: () => muted });
  const api = {
    skin, motes, senses, tails,
    feel(name: string, secs: number) { felt = ZIP_MOOD_SKIN[name] ?? ZIP_MOOD_SKIN.calm; mood = shape ?? felt; rate = 3 / Math.max(.15, secs); },
    /** a form he takes (an ability in use): its skin over the feeling's until null */
    form(skin: ZipMoodSkin | null, secs = .6) { shape = skin; mood = shape ?? felt; rate = 3 / Math.max(.15, secs); },
    /** his voice taken: grey, still, plate by plate out from the ring; given back: the colour comes home the same way */
    voice(taken: boolean) { muted = taken; if (taken) { back = 1; backWant = 0; } else backWant = 1; },
    get back() { return back; },
    /** something he said comes true at `at` (world) */
    making(at: T.Vector3, big = false) {
      const K = ZIP_MAKING; make = { t: 0, dur: big ? K.big : K.secs, at: at.clone(), big, rippled: false }; const acted = o.onMaking?.(big) ?? false; aimFrom = acted === true ? 99 : acted || 0;   // (task ZM1)
      skin.wave(gold, { speed: K.arm, width: big ? .17 : .12, k: big ? 1.7 : 1.25, fade: .5, side: 1 }); if (big) skin.wave(gold, { speed: 1.3, width: .1, k: .8, fade: 1.1 });
      v.subVectors(root.getWorldPosition(v2), at).setY(0).normalize().multiplyScalar(K.gust * (big ? 1.7 : 1)); v.y = K.gust * .5; for (const T0 of tails) T0.strip.gust(v);
    },
    /** he comes together out of motes, down a stream from `from` (m over the place), over `secs`; the scarf comes down whole with him */
    gather(secs = 3, from = 7) { return form(false, secs, new T.Vector3(0, from, 0)); },   // (task ZM1)
    /** and goes back into them; the scarf, not being him, falls */
    scatter(secs = 2.4, to = 7) { return form(true, secs, new T.Vector3(.8, to, .4)); },   // (task ZM1)
    /** how far his right hand is raised toward what he makes (0..1), and toward where: for the pose, before the body is drawn */
    pose(dt: number) {
      const K = ZIP_MAKING, on = make && make.t >= aimFrom && make.t < make.dur * (make.big ? K.bigHold : K.hold) ? K.aim : 0; aimK += (on - aimK) * (1 - Math.exp(-dt * (on ? 11 : 4)));   // (task ZM1)
      if (aimK < .01 || !make) { if (!make && aimK < .01) return; }
      const at = make?.at ?? lastAt; lastAt.copy(at);
      const up = bones.UpperArmR, low2 = bones.LowerArmR, hand = bones.HandR; up.updateWorldMatrix(true, true);
      // the arm straightens and points; the elbow keeps a little of its bend
      up.getWorldPosition(v); hand.getWorldPosition(v2).sub(v).normalize(); air.copy(at).sub(v).normalize(); if (air.y < -.45) { air.y = -.45; air.normalize(); }
      low2.quaternion.slerp(q.identity(), aimK * .6); q.setFromUnitVectors(v2, air); up.parent!.getWorldQuaternion(qp); const inv = qi.copy(qp).invert(); q.premultiply(inv).multiply(qp); qn.identity().slerp(q, aimK); up.quaternion.premultiply(qn);
      if (make?.big) { bones.Chest.quaternion.multiply(q.setFromAxisAngle(XA, .12 * aimK)); bones.Head.quaternion.multiply(q.setFromAxisAngle(XA, .08 * aimK)); bones.UpperArmL.quaternion.premultiply(q.setFromAxisAngle(ZA, -.3 * aimK)); }
    },
    update(dt: number, speed: number, vel: T.Vector3, wind: T.Vector3, reduced: boolean, glow: number) {
      t += dt; const k = 1 - Math.exp(-dt * rate);
      senses.update(dt); const cold = senses.cold;
      // the place's paint under the feeling's
      const p = root.getWorldPosition(v), pl = ZIP_PLACES.find(q0 => !q0.box || (p.x > q0.box[0] && p.x < q0.box[1] && p.z > q0.box[2] && p.z < q0.box[3])) ?? P0; if (pl !== place) { place = pl; }
      for (const n of ['light', 'warm', 'deep', 'rim'] as (keyof ZipPaint)[]) { want[n].set(place.paint[n]); if (mood.paint?.[n]) want[n].lerp(c.set(mood.paint[n]!), mood.mix); (n === 'rim' ? S.rimCol : S[n]).lerp(want[n], Math.min(k, 1 - Math.exp(-dt * 2.2 * Math.max(1, rate / 2.5)))); }
      // the voice taken: how much colour is home
      if (muted) backWant = senses.words; const br = muted && backWant < back ? 1 / ZIP_GREY.secs : 1 / ZIP_GREY.home; back += clamp(backWant - back, -dt * br, dt * br);
      const greyW = muted || back < .995 ? 1 : 0; S.grey += (greyW - S.grey) * (1 - Math.exp(-dt * 9)); S.back = back; const life = 1 - S.grey * (1 - back) * (1 - ZIP_GREY.still);
      // a making: thinner until what went out is home, then one ripple
      let gone = 0; if (make) { make.t += dt; const u = make.t / make.dur; gone = sm(u, .05, .25) * (1 - sm(u, .62, .98)); M.mMake.value = clamp(u, 0, 1);
        M.mShare.value = make.big ? ZIP_MAKING.bigShare : ZIP_MAKING.share; root.worldToLocal(M.mTo.value.copy(make.at)); root.worldToLocal(bones.HandR.getWorldPosition(M.mHand.value));
        if (u > .8 && !make.rippled) { make.rippled = true; skin.wave(gold, { speed: 1.5, width: .1, k: .8, fade: 1.2 }) /* (task ZM1) */; } if (u >= 1.05) { make = null; M.mMake.value = -1; } }
      const f = (n: 'plates' | 'shimmer' | 'pace' | 'gap') => mood[n];
      S.plates += (f('plates') - S.plates) * k; S.shimmer += (f('shimmer') * life * (1 - cold * .7) - S.shimmer) * k; S.pace += (f('pace') * life - S.pace) * k; gapK += (Math.max(f('gap'), gone * ZIP_MAKING.gap) - gapK) * Math.min(1, dt * 9); S.gap = gapK; S.thin = gone * ZIP_MAKING.thin * (make?.big ? 2.2 : 1.3);
      // (task ZM1, Part C: "no loss of body volume, cannot recognise flakes returning") the plates themselves go out of him, the arm's for a small thing, the trunk's too for a big one, and are seen to sit down again
      S.lent = { arm: gone, all: make?.big ? gone * .75 : 0, home: !!make && make.t / make.dur > .6 };
      S.line += (mood.line - S.line) * k; S.seamGlow += (mood.seam * place.seam - S.seamGlow) * k; S.fill += (place.fill + (mood.fill ?? 0) - S.fill) * k; S.rim += (place.rimK - S.rim) * k; S.film += (place.film - S.film) * k;
      for (let i = 0; i < 2; i++) { const N = senses.near[i]; skin.near(i, N.dir, N.k * (1 - cold), N.a, N.b, N.beat); }
      skin.pale(senses.coldDir, cold);
      // the motes: the air he leaves behind him, body space; before the Warden, away from him
      const run = sm(speed, .4, 3.2); top = Math.max(speed, top * Math.exp(-dt * 1.1));
      root.getWorldQuaternion(q).invert(); v2.copy(vel).applyQuaternion(q).multiplyScalar(-ZIP_FIGURE.trail).clampLength(0, ZIP_FIGURE.trailMax); v2.addScaledVector(v.copy(wind).applyQuaternion(q), .006); v2.addScaledVector(senses.coldDir, -ZIP_COLD.away * cold);
      trail.lerp(v2, 1 - Math.exp(-dt * 7)); M.mTrail.value.copy(trail);
      M.mLoose.value += ((mood.loose + run * ZIP_FIGURE.run + gone * .2 + cold * .35) * (1 - S.grey * (1 - back)) + ZIP_GREY.loose - M.mLoose.value) * k; M.mLift.value += (mood.lift + run * .03 - M.mLift.value) * k; M.mRise.value += (mood.rise - M.mRise.value) * k;
      M.mGlow.value += ((mood.glow + gone) * (1 - S.grey * (1 - back) * .8) - M.mGlow.value) * k; M.mA.value.copy(pat.colour); M.mB.value.copy(pat.colour2); M.mLight.value.copy(S.light).lerp(S.warm, .4); M.mGrey.value = S.grey * (1 - back);
      // a stop from a run: they settle, with one ripple
      if (speed < .4 && lastSpeed >= .4 && top > ZIP_FIGURE.settle.from && !reduced) { top = 0; skin.wave(pat.colour, { speed: ZIP_FIGURE.settle.speed, width: .1, k: ZIP_FIGURE.settle.k, fade: 1.3 }); } lastSpeed = speed;
      // coming together, going apart: the scarf whole all the while
      let drop = 0; if (forming) { const F = forming; F.t += dt; const u = clamp(F.t / F.dur, 0, 1), e = F.out ? 1 - ease(u) : ease(u); S.form = e; M.mForm.value = e; M.mFrom.value.copy(F.from); seen(e);
        // (down with the stream, on his shoulders as they are made; let go, it falls and lies)
        const w = F.out ? ease(clamp((u - .3) / .6, 0, 1)) : 1 - ease(clamp((u - .12) / .68, 0, 1)); off.value.set(0, (F.out ? -(o.J.Neck[1] - .1) : F.from.y * .8) * w, 0); drop = w;
        if (u >= 1) { if (!F.out) { S.form = M.mForm.value = 1; off.value.set(0, 0, 0); whole(); skin.wave(pat.colour, { speed: 2, width: .16, k: 1.4, fade: .8 }); } forming = null; F.done(); } }
      const beside = senses.limbs();   // (task ZM1, D1)
      if (dt > 0) tails.forEach((T0, i) => { T0.at.copy(pins[i]); if (off.value.y) { bones.Neck.updateWorldMatrix(true, false); T0.at.copy(root.localToWorld(root.worldToLocal(v.copy(pins[i]).applyMatrix4(bones.Neck.matrixWorld)).add(off.value))).applyMatrix4(mi.copy(bones.Neck.matrixWorld).invert()); } T0.strip.update(dt, air.copy(wind).multiplyScalar(.5).setY(wind.y + (drop && !forming?.out ? 4 * drop : 0)), root.getWorldPosition(v).y + .05 + i * .008, beside.list, beside.n); });   // (task ZM1, D1)
      skin.update(dt, reduced); /* (task ZM1) */ motes.update(reduced ? 0 : dt); void glow;
    },
    state: () => ({ place: place.id, grey: +S.grey.toFixed(2), back: +back.toFixed(2), near: senses.near.map(n => +n.k.toFixed(2)), cold: +senses.cold.toFixed(2), form: +S.form.toFixed(2), making: !!make, people: senses.people() }),
  };
  const lastAt = new T.Vector3(), qp = new T.Quaternion(), qi = new T.Quaternion(), qn = new T.Quaternion(), XA = new T.Vector3(1, 0, 0), ZA = new T.Vector3(0, 0, 1), mi = new T.Matrix4();
  return api;
}
export type ZipBody = ReturnType<typeof createZipBody>;
