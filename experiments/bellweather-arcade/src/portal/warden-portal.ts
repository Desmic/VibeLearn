import * as T from 'three';
import { buildPortal } from '../kit/portal';
import { quality } from '../quality';
import { buildWardenHall } from './hall';
import { WARDEN_RING, WARDEN_RING_LOOK, WARDEN_EXIT, WARDEN_HALL } from '../worlds/first-words-portal';
import type { Townsperson } from '../townsfolk-rig';

// (task W1) The attack restaged around the Warden's ring, behind ?portal=1 (story.ts calls in at a few marked places).
// The same beat, choices and lines as before; in place of Mira lifted into the sky: once she has traded herself and the
// town's voices go home, the shot holds on the people the shield saved; his ring of the Blank opens beside her, his hall
// visible and moving inside it; he comes to the threshold, she walks to him (Reach for Mira on offer as she goes), he
// takes her through, she looks back, the ring closes and leaves a seam of frayed lattice in the air that stays for the
// rest of the stop. Then the film goes on where it was (his "Thinking, I allow…", the bolt, the Eye leaving).

const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const AFTER = ['spark', 'skiff', 'puzzle'];   // the court's beats after the attack: the seam stays there

export interface ExitShot { id: number; base: T.Vector3; offs: [number, number, number][]; look: T.Vector3; rate: number; minD: number }

