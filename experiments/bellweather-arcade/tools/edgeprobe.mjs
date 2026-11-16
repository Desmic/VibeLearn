// Task H2: the opened edges (balustrades at the outlook, z=-11.86, and the skiff court's east end, x=8.86) still hold:
// straight walks at them from inside, every 0.5 m along each, at 90° and 45°, with the game's own movement.
import { harness } from './tools/harness.mjs';
const h = await harness({ title: 'Edge probe', outDefault: '/tmp/edgeprobe', tool: 'edgeprobe', lane: 'world' });
const { page, check } = h;
await h.fresh('&title=0&capture=1&beat=skiff'); await page.evaluate(() => window.__arcade.simulate(2));
const r = await page.evaluate(() => {
  const A = window.__arcade, res = [];
  const walk = (x, z, dx, dz) => { if (!A.walkable(x, z)) return null; const yaw = Math.atan2(-dx, -dz); let p = [x, 0, z], far = 0; for (let s = 0; s < 8; s++) { A.pose(p[0], p[2], yaw, .2, 6, yaw); A.simulate(.4, { keys: ['KeyW'] }); p = A.snapshot().position; } return p; };
  for (let x = -2.5; x <= 8.3; x += .5) for (const [dx, dz] of [[0, -1], [.7, -.7], [-.7, -.7]]) { const p = walk(x, -9.6, dx, dz); if (p) res.push({ edge: 'south', from: [x, -9.6], to: [+p[0].toFixed(2), +p[2].toFixed(2)], over: p[2] < -11.72 }); }
  for (let z = -11.2; z <= -4; z += .5) for (const [dx, dz] of [[1, 0], [.7, .7], [.7, -.7]]) { const p = walk(6.6, z, dx, dz); if (p) res.push({ edge: 'east', from: [6.6, z], to: [+p[0].toFixed(2), +p[2].toFixed(2)], over: p[0] > 8.72 }); }
  return res;
});
const over = r.filter(x => x.over);
console.log('walks', r.length, 'over the edge', over.length, JSON.stringify(over.slice(0, 5)));
console.log('closest', JSON.stringify({ south: Math.min(...r.filter(x => x.edge === 'south').map(x => x.to[1])), east: Math.max(...r.filter(x => x.edge === 'east').map(x => x.to[0])) }));
check('no straight walk crosses an opened edge', over.length === 0, `${over.length} of ${r.length}`);
await h.finish();
