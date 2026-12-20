// Task PL4: the way after the gap on the city's isles and bridges, Mira's pages (pf2look.mjs --script --extra "&pf3=inward")
export default async (h, page, arg) => {
  const O = 'quality/pl4', P = arg('prefix', 'w1');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  await sim(3);
  console.log('pages', JSON.stringify(await page.evaluate(() => window.__vlPlay.pagesOn)));
  for (const [n, pos, look] of [['over', [14, 30, -18], [2.5, 0, -33]], ['side', [-16, 6, -30], [2.5, 0, -33]], ['from-door', [2.5, 2.6, -9], [2.5, 0, -30]]]) {
    await page.evaluate(([p, l]) => window.__arcade.frame(p, l), [pos, look]); await sim(.2); await shot(n);
  }
  await page.evaluate(() => window.__arcade.frame(null));
  await sim(2); await shot('landing');
  await sim(4, { walkTo: [2.5, -25.4] }); await sim(1); await shot('bridge-end');
  console.log('pages', JSON.stringify(await page.evaluate(() => window.__vlPlay.pagesOn)), JSON.stringify(await page.evaluate(() => window.__arcade.snapshot().position)));
  await sim(3, { walkTo: [2.5, -27.2] }); await sim(1.5); await shot('rim');
};
