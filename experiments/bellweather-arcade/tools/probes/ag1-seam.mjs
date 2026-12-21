// Task AG1: where can the shell's thin place go? Ground under the seam at 24 angles (before the shell closes), then the closed
// shell looked at from inside toward a few directions.
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.AG1_OUT || 'quality/ag1/seam'; mkdirSync(OUT, { recursive: true });
  const wait = ms => page.waitForTimeout(ms);
  await page.waitForFunction(() => !!window.__vlPlay?.trap, null, { timeout: 60000 }); await wait(3000);
  const rows = await page.evaluate(() => { const c = [.3, 2.6], R = 6.2, out = [];
    for (let i = 0; i < 24; i++) { const a = -Math.PI + i * Math.PI / 12, w = d => window.__arcade.walkable(c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d);
      out.push({ deg: Math.round(a * 180 / Math.PI), a: +a.toFixed(3), at: [+(c[0] + Math.cos(a) * (R - .55)).toFixed(2), +(c[1] + Math.sin(a) * (R - .55)).toFixed(2)], w55: w(R - .55), w15: w(R - 1.5), w25: w(R - 2.5) }); }
    return out; });
  for (const r of rows) console.log(JSON.stringify(r));
  await page.evaluate(() => { window.__vlPlay.lose?.(); window.__vlPlay.trap.close(); }); await wait(5000);
  const v = await page.evaluate(() => window.__arcade.snapshot().view);
  for (const deg of [-90, -45, -135, 0, 180, 45, 135]) { const a = deg * Math.PI / 180, x = .3 - Math.cos(a) * 1.5, z = 2.6 - Math.sin(a) * 1.5, yaw = Math.atan2(-Math.cos(a), -Math.sin(a));
    await page.evaluate(([x, z, yaw, p]) => window.__arcade.pose(x, z, yaw, p, 4.2, yaw), [x, z, yaw, v.pitch]); await wait(1500);
    await page.screenshot({ path: `${OUT}/toward-${deg}.png` }); }
  writeFileSync(OUT + '/walk.json', JSON.stringify(rows, null, 1));
};
