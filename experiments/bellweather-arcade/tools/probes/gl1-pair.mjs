// Task GL1 item 3: the child and the old woman by the channel (AV3 pair040, pair288): where their feet are against the water.
// Live; after the place models arrive, three lenses on the pair (AV3's from the south across the channel, a high one looking
// down at their feet, one from the north-east), a still at each of several moments; at each, every foot and toe bone of the two
// and its distance from the channel's middle line (COURT_GARDEN.stream: water half-width .475, curb to .635).
//   node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir> --extra "&film=0"
//     --wait 500 --script tools/probes/gl1-pair.mjs
import { writeFileSync } from 'node:fs';
const PATH = [[3.72, 6.95], [2.7, 5.55], [1.1, 4.25], [-.6, 4.15], [-2.3, 3.75], [-3.9, 3.35], [-5.4, 3.2], [-6.5, 3.05]];
const toLine = (x, z) => { let best = 1e9; for (let i = 0; i < PATH.length - 1; i++) { const [ax, az] = PATH[i], [bx, bz] = PATH[i + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); best = Math.min(best, Math.hypot(x - ax - u * dx, z - az - u * dz)); } return best; };
export default async (h, page) => {
  const OUT = h.OUT, log = [];
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlDebug, null, { timeout: 120000 });
  await page.waitForTimeout(+(process.env.GL1_SETTLE ?? 25000));
  const feet = () => page.evaluate(() => { const D = window.__vlDebug, out = {};
    // the court's people: found by their hips near the two places
    const roots = []; D.scene.traverse(o => { if (o.isBone && o.name === 'Hips') roots.push(o); });
    for (const hb of roots) { const hp = hb.getWorldPosition(new D.THREE.Vector3()); if (Math.hypot(hp.x - 2.2, hp.z - 4.4) > 1.2) continue;
      const key = `${hp.x.toFixed(2)},${hp.z.toFixed(2)}`; const f = []; hb.traverse(b => { if (b.isBone && /Foot|Toe/.test(b.name)) { const p = b.getWorldPosition(new D.THREE.Vector3()); f.push([b.name, +p.x.toFixed(3), +p.y.toFixed(3), +p.z.toFixed(3)]); } }); out[key] = f; }
    return out; });
  const views = [['south', [2.0, 1.25, 7.6], [2.1, .75, 4.4]], ['high', [2.9, 3.4, 6.6], [2.15, .2, 4.35]], ['north', [4.2, 1.4, 2.2], [2.1, .7, 4.5]]];
  for (const [name, cp, ct] of views) {
    await page.evaluate(([cp, ct]) => window.__arcade.frame(cp, ct), [cp, ct]);
    for (let i = 0; i < +(process.env.GL1_N ?? 3); i++) {
      await page.waitForTimeout(i ? 2200 : 1500);
      const f = `${OUT}/pair-${name}-${i}.png`; await page.screenshot({ path: f });
      const ft = await feet(); const d = {}; for (const k in ft) d[k] = ft[k].map(([n, x, y, z]) => `${n} ${toLine(x, z).toFixed(2)} y${y.toFixed(2)}`);
      log.push({ f, feet: d }); console.log('shot', f, JSON.stringify(d));
    }
  }
  await page.evaluate(() => window.__arcade.frame(null));
  writeFileSync(OUT + '/pair.json', JSON.stringify(log, null, 1));
};
