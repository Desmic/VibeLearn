// (task JG1, the whole file) What a jump and a glide do at every place of the first level, flown by the game's own src/kit/leap.ts in plain node.
//   node tools/leap-table.mjs [--set height=1.4 --set glide.sink=.9 ...] [--solids <file>] [--json <file>] [--curves <file>]
// --set      any number of LEAP_FEEL (src/worlds/first-words-leap.ts), to see what another feel would open or shut
// --solids   what a game window wrote (tools/probes/jg1-look.mjs, `solids.json`): every solid, region and drawn height. Without it the ground is read from the source.
// --curves   height and distance over time as data (tools/probes/jg1-curves.py draws them)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const root = new URL('../', import.meta.url), A = process.argv.slice(2), opt = n => { const i = A.indexOf('--' + n); return i < 0 ? null : A[i + 1]; }, src = f => readFileSync(new URL(f, root), 'utf8');
const load = async f => import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(src(f))).toString('base64'));
// (the problems stand in a file of their own once first-words-play.ts is split; that one then imports others, which a data: address cannot follow)
const PROBLEMS = ['src/worlds/first-words-play-problems.ts', 'src/worlds/first-words-play.ts'].find(f => existsSync(new URL(f, root)));
const [K, D, P, I] = await Promise.all(['src/kit/leap.ts', 'src/worlds/first-words-leap.ts', PROBLEMS,'src/worlds/first-words-inward.ts'].map(load));
// (the beds stand in a file that imports others: only their own lines are read)
const bedText = /export const OA_BEDS[^=]*=\s*(\[[\s\S]*?\n\]);/.exec(src('src/worlds/first-words-city.ts'))[1], BEDS = (0, eval)(bedText);
const F = structuredClone(D.LEAP_FEEL); A.forEach((a, i) => { if (a !== '--set') return; const [k, v] = A[i + 1].split('='), ks = k.split('.'); let o = F; for (const q of ks.slice(0, -1)) o = o[q]; if (!(ks.at(-1) in o)) throw Error('no such number: ' + k); o[ks.at(-1)] = +v; });
const WALK = 3.15, n1 = v => v.toFixed(1), n2 = v => v.toFixed(2);

