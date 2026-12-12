// The way shown by the world (task P1-Y3): from a grid of spots on Blossom Isle (satchel taken, a board the goal) and in the
// town's court (the skiff's words the goal), four views each, Zip standing still 1.2 s: is any mark of the way drawn within
// the first 3 m of it (kit/way-motes.ts, or with --extra '&trail=0' the letter thread before it) on screen? Also frames of the
// isle and the court, day and dusk.
//   node tools/trailprobe.mjs --root <build> --out <dir> --input touch [--viewport 844x390] [--extra '&trail=0']
import { writeFileSync } from 'node:fs';
import { harness, arg } from './harness.mjs';
const h = await harness({ title: 'Trail probe', outDefault: '/tmp/trailprobe', tool: 'trailprobe' });
const { page, OUT } = h, X = arg('extra', '');
const sim = s => page.evaluate(x => window.__arcade.simulate(x), s);
const view = () => page.evaluate(() => { const W = window.__vlWayDrawn?.(); if (!W) return { marks: 0, on: false };
  const C = window.__vlDebug.camera, V = C.position.constructor, near = W.drawn.filter(([x, , z]) => Math.hypot(x - W.zip[0], z - W.zip[1]) <= 3.2);
  const on = near.some(([x, y, z]) => { const v = new V(x, y, z).project(C); return v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .95; });
  return { marks: W.drawn.length, near: near.length, on }; });
async function grid(name, xs, zs, setup) {
  const R = { name, views: 0, on: 0, none: 0 };
  for (const x of xs) for (const z of zs) { if (!(await page.evaluate(([x, z]) => window.__arcade.walkable(x, z), [x, z]))) continue;
    for (const y of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { await page.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .2, 3.36, y); }, [x, z, y]); await sim(1.2);
      const v = await view(); if (!(await page.evaluate(() => !!window.__vlGuide.beaconAt))) continue; R.views++; if (v.on) R.on++; if (!v.marks) R.none++; } }
  R.share = R.views ? +(R.on / R.views).toFixed(2) : null; return R;
}
const shots = async (tag, spots) => { for (const [x, z, y] of spots) { await page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .2, 3.36, y), [x, z, y]); await sim(1.4); await h.shot(`${tag}-${x}_${z}`); } };
const out = { build: null, viewport: page.viewportSize(), extra: X, grids: [] };
// the isle
await h.fresh('&title=0&beat=land' + X);
for (let i = 0; i < 8 && !/Take the satchel/.test(await page.evaluate(() => window.__vlGuide.goalText ?? '')); i++) await page.evaluate(() => { const b = [...document.querySelectorAll('.story-card:not([hidden]) button')].pop(); b?.click(); window.__arcade.simulate(1.5); });
await page.evaluate(() => { window.__arcade.pose(2.3, 52.6, 0, .2, 3.36, 0); window.__arcade.simulate(.6); document.querySelector('.context-act')?.click(); window.__arcade.simulate(1); });
out.build = await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null));
out.grids.push(await grid('isle', [-6, -4, -2, 0, 2, 4, 6], [49, 51, 53, 55], null));
await shots('isle-day', [[-4, 51, 0], [4, 49, Math.PI / 2]]);
await h.fresh('&title=0&beat=land&mood=dusk' + X);
for (let i = 0; i < 8 && !/Take the satchel/.test(await page.evaluate(() => window.__vlGuide.goalText ?? '')); i++) await page.evaluate(() => { const b = [...document.querySelectorAll('.story-card:not([hidden]) button')].pop(); b?.click(); window.__arcade.simulate(1.5); });
await page.evaluate(() => { window.__arcade.pose(2.3, 52.6, 0, .2, 3.36, 0); window.__arcade.simulate(.6); document.querySelector('.context-act')?.click(); window.__arcade.simulate(1); });
await shots('isle-dusk', [[-4, 51, 0]]);
// the town's court (the skiff beat: the goal is the skiff's words at the outlook)
await h.fresh('&title=0&beat=skiff' + X); await page.waitForTimeout(1500);
out.grids.push(await grid('court', [-6, -3, 0, 3, 6], [-8, -5, -2, 1, 4, 7], null));
await shots('court-day', [[2, 4, Math.PI], [-3, -2, 0]]);
await h.fresh('&title=0&beat=skiff&mood=dusk' + X); await page.waitForTimeout(1500);
await shots('court-dusk', [[2, 4, Math.PI]]);
out.draws = await page.evaluate(() => window.__arcade.snapshot().draws);
writeFileSync(`${OUT}/trailprobe.json`, JSON.stringify(out, null, 1));
console.log(`TRAILPROBE ${JSON.stringify(out)}`);
await h.browser.close(); process.exit(0);
