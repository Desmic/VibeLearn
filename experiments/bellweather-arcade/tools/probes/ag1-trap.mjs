// Task AG1 part 4: the trap and its seam, one way out per run (AG1_WAY=bell|run|raised), on the RTX (pf2look.mjs --script).
//   AG1_OUT=quality/ag1/trap-844 AG1_WAY=bell bash tools/probes/ag1-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390
//     --input touch --root <build> --extra "&film=0&ag1=trap" --wait 9000 --script tools/probes/ag1-trap.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.AG1_OUT || 'quality/ag1/trap', WAY = process.env.AG1_WAY || 'bell'; mkdirSync(OUT, { recursive: true });
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms), log = [];
  const note = (k, v) => { log.push({ t: +ts(), k, v }); console.log(ts(), k, typeof v === 'string' ? v : JSON.stringify(v)); };
  let n = 0; const shot = async name => { const f = `${OUT}/${WAY}-${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); note('shot', f); };
  const ok = await page.waitForFunction(() => !!window.__vlPlay?.trap, null, { timeout: 60000 }).then(() => true).catch(() => false);
  if (!ok) { note('NO PLAY', ''); return; }
  const st = () => page.evaluate(() => ({ trap: window.__vlPlay.trap.state, how: window.__vlPlay.trap.how, play: window.__vlPlay.phase, page: window.__vlPlay.page.state, met: window.__vlPlay.met, pieces: window.__vlPlay.pieces.pieces.map(p => p.id), zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)) }));
  const view0 = await page.evaluate(() => window.__arcade.snapshot().view);
  const stand = async (x, z, tx, tz) => { const yaw = Math.atan2(-(tx - x), -(tz - z)); await page.evaluate(([x, z, yaw, p, zm]) => window.__arcade.pose(x, z, yaw, p, zm, yaw), [x, z, yaw, view0.pitch, view0.zoom]); };
  const holdFor = async (id, max) => { for (let t = 0; t < max; t += 250) { if ((await page.evaluate(() => window.__vlPlay.pieces.gather.holdable?.id ?? null)) === id) return true; await wait(250); } return false; };
  const hold = async () => { await page.keyboard.down('Space'); await wait(520); await page.keyboard.up('Space'); };
  await wait(400); await shot('closing'); await wait(1400); await shot('closing2'); await wait(2500); await shot('closed'); note('closed', await st());
  const seam = await page.evaluate(() => window.__vlPlay.trap.seam.toArray());
  note('seam', seam);
  // a word said aloud falls as letters
  await page.evaluate(() => window.__vlDream.send('bridge')); await wait(1800); await shot('letters');
  // gather in the trap what this way needs
  if (WAY === 'bell') { await stand(1.25, 1.0, 1.25, -2.1); await wait(2600); }
  if (WAY === 'run') { await stand(2.2 + 2.2, 4.68 + 2.2, 2.2, 4.68); note('child', await holdFor('mo-running', 26000)); await hold(); await wait(1500); }
  if (WAY === 'raised') { await stand(-3.9 + 2.2, 4.25 + 1.2, -3.9, 4.25); note('glass', await holdFor('mo-raised', 26000)); await hold(); await wait(1500); await stand(-3.35 + 2, 4.3 + .6, -3.35, 4.3); await wait(2600); }
  note('gathered', await st());
  // the page by the seam: step on it (reads "kite")
  const pg = await page.evaluate(() => window.__vlPlay.page.ground); note('page', pg);
  if (pg) { await stand(pg[0] + .2, pg[2] + 1.2, pg[0], pg[2] - 3); await wait(500); await stand(pg[0], pg[2], pg[0], pg[2] - 3); await wait(3000); }
  // stand facing the seam, open the wheel, the row, make it
  { const dx = .3 - seam[0], dz = 2.6 - seam[2], l = Math.hypot(dx, dz); await stand(seam[0] + dx / l * 2.6, seam[2] + dz / l * 2.6, seam[0], seam[2]); } await wait(1500); await shot('at-seam');
  await hold(); await wait(600);
  const row = WAY === 'bell' ? ['pic-bell'] : WAY === 'run' ? ['w:kite', 'mo-running'] : ['mo-raised', 'pic-flower'];
  for (const id of row) note('pick ' + id, await page.evaluate(id => window.__vlPlay.pieces.pick(id), id));
  await wait(700); await shot('row-ghost');
  await page.keyboard.press('Enter'); await wait(400);
  for (let i = 0; i < 24; i++) { await wait(500); const s = await st(); if (s.trap === 'opening' || s.trap === 'open') break; }
  await shot('opening'); await wait(1500); await shot('opening2'); await wait(2500); await shot('open'); note('end', await st());
  writeFileSync(OUT + `/${WAY}-log.json`, JSON.stringify(log, null, 1));
};
