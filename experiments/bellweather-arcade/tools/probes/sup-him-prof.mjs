// Supervisor: what the main thread does in a frame at the Warden's arrival (run=warden): a 5 s CPU profile, top self time
// by function and by file, as ms per frame.
//   VL_DRAW=always bash tools/probes/an3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --out <dir> --extra "&film=0&run=warden" --script tools/probes/sup-him-prof.mjs
import { writeFileSync } from 'node:fs';
export default async (h, page) => {
  const wait = ms => page.waitForTimeout(ms);
  const WHEN = process.env.SUP_PROF_WHEN || 'scene';
  if (WHEN === 'scene') { for (let i = 0; i < 80; i++) { if (await page.evaluate(() => window.__vlRun?.phase === 'scene')) break; await wait(500); } await wait(5000); }
  else await wait(9000);
  const prof = await page.context().newCDPSession(page); await prof.send('Profiler.enable'); await prof.send('Profiler.setSamplingInterval', { interval: 200 });
  const f0 = await page.evaluate(() => { window.__supN = 0; const f = () => { window.__supN++; requestAnimationFrame(f); }; requestAnimationFrame(f); return window.__vlDebug.renderer.info.render.frame; });
  await prof.send('Profiler.start'); await wait(5000); const { profile } = await prof.send('Profiler.stop');
  const renders = (await page.evaluate(() => window.__vlDebug.renderer.info.render.frame)) - f0, frames = await page.evaluate(() => window.__supN);
  console.log('PROF renders per frame', (renders / Math.max(1, frames)).toFixed(1), 'fps', (frames / 5).toFixed(0), 'objects', await page.evaluate(() => { let n = 0, v = 0; window.__vlDebug.scene?.traverse(o => { n++; }); window.__vlDebug.scene?.traverseVisible(o => { v++; }); return [n, v]; }));
  writeFileSync(`${h.OUT}/him.cpuprofile`, JSON.stringify(profile));
  const byId = new Map(profile.nodes.map(n => [n.id, n])), dt = profile.timeDeltas, cnt = new Map();
  profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) ?? 0) + (dt[i] ?? 0)));
  const self = new Map(), file = new Map(); let total = 0, idle = 0;
  for (const [id, us] of cnt) { const cf = byId.get(id).callFrame, fl = cf.url.split('/').slice(-2).join('/') || '(native)', k = `${cf.functionName || '(anon)'} ${fl}:${cf.lineNumber + 1}`;
    if (cf.functionName === '(idle)') { idle += us; continue; } total += us; self.set(k, (self.get(k) ?? 0) + us); file.set(fl, (file.get(fl) ?? 0) + us); }
  const per = v => +(v / 1000 / Math.max(1, frames)).toFixed(2);
  console.log('PROF', WHEN, 'frames', frames, 'in 5 s; busy ms per frame', per(total), 'idle ms per frame', per(idle));
  console.log('PROF files:', JSON.stringify([...file].sort((a, b) => b[1] - a[1]).slice(0, 16).map(([k, v]) => [k, per(v)])));
  console.log('PROF funcs:', JSON.stringify([...self].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => [k, per(v)])));
};
