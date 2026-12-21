// Task MT1: the main thread's share of a frame, at one place, in a fresh browser (live, RTX, 844x390, High).
//   MT1_WHEN=first|warden|gate MT1_DO=time,calls,prof VL_DRAW=always bash tools/probes/mt1-run.sh tools/probes/pf2look.mjs --live 1 \
//     --viewport 844x390 --input touch --out <dir> --extra "&film=0[&run=warden|&run=gate][&mt1=0]" --script tools/probes/mt1-probe.mjs
// time: 600 frame intervals (median, p90, p99), renderer.render calls a frame, draws, then the GPU timer (60 draws).
// calls: every renderer.render call in one frame: who makes it, which scene and camera, objects visible, draws, shadow renders.
// prof: a 5 s CPU profile (busy ms a frame; the profiler slows the page: read the shares).
import { writeFileSync } from 'node:fs';
export default async (h, page) => {
  const wait = ms => page.waitForTimeout(ms);
  const WHEN = process.env.MT1_WHEN || 'first', DO = (process.env.MT1_DO || 'time').split(',');
  if (WHEN === 'warden') { for (let i = 0; i < 80; i++) { if (await page.evaluate(() => window.__vlRun?.phase === 'scene')) break; await wait(500); } await wait(5000); }
  else if (WHEN === 'gate') { for (let i = 0; i < 80; i++) { if (await page.evaluate(() => window.__vlRun?.phase === 'gate')) break; await wait(250); } await wait(3000); }
  else await wait(9000);
  console.log('MT1 at', WHEN, JSON.stringify(await page.evaluate(() => ({ phase: window.__vlRun?.phase, pos: window.__arcade.snapshot().position.map?.(v => +v.toFixed(1)) ?? window.__arcade.snapshot().position, gl: window.__vlDebug.renderer.getContext().getParameter(0x1F01) }))));
  const out = { when: WHEN };
  if (DO.includes('calls')) {
    out.calls = await page.evaluate(async () => {
      const r = window.__vlDebug.renderer, rows = [], sm = r.shadowMap, o0 = r.render, s0 = sm.render;
      let inShadow = 0, shadowDraws = 0;
      await new Promise(res => requestAnimationFrame(res));
      let on = false, fr = 0; const i0 = r.info.reset; r.info.reset = function () { fr++; return i0.call(this); };
      sm.render = function (...a) { if (!on) return s0.apply(this, a); const c = r.info.render.calls, t = performance.now(); inShadow++; s0.apply(this, a); shadowDraws += r.info.render.calls - c; rows.at(-1) && (rows.at(-1).shadowMs = +(performance.now() - t).toFixed(2)); };
      r.render = function (scene, camera) {
        if (!on) return o0.call(this, scene, camera);
        const st = new Error().stack.split('\n').slice(2, 6).map(l => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?[^:)]*/, '')).join(' < ');
        let all = 0, vis = 0; scene.traverse(() => all++); scene.traverseVisible(() => vis++);
        const c = r.info.render.calls, sh = shadowDraws, t = performance.now(), rt = r.getRenderTarget();
        rows.push({ fr, by: st, scene: (scene.name || scene.type) + '/' + scene.children.length, all, vis, cam: (camera.name || camera.type), layers: camera.layers.mask, rt: rt ? rt.width + 'x' + rt.height : 'screen', auto: scene.matrixWorldAutoUpdate });
        const row = rows.at(-1);
        o0.call(this, scene, camera);
        row.draws = r.info.render.calls - c - (shadowDraws - sh); row.shadowDraws = shadowDraws - sh; row.ms = +(performance.now() - t).toFixed(2);
      };
      on = true; fr = 0;
      for (let i = 0; i < 6 && fr < 4; i++) await new Promise(res => setTimeout(res, 50));
      on = false; r.render = o0; sm.render = s0; r.info.reset = i0;
      // (a frame starts at the game's renderer.info.reset: keep frames 1 and 2, whole ones)
      const keep = rows.filter(x => x.fr === 1 || x.fr === 2);
      return { rows: keep, frames: fr, inShadow, shadowAuto: sm.autoUpdate, shadowType: sm.type };
    });
    console.log('MT1 calls', out.calls.rows.length, 'renders; shadow map renders', out.calls.inShadow, 'auto', out.calls.shadowAuto);
    for (const r of out.calls.rows) console.log('MT1 call', JSON.stringify(r));
  }
  if (DO.includes('census')) {
    // the main colour pass's draws in one frame, by group (the outermost named ancestor under the scene, then the nearest),
    // with how many distinct materials and geometries: where merging could pay
    out.census = await page.evaluate(async () => {
      const r = window.__vlDebug.renderer, sc = window.__vlDebug.scene, o0 = r.renderBufferDirect, g = new Map(); let on = false, total = 0;
      r.renderBufferDirect = function (cam, scene, geo, mat, obj, grp) {
        if (on && scene === sc && cam.layers.mask === 1 && r.getRenderTarget()?.width !== 512) {
          const names = []; for (let x = obj; x && x !== sc; x = x.parent) if (x.name) names.push(x.name);
          const k = (names.at(-1) ?? '(anon ' + (obj.parent === sc ? 'top' : obj.parent?.type) + ')') + ' | ' + (names[0] ?? obj.type);
          const e = g.get(k) ?? { n: 0, mats: new Set(), geos: new Set(), skinned: 0, inst: 0, transp: 0 }; e.n++; total++; e.mats.add(mat.uuid); e.geos.add(geo.uuid); if (obj.isSkinnedMesh) e.skinned++; if (obj.isInstancedMesh) e.inst++; if (mat.transparent) e.transp++; g.set(k, e);
        }
        return o0.call(this, cam, scene, geo, mat, obj, grp);
      };
      await new Promise(res => requestAnimationFrame(res)); on = true; await new Promise(res => requestAnimationFrame(res)); await new Promise(res => requestAnimationFrame(res)); on = false; r.renderBufferDirect = o0;
      return { total, groups: [...g].sort((a, b) => b[1].n - a[1].n).slice(0, 45).map(([k, e]) => [k, e.n, e.mats.size, e.geos.size, e.skinned, e.inst, e.transp]) };
    });
    console.log('MT1 census main-pass draws (2 frames)', out.census.total);
    for (const x of out.census.groups) console.log('MT1 census', JSON.stringify(x));
  }
  // (the Gate soon asks and the run goes to its end, nearly nothing drawn: say what is visible, so such a run can be thrown out)
  if (WHEN === 'gate') console.log('MT1 gate visible', await page.evaluate(() => { let v = 0; window.__vlDebug.scene.traverseVisible(() => v++); return v; }));
  if (DO.includes('time')) {
    out.time = await page.evaluate(async () => {
      const r = window.__vlDebug.renderer, f0 = r.info.render.frame;
      const ft = await new Promise(res => { const a = []; let l = performance.now(); const f = n => { a.push(n - l); l = n; if (a.length < 605) requestAnimationFrame(f); else res(a); }; requestAnimationFrame(f); });
      const renders = r.info.render.frame - f0, calls = r.info.render.calls, tris = r.info.render.triangles;
      const s = ft.slice(5).sort((a, b) => a - b), q = p => +s[Math.floor(p * (s.length - 1))].toFixed(2);
      const gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
      let g = null;
      if (ext) { const one = async () => { const qy = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, qy); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT);
          for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(qy, gl.QUERY_RESULT_AVAILABLE)) break; }
          const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(qy, gl.QUERY_RESULT); gl.deleteQuery(qy); return bad ? null : ns / 1e6; };
        for (let i = 0; i < 8; i++) await one(); const ms = []; for (let i = 0; i < 60; i++) { const x = await one(); if (x !== null) ms.push(x); }
        ms.sort((a, b) => a - b); g = ms.length ? { p25: +ms[Math.floor(ms.length * .25)].toFixed(2), median: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * .9)].toFixed(2) } : null; }
      let all = 0, vis = 0; window.__vlDebug.scene.traverse(() => all++); window.__vlDebug.scene.traverseVisible(() => vis++);
      const walk = window.__vlWalk ? { seen: window.__vlWalk.seen, redone: window.__vlWalk.redone } : null;
      return { walk, frame: { median: q(.5), p90: q(.9), p99: q(.99), over7: +(s.filter(x => x > 7.6).length / s.length).toFixed(2) }, rendersPerFrame: +(renders / 605).toFixed(1), draws: calls, tris, gpu: g, objects: [all, vis] };
    });
    console.log('MT1 time', WHEN, JSON.stringify(out.time));
    await page.screenshot({ path: h.OUT + '/mt1-' + WHEN + '.png' });
  }
  if (DO.includes('prof')) {
    const prof = await page.context().newCDPSession(page); await prof.send('Profiler.enable'); await prof.send('Profiler.setSamplingInterval', { interval: 200 });
    const f0 = await page.evaluate(() => { window.__supN = 0; const f = () => { window.__supN++; requestAnimationFrame(f); }; requestAnimationFrame(f); return window.__vlDebug.renderer.info.render.frame; });
    await prof.send('Profiler.start'); await wait(5000); const { profile } = await prof.send('Profiler.stop');
    const renders = (await page.evaluate(() => window.__vlDebug.renderer.info.render.frame)) - f0, frames = await page.evaluate(() => window.__supN);
    writeFileSync(`${h.OUT}/mt1-${WHEN}.cpuprofile`, JSON.stringify(profile));
    const byId = new Map(profile.nodes.map(n => [n.id, n])), dt = profile.timeDeltas, cnt = new Map();
    profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) ?? 0) + (dt[i] ?? 0)));
    const self = new Map(), file = new Map(); let total = 0, idle = 0;
    for (const [id, us] of cnt) { const cf = byId.get(id).callFrame, fl = cf.url.split('/').slice(-2).join('/') || '(native)', k = `${cf.functionName || '(anon)'} ${fl}:${cf.lineNumber + 1}`;
      if (cf.functionName === '(idle)') { idle += us; continue; } total += us; self.set(k, (self.get(k) ?? 0) + us); file.set(fl, (file.get(fl) ?? 0) + us); }
    const per = v => +(v / 1000 / Math.max(1, frames)).toFixed(2);
    out.prof = { fps: +(frames / 5).toFixed(0), rendersPerFrame: +(renders / Math.max(1, frames)).toFixed(1), busy: per(total), idle: per(idle),
      files: [...file].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => [k, per(v)]), funcs: [...self].sort((a, b) => b[1] - a[1]).slice(0, 26).map(([k, v]) => [k, per(v)]) };
    console.log('MT1 prof', WHEN, 'fps', out.prof.fps, 'renders/frame', out.prof.rendersPerFrame, 'busy ms/frame', out.prof.busy, 'idle', out.prof.idle);
    console.log('MT1 prof files', JSON.stringify(out.prof.files));
    console.log('MT1 prof funcs', JSON.stringify(out.prof.funcs));
  }
  writeFileSync(`${h.OUT}/mt1-${WHEN}.json`, JSON.stringify(out, null, 1));
};
