// Task PL4 round 2: the shape over his mask, by elimination in a frozen frame (capture mode): each of the scene's top-level
// children in turn is moved off the camera's layer (other code resets .visible, not layers), the frame drawn and saved, and
// put back. The still where the shape is gone names it. Then the same inside that child.
export default async (h, page, arg) => {
  const sim = (s) => page.evaluate(s => window.__arcade.simulate(s), s);
  await sim(3);
  for (const s of ['a red kite', 'bigger', 'lantern', 'many']) { await page.evaluate(s => window.__vlPlay.say(s), s); await sim(2.5); }
  await page.evaluate(() => window.__vlRun.come());
  for (let i = 0; i < 40; i++) { await sim(.25); if (await page.evaluate(() => window.__vlRun.step === 'ask')) break; }
  await sim(.6);
  await page.screenshot({ path: 'quality/pl4/him4d/base.png' });
  const path = (arg('path', '') || '').split('/').filter(Boolean).map(Number);
  const under = arg('under', '');
  const n = await page.evaluate(([path, under]) => { let o = window.__vlDebug.scene; for (const i of path) o = o.children[i]; if (under) o = o.getObjectByName(under); window.__him = o; return o.children.length; }, [path, under]);
  const names = [];
  for (let i = +arg('from', '0'); i < Math.min(n, +arg('to', '999')); i++) {
    const nm = await page.evaluate(i => { const c = window.__him.children[i]; const was = []; c.traverse(x => { was.push([x, x.layers.mask]); x.layers.set(31); }); window.__was = was; return (c.name || c.type) + ':' + c.visible; }, i);
    await sim(.01); await page.screenshot({ path: `quality/pl4/him4d/c${i}.png` }); names.push(i + ' ' + nm);
    await page.evaluate(() => { for (const [x, m] of window.__was) x.layers.mask = m; });
  }
  console.log('NAMES', JSON.stringify(names));
};
