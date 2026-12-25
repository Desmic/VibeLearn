import * as T from 'three';
import type { Turn } from '../kit/acting';
import type { Townsperson } from '../townsfolk-rig';
import { layHand, type HandHold, type HandShape } from '../kit/motion-layers';
import { FILM } from '../worlds/first-words-film';
import { TOWN_SAYING as D, SAID, type Syllable } from '../worlds/first-words-saying';
import { beats, sayingSound } from './saying-sound';

// (task FM1) The town in the opening film, twice (data: worlds/first-words-saying.ts):
//   12 to 19 s     it is already up when the lens comes out of the cloud: a load hauled hand over hand up the rim, the night's cloths shaken
//                  out over the edge, a flock let go, people crossing the court, two at the bells with a hand on them
//   41.7 to 45.6   the bells; everybody finds somebody's eyes; the town says its morning saying at once. One who had cheered him and walked on
//                  comes back to the man of the glass flowers, and he says it with her, a beat late
// Everything is placed from the film's clock, so it can be sought to any moment. It borrows the film's own people (film/cast.ts) for as long as
// it lasts and gives their faces back. One entry: buildTownSaying(...), `tick` once a frame after the cast has placed its boards.

type V2 = [number, number];
type Face = { pose(w: Record<string, number> | null): void };
interface Actor { p: Townsperson; speed: number; still: number; pose: Record<string, Turn> | null; poseK: number }
export interface SayingStage {
  root: T.Object3D; scene: T.Scene; crowd: Actor[]; man: Actor | null; child: Actor | null;
  place(a: Actor | null, x: number, z: number, yaw: number, y?: number): void; yawTo(dx: number, dz: number): number; clips?: unknown;
}
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const track = (keys: V2[], t: number) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, x] = keys[i], [b, y] = keys[i + 1], k = Math.min(1, Math.max(0, (t - a) / (b - a))); return x + (y - x) * k; };
const turnBy = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const noise = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/** a mouth on each vowel: how far open, how wide */
const MOUTH: Record<Syllable['v'], [number, number]> = { ee: [.3, .35], eh: [.5, .15], ay: [.46, .3], ah: [.85, 0], aw: [.7, -.3], oh: [.55, -.45], oo: [.28, -.55], er: [.35, -.2] };

/** birds: one small shape, its wings beaten by turning it inside out */
function flock(count: number, color: string, size = 1) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.13, 0, 0, .09, .6, .2, .2, 0, 0, .09, 0, 0, -.13, -.6, .2, .2], 3)); g.computeVertexNormals();
  const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color, side: T.DoubleSide }), count); m.frustumCulled = false; m.visible = false; m.name = 'saying-birds';
  const at = new T.Vector3(), ahead = new T.Vector3(), M = new T.Matrix4(), S = new T.Vector3(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), O = new T.Vector3();
  return { m, set(t: number, B: { at: number; from: readonly number[]; to: readonly number[]; count: number; secs: number; wide: number }) {
    const q0 = (t - B.at) / B.secs; m.visible = q0 > 0 && q0 < 1.35; if (!m.visible) return;
    const way = (u: number, i: number, out: T.Vector3) => { const a = noise(i) * 6.28, w = B.wide * (.25 + .75 * noise(i + 50)) * (.25 + .9 * u), e = u ** 1.25; return out.set(B.from[0] + (B.to[0] - B.from[0]) * e + Math.cos(a + u * 2.2) * w, B.from[1] + (B.to[1] - B.from[1]) * (u * (1.5 - .5 * u)) + Math.sin(a * 1.7 + u * 3) * w * .45, B.from[2] + (B.to[2] - B.from[2]) * e + Math.sin(a + u * 2.2) * w); };
    for (let i = 0; i < count; i++) { const u = (q0 - noise(i + 9) * .3) / .95, big = u > 0 && u < 1 ? size * (1 + .5 * noise(i + 70)) * Math.min(1, u * 9, (1 - u) * 6) : 0; way(Math.max(0, u), i, at); way(Math.max(0, u) + .02, i, ahead); M.lookAt(at, ahead, up); q.setFromRotationMatrix(M);
      m.setMatrixAt(i, M.compose(at, q, big > 0 ? S.set(big, big * (.35 + 1.25 * Math.sin(t * (13 + 4 * noise(i + 30)) + i * 2.1)), big) : O)); }
    m.instanceMatrix.needsUpdate = true; } };
}

