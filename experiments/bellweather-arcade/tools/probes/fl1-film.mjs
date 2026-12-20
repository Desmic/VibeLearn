// Task FL1: watch the opening film (and the lab's last shot) on the RTX at 844x390, muted.
//  stills (capture mode, the film sought to each time):
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/fl1-film.mjs --viewport 844x390 --input touch --out quality/fl1/stills --at 1,4,8,12
//  true speed (live, every frame drawn; a recording with VL_VIDEO=quality/fl1/video, shots at film times):
//   VL_RTX_OFFLINE=1 VL_QUALITY=high VL_DRAW=always VL_VIDEO=quality/fl1/video node tools/probes/fl1-film.mjs --live 1 --viewport 844x390 --input touch --out quality/fl1/live --at 3,8,14
//  --lab 1: the lab's last shot instead of the film (`?lab=1`); --after N: keep watching N s after the hand-over
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'FL1 film', outDefault: 'quality/fl1/stills', tool: 'fl1film', lane: 'art' });
const { page } = h;
const LIVE = !!arg('live', ''), LAB = !!arg('lab', '');
page.on('console', m => { const t = m.text(); if (/\[film\]|\[lab\]|error|Error/.test(t)) console.log('[page]', t.slice(0, 300)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0' + (LAB ? '&lab=1' : '&film=1') + (LIVE ? '' : '&capture=1&simlife=1') + arg('extra', ''));
const api = LAB ? '__vlLab' : '__vlFilm';
await page.waitForFunction(a => !!window[a]?.playing || !!window[a]?.handed, api, { timeout: 120000 }).catch(() => console.log('NOT PLAYING'));
const at = arg('at', '').split(',').filter(Boolean).map(Number);
const T0 = Date.now(), log = [];
const stat = () => page.evaluate(a => { const f = window[a], s = window.__arcade.snapshot(); return { t: f?.t, board: f?.board, playing: f?.playing, handed: f?.handed, cam: s.camera.map(v => +v.toFixed(1)), run: window.__vlRun?.phase, draws: s.draws, tris: s.triangles, cast: f?.who?.() }; }, api);
if (!LIVE) {
  for (const x of at) {
    await page.evaluate(([a, x]) => { window[a].seek(x); window.__arcade.simulate(.05); }, [api, x]);
    const name = `${h.OUT}/t${String(x).replace('.', '_').padStart(4, '0')}.png`;
    await page.screenshot({ path: name }); const s = await stat(); log.push({ x, ...s }); console.log('still', x, JSON.stringify(s));
  }
} else {
  // frame times by board, from the page's own frames (requestAnimationFrame gaps)
  await page.evaluate(a => { const ft = window.__fl1ft = []; let last = performance.now(); const f = now => { const x = window[a]; ft.push([now - last, x?.board ?? 'lab', x?.playing ? 1 : 0]); last = now; requestAnimationFrame(f); }; requestAnimationFrame(f); }, api);
  let i = 0;
  for (;;) {
    const s = await stat();
    if (i < at.length && s.t >= at[i]) { const name = `${h.OUT}/t${String(at[i]).replace('.', '_').padStart(4, '0')}.png`; await page.screenshot({ path: name }); log.push({ want: at[i], ...s }); console.log('shot', at[i], JSON.stringify(s)); i++; continue; }
    if (s.handed || !s.playing && (Date.now() - T0) > 20000) break;
    if ((Date.now() - T0) > 240000) { console.log('TIMEOUT'); break; }
    await page.waitForTimeout(100);
  }
  const after = +arg('after', '0');
  if (after) { await page.waitForTimeout(after * 1000); await page.screenshot({ path: `${h.OUT}/after.png` }); log.push({ after, ...(await stat()) }); }
  const ft = await page.evaluate(() => window.__fl1ft);
  const by = {}; for (const [d, b, on] of ft) if (on) (by[b] ??= []).push(d);
  for (const b in by) { const a = by[b].slice(1).sort((x, y) => x - y); if (!a.length) continue; const q = k => a[Math.min(a.length - 1, Math.floor(a.length * k))].toFixed(1);
    console.log(`FRAMES board ${b}: n ${a.length} median ${q(.5)} ms p95 ${q(.95)} ms max ${a[a.length - 1].toFixed(1)} ms`); log.push({ board: b, n: a.length, median: +q(.5), p95: +q(.95) }); }
}
for (const v of arg('views', '').split(';').filter(Boolean)) {
  const [name, nums] = v.split(':'); const n = nums.split(',').map(Number);
  await page.evaluate(([p, t]) => window.__arcade.frame(p, t), [n.slice(0, 3), n.slice(3, 6)]);
  await page.screenshot({ path: `${h.OUT}/${name}.png` }); console.log('view', name);
}
writeFileSync(h.OUT + '/log.json', JSON.stringify(log, null, 1));
console.log('FILM SECONDS', ((Date.now() - T0) / 1000).toFixed(1));
await h.finish();
