import * as T from 'three';
import { buildPaintedMasses, buildPaintedTree, leafOutline, type Detail, type MassSpec, type TreeSpec, type V3 } from '../kit/painted-foliage';
import { GREAT_TREE, PF_CRIMSON, PF_DETAIL, PF_LEAF, PF_WIND } from '../worlds/first-words-foliage';
import { GATE_ISLE_BROAD, GATE_ISLE_CRIMSON, GATE_ISLE_HIDE, GATE_ISLE_LOW, GATE_ISLE_PLACES, GATE_ISLE_PLAN, GATE_ISLE_SOLIDS, type P3, type Planted } from '../worlds/first-words-gate-isle';
import { quality } from '../quality';
import { clearSight } from '../canopy';

// (task OR1) The Gate's isle: the place the level ends. It takes the place of way-dress.ts buildGateIsle, under the same name and with the
// same tick, so putting it in is one import for another. Everything here is read from worlds/first-words-gate-isle.ts:
//  - the ground, the path of open books, the two folded walls, the ladder with its basket, the spring's rim: cut here, in flat painted planes;
//  - every leaf comes from kit/painted-foliage.ts (task PT1): the old crimson tree over the Gate, the one at the rim, the low masses.
// Nothing here collides or places anybody: `solids` and `places` are handed back for whoever does. The Gate itself is not here (task GT2).

const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const D = GATE_ISLE_PLAN, Y = D.y, K = Object.fromEntries(Object.entries(D.colours).map(([k, v]) => [k, new T.Color(v)])) as Record<string, T.Color>;
const mix = (a: T.Color, b: T.Color, t: number) => a.clone().lerp(b, Math.min(1, Math.max(0, t)));
/** 0 at the Gate, 1 toward the landing, where the ground is in dusk colour and the game's name stands */
const dusk = (z: number) => T.MathUtils.smoothstep(z, D.fore[0], D.fore[1]);
/** broad soft patches, -1 to 1: a ground laid on with a wide brush */
const patch = (x: number, z: number) => Math.sin(x * .9 + z * .35 + 1.3) * .5 + Math.sin(z * 1.25 - x * .5) * .3 + Math.sin(x * 2.3 + z * 1.9 + 4) * .2;

/** flat planes with a colour at each corner */
class Planes {
  private p: number[] = []; private c: number[] = [];
  tri(a: P3, b: P3, d: P3, ca: T.Color, cb = ca, cd = ca) { this.p.push(...a, ...b, ...d); for (const k of [ca, cb, cd]) this.c.push(k.r, k.g, k.b); }
  quad(a: P3, b: P3, d: P3, e: P3, ca: T.Color, cb = ca, cd = ca, ce = ca) { this.tri(a, b, d, ca, cb, cd); this.tri(a, d, e, ca, cd, ce); }
  /** a ring of points at each station, joined in planes; `paint` gives each side its colour at a station */
  loft(rows: P3[][], paint: (side: number, station: number) => T.Color, ends = true) {
    const n = rows[0].length;
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, a = paint(j, i), b = paint(j, i + 1); this.quad(rows[i][j], rows[i][k], rows[i + 1][k], rows[i + 1][j], a, a, b, b); }
    if (ends) for (const i of [0, rows.length - 1]) for (let j = 1; j + 1 < n; j++) this.tri(rows[i][0], rows[i][j], rows[i][j + 1], paint(0, i));
  }
  mesh(name: string, smooth = false) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    if (smooth) { const n = new Float32Array(this.p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new T.BufferAttribute(n, 3)); } else g.computeVertexNormals();
    // (both sides: a plane's front is whichever side is seen, so no plane can be lost by the way round it was cut)
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.name = name; (m.material as T.Material).name = name;
    m.castShadow = !smooth; m.receiveShadow = true; m.userData.noCameraBlock = true; return m;
  }
}
/** stations between the ones drawn, on a smooth line through them */
function between(rows: P3[][], per: number): P3[][] {
  const lines = rows[0].map((_, j) => new T.CatmullRomCurve3(rows.map(r => new T.Vector3(...r[j])), false, 'centripetal')), n = (rows.length - 1) * per;
  return Array.from({ length: n + 1 }, (_, i) => lines.map(l => l.getPoint(i / n).toArray() as P3));
}

