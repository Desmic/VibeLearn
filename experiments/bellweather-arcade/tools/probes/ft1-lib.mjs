// (task FT1) Shared by ft1-plot, ft1-page and ft1-body: the stride and its numbers read from src as they stand, today's walk (main.ts 888), the moves they are tried on, and the reader of ft1-motion.patch.txt.
import { stripTypeScriptTypes } from 'node:module'; import { readFileSync } from 'node:fs'; import path from 'node:path';
export const G = path.resolve(import.meta.dirname, '../..'), OUT = path.resolve(G, '../../_scratch_review/ft1');
const plain = f => stripTypeScriptTypes(readFileSync(path.join(G, f), 'utf8'), { mode: 'transform' }).replace(/^\s*import .*$/gm, '').replace(/^export /gm, '');
/** today's walk as main.ts makes it: full speed at once, the heading eased after it (`walls` as for the stride: none here) */
const todaySrc = `function createToday() {
  let speed = 0; const o = { dx: 0, dz: 0, dist: 0, heading: 0, speed: 0, vx: 0, vz: 0, state: 'rest' };
  return { step(dt, p, heading) {
      const on = p && p.amount > 0, k = !on ? 0 : p.key ? (p.limit ? .45 : 1) : p.amount >= .55 ? 1 : Math.max(.4, p.amount / .55 * .6), l = on ? Math.hypot(p.x, p.z) : 1;
      speed = 3.15 * k; o.vx = on ? p.x / l * speed : 0; o.vz = on ? p.z / l * speed : 0; o.dx = o.vx * dt; o.dz = o.vz * dt; o.dist = speed * dt; o.speed = speed; o.state = on ? 'go' : 'rest';
      if (on) { const a = Math.atan2(-p.x, -p.z) - heading; heading += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 10); } o.heading = heading; return o; },
    took() {}, still() { speed = 0; }, get speed() { return speed; } };
}`;
/** the source both walks are made of, for a page: createStride, STRIDE, STRIDE_SPEEDS, createToday */
export const source = () => `${plain('src/kit/stride.ts')}\n${plain('src/worlds/first-words-stride.ts')}\n${todaySrc}`;
export const walks = async () => import('data:text/javascript,' + encodeURIComponent(source() + '\nexport { createStride, STRIDE, STRIDE_SPEEDS, createToday };'));

/** the blocks of ft1-motion.patch.txt laid over a source (`stop` false: the gaits only); stops when one does not fit */
export const patched = (src, stop = true) => { let s = src.replace(/\r\n/g, '\n'); const text = readFileSync(path.join(G, 'tools/probes/ft1-motion.patch.txt'), 'utf8').replace(/\r\n/g, '\n');
  for (const m of text.matchAll(/^<<<<( stop)?\n([\s\S]*?)\n====\n([\s\S]*?)\n>>>>$/gm)) { if (m[1] && !stop) continue; m.shift(); if (s.split(m[1]).length !== 2) throw Error('does not stand exactly once: ' + m[1].slice(0, 90)); s = s.replace(m[1], () => m[2]); } return s; };

const N = amount => ({ x: 0, z: -1, amount }), E = amount => ({ x: 1, z: 0, amount }), S = amount => ({ x: 0, z: 1, amount }), key = p => ({ ...p, key: true });
/** the moves: what the hand does at t (s). `from` is when the interesting part begins */
export const MOVES = [
  { id: 'start', name: 'Start: stick to the rim', secs: 1.4, from: .2, hand: t => t < .2 ? null : N(1) },
  { id: 'stop', name: 'Stop: let go at a run', secs: 1.2, lead: 2, from: .2, hand: t => t < .2 ? N(1) : null },
  { id: 'quarter', name: 'A quarter turn at a run', secs: 1.4, lead: 2, from: .2, hand: t => t < .2 ? N(1) : E(1) },
  { id: 'reverse', name: 'Thrown right round', secs: 1.4, lead: 2, from: .2, hand: t => t < .2 ? N(1) : S(1) },
  { id: 'slow', name: 'A slow push to the rim', secs: 3, from: .2, hand: t => t < .2 ? null : N(Math.min(1, .02 + (t - .2) / 2.2)) },
  { id: 'key', name: 'A key: tapped, then held', secs: 3, from: .2, hand: t => (t >= .2 && t < .29) || t >= 1 ? key(N(1)) : null },
];
/** one move on one walk: a row a frame, [t, amount, speed over the ground, x, z, heading, how fast he goes the way he does not face] */
export function run(walk, m, fps = 60) {
  let x = 0, z = 0, h = 0; const rows = [], dt = 1 / fps, lead = Math.round((m.lead ?? 0) * fps);
  for (let i = -lead; i < Math.round(m.secs * fps); i++) { const t = i * dt, p = m.hand(i < 0 ? 0 : t + 1e-9), o = walk.step(dt, p, h, x, z); if (i === 0) x = z = 0;
    x += o.dx; z += o.dz; h = o.heading; walk.took(1, x, z, dt); if (i >= 0) rows.push([t, p?.amount ?? 0, o.dist / dt, x, z, h, Math.max(0, o.dx * Math.sin(h) + o.dz * Math.cos(h)) / dt]); else x = z = 0, walk.took(1, 0, 0, dt); }
  return rows;
}
