import * as T from 'three';
import { HIGH_FORM, highGround, type Slab } from '../worlds/first-words-high-place';

// (task HP1, the whole file) The high place: one long folded stone out of the east bed, leaning over the rail toward the water, a floor near its end and
// an old bell at its point. All its measures are HIGH_FORM (src/worlds/first-words-high-place.ts). GREY for now: its form is judged before any art.
//   const high = buildHighPlace(root, { him, onRing });   each frame: high.tick(dt)      high.ground: what a leap or a rider asks (top, free, roof)
// The bell is his to ring: he goes into it, and the harder he comes the farther it swings and the louder it says so (onRing, 0 ... 1).
type V3 = [number, number, number];
export function buildHighPlace(parent: T.Object3D, o: { him?: () => { x: number; y: number; z: number } | null; onRing?: (hard: number, at: T.Vector3) => void } = {}) {
  const F = HIGH_FORM, root = new T.Group(); root.name = 'high-place'; root.userData.noCameraBlock = true; parent.add(root);
  const mat = (color: string, more: object = {}) => new T.MeshStandardMaterial({ color, roughness: .9, flatShading: true, side: T.DoubleSide, ...more });
  const mesh = (tris: V3[], m: T.Material) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tris.flat(), 3)); g.computeVertexNormals(); const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; root.add(q); return q; };
  const quad = (a: V3, b: V3, c: V3, d: V3): V3[] => [a, b, c, a, c, d];
  // the sheet: an upper face and two under faces that meet in one crease, along the spine; the crease lies square to the way it goes
  // (docs/TOWN-SHAPES.md) smooth along the fold and sharp only at it; the crease climbs from one corner of the foot to the other shoulder (`c`)
  const N = 80 /* (task ST1) was 48 */, way = new T.CatmullRomCurve3(F.spine.map(s => new T.Vector3(...s.at)), false, 'centripetal'), M = F.spine.length - 1, fine = Array.from({ length: N + 1 }, (_, i) => { const u = i / N * M, j = Math.min(M - 1, Math.floor(u)), e = u - j, a = F.spine[j], b = F.spine[j + 1], p = way.getPoint(i / N); return { at: [p.x, p.y, p.z] as V3, w: a.w + (b.w - a.w) * e, deep: a.deep + (b.deep - a.deep) * e, c: -.8 + 1.6 * Math.min(1, u / (M - 2)) }; });
  const cross = fine.map((s, i) => { const a = fine[Math.max(0, i - 1)].at, b = fine[Math.min(N, i + 1)].at, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; return { l: [s.at[0], s.at[1], s.at[2] - s.w] as V3, r: [s.at[0], s.at[1], s.at[2] + s.w] as V3, k: [s.at[0] + nx * s.deep, s.at[1] + ny * s.deep, s.at[2] + s.c * s.w] as V3 }; });
  const stone = mat(F.look.stone, { flatShading: false, emissive: F.look.shade, emissiveIntensity: .28 });   // (task ST1) its shade is coral too, never black against the water
  stone.name = 'high-stone';
  for (const [p, q] of [['l', 'r'], ['k', 'l'], ['r', 'k']] as const) {   // three strips that share no corner, so each is smooth in itself and meets the next at a sharp edge
    const g = new T.BufferGeometry(), ids: number[] = []; g.setAttribute('position', new T.Float32BufferAttribute(cross.flatMap(c => [...c[p], ...c[q]]), 3)); for (let i = 0; i < N; i++) { const a = i * 2; ids.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    g.setIndex(ids); g.computeVertexNormals(); const face = new T.Mesh(g, stone); face.name = 'high-sheet'; face.castShadow = face.receiveShadow = true; root.add(face); }
  // (task ST1) a step: a shell. Its top is flat and as wide as its ground says (highGround), its corners round, its belly swells down into the blade; the wedges it had read as thorns
  const lipOf = (s: Slab): V3[] => { const [x, y, z] = s.at, [a, b] = s.half, M = 28, R = 6, p: V3[] = [];
    const at = (i: number, k: number): V3 => { const w = i / M * Math.PI * 2, c = Math.cos(w), d = Math.sin(w), f = k / R, r = Math.sqrt(Math.max(0, 1 - f * f)) * .9 + .1, sx = Math.sign(c) * Math.abs(c) ** .42, sz = Math.sign(d) * Math.abs(d) ** .42; return [x + a * (sx * r + f * .25), y - s.thick * f * .9, z + b * sz * r]; };
    for (let i = 0; i < M; i++) { p.push([x, y, z], at(i + 1, 0), at(i, 0)); for (let k = 0; k < R; k++) p.push(...quad(at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1))); }
    return p; };
  mesh([...F.lips, F.floor].flatMap(lipOf), mat(F.look.lip, { emissive: F.look.shade, emissiveIntensity: .2 })).name = 'high-lips';
  // the bell on its short arm
  const B = F.bell, arm = new T.Vector3(...B.arm), from = new T.Vector3(...B.from), up = new T.Vector3(0, 1, 0), rod = new T.Mesh(new T.CylinderGeometry(.03, .05, arm.distanceTo(from), 5), stone); rod.position.copy(arm).add(from).multiplyScalar(.5); rod.quaternion.setFromUnitVectors(up, from.clone().sub(arm).normalize()); root.add(rod);
  const pts = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return new T.Vector2((.18 + .82 * t ** 1.6 * (1 + .12 * Math.sin(t * 3))) * B.r, -t * B.r * 1.7 - B.rope); }), swing = new T.Group(); swing.position.copy(from); root.add(swing);
  const bell = new T.Mesh(new T.LatheGeometry(pts, 22) /* (task ST1) round: it had nine flat sides */, mat(F.look.brass, { flatShading: false, metalness: .4, roughness: .25, emissive: '#7a4c10', emissiveIntensity: .4 })); bell.name = 'high-bell'; bell.castShadow = true; swing.add(bell);
  // whoever sings here: their body comes with the art (CT1: `tuner`). The grey stand-in is only for measuring and must be asked for: highwho=1 (HP1-R4)
  const there = new URLSearchParams(location.search).get('highwho') === '1';
  if (there) { const who = new T.Mesh(new T.CapsuleGeometry(F.who.r, F.who.tall - 2 * F.who.r, 3, 7), mat(F.look.who)); who.name = 'high-who-standin'; who.position.set(F.who.at[0], F.who.at[1] + F.who.tall / 2, F.who.at[2]); who.castShadow = true; root.add(who); }

  const mouth = new T.Vector3(B.from[0], B.from[1] - B.rope - B.r * .9, B.from[2]), last = new T.Vector3(), now = new T.Vector3(); let t = 0, ax = 0, az = 0, vx = 0, vz = 0, had = false, inIt = false;
  const api = {
    root, form: F, ground: highGround(F, .3, 1.5, .1, () => there), rings: 0,
    tick(dt: number) {
      if (dt <= 0) return; t += dt; const h = o.him?.() ?? null;
      if (h) { now.set(h.x, h.y, h.z); const d = Math.hypot(h.x - mouth.x, h.z - mouth.z), hit = d < B.r + (inIt ? .5 : .2) /* once in, he has to go well clear before it rings again (HP1-R5) */ && h.y < mouth.y + .2 && h.y + 1.5 > mouth.y - B.r;
        if (hit && !inIt) { const s = had ? Math.min(6, Math.hypot(now.x - last.x, now.z - last.z) / dt) : 1; if (s > .3) { const k = Math.min(1, .25 + s / 5), l = Math.max(d, .05); vx += (mouth.x - h.x) / l * k * 4.2; vz += (mouth.z - h.z) / l * k * 4.2; api.rings++; o.onRing?.(k, mouth.clone()); } }
        inIt = hit; last.copy(now); had = true; }
      // a pendulum that takes its time; still, it only turns a little on its rope, and that is the glint seen from the court
      vx += (-ax * 18 - vx * .55) * dt; vz += (-az * 18 - vz * .55) * dt; ax += vx * dt; az += vz * dt; swing.rotation.set(-az, 0, ax); bell.rotation.y = Math.sin(t * .4) * 1.4;
    },
  };
  return api;
}
