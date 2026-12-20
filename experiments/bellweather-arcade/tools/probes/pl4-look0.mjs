// Task PL4: a first look at where the way after the gap goes (run through pf2look.mjs --script --extra "&pf3=inward")
export default async (h, page, arg) => {
  const O = 'quality/pl4', P = arg('prefix', 'l0');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  await sim(3);
  const grid = await page.evaluate(() => { const W = window.__arcade.walkable, rows = []; for (let z = -56; z <= 12; z += 1) { let r = ''; for (let x = -24; x <= 28; x += 1) r += W(x, z) ? '#' : '.'; rows.push(String(z).padStart(4) + ' ' + r); } return rows.join('\n'); });
  console.log(grid);
  for (const [n, pos, look] of [['over-way', [2.5, 42, -18], [2.5, 0, -30]], ['side-way', [-22, 12, -26], [2.5, 0, -30]], ['from-court', [2, 5, 6], [2.5, 0, -30]], ['from-gap', [2.5, 3.2, -10], [2.5, 0, -30]]]) {
    await page.evaluate(([p, l]) => window.__arcade.frame(p, l), [pos, look]); await sim(.2); await shot(n);
  }
  await page.evaluate(() => window.__arcade.frame(null));
  await sim(5, { walkTo: [2.5, -25.6] }); await sim(1.5); await shot('rim');
};
