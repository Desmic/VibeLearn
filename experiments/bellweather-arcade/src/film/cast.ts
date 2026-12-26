import * as T from 'three';
import type { Townsperson } from '../townsfolk-rig';
import { applyPose, type Turn } from '../kit/acting';
import { FILM } from '../worlds/first-words-film';
import { vineBridge, carrier } from './set-pieces';
import { glassLilies } from './glass-lilies';   // (task FM1, V1-04)
import { buildMoteRiver, type MoteRiver } from '../kit/mote-river';   // (task HA1)
import { buildGroundRipple, gustCloth, rippleAt, type GroundRipple } from '../kit/ground-ripple';   // (task HA1)
import { addFeelings } from '../kit/face-rig';   // (task HA1)
import { buildSash, reachHand, type Sash, type SashAt, type Solid } from '../kit/sash';   // (task HA1)
import { quality } from '../quality';   // (task HA1)
import type { FilmSound } from './film-sound';
import { buildRealPerson } from '../people/real-people';
import { glyph } from '../kit/holo';
import { glowTexture } from '../kit/letter-creature';
import { findClip, useClipFiles } from '../people/clip-library';

// (task FL1) The opening film's cast and set pieces for boards 3 to 5 (data: worlds/first-words-film.ts FILM.cast). Everything
// is placed from the film's clock, so the film can be sought to any moment; the people's clips run on with the frames.
//   board 3  a woman steps off the court's south rim and says a word in mid-step; a bridge of light and vine grows under her
//            foot and she walks out on it toward the lake; people stroll the court with nothing in their hands while small
//            carriers drift over them with bread, flowers and fruit
//   board 4  a man speaks a tower of glass flowers up out of the ground; the people round him cheer and walk on; he stays,
//            and looks at what he made as if asking it something (the court's own glass-flower man, the same seed)
//   board 5  (task HA1) the town round the pool, quiet; the day goes out of the place; its stars fall in rivers, the court's own light goes
//            up to meet them, one column strikes the paving; the ground ripples, the town leans back; he is kneeling there, made of
//            what fell, and stands as the day returns; a child crosses the stones and ties his scarf
// The town's own people (the court's actors, the painted life) go on living round this; the court's actors turn to the light.

export interface CastGame { scene: T.Scene; camera: T.PerspectiveCamera; renderer: T.WebGLRenderer; zip: T.Object3D }
type V2 = [number, number];
const W = window as unknown as Record<string, any>;
const C = FILM.cast;
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerp2 = (a: V2, b: V2, k: number, y: number, out: T.Vector3) => out.set(a[0] + (b[0] - a[0]) * k, y, a[1] + (b[1] - a[1]) * k);
const yawTo = (dx: number, dz: number) => Math.atan2(-dx, -dz);
const GROUND = .13;
/** (task AN3) the crowd's recorded acting (cmu-crowd.json, cmu-talk.json: CMU performers), by place in the crowd: board 4's
 *  cheer (not one cheer on everyone), walking off talking (null: just going), board 5's waiting and the laugh at the child */
const CROWD_CHEER = [{ clip: 'CheerHands', pace: 1.15, from: 0 }, { clip: 'JoyArms', pace: 1.05, from: .05 }, { clip: 'WaveBoth', pace: 1, from: 0 }, { clip: 'CheerHands', pace: 1.2, from: .05 }, { clip: 'LaughBelly', pace: 1.1, from: .1 }, { clip: 'JoyArms', pace: 1.15, from: .15 }];
const CROWD_LEAVE: (string | null)[] = ['ConvWalkA', 'ConvWalkB', null, null];
const CROWD_WAIT = ['WaitIdle', 'Waiting', 'HandsOnHips', 'WaitArms', 'Waiting', 'WaitIdle'];
/** (task HA1, HA1-R16) the strike: recorded people taking fright (Mixamo's, already loaded for the kneel) */
const CROWD_STRUCK = [{ clip: 'Cower', from: .08, speed: 1.5 }, { clip: 'Cower', from: .02, speed: 1.85 }, { clip: 'Cower', from: .15, speed: 1.6 }, { clip: 'Cower', from: .04, speed: 1.4 }, { clip: 'Cower', from: .2, speed: 1.35 }];
const CROWD_LAUGH: (string | null)[] = ['LaughSmall', null, 'LaughBelly', null, null, 'LaughSmall', 'LaughBig', null];

/** a person of the town for the film: the game's own maker (null until the body kit is in) */
function person(seed: number): Townsperson | null { const f = W.__vlPerson as ((s: number) => Townsperson | null) | undefined; return f ? f(seed) : null; }

