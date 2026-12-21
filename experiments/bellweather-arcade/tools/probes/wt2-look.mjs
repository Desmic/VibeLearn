// Task WT2: the lake, the wall of water, its spray and the pool, before and after, on the RTX (High). From wt1-look.mjs.
// Fixed views; stills at each size; GPU time (EXT_disjoint_timer_query_webgl2 around one draw) and main-thread time
// (performance.now around the same draw) per frame; --toggle: the water's own cost (drawn and hidden, interleaved blocks);
// --strip: runs of stills 0.15 s apart from one fixed view (run live: VL_DRAW=always) laid side by side by wt2-strip.py.
// Look-dev only.
// --live 1 is needed for a strip: `capture=1` stops the game's loop, so without it every still of a strip is the same frame
// (each strip prints the wall's own clock before and after: equal means nothing moved).
//   bash tools/probes/wt2-run.sh <list>   with lines such as
//     node tools/probes/wt2-look.mjs --root <build> --viewport 1920x1080 --input touch --out <dir> [--extra "&lake=old"]
//       [--spots first,n,gate,lake,face,pool] [--sizes 1920x1080,844x390] [--time 1] [--toggle 1] [--strip lake,face --frames 10 --gap 150]
import { harness, arg } from '../harness.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const h = await harness({ title: 'WT2 look', outDefault: 'quality/wt2/look', tool: 'wt2look', lane: 'art' });
const { page } = h;
const errs = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
page.on('console', m => { const t = m.text(); if (/wt2|WT2|styled-water|falling|error|Error/.test(t)) console.log('[page]', t.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&film=0' + (arg('live', '') === '1' ? '' : '&capture=1') + '&simlife=1&adaptive=0&voices=0&music=0' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlCity && !!window.__arcade, null, { timeout: 120000 }).catch(() => {});
// the court's place models arrive 15 to 30 s after the first picture
await page.waitForTimeout(+arg('wait', '32000'));
// then until nothing new has arrived for 10 s (models, textures, programs), drawing as it goes (a lazy run compiles only on a
// draw); 120 s at most. Timing before this was spoiled by the place still loading
const settled = await page.evaluate(async () => {
  const r = window.__vlDebug.renderer, sc = window.__vlDebug.scene, t0 = performance.now();
  const state = () => { let n = 0; sc.traverse(() => n++); return [r.info.memory.geometries, r.info.memory.textures, r.info.programs.length, n].join(); };
  let last = '', since = t0;
  while (performance.now() - t0 < 120000) {
    window.__arcade.draw(); const s = state(); if (s !== last) { last = s; since = performance.now(); }
    if (performance.now() - since > 10000) return { ms: Math.round(performance.now() - t0), state: s, ok: true };
    await new Promise(res => setTimeout(res, 500));
  }
  return { ms: Math.round(performance.now() - t0), state: last, ok: false };
});
console.log('WT2 settled', JSON.stringify(settled));
const snap = await page.evaluate(() => window.__arcade.snapshot());
console.log('WT2 start', JSON.stringify({ pos: snap.position, view: snap.view }));
const P = snap.view.pitch, Z = snap.view.zoom;
const SPOTS = {
  // Zip's first standing spot after the film, the play camera's own pitch and zoom (as oa1-look's `first`)
  first: async () => page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, 0, p, z, 0), [P, Z]),
  // the court's north side (oa1-look's `n`)
  n: async () => page.evaluate(([p, z]) => window.__arcade.pose(0, -.5, 0, p, z, 0), [P, Z]),
  // the Gate (oa1-look's gatepose)
  gate: async () => page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 53.8, 0, p, z, 0), [P, Z]),
  // the wall of water's foot from the lean spot at the rail (oa1-look's `lake`)
  lake: async () => page.evaluate(() => window.__arcade.frame([8.2, 2.3, .4], [90, -40, -10])),
  // the wall's face from the rail at a person's eye height, looking up it
  face: async () => page.evaluate(() => window.__arcade.frame([6.0, 1.73, .8], [200, 40, -6])),
  // the lake below the rail, looking down and out to the wall's foot
  lakedown: async () => page.evaluate(() => window.__arcade.frame([10.5, 2.3, .4], [70, -56, 30])),
  // the lily pool close (wt1-look's `pool`)
  pool: async () => page.evaluate(() => window.__arcade.frame([2.6, 1.9, 11.6], [6.4, .35, 7.6])),
};
const gpuDraw = `const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const one = async () => { const q = gl.createQuery(); const t0 = performance.now(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); const cpu = performance.now() - t0;
    for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
    const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return { gpu: bad ? null : ns / 1e6, cpu }; };`;
const timeOne = async () => page.evaluate(new Function(`return (async () => { ${gpuDraw}
  if (!ext) return null;
  for (let i = 0; i < 10; i++) await one();
  const g = [], c = []; for (let i = 0; i < 80; i++) { const x = await one(); if (x.gpu !== null) g.push(x.gpu); c.push(x.cpu); }
  const st = a => { const s = a.slice().sort((x, y) => x - y); const mean = s.reduce((x, y) => x + y, 0) / s.length; return { mean: +mean.toFixed(3), median: +s[s.length >> 1].toFixed(3), p25: +s[Math.floor(s.length * .25)].toFixed(3), p90: +s[Math.floor(s.length * .9)].toFixed(3), n: s.length }; };
  const ri = r.info.render;
  return { gpu: g.length ? st(g) : null, cpu: st(c), calls: ri.calls, tris: ri.triangles }; })()`));