function ground() {
  const F = new Planes(), [cx, cz] = D.centre, R = D.radius, SEG = 72, FLAT = 26 /* rings on the level; closer than the dusk's own soft edge, or it shows in scallops */, r = rand(5), rim = Array.from({ length: SEG }, (_, i) => 1 + .035 * Math.sin(i * .7) + (r() - .5) * .036);
  const rings: [number, number][] = [...Array.from({ length: FLAT }, (_, i) => [i / (FLAT - 1), 0] as [number, number]), [1.04, -.22], [1.0, -.75]];
  const at = (i: number, j: number): P3 => { const [k, y] = rings[i], q = j % SEG, a = q / SEG * Math.PI * 2, e = k > .85 ? 1 + (rim[q] - 1) * Math.min(1, (k - .85) / .15) : 1; return [cx + Math.cos(a) * R * k * e, Y + y, cz + Math.sin(a) * R * k * e]; };
  const tone = (p: P3, i: number) => { if (i >= FLAT) return i === FLAT ? K.rock : K.rockDeep;
    const v = patch(p[0], p[2]); return mix(mix(K.floor, K.floorWarm, .5 + v * .6 - rings[i][0] * .25), K.floorFore, dusk(p[2] + v * .5)); };
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < SEG; j++) { const q = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)], c = q.map((p, k) => tone(p, k < 2 ? i : i + 1)); if (i) F.quad(q[0], q[1], q[2], q[3], c[0], c[1], c[2], c[3]); else F.tri(q[0], q[2], q[3], c[0], c[2], c[3]); }
  return F.mesh('gate-isle-ground', true);
}

/** each step is an open book: a gutter down the middle, its two pages lifting toward the sides */
function path() {
  const F = new Planes(), P = D.path, r = rand(12), g = P.gap / 2; let z = P.from, skew = 0;
  while (z > P.to + .3) {
    const z1 = Math.max(z - (P.page[0] + r() * (P.page[1] - P.page[0])), P.to), mid = (z + z1) / 2, w = (P.w + (P.wGate - P.w) * Math.max(0, 1 - Math.abs(mid - 46.6) / 3.2)) / 2, s1 = (r() - .5) * .2;
    const base = r() < .6 ? K.page : K.pageB, tint = mix(base, K.pageFore, dusk(mid)), edge = mix(tint, K.pageEdge, .7);
    for (const sd of [-1, 1]) {
      const W = w + (r() - .5) * .4, line = (zz: number, sk: number): P3[] => ([[.006, .012], [W * .3, .034], [W * .75, .046], [W, .10]] as [number, number][]).map(([x, h]) => [sd * x, Y + .016 + h, zz + sk * sd * x / w]);
      const A = line(z - g, skew), B = line(z1 + g, s1), low = (p: P3): P3 => [p[0], Y - .02, p[2]];
      // (the leaf nearest the gutter lies in its own shade: that line is what makes it a book)
      for (let i = 0; i < 3; i++) { const c = mix(tint, i ? K.page : K.pageEdge, i ? (i - 1) * .12 * (1 - dusk(mid)) : .35); F.quad(A[i], A[i + 1], B[i + 1], B[i], c, tint, tint, c); F.quad(A[i], A[i + 1], low(A[i + 1]), low(A[i]), edge); F.quad(B[i], B[i + 1], low(B[i + 1]), low(B[i]), edge); }
      F.quad(A[3], B[3], low(B[3]), low(A[3]), edge);
    }
    z = z1; skew = s1;
  }
  const m = F.mesh('gate-isle-path'), nn = m.geometry.attributes.normal; for (let i = 0; i < nn.count; i++) if (Math.abs(nn.getY(i)) > .8) nn.setXYZ(i, 0, 1, 0);   // (task ST4, V7-36) both pages take the low sun alike: one side of the gutter was purple, the other orange, in a dead straight line
  return m;
}

