import * as T from 'three';

// (task FM1, V1-19: this whole file) What hangs off the court's rim, near enough to be passed by the film's lens: a clump of real leaves round a dark heart, and a
// small five-petalled flower. Both fit where the plain ball and the plain bead stood (radius 1 and .14), so they are placed as those were.

const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const make = (pos: number[], nor: number[], col: number[], idx: number[]) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g; };

/** leaves laid over a ball like shingles, their tips hanging and lifting off it; light at the tips, dark where they start; the heart behind them darker still */
export function leafClump(n = 64, seed = 5) {
  const r = rand(seed), pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [], out = new T.Vector3(), down = new T.Vector3(), side = new T.Vector3(), p = new T.Vector3();
  const heart = new T.IcosahedronGeometry(.74, 1), h = heart.getAttribute('position'); for (let i = 0; i < h.count; i++) { p.fromBufferAttribute(h, i); pos.push(p.x, p.y, p.z); p.normalize(); nor.push(p.x, p.y, p.z); col.push(.3, .34, .42); idx.push(i); } heart.dispose();
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + r() * .5, w = Math.sqrt(1 - y * y); out.set(Math.cos(a) * w, y, Math.sin(a) * w);
    down.set((r() - .5) * .9, -1, (r() - .5) * .9).addScaledVector(out, -down.dot(out)).normalize(); side.crossVectors(out, down).normalize();
    const L = .42 + r() * .24, W = .15 + r() * .07, lift = .1 + r() * .2, shade = .78 + r() * .34, b = pos.length / 3;
    // along the leaf: its start, its widest, two thirds, its tip; the middle rib lies lower than the edges
    for (const [u, wide, up, c] of [[0, .15, 0, .5], [.34, 1, .55, .8], [.7, .72, .95, 1.02], [1, 0, .8, 1.22]] as const) for (const s of [-1, 0, 1]) {
      p.copy(out).multiplyScalar(.76 + lift * up + (s ? .045 : 0)).addScaledVector(down, (u - .3) * L).addScaledVector(side, s * wide * W); pos.push(p.x, p.y, p.z);
      p.copy(out).addScaledVector(side, s * .45).addScaledVector(down, (u - .4) * .5).normalize(); nor.push(p.x, p.y, p.z); const k = c * shade * (s ? 1 : .86); col.push(k, k, k * (1.04 - u * .16)); }
    for (let j = 0; j < 3; j++) for (let s = 0; s < 2; s++) { const q = b + j * 3 + s; idx.push(q, q + 3, q + 1, q + 1, q + 3, q + 4); }
  }
  return make(pos, nor, col, idx);
}
/** a flower: five round petals laid open, a pale heart */
export function lipFlower(R = .15) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [], tilt = new T.Vector3();
  for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) { const a = (i + k * .5) / 5 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), b = pos.length / 3, S = R * (k ? .62 : 1), up = k ? R * .2 : 0;   // (two rings, so it is a flower from every side)
    for (const [u, v, y, l] of [[0, 0, .1, .8], [.5, -.36, .24, .95], [.92, -.24, .3, 1.12], [1.04, 0, .22, 1.18], [.92, .24, .3, 1.12], [.5, .36, .24, .95]] as const) { pos.push((c * u - s * v) * S, y * S + up, (s * u + c * v) * S); tilt.set(c * .35, 1, s * .35).normalize(); nor.push(tilt.x, tilt.y, tilt.z); col.push(l, l, l); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 3, b + 4, b, b + 4, b + 5); }
  return make(pos, nor, col, idx);
}
