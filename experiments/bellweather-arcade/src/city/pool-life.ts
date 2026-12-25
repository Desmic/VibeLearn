import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loaderFor, loadProp } from '../kit/kit';
import { glowTexture, letterCreature } from '../kit/letter-creature';   // (task IN1)
import { poseBase } from '../kit/pose-hold'; import { ribbonSeat } from '../kit/ribbon-bridge';   // (task ST3)
import { lambertize } from '../painted'; import { cameraSolids } from '../facade';   // (task ST3)
import { POOL, POOL_AGAIN, POOL_FISH, POOL_OWN, POOL_STILL, POOL_WAIT, TOO_SOON } from '../worlds/first-words-pool';

// The living pool (task IN1): the heron, the boat, the fisher and his rod, the lily, the sleeper and the keeper's lodge as things
// that live there, the one fish, and what the water does for somebody who stands still beside it. Game glue: every place, time
// and line is data (worlds/first-words-pool.ts). `made(source, outerYaw)` answers in the shape inward-place's madeOf() returns;
// models load later and fill their group. Nothing here speaks to his engine or his ribbon: the puzzle never changes by itself.

/** what this needs of a townsperson (src/people/real-people.ts) */
export interface PoolPerson {
  root: T.Group; bones?: Record<string, T.Bone>; act: unknown;
  update(dt: number, moving: number, reduced: boolean, still?: number): void;
  setBase(n: 'Idle' | 'Talk' | 'Stroll'): void; feel(n: string | null): void; lookAt?(at: T.Vector3 | null): void;
  play?(n: string | null, o?: { loop?: boolean; speed?: number; blend?: number }): void; readonly acting?: { name: string | null };
  curl?(l: number | null, r: number | null): void;
}
export type PoolSound = (who: string, what: string, at: T.Vector3) => void;
export interface PoolLifeOpts {
  /** what the place hangs from, the pool's centre and radius, the ground's height and the water's */
  root: T.Object3D; pool: T.Vector3; r: number; ground: () => number; water: () => number;
  zip: () => T.Vector3;
  ripple: (x: number, z: number, strength: number) => void;
  burst?: (at: T.Vector3, n: number, size: number, colour: string) => void;
  person: (seed: number) => PoolPerson | null; thing: (word: string) => T.Object3D | null;
  /** (SD1) the creatures' sounds: heron `strike`, `look`; fish `nibble`, `leap`, `splash` */
  onSound?: PoolSound;
  /** the lens (the frog's letters turn to it) */
  camera: T.Camera;   // (task IN1, IN1-R2)
  /** somebody at the seal before the pool is answered (told by the place); has he listened to anybody at the water; the seal, and who speaks a line there */
  tooSoon?: () => boolean; listened?: () => boolean;   // (task IN1, IN1-R9)
  seal?: T.Vector3; say?: (who: string, line: string) => void;
}
export interface PoolThing { obj: T.Group; top: number; anim: (t: number, poke: number) => void; look?: (at: T.Vector3 | null) => void }

const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0);
const clamp = T.MathUtils.clamp, damp = T.MathUtils.damp;
const glow = (c: string, size: number, op: number) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: op })); s.scale.setScalar(size); return s; };
/** where a node is in an ancestor's frame, worked out from the local turns alone (the world matrices are the frame's own business: kit/world-walk.ts) */
function within(node: T.Object3D, top: T.Object3D, p: T.Vector3, q: T.Quaternion) {
  p.set(0, 0, 0); q.identity();
  for (let n: T.Object3D | null = node; n && n !== top; n = n.parent) { p.multiply(n.scale).applyQuaternion(n.quaternion).add(n.position); q.premultiply(n.quaternion); }
}
/** colour a geometry's points by a rule */
const dye = (g: T.BufferGeometry, f: (x: number, y: number, z: number, i: number) => T.Color) => { const P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) f(P.getX(i), P.getY(i), P.getZ(i), i).toArray(c, i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };

