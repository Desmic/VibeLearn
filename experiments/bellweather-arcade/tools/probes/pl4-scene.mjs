// Task PL4: the Warden's scene with the player's made things about (pf2look.mjs --script; the run's natural start)
export default async (h, page, arg) => {
  const O = 'quality/pl4', P = arg('prefix', 's1');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  const run = () => page.evaluate(() => ({ phase: window.__vlRun?.phase, step: window.__vlRun?.step, t: window.__vlRun?.t, things: window.__vlPlay?.things.map(t => t.word + '@' + t.at.join(',')) }));
  await sim(3);
  for (const s of ['a big cloud', 'a star', 'a red kite']) { await page.evaluate(s => window.__vlPlay.say(s), s); await sim(2.5); }
  await shot('a-made'); console.log(JSON.stringify(await run()));
  await page.evaluate(() => window.__vlRun.come());
  for (const [t, n] of [[2, 'b-low'], [4.5, 'c-him'], [8, 'd-faces'], [10, 'e-low2'], [6, 'f-joke'], [8, 'g-dome'], [6, 'h-drain'], [6, 'i-mira'], [8, 'j-goes'], [8, 'k-after']]) { await sim(t); await shot(n); console.log(n, JSON.stringify(await run())); }
  await sim(6); await shot('l-free'); console.log(JSON.stringify(await run()));
};
