// Task WH1: the wheel and the say line, the same script before and after (run by pf2look.mjs --live 1 --script).
//   WH1_OUT=quality/wh1/b0-844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <build>
//     --out <scratch> --extra "&film=0" --wait 9000 --script tools/probes/wh1-probe.mjs
//   WH1_MODE=shell (with --extra "&film=0&ag1=trap"): inside the Warden's shell
// court: 1 the say line at rest (as the first view opens it) and in use (typed); 2 frame cost by the pool, wheel shut and
// open (GPU timer queries round one whole draw, rAF intervals, main-thread busy a frame); 3 two pictures and a moment
// gathered as a player does; 4 the wheel by a mouse hold on his chest: open, turning, turned, a hovered piece, a row and its
// ghost, made. shell: the say line in use, the wheel open, a row. Every still is looked at.
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.WH1_OUT || 'quality/wh1/probe', MODE = process.env.WH1_MODE || 'court'; mkdirSync(OUT, { recursive: true });
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms), log = [];
  const note = (k, v) => { log.push({ t: +ts(), k, v }); console.log(ts(), k, typeof v === 'string' ? v : JSON.stringify(v)); };
  let n = 0; const shot = async name => { const f = `${OUT}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); note('shot', f); };
  const ok = await page.waitForFunction(() => !!window.__vlPlay?.pieces && !!window.__vlRun, null, { timeout: 60000 }).then(() => true).catch(() => false);
  if (!ok) { note('NO PLAY', ''); return; }
  note('gl', await page.evaluate(() => { const gl = window.__vlDebug.renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; }));
  // the court's place models arrive 15-30 s after the first picture
  await wait(24000);
  const view0 = await page.evaluate(() => window.__arcade.snapshot().view);
  const stand = async (x, z, tx, tz, zoom) => { const yaw = Math.atan2(-(tx - x), -(tz - z)); await page.evaluate(([x, z, yaw, p, zm]) => window.__arcade.pose(x, z, yaw, p, zm, yaw), [x, z, yaw, view0.pitch, zoom ?? view0.zoom]); };
  const toward = (tx, tz, d) => page.evaluate(([tx, tz, d]) => { const z = window.__arcade.snapshot().position; const dx = z[0] - tx, dz = z[2] - tz, l = Math.hypot(dx, dz) || 1; return [tx + dx / l * d, tz + dz / l * d]; }, [tx, tz, d]);
  const chestPx = () => page.evaluate(() => { const D = window.__vlDebug, z = window.__arcade.snapshot().position, v = new D.THREE.Vector3(z[0], z[1] + .85, z[2]).project(D.camera), r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; });
  const pieceAt = id => page.evaluate(id => { const D = window.__vlDebug, w = window.__vlPlay.pieces.wheel; let g = null; w.root.traverse(x => { if (x.name === 'piece-' + id) g = x; }); if (!g) return null; const v = g.getWorldPosition(new D.THREE.Vector3()).project(D.camera), r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; }, id);
  const isOpen = () => page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen);
  const sayState = () => page.evaluate(() => ({ open: window.__vlDream?.line?.isOpen, text: window.__vlDream?.line?.text }));
  const openWheel = async () => { const pc = await chestPx(); await page.mouse.move(pc[0], pc[1]); await page.mouse.down(); await wait(600); await page.mouse.up(); await wait(800);
    if (!(await isOpen())) { await page.keyboard.down('Space'); await wait(520); await page.keyboard.up('Space'); await wait(800); } note('wheel open', await isOpen()); };
  const sayLine = async (label, text) => {
    if (!(await sayState()).open) { await page.evaluate(() => window.__vlPlay.openLine()); await wait(500); }
    await shot('say-' + label + '-rest'); note('say rest', await sayState());
    await page.keyboard.type(text, { delay: 90 }); await wait(500); await shot('say-' + label + '-typed'); note('say typed', await sayState());
    await page.evaluate(() => window.__vlPlay.closeLine()); await wait(700);
  };

  if (MODE === 'shell') {
    for (let i = 0; i < 40 && (await page.evaluate(() => window.__vlPlay.trap?.state)) !== 'closed'; i++) await wait(500);
    note('trap', await page.evaluate(() => window.__vlPlay.trap?.state));
    // two pictures inside the shell (the bell, the flowers), as a player would look at them
    for (const [id, x, z, d] of [['pic-bell', 1.25, -2.1, 3], ['pic-flower', -3.35, 4.3, 2.4]]) {
      const [sx, sz] = await toward(x, z, d); await stand(sx, sz, x, z); for (let w = 0; w < 7000 && !(await page.evaluate(id => window.__vlPlay.pieces.gather.has(id), id)); w += 300) await wait(300);
      note('gathered ' + id, await page.evaluate(id => window.__vlPlay.pieces.gather.has(id), id)); }
    await stand(.3, 4.2, .3, 0); await wait(2500);
    await sayLine('shell', 'kite bird');
    await shot('shell-wheel-shut'); await openWheel(); await shot('shell-wheel-open');
    const ids = await page.evaluate(() => window.__vlPlay.pieces.pieces.map(p => p.id)); note('pieces', ids);
    for (const id of ids.slice(0, 2)) await page.evaluate(id => window.__vlPlay.pieces.pick(id), id);
    await wait(900); note('row', await page.evaluate(() => window.__vlPlay.pieces.row)); await shot('shell-row-ghost');
    await page.evaluate(() => window.__vlPlay.pieces.close()); await wait(600);
    writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1)); return;
  }

  // ── 1 the say line, as the first view has it ──
  await sayLine('court', 'a big kite');
  // ── 2 frame cost, one view by the pool ──
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  const metric = async () => { const m = (await cdp.send('Performance.getMetrics')).metrics; const g = k => m.find(x => x.name === k)?.value ?? 0; return { task: g('TaskDuration') }; };
  const gpu = () => page.evaluate(async () => {
    const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const one = async () => { if (!ext) return null; const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT);
      for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
      const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6; };
    for (let i = 0; i < 6; i++) await one();
    const ms = []; for (let i = 0; i < 30; i++) { const x = await one(); if (x !== null) ms.push(x); }
    ms.sort((a, b) => a - b); return ms.length ? { n: ms.length, median: +ms[ms.length >> 1].toFixed(3), p90: +ms[Math.floor(ms.length * .9)].toFixed(3) } : null; });
  const frames = async label => {
    await page.evaluate(() => window.__vlPlay.pieces.resetCost()); const a = await metric();
    const ft = await page.evaluate(ms => new Promise(res => { const a = []; let l = performance.now(); const t0 = l; const f = now => { a.push(now - l); l = now; if (now - t0 < ms) requestAnimationFrame(f); else res(a); }; requestAnimationFrame(f); }), 4000);
    const b = await metric(); const s = ft.slice(3).sort((x, y) => x - y), q = p => +s[Math.floor(p * (s.length - 1))].toFixed(2);
    note('FRAMES ' + label, { n: s.length, median: q(.5), p90: q(.9), max: q(1), taskMsPerFrame: +((b.task - a.task) * 1000 / ft.length).toFixed(2), pieces: await page.evaluate(() => window.__vlPlay.pieces.cost) });
    note('GPU ' + label, await gpu());
    // (the wheel's cost on the real frame: whole draws with the pieces' root shown and hidden, alternating, 40 pairs, so the
    // card's clock states fall on both alike; the median of the pairs' differences)
    note('GPU paired ' + label, await page.evaluate(async () => {
      const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), root = window.__vlPlay.pieces.root; if (!ext) return null;
      const one = async on => { const was = root.visible; root.visible = on && was; const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); root.visible = was;
        for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
        const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6; };
      for (let i = 0; i < 4; i++) await one(true);
      const on = [], off = [], diff = []; for (let i = 0; i < 40; i++) { const a = await one(i % 2 === 0), b = await one(i % 2 !== 0); const x = i % 2 === 0 ? [a, b] : [b, a]; if (x[0] !== null && x[1] !== null) { on.push(x[0]); off.push(x[1]); diff.push(x[0] - x[1]); } }
      const med = v => { const s = [...v].sort((a, b) => a - b); return s.length ? +s[s.length >> 1].toFixed(3) : null; };
      return { pairs: diff.length, withWheel: med(on), withoutWheel: med(off), medianDiff: med(diff), shown: root.visible }; }));
    // the wheel's own draw: only the pieces' root, over the frame, timed alone (what the wheel adds on the card): 20 draws in one
    // query, divided by 20 (one draw is at the timer's floor)
    note('GPU wheel only ' + label, await page.evaluate(async () => {
      const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), root = window.__vlPlay.pieces.root, cam = window.__vlDebug.camera; if (!ext) return null;
      const one = async () => { const ac = r.autoClear, rt = r.getRenderTarget(); r.autoClear = false; r.setRenderTarget(null); const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); for (let k = 0; k < 20; k++) r.render(root, cam); gl.endQuery(ext.TIME_ELAPSED_EXT); r.setRenderTarget(rt); r.autoClear = ac;
        for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
        const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6 / 20; };
      for (let i = 0; i < 4; i++) await one();
      const ms = []; for (let i = 0; i < 30; i++) { const x = await one(); if (x !== null) ms.push(x); }
      let draws = 0; root.traverseVisible(x => { if (x.isMesh || x.isSprite) draws++; });
      { const ac = r.autoClear, rt = r.getRenderTarget(); r.autoClear = false; r.setRenderTarget(null); r.render(root, cam); draws += ' calls ' + r.info.render.calls + ' tris ' + r.info.render.triangles + ' camLayers ' + cam.layers.mask; r.setRenderTarget(rt); r.autoClear = ac; }
      ms.sort((a, b) => a - b); return ms.length ? { n: ms.length, median: +ms[ms.length >> 1].toFixed(4), p90: +ms[Math.floor(ms.length * .9)].toFixed(4), visibleMeshes: draws } : null; }));
  };
  await page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, -.35, p, z, -.35), [view0.pitch, view0.zoom]); await wait(5000);
  for (const pass of [1, 2]) {
    await frames('wheel shut ' + pass);
    for (let i = 0; i < 4 && !(await isOpen()); i++) { await page.evaluate(() => window.__vlPlay.pieces.hold()); await wait(600); } await wait(1200);
    await frames('wheel open ' + pass + ' (' + (await isOpen()) + ')');
    if (pass === 1) await shot('pool-wheel-open');
    await page.evaluate(() => window.__vlPlay.pieces.close()); await wait(1000);
  }
  if (process.env.WH1_ONLY === 'timing') { writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1)); return; }
  await page.evaluate(() => window.__vlPlay.pieces.close()); await wait(800);
  // ── 3 gathering ──
  for (const [id, x, z, d] of [['pic-bell', 1.25, -2.1, 3], ['pic-kite', -3.55, -3.85, 3], ['pic-flower', -3.35, 4.3, 2.4]]) {
    const [sx, sz] = await toward(x, z, d); await stand(sx, sz, x, z); for (let w = 0; w < 7000 && !(await page.evaluate(id => window.__vlPlay.pieces.gather.has(id), id)); w += 300) await wait(300);
    note('gathered ' + id, await page.evaluate(id => window.__vlPlay.pieces.gather.has(id), id)); }
  { const [sx, sz] = await toward(2.2, 4.68, 3.2); await stand(sx, sz, 2.2, 4.68);
    for (let t = 0; t < 26000 && (await page.evaluate(() => window.__vlPlay.pieces.gather.holdable?.id ?? null)) !== 'mo-running'; t += 250) await wait(250);
    await shot('moment-holdable'); await page.keyboard.down('Space'); await wait(520); await page.keyboard.up('Space'); await wait(1600);
    note('gathered mo-running', await page.evaluate(() => window.__vlPlay.pieces.gather.has('mo-running'))); }
  // ── 4 the wheel ──
  await stand(-.5, 1.5, -.5, -3); await wait(1500); await page.evaluate(() => window.__vlPlay.closeLine()); await wait(300);
  await shot('wheel-shut');
  await openWheel(); await shot('wheel-open');
  { const pc = await chestPx(); await page.mouse.move(pc[0] + 120, pc[1]); await page.mouse.wheel(0, 300); await wait(140); await shot('wheel-turning'); await wait(900); await shot('wheel-turned'); }
  { const at = await pieceAt('pic-kite'); if (at) { await page.mouse.move(at[0], at[1]); await wait(600); await shot('hover-pic-kite'); } else note('no kite on wheel', ''); }
  for (const id of ['pic-kite', 'mo-running']) { const at = await pieceAt(id); if (at) { await page.mouse.click(at[0], at[1]); await wait(400); } else await page.evaluate(id => window.__vlPlay.pieces.pick(id), id); }
  await wait(900); note('row', await page.evaluate(() => window.__vlPlay.pieces.row)); await shot('row-ghost');
  { const c = await chestPx(); await page.mouse.click(c[0], c[1]); } await wait(1400); await shot('row-made');
  const th = await page.evaluate(() => window.__vlPlay.things.slice(-1)[0]); note('made', th ? { word: th.word } : null);
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
};
