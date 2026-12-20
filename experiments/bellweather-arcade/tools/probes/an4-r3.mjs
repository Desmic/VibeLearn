// Task AN4, third pass (from an4-r2.mjs): the stone seat by the tree, the floor get-up, the child; cmu-other's timing.
// Task AN4, second pass: watch what was built and not yet seen, at true speed (live, film=0, every frame drawn; VL_VIDEO).
//   VL_DRAW=always VL_VIDEO=quality/an4/r2/video bash tools/probes/an4-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390
//     --input touch --out quality/an4/r2/look --extra "&film=0" --script tools/probes/an4-r2.mjs [--parts doze,clap,floor,rail,pair,pass,child]
export default async (h, page, arg) => {
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms);
  const SPOTS = { tree: [[-4.6, 1.7, 3.4], [-6.3, .7, -1.0]], floor: [[-4.2, 1.5, 1.6], [-6.0, .5, -.6]], rail: [[6.0, 1.8, 2.8], [8.6, 1.0, 0.2]],
    pair: [[-1.3, 1.7, -7.4], [-1.3, 1.0, -10.9]], pairfar: [[1.5, 2.4, -3.0], [-1.3, 1.0, -10.9]],
    bench: [[-6.3, 1.9, 5.4], [-5.0, .7, 8.0]], seat: [[-4.4, 1.45, 4.0], [-5.4, .65, .9]], seatside: [[-2.2, 1.3, 1.9], [-5.2, .6, 1.0]], rider: [[2.0, 1.7, 1.2], [2.6, 1.0, 4.3]], kid: [[3.9, 1.15, 6.9], [2.2, .55, 4.7]] };
  const parts = arg('parts', 'seat,child').split(',');
  const seatLog = () => page.evaluate(() => { const v = new window.__vlDebug.THREE.Vector3(), out = [];
    window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (!p || p.root !== o) return; o.getWorldPosition(v); if (Math.hypot(v.x + 5.3, v.z - 1.0) > 1.6) return;
      const h = p.bones?.Hips; const hy = h ? h.getWorldPosition(new window.__vlDebug.THREE.Vector3()).y : NaN; out.push(`${p.acting?.name ?? '-'} rootY ${v.y.toFixed(3)} hipsY ${hy.toFixed(3)}`); });
    return out.join(' | '); });
  const near = (x, z, r) => page.evaluate(([x, z, r]) => { const out = [], v = new window.__vlDebug.THREE.Vector3();
    window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (!p || p.root !== o) return; o.getWorldPosition(v); if (Math.hypot(v.x - x, v.z - z) > r) return;
      const w = p.watching; out.push(`${p.who ?? o.name}@${v.x.toFixed(1)},${v.z.toFixed(1)}:${p.acting?.name ?? '-'}${p.acting?.done ? '(held)' : ''}${p.overing ? '+' + p.overing : ''}${w ? `>${w.x.toFixed(0)},${w.y.toFixed(0)},${w.z.toFixed(0)}` : ''}`); });
    let nan = 0; window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (p && p.root === o && p.head) { p.head.getWorldPosition(v); if (!Number.isFinite(v.x)) nan++; } });
    return out.join(' ') + (nan ? ` NAN ${nan}` : ''); }, [x, z, r]);
  let n = 0; const shot = async name => { const f = `${h.OUT}/${String(++n).padStart(3, '0')}-${name}.png`; await page.screenshot({ path: f }); };
  const lens = (k, z = [6.5, 8.6]) => page.evaluate(([z, cp, ct]) => { window.__arcade.pose(z[0], z[1], 0, .12, 4.6, 0); window.__arcade.frame(cp, ct); }, [z, ...SPOTS[k]]);
  const watch = async (k, secs, every, tag = k) => { const ct = SPOTS[k][1]; for (let t = 0; t <= secs; t += every) { await shot(`${tag}-${t.toFixed(1)}`); console.log(ts(), tag, t.toFixed(1), await near(ct[0], ct[2], 5)); await wait(every * 1000); } };
  // Zip walked along a line by small steps of his pose (so he moves at about `speed` m/s; the lens stays where it is)
  const walkZip = async (k, a, b, speed, every, tag) => { const ct = SPOTS[k][1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
    const t0 = Date.now(); let last = 0;
    for (;;) { const u = Math.min(1, (Date.now() - t0) / 1000 * speed / L), x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u;
      await page.evaluate(([x, z, yaw, cp, ct]) => { window.__arcade.pose(x, z, yaw, .12, 4.6, 0); window.__arcade.frame(cp, ct); }, [x, z, yaw, ...SPOTS[k]]);
      if (Date.now() - last > every * 1000) { last = Date.now(); await shot(`${tag}-${((Date.now() - t0) / 1000).toFixed(1)}`); console.log(ts(), tag, `zip ${x.toFixed(1)},${z.toFixed(1)}`, await near(ct[0], ct[2], 6)); }
      if (u >= 1) break; await wait(60); } };
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlCourtScene, null, { timeout: 90000 }).catch(() => console.log('NO RUN'));
  // (item 4) is cmu-other already in when the run is ready? Zip's startle (cmu-other's StartleJump) is asked for now: if the
  // file is in, his acting clip is it at once; if not, it is fetched first
  console.log('STARTLE at ready', JSON.stringify(await page.evaluate(() => { const z = window.__vlZipV3; if (!z?.react) return 'no zip'; z.react('startle'); return z.state?.().acting; })));
  await wait(9000);
  console.log('CASTING faults', JSON.stringify(await page.evaluate(() => window.__vlCasting?.faults?.() ?? null)));
  if (parts.includes('doze')) {
    await lens('bench'); console.log('doze set', await page.evaluate(() => window.__vlCourtScene.sitIdle('benchA', 'Doze'))); await wait(500);
    await watch('bench', 6, 1, 'doze');
    await walkZip('bench', [-9.5, 3.2], [-7.4, 5.2], 1.2, .4, 'wake'); await watch('bench', 4, .5, 'woke');
  }
  if (parts.includes('clap')) {
    await lens('bench', [-3.4, 5.6]); await wait(1500); console.log(ts(), 'sitting', JSON.stringify(await page.evaluate(() => window.__vlCourtScene.sitting)));
    await page.evaluate(() => { const c = window.__vlCourtScene, f = c.offer.bind(c); window.__an4offers = []; c.offer = (at, obj, r) => { const ok = f(at, obj, r); window.__an4offers.push([at.toArray().map(v => +v.toFixed(2)), r, ok]); return ok; }; });
    await page.evaluate(() => window.__vlCourtScene.sitIdle('benchA', 'ChairSitF')); await wait(1200);
    const made0 = await page.evaluate(() => window.__vlDream?.made?.length ?? -1);
    await page.evaluate(() => window.__vlDream?.send('a red kite')); console.log(ts(), 'said a red kite; made before', made0);
    setTimeout(async () => console.log(ts(), 'offers', JSON.stringify(await page.evaluate(() => [window.__an4offers, window.__vlDream?.made?.length, window.__vlDream?.made?.at?.(-1)?.at]))), 7000);
    await watch('bench', 12, .5, 'clap');
  }
  const cmu = await page.evaluate(() => { const e = performance.getEntriesByType('resource').find(r => /cmu-other\.json/.test(r.name)); return e ? { start: +(e.startTime / 1000).toFixed(2), end: +(e.responseEnd / 1000).toFixed(2), kb: Math.round(e.transferSize / 1024) } : null; });
  console.log('CMU-OTHER', JSON.stringify(cmu), 'run ready at', ((await page.evaluate(() => performance.now())) / 1000 - 9).toFixed(2));
  if (parts.includes('seat')) { await lens('seat'); await wait(600); const secs = +arg('seatSecs', '120');
    for (let t = 0; t <= secs; t += 2) { await shot(`seat-${t}`); console.log(ts(), 'seat', t, await near(-5.3, 1.0, 2.2), '#', await seatLog()); await wait(2000); }
    await lens('seatside'); await wait(600); await watch('seatside', 10, 2, 'seatside'); }
  // the floor sitter made to get up and sit again (their own pieces from REPERTOIRES.floor, only those): watched at 2 a second
  if (parts.includes('getup')) { await lens('seat'); await wait(600);
    for (let round = 0; round < +arg('rounds', '2'); round++) {
      console.log(ts(), 'getup forced', await page.evaluate(() => { let done = 'none'; window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (!p || p.root !== o || !p.idle) return;
        const v = o.position; if (Math.hypot(v.x + 4.65, v.z - 1.15) > .3) return;
        p.idle([{ clip: 'GetUpSit', once: true, hold: [0, .3], pace: [1.05, 1.2], blend: [.5, .7], span: [.54, 1], at: 'floor', to: 'stand' },
          { clip: 'BreatheShort', once: true, pace: [.85, .95], at: 'stand', weight: .01 },
          { clip: 'GetUpSit', back: true, once: true, hold: [0, 0], pace: [1, 1.15], blend: [.4, .6], span: [.54, 1], at: 'stand', to: 'floor', weight: 9 },
          { clip: 'SitFloor', once: true, hold: [30, 30], pace: [.8, .9], at: 'floor', weight: .01 }]); done = p.who ?? o.name; }); return done; }));
      for (let t = 0; t <= 16; t += .5) { await shot(`getup${round}-${t.toFixed(1)}`); console.log(ts(), 'getup', round, t.toFixed(1), await seatLog()); await wait(500); }
    } }
  if (parts.includes('floor')) { await lens('floor'); await wait(600); await watch('floor', +arg('floorSecs', '75'), 1.5, 'floor'); }
  if (parts.includes('rail')) { await lens('rail'); await wait(600); await watch('rail', 45, 1.5, 'rail'); }
  if (parts.includes('pair')) { await lens('pairfar'); await wait(600); await watch('pairfar', 50, 1.5, 'pair'); }
  if (parts.includes('pass')) { await lens('tree', [-0.6, 1.4]); await wait(2500); await walkZip('tree', [-0.6, 1.4], [-7.2, 1.6], 1.3, .5, 'pass'); await watch('tree', 3, .5, 'passed'); }
  if (parts.includes('child')) { await lens('kid'); await wait(600); await watch('kid', +arg('childSecs', '50'), 1, 'child'); }
  console.log('page errors', await page.evaluate(() => window.__vlErrors?.length ?? null));
};
