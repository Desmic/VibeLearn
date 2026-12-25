// (task ST4, V5-41: this whole file) The boats far out on the wall of water, as shapes: a hull with a sheer, a sail with a belly, seams and a jib,
// and a wake of torn foam. They were a bare flat triangle with ruled white lines behind it. Geometry only; who sails and where is the court's.
import * as T from 'three';

const shaped = (p: number[], c: number[], id: number[]) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(id); g.computeVertexNormals(); return g; };

/** main sail and jib on a mast at x 0 .. .5, the bow toward +x; tones only, the sail's own colour comes from its instance */
export function boatSail(len: number, mast: number) {
  const p: number[] = [], c: number[] = [], id: number[] = [];
  const cloth = (rows: number, cols: number, edge: (v: number) => [number, number, number, number], belly: number, dim: number) => { const o = p.length / 3;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const v = i / rows, u = j / cols, [x0, y0, x1, y1] = edge(v), swell = Math.sin(Math.PI * Math.min(1, u * .8 + .1)) * (1 - v * .55);
      p.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, belly * swell); const seam = i % 3 === 0 && i > 0 && i < rows ? .74 : 1, tone = dim * (.66 + .5 * swell + .1 * v) * seam; c.push(Math.min(1.15, tone * 1.04), tone, tone * .98 + .03); }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = o + i * (cols + 1) + j; id.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1); } };
  cloth(15, 8, v => [.3, 2 + (mast - 2.6) * v, .3 - len * .56 * Math.pow(1 - v, .72) - .5, 2.3 + (mast - 2.2) * v - (1 - v) * .3 + Math.sin(v * Math.PI) * .5], len * .12, 1);
  cloth(9, 5, v => [len * .5 * (1 - v) + .5, 1.6 + mast * .8 * v, .6 + len * .06 * (1 - v), 1.9 + mast * .8 * v], -len * .07, .92);
  return shaped(p, c, id);
}

/** a slim open hull: high at the bow, a dark waterline, the inside in shade */
export function boatHull(len: number, depth: number, beam: number) {
  const p: number[] = [], c: number[] = [], id: number[] = [], N = 14, ring = [[1, 1], [.86, .35], [.4, -.45], [-.4, -.45], [-.86, .35], [-1, 1], [-.78, .74], [0, .5], [.78, .74]];
  for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, w = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), u > 0 ? 1.8 : 3.2)), .7), sheer = depth * (.25 + .95 * Math.pow(Math.max(0, u), 2.2) + .4 * Math.pow(Math.max(0, -u), 3));
    ring.forEach(([z, y], k) => { p.push(u * len / 2 + (y > 0 ? .5 * u * y : 0), y > 0 ? (depth * .55 + sheer) * y : depth * y, z * w * beam / 2); const t = k > 5 ? .5 : y < 0 ? .42 : y < .5 ? .78 : 1.06; c.push(t, t * .96, t * .95); }); }
  const M = ring.length; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; id.push(a, b, a + M, b, b + M, a + M); }
  return shaped(p, c, id);
}

/** the wake seen from far off: two arms and a churned middle laid in short torn dabs, the boat at the right edge */
export function boatWake() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192; const g = cv.getContext('2d')!; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const dab = (x: number, y: number, l: number, h: number, turn: number, a: number) => { g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-l / 2, 0); g.quadraticCurveTo(-l * .1, -h * (.6 + r() * .6), l / 2, -h * .1); g.quadraticCurveTo(l * .1, h * (.5 + r() * .7), -l / 2, 0); g.fill(); g.restore(); };
  for (let i = 0; i < 260; i++) { const k = Math.pow(r(), 1.3), x = 500 - k * 480, arm = r() < .72, sd = r() < .5 ? -1 : 1, open = 5 + 74 * Math.pow(k, .8), y = 96 + (arm ? sd * open + (r() - .5) * (4 + 26 * k) : (r() - .5) * open * 1.1); dab(x, y, 12 + r() * 34 * (1 - k * .4), 2 + r() * 5 * (1 - k * .5), arm ? -sd * .13 : 0, (1 - k) * (arm ? .95 : .5) * (.5 + .5 * r())); }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