// ── the ground ──
const seen = opt('solids') && existsSync(opt('solids')) ? JSON.parse(readFileSync(opt('solids'), 'utf8')) : null;
const beds = BEDS.map(b => ({ x: [Math.max(-9, b.x[0]), b.x[1]], z: b.z, top: D.LEAP_FLOOR + b.h + +/OA_BED_SOIL = ([.\d]+)/.exec(src('src/worlds/first-words-city.ts'))[1] /* (task ST1) */ })), low = [...D.LEAP_RAILS, ...beds];
const asBox = l => ({ minX: l.x[0], maxX: l.x[1], minZ: l.z[0], maxZ: l.z[1] });
function groundFor(solved = [], shell = false) {
  const blocks = P.PLAY_PROBLEMS.filter(p => p.block[1] > p.block[0] && !solved.includes(p.id)).map(p => ({ minX: p.block[0], maxX: p.block[1], minZ: p.block[2], maxZ: p.block[3] }));
  const gate = [{ minX: -2.3, maxX: -1.2, minZ: -5.3, maxZ: -3.5 }, { minX: 3.4, maxX: 4.5, minZ: -5.3, maxZ: -3.5 }];   // (the arch's legs: facade.ts, the plain portal's; the drawn one's come from a solids file)
  const boxes = [...(seen ? seen.boxes : [...low.map(asBox), ...gate]), ...blocks], circles = [...(seen ? seen.circles : [])];
  if (shell) for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2; circles.push({ x: .3 + Math.cos(a) * 6.5, z: 2.6 + Math.sin(a) * 6.5, r: .4 }); }
  const discs = []; if (solved.includes('gap')) { const W = I.INWARD_WAY, pl = W.pool; discs.push({ x: P.PLAY_GAP_FAR[0], z: P.PLAY_GAP_FAR[2], r: 2.4 }, ...[...W.path, ...W.path2, [2.5, -36.4, 1.4], [2.5, -41.2, 1.3]].map(([x, z, r]) => ({ x, z, r })), { x: W.seal.centre[0], z: W.seal.centre[1], r: W.seal.r - .2 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = (pl.r + pl.rim) / 2 + .05; discs.push({ x: pl.at[0] + Math.cos(a) * rr, z: pl.at[1] + Math.sin(a) * rr, r: (pl.rim - pl.r) / 2 + .1 }); } }
  return K.buildGround({ floor: D.LEAP_FLOOR, rects: [D.LEAP_COURT], discs: () => discs, solids: () => ({ boxes, circles }), low, posts: D.LEAP_POSTS, ...D.LEAP_BODY, home: D.LEAP_HOME,
    holds: () => D.LEAP_HOLDS.filter(h => !solved.includes(h.until)), calm: () => D.LEAP_CALM.filter(c => solved.includes(c.until)), roof: shell ? (x, z) => { const d = Math.hypot(x - .3, z - 2.6); return d < 6.2 ? Math.sqrt(6.2 ** 2 - d * d) - 1 : null; } : undefined });
}
/** he runs from one point toward another; whatever stops him he leaps at; `open`: he goes on asking in the air */
function fly(t, open, shell) {
  const W = groundFor(t.solved, shell), leap = K.buildLeap({ feel: F, world: W, stand: D.LEAP_FLOOR }), dt = 1 / 60, tops = new Set(), out = { leaps: 0, backs: 0, high: 0, far: 0, tops, land: [] }; let x = t.from[0], z = t.from[1], vx = 0, vz = 0, asked = 0, was = 'foot', blocked = 0;
  if (t.from[2]) leap.down(t.from[2]);
  for (let s = 0; s < 14; s += dt) {
    let dx = t.to[0] - x, dz = t.to[1] - z; const l = Math.hypot(dx, dz); if (l < .4 && !leap.up) break; dx /= l; dz /= l; const y = leap.pose.stand || D.LEAP_FLOOR; let press = false;
    if (!leap.up) { const nx = x + dx * WALK * dt, nz = z + dz * WALK * dt, u = W.under(nx, nz, y + F.step); if (u !== null && u >= y - F.step && W.free(nx, nz, u)) { x = nx; z = nz; vx = dx * WALK; vz = dz * WALK; blocked = 0; } else { blocked += dt; if (blocked > .05) { press = true; blocked = -.4; out.leaps++; vx = dx * WALK; vz = dz * WALK; } } }
    if (press) asked = open ? 99 : .2; else asked = leap.up ? asked - dt : 0;
    const p = leap.tick(dt, { x, z, vx, vz, push: { x: dx, z: dz }, on: true }, { pressed: press, held: asked > 0 }); if (p.up) { x = p.x; z = p.z; }
    if (process.env.JG1_LOG && t.solved?.includes('gap') && (p.state !== was || p.landed)) console.log('      ', n2(s), was, '->', p.state, n2(x), n2(p.y), n2(z));
    if (p.state === 'back' && was !== 'back') out.backs++; was = p.state; if (p.landed) { x = p.x; z = p.z; out.land.push([+n2(x), +n2(p.y), +n2(z)]); if (p.y > D.LEAP_FLOOR + .1) tops.add(n2(p.y - D.LEAP_FLOOR)); }
    out.high = Math.max(out.high, p.y - D.LEAP_FLOOR); out.far = Math.max(out.far, W.outside(x, z).d); if (out.backs > 1) break;
  }
  out.at = [+n1(x), +n1(leap.pose.y - D.LEAP_FLOOR), +n1(z)]; out.there = Math.hypot(t.to[0] - x, t.to[1] - z) < .6; out.up = leap.up; return out;
}
const told = r => `${r.leaps ? r.leaps + (r.leaps > 1 ? ' leaps' : ' leap') : 'nothing in his way'}${r.tops.size ? ', stands on ' + [...r.tops].join(' and ') + ' m' : ''}${r.far > .3 ? `, ${n1(r.far)} m out over the air` : ''}${r.backs ? ', brought back' : ''}; ${r.up ? 'still up after 14 s' : r.there ? 'gets there' : 'ends'} at x ${r.at[0]}, z ${r.at[2]}${r.at[1] > .1 ? `, ${r.at[1]} m up` : ''}`;

