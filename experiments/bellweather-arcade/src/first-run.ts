import * as T from 'three';
import { FIRST_RUN } from './worlds/first-words-run';   // (task TS3)
import { FILM } from './worlds/first-words-film';   // (task HT1)
import { WARDEN_COURT } from './worlds/first-words-court-acting';
import type { CourtScene } from './court-scene';
import type { LensGlide } from './kit/lens-glide';   // (task HT1)
import { ZIP_FORM } from './zip-rig';
import { buildWarden, type RunWarden } from './run/warden';   // (task SP1)
import { buildGate, type RunGate } from './run/gate';   // (task SP1)
import { buildReturn, type RunReturn } from './run/return';   // (task SP1)
import { buildEarly, type RunEarly } from './run/early';   // (task SP1)
import { buildMorning, type RunMorning } from './run/morning';   // (task SP1)
import { buildComingBack, type RunResume } from './run/resume';   // (task SV1)
import { comingBack, whatStands, type Standing } from './run/keeping';   // (task FW1: comingBack)   // (task ST2)
import { buildWall, type RunWall } from './run/wall-way';   // (task RD1)
import { buildTownLife, type TownLife, type TownThing } from './city/town-life';   // (task CT1)
import { shotFov } from './kit/own-lens';   // (task ST1, W1226-JB1-15)
import { asksHere, pastMorning, buildFirstAsk, type FirstAsk } from './run/first-ask';   // (task FW1)
import type { FirstRunOpts, RunCore, RunCtx, Shot, V3 } from './run/run-ctx';   // (task SP1)
export type { FirstRunOpts } from './run/run-ctx';   // (task SP1)

// The first level as one run (task SC2; docs/FIRST-LEVEL-BUILD.md, docs/DIRECTING.md), from the first word to the end:
//  - the hand-over: Zip at the court pool, the say line open, the first word the player's; part 1 of the play (src/city/play.ts,
//    used only through window.__vlPlay) with the morning's people alive round it; far over the lake, a pale still figure;
//  - the Warden comes when Mira's page has been caught and the player starts the next making (or at FIRST_RUN.come.latest):
//    that making stops half-formed; he asks "What is it for?"; nobody can answer; Zip answers with a joke that is something he
//    does; "You do not know either."; Mira makes her dome over the two of them; the words lift off people as pale glyphs and
//    their faces ease; colour leaves all but Zip and Mira; what she was making goes white and every word Zip had goes (the
//    play's lose()); Mira refuses for the town, lets the dome fall, walks out to him and is gone in his light; the voices go
//    home but for two who followed him by choice and stay pale, at ease, making nothing;
//  - after: the court quiet, the sound back thinly; part 3 of the play; when the third open problem is crossed, the Gate
//    asks "What are you after?", Zip: "I'll let you know."; the lab's two lines over a dark screen. The end of the run for now.
// Nothing asks the player to do anything during the scene. The scene's data is worlds/first-words-run.ts.


/** (task SP1) a part's names go into `$` as they are (a getter stays a getter); a name given twice stops the game at once */
function expose<P extends object>(into: object, part: P) {   // (task SP1)
  for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(part))) { if (Object.hasOwn(into, k)) throw new Error(`two parts give ${k}`); Object.defineProperty(into, k, d); }   // (task SP1)
}