export function buildFilmCast(g: CastGame, sound: FilmSound | null, clips: T.AnimationClip[] = []) {
  const root = new T.Group(); root.name = 'film-cast'; g.scene.add(root);
  void useClipFiles('feel', 'cmuCrowd', 'cmuTalk', 'mixamoStory' /* (task HA1) his kneel */);   // (task AN2) the cheer, Zip's first breath; (task AN3) recorded laughs, joy, waiting, walking off talking
  const anchors: Record<string, T.Vector3> = {};
  const tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const court = () => W.__vlCourtScene as { actors: { id: string; p: Townsperson }[]; gaze(at: T.Vector3 | null): void } | undefined;
  const actor = (id: string) => court()?.actors.find(a => a.id === id)?.p ?? null;
  let lastT = -1, wardenObj: T.Object3D | null | undefined, wardenWas = false;
  const warden = () => (wardenObj ??= g.scene.getObjectByName('warden-court') ?? null) || (wardenObj = undefined, null);

  // ── people: the crowd (14), the woman who steps off the rim, the glass man, the child ──
  type Actor = { p: Townsperson; speed: number; still: number; pose: Record<string, Turn> | null; poseK: number; placed?: boolean; braced?: boolean /* (task HA1, HA1-R16) */ };
  const mk = (seed: number, scale = 1): Actor | null => { const p = person(seed); if (!p) return null; p.root.scale.setScalar(scale); p.root.visible = false; root.add(p.root); const a: Actor = { p, speed: 0, still: 0, pose: null, poseK: 0 };
    p.act = bones => { if (a.pose && a.poseK > 0) (a.braced ? brace : applyPose)(bones, a.pose, a.poseK); }; return a; };   // (task HA1, HA1-R16)
  const crowd = C.crowd.map(s => mk(s)).filter((x): x is Actor => !!x);
  const stepper = mk(C.city.stepper.seed), child = mk(C.birth.child.seed, C.birth.child.scale);
  if (child) child.p.root.userData.handsOver = true;   // (task FW1) the play has this child itself from the film's last frame on (run/first-ask.ts): they do not walk off with the crowd (play.ts)
  // board 4: the real old man of the glass flowers (people/real-people.ts), the film's own; the kit's if he cannot be made
  const man: Actor | null = (() => { try { const p = buildRealPerson('elder', clips, C.glass.seed); p.root.visible = false; root.add(p.root); const a: Actor = { p, speed: 0, still: 0, pose: null, poseK: 0 };
    p.act = bones => { if (a.pose && a.poseK > 0) applyPose(bones, a.pose, a.poseK); }; return a; } catch (e) { console.warn('[film] elder', e); return mk(C.glass.seed); } })();
  // (task HA1, HA1-R2) the child's hands go where the cloth is, over whatever the pose does
  const reach = { k: 0, L: new T.Vector3(), R: new T.Vector3() };
  if (child) child.p.act = bones => { if (child.pose && child.poseK > 0) (child.braced ? brace : applyPose)(bones, child.pose, child.poseK) /* (task HA1, HA1-R32) */; if (reach.k > 0) for (const X of ['L', 'R'] as const) if (bones['Hand' + X]) reachHand(bones['UpperArm' + X], bones['LowerArm' + X], bones['Hand' + X], reach[X], reach.k); };
  const eyes = (a: Actor | null, out: T.Vector3) => { const p = a?.p as { eyesAt?: (o: T.Vector3) => T.Vector3 } | undefined; return p?.eyesAt ? p.eyesAt(out) : headOf(a, out).add(tmp.set(0, -.12, 0)); };
  const all = [...crowd, stepper, man, child].filter((x): x is Actor => !!x);
  const headOf = (a: Actor | null, out: T.Vector3) => a ? a.p.headTop.getWorldPosition(out) : out.set(0, 0, 0);
  const place = (a: Actor | null, x: number, z: number, yaw: number, y = GROUND) => { if (!a) return; a.p.root.position.set(x, y, z); a.p.root.rotation.y = yaw; a.p.root.visible = true; };

  // ── board 3: the bridge under her foot; the carriers ──
  const S = C.city.stepper;
  const rim = new T.Vector3(...S.rim), bridge = vineBridge(rim, new T.Vector3(...S.to), { width: .85, sag: .6, seed: 5 }); bridge.root.visible = false; root.add(bridge.root);
  // her word: it leaves her mouth as light (the play's own look for a said word: kit/holo glyph, warm, with a glow) and lands
  // on the air at the rim, where the bridge begins
  const word = new T.Group(); word.visible = false; root.add(word); const holdAt = new T.Vector3();
  const wordGlyph = glyph(S.say, { height: 1, color: '#ffa64d', intensity: 3.0, backing: false }); word.add(wordGlyph);
  // (FL2 third pass) crisp: the letters solid and warm-lit (the glyph's own canvas letters, plain colour, no scan lines and no
  // bloom-driving light), only a thin glow behind; 1 m tall here, sized from the frame in aim()
  {
    const map = (wordGlyph.material as T.ShaderMaterial).uniforms?.uMap?.value as T.Texture | undefined;
    (wordGlyph as T.Mesh).material = new T.MeshBasicMaterial({ map, color: new T.Color('#ffc27a'), transparent: true, depthTest: false, depthWrite: false, toneMapped: true, side: T.DoubleSide });
    wordGlyph.renderOrder = 14;
  }
  const glyphW = (() => { const g0 = wordGlyph.geometry as T.PlaneGeometry; return g0.parameters?.width ?? 3; })();
  const wordMouth = new T.Vector3(), wordLand = new T.Vector3(), camUp = new T.Vector3(), camDir = new T.Vector3(), camRight = new T.Vector3() /* (task HA1) */; let wordEE = 0, wordF = 0;
  const wordGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: '#ffe2a0', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .3 })); wordGlow.scale.set(glyphW * 1.05, .95, 1); word.add(wordGlow);
  const mouth = new T.Vector3(), landAt = new T.Vector3();
  const carriers = C.city.carriers.map((c, i) => { const m = carrier(c.cargo, 30 + i); m.visible = false; root.add(m); return { c, m, from: new T.Vector3(...c.from), to: new T.Vector3(...c.to) }; });

  // ── board 4: the tower ──
  const G4 = C.glass, tower = glassLilies({ height: G4.height, seed: 11 }) /* (task FM1, V1-04) */; tower.root.position.set(...G4.tower); tower.root.scale.setScalar(G4.scale); tower.root.visible = false; root.add(tower.root);
  const towerTop = new T.Vector3(G4.tower[0], G4.tower[1] + G4.height * G4.scale * .62, G4.tower[2]);

  const askAt = new T.Vector3(G4.tower[0] - .75, 2.1, G4.tower[2] + 1);   // (task FM1)

  // the terrace's signposts (canvas text) are not in board 4
  const signs: T.Object3D[] = [];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => { const m = o as T.Mesh; if (!m.isMesh || !m.visible) return; const mt = (Array.isArray(m.material) ? m.material[0] : m.material) as T.MeshBasicMaterial;
    const img = mt?.map?.image as unknown; if (!(img instanceof HTMLCanvasElement)) return; const p = m.getWorldPosition(new T.Vector3());
    if (p.x > -4 && p.x < 5 && p.z > -13 && p.z < -5.5 && p.y < 4 && !/balustrade|rail/i.test(m.name + (m.parent?.name ?? ''))) signs.push(m); });
  if (signs.length) console.log('[film] board 4 hides', signs.length, 'signs:', signs.map(o => o.name || o.parent?.name || '?').slice(0, 6).join(', '));

  // ── board 5 (task HA1): the arrival: the rivers of motes, the ripple in the paving, and he ──
  const B = C.birth, here = new T.Vector3(B.at[0], GROUND, B.at[1]), gatherAt = new T.Vector3(...B.rivers[0].by[1]);
  let river: MoteRiver | null = null, ripple: GroundRipple | null = null;
  const ringSpot = (i: number) => { const r = B.ring.find(x => x[0] === i); if (!r) return null; const a = r[1], d = r[2]; return [here.x + Math.sin(a) * d, here.z - Math.cos(a) * d] as V2; };   // (his front is north, -z)
  const waters: T.Mesh[] = [];   // (the court's own water: it takes the ring too)
  const buildArrival = () => {
    const pts: T.Vector3[] = [];
    for (const [x, z] of B.water) for (let k = 0; k < 14; k++) pts.push(new T.Vector3(x + (Math.random() - .5) * .8, .2, z + (Math.random() - .5) * .8));
    for (const [x, y, z, r] of B.trees) for (let k = 0; k < 50; k++) pts.push(new T.Vector3(x, y, z).add(tmp.randomDirection().multiplyScalar(r * Math.cbrt(Math.random()))));
    for (let k = 0; k < 110; k++) pts.push(new T.Vector3(B.walls.x[0] + Math.random() * (B.walls.x[1] - B.walls.x[0]), B.walls.y[0] + Math.random() * (B.walls.y[1] - B.walls.y[0]), B.walls.z));
    for (let i = 0; i < crowd.length; i++) { const s = ringSpot(i); if (s) for (let k = 0; k < 12; k++) pts.push(new T.Vector3(s[0] + (Math.random() - .5) * .1, 1.48, s[1] + (Math.random() - .5) * .1)); }   // (their breath)
    const v = (p: readonly number[]) => new T.Vector3(p[0], p[1], p[2]), M = B.motes;
    river = buildMoteRiver(root, { at: here, rivers: B.rivers.map(r => ({ ...r, from: v(r.from), by: [v(r.by[0]), v(r.by[1])] as [T.Vector3, T.Vector3] })), join: M.join, wide: M.wide, rise: { pts, share: M.rise, color: M.riseColor },
      shown: M.shown, leave: M.leave, land: B.land, last: B.last, made: B.made, count: M[quality().tier] /* (HA1-R3: Auto and a remembered tier too) */, size: M.size });
    g.scene.traverse(o => { if (o.name === 'styled-water') waters.push(o as T.Mesh); });
    const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0), walk = (W.__arcade?.walkable ?? (() => true)) as (x: number, z: number) => boolean;
    const paved = (x: number, z: number) => { if (!walk(x, z)) return false; ray.set(tmp2.set(x, 2, z), down); ray.far = 2.2; return !waters.some(w => ray.intersectObject(w, false).length > 0); };
    ripple = buildGroundRipple(root, { at: here.clone().setY(GROUND + .004), ...B.ripple, paved, screen: !W.__vlPost /* (task HA1, HA1-R13, R14: Low draws straight to the screen) */ });
    // their clothes go with the air of it (the cloth's own mask on the models)
    const seen = new Set<T.Material>(); for (const a of [...crowd, child]) a?.p.root.traverse(o => { const m = o as T.Mesh; if (!m.isMesh || !m.geometry.getAttribute('clothMask')) return;
      for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (!seen.has(mt)) { seen.add(mt); gustCloth(mt, ripple!); } });
    console.log('[film] arrival', JSON.stringify({ plates: ripple.plates, waters: waters.length, cloth: seen.size }));
  };
  /** his landing, in one place: the motes that came down are gathered onto his own body by his own call. Zip v5 lands in it (his gather plays
   *  V5Landing: crouched, a hand to the ground, up when he is whole); a Zip without a landing of his own kneels, and `stands` */
  let landed = false, ownLanding = false;
  const landing = (secs: number) => { const z = v3(); landed = true; if (!z?.gather) return; void z.gather(secs, B.from, true); ownLanding = !!z.state?.().acting;
    if (!ownLanding) kneels(); };
  // (HA1-R4) with reduced motion his clips stand still, and one just begun shows the pose before it: it is brought to where it would be, at once
  const settle = (secs: number, now = false /* (task FM1) whatever the setting */) => { if (!now && !(document.getElementById('reduced') as HTMLInputElement | null)?.checked) return; const r = W.__vlDebug?.zipRig as { update?(dt: number, speed: number, reduced: boolean): void } | undefined; for (let k = 0; k < secs; k += .1) r?.update?.(.1, 0, false); };
  const kneels = () => { v3()?.act?.('KneelIdle', { loop: true, blend: .02, still: 0 }); settle(.2); }, rises = (speed: number) => { v3()?.act?.('KneelUp', { speed, blend: .25, still: 1 }); settle(4); };   // (task HA1, HA1-R12: `still`, ZM1's: the frame he stands in with less motion)
  const stands = () => { if (!ownLanding) rises(1.25); };
  const whole = () => { landed = false; void v3()?.gather?.(.01, 0, false); v3()?.act?.(null, { blend: .3 }); settle(.5); /* (task HA1, HA1-R12: he was left on his knees) */ };   // (the film is cut short while he is being made)
  let tails: T.Object3D[] | null = null;
  /** his scarf, all of it: he has none until it is tied */
  const scarfOn = (on: boolean) => { const sc = scarf(); if (sc) sc.visible = on; tails ??= (() => { const l: T.Object3D[] = []; g.zip.traverse(o => { if (o.name === 'cloth-strip') l.push(o); }); return l; })(); for (const o of tails) o.visible = on; };
  /** the ring reaching somebody `d` m from it: 0, up, and settling */
  const struck = (t: number, d: number) => { const q = t - B.land - rippleAt(d); return smooth(-.1, .14, q) * (1 - smooth(.35, 1.7, q)); };
  /** (HA1-R6) the strike itself goes through all of them at once (each a hair after another); who is braced stays so until the ring has gone by */
  const braced = (t: number, d: number, i: number) => { const q = t - B.land - ((i * 7) % 5) * .018, past = t - B.land - rippleAt(d); return Math.max(smooth(-.05, .11, q) * (1 - smooth(.45, 1.7, past)), struck(t, d)); };
  // the court's and the town's own people near it: they turn to it as it comes, and it goes through them too (their own rigs do not know of the film: the
  // turns are laid over the pose they have this frame, and taken off again before the next if nothing has written it since)
  type Near = { r: T.Object3D; bones: Record<string, T.Bone>; yaw0: number; at: T.Vector3; sits: boolean; who: string; me: T.Object3D | null; was: unknown; k: number; /* (task HA1, HA1-R16) */ pose: Record<string, Turn>; left: Map<T.Bone, [T.Quaternion, T.Quaternion]> };
  let near5: Near[] | null = null;
  const findNear = () => { const l: Near[] = [], seen = new Set<T.Skeleton>(), mine = new Set<T.Object3D>(all.map(a => a.p.root));
    const only = (o: T.Object3D) => { const s = new Set<T.Skeleton>(); o.traverse(x => { const m = x as T.SkinnedMesh; if (m.isSkinnedMesh) s.add(m.skeleton); }); return s.size === 1; };
    g.scene.traverseVisible(o => { const m = o as T.SkinnedMesh; if (!m.isSkinnedMesh || !MODELS.has(m.name) || m.name === 'mira' || seen.has(m.skeleton)) return; seen.add(m.skeleton);
      let r: T.Object3D = m; for (let q: T.Object3D | null = m; q; q = q.parent) if (mine.has(q)) return; while (r.parent && r.parent !== g.scene && only(r.parent)) r = r.parent;
      const at = r.getWorldPosition(new T.Vector3()); if (Math.hypot(at.x - here.x, at.z - here.z) > 16) return; const bones: Record<string, T.Bone> = {}; for (const b of m.skeleton.bones) bones[b.name] = b;
      if (!bones.Hips || !bones.Head) return; const hy = bones.Hips.getWorldPosition(tmp).y - at.y, top = bones.Head.getWorldPosition(tmp).y - at.y, i = l.length;
      l.push({ r, bones, yaw0: r.rotation.y, at: r.position.clone(), sits: hy < top * .52, who: m.name, ...(() => { let q: T.Object3D | null = m; while (q && !q.userData.person) q = q.parent; return { me: q, was: q?.userData.directed }; })(), k: 0, /* (task HA1, HA1-R16) */ pose: Object.fromEntries(Object.entries(BRACE[i % BRACE.length]).filter(([n]) => !(n in CLOTH) && bones[n])), left: new Map() }); });
    console.log('[film] near', JSON.stringify(l.map(n => [n.who, +n.at.x.toFixed(1), +n.at.z.toFixed(1), n.sits]))); return l; };
  const nearTick = (t: number, dt: number, at5: T.Vector3) => { near5 ??= findNear(); near5.forEach((n, i) => {
    // (task HA1, HA1-R16) their faces and eyes are the film's too, through the one word a scene has over a person (real-people.ts `directed`)
    const here5 = n.r.position.distanceToSquared(n.at) <= .0025, sees = t > B.light.falls[0] + 1 + (i * 5) % 7 * .3;
    if (n.me) { if (here5 && sees) { const D = (n.me.userData.directed ??= {}) as { feel?: string; look?: T.Vector3 }; if (D === n.was) n.me.userData.directed = { ...D }; const E = n.me.userData.directed as { feel?: string; look?: T.Vector3 }; E.feel = feels(t, i + 3); E.look = swivel(n.at, at5, n.k, E.look ?? new T.Vector3()); } else n.me.userData.directed = n.was; }
    for (const [b, [mine, its]] of n.left) if (b.quaternion.equals(mine)) b.quaternion.copy(its); n.left.clear();
    if (n.r.position.distanceToSquared(n.at) > .0025) return;   // (on their way somewhere)
    const d = Math.hypot(n.at.x - here.x, n.at.z - here.z), k = braced(t, d, i + 3) * (n.sits ? .5 : 1);
    if (!n.sits && t > B.light.falls[0] + 1 + (i * 5) % 7 * .3) { n.k = stanceOf(n.r, n.bones.UpperLegL, n.bones.UpperLegR) ?? 0; const want = yawTo(here.x - n.at.x, here.z - n.at.z) - n.k /* (task HA1) */, dy = Math.atan2(Math.sin(want - n.r.rotation.y), Math.cos(want - n.r.rotation.y)); n.r.rotation.y += dy * Math.min(1, dt * 2.6); }
    if (k > .001) { const its = [...new Set([...Object.keys(n.pose), ...ARMS.filter(b => n.bones[b])])].map(b => [n.bones[b], n.bones[b].quaternion.clone()] as const);   // (task HA1)
      brace(n.bones, n.pose, k); for (const [b, q] of its) n.left.set(b, [b.quaternion.clone(), q]); } }); };
  const nearHome = () => { for (const n of near5 ?? []) { if (n.me) n.me.userData.directed = n.was; /* (task HA1) */ for (const [b, [mine, its]] of n.left) if (b.quaternion.equals(mine)) b.quaternion.copy(its); if (n.r.position.distanceToSquared(n.at) < .0025) n.r.rotation.y = n.yaw0; } near5 = null; };
  // ── the gift (HA1-R2): his scarf in her hands, laid to his throat, wound round, and then it is his own ──
  let limbs: T.Object3D[][] = []; const solids: Solid[] = [];   // (task HA1, HA1-R21)
  let sash: Sash | null = null; const neckIn = new T.Vector3(); let neckBone: T.Object3D | null = null;
  const giftAt: SashAt = { left: new T.Vector3(), right: new T.Vector3(), neck: new T.Vector3(), front: new T.Vector3(0, 0, -1), lay: 0, wind: 0, body: 1, t: 0 };
  const buildGift = () => { const sc = scarf() as T.SkinnedMesh | undefined, bone = sc?.skeleton?.bones.find(b => b.name === 'Neck'); if (!sc || !bone) return; const ix = sc.geometry.getIndex(), p = sc.geometry.getAttribute('position'), box = new T.Box3(); if (!ix) return;
    for (let i = 0; i < ix.count; i++) box.expandByPoint(tmp.fromBufferAttribute(p, ix.getX(i))); const size = box.getSize(new T.Vector3()); box.getCenter(neckIn).applyMatrix4(sc.bindMatrix).applyMatrix4(sc.skeleton.boneInverses[sc.skeleton.bones.indexOf(bone)]); neckBone = bone;
    const mt = (Array.isArray(sc.material) ? sc.material[0] : sc.material) as T.MeshLambertMaterial, r = Math.min(size.x, size.z) * .5; sash = buildSash(root, { color: mt.color, radius: r * 1.06, width: Math.min(.12, size.y * .8), ends: [.6, .48] });   // (task HA1, HA1-R31: one length for either body, the one the sheets were judged at; they come down along his own two tails whatever those measure)
    limbs = (['L', 'R'] as const).map(X => ['UpperArm', 'LowerArm', 'Hand'].map(n => g.zip.getObjectByName(n + X)).filter((b): b is T.Object3D => !!b)).filter(l => l.length === 3);
   
    console.log('[film] gift', JSON.stringify({ r: +r.toFixed(3), box: size.toArray().map(x => +x.toFixed(3)) })); };
  /** where his own two tails hang now (each a line down its middle), for the cloth's ends to come down on */
  const tailLines = () => { const l: T.Vector3[][] = []; for (const o of tails ?? []) { const m = o as T.Mesh, p = m.geometry.getAttribute('position'), u = m.geometry.getAttribute('stripUv'); if (!u) continue; const rows = new Map<number, [T.Vector3, number]>(); for (let i = 0; i < p.count; i++) { const k = Math.round(u.getY(i) * 1000), e = rows.get(k) ?? [new T.Vector3(), 0] as [T.Vector3, number]; e[0].add(tmp.fromBufferAttribute(p, i)); e[1]++; rows.set(k, e); } l.push([...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, [v, n]]) => m.localToWorld(v.divideScalar(n)))); } return l; };
  const neckNow = () => { if (neckBone) { neckBone.updateWorldMatrix(true, false); giftAt.neck.copy(neckIn).applyMatrix4(neckBone.matrixWorld); } };
  /** before her pose is set: where her hands should be */
  const giftHands = (t: number, ch: Actor, busy: number) => { const G = B.child.gift, r = ch.p.root; r.updateWorldMatrix(true, false); giftAt.lay = smooth(G.lay[0], G.lay[1], t); giftAt.wind = smooth(G.wind[0], G.wind[1], t); giftAt.t = t; giftAt.body = 1 - smooth(G.drawn[0], G.drawn[1], t); neckNow(); const sh = r.getObjectByName('UpperArmR'), shoulders = sh ? sh.getWorldPosition(tmp).y - r.position.y : .8; giftAt.front.subVectors(r.position, giftAt.neck).setY(0).normalize();
    for (const X of ['L', 'R'] as const) { const v = reach[X].set((X === 'R' ? 1 : -1) * G.hold[0], G.hold[1], -G.hold[2]).multiplyScalar(shoulders / r.scale.y); r.localToWorld(v); if (sash && giftAt.lay > 0) v.lerp(sash.hold(giftAt, X === 'R', tmp2), giftAt.lay); }
    reach.k = (1 - .75 * busy) * (1 - smooth(G.wind[1] - .05, G.wind[1] + .4, t)); };   // (task HA1, HA1-R20: they let go once it is round him)
  /** after it: the cloth between them */
  const giftCloth = (t: number, ch: Actor) => { if (!sash || t >= B.child.gift.drawn[1]) { sash?.set(null); return; } let L: T.Object3D | undefined, R: T.Object3D | undefined; ch.p.root.traverse(o => { if (o.name === 'HandL') L = o; else if (o.name === 'HandR') R = o; }); if (!L || !R) { sash.set(null); return; }
    L.getWorldPosition(giftAt.left); R.getWorldPosition(giftAt.right); neckNow(); giftAt.tails = giftAt.wind > .2 ? tailLines() : undefined;   // (task HA1, HA1-R22)
    // (HA1-R21) his arms and the slope of his shoulders, as the cloth meets them
    { let n = 0; const put = (a: T.Object3D, b: T.Object3D, r: number, drop = 0) => { const s = solids[n++] ??= { a: new T.Vector3(), b: new T.Vector3(), r: 0 }; a.getWorldPosition(s.a).y -= drop; b.getWorldPosition(s.b).y -= drop; s.r = r; };
      for (const l of limbs) { const u = l[0].getWorldPosition(tmp).distanceTo(l[1].getWorldPosition(tmp2)); put(l[0], l[1], u * .24); put(l[1], l[2], u * .19); } if (limbs.length === 2) { const w = limbs[0][0].getWorldPosition(tmp).distanceTo(limbs[1][0].getWorldPosition(tmp2)); put(limbs[0][0], limbs[1][0], w * .24, w * .1); } solids.length = n; giftAt.solids = solids; }
    sash.set(giftAt); };
  // they lean back from it, an arm up or both, each in their own way (bones a person lacks are passed over)
  const CLOTH: Record<string, Turn> = { CapeB1: [-.5, 0, 0], CapeB2: [-.75, 0, 0], ClothB: [-.6, 0, 0], ClothF: [-.3, 0, 0], Sash1: [-.8, 0, .1], Sash2: [-.7, 0, .1], PanelF: [-.35, 0, 0], BeardB: [-.5, 0, 0] };
  // (task HA1, HA1-R16) a recorded stance under it (hands at the waist, a hand held out) turned the raised arms into waves: the arms are let hang first, then raised
  const ARMS = ['UpperArmL', 'UpperArmR', 'LowerArmL', 'LowerArmR', 'HandL', 'HandR'], HANG = new T.Quaternion();
  const brace = (bones: Record<string, T.Bone>, pose: Record<string, Turn>, k: number) => { for (const n of ARMS) bones[n]?.quaternion.slerp(HANG, k * .92); applyPose(bones, pose, k); };
  addFeelings({ struck: B.struck });   // (task HA1, HA1-R16)
  /** what everybody there feels, by the film's clock */
  const feels = (t: number, i: number) => t < B.motes.leave ? 'asking' : t > B.land - .5 && t < B.land + 2.1 + (i % 4) * .3 ? 'struck' : t < B.made + 1 ? 'lit' : 'happy';   // (task HA1, HA1-R16)
  const BRACE: Record<string, Turn>[] = [
    { ...CLOTH, Spine: [.1, 0, 0], Chest: [.12, 0, 0], UpperArmR: [1.5, 0, -.12], LowerArmR: [1.55, 0, 0], UpperArmL: [.6, 0, .1], LowerArmL: [1.2, 0, 0], Head: [-.1, 0, 0] },   // (task HA1, HA1-R16: two arms)
    { ...CLOTH, Spine: [.16, 0, .05], Chest: [.18, -.2, 0], UpperArmL: [1.2, 0, .1], UpperArmR: [1.45, 0, -.1], LowerArmL: [1.6, 0, 0], LowerArmR: [1.5, 0, 0], Head: [-.16, .12, 0] },   // (task HA1, HA1-R16)
    { ...CLOTH, Spine: [.08, 0, .06], Chest: [.12, .25, 0], UpperArmL: [1.5, 0, .12], LowerArmL: [1.5, 0, 0], UpperArmR: [.5, 0, -.15], LowerArmR: [1.5, 0, 0] },   // (task HA1, HA1-R16)
    { ...CLOTH, Spine: [.14, 0, 0], Chest: [.1, 0, 0], UpperArmL: [.85, 0, .1], UpperArmR: [.85, 0, -.1], LowerArmL: [1.95, 0, 0], LowerArmR: [1.95, 0, 0] },   // (task HA1, HA1-R16)
  ];
  // (task HA1) a recorded stance carries the way its actor happened to stand (up to a quarter turn off): the town stood with its shoulder to him. How far each
  // body is turned from its own front is read off the hips, and taken back in how it is placed (and in where it is told to look, which is told from the front)
  /** how far a body stands turned from its own front, off its hips */
  const stanceOf = (r: T.Object3D, L?: T.Object3D, R?: T.Object3D) => { if (!L || !R) return null; for (const [b, v] of [[L, legL], [R, legR]] as const) { b.updateWorldMatrix(true, false); r.worldToLocal(v.setFromMatrixPosition(b.matrixWorld)); } return Math.atan2(legL.z - legR.z, -(legL.x - legR.x)); };   // (task HA1)
  /** a place to look at, for somebody at `p` whose root is set `k` off its front */
  const swivel = (p: { x: number; z: number }, look: T.Vector3, k: number, out: T.Vector3) => { const dx = look.x - p.x, dz = look.z - p.z, c = Math.cos(k), s = Math.sin(k); return out.set(p.x + dx * c - dz * s, look.y, p.z + dx * s + dz * c); };   // (task HA1)
  const swung = new Map<Actor, { k: number; legs: [T.Object3D, T.Object3D] | null }>(), legL = new T.Vector3(), legR = new T.Vector3();
  const facing = (a: Actor, x: number, z: number, yaw: number, look: T.Vector3) => { const k = swung.get(a)?.k ?? 0; place(a, x, z, yaw - k); a.p.lookAt(swivel({ x, z }, look, k, tmp2)); };   // (task HA1)
  const readStance = (a: Actor, dt: number, now: boolean) => { let e = swung.get(a); if (!e) { const L = a.p.root.getObjectByName('UpperLegL'), R = a.p.root.getObjectByName('UpperLegR'); swung.set(a, e = { k: 0, legs: L && R ? [L, R] : null }); } if (!e.legs) return;
    const off = stanceOf(a.p.root, ...e.legs)!, d = Math.atan2(Math.sin(off - e.k), Math.cos(off - e.k)); e.k += d * (now ? 1 : 1 - Math.exp(-dt * 5)); };
  const scarf = () => g.zip.getObjectByName('ZipScarf');
  const v3 = () => W.__vlZipV3 as { gather?(secs?: number, from?: number, land?: boolean): Promise<void>; /* (task HA1) */ feel(n: string | null, s?: number): void; look(x: number | null, y?: number): void; react?(n: string): void; act?(n: string | null, o?: object): void; express?(n: string | null, s?: number): void; state?(): { expression: string | null; acting?: string | null } } | null;
  // (FL2) his head, found on his body (his eyes now shut and open through his own `closed` expression, not the lid bones)
  let headBone: T.Object3D | null | undefined;
  const head = () => headBone === undefined ? (headBone = g.zip.getObjectByName('Head') ?? null) : headBone;
  // (task PM3, a trial for the look) `made=arise`: as he is made he finds his legs (Arise from its kneel) instead of AN2's breath
  const madeTry = new URLSearchParams(location.search).get('made');

  // the glass man of the court is played by the film's own (the same seed) while the film is on him
  const courtGlass = () => actor('glass');
  /** the court's own people who stand where board 4 is played (they are back after it) */
  const courtNear4 = () => ['friendA', 'friendB'].map(actor).filter((x): x is Townsperson => !!x);
  // the run's play (its things' words, their lights) is not in the film
  let playObj: T.Object3D | null | undefined, playWas = true;
  const play = () => (playObj ??= g.scene.getObjectByName('play') ?? null) || (playObj = undefined, null);

  // ── poses (kit/acting turns: x forward/up for the arms) ──
  const SPEAK: Record<string, Turn> = { UpperArmR: [1.25, 0, -.25], LowerArmR: [.35, 0, 0], Chest: [-.12, 0, 0], Head: [-.25, 0, 0] };
  // (task FM1, V1-09) at talk (a hand turned up, arms folded, a hand at the hip, both hands shaping something), and as the wonder comes up (hands to the mouth, one that points, arms opening)
  const TALK: Record<string, Turn>[] = [{ UpperArmR: [.55, 0, -.12], LowerArmR: [1.25, 0, 0], Chest: [0, .12, 0] }, { UpperArmL: [.55, 0, -.25], LowerArmL: [1.75, 0, -.5], UpperArmR: [.5, 0, .25], LowerArmR: [1.75, 0, .5] }, { UpperArmL: [.7, 0, .1], LowerArmL: [1.1, 0, 0], UpperArmR: [.6, 0, -.1], LowerArmR: [1.35, 0, 0] }, { UpperArmL: [.35, 0, .1], LowerArmL: [1.5, 0, -.3], Chest: [0, -.14, 0] }];
  const AWED: Record<string, Turn>[] = [{ UpperArmL: [1.05, 0, -.12], LowerArmL: [2.05, 0, 0], UpperArmR: [1.05, 0, .12], LowerArmR: [2.05, 0, 0], Chest: [.1, 0, 0] }, { UpperArmR: [2.1, 0, -.1], LowerArmR: [.15, 0, 0], Chest: [.12, 0, 0] }, { UpperArmL: [.75, 0, .55], LowerArmL: [.5, 0, 0], UpperArmR: [.75, 0, -.55], LowerArmR: [.5, 0, 0], Chest: [.14, 0, 0] }, { UpperArmR: [1.0, 0, .1], LowerArmR: [2.1, 0, 0], Chest: [.08, 0, 0] }];
  const CHEER: Record<string, Turn> = { UpperArmL: [2.2, 0, .3], UpperArmR: [2.2, 0, -.3], LowerArmL: [.4, 0, 0], LowerArmR: [.4, 0, 0], Head: [-.25, 0, 0] };
  /** alone with it: the head a little forward and tilted, the hands loose (a question, not a cheer) */
  const ASK: Record<string, Turn> = { Head: [-.12, 0, .14], Chest: [.06, 0, 0], Spine: [.04, 0, 0] };
  const crowdAt = new T.Vector3(G4.tower[0] + 1, 1.5, G4.tower[2] - 1.2), crowdGone = new T.Vector3(...G4.gone);
  const TIE: Record<string, Turn> = { UpperArmL: [1.0, 0, .2], UpperArmR: [1.0, 0, -.2], LowerArmL: [.4, 0, 0], LowerArmR: [.4, 0, 0], Head: [-.25, 0, 0], Chest: [-.12, 0, 0] };   // (task HA1: he is on one knee before her: her hands at his neck, not over her own eyes)
  const WALKOUT: Record<string, Turn> = { UpperArmL: [.25, 0, .5], UpperArmR: [.25, 0, -.5], Head: [-.2, 0, 0], Chest: [-.08, 0, 0] };

  const gazeAt = new T.Vector3(), SHORE = ((p: readonly number[]) => [p[0], p[2]])(FILM.shots[FILM.shots.length - 1].keys[0].p as readonly number[]);   // (task HA1)
  const board = (t: number) => t < 19 ? 2 : t < 34 ? 3 : t < 44 ? 4 : 5;

  function tick(t: number, dt: number) {
    const b = board(t), jumped = Math.abs(t - lastT - dt) > .3; lastT = t;
    // the Warden is not in the film: whatever the run has made of him this frame waits until the film is done
    const wd = warden(); if (wd) { wardenWas = wd.visible; wd.visible = false; }
    // he is made where the run will start him (the run begins at the hand-over: story.ts), facing the court
    // (task AN2: held to the spot, not let drift 0.3 m first: pushed and put back, he jogged on the spot at true speed and
    // the first breath he is given was cut short by it)
    if (Math.hypot(g.zip.position.x - here.x, g.zip.position.z - here.z) > .01) { g.zip.position.set(here.x, here.y, here.z); g.zip.rotation.y = 0; }
    for (const a of all) { a.p.root.visible = false; a.speed = 0; a.pose = null; a.poseK = 0; a.braced = false; /* (task HA1) */ a.still = 0; a.p.lookAt(null); }
    bridge.root.visible = false; tower.root.visible = false; word.visible = false; for (const c of carriers) c.m.visible = false;
    const cg = courtGlass(); if (cg) cg.root.visible = b !== 4;
    for (const p of courtNear4()) p.root.visible = b !== 4;
    const pl = play(); if (pl) { if (pl.visible) playWas = true; pl.visible = false; }
    g.zip.visible = b === 5 && t >= B.land;   // (task HA1)

    if (b === 3) {
      // she stands on the rim, steps out into the air with a word, and walks on what it made, never looking down
      const st = stepper, sp = smooth(S.step, S.step + S.grow, t);
      bridge.root.visible = t >= S.word - .05; { const x = Math.max(0, Math.min(1, (t - S.word) / S.grow)); bridge.k = (x < .08 ? x * x / .16 : x - .04) / .96; } bridge.tick(t);   // (task FM1, V1-24: it grows at her own pace, all the way; was smooth())
      if (st) {
        if (t < S.step) { place(st, S.from[0], S.from[1], yawTo(rim.x - S.from[0], rim.z - S.from[1])); const k = smooth(S.start, S.step, t); st.p.root.position.lerpVectors(tmp.set(S.from[0], GROUND, S.from[1]), tmp2.copy(rim).setY(GROUND), k); st.speed = k > 0 && k < 1 ? S.walk : 0; }
        else { const u = Math.max(0, Math.min(1, bridge.k - .06)) * .98; bridge.at(u, tmp); const ahead = bridge.at(Math.min(1, u + .02), tmp2); place(st, tmp.x, tmp.z, yawTo(ahead.x - tmp.x, ahead.z - tmp.z), tmp.y + .02); st.speed = sp < 1 ? S.walk : 0; st.pose = WALKOUT; st.poseK = smooth(S.step, S.step + .8, t); }
        // the word: her mouth opens just before the step; the word leaves it and flies down to the rim's edge, the bridge from there
        st.p.feel(t > S.word - 1.15 && t < S.word + .3 ? 'about' : t >= S.word + .5 ? 'happy' : 'warm'); st.p.saying = null;
        headOf(st, anchors.stepper ??= new T.Vector3());
        const wk = (t - (S.word - 1.0)) / 1.0;
        if (wk > 0 && wk < 1.5) {
          // out of her mouth, forward into the air, then down to where the bridge begins
          eyes(st, mouth).add(tmp.set(0, -.08, 0)); bridge.at(.035, landAt); landAt.y += .85;   // (FL2: the east rim has a parapet: the word comes to rest over it, in sight)
          // (FL2 second pass) it leaves her mouth toward the lens and up, and is held there a moment to be read (in front of the
          // pole and the parapet); then it falls to where the bridge begins
          const e = Math.min(1, wk), ee = e * e * (3 - 2 * e), f = Math.max(0, Math.min(1, (wk - 1) * 2));
          holdAt.set(...S.lens).sub(mouth).setY(0).normalize().multiplyScalar(.75).add(mouth); holdAt.y += .3; holdAt.x += S.holdSide[0]; holdAt.z += S.holdSide[1];
          word.position.lerpVectors(mouth, holdAt, ee).lerp(landAt, f * f);
          word.visible = true; word.quaternion.copy(g.camera.quaternion); wordMouth.copy(mouth); wordLand.copy(landAt); wordEE = ee; wordF = f;
          const fade = wk < 1 ? Math.min(1, wk * 4) : Math.max(0, 1 - (wk - 1) * 2);
          word.scale.setScalar(.3); (wordGlow.material as T.SpriteMaterial).opacity = .16 * fade;
          ((wordGlyph.material as T.Material & { opacity: number }).opacity = fade);
          anchors.word = word.position;
        } else word.visible = false;
      }
      once('word3', S.word, () => sound?.word(988));
      // people stroll the court with nothing in their hands
      for (const [i, a0, b0] of C.city.strollers) { const a = crowd[i]; if (!a) continue; const L = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]), k = Math.min(1, (t - C.city.strollFrom) * C.city.strollSpeed / L);
        place(a, 0, 0, yawTo(b0[0] - a0[0], b0[1] - a0[1])); lerp2(a0, b0, k, GROUND, a.p.root.position); a.speed = k < 1 ? C.city.strollSpeed : 0; }
      for (const c of carriers) { const k = (t - c.c.t0) / (c.c.t1 - c.c.t0); if (k < 0 || k > 1) continue; c.m.visible = true; c.m.position.lerpVectors(c.from, c.to, k); c.m.position.y += Math.sin(t * 1.7 + c.c.t0) * .08; c.m.rotation.y = yawTo(c.to.x - c.from.x, c.to.z - c.from.z) + Math.sin(t * .8) * .1; c.m.rotation.z = Math.sin(t * 1.3 + c.c.t0) * .04; (c.m.userData.tick as ((t: number) => void) | undefined)?.(t); }
    }

    for (const o of signs) o.visible = b !== 4;
    if (b === 4) {
      // he speaks; the tower grows beside him; the cheer; they walk on; he stays; the cheer leaves his face; he looks at it,
      // as if asking it something
      const m = man, G = G4;
      tower.root.visible = true; tower.k = smooth(G.grow[0], G.grow[1], t); tower.tick(t); /* (task FM1) */
      if (m) { place(m, G.at[0], G.at[1], G.face);
        const sp = smooth(G.speak - .4, G.speak, t) * (1 - smooth(G.grow[1] - .3, G.grow[1] + .5, t));
        m.pose = t < G.grow[1] + .5 ? SPEAK : ASK; m.poseK = t < G.grow[1] + .5 ? sp : smooth(G.alone, G.alone + 2, t);
        m.p.feel(t < G.speak - .4 ? 'warm' : t < G.grow[1] ? 'lit' : t < G.fade ? 'happy' : t < G.alone ? 'warm' : t < G.ask ? 'far' : 'asking');
        m.p.lookAt(t < G.speak ? towerTop : t < G.fade ? (t < G.cheer + .3 ? towerTop : crowdAt) : t < G.alone ? crowdGone : askAt /* (task FM1: a flower on the lens's side of it, so his face is seen) */);
        m.still = smooth(G.alone, G.alone + 2, t) * .7;
        eyes(m, anchors.man ??= new T.Vector3()); }
      once('word4', G.speak, () => { sound?.word(784); sound?.word(1175, .35); sound?.word(1568, .7); });
      once('held4', G.alone, () => sound?.held(6));
      for (const [i, x, z, ox, oz] of G.round) { const a = crowd[i]; if (!a) continue;
        const go = G.leave + i * .22;
        // (task AN2) the cheer on a captured clip (both hands up, Meshy's CheerHands), the authored arms at a third over it
        // (task AN3) not one cheer on everyone: recorded joy (arms flung out), both arms waving, a laugh into the belly among them
        once('cheerclip' + i, G.cheer + i * .07, () => { const c = CROWD_CHEER[i % CROWD_CHEER.length]; a.p.play?.(c.clip, { speed: c.pace + (i % 3) * .06, blend: .2, from: c.from }); });
        const faceT = yawTo(G.tower[0] - x, G.tower[2] - z);
        // (task FM1, V1-09) they were talking: turned to each other, each with something for their hands; then it catches them, one after another
        const pr = G.pairs.find(p => p.includes(i)), mate = pr && G.round.find(R => R[0] === (pr[0] === i ? pr[1] : pr[0])), T0 = G.turn.from + ((i * 5) % 8) * G.turn.step, seen = smooth(T0, T0 + G.turn.secs, t);
        if (t < G.cheer && mate) { const faceM = yawTo(mate[1] - x, mate[2] - z) + (i % 2 ? .3 : -.3), dm = Math.atan2(Math.sin(faceT - faceM), Math.cos(faceT - faceM)); place(a, x, z, faceM + dm * smooth(T0 + .1, T0 + .1 + G.turn.secs, t)); a.p.lookAt(seen > .3 ? towerTop : headOf(crowd[mate[0]], tmp)); a.p.feel(seen > .5 ? 'lit' : 'warm');
          const up = Math.max(0, Math.min(1, (t - T0 - .35) / .8)); a.pose = up > 0 ? AWED[i % AWED.length] : TALK[i % TALK.length]; a.poseK = up > 0 ? smooth(0, 1, up) : 1 - smooth(T0, T0 + .35, t); }
        else if (t < go) { place(a, x, z, faceT); a.p.lookAt(towerTop); a.pose = CHEER; a.poseK = .35 * smooth(G.cheer + i * .06, G.cheer + .35 + i * .06, t) * (1 - smooth(G.leave - .4, G.leave + .2, t)); a.p.feel(t > G.cheer ? 'laugh' : 'curious'); }
        else {
          // (task AN3) and they go already talking: the two halves of a recorded walk-and-talk on every other pair, the rest just go
          once('cheerend' + i, go, () => { const w = CROWD_LEAVE[i % CROWD_LEAVE.length]; if (w) a.p.play?.(w, { speed: .95, blend: .5 }); else a.p.play?.(null, { blend: .5 }); });
          // the turning away: the body comes round over 0.8 s as the first steps are taken (a turn, not a cut)
          const tk = smooth(go, go + .8, t), away = yawTo(ox, oz), dy = Math.atan2(Math.sin(away - faceT), Math.cos(away - faceT));
          const k = Math.max(0, t - go - .15) * 1.0 * (.4 + .6 * tk); const d = Math.hypot(ox, oz); place(a, x + ox / d * k, z + oz / d * k, faceT + dy * tk); a.speed = .35 + .65 * tk; a.p.feel('warm'); }
      }
      once('cheer4', G.cheer, () => { sound?.laugh(); sound?.laugh(.25); });   // (AN2: their arms are the captured cheer now, not the wave)
      anchors.tower = towerTop;
    }

    if (b === 5) {
      // the town gathered round the pool, quiet, all turned to where it will happen
      // (task HA1) they look up into it, follow it down, and lean back as the ring in the paving reaches them, each in their own way
      const head5 = gazeAt.copy(gatherAt).lerp(tmp.copy(here).setY(9), smooth(B.motes.leave + .6, B.land - 1, t)).lerp(tmp.copy(here).setY(t < B.made ? .7 : 1.1), smooth(B.land - .6, B.land + .1, t));
      const looks = smooth(B.light.falls[0] + .7, B.light.falls[1], t);
      for (let i = 0; i < crowd.length; i++) { const s = ringSpot(i), a = crowd[i]; if (!s || !a) continue; const d = Math.hypot(s[0] - here.x, s[1] - here.z), k = braced(t, d, i), back = 1 + .07 * struck(t, d) * (i % 3);
        facing(a, here.x + (s[0] - here.x) * back, here.z + (s[1] - here.z) * back, yawTo(here.x - s[0], here.z - s[1]), looks * 14 > (i * 5) % 14 ? head5 : tmp.copy(here).setY(1.2)); a.still = .6 * (1 - smooth(B.child.tie[0], B.child.tie[1], t)) * (1 - smooth(B.land - .1, B.land, t) * (1 - smooth(B.land + .35, B.land + .7, t))) /* (task HA1, HA1-R34: they duck at a frightened pace, then stay down) */;
        if (findClip(CROWD_STRUCK[i % CROWD_STRUCK.length].clip)) { a.pose = null; once('struck5' + i, B.land - .1 + d * .03, () => { const c = CROWD_STRUCK[i % CROWD_STRUCK.length]; a.p.play?.(c.clip, { speed: c.speed, from: c.from, blend: .16 }); }); once('looks5' + i, B.land + 1.35 + (i * 3 % 7) * .16, () => a.p.play?.(null, { blend: .55 })); }   // (task HA1, HA1-R16: down with their arms over their heads, then up one by one to see what is there)
        else { a.pose = BRACE[i % BRACE.length]; a.poseK = k; a.braced = true; }   // (task HA1)
        if (t >= C.handover.at && Math.hypot(a.p.root.position.x - SHORE[0], a.p.root.position.z - SHORE[1]) < 1.3) a.p.root.visible = false;   // (task HA1, AV5-F08: the hand-over's lens was cut into this one's turban)
        a.p.feel(feels(t, i)); }
      nearTick(t, dt, head5);   // (task HA1, HA1-R16)
      court()?.gaze(t < B.made ? head5 : here);
      river?.set(t, 1 - .5 * smooth(B.land + .1, B.land + .9, t));   // (the burst, then he is what is seen)
      river?.view(g.camera, g.renderer.domElement.height);
      const since = t - B.land; ripple?.set(since, 1, since > 0 ? Math.exp(-since * 1.1) * (1 - smooth(1.5, 3.4, since)) : smooth(-.5, 0, since) * .7);
      // the court's water takes the ring as it crosses it (its own ripples: kit/styled-water.ts)
      for (let k = 0; k < 9; k++) once('ring5' + k, B.land + rippleAt(.8 + k * .75), () => { for (const w of waters) { const U = (w.material as T.ShaderMaterial).uniforms, S = U.rippleSources?.value as T.Vector4[] | undefined; if (!S?.length) continue; const j = k % S.length;
        const a = -.9 + k * 1.7, r = .8 + k * .75; S[j].set(here.x + Math.sin(a) * r, U.time.value, here.z - Math.abs(Math.cos(a)) * r, 1.6); U.rippleCount.value = Math.max(U.rippleCount.value, j + 1); } });
      anchors.gather = head5;
      once('gather5', C.birth.start, () => sound?.arrival(B.land - B.start)); once('hush5', B.land - .14, () => sound?.hush()); once('strike5', B.land, () => sound?.strike(B.made - B.land)); once('whole5', B.made - .1, () => sound?.whole());   // (HA1-R1)
      once('pave5', B.land - .3, () => { const l: T.Object3D[] = []; g.scene.traverseVisible(o => { if ((o as T.Mesh).isMesh && o.userData.oaPave && !/petal|leaf|leaves/i.test(o.name + ((o as T.Mesh).material as T.Material)?.name)) l.push(o); }); console.log('[film] paving', l.length); /* (task HA1, HA1-R24) */ try { ripple?.picture(g.renderer, g.scene, l); } catch (e) { console.warn('[film] the paving', e); } });   // (HA1-R5: the plates wear it)
      if (t >= B.land && !landed && t < B.made - .4) landing(B.made - t);
      once('stands5', B.made - .15, () => { if (landed) stands(); });
      if (t >= B.land) scarfOn(t >= B.child.gift.drawn[0]);   // (AV5-F12, HA1-R2: under the cloth she has wound there, as that draws in)
      // (FL2 second pass) turned west for the eyes shot only (the cuts either side hide the turn), north again for the tie
      g.zip.rotation.y = t < B.turn.from ? B.turn.land : t < B.turn.to ? B.turn.yaw : 0;   // (task HA1: he comes down three-quarters to the lens)
      once('calm5', B.land, () => v3()?.feel('calm', .3));
      // (task HA1, AV5-F12: she could not reach) he has gone down on a knee to her, eye to eye; he gets up once it is tied
      once('knee5', B.turn.to, () => { kneels(); settle(.3, true); });   // (task FM1, V1-34: he is on his knees from the cut's first frame; he dropped to them over the next few, and the lens with him)
      once('up5', B.child.back + .15, () => rises(1.4));
      // the child crosses the stones, ties the scarf, laughs, steps back
      const ch = child, P = B.child.path;
      if (ch && t >= B.child.walk[0] - .1) {
        const wk = smooth(B.child.walk[0], B.child.walk[1], t), back = smooth(B.child.back, B.child.back + 1.2, t);
        const seg = wk * (P.length - 1), i0 = Math.min(P.length - 2, Math.floor(seg)), f = seg - i0;
        const x = P[i0][0] + (P[i0 + 1][0] - P[i0][0]) * f, z = P[i0][1] + (P[i0 + 1][1] - P[i0][1]) * f;
        { const A = B.child.after, gone = t >= C.handover.at, cx = gone ? A[0] : x, cz = gone ? A[1] : z - back * .55; place(ch, cx, cz, yawTo(here.x - cx, here.z - cz)); }   // (task HA1, HA1-R26: at the last cut she stands clear of the lens that is coming)
        ch.speed = wk > 0 && wk < 1 ? .7 : back > 0 && back < 1 && t < C.handover.at ? .4 : 0;   // (task HA1)
        ch.pose = TIE; ch.braced = false; /* (task HA1, HA1-R32) */ ch.poseK = smooth(B.child.tie[0], B.child.tie[0] + .35, t) * (1 - smooth(B.child.tie[1] - .1, B.child.tie[1] + .3, t));
        ch.p.lookAt(tmp.copy(here).setY(.95)); ch.p.feel(t > B.child.tie[1] ? 'happy' : 'asking');
        headOf(ch, anchors.child ??= new T.Vector3());
      } else if (ch) { const s0 = B.child.path[0]; place(ch, s0[0], s0[1], yawTo(here.x - s0[0], here.z - s0[1])); ch.p.lookAt(head5); ch.pose = BRACE[3]; ch.braced = true; ch.poseK = braced(t, 2.8, 2); }   // (task HA1)
      if (ch) giftHands(t, ch, t < B.child.walk[0] ? ch.poseK : 0);
      if (ch) (ch.p as { curl?(l: number | null, r: number | null): void }).curl?.(reach.k > .05 ? .8 : null, reach.k > .05 ? .8 : null);   // (task HA1, HA1-R20: her hands close on it)
      once('laugh5', B.child.tie[1], () => sound?.laugh());
      // (task AN3) the town waiting round the pool, each in their own recorded stance; at the child's laugh some laugh with it
      once('wait5', C.birth.start, () => crowd.forEach((a, i) => (a.p as { idle?: (n: string | null, o?: object) => void }).idle?.(CROWD_WAIT[i % CROWD_WAIT.length], { speed: .85 + (i % 4) * .06, from: (i * .37) % 1 })));
      crowd.forEach((a, i) => { const L = CROWD_LAUGH[i % CROWD_LAUGH.length]; if (L) once('laughclip5-' + i, B.child.tie[1] + .15 + (i % 4) * .12, () => a.p.play?.(L, { speed: 1, blend: .3 })); });
      once('ease5', C.handover.at, () => crowd.forEach(a => (a.p as { idle?: (n: string | null, o?: object) => void }).idle?.(null, { blend: .5 })));   // (task HA1, HA1-R18: they leave their stances at the last cut, not as control is given)
      // (FL2) his eyes: shut while he is made, then they open (the lids from closed, over B.eyes.opening s), and with them the
      // look of wonder; then the long breath and the look round (AN2's captured BreatheLook)
      // (FL2 fourth pass) through his own `closed` expression (ZC5, e492db3: lids shut, eyes still, no blinks), not the lid
      // bones: shut as the build begins; at E.open the next expression, wonder, blends in over the opening's own E.opening s
      const E = B.eyes;
      // held each frame from the film's time (not a one-off cue, so a seek or a late frame lands on the right face): shut from
      // the build to E.open; then, if still shut, wonder over E.opening s (later expressions are left alone)
      { const z = v3(), was = z?.state?.().expression ?? null;
        if (t >= B.land && t < E.open) { if (was !== 'closed') z?.express?.('closed', .3); }
        else if (t >= E.open && was === 'closed') z?.express?.('wonder', E.opening); }
      // (task AN2) made: the long breath and the look round (captured)
      once('made5', B.breath, () => { if (madeTry === 'arise') v3()?.act?.('Arise', { speed: .55, blend: .5, from: .42 }); else v3()?.react?.('made'); });
      // (FL2) the tie: he stands still (the breath let go) and looks down at her; at her laugh a smile; then up and out at the place
      once('tie5', B.child.tie[0] - .2, () => { const z = v3(); /* (task HA1: the breath ends in the kneel, knee5) */ z?.express?.(null, .8); z?.look(0, -.15); });
      once('smile5', B.smile, () => v3()?.feel('joy', 1.2)); once('eased5', B.out + .1, () => v3()?.feel('calm', 2.2));   // (task HA1) a flush of gold at the gift, and it goes: he is himself when the player has him
      once('out5', B.out, () => v3()?.look(.28, .38));
      anchors.zip = tmp2.copy(here).setY(.9).clone();
      const hb = head(); if (hb) { hb.getWorldPosition(anchors.zipEyes ??= new T.Vector3()); anchors.zipEyes.y += .07; }
      // (the game fades him when its own follow lens comes near him; the film's lens is elsewhere)
      g.zip.traverse(x => { const m = x as T.Mesh; if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt.opacity !== 1) mt.opacity = 1; });
    } else { river?.set(-1); ripple?.set(-1); sash?.set(null); reach.k = 0; if (near5) nearHome(); }   // (task HA1)

    // (FL2) a face once in a frame: the crowd members a shot leaves out (decided at its cut: faces())
    for (const a of crowd) { a.placed = a.p.root.visible; if (a.placed && offShot.has(a)) a.p.root.visible = false; }
    for (const a of all) if (a.p.root.visible) a.p.update(jumped ? .05 : dt, a.speed, false, a.still);
    if (b === 5) for (const a of crowd) if (a.p.root.visible) readStance(a, dt, jumped || !swung.has(a));   // (task HA1)
    if (b === 5 && child) giftCloth(t, child);   // (task HA1)
  }

  // ── (FL2) no face twice in one frame. The town's people are a few made faces (people/town-people.ts casting): in a wide frame
  // the film's crowd and the court's own people showed the same face three times (PM3). At each cut the film asks faces() with
  // the shot's first and last lens: every town person standing in that frame is counted by their model; a face already there
  // once (the court's own people and the film's named actors always count) leaves the film's crowd members who would show it
  // again, facing the lens, out of that shot. Backs and far-off figures (past `far` m) are not faces. ──
  const offShot = new Set<Actor>();
  const frust = new T.Frustum(), pm = new T.Matrix4(), lensCam = new T.PerspectiveCamera(), fwd = new T.Vector3(), toLens = new T.Vector3(), at = new T.Vector3();
  const MODELS = new Set(['baker', 'gardener', 'tuner', 'weaver', 'kiter', 'child', 'twists', 'braid', 'topknot', 'cloud', 'seagreen', 'tails', 'elder', 'mira']);
  const crowdRoots = new Map<T.Object3D, Actor>(); for (const a of crowd) crowdRoots.set(a.p.root, a);
  function faces(lenses: { p: T.Vector3; l: T.Vector3; fov: number }[], aspect: number, far = 26) {
    offShot.clear();
    const seenFixed = new Map<string, number>(), cands: { a: Actor; who: string; d: number }[] = [];
    // the people in the scene that are not the film's crowd: by their meshes (named by model), once per person
    const people = new Set<T.Object3D>();
    g.scene.traverseVisible(o => { const m = o as T.SkinnedMesh; if (!m.isSkinnedMesh || !MODELS.has(m.name)) return; let r: T.Object3D = m; while (r.parent && r.parent !== g.scene && r.parent !== root && !crowdRoots.has(r)) r = r.parent; people.add(r); });
    // (task HA1, HA1-R28) each one by themselves: the court's people hang in one group, and climbing to the top of it counted all of them as one
    { const own = new Set<T.Object3D>(); for (const r of people) { let n = 0; r.traverseVisible(o => { if (o.userData.person && !crowdRoots.has(o)) { own.add(o); n++; } }); if (!n) own.add(r); } people.clear(); for (const r of own) people.add(r); }
    const fronts = (r: T.Object3D, k: number) => { fwd.set(0, 0, -1).applyQuaternion(r.getWorldQuaternion(new T.Quaternion())).applyAxisAngle(T.Object3D.DEFAULT_UP, k).setY(0).normalize(); return lenses.some(L => fwd.dot(toLens.subVectors(L.p, at).setY(0).normalize()) > .15); };
    const inAny = (pos: T.Vector3) => lenses.some(L => { lensCam.fov = L.fov; lensCam.aspect = aspect; lensCam.near = .1; lensCam.far = far; lensCam.updateProjectionMatrix(); lensCam.position.copy(L.p); lensCam.up.set(0, 1, 0); lensCam.lookAt(L.l); lensCam.updateMatrixWorld();
      frust.setFromProjectionMatrix(pm.multiplyMatrices(lensCam.projectionMatrix, lensCam.matrixWorldInverse)); return frust.containsPoint(pos) && pos.distanceTo(L.p) < far; });
    for (const r of people) { if (crowdRoots.has(r)) continue; const m = r.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh | undefined; const who = m?.name ?? ''; r.getWorldPosition(at).y += 1.3; if (who && inAny(at) && fronts(r, near5?.find(n => n.me === r)?.k ?? 0) /* (task HA1) */) seenFixed.set(who, (seenFixed.get(who) ?? 0) + 1); }
    for (const a of crowd) { if (!a.placed) continue; const who = (a.p as { who?: string }).who ?? ''; a.p.root.getWorldPosition(at).y += 1.3; if (!who || !inAny(at)) continue;
      // facing any of the lenses? (their front is -z: yawTo)
      if (!fronts(a.p.root, swung.get(a)?.k ?? 0)) continue;   // (task HA1, HA1-R28: where the body faces, not its root)
      cands.push({ a, who, d: Math.min(...lenses.map(L => at.distanceTo(L.p))) }); }
    cands.sort((x, y) => x.d - y.d);
    for (const c of cands) { const n = seenFixed.get(c.who) ?? 0; if (n >= 1) offShot.add(c.a); else seenFixed.set(c.who, 1); }
    for (const a of offShot) a.p.root.visible = false;
    return { off: offShot.size, faces: [...seenFixed.entries()].map(([w, n]) => w + (n > 1 ? 'x' + n : '')).join(' ') };
  }

  // built now, under the black of board 1: the gathering, and every shader the film will need (no stall at a cut).
  // (task FZ1, AV4-F06: his body, eyes and head stopped the film twice for two seconds as the light built him.) Built for where
  // the scene is really drawn (the post's target: a program made for the screen is another program), linked beside the page, and
  // for both states his materials can be in: as they are, and as the game's own fade by the lens makes them (its alphaHash copies)
  g.zip.position.set(here.x, here.y, here.z); g.zip.rotation.y = 0; g.zip.updateMatrixWorld(true);
  buildArrival(); buildGift();   // (task HA1)
  let linked = false, over = false;
  {
    const post = W.__vlPost as { ao?: { beautyRenderTarget?: T.WebGLRenderTarget } | null; composer?: { readBuffer: T.WebGLRenderTarget } } | null;
    const target = post ? post.ao?.beautyRenderTarget ?? post.composer?.readBuffer ?? null : null;
    const faded = new Map<T.Material, T.Material>(), fade = (m: T.Material) => { let c = faded.get(m); if (!c) { c = m.clone(); c.alphaHash = true; faded.set(m, c); } return c; };
    // a linked program still stops the frame that first uses it (three reads its uniforms, the card makes its own copy: 60 ms
    // each, six for him), so each is used once here: one picture nobody sees, his and the film's things all shown and unculled
    const drawOnce = (swap: boolean) => {
      const was: (() => void)[] = [], r = g.renderer, sm = r.shadowMap, auto = sm.autoUpdate, need = sm.needsUpdate, rt = r.getRenderTarget();
      const seen = (o: T.Object3D) => { for (let q: T.Object3D | null = o; q; q = q.parent) if (!q.visible) return false; return true; };
      const lamps: T.Object3D[] = []; for (const top of [root, g.zip]) top.traverse(o => { if ((o as T.Light).isLight && o.visible && !seen(o)) lamps.push(o); });
      for (const o of lamps) { o.visible = false; was.push(() => { o.visible = true; }); }   // (another number of lights is another set of programs)
      for (const top of [root, g.zip]) top.traverse(o => {
        if ((o as T.Light).isLight) return;
        const v = o.visible, c = o.frustumCulled; o.visible = true; o.frustumCulled = false; was.push(() => { o.visible = v; o.frustumCulled = c; });
        const m = o as T.Mesh; if (swap && top === g.zip && m.isMesh && m.material) { const old = m.material; m.material = Array.isArray(old) ? old.map(fade) : fade(old); was.push(() => { m.material = old; }); }
      });
      try { sm.autoUpdate = false; sm.needsUpdate = false; r.setRenderTarget(target); r.render(g.scene, g.camera); }
      finally { r.setRenderTarget(rt); sm.autoUpdate = auto; sm.needsUpdate = need; for (const f of was.reverse()) f(); }
    };
    // (asked of the things themselves: warmVariants draws on stand-ins made with Object.create, and over the whole scene that gave
    // each of its drawables a hidden class of its own, so every later walk and draw of the scene cost up to twice as much, for good)
    const ask = (top: T.Object3D, swap: boolean) => {
      const r = g.renderer, rt = r.getRenderTarget(), was: (() => void)[] = [];
      if (swap) top.traverse(o => { const m = o as T.Mesh; if (m.isMesh && m.material) { const old = m.material; m.material = Array.isArray(old) ? old.map(fade) : fade(old); was.push(() => { m.material = old; }); } });
      try { r.setRenderTarget(target); return top === g.scene ? r.compileAsync(g.scene, g.camera) : r.compileAsync({ traverse: (f: (o: T.Object3D) => void) => top.traverse(f), traverseVisible: () => {} } as unknown as T.Scene, g.camera, g.scene); }   // (his lamps are the scene's: counted once)
      finally { r.setRenderTarget(rt); for (const f of was) f(); }
    };
    void Promise.all([
      ask(g.scene, false),   // (the whole place: what changed since loading is asked for together too)
      ask(g.zip, true),
    ]).then(() => { if (!over) { drawOnce(false); drawOnce(true); } }).catch(e => console.warn('[film] warm', e)).finally(() => { linked = true; });
  }

  // one-shot cues, by id, fired as the clock passes them (a seek fires none it jumps over by more than a moment)
  const fired = new Set<string>();
  const once = Object.assign((id: string, at: number, fn: () => void) => { if (lastT >= at && !fired.has(id)) { fired.add(id); if (lastT - at < .5) fn(); } }, { has: (id: string) => fired.has(id) });

  return {
    handover: C.handover,
    /** every program the film draws with is on the card */
    get linked() { return linked; },
    board,
    anchor(name: string) { return anchors[name] ?? null; },
    faces,
    /** (FL2) the said word turned to the lens of this frame (called after the film sets its lens; in the tick it had the last frame's) */
    aim(c: T.Camera) {
      if (!word.visible) return;
      word.quaternion.copy(c.quaternion);
      // (FL2 third pass) placed and sized from the frame: held a little above her face, centred on her, between her and the
      // lens; its width 40 % of the frame's at that depth (inside the middle 80 % at any aspect), then down to the bridge
      const pc = c as T.PerspectiveCamera; if (!pc.isPerspectiveCamera) return;
      const dist = c.position.distanceTo(wordMouth) * .6; camDir.subVectors(wordMouth, c.position).normalize();
      const h = 2 * dist * Math.tan(pc.fov * Math.PI / 360), w = h * pc.aspect;
      camUp.set(0, 1, 0).applyQuaternion(c.quaternion);
      // (task HA1, HA1-R11) beside her, never over her: it starts by her cheek, is read there, and goes down on that same side
      const size = .28 /* (AV5-F11: was .4: it stood over her) */ * (.55 + .45 * wordEE) * (1 - .5 * wordF), full = 2 * c.position.distanceTo(wordMouth) * Math.tan(pc.fov * Math.PI / 360) * pc.aspect;
      camRight.set(1, 0, 0).applyQuaternion(c.quaternion);
      holdAt.copy(c.position).addScaledVector(camDir, dist).addScaledVector(camUp, h * .19 /* (task HA1, HA1-R27: over the bells and their sign, not on them) */).addScaledVector(camRight, w * (.05 + size / 2));
      word.position.copy(wordMouth).addScaledVector(camRight, full * (.045 + size / 2)).lerp(holdAt, wordEE).lerp(tmp.copy(wordLand).addScaledVector(camRight, full * .16), wordF * wordF);
      word.scale.setScalar((T.MathUtils.lerp(full, w, wordEE) * size) / glyphW);
    },
    /** probes: who is in the film and where */
    who() { const r = (v: T.Vector3) => v.toArray().map(x => +x.toFixed(2)); return { crowd: crowd.length, stepper: stepper ? r(stepper.p.root.position) : null, stepperOn: !!stepper?.p.root.visible, man: man ? r(man.p.root.position) : null, child: child ? r(child.p.root.position) : null, anchors: Object.fromEntries(Object.entries(anchors).map(([k, v]) => [k, r(v)])) }; },
    tick,
    /** (task HA1) the light of the arrival: how far the day leans to its mood, and the lens's own stop (opening-film.ts puts it on) */
    light(t: number) { const L = B.light, k = smooth(L.falls[0], L.falls[1], t) * (1 - smooth(L.back[0], L.back[1], t)); return { mood: L.mood, k: k * L.k, stop: 1 - (1 - L.low) * k }; },
    jump(t: number) { if (landed) whole(); /* (task HA1) */ lastT = t - 1; for (const id of [...fired]) fired.delete(id);
      if (t > B.out) { for (const a of crowd) a.p.play?.(null, { blend: .02 }); /* (task HA1, HA1-R29: nobody is still ducking behind him) */ fired.add('eased5'); v3()?.feel('calm', .05); } },   // (task HA1, FS1-R9: a skip into the hand-over: his skin is at rest at once, not two seconds into play with half the feeling still on it)
    /** the film is over: its people and things go; the court's own glass man is back; Zip whole, scarf on, the cut lifted */
    end() { over = true;
      v3()?.look(null); v3()?.express?.(null, .8);   // (task HA1, CR3c-09: a skip left him with the look of wonder)
      for (const a of all) { a.p.root.visible = false; a.p.act = null; }
      for (const o of signs) o.visible = true; root.visible = false; const wd = warden(); if (wd) wd.visible = wardenWas; const pl = play(); if (pl) pl.visible = playWas;
      for (const p of courtNear4()) p.root.visible = true; const cg = courtGlass(); if (cg) cg.root.visible = true; court()?.gaze(null);
      g.zip.visible = true; scarfOn(true); river?.set(-1); ripple?.set(-1); nearHome(); river?.dispose(); river = null; ripple?.dispose(); ripple = null; sash?.dispose(); sash = null;   // (task HA1, HA1-R15: nothing of it is held through play; the clothes keep the ripple's clock, stopped)
    },
  };
}
export type FilmCast = ReturnType<typeof buildFilmCast>;
