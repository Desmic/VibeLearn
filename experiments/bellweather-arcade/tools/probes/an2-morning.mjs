// Task AN2: the morning at true speed, played (from pf2look.mjs, live, film=0): the first thing made (Zip's start), then a
// walk past the court's people (the bench under the breath wall: one sits, one gets up; the talking pairs), with pictures
// along the way and what each sitter is doing; frame time from the page's own frames.
//   VL_DRAW=always VL_VIDEO=quality/an2/video bash tools/probes/an2-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390
//     --input touch --out quality/an2/morning --extra "&film=0" --script tools/probes/an2-morning.mjs
export default async (h, page, arg) => {
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms);
  let n = 0; const shot = async name => { const f = `${h.OUT}/m${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); console.log(ts(), 'shot', f, JSON.stringify(await state())); };
  const state = () => page.evaluate(() => { const c = window.__vlCourtScene, z = window.__arcade.snapshot(); return { zip: z.position.map(v => +v.toFixed(2)), sit: c?.sitting, act: Object.fromEntries((c?.actors ?? []).filter(a => /friend|rider|woman|bench/.test(a.id)).map(a => [a.id, a.p.acting?.name ?? null])) }; });
  const say = async t => { console.log(ts(), 'say', t); await page.evaluate(t => window.__vlDream.send(t), t); };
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
  const go = async (x, z, max = 12000) => { const t0 = Date.now(); let last = 99, still = 0;
    while (Date.now() - t0 < max) { const d = await steer(x, z); if (d < .6) return true; if (Math.abs(last - d) < .02) { if (++still > 12) break; } else still = 0; last = d; }
    console.log(ts(), 'NOT THERE', x, z); return false; };
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlCourtScene, null, { timeout: 60000 }).catch(() => console.log('NO RUN'));
  await page.evaluate(() => { const ft = window.__an2ft = []; let last = performance.now(); const f = now => { ft.push(now - last); last = now; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await wait(3000); await shot('start');
  // the first thing made: Zip's start (the Happy Jump, scaled), seen at true speed
  await say('a red kite'); for (let i = 0; i < 6; i++) { await wait(450); await shot('kite' + i); }
  await wait(1500);
  // the court's people: past the talking pairs to the bench, standing there, then away and back
  await go(-2.2, 6.2); await shot('near-friends');
  await go(-4.6, 7.4); for (let i = 0; i < 6; i++) { await wait(900); await shot('bench' + i); }
  await go(-1.0, 3.0); await go(2.6, 3.2); await wait(1500); await shot('rider'); await wait(2500); await shot('rider2'); await wait(2500); await shot('rider3');
  await go(-4.6, 7.4, 14000); for (let i = 0; i < 4; i++) { await wait(1200); await shot('benchback' + i); }
  const ft = (await page.evaluate(() => window.__an2ft)).slice(30).sort((a, b) => a - b), q = k => ft[Math.min(ft.length - 1, Math.floor(ft.length * k))]?.toFixed(1);
  console.log(`FRAMES morning n ${ft.length} median ${q(.5)} ms p90 ${q(.9)} ms p99 ${q(.99)} ms`);
};