// the water's own cost at the view: drawn and hidden in blocks of 8 frames, 10 blocks each, interleaved
const toggleOne = async names => page.evaluate(new Function('names', `const BLOCKS = ${+arg('blocks', '20')}; return (async () => { ${gpuDraw}
  const sc = window.__vlDebug.scene; if (!ext) return null;
  const objs = []; sc.traverse(o => { if (names.includes(o.name)) objs.push(o); });
  const was = objs.map(o => o.visible);
  const acc = { on: { g: [], c: [] }, off: { g: [], c: [] } };
  for (let i = 0; i < 8; i++) await one();
  const per = [];   // each block's mean main-thread and card time
  for (let b = 0; b < BLOCKS; b++) {
    const on = b % 2 === 0; objs.forEach((o, k) => { o.visible = on ? was[k] : false; });
    await one(); await one();
    let bc = 0, bg = 0; for (let i = 0; i < 8; i++) { const x = await one(); const A = acc[on ? 'on' : 'off']; if (x.gpu !== null) A.g.push(x.gpu); A.c.push(x.cpu); bc += x.cpu / 8; bg += (x.gpu ?? 0) / 8; }
    per.push([bc, bg]);
  }
  objs.forEach((o, k) => { o.visible = was[k]; });
  const mean = a => +(a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)).toFixed(3);
  // drawn minus hidden for each pair of neighbouring blocks (slow drift cancels): mean and its standard error
  const pairs = k => { const d = []; for (let i = 0; i + 1 < per.length; i += 2) d.push(per[i][k] - per[i + 1][k]); const m = d.reduce((x, y) => x + y, 0) / d.length; return [+m.toFixed(3), +(Math.sqrt(d.reduce((x, y) => x + (y - m) ** 2, 0) / (d.length - 1) / d.length)).toFixed(3)]; };
  return { cpuPairs: pairs(0), gpuPairs: pairs(1), found: objs.map(o => o.name), gpuOn: mean(acc.on.g), gpuOff: mean(acc.off.g), gpuCost: +(mean(acc.on.g) - mean(acc.off.g)).toFixed(3), cpuOn: mean(acc.on.c), cpuOff: mean(acc.off.c), cpuCost: +(mean(acc.on.c) - mean(acc.off.c)).toFixed(3), n: acc.on.g.length }; })()`), names);
const TOGGLE = arg('toggle', '') === '1', TNAMES = arg('tnames', 'lake-wall-sheet,oa-lake,lake-wall-spray,lake-wall-droplets,promenade-pool,garden-stream').split(',');
const sizes = arg('sizes', '1920x1080,844x390').split(',');
const spots = arg('spots', 'first,n,gate,lake,face,pool').split(',').filter(Boolean);
const strips = arg('strip', '').split(',').filter(Boolean);
const FR = +arg('frames', '10'), GAP = +arg('gap', '150');
const TIME = arg('time', '1') === '1';
const out = { spots: {}, strips: {}, errors: [] };
for (const sz of sizes) {
  const [w, hh] = sz.split('x').map(Number);
  await page.setViewportSize({ width: w, height: hh }); await page.waitForTimeout(1200);
  for (const s of spots) {
    await page.evaluate(() => window.__arcade.frame(null));
    await SPOTS[s](); await page.waitForTimeout(600);
    for (let i = 0; i < 6; i++) await page.evaluate(() => window.__arcade.draw());
    await page.screenshot({ path: `${h.OUT}/${s}-${sz}.png` });
    if (TIME && (sz === sizes[0] || s === 'first')) {
      await page.waitForTimeout(1500);
      const t = await timeOne(); out.spots[`${s}-${sz}`] = t; console.log('WT2 time', s, sz, JSON.stringify(t));
    }
    if (TOGGLE && s === 'first') { const t = await toggleOne(TNAMES); out.spots[`${s}-${sz}-toggle`] = t; console.log('WT2 toggle', s, sz, JSON.stringify(t)); }
  }
  // runs of stills from one fixed view, 0.15 s apart (the game's clock running: VL_DRAW=always)
  for (const s of strips) {
    await page.evaluate(() => window.__arcade.frame(null));
    await SPOTS[s](); await page.waitForTimeout(1500);
    const dir = `${h.OUT}/strip-${s}-${sz}`; mkdirSync(dir, { recursive: true });
    const clock = () => page.evaluate(() => window.__vlDebug.scene.getObjectByName('lake-wall-sheet')?.material.uniforms.uTime.value);
    const c0 = await clock(), t0 = Date.now(), ts = [];
    for (let i = 0; i < FR; i++) {
      const due = t0 + i * GAP; const wait = due - Date.now(); if (wait > 0) await page.waitForTimeout(wait);
      ts.push(Date.now() - t0);
      await page.screenshot({ path: `${dir}/${String(i).padStart(2, '0')}.png`, type: 'jpeg', quality: 88 });
    }
    out.strips[`${s}-${sz}`] = ts; console.log('WT2 strip', s, sz, JSON.stringify(ts), 'wall clock', c0, '->', await clock());
  }
}
await page.evaluate(() => window.__arcade.frame(null));
out.errors = errs;
writeFileSync(h.OUT + '/wt2.json', JSON.stringify(out, null, 1));
console.log('WT2 errors', errs.length, errs.slice(0, 3).join(' | '));
await h.finish();
