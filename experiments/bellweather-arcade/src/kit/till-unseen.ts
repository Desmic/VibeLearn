import * as T from 'three';

// People who go when nobody sees them go (task HT1). A scene played by its own cast ends, and the lens moves on in one move instead of a
// cut: the cast cannot vanish in full view. `note` is called while the scene plays and remembers who of the group is shown; `keep`
// takes them over when the scene has put its group away: each turns and walks off, by open ground, towards where the view that is
// coming does not reach; `tick` moves them and lets each go for good once they are out of the picture. Nobody who was out of
// the picture comes back, and the group's other things (lamps, props) stay away.
// Game-agnostic: the group, the people's own movers, the ground and the lens come from the caller.

/** what moves a person: metres a second in `moving`; their front is -z */
export interface Mover { act: unknown; update(dt: number, moving: number, reduced: boolean, still?: number): void; lookAt(p: T.Vector3 | null): void; play?(name: string | null): void; idle?(name: string | null): void }
export interface TillUnseenOpts {
  group: () => T.Object3D | null | undefined; mover: (o: T.Object3D) => Mover | null | undefined; open: (x: number, z: number) => boolean;
  /** metres a second, and radians a second of turning */
  pace: number; turn: number;
}
interface Goer { o: T.Object3D; m: Mover; to: number; wait: number; v: number; left: number; seen: number }

export function createTillUnseen(opts: TillUnseenOpts) {
  const pm = new T.Matrix4(), fr = new T.Frustum(), ball = new T.Sphere(new T.Vector3(), 1.05), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  let shown: T.Object3D[] = [], going: Goer[] = [], home: T.Object3D | null = null;
  /** the way out: of sixteen headings the one whose open ground ends farthest off the coming view's middle, round `about` */
  function wayOut(p: T.Vector3, about: T.Vector3, eye: T.Vector3, ahead: T.Vector3): { yaw: number; len: number } {
    let best = { yaw: 0, len: 0 }, top = -1e9;
    for (let i = 0; i < 16; i++) { const h = i / 16 * Math.PI * 2, dx = -Math.sin(h), dz = -Math.cos(h); let len = 0;
      while (len < 10) { const x = p.x + dx * (len + .5), z = p.z + dz * (len + .5); if (!opts.open(x, z) || Math.hypot(x - about.x, z - about.z) < Math.min(1.1, Math.hypot(p.x - about.x, p.z - about.z))) break; len += .5; }
      const ex = p.x + dx * len - eye.x, ez = p.z + dz * len - eye.z, off = Math.abs(wrap(Math.atan2(ex, ez) - Math.atan2(ahead.x, ahead.z))), score = Math.min(off, 1.3) * 3 + len * .08; if (score > top) { top = score; best = { yaw: h, len }; } }
    return best;
  }
  return {
    get kept() { return going.length; },
    note() { home = opts.group() ?? null; shown = home?.visible ? home.children.filter(c => c.visible && !!opts.mover(c)) : []; },
    /** the scene is over; `about`: who they give room to; `eye`, `ahead`: the view that is coming */
    keep(about: T.Vector3, eye: T.Vector3, ahead: T.Vector3) {
      if (!home || !shown.length) return; for (const c of home.children) c.visible = false; home.visible = true;
      going = shown.map((o, i) => { const m = opts.mover(o)!; o.visible = true; m.act = null; m.lookAt(null); m.play?.(null); m.idle?.(null); const w = wayOut(o.position, about, eye, ahead); return { o, m, to: w.yaw, wait: (i * .37 % 1) * .5, v: 0, left: w.len, seen: 0 }; });
      shown = [];
    },
    /** once a frame when the lens stands, before the draw */
    tick(cam: T.PerspectiveCamera, dt: number) {
      if (!going.length || !home) return;
      cam.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      going = going.filter(g => {
        g.seen += dt; if (g.seen > g.wait) { const d = wrap(g.to - g.o.rotation.y); g.o.rotation.y += Math.sign(d) * Math.min(Math.abs(d), opts.turn * dt); g.v += ((g.left > 0 ? opts.pace * Math.max(.15, Math.cos(d)) : 0) - g.v) * Math.min(1, dt * 6); }
        const step = Math.min(g.left, g.v * dt); g.left -= step; g.o.position.x -= Math.sin(g.o.rotation.y) * step; g.o.position.z -= Math.cos(g.o.rotation.y) * step;
        g.m.update(dt, g.left > 0 ? g.v : 0, false, 0);
        g.o.getWorldPosition(ball.center).y += .9; const stay = fr.intersectsSphere(ball) && ball.center.distanceTo(cam.position) > .7; if (!stay) g.o.visible = false; return stay; });
      if (!going.length) home.visible = false;
    },
  };
}
