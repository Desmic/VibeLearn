import * as T from 'three';

// An open edge (task H2): a balustrade in place of a solid parapet, so the sea of cloud and the far isles show through
// while walking. A plinth, slender turned balusters (one instanced draw for every span) and a top rail at the same
// height as the wall it replaces, so the edge still reads as safe. Data: spans along a straight edge. It changes no
// collision: the game keeps the wall's blocker (and its walkable bounds) as they were.

export interface BalustradeSpan { from: [number, number]; to: [number, number] }
export interface BalustradeOpts { y: number; height: number; spacing?: number; radius?: number; rail?: number; plinth?: number }

export function buildBalustrade(parent: T.Object3D, spans: BalustradeSpan[], mat: T.Material, o: BalustradeOpts) {
  const sp = o.spacing ?? .36, r = o.radius ?? .045, rail = o.rail ?? .2, pl = o.plinth ?? .12, H = o.height;
  // a turned baluster: foot, belly, neck, cap (lathe), standing on the plinth, under the rail
  const bh = H - pl - .08;
  const prof = [[.0, 0], [r * 1.5, 0], [r * 1.5, .05], [r, .08], [r * 1.55, .32], [r * .8, .62], [r * 1.2, .9], [r * 1.4, .96], [r * 1.4, 1], [0, 1]].map(([x, y]) => new T.Vector2(x, y * bh));
  const geo = new T.LatheGeometry(prof, 10);
  const posts: T.Matrix4[] = [];
  const group = new T.Group(); group.name = 'balustrade'; parent.add(group);
  const solid: T.Mesh[] = [];
  for (const s of spans) {
    const a = new T.Vector2(...s.from), b = new T.Vector2(...s.to), L = a.distanceTo(b), n = Math.max(1, Math.round(L / sp)), dir = b.clone().sub(a).normalize();
    const yaw = Math.atan2(dir.x, dir.y), mid = a.clone().add(b).multiplyScalar(.5);
    for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, (i + .5) / n); posts.push(new T.Matrix4().makeTranslation(p.x, o.y + pl, p.y)); }
    for (const [h, w, y] of [[pl, rail + .04, o.y + pl / 2], [.08, rail, o.y + H - .04]] as [number, number, number][]) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, L + .02), mat); m.position.set(mid.x, y, mid.y); m.rotation.y = yaw; m.castShadow = m.receiveShadow = true; group.add(m); solid.push(m);
    }
  }
  const inst = new T.InstancedMesh(geo, mat, posts.length); posts.forEach((m, i) => inst.setMatrixAt(i, m)); inst.castShadow = inst.receiveShadow = true; group.add(inst);
  return { group, solid, balusters: inst };
}
