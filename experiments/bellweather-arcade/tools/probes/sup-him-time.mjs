// Supervisor: the cost of a frame at the Warden's arrival (run=warden), by the GPU timer and by frame intervals.
//   VL_DRAW=always bash tools/probes/an3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --out <dir> --extra "&film=0&run=warden[&oa=0]" --script tools/probes/sup-him-time.mjs
export default async (h, page) => {
  const wait = ms => page.waitForTimeout(ms);
  for (let i = 0; i < 80; i++) { if (await page.evaluate(() => window.__vlRun?.phase === 'scene' || window.__vlRun?.run === 'scene')) break; await wait(500); }
  console.log('HIM state', JSON.stringify(await page.evaluate(() => ({ run: window.__vlRun?.run, phase: window.__vlRun?.phase, step: window.__vlRun?.step }))));
  await wait(5000);
  const measure = () => page.evaluate(async () => {
    const ft = await new Promise(res => { const a = []; let l = performance.now(); const f = n => { a.push(n - l); l = n; if (a.length < 300) requestAnimationFrame(f); else res(a); }; requestAnimationFrame(f); });
    const s = ft.slice(5).sort((a, b) => a - b), q = p => +s[Math.floor(p * (s.length - 1))].toFixed(1);
    const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    let g = null;
    if (ext) { const one = async () => { const qy = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, qy); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT);
        for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(qy, gl.QUERY_RESULT_AVAILABLE)) break; }
        const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(qy, gl.QUERY_RESULT); gl.deleteQuery(qy); return bad ? null : ns / 1e6; };
      for (let i = 0; i < 8; i++) await one(); const ms = []; for (let i = 0; i < 60; i++) { const x = await one(); if (x !== null) ms.push(x); }
      ms.sort((a, b) => a - b); g = ms.length ? { p25: +ms[Math.floor(ms.length * .25)].toFixed(2), median: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * .9)].toFixed(2) } : null; }
    const ri = r.info.render;
    return { frame: { median: q(.5), p90: q(.9), p99: q(.99) }, gpu: g, calls: ri.calls, tris: ri.triangles };
  });
  console.log('HIM time A', JSON.stringify(await measure()));
  await page.screenshot({ path: h.OUT + '/him.png' });
  await wait(6000);
  console.log('HIM time B', JSON.stringify(await measure()));
};
