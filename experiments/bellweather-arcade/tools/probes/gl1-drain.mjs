// Task GL1 item 1: the Warden's scene with a half-typed line when he comes (as a player who was typing). The run starts
// without the shortcut; at the line's opening (1.2 s) the words GL1_TYPED go in, then he is brought (`__vlRun.come()`).
// Stills at scene times; at each, where every `letters-*` group is (world position, scale, share of the screen it covers).
//   node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir> --extra "&film=0"
//     --wait 500 --script tools/probes/gl1-drain.mjs        (GL1_TYPED='a cl' by default; GL1_TYPED= for none)
import { writeFileSync } from 'node:fs';
export default async (h, page) => {
  const OUT = h.OUT, typed = process.env.GL1_TYPED ?? 'a cl', log = [];
  const note = (k, v) => { log.push({ k, v }); console.log(k, JSON.stringify(v)); };
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlDream && window.__vlRun.phase === 'play', null, { timeout: 120000 });
  await page.waitForFunction(() => window.__vlDream.line.isOpen, null, { timeout: 20000 }).catch(() => note('line never opened', ''));
  if (typed) await page.evaluate(t => window.__vlDream.line.setText(t), typed);
  note('typed', await page.evaluate(() => window.__vlDream.line.text));
  // the place models arrive 15-30 s after the first picture: wait before the scene
  await page.waitForTimeout(+(process.env.GL1_SETTLE ?? 25000));
  await page.evaluate(() => window.__vlRun.come());
  const letters = () => page.evaluate(() => { const D = window.__vlDebug, out = []; D.camera.updateMatrixWorld();
    D.scene.traverse(o => { if (!/^letters-/.test(o.name)) return; let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (!v) return;
      const b = new D.THREE.Box3().setFromObject(o); if (b.isEmpty()) return; let x0 = 1, x1 = -1, y0 = 1, y1 = -1, any = false;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = new D.THREE.Vector3(x, y, z).project(D.camera); if (p.z > 1) continue; any = true; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      const p = o.getWorldPosition(new D.THREE.Vector3());
      out.push({ name: o.name, at: p.toArray().map(v => +v.toFixed(2)), scale: +o.getWorldScale(new D.THREE.Vector3()).x.toFixed(2), screen: any ? [x0, x1, y0, y1].map(v => +Math.max(-1, Math.min(1, v)).toFixed(2)) : null, dist: +p.distanceTo(D.camera.position).toFixed(2) }); });
    return out; });
  const at = (process.env.GL1_AT ?? '1,30,32,34,36.5,38.5,39.5,40.5,42,46').split(',').map(Number);
  for (const a of at) {
    for (let i = 0; i < 600; i++) { const s = await page.evaluate(() => ({ t: window.__vlRun.t, ph: window.__vlRun.phase })); if (s.t >= a || s.ph !== 'scene') break; await page.waitForTimeout(40); }
    const s = await page.evaluate(() => ({ t: window.__vlRun.t, step: window.__vlRun.step }));
    const f = `${OUT}/drain-${String(a).replace('.', '_')}.png`; await page.screenshot({ path: f });
    note('shot', { want: a, ...s, f, letters: await letters() });
  }
  writeFileSync(OUT + '/drain.json', JSON.stringify(log, null, 1));
};