/** two folds, low by the arch, lifting to a point over the drop */
function walls() {
  const F = new Planes(), PER = 7, side = [[K.wallShade, K.wallShade], [K.wallShade, K.wallWarm], [K.wall, K.wallTop], [K.wallTop, K.wallTop], [K.wallShade, K.wallWarm]];
  for (const w of D.walls) { const n = w.rows.length, out = Math.sign(w.rows[0].x);
    const rows = w.rows.map(({ x, z: [zf, zb], h: [hf, hb] }, i): P3[] => { const last = i === n - 1, foot = last ? hf - .05 : -.1, lean = last ? 0 : .10;
      return [[x, Y + foot, zb], [x, Y + foot, zf - lean], [x + (last ? 0 : .5 * out), Y + foot + (hf - foot) * (.38 + .10 * (i % 2)), zf + lean * 1.6], [x, Y + hf, zf - lean * .6], [x, Y + hb, zb]]; });
    F.loft(between(rows, PER), (j, i) => mix(side[j][0], side[j][1], .5 + .5 * Math.sin(i * .55 + j * 2.1))); }
  return F.mesh('gate-isle-walls');
}

/** somebody is at work up there: the ladder, and a basket on its top rung */
function ladder() {
  const F = new Planes(), L = D.ladder, a = new T.Vector3(...L.foot).setY(L.foot[1] + Y), b = new T.Vector3(...L.head).setY(L.head[1] + Y), half = L.w / 2;
  const bar = (p: T.Vector3, q: T.Vector3, t: number, c: T.Color) => { const d = q.clone().sub(p).normalize(), u = new T.Vector3(Math.abs(d.x) > .8 ? 0 : 1, 0, Math.abs(d.x) > .8 ? 1 : 0), v = new T.Vector3().crossVectors(d, u).normalize(); u.crossVectors(v, d);
    F.loft([p, q].map(e => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => e.clone().addScaledVector(u, i * t).addScaledVector(v, j * t).toArray() as P3)), () => c); };
  for (const s of [-1, 1]) bar(a.clone().setX(a.x + s * half), b.clone().setX(b.x + s * half * .8), .035, K.wood);
  for (let i = 0; i < L.rungs; i++) { const t = (i + .7) / (L.rungs + .4), p = a.clone().lerp(b, t), h = half * (1 - .2 * t); bar(p.clone().setX(p.x - h), p.clone().setX(p.x + h), .02, mix(K.wood, K.bark, i % 2 * .3)); }
  const at = b.clone().add(new T.Vector3(.05, -.62, .22)), straw = new T.Color('#b98a4e'), lit = new T.Color('#d9ac68'), ring = (q: number, h: number): P3[] => Array.from({ length: 10 }, (_, i) => [at.x + Math.cos(i / 10 * Math.PI * 2) * q, at.y + h, at.z + Math.sin(i / 10 * Math.PI * 2) * q]);
  F.loft([ring(.13, 0), ring(.20, .12), ring(.22, .26), ring(.19, .26), ring(.16, .14)], (j, i) => (i + j) % 2 ? straw : lit); bar(at.clone().setY(at.y + .24), at.clone().setY(at.y + .60), .012, K.wood);
  return F.mesh('gate-isle-ladder');
}

/** the spring keeps its water; its edge is cut again, a low broken ring of the walls' own stone */
function springRim() {
  const F = new Planes(), [x, z, R] = GATE_ISLE_SOLIDS.circles[2], r = rand(17), n = 11;
  for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = a0 + Math.PI * 2 / n * .93, h = .10 + r() * .12, c = mix(K.wall, K.wallWarm, r()), top = mix(K.wallTop, c, .3); if (Math.cos((a0 + a1) / 2 - Math.atan2(z - D.centre[1], x - D.centre[0])) > .8) continue; /* (open where the water leaves for the edge) */
    F.loft([a0, a1].map(a => ([[R - .16, -.03], [R - .12, h], [R + .06, h * .8], [R + .16, -.03]] as [number, number][]).map(([q, y]): P3 => [x + Math.cos(a) * q, Y + y, z + Math.sin(a) * q])), j => j === 1 ? top : c); }
  return F.mesh('gate-isle-spring');
}

