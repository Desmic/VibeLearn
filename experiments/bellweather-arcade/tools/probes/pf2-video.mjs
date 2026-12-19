// Task PF2: one true-speed run of parts 1-3 (the game runs its own clock; cuts between places are pose jumps), recorded by
// the harness (VL_VIDEO=dir), plus one frame-time reading with the court full of made things (rAF intervals and the GPU
// timer, EXT_disjoint_timer_query_webgl2, one query per frame bracketing the game's render).
//   VL_RTX_OFFLINE=1 VL_QUALITY=high VL_VIDEO=quality/pf2/video node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --script tools/probes/pf2-video.mjs
export default async (h, page) => {
  const wait = ms => page.waitForTimeout(ms);
  const say = t => page.evaluate(t => window.__vlDream.send(t), t);
  const at = (x, z, yaw, zoom = 5.4) => page.evaluate(([x, z, y, zm]) => window.__arcade.pose(x, z, y, .2, zm, y), [x, z, yaw, zoom]);
  const key = async (k, ms) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); };
  if (!(await page.evaluate(() => !!window.__vlPlay))) { console.log('NO PLAY'); return; }
  // part 1
  await at(1, 5.5, 0); await wait(1500);
  await say('dragon'); await wait(2800); await say('unicorn'); await wait(2500); await key('a', 1200); await wait(800);
  await say('a red kite'); await wait(2200); await say('bigger'); await wait(2600);
  await say('lantern'); await wait(1500); await say('many'); await wait(2500);
  await page.evaluate(() => window.__vlPlay.loosePage()); await wait(3500); await say('bird'); await wait(4500);
  await say('castle'); await wait(1500); await say('ghost'); await wait(1500);
  // the frame time, court full
  const ft = await page.evaluate(async () => {
    const c = document.querySelector('canvas'), gl = c.getContext('webgl2'), ext = gl && gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const dts = [], gpu = [], pend = []; let last = performance.now(), q = null, end = last + 4000;
    await new Promise(res => { const f = () => { const n = performance.now(); dts.push(n - last); last = n;
      if (ext) { if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); pend.push(q); } while (pend.length && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) { const p = pend.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) gpu.push(gl.getQueryParameter(p, gl.QUERY_RESULT) / 1e6); } q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); }
      if (n < end) requestAnimationFrame(f); else { if (q) gl.endQuery(ext.TIME_ELAPSED_EXT); res(); } }; requestAnimationFrame(f); });
    const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[s.length >> 1].toFixed(2) : null; }, p95 = a => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[Math.floor(s.length * .95)].toFixed(2) : null; };
    return { things: window.__vlPlay.things.length, members: window.__vlPlay.things.reduce((n, t) => n + t.members, 0), frames: dts.length, frameMed: med(dts.slice(5)), frameP95: p95(dts.slice(5)), gpuMed: med(gpu), gpuP95: p95(gpu), gpuN: gpu.length, gpuName: window.__vlGpu };
  });
  console.log('FRAMETIME', JSON.stringify(ft));
  await say('cloud'); await wait(1500); await say('ride it'); await wait(9500);
  // part 2: the loss
  await page.evaluate(() => window.__vlPlay.lose()); await wait(4500);
  // part 3
  await say('bridge'); await wait(3000); await key('w', 700); await wait(3500);
  await say('kite'); await wait(3000);
  await at(-2.6, 6, .9); await wait(2500); await say('long kite'); await wait(3500);
  await at(3.6, 3, -.6); await wait(7000);
  await page.evaluate(() => window.__vlPlay.openLine()); await wait(3000); await page.evaluate(() => window.__vlPlay.closeLine());
  await at(1.7, -2.6, 0); await wait(1500); await say('kite'); await wait(3500); await say('bell'); await wait(4000);
  await at(2.5, -9.6, 0); await wait(1500); await say('bird'); await wait(4500);
  await at(2.5, -11.3, 0); await wait(1200); await say('bridge'); await wait(9000);
};
