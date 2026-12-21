// Task SW1: speech clear of the wheel and near its speaker; the wheel with many words; the pause card. The same script before
// and after (run by pf2look.mjs --live 1 --script). Every still is looked at.
//   SW1_MODE=wheel  SW1_OUT=quality/sw1/b0-844-wheel node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --root <build>/out --out <scratch> --wait 9000 --extra "&film=0" --script tools/probes/sw1-probe.mjs
//   SW1_MODE=gate  (--extra "&film=0&run=gate")   the Gate: Zip's answers
//   SW1_MODE=trap  (--extra "&film=0&ag1=trap")   the Warden's shell closing
//   SW1_MODE=scene (--extra "&film=0")            the first run's scene (Mira's choice, the Warden), started by __vlRun.come()
//   SW1_MODE=pause (--extra "&film=0")            the pause card, then Continue
// wheel: a line of Zip's in the air, the wheel opened under it (stills as it moves aside), a row and its ghost with a line,
// the wheel turned (many words), the frame cost with the wheel open (paired whole draws, as WH1's probe).
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.SW1_OUT || 'quality/sw1/probe', MODE = process.env.SW1_MODE || 'wheel'; mkdirSync(OUT, { recursive: true });
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms), log = [];
  const note = (k, v) => { log.push({ t: +ts(), k, v }); console.log(ts(), k, typeof v === 'string' ? v : JSON.stringify(v)); };
  const save = () => writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
  // what speech is drawn and where, against its speaker on screen and the wheel's ground
  const lines = () => page.evaluate(() => {
    const D = window.__vlDebug, G = window.__vlGuide, HW = window.__vlHudWorld, host = document.querySelector('#app') ?? document.body, W = host.clientWidth, H = host.clientHeight;
    const pr = p => { const v = p.clone().project(D.camera); return v.z > 1 ? null : [Math.round((v.x * .5 + .5) * W), Math.round((-v.y * .5 + .5) * H)]; };
    const on = G ? G.onScreen().map(q => ({ key: q.key, who: q.who, text: q.text.slice(0, 40), at: q.at ? (a => a ? pr(a) : null)(q.at()) : null })) : [];
    const drawn = HW ? HW.air.drawn.map(d => ({ key: d.key, who: d.who, a: +d.alpha.toFixed(2), box: [d.box.x0, d.box.y0, d.box.x1, d.box.y1].map(Math.round) })) : [];
    for (const d of drawn) { const q = on.find(x => x.key === d.key); if (q?.at) { const cx = Math.max(d.box[0], Math.min(d.box[2], q.at[0])), cy = Math.max(d.box[1], Math.min(d.box[3], q.at[1])); d.toSpeakerPx = Math.round(Math.hypot(cx - q.at[0], cy - q.at[1])); d.speaker = q.at; } }
    const P = window.__vlPlay?.pieces, reg = P?.region?.() ?? null, wl = P?.wheel?.isOpen ? P.wheel.layout : null;
    if (reg) for (const d of drawn) d.onWheelPx2 = Math.round(reg.reduce((s, r) => s + Math.max(0, Math.min(d.box[2], r.x1) - Math.max(d.box[0], r.x0)) * Math.max(0, Math.min(d.box[3], r.y1) - Math.max(d.box[1], r.y0)), 0));
    return { W, H, drawn, on: on.filter(q => !drawn.some(d => d.key === q.key)), wheel: wl ? { x: Math.round(wl.x), y: Math.round(wl.y), r: Math.round(wl.r), piece: Math.round(wl.piece) } : null, region: reg?.map(r => [r.x0, r.y0, r.x1, r.y1].map(Math.round)) ?? null, avoid: HW?.avoidNow?.().filter(r => !r.ease).map(r => [r.x0, r.y0, r.x1, r.y1].map(Math.round).concat(r.movingFace ? ['m'] : [])) ?? null };
  });
  let n = 0; const shot = async name => { const f = `${OUT}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); note('shot ' + name, await lines()); };
  const ok = await page.waitForFunction(() => !!window.__vlRun && !!window.__vlDebug, null, { timeout: 90000 }).then(() => true).catch(() => false);
  if (!ok) { note('NO RUN', ''); save(); return; }
  note('gl', await page.evaluate(() => { const gl = window.__vlDebug.renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; }));

  if (MODE === 'pause') {
    await wait(24000);   // (the court's place models)
    await page.evaluate(() => document.getElementById('pause').click()); await wait(900);
    await page.screenshot({ path: OUT + '/pause.png' });
    note('card', await page.evaluate(() => { const c = document.querySelector('#menu .menu-card'), r = c?.getBoundingClientRect(); return { text: c?.innerText.replace(/\s+/g, ' ').slice(0, 300), card: r ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null, scroll: c ? [c.scrollHeight, c.clientHeight] : null,
      buttons: [...document.querySelectorAll('#menu button')].filter(b => b.offsetParent).map(b => { const q = b.getBoundingClientRect(); return [b.id || b.textContent.trim().slice(0, 14), Math.round(q.width), Math.round(q.height), getComputedStyle(b).fontSize]; }) }; }));
    // the tabs still work: Settings, then back to Game
    await page.evaluate(() => document.getElementById('menu-tab-settings')?.click()); await wait(500); await page.screenshot({ path: OUT + '/pause-settings.png' });
    await page.evaluate(() => document.getElementById('menu-tab-game')?.click()); await wait(400);
    await page.evaluate(() => document.getElementById('resume').click()); await wait(700);
    note('resumed', await page.evaluate(() => ({ paused: window.__arcade.snapshot().paused, menuHidden: document.getElementById('menu').hidden })));
    save(); return;
  }
  if (MODE === 'gate') {
    for (let i = 0; i < 16; i++) { await wait(1500); if ((await page.evaluate(() => window.__vlRun?.phase)) === 'gate') break; }
    await wait(1500); await shot('landed');
    for (let i = 0; i < 40; i++) { await wait(600); const d = (await lines()).drawn; if (i > 12 || d.length) await shot('g' + String(i).padStart(2, '0')); if ((await page.evaluate(() => window.__vlRun?.phase)) === 'end' && i > 20) break; }
    save(); return;
  }
  if (MODE === 'trap') {
    await wait(20000);
    for (let i = 0; i < 18; i++) { await wait(1000); const d = (await lines()).drawn; if (d.length || i % 4 === 0) await shot('t' + String(i).padStart(2, '0')); }
    save(); return;
  }
  if (MODE === 'scene') {
    await wait(22000);
    note('come', await page.evaluate(() => { window.__vlRun.come?.(); return window.__vlRun.phase; }));
    for (let i = 0; i < 60; i++) { await wait(900); const d = (await lines()).drawn; if (d.length) await shot('s' + String(i).padStart(2, '0') + '-' + (await page.evaluate(() => window.__vlRun?.step ?? window.__vlRun?.phase))); if ((await page.evaluate(() => window.__vlRun?.phase)) === 'after' && i > 40) break; }
    save(); return;
  }

  // ── wheel ──
  if (!(await page.waitForFunction(() => !!window.__vlPlay?.pieces, null, { timeout: 30000 }).then(() => true).catch(() => false))) { note('NO PIECES', ''); save(); return; }
  await wait(24000);   // (the court's place models arrive 15-30 s after the first picture)
  const view0 = await page.evaluate(() => window.__arcade.snapshot().view);
  const stand = async (x, z, tx, tz) => { const yaw = Math.atan2(-(tx - x), -(tz - z)); await page.evaluate(([x, z, yaw, p, zm]) => window.__arcade.pose(x, z, yaw, p, zm, yaw), [x, z, yaw, view0.pitch, view0.zoom]); };
  const isOpen = () => page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen);
  const open = async () => { for (let i = 0; i < 4 && !(await isOpen()); i++) { await page.evaluate(() => window.__vlPlay.pieces.hold()); await wait(80); } };
  const say = (text, secs = 6) => page.evaluate(([t, s]) => window.__vlGuide.bark('Zip', t, s), [text, secs]);
  await stand(-.5, 1.5, -.5, -3); await wait(2500); await page.evaluate(() => window.__vlPlay.closeLine?.()); await wait(300);
  // 1 a line in the air, then the wheel opens under it
  await say('Mira’s page! The wind’s got it! It’s too high to grab.', 7); await wait(1600); await shot('line-shut');
  await open(); await wait(120); await shot('line-opening'); await wait(250); await shot('line-moving'); await wait(1100); await shot('line-open');
  await page.evaluate(() => window.__vlPlay.pieces.close()); await wait(2500);
  // a line said while the wheel is open
  await open(); await wait(900); await say('Which of these fits? Something that rings.', 6); await wait(1500); await shot('open-then-line');
  // 2 a row and its ghost, with a line
  const ids = await page.evaluate(() => window.__vlPlay.pieces.pieces.map(p => p.id)); note('pieces', ids);
  for (const id of ids.filter(x => x.startsWith('w:')).slice(0, 2)) await page.evaluate(id => window.__vlPlay.pieces.pick(id), id);
  await wait(900); await say('A long kite? Let me see it first.', 6); await wait(1500); await shot('row-ghost');
  await page.evaluate(() => window.__vlPlay.pieces.close()); await wait(1500);
  // 3 the wheel with many words: open, turned a little, turned far, hovered (mouse)
  await open(); await wait(1400); await shot('many-open');
  await page.evaluate(() => window.__vlPlay.pieces.wheel.turn(.9)); await wait(160); await shot('many-turning'); await wait(1000); await shot('many-turned');
  await page.evaluate(() => window.__vlPlay.pieces.wheel.turn(-2.6)); await wait(1200); await shot('many-turned-back');
  note('wheel', await page.evaluate(() => { const w = window.__vlPlay.pieces.wheel; return { layout: w.layout, front: w.front?.word, sizes: w.debug?.() ?? null }; }));
  await page.evaluate(() => window.__vlPlay.pieces.close()); await wait(1200);
  // 4 frame cost, wheel shut and open, by the pool (WH1's view and measure)
  await page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, -.35, p, z, -.35), [view0.pitch, view0.zoom]); await wait(5000);
  const paired = () => page.evaluate(async () => {
    const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), root = window.__vlPlay.pieces.root; if (!ext) return null;
    const one = async on => { const was = root.visible; root.visible = on && was; const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); root.visible = was;
      for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
      const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6; };
    for (let i = 0; i < 4; i++) await one(true);
    const on = [], off = [], diff = []; for (let i = 0; i < 40; i++) { const a = await one(i % 2 === 0), b = await one(i % 2 !== 0); const x = i % 2 === 0 ? [a, b] : [b, a]; if (x[0] !== null && x[1] !== null) { on.push(x[0]); off.push(x[1]); diff.push(x[0] - x[1]); } }
    const med = v => { const s = [...v].sort((a, b) => a - b); return s.length ? +s[s.length >> 1].toFixed(3) : null; };
    return { pairs: diff.length, withWheel: med(on), withoutWheel: med(off), medianDiff: med(diff), shown: root.visible }; });
  const cpu = () => page.evaluate(() => new Promise(res => { const P = window.__vlPlay.pieces; P.resetCost(); const a = []; let l = performance.now(); const t0 = l; const f = now => { a.push(now - l); l = now; if (now - t0 < 3000) requestAnimationFrame(f); else { const s = a.slice(3).sort((x, y) => x - y); 
      // the speech layer's whole frame (its placing round the wheel and its painting), and the wheel's ground alone, 60 calls each
      const HW = window.__vlHudWorld; let t0 = performance.now(); for (let i = 0; i < 60; i++) HW?.draw(); const hudDrawMs = +((performance.now() - t0) / 60).toFixed(3);
      t0 = performance.now(); for (let i = 0; i < 60; i++) P.region?.(); const regionMs = +((performance.now() - t0) / 60).toFixed(3);
      res({ frameMedian: +s[s.length >> 1].toFixed(2), piecesTickMs: P.cost.tickMs, hudDrawMs, regionMs }); } }; requestAnimationFrame(f); }));
  for (const pass of [1, 2]) {
    note('COST shut ' + pass, { cpu: await cpu(), gpu: await paired() });
    await open(); await wait(1400); await say('Something that rings, maybe.', 8); await wait(1200);
    note('COST open+line ' + pass + ' (' + (await isOpen()) + ')', { cpu: await cpu(), gpu: await paired() });
    if (pass === 1) await shot('pool-open-line');
    await page.evaluate(() => window.__vlPlay.pieces.close()); await wait(1500);
  }
  save();
};
