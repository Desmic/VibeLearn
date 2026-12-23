// The way on to the wall of water (task RD1). The seal has given and his words are back. What he says then goes out over the edge by itself and
// waits there, the wall behind it; he walks to it, and it takes him (src/city/wall-ride.ts, LW1's). Nobody tells him to. The run asks this
// file three things: is the Gate to wait (`wallHolds`), is he on it (`wallRiding`), and what the lens sees (`wallShot`).
import * as T from 'three';
import type { LakeWall } from '../kit/lake-wall';
import { buildWallRide, type RideThing, type RideZip, type WallRide } from '../city/wall-ride';
import { useClipFiles } from '../people/clip-library';
import { quality } from '../quality';
import { sfx } from '../sfx';
import { wallMusic } from '../worlds/first-words-score';
import { WALL_WAY as W } from '../worlds/first-words-wall-way';
import type { RunCtx, Shot } from './run-ctx';

/** a made thing let go of by the play (city/play-rides.ts): nothing there writes its place, turn or size until it is given back */
export interface TakenThing extends RideThing { id: number; stir(dt: number, speed: number): void; giveBack(at?: T.Vector3): void }
interface PlayHere { newestThing?(): { id: number; age: number } | null; takeThing?(id: number): TakenThing | null; endRide?(then: () => void): boolean; readonly riding?: boolean }
type State = 'off' | 'armed' | 'waits' | 'comes' | 'rides' | 'down' | 'over';

export interface RunWall {
  /** the seal gives: the ride's things are made ready behind the wide shot */
  readonly wallBuild: () => void;
  readonly wallTick: (dt: number) => void;
  readonly wallShot: () => Shot | null;
  readonly wallHolds: boolean;
  readonly wallRiding: boolean;
  /** end it now, wherever he is (the menu's way back to safe ground): the thing, the lens and he are given back */
  readonly wallLeave: () => void;
  readonly wallLog: { t: number; what: string }[];
}