export function buildWardenPortal(scene: T.Scene, o: { camera: T.PerspectiveCamera; ground: number }) {
  const tier = quality().tier, E = WARDEN_EXIT;
  const hall = buildWardenHall();
  const portal = buildPortal({ radius: WARDEN_RING.radius, look: WARDEN_RING_LOOK, far: { scene: hall.scene, at: hall.anchor }, camera: o.camera,
    size: WARDEN_RING.size[tier] ?? 512, still: WARDEN_RING.still[tier] ?? false });
  // the ring's place: on the near side of the rail, its open side to the court
  const n = new T.Vector3(WARDEN_RING.face[0], 0, WARDEN_RING.face[1]).normalize(), side = new T.Vector3(n.z, 0, -n.x);
  const ground = new T.Vector3(WARDEN_RING.at[0], o.ground, WARDEN_RING.at[1]), centre = ground.clone().setY(o.ground + WARDEN_RING.up);
  portal.root.position.copy(centre); portal.root.rotation.y = Math.atan2(n.x, n.z); portal.root.visible = false; scene.add(portal.root); portal.root.updateMatrixWorld(true);
  // far-place points: the threshold (the anchor's foot) and the way into the hall (-Z)
  const farFoot = new T.Vector3(0, 0, WARDEN_HALL.anchorZ);
  const W = hall.warden;
  W.root.position.copy(farFoot).add(new T.Vector3(.2, 0, -4.6)); W.root.rotation.y = 0;   // (faces +Z: toward the ring)

  let s = -1, mira: T.Object3D | null = null, person: Townsperson | null = null, through = false, resumed = false, closedAt = -1, insideAt = -1;
  let zipReached = false;
  const home = { parent: null as T.Object3D | null, pos: new T.Vector3(), quat: new T.Quaternion(), scale: new T.Vector3(1, 1, 1), visible: true };
  const lookV = new T.Vector3(), from = new T.Vector3(), front = new T.Vector3(), farPos = new T.Vector3(), farLook = new T.Vector3(), folkAt = new T.Vector3(), miraWas = new T.Vector3();
  let walkLen = 0, walkK = 0, leg2 = false, origLook: Townsperson['lookAt'] | null = null, hold: number | null = null;
  const tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const yawTo = (a: T.Vector3, b: T.Vector3) => Math.atan2(-(b.x - a.x), -(b.z - a.z));   // (people face -Z)

  /** carry Mira through the ring: from the court into the hall (her place and facing, carried by the ring's matrix) */
  const carry = () => {
    if (!mira || through) return; through = true;
    mira.updateMatrixWorld(true);
    const Mw = portal.toFarMatrix(new T.Matrix4()).multiply(mira.matrixWorld);
    hall.scene.add(mira); Mw.decompose(mira.position, mira.quaternion, mira.scale);
    // her eyes follow what the town stares at (the ship): in the hall she looks where the story says
    if (person && !origLook) { origLook = person.lookAt; const p = person; p.lookAt = () => origLook!.call(p, farLook); }
  };
  const restore = () => {
    if (person && origLook) { person.lookAt = origLook; origLook = null; }
    if (mira && home.parent && mira.parent !== home.parent) { home.parent.add(mira); }
    if (mira) { mira.userData.answering = false; mira.position.copy(home.pos); mira.quaternion.copy(home.quat); mira.scale.copy(home.scale); }
    through = false;
  };

  const api = {
    portal, hall,
    /** the restaged moment is playing (from her "go" until the film goes on) */
    get active() { return s >= 0 && !resumed; },
    /** it has played and handed the film back */
    get done() { return resumed; },
    /** Mira is on the far side */
    get through() { return through; },
    /** how far the Eye has drawn back up while the ring is open (m) */
    get lift() { return s >= 0 && !resumed ? E.lift * ss(0, 1, portal.k) : 0; },
    /** the Warden is in his hall (not in the Eye): the Eye's face goes dark while the ring is open */
    get away() { return s >= 0 && portal.k > .05; },
    /** Mira's "go": she has traded herself; the town's voices are going home (the folk heads, for the first shot) */
    start(m: T.Object3D | null, folk: T.Vector3[]) {
      if (s >= 0) return;
      zipReached = false; s = 0; resumed = false; closedAt = -1; insideAt = -1; mira = m; person = (m?.userData.person as Townsperson | undefined) ?? null;
      if (m) { home.parent = m.parent; home.pos.copy(m.position); home.quat.copy(m.quaternion); home.scale.copy(m.scale); home.visible = m.visible; miraWas.copy(m.position); }
      // the people the shield saved: the court's heads, their voices going home
      folkAt.set(0, 0, 0); for (const f of folk) folkAt.add(f); if (folk.length) folkAt.divideScalar(folk.length); else folkAt.set(1, 1.4, -6);
      portal.scar(false); portal.set(0); portal.root.visible = true;
      W.root.visible = true; W.root.position.copy(farFoot).add(tmp.set(.2, 0, -4.6)); W.root.rotation.y = 0; W.reach(0);
      front.copy(ground).addScaledVector(n, .55); from.copy(miraWas).setY(o.ground);
      walkLen = from.distanceTo(front) + front.distanceTo(ground) + .35; walkK = 0; leg2 = false;
    },
    /** the film's clock while it plays: 'hold' (the film waits), 'resume' once (go on from E.resume), else null */
    film(dt: number): 'hold' | 'resume' | null {
      if (s < 0 || resumed) return null;
      s += dt;
      // the ring: a line, then the ring; held; shut once she has looked back
      const opening = ss(E.open.at, E.open.at + E.open.secs, s);
      const closeAt = insideAt >= 0 ? insideAt + E.look * .55 : 1e9, closing = ss(closeAt, closeAt + E.close, s);
      portal.set(hold ?? opening * (1 - closing));
      if (closing >= 1 && closedAt < 0) { closedAt = s; portal.scar(true); if (mira) mira.visible = false; W.root.visible = false; }
      // the Warden comes to the threshold inside and holds out a hand
      const wk = ss(E.warden.at, E.warden.at + E.warden.secs, s);
      if (!through) { W.root.position.copy(farFoot).add(tmp.set(.2 + .3 * wk, 0, -4.6 + 3.6 * wk)); W.root.rotation.y = 0; W.reach(ss(E.warden.at + E.warden.secs - .3, E.warden.at + E.warden.secs + E.warden.reach, s)); }
      // Mira: turns from Zip to the ring, walks to it and through (the court's side), then into the hall with him
      if (mira && s >= E.turn && !through) {
        // to the ring's front; there she waits for his hand; then through
        const a = from.distanceTo(front), handOut = s >= E.warden.at + E.warden.secs + E.warden.reach * .5;
        if (walkK >= a && handOut) leg2 = true;
        walkK = Math.min(leg2 ? walkLen : a, walkK + dt * E.walk);
        if (walkK < a || !leg2) { tmp.lerpVectors(from, front, Math.min(1, walkK / a)); mira.position.set(tmp.x, home.pos.y, tmp.z); mira.rotation.set(0, walkK < a && a > .05 ? yawTo(from, front) : yawTo(front, ground), 0); person?.setBase(walkK < a ? 'Stroll' : 'Idle'); }
        else { const u = Math.min(1, (walkK - a) / (walkLen - a)); tmp.lerpVectors(front, tmp2.copy(ground).addScaledVector(n, -.35), u); mira.position.set(tmp.x, home.pos.y, tmp.z); mira.rotation.set(0, yawTo(front, tmp2.copy(ground).addScaledVector(n, -1)), 0);
          // she takes his hand at the threshold: across it, she is in his hall
          if (portal.toFar(tmp2.copy(mira.position)).z < WARDEN_HALL.anchorZ - .02) carry();
          person?.setBase('Stroll'); }
      }
      if (mira && through) {
        // inside: on with him, then she stops and looks back through the ring
        const fy = portal.toFar(tmp2.copy(ground)).y;
        if (insideAt < 0) {
          farPos.copy(mira.position); farPos.z -= dt * E.insideSpeed; farPos.x += (-.35 - farPos.x) * Math.min(1, dt * 1.5); farPos.y = fy;
          mira.position.copy(farPos); mira.rotation.set(0, 0, 0); person?.setBase('Stroll');
          W.root.position.set(farPos.x + .85, 0, farPos.z - .25); W.root.rotation.y = Math.PI; W.reach(Math.max(0, W.reaching - dt * 1.2));
          if (WARDEN_HALL.anchorZ - farPos.z >= E.inside) insideAt = s;
        } else {
          const lk = ss(insideAt, insideAt + .8, s); mira.rotation.set(0, Math.PI * lk, 0); person?.setBase('Idle');
          // Only return a hand the player offered. Hold it until the ring closes.
          mira.userData.answering = zipReached && lk > .65;
          W.root.rotation.y = Math.PI * (1 - .35 * lk);
        }
        // where her eyes go: back through the ring, toward Zip
        farLook.copy(farFoot).setY(WARDEN_RING.up);
      }
      if (closedAt >= 0 && s >= closedAt + E.seam) { resumed = true; return 'resume'; }
      return 'hold';
    },
    /** "Reach for Mira" is on offer while she walks to the ring, until just before she is there */
    reach() { if (api.reachable()) zipReached = true; },
    reachable() { return s >= E.open.at && !through && !resumed && walkLen - walkK > .7; },
    /** the shot while it plays (and the seam held until the film's next shot): null for the film's own */
    shot(c: number): ExitShot | null {
      if (s < 0) return null;
      if (resumed && c >= 7.0) return null;
      const S = E.shots;
      const ring = (id: number, offs: [number, number, number][], look: T.Vector3, rate: number): ExitShot =>
        ({ id, base: centre, offs: offs.map(([a, h, b]) => [side.x * a + n.x * b, o.ground + h, side.z * a + n.z * b] as [number, number, number]), look, rate, minD: 2.6 });
      if (s < E.saved) {
        // the people the shield saved, their voices going home: from behind Mira, over the court's heads
        const toF = tmp.copy(folkAt).sub(miraWas).setY(0).normalize(), sd = tmp2.set(toF.z, 0, -toF.x);
        const offs = S.saved.offs.map(([a, h, b]) => [sd.x * a + toF.x * b, o.ground + h, sd.z * a + toF.z * b] as [number, number, number]);
        return { id: S.saved.id, base: miraWas, offs, look: lookV.copy(folkAt).setY(o.ground + 1.2).lerp(miraWas, .15), rate: S.saved.rate, minD: 1.5 };
      }
      if (!through && !leg2) return ring(S.ring.id, S.ring.offs, tmp.copy(centre).lerp(mira?.position ?? centre, .3).setY(o.ground + 1.45), S.ring.rate);
      return ring(S.through.id, S.through.offs, tmp.copy(centre).setY(o.ground + 1.5), S.through.rate);
    },
    /** the attack has ended (played, skipped or called off): Mira back where the story keeps her, the ring shut, the seam left */
    end() {
      if (s >= 0) restore();
      s = -1; resumed = false; portal.set(0); portal.scar(true); W.root.visible = false;
    },
    /** every frame: the ring's clock; outside the attack the seam shows in the court's beats after it */
    idle(dt: number, beat: string) {
      hall.tick(dt); portal.tick(dt);
      if (beat === 'attack') return;
      if (hold !== null) { portal.root.visible = true; portal.set(hold); return; }
      const after = AFTER.includes(beat);
      portal.root.visible = after; if (after && !portal.scarred) portal.scar(true);
    },
    /** (tests) hold the ring open at k (null: let go), wherever the story is */
    hold(k: number | null) { hold = k; if (k !== null) { portal.root.visible = true; portal.set(k); } else portal.set(0); },
    centre, normal: n,
  };
  // (tests: tools/portaltest.mjs) the ring's state, a hold, its cost and the probe of its inside against the far place drawn straight
  (window as unknown as { __vlPortal?: unknown }).__vlPortal = {
    get state() { return { s: +s.toFixed(2), k: +portal.k.toFixed(3), through, done: resumed, scarred: portal.scarred, shown: portal.root.visible, away: api.away }; },
    hold: (k: number | null) => api.hold(k), get stats() { return { ...portal.stats, tier, still: WARDEN_RING.still[tier] ?? false }; },
    centre: centre.toArray(), normal: n.toArray(), radius: WARDEN_RING.radius,
    get hall() { return { triangles: hall.triangles, jars: hall.jars }; }, ready: () => hall.ready.then(() => true),
    /** the kit piece itself (tests look at its target and far camera) */
    portal,
    probe: (r: T.WebGLRenderer, w: number, h: number, tol?: number, keep?: (a: Uint8Array, b: Uint8Array) => void) => portal.probe(r, o.camera, w, h, tol, 4, keep),
  };
  return api;
}
export type WardenPortal = ReturnType<typeof buildWardenPortal>;
