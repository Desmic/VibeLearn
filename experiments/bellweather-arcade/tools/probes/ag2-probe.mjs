// Task AG2: the arranging game's numbers and stills, the same script before and after (run by pf2look.mjs --live 1 --script).
//   AG2_OUT=quality/ag2/before-844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <build>
//     --out <scratch> --extra "&film=0" --wait 9000 --script tools/probes/ag2-probe.mjs
// 1 frame time at one fixed view by the pool: wheel shut, wheel open (rAF intervals and the main thread's busy time a frame);
// 2 gathering: six pictures by looking, two moments by a held Space; each capture's own cost, the longest frame round it and
//   the programs the renderer built for it; 3 the wheel by a mouse hold on his chest: open, turning, turned, a hovered piece,
//   a row with its ghost, made. Every still is looked at.
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.AG2_OUT || 'quality/ag2/probe'; mkdirSync(OUT, { recursive: true });
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms), log = [];
  const note = (k, v) => { log.push({ t: +ts(), k, v }); console.log(ts(), k, typeof v === 'string' ? v : JSON.stringify(v)); };
  let n = 0; const shot = async name => { const f = `${OUT}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); note('shot', f); };
  const ok = await page.waitForFunction(() => !!window.__vlPlay?.pieces && !!window.__vlRun, null, { timeout: 60000 }).then(() => true).catch(() => false);
  if (!ok) { note('NO PLAY', ''); return; }
  await page.keyboard.press('Shift');
  // every frame longer than 25 ms, and when each capture landed
  await page.evaluate(() => { const L = window.__ag2 = { long: [], caps: [], last: 0 }; let l = performance.now();
    const f = now => { const d = now - l; l = now; if (d > 25) L.long.push([Math.round(now), +d.toFixed(1)]); const g = window.__vlPlay?.pieces?.gather; if (g) { const c = g.costs.length; if (c !== L.last) { L.caps.push([Math.round(now), c]); L.last = c; } } requestAnimationFrame(f); };
    requestAnimationFrame(f); });
  const progs = () => page.evaluate(() => window.__vlDebug.renderer.info.programs?.length ?? -1);
  const progNames = from => page.evaluate(from => (window.__vlDebug.renderer.info.programs ?? []).slice(from).map(p => p.name + ':' + String(p.cacheKey).slice(0, 90)), from);
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  const metric = async () => { const m = (await cdp.send('Performance.getMetrics')).metrics; const g = k => m.find(x => x.name === k)?.value ?? 0; return { task: g('TaskDuration'), script: g('ScriptDuration') }; };
  const frames = async label => {
    await page.evaluate(() => window.__vlPlay.pieces.resetCost());
    const a = await metric();
    const ft = await page.evaluate(ms => new Promise(res => { const a = []; let l = performance.now(); const t0 = l; const f = now => { a.push(now - l); l = now; if (now - t0 < ms) requestAnimationFrame(f); else res(a); }; requestAnimationFrame(f); }), 4000);
    const b = await metric(); const s = ft.slice(3).sort((x, y) => x - y), q = p => +s[Math.floor(p * (s.length - 1))].toFixed(2);
    note('FRAMES ' + label, { n: s.length, median: q(.5), p90: q(.9), p99: q(.99), max: q(1), taskMsPerFrame: +((b.task - a.task) * 1000 / ft.length).toFixed(2), scriptMsPerFrame: +((b.script - a.script) * 1000 / ft.length).toFixed(2), pieces: await page.evaluate(() => window.__vlPlay.pieces.cost) });
  };
  const st = () => page.evaluate(() => ({ phase: window.__vlRun.phase, play: window.__vlPlay.phase, pieces: window.__vlPlay.pieces.pieces.filter(p => p.kind !== 'word').map(p => p.id), row: window.__vlPlay.pieces.row, holdable: window.__vlPlay.pieces.gather.holdable?.id ?? null, zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)) }));
  const view0 = await page.evaluate(() => window.__arcade.snapshot().view); note('view', view0);
  const stand = async (x, z, tx, tz, zoom) => { const yaw = Math.atan2(-(tx - x), -(tz - z)); await page.evaluate(([x, z, yaw, p, zm]) => window.__arcade.pose(x, z, yaw, p, zm, yaw), [x, z, yaw, view0.pitch, zoom ?? view0.zoom]); };
  const toward = (tx, tz, d) => page.evaluate(([tx, tz, d]) => { const z = window.__arcade.snapshot().position; const dx = z[0] - tx, dz = z[2] - tz, l = Math.hypot(dx, dz) || 1; return [tx + dx / l * d, tz + dz / l * d]; }, [tx, tz, d]);
  await wait(2500); await page.evaluate(() => window.__vlPlay.closeLine?.());
  // ── 1 frame time, one view by the pool ──
  await page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, -.35, p, z, -.35), [view0.pitch, view0.zoom]); await wait(6000);
  await frames('wheel shut');
  for (let i = 0; i < 4 && !(await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen)); i++) { note('hold()', await page.evaluate(() => window.__vlPlay.pieces.hold())); await wait(600); } await wait(1200);
  await frames('wheel open (' + (await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen)) + ')');
  await shot('pool-wheel-open');
  await page.evaluate(() => window.__vlPlay.pieces.close()); await wait(800); await shot('pool-wheel-shut');
  // ── 2 gathering ──
  let capsSeen = 0;
  const capLog = async (label, before) => { const after = await progs(); const L = await page.evaluate(() => window.__ag2); const c = L.caps[L.caps.length - 1];
    if (L.caps.length === capsSeen) { note('NOT CAPTURED', label); return; } capsSeen = L.caps.length;
    const near = c ? L.long.filter(([t]) => t >= c[0] - 300 && t <= c[0] + 1500).map(x => x[1]) : [];
    if (after > before) note('NEW PROGRAMS ' + label, await progNames(before)); note('CAPTURE ' + label, { cost: await page.evaluate(() => window.__vlPlay.pieces.cost.captureMs), longestNear: near.length ? Math.max(...near) : 0, longFrames: near, programs: [before, after] }); };
  for (const [id, x, z, d] of [['pic-bell', 1.25, -2.1, 3], ['pic-kite', -3.55, -3.85, 3], ['pic-flower', -3.35, 4.3, 2.4], ['pic-tree', -7.0, -4.1, 5.5], ['pic-fountain', -1.6, 7.4, 3.2], ['pic-bird', -9.6, -6.2, 5.5]]) {
    const [sx, sz] = await toward(x, z, d); const p0 = await progs(); await stand(sx, sz, x, z); for (let w = 0; w < (id === 'pic-bird' ? 12000 : 6000) && !(await page.evaluate(id => window.__vlPlay.pieces.gather.has(id), id)); w += 300) await wait(300); await wait(300);
    if (id === 'pic-bell' || id === 'pic-bird') await shot('look-' + id);
    const has = await page.evaluate(id => window.__vlPlay.pieces.gather.has(id), id); if (has) await capLog(id, p0); else note('NOT GATHERED', id);
  }
  const holdFor = async (id, max) => { for (let t = 0; t < max; t += 250) { const hd = await page.evaluate(() => window.__vlPlay.pieces.gather.holdable?.id ?? null); if (hd === id) return true; await wait(250); } return false; };
  const holdSpace = async () => { await page.evaluate(() => window.__vlPlay.closeLine()); await wait(100); await page.keyboard.down('Space'); await wait(520); await page.keyboard.up('Space'); };
  { const [sx, sz] = await toward(2.2, 4.68, 3.2); await stand(sx, sz, 2.2, 4.68); note('child live?', await holdFor('mo-running', 26000)); await shot('moment-running-held'); const p0 = await progs(); await holdSpace(); await wait(1600); await capLog('mo-running', p0); }
  { await stand(0, 2, 0, -2); await page.evaluate(() => window.__vlDream.send('bell')); await wait(1200); note('ringing live?', await holdFor('mo-ringing', 8000)); await shot('moment-ringing-held'); const p0 = await progs(); await holdSpace(); await wait(1600); await capLog('mo-ringing', p0); }
  note('gathered', await st()); note('BUILT BY CAPTURES', await page.evaluate(() => window.__vlPlay.pieces.gather.built ?? null));
  // ── 3 the wheel ──
  await stand(-.5, 1.5, -.5, -3); await wait(1200); await page.evaluate(() => window.__vlPlay.closeLine()); await wait(300);
  await shot('zip-wheel-shut');
  const chestPx = () => page.evaluate(() => { const D = window.__vlDebug, z = window.__arcade.snapshot().position, v = new D.THREE.Vector3(z[0], z[1] + .85, z[2]).project(D.camera), r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; });
  const pc = await chestPx(); note('chest px', pc);
  await page.mouse.move(pc[0], pc[1]); await page.mouse.down(); await wait(600); await page.mouse.up(); await wait(700);
  note('wheel open by mouse hold?', await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen));
  if (!(await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen))) { await holdSpace(); await wait(700); note('wheel open by Space?', await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen)); }
  await shot('wheel-open');
  const pieceAt = id => page.evaluate(id => { const D = window.__vlDebug, w = window.__vlPlay.pieces.wheel; let g = null; w.root.traverse(x => { if (x.name === 'piece-' + id) g = x; }); if (!g) return null; const v = g.getWorldPosition(new D.THREE.Vector3()).project(D.camera), r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; }, id);
  const layout = () => page.evaluate(() => { const D = window.__vlDebug, w = window.__vlPlay.pieces.wheel, r = document.querySelector('canvas').getBoundingClientRect(), out = []; w.root.traverse(x => { if (x.name.startsWith('piece-') && x.visible) { const v = x.getWorldPosition(new D.THREE.Vector3()).project(D.camera); out.push([x.name.slice(6), Math.round((v.x * .5 + .5) * r.width), Math.round((-v.y * .5 + .5) * r.height)]); } }); return out; });
  note('layout open', await layout());
  await page.mouse.move(pc[0], pc[1]); await page.mouse.wheel(0, 300); await wait(140); await shot('wheel-turning'); note('layout turning', await layout()); await wait(900); await shot('wheel-turned');
  { const at = await pieceAt('pic-bird'); if (at) { await page.mouse.move(at[0], at[1]); await wait(600); await shot('hover-pic-bird'); } else note('no bird on wheel', ''); }
  const tapPiece = async id => { const at = await pieceAt(id); if (!at) { note('no piece on wheel', id); return false; } await page.mouse.click(at[0], at[1]); await wait(400); return true; };
  for (const id of ['pic-kite', 'mo-running']) { if (!(await tapPiece(id))) await page.evaluate(id => window.__vlPlay.pieces.pick(id), id); }
  await wait(700); note('row', await page.evaluate(() => window.__vlPlay.pieces.row)); await shot('row-ghost');
  { const c = await chestPx(); await page.mouse.click(c[0], c[1]); } await wait(1400); await shot('row-made');
  const th = await page.evaluate(() => window.__vlPlay.things.slice(-1)[0]); note('made', th ? { word: th.word, props: th.props } : null);
  const L = await page.evaluate(() => window.__ag2); note('all long frames', L.long.slice(-60)); note('caps', L.caps);
  note('end', await st());
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
};