/** a long cloth let fall over an edge and moving in the air of it */
function longCloth(long: number, wide: number, color: string) {
  const N = 16, g = new T.PlaneGeometry(wide, 1, 4, N), pos = g.getAttribute('position') as T.BufferAttribute, c = new T.Color(color), pale = c.clone().lerp(new T.Color('#fff6e6'), .72), col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const v = .5 - pos.getY(i), band = (v > .8 && v < .87) || (v > .91 && v < .94); (band ? pale : c).toArray(col, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); const x0 = Array.from({ length: pos.count }, (_, i) => [pos.getX(i), .5 - pos.getY(i)] as V2);
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.frustumCulled = false; m.visible = false; /* (task FM1, FM1-R2) */ m.name = 'saying-cloth';
  return { m, set(q: number, t: number) { m.visible = q > 0; if (!m.visible) return; const down = Math.min(1, q / .85), len = long * (1 - (1 - down) ** 2.4) * (1 + .05 * Math.sin(Math.min(1, Math.max(0, q - .85) / .5) * Math.PI));
    x0.forEach(([x, v], i) => { const w = v * (.16 + .5 * Math.exp(-Math.max(0, q - .5) * 1.1)); pos.setXYZ(i, x * (1 - .1 * v), -v * len, Math.sin(v * 5.2 - t * 3.4 + long) * w + Math.sin(x * 4 + t * 2.1) * .05 * v); }); pos.needsUpdate = true; g.computeVertexNormals(); } };
}

