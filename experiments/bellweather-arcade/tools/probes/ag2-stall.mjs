// Task AG2 (stalls only, from ag2-probe.mjs): the bird picture from four sides (the main probe's approach stood in the tree),
// then the running child held; each capture's cost, the longest frame round it, and the programs it had to build.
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
  let capsSeen = 0;
  const capLog = async (label, before) => { const after = await progs(); const L = await page.evaluate(() => window.__ag2); const c = L.caps[L.caps.length - 1];
    if (L.caps.length === capsSeen) { note('NOT CAPTURED', label); return; } capsSeen = L.caps.length;
    const near = c ? L.long.filter(([t]) => t >= c[0] - 300 && t <= c[0] + 1500).map(x => x[1]) : [];
    if (after > before) note('NEW PROGRAMS ' + label, await progNames(before));
    note('CAPTURE ' + label, { cost: await page.evaluate(() => window.__vlPlay.pieces.cost.captureMs), longestNear: near.length ? Math.max(...near) : 0, longFrames: near, programs: [before, after] }); };
  const has = id => page.evaluate(id => window.__vlPlay.pieces.gather.has(id), id);
  // the bird: up to five walkable spots 4-7 m round it, each looked at up to 6 s
  const sides = await page.evaluate(() => { const out = []; for (const d of [4, 5, 6, 7]) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = -9.6 + Math.sin(a) * d, z = -6.2 + Math.cos(a) * d; if (window.__arcade.walkable?.(x, z)) out.push([x, z]); } return out; });
  note('walkable spots near the bird', sides.length);
  for (const [i, [x, z]] of sides.filter((_, j) => j % Math.max(1, Math.floor(sides.length / 5)) === 0).slice(0, 5).entries()) {
    const p0 = await progs(); await stand(x, z, -9.6, -6.2);
    for (let w = 0; w < 6000 && !(await has('pic-bird')); w += 250) await wait(250);
    await shot('bird-side' + i);
    if (await has('pic-bird')) { await wait(1600); await capLog('pic-bird side ' + i, p0); break; } else note('not from side', i);
  }
  // the running child, held
  { await stand(4.4, 6.9, 2.2, 4.68); let live = false; for (let t = 0; t < 30000 && !live; t += 250) { live = (await page.evaluate(() => window.__vlPlay.pieces.gather.holdable?.id ?? null)) === 'mo-running'; if (!live) await wait(250); }
    note('child holdable', live); const p0 = await progs(); await page.evaluate(() => window.__vlPlay.closeLine()); await page.keyboard.down('Space'); await wait(520); await page.keyboard.up('Space'); await wait(1600); await shot('running-held'); await capLog('mo-running', p0); }
  note('BUILT BY CAPTURES', await page.evaluate(() => window.__vlPlay.pieces.gather.built ?? null));
  const L = await page.evaluate(() => window.__ag2); note('all long frames', L.long); note('caps', L.caps);
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
};
