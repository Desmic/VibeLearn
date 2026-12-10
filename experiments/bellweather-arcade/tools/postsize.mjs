// The finishing chain is built at the drawing buffer's size (P0-A item 2, review E finding 1).
// createPaintedPost (src/painted.ts) gave three's EffectComposer a target already in device pixels, and the composer
// multiplied by the pixel ratio again: with adaptive=0 (also draw=lazy, capture=1: every harness tool) the AO's beauty
// target was 2880 wide instead of 1920 until the first resize. This loads the game at a fixed resolution (adaptive=0, no
// resize yet), reads __vlPost's widths and fails if any differs from the drawing buffer's; then fires a resize and fails
// if anything moved. Software GL; no timing. Pixel ratio 1.5 (VL_DPR) so the bug shows: at 1 it multiplies by 1.
//   node tools/postsize.mjs [--quality high|medium] [--root out] [--input keyboard]     (VL_DPR=1.5 by default)
import { harness, arg } from './harness.mjs';
process.env.VL_QUALITY ??= arg('quality', 'high'); process.env.VL_DPR ??= '1.5';
const h = await harness({ title: 'Post size', outDefault: '/tmp/postsize', tool: 'postsize', lane: 'performance' });
const { page, check } = h;
await h.fresh('&title=0&capture=1&adaptive=0&beat=meet');
const read = () => page.evaluate(() => {
  const P = window.__vlPost, cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width - a.width)[0];
  return { canvas: cv ? [cv.width, cv.height] : null, ao: P?.ao ? [P.ao.beautyRenderTarget.width, P.ao.beautyRenderTarget.height] : null,
    rt1: P ? [P.composer.renderTarget1.width, P.composer.renderTarget1.height] : null, rt2: P ? [P.composer.renderTarget2.width, P.composer.renderTarget2.height] : null,
    ratio: window.__vlRes?.().ratio ?? null, adaptive: window.__vlRes?.().adaptive ?? null };
});
// (a CSS width of 393 at ratio 1.5 is 589.5: the canvas has 589 pixels, a target of 589.5 gets 589: compare whole pixels)
const same = (a, b) => !!a && !!b && Math.floor(a[0]) === Math.floor(b[0]) && Math.floor(a[1]) === Math.floor(b[1]);
const before = await read();
console.log('after load  ', JSON.stringify(before));
check('there is a post stack to measure', !!before.rt1, `quality ${process.env.VL_QUALITY}`);
check('the run is at a fixed resolution (adaptive=0) and a pixel ratio above 1', before.adaptive === false && (before.ratio ?? 0) > 1, JSON.stringify({ adaptive: before.adaptive, ratio: before.ratio }));
check('the composer targets are the drawing buffer\'s size from the first frame', same(before.rt1, before.canvas) && same(before.rt2, before.canvas), `${JSON.stringify(before.rt1)} ${JSON.stringify(before.rt2)} vs canvas ${JSON.stringify(before.canvas)}`);
if (before.ao) check('the AO beauty target is the drawing buffer\'s size from the first frame', same(before.ao, before.canvas), `${JSON.stringify(before.ao)} vs canvas ${JSON.stringify(before.canvas)}`);
await page.evaluate(() => dispatchEvent(new Event('resize'))); await page.waitForTimeout(500);
const after = await read();
console.log('after resize', JSON.stringify(after));
check('a resize changes nothing', JSON.stringify([before.rt1, before.rt2, before.ao, before.canvas]) === JSON.stringify([after.rt1, after.rt2, after.ao, after.canvas]), JSON.stringify(after));
await h.finish();