export function buildTownSaying(o: SayingStage) {
  const W = window as unknown as Record<string, any>, G = FILM.cast.glass, END = FILM.cast.birth.start, group = new T.Group(); group.name = 'town-saying'; o.root.add(group);
  const sound = sayingSound(), B = beats(), first = D.strikes[0][0], CUT = D.shots[0].from, A = D.awake;
  const tmp = new T.Vector3(), eye = new T.Vector3(), done = new Set<string>(); let last = -1, talking = false, waking = false;
  const once = (id: string, at: number, fn: () => void) => { if (last >= at && !done.has(id)) { done.add(id); fn(); } };
  const get = (i: number | 'child') => i === 'child' ? o.child : o.crowd[i] ?? null;
  const head = (a: Actor, out: T.Vector3) => a.p.headTop.getWorldPosition(out).setY(out.y - .14);
  const byBells = new T.Vector3(1.25, 2.3, -2.1);

  // ── the mouth and the face, by the film's clock ──
  /** how the mouth is, `late` s behind the town; k: how much of a voice there is in it */
  const say = (t: number, late: number) => { const q = t - D.words - late; if (q < -.12 || q > B.secs + .2) return { open: 0, wide: 0, lean: 0, i: -1 }; let i = 0; while (i < B.at.length - 1 && q >= B.at[i + 1]) i++; const s = SAID.syl[i], u = (q - B.at[i]) / s.s, [op, wide] = MOUTH[s.v];
    const e = u < 0 ? 0 : Math.sin(Math.PI * Math.min(1, .12 + u * .88)) ** .7 * (u > 1 ? Math.max(0, 1 - (u - 1) * 3) : 1); return { open: op * e * (.65 + .35 * s.k), wide: wide * e, lean: e * s.k, i }; };
  /** a blink now and then, each their own */
  const lid = (t: number, i: number) => { const u = ((t * (.27 + .11 * noise(i)) + noise(i + 3)) % 1) / .045; return u < 1 ? Math.sin(u * Math.PI) : 0; };
  const faces = new Set<Face>();
  const wear = (a: Actor | null, w: Record<string, number>) => { const f = a?.p.face; if (!f) return; f.pose(w); faces.add(f); };
  const lent = () => { for (const f of faces) f.pose(null); faces.clear(); };
  const speaks = (a: Actor, i: number, t: number, late: number, sees: number) => { const m = say(t, late), after = smooth(D.words + B.secs - .1, D.words + B.secs + .35, t);
    wear(a, { open: m.open, smile: .2 + .4 * sees + m.wide * .5 + .3 * after, browUp: .15 + .35 * sees + .3 * m.lean, browSad: 0, blink: Math.max(-.1 * sees + .22 * after, lid(t, i)), eyeX: 0, eyeY: 0 });
    // (FM1-D1: these people face -z: a turn by + lifts the chin, opens the chest, leans back)
    // the word is in the whole of them: the chin goes up on what is leaned on, the chest opens
    a.pose = { Head: [.02 + .1 * m.lean, 0, (noise(i + 40) - .5) * .14 * sees], Chest: [.02 + .05 * m.lean, 0, 0], Spine: [-.05 * sees, 0, 0] }; a.poseK = 1; a.still = .25; return m; };

  // ── she comes back to him: her hand goes to his arm ──
  const her = get(D.back.who), arm = { k: 0 }, spot = new T.Object3D(); let hisArm: [T.Object3D, T.Object3D] | null = null, hand: HandShape | null = null; group.add(spot);
  /** (FM1-D2, FM1-R5) flat on the outside of his arm, the side that is toward her, the fingers up (the spot's own axes: -z from her to him, +x her right) */
  const HOLD: HandHold = { on: '', at: [0, 0, 0], fingers: [-.25, .8, -.5], palm: [-.2, -.35, -.9], elbow: [.25, -1, .3] };
  if (her) { const was = her.p.act; her.p.act = (bones, dt) => { was?.(bones, dt); if (arm.k <= 0 || !hisArm || !bones.HandR) return;
    hand ??= { fingers: (bones.FingersR?.position.clone() ?? new T.Vector3(0, -1, 0)).add(bones.FingerTipsR?.position ?? new T.Vector3()).normalize(), palm: new T.Vector3(-1, 0, 0), reach: .062 }; layHand(bones.UpperArmR, bones.LowerArmR, bones.HandR, spot, HOLD, hand, arm.k); }; }

  // ── (task FM1, FM1-R7) the backs of the terrace's signs: dark blank boards behind him, behind the faces and in the middle of the bells ──
  let away: T.Object3D[] | null = null;
  const boards = (off: boolean) => { if (off === !!away) return; if (!off) { for (const b of away!) b.visible = true; away = null; return; } away = [];
    o.scene.traverse(x => { const m = x as T.Mesh; if (!m.isMesh || !m.visible) return; const mt = (Array.isArray(m.material) ? m.material[0] : m.material) as T.MeshBasicMaterial; if (!((mt?.map?.image as unknown) instanceof HTMLCanvasElement)) return;
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const p = m.getWorldPosition(tmp), r = (m.geometry.boundingSphere?.radius ?? 9) * m.matrixWorld.getMaxScaleOnAxis(); if (r < 1.8 && p.x > -9 && p.x < 6 && p.z > -20 && p.z < 0 && p.y > .4 && p.y < 5 && !/balustrade|rail/i.test(m.name + (m.parent?.name ?? ''))) away!.push(m); });
    for (const b of away) b.visible = false; };

  // ── the bells ──
  const bells = new Map<string, T.Object3D | null>();
  const bell = (k: string) => { let b = bells.get(k); if (!b) { if (k[0] === 't') { const l: T.Object3D[] = []; o.scene.traverse(x => { if (x.name === 'oa-bell') l.push(x); }); b = l[+k[1]] ?? null; } else b = o.scene.getObjectByName('bell-frame')?.getObjectByName('Bell' + k) ?? null; bells.set(k, b); } return b; };
  const swing = (t: number) => { const on = new Map<string, V2>(); for (const [at, which, hard] of D.strikes) { const q = t - at; if (q < 0) continue; const k = String(which), big = k[0] === 't', v = on.get(k) ?? [0, 0], e = hard * (big ? .22 : .5) * Math.exp(-q * (big ? .5 : .75)), w = big ? 3.1 : 5.6; v[0] += e * Math.sin(q * w); v[1] += e * .22 * Math.sin(q * w * .93 + 1); on.set(k, v); }
    for (const [k, v] of on) bell(k)?.rotation.set(Math.max(-.7, Math.min(.7, v[0])), 0, v[1]); };

  // ── the town already up ──
  const birdsUp = flock(A.birds.count, '#fff8ea', A.birds.big), birdsOff = flock(D.birds.count, '#fff3e2'); group.add(birdsUp.m, birdsOff.m);
  /** where the walking ends, going out from the court's middle */
  const rim = (b: number) => { const walk = W.__arcade?.walkable as ((x: number, z: number) => boolean) | undefined, dx = -Math.sin(b), dz = -Math.cos(b); let r = 8.6; if (walk) { r = 0; for (let d = 2; d < 13.5; d += .15) if (walk(dx * d, dz * d)) r = d; if (r < 4) r = 8.6; } return { x: dx * r, z: dz * r, dx, dz, r }; };
  const haulAt = rim(A.haul.bearing), hoist = new T.Group(); hoist.visible = false; /* (task FM1, FM1-R2: passed before 11 s, nothing ever hid it) */ group.add(hoist); hoist.position.set(haulAt.x, .13, haulAt.z); hoist.rotation.y = o.yawTo(haulAt.dx, haulAt.dz);   // (its -z is outward)
  const ropeM = new T.MeshLambertMaterial({ color: '#f3dcae' }), wood = new T.MeshLambertMaterial({ color: '#b98a55' });
  const boom = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, .1], [0, 1.4, 0], [0, 2.5, -.45], [0, 2.75, -1.25], [0, 2.55, -1.7]].map(p => new T.Vector3(...(p as [number, number, number])))), 18, .06, 7), wood); hoist.add(boom);
  const rope = new T.Mesh(new T.CylinderGeometry(.022, .022, 1, 5).translate(0, -.5, 0), ropeM); rope.position.set(0, 2.55, -1.7); hoist.add(rope);
  const inRope = new T.Mesh(rope.geometry, ropeM); hoist.add(inRope); { const a = new T.Vector3(0, 2.6, -1.2), b = new T.Vector3(0, 1.1, 1.1); inRope.position.copy(a); inRope.scale.y = a.distanceTo(b); inRope.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), b.sub(a).normalize()); }
  const load = new T.Group(); load.scale.setScalar(1.6); hoist.add(load); {
    const tray = new T.Mesh(new T.CylinderGeometry(.85, .6, .5, 14, 1, true), new T.MeshLambertMaterial({ color: '#c99a5e', side: T.DoubleSide })); tray.position.y = -1.35; load.add(tray);
    const heap = new T.InstancedMesh(new T.IcosahedronGeometry(.2, 1), new T.MeshLambertMaterial({ color: '#ffffff' }), 46), M = new T.Matrix4(), c = new T.Color(), tones = ['#ff7a5c', '#ffd166', '#f2f7ff', '#ff9fb4', '#7fd6c2', '#ffb347'];
    for (let i = 0; i < 46; i++) { const r = Math.sqrt(noise(i)) * .78, a = noise(i + 100) * 6.28; M.makeScale(1, .8, 1).setPosition(Math.cos(a) * r, -1.2 + (1 - r / .85) * .5 * noise(i + 200), Math.sin(a) * r); heap.setMatrixAt(i, M); heap.setColorAt(i, c.set(tones[i % 6])); } load.add(heap);
    for (let i = 0; i < 3; i++) { const l = new T.Mesh(new T.CylinderGeometry(.012, .012, 1.35, 4), ropeM), a = i * 2.094; l.position.set(Math.cos(a) * .4, -.62, Math.sin(a) * .4); l.rotation.set(Math.sin(a) * -.58, 0, Math.cos(a) * .58); load.add(l); } }
  const tag = longCloth(1.5, .28, '#ff6f5e'); tag.m.position.set(.8, -1.2, 0); load.add(tag.m);
  const cloths = A.cloths.map(c => { const at = rim(c.bearing), l = longCloth(c.long, A.wide, c.color); l.m.position.set(at.x + at.dx * .55, 1.12, at.z + at.dz * .55); l.m.rotation.y = Math.atan2(at.dx, at.dz); group.add(l.m); return { c, at, l }; });
  const SHAKE = (k: number, s: number): Record<string, Turn> => ({ UpperArmL: [1.05 + .35 * s, 0, .12], UpperArmR: [1.05 + .35 * s, 0, -.12], LowerArmL: [.35 - .2 * s, 0, 0], LowerArmR: [.35 - .2 * s, 0, 0], Spine: [-.16 * k, 0, 0], Head: [-.12, 0, 0] });
  const HAUL = (u: number): Record<string, Turn> => { const a = .5 + .5 * Math.sin(u), b = 1 - a; return { UpperArmL: [.75 + 1.1 * a, 0, .05], LowerArmL: [1.15 - .9 * a, 0, 0], UpperArmR: [.75 + 1.1 * b, 0, -.05], LowerArmR: [1.15 - .9 * b, 0, 0], Spine: [.16 * Math.cos(u), 0, 0], Chest: [.1 * Math.cos(u), .12 * Math.sin(u), 0] }; };

  function awake(t: number) {
    const on = t > 11 && t < A.until; if (on !== waking) { waking = on; if (!on) { hoist.visible = false; birdsUp.m.visible = false; for (const c of cloths) c.l.m.visible = false; } } if (!on) return;
    hoist.visible = true; const y = track(A.haul.rise, t), pull = t * 2 * Math.PI / A.haul.beat, step = .22 * Math.max(0, Math.sin(pull * 2)); load.position.set(Math.sin(t * .9) * .25, y + step - .13, -1.7 + Math.cos(t * .7) * .15); load.rotation.y = t * .5; rope.scale.y = Math.max(.1, 2.55 - load.position.y); rope.rotation.z = Math.sin(t * .9) * .25 / rope.scale.y; tag.set(2, t);
    birdsUp.set(t, A.birds);
    for (const { c, at, l } of cloths) { l.set((t - c.at) / 1.1, t); const a = get(c.who); if (!a) continue; const s = smooth(c.at - .5, c.at, t) * Math.sin((t - c.at) * 7.4) * Math.exp(-Math.max(0, t - c.at) * .7); o.place(a, at.x - at.dx * .55, at.z - at.dz * .55, o.yawTo(at.dx, at.dz)); a.pose = SHAKE(1, s); a.poseK = 1; a.p.lookAt(null); a.p.feel('warm'); }
    A.haul.who.forEach((w, i) => { const a = get(w); if (!a) return; const side = i ? .5 : -.42, back = 1.0 + i * .75; o.place(a, haulAt.x - haulAt.dx * back - haulAt.dz * side, haulAt.z - haulAt.dz * back + haulAt.dx * side, o.yawTo(haulAt.dx, haulAt.dz)); a.pose = HAUL(pull + i * .5); a.poseK = 1; a.p.feel(i ? 'happy' : 'determined'); });
    A.ringers.who.forEach((w, i) => { const a = get(w); if (!a) return; const [x, z] = A.ringers.at[i]; o.place(a, x, z, o.yawTo(byBells.x - x, byBells.z - z)); a.p.lookAt(byBells); a.pose = i ? { UpperArmL: [2.3, 0, .1], LowerArmL: [.2, 0, 0], Head: [.12, 0, 0] } : { UpperArmR: [2.45, 0, -.1], LowerArmR: [.15, 0, 0], UpperArmL: [1.9, 0, .2], Head: [.15, 0, 0] }; a.poseK = 1; });
    for (const [w, p, q] of A.walkers) { const a = get(w); if (!a) continue; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(1, Math.max(0, t - 14.5) * .9 / L); o.place(a, p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, o.yawTo(q[0] - p[0], q[1] - p[1])); a.speed = k > 0 && k < 1 ? .9 : 0; a.p.feel('warm'); }
  }

  // ── the saying ──
  /** where one of the eight who walked on is, `t` s into the film (film/cast.ts, board 4) */
  const walked = (i: number, t: number): [number, number, number] | null => { const R = G.round.find(x => x[0] === i); if (!R) return null; const [, x, z, ox, oz] = R, go = G.leave + i * .22, tk = smooth(go, go + .8, t), k = Math.max(0, t - go - .15) * (.4 + .6 * tk), d = Math.hypot(ox, oz); return [x + ox / d * k, z + oz / d * k, turnBy(o.yawTo(G.tower[0] - x, G.tower[2] - z), o.yawTo(ox, oz), tk)]; };

  function saying(t: number) {
    const m = o.man, M = G.at, now = t >= CUT;
    if (!now) {
      // in his close shot, behind him: one after another they hear it, stop, and look round for somebody
      for (const [i] of G.round) { const a = get(i), at = first + (D.hear[i] ?? .5); if (!a || t < at) continue; const p = walked(i, at)!; let best = 1e9, bx = 0, bz = 0; for (const [j] of G.round) if (j !== i) { const q = walked(j, first + (D.hear[j] ?? .5))!, d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < best) { best = d; bx = q[0]; bz = q[1]; } }
        once('stop' + i, at, () => a.p.play?.(null, { blend: .3 })); const k = smooth(at, at + .7, t), to = i === D.back.who ? o.yawTo(M[0] - p[0], M[1] - p[1]) : o.yawTo(bx - p[0], bz - p[1]); o.place(a, p[0], p[1], turnBy(p[2], to, k)); a.speed = .5 * (1 - smooth(at, at + .25, t)); a.p.lookAt(tmp.set(i === D.back.who ? M[0] : bx, 1.55, i === D.back.who ? M[1] : bz)); a.p.feel('curious'); }
    } else {
      for (const [i] of G.round) { const a = get(i); if (!a) continue; once('stand' + i, CUT, () => a.p.play?.(null, { blend: .05 })); a.p.root.visible = false; a.speed = 0; }
      D.pairs.forEach((P, n) => { const two = [get(P.a), get(P.b)], sees = CUT + .15 + noise(n + 20) * .55; two.forEach((a, s) => { if (!a) return; const [x, z] = P.at[s], [ox, oz] = P.at[1 - s], other = two[1 - s], to = o.yawTo(ox - x, oz - z), k = smooth(sees + s * .12, sees + s * .12 + .6, t), ringer = n === 1;
          const was = ringer ? o.yawTo(byBells.x - x, byBells.z - z) : to + (s ? 1 : -1) * (.9 + .5 * noise(n + s * 7)); o.place(a, x, z, turnBy(was, to, k * .88)); a.speed = 0;   // (not square on: people stand a little open to each other)
          if (k > .15 && other) a.p.lookAt(head(other, eye)); else a.p.lookAt(byBells); a.p.feel('warm');
          const i = n * 2 + s; speaks(a, i, t, P.a === 'child' && s === 0 ? -P.early : (noise(i + 60) - .5) * .05 + (P.a === 'child' ? 0 : P.early), k);
          if (P.a === 'child' && s === 0) { a.pose = { ...a.pose, UpperArmL: [.35, 0, .35], UpperArmR: [.35, 0, -.35], Head: [.3, 0, 0], Chest: [.12, 0, 0] }; }
          // the two at the bells: their arms come down from the pull as they turn
          if (ringer) { const up = 1 - smooth(CUT - .1, CUT + .6, t), X = s ? 'L' : 'R'; a.pose = { ...a.pose, ['UpperArm' + X]: [2.3 * up, 0, 0], ['LowerArm' + X]: [.25 * up, 0, 0] }; } }); });
      // she had walked on; she comes back
      if (her) { const E = D.back, k = smooth(E.from, E.from + E.secs, t), dx = M[0] - E.at[0], dz = M[1] - E.at[1], L = Math.hypot(dx, dz), far = 1.25 * (1 - k); o.place(her, E.at[0] - dx / L * far, E.at[1] - dz / L * far, o.yawTo(dx, dz)); her.speed = k > 0 && k < 1 ? .8 : 0; if (m) her.p.lookAt(head(m, eye)); her.p.feel('warm'); speaks(her, 31, t, 0, 1);
        arm.k = smooth(E.from + E.secs - .15, E.from + E.secs + .5, t); }
    }
    // he: it reaches him; he looks for where it comes from; somebody is there; he is in it before he has decided to be
    if (m) { const H = D.man, heard = smooth(H.hears, H.hears + .35, t), turned = smooth(H.turn[0], H.turn[1], t), at = D.words + B.at[Math.min(H.joins, B.at.length - 1)], s = say(t, .05), into = smooth(at - .05, at + .5, t), after = smooth(D.words + B.secs - .2, D.words + B.secs + .3, t);
      o.place(m, M[0], M[1], turnBy(G.face, o.yawTo(D.back.at[0] - M[0], D.back.at[1] - M[1]), turned * .6)); m.still = .7 - .45 * heard;
      if (t > H.hears) m.p.lookAt(her && t > H.turn[0] - .15 ? head(her, eye) : byBells);
      if (t > H.hears) wear(m, { open: Math.max(s.open * into, .12 * heard * (1 - into) * (1 - turned * .5)), smile: -.12 * heard + (.5 + s.wide * .3) * into + .3 * after, browUp: .45 * heard + .25 * s.lean * into, browSad: .35 + .4 * turned * (1 - .45 * after), blink: Math.max(-.12 * heard + .24 * after, lid(t, 77)), eyeX: 0, eyeY: 0 });
      m.pose = { Head: [-.12 * (1 - turned) + .07 * s.lean * into, 0, .14 * (1 - heard) - .05 * turned], Chest: [-.06 * (1 - into) + .05 * into + .04 * s.lean * into, 0, 0], Spine: [-.04 * (1 - turned), 0, 0] }; m.poseK = t < H.hears ? smooth(G.alone, G.alone + 2, t) : 1;
      // her hand on the arm that is nearer
      if (her && arm.k > 0) { if (!hisArm) { const by = (X: string): [T.Object3D, T.Object3D] | null => { const u = m.p.root.getObjectByName('UpperArm' + X), l = m.p.root.getObjectByName('LowerArm' + X); return u && l ? [u, l] : null; }, d = (p: [T.Object3D, T.Object3D] | null) => p ? p[1].getWorldPosition(tmp).distanceToSquared(her.p.root.position) : 1e9, L = by('L'), R = by('R'); hisArm = d(L) < d(R) ? L : R; }
        if (hisArm) { hisArm[0].getWorldPosition(spot.position).lerp(hisArm[1].getWorldPosition(tmp), .6); const dx = M[0] - D.back.at[0], dz = M[1] - D.back.at[1], n = Math.hypot(dx, dz); spot.rotation.y = o.yawTo(dx, dz); spot.position.x -= dx / n * .075; spot.position.z -= dz / n * .075; } } }
    // the court's own people, whoever is in sight: they say it too
    const own = (W.__vlCourtScene as { actors?: { id: string; p: { face?: Face | null } }[] } | undefined)?.actors ?? []; own.forEach((a, i) => { const f = a.p.face; if (!f) return; const s = say(t, (noise(i + 90) - .5) * .08); if (s.i < 0) { if (faces.delete(f)) f.pose(null); return; } f.pose({ open: s.open, smile: .5 + s.wide * .4, browUp: .3 + .3 * s.lean, browSad: 0, blink: lid(t, i + 12), eyeX: 0, eyeY: 0 }); faces.add(f); });
    birdsOff.set(t, D.birds);
  }
  const leave = () => { if (!talking) return; talking = false; lent(); arm.k = 0; hisArm = null; birdsOff.m.visible = false; };
  const still = () => { for (const b of bells.values()) b?.rotation.set(0, 0, 0); };
  let swung = false;

  return {
    tick(t: number, _dt = 0, jumped = false) {
      last = t; if (jumped) arm.k = 0; sound.tick(t); awake(t); boards(t >= G.speak - .8 && t < END);   // (task FM1, FM1-R7: all of board 4)
      if (t >= first && t < first + 9) { swing(t); swung = true; } else if (swung) { still(); swung = false; }
      if (t >= first && t < END) { talking = true; saying(t); } else leave();
    },
    /** a seek, or the film passed on purpose: nothing of it stays */
    jump(t: number) { last = t; done.clear(); leave(); boards(false); sound.jump(); awake(t); },
    end() { leave(); boards(false); still(); sound.end(); if (her) arm.k = 0; group.visible = false; group.traverse(x => { const m = x as T.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as T.Material).dispose(); } }); },
    /** probes */
    state: () => ({ talking, waking, sound: sound.ready, bells: [...bells].map(([k, b]) => [k, !!b]), who: o.crowd.map(a => (a.p as { who?: string }).who ?? '?') }),
  };
}
export type TownSaying = ReturnType<typeof buildTownSaying>;
