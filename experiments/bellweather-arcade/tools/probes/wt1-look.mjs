// Task WT1: the court's water before and after, on the RTX (High). Fixed views (the first view, the lily pool close, the
// channel close, the Gate's water), stills at each size, GPU time (EXT_disjoint_timer_query_webgl2 around one draw) and
// main-thread time (performance.now around the same draw) per frame at each view. Look-dev only.
//   bash tools/probes/wt1-run.sh tools/probes/wt1-look.mjs --root <build> --viewport 1920x1080 --input touch --out quality/wt1/<label>
//     [--extra "&water=old"] [--spots first,pool,channel,gate] [--sizes 1920x1080,844x390] [--time 1] [--pick "x,y;..."] [--census 1]
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'WT1 look', outDefault: 'quality/wt1/look', tool: 'wt1look', lane: 'art' });
const { page } = h;
const errs = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
page.on('console', m => { const t = m.text(); if (/wt1|WT1|styled-water|error|Error/.test(t)) console.log('[page]', t.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&film=0&capture=1&simlife=1&adaptive=0&voices=0&music=0' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlCity && !!window.__arcade, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(+arg('wait', '14000'));
const snap = await page.evaluate(() => window.__arcade.snapshot());
console.log('WT1 start', JSON.stringify({ pos: snap.position, view: snap.view }));
const P = snap.view.pitch, Z = snap.view.zoom;
const SPOTS = {
  // Zip's first standing spot after the film, the play camera's own pitch and zoom (as oa1-look's `first`)
  first: async () => page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, 0, p, z, 0), [P, Z]),
  // the lily pool (painted-promenade: x 4.1..8.3, z 6.5..9.1, y .4) from its south-west, at a person's eye height
  pool: async () => page.evaluate(() => window.__arcade.frame([2.6, 1.9, 11.6], [6.4, .35, 7.6])),
  // the channel (half-garden stream) close, looking along it west over the stepping stones
  channel: async () => page.evaluate(() => window.__arcade.frame([2.4, 1.7, 6.4], [-.8, .1, 3.9])),
  // the Gate (oa1-look's gatepose): where the run lands him, facing the arch
  gate: async () => page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 53.8, 0, p, z, 0), [P, Z]),
  // the wall of water's foot from the lean spot at the rail (oa1-look's `lake`), and the same at a person's eye height
  lake: async () => page.evaluate(() => window.__arcade.frame([8.2, 2.3, .4], [90, -40, -10])),
  rail: async () => page.evaluate(() => window.__arcade.frame([6.0, 1.73, .8], [200, 22, -6])),
  gateback: async () =>page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 53.8, Math.PI, p, z, Math.PI), [P, Z]),
};
const timeOne = async () => page.evaluate(async () => {
  const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if (!ext) return null;
  const one = async () => { const q = gl.createQuery(); const t0 = performance.now(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); const cpu = performance.now() - t0;
    for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
    const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return { gpu: bad ? null : ns / 1e6, cpu }; };
  for (let i = 0; i < 10; i++) await one();
  const g = [], c = []; for (let i = 0; i < 80; i++) { const x = await one(); if (x.gpu !== null) g.push(x.gpu); c.push(x.cpu); }
  const st = a => { const s = a.slice().sort((x, y) => x - y); const mean = s.reduce((x, y) => x + y, 0) / s.length; return { mean: +mean.toFixed(3), median: +s[s.length >> 1].toFixed(3), p25: +s[Math.floor(s.length * .25)].toFixed(3), p90: +s[Math.floor(s.length * .9)].toFixed(3), n: s.length }; };
  const ri = r.info.render;
  return { gpu: g.length ? st(g) : null, cpu: st(c), calls: ri.calls, tris: ri.triangles };
});
// --toggle 1: the water's own cost at the view: GPU and main-thread time with the water drawn and hidden, in blocks of 8 frames
// (an even block: the pool's mirror runs every other frame), 10 blocks each, interleaved
const toggleOne = async names => page.evaluate(async names => {
  const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), sc = window.__vlDebug.scene;
  if (!ext) return null;
  const objs = []; sc.traverse(o => { if (names.includes(o.name)) objs.push(o); });
  const was = objs.map(o => o.visible);
  const one = async () => { const q = gl.createQuery(); const t0 = performance.now(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); const cpu = performance.now() - t0;
    for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
    const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return { gpu: bad ? null : ns / 1e6, cpu }; };
  const acc = { on: { g: [], c: [] }, off: { g: [], c: [] } };
  for (let i = 0; i < 8; i++) await one();
  for (let b = 0; b < 20; b++) {
    const on = b % 2 === 0; objs.forEach((o, k) => { o.visible = on ? was[k] : false; });
    await one(); await one();   // (settle after the switch)
    for (let i = 0; i < 8; i++) { const x = await one(); const A = acc[on ? 'on' : 'off']; if (x.gpu !== null) A.g.push(x.gpu); A.c.push(x.cpu); }
  }
  objs.forEach((o, k) => { o.visible = was[k]; });
  const mean = a => +(a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)).toFixed(3);
  // the garden's per-frame work (the styled water's tick and what wades through it) timed alone
  let tick = null; const G = window.__vlGarden; if (G?.tick) { const t0 = performance.now(); for (let i = 0; i < 500; i++) G.tick(1 / 60, { heightPx: 1080, fovDeg: 50 }); tick = +((performance.now() - t0) / 500).toFixed(4); }
  return { found: objs.map(o => o.name), gpuOn: mean(acc.on.g), gpuOff: mean(acc.off.g), gpuCost: +(mean(acc.on.g) - mean(acc.off.g)).toFixed(3), cpuOn: mean(acc.on.c), cpuOff: mean(acc.off.c), cpuCost: +(mean(acc.on.c) - mean(acc.off.c)).toFixed(3), gardenTickMs: tick, n: acc.on.g.length };
}, names);
const TOGGLE = arg('toggle', '') === '1', TNAMES = arg('tnames', 'garden-stream,promenade-pool,lake-wall-spray').split(',');
const sizes = arg('sizes', '1920x1080,844x390').split(',');
const spots = arg('spots', 'first,pool,channel,gate').split(',');
const TIME = arg('time', '1') === '1';
const out = { spots: {}, errors: [] };
for (const sz of sizes) {
  const [w, hh] = sz.split('x').map(Number);
  await page.setViewportSize({ width: w, height: hh }); await page.waitForTimeout(1200);
  for (const s of spots) {
    await page.evaluate(() => window.__arcade.frame(null));
    await SPOTS[s](); await page.waitForTimeout(600);
    // let the water's clock run a little (ripples, mirror) before the still
    for (let i = 0; i < 6; i++) await page.evaluate(() => window.__arcade.draw());
    await page.screenshot({ path: `${h.OUT}/${s}-${sz}.png` });
    if (arg('pick', '')) for (const xy of arg('pick', '').split(';')) { const [nx, ny] = xy.split(',').map(Number); console.log('WT1 pick', s, sz, xy, JSON.stringify(await page.evaluate(([a, b]) => {
      const T = window.__vlCity.THREE, { scene, camera } = window.__vlDebug, rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2(a, b), camera);
      const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
      const hits = rc.intersectObjects(scene.children, true).filter(x => vis(x.object) && x.object.type !== 'Sprite' && x.object.type !== 'Points');
      return hits.slice(0, 3).map(x => { const path = []; for (let q = x.object; q && path.length < 5; q = q.parent) path.push(q.name || q.type); return { path, mat: x.object.material?.name || x.object.material?.type, pt: x.point.toArray().map(v => +v.toFixed(1)), d: +x.distance.toFixed(1) }; });
    }, [2 * nx - 1, 1 - 2 * ny]))); }
    if (TIME && (sz === sizes[0] || s === 'first')) {
      await page.waitForTimeout(1500);
      const t = await timeOne(); out.spots[`${s}-${sz}`] = t; console.log('WT1 time', s, sz, JSON.stringify(t));
    }
    if (TOGGLE && sz === sizes[0]) { const t = await toggleOne(TNAMES); out.spots[`${s}-${sz}-toggle`] = t; console.log('WT1 toggle', s, sz, JSON.stringify(t)); }
  }
}
if (arg('census', '')) {
  const c = await page.evaluate(() => { const rows = []; window.__vlDebug.scene.traverse(o => { if (!/water|stream|pool|promenade|styled|lake|spill|mist|spray/i.test(o.name ?? '')) return; let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false;
    const T = window.__vlCity.THREE, b = new T.Box3().setFromObject(o); rows.push({ name: o.name, type: o.type, vis: v, mat: o.material?.type, box: b.isEmpty() ? null : [b.min.toArray().map(x => +x.toFixed(1)), b.max.toArray().map(x => +x.toFixed(1))] }); }); return rows; });
  console.log('WT1 census', JSON.stringify(c)); out.census = c;
}
await page.evaluate(() => window.__arcade.frame(null));
out.errors = errs;
writeFileSync(h.OUT + '/wt1.json', JSON.stringify(out, null, 1));
console.log('WT1 errors', errs.length, errs.slice(0, 3).join(' | '));
await h.finish();
