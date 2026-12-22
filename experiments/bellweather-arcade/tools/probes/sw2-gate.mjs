// Task SW2 item 4 (after cs2-gate.mjs): the Gate's scene by its shortcut (`&run=gate`): every painted line's life (its id: a line written
// a second time gets a new one), polled each 100 ms, with a still .5 s after each line begins.
//   SW2_OUT=quality/sw2/s0-gate-1920 node tools/probes/pf2look.mjs --live 1 --viewport 1920x1080 --input mouse --root <out> --out <dir>
//     --extra "&film=0&run=gate" --wait 500 --script tools/probes/sw2-gate.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.SW2_OUT || h.OUT; mkdirSync(OUT, { recursive: true });
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlHudWorld, null, { timeout: 120000 });
  await page.evaluate(() => { window.__sw2track = []; const L = window.__sw2 = [], seen = new Map(), t0 = performance.now(); setInterval(() => { const now = +((performance.now() - t0) / 1000).toFixed(1), up = window.__vlHudWorld.air.paintState();
    for (const d of window.__vlHudWorld.air.drawn) { const q = up.find(u => u.key === d.key); window.__sw2track.push([now, d.key, q?.leaving, Math.round(d.box.x0), Math.round(d.box.y0), +window.__vlDebug.camera.fov.toFixed(0)]); }
    for (const q of up) { const k = seen.get(q.id); if (!k) { const e = { id: q.id, key: q.key, text: q.text, from: now, to: now, fov: +window.__vlDebug.camera.fov.toFixed(1), phase: window.__vlRun.phase }; seen.set(q.id, e); L.push(e); } else k.to = now; } }, 100); });
  let n = 0, end = 0; const t0 = Date.now();
  while (Date.now() - t0 < 75000) { await page.waitForTimeout(100); const L = await page.evaluate(() => window.__sw2.slice());
    if (L.length > n) { const q = L[L.length - 1]; n = L.length; await page.waitForTimeout(700); await page.screenshot({ path: `${OUT}/${String(n).padStart(2, '0')}-${q.key}.png` });
      if (/let you know/.test(q.text)) for (let i = 0; i < 24; i++) { await page.screenshot({ path: `${OUT}/ans-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); await page.waitForTimeout(60); } }
    if (!end && await page.evaluate(() => window.__vlRun.phase === 'end')) end = Date.now(); if (end && Date.now() - end > 9000) break; }
  writeFileSync(OUT + '/track.json', JSON.stringify(await page.evaluate(() => window.__sw2track)));
  const L = await page.evaluate(() => window.__sw2); for (const q of L) console.log(JSON.stringify(q));
  const texts = L.map(q => q.text); console.log('WRITTEN TWICE', JSON.stringify([...new Set(texts.filter((t, i) => texts.indexOf(t) !== i))]));
  writeFileSync(OUT + '/lines.json', JSON.stringify(L, null, 1));
};
