// Task AN4, second pass: the painted lids close up on the RTX. For each named person (the first of that model in the scene),
// a lens 0.32 m in front of their eyes; pictures with the lids open, half and closed (held by the probe), and a blink.
//   VL_DRAW=always bash tools/probes/an4-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/an4/r2/lids-before --extra "&film=0" --script tools/probes/an4-lids.mjs [--who weaver,child,cloud] [--dist .32]
export default async (h, page, arg) => {
  const wait = ms => page.waitForTimeout(ms), who = arg('who', 'weaver,child,cloud,gardener,topknot').split(','), dist = +arg('dist', '.32');
  let n = 0; const shot = async name => { await page.screenshot({ path: `${h.OUT}/${String(++n).padStart(3, '0')}-${name}.png` }); };
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlCourtScene, null, { timeout: 90000 }).catch(() => console.log('NO RUN'));
  await wait(9000);
  // the lens in front of their eyes (their facing: from the head's joint to the eyes), a touch above, looking at them
  const aim = (w, dist) => page.evaluate(([w, dist]) => {
    const THREE = window.__vlDebug.THREE; let p = null;
    window.__vlDebug.scene.traverse(o => { const q = o.userData?.person; if (!p && q && q.root === o && q.who === w && q.eyesAt) p = q; });
    if (!p) return null; window.__an4p = p;
    p.root.updateMatrixWorld(true); const e = p.eyesAt(new THREE.Vector3()), hd = p.head.getWorldPosition(new THREE.Vector3());
    const fwd = e.clone().sub(hd).setY(0); if (fwd.length() < 1e-4) fwd.set(0, 0, 1); fwd.normalize();
    window.__arcade.pose(e.x + fwd.x * 6, e.z + fwd.z * 6, 0, .12, 4.6, 0);
    const cp = e.clone().addScaledVector(fwd, dist); cp.y += .015; window.__arcade.frame(cp.toArray(), e.toArray());
    return { at: e.toArray().map(v => +v.toFixed(2)), fwd: fwd.toArray().map(v => +v.toFixed(2)) };
  }, [w, dist]);
  for (const w of who) {
    console.log(w, JSON.stringify(await aim(w, dist))); await wait(500);
    for (const k of [0, .5, 1]) { await page.evaluate(k => { if (window.__an4p) window.__an4p.lidHold = k; }, k); await aim(w, dist); await wait(120); await aim(w, dist); await shot(`${w}-lid${k}`); }
    await page.evaluate(() => { if (window.__an4p) window.__an4p.lidHold = null; });
  }
  console.log('page errors', await page.evaluate(() => window.__vlErrors?.length ?? null));
};
