// Task MT1: a still of the Warden's arrival (MT1_PHASE=scene, the default) or the Gate (MT1_PHASE=gate) in capture mode (the game's clock stepped by simulate, so before and after match).
//   bash tools/probes/mt1-run.sh tools/probes/pf2look.mjs --viewport 844x390 --input touch --out <dir> --extra "&film=0&run=warden" --script tools/probes/mt1-warden-still.mjs
export default async (h, page) => {
  await page.waitForTimeout(6000);
  let t = 0;
  for (; t < 120; t += .5) { if (await page.evaluate(ph => window.__vlRun?.phase === ph, process.env.MT1_PHASE || 'scene')) break; await page.evaluate(() => window.__arcade.simulate(.5)); }
  await page.evaluate(() => window.__arcade.simulate(5));
  console.log('MT1 warden still after', t + 5, 's', JSON.stringify(await page.evaluate(() => ({ phase: window.__vlRun?.phase, step: window.__vlRun?.step }))));
  for (const sz of ['844x390', '1920x1080']) {
    const [w, hh] = sz.split('x').map(Number); await page.setViewportSize({ width: w, height: hh }); await page.waitForTimeout(800);
    await page.evaluate(() => window.__arcade.draw()); await page.screenshot({ path: `${h.OUT}/${process.env.MT1_PHASE === 'gate' ? 'gate' : 'warden'}-${sz}.png` });
  }
};
