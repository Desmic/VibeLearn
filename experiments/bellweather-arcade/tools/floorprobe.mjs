// The view at the floor (task P1-Y2, blind run 52 step 53: "why is the camera staring at the floor now?"): in the skiff beat, Zip
// walks the tester's last push (from her step-52 spot toward the outlook court, the view's yaw hers) and the view's real pitch (the
// drawn camera's, not the follow camera's own pitch value) is read ten times a second with the camera's state: how far the lens is
// from Zip, how high, how much it rose over a low thing, how far it was pulled in. Then the same at a grid of spots round there.
//   node tools/floorprobe.mjs --root <build> --out <dir> --input touch [--viewport 844x390]
import { writeFileSync } from 'node:fs';
import { harness } from './harness.mjs';
const h = await harness({ title: 'Floor probe', outDefault: '/tmp/floorprobe', tool: 'floorprobe' });
const { page, OUT } = h;
await h.fresh('&title=0&beat=skiff'); await page.waitForTimeout(1500);
const read = () => page.evaluate(() => { const C = window.__vlDebug.camera, f = new C.position.constructor(); C.getWorldDirection(f); const p = window.__arcade.snapshot().position, s = window.__vlDebug.camState;
  return { at: [+p[0].toFixed(2), +p[2].toFixed(2)], down: +(Math.asin(-f.y) * 180 / Math.PI).toFixed(1), lensH: +Math.hypot(C.position.x - p[0], C.position.z - p[2]).toFixed(2), lensY: +C.position.y.toFixed(2), rise: s.rise, duck: s.duck, dist: s.dist, pitch: s.pitch, over: s.over }; });
// the tester's walk: from (3.82, -1.55), view yaw -6.757, pitch .2, forward 4 s (her step 52)
await page.evaluate(() => { window.__arcade.pose(3.82, -1.55, -6.757, .2, 3.36, -6.757); window.__arcade.simulate(.6); });
const walk = [];
{ const cdp = await page.context().newCDPSession(page); await page.evaluate(() => { document.documentElement.dataset.input = 'touch'; }); const vs = page.viewportSize(), x0 = 92, y0 = vs.height - 118, pt = (x, y) => [{ x, y, id: 7, radiusX: 8, radiusY: 8, force: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) }); for (let i = 1; i <= 4; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0, y0 - 15 * i) });
  for (let i = 0; i < 40; i++) { await page.evaluate(() => window.__arcade.simulate(.1)); walk.push(await read()); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
for (let i = 0; i < 10; i++) { await page.evaluate(() => window.__arcade.simulate(.1)); walk.push(await read()); }
await h.shot('after-walk');
// her step-53 spot, posed
await page.evaluate(() => { window.__arcade.pose(3.17, -5.91, -6.237, .2, 3.36, -6.237); window.__arcade.simulate(1.5); }); const posed = await read(); await h.shot('step53-spot');
// a grid round there, four yaws each
const grid = [];
for (let x = 1; x <= 6; x += 1) for (let z = -8; z <= -3; z += 1) { if (!(await page.evaluate(([x, z]) => window.__arcade.walkable(x, z), [x, z]))) continue;
  for (const y of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { await page.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .2, 3.36, y); window.__arcade.simulate(1.2); }, [x, z, y]); grid.push({ yaw: +y.toFixed(2), ...(await read()) }); } }
const worst = [...walk, ...grid].sort((a, b) => b.down - a.down).slice(0, 8);
const out = { build: await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null)), viewport: page.viewportSize(), maxDownWalk: Math.max(...walk.map(x => x.down)), maxDownGrid: Math.max(...grid.map(x => x.down)), over40: [...walk, ...grid].filter(x => x.down > 40).length, of: walk.length + grid.length, posed, worst, walk, grid };
writeFileSync(`${OUT}/floorprobe.json`, JSON.stringify(out, null, 1));
console.log(`FLOORPROBE ${JSON.stringify({ ...out, walk: undefined, grid: undefined })}`);
await h.browser.close(); process.exit(0);
