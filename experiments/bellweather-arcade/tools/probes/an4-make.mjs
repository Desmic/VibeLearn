// Task AN4: what saying a thing does in the morning court (is it made; is the court offered it)
export default async (h, page, arg) => {
  const wait = ms => page.waitForTimeout(ms), ts = (() => { const t0 = Date.now(); return () => ((Date.now() - t0) / 1000).toFixed(1); })();
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlCourtScene, null, { timeout: 90000 }).catch(() => console.log('NO RUN'));
  await wait(9000);
  await page.evaluate(() => { window.__arcade.pose(-3.4, 5.6, 0, .12, 4.6, 0); window.__arcade.frame([-6.3, 1.9, 5.4], [-5.0, .7, 8.0]); window.__vlCourtScene.sitIdle('benchA', 'ChairSitF');
    const c = window.__vlCourtScene, f = c.offer.bind(c); window.__an4offers = []; c.offer = (at, obj, r) => { const ok = f(at, obj, r); window.__an4offers.push([at.toArray().map(v => +v.toFixed(2)), r, ok]); return ok; }; });
  await wait(1500);
  for (const say of (arg('say', 'a red kite|a kite|a lantern')).split('|')) {
    const r = await page.evaluate(t => { const d = window.__vlDream; const n0 = d?.made?.length; d?.send(t); const L = d?.log ?? d?.entries; return { n0, n1: d?.made?.length, last: L ? JSON.stringify(L[L.length - 1]).slice(0, 400) : 'no log', keys: d ? Object.keys(d).join(',') : 'no dream' }; }, say);
    console.log(ts(), 'say', say, JSON.stringify(r));
    for (let i = 0; i < 8; i++) { await wait(1000); await page.screenshot({ path: `${h.OUT}/${say.replace(/ /g, '-')}-${i}.png` }); }
    console.log(ts(), 'offers', JSON.stringify(await page.evaluate(() => window.__an4offers)), JSON.stringify(await page.evaluate(() => window.__vlCourtScene.sitting)));
  }
};
