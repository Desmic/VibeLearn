export default async (h, page, arg) => {
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  await page.evaluate(() => window.__arcade.pose(1, 5.5, 0, .2, 5.4, 0)); await sim(1);
  await page.evaluate(() => window.__vlDream.send('pizza'));
  for (const s of [.5, 1, 1, 1, 2, 2]) { await sim(s); console.log(JSON.stringify(await page.evaluate(() => ({ th: window.__vlPlay.things.map(t => [t.word, t.kind, t.at]), zip: window.__arcade.snapshot().position })))); }
};
