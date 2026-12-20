// Task PM3: the opening film at true speed (live, recorded with VL_VIDEO) through board 4 (the crowd round the old man) and
// board 5 (the town round the pool, the child with the scarf, Zip made), stills along the way and the cast in each (who
// stands where on screen: model, tint, height), and the page's own frames over board 4.
//   VL_DRAW=always VL_VIDEO=quality/pm3/video bash tools/probes/pm3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390
//     --input touch --out quality/pm3/film --extra "&film=1[&made=arise]" --script tools/probes/pm3-film.mjs
import { writeFileSync } from 'node:fs';
export default async (h, page, arg) => {
  const t = () => page.evaluate(() => window.__vlFilm?.t ?? -1);
  const census = () => page.evaluate(() => {
    const T = window.__vlDebug.THREE, cam = window.__vlDebug.camera, out = [], v = new T.Vector3(), s = new T.Vector3();
    const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    window.__vlDebug.scene.traverse(o => { const p = o.userData?.person; if (!p || p.root !== o || !p.who || !shown(o)) return;
      p.head.getWorldPosition(v); s.copy(v).project(cam); if (s.z > 1 || Math.abs(s.x) > 1.02 || Math.abs(s.y) > 1.1) return;
      out.push(`${p.who}${p.variant?.tint?.[0] ? '~' + p.variant.tint[0].toFixed(2) : ''}/${(o.getWorldScale(new T.Vector3()).y * (p.variant?.scale ?? 1)).toFixed(2)}@${s.x.toFixed(2)},${v.distanceTo(cam.position).toFixed(1)}m`); });
    return out.sort((a, b) => +a.split('@')[1].split(',')[0] - +b.split('@')[1].split(',')[0]);
  });
  await page.waitForFunction(() => !!window.__vlFilm?.playing, null, { timeout: 180000 });
  const at = (arg('at', '') || '24,28,31,34.5,36,37.5,39,40.5,42,43.5,45,47,49,51,53,55,56.5,57.5,58.5').split(',').map(Number);
  const cast = {};
  for (const s of at) {
    await page.waitForFunction(s => (window.__vlFilm?.t ?? 0) >= s, s, { timeout: 120000 }).catch(() => {});
    if (s === 34.5) await page.evaluate(() => { const a = window.__pm3ft = []; let l = performance.now(); const f = n => { a.push(n - l); l = n; if ((window.__vlFilm?.t ?? 99) < 44) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await page.screenshot({ path: `${h.OUT}/f-${String(s).replace('.', '_')}.png` });
    cast[s] = await census();
    const n = {}; for (const c of cast[s]) { const w = c.split(/[~/]/)[0]; if (!['elder', 'mira', 'child'].includes(w)) n[w] = (n[w] ?? 0) + 1; }
    const over = Object.entries(n).filter(([, k]) => k > 2).map(([w, k]) => `${w}x${k}`);
    console.log('shot', s, (await t()).toFixed(2), cast[s].join(' '), over.length ? 'OVER ' + over.join(' ') : 'ok');
  }
  const ft = (await page.evaluate(() => window.__pm3ft ?? [])).slice(5).sort((a, b) => a - b);
  const q = k => ft[Math.min(ft.length - 1, Math.floor(ft.length * k))]?.toFixed(1);
  console.log(`FRAMES board4 n ${ft.length} median ${q(.5)} ms p90 ${q(.9)} ms p99 ${q(.99)} ms`);
  writeFileSync(`${h.OUT}/cast.json`, JSON.stringify(cast, null, 1));
  await page.waitForFunction(() => !window.__vlFilm?.playing, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2500);
};
