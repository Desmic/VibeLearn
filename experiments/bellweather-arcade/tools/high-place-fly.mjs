// (task HP1, the whole file) The way up and the ways off the high place, flown in plain node by the game's own leap (src/kit/leap.ts), its feel, winds and
// holds, over HIGH_FORM's own ground. A pilot pushes and asks as a careful hand would; it is no hand.   node tools/high-place-fly.mjs
import { readFileSync } from 'node:fs'; import { stripTypeScriptTypes } from 'node:module'; process.removeAllListeners('warning');
const root = new URL('../', import.meta.url), src = f => readFileSync(new URL(f, root), 'utf8'), load = f => import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(src(f))).toString('base64'));
// (24 Dec) with the court's own solids, read off src/facade.ts: without them this flew through a bed that stops him in the game (HP1-1).  --mend: JG1's leap with the change I propose, in memory only
const at = t => import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(t)).toString('base64')), OLD = '!all.some(l => share(b, l) > .6)'; let leapTs = src('src/kit/leap.ts');
if (process.argv.includes('--mend')) { if (leapTs.split(OLD).length !== 2) throw Error('leap.ts has moved on: ' + OLD); leapTs = leapTs.replace(OLD, 'all.reduce((s, l) => s + share(b, l), 0) <= .6'); }
const SOLID = [...src('src/facade.ts').matchAll(/\{minX:(-?[\d.]+),maxX:(-?[\d.]+),minZ:(-?[\d.]+),maxZ:(-?[\d.]+)\}/g)].map(m => ({ minX: +m[1], maxX: +m[2], minZ: +m[3], maxZ: +m[4] })).filter(b => b.maxX - b.minX < 20 && b.maxZ - b.minZ < 25);
console.log('solids read:', SOLID.length, JSON.stringify(SOLID.filter(b => b.maxX > 4 && b.minZ < 0)));
const [H, K, L] = await Promise.all([load('src/worlds/first-words-high-place.ts'), at(leapTs), load('src/worlds/first-words-leap.ts')]), F = H.HIGH_FORM, g = H.highGround();
const BEDS = [{ x: [4.6, 7.85], z: [-6.13, -2.31], top: .68 }, { x: [7.9, 8.72], z: [-6.5, -1.8], top: .63 }], done = new Set();
const world = holds => K.buildGround({ floor: L.LEAP_FLOOR, rects: [L.LEAP_COURT], discs: () => [], solids: (x, z, R) => ({ boxes: SOLID.filter(b => x > b.minX - R && x < b.maxX + R && z > b.minZ - R && z < b.maxZ + R), circles: [] }), ...L.LEAP_BODY, home: L.LEAP_HOME, low: [...L.LEAP_RAILS, ...BEDS], more: g, roof: g.roof, holds: () => done.has('dark') ? [] : holds, calm: () => L.LEAP_CALM.filter(c => done.has(c.until)) });
const DT = 1 / 60, f2 = v => +v.toFixed(2);
function fly(height, legs, { holds = L.LEAP_HOLDS, open = false, secs = 40 } = {}) {   // legs: [x, z, top?] one after the other; open: he keeps asking and pushes toward the last
  const feel = structuredClone(L.LEAP_FEEL); feel.height = height; const W = world(holds), start = legs[0]; let x = start[0], z = start[1], i = 1, rest = 0, ask = 0, jumps = 0, back = 0, t = 0, log = [], stuck = 0, was = 'foot';
  const leap = K.buildLeap({ feel, world: W, stand: start[2] ?? .13 });
  for (; t < secs && i < legs.length; t += DT) {
    const [tx, tz, ty] = legs[i], dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz), s = open ? 1 : Math.min(1, d / .4), push = d > .05 ? { x: dx / d * s, z: dz / d * s } : { x: 0, z: 0 }; let pressed = false;
    if (open && i < legs.length - 1 && d < 1.2) { i++; continue; }
    if (!leap.up) { rest += DT; if (!open && Math.abs(leap.pose.stand - ty) < .05 && d < .45) { log.push([i, f2(t)]); i++; rest = 0; continue; } if (rest > .2) { if (open && jumps) break; pressed = true; jumps++; ask = 0; rest = 0; } }
    ask += DT; const p = leap.tick(DT, { x, z, vx: 0, vz: 0, push, on: true }, { pressed, held: open || ask < .18 }); x = p.x; z = p.z; if (p.state === 'back' && was !== 'back') back++; was = p.state; if (jumps > 60) break;
  }
  return { there: i >= legs.length, t: f2(t), jumps, back, at: [f2(x), f2(leap.pose.y), f2(z)], log };
}
const way = [[6.9, -1.6, .13], [7.1, -2.75, .68], ...[...F.lips, F.floor].map(s => [s.at[0], s.at[2], s.at[1]])]; way[way.length - 1] = [11.5, -1.6, F.floor.at[1]];
const up = {}; for (const h of [.9, 1.0, 1.1, 1.2, 1.4]) { up[h] = fly(h, way); console.log(`up, jump ${h}:`, JSON.stringify(up[h])); }
const top = [11.5, -1.6, F.floor.at[1]];
for (const [n, x, z] of [['south-west corner', -8, 9], ['south-east corner', 8, 9], ['where he starts', -1.2, 5.6], ['the great tree', -7, -1], ['straight out over the clouds', 30, -1.6]]) { const r = fly(1.2, [top, [x, z]], { open: true }); console.log(`off to ${n} (${x}, ${z}): lands`, r.at.join(', '), `in ${r.t} s`, r.back ? 'BROUGHT BACK' : ''); }
console.log('while the dark stands:'); const wide = [{ ...L.LEAP_HOLDS[0], x: [-16, 18] }];
for (const [n, h] of [['as JG1 has it', L.LEAP_HOLDS], ['the hold drawn out to x -16 and 18', wide]]) for (const [m, legs] of [['at the back court', [top, [6, -11]]], ['at the gap\'s landing', [top, [2.5, -19.5]]], ['round the east side', [top, [10.6, -8], [7, -10.5]]]]) { const r = fly(1.2, legs, { open: true, holds: h }); console.log(`  ${n}, ${m}: comes down`, r.at.join(', '), `in ${r.t} s`, r.at[2] < -6.3 ? 'PAST THE DARK' : 'held', r.back ? 'brought back' : ''); }
done.add('dark'); for (const [m, legs] of [['at the gap\'s landing', [top, [2.5, -19.5]]], ['far past it', [top, [2.5, -40]]]]) { const r = fly(1.2, legs, { open: true }); console.log(`dark lit, gap unsolved, ${m}: comes down`, r.at.join(', '), `in ${r.t} s`, r.at[2] < -12 ? 'OVER THE GAP' : 'held', r.back ? 'brought back' : ''); }
// the first view: where each part of it stands against the water's crest (half-size pixels of the 1920x1080 still; crest read off it by eye)
const c = [-1.521, 2.055, 11.421, -.341, .01], TAN = Math.tan(26 * Math.PI / 180), px = p => { const dx = p[0] - c[0], dy = p[1] - c[1], dz = p[2] - c[2], fx = -Math.sin(c[3]), fz = -Math.cos(c[3]), f = dx * fx + dz * fz, s = -dx * fz + dz * fx, D = f * Math.cos(c[4]) + dy * Math.sin(c[4]), U = dy * Math.cos(c[4]) - f * Math.sin(c[4]); return [480 + s / D / TAN * 270, 270 - U / D / TAN * 270]; };
for (const [n, p] of [...F.spine.map((s, i) => ['spine ' + i, s.at]), ...[-1, 1].map(k => ['floor ' + (k < 0 ? 'west' : 'east'), [F.floor.at[0] + k * F.floor.half[0], F.floor.at[1], F.floor.at[2]]]), ['bell', F.bell.from], ['who, head', [F.who.at[0], F.who.at[1] + F.who.tall, F.who.at[2]]]]) { const [x, y] = px(p), crest = 195 - (x - 500) * 195 / 460; console.log(`  ${n}: ${Math.round(x * 2)}, ${Math.round(y * 2)}  ${y > crest ? 'water behind it' : 'ABOVE THE CREST'} by ${Math.round(Math.abs(y - crest) * 2)} px`); }
