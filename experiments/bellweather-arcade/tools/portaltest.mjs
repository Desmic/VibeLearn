// Portal test (task W1): the Warden's ring (kit/portal.ts, src/portal/, `?portal=1`) held open over the outlook in the spark beat.
//   1. the ring's inside matches the far place drawn straight through the same far camera, from three places on the court
//      (the player's camera held there, looking at the ring: the disc drawn alone against a direct render, compared where
//      the disc covers; on a tier that draws it live);
//   2. nothing of the far place is drawn while the ring is closed, or open but off screen (its draw counter does not move);
//   3. the cost of a frame with the ring open against closed: draw calls, triangles, the render target's size, and the
//      CPU time of a drawn frame (software GL here: not a GPU's time), on each tier asked for.
// Writes <out>/portaltest.json and the three frames per tier (the far place shifting with the player's position).
//   node tools/portaltest.mjs --root <build> --out <dir> --viewport 844x390 [--tiers high,low] [--tol 24]
import { writeFileSync } from 'node:fs';
import { harness, arg } from './harness.mjs';
const h = await harness({ title: 'Portal test', outDefault: '/tmp/portaltest', tool: 'portaltest', lane: 'performance' });
const { page, check, OUT } = h, TIERS = arg('tiers', 'high,low').split(','), TOL = +arg('tol', '24');
const out = { build: null, viewport: page.viewportSize(), tiers: {} };
// three places on the court, the camera 1.6 m up looking at the ring: [side, out] from the ring in its own frame (m); the
// player stands a step behind each (out of the view: the action bubble over him would stand in front of the ring)
const SPOTS = [[-1.6, 4.5], [0, 4.8], [1.8, 4.2]];
const openAt = async tier => {
  const entry = h.GAME.testEntry.replace(/quality=\w+/, 'quality=' + tier).replace(/&sea=0|&grass=0/g, '');
  await page.goto(`${h.BASE}/?${entry}&draw=lazy&title=0&beat=spark&portal=1${process.env.VL_EXTRA ?? ''}`, { timeout: 180000 });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${h.BASE}/?${entry}&draw=lazy&title=0&beat=spark&portal=1${process.env.VL_EXTRA ?? ''}`, { timeout: 180000 });
  await page.waitForFunction(() => document.getElementById('loading')?.hidden, null, { timeout: 240000 });
  await page.waitForTimeout(1200); await h.becomeTouch();
  await page.evaluate(() => window.__arcade.hold(true));
  return page.evaluate(() => window.__vlPortal ? window.__vlPortal.ready() : false);
};
const draw = () => page.evaluate(() => { const t0 = performance.now(); window.__arcade.draw(); const ms = performance.now() - t0, i = window.__vlDebug.renderer.info.render; return { calls: i.calls, triangles: i.triangles, ms: +ms.toFixed(1), renders: window.__vlPortal.stats.renders }; });
const frames = async n => { const r = []; for (let i = 0; i < n; i++) { await page.evaluate(() => window.__arcade.simulate(.05)); r.push(await draw()); } return { calls: r[n - 1].calls, triangles: r[n - 1].triangles, ms: +(r.slice(1).reduce((a, x) => a + x.ms, 0) / (n - 1)).toFixed(1), renders: r[n - 1].renders }; };
const face = async ([a, b], away = false) => page.evaluate(([a, b, away]) => {
  const P = window.__vlPortal, c = P.centre, n = P.normal, s = [n[2], 0, -n[0]];
  const cam = [c[0] + s[0] * a + n[0] * b, c[1] - .25, c[2] + s[2] * a + n[2] * b];
  const zx = cam[0] + n[0] * 2.5, zz = cam[2] + n[2] * 2.5; if (window.__arcade.walkable(zx, zz)) window.__arcade.pose(zx, zz, 0, .1, 3, 0);
  const look = away ? [cam[0] * 2 - c[0], cam[1], cam[2] * 2 - c[2]] : c;
  window.__arcade.frame(cam, look); return { cam: cam.map(v => +v.toFixed(2)) };
}, [a, b, away]);
for (const tier of TIERS) {
  h.state.current = tier;
  const ok = await openAt(tier);
  check(`${tier}: the ring and its hall load (?portal=1)`, !!ok, JSON.stringify(await page.evaluate(() => window.__vlPortal?.hall ?? null)));
  if (!ok) continue;
  out.build ??= await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null));
  const T = out.tiers[tier] = {};
  await page.evaluate(() => window.__vlPortal.hold(0));
  await face(SPOTS[0]);
  T.closed = await frames(4);
  // open: the far place is drawn (once a frame live; once in all for a still)
  await page.evaluate(() => window.__vlPortal.hold(1));
  T.open = await frames(4);
  const st = await page.evaluate(() => window.__vlPortal.stats);
  T.still = st.still; T.target = st.size; T.far = { calls: st.calls, triangles: st.triangles, cpuMs: st.ms, rect: st.rect };
  T.delta = { calls: T.open.calls - T.closed.calls, triangles: T.open.triangles - T.closed.triangles, ms: +(T.open.ms - T.closed.ms).toFixed(1) };
  check(`${tier}: the far place is drawn while the ring is open and on screen (${st.still ? 'once, a still' : 'every frame'})`, st.still ? T.open.renders - T.closed.renders === 1 : T.open.renders - T.closed.renders >= 3, JSON.stringify({ closed: T.closed.renders, open: T.open.renders }));
  await h.shot(`${tier}-spot0`);
  // off screen: turned away, open
  await face(SPOTS[0], true); const r0 = (await draw()).renders; T.away = await frames(3);
  check(`${tier}: nothing of the far place is drawn while the ring is open but off screen`, T.away.renders === r0, JSON.stringify({ before: r0, after: T.away.renders, calls: T.away.calls }));
  // closed, in view
  await face(SPOTS[0]); await page.evaluate(() => window.__vlPortal.hold(0)); const r1 = (await draw()).renders; T.shut = await frames(3);
  check(`${tier}: nothing of the far place is drawn while the ring is closed`, T.shut.renders === r1 && T.shut.calls === T.closed.calls, JSON.stringify({ before: r1, after: T.shut.renders, calls: T.shut.calls, closedCalls: T.closed.calls }));
  // the inside against the far place drawn straight, at three places
  await page.evaluate(() => window.__vlPortal.hold(1));
  T.match = [];
  for (const [i, sp] of SPOTS.entries()) {
    await face(sp); await frames(2);
    const vp = page.viewportSize();
    const m = await page.evaluate(([w, h, tol]) => window.__vlPortal.probe(window.__vlDebug.renderer, w, h, tol), [vp.width, vp.height, TOL]);
    T.match.push({ at: sp, ...m });
    // (pixel for pixel the two samplings of hairline detail, the jars and the grid, differ; averaged over 4 px squares they must agree)
    if (!st.still) check(`${tier}: the ring's inside matches the far place drawn straight from place ${i + 1} on the court (side ${sp[0]} m, out ${sp[1]} m): ≥ 95% of its 4 px squares within ${TOL}/255`, m.pixels > 2000 && m.blockWithin >= .95, JSON.stringify(m));
    await page.evaluate(() => window.__arcade.draw()); await h.shot(`${tier}-spot${i}-frame`);
  }
  if (st.still) check(`${tier}: a still tier shows the frame taken as the ring opened (its match from other places is reported, not asserted)`, true, JSON.stringify(T.match.map(m => m.within)), 'warn');
  await page.evaluate(() => window.__arcade.frame(null));
  console.log(`PORTAL ${tier} ${JSON.stringify(T)}`);
}
writeFileSync(`${OUT}/portaltest.json`, JSON.stringify(out, null, 1));
await h.finish();
