// Task AN5 r2: try framings of the run's `reverse` shot live on its own moment. --vars "side,up,back,lens,aty;..." --at 38.7
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'AN5 frame', outDefault: 'quality/an5/r2/frame', tool: 'an5-frame', lane: 'art' });
const { page } = h;
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&music=0&run=warden' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlRun, null, { timeout: 120000 });
const vars = arg('vars', '.9,1.35,1.4,22,1.38').split(';').map(v => v.split(',').map(Number));
const AT = +arg('at', '38.7');
await page.waitForFunction(at => (window.__vlRun?.t ?? 0) >= at, AT, { timeout: 180000 });
const log = [];
for (let i = 0; i < vars.length; i++) {
  const [sd, up, back, lens, aty] = vars[i];
  const r = await page.evaluate(([sd, up, back, lens, aty]) => { const R = window.__vlRun; R.shots.reverse.rev = [sd, up, back]; R.shots.reverse.lens = lens; R.shots.reverse.at = [0, aty, 0]; R.place('reverse');
    return { t: R.t, step: R.step }; }, [sd, up, back, lens, aty]);
  await page.waitForTimeout(250);
  const cam = await page.evaluate(() => { const c = window.__vlDebug.camera; return { pos: c.position.toArray().map(v => +v.toFixed(2)), fov: c.fov }; });
  await page.screenshot({ path: `${h.OUT}/v${i}.png` }); log.push({ i, v: vars[i], ...r, cam });
}
console.log(JSON.stringify(log));
writeFileSync(h.OUT + '/log.json', JSON.stringify(log, null, 1));
await h.finish();
