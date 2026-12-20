// Task PM2: the opening film at true speed (live, recorded with VL_VIDEO), stills through board 3 (the carriers, the woman
// on the rim) and board 4 (the crowd round the old man and his glass tower), and the page's own frames over board 4.
//   VL_DRAW=always VL_VIDEO=quality/pm2/video bash tools/probes/pm2-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390
//     --input touch --out quality/pm2/film --extra "&film=1" --script tools/probes/pm2-filmshots.mjs
export default async (h, page) => {
  const t = () => page.evaluate(() => window.__vlFilm?.t ?? -1);
  await page.waitForFunction(() => !!window.__vlFilm?.playing, null, { timeout: 180000 });
  const at = [20, 24, 28, 31, 34.5, 36, 37.5, 39, 40.5, 42, 43.5];
  let ft = [], last = 0;
  for (const s of at) {
    await page.waitForFunction(s => (window.__vlFilm?.t ?? 0) >= s, s, { timeout: 120000 }).catch(() => {});
    if (s === 34.5) await page.evaluate(() => { const a = window.__pm2ft = []; let l = performance.now(); const f = n => { a.push(n - l); l = n; if ((window.__vlFilm?.t ?? 99) < 44) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await page.screenshot({ path: `${h.OUT}/f-${String(s).replace('.', '_')}.png` }); console.log('shot', s, await t());
  }
  await page.waitForFunction(() => (window.__vlFilm?.t ?? 0) >= 44, null, { timeout: 30000 }).catch(() => {});
  ft = (await page.evaluate(() => window.__pm2ft ?? [])).slice(5).sort((a, b) => a - b);
  const q = k => ft[Math.min(ft.length - 1, Math.floor(ft.length * k))]?.toFixed(1);
  console.log(`FRAMES board4 n ${ft.length} median ${q(.5)} ms p90 ${q(.9)} ms p99 ${q(.99)} ms`);
  await page.waitForTimeout(3000);
};
