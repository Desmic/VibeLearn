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
interface Goer { o: T.Object3D; m: Mover; way: T.Vector2[]; wait: number; v: number; seen: number }   // (task ST1: `way`)

export function createTillUnseen(opts: TillUnseenOpts) {
  const pm = new T.Matrix4(), fr = new T.Frustum(), ball = new T.Sphere(new T.Vector3(), 1.05), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  let shown: T.Object3D[] = [], going: Goer[] = [], home: T.Object3D | null = null;
  /** (task ST1) the way out: the shortest walk over open ground to a spot the coming view does not hold, round whatever stands between, giving room to
   *  `about` and to the lens; where there is no such spot, to where they stand small and off the middle, each with room of their own. (It was one straight line: at the first wall or water people stood still for good, large, in the view.) */
  function wayOut(p: T.Vector3, about: T.Vector3, eye: T.Vector3, ahead: T.Vector3, known: Map<number, boolean>, taken: T.Vector2[]): T.Vector2[] {
    const S = .5, R = 34, W = R * 2 + 1, key = (i: number, j: number) => (j + R) * W + i + R, base = Math.atan2(ahead.x, ahead.z), near = Math.min(1.1, Math.hypot(p.x - about.x, p.z - about.z) - .05);
    const ox = Math.round(p.x / S), oz = Math.round(p.z / S), at = (i: number, j: number) => new T.Vector2((ox + i) * S, (oz + j) * S);
    const free = (i: number, j: number) => { const x = (ox + i) * S, z = (oz + j) * S, k = (oz + j) * 100003 + ox + i; if (Math.hypot(x - about.x, z - about.z) < near) return false; let f = known.get(k); if (f === undefined) known.set(k, f = opts.open(x, z)); return f; };
    const out = (i: number, j: number) => { const x = (ox + i) * S - eye.x, z = (oz + j) * S - eye.z, d = Math.hypot(x, z); return d > 1.6 && Math.abs(wrap(Math.atan2(x, z) - base)) - Math.asin(Math.min(1, 1.1 / d)) > 1.05; };
    const cost = new Map<number, number>([[key(0, 0), 0]]), from = new Map<number, number>(), open: [number, number, number][] = [[0, 0, 0]], done = new Set<number>(); let best: [number, number] | null = null, least = 1e9;
    const bad = (i: number, j: number) => { const x = (ox + i) * S, z = (oz + j) * S, d = Math.hypot(x - eye.x, z - eye.z), off = Math.abs(wrap(Math.atan2(x - eye.x, z - eye.z) - base)); return 130 / Math.max(1, d) + Math.max(0, .5 - off) * 14 + (taken.some(t => Math.hypot(t.x - x, t.y - z) < 1.5) ? 6 : 0); };
    while (open.length) {
      let m = 0; for (let n = 1; n < open.length; n++) if (open[n][0] < open[m][0]) m = n; const [c, i, j] = open.splice(m, 1)[0], k = key(i, j); if (done.has(k)) continue; done.add(k); if (out(i, j)) { best = [i, j]; break; } { const b = bad(i, j) + c * .12; if (b < least) { least = b; best = [i, j]; } }
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const a = i + di, b = j + dj; if (!di && !dj || Math.abs(a) > R || Math.abs(b) > R || done.has(key(a, b)) || !free(a, b) || di && dj && (!free(i, b) || !free(a, j))) continue;
        const e = Math.hypot((ox + a) * S - eye.x, (oz + b) * S - eye.z), n = c + Math.hypot(di, dj) + (e < 1.6 ? 6 : 0), q = key(a, b); if (n < (cost.get(q) ?? 1e9)) { cost.set(q, n); from.set(q, k); open.push([n, a, b]); } }
    }
    if (!best) return []; taken.push(at(best[0], best[1])); const way: T.Vector2[] = []; for (let k: number | undefined = key(best[0], best[1]); k !== undefined && k !== key(0, 0); k = from.get(k)) way.unshift(at(k % W - R, Math.floor(k / W) - R)); return way;
  }
  return {
    get kept() { return going.length; },
    note() { home = opts.group() ?? null; shown = home?.visible ? home.children.filter(c => c.visible && !!opts.mover(c)) : []; },
    /** the scene is over; `about`: who they give room to; `eye`, `ahead`: the view that is coming */
    keep(about: T.Vector3, eye: T.Vector3, ahead: T.Vector3) {
      if (!home || !shown.length) return; for (const c of home.children) c.visible = false; home.visible = true; const known = new Map<number, boolean>(), taken: T.Vector2[] = [];
      going = shown.map((o, i) => { const m = opts.mover(o)!; o.visible = true; m.act = null; m.lookAt(null); m.play?.(null); m.idle?.(null); return { o, m, way: wayOut(o.position, about, eye, ahead, known, taken), wait: (i * .37 % 1) * .3, v: 0, seen: 0 }; });
      shown = [];
    },
    /** once a frame when the lens stands, before the draw */
    tick(cam: T.PerspectiveCamera, dt: number) {
      if (!going.length || !home) return;
      cam.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      going = going.filter(g => {
        g.seen += dt; const p = g.o.position; let on = 0;   // (task ST1)
        while (g.way.length > 1 && Math.hypot(g.way[0].x - p.x, g.way[0].y - p.z) < .45) g.way.shift(); if (g.way.length === 1 && Math.hypot(g.way[0].x - p.x, g.way[0].y - p.z) < .15) g.way.shift();
        if (g.seen > g.wait && g.way.length) { const n = g.way[0], d = wrap(Math.atan2(-(n.x - p.x), -(n.y - p.z)) - g.o.rotation.y); g.o.rotation.y += Math.sign(d) * Math.min(Math.abs(d), opts.turn * dt); on = opts.pace * Math.max(.1, Math.cos(d)); }
        g.v += (on - g.v) * Math.min(1, dt * 6); const step = g.way.length ? g.v * dt : 0; p.x -= Math.sin(g.o.rotation.y) * step; p.z -= Math.cos(g.o.rotation.y) * step;
        g.m.update(dt, g.way.length ? g.v : 0, false, 0);
        g.o.getWorldPosition(ball.center).y += .9; const stay = fr.intersectsSphere(ball) && ball.center.distanceTo(cam.position) > .7; if (!stay) g.o.visible = false; return stay; });
      if (!going.length) home.visible = false;
    },
  };
}
