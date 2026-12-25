import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// (task ST3: this whole file) The two ribbons along a small bridge of light: a hand high, thin, rolled a little outward at the top, each
// running on past the deck and curling up into a scroll at both ends. Low enough that the eye goes over them to what the bridge leads to.
// Game-agnostic: the caller gives the bridge's middle line, its width, and where the ribbon may stand.

export interface RibbonLook { high: number; under: number; thick: number; lean: number; /** the scroll: its first radius (m), how many turns, how far the ribbon rises in it */ curl: number; turns: number; rise: number; colour: string; glow: number }
export const RIBBON: RibbonLook = { high: .13, under: .1, thick: .035, lean: .05, curl: .3, turns: 1.3, rise: -.055, colour: '#fff0d4', glow: .42 };

/** both ribbons of one bridge, as one geometry */
export function ribbonEdges(curve: T.Curve<T.Vector3>, width: number, look: Partial<RibbonLook> = {}) {
  const L = { ...RIBBON, ...look }, up = new T.Vector3(0, 1, 0), parts: T.BufferGeometry[] = [], N = 28, C = 40;
  const across = (u: number) => new T.Vector3().crossVectors(up, curve.getTangent(u)).setY(0).normalize();
  for (const s of [-1, 1]) {
    // its line on the ground: the scroll at the beginning (from its heart outward), the deck's edge, the scroll at the end
    const line: { p: T.Vector3; out: T.Vector3; h: number; low: number }[] = [];
    const scroll = (end: 0 | 1) => { const o = across(end).multiplyScalar(s), on = curve.getTangent(end).setY(0).normalize().multiplyScalar(end ? 1 : -1), at = curve.getPoint(end).addScaledVector(o, width / 2), r: typeof line = [];
      // (it turns away from the deck: round a middle that lies outside it, the radius growing smaller as it goes in)
      for (let i = 1; i <= C; i++) { const k = i / C, a = k * L.turns * Math.PI * 2, R = L.curl * (1 - .8 * k ** .8), mid = at.clone().addScaledVector(o, L.curl);
        const p = mid.addScaledVector(o, -Math.cos(a) * R).addScaledVector(on, Math.sin(a) * R), out = o.clone().multiplyScalar(Math.cos(a)).addScaledVector(on, -Math.sin(a)); r.push({ p, out, h: L.high + L.rise * k, low: L.under * (1 - k) ** 2 + .01 }); }
      return r; };
    line.push(...scroll(0).reverse());
    for (let i = 0; i <= N; i++) { const o = across(i / N).multiplyScalar(s); line.push({ p: curve.getPoint(i / N).addScaledVector(o, width / 2), out: o, h: L.high, low: L.under }); }
    line.push(...scroll(1));
    // its section: up the inside, over the rolled top, down the outside
    const sec = (q: typeof line[number]) => ([[0, -q.low], [L.lean * .3, q.h * .55], [L.lean, q.h], [L.lean + L.thick, q.h - .008], [L.thick + L.lean * .3, q.h * .5], [L.thick, -q.low]] as const).map(([x, y]) => q.p.clone().addScaledVector(q.out, x).setY(q.p.y + y));
    const S = line.map(sec), M = 6, idx: number[] = [];
    for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = a + M, d = i * M + (j + 1) % M, c = d + M; idx.push(a, b, c, a, c, d); }
    for (const e of [0, (S.length - 1) * M]) for (let j = 1; j + 1 < M; j++) idx.push(e, e + j, e + j + 1);
    const g = new T.BufferGeometry().setFromPoints(S.flat()); g.setIndex(idx); g.computeVertexNormals(); parts.push(g);
  }
  return mergeGeometries(parts);
}
/** the ribbon's stuff: pale, lit by the day, and never darker than its own light leaves it */
export const ribbonMaterial = (look: Partial<RibbonLook> = {}) => { const L = { ...RIBBON, ...look }, m = new T.MeshLambertMaterial({ color: L.colour, emissive: new T.Color(L.colour), emissiveIntensity: L.glow, side: T.DoubleSide }); m.name = 'ribbon-edge'; return m; };

// A seat: one broad ribbon of the terrace's own stone that came up out of the paving when somebody wanted to sit down, rolled over
// behind the back and under at the knees. No legs, no planks. Its top stands `high` where the hips are
export function ribbonSeat(high: number) {
  const line = new T.CatmullRomCurve3([[-.74, .9], [-.7, 1.0], [-.58, 1.02], [-.47, .86], [-.36, .6], [-.2, high - .03], [.08, high - .045], [.32, high - .005], [.43, high - .07], [.4, high - .21], [.24, .12], [.02, -.04]].map(([z, y]) => new T.Vector3(0, y, z)), false, 'centripetal');
  const N = 40, M = 26, half = .86, thick = .055, P: T.Vector3[] = [], U: number[][] = [], idx: number[] = [], pts = line.getPoints(N), tan = pts.map((_, i) => line.getTangent(i / N));
  for (const f of [1, -1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const x = j / M * 2 - 1, k = i / N, back = Math.max(0, 1 - k / .42), low = 1 - .34 * back * x * x, round = 1 - .1 * back * x * x, edge = Math.max(0, 1 - Math.pow(Math.abs(x), 14)), n = tan[i];
    const w = f * thick * .5 * edge, y = (pts[i].y + n.z * w) * low + .02 * x * x * (k > .4 && k < .75 ? 1 : 0), z = pts[i].z - n.y * w - .1 * x * x * back * -1; P.push(new T.Vector3(x * half * round, y, z)); U.push([k, x, f]); }
  const W = M + 1, F = (N + 1) * W; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * W + j; idx.push(q, q + W, q + 1, q + 1, q + W, q + W + 1, F + q, F + q + 1, F + q + W, F + q + 1, F + q + W + 1, F + q + W); }
  const g = new T.BufferGeometry().setFromPoints(P); g.setIndex(idx); g.computeVertexNormals(); const a = new T.Color('#f2dcc2'), e = new T.Color('#fff0d6'), sh = new T.Color('#c79aa6'), c = new T.Color();
  const col: number[] = []; P.forEach(({ y }, i) => { const k = c.copy(a).lerp(sh, .75 * T.MathUtils.clamp(1 - y / .4, 0, 1)).lerp(e, U[i][0] < .14 || Math.abs(U[i][1]) > .94 ? .8 : 0).lerp(sh, .16 * (.5 + .5 * Math.sin(U[i][0] * 46 + U[i][1] * 3)) ** 3); col.push(k.r, k.g, k.b); }); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.name = 'ribbon-seat'; m.castShadow = m.receiveShadow = true; return m;
}
