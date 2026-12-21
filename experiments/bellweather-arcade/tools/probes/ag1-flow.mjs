// Task AG1 part 4 in the real run: the morning (a picture, a moment), the page forced loose and caught, the Warden's scene,
// the shell closing at its end, then out by the seam with a row (pf2look.mjs --live 1 --script).
//   AG1_OUT=quality/ag1/flow-844 ... --extra "&film=0" --script tools/probes/ag1-flow.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.AG1_OUT || 'quality/ag1/flow'; mkdirSync(OUT, { recursive: true });
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms), log = [];
  const note = (k, v) => { log.push({ t: +ts(), k, v }); console.log(ts(), k, typeof v === 'string' ? v : JSON.stringify(v)); };
  let n = 0; const shot = async name => { const f = `${OUT}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); note('shot', f); };
  const ok = await page.waitForFunction(() => !!window.__vlPlay?.trap && !!window.__vlRun, null, { timeout: 60000 }).then(() => true).catch(() => false);
  if (!ok) { note('NO PLAY', ''); return; }
  const st = () => page.evaluate(() => ({ run: window.__vlRun.phase, t: window.__vlRun.t, trap: window.__vlPlay.trap.state, how: window.__vlPlay.trap.how, play: window.__vlPlay.phase, page: window.__vlPlay.page.state, pieces: window.__vlPlay.pieces.pieces.filter(p => p.kind !== 'word').map(p => p.id), zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)) }));
  const view0 = await page.evaluate(() => window.__arcade.snapshot().view);
  const stand = async (x, z, tx, tz) => { const yaw = Math.atan2(-(tx - x), -(tz - z)); await page.evaluate(([x, z, yaw, p, zm]) => window.__arcade.pose(x, z, yaw, p, zm, yaw), [x, z, yaw, view0.pitch, view0.zoom]); };
  const hold = async () => { await page.evaluate(() => window.__vlPlay.closeLine()); await wait(100); await page.keyboard.down('Space'); await wait(520); await page.keyboard.up('Space'); };
  const until = async (label, f, max) => { for (let t = 0; t < max; t += 300) { if (await page.evaluate(f)) { note(label, await st()); return true; } await wait(300); } note('TIMEOUT ' + label, await st()); return false; };
  await wait(2500); await page.evaluate(() => window.__vlPlay.closeLine());
  // the morning: the bell's picture, the child's moment
  await stand(.34, .76, 1.25, -2.1); await wait(3200); note('bell picture', await st());
  await stand(4.4, 6.9, 2.2, 4.68); await until('child live', () => window.__vlPlay.pieces.gather.holdable?.id === 'mo-running', 26000); await hold(); await wait(1500);
  note('gathered', await st());
  // the page loose, a bird catches it; the next making brings him
  await page.evaluate(() => window.__vlPlay.loosePage()); await wait(4500); await page.evaluate(() => window.__vlDream.send('bird'));
  await until('caught', () => window.__vlRun.caught, 25000); await wait(2000);
  await page.evaluate(() => window.__vlPlay.openLine()); await wait(400); await page.keyboard.type('a cl', { delay: 160 });
  await until('scene', () => window.__vlRun.phase === 'scene', 150000);
  for (const at of [51.8, 52.8, 54.0, 55.2]) { for (let i = 0; i < 200; i++) { const t = await page.evaluate(() => window.__vlRun.t ?? 0); if (t >= at || (await page.evaluate(() => window.__vlRun.phase)) !== 'scene') break; await wait(150); } await shot('closing-' + at); }
  await until('free', () => window.__vlRun.phase === 'after', 70000); await wait(2000); await shot('trapped'); note('trapped', await st());
  // try the way north: walk into the wall
  { await page.keyboard.down('w'); await wait(2500); await page.keyboard.up('w'); note('walked north', await st()); }
  const seam = await page.evaluate(() => window.__vlPlay.trap.seam.toArray());
  { const dx = .3 - seam[0], dz = 2.6 - seam[2], l = Math.hypot(dx, dz); await stand(seam[0] + dx / l * 2.6, seam[2] + dz / l * 2.6, seam[0], seam[2]); } await wait(1500); await shot('at-seam');
  await hold(); await wait(600); note('wheel', await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen));
  note('pick', await page.evaluate(() => window.__vlPlay.pieces.pick('pic-bell'))); await wait(700); await shot('row-ghost');
  await page.keyboard.press('Enter');
  await until('opening', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 15000);
  await shot('opening'); await wait(1500); await shot('opening2'); await wait(2500); await shot('open'); note('end', await st());
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
};
