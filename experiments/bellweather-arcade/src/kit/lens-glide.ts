import * as T from 'three';

// One move instead of a cut (task HT1): the lens goes from the picture last drawn (or one given) round its subject to wherever the
// game's own camera now is, eased in and out. The game's camera works on as always underneath: `after` is called once a frame when it has been
// placed (and before the draw) and lays the glide over it; `back` puts the game's own lens back before the game moves it again,
// so nothing the game eases is pulled along. The way round is an arc about the subject (heading, distance and height each
// eased, the shorter way), never a straight line, which would go through a subject the two pictures see from opposite sides.
// Game-agnostic: the camera, the subject and the seconds come from the caller.

export interface LensPose { pos: T.Vector3; look: T.Vector3; fov: number }

/** (task CM1) `haste`: how much sooner the move ends once the subject walks (1: no sooner); `cost`: what stands in the way of a lens at a
 *  place (0: nothing): the longer way round is taken when the shorter one is blocked; `keep`: brings the lens in when the way to it is blocked */
export interface LensGlideOpts { haste?: number; cost?: (p: T.Vector3) => number; keep?: (p: T.Vector3) => number }

export function createLensGlide(cam: T.PerspectiveCamera, subject: () => T.Vector3, opts: LensGlideOpts = {}) {
  // (kept relative to the subject, so one who walks off meanwhile stays in the picture)
  const seen = { off: new T.Vector3(), dir: new T.Vector3(0, 0, -1), fov: cam.fov, ok: false };   // the picture last drawn
  const from = { off: new T.Vector3(), dir: new T.Vector3(0, 0, -1), fov: cam.fov }, own = { p: new T.Vector3(), q: new T.Quaternion(), fov: cam.fov, laid: 0 /* (task CM1) the field of view laid over it */ }, was = new T.Vector3();
  const dir = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), v = new T.Vector3();
  let k = 1, secs = 1, up = 0, laid = false, hurry = 1, turn = 0 /* (task CM1) the way round, chosen on the first frame */, fresh = false, rate = 0, nearK = 1, swing = 0 /* (task CM2) the turn round the subject still to make in all, rad, unwrapped */; const c = new T.Vector3();
  let starts = 0; const own2 = { pos: own.p, q: own.q, get fov() { return own.fov; } };   // (task CM2)
  const note = () => { seen.off.copy(cam.position).sub(subject()); cam.getWorldDirection(seen.dir); seen.fov = cam.fov; seen.ok = true; };
  /** what a lens looks at: the point on its line as far off as the subject is */
  const aim = (out: T.Vector3, off: T.Vector3, d: T.Vector3) => out.copy(off).addScaledVector(d, Math.max(1, Math.hypot(off.x, off.z)) / Math.max(.35, Math.hypot(d.x, d.z)));
  return {
    get active() { return k < 1; },
    /** (task ST1) the picture as it was last drawn, wherever the glide was going: where the lens stood and a point it looked at. null: none drawn yet */
    get drawn() { if (!seen.ok) return null; const pos = subject().clone().add(seen.off); return { pos, look: pos.clone().addScaledVector(seen.dir, Math.max(1, Math.hypot(seen.off.x, seen.off.z))) }; },
    /** (task CM2) how many moves have begun, and the picture this one goes to (the game's own lens, as it stands now) */
    get starts() { return starts; }, get end() { return laid ? own2 : null; },
    /** begin: from the picture last drawn, or from `pose`; `rise`: metres the lens goes up in the middle of the way (over heads) and down again */
    /** (task CM1) `degPerSec`: `s` is then the least time, and the move takes as long as the turn needs to stay under this many degrees a second */
    start(s: number, rise = 0, pose?: LensPose, degPerSec = 0) {
      if (pose) { from.off.copy(pose.pos).sub(subject()); from.dir.copy(pose.look).sub(pose.pos).normalize(); from.fov = pose.fov; }
      else if (seen.ok) { from.off.copy(seen.off); from.dir.copy(seen.dir); from.fov = seen.fov; } else return;
      starts++; k = 0; up = rise; secs = Math.max(.05, s); hurry = 1; was.copy(subject()); fresh = true; turn = 0; rate = degPerSec; nearK = 1;   // (task CM1: fresh, turn, rate, nearK)
    },
    stop() { k = 1; },
    /** once a frame, before the game's camera moves: its own lens again */
    back() { if (!laid) return; laid = false; cam.position.copy(own.p); cam.quaternion.copy(own.q); if (cam.fov !== own.fov && (!own.laid || Math.abs(cam.fov - own.laid) < 1e-6) /* (task CM1: a shot that set its own lens meanwhile keeps it) */) { cam.fov = own.fov; cam.updateProjectionMatrix(); } },
    /** once a frame, when the game's camera stands: the glide over it. True when the lens was moved. `dt`: the game's seconds */
    after(dt: number) {
      const kWas = k, held = seen.ok && rate > 0 && !fresh, yawWas = Math.atan2(seen.dir.x, seen.dir.z), hWas = Math.atan2(seen.off.x, seen.off.z);   // (task CM2, CM2-R14)
      if (k < 1) k = Math.min(1, k + dt * hurry / secs);
      if (k >= 1 && !(held && kWas < 1)) { note(); return false; }
      const z = subject(); if (Math.hypot(z.x - was.x, z.z - was.z) > .4) hurry = opts.haste ?? (rate > 0 ? 1.4 : 2.5) /* (task CM2: a move with a turn speed kept it only until he took a step: 250 degrees a second) */;   // (a player who walks wants their own view)
      own.p.copy(cam.position); own.q.copy(cam.quaternion); own.fov = cam.fov; laid = true;
      // (task CM2, CR3b-01) the end has been carried so far round (the player drags) that the way chosen is no longer sense: a new glide from the picture as it is
      if (!fresh && Math.abs(swing) > 4.4) { from.off.copy(seen.off); from.dir.copy(seen.dir); from.fov = seen.fov; k = 0; fresh = true; }
      const o = v.copy(cam.position).sub(z); cam.getWorldDirection(dir);
      let e = 0; const at = () => { e = k * k * k * (k * (k * 6 - 15) + 10); aim(a, from.off, from.dir); aim(b, o, dir); a.lerp(b, e); }; at();
      const h0 = Math.atan2(from.off.x, from.off.z), h1 = Math.atan2(o.x, o.z), short = Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0));
      // (task CM1) the first frame: the way round (the longer one when the shorter is blocked and it is not much longer), and how long the turn needs
      const first = fresh;   // (task CM2)
      if (fresh) { fresh = false; const r0 = Math.hypot(from.off.x, from.off.z), r1 = Math.hypot(o.x, o.z), long = short - Math.sign(short || 1) * Math.PI * 2;
        const cost = (w: number) => { let s = Math.abs(w); for (let i = 1; i < 8; i++) { const u = i / 8, q = h0 + w * u, rr = r0 + (r1 - r0) * u; s += (opts.cost?.(c.set(z.x + Math.sin(q) * rr, z.y + from.off.y + (o.y - from.off.y) * u, z.z + Math.cos(q) * rr)) ?? 0); } return s; };
        turn = opts.cost && Math.abs(long) < Math.abs(short) * 1.9 && cost(long) < cost(short) ? Math.sign(long) : Math.sign(short);
        if (rate > 0) secs = Math.max(secs, Math.abs(turn === Math.sign(short) ? short : long) * 57.3 * 1.875 / rate); }
      // (the end moves while the lens is on its way: the way round stays the one chosen. (task CM2, CR3b-01) the turn follows the end from frame to frame, never
      // worked out anew: a drag that took the end past the start sent the lens nearly a full circle round him, up to 130 degrees of it in one frame)
      if (first) swing = Math.sign(short) === turn || Math.abs(short) < .01 ? short : short + turn * Math.PI * 2; else swing += Math.atan2(Math.sin(short - swing), Math.cos(short - swing));
      // (task CM2, AV5 P 85) the end is often not there yet on the first frame (a shot that begins a frame later): the time the turn needs is reckoned again while the move begins
      if (rate > 0 && k < .4) { const need = Math.abs(swing) * 57.3 * 1.875 / rate; if (need > secs) secs = need; }
      // (task CM2, CM2-R14) neither the lens's way round him nor the turn of the picture itself goes faster than the rate: the move waits instead. (The seconds above are
      // reckoned from the lens's way alone, and only as it begins: near him the picture turned 100 degrees in half a second while the lens hardly moved.)
      if (held) { const wrap = (x: number) => Math.abs(Math.atan2(Math.sin(x), Math.cos(x))), most = rate / 57.3 * Math.max(dt, .001) * 1.05, r0 = Math.hypot(from.off.x, from.off.z), r1 = Math.hypot(o.x, o.z);
        const fast = () => { const q = h0 + swing * e, rr = r0 + (r1 - r0) * e; return Math.max(wrap(q - hWas), wrap(Math.atan2(a.x - Math.sin(q) * rr, a.z - Math.cos(q) * rr) - yawWas)) > most; };
        if (fast()) { let lo = Math.min(kWas + (k - kWas) * .12, 1), hi = k; k = lo; at(); if (!fast()) for (let i = 0; i < 5; i++) { k = (lo + hi) / 2; at(); if (fast()) hi = k; else lo = k; } k = lo; at(); } }
      const h = h0 + swing * e;
      const r = T.MathUtils.lerp(Math.hypot(from.off.x, from.off.z), Math.hypot(o.x, o.z), e), y = T.MathUtils.lerp(from.off.y, o.y, e) + up * Math.sin(Math.PI * e) ** 2, f = T.MathUtils.lerp(from.fov, own.fov, e);
      cam.position.set(z.x + Math.sin(h) * r, z.y + y, z.z + Math.cos(h) * r); if (opts.keep) { const want = opts.keep(cam.position); nearK += (want - nearK) * (1 - Math.exp(-Math.min(.1, dt) * (want < nearK ? 14 : 3))); if (nearK < .999) cam.position.sub(c.copy(z).setY(cam.position.y)).multiplyScalar(nearK).add(c); }   // (task CM1)
      cam.up.set(0, 1, 0); cam.lookAt(a.add(z));
      if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } own.laid = cam.fov;
      note(); return true;
    },
  };
}
export type LensGlide = ReturnType<typeof createLensGlide>;
