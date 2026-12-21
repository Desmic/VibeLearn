// Task AG1: the arranging game in the morning, watched on the RTX (run by pf2look.mjs --live 1 --script).
//   AG1_OUT=quality/ag1/844 bash tools/probes/ag1-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --root <build> --extra "&film=0" --wait 9000 --script tools/probes/ag1-probe.mjs
// Real input where it can be (a mouse hold on the chest ring, taps on the pieces, the mouse wheel); the hold also by Space.
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.AG1_OUT || 'quality/ag1/probe'; mkdirSync(OUT, { recursive: true });
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms), log = [];
  const note = (k, v) => { log.push({ t: +ts(), k, v }); console.log(ts(), k, typeof v === 'string' ? v : JSON.stringify(v)); };
  let n = 0; const shot = async name => { const f = `${OUT}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); note('shot', f); };
  const ok = await page.waitForFunction(() => !!window.__vlPlay?.pieces && !!window.__vlRun, null, { timeout: 60000 }).then(() => true).catch(() => false);
  if (!ok) { note('NO PLAY', ''); return; }
  await page.keyboard.press('Shift');
  const frames = async (label, ms = 3000) => {
    await page.evaluate(() => window.__vlPlay.pieces.resetCost());
    const ft = await page.evaluate(ms => new Promise(res => { const a = []; let l = performance.now(); const t0 = l; const f = now => { a.push(now - l); l = now; if (now - t0 < ms) requestAnimationFrame(f); else res(a); }; requestAnimationFrame(f); }), ms);
    const s = ft.slice(3).sort((a, b) => a - b), q = p => +s[Math.floor(p * (s.length - 1))].toFixed(1);
    note('FRAMES ' + label, { n: s.length, median: q(.5), p90: q(.9), p99: q(.99), cost: await page.evaluate(() => window.__vlPlay.pieces.cost) });
  };
  const st = () => page.evaluate(() => ({ phase: window.__vlRun.phase, play: window.__vlPlay.phase, pieces: window.__vlPlay.pieces.pieces.filter(p => p.kind !== 'word').map(p => p.id), row: window.__vlPlay.pieces.row, holdable: window.__vlPlay.pieces.gather.holdable?.id ?? null, zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)) }));
  const view0 = await page.evaluate(() => window.__arcade.snapshot().view); note('view', view0);
  // stand at (x, z) facing (tx, tz)
  const stand = async (x, z, tx, tz, zoom) => { const yaw = Math.atan2(-(tx - x), -(tz - z)); await page.evaluate(([x, z, yaw, p, zm]) => window.__arcade.pose(x, z, yaw, p, zm, yaw), [x, z, yaw, view0.pitch, zoom ?? view0.zoom]); };
  const toward = (tx, tz, d) => { return page.evaluate(([tx, tz, d]) => { const z = window.__arcade.snapshot().position; const dx = z[0] - tx, dz = z[2] - tz, l = Math.hypot(dx, dz) || 1; return [tx + dx / l * d, tz + dz / l * d]; }, [tx, tz, d]); };
  await wait(2500); note('start', await st());
  await frames('morning, wheel shut');
  // ── 1 pictures: stand and look ──
  const pics = await page.evaluate(() => window.__vlPieceData?.pictures ?? null);
  for (const [id, x, z, d] of [['pic-bell', 1.25, -2.1, 3], ['pic-kite', -3.55, -3.85, 3], ['pic-flower', -3.35, 4.3, 2.4], ['pic-tree', -7.0, -4.1, 5.5], ['pic-fountain', -1.6, 7.4, 3.2], ['pic-bird', -9.6, -6.2, 5.5]]) {
    const [sx, sz] = await toward(x, z, d); await stand(sx, sz, x, z); await wait(700);
    if (id === 'pic-bell' || id === 'pic-tree') await shot('look-' + id);
    await wait(900); if (id === 'pic-bell') await shot('gather-light-' + id);
    await wait(900); note('after ' + id, await st());
  }
  void pics;
  // ── 2 moments: the child running, the old man's raised hand, a clap, a ringing thing ──
  const handLog = async secs => page.evaluate(secs => new Promise(res => { let mx = -9, mn = 9; const t0 = performance.now(); const f = () => { let a = null; window.__vlDebug.scene.traverse(x => { if (x.name === 'actor-glass') a = x; }); const p = a?.userData.person; if (p?.bones?.HandR) { const V = window.__vlDebug.THREE.Vector3, hp = p.bones.HandR.getWorldPosition(new V()), rp = a.getWorldPosition(new V()); const d = hp.y - rp.y; mx = Math.max(mx, d); mn = Math.min(mn, d); } if (performance.now() - t0 < secs * 1000) requestAnimationFrame(f); else res({ mx: +mx.toFixed(2), mn: +mn.toFixed(2) }); }; f(); }), secs);
  const holdFor = async (id, max) => { for (let t = 0; t < max; t += 250) { const hd = await page.evaluate(() => window.__vlPlay.pieces.gather.holdable?.id ?? null); if (hd === id) return true; await wait(250); } return false; };
  const holdSpace = async () => { await page.evaluate(() => window.__vlPlay.closeLine()); await wait(100); await page.keyboard.down('Space'); await wait(520); await page.keyboard.up('Space'); };
  { const [sx, sz] = await toward(2.2, 4.68, 3.2); await stand(sx, sz, 2.2, 4.68); note('child live?', await holdFor('mo-running', 26000)); await shot('moment-running-held'); await holdSpace(); await wait(250); await shot('moment-running-flash'); await wait(1300); note('after running', await st()); }
  { const [sx, sz] = await toward(-3.9, 4.25, 2.8); await stand(sx, sz, -3.9, 4.25); note('glass hand (12 s)', await handLog(12)); note('glass live?', await holdFor('mo-raised', 14000)); await holdSpace(); await wait(1500); note('after raised', await st()); }
  { const [sx, sz] = await toward(-4.5, 8.1, 3.5); await stand(sx, sz, -4.5, 8.1); await page.evaluate(() => window.__vlDream.send('a kite')); note('clap live?', await holdFor('mo-clapping', 12000)); await holdSpace(); await wait(1500); note('after clap', await st()); }
  { await stand(0, 2, 0, -2); await page.evaluate(() => window.__vlDream.send('bell')); await wait(1200); note('ringing live?', await holdFor('mo-ringing', 8000)); await shot('moment-ringing-held'); await holdSpace(); await wait(1500); note('after ringing', await st()); }
  // ── 3 the wheel: a hold with the mouse on his chest ring opens it ──
  await stand(-.5, 1.5, -.5, -3);
  await wait(800);
  const chestPx = () => page.evaluate(() => { const D = window.__vlDebug, z = window.__arcade.snapshot().position, v = new D.THREE.Vector3(z[0], z[1] + .85, z[2]).project(D.camera), r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; });
  const pc = await chestPx(); note('chest px', pc);
  await page.evaluate(() => window.__vlPlay.closeLine()); await wait(200);
  await page.mouse.move(pc[0], pc[1]); await page.mouse.down(); await wait(600); await page.mouse.up(); await wait(500);
  note('wheel open by mouse hold?', await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen));
  if (!(await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen))) { await holdSpace(); await wait(500); note('wheel open by Space?', await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen)); }
  await shot('wheel-open'); await frames('wheel open');
  await page.mouse.move(pc[0], pc[1]); await page.mouse.wheel(0, 300); await wait(700); await shot('wheel-turned');
  // taps on pieces, as a player taps them (their place on screen)
  const tapPiece = async id => { const at = await page.evaluate(id => { const D = window.__vlDebug, w = window.__vlPlay.pieces.wheel; let g = null; w.root.traverse(x => { if (x.name === 'piece-' + id) g = x; }); if (!g) return null; const v = g.getWorldPosition(new D.THREE.Vector3()).project(D.camera), r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; }, id);
    if (!at) { note('no piece on wheel', id); return false; } await page.mouse.click(at[0], at[1]); await wait(350); return true; };
  const rows = [['pic-kite', 'mo-running'], ['pic-bell', 'pic-kite'], ['pic-kite', 'pic-bell'], ['w:many', 'pic-bird'], ['mo-raised', 'pic-tree'], ['mo-ringing', 'pic-bird'], ['mo-clapping', 'pic-flower']];
  let first = true;
  for (const r of rows) {
    if ((await page.evaluate(() => window.__vlRun.phase)) !== 'play') { note('the Warden came: rows stop', await st()); break; }
    if (!(await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen))) { await holdSpace(); await wait(500); }
    for (const id of r) { const okTap = await tapPiece(id); if (!okTap) await page.evaluate(id => window.__vlPlay.pieces.pick(id), id); }
    await wait(500); note('row', await page.evaluate(() => window.__vlPlay.pieces.row));
    if (first) await shot('row-ghost-' + r.join('+').replace(/:/g, ''));
    const c = await chestPx(); await page.mouse.click(c[0], c[1]); await wait(1400);
    const th = await page.evaluate(() => window.__vlPlay.things.slice(-1)[0]); note('made ' + r.join(' + '), th ? { word: th.word, kind: th.kind, props: th.props, members: th.members } : null);
    if (first) { await shot('row-made'); await wait(1600); await shot('row-made-later'); } else await shot('made-' + r.join('+').replace(/:/g, ''));
    first = false; await wait(1200);
  }
  note('end', await st());
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
};
