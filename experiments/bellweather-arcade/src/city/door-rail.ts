import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { leafClump, lipFlower } from './lip-leaves';
import { WAY_DOOR } from '../worlds/first-words-creatures';

// (task ST1, AG1226-01: this whole file) The morning's arch is a place to look out from. Somebody who loves the view trained the arch's own two branches
// across its opening, low enough to lean on, and they flower there: what stops him is what he sees. When the door shuts, each branch draws back into the
// stone it grew from. One mesh a side, still until then.

export function buildDoorRail(material: (m: T.Material) => T.Material) {
  const R = WAY_DOOR.rail, V = T.Vector3, root = new T.Group(); root.name = 'way-door-rail'; let seed = 11; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const col = (h: string) => new T.Color(h), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  /** its own colours (white to dark) times one colour; ready to be merged */
  const dyed = (g: T.BufferGeometry, c: T.Color, low = c) => { const f = g.index ? g.toNonIndexed() : g, n = f.attributes.position.count, was = f.attributes.color, a = new Float32Array(n * 3), nn = f.attributes.normal; for (let i = 0; i < n; i++) { const k = was ? 1 : .5 + .5 * nn.getY(i), l = was ? was.getX(i) : 1; a[i * 3] = (low.r + (c.r - low.r) * k) * l; a[i * 3 + 1] = (low.g + (c.g - low.g) * k) * l; a[i * 3 + 2] = (low.b + (c.b - low.b) * k) * l; }
    f.setAttribute('color', new T.BufferAttribute(a, 3)); f.deleteAttribute('uv'); return f; };
  const stem = (pts: T.Vector3[], w: number, c: T.Color) => { const k = new T.CatmullRomCurve3(pts), g = new T.TubeGeometry(k, 22, w, 7), p = g.attributes.position; for (let i = 0; i <= 22; i++) { const m = k.getPointAt(i / 22), f = 1 - .62 * (i / 22) ** 1.5; for (let j = 0; j <= 7; j++) { const n = i * 8 + j; p.setXYZ(n, m.x + (p.getX(n) - m.x) * f, m.y + (p.getY(n) - m.y) * f, m.z + (p.getZ(n) - m.z) * f); } } g.computeVertexNormals(); return dyed(g, c, col(R.under)); };
  const put = (g: T.BufferGeometry, x: number, y: number, z: number, s: [number, number, number]) => { e.set((r() - .5) * .8, r() * 6.3, (r() - .5) * .8); return g.clone().applyMatrix4(m4.compose(new V(x, y, z), q.setFromEuler(e), new V(...s))); };
  const clump = leafClump(46, 9), flower = lipFlower(1);
  const sides = [-1, 1].map(s => {   // (local to the jamb it grows from: x runs to the middle)
    const gs: T.BufferGeometry[] = [], W = R.half + R.past, H = R.top, x = (u: number) => -s * u * W, line = (u: number) => H * (.8 + .2 * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2)) - (u > .8 ? (u - .8) * .28 : 0);
    // the branch: three strands wound loosely about each other, out of the jamb's foot, up, and across
    for (let i = 0; i < 3; i++) { const w = (u: number) => [Math.cos(i * 2.09 + u * 8) * .05 * (1 - u * .4), Math.sin(i * 2.09 + u * 8) * .05 * (1 - u * .4)] as const, P = (u: number, y: number) => new V(x(u), y + w(u)[0], s * .03 * u + w(u)[1]);
      gs.push(stem([P(-.1, -.06), P(.03, H * .42), P(.16, line(.16)), P(.42, line(.42)), P(.7, line(.7)), P(1 - i * .07, line(1) + i * .03)], R.thick, col(i === 1 ? R.barkLight : R.bark))); }
    // young shoots out of the sill, leaning into it
    for (let i = 0; i < R.shoots; i++) { const u = .17 + i / R.shoots * .74, lean = (i % 2 ? 1 : -1) * .1; gs.push(stem([new V(x(u) - lean, -.04, .02), new V(x(u) - lean * .5, H * .34, .05), new V(x(u) + lean * .6, H * .68, -.02), new V(x(u) + lean, line(u), .01)], R.thick * .52, col(i % 2 ? R.barkLight : R.bark))); }
    for (let i = 0; i < R.clumps; i++) { const u = .05 + (i + .5) / R.clumps * .93, k = R.clump * (.8 + r() * .45); gs.push(dyed(put(clump, x(u), line(u) + (r() - .6) * .07, (r() - .5) * .1, [k * 1.15, k * .86, k]), col(R.leaf[i % R.leaf.length]))); }
    for (let i = 0; i < R.trail; i++) { const u = .1 + (i + r()) / R.trail * .85, k = R.clump * (.4 + r() * .3); gs.push(dyed(put(clump, x(u), line(u) * (.3 + r() * .5), .06 * (i % 2 ? 1 : -1), [k, k, k]), col(R.leaf[(i + 1) % R.leaf.length]))); }
    for (let i = 0; i < R.flowers; i++) { const u = .04 + (i + r()) / R.flowers * .95, a = r() * Math.PI * 1.3 - .4, d = R.clump * 1.02, k = R.flower * (.75 + r() * .55); gs.push(dyed(put(flower, x(u), line(u) + Math.sin(a) * d * .8 + .02, (i % 3 ? 1 : -1) * Math.cos(a) * d, [k, k, k]), col(R.bloom[i % R.bloom.length]))); }
    const mesh = new T.Mesh(mergeGeometries(gs)!, material(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }))); mesh.name = 'way-door-rail'; mesh.castShadow = mesh.receiveShadow = true; mesh.position.set(s * R.half, 0, R.z); mesh.userData.noCameraBlock = true; root.add(mesh); return mesh;
  });
  clump.dispose(); flower.dispose();
  return { root, /** 1: grown across; 0: drawn back into the stone */ grown(k: number) { root.visible = k > .01; for (const m of sides) m.scale.set(Math.max(.01, k), .35 + .65 * k, .5 + .5 * k); } };
}
