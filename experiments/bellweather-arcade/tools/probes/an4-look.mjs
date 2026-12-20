// Task AN4: watch the morning's people at true speed (live, film=0, every frame drawn; record with VL_VIDEO): Zip stood a few
// metres off each place looking at it, pictures every `every` s for `secs` s, and what each person near is acting.
//   VL_DRAW=always VL_VIDEO=quality/an4/video bash tools/probes/an4-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390
//     --input touch --out quality/an4/look --extra "&film=0" --script tools/probes/an4-look.mjs [--spots tree,rail] [--secs 12 --every 2]
export default async (h, page, arg) => {
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms);
  // a fixed lens on each place ([camera x, y, z], [aim x, y, z]); Zip parked out of the way (`--zip x,z`) unless --walk
  const SPOTS = { tree: [[-4.6, 1.7, 3.4], [-6.3, .7, -1.0]], rail: [[6.0, 1.8, 2.8], [8.6, 1.0, 0.2]], pair: [[-1.3, 1.7, -7.4], [-1.3, 1.0, -10.9]],
    bench: [[-4.6, 1.7, 4.4], [-4.6, .8, 8.1]], rider: [[2.0, 1.7, 1.2], [2.6, 1.0, 4.3]], stall: [[-2.4, 1.6, 1.5], [-3.4, 1.0, -1.5]], bed: [[0.4, 1.6, -0.4], [-1.8, .6, -3.0]] };
  const zipAt = arg('zip', '6.5,8.6').split(',').map(Number);
  const want = arg('spots', 'tree,rail,pair,bench,rider').split(','), secs = +arg('secs', '12'), every = +arg('every', '2');
  const near = (x, z, r) => page.evaluate(([x, z, r]) => { const out = [], v = new window.__vlDebug.THREE.Vector3();
    window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (!p || p.root !== o) return; o.getWorldPosition(v); if (Math.hypot(v.x - x, v.z - z) > r) return;
      out.push(`${p.who ?? o.name}@${v.x.toFixed(1)},${v.z.toFixed(1)}:${p.acting?.name ?? '-'}${p.acting?.done ? '(held)' : ''}`); });
    return out.join(' '); }, [x, z, r]);
  let n = 0; const shot = async name => { const f = `${h.OUT}/${String(++n).padStart(3, '0')}-${name}.png`; await page.screenshot({ path: f }); };
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlCourtScene, null, { timeout: 90000 }).catch(() => console.log('NO RUN'));
  await wait(+arg('settle', '9000'));
  const casting = await page.evaluate(() => window.__vlCasting?.faults?.() ?? null); console.log('CASTING faults', JSON.stringify(casting));
  for (const k of want) {
    const [cp, ct] = SPOTS[k]; await page.evaluate(([z, cp, ct]) => { window.__arcade.pose(z[0], z[1], 0, .12, 4.6, 0); window.__arcade.frame(cp, ct); }, [zipAt, cp, ct]); await wait(800);
    const fx = ct[0], fz = ct[2];
    for (let t = 0; t <= secs; t += every) { await shot(`${k}-${t.toFixed(0).padStart(2, '0')}`); console.log(ts(), k, t, await near(fx, fz, 6)); await wait(every * 1000); }
  }
  // --walk spot:x1,z1;x2,z2;... Zip walked along the points under that spot's fixed lens (who looks at him passing), shots every .6 s
  const walk = arg('walk', '');
  if (walk) {
    const [k, pts] = walk.split(':'), P = pts.split(';').map(p => p.split(',').map(Number)), [cp, ct] = SPOTS[k];
    await page.evaluate(([z, cp, ct]) => { window.__arcade.pose(z[0], z[1], 0, .12, 4.6, 0); window.__arcade.frame(cp, ct); }, [P[0], cp, ct]); await wait(1500);
    const keys = async (x, z) => { const s = await page.evaluate(() => window.__arcade.snapshot()); const dx = x - s.position[0], dz = z - s.position[2], d = Math.hypot(dx, dz); if (d < .5) return 0;
      // the lens is fixed, so steer by the world: w is -z? find it by the camera's facing
      const cf = [ct[0] - cp[0], ct[2] - cp[2]], cl = Math.hypot(...cf), fx = cf[0] / cl, fz = cf[1] / cl, f = (dx * fx + dz * fz) / d, r = (dx * -fz + dz * fx) / d, ks = [];
      if (f > .38) ks.push('w'); else if (f < -.38) ks.push('s'); if (r > .38) ks.push('d'); else if (r < -.38) ks.push('a');
      for (const q of ks) await page.keyboard.down(q); await wait(300); for (const q of ks) await page.keyboard.up(q); return d; };
    let t = Date.now(), last = 0;
    for (const [x, z] of P.slice(1)) { const t0 = Date.now(); while (Date.now() - t0 < 15000) { const d = await keys(x, z); if (!d) break;
      if (Date.now() - last > 600) { last = Date.now(); await shot(`walk-${((Date.now() - t) / 1000).toFixed(1)}`); console.log(ts(), 'walk', await near(ct[0], ct[2], 6)); } } }
  }
  const errs = await page.evaluate(() => window.__vlErrors?.length ?? null); console.log('page errors', errs);
};