export function buildWall($: RunCtx): RunWall {
  const o = $.o, log: { t: number; what: string }[] = [], note = (what: string) => { log.push({ t: +$.t.toFixed(1), what }); };
  const G = window as unknown as { __vlLakeWall?: LakeWall; __vlDebug?: { zipRig?: { root: T.Object3D; lookAt(w: T.Vector3 | null): void; feel(n: string | null): void } }; __vlZipV3?: { act?(n: string | null, a?: object): void } | null };
  let state: State = 'off', ride: WallRide | null = null, thing: TakenThing | null = null, since = 0, k = 0, legs = false, cut = false;
  const was = new T.Vector3(), from = new T.Vector3(), spot = new T.Vector3(), at = new T.Vector3(), edge = new T.Vector3(...W.edge), out = new T.Vector3(), v = new T.Vector3(), prev = new T.Vector3(), shotAt = new T.Vector3();
  const shot: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0 };
  const play = () => $.play() as unknown as PlayHere | null, go = (s: State) => { state = s; since = $.t; note(s); };

  /** his own feet stop where he is (the Gate's stroll, told to go nowhere) */
  const stopLegs = () => { legs = false; const z = o.zip(); $.strollTo(z.x, z.z, 1, true); };

  function wallBuild() {
    if (ride || state !== 'off') return; const wall = G.__vlLakeWall, rig = G.__vlDebug?.zipRig, p = play();
    if (!wall || !rig || !o.input || !p?.takeThing || !(o.camera as T.PerspectiveCamera).isPerspectiveCamera) { note('no ride here'); return; }
    out.set(wall.opts.toward[0], 0, wall.opts.toward[1]).normalize(); spot.copy(edge).addScaledVector(out, W.waits.out); spot.y += W.waits.up;
    const zip: RideZip = { root: rig.root, lookAt: w => rig.lookAt(w), feel: n => rig.feel(n), act: (n, a) => G.__vlZipV3?.act?.(n, a) };
    ride = buildWallRide({ scene: o.scene, camera: o.camera as T.PerspectiveCamera, wall, zip, input: o.input, reduced: o.reduced ?? (() => false), low: quality().tier === 'low',
      ashore: { at: new T.Vector3(...W.ashore.at), yaw: W.ashore.yaw, aside: W.ashore.aside }, on: note, onDown: landed });
    void useClipFiles('acting', 'zipRide'); o.warm?.([ride.group.name]); go('armed');
  }

  /** it goes out over the edge, and waits */
  function sendOut(id: number) {
    const q = play()!.takeThing!(id); if (!q) return false; if (thing) thing.giveBack(was); thing = q; was.copy(q.obj.position); from.copy(q.obj.position); prev.copy(from); k = 0;
    sfx.whoosh(); o.zipLook?.(spot); $.express('wonder', .5); shot.cut = ++$.cut; shotAt.copy(o.zip()); cut = false; go('waits'); return true;
  }
  /** its place while it is not his: from where it was made, over in a bow, then up and down on the air */
  function hang(dt: number) {
    const q = thing!, p = q.obj.position; k = Math.min(1, k + dt / W.waits.secs); const e = k * k * (3 - 2 * k), S = $.t * 1.5;
    p.lerpVectors(from, spot, e); p.y += Math.sin(e * Math.PI) * W.waits.arc + Math.sin(S) * W.waits.bob * e; const big = W.waits.most / Math.max(.3, q.radius * q.obj.scale.x); if (big < 1) q.obj.scale.multiplyScalar(1 - (1 - big) * Math.min(1, dt * 2));
    q.stir(dt, prev.distanceTo(p) / Math.max(dt, 1e-4)); prev.copy(p);
  }

  function comeFor() {
    const p = play(); if (p?.endRide?.(() => { if (state === 'waits') comeFor(); })) return;   // (LW1-R4) his own ride sets him down first
    if ($.near.on) { $.near.on = false; $.near.drift = false; $.near.pending = false; $.faceUntil = 0; $.clearOf(null); } $.setLens(null);
    const d = $.dream(); if (d?.line.isOpen) d.line.close(false); $.sayCanvas(false); (document.activeElement as HTMLElement | null)?.blur?.();
    if (legs) stopLegs(); from.copy(thing!.obj.position); at.copy(o.zip()); go('comes');
  }
  function begin() {
    const z = o.zip(); if (!ride || !thing || !ride.begin(thing, z.clone(), W.yaw)) { drop(); return; }
    // (one who said nothing first: the place lets go of its breath for the ride, and holds it again for his answer to the Gate)
    if ($.breath) { $.quietTo = 0; $.quietRate = .5; o.music?.hold?.(1, 2); } o.quietAll(); go('rides');
  }
  /** the ride has set him down (it has put the thing at his side) */
  function landed() {
    wallMusic(0); thing?.giveBack(); thing = null; $.sayCanvas(true); o.zipLook?.(null); if ($.breath) { $.quietTo = $.A.hush; $.quietRate = 1 / $.A.hushIn; o.music?.hold?.(.15, $.A.hushIn); }
    go('down'); $.later(W.after, () => { if (state !== 'down') return; go('over'); if ($.phase === 'after') { $.sealOpenAt = -1; $.toGate(); } });
  }
  /** there is nothing to ride, or it is broken off: the Gate comes by its own rule */
  function drop() { if (legs) stopLegs(); thing?.giveBack(was); thing = null; $.sayCanvas(true); o.zipLook?.(null); go('over'); }

  function wallTick(dt: number) {
    if (state === 'off' || state === 'over' || state === 'down') return; const p = play(), z = o.zip();
    if (state === 'rides') { if (!ride!.active) return; wallMusic(ride!.height); thing?.stir(dt, 4); ride!.tick(dt); return; }
    if ($.phase !== 'after') { drop(); return; }
    if (state === 'armed') {
      if ($.voiceAt < 0 || $.t < $.aloudUntil || p?.riding) return; const n = p?.newestThing?.() ?? null, held = $.t - $.voiceAt;
      if (n && n.age < held && n.age > W.settled && !$.near.on) { sendOut(n.id); return; }
      if (held > W.silent && !(n && n.age <= W.settled)) { if (!n || !sendOut(n.id)) { note('he has made nothing'); drop(); } }
      return;
    }
    if (state === 'waits') {
      const n = p?.newestThing?.() ?? null; if (n && n.age > W.settled && n.age < $.t - since && !p?.riding) { sendOut(n.id); return; }   // (he has said something else: that goes)
      hang(dt); if (k < 1) return; const d = Math.hypot(z.x - spot.x, z.z - spot.z);
      if (d < W.near || z.z < W.past) { comeFor(); return; }
      if (!legs && $.t - since > W.patience && !p?.riding) { legs = true; $.strollTo(edge.x - .35, edge.z, W.pace, false); note('his own feet'); }
      return;
    }
    // it comes in under him, and he is over the edge's stone
    const q = thing!, u = Math.min(1, ($.t - since) / W.comes), e = u * u * (3 - 2 * u); z.x = at.x + (edge.x - at.x) * e; z.z = at.z + (edge.z - at.z) * e;
    q.obj.position.lerpVectors(from, v.copy(z).setY(z.y - .1), e); q.obj.position.y += Math.sin(e * Math.PI) * .5; q.stir(dt, 4); if (u >= 1) begin();
  }

  function wallShot(): Shot | null {
    if (ride?.active) return ride.shot as Shot; if (state !== 'waits' && state !== 'comes') return null;
    const S = W.shot, z = o.zip(), u = $.t - since; if (state === 'waits' && !cut && (u > S.secs || (Math.hypot(z.x - shotAt.x, z.z - shotAt.z) > S.leave && !legs))) cut = true; if (cut) return null;
    v.copy(spot).sub(z).setY(0).normalize(); shot.pos.copy(z).addScaledVector(v, -S.back + S.drift * Math.min(1, u / S.secs)).setY(z.y + S.up); shot.pos.x -= v.z * S.side; shot.pos.z += v.x * S.side;
    shot.look.copy(z).lerp(spot, S.toward).setY(z.y + S.lookUp); return shot;
  }

  function wallLeave() {
    if (state === 'rides') { ride!.leave(); wallMusic(0); thing?.giveBack(was); thing = null; const z = o.zip(); z.set(W.ashore.at[0], W.ashore.at[1], W.ashore.at[2]); $.sayCanvas(true); go('over'); }
    else if (state === 'waits' || state === 'comes') drop();
  }
  return { wallBuild, wallTick, wallShot, wallLeave, wallLog: log, get wallHolds() { return state !== 'off' && state !== 'over'; }, get wallRiding() { return state === 'rides' || state === 'comes'; } };
}
