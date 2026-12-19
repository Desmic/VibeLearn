// Task PF2 part 1 (everything): say things in the court, see them, the acts, the page. Driven through the game's own say path.
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/pf2look.mjs --viewport 844x390 --input touch --script tools/probes/pf2-part1.mjs [--prefix p1]
export default async (h, page, arg) => {
  const O = 'quality/pf2', P = arg('prefix', 'p1');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
  const say = t => page.evaluate(t => window.__vlDream.send(t), t);
  const state = async l => console.log(l, JSON.stringify(await page.evaluate(() => ({ phase: window.__vlPlay?.phase, page: window.__vlPlay?.page, things: window.__vlPlay?.things.map(t => [t.word, t.kind, t.members, t.at]) }))));
  if (!(await page.evaluate(() => !!window.__vlPlay))) { console.log('NO PLAY'); return; }
  const at = (x, z, yaw) => page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .2, 5.4, y), [x, z, yaw]);
  await at(1, 5.5, 0); await sim(1);
  for (const [w, n] of [['dragon', 'a-dragon'], ['unicorn', 'b-unicorn'], ['a tiny glorp', 'c-glorp'], ['castle', 'd-castle'], ['pizza', 'e-pizza'], ['ghost', 'f-ghost']]) {
    await say(w); await sim(1.8); await shot(n);
    if (w === 'unicorn') { await page.evaluate(() => window.__arcade.simulate(1.5, { walkTo: [-2, 3] })); await shot('b2-unicorn-follows'); }
  }
  await state('made');
  await sim(5); await shot('g-page-loose'); await state('page');
  await say('a huge net'); await sim(3); await shot('h-net'); await state('net');
  await say('bird'); await sim(1.4); await shot('i-fetch'); await sim(2.5); await state('after bird');
  await say('kite'); await sim(1.2); await say('bigger'); await sim(2.2); await shot('j-bigger');
  await say('butterfly'); await sim(1); await say('many'); await sim(2.5); await shot('k-many');
  await say('cloud'); await sim(1.5); await say('ride it'); await sim(3); await shot('l-ride'); await sim(7); await state('end');
  await shot('m-after');
};