// (task IN1: this whole file)
export function buildPoolLife(o: PoolLifeOpts) {
  const pc = o.pool, home = new T.Group(); home.name = 'pool-life'; o.root.add(home);
  let clock = 0, seed = 4242; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), between = (r: readonly [number, number]) => r[0] + rnd() * (r[1] - r[0]);
  const zipHead = new T.Vector3(), v = new T.Vector3(), v2 = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion();
  const ready: Record<string, boolean> = {}, failed: string[] = [];
  const load = (name: string, then: (s: T.Object3D) => void) => { loadProp(name).then(s => { lambertize(s); s.traverse(x => { if ((x as T.Mesh).isMesh) { x.castShadow = x.receiveShadow = true; } }); then(s); ready[name] = true; }).catch(() => { failed.push(name); }); };
  /** a group standing at a place of its own inside the one the caller turns and places (`at`: the source's) */
  const inner = (gr: T.Group, src: [number, number], outerYaw: number, at: [number, number], yaw: number) => {
    const n = new T.Group(); n.position.set(at[0] - src[0], 0, at[1] - src[1]).applyAxisAngle(Y, -outerYaw); n.rotation.y = yaw - outerYaw; gr.add(n); return n; };
  const fades = (x: T.Object3D, halfW: number, y1: number) => { x.userData.fade = { halfW, y0: 0, y1 }; return x; };

  // ── rings on the water: where a line goes in, where a beak or a fish does ──
  const rings = Array.from({ length: 10 }, () => { const m = new T.Mesh(new T.RingGeometry(.92, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#e6fbf6', transparent: true, depthWrite: false, opacity: 0 })); m.name = 'pool-ring'; m.visible = false; m.renderOrder = 3; home.add(m); return { m, at: -99, size: 1, secs: 3 }; }); let ringN = 0;
  const ring = (x: number, z: number, size = .6, secs = 3.2, strength = .8) => { const r = rings[ringN = (ringN + 1) % rings.length]; r.at = clock; r.size = size; r.secs = secs; r.m.position.set(x, o.water() + .012 + ringN * .0006, z); o.ripple(x, z, strength); };

  // ── the fish: under the water a warm shape that bends as it swims; out of it, itself ──
  const F = { x: pc.x - .6, z: pc.z + .5, a: 0, v: POOL_FISH.wander, goal: new T.Vector2(pc.x + 1, pc.z), then: null as null | (() => void), hurry: 0, stay: null as null | { x: number; z: number; fx: number; fz: number }, leap: null as null | { from: T.Vector3; to: T.Vector3; h: number; t: number; secs: number; end?: () => void; ate?: () => void }, phase: 0, hide: 0 };
  const shade = new T.Group(); shade.name = 'pool-fish'; home.add(shade);
  const N = 17 /* (task ST3) was 13 */, L = POOL_FISH.long * 1.25;   // (points along it, nose first)
  const wide = (u: number) => u < .62 ? .17 * Math.pow(Math.sin(Math.PI * Math.min(1, (u + .03) / .72)), .75) : .045 + Math.pow((u - .62) / .38, 1.4) * .23;   // half its width: the body, then the veil of the tail
  const shadeGeo = new T.BufferGeometry();
  { const idx: number[] = [], col = new Float32Array(N * 9), dark = new T.Color('#7a2f2c'), a = new T.Color(POOL_FISH.color), b = new T.Color(POOL_FISH.pale), c = new T.Color();
    for (let i = 0; i < N; i++) { const u = i / (N - 1); for (let k = 0; k < 3; k++) { c.copy(a).lerp(b, k === 1 ? .05 + .8 * T.MathUtils.smoothstep(Math.sin(u * 13 + 1.2), .05, .4) : 0); if (k !== 1) c.lerp(dark, u < .62 ? .75 : .15); /* (task ST3, V6-18) a dark flank, a patched back: it was one pale leaf */ c.toArray(col, (i * 3 + k) * 3); }
      if (i < N - 1) for (let k = 0; k < 2; k++) { const p = i * 3 + k; idx.push(p, p + 1, p + 3, p + 1, p + 4, p + 3); } }
    shadeGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 9), 3)); shadeGeo.setAttribute('color', new T.BufferAttribute(col, 3)); shadeGeo.setIndex(idx); }
  const shadeM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .74, depthWrite: false, side: T.DoubleSide });
  const shadeMesh = new T.Mesh(shadeGeo, shadeM); shadeMesh.frustumCulled = false; shadeMesh.renderOrder = 2; shade.add(shadeMesh);
  // (task ST3, V6-18) its two eyes and its side fins: without them it was a scrap of paper on the water
  const finM = new T.MeshBasicMaterial({ color: '#ffb26a', transparent: true, opacity: .7, depthWrite: false, side: T.DoubleSide }), fins = [-1, 1].map(s => { const m = new T.Mesh(new T.CircleGeometry(.075, 10, -.5, 1).rotateX(-Math.PI / 2), finM); m.scale.x = s * 1.25; m.position.set(s * .06, .001, .1); m.renderOrder = 2; shade.add(m); return m; });
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.CircleGeometry(.013, 10).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#1c1830' })); e.position.set(s * .042, .004, .17); e.renderOrder = 3; shade.add(e); }
  // its dark on the pool's floor, a little aside: it is what says there is depth under it
  const deep = new T.Mesh(shadeGeo, new T.MeshBasicMaterial({ color: '#0b4a5e', transparent: true, opacity: .32, depthWrite: false, side: T.DoubleSide })); deep.frustumCulled = false; deep.renderOrder = 1; shade.add(deep);
  const jumper = new T.Group(); jumper.visible = false; home.add(jumper); const tails: T.Object3D[] = [];
  load('made/fish', s => { s.scale.setScalar(POOL_FISH.long / .85); s.position.y = -.36 * POOL_FISH.long / .85; jumper.add(s); s.traverse(x => { if (/^Tail/.test(x.name)) tails.push(x); }); });
  const keepIn = (x: number, z: number, r = POOL_FISH.room): [number, number] => { const dx = x - pc.x, dz = z - pc.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, r / d); return [pc.x + dx * k, pc.z + dz * k]; };
  const wanderOn = () => { const a = rnd() * Math.PI * 2, r = .5 + rnd() * (POOL_FISH.room - .5); F.goal.set(pc.x + Math.cos(a) * r, pc.z + Math.sin(a) * r); F.then = null; F.hurry = 0; };
  /** it goes there; `speed` 0 is its own pace */
  const fishTo = (x: number, z: number, speed: number, then?: () => void) => { const [gx, gz] = keepIn(x, z); F.goal.set(gx, gz); F.hurry = speed; F.stay = null; F.then = then ?? null; };
  const leapOver = (from: T.Vector3, to: T.Vector3, h: number, secs = .78, ate?: () => void) => {
    F.leap = { from: from.clone(), to: to.clone(), h, t: 0, secs, ate, end: () => { F.x = to.x; F.z = to.z; F.a = Math.atan2(to.x - from.x, to.z - from.z); F.v = 1.6; wanderOn(); } }; F.stay = null;
    ring(from.x, from.z, .7, 2.4, 1); o.burst?.(v.set(from.x, o.water() + .1, from.z).clone(), 8, .8, '#e8fbff'); o.onSound?.('fish', 'leap', from.clone()); };
  function tickFish(dt: number) {
    const w = o.water();
    if (F.leap) { const J = F.leap; J.t += dt; const k = Math.min(1, J.t / J.secs), y = 4 * J.h * k * (1 - k), dx = J.to.x - J.from.x, dz = J.to.z - J.from.z, flat = Math.hypot(dx, dz) || .01;
      jumper.visible = true; shade.visible = false; jumper.position.set(J.from.x + dx * k, w + y - .08, J.from.z + dz * k);
      jumper.rotation.set(0, Math.atan2(-dz, dx), Math.atan2(4 * J.h * (1 - 2 * k), flat), 'YZX');   // (its nose is +x: along the way it flies)
      tails.forEach((t, i) => { t.rotation.y = Math.sin(clock * 26 - i * 1.1) * .5; });
      if (J.ate && k > .46) { J.ate(); J.ate = undefined; }
      if (k >= 1) { F.leap = null; jumper.visible = false; shade.visible = true; ring(J.to.x, J.to.z, .95, 3, 1.4); ring(J.to.x, J.to.z, .55, 2.2, .6); o.burst?.(v.set(J.to.x, w + .1, J.to.z).clone(), 12, 1, '#e8fbff'); o.onSound?.('fish', 'splash', J.to.clone()); J.end?.(); }
      return; }
    const S = F.stay; let gx = F.goal.x, gz = F.goal.y; if (S) { gx = S.x; gz = S.z; }
    const dx = gx - F.x, dz = gz - F.z, d = Math.hypot(dx, dz), there = d < (F.hurry > 1 ? .22 : .16);
    if (S && there) { const want = Math.atan2(S.fx - F.x, S.fz - F.z) + Math.sin(clock * .7) * .16; F.a += Math.atan2(Math.sin(want - F.a), Math.cos(want - F.a)) * Math.min(1, dt * 2.4); F.v = damp(F.v, 0, 3, dt); }
    else { const want = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(want - F.a), Math.cos(want - F.a)), most = (F.hurry ? 9 : 1.5) * dt; F.a += clamp(turn, -most, most);
      const pace = (F.hurry || POOL_FISH.wander) * (Math.abs(turn) > 1.2 ? .45 : 1); F.v = damp(F.v, pace, F.hurry ? 7 : 1.4, dt);
      const step = Math.min(F.v * dt, Math.max(d, .02)); F.x += Math.sin(F.a) * step; F.z += Math.cos(F.a) * step; [F.x, F.z] = keepIn(F.x, F.z, POOL_FISH.room + .15);
      if (there) { const then = F.then; F.then = null; F.hurry = 0; if (then) then(); else if (!S) wanderOn(); } }
    F.phase += dt * (2.4 + F.v * 7);
    const P = shadeGeo.attributes.position as T.BufferAttribute, bend = .05 + Math.min(.07, F.v * .03);
    for (let i = 0; i < N; i++) { const u = i / (N - 1), sx = Math.sin(F.phase - u * 4.2) * bend * u * (.5 + u), z = (.36 - u) * L, hw = wide(u) * L * (u > .62 ? 1 + .12 * Math.sin(F.phase * .5 - 1) : 1); P.setXYZ(i * 3, sx - hw, 0, z); P.setXYZ(i * 3 + 1, sx, 0, z - (u > .97 ? -.07 * L : 0)); P.setXYZ(i * 3 + 2, sx + hw, 0, z); }
    fins.forEach((m, i) => { m.rotation.y = (i ? 1 : -1) * (.5 + .3 * Math.sin(F.phase * .8)); });   // (task ST3)
    P.needsUpdate = true; shade.position.set(F.x, w + .006, F.z); shade.rotation.y = F.a; deep.position.set(Math.cos(F.a) * .09 - Math.sin(F.a) * .1, -.002, Math.sin(F.a) * .09 + Math.cos(F.a) * .1);
  }

  // ── the heron ──
  const heron = { node: null as T.Group | null, clip: 'Still', t: 0, yaw: 0, want: 0, gaze: null as null | (() => T.Vector3), until: 0, jaw: 0, hit: false, next: between(POOL_OWN.heron), play: (_n: 'Still' | 'Look' | 'Fish') => {}, at: new T.Vector3() };
  const heronHit = () => { const H = POOL.heron; return v2.set(H.at[0] + Math.sin(H.yaw) * H.reach, o.water(), H.at[1] + Math.cos(H.yaw) * H.reach).clone(); };
  const look = (at: () => T.Vector3, secs: number) => { heron.gaze = at; heron.until = clock + secs; };
  const strike = () => { heron.play('Fish'); };
  function makeHeron(gr: T.Group, src: [number, number], outerYaw: number): PoolThing['anim'] {
    const H = POOL.heron, n = inner(gr, src, outerYaw, H.at, H.yaw); n.position.y = o.water() - o.ground() - H.under; heron.node = n; heron.at.set(H.at[0], o.water() + 1.1, H.at[1]); fades(n, .4, 1.3);
    let mixer: T.AnimationMixer | null = null, hold: ReturnType<typeof poseBase> | null = null, rig: T.Object3D | null = null, last = -1, poked = 9; const act: Record<string, T.AnimationAction> = {}, bone: Record<string, T.Object3D> = {};
    const SHARE: [string, number][] = [['Neck3', .06], ['Neck4', .16], ['Neck5', .24], ['Head', .54]];
    loaderFor().loadAsync('/props/life/heron.glb').then(d => {   // (its bones and clips: one heron, so the file's own scene is it)
      lambertize(d.scene); d.scene.traverse(x => { if ((x as T.Mesh).isMesh) { x.castShadow = true; x.frustumCulled = false; } bone[x.name] = x; }); rig = d.scene; n.add(d.scene);
      mixer = new T.AnimationMixer(d.scene); for (const c of d.animations) { const a = act[c.name] = mixer.clipAction(c); if (c.name !== 'Still') { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; } } act.Still?.play();
      hold = poseBase([...SHARE.map(s => bone[s[0]]), bone.Jaw].filter(Boolean)); ready.heron = true;
      heron.play = name => { const a = act[name], b = act[heron.clip]; if (!a || heron.clip === name) return; a.reset().play(); if (b) b.crossFadeTo(a, name === 'Still' ? .45 : .28, false); heron.clip = name; heron.t = 0; heron.hit = false; };
    }).catch(() => { failed.push('life/heron'); });
    return (t, poke) => {
      const dt = last < 0 ? 0 : Math.min(.1, t - last); last = t; if (!mixer || !hold || !rig) return;
      heron.t += dt; const c = act[heron.clip]?.getClip().duration ?? 9; if (heron.clip !== 'Still' && heron.t > c - .05) heron.play('Still');
      if (heron.clip === 'Fish' && !heron.hit && heron.t >= H.hitAt) { heron.hit = true; const p = heronHit(); ring(p.x, p.z, .8, 2.8, 1.2); ring(p.x, p.z, .4, 1.8, .5); o.burst?.(p.clone().setY(p.y + .06), 6, .7, '#e8fbff'); o.onSound?.('heron', 'strike', p); }
      if (poke < poked - 1) { look(() => zipHead, 4); heron.jaw = 1.1; o.onSound?.('heron', 'look', heron.at.clone()); } poked = poke;   // (he touched it: it looks at him, and its beak moves with its line)
      hold.restore(); mixer.update(dt); hold.keep();
      if (heron.gaze && clock > heron.until) heron.gaze = null;
      let want = Math.sin(t * .23) * .22 + Math.sin(t * .61) * .1; if (heron.gaze) { const g = heron.gaze(); want = Math.atan2(g.x - H.at[0], g.z - H.at[1]) - H.yaw; want = clamp(Math.atan2(Math.sin(want), Math.cos(want)), -H.neck, H.neck); } if (heron.clip === 'Fish' && heron.t < 4) want = 0; else if (heron.clip === 'Look' && !heron.gaze) want = 0;
      // (a heron does not turn smoothly: it holds, then goes quickly)
      if (Math.abs(want - heron.want) > .12) heron.want = want; heron.yaw = damp(heron.yaw, heron.want, heron.gaze ? 5.5 : 3, dt);
      if (Math.abs(heron.yaw) > .002) for (const [name, share] of SHARE) { const b = bone[name]; if (!b?.parent) continue; within(b.parent, n, v, q); v.copy(Y).applyQuaternion(q.invert()); b.quaternion.premultiply(q2.setFromAxisAngle(v, heron.yaw * share)); }
      heron.jaw = Math.max(0, heron.jaw - dt); const open = heron.jaw > 0 ? Math.abs(Math.sin(heron.jaw * 11)) * .22 : 0; if (open && bone.Jaw) bone.Jaw.quaternion.multiply(q.setFromAxisAngle(X, open));
    };
  }

  // ── the boat ──
  const boat = { rock: 0 };
  function makeBoat(gr: T.Group, src: [number, number], outerYaw: number): PoolThing['anim'] {
    const B = POOL.boat, n = inner(gr, src, outerYaw, B.at, B.yaw), b = new T.Group(); n.position.y = o.water() - o.ground(); n.add(b); fades(b, .5, 1.35); let poked = 9;
    load('life/boat', s => { b.add(s); const l = glow('#ffc065', .62, .75); l.position.set(0, .538, .781); b.add(l); const low = new T.Mesh(new T.PlaneGeometry(1, 1.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTexture(), color: '#ffb45a', transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); low.position.set(0, .014, 1.05); low.renderOrder = 2; n.add(low); });
    return (t, poke) => { if (poke < poked - 1) { boat.rock = 1; ring(B.at[0] + Math.sin(B.yaw) * .8, B.at[1] + Math.cos(B.yaw) * .8, .8, 3, .9); } poked = poke; boat.rock *= .985;
      b.rotation.set(Math.sin(t * .9 + 1) * B.sway * .5 + Math.sin(t * 5) * boat.rock * .05, Math.sin(t * .31) * .07, Math.sin(t * 1.1) * B.sway + Math.sin(t * 6.2) * boat.rock * .13); b.position.y = Math.sin(t * .8) * B.bob; };
  }

  // ── people who sit here (the seated clips of the town's own motion library) ──
  function seated(p: PoolPerson, seatTop: number, hipsShare: Record<string, number>) {
    const hips = p.bones?.Hips, stand = (hips?.position.y ?? .95); let asked = -9, now = '';
    return { set(clip: string, t: number, blend = .6) { if (now === clip && p.acting?.name === clip) return; if (now === clip && t - asked < .6) return; asked = t; now = clip; p.play?.(clip, { loop: true, speed: .8, blend }); },
      rest() { const k = hips ? clamp((1 - hips.position.y / stand) / (1 - hipsShare[now]), 0, 1) : 1; p.root.position.y = k * (seatTop + .09 - stand * (hipsShare[now] ?? .6)); } };   // (as court-scene.ts seats the town: the body raised onto this seat by the clip's own hips)
  }
  const HIPS = { Doze: .427 / .748, ChairSit: .444 / .748 };
  /** turn a limb so that it points along `dir` in the person's own frame (they face -z), whatever the clip has done with it */
  function aim(p: PoolPerson, name: string, child: string, dir: T.Vector3, k: number) {
    const b = p.bones?.[name], c = p.bones?.[child]; if (!b?.parent || !c || k <= 0) return; within(b, p.root, v, q); v.copy(c.position).applyQuaternion(q).normalize(); q2.setFromUnitVectors(v, v2.copy(dir).normalize());
    const parent = new T.Quaternion(); within(b.parent, p.root, v, parent); const local = parent.clone().invert().multiply(q2.multiply(q)); b.quaternion.slerp(local, k);
  }
  const held = (p: PoolPerson, names: string[]) => { const bs = names.map(n => p.bones?.[n]).filter(Boolean) as T.Bone[], keep = bs.map(b => b.quaternion.clone()); let on = false;
    return { back() { if (on) bs.forEach((b, i) => b.quaternion.copy(keep[i])); on = false; }, keep() { bs.forEach((b, i) => keep[i].copy(b.quaternion)); on = true; } }; };
  const seatOf = (gr: T.Group, word: string, scale: number, high: number) => { const s = o.thing(word); let top = high; if (s) { s.scale.multiplyScalar(scale); gr.add(s); const b = new T.Box3().setFromObject(s); if (word === 'stool' && b.max.y > .2 && b.max.y < .8) top = b.max.y; } return top; };

  // ── the fisher, his rod, the line and the float ──
  const fisher = { awake: 0, dip: 0, dipTo: 0, float: null as T.Vector3 | null, gaze: null as null | (() => T.Vector3), until: 0, person: null as PoolPerson | null, nextRing: 1 };
  function makeFisher(gr: T.Group, src: [number, number], outerYaw: number): { anim: PoolThing['anim']; look: PoolThing['look'] } | null {
    const D = POOL.fisher, p = o.person(D.person); if (!p) return null; fisher.person = p; p.root.userData.shotSubject = true;
    const top = seatOf(gr, 'stool', .8, .44); p.root.rotation.y = Math.PI; gr.add(p.root); p.setBase('Idle'); p.act = null; const sit = seated(p, top, HIPS), arm = held(p, ['UpperArmR', 'LowerArmR']);
    const rod = new T.Group(); gr.add(rod); fades(rod, .3, 2); let tip: T.Object3D | null = null, line: T.Object3D | null = null, bob: T.Object3D | null = null, last = -1, greet: T.Vector3 | null = null; const hand = new T.Vector3(), hq = new T.Quaternion(), upper = new T.Vector3(...D.upperArm), fore = new T.Vector3(...D.foreArm);
    load('life/rod', s => { rod.add(s); tip = s.getObjectByName('Tip') ?? null; line = s.getObjectByName('Line') ?? null; bob = s.getObjectByName('Float') ?? null; if (tip) { if (line && line.parent !== tip) tip.add(line); if (bob && bob.parent !== tip) tip.add(bob); } if (bob) bob.scale.setScalar(D.float); });
    return { look: at => { greet = at; }, anim: t => {
      const dt = last < 0 ? 0 : Math.min(.1, t - last); last = t; fisher.awake = Math.max(0, fisher.awake - dt); if (fisher.gaze && clock > fisher.until) fisher.gaze = null;
      const g = fisher.gaze?.() ?? greet; if (greet && fisher.awake < 1) fisher.awake = 1; p.lookAt?.(fisher.awake > 0 ? g : null);   // (somebody within reach wakes him too)
      sit.set(fisher.awake > 0 ? D.awake : D.doze, t, fisher.awake > 0 ? .35 : 1.4); arm.back(); p.update(dt, 0, false, 0); arm.keep(); sit.rest();
      fisher.dip = damp(fisher.dip, fisher.dipTo, fisher.dipTo > fisher.dip ? 16 : 7, dt);
      const up = D.rodUp - fisher.dip * .9 + Math.sin(t * .7) * .012; fore.set(D.foreArm[0], D.foreArm[1] - fisher.dip * .5, -1); aim(p, 'UpperArmR', 'LowerArmR', upper, 1); aim(p, 'LowerArmR', 'HandR', fore, 1); p.curl?.(null, 1.2);
      const h = p.bones?.HandR; if (h) { within(h, gr, hand, hq); rod.position.copy(v.set(...D.grip).applyQuaternion(hq).add(hand)); } else rod.position.set(-.2, .9, .4);
      rod.rotation.set(-up, 0, 0);
      if (!tip || !line || !bob) return; tip.rotation.x = up;   // (the line hangs plumb)
      const y = rod.position.y + Math.sin(up) * tip.position.z + Math.cos(up) * tip.position.y, z = rod.position.z + Math.cos(up) * tip.position.z - Math.sin(up) * tip.position.y, len = Math.max(.4, y - (o.water() - o.ground()) + fisher.dip * .55 + Math.sin(t * 1.3) * .008);
      line.scale.y = len / 1.3; bob.position.y = -len;
      const c = Math.cos(gr.rotation.y), s = Math.sin(gr.rotation.y); (fisher.float ??= new T.Vector3()).set(gr.position.x + rod.position.x * c + z * s, o.water(), gr.position.z - rod.position.x * s + z * c);
      if (clock > fisher.nextRing) { fisher.nextRing = clock + 2.6 + rnd() * 1.4; ring(fisher.float.x, fisher.float.z, .5, 3.2, .6); }
    } };
  }

  // ── the sleeper by the seal; the arm that points back to the water ──
  const sleeper = { point: 0, pointTill: 0, at: new T.Vector3() };
  function makeSleeper(gr: T.Group, src: [number, number], outerYaw: number): PoolThing['anim'] | null {
    const D = POOL.sleeper, p = o.person(D.person); if (!p) return null; p.root.userData.shotSubject = true; sleeper.at.set(src[0], o.ground() + 1.2, src[1]);
    gr.add(ribbonSeat(.46)); /* (task ST3: was the catalogue's bench) */ p.root.rotation.y = Math.PI; gr.add(p.root); p.setBase('Idle'); p.act = null; p.feel('eased'); const sit = seated(p, .46, HIPS), arm = held(p, ['UpperArmL', 'LowerArmL', 'UpperArmR', 'LowerArmR']); let last = -1;
    // the pool from here, in the sleeper's own frame, and the arm on that side
    const to = new T.Vector3(pc.x - src[0], 0, pc.z - src[1]).normalize().applyAxisAngle(Y, -(outerYaw + Math.PI)), side = to.x < 0 ? 'L' : 'R'; to.y = .12;
    return t => { const dt = last < 0 ? 0 : Math.min(.1, t - last); last = t; sit.set(D.clip, t, 1); arm.back(); p.update(dt, 0, false, 0); arm.keep(); sit.rest();
      sleeper.point = damp(sleeper.point, clock < sleeper.pointTill ? 1 : 0, clock < sleeper.pointTill ? 4.5 : 2.2, dt); if (sleeper.point > .01) { aim(p, 'UpperArm' + side, 'LowerArm' + side, to, sleeper.point); aim(p, 'LowerArm' + side, 'Hand' + side, to, sleeper.point); } };
  }

  // ── the lily: pads on the water, blooms that open and nod ──
  const padGeo = (size: number, turn: number) => { const g = new T.CircleGeometry(size, 26, turn, Math.PI * 2 - .42).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 1; i < P.count; i++) P.setY(i, .012 + .02 * size + Math.sin(i * 1.7) * .006);
    const a = new T.Color('#2f8f62'), b = new T.Color('#8fd06a'), e = new T.Color('#d9a7c4'), c = new T.Color(); g.computeVertexNormals(); return dye(g, (x, _y, z, i) => i === 0 ? c.set('#c6e58a') : c.copy(a).lerp(b, .5 + .5 * Math.sin(Math.atan2(z, x) * 9)).lerp(e, i % 5 === 0 ? .35 : 0)); };
  const padM = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), petalM = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#ffb9d8', emissiveIntensity: .12 });
  const petal = (len: number, wideK: number, curl: number, inC: string, outC: string) => { const g = new T.PlaneGeometry(1, 1, 4, 6), P = g.attributes.position, a = new T.Color(inC), b = new T.Color(outC), c = new T.Color(), us: number[] = [];
    for (let i = 0; i < P.count; i++) { const s = P.getX(i) * 2, u = P.getY(i) + .5, w = Math.pow(Math.sin(Math.PI * Math.min(1, u * .86 + .12)), .8) * wideK * len * .5; us.push(u); P.setXYZ(i, s * w, Math.sin(u * curl) * len * .5 + s * s * w * .35, u * len * (1 - .22 * u)); }
    g.computeVertexNormals(); return dye(g, (_x, _y, _z, i) => c.copy(a).lerp(b, Math.pow(us[i], .8))); };
  const bloom = (size: number) => { const gr = new T.Group(), rowsOf: T.Group[] = [];
    for (const [n, len, tilt, off, inC, outC] of [[8, 1, .12, 0, '#fff3f0', '#ff8fbf'], [8, .84, .55, .4, '#fff8ee', '#ffb3d2'], [6, .62, .95, .1, '#fffbe6', '#ffd6e6']] as [number, number, number, number, string, string][]) {
      const row = new T.Group(), one = petal(size * len, .62, 1.5, inC, outC).rotateX(-tilt); const all: T.BufferGeometry[] = []; for (let i = 0; i < n; i++) all.push(one.clone().rotateY(off + i / n * Math.PI * 2)); const m = new T.Mesh(mergeGeometries(all), petalM); m.castShadow = true; row.add(m); gr.add(row); rowsOf.push(row); }
    const heart = new T.Mesh(new T.SphereGeometry(size * .16, 12, 8), new T.MeshBasicMaterial({ color: new T.Color('#ffd95e').multiplyScalar(1.15), toneMapped: false })); heart.scale.y = .7; heart.position.y = size * .16; gr.add(heart); return gr; };
  function makeLily(gr: T.Group): PoolThing['anim'] {
    const D = POOL.lily, up = o.water() - o.ground(), pads = new T.Mesh(mergeGeometries(D.pads.map(([x, z, s, t]) => padGeo(s, t).translate(x, up, z))), padM); pads.receiveShadow = true; gr.add(pads);
    const flowers = D.blooms.map(([x, z, s]) => { const b = bloom(s); b.position.set(x, up + .05, z); gr.add(b); return b; }); const light = glow('#ffd0ea', 1, .3); light.position.set(0, up + .3, 0); gr.add(light); let poked = 9;
    return (t, poke) => { if (poke < poked - 1) ring(gr.position.x, gr.position.z, .9, 3, .7); poked = poke; const nod = Math.sin(poke * 7) * Math.max(0, 1 - poke / 1.4); flowers.forEach((f, i) => { f.rotation.set(Math.sin(t * .7 + i) * .05, t * .02 + i, Math.sin(t * .9 + i * 2) * .05 + (i ? .4 : 1) * nod * .22); const k = 1 + (i ? 0 : .12 * Math.max(0, 1 - poke / 2) * Math.min(1, poke * 4)) + Math.sin(t * .8 + i) * .02; f.scale.setScalar(k); }); };
  }

  // ── the frog: its own four letters, alive. (It was a letter creature nobody set in motion: its letters lay on one spot, and with SY1's feet undrawn it was a green half-ball) ──
  function makeFrog(gr: T.Group): PoolThing['anim'] {   // (task IN1, IN1-R2)
    const D = POOL.frog, c = letterCreature({ word: 'frog', plan: D.plan, colour: D.colour, seed: 7 }); c.root.scale.setScalar(D.scale); gr.add(c.root); c.tick(0, o.camera); let last = -1, down = 0, was = 0;
    return (t, poke) => { const dt = last < 0 ? 0 : Math.min(.1, t - last); last = t; const hop = Math.max(0, Math.sin(Math.min(1, poke) * Math.PI)); /* (task ST3) it ducks under when words he has to read stand where it sits, and comes up again */ const duck = gr.userData.duck ? 1 : 0; if (duck !== was) { was = duck; const p = gr.position; ring(p.x - .5, p.z, .5, 1.8, 1); ring(p.x + .45, p.z, .4, 1.5, .8); } down += (duck - down) * Math.min(1, dt * 7); c.root.visible = down < .96; c.root.scale.setScalar(D.scale * (1 - .6 * down));
      c.root.position.y = D.up + o.water() - o.ground() /* (task ST3) it sits on pads */ + hop * .45 - down * .9; c.tick(dt, o.camera, hop > .05 ? 2 : 0); };
  }

  // ── the keeper's lodge by the seal: its door open, a lit room inside ──
  /** (task ST3) the lens stops at the lodge's walls: it was no solid of the camera's, so the lens went into its room and stayed there (seen by ST4) */
  const solids: T.Object3D[] = [];
  function solidLodge(gr: T.Group, s: T.Object3D) {
    if (gone) return; gr.updateWorldMatrix(true, true); const inv = gr.matrixWorld.clone().invert(), b = new T.Box3(), one = new T.Box3();
    s.traverse(c => { const m = c as T.Mesh; if (!m.isMesh) return; m.geometry.computeBoundingBox(); b.union(one.copy(m.geometry.boundingBox!).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))); });
    if (b.isEmpty()) return; const size = b.getSize(new T.Vector3()), at = b.getCenter(new T.Vector3());
    const box = new T.Mesh(new T.BoxGeometry(size.x * .86, size.y, size.z * .86), new T.MeshBasicMaterial({ visible: false })); box.name = 'camera-proxy'; box.visible = false; box.position.copy(at); gr.add(box); box.updateWorldMatrix(true, false); cameraSolids.push(box); solids.push(box);
  }
  let gone = false;
  function makeLodge(gr: T.Group): PoolThing['anim'] {
    let l: T.Object3D | null = null, r: T.Object3D | null = null; load('way/seal-lodge', s => { gr.add(s); solidLodge(gr, s);   // (task ST3)
      l = s.getObjectByName('LeafL') ?? null; r = s.getObjectByName('LeafR') ?? null; const warm = glow('#ffbf73', 1.7, .34); warm.position.set(0, 1.15, .1); gr.add(warm); });
    return (t, poke) => { const s = Math.sin(t * .7) * POOL.lodge.sway + Math.sin(Math.min(1, poke) * Math.PI) * .22; if (l) l.rotation.y = s; if (r) r.rotation.y = -s * .8; };
  }

  // ── the place itself: the stones of the rim, pads and reeds, a tree that leans over it, its petals ──
  const setting: Record<string, T.Object3D> = {};
  { const R = POOL.rim, g = o.ground(), im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1, 2, 1, 1), new T.MeshLambertMaterial({ color: '#ffffff' }), R.stones), m = new T.Matrix4(), e = new T.Euler(), s = new T.Vector3(), arc = Math.PI * 2 * (o.r + R.depth / 2) / R.stones;
    for (let i = 0; i < R.stones; i++) { const a = i / R.stones * Math.PI * 2, k = rnd(), rr = o.r + R.depth / 2 - .03 + (rnd() - .5) * .04; q.setFromEuler(e.set((rnd() - .5) * .03, Math.PI / 2 - a, (rnd() - .5) * .05)); m.compose(v.set(pc.x + Math.cos(a) * rr, g + R.high / 2 - .05 + k * .025, pc.z + Math.sin(a) * rr), q, s.set(arc * (.93 + k * .05), R.high, R.depth * (.92 + rnd() * .14))); im.setMatrixAt(i, m); im.setColorAt(i, new T.Color(R.colors[Math.floor(rnd() * R.colors.length)]).multiplyScalar(.95 + rnd() * .08)); }
    im.name = 'pool-rim'; im.castShadow = im.receiveShadow = true; home.add(im); setting.rim = im;
    const pads = new T.Mesh(mergeGeometries(POOL.pads.map(([x, z, k, t]) => padGeo(k, t).translate(pc.x + x, o.water(), pc.z + z))), padM); pads.name = 'pool-pads'; pads.receiveShadow = true; home.add(pads); setting.pads = pads;
    const reeds = new T.Group(); reeds.name = 'pool-reeds'; home.add(reeds); setting.reeds = reeds; const green = new T.Color('#3f8a5a'), light = new T.Color('#b9dc78'), c = new T.Color();
    for (const [x, z, k] of POOL.reeds) { const all: T.BufferGeometry[] = []; for (let i = 0; i < 11; i++) { const h = k * (.75 + rnd() * .6), lean = (rnd() - .5) * .5, w = .028 + rnd() * .014, b = new T.PlaneGeometry(1, 1, 1, 5), P = b.attributes.position; for (let j = 0; j < P.count; j++) { const u = P.getY(j) + .5; P.setXYZ(j, P.getX(j) * w * (1 - u * .85), u * h, lean * u * u * h); } b.computeVertexNormals(); dye(b, (_x, y) => c.copy(green).lerp(light, y / h)); b.rotateY(rnd() * 6.28).translate((rnd() - .5) * .3 * k, 0, (rnd() - .5) * .2 * k); all.push(b); }
      for (let i = 0; i < 3; i++) { const h = k * (.95 + rnd() * .35), a = (rnd() - .5) * .3, d = (rnd() - .5) * .2; const st = new T.CylinderGeometry(.007, .009, h, 5).translate(a, h / 2, d), head = new T.CapsuleGeometry(.024, .13, 4, 8).translate(a, h, d); dye(st, () => c.set('#6c9a56')); dye(head, () => c.set('#8d5236')); all.push(st.toNonIndexed(), head.toNonIndexed()); }
      const mesh = new T.Mesh(mergeGeometries(all.map(a => { const n = a.index ? a.toNonIndexed() : a; n.deleteAttribute('uv'); return n; })), padM); mesh.position.set(pc.x + x, o.water() - .05, pc.z + z); mesh.castShadow = true; reeds.add(mesh); }
    const tree = new T.Group(); tree.name = 'pool-tree'; tree.position.set(pc.x + POOL.tree.at[0], g - .04, pc.z + POOL.tree.at[1]); tree.rotation.y = POOL.tree.yaw; tree.scale.setScalar(POOL.tree.scale); home.add(tree); setting.tree = tree; fades(tree, 1.4, 4); load('made/tree', s => tree.add(s)); }
  const petals = new T.InstancedMesh(new T.PlaneGeometry(.075, .055), new T.MeshLambertMaterial({ color: '#ffb3c9', side: T.DoubleSide, emissive: '#ff9ab8', emissiveIntensity: .15 }), POOL.petals); petals.name = 'pool-petals'; petals.frustumCulled = false; home.add(petals); setting.petals = petals;
  const leaf = Array.from({ length: POOL.petals }, () => ({ x: 0, y: 0, z: 0, s: rnd() * 6.28, lie: 0, on: false })), drop = (l: typeof leaf[number], high: number) => { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 2.1; l.x = pc.x + Math.cos(a) * r; l.z = pc.z + Math.sin(a) * r; l.y = high; l.lie = 9 + rnd() * 14; l.on = false; };
  leaf.forEach(l => drop(l, rnd() * 4)); const pm = new T.Matrix4(), pe = new T.Euler(), one = new T.Vector3(1, 1, 1);
  function tickPetals(dt: number) { const w = o.water() + .016; leaf.forEach((l, i) => { if (l.y > w) { l.y = Math.max(w, l.y - dt * .42); l.x += Math.sin(clock * 1.1 + l.s) * dt * .22; l.z += Math.cos(clock * .8 + l.s) * dt * .16; if (l.y <= w && !l.on) { l.on = true; if (Math.hypot(l.x - pc.x, l.z - pc.z) < 2.4) ring(l.x, l.z, .22, 1.6, .25); } q.setFromEuler(pe.set(Math.sin(clock * 2 + l.s) * 1.1, l.s, Math.cos(clock * 1.7 + l.s) * .9)); }
      else { l.lie -= dt; const dx = l.x - pc.x, dz = l.z - pc.z; l.x -= dz * dt * .02; l.z += dx * dt * .02; q.setFromEuler(pe.set(-Math.PI / 2, 0, l.s + clock * .05)); if (l.lie < 0) drop(l, w + 3 + rnd()); }
      const k = l.lie < 1 && l.y <= w ? Math.max(.01, l.lie) : 1; petals.setMatrixAt(i, pm.compose(v.set(l.x, l.y, l.z), q, one.setScalar(k))); }); petals.instanceMatrix.needsUpdate = true; }

  // ── somebody stands still: the water goes on ──
  const timers: { t: number; fn: () => void }[] = [], later = (s: number, fn: () => void) => timers.push({ t: clock + s, fn });
  const wait = { still: 0, next: 0, act: null as null | string, until: 0, log: [] as { act: string; at: number; still: number }[], lastX: 1e9, lastZ: 0, visits: 0 };
  const floatNow = () => fisher.float ?? v2.set(pc.x + .7, o.water(), pc.z + .5);
  const free = () => !F.leap && !wait.act;
  const ACTS: Record<string, () => number> = {   // each returns how long it has the water for (s)
    nibble: () => { const f = floatNow().clone(); look(() => v.set(F.x, o.water(), F.z), 9);
      fishTo(f.x + .16, f.z + .16, .75, () => { F.stay = { x: f.x + .16, z: f.z + .16, fx: f.x, fz: f.z }; o.onSound?.('fish', 'nibble', f);
        for (const [s, d] of [[.5, .1], [.75, 0], [1.5, .14], [1.8, 0], [2.7, .42], [3.9, 0]] as const) later(s, () => { fisher.dipTo = d; if (d) ring(f.x, f.z, .4 + d, 2.2, .5 + d); });
        later(3.5, () => { fishTo(POOL.boat.at[0], POOL.boat.at[1], POOL_FISH.hurry, () => { boat.rock = 1; ring(F.x, F.z, .9, 2.6, .8); }); });
        later(4.0, () => { fisher.awake = 9; fisher.gaze = () => floatNow(); fisher.until = clock + 5; }); }); return 15; },
    strike: () => { const h = heronHit(); look(() => v.set(F.x, o.water(), F.z), 14);
      fishTo(h.x, h.z, .6, () => { F.stay = { x: h.x, z: h.z, fx: h.x + (pc.x - h.x), fz: h.z + (pc.z - h.z) + .6 }; later(1.1, strike);
        later(1.1 + POOL.heron.hitAt - .12, () => { const s = keepIn(h.x + .1, h.z + .85); fishTo(s[0], s[1], POOL_FISH.hurry); });
        // over its bent neck, while its beak is still in the water
        later(1.1 + POOL.heron.hitAt + .42, () => { const a = new T.Vector3(h.x + .12, o.water(), h.z + .6), b = new T.Vector3(...[keepIn(h.x - .5, h.z - .55, 2.1)].flatMap(p => [p[0], o.water(), p[1]]) as [number, number, number]); leapOver(a, b, POOL_FISH.leap, .82); });
        // it comes up with nothing, and there was a witness
        later(1.1 + 4.6, () => { look(() => zipHead, 6.5); o.onSound?.('heron', 'look', heron.at.clone()); }); }); return 21; },
    visit: () => { const z = o.zip(), dx = z.x - pc.x, dz = z.z - pc.z, d = Math.hypot(dx, dz) || 1, x = pc.x + dx / d * 1.98, zz = pc.z + dz / d * 1.98; wait.visits++;
      fishTo(x, zz, .5, () => { F.stay = { x, z: zz, fx: z.x, fz: z.z }; ring(x, zz, .4, 2.6, .4); }); return POOL_STILL.visit; },
  };
  const stopVisit = () => { if (wait.act === 'visit') { wait.act = null; fishTo(pc.x - (F.x - pc.x) * .8, pc.z - (F.z - pc.z) * .8, POOL_FISH.hurry); ring(F.x, F.z, .7, 2.2, .9); } };
  function begin(act: string) { wait.act = act; wait.until = clock + ACTS[act](); wait.log.push({ act, at: +clock.toFixed(1), still: +wait.still.toFixed(1) }); }
  let ownLeap = between(POOL_OWN.leap);
  function tickWait(dt: number) {
    for (const e of timers.filter(x => x.t <= clock)) { timers.splice(timers.indexOf(e), 1); e.fn(); }
    const z = o.zip(), near = Math.hypot(z.x - pc.x, z.z - pc.z) < POOL_STILL.near, moved = Math.hypot(z.x - wait.lastX, z.z - wait.lastZ) > POOL_STILL.speed * Math.max(dt, 1e-3) + 1e-4; wait.lastX = z.x; wait.lastZ = z.z;
    if (!near || moved) { wait.still = 0; wait.next = 0; stopVisit(); } else wait.still += dt;
    if (wait.act && clock > wait.until) { if (wait.act === 'visit') wanderOn(); F.stay = null; wait.act = null; }
    if (near && free()) { const k = wait.next, due = k < POOL_WAIT.length ? POOL_WAIT[k].after : POOL_WAIT[POOL_WAIT.length - 1].after + POOL_STILL.visit + (k - POOL_WAIT.length + 1) * POOL_AGAIN.every; if (wait.still > due) { wait.next++; begin(k < POOL_WAIT.length ? POOL_WAIT[k].act : POOL_AGAIN.acts[(k - POOL_WAIT.length) % POOL_AGAIN.acts.length]); } }
    // by itself, whoever is there
    heron.next -= dt; if (heron.next < 0) { heron.next = between(POOL_OWN.heron); if (free() && heron.clip === 'Still' && !heron.gaze) { if (rnd() < .6) heron.play('Look'); else strike(); } }
    ownLeap -= dt; if (ownLeap < 0) { ownLeap = between(POOL_OWN.leap); if (free() && !F.stay) { const a = F.a, b = keepIn(F.x + Math.sin(a) * 1.1, F.z + Math.cos(a) * 1.1); if (Math.hypot(b[0] - F.x, b[1] - F.z) > .5) leapOver(new T.Vector3(F.x, o.water(), F.z), new T.Vector3(b[0], o.water(), b[1]), .5, .62); } }
  }

  // ── somebody at the seal who has not been to the water ──
  const soon = { t: 0, said: 0, last: -99, away: true };
  function tickSoon(dt: number) {
    if (!o.tooSoon || !o.seal) return; const z = o.zip(), here = o.tooSoon() && Math.hypot(z.x - o.seal.x, z.z - o.seal.z) < TOO_SOON.near; if (!here) { soon.t = 0; soon.away = true; return; }
    soon.t += dt; if (soon.t < TOO_SOON.after || !(soon.away || clock - soon.last > TOO_SOON.again)) return;
    soon.away = false; soon.last = clock; sleeper.pointTill = clock + POOL.sleeper.point + .8; const line = TOO_SOON.lines[soon.said || o.listened?.() ? 1 : 0];   /* (IN1-R9) */ soon.said++; o.say?.(TOO_SOON.who, line);
  }

  return {
    root: home, setting,
    /** one of the place's speakers as a living thing, or null (the caller falls back to its own); `outerYaw` is the turn the caller will give it */
    made(look: string, at: [number, number], outerYaw: number): PoolThing | null {
      const gr = new T.Group(); gr.name = look === 'door' ? 'seal-lodge' : 'pool-' + look; gr.position.set(at[0], o.ground(), at[1]); gr.rotation.y = outerYaw;
      if (look === 'heron') return { obj: gr, top: POOL.heron.top, anim: makeHeron(gr, at, outerYaw) };
      if (look === 'boat') return { obj: gr, top: POOL.boat.top, anim: makeBoat(gr, at, outerYaw) };
      if (look === 'frog') return { obj: gr, top: POOL.frog.top, anim: makeFrog(gr) };   // (task IN1, IN1-R2)
      if (look === 'lily') return { obj: gr, top: POOL.lily.top, anim: makeLily(gr) };
      if (look === 'door') return { obj: gr, top: POOL.lodge.top, anim: makeLodge(gr) };
      if (look === 'fisher') { const f = makeFisher(gr, at, outerYaw); return f && { obj: gr, top: POOL.fisher.top, ...f }; }
      if (look === 'sleeper') { const a = makeSleeper(gr, at, outerYaw); return a && { obj: gr, top: POOL.sleeper.top, anim: a }; }
      return null;
    },
    /** he touched something: whoever stood still for him goes on with its own day */
    touched() { wait.still = 0; wait.next = 0; stopVisit(); },
    /** a word that missed falls toward the water at `at`, there in `secs`: the fish has it out of the air. `ate` when it does. False if the fish is busy */
    feed(at: T.Vector3, secs: number, ate: () => void) {
      if (F.leap || (wait.act && wait.act !== 'visit')) return false; wait.act = null; F.stay = null; F.then = null; const dx = at.x - F.x, dz = at.z - F.z, d = Math.hypot(dx, dz) || 1, ux = d > .3 ? dx / d : Math.sin(F.a), uz = d > .3 ? dz / d : Math.cos(F.a);
      const a = keepIn(at.x - ux * .55, at.z - uz * .55), b = keepIn(at.x + ux * .55, at.z + uz * .55), run = Math.max(.12, secs - .36), way = Math.hypot(a[0] - F.x, a[1] - F.z);
      fishTo(a[0], a[1], Math.max(1.2, way / run)); later(run, () => { F.then = null; leapOver(new T.Vector3(F.x, o.water(), F.z), new T.Vector3(b[0], o.water(), b[1]), Math.max(.3, at.y - o.water()), .74, ate); }); look(() => v.set(F.x, o.water() + .4, F.z), secs + 2); return true;
    },
    /** something drops into the water at (x, z) */
    plop(x: number, z: number) { ring(x, z, .6, 2.6, .9); ring(x, z, .3, 1.8, .4); },
    /** (probes) begin one of the acts now */
    act(n: 'nibble' | 'strike' | 'visit') { if (F.leap) return false; begin(n); return true; },
    get state() { return { clock, still: wait.still, act: wait.act, log: wait.log, fish: { x: F.x, z: F.z, leaping: !!F.leap, staying: !!F.stay }, heron: { clip: heron.clip, t: heron.t, yaw: heron.yaw, hit: heron.hit, watching: !!heron.gaze }, fisher: { awake: fisher.awake > 0, clip: fisher.person?.acting?.name ?? null, dip: fisher.dip, float: fisher.float?.toArray() ?? null }, soon: { said: soon.said, point: sleeper.point }, ready: { ...ready }, failed: [...failed] }; },
    tick(dt: number) {
      clock += dt; zipHead.copy(o.zip()).setY(o.zip().y + 1.35); tickWait(dt); tickSoon(dt); tickFish(dt); tickPetals(dt);
      for (const r of rings) { const k = (clock - r.at) / r.secs, on = k >= 0 && k < 1; r.m.visible = on; if (on) { r.m.scale.setScalar(.05 + r.size * Math.sqrt(k)); (r.m.material as T.MeshBasicMaterial).opacity = .62 * (1 - k) * (1 - k); } }
      const wind = Math.sin(clock * .8) * .035 + Math.sin(clock * 1.7) * .015; setting.reeds.children.forEach((r, i) => { r.rotation.z = wind * (1 + i * .2); r.rotation.x = wind * .6; });
    },
    dispose() { gone = true; for (const x of solids) { const i = cameraSolids.indexOf(x); if (i >= 0) cameraSolids.splice(i, 1); } home.removeFromParent(); },   // (task ST3)
  };
}
export type PoolLife = ReturnType<typeof buildPoolLife>;