export function buildFirstRun(o: FirstRunOpts) {
  // (task SP1) everything the parts share, by name, whatever file it lives in. The core gives getters only: much of it is made further down
  const $ = {} as RunCtx;   // (task SP1)
  expose<RunCore>($, {
    get F() { return F; }, get S() { return S; }, get H() { return H; }, get W() { return W; }, get wAt() { return wAt; }, get wHead() { return wHead; },
    get court() { return court; }, get play() { return play; }, get dream() { return dream; }, get typed() { return typed; }, set typed(v) { typed = v; },
    get phase() { return phase; }, set phase(v) { phase = v; }, get t() { return t; }, get cut() { return cut; }, set cut(v) { cut = v; },
    get tmp() { return tmp; }, get tmp2() { return tmp2; }, get toW() { return toW; }, get side() { return side; }, get later() { return later; },
    get state() { return state; }, get drainTo() { return drainTo; }, set drainTo(v) { drainTo = v; },
    get quietTo() { return quietTo; }, set quietTo(v) { quietTo = v; }, get quietRate() { return quietRate; }, set quietRate(v) { quietRate = v; },
    get setLens() { return setLens; }, get sayCanvas() { return sayCanvas; }, get veilTo() { return veilTo; }, get setVeil() { return setVeil; },
    get express() { return express; }, get faceUntil() { return faceUntil; }, set faceUntil(v) { faceUntil = v; }, get near() { return near; },
    get nearShot() { return nearShot; }, get quietSkip() { return quietSkip; }, set quietSkip(v) { quietSkip = v; },
    get voiceAt() { return voiceAt; }, set voiceAt(v) { voiceAt = v; }, get clearOf() { return clearOf; }, get o() { return o; },
    get townLife() { return town; },   // (task CT1)
  });
  expose<RunMorning>($, buildMorning($));   // (task SP1) run/morning.ts
  const F = FIRST_RUN, S = F.stage, H = WARDEN_COURT.height, P = new URLSearchParams(location.search);
  const W = o.warden;
  const wAt = new T.Vector3(...S.warden), wHead = new T.Vector3(S.warden[0], S.warden[1] + H * .83, S.warden[2]);
  const court = () => (window as unknown as { __vlCourtScene?: CourtScene }).__vlCourtScene ?? null;
  const play = () => (window as unknown as { __vlPlay?: { phase: string; things: unknown[]; lose(): void; onPageCaught: unknown; onCrossed: unknown; onSealOpen: unknown; openLine(): void; settle(away: T.Vector3): void; settleTick(dt: number): void } }).__vlPlay ?? null;
  const dream = () => (window as unknown as { __vlDream?: { line: { isOpen: boolean; text: string; open(): void; close(sent?: boolean): void; setText(t: string): void } } }).__vlDream ?? null;
  let town: TownLife | null = null;   // (task CT1)
  let ask: FirstAsk | null = null;   // (task FW1) the first minute: somebody asks him for something, and he looks at the player
  let typed = '';   // what she had begun to say when he came: it goes white with the rest at the drain
  let phase: 'off' | 'play' | 'scene' | 'after' | 'gate' | 'end' = 'off';
  let t = 0, cut = 100;
  const tmp = new T.Vector3(), tmp2 = new T.Vector3(), toW = new T.Vector3(), side = new T.Vector3();
  const timers: { at: number; fn: () => void }[] = []; const later = (s: number, fn: () => void) => timers.push({ at: t + s, fn });
  expose<RunWarden>($, buildWarden($));   // (task SP1) run/warden.ts

  // ── what the court does (read by main.ts each frame): still, white, drain, quiet, the keep, those who stay pale ──
  const state = { hold: false, still: 0, white: 0, drain: 0, quiet: 0, keep: [] as T.Object3D[], after: null as string[] | null, gaze: null as T.Vector3 | null, follow: 0 };
  let drainTo = 0, quietTo = 0, quietRate = .2;
  const leanV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: undefined as unknown as number /* (no cut: it eases in) */, rate: 2.2, raw: true, shake: 0, keeps: true /* (task ST1, LOOK-1) */ } as Shot & { keeps: true }; let kitesAway = false, leanOn = false, leanClock = 0, leanStill = 9; const leanWas = new T.Vector3();
  // (task AN5 r2) a shot's own lens (`lens`: the vertical field, degrees; a longer lens from further back), the game's own put back after
  const cam = o.camera as T.PerspectiveCamera; let lensMine = 0;   // (task ST1)
  const setLens = (deg: number | null) => { if (!cam.isPerspectiveCamera) return; if (deg) { lensMine = deg; shotFov(cam, deg); } else if (lensMine) { shotFov(cam, null, lensMine); lensMine = 0; } };   // (task ST1, W1226-JB1-15) told to the lens's one owner; on the camera at once: the people in the way are looked for through it straight after a cut
  /** the say line's own canvas (kit/say-line.ts) is not drawn while the play is held: hide it for the scene */
  const sayCanvas = (on: boolean) => { for (const c of o.host.querySelectorAll<HTMLElement>('.say-line')) c.style.visibility = on ? '' : 'hidden'; };

  // ── the end: the Gate at Blossom, then the lab over a dark screen ──
  const veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0;z-index:60;background:#fff';
  o.host.appendChild(veil);
  expose<RunGate>($, buildGate($));   // (task SP1) run/gate.ts
  // the veil's opacity is driven by the run's own clock (CSS transitions do not run in every capture mode)
  let veilK = 0, veilTo = 0, veilRate = 1 / .9;
  const setVeil = (to: number, secs: number, colour?: string) => { if (colour) veil.style.background = colour; veilTo = to; veilRate = 1 / Math.max(.05, secs); };
  // (round 2, ZC4) Zip's named faces, and a near lens on his face for the two moments that need it read (the first making;
  // the loss after the Warden takes the words): ~1.3 m off, face-on, about two seconds, then the lens goes back
  const express = (n: string | null, s?: number) => (window as unknown as { __vlZipV3?: { express?: (n: string | null, s?: number) => void } | null }).__vlZipV3?.express?.(n, s);
  const faceV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0, keeps: true /* (task FW1, G-LENS-2) a drag while the picture is held turned the view as it let go, unseen till then */ } as Shot & { keeps: true }; let faceUntil = 0; const faceTo = new T.Vector3();
  const faceShot = (toward: T.Vector3, secs = 2.2) => { if (near.on) { near.on = false; near.drift = false; setLens(null); clearOf(null); } faceV.rate = 3; faceTo.copy(toward); faceUntil = performance.now() / 1000 + secs; faceV.cut = ++cut; };
  const faceNow = () => {
    // The first creation moves. Play holds its two-shot on the game clock until Zip walks away.
    if (phase === 'play') {
      const maker = play() as { frameMaking?: (shot: Shot) => boolean } | null;
      return maker?.frameMaking?.(faceV) ? faceV : null;
    }
    if (performance.now() / 1000 > faceUntil) { if (near.on) { near.on = false; near.drift = false; faceV.rate = 3; setLens(null); clearOf(null); } return null; }
    if (near.on && near.drift && Math.hypot(o.zip().x - near.from.x, o.zip().z - near.from.z) > .4) { near.on = false; near.drift = false; faceV.rate = 3; faceUntil = 0; setLens(null); clearOf(null); return null; }   // a step leaves the drift
    if (near.on) return nearNow();   // null when a drift found no clear line
    const z = o.zip();
    tmp.set(faceTo.x - z.x, 0, faceTo.z - z.z); if (tmp.lengthSq() < .01) tmp.set(0, 0, -1); tmp.normalize(); side.set(tmp.z, 0, -tmp.x);
    faceV.pos.copy(z).addScaledVector(tmp, 1.25).addScaledVector(side, .35).setY(z.y + 1.0); faceV.look.copy(z).setY(z.y + .92); return faceV; };
  // (task CS2) the near shot as he speaks aloud (F.aloud.near): a three-quarter on his face from where he stands, the side with
  // nothing between the lens and his face (WO1's lens stood 1.25 m along the line to what he spoke to: at the seal the door's dark
  // slab filled a third of the frame and the kite he made crossed the lens; at the Gate he was in profile). Looked for
  // round him at sixteen bearings, each with his body
  // turned to give the lens a three-quarter, scored by rays from the lens to his face and across the frame at his depth (what
  // stands nearer than he does), by the made things near the line of sight, and by how far he must turn; with `bg` (the Gate)
  // only the bearings that keep it behind him. His eyes on the upper third, his face on the side third away from where he looks.
  const near = { on: false, pending: false, held: false, since: 0, az: 0, face: 0, lens: 30, eyeH: 1.38, t0: 0, d0: 0, d1: 0, drift: false, from: new T.Vector3(), secs: 0, toward: new T.Vector3(), bg: null as T.Vector3 | null, pos: new T.Vector3(), look: new T.Vector3(), info: null as Record<string, unknown> | null };
  // (resumed, 22 Dec) no cut here: the cut comes with the shot's first frame (commitNear); a drift on screen holds until then
  const nearShot = (toward: T.Vector3, secs: number, bg: T.Vector3 | null = null) => { near.held = near.on && near.drift && !near.pending; near.toward.copy(toward); near.bg = bg ? bg.clone() : null; near.pending = true; near.since = performance.now(); near.on = true; near.drift = false; near.secs = secs; faceUntil = performance.now() / 1000 + secs; };
  // (task CS2 item 4) the silence after the seal, when he has stood a while: a cut to his face from the clearest side, a little
  // further off than the near shot, and a push in too slow to be noticed (F.aloud.drift). (b7, b9: gliding in without a cut and
  // without turning him, the lens looked through the door's posts, or found no clear side and stood at his back for 17 s.)
  // A step leaves it; when he speaks in it the lens goes on in on the same line, with no second cut
  const driftShot = (secs: number) => { quietSkip = true; /* (task RD1, RD1-R9) once: it came again each time it ended, and refused his line */ near.held = false; near.bg = null; near.pending = true; near.since = performance.now(); near.on = true; near.drift = true; near.from.copy(o.zip()); near.secs = secs; faceUntil = performance.now() / 1000 + secs; faceV.rate = 3; };
  // (b3: the court's isle cast its rays at every triangle of every instance and the page stood still 8 s; b7: 12 s at the seal;
  // b8: still .5 s at the Gate) what stands round him: plain meshes of up to NEAR_TRIS triangles by their triangles, larger
  // ones only when their box is small (a heavy prop), instanced ones as one sphere per instance big enough to hide a face.
  // (resumed) and none of it in one frame: the look round is a job that yields after each ray and runs a few ms a frame while
  // he has not yet spoken, so the shot is ready before it is needed; one asked for sooner gets a larger share for `NEAR_WAIT`
  // ms at most (the game's own camera goes on meanwhile) and then takes the best bearing looked at so far. (b9: 3.4 s of rays
  // at the seal, each through every triangle of thirty meshes) the triangles that stand within reach of the shot are gathered
  // once, in the world's own places, and the rays cross only those
  const NEAR_TRIS = 60000, NEAR_WAIT = 450, NEAR_IDLE = 3, NEAR_BUSY = 9, ray = new T.Ray(), rv = new T.Vector3(), rw = new T.Vector3();
  type NearMode = 'say' | 'gate' | 'drift';
  interface NearJob { mode: NearMode; from: T.Vector3; aspect: number; f0: number; lens: number; dist: number; H: number; Wd: number; eyeH: number; eye: T.Vector3; bearings: number[]; hits: Map<number, number>; done: boolean; gen: Generator<void>; ms: number; worst: number; slices: number; born: number; balls: T.Sphere[]; boxes: T.Box3[]; solids: number; tris: number[] }
  const jobs: Partial<Record<NearMode, NearJob>> = {}, next: Partial<Record<NearMode, NearJob>> = {}, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const blocked = (j: NearJob, from: T.Vector3, to: T.Vector3, short: number) => { rv.subVectors(to, from); const L = rv.length() - short; if (L <= .05) return false; ray.set(from, rv.normalize());
    for (const b of j.balls) if (ray.intersectSphere(b, rw) && rw.distanceTo(from) < L) return true;
    for (const b of j.boxes) if (ray.intersectBox(b, rw) && rw.distanceTo(from) < L) return true;
    // (Moller-Trumbore, either side of the triangle; three numbers a corner, corner and two edges)
    const q = j.tris, dx = rv.x, dy = rv.y, dz = rv.z, ox = from.x, oy = from.y, oz = from.z;
    for (let i = 0; i < q.length; i += 9) { const e1x = q[i + 3], e1y = q[i + 4], e1z = q[i + 5], e2x = q[i + 6], e2y = q[i + 7], e2z = q[i + 8];
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-9 && det < 1e-9) continue;
      const sx = ox - q[i], sy = oy - q[i + 1], sz = oz - q[i + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) continue;
      const cx = sy * e1z - sz * e1y, cy = sz * e1x - sx * e1z, cz = sx * e1y - sy * e1x, v = (dx * cx + dy * cy + dz * cz) / det; if (v < 0 || u + v > 1) continue;
      const at = (e2x * cx + e2y * cy + e2z * cz) / det; if (at > .05 && at < L) return true; }
    return false; };
  /** a mesh's triangles that reach into the disc of radius r about z, above his ankles, into the job's list */
  function* gather(j: NearJob, m: T.Mesh, r: number): Generator<void> {
    const g = m.geometry, p = g.attributes.position as T.BufferAttribute, ix = g.index, n = ix ? ix.count : p.count, w = m.matrixWorld, z = j.from, V = [new T.Vector3(), new T.Vector3(), new T.Vector3()]; j.solids++;
    for (let i = 0; i + 2 < n; i += 3) { if (i % 6000 === 5997) yield;
      for (let k = 0; k < 3; k++) V[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(w); const [a, b, c] = V;
      if (Math.max(a.y, b.y, c.y) < z.y + .15 || Math.min(a.y, b.y, c.y) > z.y + 4 || Math.min(a.x, b.x, c.x) > z.x + r || Math.max(a.x, b.x, c.x) < z.x - r || Math.min(a.z, b.z, c.z) > z.z + r || Math.max(a.z, b.z, c.z) < z.z - r) continue;
      j.tris.push(a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, c.x - a.x, c.y - a.y, c.z - a.z); } }
  function* lookRound(j: NearJob): Generator<void> {
    const z = j.from, r = j.dist + j.Wd * .6 + 1 + (j.mode !== 'gate' ? F.aloud.near.back : 0), cl = (o.camera as T.Camera).layers, rs = new T.Sphere(), rb = new T.Box3(), rm = new T.Matrix4(), rh = new T.Vector3();
    const stack: T.Object3D[] = [o.scene]; let n = 0;
    while (stack.length) { const x = stack.pop()!; if (!x.visible) continue; if (++n % 60 === 0) yield;
      // (b4: the rays crossed his own skinned body and the court's people, each triangle skinned on the CPU: 8 s) skinned
      // figures are left out: they move, and he is one of them
      const m = x as T.Mesh; if (m.isMesh && !(m as T.SkinnedMesh).isSkinnedMesh && x.layers.test(cl)) { const mt = m.material as T.Material & { opacity?: number };
        if (mt && !Array.isArray(mt) && mt.visible !== false && !(mt.transparent && (mt.opacity ?? 1) < .5) && mt.blending !== T.AdditiveBlending && mt.depthWrite !== false) {
          const im = m as unknown as T.InstancedMesh, g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const gs = g.boundingSphere;
          // only an instanced mesh whose whole bounds reach him, and whose pieces can be big enough to hide a face, is walked
          if (gs && im.isInstancedMesh) { if (!im.boundingSphere) { im.computeBoundingSphere(); yield; } rs.copy(im.boundingSphere!).applyMatrix4(m.matrixWorld);
            if (rs.center.distanceTo(z) < rs.radius + r && gs.radius * m.matrixWorld.getMaxScaleOnAxis() * 4 > .22) for (let i = 0; i < im.count; i++) { if (i % 1500 === 1499) yield; im.getMatrixAt(i, rm); rm.premultiply(m.matrixWorld); rs.copy(gs).applyMatrix4(rm); if (rs.radius > .22 && rs.center.distanceTo(z) < rs.radius + r) j.balls.push(rs.clone()); } }
          else if (gs) { rs.copy(gs).applyMatrix4(m.matrixWorld);
            if (rs.center.distanceTo(z) < rs.radius + r) { const tris = (g.index ? g.index.count : g.attributes.position?.count ?? 0) / 3;
              if (tris <= NEAR_TRIS) yield* gather(j, m, r); else { if (!g.boundingBox) g.computeBoundingBox(); rb.copy(g.boundingBox!).applyMatrix4(m.matrixWorld); if (rb.getSize(rh).length() < 6) j.boxes.push(rb.clone()); } } } } }
      for (const c of x.children) stack.push(c); }
    const N = F.aloud.near, { eye, dist, H, Wd } = j, chest = new T.Vector3(z.x, z.y + (ZIP_FORM.chest > .3 ? ZIP_FORM.chest : j.eyeH * .7), z.z);
    const P = new T.Vector3(), R = new T.Vector3(), U = new T.Vector3(), tgt = new T.Vector3(), far = (dist + 1.2) / dist;
    for (const az of j.bearings) {
      P.set(z.x + Math.sin(az) * dist, z.y + N.up, z.z + Math.cos(az) * dist);
      R.set(Math.cos(az), 0, -Math.sin(az));   // the lens's right, looking back at him
      // the lens's place does not depend on the side he turns to: its rays are cast once, and a lens with his face hidden casts no more
      let hits = 0;
      // his face and chest, both ways (a lens inside a wall sees nothing from inside it)
      let hid = blocked(j, P, eye, .3); yield; if (!hid) { hid = blocked(j, eye, P, .05); yield; }
      if (hid) { j.hits.set(az, 14); continue; }
      if (blocked(j, P, chest, .3)) hits += 2; yield;
      // across the frame at his depth: anything nearer than he is
      for (const [a, b] of [[-.42, .3], [.42, .3], [-.42, -.3], [.42, -.3], [-.22, 0], [.22, 0], [0, .4], [0, -.4]]) {
        tgt.copy(eye).addScaledVector(R, a * Wd); tgt.y += b * H; if (blocked(j, P, tgt, .45)) hits += 1; yield; }
      // (b7: the seal's open door stood beside him and filled the frame's right third, no nearer than he was) the frame's
      // edges a step beyond him: nothing of the place standing in them
      U.subVectors(eye, P).setY(0).normalize();
      for (const [a, b] of [[-.46, .3], [-.46, 0], [-.46, -.3], [.46, .3], [.46, 0], [.46, -.3]]) {
        tgt.copy(eye).addScaledVector(U, 1.2).addScaledVector(R, a * Wd * far); tgt.y += b * H * far; if (blocked(j, P, tgt, 0)) hits += 1; yield; }
      // (b9: a door 2 m behind him filled the frame from its middle to its right edge, and no ray above reached it) what stands
      // large close behind him: the frame looked across at `back` m past him, half a mark each
      if (j.mode !== 'gate') { const deep = (dist + N.back) / dist;
        for (const [a, b] of [[-.4, .2], [-.24, .2], [-.08, .3], [.08, .3], [.24, .2], [.4, .2], [-.4, -.12], [-.24, -.12], [.24, -.12], [.4, -.12]]) {
          tgt.copy(eye).addScaledVector(U, N.back).addScaledVector(R, a * Wd * deep); tgt.y += b * H * deep; if (blocked(j, P, tgt, 0)) hits += .5; yield; } }
      j.hits.set(az, hits);
    }
  }
  const startJob = (mode: NearMode, bg: T.Vector3 | null) => {
    const N = F.aloud.near, D = F.aloud.drift, z = o.zip().clone(), cam = o.camera as T.PerspectiveCamera, y0 = o.zipYaw(), f0 = Math.atan2(-Math.sin(y0), -Math.cos(y0));   // his facing as a bearing (x = sin, z = cos)
    const eyeH = ZIP_FORM.head > .5 ? ZIP_FORM.head : N.eye, lens = mode === 'drift' ? D.lens : mode === 'gate' ? N.gateLens : N.lens, dist = mode === 'drift' ? D.dist : mode === 'gate' ? N.gateDist : N.dist, H = 2 * dist * Math.tan(lens * Math.PI / 360);
    const bearings: number[] = [];
    if (mode === 'gate' && bg) { const b = Math.atan2(z.x - bg.x, z.z - bg.z); for (const d of N.gateOff) bearings.push(b + d, b - d); }
    else { for (let i = 0; i < 16; i++) bearings.push(f0 + i * Math.PI / 8);
      // the least turn first, so a look cut short has seen the likeliest
      const off = (a: number) => Math.abs(Math.abs(wrap(a - f0)) - N.turn); bearings.sort((a, b) => off(a) - off(b)); }
    const j: NearJob = { mode, from: z, aspect: cam.aspect || 1.78, f0, lens, dist, H, Wd: H * (cam.aspect || 1.78), eyeH, eye: new T.Vector3(z.x, z.y + eyeH, z.z), bearings, hits: new Map(), done: false, gen: null as unknown as Generator<void>, ms: 0, worst: 0, slices: 0, born: performance.now(), balls: [], boxes: [], solids: 0, tris: [] };
    j.gen = lookRound(j); return j;
  };
  const jobFits = (j: NearJob | undefined) => !!j && Math.hypot(j.from.x - o.zip().x, j.from.z - o.zip().z) < .3 && Math.abs(j.from.y - o.zip().y) < .3 && Math.abs(j.aspect - (o.camera as T.PerspectiveCamera).aspect) < .02;
  const runJob = (j: NearJob, budget: number) => { if (j.done) return; const t0 = performance.now(); let e = 0; do { const n = j.gen.next(); if (n.done) j.done = true; e = performance.now() - t0; } while (!j.done && e < budget); j.ms += e; j.worst = Math.max(j.worst, e); j.slices++; };
  const nearWas = new T.Vector3(); let nearStill = 0;
  /** each frame: the look round goes on a few ms at a time, for the shot asked for, else for the one the moment will need */
  const tickNear = (dt: number) => {
    const z = o.zip(); if (nearWas.distanceToSquared(z) > 1e-5) { nearStill = 0; nearWas.copy(z); } else nearStill += dt;
    const armed = phase === 'after' && $.aloudArmed, gate = phase === 'gate' && veilTo === 0 ? o.isle.gateAt : null;
    if (armed && !near.on && !quietSkip && !dream()?.line.isOpen /* (task RD1, RD1-R9) */ && veilTo === 0 && voiceAt >= 0 && t - voiceAt > $.A.stir[0] - .5 && nearStill > $.A.drift.still && $.sealOpenAt >= 0) driftShot(Math.max(4, $.A.silent - (t - $.sealOpenAt) + 1));
    const asked: NearMode | null = near.on && near.pending ? (near.drift ? 'drift' : near.bg ? 'gate' : 'say') : null;
    const mode: NearMode | null = asked ?? (gate ? 'gate' : armed ? (jobFits(jobs.say) && jobs.say!.done && !(jobFits(jobs.drift) && jobs.drift!.done && performance.now() - jobs.drift!.born < 4000) ? 'drift' : 'say') : null); if (!mode) return;
    if (!jobFits(jobs[mode])) { if (!asked && nearStill < .2) return; jobs[mode] = startJob(mode, asked ? near.bg : gate); next[mode] = undefined; }
    const j = jobs[mode]!; if (!j.done) { runJob(j, asked && !near.drift ? NEAR_BUSY : NEAR_IDLE); return; }
    // a look a few seconds old (a door still swinging, someone's stall lifted) is taken again beside it
    if (asked || performance.now() - j.born < 4000) return;
    if (!jobFits(next[mode])) next[mode] = startJob(mode, gate);
    runJob(next[mode]!, NEAR_IDLE); if (next[mode]!.done) { jobs[mode] = next[mode]; next[mode] = undefined; }
  };
  /** the lens `d` m off him on the shot's bearing, his eyes on the upper third, his face on the third away from where he looks */
  const aimNear = (d: number) => { const N = F.aloud.near, H = 2 * d * Math.tan(near.lens * Math.PI / 360), Wd = H * ((o.camera as T.PerspectiveCamera).aspect || 1.78), rx = Math.cos(near.az), rz = -Math.sin(near.az), sd = Math.sin(near.face) * rx + Math.cos(near.face) * rz > 0 ? 1 : -1;
    near.pos.set(Math.sin(near.az) * d, N.up, Math.cos(near.az) * d); near.look.set(rx * sd * Wd * N.third, near.eyeH - H * N.high, rz * sd * Wd * N.third); };
  let quietSkip = false, voiceAt = -1, wordAt = -1 /* (task ST4) when he last said something with the wall behind him */;
  const commitNear = (j: NearJob) => {
    const N = F.aloud.near, D = F.aloud.drift, z = o.zip(), { eye, eyeH, dist, H, Wd } = j, y0 = o.zipYaw(), f0 = Math.atan2(-Math.sin(y0), -Math.cos(y0));
    // (b4: play's things are a summary, `at` its first member's place) each as a body of .6 m about that place
    const things = ((play() as unknown as { things?: { at?: number[] }[] } | null)?.things ?? []).filter(x => Array.isArray(x.at)).map(x => ({ p: new T.Vector3(x.at![0], x.at![1], x.at![2]), r: .6 }));
    let best: { cost: number; az: number; face: number; pos: T.Vector3; right: T.Vector3; hits: number } | null = null;
    const P = new T.Vector3(), R = new T.Vector3();
    // the light on his face (the sun's heading): a face turned from it is grey in the shot
    let sun: number | null = null; if (!near.bg) o.scene.traverse(x => { const l = x as T.DirectionalLight; if (sun === null && l.isDirectionalLight && l.castShadow && l.visible) sun = Math.atan2(l.position.x - l.target.position.x, l.position.z - l.target.position.z); });
    for (const [az, rays] of j.hits) for (const sd of [1, -1]) {
      const face = az + sd * N.turn, turnCost = near.bg ? 0 : Math.abs(wrap(face - f0)) * N.turnCost;
      P.set(z.x + Math.sin(az) * dist, z.y + N.up, z.z + Math.cos(az) * dist); R.set(Math.cos(az), 0, -Math.sin(az));
      let hits = rays;
      // the things he has made: none on the line of sight or by the lens (their xz: a flier rises after it is made)
      for (const th of things) { const ax = eye.x - P.x, aq = eye.z - P.z, L2 = ax * ax + aq * aq, u = Math.max(0, Math.min(1, ((th.p.x - P.x) * ax + (th.p.z - P.z) * aq) / L2));
        const d = Math.hypot(P.x + ax * u - th.p.x, P.z + aq * u - th.p.z); if (d < th.r + .45 && u < .92) hits += 3; }
      // (task CM2, D1222-05: "the first word's close shot shows only him") what he has just said stands in the open side of the picture, the side he looks to, if a lens can have both
      let both = 0; const last = near.bg || near.drift ? null : things[things.length - 1];
      if (last) { const ux = (z.x - P.x) / dist, uz = (z.z - P.z) / dist, lx = last.p.x - P.x, lz = last.p.z - P.z, deep = lx * ux + lz * uz, half = Wd / 2 / dist, sg = Math.sin(face) * R.x + Math.cos(face) * R.z > 0 ? 1 : -1;
        if (deep > 1.3) { const at = sg * (lx * R.x + lz * R.z) / deep, own = .5 / deep; if (at - own > .16 && at + own * .4 < half + N.third * Wd / dist) both = N.both * T.MathUtils.smoothstep(deep, 1.3, 2.8); } }
      const cost = hits - both + turnCost + (sun === null ? 0 : (1 - Math.cos(face - sun)) / 2 * N.light);
      if (!best || cost < best.cost - 1e-6) best = { cost, az, face, pos: P.clone(), right: R.clone(), hits };
    }
    const b = best!, info = { waitMs: +(performance.now() - near.since).toFixed(0), ms: +j.ms.toFixed(1), worstSlice: +j.worst.toFixed(1), slices: j.slices, looked: j.hits.size + '/' + j.bearings.length, solids: j.solids, tris: j.tris.length / 9, balls: j.balls.length, boxes: j.boxes.length };
    // (b7: the still player faced the seal's open door; every drift in front of him looked through its posts) a drift with no
    // clear line is not taken: the wide holds
    if (near.drift && b.hits > D.maxHits) { near.on = false; near.drift = false; near.pending = false; faceV.rate = 3; faceUntil = 0; quietSkip = true; near.info = { drift: 'none clear', hits: b.hits, ...info }; return false; }
    // his face on the third away from where he looks; the shot is set before he is turned (the turn redraws the camera, which
    // asks for this shot again: b1 recursed here)
    const zx = z.x, zz = z.z; void Wd; void H;
    near.az = b.az; near.face = b.face; near.lens = j.lens; near.eyeH = eyeH; near.t0 = performance.now(); near.from.copy(z);
    near.d0 = dist; near.d1 = near.drift ? dist * D.push : dist; aimNear(dist);
    setLens(j.lens); faceV.cut = ++cut; faceV.rate = 3; near.pending = false; near.held = false; faceUntil = performance.now() / 1000 + near.secs;   // the shot's time runs from its first frame
    // turn him (the cut hides it) so the lens has his three-quarter
    o.teleport(zx, zz, Math.atan2(-Math.sin(b.face), -Math.cos(b.face))); (window as unknown as { __vlZipV3?: { settleTurn?: () => void } | null }).__vlZipV3?.settleTurn?.(); clearOf(near.pos.clone().add(z), dist + .5);
    near.info = { drift: near.drift, eyeH: +eyeH.toFixed(2), yaw0: +y0.toFixed(2), yaw: +o.zipYaw().toFixed(2), az: +b.az.toFixed(2), turn: +wrap(b.face - f0).toFixed(2), hits: b.hits, cost: +b.cost.toFixed(2), gate: !!near.bg, ...info };
    return true;
  };
  // (b9: the kite he said crossed the lens, a teal slab over half the frame) what he has made that comes nearer the lens than he
  // is is not drawn till the lens goes back; the wide then finds it in the air
  const clearOf = (lens: T.Vector3 | null, within = 0) => (play() as unknown as { clearOf?: (l: T.Vector3 | null, w: number) => void } | null)?.clearOf?.(lens, within);
  const nearNow = () => {
    // he speaks in the quiet shot: the lens goes on in along its own line
    if (near.pending && near.held && !near.bg) { near.pending = false; near.held = false; near.t0 = performance.now(); near.d1 = F.aloud.near.dist * Math.tan(F.aloud.near.lens * Math.PI / 360) / Math.tan(near.lens * Math.PI / 360); near.d0 = near.d1; faceV.rate = 1.6; faceUntil = performance.now() / 1000 + near.secs; aimNear(near.d1); near.info = { ...near.info, drift: false, from: 'the quiet shot' }; }
    if (near.pending) { const j = jobs[near.drift ? 'drift' : near.bg ? 'gate' : 'say'], since = performance.now() - near.since;
      // (a breath before the cut lets what he said take its place in the world, so the lens can keep clear of it)
      if (!j || !jobFits(j) || since < 60 || !(j.done || (!near.drift && since > NEAR_WAIT && j.hits.size > 0))) return near.held ? faceV : null;
      if (!commitNear(j)) return null; }
    if (near.drift) { const u = Math.min(1, (performance.now() - near.t0) / 1000 / Math.max(1, near.secs)); aimNear(near.d0 + (near.d1 - near.d0) * u); }
    const z = o.zip(); faceV.pos.copy(z).add(near.pos); faceV.look.copy(z).add(near.look); clearOf(faceV.pos, near.d0 + .5); return faceV; };
  expose<RunReturn>($, buildReturn($));   // (task SP1) run/return.ts
  expose<RunEarly>($, buildEarly($));   // (task SP1) run/early.ts
  expose<RunResume>($, buildComingBack($));   // (task SV1) run/resume.ts
  expose<RunWall>($, buildWall($));   // (task RD1) run/wall-way.ts
  const api = {
    get phase() { return phase; },
    /** (test) the lab's shot has ended */
    get labDone() { return $.labDone; },
    /** the scene holds the player (no moving, no saying) */
    get frozen() { return phase === 'scene' || phase === 'end' || $.gateHeld /* (task GT1) */ || $.wallRiding /* (task RD1) */; },
    /** (task RD1) he is on the wall of water: the stick is the ride's, nothing walks him */
    get wallRiding() { return $.wallRiding; }, leaveWall: () => $.wallLeave(),
    get state() { return state; },
    get shot(): Shot | null { return $.wallShot() /* (task RD1) */ ?? faceNow() ?? $.openNow() /* (task PS1) */ ?? $.gateNow() /* (task GT1) */ ?? (phase === 'scene' && $.shotId ? $.sceneShot() /* (task AF1) */ : null); },
    /** (task PL4) while his ring is open by the pool or at the seal, the camera comes in behind him, low, looking past him at
     *  what the ring is about (the locks over the water, or the seal), so the beads, the ring and the ghosts read at 844x390 */
    get lean(): Shot | null {
      const p = play() as unknown as { inward?: { open: boolean; forceOpen: boolean; pool: T.Vector3 }; seal?: { at: T.Vector3 } } | null, I = p?.inward;
      // (round 2) the flight school's red wind catchers (city/flight-school.ts, far south-east of the way: 'the great red ship')
      // filled the lean's frames: the school is away while his ring is open, and back when it closes
      { const want = !!I?.open; if (want !== kitesAway) { kitesAway = want; const fs = o.scene.getObjectByName('Flight school'); fs?.traverse(x => { if (want) x.layers.set(30); else x.layers.set(0); }); } }   // (by layer: code elsewhere may reset .visible)
      if ((phase === 'play' || (phase === 'scene' && !$.cutDone)) && $.welcome?.lens) return $.welcome.lens;   // (task MI1)
      if (phase === 'play' && ask?.lens) return ask.lens;   // (task FW1)
      if (!I?.open) { leanOn = false; return null; }
      const z = o.zip(), to = I.forceOpen && p?.seal ? p.seal.at : I.pool, L = F.lean;
      // (round 2) the lean eases off while he walks (the joystick then steers against the ordinary camera, so the speakers
      // round the pool can be reached), and comes back once he has stood still a moment
      { const now = performance.now() / 1000, dtl = Math.min(.2, Math.max(0, now - leanClock)); leanClock = now;
        const v = dtl > 0 ? Math.hypot(z.x - leanWas.x, z.z - leanWas.z) / dtl : 0; leanWas.copy(z);
        if (v > L.walk) leanStill = 0; else leanStill += dtl;
        if (leanStill < L.still) { leanOn = false; return null; } }
      toW.set(z.x - to.x, 0, z.z - to.z); if (toW.lengthSq() < .01) toW.set(0, 0, 1); toW.normalize(); side.set(toW.z, 0, -toW.x); if (side.x * L.west > 0) side.negate();   // (the camera on the west side: it looks away from the great ship sailing west of the way)
      leanV.pos.copy(z).addScaledVector(toW, L.back).addScaledVector(side, L.side).setY(z.y + L.up);
      leanV.look.copy(z).lerp(tmp.set(to.x, z.y, to.z), L.toward).setY(z.y + L.lookUp);
      if (I.forceOpen && p?.seal) { const E = L.seal; leanV.pos.set(z.x, z.y + E.up, z.z + E.back); leanV.look.copy(z).lerp(tmp.set(to.x, z.y, to.z), E.toward).setY(z.y + E.lookUp); }   // (task PS1, AV4 S01)
      leanOn = true;
      return leanV;
    },
    /** test: bring him now */
    come: $.come,
    /** "Back to safe ground" */ safeSpot: () => $.safeSpot(), /** he leaves by a menu: true when his place has been written */ keepNow: () => $.keepNow(),   // (task SV1)
    start(from?: string | null) {
      // (task FW1, STARTS-1, STARTS-2) one rule for a morning he comes back to: nothing made or done in it yet, and Mira not set out: it begins again, and he is asked. Else he has been asked, and is not asked twice
      const kept = from === 'back' && asksHere() ? comingBack()?.morning ?? null : null; if (kept && kept.mira === 'rail' && !kept.leaves && !kept.done && !kept.things.length) from = null;   // (task FW1)
      phase = 'play'; t = 0; $.playT = 0; o.clearGoal();
      o.teleport(F.start.zip[0], F.start.zip[1], F.start.yaw);
      if (!from && F.start.lens) (window as unknown as { __vlFirstView?: (zoom: number, pitch: number) => void }).__vlFirstView?.(...F.start.lens);   // (task ST1)
      // (task HT1, AV4-F09: a cut of 150 degrees on control, then his line at once) the film's last picture becomes the player's view: the lens
      // goes round him from where the film left it. The film looks at his face and the walk looks past his back, so it is an arc, not a line
      let line = F.start.line; const asks = !from && asksHere();   // (task FW1)
      { const G = (play() as unknown as { glide?: LensGlide } | null)?.glide, P = play() as unknown as { crowdGoes?: (eye?: T.Vector3, ahead?: T.Vector3) => void } | null, S = FILM.shots[FILM.shots.length - 1], K = S.keys[S.keys.length - 1];
        if (G && !from && (window as unknown as { __vlFilm?: { handed?: boolean } }).__vlFilm?.handed && Array.isArray(K.p) && Array.isArray(K.l)) {
          { const y = F.start.yaw, d = F.start.lens?.[0] ?? 6, a = new T.Vector3(-Math.sin(y), 0, -Math.cos(y)); P?.crowdGoes?.(new T.Vector3(F.start.zip[0], 2, F.start.zip[1]).addScaledVector(a, -d), a); }   // (task ST1)   // (the game's own camera stands already: the view that is coming)
          G.start(F.start.arrive, F.start.over, { pos: new T.Vector3(...(K.p as V3)), look: new T.Vector3(...(K.l as V3)), fov: (K as { fov?: number }).fov ?? 56 }); G.after(0); line = F.start.arrive + F.start.settled; } }
      if (!asks) later(line, () => { if (phase === 'play') play()?.openLine(); });   // (task FW1) else it waits until somebody has asked him for something
      const p = play() as unknown as Record<string, unknown> | null;
      if (p) {
        const prevCaught = p.onPageCaught as ((h: string, w: string) => void) | null, prevOpen = p.onSealOpen as (() => void) | null;
        p.onPageCaught = (h: string, w: string) => { prevCaught?.(h, w); $.caught = true; $.thingsAt = (play()?.things.length ?? 0); };
        // (task PL4) crossing the gap leads on to the pool and the seal; the Gate comes when the seal opens
        // (task WO1) as it gives, his voice and his words come back (the place holds its breath until he first speaks)
        p.onSealOpen = () => { prevOpen?.(); if (phase === 'after') { $.sealOpenAt = t; $.openShot(); /* (task PS1) */ later($.A.back, $.regainSpeech); later(.4, $.wallBuild); /* (task RD1) */ } };
        { const say = p.say as (s: string) => void; p.say = (s: string) => { $.listen(s); say(s); }; }   // (task TS3)
        p.onSaid = () => { if (phase === 'after' && $.sealOpenAt >= 0 && !$.wallHolds) wordAt = t; /* (task ST4) */ if ($.aloudArmed && (phase === 'after' || phase === 'gate')) $.aloud($.ahead()); };
        // (round 2, ZC4) the first making: his delight, seen near
        p.onFirstMade = () => { express('firstMade', .35); /* (task ZT1: his take's own, or delight) */ later(3, () => express(null, 1)); faceV.cut = ++cut; };
        // the court's people see what he makes (one near looks and laughs, one sitting near stands and claps); the thing stays the play's
        town = buildTownLife({ scene: o.scene, camera: o.camera, zip: o.zip, more: () => (o.more?.() ?? []) as never });   // (task CT1)
        if (asks) ask = buildFirstAsk({ town, scene: o.scene, camera: o.camera, zip: o.zip, walkable: o.walkable, play: () => play() as never, line: () => dream()?.line ?? null, film: !!(window as unknown as { __vlFilm?: { handed?: boolean } }).__vlFilm?.handed, setLens, life: o.life });   // (task FW1)
        p.onMade = (_at: T.Vector3, thing: TownThing) => { ask?.made(thing.at, thing.body); /* (task FW1) */ if (phase === 'play') town?.made(thing); };   // (task CT1)
        p.onActed = (thing: TownThing, act: string) => { if (phase === 'play') town?.acted(thing, act); };   // (task CT1)
      }
      if (p && !from && !pastMorning()) $.openWelcome();   // (task MI1) run/morning.ts   // (task FW1: she came to him at the seal, on the starts that stand after the loss)
      if (from === 'warden') later(2, $.come);
      if (from === 'wall') { phase = 'after'; const q = play() as unknown as { putBack(s: Standing): void; inward: { openBeyond(): void }; onSealOpen: () => void }; q.putBack(whatStands({ at: 'seal' })); /* (task ST2) the way behind him stands as he left it, the shell gone and the dark, the door and the gap open: with the loss alone the dark still stood across the court */ later(.6, () => { o.teleport(.6, -44.6, 0); /* (where the duel leaves him: 2.5, -50.6 hid JB1-D11) */ q.inward.openBeyond(); q.onSealOpen(); }); }   // (task RD1) the shortcut to the seal's opening
      // (task WO1) the shortcut delivers the Gate as the run does: his words back, the place holding its breath for his answer
      if (from === 'gate') { phase = 'after'; $.regainSpeech(); void $.gateFace?.load(); const go = () => { if ((new URLSearchParams(location.search).has('gt2hold') && !(window as any).__gt2go) || $.gateFace?.state === 'loading') later(.2, go); else $.toGate(); }; later(1, go); }   // (task GT2: the start ?run=gate waits for the face; gt2hold is the probe's)
      $.keepFrom(from);   // (task SV1) ('back': Continue)
      if (from && kept) town?.wants('dragon');   // (task FW1) what they asked for stays asked: open without the words
    },
    tick(dt: number) {
      t += dt; if (phase === 'scene') play()?.settleTick(dt);
      for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= t) { const f = timers[i].fn; timers.splice(i, 1); f(); }
      W?.mouth((window as any).__vlVoice?.mouth('Warden') ?? null);
      $.tickAftermath(dt); W?.tick(dt); tickNear(dt);   // (task AF1)
      if (phase === 'play') {
        $.playT += dt;
        { const X = (window as unknown as { __ct1?: { hush?: boolean }; __vlMira?: { hush?: boolean } }), P = play() as unknown as { page?: { state: string } } | null; town?.tick(dt, $.playT, { hush: !!X.__ct1?.hush || !!X.__vlMira?.hush, ask: P?.page?.state !== 'loose', wait: !!ask?.holds /* (task FW1) */ }); ask?.tick(dt, $.playT); /* (task FW1) */ }   // (task CT1)
        if (W && $.playT > F.far.after && !W.root.visible) { $.placeFar(); W.root.visible = true; }
        $.welcome?.tick(dt); $.tickMorning(dt);   // (task MI1) the clock says when he comes (run/morning-clock.ts); the town's facts are this frame's (task CT1)
      }
      if (phase !== 'play' && ask) { ask.end(); ask = null; }   // (task FW1)
      if (phase !== 'play' && town?.hurting) { if ((play() as unknown as { trap?: { state: string } } | null)?.trap?.state === 'open') town.opened(); town.tick(dt, $.playT); }   // (task CT1)
      if (phase === 'scene') {
        const s0 = $.sceneT; $.sceneT += dt; $.welcome?.tick(dt);   // (task MI1: her line, white)
        // (task MR1) a step that cuts (or waits) after a line: the scene's clock stands until the line has been said; it is taken down `clear` s before
        { const n = $.STEPS[$.stepI]; if ($.lineUp && n && (n.shot !== undefined || n.wait) && $.sceneT >= n.at - F.clear) { if (t < $.lineEnd) $.sceneT = n.at - F.clear; else { $.lineUp = false; o.quietAll(); } } }
        $.tickMira(dt);
        if ($.stepK >= 0 && o.mira) { $.stepK = Math.min(1, $.stepK + dt / S.between.secs); o.mira.position.lerpVectors($.stepFrom, $.stepTo, $.stepK * $.stepK * (3 - 2 * $.stepK)); if ($.stepK > .82) o.mira.userData.stepping = false; if ($.stepK >= 1) $.stepK = -1; }   // (task MF2)
        while ($.stepI < $.STEPS.length && $.STEPS[$.stepI].at <= $.sceneT) {
          const s = $.STEPS[$.stepI++]; $.doStep(s.id);
          if (s.shot !== undefined && s.shot !== $.shotId) { $.shotId = s.shot; $.shotT = 0; $.upShot($.shotId); if (s.shot) { cut++; $.placeShot(s.shot); $.shotV.cut = cut; $.drift.copy($.shotV.look).sub($.shotV.pos).multiplyScalar(.0035); { const push = (F.shots as Record<string, { push?: number }>)[s.shot]?.push; if (push) $.drift.normalize().multiplyScalar(push); } /* (task MR1) */ } }
          if (s.line) { const said = o.bark(s.line[0], s.line[1], s.sec, s.line[0] === 'warden' ? 'warden' : undefined); $.lineUp = true; $.lineEnd = t + Math.max(s.sec ?? 2.4, said) + .1; }   // (task MR1)
          if (s.line?.[0] === 'warden') W?.speak(s.sec ?? 2.4);   // (WD1) the mask's chin moves while he speaks
        }
        void s0;
        // a shot breathes: a slow push in; a shot on Zip or Mira follows them
        if ($.shotId) { $.shotT += dt; $.shotV.pos.addScaledVector($.drift, dt); if ($.shotId === 'goes' || $.shotId === 'mira') { const k = Math.min(1, dt * 1.5); const look = tmp2.copy($.shotV.look); $.placeShot($.shotId); $.shotV.look.lerpVectors(look, $.shotV.look, k); } }
        // Zip's joke: a pat-down, a look round his feet one way and the other, then at his empty hands
        if ($.jokeT >= 0) { $.jokeT += dt; const u = Math.min(1, $.jokeT / 2.6), base = $.faceWarden(), z = o.zip(), turn = Math.sin(u * Math.PI * 2) * .85 * (u < 1 ? 1 : 0);
          o.teleport(z.x, z.z, base + turn); const yaw = base + turn; $.lookV.set(z.x - Math.sin(yaw) * .7, z.y + (u < .2 ? .55 : .05), z.z - Math.cos(yaw) * .7); o.zipLook?.(u > .85 ? $.lookV.set(z.x - Math.sin(base) * .35, z.y + .5, z.z - Math.cos(base) * .35) : $.lookV); }
        // Mira walks out to him; at the rim she looks back once; then she is gone in his light
        if ($.walkK === 0 && o.mira && $.sceneT >= $.walkAt) o.mira.userData.stepping = true;   // (task MF2, R15)
        if ($.walkK >= 0 && o.mira && $.sceneT >= $.walkAt) { /* (task MF2, R2: 3.4 s whatever the way; now an even pace, so her feet keep to the ground) */ const W2 = S.walk, D = $.miraFrom.distanceTo($.miraTo), a = Math.min(W2.ease, D / W2.pace), secs = D / W2.pace + a; $.walkK = secs > 1e-3 ? Math.min(1, $.walkK + dt / secs) : 1; const u = $.walkK * secs, go = u < a ? u * u / (2 * a) : u > secs - a ? D / W2.pace - (secs - u) ** 2 / (2 * a) : u - a / 2, e = D > 1e-3 ? Math.min(1, go * W2.pace / D) : 1; o.mira.position.lerpVectors($.miraFrom, $.miraTo, e);
          o.mira.rotation.y = Math.atan2(-(wAt.x - o.mira.position.x), -(wAt.z - o.mira.position.z));
          if ($.walkK >= 1 && o.mira.userData.stepping) { o.mira.userData.stepping = false; if ($.shotId === 'walk') o.mira.userData.offering = true; /* (task MF2, R15: her hand stays out to him until the cut to `loss`; it was down again before the light) */ } }
        // (task MR1, W07: a white burst hid her) his light comes up behind her, she stands against it
        // (task SM1, MR1-D2) and stays a figure against it to the last frame of the picture: nothing is drawn over her any more. She is not seen to
        // go: the cut to his face takes her, and the court is without her after it
        if ($.goneT >= 0 && o.mira) { $.goneT += dt; const sm = (a: number, b: number) => T.MathUtils.smoothstep($.goneT, a, b), at = tmp.copy(o.mira.position).setY(o.mira.position.y + 1.05), away = tmp2.copy(at).sub(o.camera.position).normalize(), cutAway = $.shotId !== 'walk';
          if (cutAway && o.mira.visible) { o.mira.visible = false; o.mira.userData.stepping = false; }
          $.glowBack.visible = !cutAway; $.glowBack.position.copy(at).addScaledVector(away, .6); $.glowBack.quaternion.copy(o.camera.quaternion); ($.glowBack.material as T.MeshBasicMaterial).opacity = sm(0, 1.7) * .9; const w = 1.5 + 3.1 * sm(0, 2.3); $.glowBack.scale.set(w, w * 1.18, 1);
          if ($.goneT > 4) { $.glowBack.visible = false; $.goneT = -1; } }
        if ($.sceneT > $.STEPS[$.STEPS.length - 1].at + .1 && phase === 'scene') phase = 'after';
      }
      // the followers' few steps toward him
      if (state.follow > 0 && state.follow < 1) state.follow = Math.min(1, state.follow + dt * F.follow.speed / F.follow.walk);
      // the dome, the drain, the quiet, the glyphs
      $.domeK += ($.domeTo - $.domeK) * Math.min(1, dt / ($.domeTo > $.domeK ? $.D.rise : $.D.fall) * 2.2); if ($.dome.visible) { $.domeMat.uniforms.uC.value.copy($.dome.position); $.domeMat.uniforms.uK.value = $.domeK; $.domeMat.uniforms.uT.value = t; if ($.domeTo === 0 && $.domeK < .01) $.dome.visible = false; }
      state.drain = drainTo > state.drain ? Math.min(drainTo, state.drain + dt / 4.2) : Math.max(drainTo, state.drain - dt / 3);
      if (phase === 'after' && $.sceneT < 0 && !$.breath && !$.released) quietTo = Math.max(F.after.later, quietTo - dt * (F.after.quiet - F.after.later) / F.after.secs);
      state.quiet = quietTo > state.quiet ? Math.min(quietTo, state.quiet + dt * quietRate) : Math.max(quietTo, state.quiet - dt * quietRate);
      $.tickLifts(dt);
      if (veilK !== veilTo) { veilK = veilTo > veilK ? Math.min(veilTo, veilK + dt * veilRate) : Math.max(veilTo, veilK - dt * veilRate); veil.style.opacity = (veilK * veilK * (3 - 2 * veilK)).toFixed(3); }
      for (const l of $.labLines) if (l.k < 1) { l.k = Math.min(1, l.k + dt / (l.secs ?? 1.2 /* (task GT1) */)); l.el.style.opacity = l.k.toFixed(3); }
      $.wallTick(dt);   // (task RD1)
      if (phase === 'after' && !$.wallHolds /* (task RD1) */ && $.sealOpenAt >= 0 && veilTo === 0 && t >= $.aloudUntil /* WO1: never across his first word aloud */) { const z = o.zip(); if (z.z < F.end.onto || wordAt >= 0 && t >= Math.max(wordAt, $.aloudUntil) + $.A.linger) { wordAt = -1; /* (task ST4) his feet or his word bring the Gate, never a clock (Desmic, 23 Dec: "We cannot proceed without the player's input.") */ $.sealOpenAt = -1; $.toGate(); } }
      $.tickEarly(); ask?.keepClear(); /* (task FW1) */   // (task TS3)
      $.tickBack(dt);   // (task SV1)
      $.tickStroll(dt); if ($.crossT >= 0) $.crossT += dt; if ($.endT >= 0) $.endT += dt; if ($.answerT >= 0) $.answerT += dt;   // (task GT1)
      if (phase === 'after') void $.gateFace?.load(); else if (phase === 'gate' || phase === 'end') $.gateFace?.tick(dt);   // (task GT2)
      if (phase === 'gate') { $.gateT += dt; if (!$.asked && $.gateT > $.GW.ask) $.ask(); }   // (task GT1)
      (window as unknown as { __vlRun?: unknown }).__vlRun = dbg;
    },
  };
  const dbg = { get phase() { return phase; }, /** (RD1) */ get wall() { return { holds: $.wallHolds, riding: $.wallRiding, log: $.wallLog }; }, /** (task RD1, RD1-R9) a quiet picture is on that gives way to the player's key at once */ get quiet() { return near.on && near.drift || $.wallQuiet || $.openAt >= 0 && voiceAt >= 0 || phase === 'play' && !!ask?.lens /* (task FW1) his line opens in the picture of his look */; /* (task ST4) the wide picture of the open court gives way to his key too */ }, yieldQuiet() { $.openAt = -1; /* (task ST4) */ if (near.on && near.drift) { near.on = false; near.drift = false; near.pending = false; faceV.rate = 3; faceUntil = 0; setLens(null); clearOf(null); } $.wallYield(); }, get labDone() { return $.labDone; }, /** (GT1) */ get gateShot() { return { shot: $.gateId, cross: +$.crossT.toFixed(2), t: +$.gateT.toFixed(2), answer: +$.answerT.toFixed(2), reply: +$.replyAt.toFixed(2), end: +$.endT.toFixed(2) }; }, get veil() { return +veilK.toFixed(2); }, get t() { return +$.sceneT.toFixed(2); }, get step() { return $.STEPS[$.stepI - 1]?.id ?? null; }, get caught() { return $.caught; }, get clock() { return $.clockSays; } /* (task MI1) */, get playT() { return +$.playT.toFixed(1); }, come: $.come, gate: () => { phase = 'after'; $.toGate(); }, shots: F.shots, place: (id: string) => { cut++; $.placeShot(id); $.shotV.cut = cut; }, get state() { return { ...state, keep: state.keep.length, gaze: !!state.gaze } }, /** (CS2) the look round being taken ahead of the near shot */ get look() { return Object.values(jobs).map(j => ({ mode: j.mode, done: j.done, ms: +j.ms.toFixed(1), worst: +j.worst.toFixed(1), slices: j.slices, hits: [...j.hits.values()].join(' '), solids: j.solids, tris: j.tris.length / 9, balls: j.balls.length })); }, /** (CS2) the near shot's choice */ get face() { return near.info ? { on: near.on, ...near.info } : null; } };
  (window as unknown as { __vlRun?: unknown }).__vlRun = dbg;
  void P;
  return api;
}
export type FirstRun = ReturnType<typeof buildFirstRun>;
