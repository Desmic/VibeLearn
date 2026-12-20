export default async (h, page) => {
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  await sim(3); await sim(5, { walkTo: [2.5, -25.6] }); await sim(2);
  console.log(JSON.stringify(await page.evaluate(() => { let d; window.__vlPlay.inward.root.traverse(o => { if (o.name === 'inward-dim') d = o; });
    const chain = []; let p = d; while (p) { chain.push(p.name + ':' + p.visible + ':' + p.layers.mask); p = p.parent; }
    const w = d.getWorldPosition(new d.position.constructor()); return { op: d.material.opacity, chain, w: w.toArray().map(v => +v.toFixed(2)) }; })));
  await page.screenshot({ path: 'quality/pf3/dbg-dim-a.png' });
};
