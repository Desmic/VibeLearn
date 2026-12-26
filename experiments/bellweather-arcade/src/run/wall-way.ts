// The way on to the wall of water (task RD1). The seal has given and his words are back. What he says then goes out over the edge by itself and
// waits there, the wall behind it; he walks to it, and it takes him (src/city/wall-ride.ts, LW1's). Nobody tells him to. The run asks this
// file three things: is the Gate to wait (`wallHolds`), is he on it (`wallRiding`), and what the lens sees (`wallShot`).
// Only his word sends a thing out and only his own feet take him to it (supervisor, 24 Dec: JB1-D11, RD1-R1, RD1-R8). Nothing goes out, cuts
// or carries him while his say line is open.
import * as T from 'three';
import type { LakeWall } from '../kit/lake-wall';
import { buildWallRide, type RideThing, type RideZip, type WallRide } from '../city/wall-ride';
import { useClipFiles } from '../people/clip-library';
import { quality } from '../quality';
import { sfx } from '../sfx';
import { wallMusic } from '../worlds/first-words-score';
import { WALL_WAY as W } from '../worlds/first-words-wall-way';
import type { RunCtx, Shot } from './run-ctx';
import { addWalkRegion, dropWalkRegions } from '../facade'; import { BARE_ISLE } from '../worlds/first-words-bare-isle'; import { askBack, early, onStone } from '../city/bare-isle'; import { waitingMark } from './waiting-mark';   // (task ST4)
import { lensRoom, type LensRoom } from '../kit/clear-lens';   // (task ST4)

/** a made thing let go of by the play (city/play-rides.ts): nothing there writes its place, turn or size until it is given back */
export interface TakenThing extends RideThing { id: number; stir(dt: number, speed: number): void; giveBack(at?: T.Vector3): void; /** (task ST4) */ rest?(): void; /** (task ST4, W1226-ST4-12) once given back: the play's own ride on it, from where he is */ mount?(): void; /** (task ST4) he has said "ride" to it; it has been taken back; its own size now */ asked?: boolean; readonly gone?: boolean; readonly scale?: number }
interface PlayHere { newestThing?(): { id: number; age: number } | null; takeThing?(id: number): TakenThing | null; endRide?(then: () => void): boolean; readonly riding?: boolean; /** (task ST4) */ readonly rides?: { letGo?(): void; readonly offered?: string | null; readonly foot?: { readonly state: string; readonly standing?: unknown } } }
type State = 'off' | 'armed' | 'waits' | 'back' /* (task ST4, W1226-ST4-12) */ | 'comes' | 'rides' | 'down' | 'over';

export interface RunWall {
  /** the seal gives: the ride's things are made ready behind the wide shot */
  readonly wallBuild: () => void;
  readonly wallTick: (dt: number) => void;
  readonly wallShot: () => Shot | null;
  readonly wallHolds: boolean;
  readonly wallRiding: boolean;
  /** the picture of what has gone out is on: his key may have it at once (`wallYield`) */
  readonly wallQuiet: boolean;
  readonly wallYield: () => void;
  /** end it now, wherever he is (the menu's way back to safe ground): the thing, the lens and he are given back */
  readonly wallLeave: () => void;
  /** (task ST4) the city is his: whatever he says at the water's edge goes out over it again, as often as he likes */
  readonly wallAgain: () => void;
  readonly wallLog: { t: number; what: string }[];
}

