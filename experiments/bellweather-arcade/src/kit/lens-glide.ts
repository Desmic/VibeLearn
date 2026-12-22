import * as T from 'three';

// One move instead of a cut (task HT1): the lens goes from the picture last drawn (or one given) round its subject to wherever the
// game's own camera now is, eased in and out. The game's camera works on as always underneath: `after` is called once a frame when it has been
// placed (and before the draw) and lays the glide over it; `back` puts the game's own lens back before the game moves it again,
// so nothing the game eases is pulled along. The way round is an arc about the subject (heading, distance and height each
// eased, the shorter way), never a straight line, which would go through a subject the two pictures see from opposite sides.
// Game-agnostic: the camera, the subject and the seconds come from the caller.

export interface LensPose { pos: T.Vector3; look: T.Vector3; fov: number }

export function createLensGlide(cam: T.PerspectiveCamera, subject: () => T.Vector3) {
  // (kept relative to the subject, so one who walks off meanwhile stays in the picture)
  const seen = { off: new T.Vector3(), dir: new T.Vector3(0, 0, -1), fov: cam.fov, ok: false };   // the picture last drawn
  const from = { off: new T.Vector3(), dir: new T.Vector3(0, 0, -1), fov: cam.fov }, own = { p: new T.Vector3(), q: new T.Quaternion(), fov: cam.fov }, was = new T.Vector3();
  const dir = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), v = new T.Vector3();
  let k = 1, secs = 1, up = 0, laid = false, hurry = 1;
  const note = () => { seen.off.copy(cam.position).sub(subject()); cam.getWorldDirection(seen.dir); seen.fov = cam.fov; seen.ok = true; };
  /** what a lens looks at: the point on its line as far off as the subject is */
  const aim = (out: T.Vector3, off: T.Vector3, d: T.Vector3) => out.copy(off).addScaledVector(d, Math.max(1, Math.hypot(off.x, off.z)) / Math.max(.35, Math.hypot(d.x, d.z)));
  return {
    get active() { return k < 1; },
    /** begin: from the picture last drawn, or from `pose`; `rise`: metres the lens goes up in the middle of the way (over heads) and down again */
    start(s: number, rise = 0, pose?: LensPose) {
      if (pose) { from.off.copy(pose.pos).sub(subject()); from.dir.copy(pose.look).sub(pose.pos).normalize(); from.fov = pose.fov; }
      else if (seen.ok) { from.off.copy(seen.off); from.dir.copy(seen.dir); from.fov = seen.fov; } else return;
      k = 0; up = rise; secs = Math.max(.05, s); hurry = 1; was.copy(subject());
    },
    stop() { k = 1; },
    /** once a frame, before the game's camera moves: its own lens again */
    back() { if (!laid) return; laid = false; cam.position.copy(own.p); cam.quaternion.copy(own.q); if (cam.fov !== own.fov) { cam.fov = own.fov; cam.updateProjectionMatrix(); } },
    /** once a frame, when the game's camera stands: the glide over it. True when the lens was moved. `dt`: the game's seconds */
    after(dt: number) {
      if (k < 1) k = Math.min(1, k + dt * hurry / secs);
      if (k >= 1) { note(); return false; }
      const z = subject(); if (Math.hypot(z.x - was.x, z.z - was.z) > .4) hurry = 2.5;   // (a player who walks wants their own view)
      own.p.copy(cam.position); own.q.copy(cam.quaternion); own.fov = cam.fov; laid = true;
      const e = k * k * k * (k * (k * 6 - 15) + 10), o = v.copy(cam.position).sub(z); cam.getWorldDirection(dir);
      aim(a, from.off, from.dir); aim(b, o, dir); a.lerp(b, e);
      const h0 = Math.atan2(from.off.x, from.off.z), h1 = Math.atan2(o.x, o.z), h = h0 + Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0)) * e;
      const r = T.MathUtils.lerp(Math.hypot(from.off.x, from.off.z), Math.hypot(o.x, o.z), e), y = T.MathUtils.lerp(from.off.y, o.y, e) + up * Math.sin(Math.PI * e) ** 2, f = T.MathUtils.lerp(from.fov, own.fov, e);
      cam.position.set(z.x + Math.sin(h) * r, z.y + y, z.z + Math.cos(h) * r); cam.up.set(0, 1, 0); cam.lookAt(a.add(z));
      if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
      note(); return true;
    },
  };
}
export type LensGlide = ReturnType<typeof createLensGlide>;