/** a tree of the plan, in the kit's own terms: its places turned and sized here, so the wind blows the same way through all of them */
function treeOf(t: Planted, seed: number, detail: Detail, name: string) {
  const S = D.trees[t.tree], a = t.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = t.scale, across = Math.abs(s) > .7;
  const at = ([x, y, z]: P3): V3 => [(x * c + z * s) * k, y * k, (z * c - x * s) * k], [trunk, ...boughs] = S.boughs, spray = GREAT_TREE.pad.spray;
  const spec: TreeSpec = { ...GREAT_TREE, at: [t.at[0], Y, t.at[1]], yaw: 0, seed, leaf: PF_CRIMSON,
    trunk: { path: trunk.pts.map(at), r: [trunk.r[1] * k * 1.05, trunk.r[trunk.r.length - 1] * k], flare: trunk.r[0] * k * 1.15, roots: 5 },
    boughs: boughs.map(b => ({ path: b.pts.map(at), r: b.r[0] * k, rs: b.r.map(q => q * k), sides: [], pad: 0 })),
    pads: S.pads.map(p => ({ at: at(p.at), r: (across ? [p.r[2] * k, p.r[1] * k, p.r[0] * k] : p.r.map(q => q * k)) as V3, n: p.n })),
    pad: { ...GREAT_TREE.pad, spray: [spray[0] * D.leaf.spray, spray[1] * D.leaf.spray] }, falling: { ...GREAT_TREE.falling, n: Math.round(GREAT_TREE.falling.n * .5 * k) } };
  return buildPaintedTree(spec, { detail, name, patch: { leaf: m => { clearSight(m, 'shrink', { near: [1.6, 3.2], side: [.7, 1.5] }); }, wood: m => { clearSight(m, 'dither'); } } });
}

/** a few leaves already down, on the side the wind leaves them */
function fallen(n: number) {
  const o = leafOutline(PF_LEAF), g = new T.ShapeGeometry(new T.Shape(o.map(([x, y]) => new T.Vector2(x, y)))).rotateX(-Math.PI / 2), r = rand(3), m = new T.InstancedMesh(g, new T.MeshLambertMaterial({ side: T.DoubleSide }), n);
  const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), F = D.fallen;
  for (let i = 0; i < n; i++) { const x = F.x[0] + r() * (F.x[1] - F.x[0]), z = F.z[0] + r() * (F.z[1] - F.z[0]), k = F.size[0] + r() * (F.size[1] - F.size[0]); e.set((r() - .5) * .3, r() * 6.3, (r() - .5) * .3);
    M.compose(new T.Vector3(x, Y + (Math.abs(x) < D.path.wGate / 2 + .2 ? .15 : .05), z), q.setFromEuler(e), new T.Vector3(k, k, k)); m.setMatrixAt(i, M); m.setColorAt(i, new T.Color(PF_CRIMSON.paint[Math.floor(r() * 3)])); }
  m.name = (m.material as T.Material).name = 'gate-isle-fallen'; m.receiveShadow = true; return m;
}

/** what the old game laid on this isle goes from sight; its rock, its spring and the water's fall stay. True once it was there to be put away */
function putAway(top: T.Object3D) {
  const old = top.getObjectByName(GATE_ISLE_HIDE.root); if (!old) return false;
  const keep = (n: string) => GATE_ISLE_HIDE.keep.some(k => n.startsWith(k));
  for (const c of old.children) if (!keep(c.name)) c.visible = false;
  for (const n of GATE_ISLE_HIDE.also) { const c = old.getObjectByName(n); if (c) c.visible = false; }
  return true;
}

export interface GateIsle {
  group: T.Group; /** what stops one who walks: circles (x, z, r) and boxes (x0, x1, z0, z1), world metres */ solids: typeof GATE_ISLE_SOLIDS;
  /** where people would like to be */ places: typeof GATE_ISLE_PLACES;
  tick(t: number, cam: T.Vector3): void; stats: Record<string, number>;
}