export function buildWall($: RunCtx): RunWall {
  const o = $.o, log: { t: number; what: string }[] = [], note = (what: string) => { log.push({ t: +$.t.toFixed(1), what }); };
  const G = window as unknown as { __vlLakeWall?: LakeWall; __vlDebug?: { zipRig?: { root: T.Object3D; lookAt(w: T.Vector3 | null): void; feel(n: string | null): void } }; __vlZipV3?: { act?(n: string | null, a?: object): void } | null };
  let state: State = 'off', ride: WallRide | null = null, thing: TakenThing | null = null, since = 0, k = 0, cut = false, idle = 0, restlessAt = -1, again = false, edgeSince = Infinity /* (task ST4, RING-3) when he last came to the edge */, isleGround: unknown = null, courtFloor = 0;   // (task ST4)
  const was = new T.Vector3(), from = new T.Vector3(), spot = new T.Vector3(), at = new T.Vector3(), edge = new T.Vector3(...W.edge), out = new T.Vector3(), v = new T.Vector3(), prev = new T.Vector3(), shotAt = new T.Vector3();
  const shot: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0, keeps: true /* (task ST4, G-LENS-2) a drag while the picture is held is not paid out as a turn when it lets go */ } as Shot & { keeps: true };
  const play = () => $.play() as unknown as PlayHere | null, go = (s: State) => { state = s; since = $.t; note(s); };
  const writing = () => !!$.dream()?.line.isOpen, stood = new T.Vector3(), way = new T.Vector3();
  /** the stick's push on the ground, as his feet are told it (from the lens): its length, and how much of it goes toward `to` */
  function pushTo(to: T.Vector3) {
    const s = o.input?.() ?? { x: 0, y: 0 }, n = Math.hypot(s.x, s.y); if (n < .05) return { push: 0, toward: 0 };
    o.camera.getWorldDirection(way).setY(0).normalize(); const z = o.zip(), dx = to.x - z.x, dz = to.z - z.z, d = Math.hypot(dx, dz) || 1;
    return { push: Math.min(1, n), toward: ((way.x * s.y - way.z * s.x) * dx + (way.z * s.y + way.x * s.x) * dz) / n / d };
  }

  function wallBuild() {
    if (ride || state !== 'off') return; const wall = G.__vlLakeWall, rig = G.__vlDebug?.zipRig, p = play();
    if (!wall || !rig || !o.input || !p?.takeThing || !(o.camera as T.PerspectiveCamera).isPerspectiveCamera) { note('no ride here'); return; }
    out.set(wall.opts.toward[0], 0, wall.opts.toward[1]).normalize(); spot.copy(edge).addScaledVector(out, W.waits.out); spot.y += W.waits.up;
    const zip: RideZip = { root: rig.root, lookAt: w => rig.lookAt(w), feel: n => rig.feel(n), act: (n, a) => G.__vlZipV3?.act?.(n, a) };
    ride = buildWallRide({ scene: o.scene, camera: o.camera as T.PerspectiveCamera, wall, zip, input: o.input, reduced: o.reduced ?? (() => false), low: quality().tier === 'low',
      ashore: { at: new T.Vector3(...W.ashore.at), yaw: W.ashore.yaw, aside: W.ashore.aside, seen: W.ashore.seen /* (task ST4) */ }, on: note, onDown: landed, onMoor: moored /* (task ST4) */ });
    mark = waitingMark({ scene: o.scene, camera: o.camera }, W.mark, () => { if (state === 'waits' && k >= 1) comeFor(); else askBack(); });   // (task ST4) W1226-JB1-11
    void useClipFiles('acting', 'zipRide'); o.warm?.([ride.group.name, ride.isles.group.name /* (task ST4) */]); go('armed'); if (again) ride.openIsles(); /* (task ST4, W1226-ST4-03) a finished game he came back to */ (window as unknown as { __vlWall?: WallRide }).__vlWall = ride; $.later(W.shot.room.after, () => { room = lensRoom({ scene: o.scene, middle: new T.Vector3(...W.shot.room.at), reach: W.shot.room.reach, ignore: W.shot.room.ignore, but: [rig.root] }); });   // (task ST4: a probe's handle)
  }

  /** it goes out over the edge, and waits */
  function sendOut(id: number) {
    const q = play()!.takeThing!(id); if (!q) return false; if (thing) thing.giveBack(was); thing = q; edge.z = Math.min(W.beside.z[1], Math.max(W.beside.z[0], o.zip().z - W.beside.on)); spot.copy(edge).setZ(Math.min(W.waits.east, Math.max(W.waits.z, o.zip().z + W.waits.on))).addScaledVector(out, W.waits.out); own = q.obj.scale.x; spot.y += W.waits.up;   // (task ST4) beside him, open water behind it
    was.copy(q.obj.position); from.copy(q.obj.position); prev.copy(from); k = 0;
    sfx.whoosh(); o.zipLook?.(spot); $.express('wonder', .5); /* (task ST4) no cut: the lens eases round to it, and main.ts then gives him his view back looking the same way, at the thing over the water */ (shot as { cut?: number }).cut = undefined; shotAt.copy(o.zip()); chooseLens(); cut = false; restlessAt = -1; idle = 0; stood.copy(o.zip()); go('waits'); return true;
  }
  /** (task ST4) the lens that sees him and it, whatever stands by the way where he happens to be */
  let room: LensRoom | null = null, back = W.shot.back, up = W.shot.up, side = W.shot.side;
  function chooseLens() {
    const S = W.shot, z = o.zip(), t0 = performance.now(); v.copy(spot).sub(z).setY(0).normalize().lerp(out, S.out).normalize(); const at = (b: number, u: number, s: number) => new T.Vector3(z.x - v.x * b - v.z * s, z.y + u, z.z - v.z * b + v.x * s), P = (x: number, y: number, s: number) => new T.Vector3(z.x + v.x * x - v.z * s, z.y + y, z.z + v.z * x + v.x * s);
    const r = room?.choose([P(0, 1.35, 0), P(0, .6, 0), spot.clone(), P(.3, 1, .9), P(.3, 1, -.9)], S.or.map(([b, u, s]) => at(b, u, s))) ?? { best: 0, cut: -1, tried: 0 };
    [back, up, side] = S.or[r.best]; note(`lens ${r.best}, ${r.cut} lines cut, ${r.tried} tried in ${(performance.now() - t0).toFixed(1)} ms; ${room?.size ?? 0} triangles${room?.ready ? '' : ' (not all in)'}, longest step ${(room?.longest ?? 0).toFixed(1)} ms`);
  }
  /** (task ST4) its own size, and the ring on it: his to touch from wherever he stands, once it hangs there */
  let own = 1, mark: ReturnType<typeof waitingMark> | null = null;   // (task ST4)
  /** on his own feet on the ground: not on, or up the side of, something he made */
  const afoot = (p: PlayHere | null) => (p?.rides?.foot?.state ?? 'foot') === 'foot' && !p?.rides?.foot?.standing;   // (task ST4)
  function tickMark(dt: number) { const p = play(), z = o.zip(), q = thing, on = (state === 'waits' && k >= 1 && z.z < W.mark.past && afoot(p) || state === 'rides' && !!ride?.moored /* the same sign on his stone */) && !!q && !p?.riding && !p?.rides?.offered && !writing() && !(window as unknown as { __vlWheel?: { busy: boolean } }).__vlWheel?.busy && Math.hypot(z.x - q.obj.position.x, z.z - q.obj.position.z) < W.mark.far; mark?.tick(dt, on ? { at: q!.obj.position, radius: q!.radius * q!.obj.scale.x / own } : null, z); }   // (task ST4)
  /** its place while it is not his: from where it was made, over in a bow, then up and down on the air */
  function hang(dt: number) {
    const q = thing!, p = q.obj.position; own = q.scale ?? own; /* (task ST4, RING-4) */ k = Math.min(1, k + dt / W.waits.secs); const e = k * k * (3 - 2 * k), S = $.t * 1.5;
    p.lerpVectors(from, spot, e); p.y += Math.sin(e * Math.PI) * W.waits.arc + Math.sin(S) * W.waits.bob * e;
    // (it is alive: it sways, it tugs toward the wall, it comes round to face him; after a minute of nothing it comes a little way in to him and goes back)
    if (k >= 1) { const L = W.alive, z = o.zip(), u = (($.t - since) % L.every) / L.secs, bump = (x: number) => x > 0 && x < 1 ? Math.sin(x * Math.PI) ** 2 : 0, tug = bump(u) * L.tug, side = Math.sin(S * .43) * L.sway, r = restlessAt < 0 ? 0 : bump(($.t - restlessAt) / W.restless.secs) * W.restless.reach;
      p.addScaledVector(out, tug); p.x -= out.z * side; p.z += out.x * side; v.set(z.x - p.x, 0, z.z - p.z); const near = Math.max(0, v.length() - q.radius * q.obj.scale.x / own - .8); v.normalize(); p.addScaledVector(v, Math.min(r, near));   // (task ST4) never in over his head
     
      const want = Math.atan2(-v.x, -v.z) + Math.PI / 2 + L.show /* (task ST4) */, R = q.obj.rotation; R.y += Math.atan2(Math.sin(want - R.y), Math.cos(want - R.y)) * Math.min(1, dt * L.turn); } const size = own * Math.max(1, Math.min(W.waits.grow, W.waits.least / Math.max(.2, q.radius))) * Math.min(1, W.waits.most / Math.max(.3, q.radius)) /* (its radius has its size in it already) */; q.obj.scale.setScalar(q.obj.scale.x + (size - q.obj.scale.x) * Math.min(1, dt * 2));   // (task ST4) a small one is drawn larger where it hangs, or it is a speck before the town
   
    q.stir(dt, prev.distanceTo(p) / Math.max(dt, 1e-4)); prev.copy(p);
  }

  /** (task ST4, W1226-ST4-06, 14) may what he says "ride" to go out from here now? From the seal's platform on, his voice back, nothing on its way yet: whenever and wherever he made it */
  early.goes = () => o.zip().z < W.mark.past && (state === 'armed' || state === 'waits') && $.phase === 'after' && $.voiceAt >= 0;
  let askedId = 0, askedFrom = 0;   // (task ST4)
  /** he has said "ride" to it already: the lens at the new thing gives way, it goes out now, and takes him when it is there */
  function sendAsked() {   // (task ST4)
    if (!early.id) { askedId = 0; return false; } if (early.id !== askedId) { askedId = early.id; askedFrom = $.t + Math.max(0, W.asked - early.age); } if ($.t < askedFrom) return false;
    const id = early.id; early.id = askedId = 0; clearNear(); note('asked early'); if (!sendOut(id)) return false; thing!.asked = true; return true;
  }
  const clearNear = () => { if ($.near.on) { $.near.on = false; $.near.drift = false; $.near.pending = false; $.faceUntil = 0; $.clearOf(null); } $.setLens(null); };   // (task ST4)

  function comeFor() {
    if (thing?.gone) return;   // (task ST4, RING-2)
    const p = play(); if (p?.endRide?.(() => { if (state === 'waits') comeFor(); })) return;   // (LW1-R4) his own ride sets him down first
    clearNear();   // (task ST4)
    const d = $.dream(); if (d?.line.isOpen) d.line.close(false); $.sayCanvas(false); (document.activeElement as HTMLElement | null)?.blur?.();
    from.copy(thing!.obj.position); at.copy(o.zip()); go('comes');
  }
  /** (task ST4, W1226-ST4-12) "ride" said to it from far off (he has walked away from the edge): it flies back to him, wherever he is by then, and takes him up there. Before his first ride down the wall it goes out over the edge again when he is near it */
  let called = 0, backFor = 1, pushed = 0; const last = new T.Vector3(); const beside = new T.Vector3(), nearEdge = () => Math.hypot(o.zip().x - W.edge[0], o.zip().z - W.edge[2]) < W.mark.far;
  function callBack() { from.copy(thing!.obj.position); backFor = Math.min(W.back.most, Math.max(W.back.least, from.distanceTo(o.zip()) / W.back.speed)); called = thing!.id; sfx.whoosh(); o.zipLook?.(thing!.obj.position); $.express('delight', .4); go('back'); }
  function comesBack(dt: number) {
    const q = thing!, z = o.zip(), u = Math.min(1, ($.t - since) / backFor), e = u * u * (3 - 2 * u), p = q.obj.position; v.set(from.x - z.x, 0, from.z - z.z).normalize(); beside.set(z.x + v.x * W.back.aside, z.y + W.back.up, z.z + v.z * W.back.aside);
    p.lerpVectors(from, beside, e); p.y += Math.sin(e * Math.PI) * Math.min(W.back.arc, from.distanceTo(beside) * .2); const R = q.obj.rotation, want = Math.atan2(v.x, v.z) + Math.PI / 2; R.y += Math.atan2(Math.sin(want - R.y), Math.cos(want - R.y)) * Math.min(1, dt * 4);
    q.stir(dt, 5); if (q.obj.scale.x > own) q.obj.scale.setScalar(own + (q.obj.scale.x - own) * (1 - Math.min(1, dt * 4))); if (u < 1) return;
    thing = null; q.giveBack(beside); o.zipLook?.(null); $.express(null, 1.2); go('armed'); if (!play()?.riding && !writing()) q.mount?.();
  }
  function begin() {
    const z = o.zip(); if (!ride || !thing || !ride.begin(thing, z.clone(), W.yaw)) { drop(); return; }
    // (one who said nothing first: the place lets go of its breath for the ride, and holds it again for his answer to the Gate)
    if ($.breath) { $.quietTo = 0; $.quietRate = .5; o.music?.hold?.(1, 2); } o.quietAll(); go('rides');
  }
  /** (task ST4) he stands on his bare isle: his feet, his lens and his say line are his; the ground is the stone's */
  function moored(p: T.Vector3, yaw: number, isle: { at: T.Vector3; walk: number; top: number }) {   // (task ST4)
    wallMusic(.2, true); isleGround = addWalkRegion(isle.at.x, isle.at.z, isle.walk + .35); o.setGround?.(isle.top - .13); o.teleport(p.x, p.z, yaw); $.sayCanvas(true); o.zipLook?.(null); thing?.rest?.(); onStone.on = true; onStone.at.copy(ride!.moorAt); onStone.waits = thing?.word ?? ''; onStone.asked = false;   // (task ST4)
  }   // (task ST4)
  function offIsle() { if (!isleGround) return; onStone.on = onStone.asked = false; play()?.rides?.letGo?.(); dropWalkRegions([isleGround]); isleGround = null; o.setGround?.(courtFloor); }   // (task ST4)
  /** the ride has set him down (it has put the thing at his side) */
  function landed() {
    wallMusic(0); thing?.giveBack(); thing = null; $.sayCanvas(true); o.zipLook?.(null); if ($.breath) { $.quietTo = $.A.hush; $.quietRate = 1 / $.A.hushIn; o.music?.hold?.(.15, $.A.hushIn); }
    go('down'); $.later(W.after, () => { if (state !== 'down') return; go('over'); if ($.sealOpenAt >= 0) $.sealOpenAt = $.t; });   // (task ST4) no clock takes him: the Gate comes when his own feet go on (first-run.ts tick, F.end.onto)
  }
  /** there is nothing to ride, or it is broken off: the Gate comes by its own rule */
  function drop() { thing?.giveBack(was); thing = null; $.sayCanvas(true); o.zipLook?.(null); go('over'); }

  function wallTick(dt: number) {
    if (o.zip().z >= W.mark.past /* (task ST4, W1226-ST4-14) the whole platform: was 7 m from the edge */) edgeSince = Infinity; else if (edgeSince === Infinity) edgeSince = $.t;   // (task ST4, RING-3, STONE-1)
    if ((state === 'waits' || state === 'back') && thing?.gone) { thing = null; o.zipLook?.(null); go('armed'); }   // (task ST4, RING-2) he has taken it back: his next word goes out as the first did
    tickMark(dt);   // (task ST4)
    if (again && state === 'over' && ride && $.t - since > 1.5) go('armed');
    if (state === 'off' || state === 'over' || state === 'down') return; const p = play(), z = o.zip();
    if (state === 'rides') { if (!ride!.active) return;   // (task ST4)
      if (ride!.moored) { const m = ride!.moorAt, P = pushTo(m), walks = Math.hypot(z.x - m.x, z.z - m.z) < BARE_ISLE.near && P.push > BARE_ISLE.push && P.toward > BARE_ISLE.toward && !writing() && (p?.rides?.foot?.state ?? 'foot') === 'foot'; if (isleGround && (walks || onStone.asked) && !p?.riding) { const d = $.dream(); if (d?.line.isOpen) d.line.close(false); $.sayCanvas(false); (document.activeElement as HTMLElement | null)?.blur?.(); ride!.mount(); offIsle(); } thing?.stir(dt, .5); ride!.tick(dt); return; }   // (task ST4)
      { const q = ride!.phase, calm = q === 'calm' || q === 'rest'; wallMusic(calm ? .2 : q === 'ride' ? Math.max(.06, ride!.height, ride!.crest.inside * .95 /* (task ST4) under the folding wave it opens all the way */) : 0, calm); }   /* (task MU1) */ thing?.stir(dt, 4); ride!.tick(dt); return; }
    if ($.phase !== 'after') { drop(); return; }
    if (state === 'back') { comesBack(dt); return; }   // (task ST4, W1226-ST4-12)
    if (state === 'armed') { room?.step();
      if ($.voiceAt < 0 || $.t < $.aloudUntil || p?.riding || writing()) return; if (sendAsked()) return; /* (task ST4, W1226-ST4-06) */ const n = p?.newestThing?.() ?? null, his = !!n && n.age < $.t - (again ? Math.max(since, edgeSince) /* (task ST4, RING-3) */ : $.voiceAt);
      if (n && his && n.age > W.settled && !$.near.on && !(n.id === called && !nearEdge()) /* (task ST4, W1226-ST4-12) */) { sendOut(n.id); return; }
      if (!again && !his && z.z < $.F.end.onto) { note('he has walked on'); drop(); }   // (he has said nothing and gone on by himself: the Gate comes to him there, as it did)
      return;
    }
    if (state === 'waits') {
      if (early.id && !p?.riding && !writing() && sendAsked()) return;   // (task ST4, W1226-ST4-06)
      const n = p?.newestThing?.() ?? null; if (n && n.age > W.settled && n.age < $.t - (again ? Math.max(since, edgeSince) : since) /* (task ST4, RING-3) */ && !p?.riding && !writing()) { sendOut(n.id); return; }   // (he has said something else: that goes; (task ST4) once the city is his, only what he says out here)
      const P = pushTo(spot); if (P.push > .05 || writing() || stood.distanceToSquared(z) > .01 || Math.hypot(z.x - spot.x, z.z - spot.z) > W.mark.far /* (task ST4) */) { idle = 0; restlessAt = -1; stood.copy(z); } else idle += dt;
      if (idle > W.restless.after && (restlessAt < 0 || $.t - restlessAt > W.restless.every)) { restlessAt = $.t; note('restless'); $.express('wonder', .4); $.later(W.restless.wonder, () => { if (state === 'waits') $.express(null, 1.2); }); }
      hang(dt); if (thing?.asked) { if (Math.hypot(z.x - spot.x, z.z - spot.z) > W.mark.far) { if (k >= 1 && !p?.riding && !writing()) { thing.asked = false; callBack(); return; } } /* (W1226-ST4-12) */ else if (k >= 1 && !p?.riding && !writing() && afoot(p)) { thing.asked = false; comeFor(); return; } }   // (task ST4, RING-1) "ride" is E
      if (!again && k >= 1 && !p?.riding && !writing() && z.z < $.F.end.onto) { note('he has walked on'); drop(); return; }   // (task ST4, G-WAYBACK-3) he has gone on without it: the Gate comes to him there, as it does when he has said nothing
      if (k < 1 || p?.riding || writing() || !afoot(p) /* (task ST4) */) return;
      if (again) { const A = W.again, slow = last.distanceTo(z) < A.still * dt; last.copy(z); pushed = slow && Math.hypot(z.x - spot.x, z.z - spot.z) < W.near && P.push > W.push && P.toward > A.straight ? pushed + dt : Math.max(0, pushed - dt); if (pushed > A.hold) { pushed = 0; comeFor(); } return; }   // (task ST4, W1226-ST4-15) at the end of the stone, and still going at it
      if (Math.hypot(z.x - spot.x, z.z - spot.z) < W.near && P.push > W.push && P.toward > W.toward) comeFor();
      return;
    }
    // it comes in under him, and he is over the edge's stone
    const q = thing!, u = Math.min(1, ($.t - since) / (W.comes * Math.min(1.9, Math.max(1, at.distanceTo(edge) / 4))) /* (task ST4) from farther off it takes longer */), e = u * u * (3 - 2 * u); z.x = at.x + (edge.x - at.x) * e; z.z = at.z + (edge.z - at.z) * e; z.y = at.y + W.lift * Math.min(1, e * 1.6) + Math.sin(e * Math.PI) * Math.min(1.1, Math.max(0, at.distanceTo(edge) - 4) * .3);   // (task ST4) lifted, and over what stands by the way
    q.obj.position.lerpVectors(from, v.copy(z).setY(z.y - .1), e); q.obj.position.y += Math.sin(e * Math.PI) * .5; q.stir(dt, 4); if (q.obj.scale.x > own) q.obj.scale.setScalar(own + (q.obj.scale.x - own) * (1 - Math.min(1, dt * 6)));   /* (task ST4) */ if (u >= 1) { if (q.obj.scale.x > own) q.obj.scale.setScalar(own); /* (task ST4) */ begin(); }
  }

  function wallShot(): Shot | null {
    if (ride?.moored) return null; /* (task ST4) */ if (ride?.active) return ride.shot as Shot; if (state !== 'waits' && state !== 'comes') return null;
    const S = W.shot, z = o.zip(), u = $.t - since; if (state === 'waits' && !cut && (u > S.secs || (Math.hypot(z.x - shotAt.x, z.z - shotAt.z) > S.leave))) cut = true; if (cut) return null;
    v.copy(spot).sub(z).setY(0).normalize().lerp(out, S.out).normalize() /* (task ST4) */; shot.pos.copy(z).addScaledVector(v, -back + S.drift * Math.min(1, u / S.secs)).setY(z.y + up); shot.pos.x -= v.z * side; shot.pos.z += v.x * side;
    shot.look.copy(z).lerp(spot, S.toward).setY(z.y + S.lookUp); return shot;
  }

  function wallLeave() {
    if (state === 'rides') { play()?.endRide?.(() => o.teleport(W.ashore.at[0], W.ashore.at[2], W.ashore.yaw)); offIsle(); /* (task ST4) */ ride!.leave(); wallMusic(0); thing?.giveBack(was); thing = null; const z = o.zip(); z.set(W.ashore.at[0], W.ashore.at[1], W.ashore.at[2]); $.sayCanvas(true); if ($.sealOpenAt >= 0) $.sealOpenAt = $.t; /* (the Gate's own wait begins now) */ go('over'); }
    else if (state === 'waits' || state === 'back' || state === 'comes') { drop(); go('armed'); }   // (task ST4, A-05) back on safe ground what he said is his still, and goes out over the edge again
  }
  return { wallAgain() { again = true; note('again'); /* (task ST4, W1226-ST4-03: the light keeps his evening, first-words-light-plan.ts) */ ride?.openIsles(); (window as unknown as { __vlPlay?: { gapAgain?: { open(): void } } }).__vlPlay?.gapAgain?.open(); /* (task ST4, W1226-JB1-17) */ }, wallBuild, wallTick, wallShot, wallLeave, get wallQuiet() { return state === 'waits' && !cut; }, wallYield() { if (state === 'waits') cut = true; }, wallLog: log, get wallHolds() { return state !== 'off' && state !== 'over'; }, get wallRiding() { return state === 'rides' && !ride?.moored /* (task ST4) */ || state === 'comes'; } };
}
