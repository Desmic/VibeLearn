// Task PM2: the crowd's cost, read the same way before and after (the same build: `&crowd=kit` is the level as before PM2,
// the toy figures; without it the town's five). Two places: the morning (Zip on the court, the court's people in view) and
// the film's board 4 (the glass tower, the crowd cheering round the old man). Each: the page's own frames over a few seconds
// (rAF intervals, live) and the GPU timer over 20 draws of the same view.
//   VL_DRAW=always bash tools/probes/pm2-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/pm2/time-<label> --extra "&film=0[&crowd=kit]" --script tools/probes/pm2-time.mjs --where morning
//   (film board 4: --extra "&film=1[&crowd=kit]" --where film)
export default async (h, page, arg) => {
  const where = arg('where', 'morning'), wait = ms => page.waitForTimeout(ms);
  // the frames, and the real people's own update time over them (ms per frame; window.__vlPeopleTime, real-people.ts)
  let people = null;
  const frames = async secs => { const r = await page.evaluate(secs => new Promise(res => { const ft = []; let last = performance.now(); const t0 = last; const P = window.__vlPeopleTime, m0 = P?.ms ?? 0, c0 = P?.calls ?? 0;
    const f = now => { ft.push(now - last); last = now; if (now - t0 < secs * 1000) requestAnimationFrame(f); else res({ ft, ms: (P?.ms ?? 0) - m0, calls: (P?.calls ?? 0) - c0 }); }; requestAnimationFrame(f); }), secs);
    people = { msPerFrame: +(r.ms / r.ft.length).toFixed(2), updatesPerFrame: +(r.calls / r.ft.length).toFixed(1) }; return r.ft; };
  const gpu = () => page.evaluate(async () => {
    const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if (!ext) return null;
    const one = async () => { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT);
      for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
      const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6; };
    for (let i = 0; i < 4; i++) await one();
    const ms = []; for (let i = 0; i < 20; i++) { const x = await one(); if (x !== null) ms.push(x); }
    ms.sort((a, b) => a - b); return ms.length ? { median: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * .9)].toFixed(2) } : null;
  });
  const sum = ft => { const a = ft.slice(10).sort((p, q) => p - q), k = x => +a[Math.min(a.length - 1, Math.floor(a.length * x))].toFixed(1); return { n: a.length, median: k(.5), p90: k(.9), p99: k(.99) }; };
  const census = () => page.evaluate(() => { const r = window.__vlDebug.renderer.info.render; let real = 0, kit = 0;
    window.__vlDebug.scene.traverse(o => { if (o.isSkinnedMesh && o.visible) { if (o.material?.customProgramCacheKey?.().startsWith?.('vl-person')) real++; else kit++; } });
    return { calls: r.calls, tris: r.triangles, skinnedReal: real, skinnedOther: kit, renderer: window.__vlDebug.renderer.getContext().getParameter(0x1F01) }; });
  await page.waitForFunction(() => !!window.__vlCourtScene, null, { timeout: 90000 });
  if (where === 'film') {
    await page.waitForFunction(() => (window.__vlFilm?.t ?? 0) >= 35.5, null, { timeout: 180000 });
    await page.screenshot({ path: `${h.OUT}/board4-a.png` });
    const ft = await frames(5); await page.screenshot({ path: `${h.OUT}/board4-b.png` });
    const c = await census(), g = await gpu();
    console.log('PM2TIME', JSON.stringify({ where, t: await page.evaluate(() => window.__vlFilm?.t), frames: sum(ft), people, gpu: g, census: c }));
  } else {
    await wait(14000);   // the isle's dressing and every person's file in
    // Zip on the court's south side, looking north over the pairs, the bench and the rider (the view the morning walk has)
    await page.evaluate(() => window.__arcade.pose(-1.0, 2.6, 0, .2, 4, 0)); await wait(2500);
    await page.screenshot({ path: `${h.OUT}/morning-a.png` });
    const ft = await frames(8); await page.screenshot({ path: `${h.OUT}/morning-b.png` });
    const c = await census(), g = await gpu();
    console.log('PM2TIME', JSON.stringify({ where, frames: sum(ft), people, gpu: g, census: c }));
  }
};
