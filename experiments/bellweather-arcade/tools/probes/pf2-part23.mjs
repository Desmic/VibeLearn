// Task PF2 parts 2 and 3: the loss, then word by word (letter blocks, the page, signs, a voice, the fan, the three problems).
export default async (h, page, arg) => {
  const O = 'quality/pf2', P = arg('prefix', 'p23');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  const say = t => page.evaluate(t => window.__vlDream.send(t), t);
  const st = async l => console.log(l, JSON.stringify(await page.evaluate(() => { const p = window.__vlPlay, z = window.__arcade.snapshot?.()?.zip; return { phase: p.phase, met: [...p.met], borrowed: [...(p.borrowed.keys?.() ?? [])], blocks: p.blocks.length, standing: p.standing, hop: p.hopping, probs: p.problems?.map?.(x => [x.p?.id ?? x.id, x.solved, x.how]), zip: z }; })));
  const walk = async (x, z, s = 4) => sim(s, { walkTo: [x, z] });
  const at = (x, z, yaw, zoom = 5.4) => page.evaluate(([x, z, y, zm]) => window.__arcade.pose(x, z, y, .2, zm, y), [x, z, yaw, zoom]);
  await at(1, 5.5, 0); await sim(1);
  await say('dragon'); await sim(1.5); await say('a red kite'); await sim(1.5);
  await page.evaluate(() => window.__vlPlay.openLine()); await page.evaluate(() => window.__vlDream.line?.setText?.('a big')); await sim(.4); await shot('a-before-loss');
  await page.evaluate(() => window.__vlPlay.lose()); await sim(.3); await shot('b-loss-frozen'); await sim(2.5); await shot('c-lost'); await st('lost');
  await say('bridge'); await sim(1.2); await shot('d-blocks'); await st('blocks');
  // step onto a block
  const b = await page.evaluate(() => window.__vlPlay.blocks[0]); if (b) { await walk(b[1], b[3], 1.6); await st('on block'); await shot('e-on-block'); }
  // the page at his feet
  const pg = await page.evaluate(() => window.__vlPlay.page); console.log('page', JSON.stringify(pg));
  await page.evaluate(() => { const p = window.__vlPlay; }); 
  await walk(1, 4.2, 2.5); await sim(1.5); await st('page?'); await shot('f-page-read');
  await say('kite'); await sim(1.5); await shot('g-first-kite');
  await walk(-2.6, 6, 4); await sim(1.2); await st('sign'); await say('long kite'); await sim(1.8); await shot('h-long-kite');
  await walk(3.6, 3, 4); await sim(6); await st('heard'); await shot('i-heard');
  await page.evaluate(() => window.__vlPlay.openLine()); await sim(.5); console.log('fan', JSON.stringify(await page.evaluate(() => window.__vlPlay.fan))); await shot('j-fan');
  await page.evaluate(() => window.__vlPlay.closeLine());
  await walk(1.7, -2.6, 5); await sim(.5); await say('kite'); await sim(1.6); await shot('k-dark-fail'); await st('dark fail');
  await say('bell'); await sim(3); await shot('l-dark-bell'); await st('dark');
  await walk(1.7, -6.5, 4); await walk(2.5, -9.8, 4); await say('bird'); await sim(3); await shot('m-door'); await st('door');
  await walk(2.5, -11.3, 3); await say('bridge'); await sim(1.8); await shot('n-stones'); await sim(4); await shot('o-hop'); await sim(5); await st('end'); await shot('p-end');
};
