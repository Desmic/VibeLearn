// Task WO1: the walkable ground on the way north (dark way, door, gap), after the loss (`&ag1=trap`: the loss and the trap,
// then the trap opened by its own test hook), printed as a grid ('#' walkable), with stills of the arcade at z -8.
//   WO1_OUT=quality/wo1/grid-b0 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir>
//     --extra "&film=0&ag1=trap" --wait 6000 --script tools/probes/wo1-grid.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.WO1_OUT || 'quality/wo1/grid'; mkdirSync(OUT, { recursive: true });
  const wait = ms => page.waitForTimeout(ms);
  await wait(4000);
  await page.evaluate(() => window.__vlPlay?.trap?.open('test'));
  await wait(4500);
  const grid = await page.evaluate(() => { const W = window.__arcade.walkable, rows = []; for (let z = -14; z <= -1; z += .25) { let r = ''; for (let x = -2; x <= 7; x += .25) r += W(x, z) ? '#' : '.'; rows.push(z.toFixed(2).padStart(7) + ' ' + r); } return rows.join('\n'); });
  writeFileSync(OUT + '/walk.txt', 'x from -2 to 7 step .25\n' + grid + '\n' + JSON.stringify(await page.evaluate(() => window.__vlPlay.problems)));
  console.log(grid);
  await page.evaluate(() => { const v = window.__arcade.snapshot().view; window.__arcade.pose(2.9, -7.7, 0, v.pitch, v.zoom, 0); }); await wait(1500); await page.screenshot({ path: OUT + '/at-2.9-7.7.png' });
  await page.evaluate(() => window.__arcade.frame([6, 9, -4], [2.6, 0, -9])); await wait(800); await page.screenshot({ path: OUT + '/above.png' });
};
