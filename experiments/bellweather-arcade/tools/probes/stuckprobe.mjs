// Task G3 probe: "got stuck walking once and had to turn around" on Blossom Isle (runs 36–38). From a grid of spots
// over the isle, Zip walks straight (keyboard forward, the game's own movement) in 8 headings for 3 s. A STALL is a
// half second in which he moves under 0.15 m although open ground lies ahead within ±50° (a snag he should slide
// past); a POCKET is a stall where every heading within ±90° is blocked 0.8 m out (he must turn round).
//   bash tools/build.sh && node tools/probes/stuckprobe.mjs --input keyboard [--root out] [--step 2]
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'Stuck probe', outDefault: '/tmp/stuckprobe', tool: 'stuckprobe', lane: 'world' });
const { page, check } = h;
const STEP = +arg('step', '2');
await h.fresh('&title=0&capture=1&beat=land'); await page.evaluate(() => window.__arcade.simulate(1));
for (let i = 0; i < 60 && !(await page.locator('.story-card button', { hasText: 'OK' }).isVisible()); i++) await page.evaluate(() => window.__arcade.simulate(.5));
await h.card('OK', 10000).catch(() => {}); await page.evaluate(() => window.__arcade.simulate(1));
const out = await page.evaluate(([STEP]) => {
  const A = window.__arcade, stalls = [], pockets = [];
  const ok = (x, z) => A.walkable(x, z);
  let walks = 0;
  for (let x = -9; x <= 9; x += STEP) for (let z = 38; z <= 57; z += STEP) {
    if (!ok(x, z)) continue;
    for (let k = 0; k < 8; k++) {
      const yaw = k / 8 * Math.PI * 2; A.pose(x, z, yaw, .2, 6, yaw); A.simulate(.05); walks++;
      let p = A.snapshot().position;
      for (let s = 0; s < 6; s++) {
        A.simulate(.5, { keys: ['KeyW'] }); const q = A.snapshot().position, moved = Math.hypot(q[0] - p[0], q[2] - p[2]);
        // the heading he actually pushes: from the camera (forward is away from the lens)
        const c = A.snapshot().camera, f = Math.atan2(q[0] - c[0], q[2] - c[2]);
        if (moved < .15) {
          const open = [-50, -25, 0, 25, 50].some(dg => { const a = f + dg * Math.PI / 180; return ok(q[0] + Math.sin(a) * .8, q[2] + Math.cos(a) * .8) && ok(q[0] + Math.sin(a) * .4, q[2] + Math.cos(a) * .4); });
          const any = [-90, -60, -30, 0, 30, 60, 90].some(dg => { const a = f + dg * Math.PI / 180; return ok(q[0] + Math.sin(a) * .8, q[2] + Math.cos(a) * .8); });
          const at = [+q[0].toFixed(2), +q[2].toFixed(2), +(f * 180 / Math.PI).toFixed(0)];
          if (open) stalls.push(at); else if (!any) pockets.push(at);
          break;
        }
        p = q;
      }
    }
  }
  return { walks, stalls, pockets };
}, [STEP]);
const key = a => `${Math.round(a[0])},${Math.round(a[1])}`;
const group = list => Object.entries(list.reduce((m, a) => { (m[key(a)] ??= []).push(a); return m; }, {})).map(([k, v]) => `${k} x${v.length}`);
console.log('walks', out.walks, 'stalls', out.stalls.length, 'pockets', out.pockets.length);
console.log('stalls at', JSON.stringify(group(out.stalls)));
console.log('stall detail', JSON.stringify(out.stalls.slice(0, 40)));
console.log('pockets at', JSON.stringify(group(out.pockets)));
check('no stalls (a snag with open ground ahead)', out.stalls.length === 0, `${out.stalls.length} of ${out.walks} walks`, 'warn', 'world');
await h.finish();
