// Task AN3: the town's standing folk in the morning (painted-life.ts, FOLK_CAST idle): who is in the scene, where, and
// what each is acting; Zip walked to the talking pair, the canopy and the reader, pictures there; frame time; GPU timer.
//   VL_DRAW=always bash tools/probes/an3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/an3/folk --extra "&film=0" --script tools/probes/an3-folk.mjs
export default async (h, page) => {
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms);
  const people = () => page.evaluate(() => { const out = [], v = new window.__vlDebug.THREE.Vector3();
    window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (!p || p.root !== o) return; o.getWorldPosition(v);
      out.push(`${p.who ?? o.name}@${v.x.toFixed(1)},${v.z.toFixed(1)}:${p.acting?.name ?? '-'}${o.visible ? '' : '(hidden)'}`); });
    return out; });
  let n = 0; const shot = async name => { const f = `${h.OUT}/f${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); console.log(ts(), 'shot', f); };
  const steer = async (x, z) => {
    const s = await page.evaluate(() => { const a = window.__arcade.snapshot(); return { p: a.position, c: a.camera }; });
    let fx = s.p[0] - s.c[0], fz = s.p[2] - s.c[2]; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    const rx = -fz, rz = fx; let dx = x - s.p[0], dz = z - s.p[2]; const d = Math.hypot(dx, dz); if (d < .5) return 0; dx /= d; dz /= d;
    const f = dx * fx + dz * fz, r = dx * rx + dz * rz, ks = [];
    if (f > .38) ks.push('w'); else if (f < -.38) ks.push('s');
    if (r > .38) ks.push('d'); else if (r < -.38) ks.push('a');
    for (const k of ks) await page.keyboard.down(k); await wait(d > 2 ? 240 : 120); for (const k of ks) await page.keyboard.up(k);
    return d;
  };
  const go = async (x, z, max = 20000) => { const t0 = Date.now(); let last = 99, still = 0;
    while (Date.now() - t0 < max) { const d = await steer(x, z); if (d < .6) return true; if (Math.abs(last - d) < .02) { if (++still > 12) break; } else still = 0; last = d; }
    console.log(ts(), 'NOT THERE', x, z); return false; };
  await page.waitForFunction(() => !!window.__vlRun, null, { timeout: 60000 }).catch(() => console.log('NO RUN'));
  await wait(4000);
  console.log(ts(), 'people', (await people()).join(' '));
  await page.evaluate(() => { const ft = window.__an3ft = []; let last = performance.now(); const f = now => { ft.push(now - last); last = now; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await shot('start');
  // Zip set a few metres off each, looking at them (the camera behind him: __arcade.pose x, z, yaw, pitch, zoom, face)
  for (const [name, x, z, yaw] of [['pair', -1.3, -7.6, 0], ['view', 7.3, -4.4, 0], ['canopy', -6.8, 3.9, Math.PI], ['reader', 6.9, -1.4, Math.PI]]) {
    await page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .15, 4.5, y), [x, z, yaw]); await wait(1200);
    for (let i = 0; i < 4; i++) { await wait(1100); await shot(name + i); }
    console.log(ts(), 'people', (await people()).join(' '));
  }
  const ft = (await page.evaluate(() => window.__an3ft)).slice(30).sort((a, b) => a - b), q = k => ft[Math.min(ft.length - 1, Math.floor(ft.length * k))]?.toFixed(1);
  console.log(`FRAMES folk n ${ft.length} median ${q(.5)} ms p90 ${q(.9)} ms p99 ${q(.99)} ms`);
};
