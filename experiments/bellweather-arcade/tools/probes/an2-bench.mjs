// Task AN2: the bench under the breath wall from a fixed lens (capture mode, simulated time): the two who sit, as Zip
// comes near and goes, pictures every half second. (pf2look.mjs --script; the run's own start, film=0)
export default async (h, page, arg) => {
  const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
  await page.waitForFunction(() => !!window.__vlCourtScene, null, { timeout: 60000 });
  await sim(4);
  const view = () => page.evaluate(() => window.__arcade.frame([-7.0, 1.25, 6.3], [-4.6, .55, 8.15]));
  const st = () => page.evaluate(() => JSON.stringify(window.__vlCourtScene.sitting));
  await page.evaluate(() => window.__arcade.pose(2, 2, 0, .2, 4, 0)); await sim(2); await view(); await page.screenshot({ path: `${h.OUT}/b00-far.png` }); console.log('far', await st());
  await page.evaluate(() => window.__arcade.pose(-3.2, 6.6, 0, .2, 4, 0));
  for (let i = 1; i <= 14; i++) { await sim(.5); await view(); await page.screenshot({ path: `${h.OUT}/b${String(i).padStart(2, '0')}.png` }); console.log(i * .5, await st()); }
};