export function buildGateIsle(parent: T.Object3D): GateIsle {
  const grp = new T.Group(); grp.name = 'gate-isle'; parent.add(grp);
  const detail = PF_DETAIL[quality().tier], A = D.arrangements[GATE_ISLE_CRIMSON];
  grp.add(ground(), path(), walls(), ladder(), springRim(), fallen(D.fallen.n));
  const trees = [...A.planted.map((t, i) => treeOf(t, 5 + i, detail, 'gate-tree' + (i || ''))), treeOf(D.shadeTree, 31, detail, 'gate-rim-tree')];
  // (OR1-R2, R5) from afar the isle still stands, for the old ground under it is gone: ground, path, walls, and the old tree in its light copy, the
  // same boughs and pads. Only the small things and the full tree wait for the lens to come near
  const far = A.planted.map((t, i) => treeOf(t, 5 + i, { ...PF_DETAIL.low, falling: 0 }, 'gate-tree-far' + (i || '')));
  for (const t of [...trees, ...far]) { t.root.userData.noCameraBlock = true; grp.add(t.root); }
  for (const t of far) t.root.traverse(o => { o.castShadow = false; });
  const place = (m: { at: P3; r: P3 }): { at: V3; r: V3 } => ({ at: [m.at[0], Y + m.at[1] + m.r[1] * .2, m.at[2]], r: [...m.r] });
  const red: MassSpec[] = A.masses.map(m => ({ ...place(m), way: 'drape', n: m.n, size: [.6, .95], heart: .4 }));
  const dark: MassSpec[] = D.low.map(m => ({ ...place(m), way: 'drape', n: Math.round(m.n * GATE_ISLE_LOW.share), size: GATE_ISLE_LOW.size, tone: GATE_ISLE_LOW.tone, heart: GATE_ISLE_LOW.heart }));
  const past = (m: T.Material) => { clearSight(m, 'shrink', { near: [1.0, 2.0], side: [.5, 1.1] }); };   // (a lens among them sees past them, as it does past the trees)
  const low = [buildPaintedMasses(red, PF_CRIMSON, PF_WIND, { detail, name: 'gate-isle-crimson', seed: 80, patch: past }), buildPaintedMasses(dark, GATE_ISLE_BROAD, PF_WIND, { detail, name: 'gate-isle-low', seed: 41, patch: past })];
  for (const m of low) { m.userData.noCameraBlock = true; grp.add(m); }
  const tris = (o: T.Object3D) => { let n = 0; o.traverse(x => { const m = x as T.InstancedMesh; if (m.isMesh) n += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); }); return Math.round(n); };
  const stats = { all: tris(grp) - far.reduce((n, t) => n + tris(t.root), 0), far: far.reduce((n, t) => n + tris(t.root), 0), oldTree: tris(trees[0].root), rimTree: tris(trees[trees.length - 1].root), low: tris(low[0]) + tris(low[1]) };

  const small = grp.children.filter(c => !/^gate-isle-(ground|path|walls)$/.test(c.name) && !far.some(t => t.root === c));
  const show = (near: boolean) => { for (const c of small) c.visible = near; for (const t of far) t.root.visible = !near; };
  let was = -1, look = 0, away = false, near = false; show(near);
  return { group: grp, solids: GATE_ISLE_SOLIDS, places: GATE_ISLE_PLACES, stats,
    tick(t, cam) {
      const v = Math.hypot(cam.x - D.centre[0], cam.z - D.centre[1]) < D.near + (near ? 2 : 0); if (v !== near) show(near = v);   // (2 m of room, so it does not flicker on the line)
      // (the old dressing comes when its files do: looked for now and then until it has been put away)
      if (!away && look-- <= 0) { look = 20; let top: T.Object3D = parent; while (top.parent) top = top.parent; away = putAway(top); }
      const dt = was < 0 ? 0 : Math.min(.1, Math.max(0, t - was)); was = t; if (dt && near) for (const q of trees) q.tick(dt);
    } };
}
