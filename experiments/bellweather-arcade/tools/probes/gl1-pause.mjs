// Task GL1 item 5: the pause card's words (AV3 pause.jpg: "Continue walking", the old game's stray sparks, clipped at the foot).
// Live; after the place models arrive, the pause button tapped, a still, the card's text logged, then Continue.
//   node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir> --extra "&film=0"
//     --wait 500 --script tools/probes/gl1-pause.mjs
export default async (h, page) => {
  await page.waitForFunction(() => !!window.__vlRun, null, { timeout: 120000 });
  await page.waitForTimeout(+(process.env.GL1_SETTLE ?? 20000));
  await page.evaluate(() => document.getElementById('pause').click()); await page.waitForTimeout(800);
  await page.screenshot({ path: h.OUT + '/pause.png' });
  const t = await page.evaluate(() => { const c = document.querySelector('#menu .menu-card'), r = c?.getBoundingClientRect(); return { text: c?.innerText.replace(/\s+/g, ' ').slice(0, 400), card: r ? [r.top, r.bottom, innerHeight].map(Math.round) : null, scroll: c ? [c.scrollHeight, c.clientHeight] : null }; });
  console.log('GL1PAUSE', JSON.stringify(t));
  await page.evaluate(() => document.getElementById('resume').click()); await page.waitForTimeout(500);
};
