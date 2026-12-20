// Task AN4: the morning's frame time, and where the main thread's time goes (from pm2-time.mjs, the same view: Zip on the
// court's south side looking north over the pairs, the bench and the rider). The page's own frames over 8 s (rAF intervals,
// live), the real people's own update time, the GPU timer over 20 draws, then a 6 s CPU profile (self time by function).
//   VL_DRAW=always bash tools/probes/an4-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/an4/time-<label> --extra "&film=0[&cmu=0]" --script tools/probes/an4-time.mjs
import { writeFileSync } from 'node:fs';
export default async (h, page, arg) => {
  const wait = ms => page.waitForTimeout(ms);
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
  const sum = ft => { const a = ft.slice(10).sort((p, q) => p - q), k = x => +a[Math.min(a.length - 1, Math.floor(a.length * x))].toFixed(1); return { n: a.length, median: k(.5), p90: k(.9), p99: k(.99), over15: +(a.filter(x => x > 15).length / a.length).toFixed(3) }; };
  const census = () => page.evaluate(() => { const r = window.__vlDebug.renderer.info.render; let real = 0, kit = 0;
    window.__vlDebug.scene.traverse(o => { if (o.isSkinnedMesh && o.visible) { if (o.material?.customProgramCacheKey?.().startsWith?.('vl-person')) real++; else kit++; } });
    return { calls: r.calls, tris: r.triangles, skinnedReal: real, skinnedOther: kit, renderer: window.__vlDebug.renderer.getContext().getParameter(0x1F01) }; });
  await page.waitForFunction(() => !!window.__vlCourtScene, null, { timeout: 90000 });
  await wait(+arg('settle', '14000'));   // the isle's dressing and every person's file in
  await page.evaluate(() => window.__arcade.pose(-1.0, 2.6, 0, .2, 4, 0)); await wait(2500);
  await page.screenshot({ path: `${h.OUT}/morning-a.png` });
  const ft = await frames(8); await page.screenshot({ path: `${h.OUT}/morning-b.png` });
  const c = await census(), g = await gpu();
  // the main thread: a sampled CPU profile over 6 s (self time per function, and the share of the time the thread was busy)
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  await cdp.send('Profiler.start'); await wait(6000); const { profile } = await cdp.send('Profiler.stop');
  const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n])); let total = 0, idle = 0;
  profile.samples.forEach((id, i) => { const dt = (profile.timeDeltas[i] ?? 0) / 1000; total += dt; const n = byId.get(id), f = n.callFrame;
    const key = `${f.functionName || '(anon)'} ${(f.url || '').split('/').pop()}:${f.lineNumber + 1}`;
    if (/^\((idle|program|garbage collector)\)/.test(f.functionName)) { if (f.functionName === '(idle)') idle += dt; }
    self.set(key, (self.get(key) ?? 0) + dt); });
  // inclusive: each sample counted once for every distinct function on its stack
  const parent = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  const incl = new Map();
  profile.samples.forEach((id, i) => { const dt = (profile.timeDeltas[i] ?? 0) / 1000, seen = new Set(); let x = id;
    while (x != null) { const f = byId.get(x).callFrame, key = `${f.functionName || '(anon)'} ${(f.url || '').split('/').pop()}:${f.lineNumber + 1}`; if (!seen.has(key)) { seen.add(key); incl.set(key, (incl.get(key) ?? 0) + dt); } x = parent.get(x); } });
  const inclTop = [...incl.entries()].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, v]) => `${(v / 6).toFixed(2)} ms/s ${k}`);
  writeFileSync(`${h.OUT}/cpu-incl.txt`, inclTop.join('\n') + '\n');
  const objs = await page.evaluate(() => { let all = 0, vis = 0, bones = 0, auto = 0; window.__vlDebug.scene.traverse(o => { all++; if (o.visible) vis++; if (o.isBone) bones++; if (o.matrixWorldAutoUpdate !== false && o.matrixAutoUpdate !== false) auto++; }); return { all, vis, bones, auto }; });
  console.log('AN4OBJ', JSON.stringify(objs));
  const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => `${(v / 6).toFixed(2)} ms/s ${k}`);
  const out = { where: 'morning', frames: sum(ft), people, gpu: g, census: c, cpu: { busyShare: +((total - idle) / total).toFixed(3), msPerSec: +((total - idle) / 6).toFixed(1) } };
  console.log('AN4TIME', JSON.stringify(out));
  writeFileSync(`${h.OUT}/cpu-top.txt`, top.join('\n') + '\n'); console.log(top.slice(0, 18).join('\n'));
};
