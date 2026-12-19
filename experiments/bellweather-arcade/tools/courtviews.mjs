// Task GC1: the court of the city level from fixed camera places, on the real GPU, with each view's GPU time.
// Look-dev and measurement, not a check. Needs the installed Chrome on the RTX (VL_RTX_OFFLINE=1; harness.mjs).
//   VL_RTX_OFFLINE=1 node tools/courtviews.mjs --out DIR [--quality high|medium|low] [--viewport 1920x1080]
//        [--views wake,pool,...] [--frames "name:px,py,pz,tx,ty,tz;..."] [--samples 60] [--extra "&..."] [--noshots]
// Each view: the free camera (__arcade.frame) at p looking at t; Zip stands where `zip` says (out of frame when absent).
// Writes DIR/<view>-<quality>-<WxH>.png and DIR/gpu-<quality>-<WxH>.json: per view the GPU time of one whole frame (timer
// queries around __arcade.draw(), the median and p90 of `samples` frames, after 10 warm frames), draws and triangles.
// One browser per run (a fresh one per measurement: tools/CHECKS.md, timing protocol). Run nvidia-smi first.
import { harness, arg } from './harness.mjs';
import { writeFileSync } from 'node:fs';

const Q = arg('quality', 'high'); process.env.VL_QUALITY = Q;
const VP = arg('viewport', '1920x1080'); process.env.VL_VIEWPORT = VP;
const N = +arg('samples', '60'), SHOTS = !process.argv.includes('--noshots');

/** the court's camera places (the game's metres: the outlook rail along z -11.9 looking north, -z; the arrival south) */
export const COURT_VIEWS = {
  // where Zip wakes, under the arrival canopy, looking up the court toward the arch
  wake: { p: [-1.2, 2.1, 8.6], t: [1.2, 1.6, -4], zip: [.2, 5.6] },
  // the lily pool and the water leaving it, from the arrival plaza's west side
  pool: { p: [1.6, 2.2, 9.2], t: [6.6, .3, 2], zip: [2.6, 6.4] },
  // the court's east side (where the nest wall stands, GC1), from the courtyard's middle
  nestwall: { p: [-3.2, 2.1, 1.6], t: [7.8, 2.2, -1], zip: [-1.6, 1.2] },
  // from the outlook rail looking back over the court to the arch and the arrival
  outlook: { p: [4.6, 3.1, -11.2], t: [-.5, 1.2, 4], zip: [3.4, -9.4] },
  // at the rail looking out and down over the drop (lift envelopes, wild land, the dormant portal)
  // (look-around only, not one of the five) the court from above, for planning
  map: { p: [0, 34, 2], t: [0, 0, -.5] },
  rail: { p: [2.4, 2.4, -10.6], t: [8, -24, -60], zip: [2.4, -9.2] },
};
for (const f of arg('frames', '').split(';').filter(Boolean)) { const [n, v] = f.split(':'), a = v.split(',').map(Number); COURT_VIEWS[n] = { p: a.slice(0, 3), t: a.slice(3, 6) }; }
const extraViews = arg('frames', '').split(';').filter(Boolean).map(f => f.split(':')[0]);
const pick = [...(arg('views', '') || 'wake,pool,nestwall,outlook,rail').split(','), ...extraViews];

const h = await harness({ title: 'Court views (GC1)', outDefault: 'quality/gc1/views', tool: 'courtviews', lane: 'art' });
const { page } = h;
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&story=0&capture=1&simlife=1&adaptive=0&voices=0&music=0' + arg('extra', ''));
// wait for the court and the city to finish dressing (the timing protocol: the area loaded, then ten seconds)
await page.waitForFunction(() => !!window.__vlCity, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(12000);
await page.addStyleTag({ content: '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.speech,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.hud,.stick-zone,.stick-base,.stick-knob,#route{visibility:hidden!important}' });
const info = await page.evaluate(() => { const r = window.__vlDebug.renderer, gl = r.getContext(); const d = gl.getExtension('WEBGL_debug_renderer_info');
  return { card: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', timer: !!gl.getExtension('EXT_disjoint_timer_query_webgl2'), size: [gl.drawingBufferWidth, gl.drawingBufferHeight] }; });
console.log('renderer', info);
// (look-dev) --eval "expression": print what it gives in the page (e.g. where a thing is)
if (arg('eval', '')) console.log('eval', JSON.stringify(await page.evaluate(arg('eval', '')).catch(e => String(e))));
const out = { quality: Q, viewport: VP, card: info.card, buffer: info.size, timer: info.timer, samples: N, at: new Date().toISOString(), views: {} };
for (const name of pick) {
  const v = COURT_VIEWS[name]; if (!v) { console.log('no view', name); continue; }
  await page.evaluate(([p, t, z]) => { if (z) window.__arcade.pose(z[0], z[1], 0, .2, 6, Math.atan2(z[0] - t[0], z[1] - t[2])); else window.__arcade.pose(0, -30, 0, .2, 6, 0); window.__arcade.simulate(2.5); window.__arcade.frame(p, t); }, [v.p, v.t, v.zip ?? null]);
  await page.waitForTimeout(400);
  const m = await page.evaluate(async ([N]) => {
    const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const one = async () => { if (!ext) { window.__arcade.draw(); return null; }
      const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT);
      for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
      const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6; };
    for (let i = 0; i < 10; i++) await one();
    const ms = []; for (let i = 0; i < N; i++) { const x = await one(); if (x !== null) ms.push(x); }
    ms.sort((a, b) => a - b); const at = f => ms.length ? +ms[Math.min(ms.length - 1, Math.floor(f * ms.length))].toFixed(2) : null;
    r.info.autoReset = false; r.info.reset(); window.__arcade.draw(); const draws = r.info.render.calls, tris = r.info.render.triangles; r.info.autoReset = true;
    return { gpuMedianMs: at(.5), gpuP90Ms: at(.9), n: ms.length, draws, tris };
  }, [N]);
  out.views[name] = m; console.log(name, JSON.stringify(m));
  if (SHOTS) await page.screenshot({ path: `${h.OUT}/${name}-${Q}-${VP}.png`, timeout: 120000 });
}
writeFileSync(`${h.OUT}/gpu-${Q}-${VP}.json`, JSON.stringify(out, null, 1));
h.check('renderer is the RTX with timer queries', /RTX/.test(info.card) && info.timer, info.card);
await h.finish();