// ── the curves ──
function curve(speed, { hold, height = 0, low = false, push = 1 }) {
  const W = { under: x => x < 0 ? height : 0, free: () => true }, leap = K.buildLeap({ feel: F, world: W, stand: height }), dt = 1 / 120, pts = []; let t = 0;
  leap.tick(1e-6, { x: -.01, z: 0, vx: speed, vz: 0, push: { x: push, z: 0 }, on: true }, { pressed: true, held: true });
  for (; t < 60; t += dt) { const p = leap.tick(dt, { x: 0, z: 0, vx: speed, vz: 0, push: { x: push, z: 0 }, on: true }, { pressed: false, held: hold > t, low: low && t >= .1 }); pts.push([+t.toFixed(3), +p.x.toFixed(3), +p.y.toFixed(3), p.state, +p.lensY.toFixed(3)]); if (!p.up) break; }
  const top = Math.max(...pts.map(q => q[2])); return { pts, top: top - height, secs: t, reach: pts.at(-1)[1], hang: pts.filter(q => q[2] > top - .1).length * dt };
}
const C = { 'a jump, walking (3.15 m/s)': curve(3.15, { hold: .25 }), 'a jump on the spot': curve(0, { hold: .25, push: 0 }), 'a short tap of a key': curve(3.15, { hold: .1, low: true }), 'a jump at a run (5 m/s)': curve(5, { hold: .25 }), 'a jump kept: he opens': curve(3.15, { hold: 99 }), 'the same at 5 m/s': curve(5, { hold: 99 }), 'off a rail (.85 m), open': curve(3.15, { hold: 99, height: .85 }), 'off 4.5 m, open': curve(3.15, { hold: 99, height: 4.5 }), 'off 9 m, open': curve(3.15, { hold: 99, height: 9 }) };
console.log('THE FEEL (src/kit/leap.ts, a level place, full push)\n  ' + 'what'.padEnd(30) + 'rises  in the air  within 10 cm of the top  goes');
for (const [k, c] of Object.entries(C)) console.log('  ' + k.padEnd(30) + `${n2(c.top)} m   ${n2(c.secs)} s       ${n2(c.hang)} s                 ${n1(c.reach)} m`);
{ const runs = [20, 30, 60, 144].map(f => { const L = K.buildLeap({ feel: F, world: { under: () => 0, free: () => true }, stand: 0 }), w = { x: 0, z: 0, vx: 3.15, vz: 0, push: { x: 1, z: 0 }, on: true }; let hi = 0, p, t = 0; p = L.tick(1 / f, w, { pressed: true, held: true }); while (p.up && t < 20) { hi = Math.max(hi, p.y); p = L.tick(1 / f, w, { pressed: false, held: true }); t += 1 / f; } return `${f} a second: ${n2(hi)} m up, ${n2(p.x)} m along`; }); console.log('  the same kept jump at different frame rates: ' + runs.join('; ')); }

console.log(`\nTHE PLACES (ground from ${seen ? opt('solids') : 'the source: src/facade.ts, OA_BEDS, PLAY_PROBLEMS, INWARD_WAY; drawn heights not measured'})`);
const table = D.LEAP_PLACES.map(p => { const runs = (p.try ?? []).map(t => ({ ...t, jump: fly(t, false, p.id === 'the shell'), glide: fly(t, true, p.id === 'the shell') }));
  console.log(`\n${p.id.toUpperCase()}  (owner ${p.owner})  ${p.what}`); for (const r of runs) { console.log(`  from x ${r.from[0]}, z ${r.from[1]} toward x ${r.to[0]}, z ${r.to[1]}${r.solved ? ' (' + r.solved.join(', ') + ' solved)' : ''}`); console.log('    jump   ' + told(r.jump)); console.log('    glide  ' + told(r.glide)); }
  console.log(`  would break: ${p.breaks}\n  opens, with nothing in it: ${p.empty}\n  out of the world: ${p.out}\n  answer: ${p.answer}. ${p.propose}`); return { ...p, runs }; });
if (seen) { console.log(`\nWHAT STANDS IN THE COURT (${seen.boxes.length} boxes, ${seen.circles.length} round things; the drawn height over the paving)`); const W = groundFor(['dark', 'door']); for (const b of seen.boxes) if (b.h !== undefined && b.maxX > -9.5 && b.minX < 9.5 && b.maxZ > -12.5 && b.minZ < 10.5) { const mx = (b.minX + b.maxX) / 2, mz = (b.minZ + b.maxZ) / 2, t = W.under(mx, mz, 3); console.log(`  box x ${n2(b.minX)} to ${n2(b.maxX)}, z ${n2(b.minZ)} to ${n2(b.maxZ)}: drawn ${n2(b.h)} m; the leap takes it as ${t !== null && t > D.LEAP_FLOOR + .05 ? n2(t - D.LEAP_FLOOR) + ' m' : 'a wall'}`); } for (const c of seen.circles) if (c.h !== undefined && Math.abs(c.x) < 9.5 && c.z > -12.5 && c.z < 10.5) console.log(`  round x ${n2(c.x)}, z ${n2(c.z)}, r ${n2(c.r)}: drawn ${n2(c.h)} m; the leap takes it as a wall`); }
if (opt('json')) writeFileSync(opt('json'), JSON.stringify(table.map(t => ({ ...t, runs: t.runs.map(r => ({ ...r, jump: { ...r.jump, tops: [...r.jump.tops] }, glide: { ...r.glide, tops: [...r.glide.tops] } })) })), null, 1));
if (opt('curves')) writeFileSync(opt('curves'), JSON.stringify({ feel: F, curves: Object.fromEntries(Object.entries(C).map(([k, c]) => [k, c])) }));
