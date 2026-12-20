// Task PF3 part 0: what PF2's pictures showed, put right (run through pf2look.mjs --script on the RTX)
export default async (h, page, arg) => {
  const O = 'quality/pf3', P = arg('prefix', 'p0');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  const say = t => page.evaluate(t => window.__vlDream.send(t), t);
  const st = async l => console.log(l, JSON.stringify(await page.evaluate(() => { const p = window.__vlPlay; return { phase: p.phase, met: p.met, borrowed: p.borrowed, things: p.things.map(t => t.word + ':' + t.kind), standing: p.standing, probs: p.problems }; })));
  const walk = async (x, z, s = 4) => sim(s, { walkTo: [x, z] });
  const at = (x, z, yaw, zoom = 5.4) => page.evaluate(([x, z, y, zm]) => window.__arcade.pose(x, z, y, .2, zm, y), [x, z, yaw, zoom]);
  await at(1, 5.5, 0); await sim(1);
  await say('pizza'); await sim(2.2); await shot('a-pizza-carried'); console.log('pizza', JSON.stringify(await page.evaluate(() => [window.__vlPlay.things.map(t => t.at), window.__arcade.snapshot().position]))); await sim(5); await shot('b-pizza-eaten');
  await say('net'); await sim(1.6); await say('glorp'); await sim(1.8); await shot('c-net-glorp'); await st('kinds');
  await page.evaluate(() => window.__vlPlay.lose()); await sim(3); await shot('d-lost');
  await page.evaluate(() => window.__vlPlay.openLine()); await sim(.5); await shot('e-no-hint'); await page.evaluate(() => window.__vlPlay.closeLine());
  await say('bridge'); await sim(1.4); await shot('f-blocks'); 
  const b = await page.evaluate(() => window.__vlPlay.blocks[0]); if (b) { await walk(b[1], b[3], 2); await st('on block'); await shot('g-on-block'); }
  await walk(1, 4.2, 2.5); await sim(1.5); await st('page');
  await walk(-3.6, 3.0, 3); await sim(.5); await shot('h-bud'); await walk(-3.6, 2.4, 1.5); await sim(1.5); await st('bud');
  await walk(-2.8, 6.2, 4); await sim(.4); await shot('i-ribbon'); await sim(1.2);
  await walk(3.6, 3, 4); await sim(6); await st('heard'); await shot('j-heard');
  await page.evaluate(() => window.__vlPlay.openLine()); await page.evaluate(() => window.__vlDream.line?.setText?.('bell')); await sim(.6); await shot('k-fan-cost'); await page.evaluate(() => window.__vlPlay.closeLine());
  await walk(3.0, -1.8, 4); await sim(.4); await shot('l-bird-perch');
  await walk(1.7, -2.6, 3); await sim(.5); await say('kite'); await sim(1.4); await shot('m-dark-mark'); await st('dark');
  await say('star'); await sim(2.5); await shot('n-star'); await st('star');
};
