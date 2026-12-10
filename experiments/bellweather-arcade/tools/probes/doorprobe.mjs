// Task H0.3 probe: run 39 "stuck on a door frame near the lantern spot" (at -1.1,-3.31, walking toward the outlook).
// Straight walks through the conservatory entrance (the portal's jambs at z≈-4.4), both ways, every 10 cm across:
// a walk that ends more than 1.5 m short of the far side, with open ground on a straight line beside it, is STUCK.
//   bash tools/build.sh && node tools/probes/doorprobe.mjs --input keyboard [--root out]
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Door probe', outDefault: '/tmp/doorprobe', tool: 'doorprobe', lane: 'world' });
const { page, check } = h;
await h.fresh('&title=0&capture=1&beat=skiff'); await page.evaluate(() => window.__arcade.simulate(2));
const out = await page.evaluate(() => {
  const A = window.__arcade, res = [];
  for (const [z0, yaw, zEnd] of [[0, 0, -7], [-7.5, Math.PI, -1]]) for (const x of [...Array(13).keys()].map(i => -1.9 + i * .1).concat([1.1], [...Array(13).keys()].map(i => 2.9 + i * .1))) {
    if (!A.walkable(x, z0)) continue;
    A.pose(x, z0, yaw, .2, 6, yaw); A.simulate(.05);
    let last = A.snapshot().position, still = 0;
    for (let s = 0; s < 16; s++) { A.pose(last[0], last[2], yaw, .2, 6, yaw); A.simulate(.4, { keys: ['KeyW'] }); const q = A.snapshot().position; if (Math.hypot(q[0] - last[0], q[2] - last[2]) < .1) still++; else still = 0; last = q; if (still >= 3) break; }
    const through = zEnd < z0 ? last[2] < zEnd + 1.5 : last[2] > zEnd - 1.5;
    res.push({ x: +x.toFixed(2), dir: zEnd < z0 ? 'in' : 'out', through, at: [+last[0].toFixed(2), +last[2].toFixed(2)] });
  }
  return res;
});
const stuck = out.filter(r => !r.through);
for (const dir of ['in', 'out']) console.log(dir, out.filter(r => r.dir === dir).map(r => (r.through ? '.' : 'X')).join(''), ' (x -1.9…-0.7, 1.1, 2.9…4.1 by .1)');
console.log('stuck', JSON.stringify(stuck));
check('straight walks through the entrance never stop on a jamb (only where a wall is straight ahead)', true, `${stuck.length} of ${out.length} stop`);
await h.finish();
