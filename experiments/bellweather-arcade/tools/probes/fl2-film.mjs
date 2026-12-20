// Task FL2 (from fl1-film.mjs): watch the opening film on the RTX, muted.
//  true speed, frame times (no screenshots while it plays):
//   bash tools/probes/fl2-run.sh tools/probes/fl2-film.mjs --viewport 844x390 --input touch --out quality/fl2/live
//  --cast 1: also keep one screencast frame per film second (CDP screencast: no stall), named c<sec>.jpg
//  --at 1,4,8: stills sought to those times (capture mode, not true speed)
//  --after N: keep watching N s after the hand-over (stills every second of it with --cast)
//  --skip S: tap at film time S (the tap-to-skip)
//  VL_VIDEO=<dir> records a webm (the recorder costs frame time: time without it)
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'FL2 film', outDefault: 'quality/fl2/live', tool: 'fl2film', lane: 'art' });
const { page } = h;
const at = arg('at', '').split(',').filter(Boolean).map(Number);
const LIVE = !at.length, CAST = !!arg('cast', ''), SKIP = +arg('skip', '0'), SHOTS = +arg('shots', '0');   // --shots N: a screenshot every N film s (stalls: not for timing)
const errs = [];
page.on('console', m => { const t = m.text(); if (/\[film\]|error|Error|warn/i.test(t) && !/GPU stall|WebGL-/.test(t)) console.log('[page]', t.slice(0, 300)); });
page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0&film=1' + (LIVE ? '' : '&capture=1&simlife=1') + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlFilm?.playing || !!window.__vlFilm?.handed, null, { timeout: 120000 }).catch(() => console.log('NOT PLAYING'));
const T0 = Date.now(), log = [];
const stat = () => page.evaluate(() => { const f = window.__vlFilm, s = window.__arcade.snapshot(); return { t: f?.t, board: f?.board, playing: f?.playing, handed: f?.handed, cam: s.camera.map(v => +v.toFixed(2)), fov: +window.__vlDebug.camera.fov.toFixed(1), run: window.__vlRun?.phase, draws: s.draws, tris: s.triangles }; });
if (!LIVE) {
  for (const x of at) {
    // --lead S: seek S s early and play up to x, so the rig's own blends (an expression, a look) are as they would be in play
    const lead = +arg('lead', '0');
    await page.evaluate(([x, lead]) => { window.__vlFilm.seek(x - lead); for (let k = Math.round(lead / .05); k > 0; k--) window.__arcade.simulate(.05); window.__arcade.simulate(.05); }, [x, lead]);
    const name = `${h.OUT}/t${String(x).replace('.', '_').padStart(4, '0')}.png`;
    await page.screenshot({ path: name }); const s = await stat();
    // --gpu 1: the GPU's time for this frame drawn 24 times (EXT_disjoint_timer_query around one draw, as oa1-look --time)
    if (arg('gpu', '')) s.gpu = await page.evaluate(async () => {
      const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext) return null;
      const one = async () => { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT);
        for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
        const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6; };
      for (let i = 0; i < 4; i++) await one();
      const ms = []; for (let i = 0; i < 24; i++) { const x = await one(); if (x !== null) ms.push(x); } ms.sort((a, b) => a - b);
      return ms.length ? { median: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * .9)].toFixed(2), calls: r.info.render.calls, tris: r.info.render.triangles } : null; });
    log.push({ x, ...s }); console.log('still', x, JSON.stringify(s));
  }
} else {
  // the game's own frames: the gap between two of its steps (the sky's tick runs once in each, after the step, before the draw;
  // rAF gaps alone snap to the screen's 144 Hz and miss frames the game's cap leaves out), with the film's time and board
  if (arg('info', '')) await page.evaluate(() => { window.__fl2infoOn = 1; });
  await page.evaluate(() => { const ft = window.__fl2ft = []; window.__fl2gpu = []; let last = -1; const m = window.__vlMood, ot = m.tick;
    // (--info) what the renderer holds, per step: programs, textures, geometries; around the iris, the visible meshes too
    const INFO = window.__fl2infoOn, inf = window.__fl2info = []; let pv = '', pnames = new Set();
    m.tick = (...a) => { const now = performance.now(), x = window.__vlFilm; if (last > 0) ft.push([+(now - last).toFixed(2), x?.t ?? -1, x?.board ?? 0, x?.playing ? 1 : x?.handed ? 2 : 0]);
      if (INFO) { const r = window.__vlDebug?.renderer, i = r?.info, ft0 = x?.t ?? -1;
        if (i) { const cs = window.__vlCity?.stats, sh = cs?.shadow?.builds ?? -1, pb = JSON.stringify(cs?.probe ?? null).slice(0, 80); const v = `${i.programs?.length}|${i.memory.textures}|${i.memory.geometries}|${sh}|${pb}`;
          let vis = -1; if (ft0 > 9.3 && ft0 < 10.3) { vis = 0; window.__vlDebug.scene.traverseVisible(o => { if (o.isMesh || o.isPoints) vis++; }); }
          if (v !== pv || vis >= 0) { const names = (i.programs ?? []).map(p => p.name + ':' + p.cacheKey?.slice(0, 40)); const added = names.filter(n => !pnames.has(n)); pnames = new Set(names);
            inf.push({ t: +ft0.toFixed(3), gap: last > 0 ? +(now - last).toFixed(1) : 0, programs: i.programs?.length, textures: i.memory.textures, geometries: i.memory.geometries, vis, calls: i.render.calls, sh, pb, added: added.slice(0, 6) }); pv = v; } } }
      last = now; return ot.apply(m, a); }; });
  let cdp = null, lastT = -1, lastWall = Date.now(), want = 0; const frames = [];
  if (CAST) {
    cdp = await page.context().newCDPSession(page);
    cdp.on('Page.screencastFrame', async ev => { cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {});
      const ft = lastT + (Date.now() - lastWall) / 1000; if (lastT >= 0 && ft >= want) { frames.push([want, ev.data]); want = Math.floor(ft) + 1; } });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1 });
  }
  // (--prof a,b) a CPU profile of film time a..b (what runs in a long frame): top self time and the longest samples' stacks
  const PROF = arg('prof', '').split(',').filter(Boolean).map(Number); let prof = null, profOn = false, profDone = false;
  if (PROF.length) { prof = await page.context().newCDPSession(page); await prof.send('Profiler.enable'); await prof.send('Profiler.setSamplingInterval', { interval: 200 }); }
  let tapped = false, endAt = 0;
  for (;;) {
    const s = await page.evaluate(() => ({ t: window.__vlFilm?.t ?? -1, handed: !!window.__vlFilm?.handed, playing: !!window.__vlFilm?.playing }));
    if (Math.floor(s.t / 3) !== Math.floor(lastT / 3) && s.t >= 0 && !s.handed) console.log('at', JSON.stringify(await stat()));
    if (SHOTS && s.t >= want && !s.handed) { await page.screenshot({ path: `${h.OUT}/s${String(Math.floor(s.t)).padStart(4, '0')}.jpg`, quality: 80, type: 'jpeg' }); want = Math.floor(s.t) + SHOTS; }
    if (prof && !profOn && !profDone && s.t >= PROF[0]) { await prof.send('Profiler.start'); profOn = true; console.log('prof start', s.t); }
    if (prof && profOn && s.t >= PROF[1]) { const { profile } = await prof.send('Profiler.stop'); profOn = false; profDone = true; writeFileSync(`${h.OUT}/film.cpuprofile`, JSON.stringify(profile));
      const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n])); const dt = profile.timeDeltas; const cnt = new Map();
      profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) ?? 0) + (dt[i] ?? 0)));
      for (const [id, us] of cnt) { const n = byId.get(id), cf = n.callFrame, k = `${cf.functionName || '(anon)'} ${cf.url.split('/').pop()}:${cf.lineNumber}`; self.set(k, (self.get(k) ?? 0) + us); }
      console.log('PROF top self (ms):', JSON.stringify([...self].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, v]) => [k, +(v / 1000).toFixed(1)]))); }
    lastT = s.t; lastWall = Date.now();
    if (SKIP && !tapped && s.t >= SKIP) { tapped = true; const vp = page.viewportSize(); await page.mouse.click(vp.width / 2, vp.height / 2); console.log('tap at', s.t); }
    if (s.handed && !endAt) { endAt = Date.now(); console.log('handed at wall', ((endAt - T0) / 1000).toFixed(1)); log.push({ handover: await stat() }); }
    if (endAt && Date.now() - endAt > +arg('after', '2') * 1000) break;
    if ((Date.now() - T0) > 240000) { console.log('TIMEOUT'); break; }
    if (endAt && CAST) { lastT = 1000 + (Date.now() - endAt) / 1000; }
    await page.waitForTimeout(60);
  }
  if (cdp) { await cdp.send('Page.stopScreencast').catch(() => {}); for (const [w, d] of frames) writeFileSync(`${h.OUT}/c${String(w).padStart(4, '0')}.jpg`, Buffer.from(d, 'base64')); console.log('cast frames', frames.length); }
  const ft = await page.evaluate(() => window.__fl2ft);
  if (arg('info', '')) { const inf = await page.evaluate(() => window.__fl2info); writeFileSync(`${h.OUT}/info.json`, JSON.stringify(inf, null, 1));
    for (const r of inf.filter(r => r.t > 8.5 && r.t < 11)) console.log('INFO', JSON.stringify(r)); }
  const q = (a, k) => a[Math.min(a.length - 1, Math.floor(a.length * k))];
  const by = {}, sec = {}, longs = [];
  for (const [d, t, b, on] of ft) { if (on !== 1) continue; (by[b] ??= []).push(d); (sec[Math.floor(t)] ??= []).push(d); if (d > 60) longs.push([+t.toFixed(2), d]); }
  for (const b in by) { const a = by[b].slice(1).sort((x, y) => x - y); if (!a.length) continue;
    console.log(`FRAMES board ${b}: n ${a.length} median ${q(a, .5).toFixed(1)} ms p95 ${q(a, .95).toFixed(1)} ms max ${a[a.length - 1].toFixed(1)} ms`); log.push({ board: b, n: a.length, median: q(a, .5), p95: q(a, .95), max: a[a.length - 1] }); }
  const persec = Object.entries(sec).map(([s, a]) => { a = a.slice().sort((x, y) => x - y); return [+s, a.length, +q(a, .5).toFixed(1), +q(a, .95).toFixed(1), +a[a.length - 1].toFixed(1)]; }).sort((x, y) => x[0] - y[0]);
  console.log('PER SECOND [s, n, median, p95, max]:', persec.map(r => r.join('/')).join('  '));
  console.log('LONG FRAMES (>60 ms) [film t, ms]:', JSON.stringify(longs));
  log.push({ persec, longs });
  // the GPU per film second (the frame belongs to the second the film was in when its query began; t+1/144 late at most)
  const gp = await page.evaluate(() => window.__fl2gpu), gs = {}, gb = {};
  for (const [t, on, ms] of gp) { if (on !== 1) continue; (gs[Math.floor(t)] ??= []).push(ms); (gb[t < 6.9 ? 1 : t < 19 ? 2 : t < 34 ? 3 : t < 44 ? 4 : 5] ??= []).push(ms); }
  const gpers = Object.entries(gs).map(([s, a]) => { a = a.slice().sort((x, y) => x - y); return [+s, +q(a, .5).toFixed(2), +q(a, .95).toFixed(2)]; }).sort((x, y) => x[0] - y[0]);
  for (const b in gb) { const a = gb[b].slice().sort((x, y) => x - y); console.log(`GPU board ${b}: n ${a.length} median ${q(a, .5).toFixed(2)} ms p95 ${q(a, .95).toFixed(2)} ms max ${a[a.length - 1].toFixed(2)}`); log.push({ gpuBoard: b, median: q(a, .5), p95: q(a, .95) }); }
  console.log('GPU PER SECOND [s, median, p95]:', gpers.map(r => r.join('/')).join('  '));
  const gpost = gp.filter(r => r[1] === 2).map(r => r[2]).sort((x, y) => x - y);
  if (gpost.length) console.log(`GPU AFTER HAND-OVER: median ${q(gpost, .5).toFixed(2)} p95 ${q(gpost, .95).toFixed(2)}`);
  log.push({ gpers });
  const post = ft.filter(r => r[3] === 2).map(r => r[0]).slice(1).sort((x, y) => x - y);
  if (post.length) console.log(`AFTER HAND-OVER: n ${post.length} median ${q(post, .5).toFixed(1)} p95 ${q(post, .95).toFixed(1)} max ${post[post.length - 1].toFixed(1)}`);
  await page.screenshot({ path: `${h.OUT}/after.png` }); log.push({ after: await stat() });
}
// --yaws a,b,c: after the hand-over, the play camera turned to each yaw (Zip turned with it), a still each (__arcade.pose)
for (const y of arg('yaws', '').split(',').filter(Boolean).map(Number)) {
  const sn = await page.evaluate(() => window.__arcade.snapshot());
  await page.evaluate(([x, z, yw, pt, zm]) => window.__arcade.pose(x, z, yw, pt, zm, yw), [sn.position?.x ?? sn.position?.[0], sn.position?.z ?? sn.position?.[2], y, sn.view.pitch, sn.view.zoom]);
  await page.waitForTimeout(1500); await page.screenshot({ path: `${h.OUT}/yaw${y}.png` }); console.log('yaw', y, JSON.stringify({ was: sn.view, zipYaw: sn.zipYaw, pos: sn.position }));
}
for (const v of arg('views', '').split(';').filter(Boolean)) {
  const [name, nums] = v.split(':'); const n = nums.split(',').map(Number);
  await page.evaluate(([p, t]) => window.__arcade.frame(p, t), [n.slice(0, 3), n.slice(3, 6)]);
  await page.screenshot({ path: `${h.OUT}/${name}.png` }); console.log('view', name);
}
log.push({ errors: errs });
writeFileSync(h.OUT + '/log.json', JSON.stringify(log, null, 1));
console.log('FILM SECONDS', ((Date.now() - T0) / 1000).toFixed(1), 'page errors', errs.length);
await h.finish();
