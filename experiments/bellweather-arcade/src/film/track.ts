import * as T from 'three';

// (task FL1) A camera track through timed keys: positions, aims and lens widths on smooth curves (Catmull-Rom with the
// keys' own times, so a key that comes sooner pulls the lens faster through it). Game-agnostic.

export interface TrackKey { t: number; p: T.Vector3; l: T.Vector3; fov: number; roll: number }

/** a value on a Catmull-Rom curve through (t, v) keys, as a cubic Hermite with time-aware tangents */
function herm(t0: number, t1: number, t: number, p0: number, p1: number, m0: number, m1: number) {
  const h = t1 - t0, s = h > 0 ? (t - t0) / h : 0, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * h * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * h * m1;
}
const slope = (ta: number, tb: number, a: number, b: number) => tb > ta ? (b - a) / (tb - ta) : 0;

/** where the lens is at `t` (clamped to the track's ends) */
export function sampleTrack(keys: TrackKey[], t: number, out: { p: T.Vector3; l: T.Vector3; fov: number; roll: number }) {
  const n = keys.length;
  if (t <= keys[0].t || n === 1) { out.p.copy(keys[0].p); out.l.copy(keys[0].l); out.fov = keys[0].fov; out.roll = keys[0].roll; return out; }
  if (t >= keys[n - 1].t) { const k = keys[n - 1]; out.p.copy(k.p); out.l.copy(k.l); out.fov = k.fov; out.roll = k.roll; return out; }
  let i = 0; while (i < n - 2 && keys[i + 1].t <= t) i++;
  const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(n - 1, i + 2)];
  const comp = (get: (k: TrackKey) => number) => {
    const mb = i === 0 ? slope(b.t, c.t, get(b), get(c)) : slope(a.t, c.t, get(a), get(c));
    const mc = i + 2 >= n ? slope(b.t, c.t, get(b), get(c)) : slope(b.t, d.t, get(b), get(d));
    return herm(b.t, c.t, t, get(b), get(c), mb, mc);
  };
  out.p.set(comp(k => k.p.x), comp(k => k.p.y), comp(k => k.p.z));
  out.l.set(comp(k => k.l.x), comp(k => k.l.y), comp(k => k.l.z));
  out.fov = comp(k => k.fov); out.roll = comp(k => k.roll);
  return out;
}
