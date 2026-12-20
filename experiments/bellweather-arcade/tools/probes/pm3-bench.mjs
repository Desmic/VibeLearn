// Task PM3: the bench under the breath wall seen square on (the lens fixed by window.__arcade.frame): what the two do seated
// in turn (answering with the hands, a clap, sitting quietly), the one who looks back and sits as Zip comes by, and where
// their hips and feet are against the seat and the ground. A picture every `every` seconds.
//   VL_DRAW=always bash tools/probes/pm3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/pm3/bench --extra "&film=0" --script tools/probes/pm3-bench.mjs
export default async (h, page, arg) => {
  const wait = ms => page.waitForTimeout(ms), every = +arg('every', '1.6'), lens = (arg('lens', '') || '-7.4,1.3,6.4').split(',').map(Number), aim = [-4.55, .6, 8.1];
  await page.waitForFunction(() => !!window.__vlCourtScene, null, { timeout: 120000 });
  await wait(12000);
  const state = () => page.evaluate(() => (window.__vlCourtScene?.sitting ?? []).map(s => `${s.id} ${s.seated ? 'seated' : 'standing'} ${s.clip} y${s.y}`).join(' | '));
  const zipAt = (x, z) => page.evaluate(([x, z]) => window.__arcade.pose(x, z, 0, .2, 4, 0), [x, z]);
  let n = 0;
  const shots = async (k, why) => { for (let i = 0; i < k; i++) { await page.evaluate(([l, a]) => window.__arcade.frame(l, a), [lens, aim]); await wait(every * 1000);
    const f = `${h.OUT}/b${String(++n).padStart(2, '0')}-${why}.png`; await page.evaluate(([l, a]) => window.__arcade.frame(l, a), [lens, aim]); await page.screenshot({ path: f }); console.log(f, await state()); } };
  await zipAt(1.5, 2.5); await shots(8, 'far');            // benchB seated, in turn; benchA standing
  await zipAt(-4.2, 6.6); await shots(10, 'zipnear');      // benchA looks back and sits; benchB gets up
  await zipAt(1.5, 2.5); await shots(14, 'far2');          // benchA seated in turn
  await page.evaluate(() => window.__arcade.frame(null));
};
