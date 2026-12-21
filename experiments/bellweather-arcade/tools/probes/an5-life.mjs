// Task AN5 r2: the morning's rare moments made to happen on purpose and watched: the tree seat's get-up, point and sit-down
// (floorB), the rail's lean and call (rail2), a passing wave (window.__vlLife.wave), BackAway near the stream and the rim.
//   VL_DRAW=always bash tools/probes/an5-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/an5/r2/life-844 --extra "&film=0" --script tools/probes/an5-life.mjs --root <build>
export default async (h, page, arg) => {
  const wait = ms => page.waitForTimeout(ms);
  let n = 0; const shot = async name => { await page.screenshot({ path: `${h.OUT}/${String(++n).padStart(3, '0')}-${name}.png` }); };
  const lens = (cp, ct, z = [6.5, 8.6]) => page.evaluate(([z, cp, ct]) => { window.__arcade.pose(z[0], z[1], 0, .12, 4.6, 0); window.__arcade.frame(cp, ct); }, [z, cp, ct]);
  const who = k => page.evaluate(k => { const p = window.__vlLife.person(k); if (!p) return null; const r = p.root, hp = p.bones.Hips.getWorldPosition(new window.__vlDebug.THREE.Vector3());
    return `${k} root ${r.position.x.toFixed(2)},${r.position.y.toFixed(2)},${r.position.z.toFixed(2)} hips ${hp.x.toFixed(2)},${hp.y.toFixed(2)},${hp.z.toFixed(2)} ${p.acting?.name ?? '-'}${p.acting?.done ? '(held)' : ''}`; }, k);
  await page.waitForFunction(() => !!window.__vlLife && !!window.__vlRun, null, { timeout: 90000 }).catch(() => console.log('NO LIFE'));
  await wait(+arg('settle', '9000'));
  const watch = async (k, name, secs, every = .5) => { for (let t = 0; t <= secs + 1e-6; t += every) { await shot(`${name}-${t.toFixed(1)}`); console.log(name, t.toFixed(1), await who(k)); await wait(every * 1000); } };
  // the tree seat
  await lens([-4.4, 1.5, 2.6], [-5.9, .8, .9]); await wait(800);
  for (const c of ['SitToStandM', 'PointFwd', 'StandToSitM']) { await page.evaluate(c => window.__vlLife.person('floorB').nextIs(c), c); await watch('floorB', `tree-${c}`, c === 'PointFwd' ? 3 : 4); }
  // the rail
  await lens([6.2, 1.6, 1.8], [8.6, 1.0, -.05]); await wait(800);
  for (const c of ['RailCall', 'RailIdle']) { await page.evaluate(c => window.__vlLife.person('rail2').nextIs(c), c); await watch('rail2', `rail-${c}`, 4); }
  // a passing wave: every stroller's next wave due now; the lens on the first pair
  const w0 = await page.evaluate(() => { let w = 0; window.__vlDebug.scene.traverse(o => { if (o.userData?.waves) w = o.userData.waves; }); window.__vlLife.wave(); return w; });
  const got = await page.waitForFunction(w0 => { let r = null; window.__vlDebug.scene.traverse(o => { if ((o.userData?.waves ?? 0) > w0) r = o.userData.lastWave.map(v => [v.x, v.y, v.z]); }); return r; }, w0, { timeout: 90000 }).then(x => x.jsonValue()).catch(() => null);
  console.log('wave', JSON.stringify(got));
  if (got) { const [a, b] = got, mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1;
    await lens([mx - dz / l * 3.2, 1.5, mz + dx / l * 3.2], [mx, 1.1, mz]); for (let t = 0; t <= 1.8; t += .3) { await shot(`wave-${t.toFixed(1)}`); await wait(300); } }
  // BackAway from two other facings: near the stream (backing toward it) and near the east rim (backing toward its rail)
  const tries = [['stream', [-3.0, 5.0], Math.PI, [-1.0, 1.6, 6.6], [-3.0, .8, 4.2]], ['rim', [7.7, -6.0], Math.PI / 2, [5.6, 1.7, -3.6], [8.0, .8, -6.0]]];
  for (const [name, at, yaw, cp, ct] of tries) {
    await page.evaluate(([at, yaw]) => { const p = window.__vlLife.person('chatA'); p.idle(null); p.play(null); p.root.position.x = at[0]; p.root.position.z = at[1]; p.root.rotation.y = yaw; }, [at, yaw]);
    await lens(cp, ct); await wait(1200);
    await page.evaluate(() => window.__vlLife.person('chatA').play('BackAway', { carry: true, blend: .3 }));
    await watch('chatA', `back-${name}`, 4.5, .5);
  }
  const errs = await page.evaluate(() => window.__vlErrors?.length ?? null); console.log('page errors', errs);
};
